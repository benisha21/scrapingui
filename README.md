# AI Competitor Intelligence Studio — Frontend UI

A state-of-the-art, dark-themed React + TypeScript web application for the **AI Competitor Discovery & Intelligence Platform**.

## 🚀 Quick Start

### 1. Run FastAPI Backend (if not already running)
From the root workspace directory:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8010 --reload
```

### 2. Start Frontend Dev Server
From this `ai-competitor-ui` directory:
```bash
npm run dev
```

The UI will launch at: **`http://localhost:5173`**

---

## ⚡ Connected Endpoints

| Category | Endpoint | Component |
| :--- | :--- | :--- |
| **System & Health** | `GET /api/v1/competitor-analysis/health` | `Navbar.tsx` status indicator |
| **Souls Library** | `GET /api/v1/souls`, `POST /api/v1/souls`, `DELETE /api/v1/souls/{id}` | `SoulManagerModal.tsx`, `DnaViewer.tsx` |
| **Pitch Deck Upload** | `POST /api/v1/competitor-analysis/upload-soul-doc` | `SoulInputSection.tsx` (.pdf, .md, .txt) |
| **DNA Extraction** | `POST /api/v1/competitor-analysis/extract-dna` | `SoulInputSection.tsx`, `DnaViewer.tsx` |
| **Live SSE Stream** | `POST /api/v1/competitor-analysis/stream-discovery` | `LiveStreamingConsole.tsx` |
| **Autonomous Pipeline** | `POST /api/v1/competitor-analysis/auto-discover` | `SoulInputSection.tsx` |
| **1-on-1 Battlecard** | `POST /api/v1/competitor-analysis/quick-battlecard` | `QuickBattlecardModal.tsx` |
| **Custom Domains** | `POST /api/v1/competitor-analysis/analyze-custom-competitors` | `CustomCompetitorsModal.tsx` |
| **SDR Outreach** | `POST /api/v1/competitors/{id}/generate-outbound-campaign` | `OutboundCampaignModal.tsx` |
| **History & Database** | `GET /api/v1/competitor-analysis/history`, `DELETE .../{id}` | `HistoryModal.tsx` |
| **Executive Exports** | `POST /api/v1/competitor-analysis/export/markdown`, `/csv` | `BattlecardHub.tsx` |
