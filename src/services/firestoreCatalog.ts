import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  PRODUCTS as DEFAULT_PRODUCTS,
  type CategoryId,
  type ProductItem,
  type ProductSize,
} from '../data/catalog';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from '../firebase';
import { CATEGORY_LABELS, extractNumericPrice, isSafeImageSrc } from '../utils/catalogStorage';

const PRODUCTS_COLLECTION = 'products';
const ADMINS_COLLECTION = 'admins';
const AUTHORIZED_EMAILS_COLLECTION = 'authorized_emails';
const MAX_IMAGE_LENGTH = 250000;
const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const EMAIL_REGEX = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/;

export interface AuthorizedEmailEntry {
  email: string;
  addedBy: string;
}

export function isBootstrappedOwner(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );
}
const VALID_CATEGORIES = new Set<Exclude<CategoryId, 'todos'>>([
  'biquinis',
  'maios',
  'saidas',
  'masculino-infantil',
  'acessorios',
]);
const VALID_SIZES = new Set<ProductSize>(['P', 'M', 'G', 'GG', 'Único']);

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned && ID_REGEX.test(cleaned) ? cleaned : `item-${Date.now()}`;
}

function mapDocToProduct(id: string, data: Record<string, unknown>): ProductItem | null {
  const category = data.category as Exclude<CategoryId, 'todos'>;
  if (!VALID_CATEGORIES.has(category)) return null;
  if (typeof data.name !== 'string' || !data.name.trim()) return null;
  if (typeof data.priceRange !== 'string' || !data.priceRange.trim()) return null;
  if (typeof data.image !== 'string' || !isSafeImageSrc(data.image)) return null;
  const rawSizes = Array.isArray(data.sizes) ? data.sizes : [];
  const sizes = rawSizes.filter((s): s is ProductSize =>
    VALID_SIZES.has(s as ProductSize)
  );
  if (sizes.length === 0) return null;

  return {
    id,
    name: data.name,
    category,
    categoryLabel:
      typeof data.categoryLabel === 'string' && data.categoryLabel.trim()
        ? data.categoryLabel
        : CATEGORY_LABELS[category],
    priceRange: data.priceRange,
    numericFrom:
      typeof data.numericFrom === 'number' && Number.isFinite(data.numericFrom)
        ? data.numericFrom
        : extractNumericPrice(data.priceRange),
    sizes,
    fabricNote: typeof data.fabricNote === 'string' ? data.fabricNote : '',
    description: typeof data.description === 'string' ? data.description : '',
    highlight:
      typeof data.highlight === 'string' && data.highlight.trim()
        ? data.highlight
        : undefined,
    image: data.image,
    imageAlt:
      typeof data.imageAlt === 'string' && data.imageAlt.trim()
        ? data.imageAlt
        : data.name,
    objectPosition:
      typeof data.objectPosition === 'string' && data.objectPosition.trim()
        ? data.objectPosition
        : 'center center',
    isPaused: Boolean(data.isPaused),
    isSoldOut: Boolean(data.isSoldOut),
  };
}

function buildSanitizedProductPayload(product: ProductItem) {
  const trimmedImage = product.image.trim();
  if (!isSafeImageSrc(trimmedImage) || trimmedImage.length > MAX_IMAGE_LENGTH) {
    throw new Error(
      'A foto enviada é muito grande ou inválida. Envie uma imagem menor ou cole uma URL https://.'
    );
  }

  return {
    name: product.name.trim().slice(0, 100),
    category: product.category,
    categoryLabel: CATEGORY_LABELS[product.category].slice(0, 40),
    priceRange: product.priceRange.trim().slice(0, 60),
    numericFrom: Math.max(0, Math.min(100000, extractNumericPrice(product.priceRange))),
    sizes: product.sizes.filter((s) => VALID_SIZES.has(s)).slice(0, 5),
    fabricNote: (product.fabricNote || '').trim().slice(0, 140),
    description: (product.description || '').trim().slice(0, 600),
    highlight: (product.highlight || '').trim().slice(0, 40),
    image: trimmedImage,
    imageAlt: (product.imageAlt || product.name).trim().slice(0, 180),
    objectPosition: (product.objectPosition || 'center center').trim().slice(0, 40),
    isPaused: Boolean(product.isPaused),
    isSoldOut: Boolean(product.isSoldOut),
  };
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  const emailLower = user.email?.trim().toLowerCase() ?? '';
  if (emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) return true;

  try {
    const adminRef = doc(db, ADMINS_COLLECTION, user.uid);
    const adminSnap = await getDoc(adminRef);
    if (adminSnap.exists()) return true;

    if (emailLower && EMAIL_REGEX.test(emailLower)) {
      const emailRef = doc(db, AUTHORIZED_EMAILS_COLLECTION, emailLower);
      const emailSnap = await getDoc(emailRef);
      if (emailSnap.exists()) return true;
    }
    return false;
  } catch (error) {
    console.error('Admin check error:', error);
    return false;
  }
}

export async function fetchAuthorizedEmails(): Promise<AuthorizedEmailEntry[]> {
  try {
    const q = query(collection(db, AUTHORIZED_EMAILS_COLLECTION), limit(50));
    const snapshot = await getDocs(q);
    const items: AuthorizedEmailEntry[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (typeof data.email === 'string' && typeof data.addedBy === 'string') {
        items.push({ email: data.email, addedBy: data.addedBy });
      }
    });
    return items.sort((a, b) => a.email.localeCompare(b.email));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, AUTHORIZED_EMAILS_COLLECTION);
  }
}

export async function addAuthorizedEmail(
  rawEmail: string,
  addedByUid: string
): Promise<string> {
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email) || email.length > 120) {
    throw new Error('Digite um e-mail válido (ex: nome@gmail.com).');
  }
  const path = `${AUTHORIZED_EMAILS_COLLECTION}/${email}`;
  try {
    await setDoc(doc(db, AUTHORIZED_EMAILS_COLLECTION, email), {
      email,
      addedBy: addedByUid,
      createdAt: serverTimestamp(),
    });
    return email;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAuthorizedEmail(rawEmail: string): Promise<void> {
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) return;
  const path = `${AUTHORIZED_EMAILS_COLLECTION}/${email}`;
  try {
    await deleteDoc(doc(db, AUTHORIZED_EMAILS_COLLECTION, email));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublicCatalog(): Promise<ProductItem[]> {
  try {
    const q = query(
      collection(db, PRODUCTS_COLLECTION),
      where('isPaused', '==', false),
      limit(100)
    );
    const snapshot = await getDocs(q);
    const items: ProductItem[] = [];
    snapshot.forEach((docSnap) => {
      const mapped = mapDocToProduct(docSnap.id, docSnap.data());
      if (mapped) items.push(mapped);
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
  }
}

export async function fetchAllCatalogForAdmin(): Promise<ProductItem[]> {
  try {
    const q = query(collection(db, PRODUCTS_COLLECTION), limit(100));
    const snapshot = await getDocs(q);
    const items: ProductItem[] = [];
    snapshot.forEach((docSnap) => {
      const mapped = mapDocToProduct(docSnap.id, docSnap.data());
      if (mapped) items.push(mapped);
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
  }
}

export async function createProductInFirestore(
  product: ProductItem,
  uid: string
): Promise<string> {
  const safeId = sanitizeId(product.id);
  const path = `${PRODUCTS_COLLECTION}/${safeId}`;
  try {
    const payload = buildSanitizedProductPayload(product);
    await setDoc(doc(db, PRODUCTS_COLLECTION, safeId), {
      ...payload,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductInFirestore(
  product: ProductItem
): Promise<void> {
  const safeId = sanitizeId(product.id);
  const path = `${PRODUCTS_COLLECTION}/${safeId}`;
  try {
    const payload = buildSanitizedProductPayload(product);
    await updateDoc(doc(db, PRODUCTS_COLLECTION, safeId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProductPauseInFirestore(
  productId: string,
  isPaused: boolean
): Promise<void> {
  const safeId = sanitizeId(productId);
  const path = `${PRODUCTS_COLLECTION}/${safeId}`;
  try {
    await updateDoc(doc(db, PRODUCTS_COLLECTION, safeId), {
      isPaused,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProductSoldOutInFirestore(
  productId: string,
  isSoldOut: boolean
): Promise<void> {
  const safeId = sanitizeId(productId);
  const path = `${PRODUCTS_COLLECTION}/${safeId}`;
  try {
    await updateDoc(doc(db, PRODUCTS_COLLECTION, safeId), {
      isSoldOut,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductFromFirestore(
  productId: string
): Promise<void> {
  const safeId = sanitizeId(productId);
  const path = `${PRODUCTS_COLLECTION}/${safeId}`;
  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultProductsToFirestore(uid: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const product of DEFAULT_PRODUCTS) {
      const safeId = sanitizeId(product.id);
      const payload = buildSanitizedProductPayload(product);
      batch.set(doc(db, PRODUCTS_COLLECTION, safeId), {
        ...payload,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PRODUCTS_COLLECTION);
  }
}

export async function importProductsBatchToFirestore(
  items: ProductItem[],
  uid: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const product of items.slice(0, 50)) {
      const safeId = sanitizeId(product.id);
      const payload = buildSanitizedProductPayload(product);
      batch.set(doc(db, PRODUCTS_COLLECTION, safeId), {
        ...payload,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PRODUCTS_COLLECTION);
  }
}
