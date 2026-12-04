import React, { useState } from 'react';
import { 
  FileText, 
  Globe, 
  UploadCloud, 
  Sparkles, 
  Sliders, 
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import type { CompanySoul, ProductDNA } from '../types/api';
import { api } from '../services/api';
import * as XLSX from 'xlsx';

interface SoulInputSectionProps {
  onStartDiscovery: (params: {
    soulId?: string;
    soulText?: string;
    websiteUrl?: string;
    clientDomain?: string;
    maxCompetitors: number;
    useStreaming: boolean;
  }) => void;
  onDnaExtracted: (dna: ProductDNA, soulName?: string) => void;
  activeSoul: CompanySoul | null;
  isLoading: boolean;
}

export const SoulInputSection: React.FC<SoulInputSectionProps> = ({
  onStartDiscovery,
  onDnaExtracted,
  activeSoul,
  isLoading
}) => {
  const [tab, setTab] = useState<'upload' | 'text' | 'url'>('text');
  const [soulText, setSoulText] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [clientDomain, setClientDomain] = useState('');
  const [maxCompetitors, setMaxCompetitors] = useState(3);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sample presets for instant testing
  const loadSample = (presetType: 'qa' | 'crm') => {
    if (presetType === 'qa') {
      setTab('text');
      setSoulText(
        `Product: TestAutopilot AI
Category: Autonomous Software Testing & QA Automation
Core Value Prop: Eliminates flaky End-to-End browser test maintenance by generating self-healing Playwright and Cypress scripts using vision-language models.
Key Features:
- Self-healing test selectors that adapt when UI markup changes
- Natural language to Playwright test spec generation
- Real-time CI/CD GitHub Actions integration
- Multi-browser visual regression diffing
Differentiators:
- 10x faster test authoring without brittle XPath selectors
- Zero test maintenance overhead for sprint releases
Target ICP: VP of Engineering, QA Automation Engineers, Frontend Tech Leads at Series A to Enterprise SaaS companies.`
      );
      setClientDomain('testautopilot.io');
    } else {
      setTab('text');
      setSoulText(
        `Product: FlowOutreach AI
Category: Autonomous SDR & B2B Cold Outreach Engine
Core Value Prop: AI agent that autonomously researches prospect company news, identifies pain points, and crafts hyper-personalized 3-touch outbound email sequences with 42% reply rates.
Key Features:
- Real-time LinkedIn & web intelligence enrichment
- Deliverability safeguard & domain warm-up integration
- Adaptive multi-touch email sequence personalization
- Automated CRM sync with HubSpot & Salesforce
Differentiators:
- Replaces generic spam with high-conviction company soul alignment
- Operates 24/7 at 1/10th the cost of an offshore SDR team
Target ICP: Head of Growth, VP of Sales, B2B Founders.`
      );
      setClientDomain('flowoutreach.ai');
    }
  };

  const handleFileUpload = async (file: File) => {
    setSelectedFile(file);
    setError(null);
    setUploadStatus(`Processing "${file.name}"...`);
    setIsExtracting(true);

    const ext = file.name.toLowerCase().split('.').pop();
    if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
      try {
        const reader = new FileReader();
        reader.onload = async (evt) => {
          try {
            const bstr = evt.target?.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const ws = wb.Sheets[wb.SheetNames[0]];
            const textContent = XLSX.utils.sheet_to_txt(ws);

            if (!textContent.trim()) {
              throw new Error('No readable data found in the spreadsheet.');
            }

            setUploadStatus(`Extracted ${textContent.length} characters from Excel, generating Product DNA...`);
            const res = await api.extractDNA({ soul_text: textContent.slice(0, 8000) });
            setUploadStatus(`Extracted ${textContent.length} characters and generated Product DNA!`);
            onDnaExtracted(res.dna, file.name.replace(/\.[^/.]+$/, ''));
          } catch (err: any) {
            setError(err.message || 'Failed to parse Excel spreadsheet');
            setUploadStatus(null);
          } finally {
            setIsExtracting(false);
          }
        };
        reader.readAsBinaryString(file);
        return;
      } catch (err: any) {
        setError(err.message || 'Failed to read spreadsheet file');
        setIsExtracting(false);
        setUploadStatus(null);
        return;
      }
    }

    try {
      const res = await api.uploadSoulDoc(file);
      setUploadStatus(`Extracted ${res.characters_extracted} characters and generated Product DNA!`);
      onDnaExtracted(res.dna, file.name.replace(/\.[^/.]+$/, ''));
    } catch (err: any) {
      setError(err.message || 'Failed to process document');
      setUploadStatus(null);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleExtractDnaOnly = async () => {
    setError(null);
    setIsExtracting(true);
    try {
      const res = await api.extractDNA({
        soul_text: tab === 'text' ? soulText : undefined,
        website_url: tab === 'url' ? websiteUrl : undefined
      });
      onDnaExtracted(res.dna);
    } catch (err: any) {
      setError(err.message || 'DNA Extraction failed');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleLaunch = (useStreaming: boolean) => {
    setError(null);
    if (activeSoul) {
      onStartDiscovery({
        soulId: activeSoul.id,
        clientDomain,
        maxCompetitors,
        useStreaming
      });
      return;
    }

    if (tab === 'text' && !soulText.trim()) {
      setError('Please provide company pitch text or select a preset sample.');
      return;
    }
    if (tab === 'url' && !websiteUrl.trim()) {
      setError('Please enter a valid website URL.');
      return;
    }

    onStartDiscovery({
      soulText: tab === 'text' ? soulText : undefined,
      websiteUrl: tab === 'url' ? websiteUrl : undefined,
      clientDomain,
      maxCompetitors,
      useStreaming
    });
  };

  return (
    <div className="glass-panel" style={{ padding: '28px', marginBottom: 28 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(99, 102, 241, 0.15)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Layers size={18} color="#818cf8" />
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              Company Soul & Target Market Input
            </h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Provide your product pitch deck, website URL, or raw value proposition. The engine will extract your Product DNA and discover competitors.
          </p>
        </div>

        {/* Quick Sample Presets */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Quick Presets:</span>
          <button 
            type="button" 
            className="btn btn-secondary btn-sm"
            onClick={() => loadSample('qa')}
            disabled={isLoading}
          >
            QA Automation AI
          </button>
          <button 
            type="button" 
            className="btn btn-secondary btn-sm"
            onClick={() => loadSample('crm')}
            disabled={isLoading}
          >
            SDR Outreach AI
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: 8,
        borderBottom: '1px solid var(--border-subtle)',
        paddingBottom: 14,
        marginBottom: 20
      }}>
        <button
          type="button"
          onClick={() => setTab('text')}
          className={`btn btn-sm ${tab === 'text' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <FileText size={15} />
          <span>Product Pitch / Text</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('url')}
          className={`btn btn-sm ${tab === 'url' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <Globe size={15} />
          <span>Company Website URL</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('upload')}
          className={`btn btn-sm ${tab === 'upload' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <UploadCloud size={15} />
          <span>Upload File (Excel / PDF / CSV / MD)</span>
        </button>
      </div>

      {/* Tab Contents */}
      {tab === 'text' && (
        <div style={{ marginBottom: 20 }}>
          <textarea
            className="textarea-custom"
            placeholder="Paste your product description, value proposition, ICP, and target features here..."
            value={soulText}
            onChange={(e) => setSoulText(e.target.value)}
            rows={6}
            disabled={isLoading || isExtracting}
          />
        </div>
      )}

      {tab === 'url' && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ position: 'relative' }}>
            <Globe 
              size={18} 
              color="#64748b" 
              style={{ position: 'absolute', left: 16, top: 18 }} 
            />
            <textarea
              className="textarea-custom"
              style={{ paddingLeft: 46, paddingTop: 14 }}
              rows={3}
              placeholder="Paste website URLs (enter multiple URLs separated by a space, comma, or new line)&#10;e.g. https://qa.annulartech.net/&#10;https://www.annulartechnologies.com/"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              disabled={isLoading || isExtracting}
            />
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: 6 }}>
            The engine will deep-scrape all provided URLs, combine their intelligence, and extract unified Product DNA.
          </span>
        </div>
      )}

      {tab === 'upload' && (
        <div style={{ marginBottom: 20 }}>
          <label style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed var(--border-bright)',
            borderRadius: 'var(--radius-lg)',
            padding: '36px 20px',
            background: 'rgba(99, 102, 241, 0.03)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}>
            <UploadCloud size={36} color="#818cf8" style={{ marginBottom: 10 }} />
            <span style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>
              {selectedFile ? selectedFile.name : 'Click to upload or drag & drop pitch deck'}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Supports Excel (.xlsx, .xls), CSV, PDF, Markdown (.md), or plain text (.txt)
            </span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv,.pdf,.md,.txt"
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileUpload(e.target.files[0]);
                }
              }}
              disabled={isLoading || isExtracting}
            />
          </label>
          {uploadStatus && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, color: '#34d399', fontSize: '0.85rem' }}>
              <CheckCircle2 size={16} />
              <span>{uploadStatus}</span>
            </div>
          )}
        </div>
      )}

      {/* Advanced Filter Settings */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: 16,
        paddingTop: 16,
        borderTop: '1px solid var(--border-subtle)',
        marginBottom: 24
      }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
            Client Domain to Exclude:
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

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
            Max Verified Competitors to Analyze:
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              type="range"
              min={1}
              max={5}
              value={maxCompetitors}
              onChange={(e) => setMaxCompetitors(Number(e.target.value))}
              style={{ flex: 1, accentColor: '#6366f1' }}
              disabled={isLoading}
            />
            <span style={{
              fontWeight: 700,
              padding: '6px 14px',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.85rem'
            }}>
              {maxCompetitors} Competitors
            </span>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: 'rgba(244, 63, 94, 0.1)',
          border: '1px solid rgba(244, 63, 94, 0.3)',
          color: '#fda4af',
          padding: '12px 16px',
          borderRadius: 'var(--radius-md)',
          marginBottom: 20,
          fontSize: '0.875rem'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleExtractDnaOnly}
          disabled={isLoading || isExtracting}
        >
          <Sliders size={16} color="#818cf8" />
          <span>{isExtracting ? 'Extracting DNA...' : 'Extract Product DNA First'}</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleLaunch(true)}
            disabled={isLoading || isExtracting}
            style={{ padding: '12px 24px', fontSize: '0.95rem' }}
          >
            <Sparkles size={18} />
            <span>{isLoading ? 'Running Pipeline...' : 'Start Autonomous Discovery (Live SSE)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
