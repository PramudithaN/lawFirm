"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Loader2, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

type Props = {
  lang: Locale;
  nav: Dictionary["nav"];
  ui: Dictionary["ui"];
  siteName: string;
};

const SECTION_IDS = ["services", "reach", "about", "process", "booking", "faq"] as const;

export function SiteHeader({ lang, nav, ui, siteName }: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [switchingLang, setSwitchingLang] = useState<Locale | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px" },
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { id: "services", href: "#services", label: nav.services },
    { id: "reach", href: "#reach", label: nav.reach },
    { id: "about", href: "#about", label: nav.about },
    { id: "process", href: "#process", label: nav.process },
    { id: "faq", href: "#faq", label: nav.faq },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/92 backdrop-blur-md border-b border-[#E6E8EE] shadow-[0_1px_12px_rgba(11,18,32,0.04)]"
          : "bg-white/85 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1140px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Clean Minimal Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 no-underline group"
          aria-label={siteName}
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1220] text-[12px] font-heading font-bold tracking-tight text-white">
            FL
          </span>
          <span className="font-heading text-[16px] font-semibold tracking-[-0.02em] text-[#0B1220]">
            {siteName}
          </span>
        </a>

        {/* Clean Centered Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {links.map((l) => {
            const isActive = activeId === l.id;
            return (
              <a
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-1.5 text-[14px] font-medium transition-colors no-underline ${
                  isActive
                    ? "text-[#0B1220] bg-[#F3F5F8]"
                    : "text-[#4B5565] hover:text-[#0B1220] hover:bg-[#F8F9FB]"
                }`}
              >
                {l.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Language Switcher with Pending Loader + Sleek CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="inline-flex items-center rounded-lg border border-[#E6E8EE] bg-[#F8F9FB] p-0.5"
            role="group"
            aria-label={nav.language}
          >
            {locales.map((l) => {
              const active = l === lang;
              const isSwitching = switchingLang === l && !active;
              return (
                <Link
                  key={l}
                  href={`/${l}`}
                  hrefLang={l}
                  lang={l}
                  aria-current={active ? "true" : undefined}
                  title={localeLabels[l].name}
                  onClick={() => {
                    if (!active) setSwitchingLang(l);
                  }}
                  className={`inline-flex h-7 min-w-[32px] items-center justify-center gap-1 rounded-md px-2 text-[12px] font-medium transition-all no-underline ${
                    active
                      ? "bg-white text-[#0B1220] shadow-[0_1px_2px_rgba(11,18,32,0.08)]"
                      : "text-[#697586] hover:text-[#0B1220]"
                  }`}
                >
                  {isSwitching ? (
                    <Loader2 className="h-3 w-3 animate-spin text-[#2563EB]" aria-hidden="true" />
                  ) : (
                    localeLabels[l].short
                  )}
                </Link>
              );
            })}
          </div>

          <a
            href="#booking"
            className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B1220] px-4 text-[13.5px] font-medium text-white hover:bg-[#1E293B] transition-colors no-underline"
          >
            <span>{nav.book}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
          </a>

          <button
            type="button"
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E6E8EE] bg-white text-[#0B1220] cursor-pointer"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? nav.close : nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Sleek Mobile Menu Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#E6E8EE] bg-white md:hidden"
          >
            <div className="mx-auto max-w-[1140px] px-4 py-4 flex flex-col gap-1">
              <nav className="flex flex-col" aria-label="Mobile">
                {links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex h-11 items-center justify-between rounded-lg px-2 text-[15px] font-medium text-[#0B1220] hover:bg-[#F8F9FB] no-underline"
                  >
                    <span>{l.label}</span>
                    <span className="text-[#9AA4B2]" aria-hidden="true">→</span>
                  </a>
                ))}
              </nav>

              <div className="mt-3 grid grid-cols-2 gap-2 pt-3 border-t border-[#E6E8EE]">
                <a
                  href="#booking"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0B1220] px-4 text-[13.5px] font-medium text-white no-underline"
                >
                  {nav.book}
                </a>
                <a
                  href={site.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E6E8EE] bg-[#F8F9FB] px-4 text-[13.5px] font-medium text-[#0B1220] no-underline"
                >
                  {ui.mobileWhatsapp}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
