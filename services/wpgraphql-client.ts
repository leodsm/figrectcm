// WPGraphQL Client for ComMarília.com

import { 
  WPGraphQLConfig, 
  WPGraphQLError, 
  GraphQLResponse,
  PostsQueryVariables,
  PostQueryVariables,
  CategoriesQueryVariables,
  PostsResponse,
  PostResponse,
  CategoriesResponse,
  TagsResponse
} from '../types/wpgraphql';

export class WPGraphQLClient {
  private config: WPGraphQLConfig;

  constructor(config: WPGraphQLConfig) {
    this.config = {
      timeout: 10000,
      retries: 3,
      ...config,
    };
  }

  // Execute GraphQL query
  async query<T = any>(
    query: string, 
    variables: Record<string, any> = {}
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...this.config.headers,
      };

      // Add authentication
      if (this.config.auth) {
        if (this.config.auth.type === 'BEARER' && this.config.auth.token) {
          headers['Authorization'] = `Bearer ${this.config.auth.token}`;
        } else if (this.config.auth.type === 'BASIC' && this.config.auth.username && this.config.auth.password) {
          const credentials = btoa(`${this.config.auth.username}:${this.config.auth.password}`);
          headers['Authorization'] = `Basic ${credentials}`;
        }
      }

      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query,
          variables,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
      }

      const result: GraphQLResponse<T> = await response.json();

      if (result.errors && result.errors.length > 0) {
        const error = new Error(result.errors[0].message) as WPGraphQLError;
        error.graphQLErrors = result.errors;
        error.response = response;
        throw error;
      }

      if (!result.data) {
        throw new Error('No data returned from GraphQL query');
      }

      return result.data;
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof Error) {
        const wpError = error as WPGraphQLError;
        wpError.networkError = error;
        throw wpError;
      }
      
      throw error;
    }
  }

  // Get posts with pagination and filtering
  async getPosts(variables: PostsQueryVariables = {}): Promise<PostsResponse> {
    const queryWithAcf = `
      query GetPosts(
        $first: Int = 20
        $after: String
        $where: RootQueryToPostConnectionWhereArgs
      ) {
        posts(first: $first, after: $after, where: $where) {
          nodes {
            id
            databaseId
            title
            content
            excerpt
            slug
            uri
            date
            dateGmt
            modified
            modifiedGmt
            status
            commentStatus
            isSticky
            commentCount
            
            featuredImage {
              node {
                id
                databaseId
                sourceUrl
                altText
                title
                mediaDetails {
                  width
                  height
                  file
                  sizes {
                    name
                    file
                    width
                    height
                    sourceUrl
                  }
                }
              }
            }
            
            author {
              node {
                id
                databaseId
                name
                slug
                avatar {
                  url
                  width
                  height
                }
                description
              }
            }
            
            categories {
              nodes {
                id
                databaseId
                name
                slug
                count
                description
                categoryFields {
                  color
                  icon
                  priority
                }
              }
            }
            
            tags {
              nodes {
                id
                databaseId
                name
                slug
                count
              }
            }
            
            postFields {
              subtitle
              readingTime
              priority
              storyScreens {
                type
                content
                image {
                  sourceUrl
                  altText
                }
                quote
                author
                videoUrl
              }
              seo {
                metaTitle
                metaDescription
                ogImage {
                  sourceUrl
                }
              }
              socialSharing {
                customMessage
                hashtags
              }
            }
          }
          pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
          }
        }
      }
    `;
    const queryBasic = `
      query GetPostsBasic(
        $first: Int = 20
        $after: String
        $where: RootQueryToPostConnectionWhereArgs
      ) {
        posts(first: $first, after: $after, where: $where) {
          nodes {
            id
            databaseId
            title
            content
            excerpt
            slug
            uri
            date
            dateGmt
            modified
            modifiedGmt
            status
            commentStatus
            isSticky
            commentCount
            featuredImage {
              node {
                sourceUrl
                altText
                title
              }
            }
            author {
              node {
                name
                slug
                avatar { url }
                description
              }
            }
            categories { nodes { id databaseId name slug count description } }
            tags { nodes { id databaseId name slug count } }
          }
          pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
          }
        }
      }
    `;

    try {
      return await this.query<PostsResponse>(queryWithAcf, variables);
    } catch (err: any) {
      const msg = (err?.message || '').toLowerCase();
      const hasSchemaError = msg.includes('cannot query field') || msg.includes('unknown argument');
      if (!hasSchemaError) throw err;
      return await this.query<PostsResponse>(queryBasic, variables);
    }
  }

  // Get single post by ID or slug
  async getPost(variables: PostQueryVariables): Promise<PostResponse> {
    const queryWithAcf = `
      query GetPost($id: ID!, $idType: PostIdType = DATABASE_ID) {
        post(id: $id, idType: $idType) {
          id
          databaseId
          title
          content
          excerpt
          slug
          uri
          date
          dateGmt
          modified
          modifiedGmt
          status
          commentStatus
          isSticky
          commentCount
          
          featuredImage {
            node {
              id
              databaseId
              sourceUrl
              altText
              title
              mediaDetails {
                width
                height
                file
                sizes {
                  name
                  file
                  width
                  height
                  sourceUrl
                }
              }
            }
          }
          
          author {
            node {
              id
              databaseId
              name
              slug
              avatar {
                url
                width
                height
              }
              description
            }
          }
          
          categories {
            nodes {
              id
              databaseId
              name
              slug
              count
              description
              categoryFields {
                color
                icon
                priority
              }
            }
          }
          
          tags {
            nodes {
              id
              databaseId
              name
              slug
              count
            }
          }
          
          postFields {
            subtitle
            readingTime
            priority
            storyScreens {
              type
              content
              image {
                sourceUrl
                altText
              }
              quote
              author
              videoUrl
            }
            seo {
              metaTitle
              metaDescription
              ogImage {
                sourceUrl
              }
            }
            socialSharing {
              customMessage
              hashtags
            }
          }
        }
      }
    `;
    const queryBasic = `
      query GetPostBasic($id: ID!, $idType: PostIdType = DATABASE_ID) {
        post(id: $id, idType: $idType) {
          id
          databaseId
          title
          content
          excerpt
          slug
          uri
          date
          dateGmt
          modified
          modifiedGmt
          status
          commentStatus
          isSticky
          commentCount
          featuredImage { node { sourceUrl altText title } }
          author { node { id databaseId name slug avatar { url width height } description } }
          categories { nodes { id databaseId name slug count description } }
          tags { nodes { id databaseId name slug count } }
        }
      }
    `;

    try {
      return await this.query<PostResponse>(queryWithAcf, variables);
    } catch (err: any) {
      const msg = (err?.message || '').toLowerCase();
      const hasSchemaError = msg.includes('cannot query field') || msg.includes('unknown argument');
      if (!hasSchemaError) throw err;
      return await this.query<PostResponse>(queryBasic, variables);
    }
  }

  // Get categories
  async getCategories(variables: CategoriesQueryVariables = {}): Promise<CategoriesResponse> {
    const queryWithAcf = `
      query GetCategories(
        $first: Int = 100
        $after: String
        $where: RootQueryToCategoryConnectionWhereArgs
      ) {
        categories(first: $first, after: $after, where: $where) {
          nodes {
            id
            databaseId
            name
            slug
            count
            description
            uri
            categoryFields {
              color
              icon
              priority
            }
            parent {
              node {
                id
                name
                slug
              }
            }
          }
          pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
          }
        }
      }
    `;
    const queryBasic = `
      query GetCategoriesBasic(
        $first: Int = 100
        $after: String
        $where: RootQueryToCategoryConnectionWhereArgs
      ) {
        categories(first: $first, after: $after, where: $where) {
          nodes {
            id
            databaseId
            name
            slug
            count
            description
            uri
            parent { node { id name slug } }
          }
          pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
          }
        }
      }
    `;

    try {
      return await this.query<CategoriesResponse>(queryWithAcf, variables);
    } catch (err: any) {
      const msg = (err?.message || '').toLowerCase();
      const hasSchemaError = msg.includes('cannot query field') || msg.includes('unknown argument');
      if (!hasSchemaError) throw err;
      return await this.query<CategoriesResponse>(queryBasic, variables);
    }
  }

  // Get tags
  async getTags(variables: { first?: number; after?: string } = {}): Promise<TagsResponse> {
    const query = `
      query GetTags($first: Int = 100, $after: String) {
        tags(first: $first, after: $after) {
          nodes {
            id
            databaseId
            name
            slug
            count
            description
            uri
          }
          pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
          }
        }
      }
    `;

    return this.query<TagsResponse>(query, variables);
  }

  // Get featured posts (sticky posts)
  async getFeaturedPosts(limit: number = 5): Promise<PostsResponse> {
    return this.getPosts({
      first: limit,
      where: {
        status: 'PUBLISH',
        orderby: [{ field: 'DATE', order: 'DESC' }],
      },
    });
  }

  // Search posts
  async searchPosts(searchTerm: string, limit: number = 10): Promise<PostsResponse> {
    return this.getPosts({
      first: limit,
      where: {
        status: 'PUBLISH',
        search: searchTerm,
        orderby: [{ field: 'DATE', order: 'DESC' }],
      },
    });
  }

  // Get posts by category
  async getPostsByCategory(categoryId: number, variables: PostsQueryVariables = {}): Promise<PostsResponse> {
    return this.getPosts({
      ...variables,
      where: {
        ...variables.where,
        categoryId,
        status: 'PUBLISH',
        orderby: [{ field: 'DATE', order: 'DESC' }],
      },
    });
  }

  // Get posts by tag
  async getPostsByTag(tagId: number, variables: PostsQueryVariables = {}): Promise<PostsResponse> {
    return this.getPosts({
      ...variables,
      where: {
        ...variables.where,
        tagId,
        status: 'PUBLISH',
        orderby: [{ field: 'DATE', order: 'DESC' }],
      },
    });
  }
}

// Safe environment variable access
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

// Default configuration for ComMarília
export const defaultGraphQLConfig: WPGraphQLConfig = {
  endpoint: getEnvVar('VITE_WPGRAPHQL_ENDPOINT', 'https://commarilia.com/portal/graphql'),
  timeout: 10000,
  retries: 3,
  headers: {
    'User-Agent': 'ComMarilia-App/1.0',
  },
};

// Create default client instance
export const wpGraphQLClient = new WPGraphQLClient(defaultGraphQLConfig);

// Utility functions for GraphQL operations
export const graphqlUtils = {
  // Extract featured image URL with fallback to smaller sizes
  getFeaturedImageUrl: (post: any, size: string = 'large'): string => {
    const featuredImage = post.featuredImage?.node;
    if (!featuredImage) return '';

    // Try to get specific size first
    const sizes = featuredImage.mediaDetails?.sizes || [];
    const requestedSize = sizes.find(s => s.name === size);
    if (requestedSize) return requestedSize.sourceUrl;

    // Fallback to source URL
    return featuredImage.sourceUrl || '';
  },

  // Extract category color with fallback
  getCategoryColor: (post: any): string => {
    const categories = post.categories?.nodes || [];
    const primaryCategory = categories[0];
    
    if (primaryCategory?.categoryFields?.color) {
      return primaryCategory.categoryFields.color;
    }

    // Fallback to default colors based on normalized category name\n    const normalize = (s: string) => s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();\n    const colorMap: Record<string, string> = {\n      politica: '#2563eb',\n      economia: '#ea580c',\n      esportes: '#dc2626',\n      cultura: '#ea580c',\n      seguranca: '#dc2626',\n      educacao: '#2563eb',\n      saude: '#dc2626',\n      tecnologia: '#2563eb',\n    };\n\n    const key = primaryCategory?.name ? normalize(primaryCategory.name) : '';\n    return colorMap[key] || '#2563eb';
  },

  // Calculate reading time if not provided
  calculateReadingTime: (content: string): number => {
    if (!content) return 1;
    
    const wordsPerMinute = 200;
    const textContent = content.replace(/<[^>]*>/g, '');
    const words = textContent.split(/\s+/).length;
    return Math.max(1, Math.ceil(words / wordsPerMinute));
  },

  // Format GraphQL date to readable format
  formatDate: (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  },

  // Get relative time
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
      return graphqlUtils.formatDate(dateString);
    }
  },
};

