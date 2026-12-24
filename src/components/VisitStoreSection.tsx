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
      className="border-t border-linho-escuro bg-linho/55 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-linho-escuro pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wider text-turquesa-dark">
              Loja física · Alagadiço, Juazeiro
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-cacau sm:text-4xl [text-wrap:balance]">
              Visite nosso provador e trace sua rota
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

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 rounded-sm border border-linho-escuro bg-areia p-6 sm:p-8 lg:col-span-7">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-linho text-terracota-dark">
                <MapPin className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <p className="mt-4 text-xs text-cacau-muted">
                Endereço para visita e retirada
              </p>
              <p className="mt-1.5 font-display text-2xl font-semibold leading-snug text-cacau sm:text-3xl">
                {STORE_INFO.address}
              </p>
              <p className="mt-2 text-sm text-cacau-soft">
                Atendimento próximo e provador acolhedor no bairro {STORE_INFO.neighborhood}.
              </p>
            </div>

            <div className="flex">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-cacau px-7 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-terracota-dark whitespace-nowrap"
              >
                <Navigation className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Como chegar</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-sm bg-cacau p-6 text-areia sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#F7C6B1]">
                Horário de atendimento
              </p>
              <dl className="mt-5 divide-y divide-areia/15 text-sm">
                {STORE_INFO.hoursSummary.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-baseline justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    <dt className="text-areia/80">{row.days}</dt>
                    <dd className="font-medium text-areia tabular-nums whitespace-nowrap">
                      {row.time}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mt-6 border-t border-areia/15 pt-4 text-xs text-areia/70">
              Entrega rápida em Juazeiro e Petrolina combinada pelo WhatsApp.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

