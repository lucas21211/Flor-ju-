import { CATEGORIES, type CategoryId, type ProductItem } from '../data/catalog';
import { formatProductCount } from '../utils/catalogStorage';
import { Reveal } from './Reveal';
import { SmartImage } from './SmartImage';

const CATEGORY_MEDIA: Record<
  Exclude<CategoryId, 'todos'>,
  { src: string; alt: string; objectPosition: string }
> = {
  biquinis: {
    src: '/src/assets/images/biquini_terracota_solar_1798084423785.jpg',
    alt: 'Biquínis da Flor de Juá',
    objectPosition: 'center 22%',
  },
  maios: {
    src: '/src/assets/images/maio_turquesa_chico_1798084425275.jpg',
    alt: 'Maiôs da Flor de Juá',
    objectPosition: 'center 22%',
  },
  saidas: {
    src: '/src/assets/images/saida_linho_areia_1798084425347.jpg',
    alt: 'Saídas de praia da Flor de Juá',
    objectPosition: 'center 20%',
  },
  'masculino-infantil': {
    src: '/src/assets/images/sunga_masculina_marinho_1798084830679.jpg',
    alt: 'Moda masculina e infantil',
    objectPosition: 'center 35%',
  },
  acessorios: {
    src: '/src/assets/images/acessorios_palha_sol_1798084427135.jpg',
    alt: 'Acessórios de praia',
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
    <section id="colecoes" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex items-end justify-between gap-4 pb-8">
            <h2 className="font-display text-2xl font-semibold text-cacau sm:text-3xl">
              Comprar por categoria
            </h2>
            <a
              href="#mais-vendidos"
              className="text-xs font-medium text-cacau underline decoration-cacau/35 underline-offset-4 transition-colors hover:text-terracota-dark whitespace-nowrap sm:text-sm"
            >
              Ver tudo
            </a>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {CATEGORIES.map((category, index) => {
            const count = products.filter((item) => item.category === category.id).length;
            const media = CATEGORY_MEDIA[category.id as Exclude<CategoryId, 'todos'>];
            return (
              <Reveal key={category.id} delayMs={index * 70}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(category.id)}
                  className="group relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden bg-linho p-4 text-left active:scale-[0.98] transition-transform duration-200 sm:p-5"
                >
                  {media && (
                    <SmartImage
                      src={media.src}
                      alt={media.alt}
                      objectPosition={media.objectPosition}
                      fallbackLabel={category.title}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  )}

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#241C16]/78 via-[#241C16]/15 to-transparent transition-opacity duration-300 group-hover:from-[#241C16]/88"
                  />

                  <div className="relative z-10 w-full text-areia transition-transform duration-300 group-hover:-translate-y-0.5">
                    <h3 className="font-display text-xl font-medium leading-tight text-areia sm:text-2xl">
                      {category.title}
                    </h3>
                    <p className="mt-1 text-xs text-areia/80 tabular-nums">
                      {formatProductCount(count)}
                    </p>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}


