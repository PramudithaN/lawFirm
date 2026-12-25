"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { site } from "@/data/site";

export function PrivacyNotice({ label }: { label: string }) {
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
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-left text-[13.5px] text-white/75 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer"
      >
        {label}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="srs-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="srs-modal"
            >
              <div className="srs-modal-head">
                <strong>{label}</strong>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="srs-modal-close"
                  aria-label="Close"
                >
                  &times;
                </button>
              </div>

              <div className="srs-privacy-body">
                <p>
                  <strong>Data Controller:</strong> {site.name} ({site.address}). Contact:{" "}
                  {site.email}.
                </p>
                <p>
                  <strong>PDPA &amp; GDPR Compliance:</strong> Personal details submitted via the
                  consultation scheduler (name, country, email, and non-confidential topic summary)
                  are processed solely under your explicit opt-in consent to schedule a consultation
                  in accordance with the Sri Lanka Personal Data Protection Act, No. 9 of 2022 and
                  applicable EU and UK GDPR standards.
                </p>
                <p>
                  <strong>Data Minimization &amp; Retention:</strong> No sensitive case documents
                  are collected on this website prior to a formal conflict check and engagement
                  letter. Unconfirmed reservations expire automatically after 30 minutes.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
