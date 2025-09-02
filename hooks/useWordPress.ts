// React hooks for WordPress integration

import { useState, useEffect, useCallback } from 'react';
import { wordpressApi } from '../services/wordpress-api';
import { ComMariliaPost, WordPressQueryParams } from '../types/wordpress';

// Hook for fetching posts
export function usePosts(params: WordPressQueryParams = {}) {
  const [posts, setPosts] = useState<ComMariliaPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  const fetchPosts = useCallback(async (resetPosts = false) => {
    try {
      setLoading(true);
      setError(null);

      const currentPage = resetPosts ? 1 : page;
      const wpPosts = await wordpressApi.getPosts({
        ...params,
        page: currentPage,
        per_page: params.per_page || 20,
      });

      const transformedPosts = wpPosts.map(post => wordpressApi.transformPost(post));

      if (resetPosts) {
        setPosts(transformedPosts);
        setPage(2);
      } else {
        setPosts(prev => [...prev, ...transformedPosts]);
        setPage(prev => prev + 1);
      }

      setHasMore(transformedPosts.length === (params.per_page || 20));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar posts');
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  }, [params, page]);

  const refresh = useCallback(() => {
    setPage(1);
    fetchPosts(true);
  }, [fetchPosts]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPosts(false);
    }
  }, [loading, hasMore, fetchPosts]);

  useEffect(() => {
    fetchPosts(true);
  }, [params.categories, params.search, params.author]);

  return {
    posts,
    loading,
    error,
    hasMore,
    refresh,
    loadMore,
  };
}

// Hook for fetching a single post
export function usePost(identifier: number | string) {
  const [post, setPost] = useState<ComMariliaPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!identifier) return;

    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);

        const wpPost = await wordpressApi.getPost(identifier);
        const transformedPost = wordpressApi.transformPost(wpPost);
        setPost(transformedPost);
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

// Hook for searching posts
export function usePostSearch() {
  const [results, setResults] = useState<ComMariliaPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (query: string, params: WordPressQueryParams = {}) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const wpPosts = await wordpressApi.searchPosts(query, {
        per_page: 10,
        ...params,
      });

      const transformedPosts = wpPosts.map(post => wordpressApi.transformPost(post));
      setResults(transformedPosts);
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

// Hook for categories
export function useCategories() {
  const [categories, setCategories] = useState<Array<{
    id: number;
    name: string;
    slug: string;
    count: number;
    color: string;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);

        const wpCategories = await wordpressApi.getCategories({
          per_page: 100,
          hide_empty: true,
        });

        const transformedCategories = wpCategories.map(cat => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          count: cat.count,
          color: getCategoryColor(cat.name),
        }));

        setCategories(transformedCategories);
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

// Hook for infinite scroll
export function useInfiniteScroll(callback: () => void, hasMore: boolean) {
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000
        && hasMore
      ) {
        callback();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [callback, hasMore]);
}

// Utility function to get category color
function getCategoryColor(categoryName: string): string {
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

// Hook for offline/online status
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() => {
    // Safe navigator access
    if (typeof navigator !== 'undefined') {
      return navigator.onLine;
    }
    return true; // Default to online when navigator is not available
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}