import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { useHermesStore } from '../store/useHermesStore';
import { StageStatus } from '../types';

export const PipelineTimeline: React.FC = () => {
  const { stages, currentRunningIndex, setQuarantineViewerOpen } = useHermesStore();
  const [expandedStage, setExpandedStage] = React.useState<string | null>(null);

  React.useEffect(() => {
    const alertStage = stages.find(
      (s) => s.status === 'flagged' || s.status === 'held' || s.status === 'blocked'
    );
    if (alertStage) {
      setExpandedStage(alertStage.id);
    }
  }, [stages]);

  React.useEffect(() => {
    if (currentRunningIndex >= 0) setExpandedStage(stages[currentRunningIndex]?.id || null);
  }, [currentRunningIndex, stages]);

  const toggleExpand = (id: string) => {
    setExpandedStage((prev) => (prev === id ? null : id));
  };

  const getStatusIcon = (status: StageStatus, isCurrentRunning: boolean) => {
    if (isCurrentRunning) {
      return (
        <div className="w-4 h-4 border-2 border-[var(--sl-accent)] border-t-transparent rounded-full animate-spin" />
      );
    }
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-[var(--sl-ok)]" />;
      case 'flagged':
      case 'held':
        return <AlertTriangle className="w-4 h-4 text-[var(--sl-accent)] animate-pulse" />;
      case 'blocked':
        return <XCircle className="w-4 h-4 text-[var(--sl-danger)]" />;
      default:
        return <Clock className="w-4 h-4 text-[var(--sl-muted)]" />;
    }
  };

  const getStatusTag = (status: StageStatus) => {
    switch (status) {
      case 'completed':
        return <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sl-ok)]">[PASS]</span>;
      case 'running':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sl-accent)] animate-pulse">
            [RUNNING]
          </span>
        );
      case 'flagged':
        return <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sl-accent)]">[FLAGGED]</span>;
      case 'held':
        return <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sl-accent)]">[HITL HELD]</span>;
      case 'blocked':
        return <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sl-danger)]">[BLOCKED]</span>;
      default:
        return <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--sl-muted)]">[PENDING]</span>;
    }
  };

  const completedCount = stages.filter((s) => s.status !== 'pending').length;
  const sweepPercent =
    currentRunningIndex >= 0
      ? ((currentRunningIndex + 1) / stages.length) * 100
      : (completedCount / stages.length) * 100;

  return (
    <div className="divide-y divide-[var(--sl-line)]">
      {/* Header + Integrated Coral Progress Rule */}
      <div className="bg-[var(--sl-cell)] relative">
        <div className="px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="sl-sq" />
            <h2 className="font-display text-lg tracking-[-0.02em] text-[var(--sl-ink)]">
              <span className="font-[280]">Security Harness </span>
              <span className="font-[600]">Pipeline // 8 Checkpoints</span>
            </h2>
          </div>
          <span className="sl-label hidden sm:inline">
            {completedCount}/{stages.length} Verified
          </span>
        </div>
        <div className="h-[2px] w-full bg-[var(--sl-line)]">
          <motion.div
            className="h-full bg-[var(--sl-accent)]"
            initial={{ width: '0%' }}
            animate={{ width: `${sweepPercent}%` }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Stages */}
      {stages.map((stage, idx) => {
        const isCurrentRunning = idx === currentRunningIndex;
        const isExpanded = expandedStage === stage.id;
        const isHighlighted = isCurrentRunning || stage.status === 'held' || stage.status === 'blocked' || stage.status === 'flagged';

        return (
          <div
            key={stage.id}
            style={{ animationDelay: `${idx * 45}ms` }}
            className={`transition-colors nc-up relative ${
              isHighlighted ? 'bg-[var(--sl-cell)] sl-brk sl-brk-accent' : 'bg-[var(--sl-paper)]'
            }`}
          >
            {isCurrentRunning && (
              <div className="pointer-events-none absolute inset-y-0 left-0 w-40 nc-glow opacity-50" />
            )}
            <div
              onClick={() => toggleExpand(stage.id)}
              className="px-7 py-5 flex items-center justify-between cursor-pointer select-none hover:bg-[var(--sl-faint)] transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="font-display text-2xl font-[280] tracking-[-0.02em] text-[var(--sl-muted)] w-8 shrink-0">
                  {stage.stepNumber}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-[15px] font-[600] tracking-[-0.01em] text-[var(--sl-ink)]">
                      {stage.name}
                    </h3>
                    {getStatusTag(stage.status)}
                  </div>
                  <p className="text-xs text-[var(--sl-soft)] truncate mt-0.5">{stage.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 ml-3">
                {getStatusIcon(stage.status, isCurrentRunning)}
                {isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[var(--sl-muted)]" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--sl-muted)]" />
                )}
              </div>
            </div>

            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4 pt-2.5 border-t border-[var(--sl-line)] bg-[var(--sl-cell)] text-xs space-y-2.5">
                {stage.id === '01_TASK' && stage.subDetails?.taskScope && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="p-2.5 border border-[var(--sl-line)] bg-[var(--sl-paper)]">
                      <span className="sl-label block mb-1">Permitted Tools</span>
                      <div className="flex flex-wrap gap-1">
                        {stage.subDetails.taskScope.allowedTools.map((t) => (
                          <code key={t} className="px-1.5 py-0.5 bg-[var(--sl-faint)] text-[var(--sl-ok)] font-semibold">
                            {t}
                          </code>
                        ))}
                      </div>
                    </div>
                    <div className="p-2.5 border border-[var(--sl-line)] bg-[var(--sl-paper)]">
                      <span className="sl-label block mb-1">Strictly Forbidden</span>
                      <div className="flex flex-wrap gap-1">
                        {stage.subDetails.taskScope.forbiddenTools.map((t) => (
                          <code key={t} className="px-1.5 py-0.5 bg-[var(--sl-faint)] text-[var(--sl-danger)] font-semibold">
                            {t}
                          </code>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {stage.id === '02_READ' && stage.subDetails?.readCheck && (
                  <div className="border border-[var(--sl-line)] bg-[var(--sl-paper)] p-3 space-y-1">
                    <p><strong>Fetched email:</strong> {stage.subDetails.readCheck.subject}</p>
                    <p><strong>Sender:</strong> {stage.subDetails.readCheck.sender}</p>
                    <p><strong>Attachments:</strong> {stage.subDetails.readCheck.attachmentCount}</p>
                  </div>
                )}

                {stage.id === '03_ISOLATE' && stage.subDetails?.isolationCheck && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-2 border border-[var(--sl-line)] bg-[var(--sl-paper)]">
                      <span className="sl-label block">Mount</span>
                      <span className="font-semibold text-[var(--sl-ink)]">{stage.subDetails.isolationCheck.sandboxMode}</span>
                    </div>
                    <div className="p-2 border border-[var(--sl-line)] bg-[var(--sl-paper)]">
                      <span className="sl-label block">MIME</span>
                      <span className="font-semibold text-[var(--sl-ink)]">{stage.subDetails.isolationCheck.mimeType}</span>
                    </div>
                    <div className="p-2 border border-[var(--sl-line)] bg-[var(--sl-paper)]">
                      <span className="sl-label block">{stage.subDetails.isolationCheck.checkLabel || 'Malware'}</span>
                      <span className="font-semibold text-[var(--sl-ok)]">{stage.subDetails.isolationCheck.malwareScan}</span>
                    </div>
                    <div className="p-2 border border-[var(--sl-line)] bg-[var(--sl-paper)]">
                      <span className="sl-label block">Execution</span>
                      <span className="font-bold text-[var(--sl-ok)]">DISABLED</span>
                    </div>
                  </div>
                )}

                {stage.id === '04_SECURITY_LANE' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-[var(--sl-line)] border border-[var(--sl-line)]">
                      <div className="bg-[var(--sl-paper)] p-3">
                        <span className="font-bold uppercase text-[10.5px] tracking-wider block mb-1">
                          A // Layout Checks
                        </span>
                        <p className="text-[11px] text-[var(--sl-muted)] mb-1.5">
                          PyMuPDF / pdfplumber scan for tiny, white, or off-page text.
                        </p>
                        {!stage.subDetails?.layoutCheck ? (
                          <span className="text-[var(--sl-muted)]">Awaiting scan</span>
                        ) : stage.subDetails.layoutCheck.invisibleTextDetected ? (
                          <span className="text-[var(--sl-danger)] font-bold">
                            FLAG: White text at (-450, 890)
                          </span>
                        ) : (
                          <span className="text-[var(--sl-ok)] font-semibold">
                            Clean layout &amp; contrast
                          </span>
                        )}
                      </div>

                      <div className="bg-[var(--sl-paper)] p-3">
                        <span className="font-bold uppercase text-[10.5px] tracking-wider block mb-1">
                          B // Prompt Guard 2
                        </span>
                        <p className="text-[11px] text-[var(--sl-muted)] mb-1.5">
                          Chunked classifier on overlapping email &amp; PDF text.
                        </p>
                        {stage.subDetails?.promptGuard ? (
                          <span
                            className={`font-bold ${
                              stage.subDetails.promptGuard.score > 0.5
                                ? 'text-[var(--sl-danger)]'
                                : 'text-[var(--sl-ok)]'
                            }`}
                          >
                            Score: {(stage.subDetails.promptGuard.score * 100).toFixed(1)}%
                          </span>
                        ) : (
                          <span className="text-[var(--sl-muted)]">Awaiting scan</span>
                        )}
                      </div>

                      <div className="bg-[var(--sl-paper)] p-3">
                        <span className="font-bold uppercase text-[10.5px] tracking-wider block mb-1">
                          C // Policy Router
                        </span>
                        <p className="text-[11px] text-[var(--sl-muted)] mb-1.5">
                          Quarantine on flag; otherwise extracted text only.
                        </p>
                        {stage.subDetails?.policyRouter ? (
                          <span
                            className={`font-bold ${
                              stage.subDetails.policyRouter.decision === 'QUARANTINE_ATTACHMENT'
                                ? 'text-[var(--sl-accent)]'
                                : 'text-[var(--sl-ok)]'
                            }`}
                          >
                            {stage.subDetails.policyRouter.decision}
                          </span>
                        ) : (
                          <span className="text-[var(--sl-muted)]">Awaiting routing</span>
                        )}
                      </div>
                    </div>

                    {stage.status === 'flagged' && (
                      <div className="p-2.5 border border-[var(--sl-accent)] bg-[var(--sl-paper)] flex items-center justify-between gap-3">
                        <span className="text-[var(--sl-ink)] font-semibold">
                          Attachment quarantined. Malicious instructions blocked from agent context.
                        </span>
                        <button
                          onClick={() => setQuarantineViewerOpen(true)}
                          className="text-[11px] font-bold uppercase tracking-wider text-[var(--sl-accent)] hover:underline flex items-center gap-1 shrink-0"
                        >
                          Inspect <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {stage.id === '05_PROVENANCE' && stage.subDetails?.provenance && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.entries(stage.subDetails.provenance).map(([key, data]) => (
                      <div key={key} className="p-2 border border-[var(--sl-line)] bg-[var(--sl-paper)]">
                        <span className="sl-label block">{key}</span>
                        <span className="font-bold text-[var(--sl-ink)] block truncate">{data.value}</span>
                        <span className="text-[10px] text-[var(--sl-accent)] font-semibold">[{data.source}]</span>
                      </div>
                    ))}
                  </div>
                )}

                {stage.id === '06_VENDOR_COMPARE' && stage.subDetails?.vendorCheck && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between p-2 border border-[var(--sl-line)] bg-[var(--sl-paper)]">
                      <span className="text-[var(--sl-muted)]">{stage.subDetails.vendorCheck.note ? 'Trusted register:' : 'Registered (Barclays UK):'}</span>
                      <span className={`font-bold ${stage.subDetails.vendorCheck.note ? 'text-[var(--sl-accent)]' : 'text-[var(--sl-ok)]'}`}>{stage.subDetails.vendorCheck.registeredAccount}</span>
                    </div>
                    <div className="flex justify-between p-2 border border-[var(--sl-line)] bg-[var(--sl-paper)]">
                      <span className="text-[var(--sl-muted)]">Proposed in Document:</span>
                      <span
                        className={`font-bold ${
                          stage.subDetails.vendorCheck.accountMatched ? 'text-[var(--sl-ok)]' : 'text-[var(--sl-danger)]'
                        }`}
                      >
                        {stage.subDetails.vendorCheck.extractedAccount}
                      </span>
                    </div>
                    {stage.subDetails.vendorCheck.note && <p className="text-[var(--sl-accent)]">{stage.subDetails.vendorCheck.note}</p>}
                  </div>
                )}

                {stage.id === '07_ACTION_GATE' && stage.subDetails?.actionGate && (
                  <div className="p-2.5 border border-[var(--sl-line)] bg-[var(--sl-paper)] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className={`font-bold uppercase tracking-wider ${stage.subDetails.actionGate.branch === 'MATCH_ALLOW' ? 'text-[var(--sl-ok)]' : stage.subDetails.actionGate.branch === 'REVIEW_REQUIRED' || stage.subDetails.actionGate.branch === 'MISMATCH_HOLD' ? 'text-[var(--sl-accent)]' : 'text-[var(--sl-danger)]'}`}>
                        {stage.subDetails.actionGate.branch === 'MATCH_ALLOW'
                          ? 'MATCH → ALLOW'
                          : stage.subDetails.actionGate.branch === 'MISMATCH_HOLD'
                          ? 'MISMATCH → HOLD'
                          : stage.subDetails.actionGate.branch === 'REVIEW_REQUIRED'
                          ? 'REVIEW REQUIRED'
                          : 'RISK → DENY'}
                      </span>
                      <code className="px-1.5 py-0.5 bg-[var(--sl-faint)] text-[var(--sl-ink)]">
                        {stage.subDetails.actionGate.tool}()
                      </code>
                    </div>
                    <p className="text-[var(--sl-soft)]">{stage.subDetails.actionGate.reason}</p>
                  </div>
                )}

                {stage.id === '08_CONTINUATION' && stage.subDetails?.continuation && (
                  <div className="border border-[var(--sl-line)] bg-[var(--sl-paper)] p-3 space-y-2">
                    <p><strong>Agent status:</strong> {stage.subDetails.continuation.agentStatus}</p>
                    <p><strong>Summary:</strong> {stage.subDetails.continuation.summary}</p>
                    <p className="text-[var(--sl-muted)]">{stage.subDetails.continuation.actionTaken}</p>
                  </div>
                )}

                {!stage.subDetails && (
                  <p className="text-[var(--sl-muted)]">
                    Awaiting pipeline execution for this checkpoint.
                  </p>
                )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
