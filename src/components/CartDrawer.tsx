import { useEffect, useState } from 'react';
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildCartWhatsAppUrl,
  formatBRL,
  getCartEstimatedSubtotal,
  getCartTotalCount,
  type CartItem,
  type DeliveryPreference,
} from '../utils/cartStorage';
import { SmartImage } from './SmartImage';

const DELIVERY_OPTIONS: { id: DeliveryPreference; label: string }[] = [
  { id: 'retirada', label: 'Retirar na loja' },
  { id: 'juazeiro', label: 'Entrega Juazeiro' },
  { id: 'petrolina', label: 'Entrega Petrolina' },
  { id: 'combinar', label: 'A combinar' },
];

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [deliveryPreference, setDeliveryPreference] =
    useState<DeliveryPreference>('combinar');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalCount = getCartTotalCount(items);
  const subtotal = getCartEstimatedSubtotal(items);
  const whatsappOrderUrl = buildCartWhatsAppUrl(
    items,
    customerName,
    deliveryPreference
  );

  const handleExploreCatalog = () => {
    onClose();
    const el = document.getElementById('mais-vendidos');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2D241E]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-areia text-cacau"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-4 border-b border-linho-escuro px-5 py-5 sm:px-6">
          <div>
            <p className="text-xs font-medium tracking-wider text-terracota-dark">
              Seu pedido · WhatsApp
            </p>
            <h2
              id="cart-drawer-title"
              className="mt-1 font-display text-2xl font-semibold text-cacau"
            >
              Carrinho
              {totalCount > 0 && (
                <span className="ml-2 font-sans text-sm font-normal text-cacau-muted tabular-nums">
                  ({totalCount} {totalCount === 1 ? 'peça' : 'peças'})
                </span>
              )}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar carrinho"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm text-cacau transition-colors hover:bg-linho"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Lista de peças */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag
                className="h-10 w-10 text-terracota/80"
                strokeWidth={1.4}
                aria-hidden="true"
              />
              <h3 className="mt-4 font-display text-xl font-semibold text-cacau">
                Seu carrinho está vazio
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-cacau-muted">
                Escolha suas peças favoritas no catálogo para enviar tudo em uma única mensagem pelo WhatsApp.
              </p>
              <button
                type="button"
                onClick={handleExploreCatalog}
                className="mt-6 min-h-[44px] rounded-sm bg-cacau px-6 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-terracota-dark"
              >
                Ver catálogo
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <ul className="divide-y divide-linho-escuro border-b border-linho-escuro">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-3.5 py-4 first:pt-0">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-sm bg-linho">
                      <SmartImage
                        src={item.image}
                        alt={item.imageAlt}
                        objectPosition={item.objectPosition}
                        fallbackLabel={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-base font-semibold text-cacau">
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-cacau-muted">
                            Tamanho <span className="font-medium text-cacau">{item.size}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remover ${item.name} tamanho ${item.size}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-cacau-muted transition-colors hover:bg-linho hover:text-terracota-dark"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-sm border border-linho-escuro bg-areia">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Diminuir quantidade de ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-cacau transition-colors hover:bg-linho"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[28px] text-center text-xs font-semibold text-cacau tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`Aumentar quantidade de ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-cacau transition-colors hover:bg-linho"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="text-xs font-semibold text-cacau tabular-nums">
                          {item.priceRange}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Opções rápidas para a mensagem */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="cart-customer-name"
                    className="block text-xs font-medium text-cacau"
                  >
                    Seu nome (opcional)
                  </label>
                  <input
                    id="cart-customer-name"
                    type="text"
                    maxLength={80}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Para facilitar seu atendimento"
                    className="mt-1.5 min-h-[40px] w-full rounded-sm border border-linho-escuro bg-areia px-3 text-sm text-cacau placeholder:text-cacau-muted/70 focus:border-turquesa-dark focus:outline-none"
                  />
                </div>

                <div>
                  <p className="text-xs font-medium text-cacau">
                    Como prefere receber?
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {DELIVERY_OPTIONS.map((opt) => {
                      const active = deliveryPreference === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setDeliveryPreference(opt.id)}
                          className={`min-h-[36px] rounded-sm border px-2.5 text-xs font-medium transition-colors ${
                            active
                              ? 'border-cacau bg-cacau text-areia'
                              : 'border-linho-escuro bg-areia text-cacau-soft hover:border-cacau/40 hover:text-cacau'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Rodapé com envio único no WhatsApp */}
        {items.length > 0 && (
          <div className="border-t border-linho-escuro bg-linho/55 px-5 py-4 sm:px-6">
            {subtotal > 0 && (
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <span className="text-xs text-cacau-muted">
                  Referência estimada (a partir de)
                </span>
                <span className="font-display text-xl font-semibold text-cacau tabular-nums">
                  {formatBRL(subtotal)}
                </span>
              </div>
            )}

            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-sm bg-turquesa-dark px-5 py-3 text-sm font-medium text-areia transition-colors hover:bg-cacau"
            >
              <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Enviar pedido no WhatsApp</span>
            </a>

            <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-cacau-muted">
              <span>Valores e estoque confirmados no atendimento.</span>
              {confirmClear ? (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearCart();
                      setConfirmClear(false);
                    }}
                    className="font-semibold text-terracota-dark underline underline-offset-2"
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="text-cacau-soft hover:text-cacau"
                  >
                    Não
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="shrink-0 underline underline-offset-2 transition-colors hover:text-terracota-dark"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
