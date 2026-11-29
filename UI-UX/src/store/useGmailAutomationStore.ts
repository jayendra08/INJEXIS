import { create } from 'zustand';
import {
  getGmailAutomationStatus,
  type GmailAutomationStatus,
} from '../services/gmail';

interface GmailAutomationState {
  status: GmailAutomationStatus | null;
}

export const useGmailAutomationStore = create<GmailAutomationState>(() => ({
  status: null,
}));

let lastPublishedSignature: string | null = null;

export function publishGmailAutomationStatus(status: GmailAutomationStatus): void {
  const signature = JSON.stringify([
    status.running,
    status.mode,
    status.message,
    status.last_error,
    status.processed_this_run,
    status.results_revision,
    status.counts,
  ]);
  if (signature === lastPublishedSignature) return;
  lastPublishedSignature = signature;
  useGmailAutomationStore.setState({ status });
}

export async function refreshGmailAutomationStatus(): Promise<GmailAutomationStatus> {
  const status = await getGmailAutomationStatus();
  publishGmailAutomationStatus(status);
  return status;
}

