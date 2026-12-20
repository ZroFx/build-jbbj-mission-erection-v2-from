import { type View, clamp } from "./camera";
import { painter } from "./swimmerRenderer";

const tau = 2 * Math.PI;
const wrap = (x: number, w: number) => ((x % w) + w) % w;
const angle = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
const starts = [
  [0.14, 0.24, 0.42],
  [0.84, 0.22, 2.65],
  [0.17, 0.76, -0.46],
  [0.84, 0.79, 3.6],
  [0.44, 0.09, 0.12],
  [0.63, 0.91, -2.9],
  [0.06, 0.5, -0.75],
  [0.93, 0.52, 2.35],
];
const giants = [
  [0.09, 0.38, -0.42],
  [0.88, 0.14, 2.46],
  [0.73, 0.83, -0.15],
  [0.26, 0.9, -1.87],
  [0.91, 0.63, 3.48],
  [0.31, 0.13, 0.47],
];
export function swimmers(canvas: HTMLCanvasElement, front: boolean) {
  const brush = painter(canvas);
  const depth = front ? 1.6 : 0.35;
  let seed = front ? 154 : 79;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  let w = innerWidth;
  let h = innerHeight;
  const groups = starts.map(([x, y, b], i) => ({
    x: x * w,
    y: y * h,
    b,
    dir: b,
    speed: 23 + 3 * (i % 4),
  }));
  const fish = Array.from({ length: front ? 6 : 196 }, (_, i) => {
    const school = front ? undefined : groups[Math.floor(i / 18)];
    const u = rand() * tau;
    const r = Math.sqrt(rand());
    const dx = Math.cos(u) * r * Math.min(w * 0.092, 133);
    const dy = Math.sin(u) * r * 54;
    const [x, y, b] = front ? giants[i] : [rand(), rand(), rand() * tau];
    const base = school ? school.b + rand() * 0.55 - 0.275 : b;
    return {
      x: school ? school.x + dx : x * w,
      y: school ? school.y + dy : y * h,
      school,
      dx,
      dy,
      base,
      dir: base,
      turn: 0,
      phase: rand() * tau,
      size: front ? 16 + rand() * 8 : 3.2 + rand() * 4.7,
      alpha: front ? 0.88 : 0.31 + rand() * 0.57,
      speed: school
        ? school.speed
        : front
          ? 46 + rand() * 32
          : 25 + rand() * 23,
    };
  });
  return {
    destroy: brush.destroy,
    draw(view: View, t: number, dt: number) {
      if (w !== innerWidth || h !== innerHeight) {
        for (const s of [...groups, ...fish]) {
          s.x *= innerWidth / w;
          s.y *= innerHeight / h;
        }
        w = innerWidth;
        h = innerHeight;
      }
      brush.begin(w, h);
      groups.forEach((g, i) => {
        g.dir =
          g.b +
          Math.sin(0.32 * t + i) * 0.78 +
          Math.sin(t * 0.67 + i * 2) * 0.21;
        g.x += Math.cos(g.dir) * g.speed * dt;
        g.y += Math.sin(g.dir) * g.speed * dt;
      });
      for (const f of fish) {
        const g = f.school;
        const phase = f.phase;
        let desired =
          f.base +
          0.85 * Math.sin(t * 0.47 + phase) +
          0.21 * Math.cos(t * 1.33 + phase * 5);
        let speed = f.speed;
        if (g) {
          const ax = g.x + f.dx + 18 * Math.sin(0.67 * t + phase) - f.x;
          const ay = g.y + f.dy + 13 * Math.cos(0.8 * t + phase) - f.y;
          const vx = g.speed * Math.cos(g.dir) + ax * 0.63;
          const vy = g.speed * Math.sin(g.dir) + ay * 0.63;
          desired = Math.atan2(vy, vx) + 0.16 * Math.sin(1.6 * t + phase);
          speed = clamp(Math.hypot(vx, vy), g.speed * 0.78, g.speed * 1.23);
        }
        // V1 heading steering: integrate rate-limited rotation, never pull positions toward the pointer.
        if (!front && view.mx >= 0) {
          const dx = view.mx - wrap(f.x - view.x * depth, w);
          const dy = view.my - wrap(f.y + view.y * depth, h);
          const dist = Math.hypot(dx, dy);
          const strength = clamp((215 - dist) / 90, 0, 1);
          const target = Math.atan2(dy, dx) + Math.sin(phase) * 0.28;
          desired += angle(target - desired) * strength;
        }
        const rate = clamp(angle(desired - f.dir) / 0.45, -1.45, 1.45);
        f.turn += (rate - f.turn) * (1 - Math.exp(-8 * dt));
        f.dir += f.turn * dt;
        f.x += Math.cos(f.dir) * speed * dt;
        f.y += Math.sin(f.dir) * speed * dt;
        const x = wrap(f.x - view.x * depth, w);
        const y = wrap(f.y + view.y * depth, h);
        const pad = f.size * 5;
        const wave = phase + t * (front ? 5 + phase * 0.36 : 7 + phase * 0.54);
        for (let px = x + (x > w - pad ? -w : 0); px <= w + pad; px += w) {
          for (let py = y + (y > h - pad ? -h : 0); py <= h + pad; py += h) {
            brush.add(px, py, f.dir, f.size, wave, f.turn, f.alpha);
          }
        }
      }
      brush.end();
    },
  };
}
