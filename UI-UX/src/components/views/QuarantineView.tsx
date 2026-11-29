import React from 'react';
import { ShieldAlert, ShieldCheck, Lock } from 'lucide-react';
import { useHermesStore } from '../../store/useHermesStore';
import { useShallow } from 'zustand/react/shallow';
import { SCENARIOS } from '../../data/mockScenarios';
import { LiveInvoiceCard } from '../LiveInvoiceCard';

export const QuarantineView: React.FC = () => {
  const { activeScenarioId, stages, detectorBypass, gmailInvoices, reviewDecisions, recordInvoiceReviewDecision, scenarioReviewDecision, recordScenarioReviewDecision } = useHermesStore(useShallow((state) => ({
    activeScenarioId: state.activeScenarioId,
    stages: state.stages,
    detectorBypass: state.detectorBypass,
    gmailInvoices: state.gmailInvoices,
    reviewDecisions: state.reviewDecisions,
    recordInvoiceReviewDecision: state.recordInvoiceReviewDecision,
    scenarioReviewDecision: state.scenarioReviewDecision,
    recordScenarioReviewDecision: state.recordScenarioReviewDecision,
  })));
  const securityStage = stages.find((stage) => stage.id === '04_SECURITY_LANE');
  const isScenarioQuarantined = securityStage?.subDetails?.policyRouter?.decision === 'QUARANTINE_ATTACHMENT';
  const scenario = SCENARIOS.find((item) => item.id === activeScenarioId);
  const promptScore = securityStage?.subDetails?.promptGuard?.score ?? 0;
  const liveReviewInvoices = gmailInvoices.filter((invoice) => invoice.guard_status === 'Needs human review');

  return (
    <div className="p-5 space-y-5 flex-1">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--sl-line)]">
        <div className="flex items-center gap-2.5">
          {liveReviewInvoices.length || isScenarioQuarantined ? (
            <ShieldAlert className="w-5 h-5 text-[var(--sl-accent)]" />
          ) : (
            <ShieldCheck className="w-5 h-5 text-[var(--sl-ok)]" />
          )}
          <div>
            <span className="sl-label block">Post-Extraction Security Lane</span>
            <h2 className="text-base font-bold uppercase text-[var(--sl-ink)]">Quarantine &amp; Layout Inspector</h2>
          </div>
        </div>
      </div>

      <section className="space-y-3 border border-[var(--sl-line)] bg-[var(--sl-cell)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="sl-label block">Live Gmail security results</span>
            <h3 className="text-sm font-bold text-[var(--sl-ink)]">Needs human review ({liveReviewInvoices.length})</h3>
          </div>
          <Lock className="w-4 h-4 text-[var(--sl-accent)]" />
        </div>
        {liveReviewInvoices.length ? (
          <div className="space-y-3">
            {liveReviewInvoices.map((invoice) => <LiveInvoiceCard key={invoice.id} invoice={invoice} reviewDecision={reviewDecisions[invoice.id]} onReviewDecision={(decision) => recordInvoiceReviewDecision(invoice.id, decision)} />)}
          </div>
        ) : (
          <p className="text-xs text-[var(--sl-muted)]">
            {gmailInvoices.length
              ? 'No fetched Gmail invoice currently requires review.'
              : 'Fetch and scan Gmail invoices from the Inbox tab to see real backend findings here.'}
          </p>
        )}
      </section>

      <section className="space-y-3 border border-[var(--sl-line)] bg-[var(--sl-paper)] p-4">
        <div>
          <span className="sl-label block">Scenario-only security simulation</span>
          <h3 className="text-sm font-bold text-[var(--sl-ink)]">{scenario?.attachmentName || 'No scenario attachment'}</h3>
        </div>
        {isScenarioQuarantined ? (
          <div className="space-y-3 border border-[var(--sl-accent)] bg-[var(--sl-cell)] p-4">
            <div className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-[var(--sl-accent)] mt-0.5 shrink-0" />
              <div>
                <strong className="text-sm text-[var(--sl-ink)]">Demo scenario held for review</strong>
                <p className="text-xs text-[var(--sl-muted)]">This is the UI pipeline simulator result, separate from the live Gmail scan results above.</p>
              </div>
            </div>
            <p className="text-xs text-[var(--sl-soft)]">Prompt Guard demo score: {(promptScore * 100).toFixed(1)}%</p>
            {securityStage?.subDetails?.promptGuard?.suspiciousChunk && (
              <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words border border-[var(--sl-line)] bg-[var(--sl-paper)] p-3 text-xs text-[var(--sl-danger)]">{securityStage.subDetails.promptGuard.suspiciousChunk}</pre>
            )}
            {securityStage?.subDetails?.layoutCheck?.details && (
              <p className="text-xs text-[var(--sl-soft)]">Layout check: {securityStage.subDetails.layoutCheck.details}</p>
            )}
            <div className="border-t border-[var(--sl-line)] pt-3 space-y-2">
              <strong className="block text-xs text-[var(--sl-ink)]">Human decision</strong>
              {scenarioReviewDecision && <p className={scenarioReviewDecision === 'deny' ? 'text-xs text-[var(--sl-danger)]' : 'text-xs text-[var(--sl-ok)]'}>{scenarioReviewDecision === 'deny' ? 'Denied - remains quarantined.' : 'Allowed for manual review only.'}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => recordScenarioReviewDecision('allow_manual_review')} disabled={scenarioReviewDecision === 'allow_manual_review'} className="sl-ghost !py-1 !px-3 disabled:opacity-50">Allow for manual review</button>
                <button type="button" onClick={() => recordScenarioReviewDecision('deny')} disabled={scenarioReviewDecision === 'deny'} className="sl-ghost !py-1 !px-3 border-[var(--sl-danger)] text-[var(--sl-danger)] disabled:opacity-50">Deny / keep quarantined</button>
              </div>
              <p className="text-[11px] text-[var(--sl-muted)]">Demo decision only. It does not override the security route or send flagged text to an agent.</p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2 border border-[var(--sl-line)] bg-[var(--sl-cell)] p-4">
            <ShieldCheck className="w-4 h-4 text-[var(--sl-ok)] mt-0.5" />
            <p className="text-xs text-[var(--sl-muted)]">
              {securityStage?.status === 'pending'
                ? 'No simulator scan has run. Choose Execute to run the selected UI scenario.'
                : detectorBypass || activeScenarioId === 'scenario-c'
                  ? `The simulator represents a detector-bypass case; its displayed score is ${(promptScore * 100).toFixed(1)}%.`
                  : 'The selected UI simulator scenario did not trigger its quarantine route.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
