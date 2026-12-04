import type {
  ProductDNA,
  CompetitorCandidate,
  CompetitorBattlecard,
  CompanySoul,
  OutboundCampaignResponse,
  AnalysisRecord,
  HealthStatus,
  StreamEvent
} from '../types/api';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8010';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorMsg = `HTTP Error ${res.status}: ${res.statusText}`;
    try {
      const errorJson = await res.json();
      if (errorJson.detail) {
        errorMsg = typeof errorJson.detail === 'string'
          ? errorJson.detail
          : JSON.stringify(errorJson.detail);
      }
    } catch {
      // ignore
    }
    throw new Error(errorMsg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // 1. Health Status
  async getHealth(): Promise<HealthStatus> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/health`);
    return handleResponse<HealthStatus>(res);
  },

  // 2. Company Souls
  async listSouls(): Promise<{ success: boolean; total: number; souls: CompanySoul[] }> {
    const res = await fetch(`${API_BASE}/api/v1/souls`);
    return handleResponse<{ success: boolean; total: number; souls: CompanySoul[] }>(res);
  },

  async getSoul(soulId: string): Promise<CompanySoul> {
    const res = await fetch(`${API_BASE}/api/v1/souls/${soulId}`);
    return handleResponse<CompanySoul>(res);
  },

  async createSoul(payload: {
    name?: string;
    website_url?: string;
    soul_text?: string;
    dna?: ProductDNA;
  }): Promise<CompanySoul> {
    const res = await fetch(`${API_BASE}/api/v1/souls`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<CompanySoul>(res);
  },

  async updateSoul(soulId: string, payload: { name?: string; dna?: ProductDNA }): Promise<CompanySoul> {
    const res = await fetch(`${API_BASE}/api/v1/souls/${soulId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<CompanySoul>(res);
  },

  async deleteSoul(soulId: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/api/v1/souls/${soulId}`, {
      method: 'DELETE'
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  // 3. Document Parser (Upload Pitch Deck PDF/MD/TXT)
  async uploadSoulDoc(file: File): Promise<{
    success: boolean;
    filename: string;
    file_type: string;
    characters_extracted: number;
    dna: ProductDNA;
  }> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/upload-soul-doc`, {
      method: 'POST',
      body: formData
    });
    return handleResponse<any>(res);
  },

  // 4. DNA Extraction
  async extractDNA(payload: { soul_text?: string; website_url?: string }): Promise<{
    success: boolean;
    dna: ProductDNA;
  }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/extract-dna`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<{ success: boolean; dna: ProductDNA }>(res);
  },

  // 5. Discover Candidates
  async discoverCandidates(payload: {
    dna: ProductDNA;
    client_domain?: string;
    max_candidates?: number;
  }): Promise<{ success: boolean; candidates: CompetitorCandidate[] }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/discover-candidates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<{ success: boolean; candidates: CompetitorCandidate[] }>(res);
  },

  // 5b. Get Top 10 Competitors
  async getTop10Competitors(payload: {
    website_url?: string;
    soul_id?: string;
    soul_text?: string;
    dna?: ProductDNA;
    client_domain?: string;
    limit?: number;
  }): Promise<{
    success: boolean;
    product_name: string;
    category: string;
    sub_category: string;
    total: number;
    competitors: CompetitorCandidate[];
  }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/top-10-competitors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<any>(res);
  },

  // 6. Deep 3-Page Scrape Competitor
  async scrapeCompetitor(payload: {
    domain: string;
    include_pricing?: boolean;
    include_features?: boolean;
  }): Promise<{
    success: boolean;
    domain: string;
    homepage_markdown: string;
    pricing_markdown: string;
    features_markdown: string;
    combined_content: string;
  }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/scrape-competitor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<any>(res);
  },

  // 7. Synthesize Battlecards
  async synthesizeBattlecards(payload: {
    dna: ProductDNA;
    competitor_profiles: Array<{
      competitor_name: string;
      domain: string;
      tier?: string;
      content: string;
    }>;
  }): Promise<{ success: boolean; competitors: CompetitorBattlecard[] }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/synthesize-battlecard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<{ success: boolean; competitors: CompetitorBattlecard[] }>(res);
  },

  // 8. Auto Discover (Synchronous)
  async autoDiscover(payload: {
    soul_id?: string;
    soul_text?: string;
    website_url?: string;
    client_domain?: string;
    max_competitors?: number;
  }): Promise<{
    success: boolean;
    analysis_id?: string;
    dna: ProductDNA;
    competitors: CompetitorBattlecard[];
  }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/auto-discover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<any>(res);
  },

  // 9. Real-Time Streaming Discovery via Server-Sent Events (SSE)
  async streamDiscovery(
    payload: {
      soul_id?: string;
      soul_text?: string;
      website_url?: string;
      client_domain?: string;
      max_competitors?: number;
    },
    onEvent: (event: StreamEvent) => void,
    onError: (err: Error) => void,
    onDone: () => void,
    signal?: AbortSignal
  ): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/api/v1/competitor-analysis/stream-discovery`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify(payload),
        signal
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`SSE Connection failed (${response.status}): ${errorText}`);
      }

      if (!response.body) {
        throw new Error('ReadableStream not supported by browser.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data:')) {
            const rawJson = trimmed.slice(5).trim();
            if (rawJson) {
              let parsed: any;
              try {
                parsed = JSON.parse(rawJson);
              } catch (e) {
                console.warn('Failed to parse SSE JSON chunk:', rawJson, e);
                continue;
              }

              try {
                onEvent(parsed);
              } catch (e) {
                console.error('Error handling SSE event in onEvent callback:', e, parsed);
              }
            }
          }
        }
      }
      onDone();
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Stream cancelled by user');
      } else {
        onError(err);
      }
    }
  },

  // 10. Quick 1-on-1 Battlecard
  async quickBattlecard(payload: {
    soul_text?: string;
    website_url?: string;
    competitor_url: string;
    client_domain?: string;
  }): Promise<{
    success: boolean;
    analysis_id?: string;
    dna: ProductDNA;
    competitor: CompetitorBattlecard;
  }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/quick-battlecard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<any>(res);
  },

  // 11. Custom Competitors
  async analyzeCustomCompetitors(payload: {
    soul_id?: string;
    dna?: ProductDNA;
    soul_text?: string;
    website_url?: string;
    competitor_domains: string[];
    client_domain?: string;
  }): Promise<{
    success: boolean;
    analysis_id?: string;
    dna: ProductDNA;
    competitors: CompetitorBattlecard[];
  }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/analyze-custom-competitors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<any>(res);
  },

  // 12. Competitor Battlecard Customization
  async getCompetitorBattlecard(competitorId: string): Promise<{ success: boolean; battlecard: any }> {
    const res = await fetch(`${API_BASE}/api/v1/competitors/${competitorId}`);
    return handleResponse<{ success: boolean; battlecard: any }>(res);
  },

  async updateCompetitorBattlecard(competitorId: string, updates: Record<string, any>): Promise<any> {
    const res = await fetch(`${API_BASE}/api/v1/competitors/${competitorId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return handleResponse<any>(res);
  },

  // 13. Generate 3-Touch Cold Outreach Campaign
  async generateOutboundCampaign(competitorId: string): Promise<OutboundCampaignResponse> {
    const res = await fetch(`${API_BASE}/api/v1/competitors/${competitorId}/generate-outbound-campaign`, {
      method: 'POST'
    });
    return handleResponse<OutboundCampaignResponse>(res);
  },

  // 14. History & Persistence
  async getHistory(): Promise<{ success: boolean; total: number; analyses: AnalysisRecord[] }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/history`);
    return handleResponse<{ success: boolean; total: number; analyses: AnalysisRecord[] }>(res);
  },

  async getAnalysisHistory(analysisId: string): Promise<{
    success: boolean;
    analysis: any;
    dna: ProductDNA;
    battlecards: CompetitorBattlecard[];
  }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/history/${analysisId}`);
    return handleResponse<any>(res);
  },

  async deleteAnalysisHistory(analysisId: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/history/${analysisId}`, {
      method: 'DELETE'
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  // 15. Exports (Markdown & CSV)
  async downloadMarkdownExport(payload: {
    product_name?: string;
    dna?: ProductDNA;
    battlecards: CompetitorBattlecard[];
  }): Promise<void> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/export/markdown`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to export Markdown report');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(payload.product_name || 'competitor').toLowerCase().replace(/\s+/g, '_')}_battlecards.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  },

  async downloadCSVExport(payload: {
    product_name?: string;
    dna?: ProductDNA;
    battlecards: CompetitorBattlecard[];
  }): Promise<void> {
    const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/export/csv`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to export CSV report');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(payload.product_name || 'competitors').toLowerCase().replace(/\s+/g, '_')}_competitors.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
};
