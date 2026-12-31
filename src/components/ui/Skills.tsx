import { useState } from "react";
import { SKILL_CATEGORIES } from "../../data/portfolioData";

const disciplines = [
  [
    "graphics_3d",
    "3D & motion",
    "I built Digicam’s rotating cameras and tuned the reflections to move with the lens.",
    "#ff9977",
  ],
  [
    "fullstack_creative",
    "Interfaces",
    "I designed the Mumbai Metro kiosk around a simple question. How quickly can you find your stop?",
    "#bfb2ff",
  ],
  [
    "ai_ml",
    "Machine learning",
    "I experiment with image generation and use ControlNet to guide the composition.",
    "#b5df94",
  ],
  [
    "systems_game",
    "Systems",
    "I use C++ and WebAssembly to move demanding calculations off the interface thread.",
    "#ffca68",
  ],
];

function Study({ index }: { index: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      fill="currentColor"
      stroke="#211827"
      strokeWidth="2.7"
    >
      {index === 0 && (
        <g transform="rotate(-18 50 50)">
          {Array.from({ length: 7 }, (_, i) => (
            <ellipse key={i} cx="50" cy={70 - i * 7} rx="36" ry="17" />
          ))}
          <ellipse cx="50" cy="28" rx="14" ry="7" fill="#211827" />
        </g>
      )}
      {index === 1 && (
        <g transform="rotate(10 50 50)">
          <rect x="9" y="15" width="76" height="58" rx="8" />
          <path d="M9 30H85M17 23h4m4 0h4" />
          <path fill="#fff8ed" d="M40 40l48 18-18 6 12 17-12 8-12-18-11 14Z" />
        </g>
      )}
      {index === 2 && (
        <g>
          {[0, 45, 90, 135].map((a) => (
            <ellipse
              key={a}
              transform={"rotate(" + a + " 50 50)"}
              cx="50"
              cy="50"
              rx="15"
              ry="44"
            />
          ))}
          <circle cx="50" cy="50" r="12" fill="#211827" />
        </g>
      )}
      {index === 3 && (
        <g transform="rotate(-12 50 50)">
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              transform={"translate(0 " + (32 - i * 16) + ")"}
              d="M10 28L50 9 90 28V36L50 55 10 36ZM10 28L50 47 90 28M50 47V55"
            />
          ))}
        </g>
      )}
    </svg>
  );
}

export function Skills() {
  const [active, setActive] = useState<number | null>(0);
  return (
    <section className="skills flex items-center justify-center">
      <div className="skills-sheet">
        <div className="skills-title">
          <small>05 / Skills</small>
          <h2 tabIndex={-1}>What I do</h2>
        </div>
        {disciplines.map(([id, title, example, color], i) => {
          const open = active === i;
          const category = SKILL_CATEGORIES.find((c) => c.id === id)!;
          return (
            <div className="discipline" key={id}>
              <h3>
                <button
                  aria-expanded={open}
                  aria-controls={id}
                  onClick={() => setActive(open ? null : i)}
                >
                  <span style={{ color }}>
                    <Study index={i} />
                  </span>
                  {title}
                  <i aria-hidden="true">+</i>
                </button>
              </h3>
              <div id={id} hidden={!open}>
                <p>{example}</p>
                <ul>
                  {category.skills.map((skill) => (
                    <li key={skill.name}>{skill.name}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
