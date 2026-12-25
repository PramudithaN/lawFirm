"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, ExternalLink, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { CopyEmail } from "@/components/copy-email";
import { site } from "@/data/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

type Props = {
  faq: Dictionary["faq"];
  contact: Dictionary["contact"];
  ui: Dictionary["ui"];
};

export function FaqAccordion({ faq, contact, ui }: Props) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyChannel = async (label: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedId(label);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section id="faq" className="py-16 sm:py-20 bg-white border-t border-[#E6E8EE]">
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Contact Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-[#2563EB] mb-2.5">
              {faq.eyebrow}
            </p>
            <h2 className="font-heading text-[1.75rem] sm:text-[2.2rem] font-semibold leading-[1.15] tracking-[-0.028em] text-[#0B1220] mb-2.5">
              {faq.title}
            </h2>
            <p className="text-[14.5px] leading-[1.6] text-[#4B5565] mb-6">
              {contact.text}
            </p>

            {/* Compact Contact Chips */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              {site.channels.map((ch) =>
                ch.kind === "link" && ch.href ? (
                  <a
                    key={ch.label}
                    href={ch.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col rounded-xl border border-[#E6E8EE] bg-[#F8F9FB] px-3.5 py-2.5 text-left hover:border-[#2563EB]/40 hover:bg-white transition-colors no-underline"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <strong className="text-[13px] font-semibold text-[#0B1220]">
                        {ch.label}
                      </strong>
                      <ExternalLink className="h-3 w-3 text-[#2563EB]" aria-hidden="true" />
                    </div>
                    <span className="mt-0.5 font-mono text-[12px] text-[#697586] truncate">
                      {ch.value}
                    </span>
                  </a>
                ) : (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => handleCopyChannel(ch.label, ch.value)}
                    className="flex flex-col rounded-xl border border-[#E6E8EE] bg-[#F8F9FB] px-3.5 py-2.5 text-left hover:border-[#2563EB]/40 hover:bg-white transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <strong className="text-[13px] font-semibold text-[#0B1220] truncate">
                        {ch.label}
                      </strong>
                      {copiedId === ch.label ? (
                        <Check className="h-3 w-3 text-[#2563EB] shrink-0" />
                      ) : (
                        <Copy className="h-3 w-3 text-[#697586] shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <span className="mt-0.5 font-mono text-[12px] text-[#697586] truncate">
                      {copiedId === ch.label ? ui.copied : ch.value}
                    </span>
                  </button>
                ),
              )}
            </div>

            <CopyEmail email={site.email} copyLabel={ui.copy} copiedLabel={ui.copied} />
          </div>

          {/* Clean Hairline Accordion List (No Heavy Card Stack) */}
          <div className="lg:col-span-7 divide-y divide-[#E6E8EE] border-y border-[#E6E8EE]">
            {faq.items.map(([q, a], idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-4.5 text-left cursor-pointer bg-transparent border-0 group"
                  >
                    <span className="text-[15.5px] font-medium text-[#0B1220] group-hover:text-[#2563EB] transition-colors leading-snug">
                      {q}
                    </span>
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors ${
                        isOpen
                          ? "bg-[#EFF4FF] text-[#2563EB]"
                          : "text-[#697586] group-hover:text-[#0B1220]"
                      }`}
                      aria-hidden="true"
                    >
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pb-5 pr-8 text-[14.5px] leading-[1.65] text-[#4B5565]">
                          {a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
