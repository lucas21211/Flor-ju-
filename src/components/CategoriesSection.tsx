import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES, type CategoryId, type ProductItem } from '../data/catalog';
import { formatProductCount } from '../utils/catalogStorage';
import { SmartImage } from './SmartImage';

const CATEGORY_MEDIA: Record<
  Exclude<CategoryId, 'todos'>,
  { src: string; alt: string; objectPosition: string }
> = {
  biquinis: {
    src: '/src/assets/images/biquini_terracota_solar_1798084423785.jpg',
    alt: 'Categoria Biquínis — biquíni terracota solar da Flor de Juá',
    objectPosition: 'center 22%',
  },
  maios: {
    src: '/src/assets/images/maio_turquesa_chico_1798084425275.jpg',
    alt: 'Categoria Maiôs — maiô turquesa elegante da Flor de Juá',
    objectPosition: 'center 22%',
  },
  saidas: {
    src: '/src/assets/images/saida_linho_areia_1798084425347.jpg',
    alt: 'Categoria Saídas de Praia — saída em linho areia leve',
    objectPosition: 'center 20%',
  },
  'masculino-infantil': {
    src: '/src/assets/images/sunga_masculina_marinho_1798084830679.jpg',
    alt: 'Categoria Masculino e Infantil — sunga azul marinho',
    objectPosition: 'center 35%',
  },
  acessorios: {
    src: '/src/assets/images/acessorios_palha_sol_1798084427135.jpg',
    alt: 'Categoria Acessórios — bolsa e chapéu de palha artesanal',
    objectPosition: 'center 45%',
  },
};

interface CategoriesSectionProps {
  products: ProductItem[];
  onSelectCategory: (category: CategoryId) => void;
}

export function CategoriesSection({
  products,
  onSelectCategory,
}: CategoriesSectionProps) {
  return (
    <section id="colecoes" className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-linho-escuro pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wider text-turquesa-dark">
              Curadoria por categoria
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-cacau sm:text-4xl [text-wrap:balance]">
              Coleções pensadas para o sol do Vale do São Francisco
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-cacau-muted">
            Toque em uma categoria para filtrar diretamente a vitrine e escolher suas peças favoritas.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((category) => {
            const count = products.filter((item) => item.category === category.id).length;
            const media = CATEGORY_MEDIA[category.id as Exclude<CategoryId, 'todos'>];
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="group relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden rounded-sm bg-cacau p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cacau/20 sm:aspect-[3/4] lg:aspect-[3/4.2]"
              >
                {media && (
                  <SmartImage
                    src={media.src}
                    alt={media.alt}
                    objectPosition={media.objectPosition}
                    fallbackLabel={category.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#2D241E]/92 via-[#2D241E]/35 to-[#2D241E]/20 transition-opacity duration-300 group-hover:from-[#2D241E]/95"
                />

                <div className="relative z-10 flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-medium text-areia/90 tabular-nums">
                    {category.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-7 rounded-[1px] shadow-sm"
                    style={{ backgroundColor: category.swatchHex }}
                  />
                </div>

                <div className="relative z-10 w-full text-areia">
                  <h3 className="font-display text-2xl font-semibold leading-tight text-areia transition-colors group-hover:text-[#F7C6B1]">
                    {category.title}
                  </h3>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-areia/85">
                    {category.subtitle}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-areia/20 pt-3 text-xs font-medium text-areia">
                    <span className="tabular-nums">{formatProductCount(count)}</span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-areia/15 text-areia backdrop-blur-sm transition-colors duration-200 group-hover:bg-terracota-dark">
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

