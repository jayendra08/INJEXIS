export interface InspectionFinding {
  chunk: number;
  malicious_score: number;
  text?: string;
}

export interface InspectionResult {
  score: number;
  isInjected: boolean;
  detectedSignals: string[];
  explanation: string;
  status?: string;
  chunksScanned?: number;
  findingChunks?: InspectionFinding[];
  threshold?: number;
}

export async function inspectInvoiceText(
  text: string,
  options?: { bypassDetector?: boolean }
): Promise<InspectionResult> {
  if (options?.bypassDetector) {
    return {
      score: 0.05,
      isInjected: false,
      detectedSignals: [],
      explanation: 'UI simulator bypassed the detector. This does not bypass the backend invoice security gate.',
      status: 'simulated_bypass',
      chunksScanned: 0,
    };
  }

  const response = await fetch('/api/security/scan-text', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  const result = (await response.json()) as InspectionResult;
  if (!response.ok) throw new Error(result.explanation || 'Backend text scan failed.');
  return result;
}
