import React, { useEffect, useState } from 'react';
import { Play, Mail } from 'lucide-react';
import { useHermesStore } from '../store/useHermesStore';
import { useShallow } from 'zustand/react/shallow';
import { useHideOnScroll } from '../hooks/useNocturnaScroll';

export type NavTab = 'pipeline' | 'quarantine' | 'vendors' | 'audit';

interface DashboardTopbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenEmailModal: () => void;
  onExecute?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const DashboardTopbar: React.FC<DashboardTopbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenEmailModal,
  onExecute,
  theme,
  onToggleTheme,
}) => {
  const {
    isRunning,
    runFullPipeline,
    isPausedForApproval,
    activeDecisionCard,
    stages,
    drafts,
    connectedEmail,
  } = useHermesStore(useShallow((state) => ({
    isRunning: state.isRunning,
    runFullPipeline: state.runFullPipeline,
    isPausedForApproval: state.isPausedForApproval,
    activeDecisionCard: state.activeDecisionCard,
    stages: state.stages,
    drafts: state.drafts,
    connectedEmail: state.connectedEmail,
  })));

  const isQuarantined = stages.some(
    (s) => s.id === '04_SECURITY_LANE' && s.subDetails?.policyRouter?.decision === 'QUARANTINE_ATTACHMENT'
  );
  const hasPendingDecision = activeDecisionCard?.status === 'awaiting_approval';

  const tabs: { id: NavTab; label: string; badge?: string | number; alert?: boolean }[] = [
    { id: 'pipeline', label: 'Pipeline', badge: hasPendingDecision ? 'HOLD' : undefined, alert: hasPendingDecision },
    { id: 'quarantine', label: 'Quarantine', badge: isQuarantined ? '!' : undefined, alert: isQuarantined },
    { id: 'vendors', label: 'Vendors' },
    { id: 'audit', label: 'Drafts & Audit', badge: drafts.length || undefined },
  ];

  const isHeaderHidden = useHideOnScroll();

  return (
    <header
      className={`sticky top-0 z-40 bg-[var(--sl-paper)] border-b border-[var(--sl-line)] transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] ${
        isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Row 1: Brand + Tabs + Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 min-h-[72px] py-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3.5 group select-none">
            <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
              <div className="absolute inset-0 rounded-full nc-glow opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
              <img
                src="/injexis-logo.png"
                alt="INJEXIS Logo"
                className="relative w-full h-full object-contain drop-shadow-[0_0_10px_rgba(240,101,74,0.3)] transition-transform duration-300 group-hover:scale-105"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = './injexis-logo.png';
                }}
              />
            </div>

            <div className="flex flex-col justify-center gap-1">
              <span className="font-display text-[26px] font-[760] leading-[0.95] tracking-[0.03em] text-[var(--sl-ink)]">
                IN<span className="text-[var(--sl-accent)]">JEXIS</span>
              </span>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--sl-accent)] shrink-0" />
                <span className="sl-label block !text-[9.5px] !tracking-[0.14em] leading-none">
                  AI Security Runtime
                </span>
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 border-l border-[var(--sl-line)] pl-5" aria-label="Views">
            {tabs.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTab(t.id)}
                  className={`px-4 py-2 text-[12px] uppercase tracking-[0.09em] font-semibold transition-colors flex items-center gap-2 border ${
                    active
                      ? 'bg-[var(--sl-ink)] text-[var(--sl-paper)] border-[var(--sl-ink)]'
                      : 'border-transparent text-[var(--sl-muted)] hover:text-[var(--sl-ink)] hover:border-[var(--sl-line)]'
                  }`}
                >
                  <span>{t.label}</span>
                  {t.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-semibold ${
                        t.alert
                          ? 'bg-[var(--sl-accent)] text-[#101014]'
                          : active
                          ? 'bg-[var(--sl-paper)]/20 text-[var(--sl-paper)]'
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
            className="sl-ghost !px-3"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M7 1a6 6 0 0 1 0 12z" fill="currentColor" />
            </svg>
          </button>

          <button
            onClick={onExecute ?? runFullPipeline}
            disabled={isRunning || isPausedForApproval}
            className="sl-btn"
          >
            <Play className={`w-3 h-3 ${isRunning ? 'animate-spin' : 'fill-current'}`} />
            <span>
              {isRunning ? 'Running...' : isPausedForApproval ? 'Paused' : 'Execute'}
            </span>
            {!isRunning && !isPausedForApproval && <span>→</span>}
          </button>
        </div>
      </div>

      {/* Mobile View Switcher */}
      <div className="flex md:hidden border-t border-[var(--sl-line)] overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelectTab(t.id)}
            className={`flex-1 py-2.5 px-3 text-[12px] uppercase tracking-[0.09em] font-semibold whitespace-nowrap border-r last:border-r-0 border-[var(--sl-line)] ${
              activeTab === t.id ? 'bg-[var(--sl-ink)] text-[var(--sl-paper)]' : 'text-[var(--sl-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
    </header>
  );
};
