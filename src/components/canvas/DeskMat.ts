import * as T from 'three';

// Trace level curves of a continuous height field across the entire fabric.
function print() {
  const canvas = document.createElement('canvas');
  canvas.width = 3600;
  canvas.height = 1300;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#fafaf8';
  c.fillRect(0, 0, 3600, 1300);
  const { sin, cos } = Math;
  function height(x: number, y: number) {
    const u = x / 65 + .39 * sin(y / 34) + .15 * cos((x-y) / 19);
    const v = y / 54 + .36 * cos(x / 47) + .16 * sin((x+y) / 27);
    return 4.7*sin(u+.8*v) + 3.9*cos(1.55*u-v) + 2.1*sin(2.2*v+.6*u)
      + .64*cos(3.7*u+2*v) + .41*sin(4.3*v-2.5*u);
  }
  c.strokeStyle = '#242529';
  c.lineWidth = 4.2;
  c.lineCap = 'round';
  c.beginPath();
  let row = Array.from({length:721}, (_,x) => height(x,0));
  for(let y=0;y<260;y++) {
    const next = row.map((_,x) => height(x,y+1));
    for(let x=0;x<720;x++) {
      const a=row[x], b=row[x+1], d=next[x], e=next[x+1];
      const high=Math.max(a,b,d,e);
      for(let l=Math.ceil(Math.min(a,b,d,e)); l<=high;l++) {
        const pts:number[]=[];
        if((a<l)!=(b<l)) pts.push((l-a)/(b-a),0);
        if((b<l)!=(e<l)) pts.push(1,(l-b)/(e-b));
        if((e<l)!=(d<l)) pts.push((l-d)/(e-d),1);
        if((a<l)!=(d<l)) pts.push(0,(l-a)/(d-a));
        for(let i=0;i<pts.length;i+=4) {
          c.moveTo(5*(x+pts[i]),5*(y+pts[i+1]));
          c.lineTo(5*(x+pts[i+2]),5*(y+pts[i+3]));
        }
      }
    }
    row=next;
  }
  c.stroke();
  c.beginPath();
  c.roundRect(8,8,3584,1284,51);
  c.lineWidth=16;
  c.strokeStyle='#c4c4c2';
  c.stroke();
  c.setLineDash([2,2]);
  c.lineWidth=13;
  c.strokeStyle='#fafaf7';
  c.stroke();
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=8;
  return map;
}

export function deskMat() {
  const outline=new T.Shape();
  outline.moveTo(-.87,-.325);
  outline.lineTo(.87,-.325);
  outline.absarc(.87,-.295,.03,-Math.PI/2,0);
  outline.absarc(.87,.295,.03,0,Math.PI/2);
  outline.absarc(-.87,.295,.03,Math.PI/2,Math.PI);
  outline.absarc(-.87,-.295,.03,Math.PI,1.5*Math.PI);
  const geo=new T.ExtrudeGeometry(outline,{
    depth:.004,bevelSize:.001,bevelThickness:.001,bevelSegments:3
  });
  const {position,uv}=geo.attributes;
  for(let i=0;i<position.count;i++)
    uv.setXY(i,.5+position.getX(i)/1.8,.5+position.getY(i)/.65);
  const cloth=new T.MeshStandardMaterial({map:print(),roughness:.94});
  // Falloff from the keyboard footprint, modulated by the printed fabric.
  cloth.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 local=(vMapUv-.5)*vec2(2.07,-.65)-vec2(0.,.05);
      vec2 outside=max(abs(local)-vec2(.204,.064),0.);
      float d=length(outside);
      float spill=.77*exp(-d*48.)+.21*exp(-d*23.);
      outgoingLight*=vec3(1.)-spill*vec3(.99,.81,.02);
      outgoingLight+=diffuseColor.rgb*vec3(.006,.09,1.4)*spill;
      #include <opaque_fragment>
    `);
  };
  const pad=new T.Mesh(geo,[
    cloth,
    new T.MeshStandardMaterial({color:0xc5c5c3,roughness:.86})
  ]);
  pad.scale.x=1.15;
  pad.rotation.x=-Math.PI/2;
  pad.position.set(0,.776,.05);
  pad.receiveShadow=true;
  return pad;
}
