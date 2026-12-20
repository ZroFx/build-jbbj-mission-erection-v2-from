import { length } from "./promises";

export const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
export function camera(el: HTMLElement) {
  const ac = new AbortController();
  const opts = { signal: ac.signal, passive: false };
  const meter = el.querySelector<HTMLInputElement>("input")!;
  const state = {
    x: 0,
    y: 0,
    v: 0,
    mx: -1000,
    my: -1000,
    zero: Math.max(innerHeight * 0.86, 580),
    bottom: -Math.max(innerHeight * 0.86, 580) * 3,
    top: 0,
    step,
    destroy: () => ac.abort(),
  };
  state.top = state.zero + length;
  let drive = 0;
  let pan = 0;
  let drag: number | null = null;
  let auto: number | null = null;
  let scrub = false;
  let goal = 0;
  const keys = new Set<string>();
  function cancel() {
    drag = null;
    auto = null;
    scrub = false;
    keys.clear();
    el.removeAttribute("data-mode");
  }
  window.addEventListener("blur", cancel, opts);
  window.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      auto = null;
      el.removeAttribute("data-mode");
      drive = clamp(
        drive -
          e.deltaY *
            (e.deltaMode === 1 ? 35 : e.deltaMode === 2 ? innerHeight : 1.45) *
            9,
        -3800,
        3800,
      );
    },
    opts,
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        cancel();
        return;
      }
      if (
        ![
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "ArrowLeft",
          "ArrowRight",
        ].includes(e.key)
      )
        return;
      e.preventDefault();
      keys.add(e.key);
      auto = null;
      el.removeAttribute("data-mode");
    },
    opts,
  );
  window.addEventListener("keyup", (e) => keys.delete(e.key), opts);
  el.addEventListener(
    "pointerdown",
    (e) => {
      if (auto !== null) {
        cancel();
        return;
      }
      if ((e.target as Element).closest("input,button,.meter")) return;
      if (e.button === 1) {
        e.preventDefault();
        auto = e.clientY;
        state.my = auto;
        el.dataset.mode = "auto";
      }
      if (e.button === 0) {
        el.setPointerCapture(e.pointerId);
        state.my = e.clientY;
        drag = e.clientY - state.y;
        drive = 0;
        el.dataset.mode = "drag";
      }
    },
    opts,
  );
  el.addEventListener("auxclick", (e) => e.preventDefault(), opts);
  window.addEventListener(
    "pointermove",
    (e) => {
      state.mx = e.clientX;
      state.my = e.clientY;
    },
    opts,
  );
  document.addEventListener(
    "pointerleave",
    () => {
      state.mx = -1000;
      state.my = -1000;
      if (auto !== null) cancel();
    },
    opts,
  );
  function release() {
    if (drag !== null) {
      drag = null;
      el.removeAttribute("data-mode");
    }
    scrub = false;
  }
  window.addEventListener("pointerup", release, opts);
  window.addEventListener("pointercancel", cancel, opts);
  meter.addEventListener(
    "pointerdown",
    () => {
      cancel();
      scrub = true;
      drive = 0;
      goal = state.y;
    },
    opts,
  );
  meter.addEventListener(
    "input",
    () => {
      goal =
        state.bottom +
        ((state.top - state.bottom) * meter.valueAsNumber) / 10000;
      state.y = goal;
      state.v = 0;
      drive = 0;
    },
    opts,
  );
  function step(dt: number) {
    const s = state;
    const hand = s.mx < 0 ? 0 : clamp((s.mx / innerWidth) * 2 - 1, -1, 1);
    pan +=
      (hand * 15 +
        32 * (+keys.has("ArrowRight") - Number(keys.has("ArrowLeft"))) -
        pan) *
      (1 - Math.exp(-3 * dt));
    s.x = pan;
    if (!scrub) {
      const key =
        900 * (+keys.has("ArrowUp") - Number(keys.has("ArrowDown"))) +
        1820 * (+keys.has("PageUp") - Number(keys.has("PageDown")));
      const speed = auto === null ? key : clamp((auto - s.my) * 6, -2100, 2100);
      const over = s.y - clamp(s.y, s.bottom, s.top);
      if (drag !== null) {
        const raw = s.my - drag;
        const limit = clamp(raw, s.bottom, s.top);
        const next = limit + 95 * Math.tanh((raw - limit) / 240);
        s.v +=
          (clamp((next - s.y) * 25, -2700, 2700) - s.v) *
          (1 - Math.exp(-24 * dt));
      } else if (over && (speed + drive) * over >= 0) {
        s.v += (-155 * over - 19 * s.v) * dt;
        drive = 0;
        if (Math.abs(over) < 0.05 && Math.abs(s.v) < 1) {
          s.y -= over;
          s.v = 0;
        }
      } else {
        s.v += (drive + speed - s.v) * (1 - Math.exp(-9 * dt));
      }
      s.y += dt * s.v;
      drive *= Math.exp(-9 * dt);
    }
    const fraction = clamp((s.y - s.bottom) / (s.top - s.bottom), 0, 1);
    if (!scrub) meter.value = String(Math.round(fraction * 10000));
    const label =
      s.y > s.zero * 0.52
        ? "Challenge timeline"
        : s.y > -s.zero * 0.5
          ? "Logo"
          : s.y > -s.zero * 1.5
            ? "Mission"
            : s.y > -s.zero * 2.5
              ? "Token"
              : "SWAP";
    meter.setAttribute(
      "aria-valuetext",
      `Exploration position ${Math.round(fraction * 100)}% · ${label}`,
    );
    el.style.setProperty("--progress", `${fraction * 100}%`);
    el.querySelector("output")!.textContent =
      `${label} · ${Math.round(fraction * 100)}%`;
  }
  return state;
}
export type View = ReturnType<typeof camera>;
