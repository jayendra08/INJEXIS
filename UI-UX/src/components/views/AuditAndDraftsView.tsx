import React from 'react';
import { DraftsTable } from '../DraftsTable';
import { AuditTrailPanel } from '../AuditTrailPanel';

export const AuditAndDraftsView: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-[1px] bg-[var(--sl-line)] flex-1">
      <div className="bg-[var(--sl-paper)]">
        <DraftsTable />
      </div>
      <div className="bg-[var(--sl-paper)]">
        <AuditTrailPanel />
      </div>
    </div>
  );
};
