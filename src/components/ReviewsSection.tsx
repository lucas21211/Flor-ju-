import { ExternalLink, Star } from 'lucide-react';
import { STORE_INFO } from '../data/catalog';

export function ReviewsSection() {
  return (
    <section
      id="avaliacoes"
      className="border-t border-linho-escuro bg-areia py-12 sm:py-14"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-5">
          <div>
            <p className="font-display text-4xl font-semibold leading-none text-cacau tabular-nums">
              {STORE_INFO.googleRating}
            </p>
            <p className="mt-1 text-xs text-cacau-muted">de 5 estrelas</p>
          </div>
          <div className="hidden h-10 w-px bg-linho-escuro sm:block" aria-hidden="true" />
          <div>
            <div
              className="flex items-center gap-1"
              aria-label="Avaliação média de 5 de 5 estrelas no Google"
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className="h-4 w-4 fill-terracota text-terracota"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="mt-1 text-xs text-cacau-muted">
              Aprox. {STORE_INFO.googleReviewCountNote} no Google
            </p>
          </div>
        </div>

        <a
          href={STORE_INFO.googleReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-sm bg-cacau px-6 py-2.5 text-sm font-medium text-areia transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracota-dark whitespace-nowrap shrink-0"
        >
          <Star className="h-4 w-4 fill-areia text-areia" strokeWidth={1.5} aria-hidden="true" />
          <span>Avaliar no Google</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-80" strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

