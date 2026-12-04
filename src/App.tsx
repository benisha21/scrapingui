import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { SoulInputSection } from './components/SoulInputSection';
import { LiveStreamingConsole } from './components/LiveStreamingConsole';
import { DnaViewer } from './components/DnaViewer';
import { BattlecardHub } from './components/BattlecardHub';
import { OutboundCampaignModal } from './components/OutboundCampaignModal';
import { SoulManagerModal } from './components/SoulManagerModal';
import { HistoryModal } from './components/HistoryModal';
import { QuickBattlecardModal } from './components/QuickBattlecardModal';
import { CustomCompetitorsModal } from './components/CustomCompetitorsModal';
import { Top10CompetitorsTab } from './components/Top10CompetitorsTab';
import { RedditCrawlerModal } from './components/RedditCrawlerModal';
import { OpportunityModal } from './components/OpportunityModal';
import { LeadFitPipeline } from './components/LeadFitPipeline';
import { Trophy, Zap, Target } from 'lucide-react';

import type { 
  HealthStatus, 
  CompanySoul, 
  ProductDNA, 
  CompetitorBattlecard, 
  CompetitorCandidate,
  StreamEvent 
} from './types/api';
import { api } from './services/api';

export const App: React.FC = () => {
  // System State
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [activeSoul, setActiveSoul] = useState<CompanySoul | null>(null);

  // Analysis State
  const [dna, setDna] = useState<ProductDNA | null>(null);
  const [battlecards, setBattlecards] = useState<CompetitorBattlecard[]>([]);
  const [productName, setProductName] = useState<string>('My Product');

  // Workspace Mode & Tabs State
  const [workspaceMode, setWorkspaceMode] = useState<'lead_fit' | 'competitors'>('lead_fit');
  const [activeTab, setActiveTab] = useState<'battlecards' | 'top10'>('battlecards');
  const [top10Candidates, setTop10Candidates] = useState<CompetitorCandidate[]>([]);
  const [isLoadingTop10, setIsLoadingTop10] = useState<boolean>(false);
  const [quickCompetitorDomain, setQuickCompetitorDomain] = useState<string>('');

  // Streaming State
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [streamEvents, setStreamEvents] = useState<StreamEvent[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('Idle');
  const abortControllerRef = useRef<AbortController | null>(null);

  // Modals
  const [isSoulsOpen, setIsSoulsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isQuickCardOpen, setIsQuickCardOpen] = useState(false);
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [isRedditOpen, setIsRedditOpen] = useState(false);
  const [isOpportunityOpen, setIsOpportunityOpen] = useState(false);
  const [outboundCompetitor, setOutboundCompetitor] = useState<CompetitorBattlecard | null>(null);

  // Load Health & Souls on mount + background polling to auto-reconnect
  useEffect(() => {
    loadHealth();
    loadLatestSoul();

    const interval = setInterval(() => {
      loadHealth();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const loadHealth = async () => {
    try {
      const data = await api.getHealth();
      setHealth(data);
    } catch (err) {
      console.warn('Backend currently unreachable on port 8010:', err);
      setHealth(null);
    }
  };

  const loadLatestSoul = async () => {
    try {
      const res = await api.listSouls();
      if (res.souls && res.souls.length > 0) {
        setActiveSoul(res.souls[0]);
        if (res.souls[0].dna) {
          setDna(res.souls[0].dna);
          setProductName(res.souls[0].name);
        }
      }
    } catch (err) {
      console.warn('Could not load souls:', err);
    }
  };

  const handleStartDiscovery = async (params: {
    soulId?: string;
    soulText?: string;
    websiteUrl?: string;
    clientDomain?: string;
    maxCompetitors: number;
    useStreaming: boolean;
  }) => {
    setStreamEvents([]);
    setCurrentStep(1);
    setStatusText('Starting pipeline...');
    setIsStreaming(true);

    if (params.useStreaming) {
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      await api.streamDiscovery(
        {
          soul_id: params.soulId,
          soul_text: params.soulText,
          website_url: params.websiteUrl,
          client_domain: params.clientDomain,
          max_competitors: params.maxCompetitors
        },
        (event: StreamEvent) => {
          setStreamEvents((prev) => [...prev, event]);

          if (event.event === 'step_start') {
            setCurrentStep(event.step ?? event.data?.step ?? 1);
            setStatusText(event.message ?? event.data?.description ?? 'Processing...');
          } else if (event.event === 'dna_extracted') {
            const extractedDna = event.data || (event as any).dna;
            if (extractedDna) {
              setDna(extractedDna);
              if (extractedDna.product_name) {
                setProductName(extractedDna.product_name);
              }
            }
            if (event.message) setStatusText(event.message);
          } else if (event.event === 'candidates_verified') {
            const list = event.data || (event as any).candidates;
            if (Array.isArray(list) && list.length > 0) {
              setTop10Candidates(list);
            }
            if (event.message) setStatusText(event.message);
          } else if (event.event === 'scrape_progress') {
            if (event.message) setStatusText(event.message);
          } else if (event.event === 'complete') {
            const rawBattlecards = event.data?.competitors || event.data?.battlecards || [];
            setBattlecards(rawBattlecards);
            if (event.data?.dna) {
              setDna(event.data.dna);
              if (event.data.dna.product_name) {
                setProductName(event.data.dna.product_name);
              }
            }
            setStatusText('Complete');
            setCurrentStep(4);
            setIsStreaming(false);
          } else if (event.event === 'error') {
            const errMsg = event.message || event.data?.error || event.data?.message || 'Discovery failed';
            console.error('SSE Stream reported error:', errMsg);
            alert(`Discovery Stream Error: ${errMsg}`);
            setStatusText('Error');
            setIsStreaming(false);
          }
        },
        (err: Error) => {
          console.error('SSE Stream error:', err);
          alert(`Discovery Stream Failed: ${err.message}`);
          setIsStreaming(false);
          setStatusText('Error');
        },
        () => {
          setIsStreaming(false);
        },
        abortController.signal
      );
    } else {
      // Synchronous Auto Discover
      try {
        const res = await api.autoDiscover({
          soul_id: params.soulId,
          soul_text: params.soulText,
          website_url: params.websiteUrl,
          client_domain: params.clientDomain,
          max_competitors: params.maxCompetitors
        });
        setDna(res.dna);
        setBattlecards(res.competitors);
        setProductName(res.dna.product_name || 'My Product');
        setCurrentStep(4);
        setStatusText('Complete');
      } catch (err: any) {
        alert(`Discovery Failed: ${err.message}`);
        setStatusText('Error');
      } finally {
        setIsStreaming(false);
      }
    }
  };

  const handleCancelStream = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setStatusText('Cancelled');
  };

  const handleDnaExtracted = (extractedDna: ProductDNA, soulName?: string) => {
    setDna(extractedDna);
    if (soulName) setProductName(soulName);
    else if (extractedDna.product_name) setProductName(extractedDna.product_name);
  };

  const handleSelectSoul = (soul: CompanySoul) => {
    setActiveSoul(soul);
    if (soul.dna) {
      setDna(soul.dna);
      setProductName(soul.name);
    }
  };

  const handleFetchTop10 = async () => {
    setIsLoadingTop10(true);
    try {
      const res = await api.getTop10Competitors({
        dna: dna || undefined,
        website_url: activeSoul?.website_url,
        soul_id: activeSoul?.id,
        limit: 10
      });
      if (res.competitors && res.competitors.length > 0) {
        setTop10Candidates(res.competitors);
        if (!dna && res.product_name) {
          setProductName(res.product_name);
        }
      }
    } catch (err: any) {
      alert(`Failed to discover top 10 competitors: ${err.message}`);
    } finally {
      setIsLoadingTop10(false);
    }
  };

  return (
    <div className="app-container">
      {/* Top Navigation */}
      <Navbar
        health={health}
        activeSoul={activeSoul}
        onOpenSouls={() => setIsSoulsOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenReddit={() => setIsRedditOpen(true)}
        onOpenQuickCard={() => {
          setQuickCompetitorDomain('');
          setIsQuickCardOpen(true);
        }}
        onOpenCustomCompetitors={() => setIsCustomOpen(true)}
        onOpenOpportunity={() => setWorkspaceMode('lead_fit')}
        onOpenTop10={() => {
          setWorkspaceMode('competitors');
          setActiveTab('top10');
          if (top10Candidates.length === 0) {
            handleFetchTop10();
          }
        }}
        onRefreshHealth={() => {
          loadHealth();
          loadLatestSoul();
        }}
      />

      {/* Main Workspace */}
      <main className="main-content">
        {/* Top Mode Switcher so UI stays clean and distraction-free */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 20,
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            onClick={() => setWorkspaceMode('lead_fit')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.88rem',
              fontWeight: 700,
              cursor: 'pointer',
              border:
                workspaceMode === 'lead_fit'
                  ? '1px solid rgba(99, 102, 241, 0.5)'
                  : '1px solid var(--border-subtle)',
              background:
                workspaceMode === 'lead_fit'
                  ? 'rgba(99, 102, 241, 0.16)'
                  : 'rgba(255, 255, 255, 0.03)',
              color: workspaceMode === 'lead_fit' ? '#c7d2fe' : 'var(--text-secondary)',
            }}
          >
            <Target size={16} color={workspaceMode === 'lead_fit' ? '#818cf8' : 'currentColor'} />
            <span>Lead Need & Excel Fit Finder</span>
          </button>

          <button
            type="button"
            onClick={() => setWorkspaceMode('competitors')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.88rem',
              fontWeight: 700,
              cursor: 'pointer',
              border:
                workspaceMode === 'competitors'
                  ? '1px solid rgba(245, 158, 11, 0.45)'
                  : '1px solid var(--border-subtle)',
              background:
                workspaceMode === 'competitors'
                  ? 'rgba(245, 158, 11, 0.14)'
                  : 'rgba(255, 255, 255, 0.03)',
              color: workspaceMode === 'competitors' ? '#fcd34d' : 'var(--text-secondary)',
            }}
          >
            <Zap size={16} color={workspaceMode === 'competitors' ? '#f59e0b' : 'currentColor'} />
            <span>Competitor Discovery & Battlecards</span>
          </button>
        </div>

        {/* Mode 1: Unified 3-Step Lead Need & Fit Match Workflow */}
        {workspaceMode === 'lead_fit' && (
          <LeadFitPipeline
            activeDna={dna}
            onDnaExtracted={handleDnaExtracted}
          />
        )}

        {/* Mode 2: Competitor Discovery & Battlecards */}
        {workspaceMode === 'competitors' && (
          <>
            <SoulInputSection
              onStartDiscovery={handleStartDiscovery}
              onDnaExtracted={handleDnaExtracted}
              activeSoul={activeSoul}
              isLoading={isStreaming}
            />

            {(isStreaming || streamEvents.length > 0) && (
              <LiveStreamingConsole
                events={streamEvents}
                currentStep={currentStep}
                statusText={statusText}
                isStreaming={isStreaming}
                onCancel={handleCancelStream}
              />
            )}

            {dna && (
              <DnaViewer
                dna={dna}
                onSoulSaved={loadLatestSoul}
              />
            )}
          </>
        )}

        {/* Workspace Tab Switcher (Visible in Competitors mode when data is available) */}
        {workspaceMode === 'competitors' && (dna || battlecards.length > 0 || top10Candidates.length > 0) && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 28,
            marginBottom: 20,
            borderBottom: '1px solid var(--border-subtle)',
            paddingBottom: 14
          }}>
            <button
              onClick={() => setActiveTab('battlecards')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                border: activeTab === 'battlecards' ? '1px solid var(--border-bright)' : '1px solid transparent',
                background: activeTab === 'battlecards' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                color: activeTab === 'battlecards' ? '#c7d2fe' : 'var(--text-muted)'
              }}
            >
              <Zap size={16} color={activeTab === 'battlecards' ? '#818cf8' : 'currentColor'} />
              <span>Deep Battlecards</span>
              {battlecards.length > 0 && (
                <span className="badge badge-purple" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                  {battlecards.length}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setActiveTab('top10');
                if (top10Candidates.length === 0) {
                  handleFetchTop10();
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                border: activeTab === 'top10' ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid transparent',
                background: activeTab === 'top10' ? 'rgba(245, 158, 11, 0.12)' : 'transparent',
                color: activeTab === 'top10' ? '#fcd34d' : 'var(--text-muted)'
              }}
            >
              <Trophy size={16} color={activeTab === 'top10' ? '#f59e0b' : 'currentColor'} />
              <span>Top 10 Companies</span>
              <span className="badge badge-indirect" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                {top10Candidates.length > 0 ? top10Candidates.length : '10'}
              </span>
            </button>
          </div>
        )}

        {/* Tab 1: Deep Battlecards & SDR Hub */}
        {workspaceMode === 'competitors' && activeTab === 'battlecards' && (
          <BattlecardHub
            battlecards={battlecards}
            dna={dna}
            productName={productName}
            onOpenOutboundModal={(card) => setOutboundCompetitor(card)}
          />
        )}

        {/* Tab 2: Top 10 Companies Landscape */}
        {workspaceMode === 'competitors' && activeTab === 'top10' && (
          <Top10CompetitorsTab
            candidates={top10Candidates}
            dna={dna}
            productName={productName}
            isLoading={isLoadingTop10}
            onRefresh={handleFetchTop10}
            onAnalyzeCompetitor={(domain) => {
              setQuickCompetitorDomain(domain);
              setIsQuickCardOpen(true);
            }}
          />
        )}
      </main>

      {/* Modals */}
      {isSoulsOpen && (
        <SoulManagerModal
          activeSoul={activeSoul}
          onSelectSoul={handleSelectSoul}
          onClose={() => setIsSoulsOpen(false)}
        />
      )}

      {isHistoryOpen && (
        <HistoryModal
          onLoadRun={(savedDna, savedCards, name) => {
            setDna(savedDna);
            setBattlecards(savedCards);
            setProductName(name);
          }}
          onClose={() => setIsHistoryOpen(false)}
        />
      )}

      {isQuickCardOpen && (
        <QuickBattlecardModal
          initialCompetitorUrl={quickCompetitorDomain}
          onSuccess={(card, quickDna) => {
            setDna(quickDna);
            setBattlecards([card]);
            setProductName(quickDna.product_name || 'My Product');
            setActiveTab('battlecards');
          }}
          onClose={() => {
            setIsQuickCardOpen(false);
            setQuickCompetitorDomain('');
          }}
        />
      )}

      {isCustomOpen && (
        <CustomCompetitorsModal
          dna={dna}
          onSuccess={(cards, customDna) => {
            setDna(customDna);
            setBattlecards(cards);
            setProductName(customDna.product_name || 'My Product');
          }}
          onClose={() => setIsCustomOpen(false)}
        />
      )}

      {outboundCompetitor && (
        <OutboundCampaignModal
          competitor={outboundCompetitor}
          onClose={() => setOutboundCompetitor(null)}
        />
      )}

      {/* Reddit Competitor Intelligence Modal */}
      <RedditCrawlerModal
        isOpen={isRedditOpen}
        onClose={() => setIsRedditOpen(false)}
      />

      {/* Account Need & Opportunity Match Modal */}
      {isOpportunityOpen && (
        <OpportunityModal
          dna={dna}
          onClose={() => setIsOpportunityOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
