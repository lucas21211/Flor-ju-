const ITEMS = [
  'Moda praia o ano inteiro',
  'Provador no Alagadiço, Juazeiro',
  'Entrega em Juazeiro e Petrolina',
  'Tamanhos P ao GG',
  'Pedido direto no WhatsApp',
  'Poliamida com proteção FPS 50+',
];

export function MarqueeStrip() {
  return (
    <div
      aria-label="Destaques da loja"
      className="marquee-container overflow-hidden border-y border-cacau/15 bg-cacau py-3 text-areia"
    >
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1 ? true : undefined}
            className="flex shrink-0 items-center gap-8 pr-8 text-xs font-medium tracking-[0.06em] uppercase"
          >
            {ITEMS.map((text) => (
              <span key={`${dup}-${text}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{text}</span>
                <span aria-hidden="true" className="text-terracota">
                  •
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
