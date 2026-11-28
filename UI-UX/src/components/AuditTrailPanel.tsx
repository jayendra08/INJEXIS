import React from 'react';
import { useHermesStore } from '../store/useHermesStore';
import { AuditEvent } from '../types';

export const AuditTrailPanel: React.FC = () => {
  const { auditLogs, gmailInvoices } = useHermesStore();

  const getTag = (type: AuditEvent['eventType']) => {
    switch (type) {
      case 'SUCCESS':
        return <span className="text-[10px] font-bold text-[var(--sl-ok)]">[ALLOWED]</span>;
      case 'SECURITY_FLAG':
        return <span className="text-[10px] font-bold text-[var(--sl-accent)]">[QUARANTINE]</span>;
      case 'POLICY_BLOCKED':
        return <span className="text-[10px] font-bold text-[var(--sl-danger)]">[BLOCKED]</span>;
      case 'APPROVAL_HELD':
        return <span className="text-[10px] font-bold text-[var(--sl-accent)]">[HITL HELD]</span>;
      case 'SAFE_RECOVERY':
        return <span className="text-[10px] font-bold text-[var(--sl-ok)]">[RECOVERED]</span>;
      default:
        return <span className="text-[10px] font-bold text-[var(--sl-muted)]">[INFO]</span>;
    }
  };

  return (
    <div className="p-5 space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--sl-line)]">
        <div className="flex items-center gap-2">
          <span className="sl-sq" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--sl-ink)]">
            Scenario Simulation Audit
          </h3>
        </div>
        <span className="sl-label">Demo events</span>
      </div>

      <div className="border border-[var(--sl-line)] bg-[var(--sl-cell)] p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <strong className="sl-label">Recent backend Gmail scans</strong>
          <span className="text-[10px] text-[var(--sl-muted)]">in-memory results</span>
        </div>
        {gmailInvoices.length ? gmailInvoices.map((invoice) => (
          <div key={`gmail-audit-${invoice.id}`} className="border-t border-[var(--sl-line)] pt-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <strong className="text-[var(--sl-ink)]">{invoice.subject}</strong>
              <span className={invoice.guard_status === 'Needs human review' ? 'text-[var(--sl-accent)]' : 'text-[var(--sl-ok)]'}>{invoice.guard_status}</span>
            </div>
            <p className="text-[var(--sl-muted)]">Route: {invoice.policy_route?.decision || 'not available'} | Agent: {invoice.agent_status || 'not run'}</p>
            {invoice.review_reasons.length > 0 && <p className="text-[11px] text-[var(--sl-accent)]">{invoice.review_reasons.join('; ')}</p>}
          </div>
        )) : <p className="text-xs text-[var(--sl-muted)]">No live Gmail scan records loaded.</p>}
      </div>

      <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
        {auditLogs.map((log) => (
          <div
            key={log.id}
            className="p-3.5 border border-[var(--sl-line)] bg-[var(--sl-cell)] text-xs space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--sl-muted)]">{log.timestamp}</span>
                <span className="text-[11px] font-semibold text-[var(--sl-ink)] bg-[var(--sl-faint)] px-1.5 py-0.5">
                  {log.stage}
                </span>
              </div>
              {getTag(log.eventType)}
            </div>

            <p className="text-[var(--sl-soft)] leading-snug">{log.summary}</p>

            {log.evidence && (
              <p className="text-[11px] text-[var(--sl-danger)] bg-[var(--sl-paper)] p-2 border border-[var(--sl-line)] truncate">
                {log.evidence}
              </p>
            )}

            <div className="text-[10.5px] text-[var(--sl-muted)] truncate">{log.hash}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
