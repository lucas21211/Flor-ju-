import { useState } from 'react';
import {
  Check,
  ExternalLink,
  MessageCircle,
  Star,
} from 'lucide-react';
import { STORE_INFO, buildWhatsAppUrl } from '../data/catalog';

const RATING_LABELS: Record<number, string> = {
  1: 'Precisa melhorar',
  2: 'Regular',
  3: 'Bom',
  4: 'Muito bom',
  5: 'Excelente',
};

export function ReviewsSection() {
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [copiedNotice, setCopiedNotice] = useState(false);

  const activeRating = hoveredRating ?? selectedRating;

  const handleOpenGoogleReview = () => {
    const trimmed = comment.trim();
    if (!trimmed) return;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(trimmed)
        .then(() => {
          setCopiedNotice(true);
          window.setTimeout(() => setCopiedNotice(false), 5000);
        })
        .catch(() => {
          setCopiedNotice(false);
        });
    }
  };

  const whatsappFeedbackUrl = buildWhatsAppUrl(
    [
      `Olá, Flor de Juá Moda Praia! Deixei uma avaliação de ${selectedRating}/5 estrelas sobre a loja.`,
      comment.trim() ? `Comentário: "${comment.trim()}"` : '',
    ]
      .filter(Boolean)
      .join('\n')
  );

  return (
    <section
      id="avaliacoes"
      className="border-t border-linho-escuro bg-areia py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Resumo honesto da nota da loja */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wider text-terracota-dark">
              Avaliações · Google
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-cacau sm:text-4xl [text-wrap:balance]">
              Sua opinião faz a Flor de Juá brilhar ainda mais
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-cacau-soft">
              Comprou na loja física no Alagadiço ou pediu pelo WhatsApp? Compartilhe como foi sua experiência diretamente no perfil da loja no Google.
            </p>

            <div className="mt-7 flex items-center gap-5 border-t border-linho-escuro pt-6">
              <div>
                <p className="font-display text-4xl font-semibold leading-none text-cacau tabular-nums">
                  {STORE_INFO.googleRating}
                </p>
                <p className="mt-1 text-xs text-cacau-muted">de 5 estrelas</p>
              </div>
              <div className="h-10 w-px bg-linho-escuro" aria-hidden="true" />
              <div>
                <div
                  className="flex items-center gap-1"
                  aria-label="Avaliação média de 5 de 5 estrelas"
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
                <p className="mt-1.5 text-xs text-cacau-muted">
                  Aprox. {STORE_INFO.googleReviewCountNote}
                </p>
              </div>
            </div>

            <a
              href={STORE_INFO.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-turquesa-dark underline decoration-turquesa/40 underline-offset-4 transition-colors hover:text-cacau"
            >
              <span>Ver todas as avaliações no Google</span>
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>

          {/* Card interativo que leva direto para o Google */}
          <div className="rounded-sm border border-linho-escuro bg-linho/45 p-6 sm:p-8 lg:col-span-7">
            <p className="font-display text-xl font-semibold text-cacau">
              Deixe sua avaliação
            </p>
            <p className="mt-1 text-xs text-cacau-muted">
              Escolha sua nota e toque em avaliar — você será direcionado direto para o Google da loja.
            </p>

            {/* Seletor de estrelas */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div
                role="radiogroup"
                aria-label="Selecione uma nota de 1 a 5 estrelas"
                className="flex items-center gap-1.5"
                onMouseLeave={() => setHoveredRating(null)}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= activeRating;
                  return (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={selectedRating === star}
                      aria-label={`${star} ${star === 1 ? 'estrela' : 'estrelas'} — ${RATING_LABELS[star]}`}
                      onMouseEnter={() => setHoveredRating(star)}
                      onClick={() => setSelectedRating(star)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-linho-escuro bg-areia transition-colors hover:border-terracota-dark/60"
                    >
                      <Star
                        className={`h-5 w-5 transition-colors ${
                          isFilled
                            ? 'fill-terracota text-terracota'
                            : 'text-cacau-muted/45'
                        }`}
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <span className="text-sm font-medium text-cacau">
                {activeRating}/5 ·{' '}
                <span className="text-terracota-dark">{RATING_LABELS[activeRating]}</span>
              </span>
            </div>

            {/* Comentário opcional */}
            <div className="mt-5">
              <label
                htmlFor="review-comment"
                className="block text-xs font-medium text-cacau"
              >
                Comentário (opcional)
              </label>
              <textarea
                id="review-comment"
                rows={3}
                maxLength={400}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ex: Atendimento maravilhoso, peças com ótimo caimento e entrega rápida!"
                className="mt-1.5 w-full rounded-sm border border-linho-escuro bg-areia p-3 text-sm text-cacau placeholder:text-cacau-muted/70 focus:border-turquesa-dark focus:outline-none"
              />
              {comment.trim().length > 0 && !copiedNotice && (
                <p className="mt-1.5 text-[11px] text-cacau-muted">
                  Ao abrir o Google, copiamos seu texto automaticamente para facilitar — é só colar lá.
                </p>
              )}
              {copiedNotice && (
                <p
                  role="status"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-turquesa-dark"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Comentário copiado! Agora é só colar na avaliação do Google.</span>
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a
                href={STORE_INFO.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenGoogleReview}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-sm bg-cacau px-6 py-3 text-sm font-medium text-areia transition-colors hover:bg-terracota-dark whitespace-nowrap"
              >
                <Star className="h-4 w-4 fill-areia text-areia" strokeWidth={1.5} aria-hidden="true" />
                <span>Avaliar no Google</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" strokeWidth={1.75} aria-hidden="true" />
              </a>

              <a
                href={whatsappFeedbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm border border-linho-escuro bg-areia px-5 py-3 text-sm font-medium text-cacau transition-colors hover:border-turquesa-dark hover:text-turquesa-dark whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Feedback no WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
