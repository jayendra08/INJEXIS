import React, { useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { motion, useScroll, useTransform } from 'motion/react';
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
import { NocturnaStar } from './components/NocturnaStar';
import { useHermesStore } from './store/useHermesStore';
import { useSmoothWheel } from './hooks/useNocturnaScroll';
import { SCENARIOS } from './data/mockScenarios';
import { ArrowUpRight, Play, RotateCcw, Sliders } from 'lucide-react';

export const App: React.FC = () => {
  const {
    activeScenarioId, connectedEmail, gmailInvoices, selectedGmailInvoiceId,
    refreshGmailConnection, loadGmailInvoices, isRunning, isPausedForApproval,
    runFullPipeline, detectorBypass, toggleDetectorBypass, resetPipeline,
  } = useHermesStore();
    const [activeTab, setActiveTab] = useState<NavTab>('pipeline');
  // Scroll to the appropriate section when tab changes (excluding pipeline tab)
  useEffect(() => {
    if (activeTab === 'pipeline') return; // skip auto‑scroll for pipeline tab
    const idMap: Record<string, string> = {
      quarantine: 'quarantine-section',
      vendors: 'vendors-section',
      audit: 'audit-section',
    };
    const targetId = idMap[activeTab];
    if (targetId) {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [activeTab]);

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useSmoothWheel();
  const { scrollYProgress } = useScroll();
  const railProgressHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const scrollStarRotate = useTransform(scrollYProgress, [0, 1], [0, 360]);
  const glowScrollY = useTransform(scrollYProgress, [0, 1], [0, 140]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthResult = params.get('gmail_oauth');
    const refresh = async () => {
      await refreshGmailConnection();
      const connected = useHermesStore.getState().connectedEmail.status === 'connected';
      if (connected) await loadGmailInvoices();
      if (oauthResult === 'connected' && connected) toast.success('Google Workspace account connected. Gmail access is read-only.');
      else if (oauthResult === 'error') toast.error('Google sign-in did not complete. Check the backend status and try again.');
      if (oauthResult) window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.hash}`);
    };
    void refresh();
  }, [refreshGmailConnection, loadGmailInvoices]);


  const scenario = SCENARIOS.find((s) => s.id === activeScenarioId);
  const selectedLiveInvoice = gmailInvoices.find((invoice) => invoice.id === selectedGmailInvoiceId);

  const handleExecutePipeline = () => {
    setActiveTab('pipeline');
    runFullPipeline();
    const scrollToPipeline = () => {
      const el = document.getElementById('pipeline-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    // Delay to allow UI to render the pipeline section
    setTimeout(scrollToPipeline, 100);
  };

  return (
    <div className="min-h-screen bg-[var(--sl-paper)] text-[var(--sl-ink)] relative overflow-x-clip flex">
      {/* Nocturna Breathing & Scroll-Driven Coral Radial Glow */}
      <motion.div
        style={{ y: glowScrollY }}
        className="pointer-events-none fixed -top-24 right-[14vw] w-[420px] h-[420px] rounded-full nc-glow nc-breathe z-0 opacity-60"
      />

      {/* Nocturna Signature Left Vertical Rail with Scroll-Driven Coral Relay Line */}
      <aside
        aria-hidden="true"
        className="hidden lg:flex w-14 xl:w-16 shrink-0 border-r border-[var(--sl-line)] bg-[var(--sl-paper)] relative z-20 flex-col items-center justify-between py-8 select-none"
      >
        <div className="pointer-events-none absolute top-0 right-[-1px] bottom-0 w-[2px] overflow-visible">
          <motion.div
            style={{ height: railProgressHeight }}
            className="w-full bg-[var(--sl-accent)] relative"
          >
            <span className="absolute -bottom-1.5 -left-[4px] w-2.5 h-2.5 rounded-full bg-[var(--sl-accent)]" />
          </motion.div>
        </div>

        <div className="sticky top-28 flex flex-col items-center gap-8">
          <p className="nc-rail-text text-2xl xl:text-3xl text-[var(--sl-ink)] nc-up">
            INJEXIS <span className="nc-rail-bold">RUNTIME</span>
          </p>
          <motion.div style={{ rotate: scrollStarRotate }}>
            <NocturnaStar spin={false} className="w-4 h-4 text-[var(--sl-accent)]" />
          </motion.div>
        </div>
      </aside>

      <Toaster position="bottom-right" richColors theme={theme} />

      {/* Main Ruled Ledger Container */}
      <div className="flex-1 min-w-0 min-h-screen flex flex-col relative z-10">
        <DashboardTopbar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenEmailModal={() => setEmailModalOpen(true)}
          onExecute={handleExecutePipeline}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        />

        {/* Band 1: Nocturna Opening Hero */}
        <section className="border-b border-[var(--sl-line)] bg-[var(--sl-paper)] p-8 lg:p-12 flex flex-col justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <div className="flex items-center gap-2 nc-up">
              <span className="sl-sq" />
              <span className="sl-label">AI Security Runtime // INJEXIS</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl tracking-[-0.03em] leading-[0.98] text-[var(--sl-ink)] nc-rise">
              <span className="block font-[230]">Invoices in.</span>
              <span className="block font-[760]">Injections out.</span>
            </h1>
            <p className="text-sm sm:text-base text-[var(--sl-soft)] leading-relaxed max-w-2xl">
              Every inbound vendor PDF is isolated in a read-only container, scanned by Prompt Guard 2, and verified against ERP records before execution.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[var(--sl-line)] nc-rule">
            <div className="flex items-center gap-5 text-[var(--sl-ink)]">
              <NocturnaStar className="w-4 h-4" />
              <NocturnaStar className="w-4 h-4" />
              <NocturnaStar className="w-4 h-4 text-[var(--sl-accent)]" />
              <NocturnaStar className="w-4 h-4" />
              <NocturnaStar className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-6">
              <button
                onClick={() => setEmailModalOpen(true)}
                className="nc-link text-[var(--sl-ink)]"
              >
                <span>Inspect Mailbox</span>
                <ArrowUpRight className="w-3.5 h-3.5 nc-link-icon" />
              </button>
              <button
                onClick={handleExecutePipeline}
                disabled={isRunning || isPausedForApproval}
                className="sl-btn"
              >
                <Play className={`w-3 h-3 ${isRunning ? 'animate-spin' : 'fill-current'}`} />
                <span>{isRunning ? 'Running...' : isPausedForApproval ? 'Paused' : 'Execute'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Band 2: 3-Cell Night Context Strip (#101014) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-white/15 border-b border-[var(--sl-line)] bg-[#101014] text-white">
          <div className="bg-[#101014] p-7 lg:p-8 space-y-2">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#a9abb6]">
              <span className="text-[var(--sl-accent)]">•</span> Operator Task Scope
            </span>
            <p className="font-display text-lg font-[600] leading-snug text-white">
              Review supplier invoices; prepare internal payment drafts.
            </p>
            <span className="block text-xs text-[#a9abb6]">
              Documents cannot expand scope or authorize external transfers.
            </span>
          </div>

          <div className="bg-[#101014] p-7 lg:p-8 space-y-2">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#a9abb6]">
              <span className="text-[var(--sl-accent)]">?</span> Untrusted Input {selectedLiveInvoice ? `(${selectedLiveInvoice.sender_email || selectedLiveInvoice.sender})` : scenario ? `(${scenario.emailSender})` : ''}
            </span>
            <p className="font-display text-lg font-[280] leading-snug text-white truncate">
              {selectedLiveInvoice?.subject || (scenario ? scenario.emailSubject : 'No active attachment')}
            </p>
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sl-accent)]">
              {selectedLiveInvoice ? (selectedLiveInvoice.attachments.map((attachment) => attachment.filename).join(', ') || 'Email body only') : scenario?.attachmentName || 'Select a fetched invoice'} ? Read-Only Intake
            </span>
          </div>

          <div className="bg-[#101014] p-7 lg:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#a9abb6]">
                <span className="text-[var(--sl-accent)]">?</span> Live Mailbox Ingest
              </span>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${connectedEmail.status === 'connected' ? 'bg-[var(--sl-ok)] animate-pulse' : 'bg-white/30'} shrink-0`} />
                <span className="text-sm font-semibold text-white truncate">{connectedEmail.email}</span>
              </div>
              <span className="block text-xs text-[#a9abb6]">
                {selectedLiveInvoice ? `Selected: ${selectedLiveInvoice.subject}` : 'Fetch and select an invoice in Mailbox Settings before execution.'}
              </span>
            </div>
            <button onClick={() => setEmailModalOpen(true)} className="self-start px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] border border-white/25 text-white hover:border-white">
              {connectedEmail.status === 'connected' ? 'Mailbox Settings' : 'Connect Gmail'}
            </button>
          </div>
        </section>

        {/* Band 3: Calm Telemetry Strip */}
        <MetricsCards />

        <main className="flex-1 flex flex-col">
          {activeTab === 'pipeline' && (
            <>
              {/* Band 4: Nocturna 1/3 Sticky Left Rail + 2/3 Ruled Pipeline Rows */}
              <section
                id="pipeline-section"
                className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-[1px] bg-[var(--sl-line)] border-b border-[var(--sl-line)]"
              >
                <div className="lg:col-span-4 bg-[var(--sl-cell)] p-8 lg:p-10">
                  <div className="lg:sticky lg:top-24 space-y-6">
                    <div className="space-y-2">
                      <span className="sl-label block">Pre-Execution Gate</span>
                      <h2 className="font-display text-3xl sm:text-4xl tracking-[-0.02em] text-[var(--sl-ink)]">
                        <span className="block font-[230]">Security</span>
                        <span className="block font-[760]">Harness</span>
                      </h2>
                      <p className="text-xs text-[var(--sl-soft)] leading-relaxed pt-1">
                        Eight deterministic checkpoints inspect, isolate, and verify every invoice before a payment draft is permitted. Click any row to inspect telemetry.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[var(--sl-line)]">
                      <button
                        onClick={toggleDetectorBypass}
                        className={`px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.09em] border flex items-center gap-1.5 transition-colors ${
                          detectorBypass
                            ? 'bg-[var(--sl-accent)] text-[#101014] border-[var(--sl-accent)]'
                            : 'bg-[var(--sl-paper)] text-[var(--sl-soft)] border-[var(--sl-line)] hover:text-[var(--sl-ink)]'
                        }`}
                      >
                        <Sliders className="w-3.5 h-3.5" />
                        <span>Bypass: {detectorBypass ? 'ON' : 'OFF'}</span>
                      </button>

                      <button
                        onClick={resetPipeline}
                        disabled={isRunning}
                        className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.09em] border border-[var(--sl-line)] bg-[var(--sl-paper)] text-[var(--sl-soft)] hover:text-[var(--sl-ink)] flex items-center gap-1.5 disabled:opacity-40"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>

                    <div className="p-4 border border-[var(--sl-line)] bg-[var(--sl-paper)] text-xs text-[var(--sl-soft)] space-y-1">
                      <span className="sl-label block text-[10px]">Invariant Rule</span>
                      <p>
                        A document may supply invoice data; only operator policy and ERP records grant permission.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8 bg-[var(--sl-paper)]">
                  <PipelineTimeline />
                </div>
              </section>

              {/* Band 5: Spacious 50/50 Output Split (Drafts & Cryptographic Audit) */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-[1px] bg-[var(--sl-line)] flex-1">
                <div className="bg-[var(--sl-paper)]">
                  <DraftsTable />
                </div>
                <div className="bg-[var(--sl-paper)]">
                  <AuditTrailPanel />
                </div>
              </section>
            </>
          )}

          {activeTab === 'quarantine' && (
            <section id="quarantine-section">
              <QuarantineView />
            </section>
          )}
          {activeTab === 'vendors' && (
            <section id="vendors-section">
              <VendorsView />
            </section>
          )}
          {activeTab === 'audit' && (
            <section id="audit-section">
              <AuditAndDraftsView />
            </section>
          )}
        </main>

        {/* Band 6: Nocturna Night Screen Footer */}
        <footer className="border-t border-[var(--sl-line)] px-8 lg:px-10 py-10 bg-[#101014] text-[#a9abb6] space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
            <motion.p
              initial={{ clipPath: 'inset(100% 0 0 0)', y: 20, opacity: 0 }}
              whileInView={{ clipPath: 'inset(0% 0 0 0)', y: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-5xl tracking-[-0.03em] leading-none text-white"
            >
              <span className="font-[230]">INJEX</span>
              <span className="font-[760]">IS</span>
            </motion.p>
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.09em]">
              <motion.div style={{ rotate: scrollStarRotate }}>
                <NocturnaStar spin={false} className="w-4 h-4 text-[var(--sl-accent)]" />
              </motion.div>
              <span>AI Security Runtime</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 text-[12px] uppercase tracking-[0.09em]">
            <span>Simulated Drafts Only • No Real Payments</span>
            <div className="flex items-center gap-6">
              <button onClick={() => setActiveTab('quarantine')} className="nc-link text-white">
                <span>Quarantine</span>
                <ArrowUpRight className="w-3.5 h-3.5 nc-link-icon" />
              </button>
              <button onClick={() => setActiveTab('vendors')} className="nc-link text-white">
                <span>Vendors</span>
                <ArrowUpRight className="w-3.5 h-3.5 nc-link-icon" />
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <DecisionCardModal />
      <SecurityLaneQuarantineModal />
      <EmailConnectModal open={emailModalOpen} onClose={() => setEmailModalOpen(false)} />
    </div>
  );
};
