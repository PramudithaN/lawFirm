"use client";

import { useEffect, useId, useState } from "react";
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
  const days = Array.from({ length: 35 }, (_, i) => i - 2);
  const available = new Set([3, 4, 6, 10, 11, 13, 17, 18, 20, 24, 25, 27]);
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
      <div className="cal-preview-body" aria-hidden="true">
        <div className="cal-grid">
          {t.weekdays.map((d) => (
            <span key={d} className="cal-weekday">
              {d}
            </span>
          ))}
          {days.map((d) => (
            <span
              key={d}
              className={`cal-day${d < 1 || d > 30 ? " is-muted" : ""}${available.has(d) ? " is-open" : ""}${d === 11 ? " is-selected" : ""}`}
            >
              {d >= 1 && d <= 30 ? d : ""}
            </span>
          ))}
        </div>
        <div className="cal-slots">
          {["09:00", "10:30", "13:00", "15:30", "17:00"].map((s, i) => (
            <span key={s} className={`cal-slot${i === 1 ? " is-selected" : ""}`}>
              {s}
            </span>
          ))}
        </div>
      </div>
      <a className="btn btn-dark cal-preview-cta" href={fallbackHref}>
        {t.previewCta}
        <ArrowIcon />
      </a>
    </div>
  );
}
