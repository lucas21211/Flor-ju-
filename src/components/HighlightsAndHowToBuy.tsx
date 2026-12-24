import { MessageCircle } from 'lucide-react';
import { STORE_INFO, buildWhatsAppUrl } from '../data/catalog';
import { Reveal } from './Reveal';
import { SmartImage } from './SmartImage';

const STORE_HIGHLIGHTS = [
  {
    title: 'Tecidos frescos e com FPS 50+',
    detail: 'Poliamida canelada, forro duplo e secagem rápida para o calor de Juazeiro.',
  },
  {
    title: 'Provador na loja',
    detail: `Prove com calma na ${STORE_INFO.address}.`,
  },
  {
    title: 'Entrega em Juazeiro e Petrolina',
    detail: 'Você escolhe as peças aqui e combina a entrega direto pelo WhatsApp.',
  },
  {
    title: 'Tamanhos P ao GG',
    detail: 'Ajuda real para acertar a modelagem e combinar top e calcinha.',
  },
];

const STEPS = [
  {
    title: 'Escolha as peças',
    description: 'Toque no tamanho desejado e adicione quantas peças quiser na sacola.',
  },
  {
    title: 'Revise sua sacola',
    description: 'Confira os modelos e escolha entre entrega em casa ou retirada no Alagadiço.',
  },
  {
    title: 'Combine no WhatsApp',
    description: 'A lista vai pronta em uma mensagem só para a loja confirmar cores e envio.',
  },
];

export function HighlightsAndHowToBuy() {
  const consultUrl = buildWhatsAppUrl(
    'Olá, Flor de Juá! Quero ajuda para escolher peças e saber sobre entrega em Juazeiro e Petrolina.'
  );

  return (
    <>
      <section className="border-t border-cacau/12 bg-linho/50 py-14 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-8">
          <Reveal className="overflow-hidden bg-linho lg:col-span-5">
            <div className="group aspect-[4/5] w-full overflow-hidden">
              <SmartImage
                src="/src/assets/images/saida_linho_areia_1798084425347.jpg"
                alt="Look em linho areia Flor de Juá Moda Praia"
                objectPosition="center 20%"
                fallbackLabel="Flor de Juá Moda Praia"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </Reveal>

          <Reveal delayMs={110} className="lg:col-span-7">
            <h2 className="max-w-lg font-display text-3xl font-semibold leading-tight text-cacau sm:text-4xl [text-wrap:balance]">
              Roupa de sol pensada para vestir bem de verdade
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-cacau-soft sm:text-base">
              A Flor de Juá é uma loja de bairro em Juazeiro com peças selecionadas para o clima quente o ano inteiro — sem enrolação, com atendimento direto de quem entende de caimento.
            </p>

            <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 border-t border-cacau/15 pt-8 sm:grid-cols-2">
              {STORE_HIGHLIGHTS.map((item) => (
                <div key={item.title}>
                  <dt className="font-display text-lg font-medium text-cacau">
                    {item.title}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-cacau-muted">
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>

            <a
              href={consultUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-9 inline-flex min-h-[46px] items-center gap-2 bg-cacau px-6 py-2.5 text-sm font-medium text-areia transition-all duration-200 hover:bg-terracota-dark active:scale-[0.98] whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Chamar no WhatsApp</span>
            </a>
          </Reveal>
        </div>
      </section>

      <section
        id="como-comprar"
        className="bg-cacau py-14 text-areia sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold text-areia sm:text-4xl">
              Como pedir
            </h2>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-12">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delayMs={index * 95}>
                <div className="border-t border-areia/20 pt-5 transition-colors duration-300 hover:border-terracota/70">
                  <span className="text-xs font-medium text-[#E8B8A2] tabular-nums">
                    Passo {index + 1}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-medium text-areia">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-areia/80">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}


