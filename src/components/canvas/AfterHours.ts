import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function compactCamera() {
  const group = new T.Group();
  const silver = new T.MeshStandardMaterial({ color: 0xe4ded4, metalness: 0.48, roughness: 0.29 });
  const graphite = new T.MeshStandardMaterial({ color: 0x252224, roughness: 0.28 });
  const glass = new T.MeshPhysicalMaterial({
    color: 0x153349,
    metalness: 0.64,
    roughness: 0.09,
    clearcoat: 1,
  });
  const parts = new Map<T.Material, T.BufferGeometry[]>();
  function add(g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) {
    const geometry = g.index ? g.toNonIndexed() : g;
    geometry.translate(x, y, z);
    if (!parts.has(m)) parts.set(m, []);
    parts.get(m)!.push(geometry);
  }
  const box = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r);
  add(box(0.162, 0.096, 0.044, 0.011), silver, 0, 0, 0);
  add(box(0.164, 0.094, 0.005, 0.002), graphite, 0, 0, -0.01);
  add(box(0.025, 0.087, 0.013, 0.006), silver, -0.064, 0, 0.022);
  add(box(0.037, 0.012, 0.003, 0.001), graphite, -0.025, 0.033, 0.022);
  add(box(0.034, 0.009, 0.003, 0.001), new T.MeshStandardMaterial({ color: 0xfff6cc }), -0.025, 0.033, 0.023);
  add(new T.CylinderGeometry(0.011, 0.011, 0.005, 28), silver, -0.053, 0.049, 0);
  add(new T.CylinderGeometry(0.005, 0.005, 0.003, 24), graphite, -0.029, 0.048, 0);
  const barrel = (r: number, z: number, m: T.Material) =>
    add(new T.CylinderGeometry(r, r, 0.009, 64).rotateX(Math.PI / 2), m, 0.027, -0.003, z);
  barrel(0.041, 0.026, graphite);
  barrel(0.038, 0.032, silver);
  barrel(0.033, 0.038, graphite);
  barrel(0.029, 0.044, silver);
  barrel(0.025, 0.05, graphite);
  barrel(0.018, 0.055, glass);
  add(new T.TorusGeometry(0.014, 0.0007, 6, 44), graphite, 0.027, -0.003, 0.06);
  add(new T.SphereGeometry(0.003, 10, 8), silver, 0.034, 0.004, 0.059);
  // Recessed aperture, coated front element and two machined lens rings.
  barrel(.010,.056,graphite)
  add(new T.SphereGeometry(.016,36,18).scale(1,1,.23),new T.MeshPhysicalMaterial({color:0x193558,roughness:.08,clearcoat:1,iridescence:.8,transparent:true,opacity:.67}),.027,-.003,.0608)
  for(const radius of [.021,.023,.031])add(new T.TorusGeometry(radius,.00038,6,64),silver,.027,-.003,radius>.03?.043:.055)
  for(let i=0;i<12;i++)add(box(.00065,.008,.0005,.0002),silver,-.040+i*.0027,.033,.0247)
  for(let i=0;i<3;i++)add(new T.SphereGeometry(.0012,8,6),graphite,-.046+i*.004,.013,.0224)
  const ring=document.createElement('canvas');ring.width=ring.height=512;
  const pen=ring.getContext('2d')!;pen.translate(256,256);pen.fillStyle='#f1efde';pen.font='bold 19px monospace';
  const words='DIGICAM    •    OPTICAL ZOOM 3×    •    5.8–17.4mm    •    ';
  for(const letter of words){pen.fillText(letter,-6,-206);pen.rotate(Math.PI*2/words.length)}
  const lettering=new T.CanvasTexture(ring);lettering.colorSpace=T.SRGBColorSpace;
  add(new T.PlaneGeometry(.048,.048),new T.MeshBasicMaterial({map:lettering,transparent:true,depthWrite:false}),.027,-.003,.0558)
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 80;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#242326';
  ctx.font = 'bold 46px Arial';
  ctx.fillText('DIGICAM', 5, 55);
  const label = new T.CanvasTexture(c);
  label.colorSpace = T.SRGBColorSpace;
  add(
    new T.PlaneGeometry(0.039, 0.012),
    new T.MeshBasicMaterial({ map: label, transparent: true }),
    -0.031,
    -0.026,
    0.0226,
  );
  for (const [mat, pieces] of parts) {
    const mesh = new T.Mesh(mergeGeometries(pieces)!, mat);
    mesh.name = 'digicam';
    mesh.castShadow = true;
    group.add(mesh);
    pieces.forEach((g) => g.dispose());
  }
  group.position.set(0.532, 0.83, 0.208);
  group.rotation.y = -0.19;
  return group;
}

export function warmLights(room: T.Group) {
  const path = new T.CatmullRomCurve3(
    [
      [-3.3, 2.92],
      [-2, 2.35],
      [-0.55, 2.59],
      [0.72, 2.13],
      [2.3, 2.56],
    ].map(([x, y]) => new T.Vector3(x, y, -3.01)),
  );
  room.add(
    new T.Mesh(new T.TubeGeometry(path, 64, 0.006, 5), new T.MeshStandardMaterial({ color: 0x2a201a })),
  );
  const bulbs = new T.InstancedMesh(
    new T.SphereGeometry(0.024, 12, 8),
    new T.MeshBasicMaterial({ color: 0xffeab8, toneMapped: false }),
    23,
  );
  const glow = new T.InstancedMesh(
    new T.PlaneGeometry(0.53, 0.53),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;void main(){float d=length(v-.5);gl_FragColor=vec4(1.,.48,.13,.66*exp(-10.*d)*(1.-smoothstep(.32,.5,d)));}',
    }),
    23,
  );
  for (let i = 0; i < 23; i++) {
    const pose = new T.Matrix4().setPosition(path.getPointAt(i / 22));
    bulbs.setMatrixAt(i, pose);
    glow.setMatrixAt(i, pose);
  }
  room.add(bulbs, glow);
  return (on: boolean) => {
    bulbs.visible = glow.visible = on;
  };
}
