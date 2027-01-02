import {useEffect,useRef,useState} from 'react';
import {drawMac} from '../canvas/ClassicTerminal';
import {TerminalEntry,ThemeMode} from '../../types';
import {PROJECTS,BIO_DATA} from '../../data/portfolioData';
import {sound} from '../../utils/soundEngine';

interface TerminalModalProps {
  onUnlock:(photo:ImageBitmap)=>void;
  paused:boolean;
  isOpen:boolean;
  onClose:()=>void;
  onSelectProject:(id:string)=>void;
  onSetTheme:(theme:ThemeMode)=>void;
}

const manual = [
  'ls             projects',
  'project <id>   open metro, blender or digicam',
  'bio            about me',
  'skills         tools and languages',
  'contact        email and links',
  'theme          day / sunset / night',
  'audio          on / off',
  'clear          clear the screen'
].join('\n');

export function TerminalModal({onUnlock,paused,isOpen,onClose,onSelectProject,onSetTheme}:TerminalModalProps){
  const [input,setInput]=useState('');
  const [history,setHistory]=useState<TerminalEntry[]>([]);
  const commands=useRef<string[]>([]);
  const cursor=useRef(0);
  const draft=useRef('');
  const inputRef=useRef<HTMLInputElement>(null);
  const monitor=useRef<HTMLCanvasElement>(null);
  const output=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    if(isOpen)inputRef.current?.focus({preventScroll:true});
  },[isOpen]);

  useEffect(()=>{
    if(output.current)output.current.scrollTop=output.current.scrollHeight;
  },[history]);

  useEffect(()=>{
    const c=monitor.current?.getContext('2d');
    if(!isOpen || !c)return;
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    let timer:number;
    function blink(closed=false){
      drawMac(c!,closed);
      if(!paused&&!media.matches)timer=window.setTimeout(()=>blink(!closed),closed?155:4750);
    }
    const reset=()=>{clearTimeout(timer);blink();};
    reset();
    media.addEventListener('change',reset);
    return ()=>{clearTimeout(timer);media.removeEventListener('change',reset);};
  },[isOpen,paused]);

  if(!isOpen)return null;
  async function run(value:string){
    const raw=value.trim();
    if(!raw)return;
    sound.playClick(1000);
    const [cmd,arg]=raw.toLowerCase().split(/\s+/);
    if(!['help','ls','projects','project','whoami','pwd','skills','bio','about','sudo','hire','contact','theme','audio','matrix','clear'].includes(cmd)){
      setInput('');
      draft.current='';
      try{
        const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
        const digest=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
        const res=await fetch('/api/terminal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({digest})});
        if(res.ok){
          const photo=await createImageBitmap(await res.blob());
          if(inputRef.current){onUnlock(photo);return}
          photo.close();
        }
      }catch{/* Keep unrecognized commands out of the transcript even offline. */}
      setHistory(old=>[...old,{type:'error',text:'Unknown command. Try help.'}]);
      return;
    }
    commands.current.push(raw);
    cursor.current=commands.current.length;
    setInput('');
    inputRef.current?.focus();
    const reply=(text:string,type:TerminalEntry['type']='output')=>
      setHistory(old=>[...old,{type:'input',text:'% '+raw},{type,text}]);
    switch(cmd){
      case 'help':return reply(manual);
      case 'ls':
      case 'projects':return reply('metro     blender     digicam\nTry “project digicam”.');
      case 'project':{
        const id=arg==='digicam'?arg:arg&&PROJECTS.find(p=>p.id===arg||p.id.includes(arg)||p.title.toLowerCase().includes(arg))?.id;
        if(!id)return reply('Use project metro, blender or digicam.','error');
        onSelectProject(id);
        return onClose();
      }
      case 'whoami':return reply(BIO_DATA.name);
      case 'pwd':return reply('~/studio');
      case 'skills':return reply('TypeScript   React   Three.js   GLSL\nBlender      Figma   Python     PyTorch');
      case 'bio':
      case 'about':return reply('Dhruv Rajput · Creative engineer\nI build interfaces and interactive 3D scenes.');
      case 'sudo':
        if(arg!=='hire')return reply('Try sudo hire.','error');
        return reply(BIO_DATA.email);
      case 'hire':
      case 'contact':return reply([BIO_DATA.email,BIO_DATA.github,BIO_DATA.linkedin,BIO_DATA.twitter].join('\n'));
      case 'theme':
        if(arg!=='night'&&arg!=='sunset'&&arg!=='day')return reply('theme day | sunset | night');
        onSetTheme(arg);
        return reply('Lighting · '+arg);
      case 'audio':
        if(arg!=='on'&&arg!=='off')return reply('audio on | off');
        if(sound.getIsMuted()===(arg==='on'))sound.toggleMute();
        return reply('Audio · '+arg);
      case 'matrix':return reply('01000100 01001000 01010010 01010101 01010110');
      case 'clear':return setHistory([]);
      default:return reply('Unknown command. Try help.','error');
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Command terminal" className="retro-overlay">
      <div className="retro-window" data-paused={paused}>
        <header>
          <button aria-label="Close terminal" onClick={onClose}>×</button>
          <span>Terminal</span>
        </header>
        <div className="retro-body" ref={output} onClick={e=>{
          if(e.target===e.currentTarget && !window.getSelection()?.toString())inputRef.current?.focus();
        }}>
          <div className="retro-login">
            <canvas ref={monitor} width="40" height="40" aria-hidden="true"/>
            <div><strong>dhruv@studio</strong>
              <p>Type <button onClick={()=>run('help')}>help</button> for commands.</p>
            </div>
          </div>
          <div role="log" aria-label="Command history">
            {history.map((entry,i)=><div key={i} data-entry={entry.type}>{entry.text}</div>)}
          </div>
          <form onSubmit={e=>{e.preventDefault();run(input);}}>
            <span aria-hidden="true">~ %</span>
            <input ref={inputRef} aria-label="Command" placeholder=" " value={input} autoCorrect="off" autoCapitalize="none" autoComplete="off" spellCheck={false} enterKeyHint="go"
              onChange={e=>{setInput(e.target.value);cursor.current=commands.current.length;}}
              onKeyDown={e=>{
                if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
                e.preventDefault();
                const list=commands.current;
                if(cursor.current===list.length)draft.current=input;
                cursor.current=Math.min(list.length,Math.max(0,cursor.current+(e.key==='ArrowUp'?-1:1)));
                setInput(list[cursor.current]??draft.current);
              }}/>
          </form>
        </div>
      </div>
    </div>
  );
}
