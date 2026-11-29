import { useEffect } from 'react';
import { useHermesStore } from '../store/useHermesStore';
import { refreshGmailAutomationStatus } from '../store/useGmailAutomationStore';

/** Refreshes mailbox results after background Gmail automation without driving UI animation. */
export function GmailAutomationBridge() {
  const connected = useHermesStore((state) => state.connectedEmail.status === 'connected');
  const loadGmailInvoices = useHermesStore((state) => state.loadGmailInvoices);
  const refreshGmailInvoice = useHermesStore((state) => state.refreshGmailInvoice);

  useEffect(() => {
    if (!connected) return;
    let active = true;
    let timer = 0;
    let requestPending = false;
    let previousResultSignature: string | null = null;

    const poll = async () => {
      if (!active || requestPending) return;
      let nextDelay = 30_000;
      if (document.visibilityState === 'visible') {
        requestPending = true;
        try {
          const status = await refreshGmailAutomationStatus();
          if (!active) return;
          nextDelay = status.running ? 3_000 : 30_000;
          const resultSignature = `${status.results_revision || 0}:${status.last_result_id || ''}`;
          if (previousResultSignature !== null && resultSignature !== previousResultSignature) {
            if (status.last_result_id) await refreshGmailInvoice(status.last_result_id);
            else await loadGmailInvoices();
          }
          previousResultSignature = resultSignature;
        } catch {
          nextDelay = 5_000;
        } finally {
          requestPending = false;
        }
      }
      if (active) timer = window.setTimeout(() => void poll(), nextDelay);
    };

    const wake = () => {
      window.clearTimeout(timer);
      void poll();
    };
    window.addEventListener('invoiceguard:automation-wakeup', wake);
    void poll();
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener('invoiceguard:automation-wakeup', wake);
    };
  }, [connected, loadGmailInvoices, refreshGmailInvoice]);

  return null;
}
