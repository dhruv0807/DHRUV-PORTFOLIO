import { visitSection } from '../../utils/scroll';
import { gsap } from 'gsap';
import React, { useState } from 'react';
import { ArrowUpRight, Box, ChevronDown, Zap } from 'lucide-react';
import { Skills } from './Skills';
import { BIO_DATA } from '../../data/portfolioData';
import { PlaygroundType } from '../../types';
import { sound } from '../../utils/soundEngine';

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
      gsap.from('.story > section:first-child > div > *', {
        y: 18,
        opacity: 0,
        duration: 0.84,
        stagger: 0.09,
        ease: 'power3.out',
      });
    });
    const fades = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          gsap.fromTo(
            entry.target,
            { y: 20, opacity: 0.25 },
            { y: 0, opacity: 1, duration: 0.52, ease: 'power2.out', clearProps: 'transform,opacity' },
          );
          fades.unobserve(entry.target);
        }
      },
      { threshold: 0.06 },
    );
    document.querySelectorAll('.story > section:not(:first-child) > div').forEach((el) => fades.observe(el));
    return () => {
      fades.disconnect();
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
      {/* Section 0: SYSTEM BOOT [0 - 100vh] */}
      <section className="min-h-screen w-full flex flex-col items-center justify-center p-6 text-center pointer-events-none">
        <div className="max-w-2xl flex flex-col items-center gap-4 pointer-events-auto">
          <h1
            tabIndex={-1}
            className="font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white leading-none"
          >
            <span>Dhruv</span>{' '}
            <span>
              Rajput<i aria-hidden="true">✳</i>
            </span>
          </h1>

          <p className="font-display font-medium text-lg sm:text-2xl text-[#f4a259] tracking-wide">
            Creative Engineer
          </p>

          <p className="max-w-lg text-sm sm:text-base text-white/70 font-sans leading-relaxed">
            I build interactive tools, from a Mumbai Metro kiosk to a collection of 3D cameras.
          </p>

          <div className="intro-actions">
            <button
              onClick={() => {
                const work = document.querySelector<HTMLElement>('.story section:nth-child(3)');
                if (work) visitSection(work);
              }}
            >
              View work <ChevronDown size={18} />
            </button>
            {inspect && (
              <button className="inspect-link" onClick={inspect}>
                Inspect the Lenovo <ArrowUpRight size={15} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Section 1: IDENTITY & OVERVIEW [100vh - 200vh] */}
      <section className="min-h-screen w-full flex items-center justify-start p-6 lg:p-16 pointer-events-none">
        <div className="max-w-xl glass-panel-glow p-8 sm:p-10 rounded-3xl border border-[#6ee7d8]/30 pointer-events-auto backdrop-blur-xl">
          <div className="text-xs font-mono-code text-[#6ee7d8] tracking-widest uppercase mb-2">
            01　 /　 About
          </div>

          <h2 tabIndex={-1} className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-4">
            Behind the desk
          </h2>

          <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6 font-sans">
            I move between product design, game development and systems engineering. On macOS, I traced silent
            audio through HybridMac and changed its diagnostics to distinguish silent input from output
            underruns.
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
            <span className="px-2 py-0.5 rounded text-[10px] font-mono-code bg-[#6ee7d8]/10 text-[#6ee7d8]">
              React 18 · TypeScript
            </span>
          </div>

          <h2 tabIndex={-1} className="font-display font-black text-3xl sm:text-4xl text-white mb-2">
            Mumbai Metro
          </h2>

          <p className="text-[#f4a259] font-mono-code text-xs mb-4">
            Can you buy a ticket before the next train arrives?
          </p>

          <p className="text-sm text-white/80 leading-relaxed mb-6 font-sans">
            Choose a station, buy a ticket and find a quieter coach in my multilingual kiosk prototype.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                sound.playClick(1100);
                onOpenPlayground('metro');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#6ee7d8] text-black font-semibold text-xs font-mono-code uppercase hover:bg-white transition-colors cursor-pointer flex items-center gap-2 shadow-lg"
            >
              <Zap size={14} />
              <span>Try the kiosk</span>
            </button>
            <a
              href="https://www.figma.com/design/Ezn7j8EIkXzsN02pddvjih/MUMBAI-METROOOOOOOO?node-id=0-1&t=yib6MzaHCD7NjV0r-1"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sound.playClick(1000)}
              className="px-4 py-2.5 rounded-xl bg-[#00a8e8]/20 hover:bg-[#00a8e8]/40 border border-[#00a8e8]/50 text-white font-mono-code text-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>Figma Design File</span>
              <ArrowUpRight size={14} className="text-[#6ee7d8]" />
            </a>
            <button
              aria-label="Case study: Mumbai Metro"
              onClick={() => onSelectProject('mumbai-metro')}
              className="px-4 py-2.5 rounded-xl glass-panel border border-white/20 text-white font-mono-code text-xs hover:border-[#6ee7d8] transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>Case study</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: CASE STUDY 02 - BLENDER 3D TOTORO MUG & DONUT [320vh - 440vh] */}
      <section className="min-h-screen w-full flex items-center justify-start p-6 lg:p-16 pointer-events-none">
        <div className="max-w-xl glass-panel-amber p-8 sm:p-10 rounded-3xl border border-[#f4a259]/40 pointer-events-auto shadow-[0_0_40px_rgba(244,162,89,0.1)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono-code text-[#f4a259] tracking-widest uppercase">
              03　 /　 Material study
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono-code bg-[#f4a259]/10 text-[#f4a259]">
              Blender 4.x · Geometry Nodes
            </span>
          </div>

          <h2 tabIndex={-1} className="font-display font-black text-3xl sm:text-4xl text-white mb-2">
            Totoro mug &amp; donut
          </h2>

          <button className="render-preview" onClick={() => onSelectProject('blender-donut-cup')}>
            <img
              src="/ceramic.webp"
              loading="lazy"
              alt="Inspect the original ceramic mug and doughnut render"
            />
          </button>
          <p hidden>
            Custom sculpted Totoro ceramic mug, glossy strawberry glaze with dripping physics, saucer plate
            &amp; scattered sprinkles.
          </p>

          <p className="text-sm text-white/80 leading-relaxed mb-6 font-sans">
            A Blender study in how light moves across ceramic, strawberry icing and baked dough.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                sound.playClick(1100);
                onOpenPlayground('donut');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#f4a259] text-black font-semibold text-xs font-mono-code uppercase hover:bg-white transition-colors cursor-pointer flex items-center gap-2"
            >
              <Box size={14} />
              <span>Explore materials</span>
            </button>
            <button
              aria-label="Case study: Blender"
              onClick={() => onSelectProject('blender-donut-cup')}
              className="px-4 py-2.5 rounded-xl glass-panel border border-white/20 text-white font-mono-code text-xs hover:border-[#f4a259] transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>Case study</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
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
            <a href="https://digicam-beryl.vercel.app/" target="_blank" rel="noopener">
              Live project ↗
            </a>
            <a href="https://github.com/dhruv0807/digicam" target="_blank" rel="noopener">
              Source ↗
            </a>
          </div>
        </div>
      </section>

      <section className="min-h-screen w-full flex items-center justify-end p-6 lg:p-16 pointer-events-none">
        <div className="digicam-card max-w-xl glass-panel p-8 sm:p-10 pointer-events-auto">
          <div>05　 /　 Food & interaction design</div>
          <h2 tabIndex={-1}>Aavo</h2>
          <p className="font-sans">
            A snack menu with Gujarati and English dish names. Pick from twelve dishes, spin your thali
            and share your selection with a friend.
          </p>
          <a className="aavo-link" href="https://dhruv0807.github.io/aavo/" target="_blank" rel="noopener">
            <img loading="lazy" src="/aavo.webp" alt="Fafda and jalebi with masala chai" />
            <span>Explore Aavo ↗</span>
          </a>
        </div>
      </section>

      <Skills />

      {/* Section 6: CONTACT & TRANSMISSION [660vh - 750vh] */}
      <section className="min-h-screen w-full flex items-center justify-center p-6 lg:p-16 pointer-events-none">
        <div className="w-full max-w-4xl glass-panel-glow p-8 sm:p-12 rounded-3xl border border-[#6ee7d8]/40 pointer-events-auto text-center relative overflow-hidden">
          <h2 tabIndex={-1}>Get in touch.</h2>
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
