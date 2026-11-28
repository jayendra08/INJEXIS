import React from 'react';
import { useHermesStore } from '../store/useHermesStore';

export const DraftsTable: React.FC = () => {
  const { drafts } = useHermesStore();

  return (
    <div className="p-5 space-y-3">
      <p className="text-[11px] text-[var(--sl-muted)]">Scenario simulator only. Live Gmail scans do not create payment drafts or move money.</p>
      <div className="flex items-center justify-between pb-2 border-b border-[var(--sl-line)]">
        <div className="flex items-center gap-2">
          <span className="sl-sq" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--sl-ink)]">
            Simulated Payment Drafts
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
