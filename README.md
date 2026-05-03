# 🧬 HelixPath v2 — DNA Mutation Explorer

> **3D Helix · BFS Shortest Path · Tabbed UI · Relationship Analysis · Medical Insights**

---

## ✨ What's New in v2

| Feature | Description |
|---|---|
| 🗂 **Tabbed Layout** | Simulator · Mutation Tree · 3D Analysis · Medical Insights |
| 🌿 **Upgraded Tree** | Full dagre DAG layout, color-coded edge types, step detail panel |
| 🧬 **Enhanced 3D Helix** | Ribbon backbones, glowing rungs, mutation sparks, smooth camera fly-to |
| 🩺 **Medical Insights** | Relationship analysis (sibling/parent/cousin), sequence alignment viewer |
| 📊 **Analysis Tab** | Gauges, progress bars, transition/transversion chart, what-if simulator |
| ⌨️ **Keys 1–4** | Switch between tabs from keyboard |

---

## 🗂 Project Structure

```
helixpath/
├── package.json                        ← root (concurrently)
├── README.md
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx                     ← tabbed root layout
│       ├── index.css
│       ├── store/index.ts              ← Zustand + relationship analysis
│       ├── types/index.ts              ← all TypeScript types
│       ├── utils/
│       │   ├── bfs.ts                  ← BFS engine
│       │   ├── analysis.ts             ← GC%, Tm, Hamming, repeats
│       │   └── presets.ts              ← presets + confetti
│       └── components/
│           ├── TopNavbar.tsx           ← logo, presets, export
│           ├── SimulatorTab.tsx        ← editors + controls + 3D helix
│           ├── MutationTreeTab.tsx     ← full-page react-flow tree
│           ├── AnalysisTab.tsx         ← metrics + what-if + helix preview
│           ├── MedicalInsights.tsx     ← relationship analysis + biology primer
│           ├── DNAHelix.tsx            ← upgraded Three.js 3D helix
│           └── SequenceEditor.tsx      ← interactive base editor
└── backend/
    ├── package.json
    └── server.js                       ← Express: /api/bfs /api/analyze /api/presets
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **npm** ≥ 9

### 1. Install

```bash
cd helixpath
npm install           # installs concurrently at root
npm run install:all   # installs frontend + backend deps
```

Or manually:
```bash
cd frontend && npm install
cd ../backend && npm install
```

### 2. Run

```bash
# From root — starts both servers simultaneously
npm run dev

# Frontend: http://localhost:5173
# Backend:  http://localhost:3001
```

### 3. Open

```
http://localhost:5173
```

---

## 🗂 Tab Guide

### Tab 1 — Simulator
- Edit Start and Target sequences (click any base to change it)
- Toggle substitution / insertion / deletion mutation types
- Click **Find Shortest Path** to run BFS
- Use the **Play** button or **← →** keys to step through
- 3D helix updates live, camera flies to mutated base

### Tab 2 — Mutation Tree
- Full interactive DAG of the mutation path
- Click any node to jump to that step
- Glowing animated edges highlight the shortest path
- Color-coded by mutation type (cyan=substitution, green=insertion, red=deletion)
- Step list sidebar + detail panel at bottom

### Tab 3 — 3D Analysis
- GC content + stability gauges
- Animated progress bars for all metrics
- Transition / transversion classification with visual ratio bar
- What-If simulator: preview any hypothetical extra mutation
- Live 3D helix preview alongside

### Tab 4 — Medical Insights ⚕️
- Click **Analyse Relationship** to compare Start and Target sequences
- Shows similarity %, confidence ring, predicted relationship
- Sequence alignment viewer with shared positions highlighted
- Conserved position badges
- Expandable biology primer cards (transitions, GC/Tm, forensics, sickle cell)
- **Disclaimer**: educational simulation only, not real genomics

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause path animation |
| `←` / `→` | Step backward / forward |
| `R` | Reset to step 0 |
| `F` | Find shortest path |
| `1` | Go to Simulator tab |
| `2` | Go to Mutation Tree tab |
| `3` | Go to 3D Analysis tab |
| `4` | Go to Medical Insights tab |

---

## 🎨 DNA Base Colours

| Base | Colour | Hex |
|---|---|---|
| **A** Adenine | Emerald | `#00ff88` |
| **T** Thymine | Rose | `#ff4d6d` |
| **C** Cytosine | Blue | `#4361ee` |
| **G** Guanine | Amber | `#ffb700` |

---

## 🔌 Backend API

Base URL: `http://localhost:3001`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/bfs` | Compute BFS shortest path |
| POST | `/api/analyze` | Sequence metrics |
| GET | `/api/presets` | Preset sequences |

---

## 🚢 Deploy

**Frontend → Vercel**
```bash
cd frontend && npm run build
# Deploy dist/ folder, set VITE_API_URL env var to backend URL
```

**Backend → Render**
- Root dir: `backend/`
- Build: `npm install`
- Start: `node server.js`
- Env: `PORT=10000`

---

## 📦 Stack

| | Technology |
|---|---|
| Frontend | Vite 5 + React 18 + TypeScript |
| Styling | Tailwind CSS + custom CSS |
| 3D | React Three Fiber + @react-three/drei + Three.js |
| Graph | reactflow + dagre |
| Animation | Framer Motion |
| State | Zustand |
| Backend | Node.js + Express |
| Confetti | canvas-confetti |
| Fonts | Orbitron · Sora · JetBrains Mono |

---

*⚕️ All medical/relationship content is for educational simulation only — not real genomic analysis.*
