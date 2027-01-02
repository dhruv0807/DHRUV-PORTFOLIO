import { drawTerminal } from './ClassicTerminal';
import { metroTrain, trainState } from "./MetroTrain";
import * as THREE from "three";

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function texFromCanvas(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

export class ScreenRenderers {
  // Main Screen Canvas
  public scrCanvas = makeCanvas(1024, 576);
  public scrCtx = this.scrCanvas.getContext("2d")!;
  public scrTex = texFromCanvas(this.scrCanvas);

  // Side Monitor Canvas
  public sideCanvas = makeCanvas(512, 840);
  public sideCtx = this.sideCanvas.getContext("2d")!;
  public sideTex = texFromCanvas(this.sideCanvas);

  // Wall Art Canvas (Dynamic)
  public artCanvas = makeCanvas(600, 800);
  public artCtx = this.artCanvas.getContext("2d")!;
  public artTex = texFromCanvas(this.artCanvas);
  public currentArtMode = 0; // 0, 1, 2, 3

  public cycleArtMode() {
    this.currentArtMode = (this.currentArtMode + 1) % 4;
  }

  private photos = new Map<string, HTMLImageElement>();
  private readonly train = metroTrain(this.photos);
  private lastMain = "";
  public loadPicture(refresh: () => void, manager: THREE.LoadingManager) {
    const update = () => {
      this.lastMain = "";
      refresh();
    };
    for (const id of ["station","train"]) {
      const im = new Image();
      this.photos.set(id, im);
      manager.itemStart(id);
      im.onload = im.onerror = () => {
        update();
        manager.itemEnd(id);
      };
      im.src = "/metro/" + id + ".webp";
    }
    manager.itemStart("screen-fonts");
    void Promise.allSettled(
      ["500 20px \"JetBrains Mono\"", "100px Instrument", "100px Anton", "700 80px Inter"].map((f) =>
        document.fonts.load(f),
      ),
    ).then(() => {
      update();
      manager.itemEnd("screen-fonts");
    });
    update();
  }
  public renderMainScreen(time:number) {
    const {front,doors,warning}=trainState(time);
    const key=front > -180 && front < 4610
      ? [Math.round(front*4), Math.round(doors*160), warning].join(":") : "station";
    if(this.lastMain===key)return;
    this.lastMain=key;
    this.train(this.scrCtx,time);
    this.scrTex.needsUpdate=true;
  }

  public renderSideScreen(time:number) {
    drawTerminal(this.sideCtx,time);
    this.sideTex.needsUpdate=true;
  }

  public renderWallArt(time: number) {
    const w = this.artCanvas.width;
    const h = this.artCanvas.height;
    const ctx = this.artCtx;

    ctx.fillStyle = "#080a10";
    ctx.fillRect(0, 0, w, h);

    if (this.currentArtMode === 0) {
      // Latent Spaces concentric circles
      ctx.strokeStyle = "#6ee7d8";
      ctx.lineWidth = 3;
      for (let r = 30; r < w * 0.46; r += 16) {
        ctx.beginPath();
        ctx.arc(
          w / 2,
          h * 0.44,
          r + Math.sin(time + r * 0.05) * 6,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
      ctx.fillStyle = "#f4a259";
      ctx.font = 'bold 26px "JetBrains Mono", monospace';
      ctx.fillText("Orbit", 36, h - 60);
    } else if (this.currentArtMode === 1) {
      // Minimalist brutalist typography
      ctx.fillStyle = "#e8e6df";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#0a0a0f";
      ctx.font = '900 68px "Syne", sans-serif';
      ctx.fillText("Light", 36, 120);
      ctx.fillText("and", 36, 200);
      ctx.fillText("form.", 36, 280);
      ctx.fillStyle = "#f4a259";
      ctx.fillRect(36, 310, w - 72, 8);
      ctx.fillStyle = "#0a0a0f";
      ctx.font = '14px "JetBrains Mono", monospace';
      ctx.fillText("DHRUV RAJPUT // CREATIVE ENGINEERING", 36, h - 60);
    } else if (this.currentArtMode === 2) {
      // Flow Field Particles simulation
      ctx.strokeStyle = "rgba(110, 231, 216, 0.4)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 60; i++) {
        let px = (i * 10) % w;
        let py = 60 + ((i * 15) % (h - 180));
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let step = 0; step < 12; step++) {
          const ang =
            Math.sin(px * 0.01 + time * 0.8) *
            Math.cos(py * 0.01) *
            Math.PI *
            2;
          px += Math.cos(ang) * 12;
          py += Math.sin(ang) * 12;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.fillStyle = "#10b981";
      ctx.font = 'bold 22px "JetBrains Mono", monospace';
      ctx.fillText("Currents", 36, h - 60);
    } else {
      // Lorenz Attractor projection
      ctx.strokeStyle = "#8b5cf6";
      ctx.lineWidth = 1.8;
      let x = 0.1,
        y = 0,
        z = 0;
      const a = 10,
        b = 28,
        c = 8 / 3;
      const dt = 0.01;
      ctx.beginPath();
      for (let i = 0; i < 400; i++) {
        const dx = a * (y - x) * dt;
        const dy = (x * (b - z) - y) * dt;
        const dz = (x * y - c * z) * dt;
        x += dx;
        y += dy;
        z += dz;
        const sx = w / 2 + x * 9;
        const sy = h * 0.45 + y * 9;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.fillStyle = "#8b5cf6";
      ctx.font = 'bold 22px "JetBrains Mono", monospace';
      ctx.fillText("Lorenz attractor", 36, h - 60);
    }

    this.artTex.needsUpdate = true;
  }
}
