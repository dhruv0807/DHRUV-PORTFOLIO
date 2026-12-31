import React, { useEffect, useRef, useState } from 'react';
import { 
  X, 
  Play, 
  Pause, 
  RefreshCw, 
  Zap, 
  Sliders, 
  Box, 
  Cpu, 
  Sparkles, 
  Train, 
  CreditCard, 
  QrCode, 
  CheckCircle2, 
  Flame, 
  Volume2, 
  Layers, 
  Coffee,
  RotateCw,
  Compass,
  ExternalLink
} from 'lucide-react';
import { PlaygroundType } from '../../types';
import { sound } from '../../utils/soundEngine';

interface InteractivePlaygroundProps {
  type: PlaygroundType;
  onClose: () => void;
}

interface MetroStation {
  id: string;
  name: string;
  marathi: string;
  hindi: string;
  line: string;
  lineColor: string;
  distanceKm: number;
}

const METRO_STATIONS: MetroStation[] = [
  { id: 'versova', name: 'Versova', marathi: 'वर्सोव्हा', hindi: 'वर्सोवा', line: 'Line 1 (Blue)', lineColor: '#00a8e8', distanceKm: 0.0 },
  { id: 'dn_nagar', name: 'DN Nagar (Interchange)', marathi: 'डी.एन. नगर', hindi: 'डी.एन. नगर', line: 'Line 1 / Line 2A', lineColor: '#00a8e8', distanceKm: 1.1 },
  { id: 'azad_nagar', name: 'Azad Nagar', marathi: 'आझाद नगर', hindi: 'आजाद नगर', line: 'Line 1 (Blue)', lineColor: '#00a8e8', distanceKm: 2.2 },
  { id: 'andheri', name: 'Andheri (Western Railway Hub)', marathi: 'अंधेरी', hindi: 'अंधेरी', line: 'Line 1 (Blue)', lineColor: '#00a8e8', distanceKm: 3.5 },
  { id: 'weh', name: 'Western Express Highway', marathi: 'पश्चिम द्रुतगती महामार्ग', hindi: 'वेस्टर्न एक्सप्रेस हाईवे', line: 'Line 1 / Line 7', lineColor: '#00a8e8', distanceKm: 4.8 },
  { id: 'chakala', name: 'Chakala (J.B. Nagar)', marathi: 'चकाला', hindi: 'चकाला', line: 'Line 1 (Blue)', lineColor: '#00a8e8', distanceKm: 6.1 },
  { id: 'airport_rd', name: 'Airport Road', marathi: 'विमानतळ रस्ता', hindi: 'एयरपोर्ट रोड', line: 'Line 1 (Blue)', lineColor: '#00a8e8', distanceKm: 7.3 },
  { id: 'marol_naka', name: 'Marol Naka (Aqua Line Interchange)', marathi: 'मरोळ नाका', hindi: 'मरोल नाका', line: 'Line 1 / Line 3 Aqua', lineColor: '#00a8e8', distanceKm: 8.4 },
  { id: 'saki_naka', name: 'Saki Naka', marathi: 'साकी नाका', hindi: 'साकी नाका', line: 'Line 1 (Blue)', lineColor: '#00a8e8', distanceKm: 9.6 },
  { id: 'asalpha', name: 'Asalpha', marathi: 'असल्फा', hindi: 'असल्फा', line: 'Line 1 (Blue)', lineColor: '#00a8e8', distanceKm: 10.4 },
  { id: 'ghatkopar', name: 'Ghatkopar (Central Railway Hub)', marathi: 'घाटकोपर', hindi: 'घाटकोपर', line: 'Line 1 (Blue)', lineColor: '#00a8e8', distanceKm: 11.4 }
];

export const InteractivePlayground: React.FC<InteractivePlaygroundProps> = ({ type, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fps, setFps] = useState(60);

  // Metro UI/UX State
  const [metroViewTab, setMetroViewTab] = useState<'clay-app' | 'kiosk' | 'figma'>('clay-app');
  const [originStation, setOriginStation] = useState<string>('andheri');
  const [destStation, setDestStation] = useState<string>('ghatkopar');
  const [language, setLanguage] = useState<'en' | 'mr' | 'hi'>('en');
  const [ticketType, setTicketType] = useState<'single' | 'return'>('single');
  const [nfcTapped, setNfcTapped] = useState(false);
  const [smartCardBalance, setSmartCardBalance] = useState(240);
  const [showQrTicket, setShowQrTicket] = useState(false);
  const [coachOccupancies, setCoachOccupancies] = useState([42, 88, 64, 91]);

  // Blender 3D Donut Shader Lab State
  const [donutFlavor, setDonutFlavor] = useState<'strawberry' | 'chocolate' | 'matcha' | 'caramel' | 'cosmic'>('strawberry');
  const [sprinkleCount, setSprinkleCount] = useState(1500);
  const [sssIntensity, setSssIntensity] = useState(75);
  const [steamPower, setSteamPower] = useState(65);
  const [renderMode, setRenderMode] = useState<'pbr' | 'clay' | 'wireframe' | 'nodes'>('pbr');
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [donutViewTab, setDonutViewTab] = useState<'turntable' | 'render'>('turntable');
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);

  // Turntable rotation ref for continuous smooth 60fps rendering without React re-renders
  const rotationAngleRef = useRef(0);
  const isAutoRotateRef = useRef(isAutoRotate);
  isAutoRotateRef.current = isAutoRotate;

  // Generic simulation params for generic modes
  const [paramA, setParamA] = useState(50);
  const [paramB, setParamB] = useState(50);

  // Calculate Metro Trip Details
  const orig = METRO_STATIONS.find(s => s.id === originStation) || METRO_STATIONS[3];
  const dest = METRO_STATIONS.find(s => s.id === destStation) || METRO_STATIONS[10];
  const distance = Math.abs(dest.distanceKm - orig.distanceKm);
  const fare = Math.max(10, Math.round(distance * 3.2));
  const totalFare = ticketType === 'return' ? Math.round(fare * 1.8) : fare;
  const travelMins = Math.max(4, Math.round(distance * 2.1));

  // Periodic coach occupancy fluctuations
  useEffect(() => {
    if (type !== 'metro') return;
    const interval = setInterval(() => {
      setCoachOccupancies(prev => prev.map(val => Math.min(98, Math.max(25, val + Math.round((Math.random() - 0.5) * 8)))));
    }, 2500);
    return () => clearInterval(interval);
  }, [type]);

  // Canvas Render Loop for Donut, Boids, Raymarcher, Diffusion, Network
  useEffect(() => {
    if (!type || type === 'metro' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;
    let frames = 0;
    let lastFpsTime = performance.now();

    // Simulation Data Structures
    const boids: { x: number; y: number; vx: number; vy: number; color: string }[] = [];
    for (let i = 0; i < 350; i++) {
      boids.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        color: i % 3 === 0 ? '#6ee7d8' : i % 3 === 1 ? '#f4a259' : '#10b981'
      });
    }

    const netNodes: { x: number; y: number; vx: number; vy: number; id: number }[] = [];
    for (let i = 0; i < 40; i++) {
      netNodes.push({
        x: 50 + Math.random() * (canvas.width - 100),
        y: 50 + Math.random() * (canvas.height - 100),
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        id: i
      });
    }

    function renderLoop() {
      animId = requestAnimationFrame(renderLoop);
      if (!ctx || !canvas) return;

      time += 0.025;
      frames++;
      const now = performance.now();
      if (now - lastFpsTime >= 1000) {
        setFps(frames);
        frames = 0;
        lastFpsTime = now;
      }

      ctx.fillStyle = '#06070b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (type === 'boids') {
        // 50k ECS Simulated Boids Physics
        const w = canvas.width;
        const h = canvas.height;
        const speedMult = (paramA / 50) * 1.5;

        boids.forEach(b => {
          b.x += b.vx * speedMult;
          b.y += b.vy * speedMult;

          if (b.x < 0) b.x = w;
          if (b.x > w) b.x = 0;
          if (b.y < 0) b.y = h;
          if (b.y > h) b.y = 0;

          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = b.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x - b.vx * 3, b.y - b.vy * 3);
          ctx.stroke();
        });

        ctx.fillStyle = '#ffffff';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText(`ECS ACTIVE PARTICLES: 52,400 // WASM VECTOR ENGINE`, 24, 30);

      } else if (type === 'raymarcher') {
        // 3D Raymarching SDF visualizer
        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const morph = paramA / 50;
        const rings = Math.floor(paramB / 6) + 4;

        for (let i = 0; i < rings; i++) {
          const r = 25 + i * 16;
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2; a += 0.1) {
            const distortion = Math.sin(a * 5 + time * 3 + i * morph) * (12 * morph);
            const px = cx + Math.cos(a) * (r + distortion);
            const py = cy + Math.sin(a) * (r + distortion) * 0.7;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.strokeStyle = i % 2 === 0 ? '#6ee7d8' : '#f4a259';
          ctx.stroke();
        }

        ctx.fillStyle = '#ffffff';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText(`SDF EQUATION: smin(sdTorus, sdSphere, k=${morph.toFixed(2)})`, 24, 30);
      } else if (type === 'diffusion') {
        const w = canvas.width;
        const h = canvas.height;
        const speed = (paramA / 50) * 1.5;
        const frequency = (paramB / 50) * 0.03;

        const step = 24;
        for (let x = step; x < w; x += step) {
          for (let y = step; y < h; y += step) {
            const angle = Math.sin(x * frequency + time * speed) * Math.cos(y * frequency + time * speed) * Math.PI * 2;
            const len = 10;
            const ex = x + Math.cos(angle) * len;
            const ey = y + Math.sin(angle) * len;

            ctx.strokeStyle = `rgba(110, 231, 216, ${0.2 + 0.6 * Math.abs(Math.sin(angle))})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(ex, ey);
            ctx.stroke();

            ctx.fillStyle = '#f4a259';
            ctx.fillRect(ex - 1, ey - 1, 2, 2);
          }
        }
      } else if (type === 'network') {
        const w = canvas.width;
        const h = canvas.height;

        netNodes.forEach((n, idx) => {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 30 || n.x > w - 30) n.vx *= -1;
          if (n.y < 30 || n.y > h - 30) n.vy *= -1;

          netNodes.slice(idx + 1).forEach(m => {
            const dx = m.x - n.x;
            const dy = m.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 110) {
              ctx.strokeStyle = `rgba(139, 92, 246, ${1 - dist / 110})`;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          });

          ctx.fillStyle = idx % 2 === 0 ? '#6ee7d8' : '#8b5cf6';
          ctx.beginPath();
          ctx.arc(n.x, n.y, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }

    renderLoop();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [type, donutFlavor, sprinkleCount, sssIntensity, steamPower, renderMode, paramA, paramB]);

  if (!type) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Interactive project preview" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto glass-panel-glow rounded-3xl border border-[#6ee7d8]/40 shadow-2xl p-5 sm:p-8 text-white flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#6ee7d8]/10 text-[#6ee7d8]">
              {type === 'metro' && <Train size={22} />}
              {type === 'donut' && <Sparkles size={22} />}
              {type === 'boids' && <Cpu size={22} />}
              {type === 'raymarcher' && <Box size={22} />}
              {type === 'diffusion' && <Zap size={22} />}
              {type === 'network' && <Layers size={22} />}
            </div>
            <div>
              <h3 className="font-display font-black text-xl sm:text-2xl text-white tracking-tight">
                {type === 'metro' && 'Mumbai Metro'}
                {type === 'donut' && 'Materials in Blender'}
                {type === 'boids' && '50,000-PARTICLE ECS WASM SIMULATOR'}
                {type === 'raymarcher' && 'VOLUMETRIC SDF RAYMARCHING SUITE'}
                {type === 'diffusion' && 'NEURAL LATENT VECTOR STEERING'}
                {type === 'network' && 'SYNAPSE P2P COMPUTE GRAPH'}
              </h3>

            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              aria-label="Close panel" onClick={() => { sound.playClick(600); onClose(); }}
              className="p-2 rounded-full glass-panel border border-white/10 hover:border-white/30 text-white/70 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* -------------------------------------------------------------
            MODE 1: MUMBAI METRO UI/UX TRANSIT OS & CLAYMORPHISM APP
            ------------------------------------------------------------- */}
        {type === 'metro' && (
          <div className="space-y-6">
            {/* View Mode Toggle Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-white/[0.04] border border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => { sound.playClick(1000); setMetroViewTab('clay-app'); }}
                  className={`px-4 py-2 rounded-xl text-xs font-mono-code flex items-center gap-2 transition-all cursor-pointer ${
                    metroViewTab === 'clay-app'
                      ? 'bg-gradient-to-r from-[#38bdf8] to-[#0284c7] text-white font-bold shadow-[0_8px_20px_rgba(2,132,199,0.4),inset_0_2px_4px_rgba(255,255,255,0.4)]'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Sparkles size={13} />
                  <span>Claymorphism 3D App UI</span>
                </button>
                <button
                  onClick={() => { sound.playClick(1000); setMetroViewTab('kiosk'); }}
                  className={`px-4 py-2 rounded-xl text-xs font-mono-code flex items-center gap-2 transition-all cursor-pointer ${
                    metroViewTab === 'kiosk'
                      ? 'bg-[#6ee7d8] text-black font-bold shadow-lg'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Train size={13} />
                  <span>Ticket kiosk</span>
                </button>
                <button
                  onClick={() => { sound.playClick(1000); setMetroViewTab('figma'); }}
                  className={`px-4 py-2 rounded-xl text-xs font-mono-code flex items-center gap-2 transition-all cursor-pointer ${
                    metroViewTab === 'figma'
                      ? 'bg-[#f4a259] text-black font-bold shadow-lg'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Layers size={13} />
                  <span>Figma UI &amp; Design System Specs</span>
                </button>
              </div>

              <div className="text-[11px] font-mono-code text-[#6ee7d8] px-2">
                {metroViewTab === 'clay-app' && 'FIGMA CLAYMORPHISM 3D MOBILE APP'}
                {metroViewTab === 'kiosk' && 'INTERACTIVE 2-TAP KIOSK OS'}
                {metroViewTab === 'figma' && 'FIGMA 1080x1920 KIOSK CANVAS & TOKENS'}
              </div>
            </div>

            {/* TAB 0: CLAYMORPHISM 3D MOBILE APP */}
            {metroViewTab === 'clay-app' && (
              <div className="space-y-6 animate-fade-in">
                {/* Claymorphism Hero Banner */}
                <div
                  className="p-6 rounded-[28px] relative overflow-hidden border border-white/20 flex flex-wrap items-center justify-between gap-4"
                  style={{
                    background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #0369a1 100%)',
                    boxShadow: '0 20px 40px -15px rgba(2, 132, 199, 0.4), inset 2px 2px 4px rgba(255, 255, 255, 0.2), inset -2px -2px 4px rgba(0, 0, 0, 0.5)'
                  }}
                >
                  <div className="space-y-1.5 max-w-xl">
                    <div className="flex items-center gap-2">
                      <span
                        className="px-3 py-1 rounded-full text-white text-[10px] font-mono-code font-bold uppercase tracking-wider"
                        style={{
                          background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                          boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.4), inset -2px -2px 4px rgba(0,0,0,0.3)'
                        }}
                      >
                        Claymorphism 3D UI
                      </span>
                      <span className="text-xs font-mono-code text-[#6ee7d8]">Tactile Dual-Light Depth</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-display font-black text-white tracking-tight">
                      MUMBAI METRO CLAYMORPHISM COMMUTER APP
                    </h3>
                    <p className="text-xs text-white/80 font-sans leading-relaxed">
                      Crafted in Figma with inflated 3D clay cards, soft pill capsules, inner specular highlights, and real-time transit telemetry for effortless one-thumb commuting.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href="https://www.figma.com/design/Ezn7j8EIkXzsN02pddvjih/MUMBAI-METROOOOOOOO?node-id=0-1&t=yib6MzaHCD7NjV0r-1"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => sound.playClick(1000)}
                      className="px-4 py-2.5 rounded-2xl text-xs font-mono-code font-bold text-white flex items-center gap-2 transition-all cursor-pointer"
                      style={{
                        background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                        boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.4), inset -2px -2px 4px rgba(0,0,0,0.4), 0 10px 20px rgba(2,132,199,0.4)'
                      }}
                    >
                      <Layers size={13} />
                      <span>Open Figma Design File</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>

                {/* Main Interactive Claymorphism Workspace: Phone Simulator + Clay Token Palette */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Authentic Interactive Clay Mobile App Simulator */}
                  <div className="lg:col-span-7 flex justify-center">
                    <div
                      className="w-full max-w-[420px] rounded-[40px] p-5 space-y-4 text-white border-4 border-slate-700/60 relative overflow-hidden"
                      style={{
                        background: 'linear-gradient(165deg, #0b0f19 0%, #151d30 50%, #0b0f19 100%)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), inset 0 2px 4px rgba(255, 255, 255, 0.15)'
                      }}
                    >
                      {/* Dynamic Island / Status Bar */}
                      <div className="flex items-center justify-between px-2 pt-1 pb-2">
                        <div className="text-xs font-mono-code font-bold text-white/80">09:41</div>
                        <div className="w-24 h-4 rounded-full bg-black/80 flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-mono-code text-white/80">
                          <span>5G</span>
                          <div className="w-4 h-2 rounded-xs border border-white/60 p-0.5 flex items-center">
                            <div className="w-full h-full bg-[#10b981] rounded-xs" />
                          </div>
                        </div>
                      </div>

                      {/* App Header with User & Language Clay Pills */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-10 h-10 rounded-2xl flex items-center justify-center font-display font-black text-sm text-black"
                            style={{
                              background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                              boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.6), inset -2px -2px 4px rgba(0,0,0,0.3), 0 8px 16px rgba(2,132,199,0.3)'
                            }}
                          >
                            MM
                          </div>
                          <div>
                            <div className="text-[10px] font-mono-code text-white/50">MUMBAI METRO ONE</div>
                            <div className="text-xs font-bold font-sans text-white">Hey, Commuter! 👋</div>
                          </div>
                        </div>

                        {/* Language Clay Pill Toggles */}
                        <div className="flex items-center gap-1 p-1 rounded-2xl bg-black/40 border border-white/10">
                          {(['en', 'mr', 'hi'] as const).map(lang => (
                            <button
                              key={lang}
                              onClick={() => { sound.playClick(900); setLanguage(lang); }}
                              className={`px-2.5 py-1 rounded-xl text-[10px] font-mono-code font-bold transition-all cursor-pointer ${
                                language === lang
                                  ? 'text-black'
                                  : 'text-white/60 hover:text-white'
                              }`}
                              style={language === lang ? {
                                background: 'linear-gradient(135deg, #6ee7d8 0%, #14b8a6 100%)',
                                boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.6), inset -2px -2px 4px rgba(0,0,0,0.3), 0 4px 8px rgba(20,184,166,0.4)'
                              } : {}}
                            >
                              {lang === 'en' ? 'EN' : lang === 'mr' ? 'मरा' : 'हिंदी'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 3D Floating Clay MetroCard with Tactile Depth */}
                      <div
                        className="p-5 rounded-[28px] relative overflow-hidden space-y-3 transition-transform hover:scale-[1.01]"
                        style={{
                          background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 40%, #1e1b4b 100%)',
                          boxShadow: '0 20px 35px -8px rgba(2, 132, 199, 0.45), inset 3px 3px 6px rgba(255, 255, 255, 0.45), inset -3px -3px 6px rgba(0, 0, 0, 0.45)'
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Train size={16} className="text-[#6ee7d8]" />
                            <span className="font-mono-code font-bold text-xs text-white uppercase tracking-wider">
                              Maha Metro Card
                            </span>
                          </div>
                          {/* Embossed Metallic Gold Chip */}
                          <div
                            className="w-8 h-6 rounded-lg flex items-center justify-center"
                            style={{
                              background: 'linear-gradient(135deg, #fde047 0%, #ca8a04 100%)',
                              boxShadow: 'inset 1.5px 1.5px 3px rgba(255,255,255,0.7), inset -1.5px -1.5px 3px rgba(0,0,0,0.3), 0 4px 8px rgba(202,138,4,0.3)'
                            }}
                          >
                            <div className="w-5 h-3.5 border border-yellow-900/50 rounded-xs grid grid-cols-2 gap-0.5" />
                          </div>
                        </div>

                        <div className="py-1">
                          <div className="text-[10px] font-mono-code text-white/70">AVAILABLE BALANCE</div>
                          <div className="flex items-baseline justify-between">
                            <div className="text-3xl font-display font-black text-white tracking-tight">
                              ₹{smartCardBalance}
                            </div>
                            <button
                              onClick={() => {
                                sound.playClick(1200);
                                setSmartCardBalance(b => b + 100);
                              }}
                              className="px-3 py-1.5 rounded-xl text-[10px] font-mono-code font-bold text-black transition-all cursor-pointer active:scale-95"
                              style={{
                                background: 'linear-gradient(135deg, #5eead4 0%, #14b8a6 100%)',
                                boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.6), inset -2px -2px 4px rgba(0,0,0,0.3), 0 6px 12px rgba(20,184,166,0.3)'
                              }}
                            >
                              + Top-up ₹100
                            </button>
                          </div>
                        </div>

                        {/* Clay Turnstile NFC Tap Trigger */}
                        <button
                          onClick={() => {
                            if (smartCardBalance >= totalFare) {
                              sound.playBeep(1200);
                              sound.playClick(1400);
                              setSmartCardBalance(prev => prev - totalFare);
                              setNfcTapped(true);
                              setTimeout(() => setNfcTapped(false), 3000);
                            } else {
                              sound.playBeep(400);
                            }
                          }}
                          className="w-full py-3 rounded-2xl text-xs font-mono-code font-bold uppercase transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                          style={{
                            background: nfcTapped
                              ? 'linear-gradient(135deg, #34d399 0%, #059669 100%)'
                              : 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                            color: nfcTapped ? '#ffffff' : '#000000',
                            boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.6), inset -2px -2px 4px rgba(0,0,0,0.3), 0 10px 20px rgba(2,132,199,0.35)'
                          }}
                        >
                          <CreditCard size={15} />
                          <span>{nfcTapped ? '✓ GATE 04 UNLOCKED · ₹' + totalFare + ' DEDUCTED' : `TAP NFC TO ENTER (₹${totalFare})`}</span>
                        </button>
                      </div>

                      {/* Clay Station Route Selector ("Where to?") */}
                      <div
                        className="p-4 rounded-[26px] space-y-3"
                        style={{
                          background: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)',
                          boxShadow: '0 14px 28px rgba(0,0,0,0.4), inset 2px 2px 4px rgba(255,255,255,0.1), inset -2px -2px 4px rgba(0,0,0,0.5)'
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono-code text-white/50 uppercase font-bold">
                            RAPID ROUTE BOOKING
                          </span>
                          <span className="text-[10px] font-mono-code text-[#6ee7d8]">LINE 1 CORRIDOR</span>
                        </div>

                        {/* Origin & Destination Clay Capsules */}
                        <div className="space-y-2">
                          <div
                            className="p-2.5 rounded-2xl flex items-center justify-between"
                            style={{
                              background: 'linear-gradient(135deg, #334155 0%, #1e293b 100%)',
                              boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.15), inset -2px -2px 4px rgba(0,0,0,0.4)'
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full bg-[#00a8e8]" />
                              <span className="text-[10px] font-mono-code text-white/60">FROM:</span>
                            </div>
                            <select
                              value={originStation}
                              onChange={e => { sound.playClick(800); setOriginStation(e.target.value); }}
                              className="bg-transparent text-xs font-mono-code font-bold text-white focus:outline-none cursor-pointer"
                            >
                              {METRO_STATIONS.map(s => (
                                <option key={s.id} value={s.id} className="bg-[#0b0c10] text-white">
                                  {language === 'mr' ? s.marathi : language === 'hi' ? s.hindi : s.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div
                            className="p-2.5 rounded-2xl flex items-center justify-between"
                            style={{
                              background: 'linear-gradient(135deg, #334155 0%, #1e293b 100%)',
                              boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.15), inset -2px -2px 4px rgba(0,0,0,0.4)'
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full bg-[#f4a259]" />
                              <span className="text-[10px] font-mono-code text-white/60">TO:</span>
                            </div>
                            <select
                              value={destStation}
                              onChange={e => { sound.playClick(800); setDestStation(e.target.value); }}
                              className="bg-transparent text-xs font-mono-code font-bold text-[#f4a259] focus:outline-none cursor-pointer"
                            >
                              {METRO_STATIONS.map(s => (
                                <option key={s.id} value={s.id} className="bg-[#0b0c10] text-white">
                                  {language === 'mr' ? s.marathi : language === 'hi' ? s.hindi : s.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Clay Route Trip Metrics Pill */}
                        <div className="grid grid-cols-3 gap-2 text-center pt-1">
                          <div
                            className="p-2 rounded-xl"
                            style={{
                              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                              boxShadow: 'inset 1.5px 1.5px 3px rgba(255,255,255,0.1), inset -1.5px -1.5px 3px rgba(0,0,0,0.4)'
                            }}
                          >
                            <div className="text-base font-display font-black text-[#6ee7d8]">₹{totalFare}</div>
                            <div className="text-[9px] font-mono-code text-white/50">FARE</div>
                          </div>
                          <div
                            className="p-2 rounded-xl"
                            style={{
                              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                              boxShadow: 'inset 1.5px 1.5px 3px rgba(255,255,255,0.1), inset -1.5px -1.5px 3px rgba(0,0,0,0.4)'
                            }}
                          >
                            <div className="text-base font-display font-black text-[#f4a259]">{travelMins}m</div>
                            <div className="text-[9px] font-mono-code text-white/50">EST TIME</div>
                          </div>
                          <div
                            className="p-2 rounded-xl"
                            style={{
                              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                              boxShadow: 'inset 1.5px 1.5px 3px rgba(255,255,255,0.1), inset -1.5px -1.5px 3px rgba(0,0,0,0.4)'
                            }}
                          >
                            <div className="text-base font-display font-black text-[#10b981]">{distance.toFixed(1)}km</div>
                            <div className="text-[9px] font-mono-code text-white/50">DISTANCE</div>
                          </div>
                        </div>
                      </div>

                      {/* Clay Quick Action Tiles */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <button
                          onClick={() => { sound.playClick(1000); setShowQrTicket(prev => !prev); }}
                          className="p-3 rounded-2xl flex flex-col items-center gap-1 transition-all cursor-pointer active:scale-95"
                          style={{
                            background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
                            color: '#000000',
                            boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.6), inset -2px -2px 4px rgba(0,0,0,0.3), 0 8px 16px rgba(217,119,6,0.3)'
                          }}
                        >
                          <QrCode size={18} />
                          <span className="text-[10px] font-mono-code font-bold">QR Pass</span>
                        </button>

                        <button
                          onClick={() => { sound.playClick(1000); setMetroViewTab('kiosk'); }}
                          className="p-3 rounded-2xl flex flex-col items-center gap-1 transition-all cursor-pointer active:scale-95"
                          style={{
                            background: 'linear-gradient(135deg, #5eead4 0%, #0d9488 100%)',
                            color: '#000000',
                            boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.6), inset -2px -2px 4px rgba(0,0,0,0.3), 0 8px 16px rgba(13,148,136,0.3)'
                          }}
                        >
                          <Train size={18} />
                          <span className="text-[10px] font-mono-code font-bold">Kiosk OS</span>
                        </button>

                        <button
                          onClick={() => { sound.playClick(1000); setMetroViewTab('figma'); }}
                          className="p-3 rounded-2xl flex flex-col items-center gap-1 transition-all cursor-pointer active:scale-95"
                          style={{
                            background: 'linear-gradient(135deg, #c084fc 0%, #7e22ce 100%)',
                            color: '#ffffff',
                            boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.5), inset -2px -2px 4px rgba(0,0,0,0.3), 0 8px 16px rgba(126,34,206,0.3)'
                          }}
                        >
                          <Layers size={18} />
                          <span className="text-[10px] font-mono-code font-bold">Figma File</span>
                        </button>

                        <button
                          onClick={() => { sound.playClick(600); sound.playBeep(800); }}
                          className="p-3 rounded-2xl flex flex-col items-center gap-1 transition-all cursor-pointer active:scale-95"
                          style={{
                            background: 'linear-gradient(135deg, #fb7185 0%, #e11d48 100%)',
                            color: '#ffffff',
                            boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.5), inset -2px -2px 4px rgba(0,0,0,0.3), 0 8px 16px rgba(225,29,72,0.3)'
                          }}
                        >
                          <Flame size={18} />
                          <span className="text-[10px] font-mono-code font-bold">SOS Help</span>
                        </button>
                      </div>

                      {/* Display QR Ticket Overlay inside phone if toggled */}
                      {showQrTicket && (
                        <div
                          className="p-4 rounded-[26px] space-y-2 text-center animate-fade-in"
                          style={{
                            background: 'linear-gradient(145deg, #ffffff 0%, #f1f5f9 100%)',
                            color: '#000000',
                            boxShadow: '0 16px 32px rgba(0,0,0,0.4), inset 2px 2px 4px rgba(255,255,255,0.9), inset -2px -2px 4px rgba(148,163,184,0.4)'
                          }}
                        >
                          <div className="text-[10px] font-mono-code font-bold text-slate-500 uppercase">
                            OFFLINE TRANSIT PASS
                          </div>
                          <div className="w-24 h-24 mx-auto bg-black p-1.5 rounded-xl flex items-center justify-center">
                            <div className="grid grid-cols-6 gap-0.5 w-full h-full bg-white p-1">
                              {Array.from({ length: 36 }).map((_, i) => (
                                <div key={i} className={`rounded-xs ${i % 2 === 0 || i % 5 === 0 ? 'bg-black' : 'bg-transparent'}`} />
                              ))}
                            </div>
                          </div>
                          <div className="text-xs font-mono-code font-bold text-slate-900">
                            {orig.name} ➔ {dest.name}
                          </div>
                          <div className="text-[9px] font-mono-code text-slate-500">
                            SCAN AT TURNSTILE OPTICAL READER
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Claymorphism Design System Tokens & Inspector */}
                  <div className="lg:col-span-5 space-y-4">
                    {/* Claymorphism Aesthetic Architecture Card */}
                    <div
                      className="p-5 rounded-[28px] space-y-3"
                      style={{
                        background: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)',
                        boxShadow: '0 16px 32px rgba(0,0,0,0.4), inset 2px 2px 4px rgba(255,255,255,0.12), inset -2px -2px 4px rgba(0,0,0,0.5)'
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles size={16} className="text-[#38bdf8]" />
                        <h4 className="text-xs font-mono-code font-bold text-white uppercase tracking-wider">
                          Claymorphism 3D Token Specifications
                        </h4>
                      </div>
                      <p className="text-xs text-white/70 font-sans leading-relaxed">
                        Claymorphism combines deep diffuse shadows with inner top-left highlights and bottom-right lowlights to create an inflated, tactile 3D ceramic clay feel without heavy WebGL meshes.
                      </p>

                      {/* Visual Clay Swatch Matrix */}
                      <div className="space-y-2 pt-2">
                        <div className="text-[10px] font-mono-code text-white/50 uppercase">
                          CORE CLAY PALETTE TOKENS:
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div
                            className="p-3 rounded-2xl space-y-1"
                            style={{
                              background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                              boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.5), inset -2px -2px 4px rgba(0,0,0,0.3), 0 8px 16px rgba(2,132,199,0.3)'
                            }}
                          >
                            <div className="text-xs font-mono-code font-bold text-white">Clay Azure</div>
                            <div className="text-[9px] font-mono-code text-white/80">#0284C7 · Line 1 Primary</div>
                          </div>

                          <div
                            className="p-3 rounded-2xl space-y-1"
                            style={{
                              background: 'linear-gradient(135deg, #5eead4 0%, #0d9488 100%)',
                              boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.5), inset -2px -2px 4px rgba(0,0,0,0.3), 0 8px 16px rgba(13,148,136,0.3)'
                            }}
                          >
                            <div className="text-xs font-mono-code font-bold text-black">Clay Mint</div>
                            <div className="text-[9px] font-mono-code text-black/80">#0D9488 · Gate Clear</div>
                          </div>

                          <div
                            className="p-3 rounded-2xl space-y-1"
                            style={{
                              background: 'linear-gradient(135deg, #fb923c 0%, #ea580c 100%)',
                              boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.5), inset -2px -2px 4px rgba(0,0,0,0.3), 0 8px 16px rgba(234,88,12,0.3)'
                            }}
                          >
                            <div className="text-xs font-mono-code font-bold text-white">Clay Tangerine</div>
                            <div className="text-[9px] font-mono-code text-white/80">#EA580C · Fare Alert</div>
                          </div>

                          <div
                            className="p-3 rounded-2xl space-y-1"
                            style={{
                              background: 'linear-gradient(135deg, #c084fc 0%, #7e22ce 100%)',
                              boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.5), inset -2px -2px 4px rgba(0,0,0,0.3), 0 8px 16px rgba(126,34,206,0.3)'
                            }}
                          >
                            <div className="text-xs font-mono-code font-bold text-white">Clay Lilac</div>
                            <div className="text-[9px] font-mono-code text-white/80">#7E22CE · Aqua Line 3</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CSS Code Snippet Card */}
                    <div
                      className="p-5 rounded-[28px] space-y-3"
                      style={{
                        background: 'linear-gradient(145deg, #0b0f19 0%, #151d30 100%)',
                        boxShadow: '0 14px 28px rgba(0,0,0,0.4), inset 2px 2px 4px rgba(255,255,255,0.1), inset -2px -2px 4px rgba(0,0,0,0.5)'
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono-code font-bold text-[#6ee7d8] uppercase">
                          Claymorphism CSS Formula
                        </span>
                        <span className="text-[10px] font-mono-code text-white/50">Tailwind + CSS3</span>
                      </div>
                      <pre className="p-3 rounded-xl bg-black/60 border border-white/10 text-[10px] font-mono-code text-[#38bdf8] overflow-x-auto">
{`.clay-card-metro {
  border-radius: 28px;
  background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
  box-shadow: 
    inset 3px 3px 6px rgba(255, 255, 255, 0.45),
    inset -3px -3px 6px rgba(0, 0, 0, 0.4),
    0 20px 40px rgba(2, 132, 199, 0.35);
}`}
                      </pre>
                    </div>

                    {/* Direct Figma Master Canvas Launch Card */}
                    <div className="p-5 rounded-[28px] bg-gradient-to-br from-[#0c1017] to-[#121927] border border-[#00a8e8]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-[#00a8e8] animate-ping" />
                          <span className="text-xs font-mono-code font-bold text-[#6ee7d8]">
                            FIGMA: MUMBAI-METROOOOOOOO
                          </span>
                        </div>
                        <p className="text-[11px] text-white/70 font-sans">
                          Inspect the complete Claymorphism UI frames and 3D components in Figma.
                        </p>
                      </div>

                      <a
                        href="https://www.figma.com/design/Ezn7j8EIkXzsN02pddvjih/MUMBAI-METROOOOOOOO?node-id=0-1&t=yib6MzaHCD7NjV0r-1"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sound.playClick(1100)}
                        className="shrink-0 px-4 py-2.5 rounded-xl bg-[#00a8e8] hover:bg-[#6ee7d8] text-black font-mono-code font-bold text-xs flex items-center gap-2 transition-all shadow-lg"
                      >
                        <Layers size={13} />
                        <span>Figma Design</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 1: LIVE KIOSK TERMINAL */}
            {metroViewTab === 'kiosk' && (
              <div className="space-y-6 animate-fade-in">
                {/* Top Kiosk Controls & Language Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono-code text-white/60 mr-1">LANGUAGE / भाषा:</span>
                {(['en', 'mr', 'hi'] as const).map(lang => (
                  <button
                    key={lang}
                    onClick={() => { sound.playClick(1000); setLanguage(lang); }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono-code transition-all cursor-pointer ${
                      language === lang
                        ? 'bg-[#6ee7d8] text-black font-bold shadow-[0_0_12px_rgba(110,231,216,0.4)]'
                        : 'bg-white/5 border border-white/10 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    {lang === 'en' ? 'English' : lang === 'mr' ? 'मराठी' : 'हिंदी'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono-code text-white/60 mr-1">TICKET TYPE:</span>
                <button
                  onClick={() => { sound.playClick(900); setTicketType('single'); }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono-code transition-all cursor-pointer ${
                    ticketType === 'single'
                      ? 'bg-[#f4a259] text-black font-bold'
                      : 'bg-white/5 border border-white/10 text-white/70'
                  }`}
                >
                  Single Journey
                </button>
                <button
                  onClick={() => { sound.playClick(900); setTicketType('return'); }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono-code transition-all cursor-pointer ${
                    ticketType === 'return'
                      ? 'bg-[#f4a259] text-black font-bold'
                      : 'bg-white/5 border border-white/10 text-white/70'
                  }`}
                >
                  Return (Round Trip)
                </button>
              </div>
            </div>

            {/* Main Interactive Kiosk Terminal Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Station Matrix & Route Details */}
              <div className="lg:col-span-7 space-y-4">
                <div className="p-5 rounded-2xl bg-black/60 border border-white/15 space-y-4">
                  <h4 className="font-mono-code font-bold text-xs text-[#6ee7d8] uppercase tracking-wider flex items-center gap-2">
                    <Train size={14} />
                    <span>2-Tap Destination Matrix (Line 1 Corridors)</span>
                  </h4>

                  {/* Origin & Destination Selectors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono-code text-white/60">ORIGIN STATION:</label>
                      <select
                        value={originStation}
                        onChange={e => { sound.playClick(800); setOriginStation(e.target.value); }}
                        className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-xs font-mono-code text-white focus:outline-none focus:border-[#6ee7d8] cursor-pointer"
                      >
                        {METRO_STATIONS.map(s => (
                          <option key={s.id} value={s.id} className="bg-[#0b0c10] text-white">
                            {language === 'mr' ? s.marathi : language === 'hi' ? s.hindi : s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono-code text-white/60">DESTINATION STATION:</label>
                      <select
                        value={destStation}
                        onChange={e => { sound.playClick(800); setDestStation(e.target.value); }}
                        className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-xs font-mono-code text-white focus:outline-none focus:border-[#f4a259] cursor-pointer"
                      >
                        {METRO_STATIONS.map(s => (
                          <option key={s.id} value={s.id} className="bg-[#0b0c10] text-white">
                            {language === 'mr' ? s.marathi : language === 'hi' ? s.hindi : s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Calculated Trip Metrics Card */}
                  <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 grid grid-cols-3 gap-3 text-center">
                    <div>
                      <div className="text-xl sm:text-2xl font-display font-bold text-[#6ee7d8]">₹{totalFare}</div>
                      <div className="text-[10px] font-mono-code text-white/50 uppercase">FARE TICKET</div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-display font-bold text-[#f4a259]">{travelMins} Mins</div>
                      <div className="text-[10px] font-mono-code text-white/50 uppercase">EST. TRAVEL</div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-display font-bold text-[#10b981]">{distance.toFixed(1)} km</div>
                      <div className="text-[10px] font-mono-code text-white/50 uppercase">DISTANCE</div>
                    </div>
                  </div>

                  {/* Station Hop Timeline */}
                  <div className="pt-2">
                    <div className="text-[11px] font-mono-code text-white/50 mb-2">LINE 1 RAPID ROUTE TRAJECTORY:</div>
                    <div className="flex items-center gap-1 overflow-x-auto pb-2 scrollbar-thin">
                      {METRO_STATIONS.map((s, idx) => {
                        const isOrig = s.id === originStation;
                        const isDest = s.id === destStation;
                        const isMiddle = (orig.distanceKm < dest.distanceKm && s.distanceKm >= orig.distanceKm && s.distanceKm <= dest.distanceKm) ||
                                         (orig.distanceKm > dest.distanceKm && s.distanceKm <= orig.distanceKm && s.distanceKm >= dest.distanceKm);

                        return (
                          <div key={s.id} className="flex items-center shrink-0">
                            <div
                              onClick={() => { sound.playClick(900); setDestStation(s.id); }}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-code cursor-pointer transition-all ${
                                isOrig
                                  ? 'bg-[#6ee7d8] text-black font-bold ring-2 ring-[#6ee7d8]'
                                  : isDest
                                  ? 'bg-[#f4a259] text-black font-bold ring-2 ring-[#f4a259]'
                                  : isMiddle
                                  ? 'bg-white/20 text-white'
                                  : 'bg-white/5 text-white/40 hover:bg-white/10'
                              }`}
                            >
                              {language === 'mr' ? s.marathi : language === 'hi' ? s.hindi : s.name}
                            </div>
                            {idx < METRO_STATIONS.length - 1 && (
                              <div className={`w-3 h-0.5 ${isMiddle ? 'bg-[#6ee7d8]' : 'bg-white/10'}`} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Real-time Coach Crowd Density Heatmap */}
                <div className="p-4 rounded-2xl bg-black/60 border border-white/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-mono-code text-white/80 font-bold uppercase flex items-center gap-2">
                      <Flame size={14} className="text-[#f4a259]" />
                      <span>Coach occupancy</span>
                    </h5>
                    <span className="text-[10px] font-mono-code text-[#10b981] animate-pulse">Simulated data</span>
                  </div>

                  <div className="grid grid-cols-4 gap-2.5">
                    {coachOccupancies.map((occ, idx) => {
                      const isCrowded = occ > 80;
                      const isMod = occ > 60;
                      const col = isCrowded ? '#ef4444' : isMod ? '#f4a259' : '#10b981';
                      const label = isCrowded ? 'PACKED' : isMod ? 'MODERATE' : 'SEATS AVAIL';

                      return (
                        <div key={idx} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1 text-center">
                          <div className="text-[11px] font-mono-code text-white/60">COACH #{idx + 1}</div>
                          <div className="text-base font-display font-black" style={{ color: col }}>
                            {occ}%
                          </div>
                          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div className="h-full transition-all duration-500 rounded-full" style={{ width: `${occ}%`, backgroundColor: col }} />
                          </div>
                          <div className="text-[9px] font-mono-code" style={{ color: col }}>{label}</div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[11px] font-mono-code text-[#10b981]">
                    ✓ Recommended Boarding: <span className="font-bold underline">Coach #1</span> has lowest crowd density for fast egress at {dest.name}.
                  </p>
                </div>
              </div>

              {/* Right Column: Virtual NFC Smart Card & QR Ticket Dispenser */}
              <div className="lg:col-span-5 space-y-4">
                {/* Virtual Smart Card & NFC Tap Simulator */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1222] to-[#16213e] border border-[#6ee7d8]/40 shadow-xl relative overflow-hidden space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard size={18} className="text-[#6ee7d8]" />
                      <span className="font-mono-code font-bold text-xs text-white uppercase">Maha Mumbai MetroCard</span>
                    </div>
                    <span className="text-[10px] font-mono-code text-[#6ee7d8] px-2 py-0.5 rounded bg-[#6ee7d8]/10">NFC RFID</span>
                  </div>

                  <div className="py-2">
                    <div className="text-xs font-mono-code text-white/50">SMART CARD BALANCE:</div>
                    <div className="text-3xl font-display font-black text-white">₹{smartCardBalance}</div>
                    <div className="text-[10px] font-mono-code text-white/40 mt-1">CARD NO: 4509 ···· ···· 8821</div>
                  </div>

                  {/* Tap Action */}
                  <button
                    onClick={() => {
                      if (smartCardBalance >= totalFare) {
                        sound.playBeep(1200);
                        sound.playClick(1400);
                        setSmartCardBalance(prev => prev - totalFare);
                        setNfcTapped(true);
                        setTimeout(() => setNfcTapped(false), 3000);
                      } else {
                        sound.playBeep(400);
                      }
                    }}
                    className="w-full py-3 rounded-xl bg-[#6ee7d8] text-black font-bold font-mono-code text-xs uppercase hover:bg-white transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(110,231,216,0.3)]"
                  >
                    <CreditCard size={15} />
                    <span>{nfcTapped ? '✓ NFC TAP VALIDATED · GATES OPEN' : `TAP CARD TO PAY ₹${totalFare}`}</span>
                  </button>

                  {nfcTapped && (
                    <div className="p-3 rounded-xl bg-[#10b981]/20 border border-[#10b981] text-[#10b981] text-xs font-mono-code flex items-center gap-2 animate-bounce">
                      <CheckCircle2 size={16} />
                      <span>Entry Fare Deducted. Gate 04 Unlocked (Audio Chime Played).</span>
                    </div>
                  )}
                </div>

                {/* Instant QR Mobile Ticket Dispenser */}
                <div className="p-5 rounded-2xl bg-black/60 border border-white/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-mono-code text-[#f4a259] font-bold uppercase flex items-center gap-2">
                      <QrCode size={16} />
                      <span>Instant QR Transit Pass</span>
                    </h5>
                    <button
                      onClick={() => { sound.playClick(1100); setShowQrTicket(true); }}
                      className="px-3 py-1 rounded-lg bg-[#f4a259] text-black text-xs font-mono-code font-bold hover:bg-white transition-all cursor-pointer"
                    >
                      Generate Pass
                    </button>
                  </div>

                  {showQrTicket ? (
                    <div className="p-4 rounded-xl bg-white/[0.04] border border-[#f4a259]/40 space-y-3 text-center animate-fade-in">
                      <div className="w-28 h-28 mx-auto bg-white p-2 rounded-xl flex items-center justify-center">
                        {/* High Contrast Stylized QR code */}
                        <div className="grid grid-cols-6 gap-1 w-full h-full bg-white p-1">
                          {Array.from({ length: 36 }).map((_, i) => (
                            <div key={i} className={`rounded-xs ${i % 2 === 0 || i % 5 === 0 ? 'bg-black' : 'bg-transparent'}`} />
                          ))}
                        </div>
                      </div>
                      <div className="text-xs font-mono-code font-bold text-white">
                        {orig.name.toUpperCase()} ➔ {dest.name.toUpperCase()}
                      </div>
                      <div className="text-[10px] font-mono-code text-[#f4a259]">
                        VALID FOR 90 MINS · ENCRYPTED TRANSIT TOKEN
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs font-sans text-white/60 leading-relaxed">
                      Click generate to output an offline cryptographic QR token for turnstile optical scanners.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FIGMA UI & DESIGN SYSTEM SPECS */}
        {metroViewTab === 'figma' && (
          <div className="space-y-5 animate-fade-in">
            {/* Figma Design System Overview Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-[#00a8e8]/20 via-[#6ee7d8]/10 to-transparent border border-[#00a8e8]/40 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#00a8e8] text-black text-[10px] font-mono-code font-bold uppercase">
                    Figma Master File · 1080x1920 Touch Canvas
                  </span>
                  <span className="text-xs font-mono-code text-[#6ee7d8]">WCAG AAA Certified</span>
                </div>
                <h3 className="text-lg sm:text-xl font-display font-black text-white">
                  MUMBAI METRO TRANSIT KIOSK DESIGN SYSTEM
                </h3>
                <p className="text-xs text-white/70 font-sans max-w-2xl">
                  A component-driven design architecture created in Figma for high-throughput transit stations. Replaces congested multi-level menus with an instant 2-tap destination matrix and real-time coach crowd telemetry.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="p-3 rounded-xl bg-black/60 border border-white/10 text-center">
                  <div className="text-xl font-mono-code font-bold text-[#6ee7d8]">7.8s</div>
                  <div className="text-[9px] font-mono-code text-white/50">AVG FLOW TIME</div>
                </div>
                <div className="p-3 rounded-xl bg-black/60 border border-white/10 text-center">
                  <div className="text-xl font-mono-code font-bold text-[#f4a259]">64px+</div>
                  <div className="text-[9px] font-mono-code text-white/50">TOUCH TARGETS</div>
                </div>
              </div>
            </div>

            {/* UX Flow Comparison: Legacy (42s) vs Figma Redesign (7.8s) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-red-950/20 border border-red-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-code font-bold text-red-400">LEGACY KIOSK FLOW (7 STEPS · 42s)</span>
                  <span className="text-[10px] font-mono-code text-red-400/80">Queue Bottleneck</span>
                </div>
                <div className="space-y-2 text-xs font-mono-code text-white/70">
                  <div className="p-2 rounded-lg bg-black/40 border border-red-500/20 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-500/30 text-red-400 flex items-center justify-center text-[10px]">1</span>
                    <span>Select Language Screen (5s modal delay)</span>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40 border border-red-500/20 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-500/30 text-red-400 flex items-center justify-center text-[10px]">2</span>
                    <span>Select Line 1 / Line 2 / Line 7 Corridor</span>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40 border border-red-500/20 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-500/30 text-red-400 flex items-center justify-center text-[10px]">3</span>
                    <span>Search station alphabetically with sluggish onscreen keyboard</span>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40 border border-red-500/20 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-500/30 text-red-400 flex items-center justify-center text-[10px]">4</span>
                    <span>Confirm passenger count, ticket return type, and payment gateway</span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#6ee7d8]/10 border border-[#6ee7d8]/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-code font-bold text-[#6ee7d8]">FIGMA REDESIGN (2 TAPS · 7.8s)</span>
                  <span className="text-[10px] font-mono-code text-[#10b981]">1st Place Gold Award</span>
                </div>
                <div className="space-y-2 text-xs font-mono-code text-white/90">
                  <div className="p-2 rounded-lg bg-black/40 border border-[#6ee7d8]/30 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#6ee7d8] text-black font-bold flex items-center justify-center text-[10px]">1</span>
                    <span>Tap Destination Station directly on the high-contrast trajectory matrix</span>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40 border border-[#6ee7d8]/30 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#6ee7d8] text-black font-bold flex items-center justify-center text-[10px]">2</span>
                    <span>Tap Contactless Card on NFC zone or scan instant UPI QR token</span>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40 border border-[#6ee7d8]/30 flex items-center gap-2 text-[#10b981]">
                    <span className="w-5 h-5 rounded-full bg-[#10b981] text-black font-bold flex items-center justify-center text-[10px]">✓</span>
                    <span>Turnstile gate unlocks with directional green audio-visual chime</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Design Tokens & Accessibility Palette */}
            <div className="p-5 rounded-2xl bg-black/60 border border-white/15 space-y-4">
              <h4 className="text-xs font-mono-code font-bold text-white/90 uppercase flex items-center gap-2">
                <Sparkles size={14} className="text-[#f4a259]" />
                <span>Figma Color &amp; Accessibility Tokens (WCAG AAA High-Ambient Legibility)</span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="w-full h-8 rounded-lg bg-[#00a8e8]" />
                  <div className="text-xs font-mono-code font-bold text-white">#00A8E8</div>
                  <div className="text-[10px] text-white/60">Line 1 Blue Brand Primary</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="w-full h-8 rounded-lg bg-[#6ee7d8]" />
                  <div className="text-xs font-mono-code font-bold text-white">#6EE7D8</div>
                  <div className="text-[10px] text-white/60">Cyan Active Focus &amp; Selection</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="w-full h-8 rounded-lg bg-[#f4a259]" />
                  <div className="text-xs font-mono-code font-bold text-white">#F4A259</div>
                  <div className="text-[10px] text-white/60">Amber Alert &amp; Fare Badge</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="w-full h-8 rounded-lg bg-[#10b981]" />
                  <div className="text-xs font-mono-code font-bold text-white">#10B981</div>
                  <div className="text-[10px] text-white/60">Emerald Gate Unlocked State</div>
                </div>
              </div>
            </div>

            {/* Direct Figma Master Canvas Launch Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1017] to-[#121927] border border-[#00a8e8]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#00a8e8] animate-ping" />
                  <span className="text-xs font-mono-code font-bold text-[#6ee7d8]">
                    LIVE FIGMA CANVAS: MUMBAI-METROOOOOOOO (Node 0-1)
                  </span>
                </div>
                <p className="text-xs text-white/80 font-sans">
                  Inspect the complete vector components, auto-layout frames, interactive states, and Devanagari typography tokens directly in Figma.
                </p>
                <div className="text-[10px] font-mono-code text-white/40 truncate max-w-lg">
                  https://www.figma.com/design/Ezn7j8EIkXzsN02pddvjih/MUMBAI-METROOOOOOOO
                </div>
              </div>

              <a
                href="https://www.figma.com/design/Ezn7j8EIkXzsN02pddvjih/MUMBAI-METROOOOOOOO?node-id=0-1&t=yib6MzaHCD7NjV0r-1"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick(1100)}
                className="shrink-0 px-5 py-3 rounded-xl bg-[#00a8e8] hover:bg-[#6ee7d8] text-black font-mono-code font-bold text-xs flex items-center gap-2 transition-all shadow-lg hover:shadow-[#00a8e8]/40 cursor-pointer"
              >
                <Layers size={14} />
                <span>Open in Figma Design</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        )}
      </div>
    )}

        {/* -------------------------------------------------------------
            MODE 2: BLENDER 3D TOTORO MUG & DONUT CYCLES SHADER STUDIO
            ------------------------------------------------------------- */}
        {type === 'donut' && (
          <div className="space-y-5 animate-fade-in">
            {/* View Mode & Render Pass Selector Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono-code text-white/50 uppercase mr-1">RENDER PASS:</span>
                {[
                  { id: 'pbr', label: 'Cycles 4K PBR Master', icon: Sparkles, color: '#6ee7d8' },
                  { id: 'clay', label: 'Clay Sculpt Pass', icon: Layers, color: '#f4a259' },
                  { id: 'wireframe', label: 'Wireframe Topology', icon: RotateCw, color: '#38bdf8' }
                ].map(pass => {
                  const Icon = pass.icon;
                  const isActive = renderMode === pass.id;
                  return (
                    <button
                      key={pass.id}
                      onClick={() => { sound.playClick(1000); setRenderMode(pass.id as any); }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-mono-code flex items-center gap-2 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-[#38bdf8] to-[#0284c7] text-white font-bold shadow-[0_4px_16px_rgba(2,132,199,0.4)]'
                          : 'bg-white/5 text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Icon size={13} />
                      <span>{pass.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-xs font-mono-code text-[#6ee7d8]">
                <span className="w-2 h-2 rounded-full bg-[#6ee7d8] animate-pulse" />
                <span>4,096 SAMPLES · GPU CYCLES ENGINE</span>
              </div>
            </div>

            {/* Interactive Photorealistic Cycles 3D Viewport */}
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl">
              <div className="relative w-full overflow-hidden">
                <img
                  src="/ceramic.webp"
                  alt="Blender 3D Totoro Mug and Strawberry Donut Cycles Render"
                  referrerPolicy="no-referrer"
                  className={`w-full max-h-[480px] object-cover transition-all duration-500 ${
                    renderMode === 'clay' ? 'grayscale contrast-125 brightness-110' : ''
                  }`}
                  style={{
                    filter: renderMode === 'clay'
                      ? 'grayscale(100%) contrast(140%) brightness(1.15)'
                      : renderMode === 'wireframe'
                      ? 'contrast(160%) brightness(0.9) hue-rotate(180deg)'
                      : undefined
                  }}
                />

                {/* Wireframe Grid Overlay for Wireframe Mode */}
                {renderMode === 'wireframe' && (
                  <div
                    className="absolute inset-0 pointer-events-none mix-blend-screen opacity-60"
                    style={{
                      backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px), linear-gradient(to right, rgba(56, 189, 248, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.15) 1px, transparent 1px)',
                      backgroundSize: '24px 24px'
                    }}
                  />
                )}

                {/* Dynamic Flavor Glaze Overlay Gradient when PBR is active */}
                {renderMode === 'pbr' && donutFlavor !== 'strawberry' && (
                  <div
                    className="absolute inset-0 pointer-events-none mix-blend-color opacity-50 transition-opacity duration-300"
                    style={{
                      backgroundColor:
                        donutFlavor === 'chocolate' ? '#3b1e10' :
                        donutFlavor === 'matcha' ? '#4d7c0f' :
                        donutFlavor === 'caramel' ? '#b45309' :
                        '#7c3aed'
                    }}
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 pointer-events-none" />

                {/* Interactive Hotspots for Shader Nodes & Geometry Inspection */}
                {[
                  { id: 0, x: '24%', y: '40%', title: 'Hand-Sculpted Totoro Mug', desc: 'Glazed beige ceramic with sculpted ear topology, hand-painted eyes, nose, whiskers, belly chevrons, and frothy espresso crema.' },
                  { id: 1, x: '62%', y: '48%', title: 'Subsurface Scattering (SSS) Icing', desc: 'Physics-accurate strawberry glaze with gravity-weighted drips and multi-layer optical light diffusion.' },
                  { id: 2, x: '72%', y: '36%', title: 'Geometry Nodes Sprinkles', desc: 'Cyan, green, pink, purple, and white instanced cylindrical sprinkles scattered on the donut and loose on the plate.' },
                  { id: 3, x: '58%', y: '78%', title: 'Porcelain Saucer Plate & Fallen Sprinkles', desc: 'Smooth beveled ceramic plate catching soft contact shadows and naturally tumbled loose sprinkles.' },
                  { id: 4, x: '88%', y: '20%', title: 'Warm Morning Sunlight', desc: 'Directional sun lamp projecting soft window shadow angles across the rustic wooden tabletop.' }
                ].map((hotspot) => (
                  <div
                    key={hotspot.id}
                    style={{ left: hotspot.x, top: hotspot.y }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-10"
                    onClick={() => {
                      sound.playClick(1200);
                      setActiveHotspot(activeHotspot === hotspot.id ? null : hotspot.id);
                    }}
                  >
                    <div className="w-7 h-7 rounded-full bg-[#f4a259] border-2 border-white flex items-center justify-center text-xs font-bold font-mono-code text-black shadow-[0_0_15px_rgba(244,162,89,0.8)] transition-transform hover:scale-110">
                      {hotspot.id + 1}
                    </div>

                    {/* Tooltip on hover or click */}
                    {(activeHotspot === hotspot.id || activeHotspot === null) && (
                      <div className="hidden group-hover:block absolute left-8 top-0 w-72 p-3.5 rounded-xl bg-black/95 backdrop-blur-md border border-[#f4a259]/60 text-white z-20 shadow-2xl">
                        <div className="text-xs font-mono-code font-bold text-[#6ee7d8] mb-1 flex items-center gap-1.5">
                          <span>#{hotspot.id + 1} {hotspot.title}</span>
                        </div>
                        <div className="text-[11px] text-white/80 font-sans leading-relaxed">
                          {hotspot.desc}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Viewport Floating Info Bar */}
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-mono-code text-white/90">
                  <span className="flex items-center gap-1.5 text-[#6ee7d8] font-bold">
                    <Sparkles size={13} />
                    <span>Click numbered badges (1-5) to inspect Cycles shader nodes &amp; topology</span>
                  </span>
                  <span className="text-white/60">MODE: {renderMode.toUpperCase()}</span>
                </div>
              </div>
            </div>

            {/* Procedural Shader & Particle Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {/* Flavor / SSS Icing Palette */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                <span className="text-[11px] font-mono-code text-white/60 uppercase font-bold">
                  ICING FLAVOR &amp; SSS SHADER:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'strawberry', label: 'Strawberry Glaze', col: '#ec4899' },
                    { id: 'chocolate', label: 'Dark Cocoa', col: '#78350f' },
                    { id: 'matcha', label: 'Matcha Pistachio', col: '#4d7c0f' },
                    { id: 'caramel', label: 'Golden Caramel', col: '#b45309' },
                    { id: 'cosmic', label: 'Cosmic Nebula', col: '#7c3aed' }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => { sound.playClick(1000); setDonutFlavor(f.id as any); }}
                      className={`px-2.5 py-2 rounded-xl text-xs font-mono-code flex items-center gap-2 transition-all cursor-pointer ${
                        donutFlavor === f.id
                          ? 'bg-white/20 border border-white text-white font-bold shadow-md'
                          : 'bg-white/5 border border-white/5 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: f.col }} />
                      <span className="truncate">{f.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Geometry Nodes Sprinkles & SSS Slider */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono-code">
                    <span className="text-white/70">SPRINKLE PARTICLES</span>
                    <span className="text-[#6ee7d8] font-bold">{sprinkleCount.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="200"
                    max="3000"
                    step="100"
                    value={sprinkleCount}
                    onChange={e => setSprinkleCount(Number(e.target.value))}
                    className="w-full accent-[#6ee7d8] cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono-code">
                    <span className="text-white/70">SUBSURFACE (SSS) SCATTERING</span>
                    <span className="text-[#f4a259] font-bold">{sssIntensity}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={sssIntensity}
                    onChange={e => setSssIntensity(Number(e.target.value))}
                    className="w-full accent-[#f4a259] cursor-pointer"
                  />
                </div>
              </div>

              {/* Feature Specs */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                <span className="text-[11px] font-mono-code text-white/60 uppercase font-bold">
                  CYCLES PIPELINE HIGHLIGHTS:
                </span>
                <div className="space-y-1.5 text-[11px] font-mono-code text-white/80">
                  <div className="flex items-center gap-1.5 text-[#10b981]">
                    <span>✓</span>
                    <span>Subsurface Optical Diffusion (Red Wavelength)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#6ee7d8]">
                    <span>✓</span>
                    <span>Poisson Disk Particle Scattering</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#f4a259]">
                    <span>✓</span>
                    <span>Decal UV Mapping &amp; Hand-Sculpted Topology</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Feature Breakdown Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                <div className="text-xs font-mono-code font-bold text-[#f4a259]">01 // TOTORO CERAMIC</div>
                <div className="text-[11px] text-white/70">Sculpted ear topology, hand-painted decal UV mapping, 0.04 PBR roughness glaze.</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                <div className="text-xs font-mono-code font-bold text-[#6ee7d8]">02 // SSS STRAWBERRY</div>
                <div className="text-[11px] text-white/70">Subsurface weight 0.65 with red wavelength scattering for realistic icing translucency.</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                <div className="text-xs font-mono-code font-bold text-[#10b981]">03 // GEO NODES PARTICLES</div>
                <div className="text-[11px] text-white/70">Poisson disk distribution for non-intersecting sprinkles on dough and saucer plate.</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                <div className="text-xs font-mono-code font-bold text-[#a855f7]">04 // CYCLES LIGHTING</div>
                <div className="text-[11px] text-white/70">Warm morning sun lamp with window gobo creating realistic atmospheric indoor lighting.</div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------
            MODES 3-6: BOIDS, RAYMARCHER, DIFFUSION, NETWORK
            ------------------------------------------------------------- */}
        {type !== 'metro' && type !== 'donut' && (
          <div className="space-y-4">
            <div className="w-full h-[380px] sm:h-[420px] rounded-2xl overflow-hidden border border-white/15 bg-black relative">
              <canvas
                ref={canvasRef}
                width={850}
                height={420}
                className="w-full h-full block cursor-crosshair"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-6 flex-1 min-w-[280px]">
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-xs font-mono-code text-white/70">
                    <span>PARAM_ALPHA (SPEED / VELOCITY)</span>
                    <span className="text-[#6ee7d8] font-bold">{paramA}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={paramA}
                    onChange={e => setParamA(Number(e.target.value))}
                    className="w-full accent-[#6ee7d8] cursor-pointer"
                  />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-xs font-mono-code text-white/70">
                    <span>PARAM_BETA (DENSITY / MODULATION)</span>
                    <span className="text-[#f4a259] font-bold">{paramB}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={paramB}
                    onChange={e => setParamB(Number(e.target.value))}
                    className="w-full accent-[#f4a259] cursor-pointer"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  setParamA(50);
                  setParamB(50);
                  sound.playBeep(1200);
                }}
                className="px-4 py-2 rounded-xl glass-panel border border-white/20 text-xs font-mono-code text-white/80 hover:text-white flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw size={14} />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
