// WordPress configuration for ComMarília.com

// Vite-safe environment variable access
function getEnvVar(key: string, fallback: string = ''): string {
  // Vite runtime
  if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
    const v = (import.meta as any).env[key];
    if (typeof v === 'string' && v.length > 0) return v;
  }
  // Node/SSR fallback
  if (typeof process !== 'undefined' && (process as any).env) {
    const v = (process as any).env[key];
    if (typeof v === 'string' && v.length > 0) return v;
  }
  return fallback;
}

export const wordpressConfig = {
  // WordPress REST base
  apiUrl: getEnvVar('VITE_WORDPRESS_API_URL', 'https://commarilia.com/portal/wp-json/wp/v2'),
  
  // WPGraphQL endpoint (recommended)
  graphqlUrl: getEnvVar('VITE_WPGRAPHQL_ENDPOINT', 'https://commarilia.com/portal/graphql'),
  
  // Disable mock data by default
  developmentMode: false,
  
  // Preferred API type - 'rest' or 'graphql'
  apiType: getEnvVar('VITE_API_TYPE', 'graphql') as 'rest' | 'graphql',
  
  // Explicit mock flag
  useMocks: getEnvVar('VITE_USE_MOCKS', 'false') === 'true',
  
  // API endpoints
  endpoints: {
    posts: '/posts',
    categories: '/categories',
    tags: '/tags',
    media: '/media',
    users: '/users',
    comments: '/comments',
  },
  
  // Default query parameters
  defaultParams: {
    per_page: 20,
    _embed: true,
    status: 'publish',
    orderby: 'date',
    order: 'desc',
  },
  
  // Cache configuration
  cache: {
    enabled: true,
    duration: 5 * 60 * 1000, // 5 minutes
    maxEntries: 100,
  },
  
  // Image sizes used by the app
  imageSizes: {
    thumbnail: 'thumbnail',
    medium: 'medium', 
    large: 'large',
    full: 'full',
    // Custom sizes (if configured in WordPress)
    story_card: 'story-card-size',
    story_hero: 'story-hero-size',
  },
  
  // Category mapping for colors (fallback if not set in WordPress)
  categoryColors: {
    'política': '#2563eb',
    'economia': '#ea580c',
    'esportes': '#dc2626',
    'cultura': '#ea580c',
    'segurança': '#dc2626',
    'educação': '#2563eb',
    'saúde': '#dc2626',
    'tecnologia': '#2563eb',
    'geral': '#2563eb',
  },
  
  // Custom post meta keys used by ComMarília
  customFields: {
    subtitle: 'subtitle',
    reading_time: 'reading_time',
    priority: 'priority',
    story_screens: 'story_screens',
    category_color: 'category_color',
    featured_until: 'featured_until',
    seo_title: 'seo_title',
    seo_description: 'seo_description',
    social_image: 'social_image',
  },
  
  // Error handling
  errorMessages: {
    networkError: 'Erro de conexão. Verifique sua internet e tente novamente.',
    notFound: 'Conteúdo não encontrado.',
    serverError: 'Erro interno do servidor. Tente novamente em alguns minutos.',
    unauthorized: 'Acesso não autorizado.',
    rateLimited: 'Muitas requisições. Aguarde um momento.',
  },
  
  // Performance settings
  performance: {
    timeout: 10000, // 10 seconds
    retryAttempts: 3,
    retryDelay: 1000, // 1 second
  },
};

// Environment-specific overrides
if (typeof window !== 'undefined') {
  wordpressConfig.cache.enabled = true;
} else {
  wordpressConfig.cache.enabled = false;
}

export default wordpressConfig;

