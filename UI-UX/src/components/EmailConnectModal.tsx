import React, { useEffect, useState } from 'react';
import {
  X,
  Play,
  Mail,
  RefreshCw,
  Radio,
  Unplug,
} from 'lucide-react';
import { startGmailAutomation, stopGmailAutomation } from '../services/gmail';
import { publishGmailAutomationStatus, refreshGmailAutomationStatus, useGmailAutomationStore } from '../store/useGmailAutomationStore';
import { useHermesStore } from '../store/useHermesStore';
import { useShallow } from 'zustand/react/shallow';
import { toast } from 'sonner';
import { LiveInvoiceCard } from './LiveInvoiceCard';

const localDateValue = (date: Date): string => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
};

const dateDaysAgoValue = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return localDateValue(date);
};

interface EmailConnectModalProps {
  open: boolean;
  onClose: () => void;
}

export const EmailConnectModal: React.FC<EmailConnectModalProps> = ({ open, onClose }) => {
  const {
    connectedEmail,
    gmailInvoices,
    hasMoreGmailInvoices,
    isLoadingMoreGmailInvoices,
    loadMoreGmailInvoices,
    isFetchingInvoices,
    gmailFetchError,
    refreshGmailConnection,
    disconnectEmailAccount,
    clearGmailInvoices,
    loadGmailInvoices,
    selectedGmailInvoiceId,
    selectGmailInvoice,
    reviewDecisions,
    recordInvoiceReviewDecision,
    isRunning,
  } = useHermesStore(useShallow((state) => ({
    connectedEmail: state.connectedEmail,
    gmailInvoices: state.gmailInvoices,
    hasMoreGmailInvoices: state.hasMoreGmailInvoices,
    isLoadingMoreGmailInvoices: state.isLoadingMoreGmailInvoices,
    loadMoreGmailInvoices: state.loadMoreGmailInvoices,
    isFetchingInvoices: state.isFetchingInvoices,
    gmailFetchError: state.gmailFetchError,
    refreshGmailConnection: state.refreshGmailConnection,
    disconnectEmailAccount: state.disconnectEmailAccount,
    clearGmailInvoices: state.clearGmailInvoices,
    loadGmailInvoices: state.loadGmailInvoices,
    selectedGmailInvoiceId: state.selectedGmailInvoiceId,
    selectGmailInvoice: state.selectGmailInvoice,
    reviewDecisions: state.reviewDecisions,
    recordInvoiceReviewDecision: state.recordInvoiceReviewDecision,
    isRunning: state.isRunning,
  })));

  const [activeTab, setActiveTab] = useState<'inbox' | 'connect'>('inbox');
  const automationStatus = useGmailAutomationStore((state) => state.status);
  const [automationBusy, setAutomationBusy] = useState(false);
  const [backfillStartDate, setBackfillStartDate] = useState(() => dateDaysAgoValue(90));
  const [backfillEndDate, setBackfillEndDate] = useState(() => localDateValue(new Date()));

  useEffect(() => {
    if (!open) return;
    void loadGmailInvoices();
    void refreshGmailAutomationStatus().catch(() => undefined);
  }, [open, loadGmailInvoices]);

  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = originalOverflow; };
  }, [open]);

  if (!open) return null;

  const handleGoogleConnect = () => {
    window.location.assign('/connect?source=ui');
  };

  const handleAutomationStart = async (mode: 'monitor' | 'backfill') => {
    setAutomationBusy(true);
    if (mode === 'monitor') clearGmailInvoices();
    try {
      const status = await startGmailAutomation({
        mode,
        query: 'in:inbox newer_than:30d {invoice bill receipt}',
        dateFrom: backfillStartDate,
        dateTo: backfillEndDate,
        maxMessages: 2,
      });
      publishGmailAutomationStatus(status);
      window.dispatchEvent(new Event('invoiceguard:automation-wakeup'));
      toast.success(mode === 'monitor' ? 'Inbox monitoring started.' : `Invoice backfill started for ${backfillStartDate} through ${backfillEndDate}.`);
    } catch (error) {
      if (mode === 'monitor') void loadGmailInvoices();
      void refreshGmailAutomationStatus().catch(() => undefined);
      toast.error(error instanceof Error ? error.message : 'Could not start Gmail automation.');
    } finally {
      setAutomationBusy(false);
    }
  };

  const handleAutomationStop = async () => {
    setAutomationBusy(true);
    try {
      publishGmailAutomationStatus(await stopGmailAutomation());
      window.dispatchEvent(new Event('invoiceguard:automation-wakeup'));
      toast.info('Automation will stop after the current message finishes.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not stop Gmail automation.');
    } finally {
      setAutomationBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-[var(--sl-paper)] border border-[var(--sl-line)] sl-brk max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[var(--sl-cell)] px-6 py-4 border-b border-[var(--sl-line)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[var(--sl-accent)] flex items-center justify-center text-[var(--sl-on-accent)] font-bold shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <span className="sl-label block text-xs">Google Account Connection // Read-Only</span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--sl-ink)]">
                Mailbox Connection &amp; Invoice Scan
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--sl-muted)] hover:text-[var(--sl-ink)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center border-b border-[var(--sl-line)] bg-[var(--sl-paper)] px-6">
          <button
            onClick={() => setActiveTab('inbox')}
            className={`py-3 px-4 text-xs uppercase tracking-wider font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'inbox'
                ? 'border-[var(--sl-accent)] text-[var(--sl-ink)]'
                : 'border-transparent text-[var(--sl-muted)] hover:text-[var(--sl-ink)]'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Inbox</span>
          </button>

          <button
            onClick={() => setActiveTab('connect')}
            className={`py-3 px-4 text-xs uppercase tracking-wider font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'connect'
                ? 'border-[var(--sl-accent)] text-[var(--sl-ink)]'
                : 'border-transparent text-[var(--sl-muted)] hover:text-[var(--sl-ink)]'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Connection Settings</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Tab 1: Live Inbound Vendor Mailbox */}
          {activeTab === 'inbox' && (
            <div className="space-y-4">
              {/* Live Google account connection status. */}
              <div className="bg-[var(--sl-cell)] border border-[var(--sl-line)] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${connectedEmail.status === 'connected' ? 'bg-[var(--sl-ok)]' : 'bg-[var(--sl-muted)]'}`} />
                  <div>
                    <span className="text-xs font-bold text-[var(--sl-ink)] block">
                      {connectedEmail.email}
                    </span>
                    <span className="text-[11px] text-[var(--sl-muted)]">
                      Google Workspace | Read-only connection | Last checked: {connectedEmail.lastSyncedAt}
                    </span>
                  </div>
                </div>
                <button
                  onClick={async () => { await refreshGmailConnection(); await loadGmailInvoices(); await refreshGmailAutomationStatus(); }}
                  className="sl-ghost !py-1 !px-2.5"
                  title="Check the backend Gmail connection and recent scan results"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span className="text-xs">Refresh Status</span>
                </button>
              </div>

              <section className="border border-[var(--sl-line)] bg-[var(--sl-cell)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="sl-label block">Automatic inbox processing</span>
                    <p className="text-xs text-[var(--sl-muted)] mt-1">Monitoring uses the existing Gmail read-only OAuth token and checks about every {automationStatus?.poll_interval_seconds || 3} seconds. Keep Flask running.</p>
                  </div>
                  <span className={`sl-label ${automationStatus?.running ? 'text-[var(--sl-ok)]' : 'text-[var(--sl-muted)]'}`}>{automationStatus?.running ? `${automationStatus.mode} running` : 'stopped'}</span>
                </div>
                <p className="text-xs text-[var(--sl-soft)]">Starting monitoring records current matching mail as existing; it scans only new matching messages. Use backfill to process older invoices (up to 2 messages per run). Background monitoring uses Gmail API read-only calls; it does not send mail or make payments.</p>
                {automationStatus?.running ? (
                  <p className="border border-[var(--sl-line)] bg-[var(--sl-paper)] px-3 py-2 text-xs text-[var(--sl-ink)]" role="status" aria-live="polite">
                    <span className="sl-label mr-2">Background scan</span>
                    {automationStatus.message || 'Monitoring Gmail for new matching mail.'}
                  </p>
                ) : automationStatus?.message ? (
                  <p className="text-xs text-[var(--sl-ink)]">{automationStatus.message}</p>
                ) : null}
                {automationStatus?.last_error && <p className="text-xs text-[var(--sl-danger)]">{automationStatus.last_error}</p>}
                {automationStatus?.last_checked && <p className="text-[11px] text-[var(--sl-muted)]">Last check: {new Date(automationStatus.last_checked).toLocaleString()} | Ready: {automationStatus.counts.ready || 0} | Quarantined: {automationStatus.counts.quarantined || 0} | Errors: {automationStatus.counts.error || 0}</p>}
                <div className="flex flex-wrap items-center gap-2">
                  {automationStatus?.running ? (
                    <button type="button" onClick={() => void handleAutomationStop()} disabled={automationBusy} className="sl-ghost disabled:opacity-50"><span>Stop automation</span></button>
                  ) : (
                    <>
                      <button type="button" onClick={() => void handleAutomationStart('monitor')} disabled={connectedEmail.status !== 'connected' || automationBusy || isFetchingInvoices || isRunning} className="sl-btn disabled:opacity-50"><Play className="w-3.5 h-3.5" /><span>Start monitoring new mail</span></button>
                      <label className="text-xs text-[var(--sl-muted)] flex items-center gap-2">From
                        <input type="date" value={backfillStartDate} max={backfillEndDate || localDateValue(new Date())} onChange={(event) => setBackfillStartDate(event.target.value)} className="bg-[var(--sl-paper)] border border-[var(--sl-line)] px-2 py-1 text-xs text-[var(--sl-ink)]" />
                      </label>
                      <label className="text-xs text-[var(--sl-muted)] flex items-center gap-2">To
                        <input type="date" value={backfillEndDate} min={backfillStartDate} max={localDateValue(new Date())} onChange={(event) => setBackfillEndDate(event.target.value)} className="bg-[var(--sl-paper)] border border-[var(--sl-line)] px-2 py-1 text-xs text-[var(--sl-ink)]" />
                      </label>
                      <button type="button" onClick={() => void handleAutomationStart('backfill')} disabled={connectedEmail.status !== 'connected' || automationBusy || isFetchingInvoices || isRunning || !backfillStartDate || !backfillEndDate || backfillStartDate > backfillEndDate} className="sl-ghost disabled:opacity-50"><RefreshCw className="w-3.5 h-3.5" /><span>Backfill selected dates</span></button>
                    </>
                  )}
                </div>
              </section>

              {gmailFetchError && <div className="border border-[var(--sl-danger)] bg-[var(--sl-cell)] p-3 text-xs text-[var(--sl-danger)]">{gmailFetchError}</div>}
              {isFetchingInvoices && <div className="text-xs text-[var(--sl-muted)]">The backend is fetching emails and running the configured parser and security checks. This can take a while for attachments.</div>}
              {gmailInvoices.length > 0 && <div className="flex items-center justify-between"><span className="sl-label">Backend scan results</span><span className="text-xs text-[var(--sl-muted)]">{gmailInvoices.length} invoice candidate(s)</span></div>}
              {gmailInvoices.map((invoice) => (
                <LiveInvoiceCard
                  key={invoice.id}
                  invoice={invoice}
                  selectedForExecution={selectedGmailInvoiceId === invoice.id}
                  onUseForExecution={() => selectGmailInvoice(invoice.id)}
                  selectionDisabled={isRunning || automationStatus?.running}
                  reviewDecision={reviewDecisions[invoice.id]}
                  onReviewDecision={(decision) => recordInvoiceReviewDecision(invoice.id, decision)}
                  reviewDisabled={isRunning || automationStatus?.running}
                />
              ))}
              {hasMoreGmailInvoices && (
                <div className="flex justify-center py-2">
                  <button
                    type="button"
                    onClick={() => void loadMoreGmailInvoices()}
                    disabled={isLoadingMoreGmailInvoices}
                    className="sl-ghost disabled:opacity-50"
                  >
                    {isLoadingMoreGmailInvoices ? 'Loading older results...' : 'Load older invoice results'}
                  </button>
                </div>
              )}
              {!isFetchingInvoices && !gmailFetchError && gmailInvoices.length === 0 && (
                <div className="border border-[var(--sl-line)] bg-[var(--sl-cell)] p-6 text-center space-y-2">
                  <Mail className="w-5 h-5 mx-auto text-[var(--sl-muted)]" />
                  <p className="text-sm font-semibold text-[var(--sl-ink)]">No invoice results loaded</p>
                  <p className="text-xs text-[var(--sl-muted)]">Fetched invoice scan results will appear here. Start monitoring new mail or backfill a date range below.</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Connection Settings */}
          {activeTab === 'connect' && (
            <div className="space-y-5">
              <div className="p-4 border border-[var(--sl-line)] bg-[var(--sl-cell)] space-y-2">
                <span className="sl-label block">Google Workspace / Gmail</span>
                <p className="text-xs text-[var(--sl-soft)]">
                  Sign in with Google through the existing Flask backend. InvoiceGuard requests Gmail read-only access and stores the OAuth token locally in the backend data folder.
                </p>
              </div>

              <div className="p-4 border border-[var(--sl-line)] bg-[var(--sl-cell)] space-y-1">
                <span className="sl-label block">Connection status</span>
                <span className="text-sm font-bold text-[var(--sl-ink)]">
                  {connectedEmail.status === 'connected' ? connectedEmail.email : connectedEmail.email === 'Backend unavailable' ? 'Backend unavailable' : 'Not connected'}
                </span>
                <p className="text-xs text-[var(--sl-muted)]">
                  Scope: Gmail read-only. Start monitoring from the Inbox tab when you want automatic fetch-and-scan; payment processing stays disabled.
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--sl-line)]">
                {connectedEmail.status === 'connected' ? (
                  <button
                    type="button"
                    onClick={() => void disconnectEmailAccount()}
                    className="sl-ghost text-[var(--sl-danger)] !border-[var(--sl-danger)] hover:!bg-[var(--sl-danger)] hover:!text-white"
                  >
                    <Unplug className="w-3.5 h-3.5" />
                    <span>Disconnect Google Account</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => void refreshGmailConnection()} className="sl-ghost">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh Status</span>
                  </button>
                  <button type="button" onClick={handleGoogleConnect} className="sl-btn">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{connectedEmail.status === 'connected' ? 'Reconnect with Google' : 'Continue with Google'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
