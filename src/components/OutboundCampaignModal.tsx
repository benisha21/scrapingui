import React, { useState, useEffect } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Calendar, 
  Loader2, 
  Send 
} from 'lucide-react';
import type { CompetitorBattlecard, OutboundCampaignResponse } from '../types/api';
import { api } from '../services/api';

interface OutboundCampaignModalProps {
  competitor: CompetitorBattlecard | null;
  onClose: () => void;
}

export const OutboundCampaignModal: React.FC<OutboundCampaignModalProps> = ({
  competitor,
  onClose
}) => {
  const [campaign, setCampaign] = useState<OutboundCampaignResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (competitor && competitor.id) {
      loadCampaign(competitor.id);
    }
  }, [competitor]);

  const loadCampaign = async (competitorId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.generateOutboundCampaign(competitorId);
      setCampaign(res);
    } catch (err: any) {
      setError(err.message || 'Failed to generate campaign');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, step: number) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(step);
    setTimeout(() => setCopiedStep(null), 2000);
  };

  if (!competitor) return null;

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
              <Send size={20} color="#ffffff" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                SDR Cold Outreach Campaign vs. {competitor.competitor_name}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Targeting prospects using or evaluating {competitor.domain}
              </p>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        {isLoading && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <Loader2 size={36} color="#6366f1" className="pulse-glow" style={{ margin: '0 auto 16px' }} />
            <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Synthesizing 3-Step Outbound Sequence...</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Formulating positioning traps, feature comparisons, and high-converting CTAs
            </p>
          </div>
        )}

        {error && (
          <div style={{ padding: 20, textAlign: 'center' }}>
            <p style={{ color: '#fda4af', marginBottom: 12 }}>{error}</p>
            <button 
              type="button" 
              className="btn btn-secondary btn-sm"
              onClick={() => competitor.id && loadCampaign(competitor.id)}
            >
              Retry Campaign Generation
            </button>
          </div>
        )}

        {campaign && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(255, 255, 255, 0.02)',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Target Persona</span>
                <div style={{ fontWeight: 600, color: '#e2e8f0', fontSize: '0.9rem' }}>{campaign.target_persona}</div>
              </div>
              <span className="badge badge-success">3-Touch Cadence</span>
            </div>

            {campaign.emails.map((email) => {
              const fullEmailText = `Subject Options:\n${email.subject_lines.map(s => `- ${s}`).join('\n')}\n\n${email.body}\n\nCTA: ${email.call_to_action}`;

              return (
                <div
                  key={email.step}
                  style={{
                    background: 'rgba(11, 15, 25, 0.7)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '20px'
                  }}
                >
                  {/* Step header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="badge badge-purple">
                        Step {email.step} &bull; {email.touch_type}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                        <Calendar size={13} />
                        <span>Day {email.delay_days}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleCopy(fullEmailText, email.step)}
                    >
                      {copiedStep === email.step ? (
                        <>
                          <Check size={14} color="#34d399" />
                          <span style={{ color: '#34d399' }}>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} />
                          <span>Copy Step</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Subject lines */}
                  <div style={{ marginBottom: 12 }}>
                    <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                      Subject Line Variations:
                    </span>
                    <ul style={{ listStyle: 'none', marginTop: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {email.subject_lines.map((subj, sIdx) => (
                        <li key={sIdx} style={{ fontSize: '0.85rem', color: '#67e8f9', fontWeight: 500 }}>
                          &bull; {subj}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Email Body */}
                  <div style={{
                    background: 'rgba(0, 0, 0, 0.25)',
                    padding: '14px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.875rem',
                    color: '#e2e8f0',
                    whiteSpace: 'pre-line',
                    lineHeight: 1.6,
                    border: '1px solid rgba(255, 255, 255, 0.04)'
                  }}>
                    {email.body}
                  </div>

                  {/* CTA */}
                  <div style={{ marginTop: 10, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <strong>Call To Action: </strong>
                    <span style={{ color: '#c7d2fe' }}>{email.call_to_action}</span>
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
