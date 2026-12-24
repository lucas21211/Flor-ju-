import {
  PRODUCTS,
  type CategoryId,
  type ProductItem,
  type ProductSize,
} from '../data/catalog';

const STORAGE_KEY = 'flor_de_jua_catalog_v1';

const VALID_CATEGORIES = new Set<Exclude<CategoryId, 'todos'>>([
  'biquinis',
  'maios',
  'saidas',
  'masculino-infantil',
  'acessorios',
]);

const VALID_SIZES = new Set<ProductSize>(['P', 'M', 'G', 'GG', 'Único']);

export const CATEGORY_LABELS: Record<Exclude<CategoryId, 'todos'>, string> = {
  biquinis: 'Biquínis',
  maios: 'Maiôs',
  saidas: 'Saídas de Praia',
  'masculino-infantil': 'Masculino & Infantil',
  acessorios: 'Acessórios',
};

export function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractNumericPrice(priceText: string): number {
  const match = priceText.replace(/\./g, '').match(/\d+(?:,\d{1,2})?/);
  if (!match) return 0;
  const parsed = Number.parseFloat(match[0].replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function isValidProduct(candidate: unknown): candidate is ProductItem {
  if (!candidate || typeof candidate !== 'object') return false;
  const item = candidate as Partial<ProductItem>;
  if (typeof item.id !== 'string' || !item.id.trim()) return false;
  if (typeof item.name !== 'string' || !item.name.trim()) return false;
  if (!item.category || !VALID_CATEGORIES.has(item.category)) return false;
  if (typeof item.priceRange !== 'string' || !item.priceRange.trim()) return false;
  if (!Array.isArray(item.sizes) || item.sizes.length === 0) return false;
  if (!item.sizes.every((s) => VALID_SIZES.has(s))) return false;
  if (typeof item.image !== 'string' || !isSafeImageSrc(item.image)) return false;
  return true;
}

export function loadStoredProducts(): ProductItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return PRODUCTS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return PRODUCTS;
    const valid = parsed.filter(isValidProduct);
    return valid.length > 0 ? valid : PRODUCTS;
  } catch {
    return PRODUCTS;
  }
}

export function saveStoredProducts(
  products: ProductItem[]
): { ok: true } | { ok: false; error: string } {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Não foi possível salvar: o espaço local do navegador está cheio. Reduza o tamanho das fotos ou exporte um backup em JSON.',
    };
  }
}

export function clearStoredProducts(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function parseImportedCatalog(jsonText: string): ProductItem[] | null {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) return null;
    const valid = parsed.filter(isValidProduct);
    return valid.length > 0 ? valid : null;
  } catch {
    return null;
  }
}

export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido (JPG, PNG ou WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo selecionado.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Não foi possível processar esta imagem.'));
      img.onload = () => {
        const maxWidth = 700;
        const maxHeight = 700;
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível preparar a imagem para salvamento.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        if (compressed.length > 240000) {
          reject(
            new Error(
              'A foto ficou muito pesada mesmo após compactar. Use uma imagem mais leve ou cole uma URL https://.'
            )
          );
          return;
        }
        resolve(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function formatProductCount(count: number): string {
  return `${count} ${count === 1 ? 'modelo' : 'modelos'}`;
}
