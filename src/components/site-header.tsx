"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { CloseIcon, MenuIcon } from "./icons";

type Props = {
  lang: Locale;
  nav: Dictionary["nav"];
  siteName: string;
};

export function SiteHeader({ lang, nav, siteName }: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: "#about", label: nav.about },
    { href: "#services", label: nav.services },
    { href: "#reach", label: nav.reach },
    { href: "#process", label: nav.process },
    { href: "#faq", label: nav.faq },
  ];

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <div className="header-pill">
        <a className="brand" href="#top" aria-label={siteName}>
          {siteName}
          <span className="brand-dot">.</span>
        </a>

        <nav className="header-nav" aria-label="Primary">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <div className="lang-switch" role="group" aria-label={nav.language}>
            {locales.map((l) => (
              <Link
                key={l}
                href={`/${l}`}
                hrefLang={l}
                lang={l}
                aria-current={l === lang ? "true" : undefined}
                title={localeLabels[l].name}
              >
                {localeLabels[l].short}
              </Link>
            ))}
          </div>
          <a className="btn btn-dark btn-sm header-cta" href="#booking">
            {nav.book}
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? nav.close : nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        <nav aria-label="Mobile">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="btn btn-dark" href="#booking" onClick={() => setOpen(false)}>
          {nav.book}
        </a>
      </div>
    </header>
  );
}
