import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

import { SkillObject } from "./SkillObjects";
const studies = [
  {
    title: "3D & motion",
    tools: "Blender · Three.js · GLSL",
    copy: "I tuned the chrome on Digicam so you can follow a reflection from the lens to the back of the camera.",
    control: "Rotation",
    max: 360,
  },
  {
    title: "Interfaces",
    tools: "Figma · React · TypeScript",
    copy: "I design for the keyboard as well as the pointer. Try the arrow keys to assemble this one.",
    control: "Keyboard",
    max: 100,
  },
  {
    title: "Machine learning",
    tools: "PyTorch · ControlNet · ONNX",
    copy: "I use diffusion models for image experiments. Here, particles settle into a lens to illustrate denoising.",
    control: "Lens",
    max: 100,
  },
  {
    title: "Systems",
    tools: "C++ · WebAssembly · Web Workers",
    copy: "I use Web Workers to move calculations off the main thread so the interface stays responsive.",
    control: "Processor",
    max: 100,
  },
];

function Experiment({ index }: { index: number }) {
  const study = studies[index];
  const [manual, change] = useState<number | null>(index === 0 ? 0 : null);
  const [auto, setAuto] = useState(0);
  const value = manual ?? auto;
  const display = value + (index === 0 ? "°" : "%");
  const min = 0;
  function scrub(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const fraction = Math.min(
      1,
      Math.max(0, (e.clientX - rect.left) / rect.width),
    );
    change(min + Math.round(fraction * (study.max - min)));
  }
  return (
    <figure className="skill-demo">
      <div
        className="skill-stage"
        aria-hidden="true"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          scrub(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) scrub(e);
        }}
      >
        <SkillObject index={index} value={manual} onProgress={setAuto} />
      </div>
      <label>
        {study.control}
        <input
          type="range"
          min={min}
          max={study.max}
          value={value}
          aria-label={study.control}
          aria-valuetext={display}
          onChange={(e) => change(e.currentTarget.valueAsNumber)}
        />
        <output>{display}</output>
      </label>
      {index !== 0 &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches && (
          <button
            className="skill-play"
            onClick={() => change(manual === null ? auto : null)}
          >
            {manual === null ? "Pause" : "Play"}
          </button>
        )}
      <figcaption>{study.copy}</figcaption>
    </figure>
  );
}

export function Skills() {
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "25%" },
    );
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={section} className="skills flex items-center justify-center">
      <div className="skill-workbench">
        <div className="skill-index">
          <h2 tabIndex={-1}>Skills</h2>
          {studies.map(({ title, tools }, i) => (
            <button
              key={title}
              aria-pressed={active === i}
              aria-controls="skill-example"
              onClick={() => setActive(i)}
            >
              <sup>0{i + 1}</sup>
              <span>
                {title}
                <small>{tools}</small>
              </span>
              <ArrowRight aria-hidden="true" />
            </button>
          ))}
        </div>
        <div id="skill-example">
          {near && <Experiment key={active} index={active} />}
        </div>
      </div>
    </section>
  );
}
