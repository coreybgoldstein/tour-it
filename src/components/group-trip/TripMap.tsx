import { BedDouble } from "lucide-react";
import { AREA_TOWNS } from "@/lib/group-trip/areaTowns";
import { AREAS } from "@/lib/group-trip/areas";
import { minutes, type Ground } from "@/lib/group-trip/logistics";
import css from "./groupTrip.module.css";

type Dot = { x: number; y: number; tx: number; ty: number; r: number; kind: "golf" | "base" | "port" | "gate"; label: string };

/** The trip up close: the airport, roughly where you'd stay and every course, with the drives listed underneath. */
export default function TripMap({ g }: { g: Ground }) {
  const a = AREAS[g.d.slug], at = (p: { lat: number; lng: number }) => [(p.lng - a[0]) * a[2], (a[1] - p.lat) * a[3]] as const;
  const core = [...g.stops.map((s) => at(s.c)), at(g.base), at(g.port)], gate = g.gate && at(g.gate);
  const size = (ps: (readonly [number, number])[]) => { const X = ps.map((p) => p[0]), Y = ps.map((p) => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
  const wide = (b: number[]) => Math.max(b[2] - b[0], (b[3] - b[1]) * 1.5, 24);
  // Keep the big airport on the map if it's close. Otherwise point to it from the edge, so the courses don't shrink to a dot.
  const tight = size(core), all = gate ? size([...core, gate]) : tight, fits = !gate || wide(all) < wide(tight) * 1.7, b = fits ? all : tight;
  const w = Math.min(1200, wide(b) * 1.42), h = w / 1.5, x0 = Math.min(Math.max(0, (b[0] + b[2]) / 2 - w / 2), 1200 - w), y0 = Math.min(Math.max(0, (b[1] + b[3]) / 2 - h / 2), 800 - h), u = w / 100;
  const dots: Dot[] = [
    ...g.stops.map((s, i): Dot => { const [x, y] = at(s.c); return { x, y, tx: x, ty: y, r: 2.7 * u, kind: "golf", label: String(i + 1) }; }),
    (() => { const [x, y] = at(g.base); return { x, y, tx: x, ty: y, r: 2.9 * u, kind: "base" as const, label: `${g.base.name} area` }; })(),
    (() => { const [x, y] = at(g.port); return { x, y, tx: x, ty: y, r: 3.6 * u, kind: "port" as const, label: g.port.code }; })(),
  ];
  let arrow: number | null = null;
  if (g.gate && gate) {
    const x = Math.min(Math.max(gate[0], x0 + 6 * u), x0 + w - 6 * u), y = Math.min(Math.max(gate[1], y0 + 5 * u), y0 + h - 5 * u);
    if (!fits) arrow = (Math.atan2(gate[1] - y, gate[0] - x) * 180) / Math.PI;
    dots.push({ x, y, tx: x, ty: y, r: 3.6 * u, kind: "gate", label: g.gate.code });
  }
  // Nudge apart anything that lands on top of something else. A thin line ties it back to the real spot.
  for (let n = 0; n < 60; n++) for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
    const p = dots[i], q = dots[j], need = p.r + q.r + 0.5 * u, dx = q.x - p.x || 0.01 * (j - i), dy = q.y - p.y || 0.013 * (i + 1), far = Math.hypot(dx, dy);
    if (far >= need) continue;
    const push = (need - far) / 2 / far;
    p.x -= dx * push; p.y -= dy * push; q.x += dx * push; q.y += dy * push;
  }
  for (const p of dots) { p.x = Math.min(Math.max(p.x, x0 + p.r + u), x0 + w - p.r - u); p.y = Math.min(Math.max(p.y, y0 + p.r + u), y0 + h - p.r - u); }
  const home = dots.find((p) => p.kind === "base")!, from = dots.find((p) => p.kind === "gate") ?? dots.find((p) => p.kind === "port")!;
  // The town's name goes wherever there's the most room around it.
  const tw = home.label.length * 1.95 * u, spots = ([[1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const).map(([sx, sy]) => {
    const lx = home.x + sx * (home.r + 1.2 * u), ly = home.y + sy * 4 * u + 1.2 * u, l = sx > 0 ? lx : lx - tw, hits = dots.filter((p) => p !== home && p.x + p.r > l && p.x - p.r < l + tw && p.y + p.r > ly - 3.4 * u && p.y - p.r < ly + u).length;
    return { lx, ly, sx, bad: hits + (l < x0 + u || l + tw > x0 + w - u ? 4 : 0) + (ly < y0 + 4 * u || ly > y0 + h - u ? 4 : 0) };
  }).sort((p, q) => p.bad - q.bad)[0];
  // A few towns for bearings, only where there's clear room.
  const taken = [...dots.map((p) => [p.x - p.r - u, p.y - p.r - u, p.x + p.r + u, p.y + p.r + u]), spots.sx > 0 ? [spots.lx - u, spots.ly - 4 * u, spots.lx + tw, spots.ly + u] : [spots.lx - tw, spots.ly - 4 * u, spots.lx + u, spots.ly + u]];
  const towns = (AREA_TOWNS[g.d.slug] ?? []).filter(([name, x, y]) => {
    const q = [x - 1.2 * u, y - 2.6 * u, x + (name.length * 1.5 + 2.4) * u, y + 2 * u];
    if (q[0] < x0 + u || q[1] < y0 + u || q[2] > x0 + w - u || q[3] > y0 + h - u || taken.some((t) => q[0] < t[2] && q[2] > t[0] && q[1] < t[3] && q[3] > t[1])) return false;
    return taken.push(q) > 0;
  }).slice(0, 5);
  return (
    <figure className={css.ground}>
      <div className={css.groundMap}>
        <svg viewBox={`${x0} ${y0} ${w} ${h}`} role="img" aria-label={`Map of ${g.d.name}: ${g.base.name}, ${g.port.city} airport and ${g.stops.map((s) => s.c.name).join(", ")}`}>
          <image href={`/trips/areas/${g.d.slug}.svg`} x={0} y={0} width={1200} height={800} />
          {towns.map(([name, x, y]) => <g key={name}><circle cx={x} cy={y} r={0.7 * u} fill="#fff" /><text x={x + 1.5 * u} y={y + u} fontSize={2.7 * u} fill="#fff" stroke="#2f7a42" strokeWidth={0.6 * u} paintOrder="stroke">{name}</text></g>)}
          {/* We don't know the hotel yet, so it's an area, not an address. */}
          <circle cx={home.tx} cy={home.ty} r={8.5 * u} fill="#ffcf33" fillOpacity={0.24} stroke="#ffcf33" strokeWidth={0.4 * u} strokeDasharray={`${1.2 * u} ${0.9 * u}`} />
          <path d={`M${from.x} ${from.y}L${home.x} ${home.y}`} stroke="#ffcf33" strokeWidth={0.7 * u} strokeDasharray={`${1.6 * u} ${1.2 * u}`} fill="none" />
          {dots.map((p, i) => Math.hypot(p.x - p.tx, p.y - p.ty) > 0.8 * u && !(p.kind === "gate" && arrow != null) && <path key={`l${i}`} d={`M${p.x} ${p.y}L${p.tx} ${p.ty}`} stroke="#0d2b1a" strokeWidth={0.3 * u} />)}
          {dots.map((p, i) => p.kind === "port" || p.kind === "gate" ? (
            <g key={i}>
              {p.kind === "gate" && arrow != null && <path transform={`translate(${p.x} ${p.y}) rotate(${arrow})`} d={`M${4.2 * u} ${-1.5 * u}L${6 * u} 0L${4.2 * u} ${1.5 * u}Z`} fill="#1f5f94" />}
              <rect x={p.x - 4.1 * u} y={p.y - 2.3 * u} width={8.2 * u} height={4.6 * u} rx={1.1 * u} fill="#1f5f94" stroke="#fff" strokeWidth={0.45 * u} />
              <text x={p.x} y={p.y + 1.1 * u} textAnchor="middle" fontSize={3.1 * u} fill="#fff">{p.label}</text>
            </g>
          ) : p.kind === "base" ? (
            <g key={i}><circle cx={p.x} cy={p.y} r={p.r} fill="#ffcf33" stroke="#0d2b1a" strokeWidth={0.45 * u} /><BedDouble x={p.x - 1.75 * u} y={p.y - 1.75 * u} width={3.5 * u} height={3.5 * u} color="#0d2b1a" strokeWidth={2.4} /></g>
          ) : (
            <g key={i}><circle cx={p.x} cy={p.y} r={p.r} fill="#fff" stroke="#0d2b1a" strokeWidth={0.45 * u} /><text x={p.x} y={p.y + 1.2 * u} textAnchor="middle" fontSize={3.3 * u} fill="#0d2b1a">{p.label}</text></g>
          ))}
          <text x={spots.lx} y={spots.ly} textAnchor={spots.sx > 0 ? "start" : "end"} fontSize={3.5 * u} fill="#fff" stroke="#0d2b1a" strokeWidth={0.9 * u} paintOrder="stroke">{home.label}</text>
        </svg>
      </div>
      <figcaption>
        <b>Drives from the {g.base.name} area</b>
        <ol>{g.stops.map((s, i) => <li key={s.c.id}><i>{i + 1}</i><span>{s.c.name}</span><b>{minutes(s.min)}</b></li>)}</ol>
        <small>Where you&apos;d stay is our best guess, so these are estimates, each way. They&apos;ll shift a little once you pick a place.</small>
      </figcaption>
    </figure>
  );
}
