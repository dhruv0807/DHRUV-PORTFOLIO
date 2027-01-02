
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Skills } from './Skills';
import { BIO_DATA, METRO_FIGMA, MUG_VIDEO, DIGICAM_SITE } from '../../data/portfolioData';
import { PlaygroundType } from '../../types';
import { sound } from '../../utils/soundEngine';

gsap.registerPlugin(SplitText);

interface OverlayContentProps {
  inspect?: () => void;

  onSelectProject: (projectId: string) => void;
  onOpenPlayground: (type: PlaygroundType) => void;

  onOpenDigicam: () => void;
}

export const OverlayContent: React.FC<OverlayContentProps> = ({
  inspect,
  onSelectProject,
  onOpenPlayground,

  onOpenDigicam,
}) => {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  React.useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.from('.desk-heading h1 span', {
        yPercent: 110,
        opacity: 0,
        duration: 1.22,
        stagger: 0.065,
        ease: 'power3.out',
      });
    });
    // Split the rendered lines, so the sequence follows wrapping after a
    // font load or a viewport change. Leave links and buttons intact.
    const splits = Array.from(document.querySelectorAll<HTMLElement>(
      '.story > section:nth-child(n+2):nth-child(-n+5) > div',
    ), panel => !panel.querySelector("h2") ? null : SplitText.create(panel.querySelectorAll(':scope > h2, :scope > p.font-sans'), {
      type: 'lines',
      mask: 'lines',
      tag: 'span',
      linesClass: 'project-line',
      autoSplit: true,
      onSplit({ lines }) {
        const gap = Math.min(90, 420 / lines.length);
        lines.forEach((line, i) => {
          const style = (line as HTMLElement).style;
          style.setProperty('--arrival', (45 + i * gap) + 'ms');
          style.setProperty('--departure', (i * 24) + 'ms');
        });
        panel.style.setProperty('--links-delay', (60 + lines.length * gap) + 'ms');
      },
    }));
    return () => {
      splits.forEach(split => split?.revert());
      context.revert();
    };
  }, []);
  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BIO_DATA.email);
    } catch {
      setCopiedText(BIO_DATA.email);
      return;
    }
    sound.playBeep(1400);
    setCopiedText('Email Copied!');
    setTimeout(() => setCopiedText(null), 2500);
  };

  return (
    <main className="story relative z-10 w-full">
      <section className="desk-cover">
        <div className="desk-heading">
          <h1 aria-label="Dhruv Rajput"><span>Dhruv</span> <span>Rajput</span></h1>
          <p>Creative engineer<br/>Design, code &amp; 3D</p>
        </div>
        <div className="desk-frame">
          {inspect && <button className="inspect-link" onClick={inspect}>Inspect the PC <ArrowUpRight size={16}/></button>}
        </div>
      </section>

      {/* Section 1: IDENTITY & OVERVIEW [100vh - 200vh] */}
      <section className="min-h-screen w-full flex items-center justify-start p-6 lg:p-16 pointer-events-none">
        <div className="max-w-xl glass-panel-glow p-8 sm:p-10 rounded-3xl border border-[#6ee7d8]/30 pointer-events-auto backdrop-blur-xl">
          <div className="text-xs font-mono-code text-[#6ee7d8] tracking-widest uppercase mb-2">
            01　 /　 About
          </div>

          <h2 tabIndex={-1} className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-4">
            Hi, I’m Dhruv.
          </h2>

          <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6 font-sans">
            I design interfaces and build 3D experiences. Some days I’m modelling a camera lens. Others, I’m tracking down why a Mac audio driver went silent.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <div>
              <div className="text-2xl font-display font-bold text-[#f4a259]">
                <a
                  className="underline"
                  href="https://github.com/dhruv0807/HybridMac/commit/b70ec72df923e25547bf3c1b91f12ac662d1e87f"
                >
                  Patch ↗
                </a>
              </div>
              <div className="text-xs font-mono-code text-white/50 uppercase">HybridMac · Python</div>
            </div>
            <div>
              <div className="text-2xl font-display font-bold text-[#6ee7d8]">
                <a className="underline" href="https://github.com/dhruv0807/digicam">
                  Digicam ↗
                </a>
              </div>
              <div className="text-xs font-mono-code text-white/50 uppercase">Three.js · Cameras</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: CASE STUDY 01 - Mumbai Metro (HACKATHON WINNER) [200vh - 320vh] */}
      <section className="min-h-screen w-full flex items-center justify-end p-6 lg:p-16 pointer-events-none">
        <div className="max-w-xl glass-panel-glow p-8 sm:p-10 rounded-3xl border border-[#6ee7d8]/40 pointer-events-auto shadow-[0_0_40px_rgba(110,231,216,0.1)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono-code text-[#6ee7d8] tracking-widest uppercase">
              02　 /　 Transit design
            </span>
          </div>
          <h2 tabIndex={-1}>Mumbai Metro</h2>
          <p className="font-sans">A multilingual ticketing flow for Mumbai Metro, from choosing a station to finding a quieter coach.</p>
          <div className="flex flex-wrap">
            <a className="metro-file" href={METRO_FIGMA} target="_blank" rel="noopener noreferrer">
              Open in Figma <ArrowUpRight size={16}/>
            </a>
          </div>
        </div>
      </section>

      {/* Section 3: CASE STUDY 02 - BLENDER 3D TOTORO MUG & DONUT [320vh - 440vh] */}
      <section className="min-h-screen w-full flex items-center justify-start p-6 lg:p-16 pointer-events-none">
        <div className="watch-study">
            <a href={MUG_VIDEO} target="_blank" rel="noopener noreferrer">
              Watch on YouTube <ArrowUpRight size={17}/>
            </a>
        </div>
      </section>

      <section className="min-h-screen w-full flex items-center justify-end p-6 lg:p-16 pointer-events-none">
        <div className="digicam-card max-w-xl glass-panel p-8 sm:p-10 pointer-events-auto">
          <div>04　 /　 Interactive photography</div>
          <h2 tabIndex={-1}>Digicam</h2>
          <p className="font-sans">
            Nine pocket cameras rebuilt in Three.js. Rotate each one, try a finish and look through the photos
            on its LCD.
          </p>
          <button className="filmstrip" aria-label="Browse Digicam photos" onClick={onOpenDigicam}>
            {['metro', 'kuromi', 'beach'].map((name) => (
              <img key={name} loading="lazy" alt="" src={'/digicam/photo-' + name + '.jpg'} />
            ))}
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={onOpenDigicam}>Photo gallery</button>
            <a href={DIGICAM_SITE} target="_blank" rel="noopener">
              Live project ↗
            </a>
            <a href="https://github.com/dhruv0807/digicam" target="_blank" rel="noopener">
              Source ↗
            </a>
          </div>
        </div>
      </section>

      <Skills />

      {/* Section 6: CONTACT & TRANSMISSION [660vh - 750vh] */}
      <section className="min-h-screen w-full flex items-center justify-center p-6 lg:p-16 pointer-events-none">
        <div className="w-full max-w-4xl glass-panel-glow p-8 sm:p-12 rounded-3xl border border-[#6ee7d8]/40 pointer-events-auto text-center relative overflow-hidden">
          <h2 tabIndex={-1}>Let’s talk.</h2>
          <div className="contact-line">
            <a href={'mailto:' + BIO_DATA.email}>{BIO_DATA.email}</a>
            <button onClick={handleCopyEmail} aria-live="polite">
              {copiedText || 'Copy email'}
            </button>
          </div>
          <div className="profiles">
            {Object.entries({
              GitHub: BIO_DATA.github,
              LinkedIn: BIO_DATA.linkedin,
            }).map(([label, url]) => (
              <a key={label} href={url}>
                {label} ↗
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
