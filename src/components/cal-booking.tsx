"use client";

import { useEffect, useId, useMemo, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { ArrowIcon, CalendarIcon } from "./icons";

type CalApi = ((...args: unknown[]) => void) & {
  loaded?: boolean;
  ns?: Record<string, (...args: unknown[]) => void>;
  q?: unknown[];
};

declare global {
  interface Window {
    Cal?: CalApi;
  }
}

/** Official Cal.com embed bootstrap, typed and wrapped so it only runs once. */
function ensureCal(origin: string) {
  const w = window;
  if (w.Cal) return w.Cal;
  const push = (api: { q: unknown[] }, args: unknown) => api.q.push(args);
  const cal = function (...args: unknown[]) {
    const self = w.Cal as CalApi & { q: unknown[]; ns: Record<string, CalApi & { q: unknown[] }> };
    if (!self.loaded) {
      self.ns = {};
      self.q = self.q || [];
      const script = document.createElement("script");
      script.src = `${origin.replace(/\/$/, "")}/embed/embed.js`;
      script.async = true;
      document.head.appendChild(script);
      self.loaded = true;
    }
    if (args[0] === "init") {
      const api = function (...inner: unknown[]) {
        push(api as unknown as { q: unknown[] }, inner);
      } as CalApi & { q: unknown[] };
      api.q = [];
      const namespace = args[1];
      if (typeof namespace === "string") {
        self.ns[namespace] = self.ns[namespace] || api;
        push(self.ns[namespace], args);
        push(self, ["initNamespace", namespace]);
      } else {
        push(self, args);
      }
      return;
    }
    push(self, args);
  } as CalApi;
  w.Cal = cal;
  return cal;
}

type Props = {
  calLink: string | null;
  calOrigin: string;
  fallbackHref: string;
  t: Dictionary["booking"];
};

const NAMESPACE = "consultation";

export function CalBooking({ calLink, calOrigin, fallbackHref, t }: Props) {
  const elementId = `cal-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [ready, setReady] = useState(false);
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const monthDate = useMemo(() => new Date(2026, monthOffset, 1), [monthOffset]);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstMondayOffset = (monthDate.getDay() + 6) % 7;
  const monthDays = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: Math.ceil((firstMondayOffset + monthDays) / 7) * 7 }, (_, i) => i - firstMondayOffset + 1);
  const available = new Set([3, 4, 6, 10, 11, 13, 17, 18, 20, 24, 25, 27]);
  const slots = ["09:00", "10:30", "13:00", "15:30", "17:00"];
  const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(monthDate);

  useEffect(() => {
    if (!calLink) return;
    const Cal = ensureCal(calOrigin);
    Cal("init", NAMESPACE, { origin: calOrigin });
    const ns = Cal.ns?.[NAMESPACE];
    if (!ns) return;
    ns("inline", {
      elementOrSelector: `#${elementId}`,
      calLink,
      config: { layout: "month_view", theme: "light" },
    });
    ns("ui", {
      theme: "light",
      layout: "month_view",
      hideEventTypeDetails: false,
      cssVarsPerTheme: { light: { "cal-brand": "#1a1813" } },
    });
    ns("on", { action: "linkReady", callback: () => setReady(true) });
  }, [calLink, calOrigin, elementId]);

  if (calLink) {
    return (
      <div className="cal-shell">
        {!ready && (
          <div className="cal-loading" role="status">
            <span className="cal-spinner" aria-hidden="true" />
            {t.loading}
          </div>
        )}
        <div id={elementId} className="cal-inline" />
      </div>
    );
  }

  // Preview shown until NEXT_PUBLIC_CAL_LINK is configured.
  const selectedDate = selectedDay ? new Date(year, month, selectedDay) : null;
  const requestHref = selectedDate && selectedSlot
    ? `${fallbackHref}${fallbackHref.includes("?") ? "&" : "?"}body=${encodeURIComponent(`Please request a consultation on ${selectedDate.toLocaleDateString()} at ${selectedSlot}.`)}`
    : fallbackHref;
  return (
    <div className="cal-preview" aria-label={t.previewTitle}>
      <div className="cal-preview-head">
        <span className="cal-preview-icon">
          <CalendarIcon />
        </span>
        <div>
          <p className="cal-preview-title">{t.previewTitle}</p>
          <p className="cal-preview-text">{t.previewText}</p>
        </div>
        <span className="badge">{t.previewBadge}</span>
      </div>
      <div className="cal-preview-body">
        <div className="cal-grid">
          <div className="cal-month-nav"><button type="button" aria-label="Previous month" onClick={() => { setMonthOffset((n) => n - 1); setSelectedDay(null); setSelectedSlot(null); }}>‹</button><strong>{monthLabel}</strong><button type="button" aria-label="Next month" onClick={() => { setMonthOffset((n) => n + 1); setSelectedDay(null); setSelectedSlot(null); }}>›</button></div>
          {t.weekdays.map((d) => (
            <span key={d} className="cal-weekday">
              {d}
            </span>
          ))}
          {days.map((d, i) => (
            <button
              type="button"
              key={`${month}-${i}`}
              disabled={d < 1 || d > monthDays || !available.has(d)}
              aria-label={`${monthLabel} ${d}`}
              aria-pressed={selectedDay === d}
              onClick={() => { setSelectedDay(d); setSelectedSlot(null); }}
              className={`cal-day${d < 1 || d > monthDays ? " is-muted" : ""}${available.has(d) && d <= monthDays ? " is-open" : ""}${selectedDay === d ? " is-selected" : ""}`}
            >{d >= 1 && d <= monthDays ? d : ""}</button>
          ))}
        </div>
        <div className="cal-slots">
          {slots.map((s) => (
            <button type="button" key={s} disabled={!selectedDay} onClick={() => setSelectedSlot(s)} className={`cal-slot${selectedSlot === s ? " is-selected" : ""}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <a className={`btn btn-dark cal-preview-cta${!selectedDay || !selectedSlot ? " is-disabled" : ""}`} href={requestHref} aria-disabled={!selectedDay || !selectedSlot} onClick={(e) => { if (!selectedDay || !selectedSlot) e.preventDefault(); }}>
        {selectedDate && selectedSlot ? `${selectedDate.toLocaleDateString()} · ${selectedSlot} · ${t.previewCta}` : t.previewCta}
        <ArrowIcon />
      </a>
    </div>
  );
}
