import { useEffect, useState } from 'react';
import {
  Clock,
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

  const encodedAddress = encodeURIComponent(STORE_INFO.address);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;

  return (
    <section
      id="visita"
      className="border-t border-cacau/12 bg-linho/45 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-semibold text-cacau sm:text-4xl">
              Passe na loja
            </h2>
            <p className="mt-3 font-display text-xl font-medium text-cacau sm:text-2xl">
              {STORE_INFO.address}
            </p>
            <p className="mt-2 inline-flex items-center gap-2 text-sm text-cacau-soft">
              <Clock
                className={`h-4 w-4 ${
                  storeStatus.isOpen ? 'text-turquesa-dark' : 'text-terracota-dark'
                }`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-medium text-cacau">{storeStatus.label}</span>
              <span aria-hidden="true" className="text-cacau-muted">
                ·
              </span>
              <span>{storeStatus.detail}</span>
            </p>

            <div className="mt-7 flex">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-cacau px-7 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-terracota-dark whitespace-nowrap"
              >
                <Navigation className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Como chegar</span>
              </a>
            </div>
          </div>

          <div className="border-t border-cacau/15 pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
            <p className="text-xs font-medium text-cacau-muted">
              Horários de atendimento
            </p>
            <dl className="mt-4 divide-y divide-cacau/12 text-sm">
              {STORE_INFO.hoursSummary.map((row) => (
                <div
                  key={row.days}
                  className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <dt className="text-cacau-soft">{row.days}</dt>
                  <dd className="font-medium text-cacau tabular-nums whitespace-nowrap">
                    {row.time}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 flex items-center gap-1.5 text-xs text-cacau-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Bairro {STORE_INFO.neighborhood} · Juazeiro e Petrolina</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}


