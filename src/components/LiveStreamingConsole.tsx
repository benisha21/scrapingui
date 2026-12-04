import React from 'react';
import { 
  Terminal, 
  CheckCircle2, 
  Loader2, 
  XCircle, 
  Sparkles, 
  Search, 
  Globe, 
  ShieldAlert 
} from 'lucide-react';
import type { StreamEvent } from '../types/api';

interface LiveStreamingConsoleProps {
  events: StreamEvent[];
  currentStep: number; // 1 to 4
  statusText: string;
  isStreaming: boolean;
  onCancel: () => void;
}

export const LiveStreamingConsole: React.FC<LiveStreamingConsoleProps> = ({
  events,
  currentStep,
  statusText,
  isStreaming,
  onCancel
}) => {
  const terminalEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  const steps = [
    { num: 1, title: 'Product DNA', desc: 'Deconstruct Soul & ICP', icon: Sparkles },
    { num: 2, title: 'Multi-Method Discovery', desc: 'SERP + G2 + Gemini Grounding', icon: Search },
    { num: 3, title: '3-Page Deep Scrape', desc: 'Homepage, /pricing, /features', icon: Globe },
    { num: 4, title: 'Battlecard Synthesis', desc: 'Positioning, Pricing & SDR hooks', icon: ShieldAlert }
  ];

  return (
    <div className="glass-panel" style={{ padding: '24px', marginBottom: 28 }}>
      {/* Title & Cancel */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: isStreaming ? '#38bdf8' : '#10b981',
            boxShadow: isStreaming ? '0 0 12px #38bdf8' : '0 0 8px #10b981'
          }} className={isStreaming ? 'pulse-glow' : ''} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
            {isStreaming ? 'Autonomous Pipeline Live Stream (SSE)' : 'Analysis Pipeline Completed'}
          </h3>
          <span className="badge badge-purple" style={{ fontSize: '0.7rem' }}>
            {statusText}
          </span>
        </div>

        {isStreaming && (
          <button 
            type="button" 
            className="btn btn-secondary btn-sm"
            onClick={onCancel}
            style={{ color: '#fda4af' }}
          >
            <XCircle size={15} />
            <span>Cancel Run</span>
          </button>
        )}
      </div>

      {/* 4-Step Visual Stepper */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 12,
        marginBottom: 20
      }}>
        {steps.map((s) => {
          const Icon = s.icon;
          const isDone = currentStep > s.num || (!isStreaming && currentStep >= 4);
          const isCurrent = isStreaming && currentStep === s.num;

          return (
            <div
              key={s.num}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                background: isCurrent 
                  ? 'rgba(99, 102, 241, 0.12)' 
                  : isDone 
                  ? 'rgba(16, 185, 129, 0.08)' 
                  : 'rgba(255, 255, 255, 0.02)',
                border: isCurrent 
                  ? '1px solid rgba(99, 102, 241, 0.5)' 
                  : isDone 
                  ? '1px solid rgba(16, 185, 129, 0.3)' 
                  : '1px solid var(--border-subtle)',
                transition: 'all 0.25s ease'
              }}
            >
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isCurrent ? 'var(--grad-primary)' : isDone ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                color: isDone ? '#34d399' : '#ffffff'
              }}>
                {isCurrent ? (
                  <Loader2 size={16} className="pulse-glow" />
                ) : isDone ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <Icon size={16} color="#64748b" />
                )}
              </div>

              <div>
                <div style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: isCurrent ? '#c7d2fe' : isDone ? '#6ee7b7' : 'var(--text-secondary)'
                }}>
                  {s.num}. {s.title}
                </div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                  {s.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Terminal Output */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <Terminal size={14} color="#64748b" />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Live SSE Event Log
          </span>
        </div>
        <div className="terminal-window">
          {events.length === 0 ? (
            <div style={{ color: '#475569', fontStyle: 'italic' }}>
              Waiting for events from /api/v1/competitor-analysis/stream-discovery...
            </div>
          ) : (
            events.map((ev, idx) => {
              const time = new Date().toLocaleTimeString();
              let text = '';
              let badgeClass = 'terminal-info';

              if (ev.event === 'step_start') {
                const stepNum = ev.step ?? ev.data?.step ?? 1;
                const totalSteps = ev.total_steps ?? ev.data?.total_steps ?? 4;
                const desc = ev.message ?? ev.data?.description ?? ev.data?.message ?? 'Processing step...';
                text = `[Step ${stepNum}/${totalSteps}] ${desc}`;
                badgeClass = 'terminal-accent';
              } else if (ev.event === 'dna_extracted') {
                const dna = ev.data || {};
                const name = dna.product_name || 'Product';
                const cat = dna.category || 'General';
                text = `🧬 Extracted DNA for "${name}" (Category: ${cat})`;
                badgeClass = 'terminal-success';
              } else if (ev.event === 'candidates_verified') {
                const count = Array.isArray(ev.data)
                  ? ev.data.length
                  : (ev.data?.count ?? (ev.data?.candidates ? ev.data.candidates.length : 0));
                text = `🔍 Verified ${count} competitor candidate domains`;
                badgeClass = 'terminal-success';
              } else if (ev.event === 'scrape_progress') {
                if (ev.message) {
                  text = `🕷️ ${ev.message}`;
                } else if (ev.data) {
                  text = `🕷️ Scraped competitor ${ev.data.current ?? '?'}/${ev.data.total ?? '?'}: ${ev.data.competitor ?? ''}`;
                } else {
                  text = `🕷️ Scraping competitor page...`;
                }
                badgeClass = 'terminal-info';
              } else if (ev.event === 'complete') {
                const compCount = Array.isArray(ev.data?.competitors)
                  ? ev.data.competitors.length
                  : (ev.data?.competitors_count ?? (Array.isArray(ev.data?.battlecards) ? ev.data.battlecards.length : 0));
                text = `⚔️ Battlecard synthesis complete! Saved ${compCount} competitors to DB.`;
                badgeClass = 'terminal-success';
              } else if (ev.event === 'error') {
                const errMsg = ev.message || ev.data?.error || ev.data?.message || 'Pipeline encountered an error';
                text = `❌ ${errMsg}`;
                badgeClass = 'terminal-error';
              } else {
                text = ev.message || (ev.data ? JSON.stringify(ev.data) : JSON.stringify(ev));
              }

              return (
                <div key={idx} className="terminal-line">
                  <span className="terminal-timestamp">[{time}]</span>
                  <span className={badgeClass}>{text}</span>
                </div>
              );
            })
          )}
          <div ref={terminalEndRef} />
        </div>
      </div>
    </div>
  );
};
