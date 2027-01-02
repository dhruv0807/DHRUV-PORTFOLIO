// Keep the typography and contrast aligned with the moving desk.
const smooth = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

export function stage(sections: HTMLElement[]) {
  const root = sections[0].closest<HTMLElement>("[data-mode]")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const panels = sections.map((s) => s.firstElementChild as HTMLElement);
  const view = root.style;
  return (i: number, t: number) => {
    sections.forEach((section,n)=>section.toggleAttribute("data-inactive",n!==i));
    const still = reduced.matches || root.dataset.paused === "true";
    const phase =
      i === 0 ? t / 2 : i === sections.length - 1 ? (t - 1) / 2 : t - 0.5;
    const distance = Math.abs(phase);

    // Measure before writing styles to avoid a synchronous layout per panel.
    const height = innerHeight;
    const canPin = sections.map(
      (section) => section.offsetHeight <= height + 2,
    );
    view.setProperty(
      "--curtain",
      String(still ? 1 : 1 - smooth((distance - 0.26) / 0.22)),
    );
    for (const [n, panel] of panels.entries()) {
      if (Math.abs(n - i) > 1) continue;
      const d = phase + i - n;
      const project = n >= 1 && n <= 4;
      // Leave room for the last lines to recede before fading the panel.
      const fade = still
        ? 0
        : smooth((Math.abs(d) - (project ? 0.12 : 0.07)) / 0.25);
      panel.style.setProperty("--pan", String(still ? 0 : fade * 0.12));
      if (n === 0) {
        panel.parentElement!.style.setProperty("--cover", String(1 - fade));
      }
      const rise = Math.sign(d) * fade;
      panel.style.setProperty("--lift", String(rise));
      panel.style.setProperty("--reveal", String(1 - fade));
      // Follow the camera briefly before the text fades.
      panel.style.setProperty(
        "--pin",
        still || n === 0 || !canPin[n]
          ? "0px"
          : d * height * (project ? 0.86 : 0.72) + "px",
      );
    }
  };
}
