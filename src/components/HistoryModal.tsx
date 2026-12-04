import React, { useState, useEffect } from 'react';
import { 
  X, 
  History, 
  Trash2, 
  Calendar, 
  Users, 
  Loader2,
  FolderOpen
} from 'lucide-react';
import type { AnalysisRecord, ProductDNA, CompetitorBattlecard } from '../types/api';
import { api } from '../services/api';

interface HistoryModalProps {
  onLoadRun: (dna: ProductDNA, battlecards: CompetitorBattlecard[], productName: string) => void;
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  onLoadRun,
  onClose
}) => {
  const [historyList, setHistoryList] = useState<AnalysisRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const res = await api.getHistory();
      setHistoryList(res.analyses || []);
    } catch (err: any) {
      console.error('Failed to load history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectRun = async (record: AnalysisRecord) => {
    setLoadingId(record.id);
    try {
      const res = await api.getAnalysisHistory(record.id);
      onLoadRun(res.dna, res.battlecards, record.product_name);
      onClose();
    } catch (err: any) {
      alert(`Failed to load analysis: ${err.message}`);
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (e: React.MouseEvent, analysisId: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this analysis run?')) return;
    try {
      await api.deleteAnalysisHistory(analysisId);
      setHistoryList(historyList.filter(h => h.id !== analysisId));
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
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
              background: 'rgba(255, 255, 255, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <History size={20} color="#f8fafc" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Analysis History</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Previously executed discovery runs stored in your local database
              </p>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* List */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Loader2 size={32} color="#6366f1" className="pulse-glow" style={{ margin: '0 auto 10px' }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading past runs...</span>
          </div>
        ) : historyList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <FolderOpen size={36} color="#475569" style={{ margin: '0 auto 12px' }} />
            <p>No historical analysis runs found.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {historyList.map((record) => (
              <div
                key={record.id}
                onClick={() => handleSelectRun(record)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                className="glass-panel"
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: '1rem', color: '#f8fafc' }}>{record.product_name}</strong>
                    <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>
                      {record.category}
                    </span>
                    <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>
                      {record.competitor_count} Competitors
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6, fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={13} />
                      <span>{new Date(record.created_at).toLocaleString()}</span>
                    </div>
                    {record.competitors && record.competitors.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Users size={13} />
                        <span>{record.competitors.join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={loadingId === record.id}
                  >
                    {loadingId === record.id ? 'Loading...' : 'Load Battlecards'}
                  </button>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={(e) => handleDelete(e, record.id)}
                    style={{ color: '#fda4af' }}
                    title="Delete Run"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
