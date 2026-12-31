// A golf ball that really rolls: dimples sit on a sphere, turn with the
// distance covered, and flatten out as they reach the edge.
const COUNT = 252, SIZE = 0.103;
const DOTS = Array.from({ length: COUNT }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / COUNT, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
  return [r * Math.cos(a), y, r * Math.sin(a)];
});
// The putt runs left to right and we stand a little above it, so the ball
// turns around an axis that points mostly at us.
const TILT = 0.62, AX = [0, Math.sin(TILT), Math.cos(TILT)];

/** Two path strings, the dents and the lit lower lip of each, for a ball of radius `r`. */
export function dimples(angle: number, r: number): [string, string] {
  const c = Math.cos(angle), s = Math.sin(angle);
  let dent = "", lip = "";
  for (const [px, py, pz] of DOTS) {
    const d = (AX[1] * py + AX[2] * pz) * (1 - c);
    const x = px * c + (AX[1] * pz - AX[2] * py) * s;
    const y = py * c + AX[2] * px * s + AX[1] * d;
    const z = pz * c - AX[1] * px * s + AX[2] * d;
    if (z < 0.12) continue;
    const turn = ((Math.atan2(y, x) * 180) / Math.PI).toFixed(0);
    const draw = (cx: number, cy: number, k: number) => {
      const a = r * SIZE * k * z, b = r * SIZE * k, dx = Math.cos(Math.atan2(y, x)) * a, dy = Math.sin(Math.atan2(y, x)) * a;
      return `M${(cx - dx).toFixed(2)} ${(cy - dy).toFixed(2)}A${a.toFixed(2)} ${b.toFixed(2)} ${turn} 1 1 ${(cx + dx).toFixed(2)} ${(cy + dy).toFixed(2)}A${a.toFixed(2)} ${b.toFixed(2)} ${turn} 1 1 ${(cx - dx).toFixed(2)} ${(cy - dy).toFixed(2)}Z`;
    };
    dent += draw(x * r * 0.97, y * r * 0.97, 1);
    lip += draw(x * r * 0.97 + r * 0.022, y * r * 0.97 + r * 0.03, 0.74);
  }
  return [dent, lip];
}
