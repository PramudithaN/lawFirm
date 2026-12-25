"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { site } from "@/data/site";

type Props = {
  ctaLabel: string;
  modalTitle: string;
  modalNote: string;
  verifiedTag: string;
};

export function CredentialsModal({ ctaLabel, modalTitle, modalNote, verifiedTag }: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="rounded-2xl border border-white/10 bg-[#121C2E] p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#93C5FD]">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{verifiedTag}</span>
          </span>
          <span className="text-[12px] font-medium tabular-nums text-white/60">
            {site.leadCounsel.baslId}
          </span>
        </div>

        <h3 className="font-heading text-[18px] font-semibold text-white mb-1">
          {site.leadCounsel.name}
        </h3>
        <p className="text-[13.5px] leading-[1.6] text-white/70 mb-4">
          {site.leadCounsel.qualifications}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-white/60 pb-5 mb-5 border-b border-white/10">
          <span>Enrolled {site.leadCounsel.enrollmentYear}</span>
          <span>·</span>
          <span>{site.leadCounsel.languages}</span>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-white px-4 text-[13.5px] font-medium text-[#0B1220] hover:bg-[#F3F5F8] transition-colors cursor-pointer"
        >
          <span>{ctaLabel}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="srs-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={modalTitle}
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="srs-modal"
            >
              <div className="srs-modal-head">
                <strong>{modalTitle}</strong>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="srs-modal-close"
                  aria-label="Close"
                >
                  &times;
                </button>
              </div>

              <div className="cred-specimen">
                <div className="cred-watermark" aria-hidden="true">
                  WATERMARKED SPECIMEN &middot; {site.name.toUpperCase()}
                </div>
                <div className="cred-cert-inner">
                  <span className="cred-cert-kicker">SUPREME COURT OF SRI LANKA</span>
                  <h4 className="cred-cert-title">Certificate of Enrollment &amp; Practice</h4>
                  <p className="cred-cert-body">
                    <strong>{site.leadCounsel.name}</strong>
                    <br />
                    {site.leadCounsel.qualifications}
                  </p>
                  <div className="cred-cert-row">
                    <span>Enrollment: {site.leadCounsel.enrollmentYear}</span>
                    <span>BASL ID: {site.leadCounsel.baslId}</span>
                  </div>
                </div>
              </div>

              <p className="srs-modal-note">{modalNote}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
