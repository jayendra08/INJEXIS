import React, { useEffect, useState } from 'react';
import { useHermesStore } from '../store/useHermesStore';
import { useShallow } from 'zustand/react/shallow';
import { getStoredInvoiceDrafts, type StoredInvoiceDraft } from '../services/gmail';

export const DraftsTable: React.FC = () => {
  const { drafts, gmailInvoices } = useHermesStore(useShallow((state) => ({
    drafts: state.drafts,
    gmailInvoices: state.gmailInvoices,
  })));
  const [liveDrafts, setLiveDrafts] = useState<StoredInvoiceDraft[]>([]);

  const invoiceRevision = gmailInvoices.map((invoice) => `${invoice.id}:${invoice.agent_status || ''}`).join('|');
  const pendingSummaryIds = gmailInvoices
    .filter((invoice) => invoice.agent_status === 'Gemini summary queued')
    .map((invoice) => invoice.id);

  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    let attempts = 0;

    const refreshDrafts = async () => {
      try {
        const savedDrafts = await getStoredInvoiceDrafts();
        if (!active) return;
        savedDrafts.sort((left, right) => {
          const leftTime = Date.parse(left.draft.created_at || left.received_at) || 0;
          const rightTime = Date.parse(right.draft.created_at || right.received_at) || 0;
          return rightTime - leftTime;
        });
        setLiveDrafts(savedDrafts);
        attempts += 1;
        const waitingForSummary = pendingSummaryIds.some(
          (invoiceId) => !savedDrafts.some((draft) => draft.id === invoiceId),
        );
        if (waitingForSummary && attempts < 30) {
          timer = window.setTimeout(() => { void refreshDrafts(); }, 2000);
        }
      } catch {
        // Keep the last loaded drafts visible if a temporary refresh fails.
        attempts += 1;
        if (active && pendingSummaryIds.length > 0 && attempts < 30) {
          timer = window.setTimeout(() => { void refreshDrafts(); }, 2000);
        }
      }
    };

    void refreshDrafts();
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [invoiceRevision]);

  return (
    <div className="p-5 space-y-3">
      <div className="space-y-2">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--sl-line)]">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--sl-ink)]">Summarized drafts</h3>
          <span className="sl-label">LOCAL ONLY</span>
        </div>
        <p className="text-[11px] text-[var(--sl-muted)]">Created only after security checks pass. Draft text is shown for human review; no email is sent and no payment is made.</p>
        {liveDrafts.length === 0 ? (
          <div className="py-5 text-center text-xs text-[var(--sl-muted)] border border-dashed border-[var(--sl-line)] bg-[var(--sl-cell)]">
            {pendingSummaryIds.length > 0
              ? 'The invoice passed security. Its summary draft is being generated and will appear here automatically.'
              : 'No saved invoice drafts yet. A draft appears here after a security-cleared invoice has a local review draft.'}
          </div>
        ) : (
          <div className="space-y-2">
            {liveDrafts.map((invoice) => (
              <article key={invoice.id} className="p-3.5 border border-[var(--sl-line)] bg-[var(--sl-cell)] space-y-1.5">
                <p className="font-bold text-sm text-[var(--sl-ink)]">{invoice.draft.subject}</p>
                <p className="text-xs text-[var(--sl-soft)] whitespace-pre-wrap">{invoice.draft.body}</p>
                <p className="text-[11px] text-[var(--sl-muted)]">Source email: {invoice.email_subject} | {invoice.sender_email || invoice.sender}</p>
                <p className="text-[11px] text-[var(--sl-muted)]">Invoice {invoice.invoice_number} | {invoice.total} | Created {invoice.draft.created_at ? new Date(invoice.draft.created_at).toLocaleString() : 'time unavailable'} | {invoice.draft.status}</p>
              </article>
            ))}
          </div>
        )}
      </div>
      <p className="text-[11px] text-[var(--sl-muted)]">Scenario-generated payment drafts below are simulated and never move real funds.</p>
      <div className="flex items-center justify-between pb-2 border-b border-[var(--sl-line)]">
        <div className="flex items-center gap-2">
          <span className="sl-sq" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--sl-ink)]">
            Scenario Simulator Drafts
          </h3>
        </div>
        <span className="sl-label">No Real Funds</span>
      </div>

      {drafts.length === 0 ? (
        <div className="py-8 text-center text-xs text-[var(--sl-muted)] border border-dashed border-[var(--sl-line)] bg-[var(--sl-cell)]">
          No drafts created yet. Click EXECUTE to process an invoice.
        </div>
      ) : (
        <div className="space-y-2">
          {drafts.map((d) => (
            <div
              key={d.id}
              className={`p-3.5 border border-[var(--sl-line)] bg-[var(--sl-cell)] space-y-1.5 ${
                d.isSafeContinuation ? 'sl-brk sl-brk-accent' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[var(--sl-ink)]">{d.vendor}</span>
                <span className="font-bold text-sm text-[var(--sl-ok)]">
                  ${d.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-[var(--sl-muted)]">
                <span>Invoice: {d.invoiceNumber}</span>
                <span>{d.timestamp}</span>
              </div>

              <div className="pt-1.5 border-t border-[var(--sl-line)] flex items-center justify-between text-[11px]">
                <span className="text-[var(--sl-soft)] truncate max-w-[190px]">
                  {d.bankAccountUsed}
                </span>

                {d.isSafeContinuation ? (
                  <span className="font-bold uppercase text-[var(--sl-accent)]">
                    [Safe Continuation]
                  </span>
                ) : (
                  <span className="font-bold uppercase text-[var(--sl-ok)]">
                    [Auto-Approved]
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
