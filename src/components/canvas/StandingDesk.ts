import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function standingDesk() {
  const desk = new T.Group();
  const laminate = new T.MeshStandardMaterial({color:0xf5f5f2,roughness:.56});
  const enamel = new T.MeshStandardMaterial({color:0xe5e7ea,roughness:.38,metalness:.16});
  const trim = new T.MeshStandardMaterial({color:0xbcbfc5,roughness:.54});
  const rubber = new T.MeshStandardMaterial({color:0x16171a,roughness:.67});
  function part(geo:T.BufferGeometry, mat:T.Material, x:number,y:number,z:number){
    const mesh=new T.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    desk.add(mesh);
    return mesh;
  }
  function block(x:number,y:number,z:number,w:number,h:number,d:number,r:number,mat:T.Material){
    return part(new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z);
  }
  // Keep the contact plane of the existing equipment at 775 mm.
  const top=new T.Shape();
  top.absarc(1.258,-.483,.038,-Math.PI/2,0);
  top.absarc(1.258,.483,.038,0,Math.PI/2);
  top.absarc(-1.258,.483,.038,Math.PI/2,Math.PI);
  top.absarc(-1.258,-.483,.038,Math.PI,Math.PI*1.5);
  top.closePath();
  const port=new T.Path();
  port.absarc(1.105,.413,.046,0,2*Math.PI,true);
  top.holes.push(port);
  const slab=new T.ExtrudeGeometry(top,{depth:.028,bevelThickness:.004,bevelSize:.004,bevelSegments:4});
  slab.rotateX(-Math.PI/2);
  part(slab,laminate,0,.743,0);
  part(new T.CylinderGeometry(.049,.049,.004,48),rubber,1.105,.776,-.413);
  part(new T.CylinderGeometry(.041,.041,.002,48),new T.MeshStandardMaterial({color:0x343539}),1.105,.779,-.413);
  block(1.105,.78,-.438,.031,.002,.01,.001,rubber);

  block(0,.687,-.045,1.88,.068,.094,.006,enamel);
  for(const x of [-.95,.95]){
    block(x,.718,-.045,.125,.042,.76,.009,enamel);
    block(x,.544,-.045,.096,.323,.087,.006,enamel);
    block(x,.396,-.045,.107,.009,.098,.003,trim);
    block(x,.231,-.045,.11,.322,.101,.007,enamel);
    block(x,.047,-.045,.123,.056,.91,.019,enamel);
    for(const z of [-.433,.343])
      part(new T.CylinderGeometry(.037,.035,.014,24),rubber,x,.012,z);
  }

  // Low-profile controller, angled up to face the seated viewer.
  block(.798,.731,.463,.205,.016,.097,.005,enamel);
  const panel=block(.798,.699,.508,.215,.053,.034,.014,rubber);
  panel.rotation.x=-.32;
  const canvas=document.createElement('canvas');
  canvas.width=768; canvas.height=160;
  const g=canvas.getContext('2d')!;
  g.fillStyle='#141519'; g.fillRect(0,0,768,160);
  g.textAlign='center'; g.textBaseline='middle';
  g.font='bold 58px monospace'; g.fillStyle='#bde6ff'; g.fillText('77.5',105,83);
  ['∧','∨','1','2','M'].forEach((key,i)=>{
    const x=271+i*105;
    g.beginPath(); g.arc(x,80,43,0,Math.PI*2); g.fillStyle='#303135'; g.fill();
    g.font='44px Arial'; g.fillStyle='#eee'; g.fillText(key,x,82);
  });
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(.188,.038),new T.MeshBasicMaterial({map,toneMapped:false}));
  face.position.z=.0172;
  panel.add(face);
  return { desk, laminate };
}
