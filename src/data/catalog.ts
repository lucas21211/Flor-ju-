export type CategoryId =
  | 'todos'
  | 'biquinis'
  | 'maios'
  | 'saidas'
  | 'masculino-infantil'
  | 'acessorios';

export type ProductSize = 'P' | 'M' | 'G' | 'GG' | 'Único';

export interface CategoryItem {
  id: Exclude<CategoryId, 'todos'>;
  number: string;
  title: string;
  subtitle: string;
  pieceLabel: string;
  swatchHex: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'todos'>;
  categoryLabel: string;
  priceRange: string;
  numericFrom: number;
  sizes: ProductSize[];
  fabricNote: string;
  description: string;
  highlight?: string;
  image: string;
  imageAlt: string;
  objectPosition?: string;
  isPaused?: boolean;
  isSoldOut?: boolean;
}

export interface StoreDifferential {
  number: string;
  title: string;
  description: string;
  detail: string;
}

export interface InstagramPost {
  id: string;
  image: string;
  alt: string;
  caption: string;
  label: string;
  objectPosition?: string;
  scaleClass?: string;
}

export const STORE_INFO = {
  name: 'Flor de Juá Moda Praia',
  shortName: 'Flor de Juá',
  cityState: 'Juazeiro, Bahia',
  neighborhood: 'Alagadiço',
  address: 'Rua Mestre Lula Alagadiço, Juazeiro - BA, 48903-295',
  postalCode: '48903-295',
  phoneDisplay: '(74) 9903-4849',
  whatsappNumber: '557499034849',
  instagramHandle: '@flordejuamodapraia',
  instagramUrl: 'https://www.instagram.com/flordejuamodapraia/',
  googleReviewUrl:
    'https://www.google.com/maps/search/?api=1&query=Flor%20de%20Ju%C3%A1%20Moda%20Praia%20Rua%20Mestre%20Lula%20Alagadi%C3%A7o%20Juazeiro%20BA%2048903-295',
  googleRating: '5,0',
  googleReviewCountNote: '15 avaliações registradas',
  hoursSummary: [
    { days: 'Segunda a sexta', time: '08h às 18h' },
    { days: 'Sábado', time: '09h às 13h' },
    { days: 'Domingo', time: 'Fechado' },
  ],
} as const;

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encoded}`;
}

export function buildProductWhatsAppUrl(
  productName: string,
  size: ProductSize
): string {
  const message = `Olá, Flor de Juá Moda Praia! Tenho interesse na peça "${productName}" (tamanho ${size}). Poderia confirmar a disponibilidade e o valor?`;
  return buildWhatsAppUrl(message);
}

export function buildRestockWhatsAppUrl(
  productName: string,
  size: ProductSize
): string {
  const message = `Olá, Flor de Juá Moda Praia! Vi que a peça "${productName}" (tamanho ${size}) está esgotada. Poderia me avisar quando houver reposição ou mostrar modelos parecidos?`;
  return buildWhatsAppUrl(message);
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'biquinis',
    number: '01',
    title: 'Biquínis',
    subtitle: 'Cortininha, asa delta, tomara que caia e conjuntos canelados.',
    pieceLabel: '4 modelos',
    swatchHex: '#E07A5F',
  },
  {
    id: 'maios',
    number: '02',
    title: 'Maiôs',
    subtitle: 'Modelagens elegantes que transitam da água ao pôr do sol.',
    pieceLabel: '2 modelos',
    swatchHex: '#2A9D8F',
  },
  {
    id: 'saidas',
    number: '03',
    title: 'Saídas de Praia',
    subtitle: 'Kimonos em linho, chemises em algodão e peças leves.',
    pieceLabel: '2 modelos',
    swatchHex: '#C9B79C',
  },
  {
    id: 'masculino-infantil',
    number: '04',
    title: 'Masculino & Infantil',
    subtitle: 'Bermudas de secagem rápida e kits infantis com FPS 50+.',
    pieceLabel: '2 modelos',
    swatchHex: '#1E7A6F',
  },
  {
    id: 'acessorios',
    number: '05',
    title: 'Acessórios',
    subtitle: 'Bolsas de palha, chapéus, viseiras, cangas e brincos.',
    pieceLabel: '2 modelos',
    swatchHex: '#C2593E',
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: 'biquini-terracota-solar',
    name: 'Biquíni Terracota Solar',
    category: 'biquinis',
    categoryLabel: 'Biquínis',
    priceRange: 'R$ 139,90 – R$ 159,90',
    numericFrom: 139.9,
    sizes: ['P', 'M', 'G', 'GG'],
    fabricNote: 'Canelado acetinado · FPS 50+',
    description:
      'Conjunto cortininha em tecido canelado de toque macio com alças trançadas e argolas douradas que não oxidam.',
    highlight: 'Mais vendido',
    image: '/src/assets/images/biquini_terracota_solar_1798084423785.jpg',
    imageAlt: 'Biquíni terracota em tecido canelado com detalhes dourados sobre pedra clara e areia',
    objectPosition: 'center center',
  },
  {
    id: 'biquini-asa-delta-mare',
    name: 'Biquíni Asa Delta Maré',
    category: 'biquinis',
    categoryLabel: 'Biquínis',
    priceRange: 'R$ 149,90 – R$ 169,90',
    numericFrom: 149.9,
    sizes: ['P', 'M', 'G'],
    fabricNote: 'Ribana verde-água · Alças largas',
    description:
      'Top anatômico com excelente sustentação e calcinha asa delta que alonga a silhueta em tom verde-água sereno.',
    highlight: 'Novidade',
    image: '/src/assets/images/biquini_asa_delta_oliva_1798084824530.jpg',
    imageAlt: 'Biquíni asa delta em tecido canelado verde-água com alças largas sobre pedra travertino',
    objectPosition: 'center center',
  },
  {
    id: 'biquini-tomara-que-caia-coral',
    name: 'Biquíni Tomara que Caia Coral',
    category: 'biquinis',
    categoryLabel: 'Biquínis',
    priceRange: 'R$ 129,90 – R$ 149,90',
    numericFrom: 129.9,
    sizes: ['P', 'M', 'G', 'GG'],
    fabricNote: 'Textura matte coral · Nó central',
    description:
      'Top faixa torcido com fecho dourado delicado e bojo removível, ideal para marquinha uniforme ao sol.',
    image: '/src/assets/images/biquini_tomara_que_caia_coral_1798084824462.jpg',
    imageAlt: 'Biquíni tomara que caia em tom coral terracota sobre linho claro à beira-mar',
    objectPosition: 'center center',
  },
  {
    id: 'conjunto-verao-orla',
    name: 'Conjunto Biquíni & Saída Orla',
    category: 'biquinis',
    categoryLabel: 'Biquínis',
    priceRange: 'R$ 249,90 – R$ 279,90',
    numericFrom: 249.9,
    sizes: ['M', 'G', 'GG'],
    fabricNote: 'Biquíni canelado + kimono leve',
    description:
      'Combinação assinatura unindo o top terracota estruturado ao kimono off-white areia para transitar do rio ao almoço.',
    highlight: 'Look completo',
    image: '/src/assets/images/hero_flor_de_jua_1798084422471.jpg',
    imageAlt: 'Mulher vestindo biquíni terracota e saída de praia off-white à beira do rio turquesa',
    objectPosition: 'center 18%',
  },
  {
    id: 'maio-aguas-do-chico',
    name: 'Maiô Águas do Velho Chico',
    category: 'maios',
    categoryLabel: 'Maiôs',
    priceRange: 'R$ 179,90 – R$ 199,90',
    numericFrom: 179.9,
    sizes: ['P', 'M', 'G', 'GG'],
    fabricNote: 'Poliamida matte · Drapeado lateral',
    description:
      'Modelagem de um ombro só com franzido estratégico que valoriza a silhueta e fivela dourada minimalista. Ideal como maiô ou body.',
    highlight: 'Mais vendido',
    image: '/src/assets/images/maio_turquesa_chico_1798084425275.jpg',
    imageAlt: 'Maiô turquesa de um ombro só com drapeado lateral à beira da água',
    objectPosition: 'center 25%',
  },
  {
    id: 'maio-recorte-solar',
    name: 'Maiô Recorte Solar Terracota',
    category: 'maios',
    categoryLabel: 'Maiôs',
    priceRange: 'R$ 169,90 – R$ 189,90',
    numericFrom: 169.9,
    sizes: ['P', 'M', 'G'],
    fabricNote: 'Canelado duplo · Recorte na cintura',
    description:
      'Maiô elegante com gola alta sutil, costas abertas e recortes laterais com passadores dourados discretos.',
    highlight: 'Edição solar',
    image: '/src/assets/images/maio_decote_costas_areia_1798084825788.jpg',
    imageAlt: 'Maiô terracota canelado com recorte lateral sobre toalha clara ao sol',
    objectPosition: 'center center',
  },
  {
    id: 'kimono-linho-areia',
    name: 'Kimono Saída Linho Areia',
    category: 'saidas',
    categoryLabel: 'Saídas de Praia',
    priceRange: 'R$ 149,90',
    numericFrom: 149.9,
    sizes: ['P', 'M', 'G', 'GG'],
    fabricNote: 'Viscolinho leve · Franjas artesanais',
    description:
      'Caimento amplo e fresco com mangas fluidas e barra em franjas desfiadas, perfeito para os dias quentes de Juazeiro.',
    highlight: 'Destaque da estação',
    image: '/src/assets/images/saida_linho_areia_1798084425347.jpg',
    imageAlt: 'Saída de praia tipo kimono em linho areia com franjas artesanais sobre cadeira de vime',
    objectPosition: 'center center',
  },
  {
    id: 'chemise-praia-branca',
    name: 'Chemise Praia Algodão Branco',
    category: 'saidas',
    categoryLabel: 'Saídas de Praia',
    priceRange: 'R$ 159,90 – R$ 179,90',
    numericFrom: 159.9,
    sizes: ['M', 'G', 'GG'],
    fabricNote: 'Gaze de algodão · Botões madrepérola',
    description:
      'Camisão leve com mangas dobráveis e toque super arejado, ideal para usar aberta sobre o biquíni ou fechada pós-praia.',
    image: '/src/assets/images/saida_chemise_branca_1798084825089.jpg',
    imageAlt: 'Saída de praia chemise em algodão branco leve com botões de madrepérola em varanda ensolarada',
    objectPosition: 'center center',
  },
  {
    id: 'linha-familia-sol',
    name: 'Short Masculino & Kit Infantil UV',
    category: 'masculino-infantil',
    categoryLabel: 'Masculino & Infantil',
    priceRange: 'R$ 89,90 – R$ 129,90',
    numericFrom: 89.9,
    sizes: ['P', 'M', 'G', 'GG'],
    fabricNote: 'Secagem rápida · Proteção solar UV',
    description:
      'Peças coordenadas pensadas para o conforto da família: short masculino turquesa leve e conjunto infantil coral com blusa de proteção.',
    image: '/src/assets/images/moda_masculina_infantil_1798084425377.jpg',
    imageAlt: 'Short masculino turquesa e conjunto infantil terracota com proteção UV sobre toalha de areia',
    objectPosition: 'center center',
  },
  {
    id: 'bermuda-agua-velho-chico',
    name: 'Bermuda Água & Camisa Linho',
    category: 'masculino-infantil',
    categoryLabel: 'Masculino & Infantil',
    priceRange: 'R$ 119,90 – R$ 199,90',
    numericFrom: 119.9,
    sizes: ['P', 'M', 'G', 'GG'],
    fabricNote: 'Tactel leve · Camisa off-white',
    description:
      'Bermuda masculina de água em turquesa profundo com cordão ajustável e opção de camisa em linho leve para o pôr do sol.',
    highlight: 'Linha masculina',
    image: '/src/assets/images/sunga_masculina_marinho_1798084830679.jpg',
    imageAlt: 'Bermuda masculina turquesa de secagem rápida e camisa branca de linho sobre areia',
    objectPosition: 'center center',
  },
  {
    id: 'kit-acessorios-palha',
    name: 'Bolsa de Palha & Chapéu Sol',
    category: 'acessorios',
    categoryLabel: 'Acessórios',
    priceRange: 'R$ 69,90 – R$ 139,90',
    numericFrom: 69.9,
    sizes: ['Único'],
    fabricNote: 'Trama natural · Tassel em algodão',
    description:
      'Bolsas de palha espaçosas com acabamento em tassel terracota, chapéu de aba larga com desfiado sutil e brincos dourados.',
    image: '/src/assets/images/acessorios_palha_sol_1798084427135.jpg',
    imageAlt: 'Bolsa de palha com tassel terracota, chapéu de aba larga, óculos e brincos dourados sobre pedra travertino',
    objectPosition: 'center center',
  },
  {
    id: 'canga-viseira-botanica',
    name: 'Canga Botânica & Viseira de Palha',
    category: 'acessorios',
    categoryLabel: 'Acessórios',
    priceRange: 'R$ 59,90 – R$ 119,90',
    numericFrom: 59.9,
    sizes: ['Único'],
    fabricNote: 'Algodão estampado · Fita areia',
    description:
      'Canga leve com estampa botânica em tons de terracota e turquesa acompanhada de viseira em palha tramada com laço ajustável.',
    highlight: 'Novidade',
    image: '/src/assets/images/acessorio_canga_viseira_1798084827877.jpg',
    imageAlt: 'Canga estampada botânica em tons de areia, terracota e turquesa com viseira de palha e óculos',
    objectPosition: 'center center',
  },
];

export const FILTER_OPTIONS: { id: CategoryId; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'biquinis', label: 'Biquínis' },
  { id: 'maios', label: 'Maiôs' },
  { id: 'saidas', label: 'Saídas de Praia' },
  { id: 'masculino-infantil', label: 'Masculino & Infantil' },
  { id: 'acessorios', label: 'Acessórios' },
];

export const STORE_DIFFERENTIALS: StoreDifferential[] = [
  {
    number: '01',
    title: 'Atendimento personalizado',
    description:
      'Ajudamos você a escolher modelagens, combinações e tamanhos ideais direto pelo WhatsApp, com atenção real a cada pedido.',
    detail: 'Consultoria de caimento',
  },
  {
    number: '02',
    title: 'Provador e retirada no Alagadiço',
    description:
      'Espaço acolhedor na Rua Mestre Lula para experimentar suas peças com calma ou retirar seu pedido pronto sem frete.',
    detail: 'Juazeiro · BA',
  },
  {
    number: '03',
    title: 'Entrega em Juazeiro e Petrolina',
    description:
      'Agilidade no envio local para você receber suas peças a tempo da viagem, clube ou fim de semana às margens do São Francisco.',
    detail: 'Envio rápido local',
  },
  {
    number: '04',
    title: 'Nota 5,0 nas avaliações',
    description:
      'Reconhecimento máximo de clientes que destacam a qualidade dos tecidos, o cuidado na embalagem e o atendimento atencioso.',
    detail: 'Avaliação 5,0 / 5,0',
  },
];

export const BUYING_STEPS = [
  {
    step: '01',
    title: 'Escolha suas peças e tamanho',
    description: 'Navegue pelas coleções, selecione o tamanho desejado (P, M, G, GG ou Único) em cada item do catálogo.',
  },
  {
    step: '02',
    title: 'Clique em "Tenho interesse"',
    description: 'O WhatsApp abre automaticamente com a mensagem pronta contendo o nome da peça para agilizar seu atendimento.',
  },
  {
    step: '03',
    title: 'Receba ou retire na loja',
    description: 'Combine entrega rápida em Juazeiro e Petrolina ou retire diretamente na loja no Alagadiço.',
  },
];

export const INSTAGRAM_POSTS: InstagramPost[] = [
  {
    id: 'ig-1',
    image: '/src/assets/images/hero_flor_de_jua_1798084422471.jpg',
    alt: 'Editorial de verão com biquíni terracota e saída off-white ao sol',
    caption: 'Luz dourada e tecidos que acompanham o calor de Juazeiro o ano inteiro.',
    label: 'Editorial',
    objectPosition: 'center 20%',
  },
  {
    id: 'ig-2',
    image: '/src/assets/images/biquini_terracota_solar_1798084423785.jpg',
    alt: 'Detalhes do biquíni terracota canelado',
    caption: 'O canelado terracota que ganhou o coração das nossas clientes.',
    label: 'Mais pedido',
    objectPosition: 'center center',
    scaleClass: 'scale-105',
  },
  {
    id: 'ig-3',
    image: '/src/assets/images/maio_turquesa_chico_1798084425275.jpg',
    alt: 'Maiô turquesa com detalhe dourado',
    caption: 'Do banho de rio ao pôr do sol na orla com um único maiô.',
    label: 'Provador',
    objectPosition: '70% 25%',
  },
  {
    id: 'ig-4',
    image: '/src/assets/images/saida_linho_areia_1798084425347.jpg',
    alt: 'Saída de praia em linho areia sobre cadeira de vime',
    caption: 'Textura natural, frescor e movimento em cada kimono.',
    label: 'Novidade',
    objectPosition: '55% 45%',
  },
  {
    id: 'ig-5',
    image: '/src/assets/images/acessorios_palha_sol_1798084427135.jpg',
    alt: 'Bolsa de palha artesanal e chapéu de aba larga',
    caption: 'Palha natural e tons solares para completar a produção.',
    label: 'Acessórios',
    objectPosition: 'center center',
  },
  {
    id: 'ig-6',
    image: '/src/assets/images/moda_masculina_infantil_1798084425377.jpg',
    alt: 'Moda praia masculina e infantil coordenada',
    caption: 'Fins de semana em família com proteção UV e leveza.',
    label: 'Família',
    objectPosition: 'center center',
  },
];
