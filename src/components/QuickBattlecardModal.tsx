import React, { useState } from 'react';
import { 
  X, 
  Zap, 
  Globe, 
  Loader2, 
  AlertCircle 
} from 'lucide-react';
import type { CompetitorBattlecard, ProductDNA } from '../types/api';
import { api } from '../services/api';

interface QuickBattlecardModalProps {
  initialCompetitorUrl?: string;
  onSuccess: (card: CompetitorBattlecard, dna: ProductDNA) => void;
  onClose: () => void;
}

export const QuickBattlecardModal: React.FC<QuickBattlecardModalProps> = ({
  initialCompetitorUrl = '',
  onSuccess,
  onClose
}) => {
  const [competitorUrl, setCompetitorUrl] = useState(initialCompetitorUrl);
  const [ourSoulText, setOurSoulText] = useState('');
  const [ourWebsiteUrl, setOurWebsiteUrl] = useState('');
  const [clientDomain, setClientDomain] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!competitorUrl.trim()) {
      setError('Please provide a competitor website URL or domain.');
      return;
    }
    if (!ourSoulText.trim() && !ourWebsiteUrl.trim()) {
      setError('Please provide your product description or website URL for comparison.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await api.quickBattlecard({
        competitor_url: competitorUrl,
        soul_text: ourSoulText.trim() || undefined,
        website_url: ourWebsiteUrl.trim() || undefined,
        client_domain: clientDomain.trim() || undefined
      });
      onSuccess(res.competitor, res.dna);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Quick battlecard generation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '28px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 'var(--radius-md)',
              background: 'var(--grad-cyan)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Zap size={20} color="#ffffff" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>1-on-1 Instant Battlecard</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Deep-scrape a single competitor URL and generate a comparative battlecard
              </p>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
              Competitor Website URL or Domain: *
            </label>
            <div style={{ position: 'relative' }}>
              <Globe size={18} color="#64748b" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                className="input-text"
                style={{ paddingLeft: 42 }}
                placeholder="e.g. https://linear.app or mabl.com"
                value={competitorUrl}
                onChange={(e) => setCompetitorUrl(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Your Website URL:
              </label>
              <input
                type="text"
                className="input-text"
                placeholder="https://myproduct.com"
                value={ourWebsiteUrl}
                onChange={(e) => setOurWebsiteUrl(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Your Root Domain (to exclude):
              </label>
              <input
                type="text"
                className="input-text"
                placeholder="e.g. myproduct.com"
                value={clientDomain}
                onChange={(e) => setClientDomain(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
              Your Product Pitch or Value Prop:
            </label>
            <textarea
              className="textarea-custom"
              placeholder="Describe your product so the AI knows what positioning contrasts and feature matrices to emphasize..."
              value={ourSoulText}
              onChange={(e) => setOurSoulText(e.target.value)}
              rows={4}
              disabled={isLoading}
            />
          </div>

          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              color: '#fda4af',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem'
            }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 size={16} className="pulse-glow" />
                  <span>Deep-Scraping & Synthesizing...</span>
                </>
              ) : (
                <>
                  <Zap size={16} />
                  <span>Generate Quick Battlecard</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
