import { useLayoutEffect, useRef, useState } from 'react';
import './StudioBoot.css';

export type Quad = number[];
const drawing = {
  portrait:[58,25,126,15,126,129,58,122],
  bezel:[145,32,295,32,295,137,145,137],
  foot:[196,140,244,140,251,152,189,152],
  right:[299,105,320,105,320,144,299,144],
  lid:[325,89,419,78,419,140,325,147],
  side:[63,30,121,20,121,124,63,117],
  main:[151,40,289,40,289,120,151,120],
  laptop:[330,94,414,83,414,136,330,143],
  base:[325,147,419,140,406,154,307,159],
  keys:[163,159,265,159,273,171,155,171],
  cup:[130,151,151,151,151,173,130,173],
  stack:Array.from({length:9},(_,i)=>{
    const x=12+Math.sin(i*4)*3,y=149-i*3.4,tilt=Math.cos(i*2)*3;
    return [x+6,y-tilt,x+50,y+tilt,x+46,y+11+tilt,x,y+11-tilt];
  }).flat(),
  speaker:[116,111,139,111,139,154,116,154],
};
export type DeskProjection = Record<keyof typeof drawing,Quad>;

// Map local artwork into each object's four projected corners.
function plane(q:Quad){
  return (u:number,v:number)=>[0,1].map(i=>
    (1-v)*((1-u)*q[i]+u*q[i+2])+v*((1-u)*q[i+6]+u*q[i+4])
  ).join(',');
}
function frame(q:Quad,r=.014,b=r) {
  const p=plane(q);
  return `M${p(r,0)} L${p(1-r,0)} Q${p(1,0)} ${p(1,r)}
    L${p(1,1-b)} Q${p(1,1)} ${p(1-b,1)} L${p(b,1)}
    Q${p(0,1)} ${p(0,1-b)} L${p(0,r)} Q${p(0,0)} ${p(r,0)}Z`;
}

function speaker(q:Quad){
  const p=plane(q);
  function ring(y:number,r:number) {
    return Array.from({length:32},(_,i)=>{
      const angle=i*Math.PI/16;
      return (i?'L':'M')+p(.5+Math.cos(angle)*r,y+Math.sin(angle)*r*.13/.22);
    }).join('')+'Z';
  }
  return frame(q,.08)+ring(.27,.12)+ring(.64,.33)+ring(.64,.1);
}

export function StudioBoot({progress,projection}:{progress:number;projection?:DeskProjection}) {
  const svg=useRef<SVGSVGElement>(null);
  const [layout,setLayout]=useState<DeskProjection>(drawing);
  const ready=progress===100;
  useLayoutEffect(()=>{
    if(!ready || !projection || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds=svg.current!.getBoundingClientRect();
    const start=performance.now();
    let id:number;
    function step(now:number) {
      const t=Math.max(0,Math.min(1,(now-start-210)/1470));
      const mix=t*t*(3-2*t);
      const next={...drawing};
      for(const key of Object.keys(drawing) as (keyof DeskProjection)[]){
        next[key]=drawing[key].map((value,i)=>{
          const pos=projection![key][i];
          const target=i%2 ? (pos*innerHeight-bounds.top)*182/bounds.height
                           : (pos*innerWidth-bounds.left)*440/bounds.width;
          return value+(target-value)*mix;
        });
      }
      setLayout(next);
      if(t<1) id=requestAnimationFrame(step);
    }
    id=requestAnimationFrame(step);
    return ()=>cancelAnimationFrame(id);
  },[ready,projection]);
  const k=plane(layout.keys), m=plane(layout.main), s=plane(layout.side);
  const [x,y,r,,,b]=layout.cup;

  return (
    <div className="studio-boot" data-ready={ready}>
      <div role="progressbar" aria-label="Loading Dhruv’s studio" aria-valuenow={progress}>
        <svg ref={svg} viewBox="0 0 440 182" aria-hidden="true">
          <defs>
            <g id="desk-lines" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
              {Array.from({length:layout.stack.length/8},(_,i)=>{
                const q=layout.stack.slice(i*8,i*8+8);
                return <path key={i} d={frame(q,.035)} strokeWidth=".95" fill="#070910"/>;
              })}
              <path d={frame(layout.stack.slice(-8),.43)} strokeWidth="1"/>
              <path d={frame(layout.foot,.12)} className="boot-foot"/>
              <path d={frame(layout.portrait,.03)+frame(layout.side)}/>
              <path d={frame(layout.bezel,.035,.117)+frame(layout.main)}/>
              <path d={'M'+m(0,1.06)+' '+m(1,1.06)+'M'+m(.45,1.14)+' '+m(.55,1.14)}/>
              <path d={frame(layout.lid,.035)+frame(layout.laptop)+frame(layout.base)}/>
              <path d={frame(layout.keys)+'M'+k(.07,.32)+' '+k(.93,.32)+'M'+k(.07,.66)+' '+k(.93,.66)}/>
              <path d={speaker(layout.speaker)+speaker(layout.right)} fill="#070910" fillRule="evenodd"/>
              <g transform={`translate(${r} ${y}) scale(${(x-r)/27} ${(b-y)/26})`}>
                <path d="M6 26Q-3 25 1 8Q2 0 5 1L7-3L9 1H18L20-3L22 1Q26 1 27 14Q29 26 21 26ZM26 6C37 2 38 19 27 19M10 10h1m6 0h1"/>
              </g>
            </g>
          </defs>
          <use href="#desk-lines" color="#434b60"/>
          <g style={{clipPath:ready?'none':'inset(0 '+(100-progress)+'% 0 0)'}}>
            <use href="#desk-lines" color="#ccdafa"/>
            <path stroke="#537fff" strokeWidth="2" d={'M'+k(0,1)+' '+k(1,1)+'M'+s(0,1)+' '+s(1,1)}/>
          </g>
          <path fill="none" stroke="#ccdafa" strokeWidth="1.5" className="boot-detail" d="M72 49l6 5-6 5m10 0h10M87 125v24l-19 4 38 3 10-4-19-3v-22M286 174q-4-11 8-11t8 11ZM4 163h109m132 0h18m104 0h41"/>
          <text x="220" y="94" textAnchor="middle" fill="white">{progress}%</text>
        </svg>
        <div><span>Dhruv Rajput</span><span>Loading studio<i /></span></div>
      </div>
    </div>
  );
}
