import {
  ArrowDownRight,
  MessageCircle,
  MapPin,
  Shirt,
  Sun,
  Truck,
} from 'lucide-react';
import {
  BUYING_STEPS,
  STORE_DIFFERENTIALS,
  buildWhatsAppUrl,
} from '../data/catalog';

const DIFFERENTIAL_ICONS = [Sun, Shirt, Truck, MapPin];

export function HighlightsAndHowToBuy() {
  const consultUrl = buildWhatsAppUrl(
    'Olá, Flor de Juá! Gostaria de tirar dúvidas sobre peças, tamanhos ou entregas em Juazeiro e Petrolina.'
  );

  return (
    <>
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium tracking-wider text-turquesa-dark">
                Por que comprar conosco
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-cacau sm:text-4xl [text-wrap:balance]">
                Cuidado local em cada detalhe da sua compra
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-cacau-muted">
                Unimos curadoria de tecidos solares ao acolhimento de uma loja de bairro em Juazeiro. Você pode experimentar no provador ou resolver tudo rapidamente pelo WhatsApp.
              </p>
              <a
                href={consultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-sm bg-terracota-dark px-6 py-2.5 text-sm font-medium text-areia shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-cacau whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Combinar atendimento</span>
              </a>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
              {STORE_DIFFERENTIALS.map((item, index) => {
                const Icon = DIFFERENTIAL_ICONS[index % DIFFERENTIAL_ICONS.length];
                return (
                  <div
                    key={item.number}
                    className="group flex flex-col justify-between rounded-sm border border-linho-escuro bg-areia p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-terracota/40 hover:bg-linho/50 hover:shadow-lg hover:shadow-cacau/5 sm:p-8"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-linho text-terracota-dark transition-colors duration-200 group-hover:bg-terracota-dark group-hover:text-areia">
                          <Icon className="h-5 w-5" strokeWidth={1.65} aria-hidden="true" />
                        </span>
                        <span className="text-xs font-medium text-cacau-muted tabular-nums">
                          {item.number} · {item.detail}
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-xl font-semibold text-cacau transition-colors group-hover:text-terracota-dark">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-cacau-muted">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section
        id="como-comprar"
        className="relative overflow-hidden bg-cacau py-16 text-areia sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-terracota/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-turquesa/15 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-medium tracking-wider text-[#F7C6B1]">
                Como comprar
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-areia sm:text-4xl [text-wrap:balance]">
                Do catálogo ao seu verão em três passos simples
              </h2>
            </div>

            <a
              href="#mais-vendidos"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-sm bg-terracota-dark px-6 py-2.5 text-sm font-medium text-areia shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracota whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>Escolher peças agora</span>
              <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
            {BUYING_STEPS.map((step) => (
              <div
                key={step.step}
                className="border-t border-areia/20 pt-7 transition-colors hover:border-terracota/70"
              >
                <span className="font-display text-4xl font-semibold text-terracota tabular-nums sm:text-5xl">
                  {step.step}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-areia sm:text-2xl">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-areia/80">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

