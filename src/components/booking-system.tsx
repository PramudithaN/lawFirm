"use client";

import { useState } from "react";

type Props = {
  firmName: string;
  email: string;
  title: string;
};

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const DATES = [
  { d: 1, muted: false }, { d: 2, muted: false }, { d: 3, muted: true }, { d: 4, muted: true },
  { d: 5, muted: true }, { d: 6, muted: false }, { d: 7, muted: true },
  { d: 8, muted: false }, { d: 9, muted: true }, { d: 10, muted: true }, { d: 11, muted: false },
  { d: 12, muted: false }, { d: 13, muted: false }, { d: 14, muted: false },
  { d: 15, muted: false }, { d: 16, muted: true }, { d: 17, muted: true }, { d: 18, muted: false },
  { d: 19, muted: false }, { d: 20, muted: false }, { d: 21, muted: false },
  { d: 22, muted: false }, { d: 23, muted: true }, { d: 24, muted: true }, { d: 25, muted: false },
  { d: 26, muted: false }, { d: 27, muted: false }, { d: 28, muted: false },
  { d: 29, muted: false }, { d: 30, muted: true },
];

const TIMES = [
  "10:00am",
  "10:30am",
  "3:30pm",
  "4:00pm",
  "4:30pm",
  "5:00pm",
];

export function BookingSystem({ firmName, email }: Props) {
  const [selectedDate, setSelectedDate] = useState(14);
  const [selectedTime, setSelectedTime] = useState("10:00am");

  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(
    `30 Minute Consultation - March ${selectedDate} at ${selectedTime}`
  )}`;

  return (
    <div className="bk-shell">
      <div className="bk-calendly">
        {/* Left Info Panel */}
        <div className="bk-info">
          <div className="bk-info-firm">{firmName}</div>
          <h3 className="bk-info-title">30 Minute Consultation</h3>

          <div className="bk-info-meta">
            <div>
              <span className="bk-meta-dot" />
              <span>30 min</span>
            </div>
            <div>
              <span className="bk-meta-dot" />
              <span>Web conferencing details provided upon confirmation.</span>
            </div>
            <div>
              <span className="bk-meta-dot" />
              <span>Colombo &middot; Local Time Zone</span>
            </div>
          </div>

          <div className="bk-info-footer">
            Selected: <strong>March {selectedDate}</strong> at <strong>{selectedTime}</strong>
          </div>
        </div>

        {/* Right Date & Time Panel */}
        <div className="bk-picker">
          <div className="bk-picker-head">
            <span className="bk-picker-sub">Schedule Consultation</span>
            <h4 className="bk-picker-title">Select a Date &amp; Time</h4>
          </div>

          <div className="bk-picker-body">
            {/* Calendar */}
            <div>
              <div className="bk-month-bar">
                <span className="bk-month-label">March 2026</span>
                <div style={{ display: "flex", gap: "0.35rem" }}>
                  <span className="bk-month-nav">&lsaquo;</span>
                  <span className="bk-month-nav">&rsaquo;</span>
                </div>
              </div>

              <div className="bk-cal-days">
                {DAYS.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              <div className="bk-cal-grid">
                {DATES.map((item, idx) => {
                  const active = !item.muted && selectedDate === item.d;
                  return (
                    <button
                      key={`${item.d}-${idx}`}
                      type="button"
                      disabled={item.muted}
                      onClick={() => setSelectedDate(item.d)}
                      className={`bk-cal-cell${item.muted ? " is-muted" : ""}${active ? " is-active" : ""}`}
                    >
                      {item.d}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slots */}
            <div className="bk-slots-col">
              <div className="bk-slots-day">March {selectedDate}, 2026</div>
              <div className="bk-slots-list">
                {TIMES.map((time) => {
                  const active = selectedTime === time;
                  return (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setSelectedTime(time)}
                      className={`bk-slot-btn${active ? " is-active" : ""}`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
              <a href={mailtoHref} className="bk-slot-confirm">
                Confirm {selectedTime} &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
