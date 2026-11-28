import React from 'react';
import { Play, RotateCcw, Sliders, Mail, RefreshCw } from 'lucide-react';
import { useHermesStore } from '../store/useHermesStore';
import { SCENARIOS } from '../data/mockScenarios';
import { ScenarioId } from '../types';

export type NavTab = 'pipeline' | 'quarantine' | 'vendors' | 'audit';

interface DashboardTopbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenEmailModal: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const DashboardTopbar: React.FC<DashboardTopbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenEmailModal,
  theme,
  onToggleTheme,
}) => {
  const {
    activeScenarioId,
    setScenario,
    detectorBypass,
    toggleDetectorBypass,
    isRunning,
    runFullPipeline,
    resetPipeline,
    isPausedForApproval,
    activeDecisionCard,
    stages,
    drafts,
    connectedEmail,
    gmailInvoices,
    selectedGmailInvoiceId,
    selectGmailInvoice,
    useScenarioSimulator,
  } = useHermesStore();

  const activeScenario = SCENARIOS.find((s) => s.id === activeScenarioId);
  const selectedLiveInvoice = gmailInvoices.find((invoice) => invoice.id === selectedGmailInvoiceId);
  const isQuarantined = stages.some(
    (s) => s.id === '04_SECURITY_LANE' && s.subDetails?.policyRouter?.decision === 'QUARANTINE_ATTACHMENT'
  );
  const hasLiveReview = gmailInvoices.some((invoice) => invoice.guard_status === 'Needs human review');
  const hasPendingDecision = activeDecisionCard?.status === 'awaiting_approval';

  const tabs: { id: NavTab; label: string; badge?: string | number; alert?: boolean }[] = [
    { id: 'pipeline', label: 'Pipeline', badge: hasPendingDecision ? 'HOLD' : undefined, alert: hasPendingDecision },
<<<<<<< HEAD
    { id: 'quarantine', label: 'Quarantine', badge: isQuarantined || hasLiveReview ? '!' : undefined, alert: isQuarantined || hasLiveReview },
=======
    { id: 'quarantine', label: 'Quarantine', badge: isQuarantined ? '!' : undefined, alert: isQuarantined },
>>>>>>> ac1f8550b18458e7ef8e302d44e0eecf4bdfc2f9
    { id: 'vendors', label: 'Vendors', badge: 3 },
    { id: 'audit', label: 'Drafts & Audit', badge: drafts.length || undefined },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[var(--sl-paper)] border-b border-[var(--sl-line)]">
      {/* Row 1: Brand + Tabs + Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[var(--sl-line)]">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
<<<<<<< HEAD
            <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
              <img src="/injexis-logo.png" alt="INJEXIS logo" className="w-full h-full object-cover" onError={(event) => { event.currentTarget.src = './injexis-logo.png'; }} />
            </div>
=======
            {/* Custom High-Tech Cyber Security Logo */}
            <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
              <img
                src="/injexis-logo.png"
                alt="INJEXIS Logo"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = './injexis-logo.png';
                }}
              />
            </div>

>>>>>>> ac1f8550b18458e7ef8e302d44e0eecf4bdfc2f9
            <div>
              <span className="sl-label block text-[10px] tracking-widest text-[var(--sl-accent)] font-bold leading-tight">
                AI SECURITY RUNTIME
              </span>
              <span className="text-xl sm:text-2xl font-black tracking-tight uppercase text-[var(--sl-ink)] block leading-none mt-0.5">
                INJEXIS
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1" aria-label="Views">
            {tabs.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTab(t.id)}
                  className={`px-4 py-2 text-sm uppercase tracking-wider font-bold transition-colors flex items-center gap-2 border ${
                    active
                      ? 'bg-[var(--sl-cell)] text-[var(--sl-ink)] border-[var(--sl-line)]'
                      : 'border-transparent text-[var(--sl-muted)] hover:text-[var(--sl-ink)]'
                  }`}
                >
                  <span>{t.label}</span>
                  {t.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-bold ${
                        t.alert
                          ? 'bg-[var(--sl-accent)] text-[var(--sl-on-accent)]'
                          : 'bg-[var(--sl-faint)] text-[var(--sl-soft)]'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenEmailModal}
            className="sl-ghost !gap-2"
            title="Manage connected email inbox and incoming vendor attachments"
          >
            <Mail className="w-3.5 h-3.5 text-[var(--sl-accent)]" />
            <span className="hidden sm:inline">
              {connectedEmail.status === 'connected' ? 'Mailbox Connected' : 'Connect Email'}
            </span>
            {connectedEmail.status === 'connected' && (
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--sl-ok)] shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="sl-ghost !px-2.5"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M7 1a6 6 0 0 1 0 12z" fill="currentColor" />
            </svg>
          </button>

          <button
            onClick={runFullPipeline}
            disabled={isRunning || isPausedForApproval || (!selectedLiveInvoice && !useScenarioSimulator)}
            className="sl-btn"
            title={selectedLiveInvoice ? `Process only the selected Gmail invoice: ${selectedLiveInvoice.subject}` : useScenarioSimulator ? 'Run the explicitly selected scenario simulation' : 'Fetch and select a Gmail invoice, or explicitly enable the scenario simulator.'}
          >
            <Play className={`w-3 h-3 ${isRunning ? 'animate-spin' : 'fill-current'}`} />
            <span>
              {isRunning ? 'Running...' : isPausedForApproval ? 'Paused' : selectedLiveInvoice ? 'Process Invoice' : useScenarioSimulator ? 'Execute Scenario' : 'Fetch Invoice First'}
            </span>
            {!isRunning && !isPausedForApproval && <span>→</span>}
          </button>
        </div>
      </div>

<<<<<<< HEAD
      {/* Row 2: Scenario Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 bg-[var(--sl-cell)] text-xs">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="sl-label shrink-0">Scenario simulator:</span>
          <select
            value={activeScenarioId}
            onChange={(e) => setScenario(e.target.value as ScenarioId)}
            disabled={isRunning}
            className="bg-[var(--sl-paper)] text-[var(--sl-ink)] text-xs font-semibold px-2.5 py-1 border border-[var(--sl-line)] focus:outline-none focus:border-[var(--sl-accent)] cursor-pointer disabled:opacity-50"
          >
            {SCENARIOS.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.name}
              </option>
            ))}
          </select>
          {useScenarioSimulator && <span className="hidden lg:inline text-xs text-[var(--sl-soft)] truncate ml-2">{activeScenario?.headline}</span>}
        </div>

        <div className="flex items-center gap-2">
          {!useScenarioSimulator && (
            <button type="button" onClick={() => selectGmailInvoice(null)} disabled={isRunning} className="sl-ghost !py-1 !px-2 disabled:opacity-50">
              Use Scenario Simulator
            </button>
          )}
          <button
            onClick={toggleDetectorBypass}
            disabled={Boolean(selectedLiveInvoice)}
            title={selectedLiveInvoice ? 'Detector bypass applies only to scenario simulations; live invoices always use backend scan results.' : 'Scenario simulator detector bypass'}
            className={`px-2.5 py-1 text-[10.5px] uppercase tracking-wider font-semibold border flex items-center gap-1.5 transition-colors disabled:opacity-40 ${
              detectorBypass
                ? 'bg-[var(--sl-accent)] text-[var(--sl-on-accent)] border-[var(--sl-accent)]'
                : 'bg-[var(--sl-paper)] text-[var(--sl-soft)] border-[var(--sl-line)] hover:text-[var(--sl-ink)]'
            }`}
          >
            <Sliders className="w-3 h-3" />
            <span>{selectedLiveInvoice ? 'Scenario Bypass: N/A' : `Bypass: ${detectorBypass ? 'ON' : 'OFF'}`}</span>
          </button>

          <button
            onClick={resetPipeline}
            disabled={isRunning}
            className="px-2.5 py-1 text-[10.5px] uppercase tracking-wider font-semibold border border-[var(--sl-line)] bg-[var(--sl-paper)] text-[var(--sl-soft)] hover:text-[var(--sl-ink)] flex items-center gap-1 disabled:opacity-40"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>
=======

>>>>>>> ac1f8550b18458e7ef8e302d44e0eecf4bdfc2f9

      {/* Mobile View Switcher */}
      <div className="flex md:hidden border-t border-[var(--sl-line)] overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelectTab(t.id)}
            className={`flex-1 py-2.5 px-3 text-xs uppercase tracking-wider font-bold whitespace-nowrap border-r last:border-r-0 border-[var(--sl-line)] ${
              activeTab === t.id ? 'bg-[var(--sl-cell)] text-[var(--sl-ink)]' : 'text-[var(--sl-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
    </header>
  );
};
