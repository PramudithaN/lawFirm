"use client";

import { motion } from "motion/react";
import { ArrowRight, MessageCircle } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Props = {
  hero: Dictionary["hero"];
  ui: Dictionary["ui"];
};

export function HeroSection({ hero, ui }: Props) {
  const [colomboTime, setColomboTime] = useState<string | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-modern-dots [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      <div className="relative mx-auto max-w-[1140px] px-4 sm:px-6 pt-8 pb-12 sm:pt-16 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] font-medium text-[#4B5565] mb-5"
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#EFF4FF] px-2.5 py-0.5 text-[12px] font-semibold text-[#1D4ED8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                {hero.jurisdictionBadge}
              </span>
              {colomboTime === null ? (
                <span
                  aria-hidden="true"
                  className="inline-block h-4 w-28 rounded-md bg-[#EEF1F6] animate-pulse"
                />
              ) : (
                colomboTime && (
                  <span className="text-[12.5px] font-medium tabular-nums text-[#697586] whitespace-nowrap">
                    {ui.colomboLive} · {colomboTime}
                  </span>
                )
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
              className="font-heading text-[2.15rem] sm:text-[2.75rem] lg:text-[3.1rem] font-semibold leading-[1.1] tracking-[-0.032em] text-[#0B1220] mb-4"
            >
              {hero.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-[15.5px] sm:text-[16px] leading-[1.65] text-[#4B5565] max-w-[46ch] mb-7"
            >
              {hero.lead}
            </motion.p>

            {/* Clean Action Row */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 mb-6 sm:mb-7 w-full sm:w-auto"
            >
              <a
                href="#booking"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0B1220] px-5 text-[14px] font-medium text-white shadow-[0_8px_20px_rgba(11,18,32,0.14)] hover:bg-[#1E293B] hover:-translate-y-0.5 transition-all no-underline"
              >
                <span>{hero.primary}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-transparent bg-transparent px-3.5 text-[14px] font-medium text-[#364152] hover:bg-[#F3F5F8] hover:text-[#0B1220] transition-colors no-underline"
              >
                <MessageCircle className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>{ui.whatsappCta}</span>
              </a>
            </motion.div>

            {/* Clean Inline Key Facts */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.16 }}
              className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[13px] text-[#697586] tabular-nums"
            >
              <span>
                <strong className="font-semibold text-[#0B1220]">{site.bankFallback.feeUsd}</strong>{" "}
                ({site.bankFallback.feeLkr}) · 30 min
              </span>
              <span aria-hidden="true" className="text-[#CDD5DF]">·</span>
              <span>{site.leadCounsel.languages}</span>
            </motion.div>
          </div>

          {/* Right Column: Progressive Image Loader + Architectural Artwork */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-[#E6E8EE] bg-[#F3F5F8] shadow-[0_20px_50px_rgba(11,18,32,0.08)]">
              {!imgLoaded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-10 bg-[#F3F5F8] animate-pulse"
                />
              )}
              <Image
                src={`${basePath}/lotus.jpeg`}
                alt={hero.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 560px"
                onLoad={() => setImgLoaded(true)}
                className={`object-cover object-center contrast-[1.04] transition-opacity duration-500 ${
                  imgLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/88 via-[#0B1220]/30 to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-white/85 drop-shadow-sm">
                    Colombo 12 · Hulftsdorp Chambers
                  </div>
                  <div className="text-[14.5px] font-semibold drop-shadow-sm">
                    {site.leadCounsel.name}
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center rounded-full bg-[#0B1220]/65 px-3 py-1 text-[11.5px] font-medium tabular-nums text-white backdrop-blur-md border border-white/20">
                  {site.coordinates}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Minimalist Hairline Metrics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-14 pt-8 border-t border-[#E6E8EE] grid grid-cols-1 sm:grid-cols-3 gap-6"
        >
          {hero.stats.map(([val, label], idx) => (
            <div key={val} className="flex items-baseline gap-3">
              <span className="text-[12px] font-semibold tabular-nums text-[#2563EB]">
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
