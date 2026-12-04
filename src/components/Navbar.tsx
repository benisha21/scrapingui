import React from 'react';
import { 
  Sparkles, 
  Database, 
  Cpu, 
  History, 
  Layers, 
  Zap, 
  Globe,
  PlusCircle,
  Trophy,
  MessageSquare,
  TrendingUp
} from 'lucide-react';
import type { HealthStatus, CompanySoul } from '../types/api';

interface NavbarProps {
  health: HealthStatus | null;
  activeSoul: CompanySoul | null;
  onOpenSouls: () => void;
  onOpenHistory: () => void;
  onOpenQuickCard: () => void;
  onOpenCustomCompetitors: () => void;
  onOpenTop10?: () => void;
  onOpenReddit?: () => void;
  onOpenOpportunity?: () => void;
  onRefreshHealth?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  health,
  activeSoul,
  onOpenSouls,
  onOpenHistory,
  onOpenQuickCard,
  onOpenCustomCompetitors,
  onOpenTop10,
  onOpenReddit,
  onOpenOpportunity,
  onRefreshHealth
}) => {
  return (
    <header style={{
      borderBottom: '1px solid var(--border-subtle)',
      background: 'rgba(6, 8, 14, 0.75)',
      backdropFilter: 'blur(16px)',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      padding: '14px 28px'
    }}>
      <div style={{
        maxWidth: 1400,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 'var(--radius-md)',
            background: 'var(--grad-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.45)'
          }}>
            <Sparkles size={22} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                COMPETITOR<span className="gradient-text">.AI</span>
              </span>
              <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>
                v{health?.version || '1.0.0'}
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Soul-Driven Autonomous Competitor Discovery & Battlecards
            </p>
          </div>
        </div>

        {/* Center: Active Soul Tag */}
        {activeSoul && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            background: 'rgba(99, 102, 241, 0.08)',
            border: '1px solid rgba(99, 102, 241, 0.25)',
            borderRadius: 'var(--radius-full)'
          }}>
            <Layers size={15} color="#818cf8" />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Active Soul:</span>
            <strong style={{ fontSize: '0.85rem', color: '#c7d2fe' }}>{activeSoul.name}</strong>
          </div>
        )}

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Lead Need & Opportunity Match */}
          {onOpenOpportunity && (
            <button 
              className="btn btn-secondary btn-sm"
              onClick={onOpenOpportunity}
              title="Upload target company list & detect active needs on Reddit/LinkedIn"
              style={{ 
                borderColor: 'rgba(245, 158, 11, 0.45)', 
                background: 'rgba(245, 158, 11, 0.12)',
                color: '#f59e0b'
              }}
            >
              <TrendingUp size={15} color="#f59e0b" />
              <span>Target Need Match (Excel)</span>
            </button>
          )}

          {/* Quick Actions */}
          {onOpenReddit && (
            <button 
              className="btn btn-secondary btn-sm"
              onClick={onOpenReddit}
              title="Crawl & benchmark Reddit community intelligence"
              style={{ 
                borderColor: 'rgba(255, 69, 0, 0.45)', 
                background: 'rgba(255, 69, 0, 0.12)',
                color: '#ff6e40'
              }}
            >
              <MessageSquare size={15} color="#ff4500" />
              <span>Reddit Intelligence</span>
            </button>
          )}

          {onOpenTop10 && (
            <button 
              className="btn btn-secondary btn-sm"
              onClick={onOpenTop10}
              title="View Top 10 Market Competitors Landscape"
              style={{ borderColor: 'rgba(245, 158, 11, 0.35)', background: 'rgba(245, 158, 11, 0.08)' }}
            >
              <Trophy size={15} color="#f59e0b" />
              <span>Top 10 Rivals</span>
            </button>
          )}

          <button 
            className="btn btn-secondary btn-sm"
            onClick={onOpenQuickCard}
            title="Analyze single competitor URL directly"
          >
            <Zap size={15} color="#38bdf8" />
            <span>1-on-1 Battlecard</span>
          </button>

          <button 
            className="btn btn-secondary btn-sm"
            onClick={onOpenCustomCompetitors}
            title="Deep scrape and analyze specific custom competitor domains"
          >
            <Globe size={15} color="#a78bfa" />
            <span>Custom Domains</span>
          </button>

          <button 
            className="btn btn-secondary btn-sm"
            onClick={onOpenSouls}
            title="Switch or create company souls"
          >
            <PlusCircle size={15} color="#34d399" />
            <span>Souls Library</span>
          </button>

          <button 
            className="btn btn-secondary btn-sm"
            onClick={onOpenHistory}
            title="Browse past discovery runs"
          >
            <History size={15} />
            <span>History</span>
          </button>

          {/* System Status Pill */}
          <div 
            onClick={onRefreshHealth}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 12px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: `1px solid ${health?.status === 'ok' ? 'var(--border-subtle)' : 'rgba(244, 63, 94, 0.4)'}`,
              borderRadius: 'var(--radius-md)',
              fontSize: '0.75rem',
              marginLeft: 4,
              cursor: onRefreshHealth ? 'pointer' : 'default'
            }}
            title={health?.status === 'ok' ? 'Backend Ready (Click to refresh)' : 'Backend Disconnected (Click to retry reconnecting)'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Cpu size={14} color="#a78bfa" />
              <span style={{ color: 'var(--text-secondary)' }}>
                {health?.ai_provider || 'AI: Loading...'}
              </span>
            </div>
            <span style={{ color: 'var(--border-subtle)' }}>|</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Database size={13} color="#38bdf8" />
              <span style={{ color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                {health?.database || 'SQLite'}
              </span>
            </div>
            <div 
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: health?.status === 'ok' ? '#10b981' : '#f43f5e',
                boxShadow: health?.status === 'ok' ? '0 0 8px #10b981' : '0 0 8px #f43f5e'
              }}
              title={health?.status === 'ok' ? 'Backend Ready' : 'Backend Disconnected'}
            />
          </div>
        </div>
      </div>
    </header>
  );
};
