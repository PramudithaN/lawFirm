"use client";

import { motion } from "motion/react";
import { ArrowRight, MessageCircle } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

type Props = {
  hero: Dictionary["hero"];
  ui: Dictionary["ui"];
};

export function HeroSection({ hero, ui }: Props) {
  const [colomboTime, setColomboTime] = useState<string>("");

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Colombo",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setColomboTime(formatted);
      } catch {
        setColomboTime("");
      }
    };
    updateClock();
    const id = setInterval(updateClock, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative overflow-hidden bg-white">
      {/* Subtle architectural dot backdrop in top corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-modern-dots [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      <div className="relative mx-auto max-w-[1140px] px-4 sm:px-6 pt-12 pb-14 sm:pt-16 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Crisp, Uncluttered Typographic Focus */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] font-medium text-[#4B5565] mb-5"
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#EFF4FF] px-2.5 py-0.5 text-[12px] font-semibold text-[#1D4ED8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                {hero.jurisdictionBadge}
              </span>
              {colomboTime && (
                <span className="font-mono text-[12px] text-[#697586] whitespace-nowrap">
                  {ui.colomboLive} · {colomboTime}
                </span>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="font-heading text-[2.15rem] sm:text-[2.75rem] lg:text-[3.1rem] font-semibold leading-[1.1] tracking-[-0.032em] text-[#0B1220] mb-4"
            >
              {hero.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="text-[15.5px] sm:text-[16px] leading-[1.65] text-[#4B5565] max-w-[46ch] mb-7"
            >
              {hero.lead}
            </motion.p>

            {/* Clean Action Row */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3 mb-7"
            >
              <a
                href="#booking"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0B1220] px-5 text-[14px] font-medium text-white shadow-[0_8px_20px_rgba(11,18,32,0.14)] hover:bg-[#1E293B] hover:-translate-y-0.5 transition-all no-underline"
              >
                <span>{hero.primary}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#E6E8EE] bg-white px-4 text-[14px] font-medium text-[#0B1220] hover:border-[#CDD5DF] hover:bg-[#F8F9FB] transition-colors no-underline"
              >
                <MessageCircle className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>{ui.whatsappCta}</span>
              </a>
            </motion.div>

            {/* Clean Inline Key Facts (Zero Extra Boxes) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.2 }}
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#697586]"
            >
              <span>
                <strong className="font-semibold text-[#0B1220]">{site.bankFallback.feeUsd}</strong>{" "}
                ({site.bankFallback.feeLkr}) · 30 min
              </span>
              <span aria-hidden="true" className="text-[#CDD5DF]">|</span>
              <span>{site.leadCounsel.languages}</span>
            </motion.div>
          </div>

          {/* Right Column: Clean Architectural Artwork Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-[#E6E8EE] bg-[#F8F9FB] shadow-[0_20px_50px_rgba(11,18,32,0.08)]">
              <Image
                src="/lotus.jpeg"
                alt={hero.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover object-center contrast-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/70 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-white/75">
                    Colombo 12 · Hulftsdorp Chambers
                  </div>
                  <div className="text-[14.5px] font-medium">
                    {site.leadCounsel.name}
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-md border border-white/15">
                  {site.coordinates}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Minimalist Hairline Metrics Strip (No Heavy Card Container) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.25 }}
          className="mt-14 pt-8 border-t border-[#E6E8EE] grid grid-cols-1 sm:grid-cols-3 gap-6"
        >
          {hero.stats.map(([val, label], idx) => (
            <div key={val} className="flex items-baseline gap-3">
              <span className="font-mono text-[12px] font-medium text-[#2563EB]">
                0{idx + 1}
              </span>
              <div>
                <div className="font-heading text-[15px] font-semibold text-[#0B1220]">
                  {val}
                </div>
                <div className="text-[13.5px] text-[#697586] mt-0.5 leading-snug">
                  {label}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
