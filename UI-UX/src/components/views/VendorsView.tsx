import React, { useEffect } from 'react';
import { Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { useHermesStore } from '../../store/useHermesStore';
import { useShallow } from 'zustand/react/shallow';
import { NocturnaStar } from '../NocturnaStar';
import { getVendorRegister } from '../../services/gmail';
import type { VendorRecord } from '../../types';

export const VendorsView: React.FC = () => {
  const { vendors, setVendors, latestInvoiceId } = useHermesStore(useShallow((state) => ({
    vendors: state.vendors,
    setVendors: state.setVendors,
    latestInvoiceId: state.gmailInvoices[0]?.id,
  })));

  useEffect(() => {
    let active = true;
    void getVendorRegister().then(({ vendors: candidates }) => {
      if (!active) return;
      const pending: VendorRecord[] = candidates.map((candidate) => ({
        id: candidate.id,
        name: candidate.name,
        registeredAccount: 'Not verified',
        bankName: 'Unverified invoice source',
        swiftIban: 'Not verified',
        verifiedPhone: candidate.sender_email || candidate.sender_domain || 'Not available',
        lastAudited: new Date(candidate.last_seen).toLocaleDateString(),
        status: candidate.status,
        senderEmail: candidate.sender_email,
        senderDomain: candidate.sender_domain,
        firstSeen: candidate.first_seen,
        sightings: candidate.sightings,
      }));
      setVendors(pending);
    }).catch(() => {
      // Leave the last loaded vendor register visible when the backend is offline.
    });
    return () => { active = false; };
  }, [latestInvoiceId, setVendors]);

  return (
    <div className="p-7 lg:p-10 space-y-8 flex-1">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--sl-line)] nc-up">
        <div>
          <span className="sl-label block">Business-Controlled ERP Master | locally retrieved vendor memory</span>
          <h2 className="font-display text-2xl tracking-[-0.02em] text-[var(--sl-ink)] mt-1 nc-rise">
            <span className="font-[280]">Trusted </span>
            <span className="font-[600]">Vendor Register</span>
          </h2>
        </div>
        <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.09em] px-3 py-1.5 border border-[var(--sl-line)] bg-[var(--sl-cell)] text-[var(--sl-ok)] font-semibold">
          <Lock className="w-3 h-3" /> Read-Only to Agent
        </span>
      </div>

      <p className="max-w-3xl text-sm text-[var(--sl-muted)]">
        Only vendors explicitly approved in the pipeline are saved here. Invoice data alone never verifies a vendor or authorizes bank details.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-[var(--sl-line)] border border-[var(--sl-line)]">
        {vendors.map((v, idx) => {
          const surfaceClass =
            idx === 1
              ? 'bg-[var(--sl-dawn)] text-[#101014]'
              : idx === 2
              ? 'bg-[#101014] text-white'
              : 'bg-[var(--sl-paper)] text-[var(--sl-ink)]';
          const mutedClass =
            idx === 1
              ? 'text-[#101014]/70'
              : idx === 2
              ? 'text-[#a9abb6]'
              : 'text-[var(--sl-muted)]';
          const boxClass =
            idx === 1
              ? 'bg-white/60 border-[#101014]/20'
              : idx === 2
              ? 'bg-white/5 border-white/15'
              : 'bg-[var(--sl-cell)] border-[var(--sl-line)]';

          const initialRotate = idx === 0 ? -5 : idx === 1 ? 2 : 6;
          const initialY = idx * 14;

          return (
            <motion.div
              key={v.id}
              initial={{ opacity: 0, y: 28 + initialY, rotate: initialRotate }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.75,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`${surfaceClass} p-6 space-y-4 flex flex-col justify-between`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-[600] tracking-[-0.01em]">{v.name}</h3>
                  <p className={`text-xs ${mutedClass}`}>{v.status === 'verified' ? v.bankName : (v.senderEmail || v.senderDomain || 'Human-approved vendor identity')}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <NocturnaStar className="w-3.5 h-3.5 text-[var(--sl-accent)]" />
                  <span className={`text-[11px] font-semibold uppercase tracking-[0.09em] ${v.status === 'verified' || v.status === 'identity_verified' ? 'text-[var(--sl-ok)]' : 'text-amber-600'}`}>
                    {v.status === 'identity_verified' ? 'Identity verified' : v.status === 'verified' ? 'Verified' : 'Pending verification'}
                  </span>
                </div>
              </div>

              <div className={`border p-3 ${boxClass}`}>
                <span className={`block text-[11px] font-semibold uppercase tracking-[0.09em] ${mutedClass}`}>
                  {v.status === 'verified' ? 'Registered Account' : 'Bank details'}
                </span>
                <span className="font-display text-lg font-[600] tracking-[-0.01em] block mt-0.5">
                  {v.status === 'verified' ? v.registeredAccount : 'Not stored by vendor identity RAG'}
                </span>
              </div>

              <div className={`space-y-1.5 text-xs pt-2 border-t ${idx === 1 ? 'border-[#101014]/20' : idx === 2 ? 'border-white/15' : 'border-[var(--sl-line)]'}`}>
                {v.status === 'verified' ? <>
                  <div className="flex justify-between"><span className={mutedClass}>SWIFT/BIC:</span><span>{v.swiftIban}</span></div>
                  <div className="flex justify-between"><span className={mutedClass}>Callback:</span><span className="font-semibold">{v.verifiedPhone}</span></div>
                  <div className="flex justify-between"><span className={mutedClass}>Audited:</span><span>{v.lastAudited}</span></div>
                </> : <>
                  <div className="flex justify-between"><span className={mutedClass}>Source:</span><span>Explicit user approval</span></div>
                  <div className="flex justify-between"><span className={mutedClass}>Email domain:</span><span>{v.senderDomain || 'Not available'}</span></div>
                  <div className="flex justify-between"><span className={mutedClass}>Seen:</span><span>{v.sightings || 1} invoice(s)</span></div>
                  <div className="flex justify-between"><span className={mutedClass}>First seen:</span><span>{v.firstSeen ? new Date(v.firstSeen).toLocaleDateString() : v.lastAudited}</span></div>
                </>}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
