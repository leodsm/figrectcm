// Content service that works with WordPress API (REST/GraphQL)

import { ComMariliaPost, WordPressQueryParams } from '../types/wordpress';
import { wordpressApi } from './wordpress-api';
import { wpGraphQLContentService } from './wpgraphql-content-service';
import wordpressConfig from '../config/wordpress';

// Cache implementation for better performance
class ContentCache {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private maxEntries = wordpressConfig.cache.maxEntries;
  private duration = wordpressConfig.cache.duration;

  set(key: string, data: any) {
    if (!wordpressConfig.cache.enabled) return;

    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxEntries) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  get(key: string) {
    if (!wordpressConfig.cache.enabled) return null;

    const cached = this.cache.get(key);
    if (!cached) return null;

    // Check if cache is expired
    if (Date.now() - cached.timestamp > this.duration) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  clear() {
    this.cache.clear();
  }
}

class ContentService {
  private cache = new ContentCache();

  // Get posts
  async getPosts(params: WordPressQueryParams = {}): Promise<ComMariliaPost[]> {
    const cacheKey = `posts_${JSON.stringify(params)}`;

    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    try {
      let posts: ComMariliaPost[];
      if (wordpressConfig.apiType === 'graphql') {
        const result = await wpGraphQLContentService.getPosts({
          perPage: params.per_page,
          categoryId: Array.isArray(params.categories) ? params.categories[0] : params.categories,
          search: params.search,
        });
        posts = result.posts;
      } else {
        const wpPosts = await wordpressApi.getPosts(params);
        posts = wpPosts.map(post => wordpressApi.transformPost(post));
      }

      this.cache.set(cacheKey, posts);
      return posts;
    } catch (error) {
      console.warn('Failed to fetch from WordPress:', error);
      throw error;
    }
  }

  // Get a single post by ID or slug
  async getPost(identifier: number | string): Promise<ComMariliaPost | null> {
    const cacheKey = `post_${identifier}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    try {
      let post: ComMariliaPost | null;
      if (wordpressConfig.apiType === 'graphql') {
        post = await wpGraphQLContentService.getPost(identifier);
      } else {
        const wpPost = await wordpressApi.getPost(identifier);
        post = wordpressApi.transformPost(wpPost);
      }

      if (post) this.cache.set(cacheKey, post);
      return post;
    } catch (error) {
      console.warn('Failed to fetch post from WordPress:', error);
      throw error;
    }
  }

  // Get categories
  async getCategories(): Promise<Array<{ id: number; name: string; slug: string; count: number; color: string }>> {
    const cacheKey = 'categories';
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    try {
      let categories;
      if (wordpressConfig.apiType === 'graphql') {
        categories = await wpGraphQLContentService.getCategories();
      } else {
        const wpCategories = await wordpressApi.getCategories();
        categories = wpCategories.map(cat => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          count: cat.count,
          color: wordpressConfig.categoryColors[cat.name.toLowerCase()] || wordpressConfig.categoryColors.geral,
        }));
      }

      this.cache.set(cacheKey, categories);
      return categories;
    } catch (error) {
      console.warn('Failed to fetch categories from WordPress:', error);
      throw error;
    }
  }

  // Search posts
  async searchPosts(query: string, params: WordPressQueryParams = {}): Promise<ComMariliaPost[]> {
    if (!query.trim()) return [];

    try {
      if (wordpressConfig.apiType === 'graphql') {
        return await wpGraphQLContentService.searchPosts(query, params.per_page || 10);
      } else {
        const wpPosts = await wordpressApi.searchPosts(query, params);
        return wpPosts.map(post => wordpressApi.transformPost(post));
      }
    } catch (error) {
      console.warn('Failed to search WordPress:', error);
      throw error;
    }
  }

  // Get posts by category
  async getPostsByCategory(categoryId: number, params: WordPressQueryParams = {}): Promise<ComMariliaPost[]> {
    try {
      if (wordpressConfig.apiType === 'graphql') {
        const result = await wpGraphQLContentService.getPostsByCategory(categoryId, {
          perPage: params.per_page,
        });
        return result.posts;
      } else {
        const wpPosts = await wordpressApi.getPostsByCategory(categoryId, params);
        return wpPosts.map(post => wordpressApi.transformPost(post));
      }
    } catch (error) {
      console.warn('Failed to fetch category posts from WordPress:', error);
      throw error;
    }
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
  }
}

// Create and export singleton instance
export const contentService = new ContentService();
export default contentService;

