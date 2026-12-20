import type { PortableTextBlock } from 'sanity';

export type SanityImageWithMetadata = {
  asset?: {
    _type?: string;
    _ref?: string;
    _id: string;
    url: string;
    metadata?: {
      lqip?: string;
      dimensions?: {
        width: number;
        height: number;
      };
    };
  };
  alt?: string;
};

export type Post = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  publishedAt?: string;
  mainImage?: SanityImageWithMetadata;
  body?: PortableTextBlock[];
};

export type PortfolioItem = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  date?: string;
  client?: string;
  technologies?: string[];
  website?: string;
  mainImage?: SanityImageWithMetadata;
  body?: PortableTextBlock[];
};

export type Project = {
  media?: import('../lib/projectThemes').ProjectCmsMedia;
  _id: string;
  title: string;
  slug: string;
  description?: string;
  status?: string;
  startedAt?: string;
  technologies?: string[];
  website?: string;
  appStoreUrl?: string;
  googlePlayUrl?: string;
  androidComingSoon?: boolean;
  mainImage?: SanityImageWithMetadata;
  body?: PortableTextBlock[];
};
