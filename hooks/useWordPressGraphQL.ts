// React hooks for WordPress GraphQL integration

import { useState, useEffect, useCallback } from 'react';
import { wpGraphQLContentService } from '../services/wpgraphql-content-service';
import { ComMariliaPost } from '../types/wordpress';
import { wordpressConfig } from '../config/wordpress';

// Hook for fetching posts with GraphQL
export function usePostsGraphQL(params: {
  categoryId?: number;
  search?: string;
  perPage?: number;
} = {}) {
  const [posts, setPosts] = useState<ComMariliaPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | undefined>();

  const fetchPosts = useCallback(async (resetPosts = false) => {
    try {
      setLoading(true);
      setError(null);

      const result = await wpGraphQLContentService.getPosts({
        ...params,
        perPage: params.perPage || 20,
        cursor: resetPosts ? undefined : cursor,
      });

      if (resetPosts) {
        setPosts(result.posts);
      } else {
        setPosts(prev => [...prev, ...result.posts]);
      }

      setHasMore(result.hasMore);
      setCursor(result.cursor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar posts');
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  }, [params, cursor]);

  const refresh = useCallback(() => {
    setCursor(undefined);
    fetchPosts(true);
  }, [fetchPosts]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPosts(false);
    }
  }, [loading, hasMore, fetchPosts]);

  useEffect(() => {
    fetchPosts(true);
  }, [params.categoryId, params.search]);

  return {
    posts,
    loading,
    error,
    hasMore,
    refresh,
    loadMore,
  };
}

// Hook for fetching a single post with GraphQL
export function usePostGraphQL(identifier: number | string) {
  const [post, setPost] = useState<ComMariliaPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!identifier) return;

    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await wpGraphQLContentService.getPost(identifier);
        setPost(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar post');
        console.error('Error fetching post:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [identifier]);

  return { post, loading, error };
}

// Hook for searching posts with GraphQL
export function usePostSearchGraphQL() {
  const [results, setResults] = useState<ComMariliaPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (query: string, limit: number = 10) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const results = await wpGraphQLContentService.searchPosts(query, limit);
      setResults(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro na busca');
      console.error('Error searching posts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  return {
    results,
    loading,
    error,
    search,
    clearResults,
  };
}

// Hook for categories with GraphQL
export function useCategoriesGraphQL() {
  const [categories, setCategories] = useState<Array<{
    id: number;
    name: string;
    slug: string;
    count: number;
    color: string;
    icon?: string;
    priority?: number;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await wpGraphQLContentService.getCategories();
        setCategories(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar categorias');
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return { categories, loading, error };
}

// Unified hook that switches between REST and GraphQL based on configuration
export function useWordPressUnified(params: {
  categoryId?: number;
  search?: string;
  perPage?: number;
} = {}) {
  // Use GraphQL by default, fallback to REST if needed
  const useGraphQL = wordpressConfig.apiType === 'graphql';

  // Import REST hooks dynamically to avoid issues
  const [restHooks, setRestHooks] = useState<any>(null);

  useEffect(() => {
    if (!useGraphQL) {
      // Dynamically import REST hooks when needed
      import('./useWordPress').then(hooks => {
        setRestHooks(hooks);
      });
    }
  }, [useGraphQL]);

  // Use GraphQL hooks
  const graphqlResult = usePostsGraphQL(params);

  // Use REST hooks if GraphQL is not preferred and hooks are loaded
  const restResult = restHooks && !useGraphQL ? restHooks.usePosts(params) : null;

  // Return the appropriate result
  if (useGraphQL) {
    return {
      ...graphqlResult,
      apiType: 'graphql' as const,
    };
  }

  if (restResult) {
    return {
      ...restResult,
      apiType: 'rest' as const,
    };
  }

  // Fallback loading state
  return {
    posts: [],
    loading: true,
    error: null,
    hasMore: false,
    refresh: () => {},
    loadMore: () => {},
    apiType: 'loading' as const,
  };
}

// Hook for featured posts with GraphQL
export function useFeaturedPostsGraphQL(limit: number = 5) {
  const [posts, setPosts] = useState<ComMariliaPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedPosts = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await wpGraphQLContentService.getFeaturedPosts(limit);
        setPosts(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar destaques');
        console.error('Error fetching featured posts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedPosts();
  }, [limit]);

  return { posts, loading, error };
}

// Hook for posts by category with GraphQL
export function usePostsByCategoryGraphQL(categoryId: number, params: {
  perPage?: number;
} = {}) {
  const [posts, setPosts] = useState<ComMariliaPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | undefined>();

  const fetchPosts = useCallback(async (resetPosts = false) => {
    try {
      setLoading(true);
      setError(null);

      const result = await wpGraphQLContentService.getPostsByCategory(categoryId, {
        ...params,
        perPage: params.perPage || 20,
        cursor: resetPosts ? undefined : cursor,
      });

      if (resetPosts) {
        setPosts(result.posts);
      } else {
        setPosts(prev => [...prev, ...result.posts]);
      }

      setHasMore(result.hasMore);
      setCursor(result.cursor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar posts da categoria');
      console.error('Error fetching posts by category:', err);
    } finally {
      setLoading(false);
    }
  }, [categoryId, params, cursor]);

  const refresh = useCallback(() => {
    setCursor(undefined);
    fetchPosts(true);
  }, [fetchPosts]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPosts(false);
    }
  }, [loading, hasMore, fetchPosts]);

  useEffect(() => {
    fetchPosts(true);
  }, [categoryId]);

  return {
    posts,
    loading,
    error,
    hasMore,
    refresh,
    loadMore,
  };
}

// Error boundary hook for GraphQL errors
export function useGraphQLErrorHandler() {
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((error: any) => {
    console.error('GraphQL Error:', error);

    // Check for specific GraphQL error types
    if (error?.graphQLErrors?.length > 0) {
      const graphQLError = error.graphQLErrors[0];
      setError(`Erro do servidor: ${graphQLError.message}`);
    } else if (error?.networkError) {
      setError('Erro de conexão. Verifique sua internet e tente novamente.');
    } else if (error?.message) {
      setError(error.message);
    } else {
      setError('Erro desconhecido. Tente novamente.');
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    error,
    handleError,
    clearError,
  };
}