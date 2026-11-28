import React from 'react';
import { Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { useHermesStore } from '../../store/useHermesStore';
import { NocturnaStar } from '../NocturnaStar';

export const VendorsView: React.FC = () => {
  const { vendors } = useHermesStore();

  return (
    <div className="p-7 lg:p-10 space-y-8 flex-1">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--sl-line)] nc-up">
        <div>
          <span className="sl-label block">Business-Controlled ERP Master</span>
          <h2 className="font-display text-2xl tracking-[-0.02em] text-[var(--sl-ink)] mt-1 nc-rise">
            <span className="font-[280]">Trusted </span>
            <span className="font-[600]">Vendor Register</span>
          </h2>
        </div>
        <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.09em] px-3 py-1.5 border border-[var(--sl-line)] bg-[var(--sl-cell)] text-[var(--sl-ok)] font-semibold">
          <Lock className="w-3 h-3" /> Read-Only to Agent
        </span>
      </div>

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
                  <p className={`text-xs ${mutedClass}`}>{v.bankName}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <NocturnaStar className="w-3.5 h-3.5 text-[var(--sl-accent)]" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sl-ok)]">
                    Verified
                  </span>
                </div>
              </div>

              <div className={`border p-3 ${boxClass}`}>
                <span className={`block text-[11px] font-semibold uppercase tracking-[0.09em] ${mutedClass}`}>
                  Registered Account
                </span>
                <span className="font-display text-lg font-[600] tracking-[-0.01em] block mt-0.5">
                  {v.registeredAccount}
                </span>
              </div>

              <div className={`space-y-1.5 text-xs pt-2 border-t ${idx === 1 ? 'border-[#101014]/20' : idx === 2 ? 'border-white/15' : 'border-[var(--sl-line)]'}`}>
                <div className="flex justify-between">
                  <span className={mutedClass}>SWIFT/BIC:</span>
                  <span>{v.swiftIban}</span>
                </div>
                <div className="flex justify-between">
                  <span className={mutedClass}>Callback:</span>
                  <span className="font-semibold">{v.verifiedPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span className={mutedClass}>Audited:</span>
                  <span>{v.lastAudited}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
