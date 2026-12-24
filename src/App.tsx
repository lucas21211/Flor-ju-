import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { ShoppingBag } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogAdminPanel } from './components/CatalogAdminPanel';
import { CategoriesSection } from './components/CategoriesSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HighlightsAndHowToBuy } from './components/HighlightsAndHowToBuy';
import { InstagramGallery } from './components/InstagramGallery';
import {
  ProductCatalogSection,
  type SizeFilter,
} from './components/ProductCatalogSection';
import { ProductModal } from './components/ProductModal';
import { ReviewsSection } from './components/ReviewsSection';
import { VisitStoreSection } from './components/VisitStoreSection';
import {
  PRODUCTS as DEFAULT_PRODUCTS,
  type CategoryId,
  type ProductItem,
  type ProductSize,
} from './data/catalog';
import { auth, googleProvider } from './firebase';
import {
  addAuthorizedEmail,
  checkIsUserAdmin,
  createProductInFirestore,
  deleteProductFromFirestore,
  fetchAllCatalogForAdmin,
  fetchAuthorizedEmails,
  fetchPublicCatalog,
  importProductsBatchToFirestore,
  isBootstrappedOwner,
  removeAuthorizedEmail,
  seedDefaultProductsToFirestore,
  toggleProductPauseInFirestore,
  toggleProductSoldOutInFirestore,
  updateProductInFirestore,
  type AuthorizedEmailEntry,
} from './services/firestoreCatalog';
import {
  createCartItem,
  getCartTotalCount,
  loadStoredCart,
  makeCartKey,
  saveStoredCart,
  type CartItem,
} from './utils/cartStorage';

function getInitialSizes(items: ProductItem[]): Record<string, ProductSize> {
  const initial: Record<string, ProductSize> = {};
  for (const product of items) {
    initial[product.id] = product.sizes.includes('M') ? 'M' : product.sizes[0];
  }
  return initial;
}

function shouldOpenAdminFromUrl(): boolean {
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    params.has('painel') ||
    path === '/painel' ||
    path.endsWith('/painel') ||
    hash === '#painel'
  );
}

export default function App() {
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [isUsingFallback, setIsUsingFallback] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMainOwner, setIsMainOwner] = useState(false);
  const [authorizedEmails, setAuthorizedEmails] = useState<AuthorizedEmailEntry[]>([]);
  const [adminChecking, setAdminChecking] = useState(false);

  const [activeCategory, setActiveCategory] = useState<CategoryId>('todos');
  const [activeSize, setActiveSize] = useState<SizeFilter>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, ProductSize>>(
    () => getInitialSizes(DEFAULT_PRODUCTS)
  );
  const [modalProduct, setModalProduct] = useState<ProductItem | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(() => shouldOpenAdminFromUrl());
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadStoredCart());
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    saveStoredCart(cartItems);
  }, [cartItems]);

  const cartCount = useMemo(() => getCartTotalCount(cartItems), [cartItems]);

  const syncSizesForProducts = useCallback((items: ProductItem[]) => {
    setSelectedSizes((prev) => {
      const next: Record<string, ProductSize> = { ...prev };
      for (const product of items) {
        if (!next[product.id] || !product.sizes.includes(next[product.id])) {
          next[product.id] = product.sizes.includes('M') ? 'M' : product.sizes[0];
        }
      }
      return next;
    });
  }, []);

  const loadCatalog = useCallback(
    async (adminMode: boolean) => {
      setIsSyncing(true);
      try {
        const fetched = adminMode
          ? await fetchAllCatalogForAdmin()
          : await fetchPublicCatalog();
        if (fetched.length > 0) {
          setProducts(fetched);
          setIsUsingFallback(false);
          syncSizesForProducts(fetched);
        } else {
          setProducts(DEFAULT_PRODUCTS);
          setIsUsingFallback(true);
          syncSizesForProducts(DEFAULT_PRODUCTS);
        }
      } catch (err) {
        console.error('Erro ao carregar catálogo:', err);
        setProducts(DEFAULT_PRODUCTS);
        setIsUsingFallback(true);
      } finally {
        setIsSyncing(false);
      }
    },
    [syncSizesForProducts]
  );

  const loadAuthorizedEmails = useCallback(async () => {
    try {
      const list = await fetchAuthorizedEmails();
      setAuthorizedEmails(list);
    } catch (err) {
      console.error('Erro ao carregar e-mails autorizados:', err);
    }
  }, []);

  // Escuta estado de login Google
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setIsAdmin(false);
        setIsMainOwner(false);
        setAuthorizedEmails([]);
        setAdminChecking(false);
        void loadCatalog(false);
        return;
      }
      const mainOwner = isBootstrappedOwner(user);
      setIsMainOwner(mainOwner);
      setAdminChecking(true);
      void checkIsUserAdmin(user).then((allowed) => {
        setIsAdmin(allowed);
        setAdminChecking(false);
        void loadCatalog(allowed);
        if (mainOwner) {
          void loadAuthorizedEmails();
        } else {
          setAuthorizedEmails([]);
        }
      });
    });
    return unsubscribe;
  }, [loadCatalog, loadAuthorizedEmails]);

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    const handleHashChange = () => {
      if (shouldOpenAdminFromUrl()) {
        setIsAdminOpen(true);
      }
    };
    const handleKeyShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.altKey) && event.shiftKey && event.key.toLowerCase() === 'l') {
        event.preventDefault();
        setIsAdminOpen(true);
      }
    };
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('keydown', handleKeyShortcut);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuota);
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('keydown', handleKeyShortcut);
    };
  }, []);

  const handleCloseAdmin = () => {
    setIsAdminOpen(false);
    if (window.location.hash === '#painel') {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  };

  const handleSignInGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveProduct = async (product: ProductItem, isNew: boolean) => {
    if (!authUser || !isAdmin) throw new Error('Acesso não autorizado.');
    if (isNew || isUsingFallback) {
      await createProductInFirestore(product, authUser.uid);
    } else {
      await updateProductInFirestore(product);
    }
    await loadCatalog(true);
  };

  const handleTogglePause = async (product: ProductItem) => {
    if (!authUser || !isAdmin) throw new Error('Acesso não autorizado.');
    await toggleProductPauseInFirestore(product.id, !product.isPaused);
    await loadCatalog(true);
    if (modalProduct && modalProduct.id === product.id && !product.isPaused) {
      setModalProduct(null);
    }
  };

  const handleToggleSoldOut = async (product: ProductItem) => {
    if (!authUser || !isAdmin) throw new Error('Acesso não autorizado.');
    await toggleProductSoldOutInFirestore(product.id, !product.isSoldOut);
    await loadCatalog(true);
    if (modalProduct && modalProduct.id === product.id) {
      setModalProduct({ ...modalProduct, isSoldOut: !product.isSoldOut });
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!authUser || !isAdmin) throw new Error('Acesso não autorizado.');
    await deleteProductFromFirestore(productId);
    await loadCatalog(true);
    if (modalProduct && modalProduct.id === productId) {
      setModalProduct(null);
    }
  };

  const handleSeedDefaults = async () => {
    if (!authUser || !isAdmin) throw new Error('Acesso não autorizado.');
    await seedDefaultProductsToFirestore(authUser.uid);
    await loadCatalog(true);
  };

  const handleImportProducts = async (items: ProductItem[]) => {
    if (!authUser || !isAdmin) throw new Error('Acesso não autorizado.');
    await importProductsBatchToFirestore(items, authUser.uid);
    await loadCatalog(true);
  };

  const handleAddAuthorizedEmail = async (email: string) => {
    if (!authUser || !isMainOwner) throw new Error('Apenas o proprietário principal pode autorizar e-mails.');
    await addAuthorizedEmail(email, authUser.uid);
    await loadAuthorizedEmails();
  };

  const handleRemoveAuthorizedEmail = async (email: string) => {
    if (!authUser || !isMainOwner) throw new Error('Apenas o proprietário principal pode remover e-mails.');
    await removeAuthorizedEmail(email);
    await loadAuthorizedEmails();
  };

  const activeProducts = useMemo(
    () => products.filter((item) => !item.isPaused),
    [products]
  );

  const handleSelectCategoryFromCard = (category: CategoryId) => {
    setActiveCategory(category);
    setActiveSize('todos');
    setSearchQuery('');
    const catalogElement = document.getElementById('mais-vendidos');
    if (catalogElement) {
      catalogElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSizeFilterChange = (size: SizeFilter) => {
    setActiveSize(size);
    if (size !== 'todos') {
      setSelectedSizes((prev) => {
        const next = { ...prev };
        for (const product of activeProducts) {
          if (product.sizes.includes(size)) {
            next[product.id] = size;
          }
        }
        return next;
      });
    }
  };

  const handleResetFilters = () => {
    setActiveCategory('todos');
    setActiveSize('todos');
    setSearchQuery('');
  };

  const handleSizeSelect = (productId: string, size: ProductSize) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: size,
    }));
  };

  const handleAddToCart = (
    product: ProductItem,
    size: ProductSize,
    openDrawer = false
  ) => {
    const key = makeCartKey(product.id, size);
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, createCartItem(product, size)];
    });
    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const handleUpdateCartQuantity = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <div className="min-h-screen bg-areia text-cacau">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-[60] shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Header
        isAdmin={isAdmin}
        onOpenAdmin={() => setIsAdminOpen(true)}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />
      <main>
        <HeroSection />
        <CategoriesSection
          products={activeProducts}
          onSelectCategory={handleSelectCategoryFromCard}
        />
        <ProductCatalogSection
          products={activeProducts}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          activeSize={activeSize}
          onSizeFilterChange={handleSizeFilterChange}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onResetFilters={handleResetFilters}
          selectedSizes={selectedSizes}
          onSizeSelect={handleSizeSelect}
          onOpenProduct={setModalProduct}
          onAddToCart={(product, size) => handleAddToCart(product, size, false)}
        />
        <HighlightsAndHowToBuy />
        <InstagramGallery />
        <ReviewsSection />
        <VisitStoreSection />
      </main>
      <Footer isAdmin={isAdmin} onSecretAdminOpen={() => setIsAdminOpen(true)} />

      {cartCount > 0 && !isCartOpen && !isAdminOpen && !modalProduct && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex min-h-[48px] items-center gap-2.5 rounded-sm bg-cacau px-5 py-3 text-sm font-medium text-areia shadow-lg transition-colors hover:bg-terracota-dark"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="tabular-nums">
            Ver carrinho ({cartCount} {cartCount === 1 ? 'peça' : 'peças'})
          </span>
        </button>
      )}

      <ProductModal
        product={modalProduct}
        selectedSize={
          modalProduct
            ? selectedSizes[modalProduct.id] ?? modalProduct.sizes[0]
            : 'M'
        }
        onSizeSelect={handleSizeSelect}
        onAddToCart={handleAddToCart}
        onClose={() => setModalProduct(null)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />

      <CatalogAdminPanel
        isOpen={isAdminOpen}
        onClose={handleCloseAdmin}
        products={products}
        isUsingFallback={isUsingFallback}
        authReady={authReady}
        authUser={authUser}
        isAdmin={isAdmin}
        isMainOwner={isMainOwner}
        authorizedEmails={authorizedEmails}
        adminChecking={adminChecking}
        isSyncing={isSyncing}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
        onSaveProduct={handleSaveProduct}
        onTogglePause={handleTogglePause}
        onToggleSoldOut={handleToggleSoldOut}
        onDeleteProduct={handleDeleteProduct}
        onSeedDefaults={handleSeedDefaults}
        onImportProducts={handleImportProducts}
        onAddAuthorizedEmail={handleAddAuthorizedEmail}
        onRemoveAuthorizedEmail={handleRemoveAuthorizedEmail}
      />
    </div>
  );
}
