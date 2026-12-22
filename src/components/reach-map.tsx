import { MAP_HEIGHT, MAP_WIDTH, cityPoints, regionPaths } from "@/data/world-map";

export type RegionKey = "australia" | "eastasia" | "europe" | "gulf";

const regionCities: Record<RegionKey, (keyof typeof cityPoints)[]> = {
  australia: ["sydney"],
  eastasia: ["seoul", "tokyo", "beijing"],
  europe: ["london", "berlin", "rome", "paris", "bucharest"],
  gulf: ["riyadh", "dubai", "doha", "manama", "kuwait"],
};

/** Label anchor (map units) for each region's HTML label, and the direction the label extends. */
const labelAnchors: Record<RegionKey, [number, number, "left" | "right" | "below"]> = {
  europe: [488, 66, "left"],
  eastasia: [874, 102, "right"],
  gulf: [614, 162, "left"],
  australia: [866, 398, "below"],
};

const colombo = cityPoints.colombo;

function arc([x2, y2]: readonly [number, number]) {
  const [x1, y1] = colombo;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  let nx = -dy / len;
  let ny = dx / len;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const bow = Math.min(len * 0.28, 90);
  const cx = (x1 + x2) / 2 + nx * bow;
  const cy = (y1 + y2) / 2 + ny * bow;
  return `M${x1},${y1} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2},${y2}`;
}

const pct = (x: number, y: number) => ({
  left: `${(x / MAP_WIDTH) * 100}%`,
  top: `${(y / MAP_HEIGHT) * 100}%`,
});

type Props = {
  label: string;
  colomboLabel: string;
  regionNames: Record<RegionKey, string>;
};

export function ReachMap({ label, colomboLabel, regionNames }: Props) {
  const keys = Object.keys(regionCities) as RegionKey[];
  return (
    <figure className="reach-map">
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label={label}>
        <image href="/world-land.svg" x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} />
        {keys.map((key) => (
          <g key={key} className="map-region" data-region={key}>
            <path className="map-country" d={regionPaths[key]} />
            {regionCities[key].map((city, i) => (
              <path
                key={city}
                className="map-arc"
                d={arc(cityPoints[city])}
                style={{ animationDelay: `${(i * 0.35).toFixed(2)}s` }}
              />
            ))}
            {regionCities[key].map((city) => {
              const [x, y] = cityPoints[city];
              return <circle key={city} className="map-city" cx={x} cy={y} r={2.6} />;
            })}
          </g>
        ))}
        <path className="map-home" d={regionPaths.srilanka} />
        <circle className="map-pulse" cx={colombo[0]} cy={colombo[1]} r={6} />
        <circle className="map-pulse map-pulse-late" cx={colombo[0]} cy={colombo[1]} r={6} />
        <circle className="map-colombo" cx={colombo[0]} cy={colombo[1]} r={4} />
      </svg>

      <span className="map-label map-label-home" style={pct(colombo[0], colombo[1])}>
        {colomboLabel}
      </span>
      {keys.map((key) => {
        const [x, y, side] = labelAnchors[key];
        return (
          <span
            key={key}
            className={`map-label map-label-${side}`}
            data-region={key}
            style={pct(x, y)}
          >
            {regionNames[key]}
          </span>
        );
      })}
    </figure>
  );
}
