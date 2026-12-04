import React, { useState, useMemo, useRef } from 'react';
import {
  Globe,
  FileSpreadsheet,
  TrendingUp,
  ExternalLink,
  MessageSquare,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Building2,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Download,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Search,
  Flame,
  Zap,
  Snowflake,
  BarChart3,
  Target,
  Square,
} from 'lucide-react';
import type { ProductDNA } from '../types/api';
import { api } from '../services/api';
import * as XLSX from 'xlsx';

interface TargetAccount {
  company_name: string;
  website_url: string;
  linkedin_url?: string;
  instagram_url?: string;
  facebook_url?: string;
}

interface RedditIntelligenceItem {
  title: string;
  subreddit: string;
  insight: string;
  source_url: string;
}

interface LinkedInSignalItem {
  signal_type: string;
  detail: string;
  source_url: string;
}

export interface MatchedPostItem {
  platform: string;
  post_title: string;
  post_details: string;
  why_it_fits: string;
  post_url: string;
  is_live_scraped?: boolean;
}

export interface OpportunityResult {
  company_name: string;
  domain: string;
  website_url: string;
  industry?: string;
  location_area?: string;
  what_they_do?: string;
  need_type?: string;
  need_origin?: string;
  scraped_ok?: boolean;
  linkedin_verified?: boolean;
  reddit_verified?: boolean;
  linkedin_posts_url?: string;
  instagram_url?: string;
  instagram_bio?: string;
  facebook_url?: string;
  reddit_indirect_url?: string;
  web_mentions_url?: string;
  need_level: string;
  fit_score: number;
  summary_of_need: string;
  pain_points: string[];
  matched_posts?: MatchedPostItem[];
  reddit_intelligence: RedditIntelligenceItem[];
  linkedin_signals: LinkedInSignalItem[];
  tailored_pitch: string;
}

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8010';

interface LeadFitPipelineProps {
  onDnaExtracted: (dna: ProductDNA, soulName?: string) => void;
  activeDna: ProductDNA | null;
}

function cleanExcelCompanyName(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes('|')) {
    const first = trimmed.split('|')[0].trim();
    if (first.length >= 3) return first;
  }
  return trimmed.length > 70 ? `${trimmed.slice(0, 67).trim()}...` : trimmed;
}

function inferDomainFromName(name: string): string {
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 32);
  return slug ? `${slug}.com` : 'company.com';
}

export const LeadFitPipeline: React.FC<LeadFitPipelineProps> = ({
  onDnaExtracted,
  activeDna,
}) => {
  // Step navigation: 1 = Paste URLs, 2 = What You Offer, 3 = Excel & Visual Fit Results
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(activeDna ? 2 : 1);

  // Step 1: Input URLs (dynamic — empty until user pastes links)
  const [websiteUrlsText, setWebsiteUrlsText] = useState('');
  const [isScrapingOurSites, setIsScrapingOurSites] = useState(false);
  const [scrapedDna, setScrapedDna] = useState<ProductDNA | null>(activeDna);

  // Step 3: Excel import & streaming progress (dynamic — empty until user uploads Excel or enters companies)
  const [accountsText, setAccountsText] = useState('');
  const [targetAccounts, setTargetAccounts] = useState<TargetAccount[]>([]);
  const [excelFileName, setExcelFileName] = useState<string | null>(null);
  const [focusArea, setFocusArea] = useState<string>('');
  const [isMatchingOpportunities, setIsMatchingOpportunities] = useState(false);
  const [matchProgress, setMatchProgress] = useState<number>(0);
  const [matchStatusText, setMatchStatusText] = useState<string>('');
  const [opportunityResults, setOpportunityResults] = useState<OpportunityResult[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Visual dashboard controls
  const [needFilter, setNeedFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);

  // ==========================================
  // ACTION 1: Scrape URLs and extract our DNA
  // ==========================================
  const handleScrapeOurSites = async () => {
    if (!websiteUrlsText.trim()) {
      setError('Please paste at least one website URL to scrape.');
      return;
    }
    setError(null);
    setIsScrapingOurSites(true);

    try {
      const res = await api.extractDNA({
        website_url: websiteUrlsText.trim(),
      });
      setScrapedDna(res.dna);
      onDnaExtracted(res.dna, res.dna.product_name);
      setCurrentStep(2);
    } catch (err: any) {
      setError(err.message || 'Failed to scrape URLs and extract product offering.');
    } finally {
      setIsScrapingOurSites(false);
    }
  };

  // ==========================================
  // ACTION 2: Smart Excel / CSV Column Parser
  // ==========================================
  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExcelFileName(file.name);
    setError(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1 });

        if (!rows || rows.length === 0) {
          setError('The uploaded spreadsheet appears empty.');
          return;
        }

        // Auto-detect header row and columns
        const firstRow = rows[0].map((c: any) => String(c || '').trim().toLowerCase());
        const looksLikeHeader = firstRow.some((h) =>
          /(company|name|business|title|organization|website|url|domain|site|link)/.test(h)
        );

        let nameCol = 0;
        let urlCol = -1;
        let linkedinCol = -1;
        let instagramCol = -1;
        let facebookCol = -1;

        if (looksLikeHeader) {
          const detectedNameIdx = firstRow.findIndex((h) =>
            /(company|business|account|organization|name|title)/.test(h)
          );
          const detectedUrlIdx = firstRow.findIndex((h) =>
            /(website|url|domain|site|web)/.test(h) && !/(linkedin|insta|facebook|fb|twitter|youtube)/.test(h)
          );
          linkedinCol = firstRow.findIndex((h) => /linkedin/.test(h));
          instagramCol = firstRow.findIndex((h) => /insta/.test(h));
          facebookCol = firstRow.findIndex((h) => /(facebook|\bfb\b)/.test(h));

          if (detectedNameIdx !== -1) nameCol = detectedNameIdx;
          if (detectedUrlIdx !== -1) urlCol = detectedUrlIdx;
        } else if (rows[0].length > 1) {
          const sampleRow = rows[0];
          const secondVal = String(sampleRow[1] || '').toLowerCase();
          if (
            (secondVal.includes('.') || secondVal.startsWith('http')) &&
            !/(linkedin\.|instagram\.|facebook\.|fb\.)/.test(secondVal)
          ) {
            urlCol = 1;
          }
        }

        const startIdx = looksLikeHeader ? 1 : 0;
        const parsed: TargetAccount[] = [];
        const seenNames = new Set<string>();

        for (let i = startIdx; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0) continue;

          const rawName = String(row[nameCol] ?? '').trim();
          if (!rawName) continue;

          const cleanName = cleanExcelCompanyName(rawName);
          if (seenNames.has(cleanName.toLowerCase())) continue;
          seenNames.add(cleanName.toLowerCase());

          let rawUrl = urlCol >= 0 ? String(row[urlCol] ?? '').trim() : '';
          let rawLi = linkedinCol >= 0 ? String(row[linkedinCol] ?? '').trim() : '';
          let rawIg = instagramCol >= 0 ? String(row[instagramCol] ?? '').trim() : '';
          let rawFb = facebookCol >= 0 ? String(row[facebookCol] ?? '').trim() : '';

          // Scan all cells for social URLs (if header didn't specify) or website URL (if no website column)
          for (let cIdx = 0; cIdx < row.length; cIdx++) {
            if (cIdx === nameCol) continue;
            const cell = String(row[cIdx] ?? '').trim();
            if (!cell) continue;
            const lower = cell.toLowerCase();

            if (!rawLi && lower.includes('linkedin.com/')) {
              rawLi = cell;
              continue;
            }
            if (!rawIg && lower.includes('instagram.com/')) {
              rawIg = cell;
              continue;
            }
            if (!rawFb && (lower.includes('facebook.com/') || lower.includes('fb.com/'))) {
              rawFb = cell;
              continue;
            }

            if (urlCol === -1 && !rawUrl) {
              const isIgnoredSocial = /(google\.|facebook\.|fb\.|instagram\.|linkedin\.|youtube\.|twitter\.|x\.com|wikipedia\.)/.test(lower);
              if (
                !cell.includes('@') &&
                !cell.includes(' ') &&
                !isIgnoredSocial &&
                (lower.startsWith('http') || /^[a-zA-Z0-9-]+\.[a-zA-Z]{2,}/.test(cell))
              ) {
                rawUrl = cell;
              }
            }
          }

          const finalUrl =
            rawUrl && (rawUrl.startsWith('http') || /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(rawUrl))
              ? rawUrl
              : inferDomainFromName(cleanName);

          parsed.push({
            company_name: cleanName,
            website_url: finalUrl,
            linkedin_url: rawLi || undefined,
            instagram_url: rawIg || undefined,
            facebook_url: rawFb || undefined,
          });
        }

        if (parsed.length > 0) {
          setTargetAccounts(parsed);
          setAccountsText(parsed.map((a) => `${a.company_name}, ${a.website_url}`).join('\n'));
        } else {
          setError('Could not find valid company rows in that Excel file.');
        }
      } catch (err: any) {
        setError(`Failed to parse Excel spreadsheet: ${err.message}`);
      }
    };
    reader.readAsBinaryString(file);
  };

  // ==========================================
  // ACTION 3: Real-Time SSE Streaming Match
  // ==========================================
  const handleRunFitMatch = async () => {
    const effectiveDna = scrapedDna || activeDna;
    if (!effectiveDna) {
      setError('Please paste and scrape your website URLs first in Step 1.');
      setCurrentStep(1);
      return;
    }

    const parsedFromText: TargetAccount[] = accountsText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0)
      .map((l) => {
        // Split strictly by comma or tab (never by pipe '|' since company names often contain '|')
        const parts = l.split(/[,\t]+/);
        const name = cleanExcelCompanyName(parts[0] || '');
        const rawUrl = (parts[1] || '').trim();
        const url =
          rawUrl && (rawUrl.startsWith('http') || rawUrl.includes('.'))
            ? rawUrl
            : inferDomainFromName(name);
        return { company_name: name, website_url: url };
      })
      .filter((a) => a.company_name.length > 0);

    const accountsToAnalyze =
      targetAccounts.length > 0 && excelFileName ? targetAccounts : parsedFromText;

    if (accountsToAnalyze.length === 0) {
      setError('Please upload an Excel file or enter at least one target company.');
      return;
    }

    setIsMatchingOpportunities(true);
    setMatchProgress(3);
    setMatchStatusText(`Starting analysis for ALL ${accountsToAnalyze.length} companies...`);
    setError(null);
    setOpportunityResults([]);
    setNeedFilter('All');
    setExpandedKeys({});

    const controller = new AbortController();
    abortControllerRef.current = controller;
    let idleTimeoutId = setTimeout(() => controller.abort('idle_timeout'), 120000);
    const resetIdleTimer = () => {
      clearTimeout(idleTimeoutId);
      idleTimeoutId = setTimeout(() => controller.abort('idle_timeout'), 120000);
    };

    try {
      const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/opportunity-match-stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          dna: effectiveDna,
          focus_area: focusArea.trim(),
          target_accounts: accountsToAnalyze,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Server returned error (${res.status}): ${errorText || res.statusText}`);
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error('Streaming response not supported by browser.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated: OpportunityResult[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        resetIdleTimer();

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const rawEvt of events) {
          const line = rawEvt.trim();
          if (!line.startsWith('data:')) continue;
          try {
            const payload = JSON.parse(line.replace(/^data:\s*/, ''));
            if (typeof payload.progress === 'number') {
              setMatchProgress(payload.progress);
            }
            if (payload.message) {
              setMatchStatusText(payload.message);
            }
            if (payload.event === 'batch_result' && Array.isArray(payload.opportunities)) {
              accumulated = [...accumulated, ...payload.opportunities].sort(
                (a, b) => (b.fit_score || 0) - (a.fit_score || 0)
              );
              setOpportunityResults(accumulated);
            } else if (payload.event === 'complete' && Array.isArray(payload.opportunities)) {
              accumulated = payload.opportunities;
              setOpportunityResults(accumulated);
              // Auto-expand top 2 matches for immediate readability
              const autoOpen: Record<string, boolean> = {};
              accumulated.slice(0, 2).forEach((item: OpportunityResult) => {
                autoOpen[item.company_name + item.domain] = true;
              });
              setExpandedKeys(autoOpen);
            } else if (payload.event === 'error') {
              setError(payload.message || 'Stream error occurred.');
            }
          } catch {
            // ignore partial JSON frames
          }
        }
      }

      clearTimeout(idleTimeoutId);
    } catch (err: any) {
      if (err.name === 'AbortError') {
        if (controller.signal.reason === 'user_stop') {
          setMatchStatusText('Stopped by user — showing all results analyzed so far.');
        } else {
          setError('Connection stayed idle too long. Showing any partial results received.');
        }
      } else {
        setError(err.message || 'Failed to match company needs.');
      }
    } finally {
      clearTimeout(idleTimeoutId);
      abortControllerRef.current = null;
      setIsMatchingOpportunities(false);
    }
  };

  // ==========================================
  // Visual Dashboard Derived Metrics
  // ==========================================
  const stats = useMemo(() => {
    const total = opportunityResults.length;
    const high = opportunityResults.filter((r) => r.need_level === 'High').length;
    const medium = opportunityResults.filter((r) => r.need_level === 'Medium').length;
    const low = opportunityResults.filter((r) => r.need_level === 'Low').length;
    const avgScore =
      total > 0
        ? Math.round(opportunityResults.reduce((acc, r) => acc + (r.fit_score || 0), 0) / total)
        : 0;
    return { total, high, medium, low, avgScore };
  }, [opportunityResults]);

  const filteredResults = useMemo(() => {
    return opportunityResults.filter((r) => {
      if (needFilter !== 'All' && r.need_level !== needFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${r.company_name} ${r.domain} ${r.industry || ''} ${r.location_area || ''} ${r.need_origin || ''} ${r.summary_of_need}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [opportunityResults, needFilter, searchQuery]);

  const handleToggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectCompanyFromChart = (item: OpportunityResult) => {
    const key = item.company_name + item.domain;
    setNeedFilter('All');
    setSearchQuery('');
    setExpandedKeys((prev) => ({ ...prev, [key]: true }));
    const el = document.getElementById(`opp-card-${key}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleCopyPitch = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExportCSV = () => {
    if (opportunityResults.length === 0) return;
    const headers = [
      'Rank',
      'Company Name',
      'Domain',
      'Industry',
      'Area / Region',
      'Need Type',
      'Need Level',
      'Fit Score (%)',
      'What They Do',
      'Where Need Initiated (Proof)',
      'Matched Post Details',
      'Matched Post URL',
      'Why They Need Us',
      'Pain Points',
      'Reddit Direct Link',
      'Reddit Indirect Need Link',
      'LinkedIn Profile',
      'Instagram URL',
      'Facebook URL',
      'Web Mentions Link',
      'Tailored Pitch',
    ];
    const escapeCsv = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = opportunityResults.map((r, idx) => [
      idx + 1,
      escapeCsv(r.company_name),
      escapeCsv(r.domain),
      escapeCsv(r.industry || ''),
      escapeCsv(r.location_area || ''),
      escapeCsv(r.need_type || ''),
      escapeCsv(r.need_level),
      r.fit_score,
      escapeCsv(r.what_they_do || ''),
      escapeCsv(r.need_origin || ''),
      escapeCsv((r.matched_posts || []).map((p) => `[${p.platform}] ${p.post_title}: ${p.post_details}`).join(' | ')),
      escapeCsv(r.matched_posts?.[0]?.post_url || ''),
      escapeCsv(r.summary_of_need),
      escapeCsv((r.pain_points || []).join('; ')),
      escapeCsv(r.reddit_intelligence?.[0]?.source_url || ''),
      escapeCsv(r.reddit_indirect_url || ''),
      escapeCsv(r.linkedin_signals?.[0]?.source_url || ''),
      escapeCsv(r.instagram_url || ''),
      escapeCsv(r.facebook_url || ''),
      escapeCsv(r.web_mentions_url || ''),
      escapeCsv(r.tailored_pitch),
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lead_need_fit_report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeOffering = scrapedDna || activeDna;

  const getScoreColor = (score: number) => {
    if (score >= 75) return '#10b981'; // Emerald Green
    if (score >= 55) return '#f59e0b'; // Amber
    return '#64748b'; // Slate
  };

  const getNeedBadgeStyle = (level: string) => {
    if (level === 'High') {
      return {
        bg: 'rgba(16, 185, 129, 0.14)',
        border: '1px solid rgba(16, 185, 129, 0.35)',
        color: '#34d399',
        label: '🔥 HIGH NEED — Best Fit',
      };
    }
    if (level === 'Medium') {
      return {
        bg: 'rgba(245, 158, 11, 0.14)',
        border: '1px solid rgba(245, 158, 11, 0.35)',
        color: '#fbbf24',
        label: '⚡ MEDIUM NEED — Maybe',
      };
    }
    return {
      bg: 'rgba(100, 116, 139, 0.16)',
      border: '1px solid rgba(100, 116, 139, 0.35)',
      color: '#94a3b8',
      label: '❄️ LOW FIT — Skip',
    };
  };

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-xl)',
        padding: '24px',
        marginBottom: '28px',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Visual 3-Step Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: '18px',
          marginBottom: '22px',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Target size={22} color="#fff" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.22rem', fontWeight: 800, margin: 0 }}>
              Lead Need & Fit Finder
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
              Paste your links ➔ See what you sell ➔ Upload Excel to find which companies actually need you
            </p>
          </div>
        </div>

        {/* Visual Step Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${currentStep === 1 ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setCurrentStep(1)}
          >
            <span>1. Your Links</span>
          </button>
          <ArrowRight size={14} color="#64748b" />
          <button
            type="button"
            className={`btn btn-sm ${currentStep === 2 ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setCurrentStep(2)}
            disabled={!activeOffering}
          >
            <span>2. What You Sell</span>
          </button>
          <ArrowRight size={14} color="#64748b" />
          <button
            type="button"
            className={`btn btn-sm ${currentStep === 3 ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setCurrentStep(3)}
            disabled={!activeOffering}
          >
            <span>3. Excel & Fit Results</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div
          style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            color: '#f87171',
            fontSize: '0.85rem',
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 1: Paste Your Links                                  */}
      {/* ========================================================= */}
      {currentStep === 1 && (
        <div>
          <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, marginBottom: 6 }}>
            Step 1: Paste your product or company website links (one per line)
          </label>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
            We will read these pages automatically so we know what services/products you sell before checking your Excel leads.
          </p>
          <div style={{ position: 'relative', marginBottom: 16 }}>
            <Globe size={18} color="#64748b" style={{ position: 'absolute', left: 14, top: 14 }} />
            <textarea
              className="textarea-custom"
              style={{
                width: '100%',
                paddingLeft: 42,
                paddingTop: 12,
                paddingRight: 14,
                paddingBottom: 12,
                minHeight: 96,
                background: 'rgba(15, 23, 42, 0.7)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                color: '#f8fafc',
                fontSize: '0.88rem',
              }}
              rows={3}
              placeholder="https://your-product-link.com&#10;https://your-company-site.com"
              value={websiteUrlsText}
              onChange={(e) => setWebsiteUrlsText(e.target.value)}
              disabled={isScrapingOurSites}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleScrapeOurSites}
              disabled={isScrapingOurSites}
            >
              {isScrapingOurSites ? (
                <>
                  <Loader2 size={16} className="spinner" />
                  <span>Reading Your Websites...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Scrape My Links & Show What We Offer</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 2: Plain-English Visual Summary of Your Offering      */}
      {/* ========================================================= */}
      {currentStep === 2 && activeOffering && (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <CheckCircle2 size={22} color="#10b981" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>
                {activeOffering.product_name || 'Your Offering'}
              </h3>
              <span className="badge badge-purple">{activeOffering.category || 'Technology'}</span>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setCurrentStep(1)}
            >
              <RefreshCw size={13} />
              <span>Change Links</span>
            </button>
          </div>

          {/* Per-URL Scrape Status Badges */}
          {activeOffering.scraped_sources && activeOffering.scraped_sources.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {activeOffering.scraped_sources.map((src, i) => (
                <span
                  key={i}
                  style={{
                    fontSize: '0.74rem',
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: src.ok ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                    border: src.ok ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(239, 68, 68, 0.35)',
                    color: src.ok ? '#34d399' : '#f87171',
                    fontWeight: 600,
                  }}
                >
                  {src.ok ? '✓ Scraped' : '⚠ Failed'}: {src.url} ({src.chars.toLocaleString()} chars)
                </span>
              ))}
            </div>
          )}

          <div
            style={{
              background: 'rgba(99, 102, 241, 0.06)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: 'var(--radius-lg)',
              padding: '18px',
              marginBottom: 20,
            }}
          >
            <div style={{ marginBottom: 14 }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: '#a5b4fc',
                  letterSpacing: '0.04em',
                }}
              >
                What You Sell (Plain Summary)
              </span>
              <p style={{ fontSize: '0.92rem', color: '#f1f5f9', marginTop: 4, lineHeight: 1.5 }}>
                {activeOffering.core_value_prop || 'AI-powered engineering & QA automation services.'}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
              {/* Ideal Target Customers */}
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.5)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 14px',
                }}
              >
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: '#34d399',
                    display: 'block',
                    marginBottom: 8,
                  }}
                >
                  🎯 Best Target Customers For You
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(activeOffering.target_icp?.industries || []).slice(0, 4).map((ind, i) => (
                    <span key={`ind-${i}`} className="badge badge-success" style={{ textTransform: 'none' }}>
                      {ind}
                    </span>
                  ))}
                  {(activeOffering.target_icp?.roles || []).slice(0, 4).map((role, i) => (
                    <span key={`role-${i}`} className="badge badge-adjacent" style={{ textTransform: 'none' }}>
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Features */}
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.5)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 14px',
                }}
              >
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: '#fbbf24',
                    display: 'block',
                    marginBottom: 8,
                  }}
                >
                  ⚡ Key Capabilities Scraped
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(activeOffering.key_features || []).slice(0, 6).map((f, i) => (
                    <span
                      key={i}
                      style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '4px 10px',
                        fontSize: '0.78rem',
                        color: '#e2e8f0',
                      }}
                    >
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
              onClick={() => setCurrentStep(3)}
            >
              <span>Next: Upload Excel & Check Who Needs You</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 3: Upload Excel + Live Visual Results Dashboard      */}
      {/* ========================================================= */}
      {currentStep === 3 && (
        <div>
          {/* Upload + Input Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 16,
              marginBottom: 16,
            }}
          >
            {/* Upload Excel Box */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6 }}>
                1. Upload Target Companies Excel / CSV
              </label>
              <label
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: excelFileName
                    ? '2px solid rgba(16, 185, 129, 0.5)'
                    : '2px dashed var(--border-bright)',
                  borderRadius: 'var(--radius-md)',
                  padding: '18px 16px',
                  background: excelFileName
                    ? 'rgba(16, 185, 129, 0.06)'
                    : 'rgba(245, 158, 11, 0.04)',
                  cursor: 'pointer',
                  minHeight: 112,
                }}
              >
                <FileSpreadsheet
                  size={26}
                  color={excelFileName ? '#10b981' : '#f59e0b'}
                  style={{ marginBottom: 6 }}
                />
                <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#f8fafc', textAlign: 'center' }}>
                  {excelFileName
                    ? `✓ Loaded ${targetAccounts.length} companies from ${excelFileName}`
                    : 'Click to Upload .xlsx / .xls / .csv'}
                </span>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: 2, textAlign: 'center' }}>
                  {excelFileName
                    ? `Detected: ${targetAccounts.filter((a) => a.linkedin_url).length} LinkedIn • ${targetAccounts.filter((a) => a.instagram_url).length} Instagram • ${targetAccounts.filter((a) => a.facebook_url).length} Facebook`
                    : 'Auto-reads Company, Website, LinkedIn, Instagram & Facebook columns'}
                </span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  style={{ display: 'none' }}
                  onChange={handleExcelUpload}
                  disabled={isMatchingOpportunities}
                />
              </label>
            </div>

            {/* Editable Companies List */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 6 }}>
                2. Companies to Check (all Excel rows — editable)
              </label>
              <textarea
                style={{
                  width: '100%',
                  minHeight: 112,
                  padding: '10px 12px',
                  background: 'rgba(15, 23, 42, 0.7)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  color: '#f8fafc',
                  fontSize: '0.8rem',
                  fontFamily: 'var(--font-mono)',
                  resize: 'vertical',
                }}
                rows={4}
                placeholder="Company Name, website.com"
                value={accountsText}
                onChange={(e) => {
                  setAccountsText(e.target.value);
                  setExcelFileName(null);
                  setTargetAccounts([]);
                }}
                disabled={isMatchingOpportunities}
              />
            </div>
          </div>

          {/* Optional Focus Area / Need Topic Search */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
              3. Optional Need Topic / Area Keyword (checks direct & indirect mentions across Reddit, LinkedIn & Web)
            </label>
            <input
              type="text"
              placeholder="e.g. Dubai, bug, testing, automation, slow app, ERP support..."
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              disabled={isMatchingOpportunities}
              style={{
                width: '100%',
                padding: '10px 14px',
                background: 'rgba(15, 23, 42, 0.7)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                color: '#f8fafc',
                fontSize: '0.85rem',
              }}
            />
          </div>

          {/* Primary Action + Stop Buttons */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{
                flex: 1,
                padding: '13px 20px',
                fontSize: '0.95rem',
                background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
              }}
              onClick={handleRunFitMatch}
              disabled={isMatchingOpportunities}
            >
              {isMatchingOpportunities ? (
                <>
                  <Loader2 size={18} className="spinner" />
                  <span>{matchStatusText || 'Analyzing All Companies & Posts...'}</span>
                </>
              ) : (
                <>
                  <TrendingUp size={18} />
                  <span>Check ALL Companies & Show Visual Need Report</span>
                </>
              )}
            </button>

            {isMatchingOpportunities && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{
                  borderColor: 'rgba(239, 68, 68, 0.45)',
                  color: '#fca5a5',
                  padding: '0 18px',
                }}
                onClick={() => abortControllerRef.current?.abort('user_stop')}
              >
                <Square size={15} />
                <span>Stop</span>
              </button>
            )}
          </div>

          {/* Live Progress Bar while streaming */}
          {isMatchingOpportunities && (
            <div
              style={{
                background: 'rgba(15, 23, 42, 0.75)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px',
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.82rem',
                  marginBottom: 8,
                }}
              >
                <span style={{ color: '#c7d2fe', fontWeight: 600 }}>{matchStatusText}</span>
                <span style={{ color: '#fbbf24', fontWeight: 800 }}>{matchProgress}%</span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 8,
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: 999,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${matchProgress}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #6366f1, #f59e0b, #10b981)',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VISUAL RESULTS DASHBOARD                                  */}
          {/* ========================================================= */}
          {opportunityResults.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {/* 1. KPI Summary Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: 12,
                  marginBottom: 22,
                }}
              >
                <button
                  type="button"
                  onClick={() => setNeedFilter('All')}
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    background: needFilter === 'All' ? 'rgba(99, 102, 241, 0.14)' : 'rgba(255,255,255,0.03)',
                    border: needFilter === 'All' ? '1px solid rgba(99, 102, 241, 0.5)' : '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '14px 16px',
                    color: '#f8fafc',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    TOTAL CHECKED
                  </div>
                  <div style={{ fontSize: '1.7rem', fontWeight: 800, marginTop: 2 }}>
                    {stats.total}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#a5b4fc' }}>
                    Avg Fit Score: {stats.avgScore}%
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setNeedFilter('High')}
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    background: needFilter === 'High' ? 'rgba(16, 185, 129, 0.18)' : 'rgba(16, 185, 129, 0.06)',
                    border: needFilter === 'High' ? '1px solid #10b981' : '1px solid rgba(16, 185, 129, 0.25)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '14px 16px',
                    color: '#f8fafc',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#34d399', fontWeight: 700 }}>
                    <Flame size={14} /> HIGH NEED (HOT)
                  </div>
                  <div style={{ fontSize: '1.7rem', fontWeight: 800, color: '#34d399', marginTop: 2 }}>
                    {stats.high}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#6ee7b7' }}>
                    Ready to pitch now
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setNeedFilter('Medium')}
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    background: needFilter === 'Medium' ? 'rgba(245, 158, 11, 0.18)' : 'rgba(245, 158, 11, 0.06)',
                    border: needFilter === 'Medium' ? '1px solid #f59e0b' : '1px solid rgba(245, 158, 11, 0.25)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '14px 16px',
                    color: '#f8fafc',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#fbbf24', fontWeight: 700 }}>
                    <Zap size={14} /> MEDIUM NEED
                  </div>
                  <div style={{ fontSize: '1.7rem', fontWeight: 800, color: '#fbbf24', marginTop: 2 }}>
                    {stats.medium}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#fcd34d' }}>
                    Possible fit — explore
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setNeedFilter('Low')}
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    background: needFilter === 'Low' ? 'rgba(100, 116, 139, 0.25)' : 'rgba(100, 116, 139, 0.08)',
                    border: needFilter === 'Low' ? '1px solid #94a3b8' : '1px solid rgba(100, 116, 139, 0.25)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '14px 16px',
                    color: '#f8fafc',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#94a3b8', fontWeight: 700 }}>
                    <Snowflake size={14} /> LOW FIT (SKIP)
                  </div>
                  <div style={{ fontSize: '1.7rem', fontWeight: 800, color: '#cbd5e1', marginTop: 2 }}>
                    {stats.low}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                    Low immediate demand
                  </div>
                </button>
              </div>

              {/* 2. Visual Fit Score Comparison Chart */}
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '18px 20px',
                  marginBottom: 22,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                    marginBottom: 14,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <BarChart3 size={18} color="#818cf8" />
                    <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800 }}>
                      Who Needs You Most — Visual Fit Chart (Highest to Lowest)
                    </h4>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Click any bar to jump to its details
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {opportunityResults.map((item, idx) => {
                    const barColor = getScoreColor(item.fit_score);
                    return (
                      <div
                        key={`chart-${idx}-${item.domain}`}
                        onClick={() => handleSelectCompanyFromChart(item)}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(150px, 240px) 1fr 56px',
                          alignItems: 'center',
                          gap: 12,
                          cursor: 'pointer',
                          padding: '5px 8px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'rgba(255,255,255,0.02)',
                        }}
                      >
                        <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, width: 22 }}>
                            #{idx + 1}
                          </span>
                          <span
                            title={item.company_name}
                            style={{
                              fontSize: '0.82rem',
                              fontWeight: 700,
                              color: '#f1f5f9',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {item.company_name}
                          </span>
                        </div>

                        <div
                          style={{
                            width: '100%',
                            height: 14,
                            background: 'rgba(255,255,255,0.06)',
                            borderRadius: 999,
                            overflow: 'hidden',
                            position: 'relative',
                          }}
                        >
                          <div
                            style={{
                              width: `${item.fit_score}%`,
                              height: '100%',
                              background: barColor,
                              borderRadius: 999,
                              transition: 'width 0.5s ease',
                            }}
                          />
                        </div>

                        <div
                          style={{
                            textAlign: 'right',
                            fontSize: '0.82rem',
                            fontWeight: 800,
                            color: barColor,
                          }}
                        >
                          {item.fit_score}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Search, Filter & Export Toolbar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 220 }}>
                  <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
                    <Search
                      size={15}
                      color="#64748b"
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type="text"
                      placeholder="Filter by company or industry..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px 8px 34px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)',
                        background: 'rgba(15, 23, 42, 0.7)',
                        color: '#f8fafc',
                        fontSize: '0.82rem',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Showing {filteredResults.length} of {opportunityResults.length}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const allOpen: Record<string, boolean> = {};
                      const anyClosed = filteredResults.some(
                        (r) => !expandedKeys[r.company_name + r.domain]
                      );
                      if (anyClosed) {
                        filteredResults.forEach((r) => {
                          allOpen[r.company_name + r.domain] = true;
                        });
                      }
                      setExpandedKeys(allOpen);
                    }}
                  >
                    <span>
                      {filteredResults.some((r) => !expandedKeys[r.company_name + r.domain])
                        ? 'Expand All'
                        : 'Collapse All'}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-cyan btn-sm"
                    onClick={handleExportCSV}
                  >
                    <Download size={14} />
                    <span>Download Excel/CSV</span>
                  </button>
                </div>
              </div>

              {/* 4. Visual Plain-English Company Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredResults.map((r, idx) => {
                  const key = r.company_name + r.domain;
                  const isExpanded = !!expandedKeys[key];
                  const badge = getNeedBadgeStyle(r.need_level);
                  const scoreColor = getScoreColor(r.fit_score);

                  return (
                    <div
                      key={`${key}-${idx}`}
                      id={`opp-card-${key}`}
                      style={{
                        background: isExpanded ? 'rgba(30, 41, 59, 0.65)' : 'rgba(255, 255, 255, 0.03)',
                        border: isExpanded
                          ? '1px solid rgba(99, 102, 241, 0.45)'
                          : '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-lg)',
                        overflow: 'hidden',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {/* Clickable Summary Row */}
                      <div
                        onClick={() => handleToggleExpand(key)}
                        style={{
                          padding: '16px 20px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 16,
                          flexWrap: 'wrap',
                        }}
                      >
                        {/* Left: Rank + Name + Industry + 1-line summary */}
                        <div style={{ flex: 1, minWidth: 240 }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              flexWrap: 'wrap',
                              marginBottom: 6,
                            }}
                          >
                            <Building2 size={18} color="#f59e0b" style={{ flexShrink: 0 }} />
                            <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc' }}>
                              {r.company_name}
                            </span>
                            <a
                              href={r.website_url}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              style={{
                                fontSize: '0.78rem',
                                color: '#60a5fa',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              {r.domain} <ExternalLink size={11} />
                            </a>
                            {r.industry && (
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: 'rgba(255,255,255,0.07)',
                                  color: '#cbd5e1',
                                }}
                              >
                                {r.industry}
                              </span>
                            )}
                            {r.location_area && (
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: 'rgba(6, 182, 212, 0.12)',
                                  color: '#67e8f9',
                                }}
                              >
                                📍 {r.location_area}
                              </span>
                            )}
                            {r.need_type && (
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background:
                                    r.need_type === 'Direct Need'
                                      ? 'rgba(16, 185, 129, 0.14)'
                                      : r.need_type === 'Indirect Need'
                                        ? 'rgba(245, 158, 11, 0.14)'
                                        : 'rgba(100, 116, 139, 0.16)',
                                  color:
                                    r.need_type === 'Direct Need'
                                      ? '#34d399'
                                      : r.need_type === 'Indirect Need'
                                        ? '#fbbf24'
                                        : '#94a3b8',
                                  fontWeight: 700,
                                }}
                              >
                                {r.need_type}
                              </span>
                            )}
                            {r.scraped_ok && (
                              <span
                                style={{
                                  fontSize: '0.7rem',
                                  color: '#34d399',
                                  fontWeight: 600,
                                }}
                              >
                                ✓ Live Site Read
                              </span>
                            )}
                            {r.matched_posts && r.matched_posts.length > 0 && (
                              <span
                                style={{
                                  fontSize: '0.7rem',
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: 'rgba(139, 92, 246, 0.16)',
                                  color: '#ddd6fe',
                                  fontWeight: 700,
                                }}
                              >
                                📌 {r.matched_posts.length} Matched {r.matched_posts.length === 1 ? 'Post' : 'Posts'}
                              </span>
                            )}
                          </div>

                          <p
                            style={{
                              margin: 0,
                              fontSize: '0.84rem',
                              color: '#e2e8f0',
                              lineHeight: 1.45,
                            }}
                          >
                            {r.summary_of_need}
                          </p>
                        </div>

                        {/* Right: Need Badge + Visual Score + Expand Icon */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            flexShrink: 0,
                          }}
                        >
                          <span
                            style={{
                              background: badge.bg,
                              border: badge.border,
                              color: badge.color,
                              padding: '5px 12px',
                              borderRadius: 999,
                              fontSize: '0.74rem',
                              fontWeight: 800,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {badge.label}
                          </span>

                          <div
                            style={{
                              textAlign: 'center',
                              minWidth: 64,
                              padding: '4px 10px',
                              borderRadius: 'var(--radius-md)',
                              background: 'rgba(15, 23, 42, 0.7)',
                              border: `1px solid ${scoreColor}`,
                            }}
                          >
                            <div style={{ fontSize: '1.05rem', fontWeight: 900, color: scoreColor }}>
                              {r.fit_score}%
                            </div>
                            <div style={{ fontSize: '0.62rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                              FIT SCORE
                            </div>
                          </div>

                          <div style={{ color: 'var(--text-secondary)' }}>
                            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Plain-English Detail View */}
                      {isExpanded && (
                        <div
                          style={{
                            borderTop: '1px solid var(--border-subtle)',
                            padding: '18px 20px',
                            background: 'rgba(15, 23, 42, 0.45)',
                          }}
                        >
                          {(r.what_they_do || r.need_origin) && (
                            <div
                              style={{
                                marginBottom: 16,
                                padding: '12px 14px',
                                borderRadius: 'var(--radius-md)',
                                background: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.06)',
                                fontSize: '0.84rem',
                                color: '#cbd5e1',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 6,
                              }}
                            >
                              {r.what_they_do && (
                                <div>
                                  <strong style={{ color: '#f8fafc' }}>What this company does: </strong>
                                  {r.what_they_do}
                                </div>
                              )}
                              {r.need_origin && (
                                <div>
                                  <strong style={{ color: '#34d399' }}>🎯 Direct / Indirect Need Signal: </strong>
                                  <span>{r.need_origin}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Matched Posts & Full Post Details (Why This Fits) */}
                          {r.matched_posts && r.matched_posts.length > 0 && (
                            <div
                              style={{
                                marginBottom: 16,
                                padding: '14px 16px',
                                borderRadius: 'var(--radius-md)',
                                background: 'rgba(99, 102, 241, 0.06)',
                                border: '1px solid rgba(99, 102, 241, 0.25)',
                              }}
                            >
                              <div
                                style={{
                                  fontSize: '0.82rem',
                                  fontWeight: 800,
                                  color: '#c7d2fe',
                                  marginBottom: 10,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  flexWrap: 'wrap',
                                  gap: 8,
                                }}
                              >
                                <span>📌 Exact Matched Posts & Details (Why This Company Fits)</span>
                                <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>
                                  Live scraped post / page evidence
                                </span>
                              </div>

                              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {r.matched_posts.map((mp, mpIdx) => (
                                  <div
                                    key={mpIdx}
                                    style={{
                                      background: 'rgba(15, 23, 42, 0.72)',
                                      border: '1px solid rgba(255, 255, 255, 0.08)',
                                      borderRadius: 'var(--radius-md)',
                                      padding: '12px 14px',
                                    }}
                                  >
                                    <div
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        flexWrap: 'wrap',
                                        gap: 8,
                                        marginBottom: 6,
                                      }}
                                    >
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                        <span
                                          style={{
                                            fontSize: '0.7rem',
                                            fontWeight: 800,
                                            padding: '2px 8px',
                                            borderRadius: 999,
                                            background: mp.platform.toLowerCase().includes('linkedin')
                                              ? 'rgba(10, 102, 194, 0.22)'
                                              : mp.platform.toLowerCase().includes('reddit')
                                                ? 'rgba(255, 69, 0, 0.2)'
                                                : 'rgba(16, 185, 129, 0.18)',
                                            color: mp.platform.toLowerCase().includes('linkedin')
                                              ? '#93c5fd'
                                              : mp.platform.toLowerCase().includes('reddit')
                                                ? '#ff9e80'
                                                : '#6ee7b7',
                                          }}
                                        >
                                          {mp.platform}
                                        </span>
                                        <strong style={{ fontSize: '0.86rem', color: '#f8fafc' }}>
                                          {mp.post_title}
                                        </strong>
                                      </div>

                                      {mp.post_url && (
                                        <a
                                          href={mp.post_url}
                                          target="_blank"
                                          rel="noreferrer"
                                          style={{
                                            fontSize: '0.75rem',
                                            color: '#93c5fd',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 4,
                                            textDecoration: 'none',
                                            fontWeight: 700,
                                          }}
                                        >
                                          Open Exact Post <ExternalLink size={11} />
                                        </a>
                                      )}
                                    </div>

                                    <p
                                      style={{
                                        margin: '0 0 8px 0',
                                        fontSize: '0.81rem',
                                        color: '#e2e8f0',
                                        lineHeight: 1.5,
                                        background: 'rgba(255,255,255,0.03)',
                                        padding: '8px 10px',
                                        borderRadius: 'var(--radius-sm)',
                                        borderLeft: '3px solid #6366f1',
                                      }}
                                    >
                                      "{mp.post_details}"
                                    </p>

                                    <div style={{ fontSize: '0.79rem', color: '#a7f3d0' }}>
                                      <strong>💡 Why this fits: </strong>
                                      <span>{mp.why_it_fits}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* 3-Column Evidence Grid */}
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                              gap: 14,
                              marginBottom: 16,
                            }}
                          >
                            {/* Col 1: Pain Points */}
                            <div
                              style={{
                                background: 'rgba(244, 63, 94, 0.05)',
                                border: '1px solid rgba(244, 63, 94, 0.2)',
                                borderRadius: 'var(--radius-md)',
                                padding: '14px',
                              }}
                            >
                              <div
                                style={{
                                  fontSize: '0.8rem',
                                  fontWeight: 800,
                                  color: '#fda4af',
                                  marginBottom: 8,
                                }}
                              >
                                🚨 Why They Need You (Pain Points)
                              </div>
                              <ul
                                style={{
                                  margin: '0 0 0 16px',
                                  padding: 0,
                                  fontSize: '0.8rem',
                                  color: '#e2e8f0',
                                  lineHeight: 1.5,
                                }}
                              >
                                {(r.pain_points || []).map((p, i) => (
                                  <li key={i} style={{ marginBottom: 4 }}>
                                    {p}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Col 2: Reddit (only shown when verified related Reddit posts exist) */}
                            {(() => {
                              const verifiedRedditPosts = (r.reddit_intelligence || []).filter(
                                (red) =>
                                  r.reddit_verified &&
                                  red.source_url &&
                                  !red.source_url.includes('/search/?q=')
                              );
                              if (verifiedRedditPosts.length === 0) return null;
                              return (
                                <div
                                  style={{
                                    background: 'rgba(255, 69, 0, 0.06)',
                                    border: '1px solid rgba(255, 69, 0, 0.24)',
                                    borderRadius: 'var(--radius-md)',
                                    padding: '14px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                  }}
                                >
                                  <div>
                                    <div
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: 6,
                                        marginBottom: 8,
                                        color: '#ff7b54',
                                        fontSize: '0.8rem',
                                        fontWeight: 800,
                                      }}
                                    >
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                        <MessageSquare size={14} color="#ff4500" />
                                        <span>Reddit ({r.company_name})</span>
                                      </span>
                                      <span
                                        style={{
                                          fontSize: '0.68rem',
                                          padding: '2px 7px',
                                          borderRadius: 999,
                                          background: 'rgba(16, 185, 129, 0.16)',
                                          color: '#34d399',
                                        }}
                                      >
                                        ✓ {verifiedRedditPosts.length} Verified {verifiedRedditPosts.length === 1 ? 'Post' : 'Posts'}
                                      </span>
                                    </div>
                                    {verifiedRedditPosts.map((red, i) => (
                                      <div
                                        key={i}
                                        style={{
                                          fontSize: '0.8rem',
                                          marginBottom: i < verifiedRedditPosts.length - 1 ? 10 : 4,
                                          paddingBottom: i < verifiedRedditPosts.length - 1 ? 8 : 0,
                                          borderBottom: i < verifiedRedditPosts.length - 1 ? '1px solid rgba(255, 69, 0, 0.14)' : 'none',
                                        }}
                                      >
                                        <div>
                                          <span style={{ fontWeight: 700, color: '#fed7aa' }}>
                                            [{red.subreddit}]{' '}
                                          </span>
                                          <span style={{ fontWeight: 600, color: '#f8fafc' }}>
                                            {red.title}
                                          </span>
                                        </div>
                                        {red.insight && red.insight !== red.title && (
                                          <div style={{ color: '#e2e8f0', fontSize: '0.76rem', marginTop: 3 }}>
                                            {red.insight}
                                          </div>
                                        )}
                                        <div style={{ marginTop: 6 }}>
                                          <a
                                            href={red.source_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-sm"
                                            style={{
                                              background: 'rgba(255, 69, 0, 0.16)',
                                              border: '1px solid rgba(255, 69, 0, 0.35)',
                                              color: '#ff9e80',
                                              textDecoration: 'none',
                                            }}
                                          >
                                            <span>Open Exact Reddit Post</span>
                                            <ExternalLink size={12} />
                                          </a>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })()}

                            {/* Col 3: LinkedIn & Social Profiles (from Excel / Site) */}
                            <div
                              style={{
                                background: 'rgba(10, 102, 194, 0.07)',
                                border: '1px solid rgba(10, 102, 194, 0.28)',
                                borderRadius: 'var(--radius-md)',
                                padding: '14px',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                              }}
                            >
                              <div>
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 6,
                                    marginBottom: 8,
                                    color: '#60a5fa',
                                    fontSize: '0.8rem',
                                    fontWeight: 800,
                                  }}
                                >
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                    <Briefcase size={14} color="#0a66c2" />
                                    <span>Social Profiles ({r.company_name})</span>
                                  </span>
                                  <span
                                    style={{
                                      fontSize: '0.68rem',
                                      padding: '2px 7px',
                                      borderRadius: 999,
                                      background: r.linkedin_verified
                                        ? 'rgba(16, 185, 129, 0.16)'
                                        : 'rgba(255, 255, 255, 0.08)',
                                      color: r.linkedin_verified ? '#34d399' : '#cbd5e1',
                                    }}
                                  >
                                    {r.linkedin_verified ? '✓ Official LinkedIn' : 'Company Search'}
                                  </span>
                                </div>
                                {r.linkedin_signals?.map((lin, i) => (
                                  <div key={i} style={{ fontSize: '0.8rem', marginBottom: 8 }}>
                                    <span style={{ fontWeight: 700, color: '#bfdbfe' }}>
                                      {lin.signal_type}:{' '}
                                    </span>
                                    <span style={{ color: '#e2e8f0' }}>{lin.detail}</span>
                                  </div>
                                ))}
                                {r.instagram_bio && (
                                  <div style={{ fontSize: '0.76rem', color: '#f9a8d4', marginBottom: 8 }}>
                                    <strong>Instagram Bio:</strong> {r.instagram_bio}
                                  </div>
                                )}
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                {r.linkedin_signals?.[0]?.source_url && (
                                  <a
                                    href={r.linkedin_signals[0].source_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm"
                                    style={{
                                      background: 'rgba(10, 102, 194, 0.18)',
                                      border: '1px solid rgba(10, 102, 194, 0.4)',
                                      color: '#93c5fd',
                                      textDecoration: 'none',
                                    }}
                                  >
                                    <span>
                                      {r.linkedin_verified
                                        ? 'LinkedIn'
                                        : `Find on LinkedIn`}
                                    </span>
                                    <ExternalLink size={12} />
                                  </a>
                                )}
                                {r.linkedin_verified && r.linkedin_posts_url && (
                                  <a
                                    href={r.linkedin_posts_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm"
                                    style={{
                                      background: 'rgba(99, 102, 241, 0.14)',
                                      border: '1px solid rgba(99, 102, 241, 0.35)',
                                      color: '#c7d2fe',
                                      textDecoration: 'none',
                                    }}
                                  >
                                    <span>LinkedIn Posts</span>
                                    <ExternalLink size={12} />
                                  </a>
                                )}
                                {r.instagram_url && (
                                  <a
                                    href={r.instagram_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm"
                                    style={{
                                      background: 'rgba(236, 72, 153, 0.15)',
                                      border: '1px solid rgba(236, 72, 153, 0.35)',
                                      color: '#f9a8d4',
                                      textDecoration: 'none',
                                    }}
                                  >
                                    <span>Instagram</span>
                                    <ExternalLink size={12} />
                                  </a>
                                )}
                                {r.facebook_url && (
                                  <a
                                    href={r.facebook_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm"
                                    style={{
                                      background: 'rgba(59, 130, 246, 0.15)',
                                      border: '1px solid rgba(59, 130, 246, 0.35)',
                                      color: '#93c5fd',
                                      textDecoration: 'none',
                                    }}
                                  >
                                    <span>Facebook</span>
                                    <ExternalLink size={12} />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Ready-to-Send Pitch Box */}
                          {r.tailored_pitch && (
                            <div
                              style={{
                                background: 'rgba(99, 102, 241, 0.1)',
                                border: '1px solid rgba(99, 102, 241, 0.3)',
                                borderRadius: 'var(--radius-md)',
                                padding: '14px 16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 14,
                                flexWrap: 'wrap',
                              }}
                            >
                              <div style={{ flex: 1, minWidth: 240 }}>
                                <strong
                                  style={{
                                    fontSize: '0.78rem',
                                    color: '#a5b4fc',
                                    display: 'block',
                                    marginBottom: 4,
                                    textTransform: 'uppercase',
                                  }}
                                >
                                  ✉️ Ready-to-Send Sales Pitch
                                </strong>
                                <span style={{ fontSize: '0.86rem', color: '#eef2ff' }}>
                                  "{r.tailored_pitch}"
                                </span>
                              </div>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleCopyPitch(key, r.tailored_pitch)}
                              >
                                {copiedKey === key ? (
                                  <>
                                    <Check size={14} color="#10b981" />
                                    <span style={{ color: '#10b981' }}>Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy size={14} />
                                    <span>Copy Pitch</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
