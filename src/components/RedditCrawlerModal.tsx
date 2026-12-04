import React, { useState } from 'react';
import { 
  Search, 
  MessageSquare, 
  ShieldAlert, 
  AlertCircle,
  RefreshCw,
  Trophy,
  CheckCircle2,
  BookOpen,
  Copy,
  Check,
  Flame,
  Quote,
  Clock,
  Sparkles,
  UserCheck,
  ExternalLink
} from 'lucide-react';

interface RedditCompetitor {
  company_name: string;
  category_tier?: string;
  subreddit?: string;
  key_advantage?: string;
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

interface BlogSection {
  heading: string;
  body: string;
  reddit_quotes: string[];
  source_url?: string;
}

interface CompetitorMention {
  name: string;
  reddit_verdict: string;
  sentiment: string;
}

interface RedditProfileVoice {
  username: string;
  flair_or_badge?: string;
  community: string;
  stance: string;
  key_takeaway: string;
  post_url?: string;
}

interface RedditBlogData {
  keyword: string;
  title: string;
  read_time: string;
  subreddits_crawled: string[];
  estimated_discussions: string;
  executive_summary: string;
  top_reddit_profiles?: RedditProfileVoice[];
  blog_sections: BlogSection[];
  competitor_mentions: CompetitorMention[];
  conclusion: string;
}

export const RedditCrawlerModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'competitors' | 'blog'>('competitors');

  // Competitor Analysis State
  const [targetCompany, setTargetCompany] = useState('Zomato');
  const [loading, setLoading] = useState(false);
  const [redditData, setRedditData] = useState<RedditIntelligenceData | null>(null);

  // Keyword to Blog Crawler State
  const [blogKeyword, setBlogKeyword] = useState('Zomato platform fees vs Swiggy 2026');
  const [blogLoading, setBlogLoading] = useState(false);
  const [blogData, setBlogData] = useState<RedditBlogData | null>(null);
  const [copied, setCopied] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
      setErrorMsg(err.message || 'Failed to crawl Reddit community intelligence');
    } finally {
      setLoading(false);
    }
  };

  const runBlogCrawl = async (keyword: string) => {
    if (!keyword.trim()) return;
    setBlogLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('http://127.0.0.1:8010/api/competitors/reddit-blog-crawl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: keyword.trim() })
      });
      if (!res.ok) throw new Error(`Server returned HTTP ${res.status}`);
      const data = await res.json();
      setBlogData(data.data || null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to crawl Reddit discussions into blog post');
    } finally {
      setBlogLoading(false);
    }
  };

  const handleCopyMarkdown = () => {
    if (!blogData) return;
    let md = `# ${blogData.title}\n\n`;
    md += `*Keyword: ${blogData.keyword} | Read Time: ${blogData.read_time} | Subreddits: ${blogData.subreddits_crawled.join(', ')}*\n\n`;
    md += `## Executive Summary\n${blogData.executive_summary}\n\n`;
    blogData.blog_sections.forEach(sec => {
      md += `### ${sec.heading}\n${sec.body}\n\n`;
      if (sec.reddit_quotes && sec.reddit_quotes.length > 0) {
        sec.reddit_quotes.forEach(q => {
          md += `> "${q}" — *Reddit User Community*\n\n`;
        });
      }
    });
    if (blogData.competitor_mentions && blogData.competitor_mentions.length > 0) {
      md += `### Competitors & Alternatives Highlighted by Redditors\n`;
      blogData.competitor_mentions.forEach(comp => {
        md += `- **${comp.name}** (${comp.sentiment}): ${comp.reddit_verdict}\n`;
      });
      md += `\n`;
    }
    md += `## Conclusion\n${blogData.conclusion}\n`;

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
        maxWidth: 1040,
        maxHeight: '92vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 24px 48px rgba(0,0,0,0.8)',
        overflow: 'hidden'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '18px 24px',
          borderBottom: '1px solid #21262d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#161b22'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #ff4500, #ff5722)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 4px 14px rgba(255,69,0,0.35)'
            }}>
              <MessageSquare size={22} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#f0f6fc', display: 'flex', alignItems: 'center', gap: 8 }}>
                Reddit Crawler & Community Intelligence
                <span style={{ fontSize: '0.75rem', background: 'rgba(255, 69, 0, 0.2)', color: '#ff6e40', padding: '2px 8px', borderRadius: 12, border: '1px solid rgba(255,69,0,0.4)' }}>
                  AWS Bedrock Powered
                </span>
              </h2>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#8b949e' }}>
                Identify competitors or crawl any keyword to generate a publish-ready blog article from Reddit debates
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
        <div style={{ padding: 24, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
          
          {/* Feature Switcher */}
          <div style={{ display: 'flex', gap: 10, borderBottom: '1px solid #21262d', paddingBottom: 14 }}>
            <button
              onClick={() => setActiveTab('competitors')}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                border: 'none',
                background: activeTab === 'competitors' ? '#ff4500' : '#161b22',
                color: '#fff',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <Trophy size={16} />
              Competitors & Sentiment Breakdown
            </button>

            <button
              onClick={() => setActiveTab('blog')}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                border: 'none',
                background: activeTab === 'blog' ? '#ff4500' : '#161b22',
                color: '#fff',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <BookOpen size={16} />
              Crawl Keyword to Blog Article
            </button>
          </div>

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

          {/* TAB 1: COMPETITORS BREAKDOWN */}
          {activeTab === 'competitors' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Search Box */}
              <div style={{ background: '#161b22', padding: 18, borderRadius: 12, border: '1px solid #30363d' }}>
                <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#f0f6fc', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Search size={16} color="#ff4500" />
                  Target Brand to Crawl on Reddit:
                </div>
                <div style={{ fontSize: '0.8rem', color: '#8b949e', marginBottom: 14 }}>
                  Enter any company (e.g. <strong>Zomato</strong>, <strong>Nike</strong>, <strong>Tesla</strong>, <strong>Notion</strong>). Bedrock crawls real Reddit subreddits and surfaces competitors first.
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
                    {loading ? 'Crawling Reddit...' : 'Crawl Reddit Intelligence'}
                  </button>
                </div>
              </div>

              {/* Loading State */}
              {loading && (
                <div style={{
                  padding: '30px 20px',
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
                      Bedrock Reasoning Reddit Subreddit Threads & Competitors...
                    </div>
                    <div style={{ color: '#8b949e', fontSize: '0.82rem' }}>
                      Extracting competitors • Ranking user sentiment • Collecting top complaints
                    </div>
                  </div>
                </div>
              )}

              {/* Results View */}
              {!loading && redditData && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  
                  {/* Competitor Cards First */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f0f6fc', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Trophy size={20} color="#ff4500" />
                      Top Competitors Identified for "{redditData.target_company}" ({redditData.competitor_intelligence.length} Found)
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 16 }}>
                      {redditData.competitor_intelligence.map((item, idx) => (
                        <div 
                          key={idx}
                          style={{
                            background: '#161b22',
                            border: '1px solid #30363d',
                            borderRadius: 12,
                            padding: 18,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 12
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                            <div>
                              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>
                                {item.company_name}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#ff6e40', marginTop: 2 }}>
                                {item.category_tier || 'Direct Competitor'} {item.subreddit && `• ${item.subreddit}`}
                              </div>
                            </div>
                            <span style={{
                              background: 'rgba(56, 139, 253, 0.15)',
                              border: '1px solid rgba(56, 139, 253, 0.3)',
                              color: '#58a6ff',
                              fontSize: '0.8rem',
                              padding: '4px 10px',
                              borderRadius: 14,
                              fontWeight: 700
                            }}>
                              ★ {item.sentiment_score}/100
                            </span>
                          </div>

                          {item.key_advantage && (
                            <div style={{
                              background: 'rgba(52, 211, 153, 0.1)',
                              border: '1px solid rgba(52, 211, 153, 0.3)',
                              borderRadius: 8,
                              padding: '8px 12px',
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: 8,
                              fontSize: '0.84rem',
                              color: '#34d399'
                            }}>
                              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                              <div>
                                <strong>Key Advantage:</strong> {item.key_advantage}
                              </div>
                            </div>
                          )}

                          <div style={{ fontSize: '0.86rem', color: '#c9d1d9', borderLeft: '3px solid #ff4500', paddingLeft: 10 }}>
                            <strong style={{ color: '#ff6e40' }}>Redditor Consensus:</strong> {item.subreddit_verdict}
                          </div>

                          <div>
                            <div style={{ fontSize: '0.78rem', color: '#8b949e', marginBottom: 6, fontWeight: 600 }}>
                              Popular Subreddit Debates:
                            </div>
                            {item.common_discussions.map((d, dIdx) => (
                              <div key={dIdx} style={{ fontSize: '0.8rem', color: '#c9d1d9', background: '#0d1117', border: '1px solid #21262d', padding: '6px 10px', borderRadius: 6, marginBottom: 6 }}>
                                💬 {d}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Overall Sentiment & Complaints */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
                    <div style={{
                      background: '#161b22',
                      border: '1px solid #30363d',
                      borderRadius: 12,
                      padding: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 14
                    }}>
                      <div>
                        <div style={{ fontSize: '0.8rem', color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Overall Reddit Sentiment
                        </div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f0f6fc', marginTop: 4 }}>
                          {redditData.sentiment_label}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: '#8b949e', marginTop: 6 }}>
                          Based on ~{redditData.discussions_analyzed_count.toLocaleString()} posts & comments across relevant subreddits.
                        </div>
                      </div>

                      <div style={{
                        background: 'rgba(255, 69, 0, 0.15)',
                        border: '1px solid rgba(255, 69, 0, 0.4)',
                        padding: '10px 16px',
                        borderRadius: 10,
                        color: '#ff6e40',
                        fontWeight: 700,
                        fontSize: '1.1rem',
                        textAlign: 'center'
                      }}>
                        Target Brand Score: {redditData.community_sentiment_score}/100
                      </div>
                    </div>

                    <div style={{
                      background: '#161b22',
                      border: '1px solid rgba(248, 81, 73, 0.3)',
                      borderRadius: 12,
                      padding: 18
                    }}>
                      <div style={{ fontSize: '0.98rem', fontWeight: 600, color: '#ff7b72', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ShieldAlert size={18} /> Top Recurring User Complaints on Reddit:
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 22, color: '#c9d1d9', fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {redditData.top_complaints.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* TAB 2: KEYWORD TO BLOG ARTICLE CRAWLER */}
          {activeTab === 'blog' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              
              {/* Blog Keyword Search Bar */}
              <div style={{ background: '#161b22', padding: 18, borderRadius: 12, border: '1px solid #30363d' }}>
                <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#f0f6fc', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Flame size={16} color="#ff4500" />
                  Enter Keyword or Topic to Crawl into a Blog:
                </div>
                <div style={{ fontSize: '0.8rem', color: '#8b949e', marginBottom: 14 }}>
                  Enter any niche keyword (e.g. <strong>Zomato platform fees vs Swiggy</strong>, <strong>Why users are switching from Notion to Obsidian</strong>, <strong>Figma vs Penpot 2026</strong>). Bedrock will crawl Reddit comments and write an article.
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <input 
                    type="text"
                    placeholder="e.g. Zomato vs Swiggy delivery fee surge"
                    value={blogKeyword}
                    onChange={(e) => setBlogKeyword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && runBlogCrawl(blogKeyword)}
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
                    onClick={() => runBlogCrawl(blogKeyword)}
                    disabled={blogLoading || !blogKeyword.trim()}
                    style={{
                      background: 'linear-gradient(45deg, #ff4500, #ff5722)',
                      border: 'none',
                      color: '#fff',
                      padding: '10px 24px',
                      borderRadius: 8,
                      fontWeight: 600,
                      cursor: blogLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      opacity: blogLoading ? 0.7 : 1
                    }}
                  >
                    <RefreshCw size={16} className={blogLoading ? 'animate-spin' : ''} />
                    {blogLoading ? 'Synthesizing Article...' : 'Crawl Keyword & Generate Blog'}
                  </button>
                </div>
              </div>

              {/* Loading State */}
              {blogLoading && (
                <div style={{
                  padding: '30px 20px',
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
                      Bedrock Crawling Reddit Subreddits & Synthesizing Blog Article...
                    </div>
                    <div style={{ color: '#8b949e', fontSize: '0.82rem' }}>
                      Gathering user debates • Pulling community quotes • Formatting structured blog post
                    </div>
                  </div>
                </div>
              )}

              {/* BLOG ARTICLE PREVIEW & EXPORT */}
              {!blogLoading && blogData && (
                <div style={{
                  background: '#161b22',
                  border: '1px solid #30363d',
                  borderRadius: 12,
                  padding: 24,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 20
                }}>
                  {/* Article Meta Header */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: '#ff6e40', marginBottom: 6 }}>
                        <Clock size={14} /> {blogData.read_time} • Subreddits Crawled: {blogData.subreddits_crawled.join(', ')}
                      </div>
                      <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#f0f6fc', lineHeight: 1.3 }}>
                        {blogData.title}
                      </h1>
                      <div style={{ fontSize: '0.84rem', color: '#8b949e', marginTop: 6 }}>
                        Data source: {blogData.estimated_discussions} on Reddit
                      </div>
                    </div>

                    <button
                      onClick={handleCopyMarkdown}
                      style={{
                        background: '#21262d',
                        border: '1px solid #30363d',
                        color: copied ? '#34d399' : '#fff',
                        padding: '8px 16px',
                        borderRadius: 8,
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6
                      }}
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      {copied ? 'Copied Markdown!' : 'Copy Blog (Markdown)'}
                    </button>
                  </div>

                  {/* Executive Summary Box */}
                  <div style={{
                    background: '#0d1117',
                    borderLeft: '4px solid #ff4500',
                    borderRadius: '0 8px 8px 0',
                    padding: 16,
                    color: '#c9d1d9',
                    fontSize: '0.95rem',
                    lineHeight: 1.6
                  }}>
                    <strong style={{ color: '#fff' }}>Executive Summary:</strong> {blogData.executive_summary}
                  </div>

                  {/* KEY REDDIT PROFILES / VOICES BEHIND THIS TOPIC */}
                  {blogData.top_reddit_profiles && blogData.top_reddit_profiles.length > 0 && (
                    <div style={{
                      background: '#0d1117',
                      border: '1px solid #30363d',
                      borderRadius: 12,
                      padding: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#f0f6fc', display: 'flex', alignItems: 'center', gap: 8 }}>
                          <UserCheck size={18} color="#ff4500" />
                          Key Reddit User Profiles & Top Voices:
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>
                          Primary contributors influencing thread opinions
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                        {blogData.top_reddit_profiles.map((prof, pIdx) => (
                          <div 
                            key={pIdx}
                            style={{
                              background: '#161b22',
                              border: '1px solid #21262d',
                              borderRadius: 10,
                              padding: 14,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 8
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <a 
                                href={
                                  prof.post_url || 
                                  (prof.username.startsWith('u/') && !prof.username.includes('watchdog')
                                    ? `https://reddit.com/${prof.username}`
                                    : `https://reddit.com/${prof.community ? (prof.community.startsWith('r/') ? prof.community : `r/${prof.community}`) : 'r/technology'}`)
                                }
                                target="_blank"
                                rel="noreferrer"
                                title="Open Reddit discussion thread"
                                style={{
                                  fontSize: '0.92rem',
                                  fontWeight: 700,
                                  color: '#ff6e40',
                                  textDecoration: 'none',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 4
                                }}
                              >
                                {prof.username}
                                <ExternalLink size={12} />
                              </a>
                              <span style={{
                                fontSize: '0.72rem',
                                background: 'rgba(56, 139, 253, 0.15)',
                                color: '#58a6ff',
                                padding: '2px 8px',
                                borderRadius: 10,
                                fontWeight: 600
                              }}>
                                {prof.community}
                              </span>
                            </div>

                            {prof.flair_or_badge && (
                              <div style={{ fontSize: '0.74rem', color: '#34d399', background: 'rgba(52, 211, 153, 0.1)', padding: '2px 8px', borderRadius: 6, width: 'fit-content' }}>
                                🏷️ {prof.flair_or_badge}
                              </div>
                            )}

                            <div style={{ fontSize: '0.82rem', color: '#c9d1d9' }}>
                              <strong style={{ color: '#8b949e' }}>Stance:</strong> {prof.stance}
                            </div>

                            <div style={{ fontSize: '0.8rem', color: '#8b949e', borderLeft: '2px solid #30363d', paddingLeft: 8 }}>
                              {prof.key_takeaway}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Blog Sections with Quotes */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {blogData.blog_sections.map((sec, idx) => (
                      <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                          <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#f0f6fc' }}>
                            {sec.heading}
                          </h3>
                          {sec.source_url && (
                            <a
                              href={sec.source_url}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                fontSize: '0.78rem',
                                color: '#58a6ff',
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                flexShrink: 0
                              }}
                            >
                              Open Live Thread <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                        <p style={{ margin: 0, color: '#c9d1d9', fontSize: '0.92rem', lineHeight: 1.6 }}>
                          {sec.body}
                        </p>

                        {/* Real Quotes from Reddit */}
                        {sec.reddit_quotes && sec.reddit_quotes.length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                            {sec.reddit_quotes.map((q, qIdx) => (
                              <div 
                                key={qIdx}
                                style={{
                                  background: 'rgba(255, 69, 0, 0.08)',
                                  border: '1px dashed rgba(255, 69, 0, 0.35)',
                                  borderRadius: 8,
                                  padding: '10px 14px',
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: 10,
                                  fontSize: '0.86rem',
                                  color: '#ff9070',
                                  fontStyle: 'italic'
                                }}
                              >
                                <Quote size={16} style={{ flexShrink: 0, marginTop: 2, color: '#ff4500' }} />
                                <div>"{q}"</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Competitor Highlights in Article */}
                  {blogData.competitor_mentions && blogData.competitor_mentions.length > 0 && (
                    <div style={{ background: '#0d1117', padding: 16, borderRadius: 10, border: '1px solid #30363d' }}>
                      <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Sparkles size={16} color="#ff4500" /> Competitors & Alternatives Highlighted in Debates:
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10 }}>
                        {blogData.competitor_mentions.map((c, cIdx) => (
                          <div key={cIdx} style={{ background: '#161b22', padding: 12, borderRadius: 8, border: '1px solid #21262d' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                              <span style={{ fontWeight: 700, color: '#f0f6fc', fontSize: '0.92rem' }}>{c.name}</span>
                              <span style={{ fontSize: '0.75rem', color: '#58a6ff', background: 'rgba(56,139,253,0.15)', padding: '2px 8px', borderRadius: 10 }}>{c.sentiment}</span>
                            </div>
                            <div style={{ fontSize: '0.82rem', color: '#8b949e' }}>{c.reddit_verdict}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Conclusion */}
                  <div style={{
                    background: '#161b22',
                    border: '1px solid #30363d',
                    borderRadius: 10,
                    padding: 16,
                    fontSize: '0.92rem',
                    color: '#c9d1d9',
                    lineHeight: 1.6
                  }}>
                    <strong style={{ color: '#fff' }}>Conclusion: </strong>
                    {blogData.conclusion}
                  </div>

                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
