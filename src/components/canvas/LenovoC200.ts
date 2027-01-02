import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Reference-based proportions, scaled to the studio's existing displays.
export function fitC200(parent: T.Group, display: T.Mesh) {
  const ink = new T.MeshStandardMaterial({ color: 0x151519, roughness: 0.31, metalness: 0.16 });
  const chrome = new T.MeshStandardMaterial({ color: 0xabaeb6, roughness: 0.24, metalness: 0.62 });
  const lacquer = new T.MeshPhysicalMaterial({
    color: 0x17171c,
    roughness: 0.24,
    clearcoat: 0.82,
    clearcoatRoughness: 0.15,
  });
  function part(
    geometry: T.BufferGeometry,
    material: T.Material,
    x: number,
    y: number,
    z: number,
    owner: T.Object3D = parent,
  ) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    owner.add(mesh);
    return mesh;
  }
  function box(w: number, h: number, d: number, r: number) {
    return new RoundedBoxGeometry(w, h, d, 3, r);
  }
  // Independent radii keep the characteristic generously curved lower corners.
  function shell(w: number, h: number, top: number, bottom: number, depth: number) {
    const s = new T.Shape(),
      x = w / 2,
      y = h / 2;
    s.moveTo(-x + bottom, -y);
    s.lineTo(x - bottom, -y);
    s.quadraticCurveTo(x, -y, x, -y + bottom);
    s.lineTo(x, y - top);
    s.quadraticCurveTo(x, y, x - top, y);
    s.lineTo(-x + top, y);
    s.quadraticCurveTo(-x, y, -x, y - top);
    s.lineTo(-x, -y + bottom);
    s.quadraticCurveTo(-x, -y, -x + bottom, -y);
    return new T.ExtrudeGeometry(s, {
      depth,
      bevelSegments: 3,
      bevelSize: 0.003,
      bevelThickness: 0.003,
      curveSegments: 10,
    });
  }
  const head = new T.Group();
  parent.add(head);
  head.position.y = 0.407;
  head.rotation.x = -0.104;
  part(shell(0.937, 0.685, 0.032, 0.087, 0.072), ink, 0, -0.008, -0.103, head).castShadow = true;
  part(shell(0.956, 0.679, 0.028, 0.082, 0.023), chrome, 0, 0, -0.037, head);
  part(shell(0.956, 0.675, 0.025, 0.085, 0.029), lacquer, 0, 0.002, -0.015, head).castShadow = true;
  part(shell(0.916, 0.519, 0.012, 0.012, 0.005), chrome, 0, 0.023, 0.019, head);
  part(shell(0.901, 0.505, 0.008, 0.008, 0.003), ink, 0, 0.023, 0.029, head);
  for (const child of head.children) child.name="original-shell";
  display.scale.set(0.89 / 0.98, 0.500625 / 0.54, 1);
  display.position.set(0, 0.023, 0.037);
  head.add(display);
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 256;
  const c = canvas.getContext('2d')!;
  // Draw the period lowercase badge with squared terminals and a forward slant.
  c.save();
  c.translate(911,148);
  c.transform(1,0,-.21,1,0,0);
  const foil=c.createLinearGradient(0,-46,0,0);
  foil.addColorStop(0,'#adb3bd');
  foil.addColorStop(.42,'#ffffff');
  foil.addColorStop(1,'#d6d9df');
  c.fillStyle=foil;
  c.fillRect(0,-46,12,46);
  const glyph=(left:number,path:string)=>{
    c.save();
    c.translate(left,0);
    c.fill(new Path2D(path),'evenodd');
    c.restore();
  };
  glyph(15,'M40 -13 H12 Q14 -4 34 -10 L36 -2 Q31 1 20 1 Q0 1 0 -16 Q0 -34 21 -34 Q42 -34 40 -13 Z M12 -20 H29 Q28 -27 21 -27 Q14 -27 12 -20 Z');
  glyph(58,'M0 0 V-33 H12 V-29 Q19 -35 27 -34 Q40 -34 40 -21 V0 H28 V-18 Q28 -28 20 -25 Q12 -24 12 -18 V0 Z');
  for(const left of [101,183])glyph(left,'M0 -16 Q0 -34 21 -34 Q42 -34 42 -16 Q42 1 21 1 Q0 1 0 -16 Z M12 -16 Q12 -25 21 -25 Q30 -25 30 -16 Q30 -7 21 -7 Q12 -7 12 -16 Z');
  glyph(142,'M0 -33 H13 L21 -10 L30 -33 H43 L28 0 H14 Z');
  c.restore();
  c.fillStyle = '#c8ced8';
  c.font = '28px Arial';
  for (const [i, t] of ['☼', '−', '+', '⏻'].entries()) c.fillText(t, 1536 + i * 111, 138);
  const print = new T.CanvasTexture(canvas);
  print.colorSpace = T.SRGBColorSpace;
  print.anisotropy = 4;
  part(
    new T.PlaneGeometry(0.92, 0.115),
    new T.MeshBasicMaterial({ map: print, transparent: true, depthWrite: false }),
    0,
    -0.281,
    0.025,
    head,
  );
  const circles: T.BufferGeometry[] = [];
  function disc(x: number, y: number, r: number, z: number) {
    const geo = new T.CylinderGeometry(r, r, 0.004, 32).rotateX(Math.PI / 2).translate(x, y, z);
    circles.push(geo);
  }
  for (let i = 0; i < 4; i++) disc(0.23 + i * 0.04986, -0.281, i === 3 ? 0.021 : 0.015, 0.021);
  disc(0, 0.31, 0.013, 0.02);
  disc(-0.03, 0.31, 0.003, 0.02);
  part(
    mergeGeometries(circles)!,
    new T.MeshStandardMaterial({ color: 0x303136, metalness: 0.32, roughness: 0.42 }),
    0,
    0,
    0,
    head,
  );
  circles.forEach((g) => g.dispose());
  part(
    new T.SphereGeometry(0.0075, 16, 10),
    new T.MeshPhysicalMaterial({ color: 0x10264a, clearcoat: 1, roughness: 0.09 }),
    0,
    0.31,
    0.02,
    head,
  );
  part(
    new T.SphereGeometry(0.0025, 10, 8),
    new T.MeshBasicMaterial({ color: 0x91dbff }),
    0.407,
    -0.281,
    0.021,
    head,
  );
  const trim: T.BufferGeometry[] = [];
  for (let i=0;i<4;i++) {
    const radius=i===3 ? .021 : .015;
    trim.push(new T.TorusGeometry(radius,.00085,6,48).translate(.23+i*.04986,-.281,.022));
  }
  trim.push(new T.TorusGeometry(.011,.001,6,40).translate(0,.31,.022));
  part(mergeGeometries(trim)!,chrome,0,0,0,head);
  trim.forEach(g=>g.dispose());
  // A specular catchlight inside the webcam's protective glass.
  part(new T.SphereGeometry(.0013,10,6),new T.MeshBasicMaterial({color:0xb5d3ee}),-.002,.312,.027,head);
  const grille = document.createElement('canvas');
  grille.width = 64;
  grille.height = 64;
  const g = grille.getContext('2d')!;
  g.fillStyle = '#42434a';
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#050507';
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      g.beginPath();
      g.arc(5 + 16 * i + (j % 2) * 8, 8 + 16 * j, 5, 0, 2 * Math.PI);
      g.fill();
    }
  const cloth = new T.CanvasTexture(grille);
  cloth.colorSpace = T.SRGBColorSpace;
  cloth.wrapS = cloth.wrapT = T.RepeatWrapping;
  cloth.repeat.set(82,3);
  cloth.anisotropy=8;
  // Wrap the grille up both corner radii and roll the bottom lip under the case.
  const grilleGeo=new T.PlaneGeometry(1,1,160,12);
  const pos=grilleGeo.attributes.position;
  const uv=grilleGeo.attributes.uv;
  for(let i=0;i<pos.count;i++){
    const u=uv.getX(i)*2-1, v=uv.getY(i);
    const arc=Math.max(0,Math.abs(u)*.49-.394)/.096*1.32;
    const radius=.085+.034*(1-v)*(1-.87*(1-Math.cos(arc)));
    const x=Math.sign(u)*(Math.min(.394,Math.abs(u)*.49)+radius*Math.sin(arc));
    const y=-.252-radius*Math.cos(arc)+.004;
    const z=.009-.029*(1-v)**2-.014*(1-Math.cos(arc));
    pos.setXYZ(i,x,y,z);
  }
  grilleGeo.computeVertexNormals();
  part(grilleGeo,new T.MeshStandardMaterial({map:cloth,roughness:.66,side:T.DoubleSide}),0,0,0,head);
  // Bend the stand in side profile, then sweep across its width.
  const stand = new T.Shape();
  stand.moveTo(-0.075, 0);
  stand.lineTo(-0.119, 0);
  stand.bezierCurveTo(-0.2, 0, -0.164, 0.127, -0.119, 0.216);
  stand.lineTo(-0.091, 0.216);
  stand.bezierCurveTo(-0.138, 0.075, -0.158, 0.016, -0.098, 0.016);
  stand.lineTo(-0.075, 0.016);
  stand.closePath();
  const support = new T.ExtrudeGeometry(stand, {
    depth: 0.232,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 4,
  }).rotateY(-Math.PI / 2);
  const graphite = new T.MeshPhysicalMaterial({
    color:0x090a0c,roughness:.72,metalness:0,specularIntensity:.12
  });
  // Keep the black foot neutral under the amber practical light.
  graphite.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float value=dot(outgoingLight,vec3(.2126,.7152,.0722));
      outgoingLight=vec3(.92,.95,1.)*(.002+.018*value/(.035+value));
      #include <opaque_fragment>
    `);
  };
  part(support, graphite, 0.116, 0.005, -0.022).receiveShadow=true;
  const foot = shell(0.39, 0.284, 0.042, 0.042, 0.012).rotateX(-Math.PI / 2);
  part(
    foot,
    graphite,
    0,
    0.003,
    0.022,
  ).receiveShadow = true;
  const sticker=document.createElement('canvas');
  sticker.width=256;
  sticker.height=300;
  const label=sticker.getContext('2d')!;
  const blue=label.createLinearGradient(0,0,220,300);
  blue.addColorStop(0,'#59c3ef');
  blue.addColorStop(.5,'#0655a1');
  blue.addColorStop(1,'#072f55');
  label.fillStyle=blue;
  label.fillRect(0,0,256,300);
  label.textAlign='center';
  label.fillStyle='#fff';
  label.font='italic bold 74px Arial';
  label.fillText('intel',128,105);
  label.font='bold 61px Arial';
  label.fillText('Atom',128,190);
  label.font='32px Arial';
  label.fillText('INSIDE',128,255);
  const decal=new T.CanvasTexture(sticker);
  decal.colorSpace=T.SRGBColorSpace;
  decal.anisotropy=8;
  part(box(.039,.001,.046,.0004),chrome,-.145,.0185,.099);
  part(new T.PlaneGeometry(.037,.044),new T.MeshStandardMaterial({map:decal,roughness:.45}),-.145,.0191,.099).rotation.x=-Math.PI/2;
  // Moulded rear cooling slots.
  const vents = new T.InstancedMesh(box(0.004, 0.048, 0.004, 0.001), ink, 54);
  for (let i = 0; i < 54; i++)
    vents.setMatrixAt(i, new T.Matrix4().makeTranslation((i - 26.5) * 0.013, 0.212, -0.107));
  head.add(vents);
}
