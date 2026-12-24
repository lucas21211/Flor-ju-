import {
  buildWhatsAppUrl,
  type ProductItem,
  type ProductSize,
} from '../data/catalog';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  priceRange: string;
  numericFrom: number;
  size: ProductSize;
  quantity: number;
  image: string;
  imageAlt: string;
  objectPosition?: string;
}

export type DeliveryPreference =
  | 'combinar'
  | 'retirada'
  | 'juazeiro'
  | 'petrolina';

const CART_STORAGE_KEY = 'flor_de_jua_cart_v1';

const DELIVERY_LABELS: Record<DeliveryPreference, string> = {
  combinar: 'A combinar no WhatsApp',
  retirada: 'Retirada na loja (Alagadiço)',
  juazeiro: 'Entrega em Juazeiro',
  petrolina: 'Entrega em Petrolina',
};

export function makeCartKey(productId: string, size: ProductSize): string {
  return `${productId}__${size}`;
}

export function createCartItem(product: ProductItem, size: ProductSize): CartItem {
  return {
    key: makeCartKey(product.id, size),
    productId: product.id,
    name: product.name,
    priceRange: product.priceRange,
    numericFrom: Number.isFinite(product.numericFrom) ? product.numericFrom : 0,
    size,
    quantity: 1,
    image: product.image,
    imageAlt: product.imageAlt,
    objectPosition: product.objectPosition,
  };
}

export function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as CartItem).key === 'string' &&
        typeof (item as CartItem).productId === 'string' &&
        typeof (item as CartItem).name === 'string' &&
        typeof (item as CartItem).size === 'string' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0
    );
  } catch {
    return [];
  }
}

export function saveStoredCart(items: CartItem[]): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCartTotalCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartEstimatedSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.numericFrom * item.quantity, 0);
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function buildCartWhatsAppUrl(
  items: CartItem[],
  customerName: string,
  deliveryPreference: DeliveryPreference
): string {
  const totalCount = getCartTotalCount(items);
  const subtotal = getCartEstimatedSubtotal(items);

  const lines: string[] = [
    'Olá, Flor de Juá Moda Praia! Montei um pedido com as seguintes peças:',
    '',
  ];

  items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.name} — Tamanho: ${item.size} — Qtd: ${item.quantity} (${item.priceRange})`
    );
  });

  lines.push('');
  lines.push(
    `Total de peças: ${totalCount} ${totalCount === 1 ? 'item' : 'itens'}`
  );
  if (subtotal > 0) {
    lines.push(`Valor de referência (a partir de): ${formatBRL(subtotal)}`);
  }
  lines.push(`Recebimento: ${DELIVERY_LABELS[deliveryPreference]}`);

  const cleanName = customerName.trim();
  if (cleanName) {
    lines.push(`Nome: ${cleanName}`);
  }

  lines.push('');
  lines.push('Poderia confirmar a disponibilidade, cores e o valor final?');

  return buildWhatsAppUrl(lines.join('\n'));
}
