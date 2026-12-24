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
      className="border-y border-linho-escuro bg-linho/55 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wider text-terracota-dark">
              Catálogo digital · Mais vendidos
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-cacau sm:text-4xl [text-wrap:balance]">
              Vitrine de peças selecionadas
            </h2>
          </div>

          <p className="text-sm text-cacau-muted tabular-nums">
            {filteredProducts.length === products.length
              ? `${products.length} ${products.length === 1 ? 'peça' : 'peças'} no catálogo`
              : `Exibindo ${filteredProducts.length} de ${products.length} ${
                  filteredProducts.length === 1 ? 'peça' : 'peças'
                }`}
          </p>
        </div>

        {/* Barra interativa de busca, categorias e tamanhos */}
        <div className="mt-8 rounded-sm border border-linho-escuro bg-areia p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cacau-muted"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                id="busca-catalogo"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar por peça, tecido ou estilo (ex: biquíni, linho)..."
                aria-label="Buscar produtos no catálogo"
                className="min-h-[44px] w-full rounded-sm border border-linho-escuro bg-linho/35 py-2.5 pl-10 pr-10 text-sm text-cacau placeholder:text-cacau-muted/80 transition-colors focus:border-turquesa-dark focus:bg-areia focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Limpar busca"
                  className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm text-cacau-muted transition-colors hover:bg-linho hover:text-cacau"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="text-xs font-medium text-cacau-muted whitespace-nowrap">
                Tamanho
              </span>
              <div
                role="group"
                aria-label="Filtrar produtos por tamanho"
                className="flex flex-wrap items-center gap-1 rounded-sm border border-linho-escuro bg-linho/40 p-1"
              >
                {SIZE_FILTER_OPTIONS.map((sizeOption) => {
                  const isActive = activeSize === sizeOption.id;
                  return (
                    <button
                      key={sizeOption.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSizeFilterChange(sizeOption.id)}
                      className={`min-h-[34px] min-w-[38px] rounded-[2px] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-terracota-dark text-areia'
                          : 'text-cacau-soft hover:bg-areia hover:text-cacau'
                      }`}
                    >
                      {sizeOption.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-3 border-t border-linho-escuro pt-4 md:flex-row md:items-center">
            <div
              role="tablist"
              aria-label="Filtrar produtos por categoria"
              className="flex flex-wrap items-center gap-1"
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
                    className={`min-h-[36px] rounded-[2px] px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                      isActive
                        ? 'bg-cacau text-areia'
                        : 'text-cacau-soft hover:bg-linho hover:text-cacau'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[36px] items-center gap-1.5 self-start text-xs font-medium text-terracota-dark underline decoration-terracota/40 underline-offset-4 transition-colors hover:text-cacau whitespace-nowrap shrink-0 md:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Limpar filtros</span>
              </button>
            )}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-sm border border-linho-escuro bg-areia px-6 py-14 text-center sm:px-10">
            <Search
              className="mx-auto h-7 w-7 text-terracota"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <h3 className="mt-4 font-display text-2xl font-semibold text-cacau">
              Nenhuma peça encontrada com esses filtros
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-cacau-muted">
              Tente alterar o tamanho selecionado, trocar de categoria ou buscar por outro termo. Se preferir, consulte nossa equipe no WhatsApp sobre reposições semanais.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-cacau px-6 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-terracota-dark whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Limpar filtros</span>
              </button>
              <a
                href={emptySearchWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-turquesa-dark px-6 py-2.5 text-sm font-medium text-turquesa-dark transition-colors hover:bg-turquesa-dark hover:text-areia whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Consultar no WhatsApp</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const currentSize = selectedSizes[product.id] ?? product.sizes[0];
              const whatsappUrl = product.isSoldOut
                ? buildRestockWhatsAppUrl(product.name, currentSize)
                : buildProductWhatsAppUrl(product.name, currentSize);

              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-sm border border-linho-escuro bg-areia shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-terracota/40 hover:shadow-xl hover:shadow-cacau/10"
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
                      className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
                        product.isSoldOut ? 'grayscale-[40%] opacity-90' : ''
                      }`}
                    />
                    {product.isSoldOut ? (
                      <span className="absolute left-3 top-3 rounded-sm bg-cacau/92 px-2.5 py-1 text-[11px] font-medium tracking-wide text-areia shadow-sm">
                        Esgotado
                      </span>
                    ) : product.highlight ? (
                      <span className="absolute left-3 top-3 rounded-sm bg-turquesa-dark/92 px-2.5 py-1 text-[11px] font-medium tracking-wide text-areia shadow-sm backdrop-blur-sm">
                        {product.highlight}
                      </span>
                    ) : null}
                  </button>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-xs text-cacau-muted">
                      <span>{product.categoryLabel}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="mt-1.5 text-left"
                    >
                      <h3 className="font-display text-xl font-semibold text-cacau transition-colors group-hover:text-terracota-dark">
                        {product.name}
                      </h3>
                    </button>

                    <p className="mt-1.5 text-xs text-cacau-muted">
                      {product.fabricNote}
                    </p>

                    <p className="mt-4 font-display text-xl font-semibold text-terracota-dark tabular-nums">
                      {product.priceRange}
                    </p>

                    <div className="mt-5 border-t border-linho-escuro pt-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-cacau-muted">Tamanho</span>
                        <div className="flex items-center gap-1.5">
                          {product.sizes.map((size) => {
                            const isSelected = currentSize === size;
                            return (
                              <button
                                key={size}
                                type="button"
                                onClick={() => onSizeSelect(product.id, size)}
                                aria-pressed={isSelected}
                                className={`min-h-[34px] min-w-[36px] rounded-[2px] border px-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
                      </div>

                      {product.isSoldOut ? (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-sm border border-terracota-dark/55 bg-terracota/10 px-4 py-2.5 text-sm font-medium text-terracota-dark transition-colors hover:bg-terracota-dark hover:text-areia whitespace-nowrap"
                        >
                          <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                          <span>Avise-me no WhatsApp</span>
                        </a>
                      ) : (
                        <div className="mt-4 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAddClick(product, currentSize)}
                            className={`flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm font-medium shadow-sm transition-all duration-200 whitespace-nowrap ${
                              recentlyAddedKey === `${product.id}__${currentSize}`
                                ? 'bg-cacau text-areia'
                                : 'bg-turquesa-dark text-areia hover:-translate-y-px hover:bg-cacau hover:shadow-md'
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
                            title="Perguntar só sobre esta peça no WhatsApp"
                            aria-label={`Perguntar sobre ${product.name} no WhatsApp`}
                            className="inline-flex min-h-[46px] w-[46px] shrink-0 items-center justify-center rounded-sm border border-linho-escuro bg-areia text-turquesa-dark transition-colors hover:border-turquesa-dark hover:bg-turquesa/10"
                          >
                            <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-10 text-center text-xs leading-relaxed text-cacau-muted">
          Catálogo ilustrativo organizado por linha com valores de referência. Como o estoque oficial da Flor de Juá Moda Praia é atualizado semanalmente na loja, confirme peças, estampas e preços vigentes diretamente pelo{' '}
          <a
            href={buildWhatsAppUrl('Olá, Flor de Juá Moda Praia! Gostaria de receber as fotos e os preços das peças disponíveis hoje na loja.')}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-turquesa-dark underline decoration-turquesa/40 underline-offset-4 hover:text-cacau"
          >
            WhatsApp (74) 9903-4849
          </a>{' '}
          ou pelo{' '}
          <a
            href="https://www.instagram.com/flordejuamodapraia/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-terracota-dark underline decoration-terracota/40 underline-offset-4 hover:text-cacau"
          >
            Instagram @flordejuamodapraia
          </a>
          .
        </p>
      </div>
    </section>
  );
}
