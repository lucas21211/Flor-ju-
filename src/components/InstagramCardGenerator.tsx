import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, Download } from 'lucide-react';
import { STORE_INFO, type ProductItem } from '../data/catalog';

interface InstagramCardGeneratorProps {
  product: ProductItem;
  onBack: () => void;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildCaption(
  product: ProductItem,
  includePrice: boolean,
  includeHashtags: boolean
): string {
  const lines: string[] = [
    `Novidade solar na Flor de Juá Moda Praia!`,
    ``,
    `${product.name} — ${product.categoryLabel}`,
    product.description,
    ``,
    `Detalhes: ${product.fabricNote}`,
    `Tamanhos: ${product.sizes.join(' · ')}`,
  ];

  if (includePrice) {
    lines.push(`Valor: ${product.priceRange}`);
  }

  lines.push(
    ``,
    `Provador e retirada: ${STORE_INFO.address}`,
    `Entrega rápida em Juazeiro e Petrolina.`,
    `Peça já pelo WhatsApp: ${STORE_INFO.phoneDisplay}`
  );

  if (includeHashtags) {
    lines.push(
      ``,
      `#FlorDeJuaModaPraia #ModaPraiaJuazeiro #JuazeiroBA #PetrolinaPE #ValeDoSaoFrancisco #VeraoOanoTodo`
    );
  }

  return lines.join('\n');
}

export function InstagramCardGenerator({
  product,
  onBack,
}: InstagramCardGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [includePrice, setIncludePrice] = useState(true);
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [caption, setCaption] = useState(() =>
    buildCaption(product, true, true)
  );
  const [copied, setCopied] = useState(false);
  const [canvasError, setCanvasError] = useState<string | null>(null);

  useEffect(() => {
    setCaption(buildCaption(product, includePrice, includeHashtags));
  }, [product, includePrice, includeHashtags]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;

    const drawOverlay = () => {
      // Gradiente suave superior e inferior para leitura impecável
      const topGrad = ctx.createLinearGradient(0, 0, 0, 260);
      topGrad.addColorStop(0, 'rgba(45, 36, 30, 0.58)');
      topGrad.addColorStop(1, 'rgba(45, 36, 30, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, 260);

      const bottomGrad = ctx.createLinearGradient(0, 740, 0, height);
      bottomGrad.addColorStop(0, 'rgba(45, 36, 30, 0)');
      bottomGrad.addColorStop(0.55, 'rgba(45, 36, 30, 0.78)');
      bottomGrad.addColorStop(1, 'rgba(45, 36, 30, 0.96)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, 740, width, height - 740);

      // Moldura fina editorial
      ctx.strokeStyle = 'rgba(250, 247, 242, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 48, width - 96, height - 96);

      // Assinatura superior
      ctx.fillStyle = '#FAF7F2';
      ctx.textAlign = 'left';
      ctx.font = '600 32px Georgia, serif';
      ctx.fillText('Flor de Juá Moda Praia', 84, 114);

      ctx.fillStyle = 'rgba(250, 247, 242, 0.85)';
      ctx.font = '400 22px system-ui, sans-serif';
      ctx.fillText('Juazeiro · Bahia', 84, 150);

      if (product.highlight) {
        ctx.fillStyle = '#E07A5F';
        ctx.textAlign = 'right';
        ctx.font = '600 22px system-ui, sans-serif';
        ctx.fillText(product.highlight.toUpperCase(), width - 84, 114);
      }

      // Informações da peça na base
      ctx.textAlign = 'left';
      ctx.fillStyle = '#E07A5F';
      ctx.font = '500 24px system-ui, sans-serif';
      ctx.fillText(product.categoryLabel, 84, 960);

      ctx.fillStyle = '#FAF7F2';
      ctx.font = '600 62px Georgia, serif';
      const titleLines = wrapCanvasText(ctx, product.name, width - 168);
      let cursorY = 1030;
      for (const line of titleLines.slice(0, 2)) {
        ctx.fillText(line, 84, cursorY);
        cursorY += 72;
      }

      if (includePrice) {
        ctx.fillStyle = '#FAF7F2';
        ctx.font = '600 44px system-ui, sans-serif';
        ctx.fillText(product.priceRange, 84, cursorY + 24);
        cursorY += 76;
      } else {
        cursorY += 20;
      }

      ctx.fillStyle = 'rgba(250, 247, 242, 0.88)';
      ctx.font = '400 26px system-ui, sans-serif';
      ctx.fillText(
        `Tamanhos: ${product.sizes.join(' · ')}   |   ${product.fabricNote}`,
        84,
        Math.min(cursorY + 12, 1195)
      );

      ctx.fillStyle = 'rgba(250, 247, 242, 0.32)';
      ctx.fillRect(84, 1222, width - 168, 1);

      ctx.fillStyle = '#FAF7F2';
      ctx.font = '500 24px system-ui, sans-serif';
      ctx.fillText(
        `WhatsApp ${STORE_INFO.phoneDisplay} · ${STORE_INFO.instagramHandle}`,
        84,
        1268
      );
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setCanvasError(null);
      ctx.fillStyle = '#2D241E';
      ctx.fillRect(0, 0, width, height);

      // Cover crop math
      const imgRatio = img.width / img.height;
      const canvasRatio = width / height;
      let drawWidth = width;
      let drawHeight = height;
      let offsetX = 0;
      let offsetY = 0;

      if (imgRatio > canvasRatio) {
        drawWidth = height * imgRatio;
        offsetX = (width - drawWidth) / 2;
      } else {
        drawHeight = width / imgRatio;
        offsetY = (height - drawHeight) / 2;
      }

      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      drawOverlay();
    };
    img.onerror = () => {
      setCanvasError(
        'Não foi possível carregar esta URL externa no card. Use uma foto enviada do aparelho ou da galeria padrão para baixar em PNG.'
      );
      ctx.fillStyle = '#2D241E';
      ctx.fillRect(0, 0, width, height);
      drawOverlay();
    };
    img.src = product.image;
  }, [product, includePrice]);

  const handleDownloadCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const anchor = document.createElement('a');
      anchor.href = dataUrl;
      const safeName = product.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      anchor.download = `flor-de-jua-${safeName || 'peca'}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch {
      setCanvasError(
        'A imagem externa não permite exportação direta. Envie a foto do aparelho no painel para baixar o card em PNG.'
      );
    }
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2 pb-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cacau-muted hover:text-cacau"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Voltar à lista</span>
        </button>
        <span className="text-xs text-cacau-muted">Formato 4:5 · 1080×1350</span>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-sm border border-linho-escuro bg-cacau">
            <canvas
              ref={canvasRef}
              className="aspect-[4/5] w-full block"
              aria-label={`Prévia do card para Instagram de ${product.name}`}
            />
          </div>
          {canvasError && (
            <p className="mt-2 text-xs leading-relaxed text-terracota-dark">
              {canvasError}
            </p>
          )}
          <button
            type="button"
            onClick={handleDownloadCard}
            className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm bg-terracota-dark px-4 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-cacau"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Baixar card (PNG)</span>
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-cacau">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includePrice}
                onChange={(e) => setIncludePrice(e.target.checked)}
                className="h-4 w-4 accent-turquesa-dark"
              />
              <span>Incluir preço</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeHashtags}
                onChange={(e) => setIncludeHashtags(e.target.checked)}
                className="h-4 w-4 accent-turquesa-dark"
              />
              <span>Incluir hashtags</span>
            </label>
          </div>

          <div className="flex-1">
            <label
              htmlFor="ig-caption-box"
              className="block text-xs font-medium text-cacau"
            >
              Legenda pronta (editável)
            </label>
            <textarea
              id="ig-caption-box"
              rows={11}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="mt-1.5 w-full rounded-sm border border-linho-escuro bg-linho/30 p-3 text-xs leading-relaxed text-cacau focus:border-turquesa-dark focus:bg-areia focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleCopyCaption}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm bg-turquesa-dark px-4 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-cacau"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Legenda copiada</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Copiar legenda</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
