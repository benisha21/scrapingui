import React, { useState } from 'react';
import { 
  Trophy, 
  ExternalLink, 
  Zap, 
  RefreshCw, 
  Globe, 
  ShieldAlert, 
  Sparkles,
  Search
} from 'lucide-react';
import type { CompetitorCandidate, ProductDNA } from '../types/api';

interface Top10CompetitorsTabProps {
  candidates: CompetitorCandidate[];
  dna: ProductDNA | null;
  productName: string;
  isLoading: boolean;
  onRefresh: () => void;
  onAnalyzeCompetitor: (domain: string) => void;
}

export const Top10CompetitorsTab: React.FC<Top10CompetitorsTabProps> = ({
  candidates,
  dna,
  productName,
  isLoading,
  onRefresh,
  onAnalyzeCompetitor
}) => {
  const [filterTier, setFilterTier] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredCandidates = candidates.filter((item) => {
    const matchesTier = filterTier === 'all' || item.tier?.toLowerCase() === filterTier.toLowerCase();
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      item.company_name?.toLowerCase().includes(query) ||
      item.domain?.toLowerCase().includes(query) ||
      item.reason?.toLowerCase().includes(query);
    return matchesTier && matchesSearch;
  });

  const getTierBadge = (tier: string) => {
    const t = tier.toLowerCase();
    if (t === 'direct') return <span className="badge badge-direct">Direct Rival</span>;
    if (t === 'indirect') return <span className="badge badge-indirect">Indirect Rival</span>;
    return <span className="badge badge-adjacent">Adjacent Market</span>;
  };

  const getRankBadgeStyle = (rank: number) => {
    if (rank === 1) {
      return {
        background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
        color: '#000',
        fontWeight: 800
      };
    }
    if (rank === 2) {
      return {
        background: 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%)',
        color: '#000',
        fontWeight: 800
      };
    }
    if (rank === 3) {
      return {
        background: 'linear-gradient(135deg, #fdba74 0%, #c2410c 100%)',
        color: '#fff',
        fontWeight: 800
      };
    }
    return {
      background: 'rgba(255, 255, 255, 0.08)',
      color: 'var(--text-secondary)',
      fontWeight: 600
    };
  };

  return (
    <div style={{ marginTop: 10 }}>
      {/* Header & Controls Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 24
      }}>
        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 'var(--radius-md)',
            background: 'rgba(245, 158, 11, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(245, 158, 11, 0.3)'
          }}>
            <Trophy size={22} color="#f59e0b" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 8 }}>
              Top 10 Market Competitors Landscape
              <span className="badge badge-purple" style={{ fontSize: '0.7rem' }}>
                {candidates.length} Identified
              </span>
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Comprehensive ranked commercial software rivals for <strong>{productName}</strong>
              {dna?.category && ` (${dna.category}${dna.sub_category ? ` / ${dna.sub_category}` : ''})`}
            </p>
          </div>
        </div>

        {/* Right Action: Refresh button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={onRefresh}
            disabled={isLoading}
            title="Refresh and discover top 10 competitors"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            <span>{isLoading ? 'Discovering...' : 'Refresh Top 10'}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
        padding: '12px 18px',
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-subtle)'
      }}>
        {/* Tier Filter Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: 4 }}>Filter:</span>
          {[
            { id: 'all', label: 'All Tiers' },
            { id: 'direct', label: 'Direct Rivals' },
            { id: 'indirect', label: 'Indirect Rivals' },
            { id: 'adjacent', label: 'Adjacent Markets' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTier(tab.id)}
              style={{
                background: filterTier === tab.id ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.05)',
                color: filterTier === tab.id ? '#ffffff' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: 'var(--radius-full)',
                padding: '4px 12px',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'rgba(0, 0, 0, 0.25)',
          padding: '6px 12px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          width: 240
        }}>
          <Search size={14} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search company or domain..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: '0.8rem',
              width: '100%'
            }}
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading && candidates.length === 0 && (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <RefreshCw size={36} color="var(--accent-primary)" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>
            Discovering Top 10 Commercial Competitors...
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: 460, margin: '0 auto' }}>
            Analyzing Product DNA, evaluating direct, indirect, and adjacent market players, and ranking competitive relevance.
          </p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && candidates.length === 0 && (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <ShieldAlert size={42} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>
            No Top 10 Competitors Discovered Yet
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: 460, margin: '0 auto 20px' }}>
            Run the discovery pipeline or click the button below to generate the top 10 market competitors for {productName}.
          </p>
          <button className="btn btn-primary btn-sm" onClick={onRefresh}>
            <Sparkles size={15} />
            <span>Discover Top 10 Competitors Now</span>
          </button>
        </div>
      )}

      {/* Competitors List Grid */}
      {filteredCandidates.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredCandidates.map((comp, idx) => {
            const rank = idx + 1;
            return (
              <div
                key={comp.domain || idx}
                className="glass-panel"
                style={{
                  padding: '18px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 16,
                  transition: 'transform 0.2s ease, border-color 0.2s ease'
                }}
              >
                {/* Left: Rank, Name, Domain, Tier */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: '1 1 340px' }}>
                  {/* Rank Badge */}
                  <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: 'var(--radius-full)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.85rem',
                    flexShrink: 0,
                    boxShadow: rank <= 3 ? '0 0 12px rgba(245, 158, 11, 0.35)' : 'none',
                    ...getRankBadgeStyle(rank)
                  }}>
                    #{rank}
                  </div>

                  {/* Company Info */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                        {comp.company_name}
                      </h3>
                      {getTierBadge(comp.tier)}
                      {comp.source && (
                        <span style={{
                          fontSize: '0.65rem',
                          color: 'var(--text-dim)',
                          background: 'rgba(255, 255, 255, 0.04)',
                          padding: '2px 6px',
                          borderRadius: 4
                        }}>
                          {comp.source}
                        </span>
                      )}
                    </div>

                    {/* Domain link */}
                    <a
                      href={`https://${comp.domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--accent-cyan)',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        marginTop: 3
                      }}
                    >
                      <Globe size={12} />
                      <span>{comp.domain}</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                </div>

                {/* Middle: Fit Score & Reason */}
                <div style={{ flex: '2 1 380px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Competitive Overlap:</span>
                    <strong style={{ fontSize: '0.85rem', color: comp.fit_score >= 90 ? '#10b981' : comp.fit_score >= 80 ? '#38bdf8' : '#fbbf24' }}>
                      {comp.fit_score}%
                    </strong>
                    {/* Visual fit score progress bar */}
                    <div style={{
                      flex: 1,
                      height: 5,
                      background: 'rgba(255, 255, 255, 0.08)',
                      borderRadius: 10,
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${Math.min(comp.fit_score, 100)}%`,
                        height: '100%',
                        background: comp.fit_score >= 90 ? 'var(--accent-emerald)' : comp.fit_score >= 80 ? 'var(--accent-cyan)' : 'var(--accent-amber)',
                        borderRadius: 10
                      }} />
                    </div>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                    {comp.reason}
                  </p>
                </div>

                {/* Right: Quick Action Button */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onAnalyzeCompetitor(comp.domain)}
                    title={`Generate 1-on-1 battlecard for ${comp.company_name}`}
                    style={{ fontSize: '0.75rem', padding: '7px 12px' }}
                  >
                    <Zap size={13} color="#38bdf8" />
                    <span>Analyze Battlecard</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
