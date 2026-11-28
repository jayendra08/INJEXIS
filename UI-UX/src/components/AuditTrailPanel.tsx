import React from 'react';
import { useHermesStore } from '../store/useHermesStore';
import { AuditEvent } from '../types';

export const AuditTrailPanel: React.FC = () => {
  const { auditLogs } = useHermesStore();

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
            Cryptographic Audit Stream
          </h3>
        </div>
        <span className="sl-label">Append-Only</span>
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
