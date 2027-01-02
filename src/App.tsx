import { StudioBoot, type DeskProjection } from './components/ui/StudioBoot';
import {stage} from './utils/stage';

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
import { DIGICAM_SITE, MUG_VIDEO, METRO_FIGMA, STORY_BEATS, PROJECTS } from './data/portfolioData';
import { sound } from './utils/soundEngine';

export function App() {
  const [scrollProgress, setScrollProgress] = useState(0);

  const [baseTheme, setTheme] = useState<ThemeMode>('night');
  const theme=baseTheme;
  const [cameraMode, setCameraMode] = useState<CameraMode>('story');
  const [isLampOn, setIsLampOn] = useState(true);
  const [webgl, setWebgl] = useState(true);
  const [projection,setProjection] = useState<DeskProjection>();
  const [progress, setProgress] = useState(0);
  const [bootVisible, setBootVisible] = useState(true);
  const loading = webgl && bootVisible && progress < 100;
  useEffect(() => {
    if (!webgl || !bootVisible) return;
    const timer = window.setTimeout(() => setBootVisible(false), loading ? 12000 : matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2250);
    return () => window.clearTimeout(timer);
  }, [webgl, bootVisible, loading]);
  const [angle, setAngle] = useState(18);
  const [inspectionView,setInspectionView]=useState<'pc'|'keyboard'|'mac'>('pc');
  const inspectKeyboard=()=>{
    setHoveredObject(null);
    setInspectionView('keyboard');
    setCameraMode('focus_main');
  };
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

  const [photo,setPhoto]=useState<ImageBitmap|null>(null);
  const letter=React.useRef<HTMLDialogElement>(null);
  useEffect(()=>{if(photo)letter.current?.showModal();return ()=>photo?.close()},[photo]);
  const albumsRef=React.useRef<() => void>(null);
  const wallpaper=React.useRef<HTMLDialogElement>(null);
  const openMetro=()=>window.open(METRO_FIGMA,'_blank','noopener,noreferrer');
  const openProject=(id:string)=>{
    if(id==='mumbai-metro') openMetro();
    else if(id==='blender-donut-cup') window.open(MUG_VIDEO,'_blank','noopener,noreferrer');
    else if(id==='digicam') setIsDigicamOpen(true);
    else setSelectedProjectId(id);
  };
  const openPlayground=(type:PlaygroundType)=>{
    if(type==='metro') openMetro();
    else if(type==='donut') openProject('blender-donut-cup');
    else setPlaygroundType(type);
  };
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
    const compose = stage(sections);
    const handleScroll = () => {
      const mid = window.innerHeight / 2;
      const i = Math.max(0, sections.filter((el) => el.getBoundingClientRect().top <= mid).length - 1);
      const { top, height } = sections[i].getBoundingClientRect();
      const [start, end] = STORY_BEATS[i].range;
      const low = i === 0 ? mid : 0;
      const high = height - (i === sections.length - 1 ? mid : 0);
      const t = Math.max(0, Math.min(1, (mid - top - low) / Math.max(1, high - low)));
      compose(i,t);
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
      if ((webgl && bootVisible) || document.querySelector('dialog[open]') || modalOpen || e.metaKey || e.ctrlKey || e.altKey) return;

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
      } else if (webgl && e.key.toLowerCase() === 'k') {
        inspectKeyboard();
      } else if (webgl && e.key.toLowerCase() === 'c') {
        setCameraMode((prev) => (prev === 'story' ? 'free' : 'story'));
        sound.playClick(900);
      } else if (['1', '2', '3', '4', '5', '6', '7'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (STORY_BEATS[idx]) {
          handleJumpToBeat(STORY_BEATS[idx]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, webgl, bootVisible, inspect, handleJumpToBeat]);

  const selectedProject = PROJECTS.find((p) => p.id === selectedProjectId) || null;

  return (
    <>
    {webgl && bootVisible && <StudioBoot progress={progress} projection={projection}/>}
    <div inert={webgl && bootVisible}
      data-paused={paused}
      data-mode={cameraMode}
      data-intro={scrollProgress < .022}
      data-chapter={currentBeat.id}
      data-theme={theme}
      data-letter={!!photo}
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
          <React.Suspense fallback={null}>
            <Scene3D photo={photo}
              onProjection={setProjection}
              onAlbums={()=>{setHoveredObject(null);albumsRef.current?.();}}
              onWallpaper={(time)=>{
                setHoveredObject(null);
                const dialog=wallpaper.current!;
                const video=dialog.querySelector('video')!;
                dialog.showModal();
                video.currentTime=time;
                void video.play().catch(()=>{video.controls=true;});
              }}
              onLoadProgress={setProgress}
              inspectionAngle={angle}
              inspectionView={inspectionView}
              onKeyboard={inspectKeyboard}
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
              onSelectProject={openProject}
              onOpenTerminal={() => setIsTerminalOpen(true)}
              onOpenPlayground={openPlayground}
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
      <HUD albumsRef={albumsRef}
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
                setInspectionView('pc');
                setHoveredObject(null);
                setCameraMode('focus_main');
              }
            : undefined
        }

        onSelectProject={openProject}
        onOpenPlayground={openPlayground}

        onOpenDigicam={() => setIsDigicamOpen(true)}
      />

      {inspect && !modalOpen && (
        <div className="inspection">
          <select aria-label="Inspect hardware" value={inspectionView}
            onChange={e=>setInspectionView(e.target.value as typeof inspectionView)}>
            <option value="pc">Lenovo C200</option>
            <option value="mac">MacBook Air M5</option>
            <option value="keyboard">Keyboard</option>
          </select>
          <label>
            <input
              type="range"
              min="-38"
              max="38"
              value={angle}
              aria-label="Viewing angle"
              onChange={(e) => setAngle(Number(e.target.value))}
            />
          </label>
          {inspectionView === 'pc' ? <a href={METRO_FIGMA} target="_blank" rel="noopener noreferrer">Open in Figma ↗</a> : null}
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
              onOpenPlayground={openPlayground}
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

      <dialog ref={wallpaper} className="spin-view" aria-label="Digicam rotating wallpaper"
        onClose={e=>e.currentTarget.querySelector('video')?.pause()}>
        <video loop muted playsInline controls preload="none" poster="/digicam/spin.jpg" src="/digicam/spin.mp4"/>
        <a href={DIGICAM_SITE} target="_blank" rel="noopener noreferrer">Visit website ↗</a>
        <button aria-label="Close wallpaper" onClick={()=>wallpaper.current?.close()}>×</button>
      </dialog>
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
              onUnlock={kitten=>{
                setIsTerminalOpen(false);
                setCameraMode('story');
                setHoveredObject(null);
                setPhoto(kitten);
              }}
              paused={paused} isOpen={isTerminalOpen}
              onClose={() => setIsTerminalOpen(false)}
              onSelectProject={openProject}
              onSetTheme={(t) => setTheme(t)}
            />
          </React.Suspense>
        </PanelBoundary>
      )}

      {photo && <dialog ref={letter} className="love-letter" aria-label="For you" onClose={()=>setPhoto(null)}>
        <button aria-label="Back to desk" onClick={()=>letter.current?.close()}>×</button>
      </dialog>}
      {hoveredObject && !modalOpen && !inspect && (
        <div className="object-hint" aria-hidden="true">
          {hoveredObject.split(' // ')[0]}
        </div>
      )}
    </div>
    </>
  );
}

export default App;
