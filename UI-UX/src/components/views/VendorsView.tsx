import React, { useMemo, useState } from 'react';
import { Database, FileSearch, Lock, Search, ShieldCheck, Sparkles, LoaderCircle } from 'lucide-react';
import { useHermesStore } from '../../store/useHermesStore';
import { buildVendorKnowledgeBase, generateVendorAnswer, retrieveVendorKnowledge } from '../../services/vendorRag';

const SUGGESTED_QUESTIONS = [
  'What is Apex Industrial Parts’ registered bank account?',
  'What callback number is on file for CloudScale DevOps Solutions?',
  'When was Nordic Clean Office Supplies last audited?',
];

export const VendorsView: React.FC = () => {
  const { vendors } = useHermesStore();
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [topK, setTopK] = useState(3);
  const [llmAnswer, setLlmAnswer] = useState('');
  const [answerModel, setAnswerModel] = useState('');
  const [answerError, setAnswerError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const knowledgeBase = useMemo(() => buildVendorKnowledgeBase(vendors), [vendors]);
  const retrieved = useMemo(
    () => submittedQuery ? retrieveVendorKnowledge(submittedQuery, knowledgeBase, topK) : [],
    [submittedQuery, knowledgeBase, topK],
  );

  const ask = async (question = query) => {
    const cleanQuestion = question.trim();
    if (!cleanQuestion) return;
    const sources = retrieveVendorKnowledge(cleanQuestion, knowledgeBase, topK);
    setQuery(cleanQuestion);
    setSubmittedQuery(cleanQuestion);
    setLlmAnswer('');
    setAnswerModel('');
    setAnswerError('');
    if (!sources.length) return;
    setIsGenerating(true);
    try {
      const result = await generateVendorAnswer(cleanQuestion, sources);
      setLlmAnswer(result.answer);
      setAnswerModel(result.model);
    } catch (error) {
      setAnswerError(error instanceof Error ? error.message : 'Could not generate an answer.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-5 space-y-5 flex-1">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--sl-line)]">
        <div>
          <span className="sl-label block">Business-Controlled ERP Master</span>
          <h2 className="text-sm font-bold uppercase text-[var(--sl-ink)]">Trusted Vendor Register</h2>
        </div>
        <span className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider px-2.5 py-1 border border-[var(--sl-line)] bg-[var(--sl-cell)] text-[var(--sl-ok)] font-bold">
          <Lock className="w-3 h-3" /> Demo Register
        </span>
      </div>

      <section className="border border-[var(--sl-line)] bg-[var(--sl-cell)] p-4 space-y-4" aria-labelledby="vendor-rag-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="sl-label flex items-center gap-1.5"><Sparkles className="w-3 h-3" /> Retrieval Augmented Generation</span>
            <h3 id="vendor-rag-title" className="text-sm font-bold uppercase text-[var(--sl-ink)] mt-1">Ask the vendor register</h3>
          </div>
          <span className="text-[10px] uppercase tracking-wider text-[var(--sl-muted)] border border-[var(--sl-line)] bg-[var(--sl-paper)] px-2 py-1">
            LLM answer · register evidence only
          </span>
        </div>

        <form className="flex flex-col sm:flex-row gap-2" onSubmit={(event) => { event.preventDefault(); ask(); }}>
          <label className="sr-only" htmlFor="vendor-rag-query">Ask a question about a registered vendor</label>
          <input
            id="vendor-rag-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ask about a registered account, bank, callback, or audit date…"
            className="flex-1 min-w-0 bg-[var(--sl-paper)] text-[var(--sl-ink)] text-xs px-3 py-2.5 border border-[var(--sl-line)] focus:outline-none focus:border-[var(--sl-accent)]"
          />
          <button type="submit" className="sl-btn !gap-2" disabled={!query.trim() || isGenerating}>
            {isGenerating ? <LoaderCircle className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />} Ask LLM
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase text-[var(--sl-muted)]">Try:</span>
          {SUGGESTED_QUESTIONS.map((question) => (
            <button key={question} type="button" onClick={() => ask(question)} className="text-[10px] text-left px-2 py-1 border border-[var(--sl-line)] bg-[var(--sl-paper)] text-[var(--sl-soft)] hover:text-[var(--sl-ink)]">
              {question}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[1px] bg-[var(--sl-line)] border border-[var(--sl-line)]">
          {[
            { label: '1 · Ingest', value: `${knowledgeBase.length} register chunks`, icon: <Database className="w-3.5 h-3.5" /> },
            { label: '2 · Retrieve', value: submittedQuery ? `${retrieved.length} source(s) retrieved` : 'Awaiting a question', icon: <FileSearch className="w-3.5 h-3.5" /> },
            { label: '3 · Answer', value: submittedQuery ? 'Grounded in retrieved fields' : 'Citations included', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
          ].map((stage) => (
            <div key={stage.label} className="bg-[var(--sl-paper)] p-3 flex items-center gap-2.5">
              <span className="text-[var(--sl-accent)]">{stage.icon}</span>
              <div><span className="sl-label block">{stage.label}</span><span className="text-[10px] text-[var(--sl-soft)]">{stage.value}</span></div>
            </div>
          ))}
        </div>

        {submittedQuery && (
          <div className="space-y-3" aria-live="polite">
            <div className="border border-[var(--sl-line)] bg-[var(--sl-paper)] p-3.5">
              <span className="sl-label block">LLM answer · grounded in retrieved register evidence</span>
              {isGenerating ? (
                <p className="text-xs text-[var(--sl-muted)] mt-1.5 flex items-center gap-2"><LoaderCircle className="w-3.5 h-3.5 animate-spin" />Generating from {retrieved.length} retrieved source(s)…</p>
              ) : answerError ? (
                <p className="text-xs leading-relaxed text-[var(--sl-accent)] mt-1.5">{answerError}</p>
              ) : (
                <><p className="text-xs leading-relaxed text-[var(--sl-ink)] mt-1.5">{llmAnswer}</p><span className="text-[9px] text-[var(--sl-muted)] mt-2 block">Model: {answerModel} · no tools enabled</span></>
              )}
            </div>
            {retrieved.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="sl-label">Retrieved source chunks</span>
                  <label className="flex items-center gap-1.5 text-[10px] text-[var(--sl-muted)]">
                    Top results
                    <select value={topK} onChange={(event) => setTopK(Number(event.target.value))} className="bg-[var(--sl-paper)] border border-[var(--sl-line)] text-[var(--sl-ink)] px-1.5 py-1">
                      {[1, 2, 3, 5].map((count) => <option key={count} value={count}>{count}</option>)}
                    </select>
                  </label>
                </div>
                {retrieved.map((source, index) => (
                  <article key={source.id} className="border border-[var(--sl-line)] bg-[var(--sl-paper)] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-bold uppercase text-[var(--sl-ink)]">[{index + 1}] {source.vendorName} · {source.section}</span>
                      <span className="text-[9px] uppercase text-[var(--sl-muted)]">Similarity {(source.score * 100).toFixed(0)}%</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[var(--sl-soft)]">{source.text}</p>
                    <span className="text-[9px] text-[var(--sl-muted)] mt-1 block">Source: vendor register · {source.vendorId}/{source.section.toLowerCase().replaceAll(' ', '-')}</span>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[var(--sl-muted)]">No matching register chunks were found. The answer does not infer missing vendor information.</p>
            )}
          </div>
        )}
      </section>

      <p className="text-xs text-[var(--sl-muted)] border border-[var(--sl-line)] bg-[var(--sl-cell)] p-3">
        This local demo indexes the UI fixture register and returns extractive, cited answers. It is not connected to the Flask backend or a production ERP, and it does not verify vendors or authorize bank changes or payments.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-[var(--sl-line)] border border-[var(--sl-line)]">
        {vendors.map((vendor) => (
          <div key={vendor.id} className="bg-[var(--sl-paper)] p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div><h3 className="text-sm font-bold uppercase text-[var(--sl-ink)]">{vendor.name}</h3><p className="text-xs text-[var(--sl-muted)]">{vendor.bankName}</p></div>
              <span className="text-xs font-bold text-[var(--sl-ok)]">[{vendor.status.toUpperCase()}]</span>
            </div>
            <div className="bg-[var(--sl-cell)] border border-[var(--sl-line)] p-2.5">
              <span className="sl-label block">Registered Account</span>
              <span className="text-sm font-bold text-[var(--sl-ink)]">{vendor.registeredAccount}</span>
            </div>
            <div className="space-y-1 text-xs text-[var(--sl-soft)]">
              <div className="flex justify-between gap-2"><span className="text-[var(--sl-muted)]">SWIFT/BIC:</span><span>{vendor.swiftIban}</span></div>
              <div className="flex justify-between gap-2"><span className="text-[var(--sl-muted)]">Callback:</span><span className="font-semibold text-[var(--sl-ink)]">{vendor.verifiedPhone}</span></div>
              <div className="flex justify-between gap-2"><span className="text-[var(--sl-muted)]">Audited:</span><span>{vendor.lastAudited}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
