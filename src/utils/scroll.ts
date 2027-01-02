import { gsap } from "gsap";

let animation: gsap.core.Tween | undefined;
let goal = 0;
const instant = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  !!document.querySelector("[data-paused=true]");
const stop = () => {
  animation?.kill();
  animation = undefined;
};
function glide(y: number, duration: number) {
  stop();
  goal = Math.max(
    0,
    Math.min(y, document.documentElement.scrollHeight - innerHeight),
  );
  if (instant()) {
    window.scrollTo({ top: goal, behavior: "instant" });
    return;
  }
  const pos = { y: scrollY };
  animation = gsap.to(pos, {
    y: goal,
    duration,
    ease: "power2.inOut",
    onUpdate: () => window.scrollTo({ top: pos.y, behavior: "instant" }),
    onComplete: () => {
      animation = undefined;
    },
  });
}
export function visitSection(section: HTMLElement) {
  section.querySelector<HTMLElement>("h1,h2")?.focus({ preventScroll: true });
  const delta = section.getBoundingClientRect().top;
  glide(
    scrollY + delta,
    Math.min(2.45, 1.05 + (Math.abs(delta) / innerHeight) * 0.28),
  );
}

// Retain native touch, keyboard, zoom, and panel scrolling.
export function setupScroll() {
  let position = 0;
  let wheelFrame = 0,
    previous = 0;
  function reset() {
    cancelAnimationFrame(wheelFrame);
    wheelFrame = 0;
    stop();
  }
  function tick(now: number) {
    const elapsed = Math.min(50, Math.max(1, now - previous));
    previous = now;
    const left = goal - position;
    if (
      instant() ||
      document.querySelector(
        "dialog[open],[data-modal=true],[data-mode=focus_main]",
      )
    ) {
      wheelFrame = 0;
      return;
    }
    // Retain fractional trackpad deltas even when scrollY rounds to whole pixels.
    position =
      Math.abs(left) < 0.5
        ? goal
        : position + left * (1 - Math.exp(-elapsed / 155));
    window.scrollTo({ top: position, behavior: "instant" });
    if (position === goal) {
      wheelFrame = 0;
      return;
    }
    wheelFrame = requestAnimationFrame(tick);
  }
  function wheel(e: WheelEvent) {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.defaultPrevented ||
      Math.abs(e.deltaY) <= Math.abs(e.deltaX) ||
      instant() ||
      document.querySelector(
        "dialog[open],[data-modal=true],[data-mode=focus_main]",
      )
    ) {
      reset();
      return;
    }
    if (!e.cancelable) return;
    const unit = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1;
    e.preventDefault();
    stop();
    goal = Math.max(
      0,
      Math.min(
        (wheelFrame ? goal : scrollY) + e.deltaY * unit * 0.76,
        document.documentElement.scrollHeight - innerHeight,
      ),
    );
    if (!wheelFrame) {
      position = scrollY;
      previous = performance.now();
      wheelFrame = requestAnimationFrame(tick);
    }
  }
  const events = ["pointerdown", "touchstart", "keydown", "resize"];
  events.forEach((event) =>
    window.addEventListener(event, reset, { passive: true }),
  );
  window.addEventListener("wheel", wheel, { passive: false });
  return () => {
    reset();
    events.forEach((event) => window.removeEventListener(event, reset));
    window.removeEventListener("wheel", wheel);
  };
}
