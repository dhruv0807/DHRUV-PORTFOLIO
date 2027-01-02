const ice='#b6e4ff', blue='#5ba6ff', shade='#2763d6', black='#020c25';
type Context=CanvasRenderingContext2D;

// Draw at integer pixel coordinates so the tiny CRT stays sharp on both screens.
export function drawMac(c:Context,blink:boolean){
  c.clearRect(0,0,40,40);
  function rect(x:number,y:number,w:number,h:number,color=ice){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  rect(6,2,26,28,blue);
  rect(5,3,23,26);
  rect(28,3,5,26,shade);
  rect(29,3,1,26,blue);
  rect(7,30,23,2,shade);
  rect(7,30,18,1,blue);
  for(let i=0;i<3;i++)rect(29+i,20,1,6,i%2?shade:black);
  rect(7,5,19,15,shade);
  rect(8,6,17,13,black);
  rect(9,7,15,11,black);
  rect(12,blink?11:9,2,blink?1:3);
  rect(19,blink?11:9,2,blink?1:3);
  rect(12,14,2,1,blue);rect(14,15,5,1,blue);rect(19,14,2,1,blue);
  rect(8,24,3,3,shade);
  rect(16,23,10,1,black);rect(24,25,2,1,blue);
  // Stepped keyboard and single-button mouse.
  rect(4,33,24,1);rect(3,34,26,2,blue);rect(2,36,28,2);
  rect(2,38,28,1,shade);
  for(let i=0;i<8;i++)rect(5+i*3,34,2,1,black);
  rect(10,36,12,1,shade);
  rect(34,30,1,4,shade);rect(32,34,5,4,blue);
  rect(33,34,3,1);rect(32,36,5,1,shade);
}

const sprite=document.createElement('canvas');
sprite.width=sprite.height=40;
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
const commands=[['whoami','dhruv rajput'],['pwd','~/studio'],['ls','metro  blender  digicam']];

export function drawTerminal(c:Context,time:number){
  c.save();
  c.fillStyle=black;c.fillRect(0,0,512,840);
  c.imageSmoothingEnabled=false;
  drawMac(sprite.getContext('2d')!,time%5>4.82);
  c.drawImage(sprite,22,36,156,156);
  function write(value:string,x:number,y:number,size:number,color=ice){
    c.font='600 '+size+'px "JetBrains Mono",monospace';
    c.fillStyle=color;c.fillText(value,x,y);
  }
  write('dhruv',204,107,58);
  write('@studio',204,156,40,blue);
  c.fillStyle=shade;
  for(let y=223;y<237;y+=6)c.fillRect(34,y,444,2);
  const phase=time===0?10:time%14;
  let y=313;
  for(const [i,[command,reply]] of commands.entries()){
    const age=phase-i*3.6;
    if(age<0)break;
    const typed=command.slice(0,Math.floor(age*6));
    write('%',34,y,36,blue);
    write(typed,82,y,36);
    if(age<1.4){
      c.fillStyle=blue;c.fillRect(84+typed.length*22,y-28,18,34);
      break;
    }
    write(reply,34,y+46,31,blue);
    y+=119;
  }
  if(phase>=8.6){
    write('%',34,y,36,blue);
    if(time%1<.58)c.fillRect(82,y-28,18,34);
  }
  write('Terminal ↗',34,798,34);
  write(clock.format(new Date()),376,798,32,blue);
  c.fillStyle='#00000019';
  for(let row=0;row<840;row+=4)c.fillRect(0,row,512,1);
  c.restore();
}
