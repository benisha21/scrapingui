export interface TargetICP {
  roles: string[];
  industries: string[];
  company_stage?: string;
}

export interface ScrapedSourceInfo {
  url: string;
  ok: boolean;
  chars: number;
}

export interface ProductDNA {
  product_name: string;
  category: string;
  sub_category: string;
  target_icp: TargetICP;
  core_value_prop: string;
  key_features: string[];
  differentiators: string[];
  search_queries: string[];
  scraped_sources?: ScrapedSourceInfo[];
}

export interface CompetitorCandidate {
  domain: string;
  company_name: string;
  tier: 'Direct' | 'Indirect' | 'Adjacent' | string;
  fit_score: number;
  reason: string;
  source?: string;
}

export interface BattlecardFeature {
  feature: string;
  them: boolean;
  us: boolean;
  note?: string;
}

export interface BattlecardPricing {
  their_model: string;
  our_model: string;
  our_advantage: string;
}

export interface BattlecardPositioning {
  their_tagline?: string;
  our_advantage?: string;
  positioning_gap?: string;
}

export interface CompetitorBattlecard {
  id?: string;
  competitor_name: string;
  domain: string;
  tier: 'Direct' | 'Indirect' | 'Adjacent' | string;
  fit_score: number;
  positioning_contrast: BattlecardPositioning;
  feature_matrix: BattlecardFeature[];
  pricing_comparison: BattlecardPricing;
  exploitable_weaknesses: string[];
  gtmer_sales_battlecard_hooks: string[];
}

export interface CompanySoul {
  id: string;
  name: string;
  website_url?: string;
  raw_soul_text?: string;
  dna: ProductDNA;
  created_at: string;
  updated_at: string;
}

export interface OutboundEmailStep {
  step: number;
  touch_type: string;
  delay_days: number;
  subject_lines: string[];
  body: string;
  call_to_action: string;
}

export interface OutboundCampaignResponse {
  success: boolean;
  campaign_name: string;
  target_persona: string;
  emails: OutboundEmailStep[];
}

export interface AnalysisRecord {
  id: string;
  soul_id?: string;
  product_name: string;
  category: string;
  created_at: string;
  status: string;
  competitor_count: number;
  competitors: string[];
}

export interface HealthStatus {
  status: string;
  service: string;
  version: string;
  database: 'sqlite' | 'postgresql';
  ai_provider: string;
  ai_configured: boolean;
  gemini_grounding_available: boolean;
  firecrawl_configured: boolean;
  jina_configured: boolean;
  tavily_configured: boolean;
  brave_configured: boolean;
}

export interface StreamEvent {
  event: 'step_start' | 'dna_extracted' | 'candidates_verified' | 'scrape_progress' | 'complete' | 'error' | string;
  step?: number;
  total_steps?: number;
  message?: string;
  data?: any;
}

