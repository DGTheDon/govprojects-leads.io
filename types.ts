export interface ContactInfo {
  email: string | null;
  email_source?: string;
  email_verified: boolean;
  phone: string | null;
  phone_formatted?: string;
  phone_verified: boolean;
  website: string | null;
  address: string | null;
}

export interface NewsItem {
  headline: string;
  source: string;
  url: string;
  published_at: string;
}

export interface Lead {
  id: string;
  project_title: string;
  agency: string;
  sub_agency?: string;
  value: number;
  contractor_name: string;
  description: string;
  location_state: string;
  location_city: string;
  award_date: string; // ISO Date string
  contact_info: ContactInfo;
  contact_verified: boolean;
  stock_ticker: string | null;
  is_publicly_traded: boolean;
  news_feed: NewsItem[];
  tags: string[];
  project_type: string;
  is_new?: boolean; // UI flag for "NEW" badge
}

export type FilterType = 'all' | 'construction' | 'it' | 'services' | 'supplies';
export type SortField = 'date' | 'value' | 'agency' | 'contractor';
export type SortDirection = 'asc' | 'desc';