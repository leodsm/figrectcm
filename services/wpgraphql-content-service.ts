// WPGraphQL Content Service for ComMarília.com
// This service transforms WPGraphQL data to ComMariliaPost format

import { 
  WPGraphQLPost, 
  WPGraphQLCategory,
  PostsQueryVariables,
  PostQueryVariables 
} from '../types/wpgraphql';
import { ComMariliaPost } from '../types/wordpress';
import { wpGraphQLClient, graphqlUtils } from './wpgraphql-client';

export class WPGraphQLContentService {
  private client = wpGraphQLClient;

  // Transform WPGraphQL post to ComMariliaPost format
  transformPost(wpPost: WPGraphQLPost): ComMariliaPost {
    const featuredImage = wpPost.featuredImage?.node;
    const author = wpPost.author?.node;
    const categories = wpPost.categories?.nodes || [];
    const tags = wpPost.tags?.nodes || [];
    const postFields = wpPost.postFields;

    const primaryCategory = categories[0];
    const categoryColor = graphqlUtils.getCategoryColor(wpPost);

    return {
      id: wpPost.databaseId,
      title: wpPost.title || '',
      subtitle: postFields?.subtitle || this.extractExcerpt(wpPost.excerpt || ''),
      content: wpPost.content || '',
      excerpt: wpPost.excerpt || '',
      imageUrl: graphqlUtils.getFeaturedImageUrl(wpPost, 'large'),
      category: primaryCategory?.name || 'Geral',
      categoryColor,
      author: {
        id: author?.databaseId || 0,
        name: author?.name || 'ComMarília',
        avatar: author?.avatar?.url,
      },
      publishDate: wpPost.date,
      readingTime: postFields?.readingTime || graphqlUtils.calculateReadingTime(wpPost.content || ''),
      slug: wpPost.slug,
      link: wpPost.uri,
      priority: postFields?.priority || 'normal',
      screens: this.transformStoryScreens(wpPost),
      tags: tags.map(tag => tag.name),
      seo: {
        metaTitle: postFields?.seo?.metaTitle || wpPost.title || '',
        metaDescription: postFields?.seo?.metaDescription || this.extractExcerpt(wpPost.excerpt || ''),
        ogImage: postFields?.seo?.ogImage?.sourceUrl || graphqlUtils.getFeaturedImageUrl(wpPost),
      },
    };
  }

  // Transform story screens from WPGraphQL ACF data
  private transformStoryScreens(wpPost: WPGraphQLPost) {
    const storyScreens = wpPost.postFields?.storyScreens || [];
    
    if (storyScreens.length === 0) {
      // Create default screens from content
      return [
        {
          type: 'text' as const,
          content: wpPost.title || '',
          imageUrl: graphqlUtils.getFeaturedImageUrl(wpPost),
        },
        {
          type: 'text' as const,
          content: this.extractExcerpt(wpPost.excerpt || ''),
        },
      ];
    }

    return storyScreens.map(screen => ({
      type: screen.type,
      content: screen.content || '',
      imageUrl: screen.image?.sourceUrl,
      quote: screen.quote,
      author: screen.author,
      videoUrl: screen.videoUrl,
    }));
  }

  // Extract clean excerpt from HTML
  private extractExcerpt(html: string): string {
    return html.replace(/<[^>]*>/g, '').trim();
  }

  // Get posts with pagination
  async getPosts(params: {
    page?: number;
    perPage?: number;
    categoryId?: number;
    search?: string;
    cursor?: string;
  } = {}): Promise<{
    posts: ComMariliaPost[];
    hasMore: boolean;
    cursor?: string;
  }> {
    const { page = 1, perPage = 20, categoryId, search, cursor } = params;

    const variables: PostsQueryVariables = {
      first: perPage,
      after: cursor,
      where: {
        status: 'PUBLISH',
        orderby: [{ field: 'DATE', order: 'DESC' }],
      },
    };

    if (categoryId) {
      variables.where!.categoryId = categoryId;
    }

    if (search) {
      variables.where!.search = search;
    }

    try {
      const response = await this.client.getPosts(variables);
      const posts = response.posts?.nodes || [];
      const pageInfo = response.posts?.pageInfo;

      return {
        posts: posts.map(post => this.transformPost(post)),
        hasMore: pageInfo?.hasNextPage || false,
        cursor: pageInfo?.endCursor,
      };
    } catch (error) {
      console.error('Error fetching posts:', error);
      throw new Error('Erro ao carregar notícias. Tente novamente.');
    }
  }

  // Get single post by ID or slug
  async getPost(identifier: number | string): Promise<ComMariliaPost> {
    const variables: PostQueryVariables = {
      id: String(identifier),
      idType: typeof identifier === 'number' ? 'DATABASE_ID' : 'SLUG',
    };

    try {
      const response = await this.client.getPost(variables);
      
      if (!response.post) {
        throw new Error('Post não encontrado');
      }

      return this.transformPost(response.post);
    } catch (error) {
      console.error('Error fetching post:', error);
      throw new Error('Erro ao carregar notícia. Tente novamente.');
    }
  }

  // Get featured posts
  async getFeaturedPosts(limit: number = 5): Promise<ComMariliaPost[]> {
    try {
      const response = await this.client.getFeaturedPosts(limit);
      const posts = response.posts?.nodes || [];
      
      return posts.map(post => this.transformPost(post));
    } catch (error) {
      console.error('Error fetching featured posts:', error);
      throw new Error('Erro ao carregar destaques. Tente novamente.');
    }
  }

  // Search posts
  async searchPosts(query: string, limit: number = 10): Promise<ComMariliaPost[]> {
    if (!query.trim()) {
      return [];
    }

    try {
      const response = await this.client.searchPosts(query, limit);
      const posts = response.posts?.nodes || [];
      
      return posts.map(post => this.transformPost(post));
    } catch (error) {
      console.error('Error searching posts:', error);
      throw new Error('Erro na busca. Tente novamente.');
    }
  }

  // Get posts by category
  async getPostsByCategory(
    categoryId: number, 
    params: { page?: number; perPage?: number; cursor?: string } = {}
  ): Promise<{
    posts: ComMariliaPost[];
    hasMore: boolean;
    cursor?: string;
  }> {
    const { page = 1, perPage = 20, cursor } = params;

    try {
      const response = await this.client.getPostsByCategory(categoryId, {
        first: perPage,
        after: cursor,
      });

      const posts = response.posts?.nodes || [];
      const pageInfo = response.posts?.pageInfo;

      return {
        posts: posts.map(post => this.transformPost(post)),
        hasMore: pageInfo?.hasNextPage || false,
        cursor: pageInfo?.endCursor,
      };
    } catch (error) {
      console.error('Error fetching posts by category:', error);
      throw new Error('Erro ao carregar notícias da categoria. Tente novamente.');
    }
  }

  // Get categories
  async getCategories(): Promise<Array<{
    id: number;
    name: string;
    slug: string;
    count: number;
    color: string;
    icon?: string;
    priority?: number;
  }>> {
    try {
      const response = await this.client.getCategories({
        first: 100,
        where: {
          hideEmpty: true,
          orderby: 'COUNT',
          order: 'DESC',
        },
      });

      const categories = response.categories?.nodes || [];

      return categories.map(category => ({
        id: category.databaseId,
        name: category.name,
        slug: category.slug,
        count: category.count,
        color: category.categoryFields?.color || this.getDefaultCategoryColor(category.name),
        icon: category.categoryFields?.icon,
        priority: category.categoryFields?.priority || 0,
      }));
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw new Error('Erro ao carregar categorias. Tente novamente.');
    }
  }

  // Get recent posts
  async getRecentPosts(count: number = 10): Promise<ComMariliaPost[]> {
    try {
      const response = await this.getPosts({ perPage: count });
      return response.posts;
    } catch (error) {
      console.error('Error fetching recent posts:', error);
      throw new Error('Erro ao carregar notícias recentes. Tente novamente.');
    }
  }

  // Helper method to get default category color
  private getDefaultCategoryColor(categoryName: string): string {
    const colorMap: Record<string, string> = {
      'política': '#2563eb',
      'economia': '#ea580c',
      'esportes': '#dc2626',
      'cultura': '#ea580c',
      'segurança': '#dc2626',
      'educação': '#2563eb',
      'saúde': '#dc2626',
      'tecnologia': '#2563eb',
    };

    return colorMap[categoryName.toLowerCase()] || '#2563eb';
  }
}

// Create default service instance
export const wpGraphQLContentService = new WPGraphQLContentService();

// Export utility functions
export { graphqlUtils } from './wpgraphql-client';