import { Instagram } from 'lucide-react';
import { INSTAGRAM_POSTS, STORE_INFO } from '../data/catalog';
import { Reveal } from './Reveal';
import { SmartImage } from './SmartImage';

export function InstagramGallery() {
  return (
    <section className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold text-cacau sm:text-3xl">
              No Instagram
            </h2>
            <p className="mt-1 text-sm text-cacau-muted">
              Novidades e provadores toda semana em {STORE_INFO.instagramHandle}
            </p>
          </div>

          <a
            href={STORE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-2 self-start text-sm font-medium text-cacau underline decoration-cacau/35 underline-offset-4 transition-colors hover:text-terracota-dark whitespace-nowrap shrink-0 sm:self-auto"
          >
            <Instagram className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Seguir {STORE_INFO.instagramHandle}</span>
          </a>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          {INSTAGRAM_POSTS.map((post, index) => (
            <Reveal key={post.id} delayMs={index * 55}>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-[3/4] overflow-hidden bg-linho"
                aria-label={`Ver publicação no Instagram: ${post.caption}`}
              >
                <SmartImage
                  src={post.image}
                  alt={post.alt}
                  objectPosition={post.objectPosition}
                  fallbackLabel={STORE_INFO.instagramHandle}
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                    post.scaleClass ?? ''
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#241C16]/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                />
                <div className="absolute inset-x-0 bottom-0 translate-y-2 p-3 text-areia opacity-0 transition-all duration-250 group-hover:translate-y-0 group-hover:opacity-100">
                  <p className="line-clamp-2 text-xs leading-snug">
                    {post.caption}
                  </p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}


