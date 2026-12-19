export type SportType = string;
export type ArticleCategory = string;
export type CategoryType = "SPORT" | "ARTICLE";

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  nameRu: string | null;
  type: CategoryType;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export const SPORT_OPTIONS: Array<{ value: SportType; label: string }> = [
  { value: "FOOTBALL", label: "Football" },
  { value: "TENNIS", label: "Tennis" },
  { value: "BASKETBALL", label: "Basketball" },
  { value: "ATHLETICS", label: "Athletics" },
];

export const ARTICLE_CATEGORY_OPTIONS: Array<{ value: ArticleCategory; label: string }> = [
  { value: "MATCH_REPORT", label: "Match Report" },
  { value: "TACTICAL", label: "Tactical" },
  { value: "PROFILE", label: "Profile" },
  { value: "COLUMN", label: "Column" },
];

export interface ArticleAuthor {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
}

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  titleRu: string | null;
  summary: string;
  summaryRu: string | null;
  content: string;
  contentRu: string | null;
  coverImage: string | null;
  extraImages: string[];
  sport: SportType;
  category: ArticleCategory;
  readMinutes: number;
  dateline: string;
  featured: boolean;
  publishedAt: string;
  author: ArticleAuthor;
}

export interface PhotoEssayItem {
  id: string;
  title: string;
  titleRu: string | null;
  caption: string;
  captionRu: string | null;
  imageUrl: string;
  sport: SportType;
  venue: string;
  takenAt: string;
  credit: string;
}

export type VideoSourceType = "UPLOAD" | "YOUTUBE";

export interface VideoDispatchItem {
  id: string;
  title: string;
  titleRu: string | null;
  summary: string;
  summaryRu: string | null;
  sourceType: VideoSourceType;
  videoUrl: string;
  youtubeId: string | null;
  thumbnailUrl: string | null;
  sport: SportType;
  duration: string;
  venue: string;
}

export const VIDEO_SOURCE_OPTIONS: Array<{ value: VideoSourceType; label: string }> = [
  { value: "UPLOAD", label: "Upload Video (<= 100 MB)" },
  { value: "YOUTUBE", label: "YouTube Link (Podcast)" },
];

export interface JournalistBioItem {
  id: string;
  name: string;
  nameRu: string | null;
  roleTitle: string;
  roleTitleRu: string | null;
  bio: string;
  bioRu: string | null;
  beats: string[];
  credentials: string[];
  email: string;
  portraitUrl: string | null;
  introVideoUrl?: string | null;
}

export type LogoType = "TEXT" | "IMAGE";

export interface SiteSettingsItem {
  id: string;
  logoType: LogoType;
  logoText: string;
  logoTextRu: string | null;
  logoImageUrl: string | null;
  faviconUrl: string | null;
  tagline: string;
  taglineRu: string | null;
  footerDescription: string | null;
  footerDescriptionRu: string | null;
  copyrightText: string;
  copyrightTextRu: string | null;
  footerWordmark: string;
  newsletterTitle: string;
  newsletterTitleRu: string | null;
  newsletterSubtitle: string;
  newsletterSubtitleRu: string | null;
  youtubeUrl: string | null;
  twitterUrl: string | null;
  instagramUrl: string | null;
  telegramUrl: string | null;
}

export interface NewsletterSubscriberItem {
  id: string;
  email: string;
  locale: string;
  createdAt: string;
}

export type CommentTargetType = "ARTICLE" | "PHOTO" | "VIDEO";

export interface CommentAuthor {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
  role: "user" | "admin";
}

export interface CommentItem {
  id: string;
  content: string;
  targetType: CommentTargetType;
  targetId: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  author: CommentAuthor;
  replies: CommentItem[];
}

export const LOGO_TYPE_OPTIONS: Array<{ value: LogoType; label: string }> = [
  { value: "TEXT", label: "Text Logo" },
  { value: "IMAGE", label: "Image Logo" },
];

export type TeamApplicationStatus =
  | "PENDING"
  | "REVIEWED"
  | "CONFIRMED"
  | "REJECTED";

export interface TeamMemberItem {
  id: string;
  name: string;
  nameRu: string | null;
  role: string;
  roleRu: string | null;
  imageUrl: string;
  order: number;
  createdAt?: string;
}

export interface TeamApplicationItem {
  id: string;
  userId: string;
  cvUrl: string;
  cvPublicId: string;
  cvFileName: string;
  status: TeamApplicationStatus;
  adminNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    username: string;
    email: string;
    avatar: string | null;
  };
}

export const ALL_PERMISSION_KEYS = [
  "hero.manage",
  "articles.manage",
  "photos.manage",
  "videos.manage",
  "categories.manage",
  "team.manage",
  "applications.manage",
  "bio.manage",
  "settings.manage",
  "newsletter.manage",
  "translate.use",
  "rbac.manage",
] as const;

export type PermissionKey = (typeof ALL_PERMISSION_KEYS)[number];

export interface PermissionMeta {
  key: string;
  label: string;
  group: string;
  description: string;
}

export interface CustomRoleSummary {
  id: string;
  slug: string;
  name: string;
  permissions: string[];
}

export interface CustomRoleItem {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  permissions: string[];
  isSystem: boolean;
  _count?: { users: number };
}

export interface RbacUserItem {
  id: string;
  name: string;
  username: string;
  email: string;
  role: "user" | "admin";
  status: string;
  avatar: string | null;
  customRoleId: string | null;
  customRole: CustomRoleSummary | null;
}
