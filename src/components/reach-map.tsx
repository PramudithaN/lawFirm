"use client";

import { motion } from "motion/react";
import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { cityPoints, MAP_HEIGHT, MAP_WIDTH, regionPaths } from "@/data/world-map";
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
  { id: "london", label: "London", coords: cityPoints.london, labelOffset: [-48, -24], region: "europe" },
  { id: "berlin", label: "Berlin", coords: cityPoints.berlin, labelOffset: [22, -32], region: "europe" },
  { id: "paris", label: "Paris", coords: cityPoints.paris, labelOffset: [-52, 16], region: "europe" },
  { id: "rome", label: "Rome", coords: cityPoints.rome, labelOffset: [-12, 34], region: "europe" },
  { id: "bucharest", label: "Bucharest", coords: cityPoints.bucharest, labelOffset: [52, -10], region: "europe" },
  { id: "riyadh", label: "Riyadh", coords: cityPoints.riyadh, labelOffset: [-48, 22], region: "gulf" },
  { id: "doha", label: "Doha", coords: cityPoints.doha, labelOffset: [8, -28], region: "gulf" },
  { id: "dubai", label: "Dubai", coords: cityPoints.dubai, labelOffset: [46, 18], region: "gulf" },
  { id: "beijing", label: "Beijing", coords: cityPoints.beijing, labelOffset: [-34, -22], region: "eastasia" },
  { id: "seoul", label: "Seoul", coords: cityPoints.seoul, labelOffset: [8, 26], region: "eastasia" },
  { id: "tokyo", label: "Tokyo", coords: cityPoints.tokyo, labelOffset: [44, -18], region: "eastasia" },
  { id: "sydney", label: "Sydney", coords: cityPoints.sydney, labelOffset: [-14, -22], region: "australia" },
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
    return "—";
  }
}

export function ReachMap({ reach, ui }: Props) {
  const [selected, setSelected] = useState<SelectionKey>("all");
  const [clocks, setClocks] = useState<Record<string, string>>({});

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
          time: clocks[selected] || "—",
        }
      : null;

  const colomboCoords = cityPoints.colombo;
  const representativeHubs = new Set(["london", "dubai", "tokyo", "sydney"]);

  return (
    <section id="reach" className="py-16 sm:py-20 bg-white border-t border-[#E6E8EE]">
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
        {/* Clean Header + Inline Segmented Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8"
        >
          <div className="max-w-md">
            <p className="font-mono text-[12px] font-medium uppercase tracking-wider text-[#2563EB] mb-2.5">
              {reach.eyebrow}
            </p>
            <h2 className="font-heading text-[1.75rem] sm:text-[2.2rem] font-semibold leading-[1.15] tracking-[-0.028em] text-[#0B1220] mb-2.5">
              {reach.title}
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#4B5565] m-0">
              {reach.text}
            </p>
          </div>

          {/* Sleek Segmented Control */}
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

        {/* Single Unified Map Frame + Integrated Bottom Telemetry Strip */}
        <div className="rounded-2xl border border-[#E6E8EE] bg-[#F8F9FB] overflow-hidden">
          <div className="p-4 sm:p-6">
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              role="img"
              aria-label={reach.mapLabel}
              className="w-full h-auto block max-h-[420px]"
            >
              <image
                href="/world-map-flat.png"
                x="0"
                y="0"
                width={MAP_WIDTH}
                height={MAP_HEIGHT}
                preserveAspectRatio="xMidYMid meet"
                style={{ mixBlendMode: "multiply", opacity: 0.14 }}
              />

              {REGION_ORDER.map((key) => {
                const isHighlighted = selected === "all" || selected === key;
                return (
                  <path
                    key={`region-${key}`}
                    d={regionPaths[key]}
                    fill="#2563EB"
                    fillOpacity={selected === key ? 0.28 : isHighlighted ? 0.12 : 0.04}
                    stroke="#2563EB"
                    strokeOpacity={selected === key ? 0.5 : 0.12}
                    strokeWidth={selected === key ? 1.1 : 0.6}
                    style={{ transition: "fill-opacity 0.25s ease", cursor: "pointer" }}
                    onClick={() => setSelected(key)}
                  >
                    <title>{reach.regions[key].name}</title>
                  </path>
                );
              })}

              <path d={regionPaths.srilanka} fill="#0B1220" />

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
                    strokeWidth={selected === pin.region ? 1.9 : 1.4}
                    strokeOpacity={0.75}
                    className="map-arc-animated"
                  />
                );
              })}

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
                        fillOpacity={0.22}
                        className="beacon-ring"
                      />
                    )}
                    <circle
                      cx={px}
                      cy={py}
                      r={pin.isHq ? 5.5 : isActive ? 4.2 : 3}
                      fill={pin.isHq ? "#0B1220" : "#2563EB"}
                      stroke="#FFFFFF"
                      strokeWidth={1.8}
                    />
                    {showLabel && (
                      <>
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
                      </>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Integrated Clean Bottom Info Strip (Clocks + Served Countries) */}
          <div className="border-t border-[#E6E8EE] bg-white px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px]">
              <span className="inline-flex items-center gap-1.5 text-[#4B5565]">
                <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                {ui.colomboTimeNow}:{" "}
                <strong className="font-mono text-[#0B1220]">{clocks.colombo || "—"}</strong>
              </span>
              {activeRegionClock && (
                <span className="inline-flex items-center gap-1.5 text-[#4B5565]">
                  {activeRegionClock.city}:{" "}
                  <strong className="font-mono text-[#2563EB]">{activeRegionClock.time}</strong>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {selected === "hq" ? (
                <span className="text-[13.5px] text-[#4B5565]">{reach.homeText}</span>
              ) : (
                activeCountries.map((country) => (
                  <span
                    key={country}
                    className="rounded-md bg-[#F8F9FB] border border-[#E6E8EE] px-2.5 py-0.5 text-[12.5px] font-medium text-[#364152]"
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
