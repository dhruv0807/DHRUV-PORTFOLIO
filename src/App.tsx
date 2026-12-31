import {useExposure} from "./components/exposure";
import {visitSection,setupScroll} from './utils/scroll';
import { PanelBoundary } from './components/ui/PanelBoundary';
import React, { useState, useEffect, useCallback } from 'react';
const Scene3D = React.lazy(() => import('./components/canvas/Scene3D').then((m) => ({ default: m.Scene3D })));
import { HUD } from './components/ui/HUD';
import { OverlayContent } from './components/ui/OverlayContent';
const ProjectModal = React.lazy(() =>
  import('./components/modals/ProjectModal').then((m) => ({ default: m.ProjectModal })),
);
const InteractivePlayground = React.lazy(() =>
  import('./components/modals/InteractivePlayground').then((m) => ({ default: m.InteractivePlayground })),
);
const TerminalModal = React.lazy(() =>
  import('./components/modals/TerminalModal').then((m) => ({ default: m.TerminalModal })),
);
const DigicamModal = React.lazy(() =>
  import('./components/modals/DigicamModal').then((m) => ({ default: m.DigicamModal })),
);

import { ThemeMode, CameraMode, StoryBeat, PlaygroundType } from './types';
import { STORY_BEATS, PROJECTS } from './data/portfolioData';
import { sound } from './utils/soundEngine';

export function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  useExposure();
  const [baseTheme, setTheme] = useState<ThemeMode>('day');
  const theme=baseTheme;
  const [cameraMode, setCameraMode] = useState<CameraMode>('story');
  const [isLampOn, setIsLampOn] = useState(true);
  const [webgl, setWebgl] = useState(true);
  const [angle, setAngle] = useState(18);
  const inspect = cameraMode === 'focus_main' && webgl;
  const classic = new URLSearchParams(location.search).get('monitor') === 'classic';
  useEffect(() => {
    if (!inspect) return;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      if (window.scrollY < window.innerHeight) window.scrollTo({ top: 0, behavior: 'instant' });
      document.querySelector<HTMLButtonElement>('.inspect-link')?.focus({ preventScroll: true });
    };
  }, [inspect]);
  const [paused, setPaused] = useState(false);
  const [fps, setFps] = useState(0);

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [playgroundType, setPlaygroundType] = useState<PlaygroundType>(null);
  const [isDigicamOpen, setIsDigicamOpen] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [hoveredObject, setHoveredObject] = useState<string | null>(null);

  const modalOpen = !!(selectedProjectId || playgroundType || isDigicamOpen || isTerminalOpen);
  useEffect(() => {
    if (!modalOpen) return;
    const prior = document.activeElement;
    const section = prior?.closest<HTMLElement>('.story > section');
    const origin = section && section.offsetHeight <= innerHeight+1
      ? section.getBoundingClientRect().top+scrollY : scrollY;
    document.body.style.overflow = 'hidden';
    const focusPanel = () => {
      const panel = document.querySelector<HTMLElement>('[role=dialog]');
      if (!panel || panel.contains(document.activeElement)) return;
      panel.querySelector<HTMLElement>('input,button')?.focus({ preventScroll: true });
    };
    const observer = new MutationObserver(focusPanel);
    observer.observe(document.getElementById('root')!, { childList: true, subtree: true });
    focusPanel();
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        const controls = Array.from(
          document.querySelectorAll<HTMLElement>(
            '[role=dialog] :is(a[href],input,button,select,textarea):not(:disabled)',
          ),
        ).filter((el) => el.offsetWidth > 0);
        const first = controls[0],
          last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
      if (e.key !== 'Escape') return;
      if (playgroundType) setPlaygroundType(null);
      else if (isDigicamOpen) setIsDigicamOpen(false);
      else if (isTerminalOpen) setIsTerminalOpen(false);
      else setSelectedProjectId(null);
    };
    window.addEventListener('keydown', close);
    return () => {
      observer.disconnect();
      window.removeEventListener('keydown', close);
      document.body.style.overflow = '';
      window.scrollTo({ top: origin, behavior: 'instant' });
      if (prior instanceof HTMLElement) prior.focus({ preventScroll: true });
    };
  }, [modalOpen, playgroundType, isTerminalOpen, isDigicamOpen]);

  useEffect(setupScroll,[]);
  // Scroll position tracker
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.story > section'));
    const handleScroll = () => {
      const mid = window.innerHeight / 2;
      const i = Math.max(0, sections.filter((el) => el.getBoundingClientRect().top <= mid).length - 1);
      const { top, height } = sections[i].getBoundingClientRect();
      const [start, end] = STORY_BEATS[i].range;
      const low = i === 0 ? mid : 0;
      const high = height - (i === sections.length - 1 ? mid : 0);
      const t = Math.max(0, Math.min(1, (mid - top - low) / Math.max(1, high - low)));
      setScrollProgress(start + (end - start) * t);
    };
    const observer = new ResizeObserver(handleScroll);
    sections.forEach((el) => observer.observe(el));
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Determine current story beat
  const currentBeat =
    STORY_BEATS.find((b) => scrollProgress >= b.range[0] && scrollProgress < b.range[1]) ||
    STORY_BEATS[STORY_BEATS.length - 1];

  const handleJumpToBeat = useCallback((beat: StoryBeat) => {
    sound.playClick(1100);
    setCameraMode('story');
    const target = document.querySelectorAll<HTMLElement>('.story > section')[STORY_BEATS.indexOf(beat)];
    if(target) visitSection(target);
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || modalOpen || e.metaKey || e.ctrlKey || e.altKey) return;

      if (inspect && e.key !== 'Escape') return;
      if (e.key === 'Escape') {
        setCameraMode('story');
        return;
      }
      if (e.key === '`' || e.key === '~' || e.key.toLowerCase() === 't') {
        e.preventDefault();
        sound.playClick(1200);
        setIsTerminalOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'l') {
        setIsLampOn((prev) => {
          sound.playLampSwitch(!prev);
          return !prev;
        });
      } else if (e.key.toLowerCase() === 'm') {
        sound.toggleMute();
      } else if (webgl && e.key.toLowerCase() === 'c') {
        setCameraMode((prev) => (prev === 'story' ? 'free' : 'story'));
        sound.playClick(900);
      } else if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (STORY_BEATS[idx]) {
          handleJumpToBeat(STORY_BEATS[idx]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, webgl, inspect, handleJumpToBeat]);

  const selectedProject = PROJECTS.find((p) => p.id === selectedProjectId) || null;

  return (
    <div
      data-paused={paused}
      data-mode={cameraMode}
      data-theme={theme}
      data-modal={modalOpen}
      className={`min-h-screen w-full relative ${theme === 'day' ? 'bg-[#dce5ed]' : 'bg-[#050508]'}`}
    >
      {/* Dynamic 3D WebGL Canvas Layer */}
      {!webgl && (
        <div className="studio-still" role="status">
          Studio offline · Explore the chapters below
        </div>
      )}
      {webgl && (
        <PanelBoundary onFailure={() => setWebgl(false)}>
          <React.Suspense
            fallback={
              <div role="status" className="loading">
                Loading studio…
              </div>
            }
          >
            <Scene3D
              inspectionAngle={angle}
              scrollProgress={scrollProgress}
              theme={theme}
              cameraMode={cameraMode}
              isLampOn={isLampOn}
              onToggleLamp={() => {
                setIsLampOn((prev) => {
                  sound.playLampSwitch(!prev);
                  return !prev;
                });
              }}
              onSelectProject={(id) => id==='digicam'?setIsDigicamOpen(true):setSelectedProjectId(id)}
              onOpenTerminal={() => setIsTerminalOpen(true)}
              onOpenPlayground={setPlaygroundType}
              onOpenDigicam={() => setIsDigicamOpen(true)}
              setHoveredObject={setHoveredObject}
              onFpsUpdate={setFps}
              onFailure={() => {
                setWebgl(false);
                setCameraMode('story');
              }}
            />
          </React.Suspense>
        </PanelBoundary>
      )}

      {/* Flagship HUD and Header/Footer Overlays */}
      <HUD
        paused={paused}
        onPause={() => setPaused(!paused)}
        scrollProgress={scrollProgress}
        currentBeat={currentBeat}
        theme={baseTheme}
        cameraMode={cameraMode}
        fps={webgl ? fps : -1}
        isLampOn={isLampOn}
        onSetTheme={setTheme}
        onSetCameraMode={(m) => webgl && setCameraMode(m)}
        onToggleLamp={() => {
          setIsLampOn((prev) => {
            sound.playLampSwitch(!prev);
            return !prev;
          });
        }}
        onOpenTerminal={() => setIsTerminalOpen(true)}
        onOpenDigicam={() => setIsDigicamOpen(true)}
        onJumpToBeat={handleJumpToBeat}
      />

      {/* Story Narrative Overlay & Scroll Track */}
      <OverlayContent
        inspect={
          webgl && !classic
            ? () => {
                setHoveredObject(null);
                setCameraMode('focus_main');
              }
            : undefined
        }

        onSelectProject={(id) => id==='digicam'?setIsDigicamOpen(true):setSelectedProjectId(id)}
        onOpenPlayground={setPlaygroundType}

        onOpenDigicam={() => setIsDigicamOpen(true)}
      />

      {inspect && !modalOpen && (
        <div className="inspection">
          <label>
            Lenovo C200
            <input
              type="range"
              min="-38"
              max="38"
              value={angle}
              aria-label="Viewing angle"
              onChange={(e) => setAngle(Number(e.target.value))}
            />
          </label>
          <button onClick={() => setPlaygroundType('metro')}>Open kiosk</button>
          <button autoFocus onClick={() => setCameraMode('story')}>
            Back to desk ×
          </button>
        </div>
      )}
      {/* Project Case Study Deep-Dive Modal */}
      {selectedProject && (
        <PanelBoundary>
          <React.Suspense
            fallback={
              <div role="status" className="loading">
                Loading panel…
              </div>
            }
          >
            <ProjectModal
              project={selectedProject}
              onClose={() => setSelectedProjectId(null)}
              onOpenPlayground={setPlaygroundType}
            />
          </React.Suspense>
        </PanelBoundary>
      )}

      {/* Interactive In-Browser Live Simulation Playground */}
      {playgroundType && (
        <PanelBoundary>
          <React.Suspense
            fallback={
              <div role="status" className="loading">
                Loading panel…
              </div>
            }
          >
            <InteractivePlayground type={playgroundType} onClose={() => setPlaygroundType(null)} />
          </React.Suspense>
        </PanelBoundary>
      )}

      {/* Digicam gallery */}
      {isDigicamOpen && (
        <PanelBoundary>
          <React.Suspense
            fallback={
              <div role="status" className="loading">
                Loading panel…
              </div>
            }
          >
            <DigicamModal onClose={() => setIsDigicamOpen(false)} />
          </React.Suspense>
        </PanelBoundary>
      )}

      {/* Terminal CLI Modal */}
      {isTerminalOpen && (
        <PanelBoundary>
          <React.Suspense
            fallback={
              <div role="status" className="loading">
                Loading panel…
              </div>
            }
          >
            <TerminalModal
              isOpen={isTerminalOpen}
              onClose={() => setIsTerminalOpen(false)}
              onSelectProject={(id) => id==='digicam'?setIsDigicamOpen(true):setSelectedProjectId(id)}
              onSetTheme={(t) => setTheme(t)}
            />
          </React.Suspense>
        </PanelBoundary>
      )}

      {hoveredObject && !modalOpen && !inspect && (
        <div className="object-hint" aria-hidden="true">
          {hoveredObject.split(' // ')[0]}
        </div>
      )}
    </div>
  );
}

export default App;
