// WPGraphQL Types for ComMarília.com

// GraphQL Response wrapper
export interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{
      line: number;
      column: number;
    }>;
    path?: string[];
  }>;
}

// Core WordPress types for GraphQL
export interface WPGraphQLPost {
  id: string;
  databaseId: number;
  title?: string;
  content?: string;
  excerpt?: string;
  slug: string;
  uri: string;
  date: string;
  dateGmt: string;
  modified: string;
  modifiedGmt: string;
  status: 'PUBLISH' | 'DRAFT' | 'PENDING' | 'PRIVATE' | 'FUTURE';
  commentStatus: 'OPEN' | 'CLOSED';
  isSticky: boolean;
  
  // Featured image
  featuredImage?: {
    node?: {
      id: string;
      databaseId: number;
      sourceUrl: string;
      altText?: string;
      title?: string;
      mediaDetails?: {
        width: number;
        height: number;
        file: string;
        sizes?: Array<{
          name: string;
          file: string;
          width: number;
          height: number;
          sourceUrl: string;
        }>;
      };
    };
  };

  // Author
  author?: {
    node?: {
      id: string;
      databaseId: number;
      name: string;
      slug: string;
      avatar?: {
        url: string;
        width: number;
        height: number;
      };
      description?: string;
    };
  };

  // Categories
  categories?: {
    nodes?: Array<{
      id: string;
      databaseId: number;
      name: string;
      slug: string;
      count: number;
      description?: string;
      // ACF fields for categories
      categoryFields?: {
        color?: string;
        icon?: string;
        priority?: number;
      };
    }>;
  };

  // Tags
  tags?: {
    nodes?: Array<{
      id: string;
      databaseId: number;
      name: string;
      slug: string;
      count: number;
    }>;
  };

  // ACF (Advanced Custom Fields)
  postFields?: {
    subtitle?: string;
    readingTime?: number;
    priority?: 'normal' | 'high' | 'urgent';
    storyScreens?: Array<{
      type: 'text' | 'image' | 'quote' | 'video';
      content?: string;
      image?: {
        sourceUrl: string;
        altText?: string;
      };
      quote?: string;
      author?: string;
      videoUrl?: string;
    }>;
    seo?: {
      metaTitle?: string;
      metaDescription?: string;
      ogImage?: {
        sourceUrl: string;
      };
    };
    socialSharing?: {
      customMessage?: string;
      hashtags?: string[];
    };
  };

  // Comments count
  commentCount?: number;
}

export interface WPGraphQLCategory {
  id: string;
  databaseId: number;
  name: string;
  slug: string;
  count: number;
  description?: string;
  uri: string;
  
  // ACF fields for categories
  categoryFields?: {
    color?: string;
    icon?: string;
    priority?: number;
  };

  // Parent category
  parent?: {
    node?: {
      id: string;
      name: string;
      slug: string;
    };
  };

  // Child categories
  children?: {
    nodes?: WPGraphQLCategory[];
  };
}

export interface WPGraphQLTag {
  id: string;
  databaseId: number;
  name: string;
  slug: string;
  count: number;
  description?: string;
  uri: string;
}

export interface WPGraphQLMediaItem {
  id: string;
  databaseId: number;
  sourceUrl: string;
  altText?: string;
  title?: string;
  caption?: string;
  mediaType: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE';
  mimeType: string;
  mediaDetails?: {
    width: number;
    height: number;
    file: string;
    fileSize: number;
    sizes?: Array<{
      name: string;
      file: string;
      width: number;
      height: number;
      sourceUrl: string;
    }>;
  };
}

export interface WPGraphQLUser {
  id: string;
  databaseId: number;
  name: string;
  firstName?: string;
  lastName?: string;
  nickname?: string;
  slug: string;
  email?: string;
  url?: string;
  description?: string;
  avatar?: {
    url: string;
    width: number;
    height: number;
  };

  // ACF fields for users
  userFields?: {
    bio?: string;
    socialMedia?: {
      twitter?: string;
      instagram?: string;
      linkedin?: string;
    };
    profileImage?: WPGraphQLMediaItem;
  };
}

// Query variables types
export interface PostsQueryVariables {
  first?: number;
  after?: string;
  where?: {
    status?: 'PUBLISH' | 'DRAFT' | 'PENDING' | 'PRIVATE' | 'FUTURE';
    orderby?: Array<{
      field: 'DATE' | 'TITLE' | 'SLUG' | 'MODIFIED' | 'MENU_ORDER';
      order: 'ASC' | 'DESC';
    }>;
    categoryId?: number;
    categoryIn?: number[];
    categoryName?: string;
    tagId?: number;
    tagIn?: number[];
    authorId?: number;
    search?: string;
    dateQuery?: {
      after?: string;
      before?: string;
      inclusive?: boolean;
    };
    metaQuery?: Array<{
      key: string;
      value?: string;
      compare?: 'EQUAL_TO' | 'NOT_EQUAL_TO' | 'GREATER_THAN' | 'LESS_THAN' | 'LIKE' | 'NOT_LIKE';
    }>;
  };
}

export interface PostQueryVariables {
  id?: string;
  idType?: 'DATABASE_ID' | 'ID' | 'SLUG' | 'URI';
}

export interface CategoriesQueryVariables {
  first?: number;
  after?: string;
  where?: {
    orderby?: 'COUNT' | 'DESCRIPTION' | 'NAME' | 'SLUG' | 'TERM_GROUP' | 'TERM_ID' | 'TERM_ORDER';
    order?: 'ASC' | 'DESC';
    hideEmpty?: boolean;
    include?: number[];
    exclude?: number[];
    name?: string;
    nameLike?: string;
    slug?: string[];
    parent?: number;
  };
}

// Pagination info
export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor?: string;
  endCursor?: string;
}

// Response types for common queries
export interface PostsResponse {
  posts?: {
    nodes: WPGraphQLPost[];
    pageInfo: PageInfo;
  };
}

export interface PostResponse {
  post?: WPGraphQLPost;
}

export interface CategoriesResponse {
  categories?: {
    nodes: WPGraphQLCategory[];
    pageInfo: PageInfo;
  };
}

export interface TagsResponse {
  tags?: {
    nodes: WPGraphQLTag[];
    pageInfo: PageInfo;
  };
}

// GraphQL Client configuration
export interface WPGraphQLConfig {
  endpoint: string;
  auth?: {
    type: 'BEARER' | 'BASIC';
    token?: string;
    username?: string;
    password?: string;
  };
  headers?: Record<string, string>;
  timeout?: number;
  retries?: number;
}

// Error types
export interface WPGraphQLError extends Error {
  graphQLErrors?: Array<{
    message: string;
    locations?: Array<{
      line: number;
      column: number;
    }>;
    path?: string[];
    extensions?: Record<string, any>;
  }>;
  networkError?: Error;
  response?: Response;
}