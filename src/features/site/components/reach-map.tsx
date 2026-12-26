"use client";

import { motion } from "motion/react";
import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import {
  cityPoints,
  MAP_HEIGHT,
  MAP_WIDTH,
  regionPaths,
  worldCountryPaths,
} from "@/data/world-map";
import type { Dictionary } from "@/i18n/dictionaries/en";

export type RegionKey = "australia" | "eastasia" | "europe" | "gulf";
type SelectionKey = "all" | "hq" | RegionKey;

type Props = {
  reach: Dictionary["reach"];
  ui: Dictionary["ui"];
};

type PinSpec = {
  id: string;
  label: string;
  coords: readonly [number, number];
  labelOffset: readonly [number, number];
  region: RegionKey | "hq";
  isHq?: boolean;
};

const MAP_PINS: PinSpec[] = [
  // Europe (staggered around UK, Germany, France, Italy, Romania)
  { id: "london", label: "London", coords: cityPoints.london, labelOffset: [-52, -26], region: "europe" },
  { id: "berlin", label: "Berlin", coords: cityPoints.berlin, labelOffset: [22, -32], region: "europe" },
  { id: "paris", label: "Paris", coords: cityPoints.paris, labelOffset: [-54, 18], region: "europe" },
  { id: "rome", label: "Rome", coords: cityPoints.rome, labelOffset: [-10, 34], region: "europe" },
  { id: "bucharest", label: "Bucharest", coords: cityPoints.bucharest, labelOffset: [54, -8], region: "europe" },
  // The Gulf (fanned cleanly around Saudi Arabia, UAE, Qatar, Bahrain, Kuwait)
  { id: "kuwait", label: "Kuwait", coords: cityPoints.kuwait, labelOffset: [-48, -24], region: "gulf" },
  { id: "riyadh", label: "Riyadh", coords: cityPoints.riyadh, labelOffset: [-48, 26], region: "gulf" },
  { id: "doha", label: "Doha", coords: cityPoints.doha, labelOffset: [16, -28], region: "gulf" },
  { id: "dubai", label: "Dubai", coords: cityPoints.dubai, labelOffset: [50, 14], region: "gulf" },
  // East Asia (China, South Korea, Japan)
  { id: "beijing", label: "Beijing", coords: cityPoints.beijing, labelOffset: [-34, -24], region: "eastasia" },
  { id: "seoul", label: "Seoul", coords: cityPoints.seoul, labelOffset: [4, 28], region: "eastasia" },
  { id: "tokyo", label: "Tokyo", coords: cityPoints.tokyo, labelOffset: [46, -16], region: "eastasia" },
  // Australia
  { id: "sydney", label: "Sydney", coords: cityPoints.sydney, labelOffset: [-16, -24], region: "australia" },
  // Colombo HQ
  { id: "colombo", label: "Colombo", coords: cityPoints.colombo, labelOffset: [0, 26], region: "hq", isHq: true },
];

const REGION_TIMEZONES: Record<RegionKey, { city: string; tz: string }> = {
  europe: { city: "London", tz: "Europe/London" },
  gulf: { city: "Dubai", tz: "Asia/Dubai" },
  eastasia: { city: "Tokyo", tz: "Asia/Tokyo" },
  australia: { city: "Sydney", tz: "Australia/Sydney" },
};

const REGION_ORDER: RegionKey[] = ["europe", "gulf", "eastasia", "australia"];

function buildArcPath(from: readonly [number, number], to: readonly [number, number]): string {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const lift = Math.min(72, Math.max(24, dist * 0.24));
  return `M ${x1} ${y1} Q ${mx} ${my - lift} ${x2} ${y2}`;
}

function formatZoneClock(tz: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
  } catch {
    return "";
  }
}

export function ReachMap({ reach, ui }: Props) {
  const [selected, setSelected] = useState<SelectionKey>("all");
  const [clocks, setClocks] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    const refresh = () => {
      setClocks({
        colombo: formatZoneClock("Asia/Colombo"),
        europe: formatZoneClock(REGION_TIMEZONES.europe.tz),
        gulf: formatZoneClock(REGION_TIMEZONES.gulf.tz),
        eastasia: formatZoneClock(REGION_TIMEZONES.eastasia.tz),
        australia: formatZoneClock(REGION_TIMEZONES.australia.tz),
      });
    };
    refresh();
    const id = setInterval(refresh, 30_000);
    return () => clearInterval(id);
  }, []);

  const tabs: { key: SelectionKey; label: string }[] = [
    { key: "all", label: ui.allRegionsLabel },
    { key: "hq", label: reach.homeTitle },
    ...REGION_ORDER.map((r) => ({ key: r, label: reach.regions[r].name })),
  ];

  const activeCountries =
    selected === "hq"
      ? [reach.homeText]
      : selected === "all"
        ? REGION_ORDER.flatMap((r) => reach.regions[r].countries)
        : reach.regions[selected].countries;

  const activeRegionClock =
    selected !== "all" && selected !== "hq"
      ? {
          city: REGION_TIMEZONES[selected].city,
          time: clocks ? clocks[selected] : null,
        }
      : null;

  const colomboCoords = cityPoints.colombo;
  const representativeHubs = new Set(["london", "dubai", "tokyo", "sydney"]);

  return (
    <section id="reach" className="py-12 sm:py-16 bg-white border-t border-[#E6E8EE]">
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8"
        >
          <div className="max-w-md">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[#2563EB] tabular-nums mb-2.5">
              {reach.eyebrow}
            </p>
            <h2 className="font-heading text-[1.75rem] sm:text-[2.2rem] font-semibold leading-[1.15] tracking-[-0.028em] text-[#0B1220] mb-2.5">
              {reach.title}
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#4B5565] m-0">
              {reach.text}
            </p>
          </div>

          <div
            className="inline-flex flex-wrap lg:flex-nowrap shrink-0 gap-1 rounded-xl border border-[#E6E8EE] bg-[#F8F9FB] p-1"
            role="tablist"
            aria-label={reach.selectHint}
          >
            {tabs.map((tab) => {
              const isActive = selected === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelected(tab.key)}
                  className={`relative h-8 rounded-lg px-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isActive ? "text-[#0B1220]" : "text-[#697586] hover:text-[#0B1220]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeRegionTab"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgba(11,18,32,0.08)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        <div className="rounded-2xl border border-[#E6E8EE] bg-[#F8F9FB] overflow-hidden">
          <div className="p-3 sm:p-4">
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              role="img"
              aria-label={reach.mapLabel}
              className="w-full h-auto block max-h-[360px]"
            >
              {/* Crisp Vector World Landmass (Exact Same Natural Earth Projection) */}
              <g fill="#E3E8F0" stroke="#F8F9FB" strokeWidth={0.65} strokeLinejoin="round">
                {worldCountryPaths.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>

              {/* Highlighted Served Countries (Exact Sub-Pixel Alignment) */}
              {REGION_ORDER.map((key) => {
                const isSelected = selected === key;
                const isAll = selected === "all";
                return (
                  <path
                    key={`region-${key}`}
                    d={regionPaths[key]}
                    fill={isSelected ? "#2563EB" : isAll ? "#3B82F6" : "#93C5FD"}
                    fillOpacity={isSelected ? 0.82 : isAll ? 0.45 : 0.18}
                    stroke={isSelected ? "#1D4ED8" : "#2563EB"}
                    strokeOpacity={isSelected ? 0.95 : isAll ? 0.55 : 0.2}
                    strokeWidth={isSelected ? 1 : 0.65}
                    strokeLinejoin="round"
                    style={{ transition: "fill-opacity 0.25s ease, fill 0.25s ease", cursor: "pointer" }}
                    onClick={() => setSelected(key)}
                  >
                    <title>{reach.regions[key].name}</title>
                  </path>
                );
              })}

              {/* Sri Lanka Highlight */}
              <path
                d={regionPaths.srilanka}
                fill="#0B1220"
                stroke="#FFFFFF"
                strokeWidth={0.8}
                style={{ cursor: "pointer" }}
                onClick={() => setSelected("hq")}
              >
                <title>{reach.homeTitle}</title>
              </path>

              {/* Animated Geodesic Arcs from Colombo HQ */}
              {MAP_PINS.filter((p) => !p.isHq).map((pin) => {
                const showArc =
                  selected === pin.region ||
                  (selected === "all" && representativeHubs.has(pin.id));
                if (!showArc) return null;
                return (
                  <path
                    key={`arc-${pin.id}`}
                    d={buildArcPath(colomboCoords, pin.coords)}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth={selected === pin.region ? 1.8 : 1.4}
                    strokeOpacity={0.8}
                    className="map-arc-animated"
                  />
                );
              })}

              {/* City Pins & Clean Staggered Callouts */}
              {MAP_PINS.map((pin) => {
                const [px, py] = pin.coords;
                const isActive =
                  pin.isHq ||
                  selected === pin.region ||
                  (selected === "all" && representativeHubs.has(pin.id));
                const showLabel =
                  pin.isHq ||
                  selected === pin.region ||
                  (selected === "all" && representativeHubs.has(pin.id));

                return (
                  <g
                    key={pin.id}
                    style={{
                      opacity: isActive ? 1 : 0.22,
                      transition: "opacity 0.25s ease",
                      cursor: "pointer",
                    }}
                    onClick={() => setSelected(pin.isHq ? "hq" : pin.region)}
                  >
                    {pin.isHq && (
                      <circle
                        cx={px}
                        cy={py}
                        r={12}
                        fill="#2563EB"
                        fillOpacity={0.28}
                        className="beacon-ring"
                      />
                    )}
                    <circle
                      cx={px}
                      cy={py}
                      r={pin.isHq ? 5 : isActive ? 4 : 2.8}
                      fill={pin.isHq ? "#0B1220" : "#1D4ED8"}
                      stroke="#FFFFFF"
                      strokeWidth={1.6}
                    />
                    {showLabel && (
                      <g className="hidden sm:block">
                        <line
                          x1={px}
                          y1={py}
                          x2={px + pin.labelOffset[0]}
                          y2={py + pin.labelOffset[1]}
                          stroke={pin.isHq ? "#0B1220" : "#697586"}
                          strokeWidth={0.9}
                          strokeOpacity={0.55}
                        />
                        <g transform={`translate(${px + pin.labelOffset[0]}, ${py + pin.labelOffset[1]})`}>
                          <rect
                            x={-34}
                            y={-9.5}
                            width={68}
                            height={18}
                            rx={5}
                            fill={pin.isHq ? "#0B1220" : "#FFFFFF"}
                            fillOpacity={0.97}
                            stroke={pin.isHq ? "#0B1220" : "#DCE1EA"}
                            strokeWidth={1}
                          />
                          <text
                            x={0}
                            y={3}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="600"
                            fill={pin.isHq ? "#FFFFFF" : "#0B1220"}
                            style={{ fontFamily: "var(--font-sans), sans-serif" }}
                          >
                            {pin.isHq ? reach.colombo : pin.label}
                          </text>
                        </g>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="border-t border-[#E6E8EE] bg-white px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] shrink-0">
              {selected !== "all" ? (
                <span className="inline-flex items-center gap-1.5 text-[#4B5565] whitespace-nowrap">
                  <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                  {ui.colomboTimeNow}:{" "}
                  {clocks === null ? (
                    <span className="inline-block h-4 w-16 rounded bg-[#EEF1F6] animate-pulse" />
                  ) : (
                    <strong className="font-semibold tabular-nums text-[#0B1220]">
                      {clocks.colombo}
                    </strong>
                  )}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#697586] whitespace-nowrap">
                  <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                  14 {reach.countLabel}
                </span>
              )}
              {activeRegionClock && (
                <span className="inline-flex items-center gap-1.5 text-[#4B5565]">
                  {activeRegionClock.city}:{" "}
                  {activeRegionClock.time === null ? (
                    <span className="inline-block h-4 w-16 rounded bg-[#EFF4FF] animate-pulse" />
                  ) : (
                    <strong className="font-semibold tabular-nums text-[#2563EB]">
                      {activeRegionClock.time}
                    </strong>
                  )}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {selected === "hq" ? (
                <span className="text-[13px] text-[#4B5565]">{reach.homeText}</span>
              ) : (
                activeCountries.map((country) => (
                  <span
                    key={country}
                    className="rounded-md bg-[#F8F9FB] border border-[#E6E8EE] px-2 py-0.5 text-[12px] font-medium text-[#364152]"
                  >
                    {country}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
