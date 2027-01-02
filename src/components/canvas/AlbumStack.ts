import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import favorites from '../../favorites.json';

const angles = [-.08,.22,-.2,.04,.13,-.24,.08,-.13,.18];
const albums = [8,0,4,7,3,1,2,6,9];
const colors = ['#e5e8d9','#dcbaa4','#11131c','#4a3831','#dbe9ea','#81235f','#151516','#b19760','#111219'];

function print(width:number,height:number,paint:(c:CanvasRenderingContext2D)=>void){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  paint(canvas.getContext('2d')!);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=8;
  return map;
}

// A custom black pressing with concentric, overlapping colour separations.
function label(){
  return print(768,768,c=>{
    c.fillStyle='#08090f';c.fillRect(0,0,768,768);
    c.translate(384,384);
    const palette=['#12cde3','#fd7a0b','#3298ef','#ce06ab','#aeeb17','#721ec5'];
    for(let i=0;i<8;i++){
      c.save();
      c.rotate(i*.785+.19);
      c.translate(i%2?325:220,0);
      c.rotate(.42+i*.93);
      c.beginPath();c.moveTo(-130,0);
      c.quadraticCurveTo(8,-155,134,0);c.quadraticCurveTo(8,155,-130,0);c.clip();
      for(let j=0;j<5;j++){
        c.fillStyle=palette[(i*2+j+Math.floor(i/3))%6];
        c.beginPath();c.arc(25,44,168-j*33,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    for(let r=104;r<384;r+=3){
      c.strokeStyle='rgba(210,225,255,.11)';
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
    }
    const sheen=c.createConicGradient(0,0,0);
    for(let i=0;i<4;i++){
      sheen.addColorStop(i/4,'#ffffff00');
      sheen.addColorStop(i/4+.05,'#e5f4ff63');
      sheen.addColorStop(i/4+.1,'#ffffff00');
    }
    c.fillStyle=sheen;c.fillRect(-384,-384,768,768);
  });
}

export function albumStack(){
  const group=new T.Group();
  group.position.set(-.735,.782,.221);
  const walls:T.BufferGeometry[]=[], trays:T.BufferGeometry[]=[], spines:T.BufferGeometry[]=[];
  const edge=new T.MeshPhysicalMaterial({color:0xcde5ed,roughness:.15,metalness:.32,clearcoat:1,transparent:true,opacity:.46,depthWrite:false});
  const dark=new T.MeshStandardMaterial({color:0x0b0c11,roughness:.42,metalness:.68,envMapIntensity:.22});
  const titles=print(1024,64*albums.length,c=>{
    albums.forEach((id,i)=>{
      const record=favorites[id];
      c.fillStyle=colors[i]; c.fillRect(0,i*64,1024,64);
      c.fillStyle=[0,1,4,7].includes(i)?'#161729':'#f2f4f8';
      c.font='bold 37px Arial';c.fillText(record.album.toUpperCase(),38,i*64+45,590);
      c.font='30px monospace';c.textAlign='right';c.fillText(record.artist,990,i*64+43,320);c.textAlign='left';
    });
  });
  const cases=angles.map((a,i)=>{
    const pose=new T.Object3D();
    pose.rotation.y=a;
    pose.position.set(Math.sin(i*4)*.009,.008+i*.016,Math.cos(i*3)*.004);
    pose.updateMatrix();
    const part=(bin:T.BufferGeometry[],w:number,h:number,d:number,x:number,y:number,z:number)=>{
      const mesh=new RoundedBoxGeometry(w,h,d,1,.001);
      bin.push(mesh.translate(x,y,z).applyMatrix4(pose.matrix));
    };
    part(trays,.21,.011,.18,0,0,0);
    for(const x of [-.108,.108])part(walls,.004,.015,.19,x,0,0);
    for(const z of [-.094,.094])part(walls,.218,.014,.002,0,0,z);
    part(walls,.012,.005,.187,-.1,.006,0);
    for(const z of [-.094,.094]){
      part(walls,.218,.002,.002,0,.007,z);
      for(const x of [-.064,.064])part(walls,.015,.006,.004,x,.005,z);
    }
    const spine=new T.PlaneGeometry(.203,.011);
    const uv=spine.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+.98-.96*uv.getY(j))/albums.length);
    spines.push(spine.translate(0,0,.093).applyMatrix4(pose.matrix));
    group.add(pose);
    return pose;
  });
  for(const [parts,mat] of [[trays,dark],[walls,edge],[spines,new T.MeshBasicMaterial({map:titles})]] as const){
    const mesh=new T.Mesh(mergeGeometries(parts),mat);
    mesh.castShadow=parts===trays;
    group.add(mesh);
    parts.forEach(p=>p.dispose());
  }
  const top=cases[cases.length-1];
  const disc=new T.Mesh(new T.RingGeometry(.02,.087,96),new T.MeshBasicMaterial({map:label(),toneMapped:false}));
  const uv=disc.geometry.attributes.uv;
  const pos=disc.geometry.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+pos.getX(i)/.174,.5+pos.getY(i)/.174);
  disc.rotation.x=-Math.PI/2;disc.position.set(.006,.006,0);top.add(disc);
  const lid=new T.Mesh(new T.PlaneGeometry(.213,.186),new T.MeshBasicMaterial({
    map:print(256,256,c=>{
      const shine=c.createLinearGradient(0,0,256,162);
      shine.addColorStop(0,'#c1eaff48');
      shine.addColorStop(.37,'#b7ddff08');
      shine.addColorStop(.65,'#ecfdff02');
      shine.addColorStop(.68,'#faffff42');
      shine.addColorStop(1,'#b7ddff08');
      c.fillStyle=shine;c.fillRect(0,0,256,256);
      c.strokeStyle='#deeeffbb';c.lineWidth=3;c.strokeRect(2,2,252,252);
    }),transparent:true,depthWrite:false
  }));
  lid.rotation.x=-Math.PI/2;lid.position.y=.008;top.add(lid);
  const chrome=new T.MeshStandardMaterial({color:0xc6d5ec,metalness:.65,roughness:.19});
  for(const r of [.01,.02,.023,.087]){
    const ring=new T.Mesh(new T.TorusGeometry(r,.00095,6,80),chrome);
    ring.rotation.x=-Math.PI/2;ring.position.copy(disc.position);top.add(ring);
  }
  group.traverse(m=>m.name='album-stack');
  return {group,cases};
}
