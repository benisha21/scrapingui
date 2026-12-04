import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ExternalLink, 
  Check, 
  X, 
  DollarSign, 
  Mail, 
  FileSpreadsheet, 
  FileText,
  Flame,
  Award,
  Zap
} from 'lucide-react';
import type { CompetitorBattlecard, ProductDNA } from '../types/api';
import { api } from '../services/api';

interface BattlecardHubProps {
  battlecards: CompetitorBattlecard[];
  dna: ProductDNA | null;
  productName: string;
  onOpenOutboundModal: (competitor: CompetitorBattlecard) => void;
}

export const BattlecardHub: React.FC<BattlecardHubProps> = ({
  battlecards,
  dna,
  productName,
  onOpenOutboundModal
}) => {
  const [filterTier, setFilterTier] = useState<string>('all');
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const filteredCards = battlecards.filter((card) => {
    if (filterTier === 'all') return true;
    return card.tier?.toLowerCase() === filterTier.toLowerCase();
  });

  const handleExportMarkdown = async () => {
    setIsExporting('md');
    try {
      await api.downloadMarkdownExport({
        product_name: productName || dna?.product_name || 'My Product',
        dna: dna || undefined,
        battlecards
      });
    } catch (err: any) {
      alert(`Export failed: ${err.message}`);
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportCSV = async () => {
    setIsExporting('csv');
    try {
      await api.downloadCSVExport({
        product_name: productName || dna?.product_name || 'My Product',
        dna: dna || undefined,
        battlecards
      });
    } catch (err: any) {
      alert(`Export failed: ${err.message}`);
    } finally {
      setIsExporting(null);
    }
  };

  const getTierBadge = (tier: string) => {
    const t = tier.toLowerCase();
    if (t === 'direct') return <span className="badge badge-direct">Direct Rival</span>;
    if (t === 'indirect') return <span className="badge badge-indirect">Indirect Rival</span>;
    return <span className="badge badge-adjacent">Adjacent Market</span>;
  };

  if (battlecards.length === 0) {
    return null;
  }

  return (
    <div style={{ marginTop: 10 }}>
      {/* Hub Controls Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 24
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 'var(--radius-md)',
            background: 'rgba(244, 63, 94, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <ShieldAlert size={20} color="#f43f5e" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
              Competitive Battlecards ({filteredCards.length} of {battlecards.length})
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Deep scraped comparisons, positioning advantages, and outbound hooks
            </p>
          </div>
        </div>

        {/* Actions: Filter & Exports */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          {/* Tier Filters */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: 3
          }}>
            <button
              type="button"
              className={`btn btn-sm ${filterTier === 'all' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilterTier('all')}
            >
              All ({battlecards.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterTier === 'direct' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilterTier('direct')}
            >
              Direct
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterTier === 'indirect' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilterTier('indirect')}
            >
              Indirect
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterTier === 'adjacent' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilterTier('adjacent')}
            >
              Adjacent
            </button>
          </div>

          {/* Export Buttons */}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportMarkdown}
            disabled={isExporting !== null}
            title="Download Executive Markdown Report"
          >
            <FileText size={15} color="#38bdf8" />
            <span>{isExporting === 'md' ? 'Exporting...' : 'Export .MD'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportCSV}
            disabled={isExporting !== null}
            title="Download CSV Spreadsheet"
          >
            <FileSpreadsheet size={15} color="#34d399" />
            <span>{isExporting === 'csv' ? 'Exporting...' : 'Export .CSV'}</span>
          </button>
        </div>
      </div>

      {/* Battlecards Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {filteredCards.map((card, idx) => (
          <div key={card.id || idx} className="glass-panel" style={{ padding: '24px', position: 'relative' }}>
            {/* Top Bar: Name, Domain, Tier, Fit Score */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              paddingBottom: 16,
              borderBottom: '1px solid var(--border-subtle)',
              marginBottom: 20
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <h4 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                  {card.competitor_name}
                </h4>
                <a
                  href={`https://${card.domain}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.825rem',
                    color: '#60a5fa',
                    textDecoration: 'none'
                  }}
                >
                  <span>{card.domain}</span>
                  <ExternalLink size={12} />
                </a>
                {getTierBadge(card.tier)}
              </div>

              {/* Fit Score & Outbound Trigger */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-full)',
                  background: 'rgba(99, 102, 241, 0.1)',
                  border: '1px solid rgba(99, 102, 241, 0.3)'
                }}>
                  <Flame size={15} color="#818cf8" />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Fit Score:</span>
                  <strong style={{ fontSize: '0.85rem', color: '#c7d2fe' }}>{card.fit_score}%</strong>
                </div>

                <button
                  type="button"
                  className="btn btn-outline-cyan btn-sm"
                  onClick={() => onOpenOutboundModal(card)}
                >
                  <Mail size={15} />
                  <span>Generate SDR Outbound Sequence</span>
                </button>
              </div>
            </div>

            {/* Positioning Breakdown */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 16,
              marginBottom: 20
            }}>
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)'
              }}>
                <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  Their Observed Tagline / Pitch
                </span>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 4, fontStyle: 'italic' }}>
                  "{card.positioning_contrast?.their_tagline || 'N/A'}"
                </p>
              </div>

              <div style={{
                background: 'rgba(99, 102, 241, 0.06)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(99, 102, 241, 0.25)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Award size={15} color="#818cf8" />
                  <span style={{ fontSize: '0.725rem', color: '#c7d2fe', textTransform: 'uppercase', fontWeight: 600 }}>
                    Our Positioning Advantage
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', color: '#ffffff', marginTop: 4, fontWeight: 500 }}>
                  {card.positioning_contrast?.our_advantage || 'N/A'}
                </p>
              </div>

              {card.positioning_contrast?.positioning_gap && (
                <div style={{
                  background: 'rgba(245, 158, 11, 0.06)',
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(245, 158, 11, 0.25)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Zap size={15} color="#f59e0b" />
                    <span style={{ fontSize: '0.725rem', color: '#fcd34d', textTransform: 'uppercase', fontWeight: 600 }}>
                      Exploitable Positioning Gap
                    </span>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: '#fef3c7', marginTop: 4 }}>
                    {card.positioning_contrast.positioning_gap}
                  </p>
                </div>
              )}
            </div>

            {/* Feature Matrix Table */}
            {card.feature_matrix && card.feature_matrix.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: 8 }}>
                  Feature Capability Matrix
                </span>
                <div style={{
                  overflowX: 'auto',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(0, 0, 0, 0.2)'
                }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ background: 'rgba(255, 255, 255, 0.04)', borderBottom: '1px solid var(--border-subtle)' }}>
                        <th style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--text-secondary)' }}>Feature Capability</th>
                        <th style={{ padding: '10px 14px', fontWeight: 600, color: '#f87171', width: 110, textAlign: 'center' }}>{card.competitor_name}</th>
                        <th style={{ padding: '10px 14px', fontWeight: 600, color: '#4ade80', width: 110, textAlign: 'center' }}>Us</th>
                        <th style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--text-secondary)' }}>Strategic Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {card.feature_matrix.map((row, rIdx) => (
                        <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                          <td style={{ padding: '10px 14px', fontWeight: 500, color: '#f1f5f9' }}>{row.feature}</td>
                          <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                            {row.them ? <Check size={16} color="#f87171" style={{ margin: '0 auto' }} /> : <X size={16} color="#64748b" style={{ margin: '0 auto' }} />}
                          </td>
                          <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                            {row.us ? <Check size={16} color="#4ade80" style={{ margin: '0 auto' }} /> : <X size={16} color="#64748b" style={{ margin: '0 auto' }} />}
                          </td>
                          <td style={{ padding: '10px 14px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{row.note || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Pricing Model & Weaknesses Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 16
            }}>
              {/* Pricing Comparison */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <DollarSign size={16} color="#34d399" />
                  <strong style={{ fontSize: '0.85rem' }}>Pricing Structure Contrast</strong>
                </div>
                <div style={{ fontSize: '0.825rem', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Their Pricing: </span>
                    <span style={{ color: '#f87171' }}>{card.pricing_comparison?.their_model || 'N/A'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Our Model: </span>
                    <span style={{ color: '#4ade80' }}>{card.pricing_comparison?.our_model || 'N/A'}</span>
                  </div>
                  <div style={{
                    marginTop: 4,
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(16, 185, 129, 0.08)',
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                    color: '#6ee7b7'
                  }}>
                    <strong>Advantage: </strong>{card.pricing_comparison?.our_advantage || 'N/A'}
                  </div>
                </div>
              </div>

              {/* Exploitable Weaknesses */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <ShieldAlert size={16} color="#f43f5e" />
                  <strong style={{ fontSize: '0.85rem' }}>Exploitable Weaknesses</strong>
                </div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                  {card.exploitable_weaknesses?.map((w, wIdx) => (
                    <li key={wIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                      <span style={{ color: '#f43f5e', fontWeight: 'bold' }}>&bull;</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Sales Battlecard Hooks */}
            {card.gtmer_sales_battlecard_hooks && card.gtmer_sales_battlecard_hooks.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  Sales & SDR Cold Outreach Hooks
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  {card.gtmer_sales_battlecard_hooks.map((hook, hIdx) => (
                    <div
                      key={hIdx}
                      style={{
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'rgba(99, 102, 241, 0.08)',
                        border: '1px solid rgba(99, 102, 241, 0.25)',
                        fontSize: '0.8rem',
                        color: '#c7d2fe',
                        flex: '1 1 calc(50% - 8px)'
                      }}
                    >
                      "{hook}"
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
