type Context = CanvasRenderingContext2D;

export function light(c: Context, x:number, y:number, radius:number, color:string) {
  const wash = c.createRadialGradient(x,y,0,x,y,radius);
  wash.addColorStop(0,color);
  wash.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=wash;
  c.fillRect(x-radius,y-radius,radius*2,radius*2);
}

// Fluorescent lights reflected in the passing steel and on the wet platform.
export function reflections(c:Context, front:number, rear:number, doors:number) {
  c.save();
  c.beginPath();
  c.rect(rear+146,176,front-rear-292,218);
  c.clip();
  c.globalCompositeOperation='screen';
  const skylight=c.createLinearGradient(0,176,0,394);
  skylight.addColorStop(0,'#00dfff82');
  skylight.addColorStop(.28,'#0095ff24');
  skylight.addColorStop(1,'#0095ff11');
  c.fillStyle=skylight;
  c.fillRect(0,176,960,218);
  for(const x of [117,233,290,365,487,609,738,850]) {
    const beam=c.createLinearGradient(x-65,0,x+65,0);
    const color=x>700?'#ffac58':x===290?'#ad70ff':'#39dfff';
    beam.addColorStop(0,color+'00');
    beam.addColorStop(.5,color+'36');
    beam.addColorStop(1,color+'00');
    c.fillStyle=beam;
    c.fillRect(x-65,192,130,197);
  }
  c.restore();
  light(c,front-24,344,84,'#f1faff99');
  light(c,rear+24,344,48,'#ff3219dc');
  c.save();
  c.beginPath();
  c.rect(0,465,960,54);
  c.clip();
  c.fillStyle='#0815345a';
  c.fillRect(rear,465,front-rear,54);
  light(c,front+26,470,134,'#daeeffd9');
  light(c,rear-26,470,120,'#ff542966');
  c.globalAlpha=doors;
  for(const x of [253,712])light(c,x,465,100,'#ffe1a4bb');
  c.restore();
}

// Enamel wayfinding strip lit from the fluorescent rack above the seats.
export function stationName(c:Context) {
  c.save();
  c.translate(411,198);
  const enamel=c.createLinearGradient(0,0,0,31);
  enamel.addColorStop(0,'#63cfdb');
  enamel.addColorStop(.08,'#145675');
  enamel.addColorStop(.63,'#083754');
  enamel.addColorStop(1,'#052b44');
  c.shadowColor='#001a2db3';
  c.shadowOffsetY=2;
  c.shadowBlur=3;
  c.fillStyle=enamel;
  c.fillRect(0,0,157,31);
  c.shadowBlur=c.shadowOffsetY=0;
  c.fillStyle='#57cddd';
  c.fillRect(0,28,157,1.5);
  c.fillRect(28,6,0.7,17);
  c.textAlign='center';
  c.fillStyle='#aff7ff';
  c.beginPath();
  c.arc(14,14.5,8,0,Math.PI*2);
  c.strokeStyle='#78dde6';
  c.stroke();
  c.font='bold 10px Arial';
  c.fillText('1',14,18);
  c.font='600 16px Arial';
  c.letterSpacing='2.5px';
  c.fillText('VERSOVA',94,20);
  c.restore();
}
