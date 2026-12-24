import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Instagram,
  Link2,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { ProductItem } from '../data/catalog';
import type { AuthorizedEmailEntry } from '../services/firestoreCatalog';
import { parseImportedCatalog } from '../utils/catalogStorage';
import {
  AdminProductForm,
  createEmptyProductForm,
  type ProductFormState,
} from './AdminProductForm';
import { AuthorizedOwnersManager } from './AuthorizedOwnersManager';
import { InstagramCardGenerator } from './InstagramCardGenerator';
import { SmartImage } from './SmartImage';

type ListStatusFilter = 'todas' | 'ativas' | 'esgotadas' | 'pausadas';

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function formatGoogleAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/popup-blocked')) {
    return 'O navegador bloqueou a janela do Google. Clique em "Abrir em nova aba" abaixo e tente novamente.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'A janela de login foi fechada antes de concluir. Tente novamente.';
  }
  if (raw.includes('auth/cancelled-popup-request')) {
    return 'Login cancelado porque outra janela já estava aberta. Clique novamente.';
  }
  if (raw.includes('auth/unauthorized-domain')) {
    return 'Este endereço ainda não está autorizado no Firebase Authentication (Domínios autorizados).';
  }
  if (raw.includes('auth/network-request-failed')) {
    return 'Sem conexão com o servidor de login. Verifique sua internet e tente novamente.';
  }
  return `Não foi possível entrar com Google: ${raw}`;
}

interface CatalogAdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  products: ProductItem[];
  isUsingFallback: boolean;
  authReady: boolean;
  authUser: User | null;
  isAdmin: boolean;
  isMainOwner: boolean;
  authorizedEmails: AuthorizedEmailEntry[];
  adminChecking: boolean;
  isSyncing: boolean;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProduct: (product: ProductItem, isNew: boolean) => Promise<void>;
  onTogglePause: (product: ProductItem) => Promise<void>;
  onToggleSoldOut: (product: ProductItem) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onSeedDefaults: () => Promise<void>;
  onImportProducts: (items: ProductItem[]) => Promise<void>;
  onAddAuthorizedEmail: (email: string) => Promise<void>;
  onRemoveAuthorizedEmail: (email: string) => Promise<void>;
}

export function CatalogAdminPanel({
  isOpen,
  onClose,
  products,
  isUsingFallback,
  authReady,
  authUser,
  isAdmin,
  isMainOwner,
  authorizedEmails,
  adminChecking,
  isSyncing,
  onSignInGoogle,
  onSignOut,
  onSaveProduct,
  onTogglePause,
  onToggleSoldOut,
  onDeleteProduct,
  onSeedDefaults,
  onImportProducts,
  onAddAuthorizedEmail,
  onRemoveAuthorizedEmail,
}: CatalogAdminPanelProps) {
  const [mode, setMode] = useState<'list' | 'form' | 'instagram' | 'owners'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isDuplicating, setIsDuplicating] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [initialForm, setInitialForm] = useState<ProductFormState>(() =>
    createEmptyProductForm()
  );
  const [instagramProduct, setInstagramProduct] = useState<ProductItem | null>(null);
  const [listSearch, setListSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ListStatusFilter>('todas');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [uidCopied, setUidCopied] = useState(false);
  const [panelLinkCopied, setPanelLinkCopied] = useState(false);

  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const pausedCount = useMemo(
    () => products.filter((p) => p.isPaused).length,
    [products]
  );

  const soldOutCount = useMemo(
    () => products.filter((p) => !p.isPaused && p.isSoldOut).length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = normalizeSearch(listSearch);
    return products.filter((item) => {
      if (statusFilter === 'ativas' && (item.isPaused || item.isSoldOut)) return false;
      if (statusFilter === 'esgotadas' && (item.isPaused || !item.isSoldOut)) return false;
      if (statusFilter === 'pausadas' && !item.isPaused) return false;
      if (!q) return true;
      return (
        normalizeSearch(item.name).includes(q) ||
        normalizeSearch(item.categoryLabel).includes(q) ||
        normalizeSearch(item.priceRange).includes(q)
      );
    });
  }, [products, listSearch, statusFilter]);

  if (!isOpen) return null;

  const openNewForm = () => {
    setEditingId(null);
    setIsDuplicating(false);
    setInitialForm(createEmptyProductForm('biquinis'));
    setFormKey((k) => k + 1);
    setFeedback(null);
    setMode('form');
  };

  const openEditForm = (product: ProductItem) => {
    setEditingId(product.id);
    setIsDuplicating(false);
    setInitialForm({
      name: product.name,
      category: product.category,
      priceRange: product.priceRange,
      sizes: [...product.sizes],
      fabricNote: product.fabricNote,
      highlight: product.highlight ?? '',
      description: product.description,
      image: product.image,
      isPaused: Boolean(product.isPaused),
      isSoldOut: Boolean(product.isSoldOut),
    });
    setFormKey((k) => k + 1);
    setFeedback(null);
    setMode('form');
  };

  const openDuplicateForm = (product: ProductItem) => {
    setEditingId(null);
    setIsDuplicating(true);
    setInitialForm({
      name: `${product.name} (nova cor)`.slice(0, 100),
      category: product.category,
      priceRange: product.priceRange,
      sizes: [...product.sizes],
      fabricNote: product.fabricNote,
      highlight: product.highlight ?? '',
      description: product.description,
      image: product.image,
      isPaused: false,
      isSoldOut: false,
    });
    setFormKey((k) => k + 1);
    setFeedback(null);
    setMode('form');
  };

  const openInstagramGenerator = (product: ProductItem) => {
    setInstagramProduct(product);
    setFeedback(null);
    setMode('instagram');
  };

  const handleSignInClick = async () => {
    setFeedback(null);
    setIsBusy(true);
    try {
      await onSignInGoogle();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatGoogleAuthError(err),
      });
    } finally {
      setIsBusy(false);
    }
  };

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const panelDirectUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?painel=1`
      : '?painel=1';

  const handleAddEmail = async (email: string) => {
    setIsBusy(true);
    setFeedback(null);
    try {
      await onAddAuthorizedEmail(email);
      setFeedback({
        type: 'success',
        text: `${email} autorizado! Assim que entrar com esse e-mail Google no site, já poderá editar o catálogo.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error && err.message.includes('válido')
            ? err.message
            : 'Não foi possível autorizar este e-mail agora.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleRemoveEmail = async (email: string) => {
    setIsBusy(true);
    setFeedback(null);
    try {
      await onRemoveAuthorizedEmail(email);
      setFeedback({
        type: 'success',
        text: `Acesso de ${email} removido.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Não foi possível remover este e-mail agora.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopyUid = async () => {
    if (!authUser) return;
    try {
      await navigator.clipboard.writeText(authUser.uid);
      setUidCopied(true);
      window.setTimeout(() => setUidCopied(false), 2500);
    } catch {
      setUidCopied(false);
    }
  };

  const handleCopyPanelLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?painel=1`;
    try {
      await navigator.clipboard.writeText(url);
      setPanelLinkCopied(true);
      setFeedback({
        type: 'success',
        text: 'Link do painel copiado! Salve nos favoritos ou envie para o seu celular.',
      });
      window.setTimeout(() => setPanelLinkCopied(false), 2500);
    } catch {
      setPanelLinkCopied(false);
      setFeedback({
        type: 'error',
        text: `Não foi possível copiar automaticamente. Link: ${url}`,
      });
    }
  };

  const handlePauseClick = async (product: ProductItem) => {
    setIsBusy(true);
    setFeedback(null);
    try {
      await onTogglePause(product);
      setFeedback({
        type: 'success',
        text: !product.isPaused
          ? `"${product.name}" pausada (oculta da vitrine pública).`
          : `"${product.name}" reativada na vitrine pública.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Erro ao atualizar o status da peça no banco de dados.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSubmitProduct = async (
    updatedItem: ProductItem,
    saveAndAddAnother: boolean
  ) => {
    setIsBusy(true);
    setFeedback(null);
    try {
      await onSaveProduct(updatedItem, !editingId);
      if (saveAndAddAnother && !editingId) {
        setIsDuplicating(false);
        setFeedback({
          type: 'success',
          text: `"${updatedItem.name}" publicada! Pode cadastrar a próxima peça.`,
        });
      } else {
        setMode('list');
        setEditingId(null);
        setIsDuplicating(false);
        setFeedback({
          type: 'success',
          text: editingId
            ? `"${updatedItem.name}" atualizada para todos os clientes.`
            : `"${updatedItem.name}" publicada na vitrine online.`,
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error && err.message.includes('foto')
            ? err.message
            : 'Erro ao salvar no Firebase. Confira o tamanho da foto e suas permissões.',
      });
      throw err;
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    const target = products.find((p) => p.id === id);
    setIsBusy(true);
    setFeedback(null);
    try {
      await onDeleteProduct(id);
      setConfirmDeleteId(null);
      setFeedback({
        type: 'success',
        text: target ? `"${target.name}" excluída do catálogo online.` : 'Peça excluída.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Não foi possível excluir esta peça agora.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSeedClick = async () => {
    setIsBusy(true);
    setFeedback(null);
    try {
      await onSeedDefaults();
      setFeedback({
        type: 'success',
        text: 'Catálogo inicial de 12 modelos enviado ao Firebase com sucesso.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Erro ao enviar o catálogo inicial para o Firebase.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(products, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'catalogo-flor-de-jua.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'success', text: 'Backup do catálogo baixado em JSON.' });
  };

  const handleImportJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      const text = await file.text();
      const imported = parseImportedCatalog(text);
      if (!imported) {
        setFeedback({
          type: 'error',
          text: 'Arquivo JSON inválido ou sem produtos compatíveis.',
        });
        return;
      }
      await onImportProducts(imported);
      setFeedback({
        type: 'success',
        text: `${imported.length} ${imported.length === 1 ? 'peça importada' : 'peças importadas'} no Firebase.`,
      });
    } catch {
      setFeedback({ type: 'error', text: 'Erro ao importar o arquivo JSON.' });
    } finally {
      setIsBusy(false);
    }
  };

  const showOwnerContent = authReady && authUser && isAdmin && !adminChecking;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2D241E]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col bg-areia text-cacau"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-4 border-b border-linho-escuro px-5 py-5 sm:px-7">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wider text-turquesa-dark">
              Painel protegido · Firebase
            </p>
            <h2
              id="admin-panel-title"
              className="mt-1 font-display text-2xl font-semibold text-cacau"
            >
              Gerenciar catálogo
            </h2>
            {showOwnerContent ? (
              <p className="mt-1 truncate text-xs text-cacau-muted">
                Logado como <span className="font-medium text-cacau">{authUser.email}</span>
                {isSyncing ? ' · Sincronizando...' : ' · Online'}
              </p>
            ) : (
              <p className="mt-1 text-xs text-cacau-muted">
                Acesso exclusivo aos administradores autorizados da loja.
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {showOwnerContent && (
              <button
                type="button"
                onClick={() => void handleCopyPanelLink()}
                title="Copiar link direto deste painel"
                aria-label="Copiar link do painel"
                className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-linho-escuro px-3 text-xs font-medium text-cacau-soft transition-colors hover:border-cacau/40 hover:text-cacau"
              >
                {panelLinkCopied ? (
                  <Check className="h-3.5 w-3.5 text-turquesa-dark" aria-hidden="true" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {panelLinkCopied ? 'Copiado' : 'Copiar link'}
                </span>
              </button>
            )}
            {authUser && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                title="Sair da conta"
                aria-label="Sair da conta Google"
                className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-linho-escuro px-3 text-xs font-medium text-cacau-muted transition-colors hover:border-cacau/40 hover:text-cacau"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel da loja"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-cacau transition-colors hover:bg-linho"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Feedback inline */}
        {feedback && (
          <div
            role="status"
            className={`mx-5 mt-4 flex items-center justify-between gap-3 rounded-sm border px-4 py-2.5 text-xs sm:mx-7 ${
              feedback.type === 'success'
                ? 'border-turquesa/40 bg-turquesa/10 text-cacau'
                : 'border-terracota-dark/40 bg-terracota/15 text-cacau'
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Fechar aviso"
              className="shrink-0 text-cacau-muted hover:text-cacau"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Conteúdo */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {!authReady || adminChecking ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <p className="text-sm text-cacau-muted">Verificando autenticação...</p>
            </div>
          ) : !authUser ? (
            <div className="mx-auto flex h-full max-w-sm flex-col items-center justify-center py-10 text-center">
              <ShieldCheck className="h-10 w-10 text-turquesa-dark" strokeWidth={1.5} />
              <h3 className="mt-4 font-display text-2xl font-semibold text-cacau">
                Entre com sua conta Google
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-cacau-muted">
                Apenas o proprietário e os administradores autorizados conseguem cadastrar, editar, pausar ou excluir produtos da vitrine online.
              </p>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleSignInClick()}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-sm bg-cacau px-6 py-3 text-sm font-medium text-areia transition-colors hover:bg-turquesa-dark disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{isBusy ? 'Abrindo login...' : 'Entrar com Google'}</span>
              </button>
              <a
                href={panelDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-sm border border-linho-escuro px-4 py-2 text-xs font-medium text-cacau-soft transition-colors hover:border-cacau/40 hover:text-cacau"
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {isInIframe
                    ? 'Se o popup bloquear, abrir em nova aba'
                    : 'Abrir link direto em nova aba'}
                </span>
              </a>
            </div>
          ) : !isAdmin ? (
            <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center py-10 text-center">
              <ShieldCheck className="h-10 w-10 text-terracota-dark" strokeWidth={1.5} />
              <h3 className="mt-4 font-display text-2xl font-semibold text-cacau">
                Conta sem permissão de edição
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-cacau-muted">
                Você entrou como <span className="font-medium text-cacau">{authUser.email}</span>
                {authUser.emailVerified ? '' : ' (e-mail ainda não verificado)'}. Para liberar as edições automaticamente, peça ao dono principal para autorizar o seu e-mail na aba <strong>Donos</strong> do painel.
              </p>
              <div className="mt-5 w-full rounded-sm border border-linho-escuro bg-linho/50 p-3.5 text-left">
                <p className="text-[11px] text-cacau-muted">
                  Ou código de acesso manual (UID):
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <code className="truncate text-[11px] text-cacau">{authUser.uid}</code>
                  <button
                    type="button"
                    onClick={() => void handleCopyUid()}
                    className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-sm border border-linho-escuro bg-areia px-2 text-[11px] font-medium text-cacau hover:bg-linho"
                  >
                    {uidCopied ? (
                      <>
                        <Check className="h-3 w-3 text-turquesa-dark" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-cacau px-6 py-2.5 text-sm font-medium text-cacau transition-colors hover:bg-cacau hover:text-areia"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Trocar de conta</span>
              </button>
            </div>
          ) : mode === 'owners' && isMainOwner ? (
            <AuthorizedOwnersManager
              emails={authorizedEmails}
              isBusy={isBusy}
              onAddEmail={handleAddEmail}
              onRemoveEmail={handleRemoveEmail}
              onBack={() => {
                setMode('list');
                setFeedback(null);
              }}
            />
          ) : mode === 'instagram' && instagramProduct ? (
            <InstagramCardGenerator
              product={instagramProduct}
              onBack={() => setMode('list')}
            />
          ) : mode === 'list' ? (
            <div>
              {isUsingFallback && (
                <div className="mb-5 flex flex-col gap-3 rounded-sm border border-turquesa/40 bg-turquesa/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-cacau">
                      <Database className="h-4 w-4 text-turquesa-dark" aria-hidden="true" />
                      <span>Banco de dados ainda vazio</span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-cacau-soft">
                      O site mostra os 12 modelos padrão. Envie-os para o Firebase uma vez para editar, pausar ou adicionar novas peças facilmente.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleSeedClick()}
                    className="min-h-[38px] shrink-0 rounded-sm bg-turquesa-dark px-4 py-2 text-xs font-medium text-areia transition-colors hover:bg-cacau disabled:opacity-60 whitespace-nowrap"
                  >
                    {isBusy ? 'Enviando...' : 'Enviar catálogo inicial'}
                  </button>
                </div>
              )}

              {/* Barra principal de ação + busca */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                <p className="text-sm font-medium text-cacau tabular-nums">
                  {products.length} {products.length === 1 ? 'peça' : 'peças'}
                  {soldOutCount > 0 && (
                    <span className="font-normal text-terracota-dark">
                      {' '}
                      · {soldOutCount} {soldOutCount === 1 ? 'esgotada' : 'esgotadas'}
                    </span>
                  )}
                  {pausedCount > 0 && (
                    <span className="font-normal text-cacau-muted">
                      {' '}
                      · {pausedCount} {pausedCount === 1 ? 'pausada' : 'pausadas'}
                    </span>
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {isMainOwner && (
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setMode('owners');
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-sm border border-linho-escuro bg-areia px-3.5 py-2 text-xs font-medium text-cacau transition-colors hover:border-cacau/40 hover:bg-linho whitespace-nowrap"
                    >
                      <Users className="h-3.5 w-3.5 text-turquesa-dark" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        Donos ({authorizedEmails.length + 1})
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openNewForm}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-terracota-dark px-4 py-2 text-sm font-medium text-areia transition-colors hover:bg-cacau whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Nova peça</span>
                  </button>
                </div>
              </div>

              <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cacau-muted"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={listSearch}
                    onChange={(e) => setListSearch(e.target.value)}
                    placeholder="Buscar peça, categoria ou preço..."
                    aria-label="Buscar peça no painel"
                    className="min-h-[40px] w-full rounded-sm border border-linho-escuro bg-areia pl-9 pr-3 text-xs text-cacau placeholder:text-cacau-muted/75 focus:border-turquesa-dark focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-sm border border-linho-escuro bg-linho/40 p-1">
                  {(
                    [
                      { id: 'todas', label: 'Todas' },
                      { id: 'ativas', label: 'Ativas' },
                      { id: 'esgotadas', label: 'Esgotadas' },
                      { id: 'pausadas', label: 'Pausadas' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`min-h-[30px] rounded-[2px] px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        statusFilter === tab.id
                          ? 'bg-cacau text-areia'
                          : 'text-cacau-soft hover:text-cacau'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-sm border border-dashed border-linho-escuro px-5 py-10 text-center">
                  <p className="text-sm font-medium text-cacau">
                    Nenhuma peça encontrada com esse filtro.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setListSearch('');
                      setStatusFilter('todas');
                    }}
                    className="mt-2 text-xs font-medium text-turquesa-dark underline underline-offset-4 hover:text-cacau"
                  >
                    Limpar busca
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-linho-escuro border-y border-linho-escuro">
                  {filteredProducts.map((product) => (
                    <li
                      key={product.id}
                      className={`flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between ${
                        product.isPaused ? 'opacity-75' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-sm bg-linho">
                          <SmartImage
                            src={product.image}
                            alt={product.imageAlt}
                            objectPosition={product.objectPosition}
                            fallbackLabel={product.name}
                            className={`h-full w-full object-cover ${
                              product.isPaused || product.isSoldOut ? 'grayscale-[45%]' : ''
                            }`}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-cacau-muted">
                            {product.categoryLabel}
                            {product.isPaused ? (
                              <span className="font-medium text-cacau-soft">
                                {' '}
                                · Pausada
                              </span>
                            ) : product.isSoldOut ? (
                              <span className="font-medium text-terracota-dark">
                                {' '}
                                · Esgotado
                              </span>
                            ) : product.highlight ? (
                              ` · ${product.highlight}`
                            ) : null}
                          </p>
                          <p className="truncate font-display text-base font-semibold text-cacau">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-xs text-cacau-soft tabular-nums">
                            {product.priceRange} · {product.sizes.join(', ')}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5 self-end sm:self-center">
                        {confirmDeleteId === product.id ? (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleDelete(product.id)}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-sm bg-terracota-dark px-3 text-xs font-medium text-areia hover:bg-cacau disabled:opacity-60 whitespace-nowrap"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Confirmar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex min-h-[36px] items-center rounded-sm border border-linho-escuro px-3 text-xs font-medium text-cacau-soft hover:text-cacau whitespace-nowrap"
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openDuplicateForm(product)}
                              title="Duplicar peça para cadastrar outra cor rápido"
                              aria-label={`Duplicar ${product.name}`}
                              className="inline-flex min-h-[36px] items-center justify-center rounded-sm border border-linho-escuro px-2.5 text-cacau-soft transition-colors hover:border-turquesa-dark/50 hover:text-turquesa-dark disabled:opacity-45"
                            >
                              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>

                            <button
                              type="button"
                              disabled={isBusy || isUsingFallback}
                              onClick={() => {
                                setIsBusy(true);
                                setFeedback(null);
                                void onToggleSoldOut(product)
                                  .then(() => {
                                    setFeedback({
                                      type: 'success',
                                      text: !product.isSoldOut
                                        ? `"${product.name}" marcada como esgotada na vitrine.`
                                        : `"${product.name}" disponível novamente na vitrine.`,
                                    });
                                  })
                                  .catch(() => {
                                    setFeedback({
                                      type: 'error',
                                      text: 'Erro ao atualizar o status de estoque no Firebase.',
                                    });
                                  })
                                  .finally(() => setIsBusy(false));
                              }}
                              title={
                                isUsingFallback
                                  ? 'Envie o catálogo inicial ao Firebase primeiro'
                                  : product.isSoldOut
                                    ? 'Marcar peça como disponível novamente'
                                    : 'Marcar peça como esgotada (visível com selo)'
                              }
                              className={`inline-flex min-h-[36px] items-center rounded-sm border px-2.5 text-xs font-medium transition-colors disabled:opacity-45 whitespace-nowrap ${
                                product.isSoldOut
                                  ? 'border-terracota-dark bg-terracota/15 text-terracota-dark hover:bg-terracota-dark hover:text-areia'
                                  : 'border-linho-escuro text-cacau-muted hover:border-terracota-dark/50 hover:text-terracota-dark'
                              }`}
                            >
                              {product.isSoldOut ? 'Repor' : 'Esgotado'}
                            </button>

                            <button
                              type="button"
                              disabled={isBusy || isUsingFallback}
                              onClick={() => void handlePauseClick(product)}
                              title={
                                isUsingFallback
                                  ? 'Envie o catálogo inicial ao Firebase primeiro'
                                  : product.isPaused
                                    ? 'Reativar peça na vitrine'
                                    : 'Ocultar peça da vitrine pública'
                              }
                              aria-label={
                                product.isPaused
                                  ? `Reativar ${product.name}`
                                  : `Ocultar ${product.name}`
                              }
                              className={`inline-flex min-h-[36px] items-center gap-1 rounded-sm border px-2.5 text-xs font-medium transition-colors disabled:opacity-45 whitespace-nowrap ${
                                product.isPaused
                                  ? 'border-turquesa-dark/50 text-turquesa-dark hover:bg-turquesa-dark hover:text-areia'
                                  : 'border-linho-escuro text-cacau-muted hover:border-cacau/40 hover:text-cacau'
                              }`}
                            >
                              {product.isPaused ? (
                                <>
                                  <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                  <span>Ativar</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                  <span>Ocultar</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => openInstagramGenerator(product)}
                              title="Gerar card e legenda para Instagram"
                              aria-label={`Gerar card de Instagram para ${product.name}`}
                              className="inline-flex min-h-[36px] items-center justify-center rounded-sm border border-linho-escuro px-2.5 text-cacau transition-colors hover:border-terracota-dark/50 hover:text-terracota-dark"
                            >
                              <Instagram className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openEditForm(product)}
                              aria-label={`Editar ${product.name}`}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-sm border border-linho-escuro px-2.5 text-xs font-medium text-cacau transition-colors hover:border-cacau/40 hover:bg-linho disabled:opacity-45 whitespace-nowrap"
                            >
                              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                              <span>Editar</span>
                            </button>

                            <button
                              type="button"
                              disabled={isBusy || isUsingFallback}
                              onClick={() => setConfirmDeleteId(product.id)}
                              aria-label={`Excluir ${product.name}`}
                              className="inline-flex min-h-[36px] items-center justify-center rounded-sm border border-linho-escuro px-2.5 text-cacau-muted transition-colors hover:border-terracota-dark/50 hover:text-terracota-dark disabled:opacity-45"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <AdminProductForm
              key={formKey}
              initialForm={initialForm}
              editingId={editingId}
              isEditing={Boolean(editingId)}
              isDuplicating={isDuplicating}
              isBusy={isBusy}
              onCancel={() => {
                setMode('list');
                setEditingId(null);
                setIsDuplicating(false);
                setFeedback(null);
              }}
              onSubmitProduct={handleSubmitProduct}
              onFeedback={setFeedback}
            />
          )}
        </div>

        {/* Rodapé de backup apenas para admin autenticado */}
        {showOwnerContent && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-linho-escuro bg-linho/50 px-5 py-4 sm:px-7">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-cacau transition-colors hover:text-turquesa-dark whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Exportar JSON</span>
              </button>

              <input
                ref={importInputRef}
                type="file"
                accept="application/json"
                onChange={(e) => void handleImportJson(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={isBusy}
                onClick={() => importInputRef.current?.click()}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-cacau transition-colors hover:text-turquesa-dark disabled:opacity-50 whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Importar JSON</span>
              </button>
            </div>

            <span className="text-[11px] text-cacau-muted">
              Sincronizado em tempo real com Firestore
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
