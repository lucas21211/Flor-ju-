import { useEffect } from 'react';
import { MessageCircle, ShoppingBag, X } from 'lucide-react';
import {
  buildProductWhatsAppUrl,
  buildRestockWhatsAppUrl,
  type ProductItem,
  type ProductSize,
} from '../data/catalog';
import { SmartImage } from './SmartImage';

interface ProductModalProps {
  product: ProductItem | null;
  selectedSize: ProductSize;
  onSizeSelect: (productId: string, size: ProductSize) => void;
  onAddToCart: (product: ProductItem, size: ProductSize, openDrawer?: boolean) => void;
  onClose: () => void;
}

export function ProductModal({
  product,
  selectedSize,
  onSizeSelect,
  onAddToCart,
  onClose,
}: ProductModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const whatsappUrl = product.isSoldOut
    ? buildRestockWhatsAppUrl(product.name, selectedSize)
    : buildProductWhatsAppUrl(product.name, selectedSize);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D241E]/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-3xl overflow-hidden rounded-sm bg-areia md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes da peça"
          className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-sm bg-areia/90 text-cacau transition-colors hover:bg-cacau hover:text-areia"
        >
          <X className="h-5 w-5" strokeWidth={1.75} />
        </button>

        <div className="relative aspect-[4/3] w-full bg-linho md:aspect-auto md:h-full">
          <SmartImage
            src={product.image}
            alt={product.imageAlt}
            objectPosition={product.objectPosition}
            fallbackLabel={product.name}
            className={`h-full w-full object-cover ${
              product.isSoldOut ? 'grayscale-[40%] opacity-90' : ''
            }`}
          />
          {product.isSoldOut && (
            <span className="absolute left-4 top-4 rounded-sm bg-cacau/90 px-3 py-1 text-xs font-medium text-areia">
              Esgotado
            </span>
          )}
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-xs text-cacau-muted">
              {product.categoryLabel}
              {product.highlight ? ` · ${product.highlight}` : ''}
            </p>
            <h3
              id="modal-product-title"
              className="mt-2 font-display text-2xl font-semibold text-cacau sm:text-3xl"
            >
              {product.name}
            </h3>
            <p className="mt-3 text-lg font-semibold text-terracota-dark tabular-nums">
              {product.priceRange}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-cacau-soft">
              {product.description}
            </p>
            <p className="mt-3 text-xs text-cacau-muted">
              Detalhes: {product.fabricNote}
            </p>
          </div>

          <div className="mt-6 border-t border-linho-escuro pt-5">
            <p className="text-xs font-medium text-cacau">Selecione o tamanho desejado</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onSizeSelect(product.id, size)}
                    aria-pressed={isSelected}
                    className={`min-h-[40px] min-w-[44px] rounded-[2px] border px-3 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-cacau bg-cacau text-areia'
                        : 'border-linho-escuro bg-areia text-cacau-soft hover:border-cacau/40 hover:text-cacau'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {product.isSoldOut ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-sm border border-terracota-dark/60 bg-terracota/10 px-5 py-3 text-sm font-medium text-terracota-dark transition-colors hover:bg-terracota-dark hover:text-areia"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Avisar reposição (tam. {selectedSize})</span>
              </a>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, selectedSize, true);
                    onClose();
                  }}
                  className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-sm bg-turquesa-dark px-5 py-3 text-sm font-medium text-areia transition-colors hover:bg-cacau"
                >
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Adicionar ao carrinho (tam. {selectedSize})</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-sm border border-linho-escuro px-4 py-2 text-xs font-medium text-cacau-soft transition-colors hover:border-cacau/40 hover:text-cacau"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Pedir apenas esta peça no WhatsApp</span>
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
