import { ArrowUpRight, Instagram } from 'lucide-react';
import { INSTAGRAM_POSTS, STORE_INFO } from '../data/catalog';
import { SmartImage } from './SmartImage';

export function InstagramGallery() {
  return (
    <section className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 pb-10 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wider text-turquesa-dark">
              Galeria social · Provadores e novidades
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-cacau sm:text-4xl">
              Siga {STORE_INFO.instagramHandle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cacau-muted">
              Acompanhe reposições semanais, combinações no provador e dicas de peças frescas para os dias de sol em Juazeiro.
            </p>
          </div>

          <a
            href={STORE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-terracota-dark px-6 py-2.5 text-sm font-medium text-areia shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-cacau whitespace-nowrap shrink-0"
          >
            <Instagram className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Abrir Instagram</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {INSTAGRAM_POSTS.map((post) => (
            <a
              key={post.id}
              href={STORE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-[3/4] overflow-hidden rounded-sm bg-linho shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cacau/20"
              aria-label={`Ver publicação no Instagram: ${post.caption}`}
            >
              <SmartImage
                src={post.image}
                alt={post.alt}
                objectPosition={post.objectPosition}
                fallbackLabel={STORE_INFO.instagramHandle}
                className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
                  post.scaleClass ?? ''
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#2D241E]/88 via-[#2D241E]/22 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100"
              />
              <span
                aria-hidden="true"
                className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#2D241E]/60 text-areia opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <Instagram className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-3 text-areia transition-transform duration-200 group-hover:-translate-y-0.5">
                <p className="text-[11px] font-medium text-[#F7C6B1]">{post.label}</p>
                <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-areia/95">
                  {post.caption}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

