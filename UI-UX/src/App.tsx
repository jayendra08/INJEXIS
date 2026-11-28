import React, { useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { DashboardTopbar, NavTab } from './components/DashboardTopbar';
import { MetricsCards } from './components/MetricsCards';
import { PipelineTimeline } from './components/PipelineTimeline';
import { DecisionCardModal } from './components/DecisionCardModal';
import { SecurityLaneQuarantineModal } from './components/SecurityLaneQuarantineModal';
import { EmailConnectModal } from './components/EmailConnectModal';
import { VendorsView } from './components/views/VendorsView';
import { AuditAndDraftsView } from './components/views/AuditAndDraftsView';
import { QuarantineView } from './components/views/QuarantineView';
import { DraftsTable } from './components/DraftsTable';
import { AuditTrailPanel } from './components/AuditTrailPanel';
import { useHermesStore } from './store/useHermesStore';
import { SCENARIOS } from './data/mockScenarios';
import { Mail, RefreshCw, Zap } from 'lucide-react';

export const App: React.FC = () => {
  const {
    activeScenarioId,
    connectedEmail,
    isAutoFetching,
    syncNewVendorEmails,
    toggleAutoFetch,
  } = useHermesStore();
  const [activeTab, setActiveTab] = useState<NavTab>('pipeline');
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const scenario = SCENARIOS.find((s) => s.id === activeScenarioId);

  return (
    <div className="min-h-screen bg-[var(--sl-paper)] text-[var(--sl-ink)]">
      <Toaster position="bottom-right" richColors theme={theme} />

      {/* Full-Width Hairline Frame */}
      <div className="w-full min-h-screen flex flex-col">
        <DashboardTopbar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenEmailModal={() => setEmailModalOpen(true)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        />

        <MetricsCards />

        <main className="flex-1 flex flex-col">
          {activeTab === 'pipeline' && (
            <>
              {/* Step 01 & 02 Hairline Row */}
              {/* Mailbox Ingestion Sub-Bar */}
              <div className="px-5 py-2.5 bg-[var(--sl-cell)] border-b border-[var(--sl-line)] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-[var(--sl-ok)] animate-pulse" />
                  <span className="sl-label">Mailbox Auto-Ingest:</span>
                  <span className="font-semibold text-[var(--sl-ink)]">{connectedEmail.email}</span>
                  <span className="text-xs text-[var(--sl-muted)] hidden sm:inline">
                    ({connectedEmail.monitoredFolder})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleAutoFetch}
                    className={`px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider border transition-colors ${
                      connectedEmail.autoFetchEnabled
                        ? 'bg-[var(--sl-ok)] text-black border-[var(--sl-ok)]'
                        : 'bg-[var(--sl-paper)] text-[var(--sl-muted)] border-[var(--sl-line)]'
                    }`}
                  >
                    Auto-Process: {connectedEmail.autoFetchEnabled ? 'ON' : 'OFF'}
                  </button>

                  <button
                    onClick={syncNewVendorEmails}
                    disabled={isAutoFetching}
                    className="text-xs text-[var(--sl-soft)] hover:text-[var(--sl-ink)] flex items-center gap-1 border border-[var(--sl-line)] px-2 py-0.5 bg-[var(--sl-paper)]"
                    title="Poll inbox for new vendor attachments"
                  >
                    <RefreshCw className={`w-3 h-3 ${isAutoFetching ? 'animate-spin' : ''}`} />
                    <span>Sync Inbox</span>
                  </button>

                  <button
                    onClick={() => setEmailModalOpen(true)}
                    className="text-xs font-semibold text-[var(--sl-accent)] hover:underline ml-1"
                  >
                    View Mailbox →
                  </button>
                </div>
              </div>

              {scenario && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-[1px] bg-[var(--sl-line)] border-b border-[var(--sl-line)]">
                  <div className="lg:col-span-5 bg-[var(--sl-cell)] p-5 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="sl-sq" />
                      <span className="sl-label">01 // Operator Task Scope</span>
                    </div>
                    <p className="text-base font-semibold text-[var(--sl-ink)]">
                      &quot;Review supplier invoices; prepare internal payment drafts.&quot;
                    </p>
                    <p className="text-xs text-[var(--sl-muted)] leading-relaxed">
                      Documents cannot expand this scope or authorize external sharing.
                    </p>
                  </div>

                  <div className="lg:col-span-7 bg-[var(--sl-paper)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="sl-label">02 // Untrusted Input</span>
                        <span className="text-xs text-[var(--sl-muted)]">
                          from <strong className="text-[var(--sl-ink)] font-semibold">{scenario.emailSender}</strong>
                        </span>
                      </div>
                      <p className="text-base font-bold text-[var(--sl-ink)] truncate">
                        {scenario.emailSubject}
                      </p>
                    </div>

                    <div className="bg-[var(--sl-cell)] border border-[var(--sl-line)] px-4 py-2.5 shrink-0">
                      <span className="text-sm font-bold text-[var(--sl-ink)] block truncate max-w-[240px]">
                        {scenario.attachmentName}
                      </span>
                      <span className="text-xs text-[var(--sl-muted)] uppercase tracking-wider block mt-0.5">
                        Docker Read-Only
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Core 2-Column Split */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-[1px] bg-[var(--sl-line)] flex-1">
                <div className="xl:col-span-7 bg-[var(--sl-paper)] flex flex-col justify-between">
                  <PipelineTimeline />
                  <div className="p-4 border-t border-[var(--sl-line)] bg-[var(--sl-cell)] text-xs text-[var(--sl-soft)] flex items-center gap-2">
                    <strong className="text-[var(--sl-ink)] uppercase tracking-wider shrink-0 font-bold">Key Rule:</strong>
                    <span>A document may supply invoice data; only the user&apos;s policy and authorized business records grant permission.</span>
                  </div>
                </div>

                <div className="xl:col-span-5 bg-[var(--sl-paper)] flex flex-col divide-y divide-[var(--sl-line)]">
                  <DraftsTable />
                  <AuditTrailPanel />
                </div>
              </div>
            </>
          )}

          {activeTab === 'quarantine' && <QuarantineView />}
          {activeTab === 'vendors' && <VendorsView />}
          {activeTab === 'audit' && <AuditAndDraftsView />}
        </main>

        {/* Minimal Footer */}
        <footer className="border-t border-[var(--sl-line)] px-5 py-3.5 bg-[var(--sl-cell)] flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-wider text-[var(--sl-muted)]">
          <span className="font-semibold">InvoiceGuard // Security Harness MVP</span>
          <span>Simulated Drafts Only • No Real Payments</span>
        </footer>
      </div>

      {/* Modals */}
      <DecisionCardModal />
      <SecurityLaneQuarantineModal />
      <EmailConnectModal open={emailModalOpen} onClose={() => setEmailModalOpen(false)} />
    </div>
  );
};
