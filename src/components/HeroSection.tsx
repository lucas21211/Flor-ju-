import { ArrowDownRight, MapPin, MessageCircle, Sparkles, Star, Truck } from 'lucide-react';
import { STORE_INFO, buildWhatsAppUrl } from '../data/catalog';
import { SmartImage } from './SmartImage';

export function HeroSection() {
  const heroWhatsappUrl = buildWhatsAppUrl(
    'Olá, Flor de Juá! Vi o catálogo online e quero ajuda para escolher minhas peças de moda praia.'
  );

  return (
    <section id="inicio" className="relative pt-16">
      <div className="bg-terracota-dark px-4 py-2 text-center text-xs font-medium tracking-wide text-areia sm:text-[13px]">
        <p className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>Verão o ano inteiro no Vale do São Francisco</span>
          <span aria-hidden="true" className="hidden text-areia/60 sm:inline">
            ·
          </span>
          <span className="hidden sm:inline">Provador no Alagadiço</span>
          <span aria-hidden="true" className="hidden text-areia/60 md:inline">
            ·
          </span>
          <span className="hidden md:inline">Entrega em Juazeiro e Petrolina</span>
        </p>
      </div>

      <div className="relative flex min-h-[590px] items-end overflow-hidden bg-cacau sm:min-h-[650px] lg:min-h-[720px]">
        <SmartImage
          src="/src/assets/images/hero_flor_de_jua_1798084422471.jpg"
          alt="Editorial Flor de Juá Moda Praia à beira do rio em Juazeiro, com biquíni terracota e saída de praia off-white"
          objectPosition="center 22%"
          loading="eager"
          className="animate-slow-drift absolute inset-0 h-full w-full object-cover"
          fallbackLabel="Flor de Juá Moda Praia"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#2D241E]/92 via-[#2D241E]/46 to-[#2D241E]/22"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#2D241E]/82 via-[#2D241E]/38 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-terracota/25 blur-3xl"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 px-4 pb-12 pt-20 sm:px-6 sm:pb-16 lg:flex-row lg:items-end lg:px-8 lg:pb-20">
          <div className="animate-solar-fade-up max-w-2xl">
            <p className="mb-4 text-xs font-medium tracking-wider text-areia/90 sm:text-sm">
              {STORE_INFO.cityState} · Alagadiço · Moda praia exclusiva
            </p>

            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-areia sm:text-5xl lg:text-[3.75rem] [text-wrap:balance]">
              Vista o verão{' '}
              <em className="font-normal italic text-[#F7C6B1]">
                em qualquer estação
              </em>{' '}
              no coração de Juazeiro
            </h1>

            <p className="mt-5 max-w-xl text-base font-light leading-relaxed text-areia/92 sm:text-lg">
              Biquínis, maiôs e saídas de sol com caimento impecável, atendimento próximo pelo WhatsApp, provador acolhedor no Alagadiço e entrega rápida para Juazeiro e Petrolina.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <a
                href="#mais-vendidos"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-sm bg-terracota-dark px-8 py-3 text-sm font-medium text-areia shadow-lg shadow-black/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracota whitespace-nowrap shrink-0"
              >
                <span>Ver Coleção</span>
                <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </a>

              <a
                href={heroWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-sm border border-areia/70 bg-[#2D241E]/40 px-8 py-3 text-sm font-medium text-areia backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-areia hover:bg-areia hover:text-cacau whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Falar no WhatsApp</span>
              </a>
            </div>
          </div>

          <a
            href="#mais-vendidos"
            className="animate-solar-fade-up-delay group hidden w-72 shrink-0 overflow-hidden rounded-sm border border-areia/25 bg-[#2D241E]/72 p-4 text-areia shadow-2xl shadow-black/35 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-terracota/70 lg:block"
          >
            <div className="flex items-center gap-3.5">
              <div className="h-20 w-16 shrink-0 overflow-hidden rounded-[2px] bg-cacau">
                <SmartImage
                  src="/src/assets/images/biquini_terracota_solar_1798084423785.jpg"
                  alt="Destaque da coleção: Biquíni Terracota Solar"
                  objectPosition="center 20%"
                  fallbackLabel="Biquíni Terracota"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium tracking-wider text-[#F7C6B1]">
                  Destaque da semana
                </p>
                <p className="mt-1 font-display text-base font-semibold leading-snug text-areia">
                  Biquíni Terracota Solar
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-areia/85 transition-colors group-hover:text-[#F7C6B1]">
                  <span>Explorar vitrine</span>
                  <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </p>
              </div>
            </div>
            <div className="mt-3.5 flex items-center justify-between border-t border-areia/15 pt-3 text-xs text-areia/85">
              <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                <Star className="h-3.5 w-3.5 fill-terracota text-terracota" aria-hidden="true" />
                5,0 no Google
              </span>
              <span className="text-areia/70">P ao GG</span>
            </div>
          </a>
        </div>
      </div>

      <div className="border-b border-cacau-soft bg-cacau text-areia">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-areia/15 lg:px-8">
          <div className="py-5 pr-4 lg:px-6 lg:first:pl-0">
            <p className="flex items-center gap-2 font-display text-lg font-semibold text-areia tabular-nums">
              <Star className="h-4 w-4 fill-terracota text-terracota" aria-hidden="true" />
              <span>5,0 / 5,0</span>
            </p>
            <p className="mt-0.5 text-xs text-areia/75">Nota das clientes no Google</p>
          </div>

          <div className="border-l border-areia/15 py-5 pl-4 lg:border-l-0 lg:px-6">
            <p className="flex items-center gap-2 font-display text-lg font-semibold text-areia">
              <MapPin className="h-4 w-4 text-terracota" strokeWidth={1.75} aria-hidden="true" />
              <span>Provador local</span>
            </p>
            <p className="mt-0.5 text-xs text-areia/75">Rua Mestre Lula, Alagadiço</p>
          </div>

          <div className="border-t border-areia/15 py-5 pr-4 lg:border-t-0 lg:px-6">
            <p className="flex items-center gap-2 font-display text-lg font-semibold text-areia">
              <Truck className="h-4 w-4 text-terracota" strokeWidth={1.75} aria-hidden="true" />
              <span>Entrega rápida</span>
            </p>
            <p className="mt-0.5 text-xs text-areia/75">Juazeiro e Petrolina</p>
          </div>

          <div className="border-l border-t border-areia/15 py-5 pl-4 lg:border-l-0 lg:border-t-0 lg:px-6 lg:last:pr-0">
            <p className="flex items-center gap-2 font-display text-lg font-semibold text-areia">
              <Sparkles className="h-4 w-4 text-terracota" strokeWidth={1.75} aria-hidden="true" />
              <span>Tamanhos P ao GG</span>
            </p>
            <p className="mt-0.5 text-xs text-areia/75">Consultoria pelo WhatsApp</p>
          </div>
        </div>
      </div>
    </section>
  );
}

