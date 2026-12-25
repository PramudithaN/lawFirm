"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { SelectMenu } from "@/features/site/components/select-menu";
import { site } from "@/data/site";
import type { Dictionary } from "@/i18n/get-dictionary";

type Props = {
  firmName: string;
  email: string;
  practiceAreas: string[];
  selectedTopic?: string;
  t: Dictionary["booking"];
  ui: Dictionary["ui"];
};

type FieldErrorKey = "name" | "email" | "country" | "summary" | "pdpa" | "slip";

const IST_SLOTS = ["09:30", "11:00", "14:30", "16:00", "18:30", "20:00"] as const;
const CONSULT_LANGUAGES = ["English", "සිංහල (Sinhala)", "தமிழ் (Tamil)"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getBookedSlotsForDate(d: Date): Set<string> {
  const seed = d.getFullYear() * 37 + d.getMonth() * 13 + d.getDate();
  const patterns: readonly (readonly string[])[] = [
    ["09:30", "14:30"],
    ["11:00", "18:30", "20:00"],
    ["09:30"],
    ["11:00", "14:30", "16:00", "20:00"],
    [],
    ["14:30", "18:30"],
  ];
  return new Set(patterns[seed % patterns.length]);
}

function getOpenSlotsForDate(d: Date): string[] {
  const booked = getBookedSlotsForDate(d);
  return IST_SLOTS.filter((slot) => !booked.has(slot));
}

function format12hFrom24(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

function formatLocal12hFromIst(date: Date, istTime: string): string {
  const [h, m] = istTime.split(":").map(Number);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(h).padStart(2, "0");
  const min = String(m).padStart(2, "0");
  const utcDate = new Date(`${yyyy}-${mm}-${dd}T${hh}:${min}:00+05:30`);
  if (Number.isNaN(utcDate.getTime())) return format12hFrom24(istTime);
  return utcDate.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatHoldTimer(seconds: number): string {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -4, height: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden flex items-start gap-1.5 text-[12.5px] font-medium text-[#DC2626] mt-1.5 mb-0 leading-snug"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{message}</span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function CalBooking({ firmName, email, practiceAreas, selectedTopic, t, ui }: Props) {
  const [today, setToday] = useState<Date | null>(null);
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<"pick" | "intake" | "payment" | "confirmed">("pick");
  const [submitting, setSubmitting] = useState(false);

  const [consultLang, setConsultLang] = useState<string>(CONSULT_LANGUAGES[0]);
  const [topic, setTopic] = useState<string>(selectedTopic || practiceAreas[0] || "Property & Land");
  const [name, setName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [country, setCountry] = useState("");
  const [summary, setSummary] = useState("");
  const [pdpaAccepted, setPdpaAccepted] = useState(false);

  const [payTab, setPayTab] = useState<"qr" | "bank">("qr");
  const [holdSeconds, setHoldSeconds] = useState(1800);
  const [qrTampered, setQrTampered] = useState(false);
  const [slipRef, setSlipRef] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<FieldErrorKey, string>>>({});

  const clearError = (key: FieldErrorKey) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  useEffect(() => {
    if (selectedTopic && practiceAreas.includes(selectedTopic)) {
      requestAnimationFrame(() => setTopic(selectedTopic));
    }
  }, [selectedTopic, practiceAreas]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      setToday(now);
      setViewYear(now.getFullYear());
      setViewMonth(now.getMonth());
      const firstAvail = new Date(now);
      firstAvail.setDate(now.getDate() + 1);
      if (firstAvail.getDay() === 0) firstAvail.setDate(firstAvail.getDate() + 1);
      setSelectedDate(firstAvail);
      const openSlots = getOpenSlotsForDate(firstAvail);
      setSelectedTime(openSlots.includes("16:00") ? "16:00" : (openSlots[0] ?? null));
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (step !== "payment") return;
    const timer = setInterval(() => {
      setHoldSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  const isSameDay = (a: Date | null, b: Date) =>
    !!a &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const isBookable = (d: Date) => {
    if (!today) return false;
    if (d.getDay() === 0) return false;
    return d >= today;
  };

  const handleSelectDate = (d: Date) => {
    setSelectedDate(d);
    const open = getOpenSlotsForDate(d);
    if (!selectedTime || !open.includes(selectedTime)) {
      setSelectedTime(open[0] ?? null);
    }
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

  const shortDate = selectedDate
    ? `${t.months[selectedDate.getMonth()].slice(0, 3)} ${selectedDate.getDate()}, ${selectedDate.getFullYear()}`
    : "";

  const bookedSlots = selectedDate ? getBookedSlotsForDate(selectedDate) : new Set<string>();
  const openSlotCount = selectedDate ? IST_SLOTS.length - bookedSlots.size : 0;

  const selectedLocalTime =
    selectedDate && selectedTime ? formatLocal12hFromIst(selectedDate, selectedTime) : "";
  const selectedColomboTime = selectedTime ? format12hFrom24(selectedTime) : "";

  const handleIntakeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors: Partial<Record<FieldErrorKey, string>> = {};
    if (!name.trim()) nextErrors.name = t.errors.nameRequired;
    if (!clientEmail.trim()) {
      nextErrors.email = t.errors.emailRequired;
    } else if (!EMAIL_RE.test(clientEmail.trim())) {
      nextErrors.email = t.errors.emailInvalid;
    }
    if (!country.trim()) nextErrors.country = t.errors.countryRequired;
    if (!summary.trim()) nextErrors.summary = t.errors.summaryRequired;
    if (!pdpaAccepted) nextErrors.pdpa = t.errors.pdpaRequired;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstIdMap: Record<FieldErrorKey, string> = {
        name: "bk-name",
        email: "bk-email",
        country: "bk-country",
        summary: "bk-summary",
        pdpa: "bk-pdpa",
        slip: "bk-slip",
      };
      const firstKey = (["name", "email", "country", "summary", "pdpa"] as const).find(
        (k) => nextErrors[k],
      );
      if (firstKey) {
        document.getElementById(firstIdMap[firstKey])?.focus();
      }
      return;
    }

    setErrors({});
    setSubmitting(true);
    setTimeout(() => {
      setHoldSeconds(1800);
      setBookingRef(`FL-${String(Math.floor(100000 + Math.random() * 900000))}`);
      setSubmitting(false);
      setStep("payment");
    }, 380);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!slipRef.trim()) {
      setErrors({ slip: t.errors.slipRequired });
      document.getElementById("bk-slip")?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep("confirmed");
    }, 420);
  };

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const inputClass = (hasError: boolean) =>
    `h-10 w-full rounded-xl border px-3.5 text-[14px] text-[#0B1220] placeholder:text-[#9AA4B2] transition-all ${
      hasError
        ? "border-[#EF4444] bg-[#FEF2F2]/40 ring-2 ring-[#EF4444]/15"
        : "border-[#DCE1EA] bg-white hover:border-[#B8C2D1] focus:border-[#2563EB]"
    }`;

  const stepIndex = step === "pick" ? 1 : step === "intake" ? 2 : 3;

  const stepItems = [
    { num: 1, label: t.step1Label.replace(/^1\.\s*/, ""), target: "pick" as const },
    { num: 2, label: t.step2Label.replace(/^2\.\s*/, ""), target: "intake" as const },
    { num: 3, label: t.step3Label.replace(/^3\.\s*/, ""), target: "payment" as const },
  ];

  return (
    <div className="mt-8 w-full max-w-[920px] min-w-0">
      <div className="w-full min-w-0 rounded-2xl border border-[#E6E8EE] bg-white shadow-[0_14px_40px_rgba(11,18,32,0.05)] overflow-visible">
        {/* Sleek Top Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-t-2xl border-b border-[#E6E8EE] bg-[#F8F9FB] px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] sm:text-[13.5px] tabular-nums">
            <span className="font-heading font-semibold text-[#0B1220]">{firmName}</span>
            <span className="text-[#CDD5DF]" aria-hidden="true">·</span>
            <span className="text-[#4B5565]">
              {t.duration} · <strong className="text-[#0B1220]">{site.bankFallback.feeUsd}</strong> ({site.bankFallback.feeLkr})
            </span>
          </div>

          {step !== "confirmed" && (
            <nav className="flex flex-wrap items-center gap-1.5 min-w-0" aria-label="Booking steps">
              {stepItems.map((item) => {
                const isActive = stepIndex === item.num;
                const isDone = stepIndex > item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    disabled={!isDone}
                    onClick={() => {
                      if (isDone) {
                        setErrors({});
                        setStep(item.target);
                      }
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] sm:text-[12px] font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-[#0B1220] text-white"
                        : isDone
                          ? "bg-[#EFF4FF] text-[#1D4ED8] cursor-pointer hover:bg-[#DBEAFE]"
                          : "text-[#697586]"
                    }`}
                  >
                    <span className="text-[11px] font-semibold tabular-nums">
                      {isDone ? "✓" : item.num}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </header>

        <AnimatePresence mode="wait">
          {/* STEP 1: DATE & TIME */}
          {step === "pick" && (
            <motion.div
              key="step-pick"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="p-5 sm:p-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pb-5 mb-5 border-b border-[#E6E8EE]">
                <SelectMenu
                  label={t.topicLabel}
                  value={topic}
                  options={practiceAreas}
                  onChange={setTopic}
                />
                <SelectMenu
                  label={t.languageLabel}
                  value={consultLang}
                  options={CONSULT_LANGUAGES}
                  onChange={setConsultLang}
                />
              </div>

              {!today ? (
                <div
                  className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
                  aria-busy="true"
                  aria-label={t.loading}
                >
                  <div className="md:col-span-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="h-5 w-32 rounded-lg bg-[#EEF1F6] animate-pulse" />
                      <div className="flex gap-1.5">
                        <div className="h-8 w-8 rounded-xl bg-[#F3F5F8] animate-pulse" />
                        <div className="h-8 w-8 rounded-xl bg-[#F3F5F8] animate-pulse" />
                      </div>
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: 35 }).map((_, i) => (
                        <div key={i} className="h-10 rounded-xl bg-[#F3F5F8] animate-pulse" />
                      ))}
                    </div>
                  </div>
                  <div className="md:col-span-6 md:border-l md:border-[#E6E8EE] md:pl-6 space-y-4">
                    <div className="flex justify-between">
                      <div className="h-5 w-28 rounded-lg bg-[#EEF1F6] animate-pulse" />
                      <div className="h-5 w-24 rounded-full bg-[#EFF4FF] animate-pulse" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-10 rounded-xl bg-[#F3F5F8] animate-pulse" />
                      ))}
                    </div>
                    <div className="h-10 rounded-xl bg-[#EEF1F6] animate-pulse" />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Calendar */}
                  <div className="md:col-span-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[14.5px] font-semibold text-[#0B1220] tabular-nums">
                        {t.months[viewMonth]} {viewYear}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={prevMonth}
                          aria-label={t.prevMonth}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E6E8EE] bg-white text-[#4B5565] hover:text-[#0B1220] hover:bg-[#F8F9FB] cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={nextMonth}
                          aria-label={t.nextMonth}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E6E8EE] bg-white text-[#4B5565] hover:text-[#0B1220] hover:bg-[#F8F9FB] cursor-pointer"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
                      {t.weekdays.map((wd) => (
                        <span key={wd} className="text-[11.5px] font-medium text-[#697586] py-1">
                          {wd}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: firstDayOffset }).map((_, i) => (
                        <span key={`empty-${i}`} />
                      ))}
                      {Array.from({ length: daysInMonth }).map((_, idx) => {
                        const dayNum = idx + 1;
                        const d = new Date(viewYear, viewMonth, dayNum);
                        const available = isBookable(d);
                        const selected = isSameDay(selectedDate, d);
                        const slotsRemaining = available ? getOpenSlotsForDate(d).length : 0;
                        const isLow = slotsRemaining > 0 && slotsRemaining <= 2;

                        return (
                          <button
                            key={dayNum}
                            type="button"
                            disabled={!available}
                            onClick={() => handleSelectDate(d)}
                            title={
                              available
                                ? `${slotsRemaining} ${slotsRemaining === 1 ? t.slotLeft : t.slotsLeft}`
                                : undefined
                            }
                            className={`relative flex flex-col items-center justify-center h-10 rounded-xl text-[13.5px] font-medium tabular-nums transition-colors ${
                              selected
                                ? "bg-[#2563EB] text-white cursor-pointer"
                                : available
                                  ? "text-[#0B1220] hover:bg-[#EFF4FF] hover:text-[#1D4ED8] cursor-pointer"
                                  : "text-[#CBD5E1] cursor-not-allowed"
                            }`}
                          >
                            <span className="leading-none">{dayNum}</span>
                            {available && (
                              <span
                                aria-hidden="true"
                                className={`mt-1 h-1 w-1 rounded-full ${
                                  selected
                                    ? "bg-white/80"
                                    : isLow
                                      ? "bg-[#D97706]"
                                      : "bg-[#2563EB]/60"
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Grid */}
                  <div className="md:col-span-6 md:border-l md:border-[#E6E8EE] md:pl-6 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[14.5px] font-semibold text-[#0B1220] tabular-nums">
                          {shortDate}
                        </span>
                        {selectedDate && (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold tabular-nums ${
                              openSlotCount <= 2
                                ? "bg-[#FEF3C7] text-[#B45309]"
                                : "bg-[#EFF4FF] text-[#1D4ED8]"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                openSlotCount <= 2 ? "bg-[#D97706]" : "bg-[#2563EB]"
                              }`}
                            />
                            {openSlotCount} {openSlotCount === 1 ? t.slotLeft : t.slotsLeft}
                          </span>
                        )}
                      </div>
                      <span className="text-[12px] text-[#697586]">{t.localTimeLabel}</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {selectedDate &&
                        IST_SLOTS.map((slot) => {
                          const isBooked = bookedSlots.has(slot);
                          const active = selectedTime === slot && !isBooked;
                          const local12h = formatLocal12hFromIst(selectedDate, slot);
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isBooked}
                              onClick={() => setSelectedTime(slot)}
                              title={isBooked ? t.slotBooked : local12h}
                              className={`h-10 rounded-xl border text-[13.5px] font-medium tabular-nums transition-colors ${
                                isBooked
                                  ? "border-[#EEF1F6] bg-[#F8F9FB] text-[#9AA4B2] line-through cursor-not-allowed"
                                  : active
                                    ? "border-[#2563EB] bg-[#EFF4FF] text-[#1D4ED8] font-semibold cursor-pointer"
                                    : "border-[#E6E8EE] bg-white text-[#0B1220] hover:border-[#CDD5DF] hover:bg-[#F8F9FB] cursor-pointer"
                              }`}
                            >
                              {local12h}
                            </button>
                          );
                        })}
                    </div>

                    {selectedDate && selectedTime && (
                      <div className="rounded-xl bg-[#F8F9FB] border border-[#E6E8EE] px-3.5 py-2.5 text-[12.5px] text-[#4B5565] flex flex-wrap items-center justify-between gap-2">
                        <span>
                          {t.colomboTimeLabel}:{" "}
                          <strong className="font-semibold tabular-nums text-[#0B1220]">
                            {selectedColomboTime}
                          </strong>
                        </span>
                        <span className="text-[#697586]">{t.videoCallLabel}</span>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!selectedDate || !selectedTime}
                      onClick={() => {
                        setErrors({});
                        setStep("intake");
                      }}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#0B1220] px-5 text-[14px] font-medium text-white hover:bg-[#1E293B] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <span>{t.confirmCta}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* STEP 2: YOUR DETAILS (Custom Friendly Inline Validation) */}
          {step === "intake" && (
            <motion.form
              key="step-intake"
              noValidate
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="p-5 sm:p-6"
              onSubmit={handleIntakeSubmit}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E6E8EE] text-[13px]">
                <div className="flex flex-wrap items-center gap-2 text-[#4B5565] tabular-nums">
                  <strong className="text-[#0B1220]">{shortDate}</strong>
                  <span>·</span>
                  <strong className="text-[#2563EB]">{selectedLocalTime}</strong>
                  <span>·</span>
                  <span>{topic}</span>
                  <span>·</span>
                  <span>{consultLang}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setStep("pick");
                  }}
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#4B5565] hover:text-[#0B1220] cursor-pointer bg-transparent border-0 p-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.backCta}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col">
                  <label htmlFor="bk-name" className="text-[12.5px] font-medium text-[#4B5565] mb-1">
                    {t.nameLabel}
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "bk-name-err" : undefined}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearError("name");
                    }}
                    placeholder={t.namePlaceholder}
                    className={inputClass(!!errors.name)}
                  />
                  <FieldError id="bk-name-err" message={errors.name} />
                </div>

                <div className="flex flex-col">
                  <label htmlFor="bk-email" className="text-[12.5px] font-medium text-[#4B5565] mb-1">
                    {t.emailLabel}
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "bk-email-err" : undefined}
                    value={clientEmail}
                    onChange={(e) => {
                      setClientEmail(e.target.value);
                      clearError("email");
                    }}
                    placeholder={t.emailPlaceholder}
                    className={inputClass(!!errors.email)}
                  />
                  <FieldError id="bk-email-err" message={errors.email} />
                </div>

                <div className="flex flex-col">
                  <label htmlFor="bk-country" className="text-[12.5px] font-medium text-[#4B5565] mb-1">
                    {t.countryLabel}
                  </label>
                  <input
                    id="bk-country"
                    type="text"
                    aria-invalid={!!errors.country}
                    aria-describedby={errors.country ? "bk-country-err" : undefined}
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      clearError("country");
                    }}
                    placeholder={t.countryPlaceholder}
                    className={inputClass(!!errors.country)}
                  />
                  <FieldError id="bk-country-err" message={errors.country} />
                </div>

                <div className="flex flex-col">
                  <label htmlFor="bk-summary" className="text-[12.5px] font-medium text-[#4B5565] mb-1">
                    {t.summaryLabel}
                  </label>
                  <input
                    id="bk-summary"
                    type="text"
                    aria-invalid={!!errors.summary}
                    aria-describedby={errors.summary ? "bk-summary-err" : undefined}
                    value={summary}
                    onChange={(e) => {
                      setSummary(e.target.value);
                      clearError("summary");
                    }}
                    placeholder={t.summaryPlaceholder}
                    className={inputClass(!!errors.summary)}
                  />
                  <FieldError id="bk-summary-err" message={errors.summary} />
                </div>
              </div>

              <div className="mb-5">
                <label
                  htmlFor="bk-pdpa"
                  className={`flex items-start gap-2.5 rounded-xl border p-3.5 cursor-pointer transition-all ${
                    errors.pdpa
                      ? "border-[#EF4444] bg-[#FEF2F2]/50 ring-2 ring-[#EF4444]/15"
                      : "border-[#E6E8EE] bg-[#F8F9FB]"
                  }`}
                >
                  <input
                    id="bk-pdpa"
                    type="checkbox"
                    checked={pdpaAccepted}
                    aria-invalid={!!errors.pdpa}
                    aria-describedby={errors.pdpa ? "bk-pdpa-err" : undefined}
                    onChange={(e) => {
                      setPdpaAccepted(e.target.checked);
                      clearError("pdpa");
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#2563EB] cursor-pointer"
                  />
                  <span className="text-[12.5px] leading-[1.55] text-[#4B5565]">
                    {t.pdpaConsent}
                  </span>
                </label>
                <FieldError id="bk-pdpa-err" message={errors.pdpa} />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[12.5px] text-[#697586] m-0">{t.note}</p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 min-w-[132px] items-center justify-center gap-2 rounded-xl bg-[#0B1220] px-5 text-[14px] font-medium text-white hover:bg-[#1E293B] disabled:opacity-60 transition-colors cursor-pointer shrink-0"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <>
                      <span>{t.confirmCta}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}

          {/* STEP 3: PAYMENT (Custom Friendly Inline Validation) */}
          {step === "payment" && (
            <motion.form
              key="step-payment"
              noValidate
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="p-5 sm:p-6"
              onSubmit={handlePaymentSubmit}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E6E8EE] text-[13px]">
                <div className="flex flex-wrap items-center gap-2.5 tabular-nums">
                  <span className="font-semibold text-[#2563EB] bg-[#EFF4FF] px-2.5 py-0.5 rounded-lg">
                    {bookingRef}
                  </span>
                  <span className="font-medium text-[#0B1220]">
                    {site.bankFallback.feeUsd} ({site.bankFallback.feeLkr})
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12.5px] text-[#697586]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.holdTimerLabel} {formatHoldTimer(holdSeconds)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setStep("intake");
                  }}
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#4B5565] hover:text-[#0B1220] cursor-pointer bg-transparent border-0 p-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.step2Label.replace(/^2\.\s*/, "")}
                </button>
              </div>

              <div
                className="grid grid-cols-1 sm:inline-flex w-full sm:w-auto gap-1.5 rounded-xl border border-[#E6E8EE] bg-[#F8F9FB] p-1 mb-4"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={payTab === "qr"}
                  onClick={() => setPayTab("qr")}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium leading-snug text-center transition-colors cursor-pointer ${
                    payTab === "qr"
                      ? "bg-white text-[#0B1220] shadow-[0_1px_2px_rgba(11,18,32,0.08)]"
                      : "text-[#697586] hover:text-[#0B1220]"
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.lankaQrTitle}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={payTab === "bank"}
                  onClick={() => setPayTab("bank")}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium leading-snug text-center transition-colors cursor-pointer ${
                    payTab === "bank"
                      ? "bg-white text-[#0B1220] shadow-[0_1px_2px_rgba(11,18,32,0.08)]"
                      : "text-[#697586] hover:text-[#0B1220]"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.bankTransferTitle}</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#E6E8EE] bg-[#F8F9FB] p-4 sm:p-5 mb-5">
                {payTab === "qr" && !qrTampered ? (
                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="rounded-xl border border-[#E6E8EE] bg-white p-2.5 shrink-0">
                      <svg viewBox="0 0 100 100" width="112" height="112" aria-label="Verified LankaQR Payment Code">
                        <rect width="100" height="100" fill="#ffffff" rx="6" />
                        <rect x="10" y="10" width="24" height="24" fill="#0B1220" />
                        <rect x="15" y="15" width="14" height="14" fill="#ffffff" />
                        <rect x="19" y="19" width="6" height="6" fill="#0B1220" />
                        <rect x="66" y="10" width="24" height="24" fill="#0B1220" />
                        <rect x="71" y="15" width="14" height="14" fill="#ffffff" />
                        <rect x="75" y="19" width="6" height="6" fill="#0B1220" />
                        <rect x="10" y="66" width="24" height="24" fill="#0B1220" />
                        <rect x="15" y="71" width="14" height="14" fill="#ffffff" />
                        <rect x="19" y="75" width="6" height="6" fill="#0B1220" />
                        <rect x="42" y="14" width="14" height="8" fill="#0B1220" />
                        <rect x="42" y="28" width="8" height="14" fill="#0B1220" />
                        <rect x="44" y="46" width="16" height="16" fill="#2563EB" />
                        <rect x="66" y="46" width="22" height="8" fill="#0B1220" />
                        <rect x="44" y="68" width="12" height="20" fill="#0B1220" />
                        <rect x="64" y="66" width="24" height="10" fill="#0B1220" />
                        <rect x="74" y="80" width="14" height="10" fill="#0B1220" />
                      </svg>
                    </div>
                    <div className="text-center sm:text-left">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF4FF] px-2.5 py-0.5 text-[11.5px] font-medium text-[#1D4ED8] mb-2">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.qrVerifiedBadge}
                      </span>
                      <p className="text-[14px] text-[#0B1220] mb-2">
                        Scan with any Sri Lankan bank app to pay <strong>{site.bankFallback.feeLkr}</strong>.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setQrTampered(true);
                          setPayTab("bank");
                        }}
                        className="text-[12.5px] font-medium text-[#2563EB] hover:underline cursor-pointer bg-transparent border-0 p-0"
                      >
                        {t.simulateTamper}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col divide-y divide-[#E6E8EE] text-[13.5px]">
                    {qrTampered && (
                      <div className="pb-2.5 text-[12.5px] text-[#4B5565]">
                        {t.qrLockedBadge}{" "}
                        <button
                          type="button"
                          onClick={() => {
                            setQrTampered(false);
                            setPayTab("qr");
                          }}
                          className="ml-1 font-medium text-[#2563EB] hover:underline cursor-pointer bg-transparent border-0 p-0"
                        >
                          ({t.restoreQr})
                        </button>
                      </div>
                    )}
                    {[
                      { label: "Bank", val: site.bankFallback.bankName, copyKey: null },
                      { label: "Account Name", val: site.bankFallback.accountName, copyKey: null },
                      { label: "Account No.", val: site.bankFallback.lkrAccount, copyKey: "acc" },
                      { label: "SWIFT (BIC)", val: site.bankFallback.swiftCode, copyKey: "swift" },
                      { label: "Reference", val: bookingRef, copyKey: "ref" },
                    ].map((row) => (
                      <div key={row.label} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3 py-2.5 first:pt-0 last:pb-0 min-w-0">
                        <span className="text-[12.5px] sm:text-[13.5px] text-[#697586] shrink-0">{row.label}</span>
                        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 min-w-0">
                          <strong className="font-semibold tabular-nums text-[13.5px] text-[#0B1220] break-words">
                            {row.val}
                          </strong>
                          {row.copyKey && (
                            <button
                              type="button"
                              onClick={() => copyText(row.copyKey!, row.val)}
                              className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#DCE1EA] bg-white px-2.5 text-[11.5px] font-medium text-[#364152] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer shrink-0"
                            >
                              {copiedField === row.copyKey ? (
                                <>
                                  <Check className="h-3 w-3 text-[#2563EB]" />
                                  {ui.copied}
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  {ui.copy}
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start gap-3 min-w-0">
                <div className="flex-1 min-w-0 flex flex-col">
                  <label htmlFor="bk-slip" className="text-[12.5px] font-medium text-[#4B5565] mb-1">
                    {t.slipLabel}
                  </label>
                  <input
                    id="bk-slip"
                    type="text"
                    aria-invalid={!!errors.slip}
                    aria-describedby={errors.slip ? "bk-slip-err" : undefined}
                    value={slipRef}
                    onChange={(e) => {
                      setSlipRef(e.target.value);
                      clearError("slip");
                    }}
                    placeholder={t.slipPlaceholder}
                    className={inputClass(!!errors.slip)}
                  />
                  <FieldError id="bk-slip-err" message={errors.slip} />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="sm:mt-[22px] inline-flex min-h-[42px] w-full sm:w-auto sm:min-w-[210px] items-center justify-center gap-2 rounded-xl bg-[#0B1220] px-4 sm:px-5 py-2 text-[13.5px] sm:text-[14px] font-medium text-white text-center hover:bg-[#1E293B] disabled:opacity-60 transition-colors cursor-pointer shrink-0"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <>
                      <span>{t.submitPaymentCta}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}

          {/* STEP 4: CONFIRMED */}
          {step === "confirmed" && (
            <motion.div
              key="step-confirmed"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.22 }}
              className="p-6 sm:p-8 text-center max-w-lg mx-auto"
            >
              <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF4FF] text-[#2563EB]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="text-[12.5px] font-semibold tabular-nums text-[#2563EB] mb-1.5">
                {bookingRef}
              </div>
              <h3 className="font-heading text-[1.25rem] font-semibold text-[#0B1220] mb-2">
                {t.confirmedTitle}
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#4B5565] mb-5">{t.confirmedDesc}</p>

              <div className="flex flex-wrap items-center justify-center gap-1.5 mb-5 text-[12.5px] font-medium tabular-nums text-[#364152]">
                <span className="rounded-lg bg-[#F8F9FB] border border-[#E6E8EE] px-2.5 py-1">
                  {shortDate}
                </span>
                <span className="rounded-lg bg-[#EFF4FF] text-[#1D4ED8] px-2.5 py-1">
                  {selectedLocalTime}
                </span>
                <span className="rounded-lg bg-[#F8F9FB] border border-[#E6E8EE] px-2.5 py-1">
                  {topic}
                </span>
                <span className="rounded-lg bg-[#F8F9FB] border border-[#E6E8EE] px-2.5 py-1">
                  Ref: {slipRef}
                </span>
              </div>

              <p className="text-[12.5px] text-[#697586] mb-5">{email}</p>

              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setStep("pick");
                  setSlipRef("");
                  setPdpaAccepted(false);
                }}
                className="inline-flex h-9 items-center justify-center rounded-xl border border-[#DCE1EA] bg-white px-4 text-[13.5px] font-medium text-[#0B1220] hover:bg-[#F8F9FB] cursor-pointer"
              >
                {t.bookAnother}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] text-[#4B5565]">
        <span>{ui.preferPersonTitle}</span>
        <a
          href={site.whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] hover:underline no-underline"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{ui.whatsappCta} →</span>
        </a>
      </div>
    </div>
  );
}
