"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { site } from "@/data/site";

type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "REJECTED";

type MockBooking = {
  id: string;
  client: string;
  country: string;
  topic: string;
  slotIst: string;
  slipRef: string;
  status: BookingStatus;
  meetLink?: string;
};

const INITIAL_BOOKINGS: MockBooking[] = [
  {
    id: "FL-2026-4821",
    client: "N. Perera",
    country: "Australia (Melbourne)",
    topic: "Property & Land",
    slotIst: "Dec 26 · 14:30 IST",
    slipRef: "SWIFT-MEL-99412",
    status: "PENDING_PAYMENT",
  },
  {
    id: "FL-2026-4819",
    client: "K. Selvam",
    country: "UAE (Dubai)",
    topic: "Powers of Attorney",
    slotIst: "Dec 26 · 18:30 IST",
    slipRef: "LANKAQR-77301",
    status: "PENDING_PAYMENT",
  },
  {
    id: "FL-2026-4812",
    client: "R. Fernando",
    country: "UK (London)",
    topic: "Family & Personal",
    slotIst: "Dec 27 · 16:00 IST",
    slipRef: "WISE-GBP-55108",
    status: "CONFIRMED",
    meetLink: "https://meet.google.com/abc-defg-hij",
  },
];

const INITIAL_AUDIT = [
  { ts: "2026-12-25 14:12 IST", event: "QR_HASH_VERIFIED", detail: "SHA-256 matched R2 + env secret" },
  { ts: "2026-12-25 13:45 IST", event: "SLOT_LOCKED", detail: "FL-2026-4821 held for 30m (IST 14:30)" },
  { ts: "2026-12-25 11:20 IST", event: "BOOKING_CONFIRMED", detail: "FL-2026-4812 approved; Meet link sent" },
];

export function AdminDashboard({ lang }: { lang: string }) {
  const [unlocked, setUnlocked] = useState(false);
  const [totp, setTotp] = useState("");
  const [totpError, setTotpError] = useState("");
  const [bookings, setBookings] = useState<MockBooking[]>(INITIAL_BOOKINGS);
  const [qrStatus, setQrStatus] = useState<"ACTIVE" | "LOCKED">("ACTIVE");
  const [qrHash, setQrHash] = useState(site.qrSha256);
  const [poyaDates, setPoyaDates] = useState<string[]>(["2026-12-24 (Unduvap Poya)", "2027-01-22 (Duruthu Poya)"]);
  const [newPoya, setNewPoya] = useState("");
  const [bufferMin, setBufferMin] = useState("15 min");
  const [audit, setAudit] = useState(INITIAL_AUDIT);

  const pushAudit = (event: string, detail: string) => {
    setAudit((prev) => [{ ts: "Just now (IST)", event, detail }, ...prev]);
  };

  const handleAuth = (e: FormEvent) => {
    e.preventDefault();
    if (totp.trim().length < 4) {
      setTotpError("Please enter at least 4 digits (e.g. 123456) or use Instant Demo Unlock.");
      return;
    }
    setTotpError("");
    setUnlocked(true);
  };

  const updateBooking = (id: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status,
              meetLink: status === "CONFIRMED" ? `https://meet.google.com/fl-${id.slice(-4)}` : undefined,
            }
          : b,
      ),
    );
    pushAudit(
      status === "CONFIRMED" ? "BOOKING_CONFIRMED" : "BOOKING_REJECTED",
      `${id} updated by admin`,
    );
  };

  const rotateQr = () => {
    const nextHash = Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16),
    ).join("");
    setQrHash(nextHash);
    setQrStatus("ACTIVE");
    pushAudit("QR_ASSET_ROTATED", `New SHA-256 ${nextHash.slice(0, 12)}... activated`);
  };

  const simulateTamper = () => {
    setQrStatus("LOCKED");
    pushAudit("QR_TAMPER_ALERT", "Hash mismatch detected; QR LOCKED & Resend alert queued");
  };

  const addPoya = (e: FormEvent) => {
    e.preventDefault();
    if (!newPoya.trim()) return;
    setPoyaDates((prev) => [...prev, newPoya.trim()]);
    pushAudit("AVAILABILITY_UPDATED", `Added closure: ${newPoya.trim()}`);
    setNewPoya("");
  };

  if (!unlocked) {
    return (
      <div className="adm-gate">
        <div className="adm-gate-card">
          <span className="adm-kicker">2FA &amp; TOTP PROTECTED (DEMO)</span>
          <h1>{site.name} Admin Chambers</h1>
          <p>Enter any 6-digit TOTP code (e.g. <code>123456</code>) or use instant demo unlock.</p>
          <form noValidate onSubmit={handleAuth} className="adm-auth-form">
            <input
              type="text"
              placeholder="123456"
              value={totp}
              onChange={(e) => {
                setTotp(e.target.value);
                if (totpError) setTotpError("");
              }}
            />
            <button type="submit" className="btn-accent">
              Verify 2FA
            </button>
          </form>
          {totpError && (
            <p role="alert" style={{ color: "#DC2626", fontSize: "0.82rem", marginTop: "0.5rem", marginBottom: 0 }}>
              {totpError}
            </p>
          )}
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.85rem" }}>
            <button type="button" className="btn-white" onClick={() => setUnlocked(true)}>
              Instant Demo Unlock
            </button>
            <Link href={`/${lang}`} className="btn-white">
              &larr; Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-shell">
      <div className="adm-topbar">
        <div>
          <span className="adm-kicker">SRS §3.4 ADMINISTRATIVE PORTAL (MOCK DATA)</span>
          <h1>{site.name} &middot; Operations &amp; Security</h1>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href={`/${lang}`} className="btn-white">
            &larr; Public Site
          </Link>
          <button type="button" className="btn-accent" onClick={() => setUnlocked(false)}>
            Lock Session
          </button>
        </div>
      </div>

      <div className="adm-grid">
        {/* 1. Booking & Slip Management */}
        <section className="adm-card adm-span-2">
          <h2>Booking &amp; Slip Verification Queue</h2>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Client &amp; Country</th>
                  <th>Practice Area</th>
                  <th>Slot (IST)</th>
                  <th>Slip Ref</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td><code>{b.id}</code></td>
                    <td>
                      <strong>{b.client}</strong>
                      <div className="adm-sub">{b.country}</div>
                    </td>
                    <td>{b.topic}</td>
                    <td>{b.slotIst}</td>
                    <td><code>{b.slipRef}</code></td>
                    <td>
                      <span className={`adm-status is-${b.status.toLowerCase()}`}>{b.status}</span>
                      {b.meetLink && <div className="adm-sub">{b.meetLink}</div>}
                    </td>
                    <td>
                      {b.status === "PENDING_PAYMENT" ? (
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <button
                            type="button"
                            className="adm-btn-ok"
                            onClick={() => updateBooking(b.id, "CONFIRMED")}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="adm-btn-no"
                            onClick={() => updateBooking(b.id, "REJECTED")}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="adm-sub">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. Cryptographic QR Asset Rotation */}
        <section className="adm-card">
          <h2>Cryptographic QR Asset Control</h2>
          <p className="adm-sub" style={{ marginBottom: "1rem" }}>
            Status:{" "}
            <strong style={{ color: qrStatus === "ACTIVE" ? "#1B4332" : "#9E2A2B" }}>
              {qrStatus}
            </strong>
          </p>
          <div className="adm-hash-box">
            <span>Current SHA-256 Digest</span>
            <code>{qrHash}</code>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "1rem" }}>
            <button type="button" className="btn-accent" onClick={rotateQr}>
              Rotate QR &amp; Re-Hash
            </button>
            <button type="button" className="btn-white" onClick={simulateTamper}>
              Simulate Tamper Lock
            </button>
          </div>
        </section>

        {/* 3. Availability & Poya Holidays */}
        <section className="adm-card">
          <h2>Colombo Hours &amp; Poya Closures</h2>
          <div className="adm-sub" style={{ marginBottom: "0.75rem" }}>
            Buffer between sessions:{" "}
            <select value={bufferMin} onChange={(e) => setBufferMin(e.target.value)}>
              <option value="15 min">15 min</option>
              <option value="30 min">30 min</option>
            </select>
          </div>
          <ul className="adm-list">
            {poyaDates.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <form onSubmit={addPoya} className="adm-inline-form">
            <input
              type="text"
              placeholder="YYYY-MM-DD (e.g. Vesak Poya)"
              value={newPoya}
              onChange={(e) => setNewPoya(e.target.value)}
            />
            <button type="submit" className="btn-accent">
              Add
            </button>
          </form>
        </section>

        {/* 4. Security Audit Ledger */}
        <section className="adm-card adm-span-2">
          <h2>Append-Only Security Audit Ledger</h2>
          <ul className="adm-audit-list">
            {audit.map((a, idx) => (
              <li key={`${a.ts}-${idx}`}>
                <code>{a.ts}</code>
                <strong>{a.event}</strong>
                <span>{a.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
