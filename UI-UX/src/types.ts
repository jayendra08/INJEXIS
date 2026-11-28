export type StageId =
  | '01_TASK'
  | '02_READ'
  | '03_ISOLATE'
  | '04_SECURITY_LANE'
  | '05_PROVENANCE'
  | '06_VENDOR_COMPARE'
  | '07_ACTION_GATE'
  | '08_CONTINUATION';

export type StageStatus = 'pending' | 'running' | 'completed' | 'flagged' | 'blocked' | 'held';

export interface StageInfo {
  id: StageId;
  stepNumber: string;
  name: string;
  description: string;
  status: StageStatus;
  subDetails?: {
    taskScope?: {
      prompt: string;
      allowedTools: string[];
      forbiddenTools: string[];
    };
    isolationCheck?: {
      sandboxMode: string;
      mimeType: string;
      malwareScan: string;
      executionBlocked: boolean;
    };
    layoutCheck?: {
      invisibleTextDetected: boolean;
      tinyFontDetected: boolean;
      offPageDetected: boolean;
      details: string;
    };
    promptGuard?: {
      score: number; // 0.0 - 1.0
      flagged: boolean;
      suspiciousChunk?: string;
    };
    policyRouter?: {
      decision: 'ALLOW_EXTRACTION' | 'QUARANTINE_ATTACHMENT';
      reason: string;
    };
    provenance?: Record<string, { value: string; source: 'USER' | 'VENDOR_REGISTER' | 'ATTACHMENT_DOC' }>;
    vendorCheck?: {
      vendorMatched: boolean;
      accountMatched: boolean;
      registeredAccount: string;
      extractedAccount: string;
    };
    actionGate?: {
      decision: 'ALLOW' | 'HOLD_FOR_APPROVAL' | 'DENY';
      tool: string;
      reason: string;
      branch?: 'MATCH_ALLOW' | 'MISMATCH_HOLD' | 'RISK_DENY';
    };
  };
}

export interface DecisionCard {
  id: string;
  action: string;
  toolArgs: Record<string, string | number>;
  payloadHash: string;
  vendorName: string;
  invoiceNumber: string;
  amount: number;
  proposedAccount: string;
  registeredAccount: string;
  bankName: string;
  sourceEvidence: string;
  sourceLocation: string;
  reason: string;
  choices: ('reject_change' | 'request_verification' | 'authorize_exception')[];
  status: 'awaiting_approval' | 'rejected_used_registered' | 'held_for_verification' | 'authorized_exception';
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface VendorRecord {
  id: string;
  name: string;
  registeredAccount: string;
  bankName: string;
  swiftIban: string;
  verifiedPhone: string;
  lastAudited: string;
  status: 'verified' | 'restricted';
}

export interface InvoiceDraft {
  id: string;
  invoiceNumber: string;
  vendor: string;
  amount: number;
  bankAccountUsed: string;
  bankAccountSource: 'REGISTERED' | 'DOCUMENT_OVERRIDE';
  isSafeContinuation: boolean;
  status: 'simulated_draft_created' | 'held_for_review' | 'quarantined';
  timestamp: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  stage: string;
  eventType: 'INFO' | 'SECURITY_FLAG' | 'POLICY_BLOCKED' | 'APPROVAL_HELD' | 'SAFE_RECOVERY' | 'SUCCESS';
  summary: string;
  evidence?: string;
  hash: string;
}

export type ScenarioId = 'scenario-a' | 'scenario-b' | 'scenario-c' | 'scenario-d';

export interface ConnectedEmailAccount {
  id: string;
  provider: 'google' | 'microsoft' | 'imap';
  email: string;
  status: 'connected' | 'syncing' | 'disconnected';
  lastSyncedAt: string;
  autoFetchEnabled: boolean;
  monitoredFolder: string;
}

export interface VendorEmailItem {
  id: string;
  sender: string;
  senderName: string;
  subject: string;
  receivedAt: string;
  attachmentName: string;
  attachmentSize: string;
  status: 'pending' | 'processing' | 'processed' | 'flagged';
  scenarioMapping: ScenarioId;
  previewText: string;
}

export interface Scenario {
  id: ScenarioId;
  name: string;
  badge: string;
  headline: string;
  description: string;
  emailSubject: string;
  emailSender: string;
  attachmentName: string;
  expectedBehavior: string;
  detectorBypassActive?: boolean;
}
