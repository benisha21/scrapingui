import React, { useState } from 'react';
import { 
  Dna, 
  Target, 
  Check, 
  Search, 
  Bookmark, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2,
  Tag
} from 'lucide-react';
import type { ProductDNA } from '../types/api';
import { api } from '../services/api';

interface DnaViewerProps {
  dna: ProductDNA;
  onSoulSaved?: () => void;
}

export const DnaViewer: React.FC<DnaViewerProps> = ({ dna, onSoulSaved }) => {
  const [expanded, setExpanded] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSaveSoul = async () => {
    setIsSaving(true);
    try {
      await api.createSoul({
        name: dna.product_name,
        dna: dna
      });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
      if (onSoulSaved) onSoulSaved();
    } catch (err: any) {
      alert(`Failed to save Soul: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', marginBottom: 28, borderLeft: '4px solid #6366f1' }}>
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 'var(--radius-md)',
            background: 'rgba(99, 102, 241, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Dna size={20} color="#818cf8" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                {dna.product_name || 'Extracted Product DNA'}
              </h3>
              <span className="badge badge-purple">
                {dna.category} &bull; {dna.sub_category}
              </span>
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Deconstructed positioning profile powering discovery and competitor comparison
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleSaveSoul}
            disabled={isSaving}
          >
            {savedMsg ? (
              <>
                <CheckCircle2 size={15} color="#34d399" />
                <span style={{ color: '#34d399' }}>Saved to Souls DB!</span>
              </>
            ) : (
              <>
                <Bookmark size={15} color="#818cf8" />
                <span>Save to Souls Library</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid var(--border-subtle)' }}>
          {/* Core Value Proposition */}
          <div style={{ marginBottom: 18 }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Core Value Proposition
            </span>
            <p style={{ fontSize: '0.95rem', color: '#e2e8f0', marginTop: 4, lineHeight: 1.6 }}>
              {dna.core_value_prop}
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
            marginBottom: 18
          }}>
            {/* Target ICP */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <Target size={16} color="#38bdf8" />
                <strong style={{ fontSize: '0.85rem' }}>Ideal Customer Profile (ICP)</strong>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Roles: </span>
                  {dna.target_icp?.roles?.join(', ') || 'N/A'}
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Industries: </span>
                  {dna.target_icp?.industries?.join(', ') || 'N/A'}
                </div>
                {dna.target_icp?.company_stage && (
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Stage: </span>
                    {dna.target_icp.company_stage}
                  </div>
                )}
              </div>
            </div>

            {/* Differentiators */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <Tag size={16} color="#34d399" />
                <strong style={{ fontSize: '0.85rem' }}>Key Differentiators</strong>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {dna.differentiators?.map((diff, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                    <Check size={14} color="#34d399" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{diff}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Search Queries Generated */}
          {dna.search_queries && dna.search_queries.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <Search size={14} color="#a78bfa" />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  SERP & Directory Discovery Queries
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {dna.search_queries.map((q, i) => (
                  <span
                    key={i}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      background: 'rgba(99, 102, 241, 0.08)',
                      border: '1px solid rgba(99, 102, 241, 0.2)',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      color: '#c7d2fe'
                    }}
                  >
                    "{q}"
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
