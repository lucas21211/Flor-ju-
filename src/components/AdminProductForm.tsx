import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Plus,
  Sparkles,
} from 'lucide-react';
import {
  PRODUCTS as DEFAULT_PRODUCTS,
  type CategoryId,
  type ProductItem,
  type ProductSize,
} from '../data/catalog';
import {
  CATEGORY_LABELS,
  compressImageFile,
  extractNumericPrice,
  isSafeImageSrc,
} from '../utils/catalogStorage';
import { SmartImage } from './SmartImage';

export type EditableCategory = Exclude<CategoryId, 'todos'>;

export interface ProductFormState {
  name: string;
  category: EditableCategory;
  priceRange: string;
  sizes: ProductSize[];
  fabricNote: string;
  highlight: string;
  description: string;
  image: string;
  isPaused: boolean;
  isSoldOut: boolean;
}

const ALL_CATEGORIES: {
  id: EditableCategory;
  label: string;
  shortLabel: string;
  defaultSizes: ProductSize[];
  defaultFabric: string;
  placeholderName: string;
}[] = [
  {
    id: 'biquinis',
    label: 'Biquínis',
    shortLabel: 'Biquíni',
    defaultSizes: ['P', 'M', 'G', 'GG'],
    defaultFabric: 'Poliamida matte · FPS 50+',
    placeholderName: 'Ex: Biquíni Cortininha Sol Terracota',
  },
  {
    id: 'maios',
    label: 'Maiôs',
    shortLabel: 'Maiô',
    defaultSizes: ['P', 'M', 'G', 'GG'],
    defaultFabric: 'Poliamida com forro duplo · FPS 50+',
    placeholderName: 'Ex: Maiô Decote Costas Areia',
  },
  {
    id: 'saidas',
    label: 'Saídas de Praia',
    shortLabel: 'Saída',
    defaultSizes: ['P', 'M', 'G', 'Único'],
    defaultFabric: 'Tecido leve e fresco · Caimento solto',
    placeholderName: 'Ex: Chemise Linho Branca',
  },
  {
    id: 'masculino-infantil',
    label: 'Masculino & Infantil',
    shortLabel: 'Masc./Inf.',
    defaultSizes: ['P', 'M', 'G', 'GG'],
    defaultFabric: 'Secagem rápida · Conforto térmico',
    placeholderName: 'Ex: Sunga Box Azul Marinho',
  },
  {
    id: 'acessorios',
    label: 'Acessórios',
    shortLabel: 'Acessório',
    defaultSizes: ['Único'],
    defaultFabric: 'Acabamento artesanal · Praia & sol',
    placeholderName: 'Ex: Bolsa de Palha Verão',
  },
];

const ALL_SIZES: ProductSize[] = ['P', 'M', 'G', 'GG', 'Único'];
const QUICK_PRICES = ['R$ 89,90', 'R$ 119,90', 'R$ 149,90', 'R$ 179,90', 'R$ 199,90'];
const QUICK_HIGHLIGHTS = ['Mais vendido', 'Novidade', 'Últimas peças', 'Edição limitada'];

export function createEmptyProductForm(
  category: EditableCategory = 'biquinis'
): ProductFormState {
  const preset = ALL_CATEGORIES.find((c) => c.id === category) ?? ALL_CATEGORIES[0];
  return {
    name: '',
    category: preset.id,
    priceRange: '',
    sizes: [...preset.defaultSizes],
    fabricNote: preset.defaultFabric,
    highlight: '',
    description: '',
    image: DEFAULT_PRODUCTS[0].image,
    isPaused: false,
    isSoldOut: false,
  };
}

interface AdminProductFormProps {
  initialForm: ProductFormState;
  isEditing: boolean;
  isDuplicating: boolean;
  isBusy: boolean;
  onCancel: () => void;
  onSubmitProduct: (product: ProductItem, saveAndAddAnother: boolean) => Promise<void>;
  onFeedback: (feedback: { type: 'success' | 'error'; text: string } | null) => void;
  editingId: string | null;
}

export function AdminProductForm({
  initialForm,
  isEditing,
  isDuplicating,
  isBusy,
  onCancel,
  onSubmitProduct,
  onFeedback,
  editingId,
}: AdminProductFormProps) {
  const [form, setForm] = useState<ProductFormState>(initialForm);
  const [sizesTouched, setSizesTouched] = useState(isEditing || isDuplicating);
  const [fabricTouched, setFabricTouched] = useState(isEditing || isDuplicating);
  const [showMoreDetails, setShowMoreDetails] = useState(
    Boolean(isEditing || initialForm.description || initialForm.highlight || initialForm.isPaused)
  );
  const [showUrlField, setShowUrlField] = useState(
    Boolean(initialForm.image && /^https?:\/\//i.test(initialForm.image))
  );
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const activeCategoryMeta =
    ALL_CATEGORIES.find((c) => c.id === form.category) ?? ALL_CATEGORIES[0];

  const processSelectedFile = async (file: File) => {
    setIsCompressing(true);
    onFeedback(null);
    try {
      const dataUrl = await compressImageFile(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
      onFeedback({
        type: 'success',
        text: 'Foto pronta e otimizada automaticamente.',
      });
    } catch (err) {
      onFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao processar a foto.',
      });
    } finally {
      setIsCompressing(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await processSelectedFile(file);
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (!file) return;
    await processSelectedFile(file);
  };

  const handleCategorySelect = (categoryId: EditableCategory) => {
    const meta = ALL_CATEGORIES.find((c) => c.id === categoryId) ?? ALL_CATEGORIES[0];
    setForm((prev) => ({
      ...prev,
      category: categoryId,
      sizes: sizesTouched ? prev.sizes : [...meta.defaultSizes],
      fabricNote: fabricTouched ? prev.fabricNote : meta.defaultFabric,
    }));
  };

  const toggleSize = (size: ProductSize) => {
    setSizesTouched(true);
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      if (exists) {
        if (prev.sizes.length === 1) return prev;
        return { ...prev, sizes: prev.sizes.filter((s) => s !== size) };
      }
      return { ...prev, sizes: [...prev.sizes, size] };
    });
  };

  const applySizePreset = (preset: ProductSize[]) => {
    setSizesTouched(true);
    setForm((prev) => ({ ...prev, sizes: [...preset] }));
  };

  const formatPriceIfNumeric = () => {
    const raw = form.priceRange.trim();
    if (!raw) return;
    // Se digitou apenas número (ex: "149,90" ou "150" ou "149.90"), formata em R$
    if (/^\d+(?:[.,]\d{1,2})?$/.test(raw)) {
      const num = Number.parseFloat(raw.replace(',', '.'));
      if (Number.isFinite(num) && num > 0) {
        const formatted = num.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        });
        setForm((prev) => ({ ...prev, priceRange: formatted }));
      }
    }
  };

  const buildAndSubmit = async (saveAndAddAnother: boolean) => {
    const cleanName = form.name.trim();
    const rawPrice = form.priceRange.trim();
    let cleanPrice = rawPrice;
    if (/^\d+(?:[.,]\d{1,2})?$/.test(rawPrice)) {
      const num = Number.parseFloat(rawPrice.replace(',', '.'));
      if (Number.isFinite(num) && num > 0) {
        cleanPrice = num.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        });
      }
    }
    const cleanImage = form.image.trim();

    if (!cleanName) {
      onFeedback({ type: 'error', text: 'Informe o nome da peça.' });
      nameInputRef.current?.focus();
      return;
    }
    if (!cleanPrice) {
      onFeedback({ type: 'error', text: 'Informe o valor ou toque em uma sugestão de preço.' });
      return;
    }
    if (form.sizes.length === 0) {
      onFeedback({ type: 'error', text: 'Selecione pelo menos um tamanho.' });
      return;
    }
    if (!isSafeImageSrc(cleanImage)) {
      onFeedback({
        type: 'error',
        text: 'Envie uma foto do aparelho ou informe uma URL válida (https://).',
      });
      return;
    }

    const updatedItem: ProductItem = {
      id: editingId ?? `item-${Date.now()}`,
      name: cleanName,
      category: form.category,
      categoryLabel: CATEGORY_LABELS[form.category],
      priceRange: cleanPrice,
      numericFrom: extractNumericPrice(cleanPrice),
      sizes: form.sizes,
      fabricNote: form.fabricNote.trim() || activeCategoryMeta.defaultFabric,
      description:
        form.description.trim() ||
        `${cleanName} disponível na Flor de Juá Moda Praia em Juazeiro. Consulte cores e reserve pelo WhatsApp.`,
      highlight: form.highlight.trim() || undefined,
      image: cleanImage,
      imageAlt: `${cleanName} — ${CATEGORY_LABELS[form.category]} Flor de Juá Moda Praia`,
      objectPosition: 'center center',
      isPaused: form.isPaused,
      isSoldOut: form.isSoldOut,
    };

    await onSubmitProduct(updatedItem, saveAndAddAnother);

    if (saveAndAddAnother && !editingId) {
      setForm(createEmptyProductForm(form.category));
      setSizesTouched(false);
      setFabricTouched(false);
      setShowGalleryPicker(false);
      nameInputRef.current?.focus();
    }
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    void buildAndSubmit(false);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-semibold text-cacau">
            {isEditing
              ? 'Editar peça'
              : isDuplicating
                ? 'Duplicar como nova peça'
                : 'Cadastro rápido de peça'}
          </h3>
          <p className="mt-0.5 text-xs text-cacau-muted">
            {isEditing
              ? 'Atualize apenas o que mudou e salve.'
              : isDuplicating
                ? 'Os dados já vieram preenchidos — troque a foto e o nome da cor.'
                : 'Escolha a foto, digite nome, preço e pronto.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="shrink-0 text-xs font-medium text-cacau-muted underline underline-offset-4 hover:text-cacau"
        >
          Voltar à lista
        </button>
      </div>

      {/* 1. Foto (arrastar, câmera ou galeria) */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => void handleDrop(e)}
        className={`rounded-sm border border-dashed p-4 transition-colors ${
          isDragging
            ? 'border-turquesa-dark bg-turquesa/10'
            : 'border-linho-escuro bg-linho/40'
        }`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-sm bg-linho sm:w-40">
            <SmartImage
              src={isSafeImageSrc(form.image) ? form.image : ''}
              alt={form.name || 'Prévia da foto'}
              fallbackLabel="Prévia"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-1 flex-col gap-2.5">
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={isCompressing}
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-cacau px-4 py-2 text-xs font-medium text-areia transition-colors hover:bg-turquesa-dark disabled:opacity-60"
              >
                <Camera className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{isCompressing ? 'Ajustando...' : 'Tirar foto'}</span>
              </button>

              <button
                type="button"
                disabled={isCompressing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-cacau/30 bg-areia px-4 py-2 text-xs font-medium text-cacau transition-colors hover:border-cacau hover:bg-linho disabled:opacity-60"
              >
                <ImagePlus className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{isCompressing ? 'Ajustando...' : 'Escolher foto'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <button
                type="button"
                onClick={() => setShowGalleryPicker((prev) => !prev)}
                className="font-medium text-turquesa-dark underline underline-offset-4 hover:text-cacau"
              >
                {showGalleryPicker ? 'Ocultar galeria padrão' : 'Usar foto padrão'}
              </button>
              <button
                type="button"
                onClick={() => setShowUrlField((prev) => !prev)}
                className="text-cacau-muted underline underline-offset-4 hover:text-cacau"
              >
                {showUrlField ? 'Esconder link da imagem' : 'Colar link da imagem'}
              </button>
              <span className="hidden text-[11px] text-cacau-muted sm:inline">
                ou arraste a foto aqui
              </span>
            </div>

            {showUrlField && (
              <input
                type="text"
                value={form.image.startsWith('data:') ? '' : form.image}
                onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.value }))}
                placeholder="Cole o link da foto (https://...)"
                aria-label="URL da foto do produto"
                className="min-h-[38px] w-full rounded-sm border border-linho-escuro bg-areia px-3 text-xs text-cacau placeholder:text-cacau-muted/75 focus:border-turquesa-dark focus:outline-none"
              />
            )}
          </div>
        </div>

        {showGalleryPicker && (
          <div className="mt-4 grid grid-cols-4 gap-2 border-t border-linho-escuro pt-3 sm:grid-cols-6">
            {DEFAULT_PRODUCTS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setForm((prev) => ({ ...prev, image: preset.image }));
                  setShowGalleryPicker(false);
                }}
                className={`aspect-[4/3] overflow-hidden rounded-[2px] border-2 transition-colors ${
                  form.image === preset.image
                    ? 'border-terracota-dark'
                    : 'border-transparent hover:border-cacau/35'
                }`}
                title={preset.name}
              >
                <img
                  src={preset.image}
                  alt={preset.name}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. Categoria em botões grandes (auto-preenche tamanhos e tecido) */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-cacau">Categoria *</p>
          {!isEditing && (
            <span className="inline-flex items-center gap-1 text-[11px] text-turquesa-dark">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Preenche tamanhos e tecido
            </span>
          )}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {ALL_CATEGORIES.map((cat) => {
            const active = form.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleCategorySelect(cat.id)}
                className={`min-h-[42px] rounded-sm border px-2.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'border-cacau bg-cacau text-areia'
                    : 'border-linho-escuro bg-areia text-cacau-soft hover:border-cacau/40 hover:text-cacau'
                }`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Nome & Preço */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
        <div className="sm:col-span-3">
          <label htmlFor="prod-name" className="block text-xs font-medium text-cacau">
            Nome da peça *
          </label>
          <input
            ref={nameInputRef}
            id="prod-name"
            type="text"
            required
            maxLength={100}
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder={activeCategoryMeta.placeholderName}
            className="mt-1.5 min-h-[46px] w-full rounded-sm border border-linho-escuro bg-areia px-3.5 text-sm text-cacau placeholder:text-cacau-muted/70 focus:border-turquesa-dark focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="prod-price" className="block text-xs font-medium text-cacau">
            Preço *
          </label>
          <input
            id="prod-price"
            type="text"
            required
            maxLength={60}
            value={form.priceRange}
            onChange={(e) => setForm((prev) => ({ ...prev, priceRange: e.target.value }))}
            onBlur={formatPriceIfNumeric}
            placeholder="Ex: 149,90"
            inputMode="decimal"
            className="mt-1.5 min-h-[46px] w-full rounded-sm border border-linho-escuro bg-areia px-3.5 text-sm text-cacau tabular-nums placeholder:text-cacau-muted/70 focus:border-turquesa-dark focus:outline-none"
          />
        </div>
      </div>

      {/* Sugestões rápidas de preço */}
      <div className="-mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[11px] text-cacau-muted">Preços rápidos:</span>
        {QUICK_PRICES.map((price) => (
          <button
            key={price}
            type="button"
            onClick={() => setForm((prev) => ({ ...prev, priceRange: price }))}
            className={`min-h-[28px] rounded-[2px] border px-2 text-[11px] tabular-nums transition-colors ${
              form.priceRange === price
                ? 'border-terracota-dark bg-terracota/15 font-medium text-cacau'
                : 'border-linho-escuro bg-areia text-cacau-soft hover:border-cacau/35 hover:text-cacau'
            }`}
          >
            {price}
          </button>
        ))}
      </div>

      {/* 4. Tamanhos com atalhos */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-cacau">Tamanhos disponíveis *</p>
          <div className="flex items-center gap-3 text-[11px]">
            <button
              type="button"
              onClick={() => applySizePreset(['P', 'M', 'G', 'GG'])}
              className="font-medium text-turquesa-dark underline underline-offset-4 hover:text-cacau"
            >
              P ao GG
            </button>
            <button
              type="button"
              onClick={() => applySizePreset(['Único'])}
              className="font-medium text-turquesa-dark underline underline-offset-4 hover:text-cacau"
            >
              Só Único
            </button>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {ALL_SIZES.map((size) => {
            const isSelected = form.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleSize(size)}
                className={`min-h-[42px] min-w-[52px] rounded-sm border px-3 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'border-cacau bg-cacau text-areia'
                    : 'border-linho-escuro bg-areia text-cacau-soft hover:border-cacau/40'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Disponibilidade rápida (Disponível / Esgotado / Oculta) */}
      <div>
        <p className="text-xs font-medium text-cacau">Status na vitrine</p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              {
                id: 'disponivel',
                label: 'Disponível',
                desc: 'Ativa para pedidos',
                active: !form.isPaused && !form.isSoldOut,
                onClick: () =>
                  setForm((prev) => ({ ...prev, isPaused: false, isSoldOut: false })),
              },
              {
                id: 'esgotado',
                label: 'Esgotado',
                desc: 'Mostra selo e aviso',
                active: !form.isPaused && form.isSoldOut,
                onClick: () =>
                  setForm((prev) => ({ ...prev, isPaused: false, isSoldOut: true })),
              },
              {
                id: 'pausada',
                label: 'Oculta / Pausada',
                desc: 'Some da vitrine',
                active: form.isPaused,
                onClick: () =>
                  setForm((prev) => ({ ...prev, isPaused: true })),
              },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={opt.active}
              onClick={opt.onClick}
              className={`flex min-h-[52px] flex-col items-start justify-center rounded-sm border px-3 py-2 text-left transition-colors ${
                opt.active
                  ? opt.id === 'esgotado'
                    ? 'border-terracota-dark bg-terracota/15 text-cacau'
                    : opt.id === 'pausada'
                      ? 'border-cacau/60 bg-linho text-cacau'
                      : 'border-turquesa-dark bg-turquesa/12 text-cacau'
                  : 'border-linho-escuro bg-areia text-cacau-soft hover:border-cacau/40'
              }`}
            >
              <span className="text-xs font-semibold">{opt.label}</span>
              <span className="text-[11px] text-cacau-muted">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 6. Detalhes opcionais recolhidos para agilizar */}
      <div className="rounded-sm border border-linho-escuro bg-linho/25">
        <button
          type="button"
          onClick={() => setShowMoreDetails((prev) => !prev)}
          aria-expanded={showMoreDetails}
          className="flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-xs font-medium text-cacau transition-colors hover:bg-linho/45"
        >
          <span>
            Mais detalhes (opcional)
            {!showMoreDetails && form.highlight ? (
              <span className="ml-2 font-normal text-turquesa-dark">
                · {form.highlight}
              </span>
            ) : null}
          </span>
          {showMoreDetails ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-cacau-muted" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-cacau-muted" aria-hidden="true" />
          )}
        </button>

        {showMoreDetails && (
          <div className="space-y-4 border-t border-linho-escuro p-4">
            <div>
              <label htmlFor="prod-highlight" className="block text-xs font-medium text-cacau">
                Selo de destaque
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_HIGHLIGHTS.map((tag) => {
                  const active = form.highlight === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          highlight: active ? '' : tag,
                        }))
                      }
                      className={`min-h-[30px] rounded-[2px] border px-2.5 text-[11px] transition-colors ${
                        active
                          ? 'border-cacau bg-cacau text-areia'
                          : 'border-linho-escuro bg-areia text-cacau-soft hover:border-cacau/35'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              <input
                id="prod-highlight"
                type="text"
                maxLength={40}
                value={form.highlight}
                onChange={(e) => setForm((prev) => ({ ...prev, highlight: e.target.value }))}
                placeholder="Ou digite um selo personalizado"
                className="mt-2 min-h-[38px] w-full rounded-sm border border-linho-escuro bg-areia px-3 text-xs text-cacau placeholder:text-cacau-muted/70 focus:border-turquesa-dark focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-fabric" className="block text-xs font-medium text-cacau">
                Tecido / acabamento curto
              </label>
              <input
                id="prod-fabric"
                type="text"
                maxLength={140}
                value={form.fabricNote}
                onChange={(e) => {
                  setFabricTouched(true);
                  setForm((prev) => ({ ...prev, fabricNote: e.target.value }));
                }}
                placeholder="Ex: Poliamida matte · FPS 50+"
                className="mt-1.5 min-h-[40px] w-full rounded-sm border border-linho-escuro bg-areia px-3 text-sm text-cacau placeholder:text-cacau-muted/70 focus:border-turquesa-dark focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-desc" className="block text-xs font-medium text-cacau">
                Descrição da peça
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                maxLength={600}
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Se deixar em branco, criamos uma descrição automática com o nome da peça."
                className="mt-1.5 w-full rounded-sm border border-linho-escuro bg-areia p-3 text-sm text-cacau placeholder:text-cacau-muted/70 focus:border-turquesa-dark focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Ações */}
      <div className="flex flex-col-reverse gap-2.5 border-t border-linho-escuro pt-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] rounded-sm border border-linho-escuro px-4 py-2.5 text-sm font-medium text-cacau-soft transition-colors hover:bg-linho hover:text-cacau"
        >
          Cancelar
        </button>

        <div className="flex flex-col gap-2 sm:flex-row">
          {!isEditing && (
            <button
              type="button"
              disabled={isBusy || isCompressing}
              onClick={() => void buildAndSubmit(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border border-turquesa-dark px-4 py-2.5 text-sm font-medium text-turquesa-dark transition-colors hover:bg-turquesa/10 disabled:opacity-60 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Salvar e outra</span>
            </button>
          )}
          <button
            type="submit"
            disabled={isBusy || isCompressing}
            className="min-h-[44px] rounded-sm bg-turquesa-dark px-6 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-cacau disabled:opacity-60 whitespace-nowrap"
          >
            {isBusy
              ? 'Salvando...'
              : isEditing
                ? 'Salvar alterações'
                : 'Publicar na vitrine'}
          </button>
        </div>
      </div>
    </form>
  );
}
