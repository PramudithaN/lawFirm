"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronDown,
  Compass,
  Globe2,
  Home,
  Scale,
  Users,
} from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";

type Props = {
  services: Dictionary["services"];
  ui: Dictionary["ui"];
  activeIdx: number;
  onChangeActive: (idx: number) => void;
  onBookTopic: (topicTitle: string) => void;
};

const ICONS = [Home, Users, Briefcase, Scale, Globe2, Compass] as const;

export function MatterExplorer({
  services,
  ui,
  activeIdx,
  onChangeActive,
  onBookTopic,
}: Props) {
  const safeIdx = Math.max(0, Math.min(activeIdx, services.items.length - 1));
  const [activeTitle, activeDesc] = services.items[safeIdx];
  const activeExamples = services.examples[safeIdx] ?? [];
  const ActiveIcon = ICONS[safeIdx] ?? Scale;

  return (
    <section id="services" className="py-12 sm:py-20 bg-[#F8F9FB] border-t border-[#E6E8EE]">
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.3 }}
          className="max-w-xl mb-8 sm:mb-10"
        >
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#2563EB] tabular-nums mb-2">
            {services.eyebrow}
          </p>
          <h2 className="font-heading text-[1.65rem] sm:text-[2.2rem] font-semibold leading-[1.15] tracking-[-0.028em] text-[#0B1220] mb-2.5">
            {services.title}
          </h2>
          <p className="text-[14.5px] sm:text-[15px] leading-[1.6] text-[#4B5565] m-0">
            {services.text}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Interactive List (Expands Inline Accordion on Mobile < lg; Drives Right Panel on Desktop lg+) */}
          <div
            className="lg:col-span-5 flex flex-col divide-y divide-[#E6E8EE] border-y border-[#E6E8EE]"
            role="tablist"
            aria-label={services.title}
          >
            {services.items.map(([title, desc], idx) => {
              const Icon = ICONS[idx] ?? Scale;
              const isSelected = idx === safeIdx;
              const examples = services.examples[idx] ?? [];

              return (
                <div key={title} className={isSelected ? "bg-white" : ""}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onChangeActive(idx)}
                    className={`relative flex w-full items-center gap-3.5 py-4 px-3 text-left transition-colors cursor-pointer bg-transparent border-0 ${
                      isSelected ? "" : "hover:bg-white/60"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="activeServiceIndicator"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#2563EB]"
                      />
                    )}

                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        isSelected
                          ? "bg-[#EFF4FF] text-[#2563EB]"
                          : "bg-[#EEF1F6] text-[#4B5565]"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-[15px] font-semibold leading-snug ${
                          isSelected ? "text-[#0B1220]" : "text-[#364152]"
                        }`}
                      >
                        {title}
                      </div>
                      <div className="text-[13px] text-[#697586] truncate mt-0.5">
                        {desc}
                      </div>
                    </div>

                    <span className="hidden lg:inline text-[12px] font-medium tabular-nums text-[#9AA4B2] shrink-0">
                      0{idx + 1}
                    </span>
                    <ChevronDown
                      className={`lg:hidden h-4 w-4 shrink-0 text-[#697586] transition-transform duration-200 ${
                        isSelected ? "rotate-180 text-[#2563EB]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {/* Mobile-Only Inline Expanded Details (Immediate Feedback Right Under Tap) */}
                  <AnimatePresence initial={false}>
                    {isSelected && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden lg:hidden"
                      >
                        <div className="px-4 pb-5 pt-1 border-t border-[#F1F3F7]">
                          <p className="text-[14px] leading-[1.6] text-[#4B5565] mb-4">
                            {desc}
                          </p>
                          <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#697586] mb-2.5">
                            {ui.examplesHeading}
                          </div>
                          <ul className="flex flex-col gap-2 m-0 p-0 list-none mb-5">
                            {examples.map((example) => (
                              <li
                                key={example}
                                className="flex items-start gap-2 text-[14px] leading-[1.5] text-[#0B1220]"
                              >
                                <Check
                                  className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{example}</span>
                              </li>
                            ))}
                          </ul>
                          <button
                            type="button"
                            onClick={() => onBookTopic(title)}
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#0B1220] px-4 text-[13.5px] font-medium text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
                          >
                            <span>{services.cta}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Desktop-Only Sticky Detail Canvas */}
          <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#E6E8EE] bg-white p-8 shadow-[0_10px_30px_rgba(11,18,32,0.04)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTitle}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2563EB]">
                      <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-[11.5px] font-semibold uppercase tracking-wider tabular-nums text-[#2563EB]">
                        0{safeIdx + 1} of 0{services.items.length}
                      </div>
                      <h3 className="font-heading text-[1.35rem] font-semibold text-[#0B1220] leading-tight">
                        {activeTitle}
                      </h3>
                    </div>
                  </div>

                  <p className="text-[15px] leading-[1.6] text-[#4B5565] pb-5 mb-5 border-b border-[#E6E8EE]">
                    {activeDesc}
                  </p>

                  <div className="text-[12px] font-semibold uppercase tracking-wider text-[#697586] mb-3.5">
                    {ui.examplesHeading}
                  </div>
                  <ul className="flex flex-col gap-2.5 m-0 p-0 list-none mb-7">
                    {activeExamples.map((example) => (
                      <li
                        key={example}
                        className="flex items-start gap-2.5 text-[14.5px] leading-[1.55] text-[#0B1220]"
                      >
                        <Check
                          className="h-4 w-4 text-[#2563EB] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#E6E8EE]">
                    <p className="text-[13px] text-[#697586] max-w-[36ch] m-0 leading-snug">
                      {ui.firstStepText}
                    </p>
                    <button
                      type="button"
                      onClick={() => onBookTopic(activeTitle)}
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0B1220] px-4 text-[13.5px] font-medium text-white hover:bg-[#1E293B] transition-colors cursor-pointer shrink-0"
                    >
                      <span>{services.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
