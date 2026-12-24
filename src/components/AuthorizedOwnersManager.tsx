import { useState, type FormEvent } from 'react';
import { Trash2, UserPlus, Users } from 'lucide-react';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../firebase';
import type { AuthorizedEmailEntry } from '../services/firestoreCatalog';

interface AuthorizedOwnersManagerProps {
  emails: AuthorizedEmailEntry[];
  isBusy: boolean;
  onAddEmail: (email: string) => Promise<void>;
  onRemoveEmail: (email: string) => Promise<void>;
  onBack: () => void;
}

export function AuthorizedOwnersManager({
  emails,
  isBusy,
  onAddEmail,
  onRemoveEmail,
  onBack,
}: AuthorizedOwnersManagerProps) {
  const [newEmail, setNewEmail] = useState('');
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const cleaned = newEmail.trim().toLowerCase();
    if (!cleaned) return;
    await onAddEmail(cleaned);
    setNewEmail('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-cacau">
            <Users className="h-5 w-5 text-turquesa-dark" strokeWidth={1.75} aria-hidden="true" />
            <span>E-mails com acesso ao catálogo</span>
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-cacau-muted">
            Qualquer pessoa com o e-mail Google abaixo poderá entrar no site e editar, pausar, duplicar ou adicionar peças automaticamente.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="shrink-0 text-xs font-medium text-cacau-muted underline underline-offset-4 hover:text-cacau"
        >
          Voltar à lista
        </button>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="rounded-sm border border-linho-escuro bg-linho/40 p-4"
      >
        <label htmlFor="owner-email-input" className="block text-xs font-medium text-cacau">
          Autorizar novo dono ou colaborador (e-mail Google)
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="owner-email-input"
            type="email"
            required
            maxLength={120}
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Ex: novodono@gmail.com"
            className="min-h-[44px] flex-1 rounded-sm border border-linho-escuro bg-areia px-3.5 text-sm text-cacau placeholder:text-cacau-muted/70 focus:border-turquesa-dark focus:outline-none"
          />
          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-turquesa-dark px-5 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-cacau disabled:opacity-60 whitespace-nowrap"
          >
            <UserPlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{isBusy ? 'Salvando...' : 'Autorizar'}</span>
          </button>
        </div>
      </form>

      <div>
        <p className="text-xs font-medium text-cacau-muted">Pessoas autorizadas</p>
        <ul className="mt-2 divide-y divide-linho-escuro border-y border-linho-escuro">
          <li className="flex items-center justify-between gap-3 py-3.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-cacau">
                {BOOTSTRAPPED_ADMIN_EMAIL}
              </p>
              <p className="text-xs text-turquesa-dark">Proprietário principal</p>
            </div>
          </li>

          {emails.length === 0 ? (
            <li className="py-5 text-center text-xs text-cacau-muted">
              Nenhum outro e-mail autorizado ainda. Digite acima o Gmail do novo dono para liberar o acesso imediatamente.
            </li>
          ) : (
            emails.map((entry) => (
              <li
                key={entry.email}
                className="flex items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-cacau">{entry.email}</p>
                  <p className="text-xs text-cacau-muted">
                    Pode adicionar, editar, pausar e excluir peças
                  </p>
                </div>

                {confirmRemove === entry.email ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        void onRemoveEmail(entry.email);
                        setConfirmRemove(null);
                      }}
                      className="min-h-[34px] rounded-sm bg-terracota-dark px-3 text-xs font-medium text-areia hover:bg-cacau disabled:opacity-60"
                    >
                      Remover
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(null)}
                      className="min-h-[34px] rounded-sm border border-linho-escuro px-2.5 text-xs text-cacau-soft hover:text-cacau"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmRemove(entry.email)}
                    aria-label={`Remover acesso de ${entry.email}`}
                    className="inline-flex min-h-[36px] shrink-0 items-center justify-center rounded-sm border border-linho-escuro px-2.5 text-cacau-muted transition-colors hover:border-terracota-dark/50 hover:text-terracota-dark disabled:opacity-45"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                )}
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
