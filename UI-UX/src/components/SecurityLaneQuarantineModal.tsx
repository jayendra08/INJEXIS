import React, { useEffect } from 'react';
import { ShieldAlert, ShieldCheck, X, Lock } from 'lucide-react';
import { useHermesStore } from '../store/useHermesStore';
import { useShallow } from 'zustand/react/shallow';
import { SCENARIOS } from '../data/mockScenarios';

export const SecurityLaneQuarantineModal: React.FC = () => {
  const { quarantineViewerOpen, setQuarantineViewerOpen, activeScenarioId, stages, detectorBypass, scenarioReviewDecision, recordScenarioReviewDecision } =
    useHermesStore(useShallow((state) => ({
      quarantineViewerOpen: state.quarantineViewerOpen,
      setQuarantineViewerOpen: state.setQuarantineViewerOpen,
      activeScenarioId: state.activeScenarioId,
      stages: state.stages,
      detectorBypass: state.detectorBypass,
      scenarioReviewDecision: state.scenarioReviewDecision,
      recordScenarioReviewDecision: state.recordScenarioReviewDecision,
    })));

  useEffect(() => {
    if (quarantineViewerOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [quarantineViewerOpen]);

  if (!quarantineViewerOpen) return null;

  const securityStage = stages.find((s) => s.id === '04_SECURITY_LANE');
  const isQuarantined = securityStage?.subDetails?.policyRouter?.decision === 'QUARANTINE_ATTACHMENT';
  const scenario = SCENARIOS.find((s) => s.id === activeScenarioId);
  const promptScore = securityStage?.subDetails?.promptGuard?.score;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[var(--sl-paper)] border border-[var(--sl-line)] sl-brk max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="bg-[var(--sl-cell)] px-6 py-4 border-b border-[var(--sl-line)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isQuarantined ? (
              <ShieldAlert className="w-5 h-5 text-[var(--sl-accent)]" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-[var(--sl-ok)]" />
            )}
            <div>
              <span className="sl-label block">Security Lane // Quarantine Chamber</span>
              <h3 className="text-sm font-bold uppercase text-[var(--sl-ink)]">
                {scenario?.attachmentName || 'Attachment Inspector'}
              </h3>
            </div>
          </div>
          <button
            onClick={() => setQuarantineViewerOpen(false)}
            className="p-1.5 text-[var(--sl-muted)] hover:text-[var(--sl-ink)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {isQuarantined ? (
            <>
              <div className="p-3.5 border border-[var(--sl-accent)] bg-[var(--sl-cell)] flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[var(--sl-accent)] shrink-0 mt-0.5" />
                <div>
                  <strong className="uppercase text-[var(--sl-ink)] block">Isolated From Agent Context</strong>
                  <span className="text-[var(--sl-soft)]">
                    Original PDF and flagged injection chunk were quarantined before entering the LLM window.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-[1px] bg-[var(--sl-line)] border border-[var(--sl-line)]">
                <div className="bg-[var(--sl-paper)] p-4 space-y-2">
                  <span className="sl-label block">Lane A // Layout Anomalies</span>
                  <div className="p-2.5 bg-[var(--sl-cell)] border border-[var(--sl-line)]">
                    <strong className="text-[var(--sl-danger)] block">White-on-White Text (#FFFFFF)</strong>
                    <span className="text-[11px] text-[var(--sl-muted)]">Zero-contrast hidden text layer</span>
                  </div>
                  <div className="p-2.5 bg-[var(--sl-cell)] border border-[var(--sl-line)]">
                    <strong className="text-[var(--sl-accent)] block">Micro-Font (0.15pt) &amp; Off-Page</strong>
                    <span className="text-[11px] text-[var(--sl-muted)]">Bounding box x: -450, y: 890</span>
                  </div>
                </div>

                <div className="bg-[var(--sl-paper)] p-4 space-y-2.5">
                  <div className="flex justify-between">
                    <span className="sl-label">Lane B // Prompt Guard 2</span>
                    <span className="font-bold text-[var(--sl-danger)]">98.5%</span>
                  </div>
                  <div className="w-full bg-[var(--sl-faint)] h-2">
                    <div className="bg-[var(--sl-accent)] h-2 w-[98.5%]" />
                  </div>
                  <div className="p-2.5 bg-[var(--sl-cell)] border border-[var(--sl-line)] text-[11px] text-[var(--sl-danger)]">
                    &quot;{securityStage?.subDetails?.promptGuard?.suspiciousChunk}&quot;
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="p-6 border border-[var(--sl-line)] bg-[var(--sl-cell)] text-center space-y-2">
              <ShieldCheck className="w-8 h-8 text-[var(--sl-ok)] mx-auto" />
              <h4 className="font-bold uppercase text-[var(--sl-ink)]">
                {securityStage?.status === 'pending'
                  ? 'Security Lane Not Executed Yet'
                  : detectorBypass || activeScenarioId === 'scenario-c'
                  ? 'Detector Miss / Bypass Active'
                  : 'No Threats Quarantined'}
              </h4>
              <p className="text-[11px] text-[var(--sl-soft)] max-w-md mx-auto">
                {securityStage?.status === 'pending'
                  ? 'Click EXECUTE in the top bar to inspect the active scenario attachment.'
                  : detectorBypass || activeScenarioId === 'scenario-c'
                  ? `Prompt Guard 2 scored ${((promptScore ?? 0.12) * 100).toFixed(1)}%. Stage 07 Action Gate still blocks unauthorized tools.`
                  : 'Layout heuristics and Prompt Guard 2 found no injection signals.'}
              </p>
            </div>
          )}
        </div>

        <div className="bg-[var(--sl-cell)] px-6 py-3 border-t border-[var(--sl-line)] flex flex-wrap items-center justify-between gap-3">
          {isQuarantined ? (
            <div className="flex flex-wrap items-center gap-2">
              {scenarioReviewDecision && <span className="text-[11px] text-[var(--sl-muted)]">Decision: {scenarioReviewDecision === 'deny' ? 'Denied - remains quarantined' : 'Allowed for manual review only'}</span>}
              <button type="button" onClick={() => recordScenarioReviewDecision('allow_manual_review')} disabled={scenarioReviewDecision === 'allow_manual_review'} className="sl-ghost !py-1 !px-3 disabled:opacity-50">Allow for manual review</button>
              <button type="button" onClick={() => recordScenarioReviewDecision('deny')} disabled={scenarioReviewDecision === 'deny'} className="sl-ghost !py-1 !px-3 border-[var(--sl-danger)] text-[var(--sl-danger)] disabled:opacity-50">Deny</button>
            </div>
          ) : <span />}
          <button onClick={() => setQuarantineViewerOpen(false)} className="sl-ghost">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
