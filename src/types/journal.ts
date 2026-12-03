export type SportType = "FOOTBALL" | "TENNIS" | "BASKETBALL" | "ATHLETICS";
export type ArticleCategory = "MATCH_REPORT" | "TACTICAL" | "PROFILE" | "COLUMN";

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

