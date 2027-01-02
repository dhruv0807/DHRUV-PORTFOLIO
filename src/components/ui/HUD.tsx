import {Listening} from "../../Listening";
import React, { useRef, useSyncExternalStore } from 'react';
import { Sun, Sunset, Moon, X, ArrowDown, ArrowUp, Volume2, VolumeX } from 'lucide-react';
import { ThemeMode, CameraMode, StoryBeat } from '../../types';
import { STORY_BEATS } from '../../data/portfolioData';
import { sound } from '../../utils/soundEngine';

interface HUDProps {
  albumsRef: React.Ref<() => void>;
  paused: boolean;
  onPause: () => void;
  scrollProgress: number;
  currentBeat: StoryBeat;
  theme: ThemeMode;
  cameraMode: CameraMode;
  fps: number;
  isLampOn: boolean;
  onSetTheme: (theme: ThemeMode) => void;
  onSetCameraMode: (mode: CameraMode) => void;
  onToggleLamp: () => void;
  onOpenTerminal: () => void;
  onOpenDigicam?: () => void;
  onJumpToBeat: (beat: StoryBeat) => void;
}

const titles = ['Studio', 'About', 'Mumbai Metro', 'Blender study', 'Digicam', 'Skills', 'Contact'];
const listen = sound.subscribe.bind(sound);
export function HUD(props: HUDProps) {
  const { currentBeat, cameraMode, onJumpToBeat, theme, onSetTheme, fps } = props;
  const menu = useRef<HTMLDialogElement>(null);
  const muted = useSyncExternalStore(listen, () => sound.getIsMuted());
  const i = STORY_BEATS.indexOf(currentBeat);
  const next = (i + 1) % titles.length;
  const close = () => menu.current?.close();
  const go = (index: number) => {
    close();
    onJumpToBeat(STORY_BEATS[index]);
  };
  const orbit = cameraMode === 'free';
  if (cameraMode === 'focus_main') return null;
  return (
    <>
      <nav className="studio-nav" aria-label="Portfolio">
        <button className="wordmark" onClick={() => go(0)} aria-label="Dhruv Rajput home">
          <span>Dhruv Rajput</span>
        </button>
        <div>
          {orbit ? (
            <><button onClick={() => props.onSetCameraMode('story')}>Back to story</button><Listening albumsRef={props.albumsRef}/></>
          ) : (
            <>
              <button onClick={() => go(2)}>Work</button>
              <Listening albumsRef={props.albumsRef}/>
              <button onClick={() => go(6)} className="contact-nav">Let’s talk <ArrowUp size={14}/></button>
            </>
          )}
          <button className="light-cycle" aria-label={'Change lighting, currently '+theme} title="Switch lighting" onClick={()=>onSetTheme(theme==='day'?'night':'day')}>
{theme==='night'?<Moon size={18}/>:theme==='day'?<Sun size={19}/>:<Sunset size={19}/>}</button>
<button className="index-toggle" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            <i aria-hidden="true" className="menu-dots" />
            Menu
          </button>
        </div>
      </nav>
      {!orbit && (
        <nav className="chapter-nav" aria-label="Chapters">
          <button onClick={() => menu.current?.showModal()} aria-haspopup="dialog">
            <span>0{i + 1} / 07</span>
            {i===0 ? "Studio" : titles[i]}
          </button>
          {i===0 && <div aria-hidden="true" className="registration">{[0,1,2,3].map(n=><i key={n}/>)}</div>}
          <div className="chapter-line" aria-label="Jump to section" role="group">
            {titles.map((title, n) => (
              <button
                key={title}
                aria-label={'Go to ' + title}
                aria-current={n === i ? 'step' : undefined}
                onClick={() => go(n)}
                data-past={n < i}
              >
                <i />
                <b>{title}</b>
              </button>
            ))}
          </div>
          <button
            aria-label={next === 0 ? 'Back to top' : 'Next chapter: ' + titles[next]}
            onClick={() => go(next)}
          >
            {next === 0 ? 'Back to top' : i===0 ? 'Scroll to explore' : titles[next]}
            {next === 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
          </button>
        </nav>
      )}
      <dialog
        ref={menu}
        className="studio-index"
        aria-label="Explore the studio"
        onClick={(e) => {
          if (e.target === menu.current) close();
        }}
      >
        <div>
          <div className="index-title">
            Explore
            <button onClick={close} aria-label="Close menu">
              <X size={22} />
            </button>
          </div>
          <nav aria-label="Jump to chapter">
            {titles.map((name, n) => (
              <button key={name} onClick={() => go(n)} aria-current={i === n ? 'step' : undefined}>
                <small>0{n + 1}</small>
                {name}
              </button>
            ))}
          </nav>
          <div className="desk-controls">
            <button
              onClick={() => {
                close();
                props.onOpenTerminal();
              }}
            >
              Terminal
            </button>
            <button
              onClick={() => {
                close();
                props.onOpenDigicam?.();
              }}
            >
              Photo gallery
            </button>
            <button onClick={() => sound.toggleMute()} aria-pressed={!muted}>
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}Sound {muted ? 'off' : 'on'}
            </button>
            {fps >= 0 && (
              <>
                <button onClick={props.onPause} aria-pressed={props.paused}>
                  {props.paused ? 'Resume motion' : 'Pause motion'}
                </button>
                <button onClick={props.onToggleLamp} aria-pressed={props.isLampOn}>
                  Lamp {props.isLampOn ? 'on' : 'off'}
                </button>
                <button
                  onClick={() => {
                    close();
                    props.onSetCameraMode(orbit ? 'story' : 'free');
                  }}
                >
                  {orbit ? 'Back to story' : 'Free orbit'}
                </button>
                <label>
                  Light
                  <select value={theme} onChange={(e) => onSetTheme(e.target.value as ThemeMode)}>
                    <option value="night">Lamplight</option>
                    <option value="sunset">Sunset</option>
                    <option value="day">Day</option>
                  </select>
                </label>
              </>
            )}
          </div>
          <details>
            <summary>Keyboard shortcuts</summary>
            <p>1–7 Chapters · T Terminal · M Sound · L Lamp · C Camera · K Keyboard · Esc Back</p>
            {fps > 0 && !props.paused && <p>WebGL 2 · {fps} fps</p>}
          </details>
        </div>
      </dialog>
    </>
  );
}
