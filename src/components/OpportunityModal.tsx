import React, { useState } from 'react';
import { 
  X, 
  Search, 
  TrendingUp, 
  ExternalLink, 
  MessageSquare, 
  Briefcase, 
  AlertCircle, 
  Loader2, 
  Building2,
  FileSpreadsheet
} from 'lucide-react';
import type { ProductDNA } from '../types/api';
import * as XLSX from 'xlsx';

interface TargetAccount {
  company_name: string;
  website_url: string;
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

export interface OpportunityResult {
  company_name: string;
  domain: string;
  website_url: string;
  need_level: string;
  fit_score: number;
  summary_of_need: string;
  pain_points: string[];
  reddit_intelligence: RedditIntelligenceItem[];
  linkedin_signals: LinkedInSignalItem[];
  tailored_pitch: string;
}

interface OpportunityModalProps {
  dna: ProductDNA | null;
  onClose: () => void;
}

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8010';

export const OpportunityModal: React.FC<OpportunityModalProps> = ({ dna, onClose }) => {
  const [accountsText, setAccountsText] = useState('Freshworks, freshworks.com\nPostman, postman.com');
  const [targetAccounts, setTargetAccounts] = useState<TargetAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<OpportunityResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json<any>(ws, { header: 1 });

        const parsedAccounts: TargetAccount[] = [];
        for (let i = 1; i < data.length; i++) {
          const row = data[i];
          if (!row || row.length === 0) continue;
          const col1 = String(row[0] || '').trim();
          const col2 = String(row[1] || row[0] || '').trim();
          if (col1) {
            parsedAccounts.push({
              company_name: col1,
              website_url: col2.startsWith('http') || col2.includes('.') ? col2 : `${col1.toLowerCase().replace(/\s+/g, '')}.com`
            });
          }
        }

        if (parsedAccounts.length > 0) {
          setTargetAccounts(parsedAccounts);
          setAccountsText(parsedAccounts.map(a => `${a.company_name}, ${a.website_url}`).join('\n'));
        }
      } catch (err: any) {
        setError(`Failed to parse Excel: ${err.message}`);
      }
    };
    reader.readAsBinaryString(file);
  };

  const parseAccountsFromText = (): TargetAccount[] => {
    return accountsText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => {
        const parts = line.split(/[,\t|]+/);
        const name = parts[0]?.trim() || '';
        const url = parts[1]?.trim() || `${name.toLowerCase().replace(/\s+/g, '')}.com`;
        return { company_name: name, website_url: url };
      })
      .filter(a => a.company_name.length > 0);
  };

  const handleAnalyze = async () => {
    const accounts = targetAccounts.length > 0 ? targetAccounts : parseAccountsFromText();
    if (accounts.length === 0) {
      setError('Please enter or upload at least one target company.');
      return;
    }
    if (!dna) {
      setError('Please extract or paste your product URL first in the main screen.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);

    try {
      const res = await fetch(`${API_BASE}/api/v1/competitor-analysis/opportunity-match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dna: dna,
          target_accounts: accounts
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}: ${res.statusText}`);
      }

      const json = await res.json();
      setResults(json.opportunities || []);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze opportunities');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ padding: '28px', maxWidth: 960, maxHeight: '88vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <TrendingUp size={22} color="#ffffff" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Lead Need & Opportunity Match</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Upload companies to cross-search Reddit pain points, LinkedIn hiring signals & evaluate exact needs for your product.
              </p>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            color: '#f87171',
            fontSize: '0.85rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Input Section */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 20 }}>
          {/* Option A: Text area */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
              Target Companies (Company, Website):
            </label>
            <textarea
              className="textarea-custom"
              rows={4}
              placeholder="Freshworks, freshworks.com&#10;Postman, postman.com"
              value={accountsText}
              onChange={(e) => setAccountsText(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {/* Option B: Excel Upload */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
              Or Upload Excel / CSV of Target Accounts:
            </label>
            <label style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px dashed var(--border-bright)',
              borderRadius: 'var(--radius-md)',
              padding: '24px 16px',
              background: 'rgba(245, 158, 11, 0.04)',
              cursor: 'pointer',
              height: 110,
              boxSizing: 'border-box'
            }}>
              <FileSpreadsheet size={24} color="#f59e0b" style={{ marginBottom: 6 }} />
              <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                {fileName ? fileName : 'Click to upload .xlsx / .csv'}
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Auto-reads Company Name & Website columns
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
                disabled={isLoading}
              />
            </label>
          </div>
        </div>

        <button
          className="btn btn-primary"
          style={{ width: '100%', marginBottom: 24, background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
          onClick={handleAnalyze}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="spinner" />
              <span>Scanning Reddit discussions, LinkedIn signals & matching needs...</span>
            </>
          ) : (
            <>
              <Search size={18} />
              <span>Check Customer Need Across Reddit & LinkedIn</span>
            </>
          )}
        </button>

        {/* Results Stream */}
        {results.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f3f4f6' }}>
              Detected Needs & Opportunities ({results.length})
            </h4>

            {results.map((r, idx) => (
              <div 
                key={idx}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '20px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Building2 size={20} color="#f59e0b" />
                    <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>{r.company_name}</span>
                    <a 
                      href={r.website_url.startsWith('http') ? r.website_url : `https://${r.website_url}`} 
                      target="_blank" 
                      rel="noreferrer"
                      style={{ fontSize: '0.8rem', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      {r.domain} <ExternalLink size={12} />
                    </a>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <span 
                      className={`badge ${
                        r.need_level === 'High' ? 'badge-green' : r.need_level === 'Medium' ? 'badge-purple' : 'badge-gray'
                      }`}
                      style={{ fontSize: '0.75rem', fontWeight: 700 }}
                    >
                      Need Level: {r.need_level}
                    </span>
                    <span className="badge badge-purple" style={{ fontSize: '0.75rem' }}>
                      Fit Score: {r.fit_score}%
                    </span>
                  </div>
                </div>

                <p style={{ fontSize: '0.85rem', color: '#d1d5db', marginBottom: 14 }}>
                  {r.summary_of_need}
                </p>

                {/* Specific Pain Points */}
                {r.pain_points && r.pain_points.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Identified Technical & Business Pain Points:
                    </span>
                    <ul style={{ margin: '6px 0 0 18px', fontSize: '0.82rem', color: '#e5e7eb' }}>
                      {r.pain_points.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Reddit & LinkedIn Grid */}
                {(() => {
                  const verifiedRedditPosts = (r.reddit_intelligence || []).filter(
                    (red) => red.source_url && !red.source_url.includes('/search/?q=')
                  );
                  return (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: verifiedRedditPosts.length > 0 ? '1fr 1fr' : '1fr',
                        gap: 12,
                        marginBottom: 14,
                      }}
                    >
                      {/* Reddit (only when verified related posts exist) */}
                      {verifiedRedditPosts.length > 0 && (
                        <div style={{
                          background: 'rgba(255, 69, 0, 0.05)',
                          border: '1px solid rgba(255, 69, 0, 0.2)',
                          borderRadius: 'var(--radius-md)',
                          padding: '12px'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, color: '#ff6e40', fontSize: '0.8rem', fontWeight: 700 }}>
                            <MessageSquare size={14} color="#ff4500" />
                            <span>Reddit Community Intelligence</span>
                          </div>
                          {verifiedRedditPosts.map((red, i) => (
                            <div key={i} style={{ marginBottom: 6, fontSize: '0.78rem' }}>
                              <span style={{ fontWeight: 600, color: '#fed7aa' }}>[{red.subreddit}] </span>
                              <span style={{ color: '#d1d5db' }}>{red.insight}</span>
                              <div style={{ marginTop: 4 }}>
                                <a
                                  href={red.source_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{ color: '#ff6e40', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                >
                                  View Reddit Discussion <ExternalLink size={10} />
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                  {/* LinkedIn */}
                  <div style={{
                    background: 'rgba(10, 102, 194, 0.05)',
                    border: '1px solid rgba(10, 102, 194, 0.2)',
                    borderRadius: 'var(--radius-md)',
                    padding: '12px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, color: '#60a5fa', fontSize: '0.8rem', fontWeight: 700 }}>
                      <Briefcase size={14} color="#0a66c2" />
                      <span>LinkedIn Hiring & Growth Signals</span>
                    </div>
                    {r.linkedin_signals?.map((lin, i) => (
                      <div key={i} style={{ marginBottom: 6, fontSize: '0.78rem' }}>
                        <span style={{ fontWeight: 600, color: '#bfdbfe' }}>{lin.signal_type}: </span>
                        <span style={{ color: '#d1d5db' }}>{lin.detail}</span>
                        <div style={{ marginTop: 4 }}>
                          <a 
                            href={lin.source_url} 
                            target="_blank" 
                            rel="noreferrer" 
                            style={{ color: '#60a5fa', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          >
                            Check LinkedIn Signal <ExternalLink size={10} />
                          </a>
                        </div>
                      </div>
                    ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Pitch */}
                {r.tailored_pitch && (
                  <div style={{
                    background: 'rgba(99, 102, 241, 0.08)',
                    border: '1px solid rgba(99, 102, 241, 0.25)',
                    borderRadius: 'var(--radius-md)',
                    padding: '12px',
                    fontSize: '0.82rem',
                    color: '#c7d2fe'
                  }}>
                    <strong style={{ color: '#818cf8', display: 'block', marginBottom: 4 }}>
                      Tailored Opportunity Outreach Angle:
                    </strong>
                    "{r.tailored_pitch}"
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
