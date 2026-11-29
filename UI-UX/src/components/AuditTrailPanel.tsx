import React from 'react';
import { useHermesStore } from '../store/useHermesStore';
import { useShallow } from 'zustand/react/shallow';
import { AuditEvent } from '../types';

export const AuditTrailPanel: React.FC = () => {
  const { auditLogs } = useHermesStore(useShallow((state) => ({ auditLogs: state.auditLogs })));

  const getTag = (type: AuditEvent['eventType']) => {
    switch (type) {
      case 'SUCCESS':
        return <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sl-ok)]">[ALLOWED]</span>;
      case 'SECURITY_FLAG':
        return <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sl-accent)]">[QUARANTINE]</span>;
      case 'POLICY_BLOCKED':
        return <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sl-danger)]">[BLOCKED]</span>;
      case 'APPROVAL_HELD':
        return <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sl-accent)]">[HITL HELD]</span>;
      case 'SAFE_RECOVERY':
        return <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sl-ok)]">[RECOVERED]</span>;
      default:
        return <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sl-muted)]">[INFO]</span>;
    }
  };

  return (
    <div className="flex flex-col divide-y divide-[var(--sl-line)]">
      <div className="px-7 py-5 bg-[var(--sl-cell)] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="sl-sq" />
          <h3 className="font-display text-lg tracking-[-0.02em] text-[var(--sl-ink)]">
            <span className="font-[280]">Cryptographic </span>
            <span className="font-[600]">Audit Stream</span>
          </h3>
        </div>
        <span className="sl-label">Append-Only • {auditLogs.length}</span>
      </div>

      <div className="divide-y divide-[var(--sl-line)] overflow-y-auto max-h-[420px]">
        {auditLogs.map((log) => (
          <div
            key={log.id}
            className="px-7 py-4 bg-[var(--sl-paper)] hover:bg-[var(--sl-cell)] transition-colors text-xs space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--sl-muted)]">{log.timestamp}</span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sl-ink)] bg-[var(--sl-faint)] px-1.5 py-0.5">
                  {log.stage}
                </span>
              </div>
              {getTag(log.eventType)}
            </div>

            <p className="text-[var(--sl-soft)] leading-snug">{log.summary}</p>

            {log.evidence && (
              <p className="text-[11px] text-[var(--sl-danger)] bg-[var(--sl-cell)] p-2 border-l-2 border-[var(--sl-accent)] truncate">
                {log.evidence}
              </p>
            )}

            <div className="text-[10.5px] text-[var(--sl-muted)] font-mono truncate">{log.hash}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
