// WordPress REST API Service for ComMarília.com

import { 
  WordPressPost, 
  WordPressCategory, 
  WordPressMedia, 
  WordPressAuthor,
  ComMariliaPost,
  WordPressQueryParams,
  WordPressApiResponse,
  ComMariliaApiConfig 
} from '../types/wordpress';

export class WordPressApiService {
  private config: ComMariliaApiConfig;

  constructor(config: ComMariliaApiConfig) {
    this.config = config;
  }

  // Generic API call method
  private async apiCall<T>(endpoint: string, params: Record<string, any> = {}): Promise<T> {
    const url = new URL(`${this.config.baseUrl}${endpoint}`);
    
    // Add query parameters
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          url.searchParams.set(key, value.join(','));
        } else {
          url.searchParams.set(key, String(value));
        }
      }
    });

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Add authentication if provided
    if (this.config.auth) {
      if ('token' in this.config.auth) {
        headers['Authorization'] = `Bearer ${this.config.auth.token}`;
      } else {
        const auth = btoa(`${this.config.auth.username}:${this.config.auth.password}`);
        headers['Authorization'] = `Basic ${auth}`;
      }
    }

    try {
      const response = await fetch(url.toString(), { headers });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('WordPress API Error:', error);
      throw error;
    }
  }

  // Get posts with enhanced query options
  async getPosts(params: WordPressQueryParams = {}): Promise<WordPressPost[]> {
    const defaultParams = {
      per_page: 20,
      _embed: true,
      status: 'publish' as const,
      orderby: 'date' as const,
      order: 'desc' as const,
    };

    return this.apiCall<WordPressPost[]>(
      this.config.endpoints.posts, 
      { ...defaultParams, ...params }
    );
  }

  // Get single post by ID or slug
  async getPost(identifier: number | string): Promise<WordPressPost> {
    const endpoint = typeof identifier === 'number' 
      ? `${this.config.endpoints.posts}/${identifier}`
      : `${this.config.endpoints.posts}?slug=${identifier}&_embed=true`;

    const result = await this.apiCall<WordPressPost | WordPressPost[]>(endpoint);
    return Array.isArray(result) ? result[0] : result;
  }

  // Get categories
  async getCategories(params: Partial<WordPressQueryParams> = {}): Promise<WordPressCategory[]> {
    return this.apiCall<WordPressCategory[]>(this.config.endpoints.categories, params);
  }

  // Get featured posts (sticky posts)
  async getFeaturedPosts(): Promise<WordPressPost[]> {
    return this.getPosts({ sticky: true });
  }

  // Get posts by category
  async getPostsByCategory(categoryId: number, params: WordPressQueryParams = {}): Promise<WordPressPost[]> {
    return this.getPosts({ ...params, categories: categoryId });
  }

  // Search posts
  async searchPosts(query: string, params: WordPressQueryParams = {}): Promise<WordPressPost[]> {
    return this.getPosts({ ...params, search: query });
  }

  // Get recent posts
  async getRecentPosts(count: number = 10): Promise<WordPressPost[]> {
    return this.getPosts({ per_page: count });
  }

  // Transform WordPress post to ComMarilia format
  transformPost(wpPost: WordPressPost): ComMariliaPost {
    const featuredMedia = wpPost._embedded?.['wp:featuredmedia']?.[0];
    const author = wpPost._embedded?.author?.[0];
    const categories = wpPost._embedded?.['wp:term']?.[0] as WordPressCategory[] || [];
    const tags = wpPost._embedded?.['wp:term']?.[1] || [];

    const primaryCategory = categories[0];
    const categoryColor = this.getCategoryColor(primaryCategory?.name || 'Geral');

    return {
      id: wpPost.id,
      title: wpPost.title.rendered,
      subtitle: wpPost.acf?.subtitle || wpPost.excerpt.rendered.replace(/<[^>]*>/g, ''),
      content: wpPost.content.rendered,
      excerpt: wpPost.excerpt.rendered,
      imageUrl: featuredMedia?.source_url || featuredMedia?.media_details?.sizes?.large?.source_url || '',
      category: primaryCategory?.name || 'Geral',
      categoryColor,
      author: {
        id: wpPost.author,
        name: author?.name || 'ComMarília',
        avatar: author?.avatar_urls?.['96'] || author?.acf?.profile_image?.source_url,
      },
      publishDate: wpPost.date,
      readingTime: wpPost.acf?.reading_time || this.calculateReadingTime(wpPost.content.rendered),
      slug: wpPost.slug,
      link: wpPost.link,
      priority: wpPost.acf?.priority || 'normal',
      screens: this.transformStoryScreens(wpPost),
      tags: tags.map((tag: any) => tag.name),
      seo: {
        metaTitle: wpPost.acf?.seo?.meta_title || wpPost.title.rendered,
        metaDescription: wpPost.acf?.seo?.meta_description || wpPost.excerpt.rendered.replace(/<[^>]*>/g, ''),
        ogImage: wpPost.acf?.seo?.og_image?.source_url || featuredMedia?.source_url,
      },
    };
  }

  // Transform story screens from ACF
  private transformStoryScreens(wpPost: WordPressPost) {
    const acfScreens = wpPost.acf?.story_screens || [];
    const defaultScreen = {
      type: 'text' as const,
      content: wpPost.title.rendered,
      imageUrl: wpPost._embedded?.['wp:featuredmedia']?.[0]?.source_url,
    };

    if (acfScreens.length === 0) {
      // Create default screens from content
      return [
        defaultScreen,
        {
          type: 'text' as const,
          content: wpPost.excerpt.rendered.replace(/<[^>]*>/g, ''),
        },
      ];
    }

    return acfScreens.map(screen => ({
      type: screen.type,
      content: screen.content || '',
      imageUrl: screen.image?.source_url,
      quote: screen.quote,
      author: screen.author,
      videoUrl: screen.video_url,
    }));
  }

  // Get category color based on name
  private getCategoryColor(categoryName: string): string {
    const colorMap: Record<string, string> = {
      'política': 'var(--commarilia-blue)',
      'economia': 'var(--commarilia-orange)', 
      'esportes': 'var(--commarilia-red)',
      'cultura': 'var(--commarilia-orange)',
      'segurança': 'var(--commarilia-red)',
      'educação': 'var(--commarilia-blue)',
      'saúde': 'var(--commarilia-red)',
      'tecnologia': 'var(--commarilia-blue)',
    };

    return colorMap[categoryName.toLowerCase()] || 'var(--commarilia-blue)';
  }

  // Calculate reading time from content
  private calculateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const textContent = content.replace(/<[^>]*>/g, '');
    const words = textContent.split(/\s+/).length;
    return Math.max(1, Math.ceil(words / wordsPerMinute));
  }
}

// Vite-safe environment variable access
function getEnvVar(key: string, fallback: string): string {
  if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
    const v = (import.meta as any).env[key];
    if (typeof v === 'string' && v.length > 0) return v;
  }
  if (typeof process !== 'undefined' && (process as any).env) {
    const v = (process as any).env[key];
    if (typeof v === 'string' && v.length > 0) return v;
  }
  return fallback;
}

// Default API configuration for ComMarília
export const defaultApiConfig: ComMariliaApiConfig = {
  baseUrl: getEnvVar('VITE_WORDPRESS_API_URL', 'https://commarilia.com/portal/wp-json/wp/v2'),
  endpoints: {
    posts: '/posts',
    categories: '/categories', 
    tags: '/tags',
    media: '/media',
    authors: '/users',
  },
};

// Create default service instance
export const wordpressApi = new WordPressApiService(defaultApiConfig);

// Utility functions for common operations
export const wpUtils = {
  // Format WordPress date to readable format
  formatDate: (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  },

  // Get relative time (e.g., "2 horas atrás")
  getRelativeTime: (dateString: string): string => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diff = now.getTime() - postDate.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
      return `${minutes} min atrás`;
    } else if (hours < 24) {
      return `${hours}h atrás`;
    } else if (days < 7) {
      return `${days} dia${days > 1 ? 's' : ''} atrás`;
    } else {
      return wpUtils.formatDate(dateString);
    }
  },

  // Extract plain text from HTML content
  stripHtml: (html: string): string => {
    return html.replace(/<[^>]*>/g, '').trim();
  },

  // Truncate text to specified length
  truncateText: (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  },
};
