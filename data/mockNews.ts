// WordPress-compatible interface for development/fallback
import { ComMariliaPost } from '../types/wordpress';

// Legacy interface for backward compatibility
export interface NewsStory {
  id: string;
  title: string;
  subtitle: string;
  shortTitle: string;
  category: string;
  imageUrl: string;
  content: string;
  link: string;
  publishedAt: string;
  screens: Array<{
    id: string;
    type: 'cover' | 'content' | 'quote' | 'image';
    content: string;
    imageUrl?: string;
    quote?: string;
    author?: string;
  }>;
}

// WordPress-compatible categories for mock data
export const mockCategories = [
  { id: 1, name: 'Política', slug: 'politica', count: 15, color: '#2563eb' },
  { id: 2, name: 'Economia', slug: 'economia', count: 12, color: '#ea580c' },
  { id: 3, name: 'Esportes', slug: 'esportes', count: 20, color: '#dc2626' },
  { id: 4, name: 'Cultura', slug: 'cultura', count: 8, color: '#ea580c' },
  { id: 5, name: 'Segurança', slug: 'seguranca', count: 18, color: '#dc2626' },
  { id: 6, name: 'Educação', slug: 'educacao', count: 6, color: '#2563eb' },
  { id: 7, name: 'Saúde', slug: 'saude', count: 10, color: '#dc2626' },
  { id: 8, name: 'Tecnologia', slug: 'tecnologia', count: 5, color: '#2563eb' },
];

// Helper function to transform legacy NewsStory to ComMariliaPost
export function transformToComMariliaPost(story: NewsStory): ComMariliaPost {
  const category = mockCategories.find(cat => cat.name === story.category) || mockCategories[0];
  
  return {
    id: parseInt(story.id),
    title: story.title,
    subtitle: story.subtitle,
    content: story.content,
    excerpt: story.subtitle,
    imageUrl: story.imageUrl,
    category: story.category,
    categoryColor: category.color,
    author: {
      id: 1,
      name: 'ComMarília',
      avatar: undefined,
    },
    publishDate: story.publishedAt,
    readingTime: Math.max(1, Math.ceil(story.content.split(' ').length / 200)),
    slug: story.link.split('/').pop() || `noticia-${story.id}`,
    link: story.link,
    priority: 'normal',
    screens: story.screens.map(screen => ({
      type: screen.type === 'cover' ? 'text' : screen.type === 'content' ? 'text' : screen.type,
      content: screen.content,
      imageUrl: screen.imageUrl,
      quote: screen.quote,
      author: screen.author,
    })),
    tags: [],
    seo: {
      metaTitle: story.title,
      metaDescription: story.subtitle,
      ogImage: story.imageUrl,
    },
  };
}

export const mockNews: NewsStory[] = [
  {
    id: '1',
    title: 'Prefeitura anuncia novo projeto de mobilidade urbana para Marília',
    subtitle: 'Investimento de R$ 15 milhões promete melhorar transporte público',
    shortTitle: 'Novo projeto mobilidade',
    category: 'Política',
    imageUrl: 'https://images.unsplash.com/photo-1722684768315-11fc753354f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuZXdzJTIwam91cm5hbGlzbSUyMG1vYmlsZXxlbnwxfHx8fDE3NTY2NTgzNzV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    content: 'A Prefeitura de Marília anunciou hoje um investimento de R$ 15 milhões em um novo projeto de mobilidade urbana que vai revolucionar o transporte público da cidade. O projeto inclui a implementação de corredores exclusivos para ônibus, novos pontos de parada com acessibilidade e um sistema integrado de bilhetagem eletrônica.\n\nSegundo o secretário de Transportes, as obras começarão em março e devem ser concluídas até dezembro de 2025. O projeto beneficiará diretamente mais de 80 mil usuários do transporte público e promete reduzir em 30% o tempo de deslocamento nas principais rotas da cidade.',
    link: 'https://commarilia.com/noticias/projeto-mobilidade-urbana',
    publishedAt: '2025-01-31T10:00:00Z',
    screens: [
      {
        id: '1-1',
        type: 'cover',
        content: 'Prefeitura anuncia novo projeto de mobilidade urbana para Marília',
        imageUrl: 'https://images.unsplash.com/photo-1722684768315-11fc753354f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuZXdzJTIwam91cm5hbGlzbSUyMG1vYmlsZXxlbnwxfHx8fDE3NTY2NTgzNzV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
      },
      {
        id: '1-2',
        type: 'content',
        content: 'Investimento de R$ 15 milhões promete melhorar transporte público da cidade com corredores exclusivos e bilhetagem eletrônica.'
      },
      {
        id: '1-3',
        type: 'quote',
        content: '"Este projeto vai transformar a mobilidade em Marília"',
        quote: 'Este projeto vai transformar a mobilidade em Marília',
        author: 'Prefeito de Marília'
      }
    ]
  },
  {
    id: '2',
    title: 'Economia de Marília cresce 8% no último trimestre',
    subtitle: 'Setor de serviços lidera crescimento econômico local',
    shortTitle: 'Economia cresce 8%',
    category: 'Economia',
    imageUrl: 'https://images.unsplash.com/photo-1696708430161-6951b6f32f69?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGVjb25vbXklMjBicmF6aWx8ZW58MXx8fHwxNzU2NjU4MzgzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    content: 'Os dados do último trimestre mostram um crescimento robusto de 8% na economia de Marília, com destaque para o setor de serviços que apresentou expansão de 12%. O comércio local também registrou alta de 6%, impulsionado pelo aumento do poder de compra da população.\n\nA Associação Comercial e Industrial de Marília destacou que o crescimento está sendo sustentado pela diversificação econômica da cidade e pelos investimentos em infraestrutura. A geração de empregos também cresceu 4% no período, consolidando Marília como um importante polo econômico da região.',
    link: 'https://commarilia.com/noticias/economia-cresce-8-porcento',
    publishedAt: '2025-01-31T14:30:00Z',
    screens: [
      {
        id: '2-1',
        type: 'cover',
        content: 'Economia de Marília cresce 8% no último trimestre',
        imageUrl: 'https://images.unsplash.com/photo-1696708430161-6951b6f32f69?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGVjb25vbXklMjBicmF6aWx8ZW58MXx8fHwxNzU2NjU4MzgzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
      },
      {
        id: '2-2',
        type: 'content',
        content: 'Setor de serviços lidera crescimento com 12% de expansão. Comércio local também registra alta de 6%.'
      }
    ]
  },
  {
    id: '3',
    title: 'Marília FC conquista vitória histórica no campeonato regional',
    subtitle: 'Time local vence por 3x0 e se classifica para as semifinais',
    shortTitle: 'Marília FC vitória histórica',
    category: 'Esportes',
    imageUrl: 'https://images.unsplash.com/photo-1733481826450-5df7385ada16?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcG9ydHMlMjBzb2NjZXIlMjBmb290YmFsbHxlbnwxfHx8fDE3NTY2NTgzODV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    content: 'O Marília Futebol Clube fez história ontem ao vencer o rival por 3x0 em casa, garantindo sua classificação para as semifinais do campeonato regional. A vitória emocionou os mais de 15 mil torcedores presentes no estádio e consolida o time como um dos favoritos ao título.\n\nOs gols foram marcados por João Silva aos 15 minutos do primeiro tempo, Pedro Santos aos 32 do segundo tempo e Carlos Eduardo nos acréscimos. O técnico Marcos Oliveira destacou a dedicação do elenco e o apoio incondicional da torcida como fatores decisivos para o resultado histórico.',
    link: 'https://commarilia.com/esportes/marilia-fc-vitoria-historica',
    publishedAt: '2025-01-30T22:00:00Z',
    screens: [
      {
        id: '3-1',
        type: 'cover',
        content: 'Marília FC conquista vitória histórica no campeonado regional',
        imageUrl: 'https://images.unsplash.com/photo-1733481826450-5df7385ada16?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcG9ydHMlMjBzb2NjZXIlMjBmb290YmFsbHxlbnwxfHx8fDE3NTY2NTgzODV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
      },
      {
        id: '3-2',
        type: 'content',
        content: 'Vitória por 3x0 emociona 15 mil torcedores e garante vaga nas semifinais do campeonato regional.'
      },
      {
        id: '3-3',
        type: 'quote',
        content: '"Essa vitória é para toda a cidade de Marília"',
        quote: 'Essa vitória é para toda a cidade de Marília',
        author: 'Capitão do Marília FC'
      }
    ]
  },
  {
    id: '4',
    title: 'Festival de Inverno de Marília 2025 promete quebrar recordes',
    subtitle: 'Evento cultural reunirá mais de 50 atrações nacionais e internacionais',
    shortTitle: 'Festival de Inverno 2025',
    category: 'Cultura',
    imageUrl: 'https://images.unsplash.com/photo-1655770926081-66ec8decf028?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdWx0dXJlJTIwZmVzdGl2YWwlMjBicmF6aWx8ZW58MXx8fHwxNzU2NjU4Mzg4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    content: 'O Festival de Inverno de Marília 2025 promete ser o maior da história, com mais de 50 atrações nacionais e internacionais confirmadas. O evento acontecerá em julho e deve atrair mais de 100 mil visitantes à cidade, movimentando significativamente a economia local.\n\nEntre as atrações confirmadas estão artistas renomados da música popular brasileira, bandas de rock nacionais e grupos internacionais de diversos gêneros. A prefeitura estima um impacto econômico de R$ 25 milhões durante os quatro dias de festival, beneficiando hotéis, restaurantes e o comércio local.',
    link: 'https://commarilia.com/cultura/festival-inverno-2025',
    publishedAt: '2025-01-30T16:15:00Z',
    screens: [
      {
        id: '4-1',
        type: 'cover',
        content: 'Festival de Inverno de Marília 2025 promete quebrar recordes',
        imageUrl: 'https://images.unsplash.com/photo-1655770926081-66ec8decf028?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdWx0dXJlJTIwZmVzdGl2YWwlMjBicmF6aWx8ZW58MXx8fHwxNzU2NjU4Mzg4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
      },
      {
        id: '4-2',
        type: 'content',
        content: '50+ atrações nacionais e internacionais confirmadas. Evento deve atrair mais de 100 mil visitantes em julho.'
      }
    ]
  },
  {
    id: '5',
    title: 'Câmara aprova lei que cria novos parques urbanos em Marília',
    subtitle: 'Projeto prevê criação de três novos espaços verdes na cidade',
    shortTitle: 'Novos parques urbanos',
    category: 'Política',
    imageUrl: 'https://images.unsplash.com/photo-1625426196535-4a10279d33be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwcG9saXRpY3MlMjBicmF6aWx8ZW58MXx8fHwxNzU2NjU4MzgwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    content: 'A Câmara Municipal aprovou por unanimidade o projeto que cria três novos parques urbanos em Marília. As áreas verdes serão implementadas nos bairros Cascata, Vila Real e Jardim das Nações, beneficiando mais de 50 mil moradores com espaços de lazer e prática esportiva.\n\nCada parque terá aproximadamente 15 mil metros quadrados e contará com quadras poliesportivas, pistas de caminhada, playgrounds acessíveis e áreas de convivência. O investimento total é de R$ 8 milhões e as obras devem começar no segundo semestre de 2025.',
    link: 'https://commarilia.com/politica/novos-parques-urbanos',
    publishedAt: '2025-01-30T09:45:00Z',
    screens: [
      {
        id: '5-1',
        type: 'cover',
        content: 'Câmara aprova lei que cria novos parques urbanos em Marília',
        imageUrl: 'https://images.unsplash.com/photo-1625426196535-4a10279d33be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwcG9saXRpY3MlMjBicmF6aWx8ZW58MXx8fHwxNzU2NjU4MzgwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
      },
      {
        id: '5-2',
        type: 'content',
        content: 'Três novos espaços verdes serão criados nos bairros Cascata, Vila Real e Jardim das Nações.'
      }
    ]
  },
  {
    id: '6',
    title: 'Operação policial desmantela esquema de corrupção na cidade',
    subtitle: 'Investigação durou seis meses e resultou em 12 prisões',
    shortTitle: 'Operação anticorrupção',
    category: 'Segurança',
    imageUrl: 'https://images.unsplash.com/photo-1632507127573-f4098f6f027f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxicmVha2luZyUyMG5ld3MlMjBzdG9yeXxlbnwxfHx8fDE3NTY2NTgzNzh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    content: 'Uma grande operação policial desmantelou um esquema de corrupção que atuava em diversos setores da administração pública municipal. A investigação, que durou seis meses, resultou em 12 prisões e o bloqueio de R$ 2,3 milhões em contas bancárias dos envolvidos.\n\nA operação, batizada de "Cidade Limpa", contou com a participação de mais de 50 policiais e cumpriu 25 mandados de busca e apreensão em diferentes bairros da cidade. O Ministério Público informou que outros envolvidos podem ser indiciados conforme avança a análise dos documentos apreendidos.',
    link: 'https://commarilia.com/seguranca/operacao-anticorrupcao',
    publishedAt: '2025-01-29T20:30:00Z',
    screens: [
      {
        id: '6-1',
        type: 'cover',
        content: 'Operação policial desmantela esquema de corrupção na cidade',
        imageUrl: 'https://images.unsplash.com/photo-1632507127573-f4098f6f027f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxicmVha2luZyUyMG5ld3MlMjBzdG9yeXxlbnwxfHx8fDE3NTY2NTgzNzh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
      },
      {
        id: '6-2',
        type: 'content',
        content: 'Investigação de seis meses resulta em 12 prisões e bloqueio de R$ 2,3 milhões.'
      }
    ]
  }
];