"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Plus,
} from "lucide-react";
import { useState } from "react";
import { site, type ContactChannel } from "@/data/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

type Props = {
  faq: Dictionary["faq"];
  contact: Dictionary["contact"];
  ui: Dictionary["ui"];
};

const SECONDARY_ICONS: Record<Exclude<ContactChannel["id"], "whatsapp">, typeof Phone> = {
  viber: Phone,
  wechat: MessageSquare,
  kakao: Globe,
};

export function FaqAccordion({ faq, contact, ui }: Props) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      if (key === "email") {
        window.open(`mailto:${val}`, "_self");
      }
    }
  };

  const whatsapp = site.channels.find((c) => c.id === "whatsapp");
  const otherChannels = site.channels.filter((c) => c.id !== "whatsapp");

  return (
    <section id="faq" className="py-12 sm:py-20 bg-white border-t border-[#E6E8EE]">
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
        {/* Clean Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.3 }}
          className="max-w-xl mb-10"
        >
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#2563EB] tabular-nums mb-2.5">
            {faq.eyebrow}
          </p>
          <h2 className="font-heading text-[1.75rem] sm:text-[2.2rem] font-semibold leading-[1.15] tracking-[-0.028em] text-[#0B1220] mb-2.5">
            {faq.title}
          </h2>
          <p className="text-[15px] leading-[1.6] text-[#4B5565] m-0">
            {contact.text}
          </p>
        </motion.div>

        {/* Balanced 7/5 Split: Elevated Numbered FAQ Cards (Left) + Obsidian Direct Desk Card (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Numbered Interactive FAQ Cards */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {faq.items.map(([q, a], idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={q}
                  className={`rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? "border-[#BFDBFE] bg-white shadow-[0_12px_32px_rgba(37,99,235,0.06)]"
                      : "border-[#E6E8EE] bg-[#F8F9FB]/70 hover:bg-white hover:border-[#CDD5DF]"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer bg-transparent border-0 group"
                  >
                    <div className="flex items-baseline gap-3.5 min-w-0">
                      <span
                        className={`text-[12px] font-semibold tabular-nums shrink-0 transition-colors ${
                          isOpen ? "text-[#2563EB]" : "text-[#9AA4B2] group-hover:text-[#4B5565]"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span
                        className={`text-[15px] font-semibold leading-snug transition-colors ${
                          isOpen ? "text-[#0B1220]" : "text-[#1E293B] group-hover:text-[#0B1220]"
                        }`}
                      >
                        {q}
                      </span>
                    </div>

                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                        isOpen
                          ? "border-[#2563EB] bg-[#2563EB] text-white rotate-45"
                          : "border-[#E6E8EE] bg-white text-[#4B5565] group-hover:border-[#CDD5DF] group-hover:text-[#0B1220]"
                      }`}
                      aria-hidden="true"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 sm:px-5 pb-5 sm:pl-[3.25rem] sm:pr-10 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#4B5565]">
                          {a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Right: Sleek Obsidian Direct Chambers Concierge Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0B1220] p-6 text-white shadow-[0_20px_50px_rgba(11,18,32,0.14)]">
              {/* Subtle Radial Sapphire Ambient Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#2563EB]/20 blur-3xl"
              />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/10 px-2.5 py-0.5 text-[11.5px] font-medium text-[#93C5FD]">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    {contact.eyebrow}
                  </span>
                  <span className="text-[12px] text-white/55 whitespace-nowrap">
                    {site.leadCounsel.languages}
                  </span>
                </div>

                <h3 className="font-heading text-[19px] font-semibold text-white leading-snug mb-1.5">
                  {contact.title}
                </h3>
                <p className="text-[13.5px] leading-[1.6] text-white/68 mb-5">
                  {ui.preferPersonText}
                </p>

                {/* Primary Instant Channel: WhatsApp */}
                {whatsapp && whatsapp.href && (
                  <a
                    href={whatsapp.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-[#0B1220] shadow-sm hover:bg-[#F3F5F8] transition-colors no-underline mb-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF4FF] text-[#2563EB]">
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold leading-tight text-[#0B1220]">
                          {whatsapp.label}
                        </div>
                        <div className="text-[12.5px] text-[#4B5565] tabular-nums mt-0.5">
                          {whatsapp.value}
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#2563EB] shrink-0">
                      <span>Chat</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </span>
                  </a>
                )}

                {/* Secondary Channels 2x2 Glass Grid (Viber, WeChat, Kakao & LINE, Email) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
                  {otherChannels.map((ch) => {
                    const Icon =
                      SECONDARY_ICONS[ch.id as Exclude<ContactChannel["id"], "whatsapp">];
                    const isCopied = copiedKey === ch.id;

                    if (ch.kind === "link" && ch.href) {
                      return (
                        <a
                          key={ch.id}
                          href={ch.href}
                          target="_blank"
                          rel="noreferrer"
                          className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-3 hover:border-white/20 hover:bg-white/[0.08] transition-colors no-underline"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white/85 group-hover:text-[#93C5FD]">
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-white/45 group-hover:text-white transition-colors" aria-hidden="true" />
                          </div>
                          <div className="text-[13px] font-semibold text-white leading-tight">
                            {ch.label}
                          </div>
                          <div className="text-[12px] text-white/60 tabular-nums truncate mt-0.5">
                            {ch.value}
                          </div>
                        </a>
                      );
                    }

                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleCopy(ch.id, ch.value)}
                        className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-3 text-left hover:border-white/20 hover:bg-white/[0.08] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 w-full mb-2">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white/85 group-hover:text-[#93C5FD]">
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                              isCopied ? "text-[#93C5FD]" : "text-white/45 group-hover:text-white/80"
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3" aria-hidden="true" />
                                {ui.copied}
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                {ui.copy}
                              </>
                            )}
                          </span>
                        </div>
                        <div className="text-[13px] font-semibold text-white leading-tight truncate w-full">
                          {ch.label}
                        </div>
                        <div className="text-[12px] text-white/60 tabular-nums truncate w-full mt-0.5">
                          {ch.value}
                        </div>
                      </button>
                    );
                  })}

                  {/* Email Tile Completing the Symmetrical 2x2 Grid */}
                  <button
                    type="button"
                    onClick={() => handleCopy("email", site.email)}
                    className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-3 text-left hover:border-white/20 hover:bg-white/[0.08] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 w-full mb-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white/85 group-hover:text-[#93C5FD]">
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          copiedKey === "email"
                            ? "text-[#93C5FD]"
                            : "text-white/45 group-hover:text-white/80"
                        }`}
                      >
                        {copiedKey === "email" ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            {ui.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            {ui.copy}
                          </>
                        )}
                      </span>
                    </div>
                    <div className="text-[13px] font-semibold text-white leading-tight truncate w-full">
                      {contact.email}
                    </div>
                    <div className="text-[12px] text-white/60 truncate w-full mt-0.5">
                      {site.email}
                    </div>
                  </button>
                </div>

                {/* Subtle Chambers Address Footer */}
                <div className="flex items-start gap-2 pt-4 border-t border-white/10 text-[12px] text-white/55">
                  <MapPin className="h-3.5 w-3.5 text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{site.address}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
