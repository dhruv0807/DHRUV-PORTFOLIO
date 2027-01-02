import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function timber(refresh: () => void, manager: T.LoadingManager) {
  const loader = new T.TextureLoader(manager);
  const map = loader.load('/oak-Diffuse.webp', refresh);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({
    map,
    normalMap: loader.load('/oak-nor_gl.webp', refresh),
    normalScale: new T.Vector2(0.48, 0.48),
    roughnessMap: loader.load('/oak-Rough.webp', refresh),
    roughness: 0.85,
  });
}

// Procedural strip lights reflected in the brushed enclosures and glazed surfaces.
export function studioReflections() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const wash = ctx.createLinearGradient(0, 0, 0, 256);
  wash.addColorStop(0, '#aec4e8');
  wash.addColorStop(0.54, '#506076');
  wash.addColorStop(1, '#231813');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#fff2da';
  ctx.fillRect(48, 44, 96, 60);
  ctx.fillStyle = '#cefcff';
  ctx.fillRect(320, 32, 18, 106);
  ctx.fillRect(346, 32, 12, 106);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.mapping = T.EquirectangularReflectionMapping;
  return texture;
}

export function keybed(parent: T.Object3D) {
  const rows = [
    ['esc', ...Array.from({length:12},(_,i)=>'F'+(i+1)), '◎'],
    [...'`1234567890-=', 'delete'],
    ['tab', ...'QWERTYUIOP[]', '\\'],
    ['caps lock', ..."ASDFGHJKL;'", 'return'],
    ['shift', ...'ZXCVBNM,./', 'shift'],
    ['fn','control','option','command','','command','option','←','↑','→'],
  ];
  const widths = [[1.5,...Array(12).fill(1),1.5],[...Array(13).fill(1),2],
    [1.5,...Array(12).fill(1),1.5],[1.75,...Array(11).fill(1),2.25],
    [2.25,...Array(10).fill(1),2.75],[1,1,1,1.25,5.5,1.25,1,1,1,1]];
  // Three instanced layers keep the key travel, lighting and wells independent.
  const shape=new RoundedBoxGeometry(.017,.002,.017,3,.00095);
  const caps=new T.InstancedMesh(shape,new T.MeshPhysicalMaterial({
    color:0x15161a,roughness:.48,clearcoat:.11,clearcoatRoughness:.36
  }),78);
  const wells=new T.InstancedMesh(shape,new T.MeshStandardMaterial({color:0x101115,roughness:.72}),78);
  const light=new T.InstancedMesh(shape,new T.MeshBasicMaterial({color:0xb6c9e1,toneMapped:false}),78);
  const atlas=document.createElement('canvas');
  atlas.width=2880;
  atlas.height=1000;
  const c=atlas.getContext('2d')!;
  c.textAlign='center';
  c.textBaseline='middle';
  c.fillStyle='#fff';
  c.shadowColor='#cbe3ff';
  c.shadowBlur=10;
  const transform=new T.Matrix4();
  let index=0;
  function cap(x:number,z:number,w:number,h:number,label:string) {
    const layer=(obj:T.InstancedMesh,gap:number,y:number,depth:number)=>{
      transform.makeScale((w-gap)/.017,depth/.002,(h-gap)/.017).setPosition(x,y,z);
      obj.setMatrixAt(index,transform);
    };
    layer(wells,.00085,.00817,.00017);
    layer(light,.00127,.00852,.00038);
    layer(caps,.00245,.00919,.00191);
    index++;
    if(label==='◎'){
      const touch=new T.Mesh(new T.CylinderGeometry(.0065,.0065,.00032,40),
        new T.MeshStandardMaterial({color:0x090a0e,metalness:.35,roughness:.25}));
      touch.position.set(x,.01021,z);
      parent.add(touch);
      return;
    }
    const px=(x+.18)*8000, py=(z+.1065)*8000;
    const text=(value:string,size:number,dy=0)=>{
      c.font='600 '+size+'px Arial';
      c.fillText(value,px,py+dy);
    };
    if(/^F[0-9]+$/.test(label)){
      text(['☼','☀','▥','⌕','♩','☾','◀◀','▶Ⅱ','▶▶','◁','◁)','◁))'][Number(label.slice(1))-1],27,-17);
      text(label,19,26);
    }else if(['command','option','control'].includes(label)){
      text(label==='command'?'⌘':label==='option'?'⌥':'⌃',31,-19);
      text(label,19,32);
    }else if(rows[1].includes(label)&&label!=='delete'){
      text('~!@#$%^&*()_+'[rows[1].indexOf(label)],28,-23);
      text(label,28,22);
    }else text(label,label.length>1?25:43);
  }
  rows.forEach((row,r)=>{
    let left=-.1425;
    row.forEach((label,j)=>{
      const w=widths[r][j]*.019, x=left+w/2, z=-.0915+r*.019;
      if(r===5 && j>=7){
        if(j===8)cap(x,z-.00475,w,.0095,'↑');
        cap(x,z+.00475,w,.0095,j===8?'↓':label);
      }else cap(x,z,w,.019,label);
      left+=w;
    });
  });
  // A second print keeps small illuminated strokes legible after mipmapping.
  c.shadowBlur=0;
  c.drawImage(atlas,0,0);
  parent.add(wells,light,caps);
  const map=new T.CanvasTexture(atlas);
  map.anisotropy=8;
  const labels=new T.Mesh(new T.PlaneGeometry(.36,.125),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
  labels.rotation.x=-Math.PI/2;
  labels.position.set(0,.01018,-.044);
  parent.add(labels);
}

export function turned(profile: number[][]) {
  return new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    48,
  );
}

export function leafBlade() {
  const blade = new T.PlaneGeometry(1, 1, 12, 24);
  const p = blade.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2,
      v = p.getY(i) + 0.5;
    const notch = 1 - 0.37 * Math.pow(Math.max(0, Math.sin(39 * v + u)), 8) * Math.pow(Math.abs(u), 3);
    p.setXYZ(
      i,
      0.14 * u * Math.pow(Math.sin(Math.PI * v), 0.66) * notch,
      (v - 0.5) * 0.4,
      0.04 * Math.abs(u) - 0.12 * v * v,
    );
  }
  blade.computeVertexNormals();
  return blade;
}

export function glaze() {
  const geo = new T.TorusGeometry(0.038, 0.0168, 24, 96);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = Math.atan2(y, x);
    const drip = Math.pow(0.5 + 0.5 * Math.sin(11 * a + Math.cos(5 * a)), 5);
    const edge = T.MathUtils.smoothstep(Math.hypot(x, y), 0.041, 0.054);
    p.setZ(i, z + edge * drip * 0.009 + 0.0007 * Math.sin(a * 8));
  }
  geo.computeVertexNormals();
  return geo;
}
