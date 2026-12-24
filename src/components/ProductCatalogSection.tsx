import { useMemo, useState } from 'react';
import { Check, MessageCircle, RotateCcw, Search, ShoppingBag, X } from 'lucide-react';
import {
  FILTER_OPTIONS,
  buildProductWhatsAppUrl,
  buildRestockWhatsAppUrl,
  buildWhatsAppUrl,
  type CategoryId,
  type ProductItem,
  type ProductSize,
} from '../data/catalog';
import { Reveal } from './Reveal';
import { SmartImage } from './SmartImage';

export type SizeFilter = 'todos' | ProductSize;

const SIZE_FILTER_OPTIONS: { id: SizeFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'P', label: 'P' },
  { id: 'M', label: 'M' },
  { id: 'G', label: 'G' },
  { id: 'GG', label: 'GG' },
  { id: 'Único', label: 'Único' },
];

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

interface ProductCatalogSectionProps {
  products: ProductItem[];
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
  activeSize: SizeFilter;
  onSizeFilterChange: (size: SizeFilter) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onResetFilters: () => void;
  selectedSizes: Record<string, ProductSize>;
  onSizeSelect: (productId: string, size: ProductSize) => void;
  onOpenProduct: (product: ProductItem) => void;
  onAddToCart: (product: ProductItem, size: ProductSize) => void;
}

export function ProductCatalogSection({
  products,
  activeCategory,
  onCategoryChange,
  activeSize,
  onSizeFilterChange,
  searchQuery,
  onSearchChange,
  onResetFilters,
  selectedSizes,
  onSizeSelect,
  onOpenProduct,
  onAddToCart,
}: ProductCatalogSectionProps) {
  const [recentlyAddedKey, setRecentlyAddedKey] = useState<string | null>(null);

  const handleAddClick = (product: ProductItem, size: ProductSize) => {
    onAddToCart(product, size);
    const key = `${product.id}__${size}`;
    setRecentlyAddedKey(key);
    window.setTimeout(() => {
      setRecentlyAddedKey((prev) => (prev === key ? null : prev));
    }, 1400);
  };
  const normalizedQuery = useMemo(
    () => normalizeSearchText(searchQuery),
    [searchQuery]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      if (activeCategory !== 'todos' && item.category !== activeCategory) {
        return false;
      }

      if (activeSize !== 'todos' && !item.sizes.includes(activeSize)) {
        return false;
      }

      if (normalizedQuery) {
        const searchable = normalizeSearchText(
          [
            item.name,
            item.categoryLabel,
            item.fabricNote,
            item.description,
            item.highlight ?? '',
            item.sizes.join(' '),
          ].join(' ')
        );
        if (!searchable.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [products, activeCategory, activeSize, normalizedQuery]);

  const hasActiveFilters =
    activeCategory !== 'todos' ||
    activeSize !== 'todos' ||
    normalizedQuery.length > 0;

  const emptySearchWhatsAppUrl = buildWhatsAppUrl(
    `Olá, Flor de Juá Moda Praia! Procurei no catálogo por${
      searchQuery.trim() ? ` "${searchQuery.trim()}"` : ' uma peça'
    }${
      activeSize !== 'todos' ? ` no tamanho ${activeSize}` : ''
    } e gostaria de saber se há opções disponíveis.`
  );

  return (
    <section
      id="mais-vendidos"
      className="border-t border-cacau/12 bg-areia py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <h2 className="font-display text-3xl font-semibold text-cacau sm:text-4xl">
            Peças da loja
          </h2>

          <p className="text-xs text-cacau-muted tabular-nums sm:text-sm">
            {filteredProducts.length === products.length
              ? `${products.length} ${products.length === 1 ? 'peça' : 'peças'}`
              : `${filteredProducts.length} de ${products.length} ${
                  filteredProducts.length === 1 ? 'peça' : 'peças'
                }`}
          </p>
        </div>

        {/* Barra de busca e filtros aberta, com linhas finas */}
        <div className="mt-8 border-y border-cacau/12 py-4">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filtrar produtos por categoria"
              className="flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeCategory === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onCategoryChange(option.id)}
                    className={`min-h-[36px] border-b-2 py-1 text-sm transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'border-cacau font-medium text-cacau'
                        : 'border-transparent text-cacau-muted hover:text-cacau'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-cacau-muted"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <input
                  id="busca-catalogo"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Buscar peça..."
                  aria-label="Buscar produtos no catálogo"
                  className="min-h-[40px] w-full border-b border-cacau/25 bg-transparent py-2 pl-6 pr-8 text-sm text-cacau placeholder:text-cacau-muted/75 focus:border-cacau focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Limpar busca"
                    className="absolute right-0 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center text-cacau-muted hover:text-cacau"
                  >
                    <X className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
              <span className="mr-1 text-xs text-cacau-muted">Tamanho:</span>
              <div
                role="group"
                aria-label="Filtrar produtos por tamanho"
                className="flex flex-wrap items-center gap-1"
              >
                {SIZE_FILTER_OPTIONS.map((sizeOption) => {
                  const isActive = activeSize === sizeOption.id;
                  return (
                    <button
                      key={sizeOption.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSizeFilterChange(sizeOption.id)}
                      className={`min-h-[32px] min-w-[34px] border px-2.5 py-1 text-xs transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'border-cacau bg-cacau text-areia font-medium'
                          : 'border-cacau/20 bg-transparent text-cacau-soft hover:border-cacau hover:text-cacau'
                      }`}
                    >
                      {sizeOption.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[32px] items-center gap-1.5 text-xs font-medium text-terracota-dark underline decoration-terracota/40 underline-offset-4 hover:text-cacau whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Limpar filtros</span>
              </button>
            )}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <h3 className="font-display text-2xl font-semibold text-cacau">
              Não encontramos nenhuma peça com esses filtros
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-cacau-muted">
              Tente outro tamanho ou busque por outra palavra. Se preferir, chama no WhatsApp que a gente vê o que chegou na loja.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-cacau px-6 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-terracota-dark whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Limpar filtros</span>
              </button>
              <a
                href={emptySearchWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-cacau px-6 py-2.5 text-sm font-medium text-cacau transition-colors hover:bg-cacau hover:text-areia whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Perguntar no WhatsApp</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, index) => {
              const currentSize = selectedSizes[product.id] ?? product.sizes[0];
              const whatsappUrl = product.isSoldOut
                ? buildRestockWhatsAppUrl(product.name, currentSize)
                : buildProductWhatsAppUrl(product.name, currentSize);

              return (
                <Reveal key={product.id} delayMs={(index % 3) * 65}>
                <article
                  className="group flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-linho text-left"
                    aria-label={`Ver detalhes de ${product.name}`}
                  >
                    <SmartImage
                      src={product.image}
                      alt={product.imageAlt}
                      objectPosition={product.objectPosition}
                      fallbackLabel={product.name}
                      className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                        product.isSoldOut ? 'grayscale-[45%] opacity-85' : ''
                      }`}
                    />
                    {product.isSoldOut ? (
                      <span className="absolute left-0 top-3 bg-cacau px-3 py-1 text-[11px] font-medium text-areia">
                        Esgotado
                      </span>
                    ) : product.highlight ? (
                      <span className="absolute left-0 top-3 bg-areia/95 px-3 py-1 text-[11px] font-medium text-cacau">
                        {product.highlight}
                      </span>
                    ) : null}
                  </button>

                  <div className="flex flex-1 flex-col pt-4">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left"
                      >
                        <h3 className="font-display text-lg font-medium leading-snug text-cacau transition-colors group-hover:text-terracota-dark sm:text-xl">
                          {product.name}
                        </h3>
                      </button>
                      <span className="shrink-0 text-sm font-semibold text-cacau tabular-nums">
                        {product.priceRange}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-cacau-muted">
                      {product.categoryLabel} · {product.fabricNote}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-cacau/10 pt-3.5">
                      <div className="flex items-center gap-1">
                        {product.sizes.map((size) => {
                          const isSelected = currentSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => onSizeSelect(product.id, size)}
                              aria-pressed={isSelected}
                              className={`min-h-[32px] min-w-[32px] border px-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                                isSelected
                                  ? 'border-cacau bg-cacau font-medium text-areia'
                                  : 'border-transparent text-cacau-soft hover:border-cacau/30 hover:text-cacau'
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {product.isSoldOut ? (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 border border-terracota-dark/60 bg-transparent px-4 py-2.5 text-sm font-medium text-terracota-dark transition-colors hover:bg-terracota-dark hover:text-areia whitespace-nowrap"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span>Avise-me no WhatsApp</span>
                      </a>
                    ) : (
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddClick(product, currentSize)}
                          className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.97] whitespace-nowrap ${
                            recentlyAddedKey === `${product.id}__${currentSize}`
                              ? 'bg-turquesa-dark text-areia'
                              : 'bg-cacau text-areia hover:bg-terracota-dark'
                          }`}
                        >
                          {recentlyAddedKey === `${product.id}__${currentSize}` ? (
                            <>
                              <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                              <span>Adicionado</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag
                                className="h-4 w-4 shrink-0"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              <span>Adicionar</span>
                            </>
                          )}
                        </button>

                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Perguntar sobre esta peça no WhatsApp"
                          aria-label={`Perguntar sobre ${product.name} no WhatsApp`}
                          className="inline-flex min-h-[44px] w-[44px] shrink-0 items-center justify-center border border-cacau/20 text-cacau transition-colors hover:border-turquesa-dark hover:text-turquesa-dark"
                        >
                          <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </article>
                </Reveal>
              );
            })}
          </div>
        )}

        <p className="mt-12 border-t border-cacau/10 pt-6 text-center text-xs leading-relaxed text-cacau-muted">
          Valores de referência — confirme cores, estampas e disponibilidade da semana pelo{' '}
          <a
            href={buildWhatsAppUrl('Olá, Flor de Juá Moda Praia! Gostaria de receber as fotos e os preços das peças disponíveis hoje na loja.')}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-cacau underline decoration-cacau/35 underline-offset-4 hover:text-terracota-dark"
          >
            WhatsApp (74) 9903-4849
          </a>
          .
        </p>
      </div>
    </section>
  );
}

