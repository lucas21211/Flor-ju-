import { useEffect, useState } from 'react';
import { Menu, MessageCircle, Settings2, ShoppingBag, X } from 'lucide-react';
import { STORE_INFO, buildWhatsAppUrl } from '../data/catalog';

const NAV_LINKS = [
  { href: '#inicio', label: 'Início' },
  { href: '#colecoes', label: 'Coleções' },
  { href: '#mais-vendidos', label: 'Mais Vendidos' },
  { href: '#como-comprar', label: 'Como Comprar' },
  { href: '#contato', label: 'Contato' },
];

interface HeaderProps {
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
  cartCount?: number;
  onOpenCart?: () => void;
}

export function Header({
  isAdmin = false,
  onOpenAdmin,
  cartCount = 0,
  onOpenCart,
}: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const whatsappHeaderUrl = buildWhatsAppUrl(
    'Olá, Flor de Juá Moda Praia! Gostaria de conhecer a coleção disponível e fazer um pedido.'
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        isScrolled || mobileMenuOpen
          ? 'bg-areia/95 backdrop-blur-md border-b border-linho-escuro'
          : 'bg-areia/90 backdrop-blur-sm border-b border-linho-escuro/70'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#inicio"
          onClick={() => setMobileMenuOpen(false)}
          className="font-display text-lg font-semibold tracking-tight text-cacau transition-colors hover:text-terracota-dark whitespace-nowrap shrink-0 sm:text-xl"
        >
          {STORE_INFO.name}
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 text-sm font-normal text-cacau-soft transition-colors hover:text-cacau whitespace-nowrap shrink-0"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-terracota transition-transform duration-200 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden items-center gap-1.5 border border-cacau/30 bg-transparent px-3.5 py-2 text-xs font-medium text-cacau transition-colors hover:border-cacau hover:bg-cacau hover:text-areia whitespace-nowrap shrink-0 sm:inline-flex"
            >
              <Settings2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Editar catálogo</span>
            </button>
          )}
          {onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir carrinho (${cartCount} ${cartCount === 1 ? 'peça' : 'peças'})`}
              className="relative inline-flex h-10 items-center justify-center gap-1.5 border border-cacau/20 bg-transparent px-3 text-xs font-medium text-cacau transition-colors hover:border-cacau whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Sacola</span>
              {cartCount > 0 && (
                <span
                  key={cartCount}
                  className="animate-bag-pop inline-flex min-w-[20px] items-center justify-center bg-terracota-dark px-1.5 py-0.5 text-[11px] font-semibold leading-none text-areia tabular-nums"
                >
                  {cartCount}
                </span>
              )}
            </button>
          )}
          <a
            href={whatsappHeaderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 bg-cacau px-4 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-terracota-dark whitespace-nowrap shrink-0 md:inline-flex"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="menu-mobile"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-cacau transition-colors hover:bg-linho lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="menu-mobile"
          aria-label="Menu móvel"
          className="border-t border-linho-escuro bg-areia px-4 pb-6 pt-3 lg:hidden"
        >
          <ul className="divide-y divide-linho-escuro/70">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center text-base font-normal text-cacau transition-colors hover:text-terracota-dark"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm border border-cacau/30 bg-linho/70 px-5 py-2.5 text-sm font-medium text-cacau transition-colors hover:bg-cacau hover:text-areia"
            >
              <Settings2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Editar catálogo</span>
            </button>
          )}
          <a
            href={whatsappHeaderUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-sm bg-turquesa-dark px-5 py-3 text-sm font-medium text-areia transition-colors hover:bg-cacau"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Pedir no WhatsApp</span>
          </a>
        </nav>
      )}
    </header>
  );
}
