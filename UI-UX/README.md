# InvoiceGuard // Frontend (UI/UX)

Self-contained frontend application for the **InvoiceGuard Security Harness**.

## 🚀 Quick Start for Teammates

```bash
cd UI-UX
npm install
npm run dev
```

- Development server runs at: `http://localhost:3000`
- Production build: `npm run build`
- Type check: `npx tsc --noEmit`

## 🧱 Architecture & Tech Stack

- **React 19 + TypeScript**
- **Rsbuild (Rspack)**: Ultra-fast builds, zero Vite dependencies
- **Tailwind CSS 4**: Stencil Labs design tokens, dark/light theme switching
- **Zustand**: Global state machine (`src/store/useHermesStore.ts`)
- **Lucide Icons & Sonner**: Crisp iconography & rich toast notifications

## 📂 Source Structure

```
UI-UX/
├── index.html              # HTML shell
├── package.json            # Frontend dependencies & scripts
├── rsbuild.config.ts       # Rsbuild bundler config
├── tsconfig.json           # TypeScript configuration
├── postcss.config.mjs      # Tailwind CSS 4 PostCSS plugin
├── .gitignore              # Ignores node_modules/, dist/, .env
└── src/
    ├── App.tsx             # Main dashboard shell & routing
    ├── index.tsx           # React root render
    ├── index.css           # Stencil Labs design tokens & fonts
    ├── types.ts            # Complete TypeScript types & interfaces
    ├── components/         # All UI widgets & modals
    │   ├── DashboardTopbar.tsx
    │   ├── MetricsCards.tsx
    │   ├── PipelineTimeline.tsx
    │   ├── DecisionCardModal.tsx
    │   ├── SecurityLaneQuarantineModal.tsx
    │   ├── EmailConnectModal.tsx
    │   ├── DraftsTable.tsx
    │   ├── AuditTrailPanel.tsx
    │   └── views/
    ├── data/               # Mock scenarios & vendor registers
    ├── services/           # Client-side AI security heuristic checkers
    └── store/              # Zustand global pipeline store
```

## Temporary Gmail OAuth connection

The **Google Workspace** connection setting calls the Flask backend at `http://localhost:5000`. Run `py app.py` in the project root and `npm run dev` in this directory. The UI proxies OAuth initiation and `/api` calls to Flask. Account connection is real and read-only. The Inbox can manually fetch and display backend-scanned invoice candidates; parser, layout, Prompt Guard, policy-router, and optional agent-summary results are real backend output. Vendor verification, decision actions, and payment drafts remain demo simulations; no real payments are supported.
