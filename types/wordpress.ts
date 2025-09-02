// WordPress REST API Types for ComMarília.com

export interface WordPressMedia {
  id: number;
  date: string;
  date_gmt: string;
  guid: {
    rendered: string;
  };
  modified: string;
  modified_gmt: string;
  slug: string;
  status: 'inherit' | 'private';
  type: 'attachment';
  link: string;
  title: {
    rendered: string;
  };
  author: number;
  comment_status: 'open' | 'closed';
  ping_status: 'open' | 'closed';
  template: string;
  meta: Record<string, any>;
  description: {
    rendered: string;
  };
  caption: {
    rendered: string;
  };
  alt_text: string;
  media_type: 'image' | 'video' | 'audio' | 'file';
  mime_type: string;
  media_details: {
    width: number;
    height: number;
    file: string;
    filesize: number;
    sizes: {
      [key: string]: {
        file: string;
        width: number;
        height: number;
        filesize: number;
        mime_type: string;
        source_url: string;
      };
    };
    image_meta: Record<string, any>;
  };
  source_url: string;
}

export interface WordPressCategory {
  id: number;
  count: number;
  description: string;
  link: string;
  name: string;
  slug: string;
  taxonomy: 'category';
  parent: number;
  meta: Record<string, any>;
  acf?: Record<string, any>;
  // ComMarília specific fields
  color?: string;
  icon?: string;
  priority?: number;
}

export interface WordPressTag {
  id: number;
  count: number;
  description: string;
  link: string;
  name: string;
  slug: string;
  taxonomy: 'post_tag';
  meta: Record<string, any>;
}

export interface WordPressAuthor {
  id: number;
  name: string;
  url: string;
  description: string;
  link: string;
  slug: string;
  avatar_urls: {
    '24': string;
    '48': string;
    '96': string;
  };
  meta: Record<string, any>;
  acf?: {
    bio?: string;
    social_media?: {
      twitter?: string;
      instagram?: string;
      linkedin?: string;
    };
    profile_image?: WordPressMedia;
  };
}

export interface WordPressPost {
  id: number;
  date: string;
  date_gmt: string;
  guid: {
    rendered: string;
  };
  modified: string;
  modified_gmt: string;
  slug: string;
  status: 'publish' | 'future' | 'draft' | 'pending' | 'private';
  type: 'post';
  link: string;
  title: {
    rendered: string;
  };
  content: {
    rendered: string;
    protected: boolean;
  };
  excerpt: {
    rendered: string;
    protected: boolean;
  };
  author: number;
  featured_media: number;
  comment_status: 'open' | 'closed';
  ping_status: 'open' | 'closed';
  sticky: boolean;
  template: string;
  format: 'standard' | 'aside' | 'chat' | 'gallery' | 'link' | 'image' | 'quote' | 'status' | 'video' | 'audio';
  meta: Record<string, any>;
  categories: number[];
  tags: number[];
  
  // Expanded data when using _embed
  _embedded?: {
    author?: WordPressAuthor[];
    'wp:featuredmedia'?: WordPressMedia[];
    'wp:term'?: Array<WordPressCategory[] | WordPressTag[]>;
  };

  // ACF (Advanced Custom Fields) for ComMarília
  acf?: {
    subtitle?: string;
    reading_time?: number;
    priority?: 'normal' | 'high' | 'urgent';
    story_screens?: Array<{
      type: 'text' | 'image' | 'quote' | 'video';
      content?: string;
      image?: WordPressMedia;
      quote?: string;
      author?: string;
      video_url?: string;
    }>;
    seo?: {
      meta_title?: string;
      meta_description?: string;
      og_image?: WordPressMedia;
    };
    social_sharing?: {
      custom_message?: string;
      hashtags?: string[];
    };
  };
}

// Adapted interface for our app (maintains compatibility)
export interface ComMariliaPost {
  id: number;
  title: string;
  subtitle: string;
  content: string;
  excerpt: string;
  imageUrl: string;
  category: string;
  categoryColor: string;
  author: {
    id: number;
    name: string;
    avatar?: string;
  };
  publishDate: string;
  readingTime: number;
  slug: string;
  link: string;
  priority: 'normal' | 'high' | 'urgent';
  screens: Array<{
    type: 'text' | 'image' | 'quote' | 'video';
    content: string;
    imageUrl?: string;
    quote?: string;
    author?: string;
    videoUrl?: string;
  }>;
  tags: string[];
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogImage?: string;
  };
}

// WordPress REST API Response wrapper
export interface WordPressApiResponse<T> {
  data: T[];
  headers: {
    'X-WP-Total': string;
    'X-WP-TotalPages': string;
  };
  status: number;
}

// API Query parameters for WordPress REST API
export interface WordPressQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  author?: number | number[];
  categories?: number | number[];
  tags?: number | number[];
  include?: number[];
  exclude?: number[];
  offset?: number;
  order?: 'asc' | 'desc';
  orderby?: 'date' | 'id' | 'include' | 'title' | 'slug' | 'modified';
  slug?: string | string[];
  status?: 'publish' | 'future' | 'draft' | 'pending' | 'private';
  sticky?: boolean;
  before?: string;
  after?: string;
  modified_before?: string;
  modified_after?: string;
  _embed?: boolean;
  _fields?: string;
}

// ComMarília API Configuration
export interface ComMariliaApiConfig {
  baseUrl: string;
  endpoints: {
    posts: string;
    categories: string;
    tags: string;
    media: string;
    authors: string;
  };
  auth?: {
    username: string;
    password: string;
  } | {
    token: string;
  };
}