import React, { useState } from 'react';
import { 
  X, 
  Globe, 
  Sparkles, 
  Loader2, 
  AlertCircle
} from 'lucide-react';
import type { CompetitorBattlecard, ProductDNA } from '../types/api';
import { api } from '../services/api';

interface CustomCompetitorsModalProps {
  dna: ProductDNA | null;
  onSuccess: (battlecards: CompetitorBattlecard[], dna: ProductDNA) => void;
  onClose: () => void;
}

export const CustomCompetitorsModal: React.FC<CustomCompetitorsModalProps> = ({
  dna,
  onSuccess,
  onClose
}) => {
  const [domainsText, setDomainsText] = useState('cypress.io\nmabl.com');
  const [soulText, setSoulText] = useState('');
  const [clientDomain, setClientDomain] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const domains = domainsText
      .split('\n')
      .map(d => d.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, ''))
      .filter(d => d.length > 0);

    if (domains.length === 0) {
      setError('Please provide at least one competitor domain.');
      return;
    }
    if (!dna && !soulText.trim()) {
      setError('Please provide your product pitch text or load a product DNA first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await api.analyzeCustomCompetitors({
        dna: dna || undefined,
        soul_text: !dna ? soulText.trim() : undefined,
        competitor_domains: domains,
        client_domain: clientDomain.trim() || undefined
      });
      onSuccess(res.competitors, res.dna);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Custom competitor analysis failed.');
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
              background: 'var(--grad-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Globe size={20} color="#ffffff" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Analyze Custom Competitor Domains</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Target specific rivals with autonomous 3-page deep scraping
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
              Competitor Domains (one per line): *
            </label>
            <textarea
              className="textarea-custom"
              value={domainsText}
              onChange={(e) => setDomainsText(e.target.value)}
              placeholder="cypress.io&#10;mabl.com&#10;testrigor.com"
              rows={4}
              disabled={isLoading}
              required
            />
          </div>

          {!dna && (
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Your Product Soul / Description:
              </label>
              <textarea
                className="textarea-custom"
                value={soulText}
                onChange={(e) => setSoulText(e.target.value)}
                placeholder="Describe your product so the battlecards can contrast against it..."
                rows={3}
                disabled={isLoading}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
              Your Client Domain (to exclude):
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
                  <span>Deep-Scraping Domains...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Analyze Domains</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
