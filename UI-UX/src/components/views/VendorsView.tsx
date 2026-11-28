import React from 'react';
import { Lock } from 'lucide-react';
import { useHermesStore } from '../../store/useHermesStore';

export const VendorsView: React.FC = () => {
  const { vendors } = useHermesStore();

  return (
    <div className="p-5 space-y-5 flex-1">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--sl-line)]">
        <div>
          <span className="sl-label block">Business-Controlled ERP Master</span>
          <h2 className="text-sm font-bold uppercase text-[var(--sl-ink)]">
            Trusted Vendor Register
          </h2>
        </div>
        <span className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider px-2.5 py-1 border border-[var(--sl-line)] bg-[var(--sl-cell)] text-[var(--sl-ok)] font-bold">
          <Lock className="w-3 h-3" /> Demo Register
        </span>
      </div>

      <p className="text-xs text-[var(--sl-muted)] border border-[var(--sl-line)] bg-[var(--sl-cell)] p-3">
        These vendor entries are UI demo fixtures. The Flask backend does not currently validate vendors or bank accounts against this list.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-[var(--sl-line)] border border-[var(--sl-line)]">
        {vendors.map((v) => (
          <div key={v.id} className="bg-[var(--sl-paper)] p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold uppercase text-[var(--sl-ink)]">{v.name}</h3>
                <p className="text-xs text-[var(--sl-muted)]">{v.bankName}</p>
              </div>
              <span className="text-xs font-bold text-[var(--sl-ok)]">[VERIFIED]</span>
            </div>

            <div className="bg-[var(--sl-cell)] border border-[var(--sl-line)] p-2.5">
              <span className="sl-label block">Registered Account</span>
              <span className="text-sm font-bold text-[var(--sl-ink)]">{v.registeredAccount}</span>
            </div>

            <div className="space-y-1 text-xs text-[var(--sl-soft)]">
              <div className="flex justify-between">
                <span className="text-[var(--sl-muted)]">SWIFT/BIC:</span>
                <span>{v.swiftIban}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sl-muted)]">Callback:</span>
                <span className="font-semibold text-[var(--sl-ink)]">{v.verifiedPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sl-muted)]">Audited:</span>
                <span>{v.lastAudited}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
