import React, { useState, useRef, useEffect } from 'react';
import { X, Terminal as TerminalIcon, Sparkles, CornerDownLeft } from 'lucide-react';
import { TerminalEntry, ThemeMode } from '../../types';
import { PROJECTS, SKILL_CATEGORIES, BIO_DATA } from '../../data/portfolioData';
import { sound } from '../../utils/soundEngine';

interface TerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProject: (id: string) => void;
  onSetTheme: (theme: ThemeMode) => void;
}

export const TerminalModal: React.FC<TerminalModalProps> = ({
  isOpen,
  onClose,
  onSelectProject,
  onSetTheme
}) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<TerminalEntry[]>([
    { type: 'system', text: 'DHRUV_OS KERNEL v5.0 // TERMINAL CLI READY' },
    { type: 'system', text: 'Type "help" to list available commands.' }
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  if (!isOpen) return null;

  const handleCommand = (cmdStr: string) => {
    const raw = cmdStr.trim();
    if (!raw) return;

    sound.playClick(1000);
    const newHist: TerminalEntry[] = [...history, { type: 'input', text: `$ ${raw}` }];
    const parts = raw.toLowerCase().split(' ');
    const cmd = parts[0];
    const arg = parts[1];

    switch (cmd) {
      case 'help':
        newHist.push({
          type: 'output',
          text: `AVAILABLE COMMANDS:
  help               - Display this help manual
  projects           - List featured engineering case studies
  project <id>       - Open deep-dive case study (e.g. project digicam)
  skills             - Inspect full competency and tooling matrix
  bio / about        - View Dhruv Rajput's creative engineering bio
  contact / hire     - Direct communication channels & email
  theme <mode>       - Change lighting theme (night | sunset | day)
  audio <on|off>     - Toggle ambient synthesizer soundscape
  matrix             - Trigger neural matrix sequence
  sudo hire          - Fast-track contractor / role onboarding
  clear              - Wipe terminal history`
        });
        break;

      case 'projects':
        newHist.push({
          type: 'output',
          text: `FEATURED CASE STUDIES:
  1. mumbai-metro       Ticket kiosk
  2. blender-donut-cup  Ceramic and glaze
  3. digicam            Pocket camera gallery

Type "project <id>" to view deep-dive architecture.`
        });
        break;

      case 'project':
        if (!arg) {
          newHist.push({ type: 'error', text: 'Usage: project <mumbai-metro | blender-donut-cup | digicam>' });
        } else {
          const match = arg==='digicam'?{id:'digicam',title:'Digicam'}:PROJECTS.find(p => p.id === arg || p.title.toLowerCase().includes(arg));
          if (match) {
            newHist.push({ type: 'success', text: `Opening case study: ${match.title}...` });
            onSelectProject(match.id);
            onClose();
          } else {
            newHist.push({ type: 'error', text: `Project "${arg}" not found. Type "projects" to list all.` });
          }
        }
        break;

      case 'skills':
        newHist.push({
          type: 'output',
          text: `CORE TECHNICAL DISCIPLINES:
  [AI / ML]      : PyTorch, Diffusion Models, ONNX Runtime, CUDA, Triton, LLM Agents
  [3D / GRAPHICS]: Three.js, WebGL2, WebGPU, GLSL Shaders, Blender, SDF Raymarching
  [SYSTEMS / DEV]: C++20, WebAssembly, ECS Architecture, SIMD, WebRTC, Rust
  [FRONTEND/ENG] : TypeScript, React, Tailwind CSS, Web Audio API, Vite`
        });
        break;

      case 'bio':
      case 'about':
        newHist.push({
          type: 'output',
          text: `DHRUV RAJPUT — Creative Engineer
Location: Global Remote / Worldwide
Focus: Bridging artificial intelligence, real-time 3D shaders, and high-performance WebAssembly architectures.
Status: Open for select creative engineering contracts & high-impact roles.`
        });
        break;

      case 'contact':
      case 'hire':
        newHist.push({
          type: 'output',
          text: `DIRECT CHANNELS:
  Email   : ${BIO_DATA.email}
  GitHub  : ${BIO_DATA.github}
  Twitter : ${BIO_DATA.twitter}
  LinkedIn: ${BIO_DATA.linkedin}`
        });
        break;

      case 'theme':
        if (arg === 'night' || arg === 'sunset' || arg === 'day') {
          onSetTheme(arg);
          newHist.push({ type: 'success', text: `Lighting theme updated to: ${arg.toUpperCase()}` });
        } else {
          newHist.push({ type: 'error', text: 'Usage: theme <night | sunset | day>' });
        }
        break;

      case 'audio':
        if (arg === 'on') {
          sound.toggleMute();
          newHist.push({ type: 'success', text: 'Ambient synthesizer enabled.' });
        } else if (arg === 'off') {
          sound.toggleMute();
          newHist.push({ type: 'output', text: 'Ambient synthesizer muted.' });
        } else {
          newHist.push({ type: 'error', text: 'Usage: audio <on | off>' });
        }
        break;

      case 'matrix':
        newHist.push({
          type: 'system',
          text: `01000100 01001000 01010010 01010101 01010110 // NEURAL LINK SYNCHRONIZED`
        });
        break;

      case 'sudo':
        if (arg === 'hire') {
          newHist.push({
            type: 'success',
            text: `PERMISSION GRANTED. Initializing high-priority collaboration channel with ${BIO_DATA.email}...`
          });
        } else {
          newHist.push({ type: 'error', text: 'sudo: command not recognized. Try "sudo hire"' });
        }
        break;

      case 'clear':
        setHistory([]);
        setInput('');
        return;

      default:
        newHist.push({
          type: 'error',
          text: `Command not found: "${raw}". Type "help" for list of valid commands.`
        });
        break;
    }

    setHistory(newHist);
    setInput('');
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Command terminal" className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-lg animate-fade-in">
      <div className="relative w-full max-w-3xl h-[540px] glass-panel-glow rounded-3xl border border-[#6ee7d8]/40 shadow-2xl p-6 flex flex-col font-mono-code text-xs">
        {/* Terminal Titlebar */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10 select-none">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
            <span className="ml-2 font-bold text-white/80">dhruv@os: ~/workspace</span>
          </div>

          <button
            aria-label="Close panel" onClick={() => { sound.playClick(600); onClose(); }}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Console Output Area */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
          {history.map((entry, idx) => (
            <div
              key={idx}
              className={`whitespace-pre-wrap leading-relaxed ${
                entry.type === 'input'
                  ? 'text-[#6ee7d8] font-bold'
                  : entry.type === 'error'
                  ? 'text-red-400'
                  : entry.type === 'success'
                  ? 'text-[#10b981] font-bold'
                  : entry.type === 'system'
                  ? 'text-[#f4a259]'
                  : 'text-white/80'
              }`}
            >
              {entry.text}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={e => {
            e.preventDefault();
            handleCommand(input);
          }}
          className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2"
        >
          <span className="text-[#6ee7d8] font-bold">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type 'help' or command..."
            className="flex-1 bg-transparent border-none outline-none text-white font-mono-code text-xs placeholder:text-white/30"
          />
          <button
            type="submit"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-[#6ee7d8] hover:text-black text-white/60 transition-colors cursor-pointer"
          >
            <CornerDownLeft size={14} />
          </button>
        </form>
      </div>
    </div>
  );
};
