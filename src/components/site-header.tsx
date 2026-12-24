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

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: "#overview", label: nav.about },
    { href: "#services", label: nav.services },
    { href: "#process", label: nav.process },
    { href: "#reach", label: nav.reach },
    { href: "#faq", label: nav.faq },
  ];

  return (
    <header className="hm-header">
      <div className="hm-container hm-header-inner">
        <div className="hm-brand-group">
          <a className="hm-brand" href="#top" aria-label={siteName}>
            {siteName}
          </a>
          <span className="hm-brand-sub">Colombo &middot; Corporate &amp; Cross-Border Law</span>
        </div>

        <nav className="hm-nav" aria-label="Primary">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hm-header-right">
          <div className="hm-lang-switch" role="group" aria-label={nav.language}>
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

          <a href="#booking" className="btn-accent hm-header-cta">
            {nav.book}
          </a>

          <button
            type="button"
            className="hm-menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? nav.close : nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-nav"
          style={{
            borderTop: "1px solid var(--border-subtle)",
            padding: "1rem 1.5rem 1.5rem",
            background: "var(--bg-primary)",
          }}
        >
          <nav
            aria-label="Mobile"
            style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}
          >
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                style={{
                  color: "var(--text-primary)",
                  textDecoration: "none",
                  fontSize: "0.95rem",
                  fontWeight: 500,
                }}
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
