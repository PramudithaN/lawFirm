import { cityPoints, MAP_HEIGHT, MAP_WIDTH } from "@/data/world-map";

export type RegionKey = "australia" | "eastasia" | "europe" | "gulf";

type Props = {
  label: string;
  colomboLabel: string;
  regionNames: Record<RegionKey, string>;
};

export function ReachMap({ label, colomboLabel, regionNames }: Props) {
  const [cx, cy] = cityPoints.colombo;
  const targets: { key: RegionKey; pt: readonly [number, number] }[] = [
    { key: "europe", pt: [515, 78] },
    { key: "gulf", pt: [625, 162] },
    { key: "eastasia", pt: [825, 118] },
    { key: "australia", pt: cityPoints.sydney },
  ];

  return (
    <figure className="gn-map-wrap" style={{ margin: 0 }}>
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="img"
        aria-label={label}
        style={{ width: "100%", height: "auto", display: "block" }}
      >
        {/* Flat light-gray world map */}
        <image
          href="/world-map-flat.png"
          x="0"
          y="0"
          width={MAP_WIDTH}
          height={MAP_HEIGHT}
          preserveAspectRatio="xMidYMid meet"
          style={{
            mixBlendMode: "multiply",
            opacity: 0.2,
          }}
        />

        {/* Dashed connection arcs from Colombo */}
        {targets.map(({ key, pt: [tx, ty] }) => {
          const mx = (cx + tx) / 2;
          const my = Math.min(cy, ty) - 36;
          return (
            <g key={key}>
              <path
                d={`M ${cx} ${cy} Q ${mx} ${my} ${tx} ${ty}`}
                fill="none"
                stroke="#141414"
                strokeWidth="1.25"
                strokeDasharray="4 4"
                opacity="0.35"
              />
              <circle cx={tx} cy={ty} r="7" fill="#C8E61E" stroke="#141414" strokeWidth="1.5">
                <title>{regionNames[key]}</title>
              </circle>
            </g>
          );
        })}

        {/* Colombo Hub */}
        <circle cx={cx} cy={cy} r="10" fill="#141414" opacity="0.15" />
        <circle cx={cx} cy={cy} r="5.5" fill="#141414" stroke="#C8E61E" strokeWidth="2" />
        <text
          x={cx + 12}
          y={cy + 4}
          fontSize="11"
          fontWeight="700"
          fill="#141414"
          style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}
        >
          {colomboLabel}
        </text>
      </svg>
    </figure>
  );
}
