import { useEffect, useState } from 'react';
import {
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
} from 'lucide-react';
import { STORE_INFO } from '../data/catalog';
import { getStoreOpenStatus } from '../utils/storeHours';

export function VisitStoreSection() {
  const [storeStatus, setStoreStatus] = useState(() => getStoreOpenStatus());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStoreStatus(getStoreOpenStatus());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const encodedAddress = encodeURIComponent(STORE_INFO.address);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
  const embedMapUrl = mapsApiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
        mapsApiKey
      )}&q=${encodedAddress}&zoom=16&language=pt-BR&region=BR&solution_id=gmp_mcp_codeassist_v1_aistudio`
    : null;

  return (
    <section
      id="visita"
      className="border-t border-linho-escuro bg-linho/50 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-linho-escuro pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wider text-turquesa-dark">
              Loja física · Alagadiço, Juazeiro
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-cacau sm:text-4xl [text-wrap:balance]">
              Visite nossa loja e trace sua rota
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 text-sm text-cacau">
            <Clock
              className={`h-4 w-4 ${
                storeStatus.isOpen ? 'text-turquesa-dark' : 'text-terracota-dark'
              }`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="font-semibold">{storeStatus.label}</span>
            <span aria-hidden="true" className="text-cacau-muted">
              ·
            </span>
            <span className="text-cacau-muted">{storeStatus.detail}</span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 overflow-hidden rounded-sm border border-linho-escuro bg-areia lg:grid-cols-12 lg:items-stretch">
          <div className="relative h-[280px] w-full bg-linho sm:h-[340px] lg:col-span-7 lg:h-full lg:min-h-[340px]">
            {embedMapUrl ? (
              <iframe
                title="Mapa de localização da Flor de Juá Moda Praia em Juazeiro, BA"
                src={embedMapUrl}
                width="100%"
                height="100%"
                loading="lazy"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full border-0"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                <MapPin className="h-8 w-8 text-terracota" strokeWidth={1.5} />
                <p className="mt-3 font-display text-lg font-semibold text-cacau">
                  {STORE_INFO.neighborhood}, Juazeiro - BA
                </p>
                <p className="mt-1 max-w-xs text-xs text-cacau-muted">
                  {STORE_INFO.address}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-6 border-t border-linho-escuro p-6 sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0">
            <div className="space-y-5">
              <div>
                <p className="text-xs text-cacau-muted">Endereço para visita e retirada</p>
                <p className="mt-1.5 font-display text-2xl font-semibold leading-snug text-cacau">
                  {STORE_INFO.address}
                </p>
              </div>

              <div className="border-t border-linho-escuro pt-4">
                <p className="text-xs text-cacau-muted">Horário de atendimento</p>
                <dl className="mt-2.5 space-y-2 text-sm">
                  {STORE_INFO.hoursSummary.map((row) => (
                    <div
                      key={row.days}
                      className="flex items-baseline justify-between gap-4"
                    >
                      <dt className="text-cacau-soft">{row.days}</dt>
                      <dd className="font-medium text-cacau tabular-nums whitespace-nowrap">
                        {row.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-sm bg-cacau px-5 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-terracota-dark whitespace-nowrap"
              >
                <Navigation className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Como chegar</span>
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-sm border border-linho-escuro px-5 py-2.5 text-sm font-medium text-cacau transition-colors hover:border-cacau/40 hover:bg-linho whitespace-nowrap"
              >
                <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Abrir mapa</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
