import { reflections, stationName } from './MetroStation';

type Context = CanvasRenderingContext2D;
export function trainState(time: number) {
  const t = time % 22;
  const ease = (x: number) => {
    const u = Math.min(1, Math.max(0, x));
    return u * u * (3 - 2 * u);
  };
  const front =
    t < 8
      ? 2196 - 2410 * ((8 - t) / 6.7) ** 2
      : 2196 + 2410 * (Math.max(0, t - 13.6) / 6.7) ** 2;
  const doors = ease((t - 8.38) / 1.18) - ease((t - 11.85) / 1.13);
  const warning = t > 11.35 && t < 13.4 && Math.floor(t * 5) % 2 === 0;
  return { front, doors, warning };
}

// Coordinates use a 960 x 540 design grid shared by both plates.
function cab(c:Context, sheet:HTMLCanvasElement, x:number, direction:number) {
  c.save();
  c.translate(x,153);
  c.scale(direction*1.3,1.32);
  c.clip(new Path2D('M0 11 H797 Q845 11 863 32 Q918 96 941 162 L934 201 L824 211 L0 225 Z'));
  c.drawImage(sheet,0,-315,960,540);
  if(direction<0){
    // Restore the direction of the lettering on the trailing coach.
    c.translate(811,0);
    c.scale(-1,1);
    c.beginPath();
    c.rect(303,35,205,116);
    c.clip();
    c.drawImage(sheet,0,-315,960,540);
  }
  c.restore();
}

function slidingDoors(c:Context,sheet:HTMLCanvasElement,open:number,warning:boolean) {
  const scale=sheet.width/960;
  for(const center of [253,712]){
    c.save();
    c.translate(center,0);
    c.beginPath();
    c.rect(-68,67,136,169);
    c.clip();
    for(const side of [-1,1]){
      const left=side<0?-69:0;
      c.drawImage(sheet,(side<0?177:224)*scale,363*scale,47*scale,129*scale,
        left+side*open*54,67,69,169);
    }
    c.restore();
    if(warning){
      c.fillStyle='#ff6536';
      c.fillRect(center-6,58,12,3);
    }
  }
}

// Keep the window reflections and handrails. Shade only the seated figures
// once in coach coordinates so they stay attached on both mirrored end cars.
function tintedCoach(image: HTMLImageElement) {
  const plate=document.createElement('canvas');
  plate.width=image.naturalWidth;
  plate.height=image.naturalHeight;
  const c=plate.getContext('2d')!;
  c.drawImage(image,0,0);
  c.scale(plate.width/960,plate.height/540);
  c.fillStyle='#030f1cf5';
  const profile=new Path2D('M-23 0 Q-20 -11 -7 -12 L-6 -13 Q-10 -16 -9 -23 C-8 -33 9 -31 9 -23 L10 -19 L12 -16 L10 -15 L9 -10 L4 -10 L4 -11 Q15 -9 18 0 Z');
  const back=new Path2D('M-20 0 Q-19 -13 -6 -16 L-6 -19 C-16 -37 14 -39 8 -20 L7 -16 Q20 -12 21 0 Z');
  for(const [x,y,scale] of [[47,160,-1.08],[106,160,0],[406,159,.94],[573,159,-.94],[859,160,-1.04],[929,160,-.92],
    [56,436,-.91],[125,436,-.87],[335,436,.84],[478,436,0],[686,436,.88],[764,436,-.68]]){
    c.save();
    c.translate(x,y);
    c.scale(scale||1,Math.abs(scale)||(y>200 ? .87 : 1.08));
    c.fill(scale?profile:back);
    c.restore();
  }
  return plate;
}

export function metroTrain(photos:Map<string,HTMLImageElement>) {
  let sheet:HTMLCanvasElement|undefined;
  return (c:Context,time:number)=>{
    c.save();
    c.scale(1024/960,576/540);
    const station=photos.get('station'), image=photos.get('train');
    if(!sheet && image?.naturalWidth) sheet=tintedCoach(image);
    c.fillStyle='#0d1520';
    c.fillRect(0,0,960,540);
    if(station?.naturalWidth){
      c.drawImage(station,0,0,960,540);
      stationName(c);
    }
    const {front,doors,warning}=trainState(time);
    const middle=front-2196, rear=middle-1236;
    if(sheet && front>-180 && rear<1140){
      c.translate(0,16);
      const shadow=c.createLinearGradient(rear,0,front,0);
      shadow.addColorStop(0,'#01030900');
      shadow.addColorStop(.05,'#010309bf');
      shadow.addColorStop(.95,'#010309bf');
      shadow.addColorStop(1,'#01030900');
      c.fillStyle=shadow;
      c.fillRect(rear,421,front-rear,39);
      if(middle<960 && middle>-960){
        c.save();
        c.translate(middle,153);
        c.beginPath();
        c.clip(new Path2D('M0 21 H205 V13 H308 V20 H425 V14 H532 V20 H654 V12 H757 V20 H960 V283 H926 L908 299 H709 L700 283 H260 L244 299 H56 L40 283 H0 Z'));
        c.drawImage(sheet,0,0,960,540);
        slidingDoors(c,sheet,doors,warning);
        c.restore();
      }
      for(const edge of [middle-12,middle+972]){
        c.fillStyle='#101219';
        c.fillRect(edge-13,177,26,236);
        c.fillStyle='#393b41';
        for(let i=-10;i<=10;i+=5)c.fillRect(edge+i,180,2,211);
      }
      if(middle+971<960)cab(c,sheet,middle+972,1);
      if(middle>-12)cab(c,sheet,middle-12,-1);
      reflections(c,front,rear,doors);
    }
    c.restore();
  };
}
