"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CalendarOff,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  Loader2,
  Lock,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Video,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { DatePicker } from "@/features/admin/components/date-picker";
import { site } from "@/data/site";

type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "REJECTED";
type FilterTab = "ALL" | BookingStatus;
type AdminSection = "bookings" | "availability" | "security";

type MockBooking = {
  id: string;
  client: string;
  country: string;
  topic: string;
  slotIst: string;
  slipRef: string;
  fee: string;
  status: BookingStatus;
  meetLink?: string;
};

type AuditEntry = {
  id: string;
  ts: string;
  title: string;
  detail: string;
  tone: "info" | "success" | "warning";
};

type ClosureItem = {
  id: string;
  date: string;
  label: string;
};

type ConfirmRequest = {
  title: string;
  description: string;
  detailBadge?: string;
  confirmLabel: string;
  tone: "primary" | "danger" | "neutral";
  onConfirm: () => void;
};

const INITIAL_BOOKINGS: MockBooking[] = [
  {
    id: "FL-2026-4821",
    client: "N. Perera",
    country: "Australia (Melbourne)",
    topic: "Property & Land",
    slotIst: "Dec 26 · 2:30 PM IST",
    slipRef: "SWIFT-MEL-99412",
    fee: "$65 USD",
    status: "PENDING_PAYMENT",
  },
  {
    id: "FL-2026-4819",
    client: "K. Selvam",
    country: "UAE (Dubai)",
    topic: "Diaspora Representation",
    slotIst: "Dec 26 · 6:30 PM IST",
    slipRef: "LANKAQR-77301",
    fee: "LKR 19,500",
    status: "PENDING_PAYMENT",
  },
  {
    id: "FL-2026-4812",
    client: "R. Fernando",
    country: "England (London)",
    topic: "Family & Personal",
    slotIst: "Dec 27 · 4:00 PM IST",
    slipRef: "WISE-GBP-55108",
    fee: "$65 USD",
    status: "CONFIRMED",
    meetLink: "https://meet.google.com/abc-defg-hij",
  },
];

const INITIAL_CLOSURES: ClosureItem[] = [
  { id: "c1", date: "2026-12-24", label: "Unduvap Poya Day" },
  { id: "c2", date: "2027-01-22", label: "Duruthu Poya Day" },
  { id: "c3", date: "2027-02-04", label: "Independence Day" },
];

const INITIAL_AUDIT: AuditEntry[] = [
  {
    id: "a1",
    ts: "Dec 25 · 2:12 PM IST",
    title: "Payment QR Verified",
    detail: "SHA-256 fingerprint matched stored R2 asset and environment secret.",
    tone: "success",
  },
  {
    id: "a2",
    ts: "Dec 25 · 1:45 PM IST",
    title: "Consultation Slot Held",
    detail: "FL-2026-4821 reserved for 30 minutes pending payment verification.",
    tone: "info",
  },
  {
    id: "a3",
    ts: "Dec 25 · 11:20 AM IST",
    title: "Booking Confirmed",
    detail: "FL-2026-4812 approved and Google Meet link emailed to R. Fernando.",
    tone: "success",
  },
];

const BUFFER_OPTIONS = ["15 min", "30 min", "45 min"] as const;

const STATUS_META: Record<
  BookingStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  PENDING_PAYMENT: {
    label: "Needs Review",
    bg: "bg-[#FEF3C7]",
    text: "text-[#B45309]",
    dot: "bg-[#D97706]",
  },
  CONFIRMED: {
    label: "Confirmed",
    bg: "bg-[#DCFCE7]",
    text: "text-[#15803D]",
    dot: "bg-[#16A34A]",
  },
  REJECTED: {
    label: "Declined",
    bg: "bg-[#FEE2E2]",
    text: "text-[#B91C1C]",
    dot: "bg-[#DC2626]",
  },
};

export function AdminDashboard({ lang }: { lang: string }) {
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [totp, setTotp] = useState("");
  const [totpError, setTotpError] = useState("");

  const [activeTab, setActiveTab] = useState<AdminSection>("bookings");
  const [filter, setFilter] = useState<FilterTab>("ALL");
  const [search, setSearch] = useState("");

  const [bookings, setBookings] = useState<MockBooking[]>(INITIAL_BOOKINGS);
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);

  const [qrStatus, setQrStatus] = useState<"ACTIVE" | "LOCKED">("ACTIVE");
  const [qrHash, setQrHash] = useState(site.qrSha256);
  const [rotatingQr, setRotatingQr] = useState(false);

  const [closures, setClosures] = useState<ClosureItem[]>(INITIAL_CLOSURES);
  const [newClosureDate, setNewClosureDate] = useState("");
  const [newClosureLabel, setNewClosureLabel] = useState("");
  const [closureError, setClosureError] = useState("");
  const [bufferMin, setBufferMin] = useState<(typeof BUFFER_OPTIONS)[number]>("15 min");

  const [audit, setAudit] = useState<AuditEntry[]>(INITIAL_AUDIT);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Confirmation modal state for all sensitive actions
  const [confirmReq, setConfirmReq] = useState<ConfirmRequest | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirmReq) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirming) setConfirmReq(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmReq, confirming]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const pushAudit = (title: string, detail: string, tone: AuditEntry["tone"] = "info") => {
    setAudit((prev) => [
      {
        id: `a-${Date.now()}`,
        ts: "Just now · IST",
        title,
        detail,
        tone,
      },
      ...prev,
    ]);
  };

  const handleCopy = (key: string, value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    showToast(`${label} copied to clipboard`);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleAuth = (e: FormEvent) => {
    e.preventDefault();
    if (totp.trim().length < 4) {
      setTotpError("Please enter any 6-digit demo code (e.g. 123456) or click Instant Demo Unlock.");
      return;
    }
    setTotpError("");
    setUnlocking(true);
    setTimeout(() => {
      setUnlocking(false);
      setUnlocked(true);
    }, 320);
  };

  const executeBookingUpdate = (id: string, status: BookingStatus) => {
    setBusyBookingId(id);
    setTimeout(() => {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                status,
                meetLink:
                  status === "CONFIRMED"
                    ? `https://meet.google.com/fl-${id.slice(-4).toLowerCase()}`
                    : undefined,
              }
            : b,
        ),
      );
      setBusyBookingId(null);

      if (status === "CONFIRMED") {
        pushAudit("Booking Approved", `${id} verified and Google Meet invite sent.`, "success");
        showToast(`Booking ${id} approved and Meet link generated.`);
      } else if (status === "REJECTED") {
        pushAudit("Booking Declined", `${id} payment reference declined by chambers.`, "warning");
        showToast(`Booking ${id} marked as declined.`);
      } else {
        pushAudit("Booking Reopened", `${id} returned to pending review queue.`, "info");
        showToast(`Booking ${id} moved back to Needs Review.`);
      }
    }, 260);
  };

  const requestApprove = (b: MockBooking) => {
    setConfirmReq({
      title: "Approve booking & send Meet link?",
      description: `Confirm that you have verified ${b.client}'s payment of ${b.fee}. A confirmed calendar invite and Google Meet link will be emailed immediately.`,
      detailBadge: `${b.id} · Slip: ${b.slipRef} · ${b.slotIst}`,
      confirmLabel: "Approve & Send Link",
      tone: "primary",
      onConfirm: () => executeBookingUpdate(b.id, "CONFIRMED"),
    });
  };

  const requestDecline = (b: MockBooking) => {
    setConfirmReq({
      title: "Decline this booking?",
      description: `Declining ${b.client}'s reservation will mark payment reference ${b.slipRef} as rejected and release the ${b.slotIst} slot back to the public calendar.`,
      detailBadge: `${b.id} · ${b.client} (${b.country})`,
      confirmLabel: "Yes, Decline Booking",
      tone: "danger",
      onConfirm: () => executeBookingUpdate(b.id, "REJECTED"),
    });
  };

  const requestReopen = (b: MockBooking) => {
    setConfirmReq({
      title: "Reopen booking for review?",
      description: `This moves ${b.client}'s reservation back to Needs Review and removes the generated Google Meet link until approved again.`,
      detailBadge: `${b.id} · ${b.slotIst}`,
      confirmLabel: "Reopen Booking",
      tone: "neutral",
      onConfirm: () => executeBookingUpdate(b.id, "PENDING_PAYMENT"),
    });
  };

  const executeRotateQr = () => {
    setRotatingQr(true);
    setTimeout(() => {
      const nextHash = Array.from({ length: 64 }, () =>
        Math.floor(Math.random() * 16).toString(16),
      ).join("");
      setQrHash(nextHash);
      setQrStatus("ACTIVE");
      setRotatingQr(false);
      pushAudit(
        "Payment QR Rotated",
        `New SHA-256 fingerprint (${nextHash.slice(0, 12)}...) verified and activated.`,
        "success",
      );
      showToast("LankaQR rotated and verified cleanly.");
    }, 360);
  };

  const requestRotateQr = () => {
    setConfirmReq({
      title: "Rotate & re-verify LankaQR asset?",
      description:
        "This generates a fresh SHA-256 integrity fingerprint and activates the newly verified LankaQR image for all upcoming client payments.",
      detailBadge: `Current status: ${qrStatus === "ACTIVE" ? "Active & Verified" : "Locked"}`,
      confirmLabel: "Rotate QR Now",
      tone: "primary",
      onConfirm: executeRotateQr,
    });
  };

  const requestTamperLock = () => {
    setConfirmReq({
      title: "Lock LankaQR & switch to Bank Transfer?",
      description:
        "Clients attempting to pay online will immediately see Commercial Bank transfer fallback details instead of the LankaQR code until you rotate the QR.",
      detailBadge: "Simulates SHA-256 tamper protection failover",
      confirmLabel: "Lock QR Now",
      tone: "danger",
      onConfirm: () => {
        setQrStatus("LOCKED");
        pushAudit(
          "Tamper Failover Triggered",
          "QR locked automatically; public checkout switched to Bank Transfer fallback.",
          "warning",
        );
        showToast("Payment QR locked. Clients will see Bank Transfer fallback.");
      },
    });
  };

  const requestRemoveClosure = (item: ClosureItem) => {
    setConfirmReq({
      title: "Remove blocked closure date?",
      description: `Removing ${item.label} (${item.date}) will reopen that date for client bookings on the public consultation calendar.`,
      detailBadge: `${item.date} · ${item.label}`,
      confirmLabel: "Remove Closure",
      tone: "danger",
      onConfirm: () => {
        setClosures((prev) => prev.filter((c) => c.id !== item.id));
        pushAudit("Closure Removed", `${item.date} (${item.label}) reopened for bookings.`, "info");
        showToast(`Removed closure: ${item.label}`);
      },
    });
  };

  const requestLockSession = () => {
    setConfirmReq({
      title: "Lock Chambers Admin session?",
      description:
        "You will be signed out of the admin workspace and will need to enter a 2FA authenticator code to sign back in.",
      confirmLabel: "Lock Session",
      tone: "neutral",
      onConfirm: () => {
        setUnlocked(false);
        setTotp("");
      },
    });
  };

  const handleConfirmExecute = () => {
    if (!confirmReq || confirming) return;
    setConfirming(true);
    setTimeout(() => {
      const action = confirmReq.onConfirm;
      setConfirming(false);
      setConfirmReq(null);
      action();
    }, 240);
  };

  const addClosure = (e: FormEvent) => {
    e.preventDefault();
    if (!newClosureDate) {
      setClosureError("Please pick a closure date first.");
      return;
    }
    const label = newClosureLabel.trim() || "Chambers Closure";
    setClosures((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, date: newClosureDate, label },
    ]);
    pushAudit("Closure Added", `${newClosureDate} (${label}) blocked on booking calendar.`, "info");
    showToast(`Added closure: ${label} (${newClosureDate})`);
    setNewClosureDate("");
    setNewClosureLabel("");
    setClosureError("");
  };

  const pendingCount = bookings.filter((b) => b.status === "PENDING_PAYMENT").length;
  const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;

  const filteredBookings = bookings.filter((b) => {
    if (filter !== "ALL" && b.status !== filter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.client.toLowerCase().includes(q) ||
      b.country.toLowerCase().includes(q) ||
      b.topic.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q) ||
      b.slipRef.toLowerCase().includes(q)
    );
  });

  // =========================================================
  // 2FA SIGN-IN GATE
  // =========================================================
  if (!unlocked) {
    return (
      <div className="min-h-screen flex flex-col justify-between px-4 py-8 sm:py-12">
        <div className="mx-auto w-full max-w-[1140px]">
          <Link
            href={`/${lang}`}
            className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#4B5565] hover:text-[#0B1220] no-underline transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to {site.name} Website</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mx-auto w-full max-w-[430px] my-10"
        >
          <div className="rounded-2xl border border-[#E6E8EE] bg-white p-6 sm:p-8 shadow-[0_18px_50px_rgba(11,18,32,0.06)]">
            <div className="flex items-center gap-3 mb-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1220] text-[14px] font-heading font-bold text-white">
                FL
              </span>
              <div>
                <div className="font-heading text-[16px] font-semibold text-[#0B1220] leading-tight">
                  {site.name} Chambers
                </div>
                <div className="text-[12.5px] text-[#697586]">
                  2FA Protected Admin Workspace
                </div>
              </div>
            </div>

            <h1 className="font-heading text-[22px] font-semibold tracking-[-0.02em] text-[#0B1220] mb-1.5">
              Sign in to Chambers Portal
            </h1>
            <p className="text-[14px] leading-[1.6] text-[#4B5565] mb-6">
              Enter any 6-digit demo authenticator code (for example{" "}
              <strong className="font-semibold text-[#0B1220] tabular-nums">123456</strong>) or unlock the demo directly below.
            </p>

            <form noValidate onSubmit={handleAuth} className="space-y-4">
              <div>
                <label htmlFor="adm-totp" className="block text-[12.5px] font-medium text-[#4B5565] mb-1.5">
                  Authenticator Code
                </label>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9AA4B2]"
                    aria-hidden="true"
                  />
                  <input
                    id="adm-totp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    aria-invalid={!!totpError}
                    value={totp}
                    onChange={(e) => {
                      setTotp(e.target.value);
                      if (totpError) setTotpError("");
                    }}
                    className={`h-11 w-full rounded-xl border pl-10 pr-4 text-[15px] font-medium tracking-[0.18em] tabular-nums text-[#0B1220] placeholder:tracking-normal placeholder:font-normal placeholder:text-[#9AA4B2] transition-all ${
                      totpError
                        ? "border-[#EF4444] bg-[#FEF2F2]/40 ring-2 ring-[#EF4444]/15"
                        : "border-[#DCE1EA] bg-white hover:border-[#B8C2D1]"
                    }`}
                  />
                </div>
                {totpError && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-medium text-[#DC2626] mb-0"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{totpError}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={unlocking}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0B1220] px-5 text-[14px] font-medium text-white hover:bg-[#1E293B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {unlocking ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Verify &amp; Unlock</span>
                  </>
                )}
              </button>
            </form>

            <div className="relative my-5 flex items-center">
              <div className="flex-1 border-t border-[#E6E8EE]" />
              <span className="px-3 text-[12px] text-[#9AA4B2]">or preview immediately</span>
              <div className="flex-1 border-t border-[#E6E8EE]" />
            </div>

            <button
              type="button"
              onClick={() => setUnlocked(true)}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#DCE1EA] bg-[#F8F9FB] px-4 text-[13.5px] font-medium text-[#0B1220] hover:border-[#2563EB]/40 hover:bg-[#EFF4FF] hover:text-[#1D4ED8] transition-colors cursor-pointer"
            >
              <span>Instant Demo Unlock</span>
            </button>
          </div>
        </motion.div>

        <div className="mx-auto w-full max-w-[1140px] text-center text-[12px] text-[#697586]">
          Demo environment using mock bookings and simulated cryptographic QR rotation.
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN USER-FRIENDLY CHAMBERS PORTAL
  // =========================================================
  const navTabs: { id: AdminSection; label: string; badge?: number; alert?: boolean }[] = [
    { id: "bookings", label: "Bookings", badge: pendingCount > 0 ? pendingCount : undefined },
    { id: "availability", label: "Hours & Holidays" },
    { id: "security", label: "Payment QR & Activity", alert: qrStatus === "LOCKED" },
  ];

  return (
    <div className="min-h-screen pb-16">
      {/* Sticky Top Chambers Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E8EE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1140px] items-center justify-between gap-2 px-3.5 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1220] text-[12px] font-heading font-bold text-white">
              FL
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-heading text-[14.5px] sm:text-[15px] font-semibold text-[#0B1220] truncate">
                  {site.name}
                </span>
                <span className="rounded-md bg-[#EFF4FF] px-1.5 sm:px-2 py-0.5 text-[10.5px] sm:text-[11px] font-semibold text-[#1D4ED8] shrink-0">
                  Admin
                </span>
              </div>
              <div className="hidden sm:block text-[12px] text-[#697586] truncate">
                {site.leadCounsel.name} · Colombo Chambers
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href={`/${lang}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E6E8EE] bg-white px-2.5 sm:px-3 text-[12.5px] sm:text-[13px] font-medium text-[#4B5565] hover:text-[#0B1220] hover:bg-[#F8F9FB] no-underline transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Public Site</span>
              <span className="sm:hidden">Site</span>
            </Link>
            <button
              type="button"
              onClick={requestLockSession}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0B1220] px-3 sm:px-3.5 text-[12.5px] sm:text-[13px] font-medium text-white hover:bg-[#1E293B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1140px] px-4 sm:px-6 pt-6 sm:pt-8">
        {/* At-a-Glance Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab("bookings");
              setFilter("PENDING_PAYMENT");
            }}
            className="text-left rounded-2xl border border-[#E6E8EE] bg-white p-4 hover:border-[#2563EB]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[12.5px] font-medium text-[#697586]">Needs Review</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-heading text-[24px] font-semibold tabular-nums text-[#0B1220] leading-none">
              {pendingCount}
            </div>
            <div className="mt-1 text-[12px] text-[#697586]">Pending payment slips</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("bookings");
              setFilter("CONFIRMED");
            }}
            className="text-left rounded-2xl border border-[#E6E8EE] bg-white p-4 hover:border-[#2563EB]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[12.5px] font-medium text-[#697586]">Confirmed Calls</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-heading text-[24px] font-semibold tabular-nums text-[#0B1220] leading-none">
              {confirmedCount}
            </div>
            <div className="mt-1 text-[12px] text-[#697586]">Meet invites issued</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className="text-left rounded-2xl border border-[#E6E8EE] bg-white p-4 hover:border-[#2563EB]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[12.5px] font-medium text-[#697586]">LankaQR Status</span>
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                  qrStatus === "ACTIVE"
                    ? "bg-[#EFF4FF] text-[#2563EB]"
                    : "bg-[#FEE2E2] text-[#DC2626]"
                }`}
              >
                {qrStatus === "ACTIVE" ? (
                  <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
            </div>
            <div
              className={`font-heading text-[18px] font-semibold leading-tight ${
                qrStatus === "ACTIVE" ? "text-[#15803D]" : "text-[#DC2626]"
              }`}
            >
              {qrStatus === "ACTIVE" ? "Verified" : "Locked"}
            </div>
            <div className="mt-1 text-[12px] text-[#697586]">
              {qrStatus === "ACTIVE" ? "Hash integrity OK" : "Bank transfer active"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("availability")}
            className="text-left rounded-2xl border border-[#E6E8EE] bg-white p-4 hover:border-[#2563EB]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[12.5px] font-medium text-[#697586]">Blocked Dates</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#F3F5F8] text-[#4B5565]">
                <CalendarOff className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-heading text-[24px] font-semibold tabular-nums text-[#0B1220] leading-none">
              {closures.length}
            </div>
            <div className="mt-1 text-[12px] text-[#697586]">Buffer: {bufferMin}</div>
          </button>
        </div>

        {/* Clean Section Navigation Tabs */}
        <div
          className="inline-flex flex-wrap gap-1 rounded-xl border border-[#E6E8EE] bg-white p-1 mb-6 w-full sm:w-auto"
          role="tablist"
          aria-label="Admin workspace sections"
        >
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex-1 sm:flex-none inline-flex h-9 items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2.5 sm:px-3.5 text-[12.5px] sm:text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isActive ? "text-white" : "text-[#4B5565] hover:text-[#0B1220]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeAdminTab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#0B1220]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`relative z-10 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
                      isActive ? "bg-[#2563EB] text-white" : "bg-[#FEF3C7] text-[#B45309]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
                {tab.alert && (
                  <span
                    aria-hidden="true"
                    className="relative z-10 h-2 w-2 rounded-full bg-[#EF4444]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {/* =====================================================
              TAB 1: BOOKINGS & PAYMENT VERIFICATION QUEUE
             ===================================================== */}
          {activeTab === "bookings" && (
            <motion.div
              key="tab-bookings"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="rounded-2xl border border-[#E6E8EE] bg-white shadow-[0_8px_28px_rgba(11,18,32,0.03)] overflow-hidden"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#E6E8EE] bg-[#F8F9FB]/70 px-4 py-3.5 sm:px-6">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { key: "ALL", label: `All (${bookings.length})` },
                      { key: "PENDING_PAYMENT", label: `Needs Review (${pendingCount})` },
                      { key: "CONFIRMED", label: `Confirmed (${confirmedCount})` },
                      {
                        key: "REJECTED",
                        label: `Declined (${bookings.filter((b) => b.status === "REJECTED").length})`,
                      },
                    ] as const
                  ).map((item) => {
                    const active = filter === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setFilter(item.key)}
                        className={`h-8 rounded-lg px-2.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-[#EFF4FF] text-[#1D4ED8] font-semibold"
                            : "bg-transparent text-[#697586] hover:bg-white hover:text-[#0B1220]"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full md:w-64">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9AA4B2]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search client, country, or ref..."
                    className="h-9 w-full rounded-xl border border-[#DCE1EA] bg-white pl-9 pr-3 text-[13.5px] text-[#0B1220] placeholder:text-[#9AA4B2]"
                  />
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-[14.5px] font-medium text-[#0B1220] mb-1">
                    No bookings match this view
                  </p>
                  <p className="text-[13px] text-[#697586] m-0">
                    Try switching filter tabs or clearing your search text.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#E6E8EE]">
                  {filteredBookings.map((b) => {
                    const meta = STATUS_META[b.status];
                    const isBusy = busyBookingId === b.id;
                    return (
                      <div
                        key={b.id}
                        className="p-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F8F9FB]/50 transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className="font-heading text-[15.5px] font-semibold text-[#0B1220]">
                              {b.client}
                            </span>
                            <span className="text-[13px] text-[#697586]">{b.country}</span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${meta.bg} ${meta.text}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                              {meta.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#4B5565] tabular-nums">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#0B1220]">
                              <Calendar className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                              {b.slotIst}
                            </span>
                            <span>{b.topic}</span>
                            <span className="font-medium text-[#0B1220]">{b.fee}</span>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12.5px] tabular-nums">
                            <span className="rounded-lg bg-[#F8F9FB] border border-[#E6E8EE] px-2.5 py-1 text-[#4B5565]">
                              Ref: <strong className="text-[#0B1220]">{b.id}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(`slip-${b.id}`, b.slipRef, "Payment slip")}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8F9FB] border border-[#E6E8EE] px-2.5 py-1 text-[#4B5565] hover:border-[#2563EB]/40 hover:text-[#1D4ED8] transition-colors cursor-pointer"
                            >
                              <span>
                                Slip: <strong className="text-[#0B1220]">{b.slipRef}</strong>
                              </span>
                              {copiedKey === `slip-${b.id}` ? (
                                <Check className="h-3 w-3 text-[#2563EB]" />
                              ) : (
                                <Copy className="h-3 w-3 text-[#9AA4B2]" />
                              )}
                            </button>

                            {b.meetLink && (
                              <button
                                type="button"
                                onClick={() => handleCopy(`meet-${b.id}`, b.meetLink!, "Meet link")}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF4FF] border border-[#BFDBFE] px-2.5 py-1 font-medium text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                              >
                                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {copiedKey === `meet-${b.id}` ? "Copied Meet Link" : "Copy Meet Link"}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {b.status === "PENDING_PAYMENT" ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => requestApprove(b)}
                                className="inline-flex h-9 flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-[#0B1220] px-3.5 sm:px-4 text-[12.5px] sm:text-[13px] font-medium text-white whitespace-nowrap hover:bg-[#1E293B] disabled:opacity-60 transition-colors cursor-pointer"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                )}
                                <span>Approve &amp; Send Link</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => requestDecline(b)}
                                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 sm:px-3.5 text-[12.5px] sm:text-[13px] font-medium text-[#B91C1C] whitespace-nowrap hover:bg-[#FEE2E2] disabled:opacity-60 transition-colors cursor-pointer"
                              >
                                <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>Decline</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => requestReopen(b)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E6E8EE] bg-white px-3.5 text-[12.5px] font-medium text-[#4B5565] hover:text-[#0B1220] hover:bg-[#F8F9FB] transition-colors cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Reopen</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* =====================================================
              TAB 2: CHAMBERS HOURS, BUFFER & POYA CLOSURES
             ===================================================== */}
          {activeTab === "availability" && (
            <motion.div
              key="tab-availability"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left: Working Hours & Session Buffer */}
              <div className="lg:col-span-5 rounded-2xl border border-[#E6E8EE] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(11,18,32,0.03)]">
                <h2 className="font-heading text-[16.5px] font-semibold text-[#0B1220] mb-1">
                  Consultation Schedule
                </h2>
                <p className="text-[13.5px] text-[#697586] mb-5">
                  Standard Colombo hours shown automatically in each client&apos;s local time zone.
                </p>

                <div className="rounded-xl border border-[#E6E8EE] bg-[#F8F9FB] p-4 space-y-2.5 text-[13px] sm:text-[13.5px] mb-6">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                    <span className="text-[#697586]">Consultation Days</span>
                    <strong className="font-semibold text-[#0B1220] whitespace-nowrap">
                      Monday to Saturday
                    </strong>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                    <span className="text-[#697586]">Colombo Hours</span>
                    <strong className="font-semibold tabular-nums text-[#0B1220] whitespace-nowrap">
                      9:30 AM to 8:00 PM IST
                    </strong>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                    <span className="text-[#697586]">Sundays</span>
                    <span className="text-[#697586] whitespace-nowrap">Closed automatically</span>
                  </div>
                </div>

                <div>
                  <div className="text-[13px] font-semibold text-[#0B1220] mb-2">
                    Break Buffer Between Calls
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {BUFFER_OPTIONS.map((opt) => {
                      const active = bufferMin === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setBufferMin(opt);
                            pushAudit("Buffer Updated", `Break between sessions set to ${opt}.`, "info");
                            showToast(`Session buffer updated to ${opt}`);
                          }}
                          className={`h-10 rounded-xl border text-[13.5px] font-medium tabular-nums transition-colors cursor-pointer ${
                            active
                              ? "border-[#2563EB] bg-[#EFF4FF] text-[#1D4ED8] font-semibold"
                              : "border-[#E6E8EE] bg-white text-[#4B5565] hover:bg-[#F8F9FB]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Poya & Chambers Closures Manager (Custom Curved DatePicker) */}
              <div className="lg:col-span-7 rounded-2xl border border-[#E6E8EE] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(11,18,32,0.03)] overflow-visible">
                <h2 className="font-heading text-[16.5px] font-semibold text-[#0B1220] mb-1">
                  Poya Days &amp; Chambers Closures
                </h2>
                <p className="text-[13.5px] text-[#697586] mb-5">
                  Blocked dates are hidden immediately from the public booking calendar.
                </p>

                <form noValidate onSubmit={addClosure} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-5">
                  <div className="sm:col-span-4">
                    <DatePicker
                      label="Date"
                      value={newClosureDate}
                      hasError={!!closureError}
                      onChange={(val) => {
                        setNewClosureDate(val);
                        if (closureError) setClosureError("");
                      }}
                      placeholder="Select date"
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <label htmlFor="adm-closure-label" className="block text-[12px] font-medium text-[#4B5565] mb-1">
                      Holiday or Reason
                    </label>
                    <input
                      id="adm-closure-label"
                      type="text"
                      placeholder="e.g. Vesak Poya Day"
                      value={newClosureLabel}
                      onChange={(e) => setNewClosureLabel(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#DCE1EA] bg-white px-3 text-[13.5px] text-[#0B1220] placeholder:text-[#9AA4B2] hover:border-[#B8C2D1]"
                    />
                  </div>

                  <div className="sm:col-span-3 flex items-end">
                    <button
                      type="submit"
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0B1220] px-4 text-[13.5px] font-medium text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Block Date</span>
                    </button>
                  </div>

                  {closureError && (
                    <p
                      role="alert"
                      className="sm:col-span-12 flex items-center gap-1.5 text-[12.5px] font-medium text-[#DC2626] m-0"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{closureError}</span>
                    </p>
                  )}
                </form>

                <ul className="divide-y divide-[#E6E8EE] border-t border-[#E6E8EE] list-none m-0 p-0">
                  {closures.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 text-[13.5px]"
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 min-w-0">
                        <span className="rounded-lg bg-[#F8F9FB] border border-[#E6E8EE] px-2.5 py-0.5 font-semibold tabular-nums text-[#0B1220]">
                          {item.date}
                        </span>
                        <span className="text-[#364152] font-medium truncate">{item.label}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => requestRemoveClosure(item)}
                        aria-label={`Remove ${item.label}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#697586] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors cursor-pointer bg-transparent border-0"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}

          {/* =====================================================
              TAB 3: PAYMENT QR INTEGRITY & ACTIVITY TIMELINE
             ===================================================== */}
          {activeTab === "security" && (
            <motion.div
              key="tab-security"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left: LankaQR Cryptographic Control */}
              <div className="lg:col-span-5 rounded-2xl border border-[#E6E8EE] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(11,18,32,0.03)]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="font-heading text-[16.5px] font-semibold text-[#0B1220] m-0">
                    LankaQR Protection
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap shrink-0 ${
                      qrStatus === "ACTIVE"
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEE2E2] text-[#B91C1C]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        qrStatus === "ACTIVE" ? "bg-[#16A34A]" : "bg-[#DC2626]"
                      }`}
                    />
                    {qrStatus === "ACTIVE" ? "Active & Verified" : "Locked (Failover)"}
                  </span>
                </div>

                <p className="text-[13.5px] leading-[1.6] text-[#4B5565] mb-4">
                  {qrStatus === "ACTIVE"
                    ? "Your LankaQR image matches its cryptographic SHA-256 digest. Clients see the verified QR during checkout."
                    : "The QR image is locked for safety. Clients are automatically directed to Commercial Bank transfer details until you rotate the QR."}
                </p>

                <div className="rounded-xl border border-[#E6E8EE] bg-[#F8F9FB] p-3.5 mb-5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#697586]">
                      SHA-256 Digest
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy("qr-hash", qrHash, "SHA-256 hash")}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] hover:underline cursor-pointer bg-transparent border-0 p-0"
                    >
                      {copiedKey === "qr-hash" ? (
                        <>
                          <Check className="h-3 w-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="text-[12px] text-[#364152] break-all tabular-nums leading-relaxed">
                    {qrHash}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    disabled={rotatingQr}
                    onClick={requestRotateQr}
                    className="inline-flex min-h-[40px] w-full sm:w-auto sm:flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B1220] px-4 py-2 text-[13.5px] font-medium text-white hover:bg-[#1E293B] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {rotatingQr ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>Rotate &amp; Verify QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={requestTamperLock}
                    className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-[13px] font-medium text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                  >
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    <span>Test Lock</span>
                  </button>
                </div>
              </div>

              {/* Right: Plain-English Activity Timeline */}
              <div className="lg:col-span-7 rounded-2xl border border-[#E6E8EE] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(11,18,32,0.03)]">
                <h2 className="font-heading text-[16.5px] font-semibold text-[#0B1220] mb-1">
                  Recent Chambers Activity
                </h2>
                <p className="text-[13.5px] text-[#697586] mb-5">
                  Append-only security and booking ledger recorded in Sri Lanka time.
                </p>

                <ol className="space-y-4 list-none m-0 p-0">
                  {audit.map((entry) => (
                    <li key={entry.id} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                          entry.tone === "success"
                            ? "bg-[#16A34A]"
                            : entry.tone === "warning"
                              ? "bg-[#DC2626]"
                              : "bg-[#2563EB]"
                        }`}
                      />
                      <div className="min-w-0 flex-1 border-b border-[#F1F3F7] pb-3.5 last:border-b-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <strong className="text-[13.5px] font-semibold text-[#0B1220]">
                            {entry.title}
                          </strong>
                          <span className="text-[12px] text-[#697586] tabular-nums">
                            {entry.ts}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[13px] leading-relaxed text-[#4B5565] m-0">
                          {entry.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sensitive Action Confirmation Dialog */}
      <AnimatePresence>
        {confirmReq && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="adm-confirm-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/60 backdrop-blur-sm p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget && !confirming) setConfirmReq(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[440px] rounded-2xl border border-[#E6E8EE] bg-white p-6 shadow-[0_24px_64px_rgba(11,18,32,0.22)]"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    confirmReq.tone === "danger"
                      ? "bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]"
                      : confirmReq.tone === "primary"
                        ? "bg-[#EFF4FF] text-[#2563EB] border border-[#BFDBFE]"
                        : "bg-[#F8F9FB] text-[#0B1220] border border-[#E6E8EE]"
                  }`}
                >
                  {confirmReq.tone === "danger" ? (
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  ) : confirmReq.tone === "primary" ? (
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>

                <button
                  type="button"
                  disabled={confirming}
                  onClick={() => setConfirmReq(null)}
                  aria-label="Cancel"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#697586] hover:bg-[#F8F9FB] hover:text-[#0B1220] cursor-pointer bg-transparent border-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h3
                id="adm-confirm-title"
                className="font-heading text-[17.5px] font-semibold text-[#0B1220] leading-snug mb-2"
              >
                {confirmReq.title}
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#4B5565] mb-4">
                {confirmReq.description}
              </p>

              {confirmReq.detailBadge && (
                <div className="rounded-xl border border-[#E6E8EE] bg-[#F8F9FB] px-3.5 py-2.5 text-[12.5px] font-medium tabular-nums text-[#364152] mb-5">
                  {confirmReq.detailBadge}
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={confirming}
                  onClick={() => setConfirmReq(null)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE1EA] bg-white px-4 text-[13.5px] font-medium text-[#364152] hover:bg-[#F8F9FB] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={confirming}
                  onClick={handleConfirmExecute}
                  className={`inline-flex h-10 min-w-[140px] items-center justify-center gap-2 rounded-xl px-4 text-[13.5px] font-medium text-white transition-colors cursor-pointer disabled:opacity-60 ${
                    confirmReq.tone === "danger"
                      ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                      : "bg-[#0B1220] hover:bg-[#1E293B]"
                  }`}
                >
                  {confirming ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <span>{confirmReq.confirmLabel}</span>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crisp Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#0B1220] px-4 py-2.5 text-[13px] font-medium text-white shadow-[0_12px_32px_rgba(11,18,32,0.22)] max-w-[calc(100vw-2.5rem)]"
          >
            <CheckCircle2 className="h-4 w-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
