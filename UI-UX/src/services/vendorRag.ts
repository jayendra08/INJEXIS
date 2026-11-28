import { VendorRecord } from '../types';

export type VendorKnowledgeChunk = {
  id: string;
  vendorId: string;
  vendorName: string;
  section: string;
  text: string;
};

export type VendorRetrieval = VendorKnowledgeChunk & { score: number };

export async function generateVendorAnswer(question: string, sources: VendorRetrieval[]): Promise<{ answer: string; model: string }> {
  const response = await fetch('/api/vendors/rag', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      sources: sources.map((source) => ({
        citation: `${source.vendorName} · ${source.section} · ${source.vendorId}`,
        text: source.text,
      })),
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'Vendor RAG request failed.');
  if (typeof payload.answer !== 'string' || typeof payload.model !== 'string') {
    throw new Error('Vendor RAG returned an invalid response.');
  }
  return { answer: payload.answer, model: payload.model };
}

const tokenize = (value: string) =>
  value.toLocaleLowerCase().match(/[a-z0-9]+/g)?.filter((word) => word.length > 1) ?? [];

/** Turn trusted register records into small, traceable retrieval documents. */
export function buildVendorKnowledgeBase(vendors: VendorRecord[]): VendorKnowledgeChunk[] {
  return vendors.flatMap((vendor) => [
    {
      id: `${vendor.id}-identity`, vendorId: vendor.id, vendorName: vendor.name, section: 'Identity',
      text: `Vendor: ${vendor.name}. Register status: ${vendor.status}. Vendor ID: ${vendor.id}.`,
    },
    {
      id: `${vendor.id}-banking`, vendorId: vendor.id, vendorName: vendor.name, section: 'Banking',
      text: `Vendor: ${vendor.name}. Registered bank: ${vendor.bankName}. Registered account: ${vendor.registeredAccount}. SWIFT/BIC or IBAN: ${vendor.swiftIban}.`,
    },
    {
      id: `${vendor.id}-contact`, vendorId: vendor.id, vendorName: vendor.name, section: 'Verification & audit',
      text: `Vendor: ${vendor.name}. Verified callback phone: ${vendor.verifiedPhone}. Last audited: ${vendor.lastAudited}. Register status: ${vendor.status}.`,
    },
  ]);
}

/** Rank vendor register chunks with TF-IDF cosine similarity and a vendor-name match boost. */
export function retrieveVendorKnowledge(
  query: string,
  chunks: VendorKnowledgeChunk[],
  limit = 3,
): VendorRetrieval[] {
  const queryTerms = tokenize(query);
  if (!queryTerms.length || !chunks.length) return [];

  const documents = chunks.map((chunk) => tokenize(chunk.text));
  const documentFrequency = new Map<string, number>();
  for (const term of new Set(queryTerms)) {
    documentFrequency.set(term, documents.filter((words) => words.includes(term)).length);
  }
  const idf = (term: string) => Math.log(1 + (chunks.length - (documentFrequency.get(term) ?? 0) + 0.5) / ((documentFrequency.get(term) ?? 0) + 0.5));
  const queryWeights = new Map<string, number>();
  for (const term of queryTerms) queryWeights.set(term, (queryWeights.get(term) ?? 0) + 1);
  const queryNorm = Math.sqrt([...queryWeights].reduce((sum, [term, count]) => sum + (count * idf(term)) ** 2, 0)) || 1;

  return chunks.map((chunk, index) => {
    const words = documents[index];
    const weights = new Map<string, number>();
    for (const term of words) weights.set(term, (weights.get(term) ?? 0) + 1);
    const docNorm = Math.sqrt([...weights].reduce((sum, [term, count]) => sum + (count * idf(term)) ** 2, 0)) || 1;
    const dot = [...queryWeights].reduce((sum, [term, count]) => sum + count * idf(term) * (weights.get(term) ?? 0) * idf(term), 0);
    const nameTerms = new Set(tokenize(chunk.vendorName));
    const nameBoost = queryTerms.some((term) => nameTerms.has(term)) ? 0.35 : 0;
    return { ...chunk, score: dot / (queryNorm * docNorm) + nameBoost };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, limit));
}

/** Produce a short extractive response using retrieved evidence only. */
export function answerFromVendorEvidence(query: string, results: VendorRetrieval[]): string {
  if (!results.length) return 'I could not find supporting information for that question in the vendor register.';
  const queryText = query.toLocaleLowerCase();
  const vendor = results[0].vendorName;
  const sections = results.filter((result) => result.vendorName === vendor).map((result) => result.section);
  const banking = results.find((result) => result.vendorName === vendor && result.section === 'Banking');
  const contact = results.find((result) => result.vendorName === vendor && result.section === 'Verification & audit');
  const identity = results.find((result) => result.vendorName === vendor && result.section === 'Identity');

  if (/(account|iban|swift|bic|bank|remit|payment)/.test(queryText) && banking) {
    return `${vendor}'s registered bank is ${banking.text.match(/Registered bank: ([^.]+)/)?.[1] ?? 'not listed'}, account ${banking.text.match(/Registered account: ([^.]+)/)?.[1] ?? 'not listed'}, SWIFT/BIC or IBAN ${banking.text.match(/SWIFT\/BIC or IBAN: ([^.]+)/)?.[1] ?? 'not listed'}. Treat these as register reference details; verify through your approved process before payment.`;
  }
  if (/(phone|callback|call|contact|audit|audited)/.test(queryText) && contact) {
    return `${vendor}'s verified callback number is ${contact.text.match(/Verified callback phone: ([^.]+)/)?.[1] ?? 'not listed'}; the last audit date is ${contact.text.match(/Last audited: ([^.]+)/)?.[1] ?? 'not listed'}.`;
  }
  if (/(status|verified|restricted|register|vendor)/.test(queryText) && identity) {
    return `${vendor} is listed in the vendor register with status ${identity.text.match(/Register status: ([^.]+)/)?.[1] ?? 'unknown'}.`;
  }
  return `The retrieved register evidence for ${vendor} covers ${[...new Set(sections)].join(', ').toLowerCase()}. Review the cited source details below for the exact values.`;
}
