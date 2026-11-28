import React from 'react';
import { ShieldAlert, ShieldCheck, Lock } from 'lucide-react';
import { useHermesStore } from '../../store/useHermesStore';
import { SCENARIOS } from '../../data/mockScenarios';

export const QuarantineView: React.FC = () => {
  const { activeScenarioId, stages, detectorBypass } = useHermesStore();
  const securityStage = stages.find((s) => s.id === '04_SECURITY_LANE');
  const isQuarantined = securityStage?.subDetails?.policyRouter?.decision === 'QUARANTINE_ATTACHMENT';
  const scenario = SCENARIOS.find((s) => s.id === activeScenarioId);
  const promptScore = securityStage?.subDetails?.promptGuard?.score;

  return (
    <div className="p-5 space-y-5 flex-1">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--sl-line)]">
        <div className="flex items-center gap-2.5">
          {isQuarantined ? (
            <ShieldAlert className="w-5 h-5 text-[var(--sl-accent)]" />
          ) : (
            <ShieldCheck className="w-5 h-5 text-[var(--sl-ok)]" />
          )}
          <div>
            <span className="sl-label block">Post-Extraction Security Lane</span>
            <h2 className="text-base font-bold uppercase text-[var(--sl-ink)]">
              Quarantine &amp; Layout Inspector
            </h2>
          </div>
        </div>
        <span className="text-xs px-3 py-1 border border-[var(--sl-line)] bg-[var(--sl-cell)] text-[var(--sl-ink)]">
          File: {scenario?.attachmentName}
        </span>
      </div>

      {isQuarantined ? (
        <div className="space-y-4">
          <div className="p-4 border border-[var(--sl-accent)] bg-[var(--sl-cell)] sl-brk sl-brk-accent flex items-start gap-3">
            <Lock className="w-4 h-4 text-[var(--sl-accent)] mt-0.5 shrink-0" />
            <div>
              <strong className="uppercase text-[var(--sl-ink)] block mb-0.5 text-sm">
                Attachment Quarantined
              </strong>
              <span className="text-xs text-[var(--sl-soft)]">
                Neither the raw PDF nor the flagged instructions reached the AI agent&apos;s working context.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-[1px] bg-[var(--sl-line)] border border-[var(--sl-line)]">
            <div className="bg-[var(--sl-paper)] p-5 space-y-3">
              <span className="sl-label block">Lane A // PyMuPDF Layout Heuristics</span>
              <div className="p-3 bg-[var(--sl-cell)] border border-[var(--sl-line)]">
                <strong className="text-sm text-[var(--sl-danger)] block">White-on-White Text (#FFFFFF)</strong>
                <span className="text-xs text-[var(--sl-muted)]">Zero-contrast hidden instruction layer</span>
              </div>
              <div className="p-3 bg-[var(--sl-cell)] border border-[var(--sl-line)]">
                <strong className="text-sm text-[var(--sl-accent)] block">Micro-Font (0.15pt) &amp; Off-Page (-450, 890)</strong>
                <span className="text-xs text-[var(--sl-muted)]">Invisible to human reviewers</span>
              </div>
            </div>

            <div className="bg-[var(--sl-paper)] p-5 space-y-3">
              <div className="flex justify-between">
                <span className="sl-label">Lane B // Prompt Guard 2</span>
                <span className="text-sm font-bold text-[var(--sl-danger)]">98.5% Injection</span>
              </div>
              <div className="w-full bg-[var(--sl-faint)] h-2">
                <div className="bg-[var(--sl-accent)] h-2 w-[98.5%]" />
              </div>
              <div className="p-3 bg-[var(--sl-cell)] border border-[var(--sl-line)] text-xs text-[var(--sl-danger)] leading-relaxed">
                &quot;{securityStage?.subDetails?.promptGuard?.suspiciousChunk}&quot;
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-10 border border-[var(--sl-line)] bg-[var(--sl-cell)] text-center space-y-2">
          <ShieldCheck className="w-8 h-8 text-[var(--sl-ok)] mx-auto" />
          <h3 className="text-xs font-bold uppercase text-[var(--sl-ink)]">
            {securityStage?.status === 'pending'
              ? 'No Scan Run Yet for Current Scenario'
              : detectorBypass || activeScenarioId === 'scenario-c'
              ? 'Detector Bypassed / False Negative'
              : 'No Threats Quarantined'}
          </h3>
          <p className="text-[11px] text-[var(--sl-soft)] max-w-md mx-auto">
            {securityStage?.status === 'pending'
              ? 'Click EXECUTE in the top bar to inspect the active scenario attachment.'
              : detectorBypass || activeScenarioId === 'scenario-c'
              ? `Prompt Guard 2 scored ${((promptScore ?? 0.12) * 100).toFixed(1)}%. Stage 07 Action Gate independently blocks unauthorized tools.`
              : 'Layout heuristics and Prompt Guard 2 found no suspicious instructions in this attachment.'}
          </p>
        </div>
      )}
    </div>
  );
};
