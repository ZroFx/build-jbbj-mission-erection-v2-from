import { type View, clamp } from "../camera";
import { length, promises } from "../promises";

const pearls = Array.from({ length: 46 }, (_, i) => ({
  id: `pearl${i}`,
  x: (i * 61.78) % 100,
  y: (i * 37.21) % 100,
  r: 2 + (i % 9) ** 2 * 0.16,
}));
export function Timeline() {
  return (
    <>
      <div className="pearls">
        {pearls.map((p) => (
          <i
            key={p.id}
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.r, height: p.r }}
          />
        ))}
      </div>
      <h1>
        <canvas className="brand" aria-label="JBBJ Mission Erection">
          JBBJ Mission Erection
        </canvas>
      </h1>
      <section
        className="scale"
        aria-label="Challenge targets"
        data-ocid="timeline.section"
        style={{ height: length }}
      >
        <b className="tick" style={{ bottom: 0 }}>
          $0
        </b>
        {promises.map((p) => (
          <b className="tick" key={p.target} style={{ bottom: p.distance }}>
            {p.label}
          </b>
        ))}
      </section>
      <svg className="threads" aria-hidden="true">
        {promises.map((p) => (
          <path key={p.target} />
        ))}
      </svg>
      {promises.map((p, i) => (
        <article key={p.target} data-ocid={`promise.item.${i + 1}`}>
          <div className="meta">
            <strong>{p.label} target</strong> Fictional · Pending
          </div>
          <h2>{p.title}</h2>
          <p>{p.description}</p>
          <small>{p.creator}</small>
        </article>
      ))}
    </>
  );
}
export function project(root: HTMLElement) {
  const get = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const brand = get("h1");
  const scale = get(".scale");
  const cue = get(".cue");
  const actions = get(".actions");
  const cards = Array.from(root.querySelectorAll("article"));
  const paths = root.querySelectorAll(".threads path");
  const drops = root.querySelectorAll("i");
  const move = (x: number, y: number) => `translate3d(${x}px,${y}px,0)`;
  return (view: View, t: number, reduce: boolean) => {
    const { x, y, zero, v } = view;
    const w = innerWidth;
    const h = innerHeight;
    const a = reduce ? 0 : 1;
    const climb = y - zero;
    actions.hidden = climb < -h * 0.46;
    cue.style.opacity = String(clamp(1 - Math.abs(y) / 180, 0, 1));
    brand.style.transform = `${move(-x + Math.sin(t * 0.72) * 7 * a, -0 + y + Math.sin(t * 0.94) * 10 * a)} translate(-50%,-50%) perspective(1100px) rotateY(${x * 0.24}deg) rotate(${a * Math.sin(t * 0.65) * 1.15}deg) scaleY(${1 + clamp(v / 50000, -0.026, 0.026) * a})`;
    scale.style.transform = move(-x, climb);
    drops.forEach((d, i) => {
      const py =
        (((((Number.parseFloat(d.style.top) * h) / 100 +
          y * 0.7 -
          t * a * (3 + (i % 8))) %
          (h + 48)) +
          h +
          48) %
          (h + 48)) -
        24;
      d.style.transform = move(
        -x * 0.7 + Math.cos(t * 0.52 + i) * a * 11,
        py - (Number.parseFloat(d.style.top) * h) / 100,
      );
    });
    const cx = w / 2 - x;
    cards.forEach((card, i) => {
      const delta = climb - promises[i].distance;
      const side = i % 2 ? 1 : -1;
      const visible = Math.abs(delta) < h * 0.55 + 190;
      card.hidden = !visible;
      const path = paths[i];
      if (!visible) {
        path.removeAttribute("d");
        return;
      }
      const phase = t * (0.65 + 0.03 * i) + i * 5.7;
      const width = Math.min(w * 0.3, 410);
      const px =
        w / 2 -
        x * 1.12 +
        side * (width / 2 + Math.min(w * 0.101, 158)) +
        Math.cos(phase) * 8 * a;
      const py = h / 2 + delta * 1.12 + Math.sin(phase * 1.33) * 11 * a;
      card.style.transform = `${move(px, py)} translate(-50%,-50%) perspective(950px) rotateY(${x * 0.18}deg) rotate(${a * Math.sin(phase) * 1.2}deg)`;
      const sy = h / 2 + delta;
      const ex = px - side * width * 0.45;
      path.setAttribute(
        "d",
        `M${cx + side * 32} ${sy} Q${(cx + ex) * 0.5} ${sy} ${ex} ${py}`,
      );
    });
  };
}
