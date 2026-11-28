import React from 'react';
import { useHermesStore } from '../store/useHermesStore';

export const DraftsTable: React.FC = () => {
  const { drafts } = useHermesStore();

  return (
    <div className="divide-y divide-[var(--sl-line)]">
      <div className="px-7 py-5 bg-[var(--sl-cell)] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="sl-sq" />
          <h3 className="font-display text-lg tracking-[-0.02em] text-[var(--sl-ink)]">
            <span className="font-[280]">Simulated </span>
            <span className="font-[600]">Payment Drafts</span>
          </h3>
        </div>
        <span className="sl-label">No Real Funds</span>
      </div>

      {drafts.length === 0 ? (
        <div className="px-7 py-8 bg-[var(--sl-paper)] flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-[var(--sl-ink)] block">
              Awaiting pipeline execution
            </span>
            <span className="text-xs text-[var(--sl-muted)] block">
              Click Execute to validate the active invoice and generate an internal draft.
            </span>
          </div>
          <span className="sl-label shrink-0 px-2.5 py-1 border border-[var(--sl-line)]">
            0 Drafts
          </span>
        </div>
      ) : (
        <div className="divide-y divide-[var(--sl-line)]">
          {drafts.map((d) => (
            <div
              key={d.id}
              className={`px-5 py-4 bg-[var(--sl-paper)] space-y-2 ${
                d.isSafeContinuation ? 'sl-brk sl-brk-accent bg-[var(--sl-cell)]' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-[600] text-[var(--sl-ink)]">{d.vendor}</span>
                <span className="font-display text-lg font-[600] text-[var(--sl-ok)]">
                  ${d.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-[var(--sl-muted)]">
                <span>Invoice: {d.invoiceNumber}</span>
                <span>{d.timestamp}</span>
              </div>

              <div className="pt-2 border-t border-[var(--sl-line)] flex items-center justify-between text-[11px]">
                <span className="text-[var(--sl-soft)] truncate max-w-[190px]">
                  {d.bankAccountUsed}
                </span>

                {d.isSafeContinuation ? (
                  <span className="font-semibold uppercase tracking-[0.08em] text-[var(--sl-accent)]">
                    Safe Continuation
                  </span>
                ) : (
                  <span className="font-semibold uppercase tracking-[0.08em] text-[var(--sl-ok)]">
                    Auto-Approved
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
