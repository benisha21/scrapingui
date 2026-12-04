import React, { useState, useEffect } from 'react';
import { 
  X, 
  Layers, 
  Trash2, 
  Loader2, 
  Search
} from 'lucide-react';
import type { CompanySoul } from '../types/api';
import { api } from '../services/api';

interface SoulManagerModalProps {
  activeSoul: CompanySoul | null;
  onSelectSoul: (soul: CompanySoul) => void;
  onClose: () => void;
}

export const SoulManagerModal: React.FC<SoulManagerModalProps> = ({
  activeSoul,
  onSelectSoul,
  onClose
}) => {
  const [souls, setSouls] = useState<CompanySoul[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadSouls();
  }, []);

  const loadSouls = async () => {
    setIsLoading(true);
    try {
      const res = await api.listSouls();
      setSouls(res.souls || []);
    } catch (err: any) {
      console.error('Failed to load souls:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, soulId: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this Company Soul and its analyses?')) return;
    setDeletingId(soulId);
    try {
      await api.deleteSoul(soulId);
      setSouls(souls.filter(s => s.id !== soulId));
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredSouls = souls.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.dna?.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
              background: 'rgba(99, 102, 241, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Layers size={20} color="#818cf8" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Company Souls Library</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Persistent product DNA profiles stored in local database
              </p>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', marginBottom: 18 }}>
          <Search size={16} color="#64748b" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="input-text"
            style={{ paddingLeft: 40 }}
            placeholder="Search saved souls by company name or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Souls List */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Loader2 size={32} color="#6366f1" className="pulse-glow" style={{ margin: '0 auto 10px' }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading saved souls...</span>
          </div>
        ) : filteredSouls.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <Layers size={36} color="#475569" style={{ margin: '0 auto 12px' }} />
            <p>No Company Souls found in database.</p>
            <span style={{ fontSize: '0.8rem' }}>Run a discovery or click "Save to Souls Library" to persist your first company soul.</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredSouls.map((soul) => {
              const isActive = activeSoul?.id === soul.id;

              return (
                <div
                  key={soul.id}
                  onClick={() => {
                    onSelectSoul(soul);
                    onClose();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderRadius: 'var(--radius-lg)',
                    background: isActive ? 'rgba(99, 102, 241, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                    border: isActive ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  className="glass-panel"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: isActive ? '#6366f1' : 'transparent',
                      border: isActive ? 'none' : '2px solid #475569'
                    }} />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: '0.95rem', color: '#f8fafc' }}>{soul.name}</strong>
                        {soul.dna?.category && (
                          <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>
                            {soul.dna.category}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {soul.dna?.core_value_prop ? `${soul.dna.core_value_prop.slice(0, 85)}...` : 'No value prop recorded'}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {isActive ? (
                      <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
                        Active Soul
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSoul(soul);
                          onClose();
                        }}
                      >
                        Select
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={(e) => handleDelete(e, soul.id)}
                      disabled={deletingId === soul.id}
                      style={{ color: '#fda4af' }}
                      title="Delete Soul"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
