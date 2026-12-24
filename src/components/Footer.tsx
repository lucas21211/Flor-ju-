import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import { STORE_INFO, buildWhatsAppUrl } from '../data/catalog';
import { getStoreOpenStatus } from '../utils/storeHours';

interface FooterProps {
  isAdmin?: boolean;
  onSecretAdminOpen?: () => void;
}

export function Footer({ isAdmin = false, onSecretAdminOpen }: FooterProps) {
  const [copied, setCopied] = useState(false);
  const [storeStatus, setStoreStatus] = useState(() => getStoreOpenStatus());
  const [secretTaps, setSecretTaps] = useState<number[]>([]);

  const handleCopyrightTap = () => {
    if (!onSecretAdminOpen) return;
    const now = Date.now();
    const recent = [...secretTaps.filter((t) => now - t < 3000), now];
    if (recent.length >= 5) {
      setSecretTaps([]);
      onSecretAdminOpen();
    } else {
      setSecretTaps(recent);
    }
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStoreStatus(getStoreOpenStatus());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    STORE_INFO.address
  )}`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(STORE_INFO.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const footerWhatsappUrl = buildWhatsAppUrl(
    'Olá, Flor de Juá Moda Praia! Gostaria de falar com a loja sobre endereço, horário ou pedidos.'
  );

  return (
    <footer id="contato" className="bg-cacau text-areia">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <a
              href="#inicio"
              className="font-display text-2xl font-semibold tracking-tight text-areia"
            >
              {STORE_INFO.name}
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#DDD2C7]">
              Moda praia pensada para acompanhar o brilho e o frescor de Juazeiro em todas as estações. Provador acolhedor no Alagadiço e envio rápido para Juazeiro e Petrolina.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={footerWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-turquesa-dark px-5 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-turquesa whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Chamar no WhatsApp</span>
              </a>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#DDD2C7]/35 px-4 py-2.5 text-sm font-medium text-areia transition-colors hover:border-areia hover:bg-areia/10 whitespace-nowrap"
              >
                <Instagram className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{STORE_INFO.instagramHandle}</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            <div>
              <h3 className="flex items-center gap-2 text-xs font-medium tracking-wider text-terracota">
                <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Endereço e Retirada</span>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-areia">
                {STORE_INFO.address}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-turquesa underline decoration-turquesa/40 underline-offset-4 transition-colors hover:text-areia"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Como chegar</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#DDD2C7] underline decoration-[#DDD2C7]/40 underline-offset-4 transition-colors hover:text-areia"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-turquesa" aria-hidden="true" />
                      <span>Endereço copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiar endereço</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-xs font-medium tracking-wider text-terracota">
                <Phone className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Telefone e WhatsApp</span>
              </h3>
              <a
                href={footerWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-base font-medium text-areia tabular-nums transition-colors hover:text-terracota"
              >
                {STORE_INFO.phoneDisplay}
              </a>
              <p className="mt-2 text-xs leading-relaxed text-[#DDD2C7]">
                Atendimento direto para dúvidas sobre modelagem, cores, tamanhos e entrega em Juazeiro e Petrolina.
              </p>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-xs font-medium tracking-wider text-terracota">
                <Clock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Horário de Funcionamento</span>
              </h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                {STORE_INFO.hoursSummary.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-baseline justify-between gap-4 border-b border-areia/10 pb-2 last:border-b-0"
                  >
                    <dt className="text-[#DDD2C7]">{row.days}</dt>
                    <dd className="font-medium text-areia tabular-nums whitespace-nowrap">
                      {row.time}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-[#DDD2C7]">
                <span className="font-semibold text-areia">{storeStatus.label}</span>
                <span aria-hidden="true"> · </span>
                <span>{storeStatus.detail}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-areia/12 pt-8 text-xs text-[#C7B9AC] sm:flex-row sm:items-center">
          <p onClick={handleCopyrightTap} className="select-none">
            © {new Date().getFullYear()} {STORE_INFO.name}. Todos os direitos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p>
              Juazeiro, Bahia · CEP {STORE_INFO.postalCode}
            </p>
            {onSecretAdminOpen && (
              <button
                type="button"
                onClick={onSecretAdminOpen}
                className="inline-flex min-h-[28px] items-center gap-1.5 text-[11px] text-[#C7B9AC]/75 transition-colors hover:text-areia"
              >
                <Lock className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                <span>{isAdmin ? 'Editar catálogo' : 'Área da loja'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
