import * as T from 'three';
import {drawMac} from './ClassicTerminal';

const phosphor="#ffc1e2";

// Bake the curved phosphor mask once. Mipmaps keep the stripes stable at desk scale.
function pinkCRT(c:CanvasRenderingContext2D){
  const {width:w,height:h}=c.canvas;
  const layer=document.createElement('canvas');
  layer.width=w;layer.height=h;
  const ink=layer.getContext('2d')!;
  ink.font='240px Anton, sans-serif';
  ink.letterSpacing='-3px';
  ink.fillStyle=phosphor;
  ink.shadowColor='#ff3899';
  ink.shadowBlur=9;
  function line(label:string,y:number,height:number){
    const m=ink.measureText(label);
    ink.save();
    ink.translate(9,y);
    ink.scale((w-18)/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),
      height/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));
    ink.fillText(label,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
    ink.restore();
  }
  line('YOU DA REAL INSPO',9,h-18);
  const source=ink.getImageData(0,0,w,h).data;
  const frame=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=2*x/w-1,v=2*y/h-1;
    const sx=Math.round(w/2*(1+u*(1+.052*v*v)));
    const sy=Math.round(h/2*(1+v*(1+.068*u*u)));
    const i=4*(y*w+x);
    const j=4*(sy*w+sx);
    const edge=Math.max(0,1-.25*u*u-.24*v*v);
    const strength=sx>=0&&sx<w&&sy>=0&&sy<h?source[j+3]/255:0;
    const grain=.48*(Math.random()-.5);
    const scan=.87+.12*Math.cos(sy*Math.PI/2)+grain;
    const mask=Math.max(0,Math.min(1,5*(1-Math.pow(u,12)-Math.pow(v,12))));
    for(let k=0;k<3;k++){
      const light=strength?source[j+k]*strength:0;
      const stripe=.92+.36*Math.cos(sx*2*Math.PI/5+k*.7);
      frame.data[i+k]=([54,3,29][k]+light*1.26)*edge*scan*stripe*mask;
    }
    frame.data[i+3]=255;
  }
  c.putImageData(frame,0,0);
}

// Each screen keeps its own blink clock, measured in active scene time.
function blink(first:number,duration:number){
  let start:number|undefined;
  return (t:number)=>{
    start??=t+first;
    const phase=(t-start)/duration;
    if(phase>=1)start=t+3+Math.random()*4;
    return Math.max(0,Math.min(1,phase*3,(1-phase)*2.6));
  };
}

// Draw the expression directly on a low-resolution terminal grid.
function wideEyes(face:HTMLCanvasElement,gaze:T.Vector2,closed:number){
  const c=face.getContext('2d')!;
  c.clearRect(0,0,48,48);
  function oval(x:number,y:number,w:number,h:number,color:string){
    c.beginPath();
    c.ellipse(x,y,w,h,0,0,Math.PI*2);
    c.fillStyle=color;
    c.fill();
  }
  oval(24,24,24,24,'#8f315e');
  oval(24,23,23,23,'#e668a3');
  oval(24,19,22,19,'#ff91bf');
  oval(24,13,19,12,phosphor);
  oval(24,6,13,4,'#ffe5f3');
  for(const x of [10,38]){
    c.save();
    c.translate(0,21);
    c.scale(1,Math.max(.085,1-closed));
    c.translate(0,-21);
    oval(x,21,9.4,12,'#87305b');
    if(closed<.9){
      oval(x,20,8.6,11.3,'#fff1fa');
      oval(x+Math.round(4.5*gaze.x),20+Math.round(6*gaze.y),3.5,4.4,'#21061b');
    }
    c.restore();
    c.beginPath();
    c.moveTo(x-6,12);
    c.quadraticCurveTo(x,3,x+6,12);
    c.quadraticCurveTo(x,7,x-6,12);
    c.fill();
  }
  c.fillStyle=phosphor;
  c.fillRect(16,41,16,4);
  c.fillStyle='#44122e';
  c.fillRect(16,41,16,2);
  c.fillRect(17,42,14,2);

}

export function valentine(photo:ImageBitmap){
  function screen(w:number,h:number){
    const el=document.createElement('canvas');
    el.width=w;el.height=h;
    const map=new T.CanvasTexture(el);
    map.colorSpace=T.SRGBColorSpace;
    map.generateMipmaps=false;map.minFilter=T.LinearFilter;
    return {map,c:el.getContext('2d')!};
  }
  const left=screen(256,420),main=screen(768,432),mac=screen(600,384);
  pinkCRT(main.c);
  mac.c.drawImage(photo,0,0);
  for(const {map} of [main,mac]){
    map.generateMipmaps=true;
    map.minFilter=T.LinearMipmapLinearFilter;
    map.anisotropy=4;
  }
  const face=document.createElement('canvas');
  face.width=face.height=48;
  const gaze=new T.Vector2();
  const emojiBlink=blink(2.1,.24),catBlink=blink(3.3,.46);
  let previousLid=0;
  const icon=screen(40,40);
  let last=-1;
  function paint(t:number,target:T.Vector2){
    if(Math.floor(t*24)===last)return;
    last=Math.floor(t*24);
    gaze.lerp(target,.36);
    wideEyes(face,gaze,emojiBlink(t));
    const lid=Math.round(catBlink(t)*2);
    if(lid!==previousLid){
      previousLid=lid;
      mac.c.drawImage(photo,0,0);
      // Coordinates are on the original 50 × 32 grid, with the head tilted left.
      if(lid)for(const [x,y] of [[10,16],[16,15]]){
        for(let offset=-1;offset<=1;offset++){
          mac.c.fillStyle='#df89b8';
          mac.c.fillRect((x+offset)*12,(y-1)*12,11,11);
          if(lid===2){
            mac.c.fillRect((x+offset)*12,(y+1)*12,11,11);
            mac.c.fillStyle='#190517';
            mac.c.fillRect((x+offset)*12,y*12,11,11);
          }
        }
      }
      mac.map.needsUpdate=true;
    }
    {
      const {map,c}=left;
      const {width:w,height:h}=c.canvas;
      const light=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.78);
      light.addColorStop(0,'#631438');light.addColorStop(1,'#120618');
      c.fillStyle=light;c.fillRect(0,0,w,h);
      c.textAlign='center';
      for(let i=0;i<46;i++){
        c.fillStyle=i%3?'#ffb3d787':'#fff3df';
        c.fillRect((i*113.3)%w,h-((i*53.2+t*(6+i%9))%h),2+i%3,2+i%3);
      }
      map.needsUpdate=true;
    }
    drawMac(icon.c,t%4>3.8);
    icon.c.globalCompositeOperation='source-atop';
    icon.c.fillStyle='#ff417e85';icon.c.fillRect(0,0,40,40);
    icon.c.globalCompositeOperation='source-over';
    icon.c.fillStyle='#ff85a6';icon.c.fillRect(9,12,3,2);icon.c.fillRect(21,12,3,2);
    left.c.imageSmoothingEnabled=false;
    left.c.drawImage(icon.c.canvas,88,12,80,80);
    left.c.drawImage(face,8,104,240,240);
    left.c.fillStyle='#28062345';
    for(let y=108;y<344;y+=5)left.c.fillRect(8,y,240,1);
    left.c.font='bold 24px monospace';left.c.fillStyle=phosphor;left.c.fillText('hello, you',128,389);
  }
  return {left,main,mac,paint,dispose:()=>[left,main,mac,icon].forEach(s=>s.map.dispose())};
}
