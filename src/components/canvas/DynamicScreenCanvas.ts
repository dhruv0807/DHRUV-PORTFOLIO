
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

  // Laptop Canvas
  public lapCanvas = makeCanvas(512, 360);
  public lapCtx = this.lapCanvas.getContext("2d")!;
  public lapTex = texFromCanvas(this.lapCanvas);

  // Wall Art Canvas (Dynamic)
  public artCanvas = makeCanvas(600, 800);
  public artCtx = this.artCanvas.getContext("2d")!;
  public artTex = texFromCanvas(this.artCanvas);
  public currentArtMode = 0; // 0, 1, 2, 3

  public cycleArtMode() {
    this.currentArtMode = (this.currentArtMode + 1) % 4;
  }

  private photos = new Map<string, HTMLImageElement>();
  private lastMain = "";
  private lastSide = "";
  private clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });
  public loadPicture(refresh: () => void) {
    const update = () => {
      this.lastMain = this.lastSide = "";
      const c = this.lapCtx;
      c.fillStyle = "#1d1c1b";
      c.fillRect(0, 0, 512, 360);
      this.text(c, "Camera roll", 20, 36, 23);
      this.text(c, "Digicam ↗", 385, 35, 19);
      ["metro", "kuromi", "beach", "city", "cinema", "roadtrip"].forEach(
        (key, i) => {
          this.crop(
            c,
            key,
            14 + (i % 3) * 163,
            57 + Math.floor(i / 3) * 147,
            157,
            141,
          );
        },
      );
      this.lapTex.needsUpdate = true;
      refresh();
    };
    for (const id of [
      "holiday",
      "metro",
      "city",
      "ceramic",
      "kuromi",
      "beach",
      "cinema",
      "roadtrip",
    ]) {
      const im = new Image();
      this.photos.set(id, im);
      im.onload = update;
      im.src =
        id === "ceramic" ? "/ceramic.webp" : "/digicam/photo-" + id + ".jpg";
    }
    void document.fonts.load("100px Instrument").then(update);
    update();
  }
  private crop(
    c: CanvasRenderingContext2D,
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    const im = this.photos.get(id);
    if (!im?.naturalWidth) return;
    const scale = Math.max(w / im.naturalWidth, h / im.naturalHeight);
    const sw = w / scale,
      sh = h / scale;
    c.drawImage(
      im,
      (im.naturalWidth - sw) / 2,
      (im.naturalHeight - sh) / 2,
      sw,
      sh,
      x,
      y,
      w,
      h,
    );
  }
  private text(
    c: CanvasRenderingContext2D,
    word: string,
    x: number,
    y: number,
    size: number,
    ink = "#fff8e9",
    display = false,
  ) {
    c.fillStyle = ink;
    c.font =
      size +
      "px " +
      (display ? "Instrument,Georgia,serif" : "Inter,Arial,sans-serif");
    c.fillText(word, x, y);
  }
  public renderMainScreen(t: number, time: number) {
    const chapter =
      t < 0.12
        ? 0
        : t < 0.28
          ? 1
          : t < 0.46
            ? 2
            : t < 0.64
              ? 3
              : t < 0.8
                ? 4
                : t < 0.92
                  ? 5
                  : 6;
    const key =
      chapter === 2 ? "train" + Math.floor(time * 14) : String(chapter);
    if (this.lastMain === key) return;
    this.lastMain = key;
    const c = this.scrCtx;
    c.fillStyle = "#19181a";
    c.fillRect(0, 0, 1024, 576);
    if (chapter === 2) {
      // An illustrated journey, independent of live train data.
      c.fillStyle = "#163c98";
      c.fillRect(0, 0, 1024, 576);
      this.text(c, "Mumbai Metro", 45, 69, 36);
      this.text(c, "Line 1", 871, 69, 33);
      c.fillStyle = "#ffffff66";
      c.fillRect(48, 103, 928, 2);
      this.text(c, "Versova   →   Ghatkopar", 42, 231, 78);
      const stops = [
        "Versova",
        "D.N. Nagar",
        "Azad Nagar",
        "Andheri",
        "Western Express Hwy",
        "Chakala",
        "Airport Road",
        "Marol Naka",
        "Saki Naka",
        "Asalpha",
        "Jagruti Nagar",
        "Ghatkopar",
      ];
      const progress = ((time % 36) / 36) * (stops.length - 1);
      c.fillStyle = "#fff";
      c.fillRect(58, 323, 907, 6);
      stops.forEach((_, i) => {
        c.beginPath();
        c.arc(58 + (i * 907) / 11, 326, 10, 0, Math.PI * 2);
        c.fill();
      });
      c.fillStyle = "#ffcd57";
      c.beginPath();
      c.arc(58 + (progress * 907) / 11, 326, 21, 0, Math.PI * 2);
      c.fill();
      this.text(c, "Next stop", 48, 442, 25, "#c1d2fa");
      this.text(c, stops[Math.floor(progress) + 1], 45, 510, 47);
      this.text(c, "Try kiosk ↗", 776, 510, 35, "#ffcd57");
    } else if (chapter === 3) {
      this.crop(c, "ceramic", 0, 0, 1024, 576);
    } else if (chapter === 4) {
      this.crop(c, "city", 0, 0, 1024, 576);
      c.fillStyle = "#10081255";
      c.fillRect(0, 0, 1024, 576);
      this.text(c, "Digicam", 38, 506, 175, "#fff8e9", true);
    } else if (chapter === 5) {
      this.crop(c, "ceramic", 0, 0, 506, 576);
      this.crop(c, "metro", 518, 0, 506, 576);
    } else if (chapter === 6) {
      this.crop(c, "beach", 0, 0, 1024, 576);
      c.fillStyle = "#13121480";
      c.fillRect(0, 0, 1024, 576);

    } else {
      this.crop(c, "holiday", 0, 0, 1024, 576);
      c.fillStyle = "#18110e38";
      c.fillRect(0, 0, 1024, 576);
      this.text(c, "Mumbai Metro", 42, 492, 128, "#fff8e9", true);
      this.text(c, "↗", 910, 485, 58);
    }
    this.scrTex.needsUpdate = true;
  }
  public renderSideScreen(t: number, _time: number) {
    const now = this.clock.format(new Date());
    const id = t >= 0.28 && t < 0.46 ? "metro" : "city";
    if (this.lastSide === id + now) return;
    this.lastSide = id + now;
    const c = this.sideCtx;
    c.fillStyle = "#2e2224";
    c.fillRect(0, 0, 512, 840);
    this.crop(c, id, 0, 0, 512, 840);
    c.fillStyle = "#0e0c1950";
    c.fillRect(0, 0, 512, 840);
    c.textAlign = "center";
    this.text(c, "Mumbai", 256, 85, 32);
    this.text(c, now, 256, 208, 110);
    c.textAlign = "left";
    this.sideTex.needsUpdate = true;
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
