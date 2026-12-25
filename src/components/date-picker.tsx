"use client";

import { AnimatePresence, motion } from "motion/react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type Props = {
  label: string;
  value: string; // YYYY-MM-DD or ""
  onChange: (value: string) => void;
  placeholder?: string;
  hasError?: boolean;
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function toIso(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function parseIso(iso: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  return { y: Number(match[1]), m: Number(match[2]) - 1, d: Number(match[3]) };
}

function formatReadable(iso: string): string {
  const parsed = parseIso(iso);
  if (!parsed) return "";
  return `${MONTHS[parsed.m].slice(0, 3)} ${parsed.d}, ${parsed.y}`;
}

export function DatePicker({
  label,
  value,
  onChange,
  placeholder = "Select date",
  hasError = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const now = new Date();
  const parsed = parseIso(value);
  const [viewYear, setViewYear] = useState(parsed?.y ?? now.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.m ?? now.getMonth());

  const containerRef = useRef<HTMLDivElement>(null);
  const labelId = useId();

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && parsed) {
        setViewYear(parsed.y);
        setViewMonth(parsed.m);
      }
      return next;
    });
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
  const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());

  return (
    <div ref={containerRef} className="relative flex flex-col">
      <span id={labelId} className="block text-[12px] font-medium text-[#4B5565] mb-1">
        {label}
      </span>

      <button
        type="button"
        aria-labelledby={labelId}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={handleToggle}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-xl border px-3 text-left text-[13.5px] transition-all cursor-pointer ${
          hasError
            ? "border-[#EF4444] bg-[#FEF2F2]/40 ring-2 ring-[#EF4444]/15"
            : open
              ? "border-[#2563EB] bg-white ring-2 ring-[#2563EB]/15"
              : "border-[#DCE1EA] bg-white hover:border-[#B8C2D1]"
        }`}
      >
        <span
          className={`truncate tabular-nums ${
            value ? "font-medium text-[#0B1220]" : "text-[#9AA4B2]"
          }`}
        >
          {value ? formatReadable(value) : placeholder}
        </span>
        <Calendar
          className={`h-4 w-4 shrink-0 transition-colors ${
            open ? "text-[#2563EB]" : "text-[#697586]"
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={label}
            initial={{ opacity: 0, y: -4, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 top-[calc(100%+6px)] z-40 w-[276px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E6E8EE] bg-white p-3.5 shadow-[0_18px_46px_rgba(11,18,32,0.14)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <span className="font-heading text-[13.5px] font-semibold text-[#0B1220] tabular-nums">
                {MONTHS[viewMonth]} {viewYear}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={prevMonth}
                  aria-label="Previous month"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E6E8EE] bg-white text-[#4B5565] hover:bg-[#F8F9FB] hover:text-[#0B1220] cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  aria-label="Next month"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E6E8EE] bg-white text-[#4B5565] hover:bg-[#F8F9FB] hover:text-[#0B1220] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1 mb-1 text-center">
              {WEEKDAYS.map((wd) => (
                <span key={wd} className="text-[11px] font-medium text-[#697586] py-0.5">
                  {wd}
                </span>
              ))}
            </div>

            {/* Days */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOffset }).map((_, i) => (
                <span key={`e-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const iso = toIso(viewYear, viewMonth, day);
                const isSelected = iso === value;
                const isToday = iso === todayIso;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      onChange(iso);
                      setOpen(false);
                    }}
                    className={`h-8 rounded-lg text-[12.5px] font-medium tabular-nums transition-colors cursor-pointer border-0 ${
                      isSelected
                        ? "bg-[#2563EB] text-white font-semibold"
                        : isToday
                          ? "bg-[#EFF4FF] text-[#1D4ED8] font-semibold ring-1 ring-[#2563EB]/30 hover:bg-[#DBEAFE]"
                          : "bg-transparent text-[#0B1220] hover:bg-[#F8F9FB] hover:text-[#2563EB]"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Footer Actions */}
            <div className="mt-3 pt-2.5 border-t border-[#E6E8EE] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="rounded-lg px-2.5 py-1 text-[12px] font-medium text-[#697586] hover:bg-[#F8F9FB] hover:text-[#0B1220] transition-colors cursor-pointer bg-transparent border-0"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  const t = new Date();
                  setViewYear(t.getFullYear());
                  setViewMonth(t.getMonth());
                  onChange(todayIso);
                  setOpen(false);
                }}
                className="rounded-lg bg-[#EFF4FF] px-2.5 py-1 text-[12px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors cursor-pointer border-0"
              >
                Today
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
