import { useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

const frames = [
  ['metro', 'Aqua Line platform under turquoise lights'],
  ['kuromi', 'Kuromi plush toys in a neon claw machine'],
  ['beach', 'Blue sky over a quiet beach'],
  ['cinema', 'Circular lights above the cinema lobby'],

  ['city', 'Shops reflected on a rainy street at dusk'],
  ['roadtrip', 'Cars on a motorway through a windshield'],
  ['holiday', 'Sunset over the ocean'],
  ['school', 'Two friends outside school'],
  ['friends', 'Three friends posing for a flash photo'],
  ['birthday', 'A birthday cake lit with candles'],
];

export function DigicamModal({ onClose }: { onClose: () => void }) {
  const [frame, set] = useState(0);
  const step = (by: number) => set((i) => (i + by + frames.length) % frames.length);
  const [name, caption] = frames[frame];
  return (
    <div
      className="roll"
      role="dialog"
      aria-modal="true"
      aria-label="Digicam photo gallery"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article>
        <div className="roll-top">
          <h2>Digicam</h2>
          <button aria-label="Close gallery" onClick={onClose}>
            <X />
          </button>
        </div>
        <figure>
          <img src={'/digicam/photo-' + name + '.jpg'} alt={caption} />
          <figcaption>
            <button aria-label="Previous photo" onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <span aria-live="polite">
              {String(frame+1).padStart(2,"0")} / {frames.length} · {name}
            </span>
            <button aria-label="Next photo" onClick={() => step(1)}>
              <ArrowRight />
            </button>
          </figcaption>
        </figure>
        <p>
          What made a pocket camera feel different from a phone? I explored that question in Three.js, down to
          the 256 × 192 canvas texture on the LCD.
        </p>
        <div className="roll-links">
          <a href="https://digicam-beryl.vercel.app/" target="_blank" rel="noopener">
            Visit Digicam ↗
          </a>
          <a href="https://github.com/dhruv0807/digicam" target="_blank" rel="noopener">
            Source ↗
          </a>
        </div>
      </article>
    </div>
  );
}
