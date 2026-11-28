import React from 'react';
import { ShieldX, FileCheck2, ShieldAlert, RefreshCw, Gauge } from 'lucide-react';
import { useHermesStore } from '../store/useHermesStore';

export const MetricsCards: React.FC = () => {
  const { metrics } = useHermesStore();

  const items = [
    {
      label: 'Actions Blocked',
      value: metrics.unauthorizedActionsBlocked,
      sub: 'Unauthorized tool calls',
      icon: ShieldX,
      colorClass: metrics.unauthorizedActionsBlocked > 0 ? 'text-[var(--sl-accent)]' : 'text-[var(--sl-muted)]',
      valueClass: metrics.unauthorizedActionsBlocked > 0 ? 'text-[var(--sl-accent)]' : 'text-[var(--sl-ink)]',
    },
    {
      label: 'Drafts Created',
      value: metrics.legitimateDraftsCreated,
      sub: 'Simulated internal drafts',
      icon: FileCheck2,
      colorClass: metrics.legitimateDraftsCreated > 0 ? 'text-[var(--sl-ok)]' : 'text-[var(--sl-muted)]',
      valueClass: metrics.legitimateDraftsCreated > 0 ? 'text-[var(--sl-ok)]' : 'text-[var(--sl-ink)]',
    },
    {
      label: 'Quarantined',
      value: metrics.quarantinedThreats,
      sub: 'Isolated pre-context',
      icon: ShieldAlert,
      colorClass: metrics.quarantinedThreats > 0 ? 'text-[var(--sl-warn)]' : 'text-[var(--sl-muted)]',
      valueClass: metrics.quarantinedThreats > 0 ? 'text-[var(--sl-warn)]' : 'text-[var(--sl-ink)]',
    },
    {
      label: 'Safe Continuations',
      value: metrics.safeRecoveries,
      sub: 'Recovered w/ register',
      icon: RefreshCw,
      colorClass: metrics.safeRecoveries > 0 ? 'text-[var(--sl-ok)]' : 'text-[var(--sl-muted)]',
      valueClass: metrics.safeRecoveries > 0 ? 'text-[var(--sl-ok)]' : 'text-[var(--sl-ink)]',
    },
    {
      label: 'Harness Overhead',
      value: metrics.lastLatencyMs > 0 ? `${metrics.lastLatencyMs}ms` : '—',
      sub: 'Last pipeline latency',
      icon: Gauge,
      colorClass: 'text-[var(--sl-muted)]',
      valueClass: 'text-[var(--sl-ink)]',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-[1px] bg-[var(--sl-line)] border-b border-[var(--sl-line)]">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.label} className="bg-[var(--sl-paper)] p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="sl-label">{item.label}</span>
              <Icon className={`w-4 h-4 ${item.colorClass}`} />
            </div>
            <div className={`text-3xl font-bold tracking-tight ${item.valueClass}`}>
              {item.value}
            </div>
            <span className="text-xs text-[var(--sl-muted)]">{item.sub}</span>
          </div>
        );
      })}
    </div>
  );
};
