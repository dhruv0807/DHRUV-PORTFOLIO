import {BIO_DATA} from '../../data/portfolioData';
import * as THREE from 'three';

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function texFromCanvas(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  t.generateMipmaps=false;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

function smooth01(t: number, a: number, b: number): number {
  return THREE.MathUtils.smoothstep(t, a, b);
}

function trapezoid(t: number, a: number, b: number, c: number, d: number): number {
  return smooth01(t, a, b) * (1 - smooth01(t, c, d));
}

export class ScreenRenderers {
  // Main Screen Canvas
  public scrCanvas = makeCanvas(1024, 576);
  public scrCtx = this.scrCanvas.getContext('2d')!;
  public scrTex = texFromCanvas(this.scrCanvas);

  // Side Monitor Canvas
  public sideCanvas = makeCanvas(512, 840);
  public sideCtx = this.sideCanvas.getContext('2d')!;
  public sideTex = texFromCanvas(this.sideCanvas);

  // Laptop Canvas
  public lapCanvas = makeCanvas(512, 360);
  public lapCtx = this.lapCanvas.getContext('2d')!;
  public lapTex = texFromCanvas(this.lapCanvas);

  // Wall Art Canvas (Dynamic)
  public artCanvas = makeCanvas(600, 800);
  public artCtx = this.artCanvas.getContext('2d')!;
  public artTex = texFromCanvas(this.artCanvas);
  public currentArtMode = 0; // 0, 1, 2, 3

  public cycleArtMode() {
    this.currentArtMode = (this.currentArtMode + 1) % 4;
  }

  public renderMainScreen(t: number, time: number, activeProjectId?: string) {
    const w = this.scrCanvas.width;
    const h = this.scrCanvas.height;
    const ctx = this.scrCtx;

    ctx.fillStyle = '#06070a';
    ctx.fillRect(0, 0, w, h);

    // Subtle CRT scanlines
    ctx.fillStyle = 'rgba(255, 255, 255, 0.018)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }

    // Top System Bar
    ctx.fillStyle = '#0c0f18';
    ctx.fillRect(0, 0, w, 38);
    ctx.fillStyle = '#6ee7d8';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillText('DHRUV OS  /  WORKSPACE', 20, 24);

    // Live Clock & Status
    const now = new Date();
    const timeStr = now.toTimeString().substring(0, 8) + '.' + Math.floor(now.getMilliseconds() / 100);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillText(`SYS_TIME: ${timeStr}`, w - 210, 24);

    // Blinking status indicator
    const blink = Math.sin(time * 6) > 0;
    ctx.fillStyle = blink ? '#10b981' : '#047857';
    ctx.beginPath();
    ctx.arc(w - 230, 20, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Render based on scroll position or active project
    if (t < 0.12) {
      // A small transit illustration ties the home screen to the kiosk.
      ctx.fillStyle='#0d272e';
      ctx.fillRect(0,38,w,h-38);
      ctx.fillStyle='#f4a259';
      ctx.beginPath();ctx.arc(768,252,141,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#143a40';
      for(let i=0;i<46;i++){
        const height=40+Math.sin(i*2.79)*22+(i%5===0?42:0);
        ctx.fillRect(i*23,382-height,23,height);
      }
      ctx.fillStyle='#e1f7ea';
      ctx.font='600 84px "Outfit",sans-serif';
      ctx.fillText('Mumbai',54,161);
      ctx.font='500 31px "JetBrains Mono",monospace';
      ctx.fillStyle='#78dacb';
      ctx.fillText('01  /  Metro',57,219);
      ctx.fillStyle='#07191e';
      ctx.fillRect(0,380,w,21);
      for(let i=0;i<5;i++)ctx.fillRect(48+220*i,401,26,175);
      const x=75+Math.sin(time*.55)*57;
      for(let car=0;car<4;car++){
        const left=x+car*216;
        ctx.fillStyle='#f1eee0';
        ctx.beginPath();ctx.roundRect(left,318,210,59,car===3?[6,46,6,6]:6);ctx.fill();
        ctx.fillStyle='#237d99';ctx.fillRect(left,358,208,10);
        ctx.fillStyle='#0d272e';
        for(let j=0;j<6;j++)ctx.fillRect(left+9+j*30,328,23,21);
        for(let j=0;j<2;j++)ctx.fillRect(left+34+j*120,325,4,51);
      }
      ctx.fillStyle='#bdf3ea';
      ctx.fillRect(45,460,470,70);
      ctx.fillStyle='#07191e';ctx.font='600 29px "JetBrains Mono",monospace';
      ctx.fillText('Open ticket kiosk  →',73,505);
    } else if (t < 0.28) {
      // Identity & Overview
      const alpha = trapezoid(t, 0.12, 0.16, 0.24, 0.28);
      ctx.globalAlpha = alpha;

      ctx.fillStyle = 'rgba(110, 231, 216, 0.15)';
      ctx.fillRect(60, 68, 200, 28);
      ctx.fillStyle = '#6ee7d8';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText('CREATIVE ENGINEER', 74, 87);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 52px "Syne", "Outfit", sans-serif';
      ctx.fillText('DHRUV RAJPUT', 60, 160);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = '18px "Outfit", sans-serif';
      ctx.fillText('Bridging Artificial Intelligence, Real-Time 3D & High-Performance Systems.', 60, 208);

      // 3 Matrix Stats Blocks
      const stats = [
        { label: 'CORE DISCIPLINE', val: 'AI/ML + 3D Shaders', icon: '⚡' },
        { label: 'PERFORMANCE FOCUS', val: 'WebGL and Web Audio', icon: '🚀' },
        { label: 'AVAILABILITY', val: 'Select Contracts & Roles', icon: '🟢' }
      ];

      stats.forEach((st, idx) => {
        const bx = 60 + idx * 296;
        ctx.fillStyle = '#0f121d';
        ctx.fillRect(bx, 260, 280, 110);
        ctx.strokeStyle = 'rgba(110, 231, 216, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, 260, 280, 110);

        ctx.fillStyle = '#f4a259';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText(st.label, bx + 18, 292);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px "JetBrains Mono", monospace';
        ctx.fillText(st.val, bx + 18, 330);
      });

      ctx.fillStyle = '#6ee7d8';
      ctx.font = '13px "JetBrains Mono", monospace';
      ctx.fillText('↓ SCROLL DOWN TO EXPLORE FEATURED WORKS & SHADER ARTIFACTS', 60, 440);
      ctx.globalAlpha = 1.0;
    } else if (t < 0.46) {
      // Work 01: Mumbai Metro UI/UX Redesign (Hackathon Winner)
      const alpha = trapezoid(t, 0.28, 0.32, 0.42, 0.46);
      ctx.globalAlpha = alpha;

      ctx.fillStyle = '#6ee7d8';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText('CASE STUDY 01 // HACKATHON WINNER · TRANSIT UX', 60, 75);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 38px "Syne", sans-serif';
      ctx.fillText('MUMBAI METRO UI/UX', 60, 122);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.font = '15px "Outfit", sans-serif';
      ctx.fillText('End-to-end multimodal transit kiosk, real-time coach crowd telemetry & 8s ticketing.', 60, 158);

      // Interactive Transit Route & Coach Crowd Visualizer
      ctx.fillStyle = '#0a0d14';
      ctx.fillRect(60, 185, 490, 255);
      ctx.strokeStyle = 'rgba(110, 231, 216, 0.5)';
      ctx.strokeRect(60, 185, 490, 255);

      // Line 1 Corridors: Versova -> DN Nagar -> Andheri -> Airport Rd -> Ghatkopar
      const stations = ['Versova', 'DN Nagar', 'Andheri', 'Marol Naka', 'Ghatkopar'];
      ctx.strokeStyle = '#00a8e8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(90, 235);
      ctx.lineTo(510, 235);
      ctx.stroke();

      // Station nodes with animated train marker
      const trainProgress = (time * 0.2) % 1;
      const trainX = 90 + trainProgress * 420;

      stations.forEach((st, i) => {
        const sx = 90 + i * 105;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, 235, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#06070a';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = i === 2 ? '#f4a259' : '#6ee7d8';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText(st, sx - 24, 258);
      });

      // Moving Train Car on line
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(trainX, 235, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      ctx.fillText('TRAIN', trainX - 12, 220);

      // Coach Crowd Density Live Bars (Coach 1 - 4)
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText('LIVE COACH CROWD DENSITY HEATMAP (LINE 1):', 85, 290);

      const coaches = [
        { name: 'C1', pct: 45 + Math.sin(time * 2) * 10, col: '#10b981', status: 'SEATS AVAIL' },
        { name: 'C2', pct: 88 + Math.cos(time * 1.5) * 6, col: '#ef4444', status: 'CRITICAL' },
        { name: 'C3', pct: 64 + Math.sin(time * 3) * 8, col: '#f4a259', status: 'MODERATE' },
        { name: 'C4', pct: 92 + Math.sin(time) * 4, col: '#ef4444', status: 'PACKED' }
      ];

      coaches.forEach((c, i) => {
        const cx = 85 + i * 110;
        ctx.fillStyle = '#131824';
        ctx.fillRect(cx, 310, 95, 45);
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.strokeRect(cx, 310, 95, 45);

        ctx.fillStyle = c.col;
        ctx.fillRect(cx + 4, 314, (c.pct / 100) * 87, 8);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText(`${c.name}: ${Math.round(c.pct)}%`, cx + 8, 340);

        ctx.fillStyle = c.col;
        ctx.font = '8px "JetBrains Mono", monospace';
        ctx.fillText(c.status, cx + 8, 350);
      });

      // Quick telemetry badges
      ctx.fillStyle = 'rgba(110, 231, 216, 0.15)';
      ctx.fillRect(85, 375, 440, 50);
      ctx.strokeStyle = 'rgba(110, 231, 216, 0.4)';
      ctx.strokeRect(85, 375, 440, 50);
      ctx.fillStyle = '#6ee7d8';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillText('KIOSK SPEED: 7.8s PER TICKET (81% FASTER) · WCAG AAA BILINGUAL', 95, 396);
      ctx.fillText('NFC SMART-CARD SIMULATOR & OFFLINE QR TOKEN CACHE ACTIVE', 95, 414);

      // Specs badge
      const specs = [
        'STACK: React 18 / TypeScript / Tailwind',
        'AWARD: 1st Place Gold (Hackathon)',
        'ACCESSIBILITY: WCAG AAA Tri-Lingual',
        'ROUTING: Dynamic Dijkstra Graph'
      ];
      ctx.fillStyle = '#6ee7d8';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      specs.forEach((sp, i) => {
        ctx.fillText(sp, 580, 230 + i * 36);
      });

      ctx.fillStyle = '#f4a259';
      ctx.fillText('▶ CLICK MONITOR TO OPEN METRO KIOSK SIMULATOR', 580, 400);

      ctx.globalAlpha = 1.0;
    } else if (t < 0.64) {
      // Work 02: Blender 3D Donut & Cup Studio
      const alpha = trapezoid(t, 0.46, 0.50, 0.60, 0.64);
      ctx.globalAlpha = alpha;

      ctx.fillStyle = '#f4a259';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText('CASE STUDY 02 // BLENDER 3D & PROCEDURAL SHADERS', 60, 75);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 38px "Syne", sans-serif';
      ctx.fillText('BLENDER 3D: DONUT & CUP', 60, 122);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.font = '15px "Outfit", sans-serif';
      ctx.fillText('Photorealistic procedural 3D modeling, SSS icing shaders & geometry node sprinkles.', 60, 158);

      // 3D Procedural Donut & Cup Wireframe & Shader preview
      ctx.fillStyle = '#0a0d14';
      ctx.fillRect(60, 185, 490, 255);
      ctx.strokeStyle = 'rgba(244, 162, 89, 0.4)';
      ctx.strokeRect(60, 185, 490, 255);

      // Rotating 3D Donut Torus Wireframe Simulation
      const cx = 200, cy = 300;
      const rot = time * 1.2;
      const R = 62; // Major radius
      const r = 26; // Minor radius

      ctx.strokeStyle = '#f4a259';
      ctx.lineWidth = 1.5;

      for (let u = 0; u < Math.PI * 2; u += Math.PI / 8) {
        ctx.beginPath();
        for (let v = 0; v <= Math.PI * 2; v += 0.2) {
          const x0 = (R + r * Math.cos(v)) * Math.cos(u);
          const y0 = (R + r * Math.cos(v)) * Math.sin(u);
          const z0 = r * Math.sin(v);

          // Rotate
          const xr = x0 * Math.cos(rot) - z0 * Math.sin(rot);
          const zr = x0 * Math.sin(rot) + z0 * Math.cos(rot);
          const yr = y0 * Math.cos(0.6) - zr * Math.sin(0.6);

          const px = cx + xr * 0.9;
          const py = cy + yr * 0.9;

          if (v === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Sprinkles scatter on donut
      const sprinkleCols = ['#6ee7d8', '#f4a259', '#ec4899', '#10b981', '#fbbf24'];
      for (let s = 0; s < 45; s++) {
        const sa = s * 0.55 + time * 0.2;
        const sr = R + (Math.sin(s * 99) * 16);
        const spx = cx + Math.cos(sa + rot) * sr * 0.85;
        const spy = cy + Math.sin(sa + rot) * sr * 0.5 - 10;
        ctx.fillStyle = sprinkleCols[s % sprinkleCols.length];
        ctx.fillRect(spx - 3, spy - 1.5, 6, 3);
      }

      // Ceramic Cup silhouette next to donut
      const cupX = 410, cupY = 300;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(cupX - 35, cupY - 40, 70, 75);
      // Cup handle
      ctx.beginPath();
      ctx.arc(cupX + 42, cupY - 5, 18, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      // Steam rising
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath();
      for (let st = 0; st < 3; st++) {
        const sx = cupX - 15 + st * 15;
        ctx.moveTo(sx, cupY - 45);
        ctx.quadraticCurveTo(sx + Math.sin(time * 3 + st) * 12, cupY - 70, sx, cupY - 95);
      }
      ctx.stroke();

      ctx.fillStyle = '#6ee7d8';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillText('PROCEDURAL SSS ICING + 2,400 GEOMETRY NODES SPRINKLES', 75, 420);

      const specs = [
        'ENGINE: Blender 4.x Cycles / WebGL',
        'NODES: Principled BSDF + SSS Shaders',
        'PHYSICS: Geometry Nodes Scatter',
        'FIDELITY: 4,096 Path Traced Samples'
      ];
      ctx.fillStyle = '#f4a259';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      specs.forEach((sp, i) => {
        ctx.fillText(sp, 580, 230 + i * 36);
      });

      ctx.fillStyle = '#6ee7d8';
      ctx.fillText('▶ CLICK MONITOR TO OPEN 3D BLENDER SHADER LAB', 580, 400);

      ctx.globalAlpha = 1.0;
    } else if (t < 0.80) {
      this.drawGallery(ctx,w,h);
    } else if (t < 0.92) {
      // Tech Matrix
      const alpha = trapezoid(t, 0.80, 0.84, 0.88, 0.92);
      ctx.globalAlpha = alpha;

      ctx.fillStyle = '#8b5cf6';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText('TOOLS AND TECHNIQUES', 60, 75);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 40px "Syne", sans-serif';
      ctx.fillText('COMPETENCY SPECTRUM', 60, 126);

      const cards = [
        { title: 'UI/UX & DESIGN', items: ['Claymorphism 3D', 'Figma Design Tokens', 'WCAG AAA Systems', 'Kiosk Touch UX'], col: '#6ee7d8' },
        { title: '3D & SHADERS', items: ['Three.js & WebGL2', 'Blender Procedural SSS', 'Geometry Nodes', 'GLSL / PBR Materials'], col: '#f4a259' },
        { title: 'SYSTEMS & AUDIO', items: ['Web Audio API DSP', 'Polyphonic Synthesizers', 'TypeScript & React', 'GPU Acceleration'], col: '#10b981' }
      ];

      cards.forEach((c, idx) => {
        const cx = 60 + idx * 305;
        ctx.fillStyle = '#0c0f18';
        ctx.fillRect(cx, 180, 285, 260);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.strokeRect(cx, 180, 285, 260);

        ctx.fillStyle = c.col;
        ctx.font = 'bold 14px "JetBrains Mono", monospace';
        ctx.fillText(c.title, cx + 18, 218);

        ctx.fillStyle = '#ffffff';
        ctx.font = '14px "Outfit", sans-serif';
        c.items.forEach((it, j) => {
          ctx.fillText(`• ${it}`, cx + 18, 260 + j * 36);
        });
      });

      ctx.globalAlpha = 1.0;
    } else {
      // Transmission & Contact
      const alpha = smooth01(t, 0.92, 0.96);
      ctx.globalAlpha = alpha;

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.fillText('● TRANSMISSION LINK OPEN', 60, 75);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 44px "Syne", sans-serif';
      ctx.fillText("GET IN TOUCH", 60, 135);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = '18px "Outfit", sans-serif';
      ctx.fillText('Dhruv Rajput  ·  Creative Engineer', 60, 175);

      // Contact block
      ctx.fillStyle = '#0d101a';
      ctx.fillRect(60, 215, 900, 240);
      ctx.strokeStyle = '#6ee7d8';
      ctx.strokeRect(60, 215, 900, 240);

      ctx.fillStyle = '#f4a259';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText('CONTACT DETAILS', 90, 248);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "JetBrains Mono", monospace';
      ctx.fillText('LINKEDIN  : linkedin.com/in/dhruv-rajput-dev', 90, 282);
      ctx.fillText('DIGICAM   : digicam-beryl.vercel.app', 90, 318);
      ctx.fillText('STUDIO    : Three.js / Blender', 90, 354);
      ctx.fillText('EMAIL     : '+BIO_DATA.email, 90, 390);
      ctx.fillText('GITHUB    : github.com/dhruv0807', 90, 426);

      ctx.globalAlpha = 1.0;
    }

    this.scrTex.needsUpdate = true;
  }

  public renderSideScreen(t: number, time: number) {
    const w = this.sideCanvas.width;
    const h = this.sideCanvas.height;
    const ctx = this.sideCtx;

    ctx.fillStyle = '#05070c';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#6ee7d8';
    ctx.font = 'bold 15px "JetBrains Mono", monospace';
    ctx.fillText('SYSTEM_TELEMETRY', 24, 38);

    // Live Frametime Graph
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(24, 55, w - 48, 120);
    ctx.strokeStyle = '#f4a259';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x < w - 48; x += 5) {
      const y = 115 + Math.sin(x * 0.08 + time * 5) * 28 + Math.cos(x * 0.03 - time * 2) * 12;
      if (x === 0) ctx.moveTo(24 + x, y);
      else ctx.lineTo(24 + x, y);
    }
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('WAVEFORM STUDY', 28, 72);

    // Live Compute Shader Code Stream
    ctx.fillStyle = 'rgba(110, 231, 216, 0.8)';
    ctx.font = '11.5px "JetBrains Mono", monospace';
    const code = [
      '// WebGPU Parallel Shader Compute',
      '@group(0) @binding(0) var<storage, read_write>',
      '  latentManifold: array<vec4<f32>>;',
      '',
      '@compute @workgroup_size(16, 16)',
      'fn main(@builtin(global_invocation_id) id: vec3<u32>) {',
      '  let idx = id.y * 512u + id.x;',
      '  var v = latentManifold[idx];',
      '  v = v * 1.042 - 0.02 * sin(v.wxyz);',
      '  latentManifold[idx] = v;',
      '}',
      '// Zero-copy texture binding ok',
      '// SIMD matrix multiply: 0.24ms'
    ];

    const offset = (time * 16) % 24;
    code.forEach((line, idx) => {
      ctx.fillText(line, 24, 215 + idx * 25 - offset);
    });

    this.sideTex.needsUpdate = true;
  }

  private picture = new Image();
  public loadPicture(refresh:()=>void){
    this.picture.onload=()=>{this.drawGallery(this.lapCtx,512,360);this.lapTex.needsUpdate=true;refresh()};
    this.picture.src='/digicam/photo-city.jpg';
    this.drawGallery(this.lapCtx,512,360);
    this.lapTex.needsUpdate=true;
  }
  private drawGallery(ctx:CanvasRenderingContext2D,w:number,h:number){
    ctx.fillStyle='#17130f';ctx.fillRect(0,0,w,h);
    if(this.picture.naturalWidth){
      const height=w*this.picture.naturalHeight/this.picture.naturalWidth;
      ctx.drawImage(this.picture,0,(h-height)/2,w,height);
    }
    const grad=ctx.createLinearGradient(0,h*.4,0,h);
    grad.addColorStop(0,'transparent');grad.addColorStop(1,'#100a06ee');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#fff3d8';ctx.font='bold '+w*.097+'px Outfit, sans-serif';ctx.fillText('Digicam',w*.06,h*.82);
    ctx.font=w*.029+'px monospace';ctx.fillText('PLAY  ▶    01 / 06',w*.06,h*.92);
  }

  public renderWallArt(time: number) {
    const w = this.artCanvas.width;
    const h = this.artCanvas.height;
    const ctx = this.artCtx;

    ctx.fillStyle = '#080a10';
    ctx.fillRect(0, 0, w, h);

    if (this.currentArtMode === 0) {
      // Latent Spaces concentric circles
      ctx.strokeStyle = '#6ee7d8';
      ctx.lineWidth = 3;
      for (let r = 30; r < w * 0.46; r += 16) {
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.44, r + Math.sin(time + r * 0.05) * 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#f4a259';
      ctx.font = 'bold 26px "JetBrains Mono", monospace';
      ctx.fillText('LATENT SPACES // 01', 36, h - 60);
    } else if (this.currentArtMode === 1) {
      // Minimalist brutalist typography
      ctx.fillStyle = '#e8e6df';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0a0a0f';
      ctx.font = '900 68px "Syne", sans-serif';
      ctx.fillText('BUILD', 36, 120);
      ctx.fillText('SHIP', 36, 200);
      ctx.fillText('REPEAT', 36, 280);
      ctx.fillStyle = '#f4a259';
      ctx.fillRect(36, 310, w - 72, 8);
      ctx.fillStyle = '#0a0a0f';
      ctx.font = '14px "JetBrains Mono", monospace';
      ctx.fillText('DHRUV RAJPUT // CREATIVE ENGINEERING', 36, h - 60);
    } else if (this.currentArtMode === 2) {
      // Flow Field Particles simulation
      ctx.strokeStyle = 'rgba(110, 231, 216, 0.4)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 60; i++) {
        let px = (i * 10) % w;
        let py = 60 + ((i * 15) % (h - 180));
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let step = 0; step < 12; step++) {
          const ang = Math.sin(px * 0.01 + time * 0.8) * Math.cos(py * 0.01) * Math.PI * 2;
          px += Math.cos(ang) * 12;
          py += Math.sin(ang) * 12;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 22px "JetBrains Mono", monospace';
      ctx.fillText('FLOW FIELD // DIVERGENCE', 36, h - 60);
    } else {
      // Lorenz Attractor projection
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 1.8;
      let x = 0.1, y = 0, z = 0;
      const a = 10, b = 28, c = 8 / 3;
      const dt = 0.01;
      ctx.beginPath();
      for (let i = 0; i < 400; i++) {
        const dx = a * (y - x) * dt;
        const dy = (x * (b - z) - y) * dt;
        const dz = (x * y - c * z) * dt;
        x += dx; y += dy; z += dz;
        const sx = w / 2 + x * 9;
        const sy = h * 0.45 + y * 9;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.fillStyle = '#8b5cf6';
      ctx.font = 'bold 22px "JetBrains Mono", monospace';
      ctx.fillText('CHAOS DYNAMICS // LORENZ', 36, h - 60);
    }

    this.artTex.needsUpdate = true;
  }
}
