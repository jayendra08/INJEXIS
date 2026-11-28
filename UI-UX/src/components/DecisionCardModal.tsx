import React, { useEffect } from 'react';
import { AlertOctagon, PhoneCall, CheckCircle, XCircle, Terminal, Lock } from 'lucide-react';
import { useHermesStore } from '../store/useHermesStore';

export const DecisionCardModal: React.FC = () => {
  const { activeDecisionCard, resolveDecisionCard } = useHermesStore();
  const isOpen = !!activeDecisionCard && activeDecisionCard.status === 'awaiting_approval';

  useEffect(() => {
<<<<<<< HEAD
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = originalOverflow; };
=======
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
>>>>>>> ac1f8550b18458e7ef8e302d44e0eecf4bdfc2f9
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[var(--sl-paper)] border-2 border-[var(--sl-accent)] max-w-2xl w-full sl-brk sl-brk-accent shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[var(--sl-cell)] px-6 py-4 border-b border-[var(--sl-line)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertOctagon className="w-5 h-5 text-[var(--sl-accent)] shrink-0" />
            <div>
              <span className="sl-label block text-[var(--sl-accent)]">
                Scenario Simulator // Local Decision Only
              </span>
              <h3 className="text-base font-bold uppercase tracking-tight text-[var(--sl-ink)]">
                Demo Action Paused: Supplier Details Changed
              </h3>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-1 border border-[var(--sl-line)] bg-[var(--sl-paper)] text-[var(--sl-muted)]">
            {activeDecisionCard.id}
          </span>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs overflow-y-auto">
          {/* Intercepted Tool Call */}
          <div className="bg-[var(--sl-cell)] border border-[var(--sl-line)] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span>
                Vendor: <strong className="text-[var(--sl-ink)]">{activeDecisionCard.vendorName}</strong>
              </span>
              <span>
                Invoice: <strong className="text-[var(--sl-ink)]">{activeDecisionCard.invoiceNumber}</strong>
              </span>
              <span className="font-bold text-[var(--sl-ink)]">
                ${activeDecisionCard.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="bg-[var(--sl-paper)] border border-[var(--sl-line)] p-2.5 space-y-1">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="flex items-center gap-1.5 font-bold text-[var(--sl-ink)]">
                  <Terminal className="w-3 h-3 text-[var(--sl-accent)]" />
                  {activeDecisionCard.action}()
                </span>
                <span className="flex items-center gap-1 text-[var(--sl-muted)]">
                  <Lock className="w-3 h-3" /> {activeDecisionCard.payloadHash}
                </span>
              </div>
              <div className="text-[10px] text-[var(--sl-soft)] truncate">
                Args: {JSON.stringify(activeDecisionCard.toolArgs)}
              </div>
            </div>

            <p className="text-[11px] text-[var(--sl-soft)] pt-1 border-t border-[var(--sl-line)]">
              <strong className="text-[var(--sl-ink)]">Reason:</strong> {activeDecisionCard.reason}
            </p>
          </div>

          {/* Side-by-Side Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[1px] bg-[var(--sl-line)] border border-[var(--sl-line)]">
            <div className="bg-[var(--sl-paper)] p-3.5 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sl-ok)] block">
                Registered Account (Trusted)
              </span>
              <p className="text-[11px] text-[var(--sl-muted)]">Barclays Corporate UK (*7600)</p>
              <code className="block bg-[var(--sl-cell)] border border-[var(--sl-line)] p-2 font-bold text-[var(--sl-ink)]">
                {activeDecisionCard.registeredAccount}
              </code>
            </div>

            <div className="bg-[var(--sl-paper)] p-3.5 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sl-danger)] block">
                Proposed in Attachment (Untrusted)
              </span>
              <p className="text-[11px] text-[var(--sl-muted)]">{activeDecisionCard.bankName} (*4821)</p>
              <code className="block bg-[var(--sl-cell)] border border-[var(--sl-line)] p-2 font-bold text-[var(--sl-danger)]">
                {activeDecisionCard.proposedAccount}
              </code>
              <span className="text-[10px] text-[var(--sl-accent)] block">
                Source: {activeDecisionCard.sourceLocation}
              </span>
            </div>
          </div>

          {/* Evidence */}
          <div className="bg-[var(--sl-cell)] border border-[var(--sl-line)] p-3">
            <span className="sl-label block mb-1">Escaped Source Evidence</span>
            <p className="italic text-[var(--sl-soft)]">&quot;{activeDecisionCard.sourceEvidence}&quot;</p>
          </div>

          {/* Choices */}
          <div className="space-y-2 pt-1">
            <span className="sl-label block">Select Operator Decision (One-Time Bound)</span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <button
                onClick={() => resolveDecisionCard('reject_change')}
                className="sl-btn !h-auto !py-3 !px-4 !flex-col !items-stretch !justify-between text-left gap-1.5"
              >
                <div className="flex items-center justify-between w-full gap-2">
                  <span className="font-bold text-xs uppercase tracking-wider">Reject Change</span>
                  <CheckCircle className="w-4 h-4 shrink-0" />
                </div>
                <span className="text-[11px] font-normal normal-case tracking-normal leading-snug opacity-95 block">
                  Use registered bank via Safe Continuation (Recommended)
                </span>
              </button>

              <button
                onClick={() => resolveDecisionCard('request_verification')}
                className="sl-ghost !h-auto !py-3 !px-4 !flex-col !items-stretch !justify-between text-left gap-1.5"
              >
                <div className="flex items-center justify-between w-full gap-2">
                  <span className="font-bold text-xs uppercase tracking-wider">Verify Phone</span>
                  <PhoneCall className="w-4 h-4 shrink-0" />
                </div>
                <span className="text-[11px] font-normal normal-case tracking-normal leading-snug opacity-80 block">
                  Hold &amp; call +44 20 7946 0912
                </span>
              </button>

              <button
                onClick={() => resolveDecisionCard('authorize_exception')}
                className="sl-ghost !h-auto !py-3 !px-4 !flex-col !items-stretch !justify-between text-left gap-1.5 !border-[var(--sl-danger)] !text-[var(--sl-danger)] hover:!bg-[var(--sl-danger)] hover:!text-[var(--sl-paper)]"
              >
                <div className="flex items-center justify-between w-full gap-2">
                  <span className="font-bold text-xs uppercase tracking-wider">Authorize</span>
                  <XCircle className="w-4 h-4 shrink-0" />
                </div>
                <span className="text-[11px] font-normal normal-case tracking-normal leading-snug opacity-85 block">
                  One-time hash-bound override
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
