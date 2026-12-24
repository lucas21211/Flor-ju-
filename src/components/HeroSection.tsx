import { ArrowDownRight, MessageCircle } from 'lucide-react';
import { STORE_INFO, buildWhatsAppUrl } from '../data/catalog';
import { MarqueeStrip } from './MarqueeStrip';
import { SmartImage } from './SmartImage';

export function HeroSection() {
  const heroWhatsappUrl = buildWhatsAppUrl(
    'Olá, Flor de Juá! Vi o catálogo online e quero ajuda para escolher minhas peças de moda praia.'
  );

  return (
    <section id="inicio" className="relative pt-16">
      <div className="relative flex min-h-[560px] items-end overflow-hidden bg-cacau sm:min-h-[620px] lg:min-h-[690px]">
        <SmartImage
          src="/src/assets/images/hero_flor_de_jua_1798084422471.jpg"
          alt="Flor de Juá Moda Praia em Juazeiro, biquíni terracota e saída off-white"
          objectPosition="center 22%"
          loading="eager"
          className="animate-hero-photo absolute inset-0 h-full w-full object-cover"
          fallbackLabel="Flor de Juá Moda Praia"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#241C16]/82 via-[#241C16]/32 to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-28 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20">
          <div className="max-w-xl">
            <h1 className="animate-hero-text font-display text-4xl font-semibold leading-[1.08] tracking-tight text-areia sm:text-5xl lg:text-[3.6rem] [text-wrap:balance]">
              Moda praia feita para o sol de Juazeiro
            </h1>

            <p className="animate-hero-text-delay mt-4 max-w-md text-base font-light leading-relaxed text-areia/92 sm:text-[17px]">
              Biquínis, maiôs e saídas com caimento de verdade. Escolha pelo site, receba em casa ou prove na loja no Alagadiço.
            </p>

            <div className="animate-hero-text-delay mt-8 flex flex-wrap items-center gap-3 sm:gap-5">
              <a
                href="#mais-vendidos"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-areia px-7 py-3 text-sm font-medium text-cacau transition-all duration-200 hover:bg-terracota-dark hover:text-areia active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>Ver peças</span>
                <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </a>

              <a
                href={heroWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-areia/75 bg-transparent px-7 py-3 text-sm font-medium text-areia transition-all duration-200 hover:border-areia hover:bg-areia/15 active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-cacau/12 bg-areia">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-4 text-xs text-cacau-soft sm:px-6 sm:text-[13px] lg:px-8">
          <span>{STORE_INFO.address}</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-cacau">
            <span>Entrega em Juazeiro e Petrolina</span>
            <span aria-hidden="true" className="hidden text-cacau/30 sm:inline">
              /
            </span>
            <span>Tamanhos P ao GG</span>
            <span aria-hidden="true" className="hidden text-cacau/30 sm:inline">
              /
            </span>
            <span className="tabular-nums">5,0 no Google</span>
          </div>
        </div>
      </div>

      <MarqueeStrip />
    </section>
  );
}


