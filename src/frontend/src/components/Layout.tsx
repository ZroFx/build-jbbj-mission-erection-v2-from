import { useEffect, useRef, useState } from "react";
import { prepareArt } from "../art";
import { camera } from "../camera";
import { swimmers } from "../swimmers";
import { Hud } from "./Hud";
import { Timeline, project } from "./Timeline";

export default function Layout() {
  const root = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = root.current!;
    let stop = false;
    let frame = 0;
    let dispose = () => {};
    prepareArt(el.querySelector<HTMLCanvasElement>(".brand")!)
      .then(() => {
        if (stop) return;
        const view = camera(el);
        const position = project(el);
        const layers = [false, true].map((front) =>
          swimmers(
            el.querySelector<HTMLCanvasElement>(front ? ".near" : ".far")!,
            front,
          ),
        );
        dispose = () => {
          view.destroy();
          for (const l of layers) l.destroy();
        };
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        let last = performance.now();
        let time = 0;
        function loop(now: number) {
          const dt = Math.max(0, Math.min(0.045, (now - last) / 1000));
          last = now;
          const swim = dt * (reduce ? 0.22 : 1);
          time += swim;
          view.step(dt);
          position(view, time, reduce);
          for (const l of layers) l.draw(view, time, swim);
          frame = requestAnimationFrame(loop);
        }
        loop(last);
        setReady(true);
      })
      .catch(() => {
        if (!stop) setFailed(true);
      });
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      dispose();
    };
  }, []);
  return (
    <>
      <main
        ref={root}
        className={`plum-cover ${ready ? "lit" : ""}`}
        data-ocid="aquarium.page"
      >
        <canvas inert className="field far" data-ocid="schools.canvas_target" />
        <Timeline />
        <canvas
          inert
          className="field near"
          data-ocid="foreground.canvas_target"
        />
        <Hud />
      </main>
      <p className="narrow">Open JBBJ on a desktop at least 1024px wide.</p>
      {failed && (
        <button
          type="button"
          className="retry"
          data-ocid="art.retry.button"
          onClick={() => location.reload()}
        >
          Aquarium unavailable · Retry
        </button>
      )}
    </>
  );
}
