import React, { useState } from 'react';
import { 
  Search, 
  TrendingUp, 
  Hash, 
  ExternalLink, 
  AlertCircle,
  BarChart2,
  RefreshCw,
  Plus,
  Camera,
  Sparkles,
  Layers,
  MessageSquare,
  ShieldAlert
} from 'lucide-react';

interface InstagramPost {
  id: string;
  url: string;
  caption: string;
  likes: number;
  comments: number;
  is_video: boolean;
  timestamp: string;
  hashtags: string[];
}

interface CompetitorSocialData {
  success: boolean;
  username: string;
  full_name?: string;
  bio?: string;
  followers: number;
  following: number;
  total_posts: number;
  posts_analyzed_count: number;
  average_likes: number;
  average_comments: number;
  engagement_rate: number;
  top_hashtags: { tag: string; count: number }[];
  posts: InstagramPost[];
  tier?: string;
  discovery_reason?: string;
  error?: string | null;
}

interface RedditCompetitor {
  company_name: string;
  subreddit_verdict: string;
  sentiment_score: number;
  common_discussions: string[];
}

interface RedditIntelligenceData {
  target_company: string;
  community_sentiment_score: number;
  sentiment_label: string;
  discussions_analyzed_count: number;
  top_complaints: string[];
  competitor_intelligence: RedditCompetitor[];
}

export const InstagramCrawlerModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'discover' | 'reddit' | 'custom'>('discover');
  
  // Step 1: Target company input for automatic discovery
  const [targetCompany, setTargetCompany] = useState('Zomato');
  const [detectedCategory, setDetectedCategory] = useState<string>('Food Delivery & Quick Commerce');
  
  // Manual compare handles
  const [competitorsList, setCompetitorsList] = useState<string[]>(['zomato', 'swiggyindia', 'letsblinkit', 'zeptonow']);
  const [newCompetitor, setNewCompetitor] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<CompetitorSocialData[]>([]);
  const [redditData, setRedditData] = useState<RedditIntelligenceData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Do NOT auto-run on modal open; user clicks button to trigger search
  // React.useEffect(() => {
  //   if (isOpen && results.length === 0) {
  //     runAutoDiscovery('Zomato');
  //   }
  // }, [isOpen]);

  const runAutoDiscovery = async (companyName: string) => {
    if (!companyName.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('http://127.0.0.1:8010/api/competitors/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company_name: companyName.trim(), auto_crawl: true })
      });
      if (!res.ok) throw new Error(`Server returned HTTP ${res.status}`);
      const data = await res.json();
      setDetectedCategory(data.detected_category || 'Industry Rivals');
      setResults(data.crawled_intelligence || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to auto-discover competitors');
    } finally {
      setLoading(false);
    }
  };

  const runRedditAnalysis = async (companyName: string) => {
    if (!companyName.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('http://127.0.0.1:8010/api/competitors/reddit-intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company_name: companyName.trim() })
      });
      if (!res.ok) throw new Error(`Server returned HTTP ${res.status}`);
      const data = await res.json();
      setRedditData(data.data || null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to analyze Reddit intelligence');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCompetitor = () => {
    if (!newCompetitor.trim()) return;
    const cleanList = newCompetitor.split(',').map(s => s.trim().replace('@', '')).filter(Boolean);
    const updated = [...competitorsList];
    cleanList.forEach(item => {
      if (!updated.includes(item)) updated.push(item);
    });
    setCompetitorsList(updated);
    setNewCompetitor('');
  };

  const handleRemoveCompetitor = (name: string) => {
    setCompetitorsList(competitorsList.filter(c => c !== name));
  };

  const runBatchCompare = async () => {
    if (competitorsList.length === 0) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('http://127.0.0.1:8010/api/instagram/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: competitorsList, max_posts: 5 })
      });
      if (!res.ok) throw new Error(`Server returned HTTP ${res.status}`);
      const data = await res.json();
      setResults(data.competitors || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to compare competitors');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(5, 7, 12, 0.85)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: 20
    }}>
      <div style={{
        background: '#0d1117',
        border: '1px solid #30363d',
        borderRadius: 16,
        width: '100%',
        maxWidth: 1140,
        maxHeight: '92vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #21262d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(180deg, rgba(225, 48, 108, 0.08) 0%, transparent 100%)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Camera size={22} color="#ffffff" />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#f0f6fc', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                AI Competitor Identification & Social Intelligence
                <span style={{ fontSize: '0.75rem', background: 'rgba(225, 48, 108, 0.2)', color: '#ff7597', border: '1px solid rgba(225, 48, 108, 0.4)', padding: '2px 8px', borderRadius: 12 }}>
                  Step 1 → Step 3
                </span>
              </h2>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#8b949e' }}>
                Enter any company (e.g. Zomato) → AI detects rivals (Swiggy, Blinkit, Zepto) & crawls their Instagram metrics
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#8b949e',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}
          >
            ×
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: 24, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          {/* Mode Switcher */}
          <div style={{ display: 'flex', gap: 10, borderBottom: '1px solid #21262d', paddingBottom: 14 }}>
            <button
              onClick={() => setActiveTab('discover')}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                border: 'none',
                background: activeTab === 'discover' ? '#e1306c' : '#161b22',
                color: '#fff',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <Sparkles size={16} />
              Instagram Rivals Benchmark
            </button>

            <button
              onClick={() => setActiveTab('reddit')}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                border: 'none',
                background: activeTab === 'reddit' ? '#ff4500' : '#161b22',
                color: '#fff',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <MessageSquare size={16} />
              Reddit Community Intelligence (Bedrock)
            </button>

            <button
              onClick={() => setActiveTab('custom')}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                border: 'none',
                background: activeTab === 'custom' ? '#e1306c' : '#161b22',
                color: '#fff',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <BarChart2 size={16} />
              Manual Instagram Handles
            </button>
          </div>

          {/* Tab 1: Automatic Discovery */}
          {activeTab === 'discover' ? (
            <div style={{ background: '#161b22', padding: 18, borderRadius: 12, border: '1px solid #30363d' }}>
              <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#f0f6fc', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Search size={16} color="#e1306c" />
                Step 1: Enter Your Business / Company Name
              </div>
              <div style={{ fontSize: '0.8rem', color: '#8b949e', marginBottom: 14 }}>
                Type any company (e.g., <strong>Zomato</strong>, <strong>Cred</strong>, <strong>Flipkart</strong>, <strong>Figma</strong>, <strong>Ola</strong>, <strong>Notion</strong>). AI will identify direct & indirect competitors and auto-crawl their Instagram engagement.
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <input 
                  type="text"
                  placeholder="e.g. Zomato"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runAutoDiscovery(targetCompany)}
                  style={{
                    flex: 1,
                    background: '#0d1117',
                    border: '1px solid #30363d',
                    padding: '10px 16px',
                    borderRadius: 8,
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={() => runAutoDiscovery(targetCompany)}
                  disabled={loading || !targetCompany.trim()}
                  style={{
                    background: 'linear-gradient(45deg, #e1306c, #fd1d1d)',
                    border: 'none',
                    color: '#fff',
                    padding: '10px 24px',
                    borderRadius: 8,
                    fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                  {loading ? 'Live Crawling Headless Profiles...' : 'Identify & Crawl Competitors'}
                </button>
              </div>

              {loading && (
                <div style={{
                  marginTop: 20,
                  padding: '24px 20px',
                  background: 'rgba(22, 27, 34, 0.95)',
                  border: '1px solid rgba(225, 48, 108, 0.4)',
                  borderRadius: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.5)'
                }}>
                  <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: '3px solid rgba(225, 48, 108, 0.2)',
                    borderTopColor: '#e1306c',
                    animation: 'spin 1s linear infinite'
                  }} />
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#fff', fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>
                      AI Identifying Competitors & Crawling Live Instagram Profiles...
                    </div>
                    <div style={{ color: '#8b949e', fontSize: '0.82rem' }}>
                      Reasoning competitor landscape in background • Headless Chromium fetching live followers & engagement
                    </div>
                  </div>
                </div>
              )}

              {detectedCategory && (
                <div style={{ marginTop: 12, fontSize: '0.8rem', color: '#58a6ff', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Layers size={14} /> Detected Industry / Space: <strong>{detectedCategory}</strong>
                </div>
              )}
            </div>
          ) : activeTab === 'reddit' ? (
            /* Tab 2: Reddit Community Intelligence Powered by Bedrock */
            <div style={{ background: '#161b22', padding: 18, borderRadius: 12, border: '1px solid #30363d' }}>
              <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#f0f6fc', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <MessageSquare size={16} color="#ff4500" />
                Reddit Sentiment & Competitor Intelligence (Powered by Bedrock Minimax)
              </div>
              <div style={{ fontSize: '0.8rem', color: '#8b949e', marginBottom: 14 }}>
                Uncovers honest Reddit user opinions, recurring complaints, and why community members prefer specific alternatives.
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <input 
                  type="text"
                  placeholder="e.g. Zomato, Freshworks, Notion"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runRedditAnalysis(targetCompany)}
                  style={{
                    flex: 1,
                    background: '#0d1117',
                    border: '1px solid #30363d',
                    padding: '10px 16px',
                    borderRadius: 8,
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={() => runRedditAnalysis(targetCompany)}
                  disabled={loading || !targetCompany.trim()}
                  style={{
                    background: 'linear-gradient(45deg, #ff4500, #ff5722)',
                    border: 'none',
                    color: '#fff',
                    padding: '10px 24px',
                    borderRadius: 8,
                    fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                  {loading ? 'Analyzing Reddit Community Threads...' : 'Analyze Reddit Community'}
                </button>
              </div>

              {loading && (
                <div style={{
                  marginTop: 20,
                  padding: '24px 20px',
                  background: 'rgba(22, 27, 34, 0.95)',
                  border: '1px solid rgba(255, 69, 0, 0.4)',
                  borderRadius: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14
                }}>
                  <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: '3px solid rgba(255, 69, 0, 0.2)',
                    borderTopColor: '#ff4500',
                    animation: 'spin 1s linear infinite'
                  }} />
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#fff', fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>
                      Bedrock Reasoning Community Sentiment & Subreddit Debates...
                    </div>
                    <div style={{ color: '#8b949e', fontSize: '0.82rem' }}>
                      Extracting user complaints • Synthesizing why Redditors recommend competitors
                    </div>
                  </div>
                </div>
              )}

              {/* Reddit Intelligence Result Card */}
              {!loading && redditData && (
                <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {/* Top Sentiment Banner */}
                  <div style={{
                    background: '#0d1117',
                    border: '1px solid #30363d',
                    borderRadius: 10,
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12
                  }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', color: '#8b949e' }}>Community Sentiment for {redditData.target_company}</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f0f6fc', display: 'flex', alignItems: 'center', gap: 8 }}>
                        {redditData.sentiment_label}
                      </div>
                    </div>
                    <div style={{
                      background: 'rgba(255, 69, 0, 0.15)',
                      border: '1px solid rgba(255, 69, 0, 0.4)',
                      padding: '8px 16px',
                      borderRadius: 20,
                      color: '#ff6e40',
                      fontWeight: 700,
                      fontSize: '1.1rem'
                    }}>
                      Sentiment Score: {redditData.community_sentiment_score || 72}/100
                    </div>
                  </div>

                  {/* Top User Complaints on Reddit */}
                  <div style={{
                    background: '#0d1117',
                    border: '1px solid rgba(248, 81, 73, 0.3)',
                    borderRadius: 10,
                    padding: 16
                  }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#ff7b72', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <ShieldAlert size={16} /> Top User Complaints & Pain Points on Reddit:
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 20, color: '#c9d1d9', fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {redditData.top_complaints.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Competitors Preferred by Redditors */}
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f0f6fc', marginTop: 4 }}>
                    Top Competitors Recommended by Reddit Users:
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                    {redditData.competitor_intelligence.map((item, idx) => (
                      <div 
                        key={idx}
                        style={{
                          background: '#0d1117',
                          border: '1px solid #30363d',
                          borderRadius: 10,
                          padding: 16,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>
                            {item.company_name}
                          </span>
                          <span style={{
                            background: 'rgba(56, 139, 253, 0.15)',
                            color: '#58a6ff',
                            fontSize: '0.75rem',
                            padding: '3px 8px',
                            borderRadius: 12,
                            fontWeight: 600
                          }}>
                            Score: {item.sentiment_score}/100
                          </span>
                        </div>
                        <div style={{ fontSize: '0.84rem', color: '#8b949e', borderLeft: '3px solid #ff4500', paddingLeft: 8 }}>
                          <strong>Reddit Verdict:</strong> {item.subreddit_verdict}
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: '#6e7681', marginBottom: 4 }}>Frequent Discussion Topics:</div>
                          {item.common_discussions.map((d, dIdx) => (
                            <div key={dIdx} style={{ fontSize: '0.78rem', color: '#c9d1d9', background: '#161b22', padding: '4px 8px', borderRadius: 4, marginBottom: 4 }}>
                              💬 {d}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}
            </div>
          ) : (
            /* Tab 3: Manual Competitor Handles */
            <div style={{ background: '#161b22', padding: 18, borderRadius: 12, border: '1px solid #30363d' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f0f6fc', marginBottom: 10 }}>
                Manage Custom Instagram Handles to Crawl:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                {competitorsList.map((comp) => (
                  <span 
                    key={comp}
                    style={{
                      background: 'rgba(225, 48, 108, 0.15)',
                      border: '1px solid rgba(225, 48, 108, 0.4)',
                      color: '#f0f6fc',
                      padding: '4px 10px',
                      borderRadius: 20,
                      fontSize: '0.82rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6
                    }}
                  >
                    @{comp}
                    <button 
                      onClick={() => handleRemoveCompetitor(comp)}
                      style={{ background: 'transparent', border: 'none', color: '#ff7b72', cursor: 'pointer', padding: 0 }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <input 
                  type="text"
                  placeholder="Add handles (e.g. zomato, swiggyindia)"
                  value={newCompetitor}
                  onChange={(e) => setNewCompetitor(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCompetitor()}
                  style={{
                    flex: 1,
                    background: '#0d1117',
                    border: '1px solid #30363d',
                    padding: '8px 14px',
                    borderRadius: 8,
                    color: '#fff',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={handleAddCompetitor}
                  style={{
                    background: '#21262d',
                    border: '1px solid #30363d',
                    color: '#fff',
                    padding: '8px 16px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  <Plus size={16} /> Add
                </button>
                <button
                  onClick={runBatchCompare}
                  disabled={loading || competitorsList.length === 0}
                  style={{
                    background: 'linear-gradient(45deg, #e1306c, #fd1d1d)',
                    border: 'none',
                    color: '#fff',
                    padding: '8px 20px',
                    borderRadius: 8,
                    fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                  {loading ? 'Crawling...' : 'Crawl Handles'}
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div style={{
              background: 'rgba(248, 81, 73, 0.15)',
              border: '1px solid rgba(248, 81, 73, 0.4)',
              borderRadius: 8,
              padding: 12,
              color: '#ff7b72',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.9rem'
            }}>
              <AlertCircle size={18} />
              {errorMsg}
            </div>
          )}

          {/* Results Benchmark View - ONLY show when not loading and results exist */}
          {!loading && results.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f0f6fc', display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={20} color="#e1306c" />
                Step 5: Competitor Social Media Benchmark & Analytics ({results.length} Profiles Analyzed)
              </div>

              {/* Competitor Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
                {results.map((comp, idx) => (
                  <div 
                    key={idx}
                    style={{
                      background: '#161b22',
                      border: comp.tier === 'Target Company' ? '2px solid #e1306c' : '1px solid #30363d',
                      borderRadius: 12,
                      padding: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
                            @{comp.username}
                          </span>
                          {comp.tier && (
                            <span style={{
                              fontSize: '0.68rem',
                              padding: '2px 8px',
                              borderRadius: 12,
                              background: comp.tier === 'Target Company' ? '#e1306c' : comp.tier === 'Direct' ? 'rgba(248, 81, 73, 0.2)' : 'rgba(56, 189, 248, 0.2)',
                              color: comp.tier === 'Target Company' ? '#fff' : comp.tier === 'Direct' ? '#ff7b72' : '#38bdf8',
                              fontWeight: 600
                            }}>
                              {comp.tier}
                            </span>
                          )}
                        </div>
                        {comp.discovery_reason && (
                          <div style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: 4 }}>
                            {comp.discovery_reason}
                          </div>
                        )}
                      </div>
                      <a 
                        href={`https://instagram.com/${comp.username}`} 
                        target="_blank" 
                        rel="noreferrer"
                        style={{ color: '#58a6ff', display: 'flex', alignItems: 'center' }}
                      >
                        <ExternalLink size={16} />
                      </a>
                    </div>

                    {/* Quick Metrics */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 8,
                      background: '#0d1117',
                      padding: 12,
                      borderRadius: 8,
                      textAlign: 'center'
                    }}>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#8b949e' }}>Followers</div>
                        <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#58a6ff' }}>
                          {comp.followers ? comp.followers.toLocaleString() : 'N/A'}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#8b949e' }}>Avg Likes</div>
                        <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#e1306c' }}>
                          {comp.average_likes ? comp.average_likes.toLocaleString() : 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#8b949e' }}>Eng. Rate</div>
                        <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#3fb950' }}>
                          {comp.engagement_rate || 0}%
                        </div>
                      </div>
                    </div>

                    {/* Top Hashtags */}
                    <div>
                      <div style={{ fontSize: '0.78rem', color: '#8b949e', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Hash size={13} /> Active Strategy Hashtags:
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {comp.top_hashtags && comp.top_hashtags.length > 0 ? (
                          comp.top_hashtags.map((h, i) => (
                            <span 
                              key={i} 
                              style={{
                                background: '#21262d',
                                color: '#a5d6ff',
                                padding: '2px 8px',
                                borderRadius: 12,
                                fontSize: '0.72rem'
                              }}
                            >
                              {h.tag} ({h.count})
                            </span>
                          ))
                        ) : (
                          <span style={{ fontSize: '0.72rem', color: '#6e7681' }}>No hashtags detected</span>
                        )}
                      </div>
                    </div>

                    {/* Recent Posts preview */}
                    {comp.posts && comp.posts.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.78rem', color: '#8b949e', marginBottom: 6 }}>
                          Live Crawled Feed Posts ({comp.posts.length}):
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {comp.posts.slice(0, 3).map((p, pIdx) => (
                            <a
                              key={pIdx}
                              href={p.url}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                fontSize: '0.75rem',
                                color: '#58a6ff',
                                textDecoration: 'none',
                                background: '#0d1117',
                                padding: '6px 10px',
                                borderRadius: 6,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                border: '1px solid #21262d'
                              }}
                            >
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '85%' }}>
                                {p.is_video ? '🎥 Reel: ' : '📸 Post: '} {p.url}
                              </span>
                              <ExternalLink size={12} />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
