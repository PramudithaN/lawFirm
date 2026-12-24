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
  const [selectedDay, setSelectedDay] = useState<number | null>(12);
  const [selectedSlot, setSelectedSlot] = useState<string | null>("10:00");
  const monthDate = useMemo(() => new Date(2026, monthOffset, 1), [monthOffset]);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstSundayOffset = monthDate.getDay();
  const monthDays = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: Math.ceil((firstSundayOffset + monthDays) / 7) * 7 }, (_, i) => i - firstSundayOffset + 1);
  const unavailable = new Set([17, 18, 19]);
  const slots = ["09:00", "09:15", "09:30", "09:45", "10:00", "10:15", "10:30"];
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
  const formattedDate = selectedDate
    ? new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(selectedDate)
    : null;
  const requestHref = selectedDate && selectedSlot
    ? `${fallbackHref}${fallbackHref.includes("?") ? "&" : "?"}body=${encodeURIComponent(`Please request a consultation on ${selectedDate.toLocaleDateString()} at ${selectedSlot}.`)}`
    : fallbackHref;

  return (
    <div
      aria-label={t.previewTitle}
      style={{
        backgroundColor: "#161616",
        color: "#F5F5F5",
        borderRadius: "12px",
        border: "1px solid #2A2A2A",
        overflow: "hidden",
        fontFamily: "var(--font-dm-sans), system-ui, sans-serif",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.25fr 0.85fr",
          borderBottom: "1px solid #2A2A2A",
        }}
      >
        {/* Left: Calendar */}
        <div style={{ padding: "1.5rem", borderRight: "1px solid #2A2A2A" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "1.25rem",
            }}
          >
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => { setMonthOffset((n) => n - 1); setSelectedDay(null); setSelectedSlot(null); }}
              style={{
                background: "transparent",
                border: "none",
                color: "#8E8E93",
                fontSize: "1.1rem",
                cursor: "pointer",
                padding: "0.25rem 0.5rem",
              }}
            >
              &lsaquo;
            </button>
            <strong style={{ fontSize: "0.95rem", fontWeight: 500, color: "#F5F5F5" }}>
              {monthLabel}
            </strong>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => { setMonthOffset((n) => n + 1); setSelectedDay(null); setSelectedSlot(null); }}
              style={{
                background: "transparent",
                border: "none",
                color: "#8E8E93",
                fontSize: "1.1rem",
                cursor: "pointer",
                padding: "0.25rem 0.5rem",
              }}
            >
              &rsaquo;
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "0.35rem",
              textAlign: "center",
              marginBottom: "0.5rem",
            }}
          >
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <span key={d} style={{ fontSize: "0.72rem", color: "#8E8E93", paddingBottom: "0.35rem" }}>
                {d}
              </span>
            ))}

            {days.map((d, i) => {
              const inMonth = d >= 1 && d <= monthDays;
              const isUnavailable = unavailable.has(d);
              const isSelected = selectedDay === d;
              return (
                <button
                  type="button"
                  key={`${month}-${i}`}
                  disabled={!inMonth || isUnavailable}
                  aria-label={inMonth ? `${monthLabel} ${d}` : undefined}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDay(d)}
                  style={{
                    height: "2.25rem",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: isSelected ? "#E5E5E5" : "transparent",
                    color: !inMonth ? "transparent" : isSelected ? "#141414" : isUnavailable ? "#555555" : "#F5F5F5",
                    textDecoration: isUnavailable ? "line-through" : "none",
                    fontSize: "0.84rem",
                    fontWeight: isSelected ? 600 : 400,
                    cursor: !inMonth || isUnavailable ? "default" : "pointer",
                  }}
                >
                  {inMonth ? d : ""}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Time Slots */}
        <div
          style={{
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.55rem",
            maxHeight: "310px",
            overflowY: "auto",
          }}
        >
          {slots.map((s) => {
            const isSelected = selectedSlot === s;
            return (
              <button
                type="button"
                key={s}
                disabled={!selectedDay}
                onClick={() => setSelectedSlot(s)}
                style={{
                  padding: "0.62rem 1rem",
                  borderRadius: "8px",
                  border: isSelected ? "1px solid #E5E5E5" : "1px solid #2E2E2E",
                  backgroundColor: isSelected ? "#E5E5E5" : "#121212",
                  color: isSelected ? "#141414" : "#F5F5F5",
                  fontSize: "0.84rem",
                  fontWeight: isSelected ? 600 : 400,
                  cursor: selectedDay ? "pointer" : "not-allowed",
                  opacity: selectedDay ? 1 : 0.45,
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Summary Bar */}
      <div
        style={{
          padding: "1rem 1.5rem",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          backgroundColor: "#141414",
        }}
      >
        <span style={{ fontSize: "0.84rem", color: "#D4D4D4" }}>
          {formattedDate && selectedSlot
            ? `Your meeting is booked for ${formattedDate} at ${selectedSlot}.`
            : "Select a date and time to continue."}
        </span>

        <a
          href={requestHref}
          aria-disabled={!selectedDay || !selectedSlot}
          onClick={(e) => { if (!selectedDay || !selectedSlot) e.preventDefault(); }}
          style={{
            padding: "0.55rem 1.15rem",
            borderRadius: "8px",
            backgroundColor: "#1F1F1F",
            border: "1px solid #3A3A3A",
            color: "#FFFFFF",
            fontSize: "0.82rem",
            fontWeight: 500,
            textDecoration: "none",
            opacity: !selectedDay || !selectedSlot ? 0.5 : 1,
          }}
        >
          Continue
        </a>
      </div>
    </div>
  );
}
