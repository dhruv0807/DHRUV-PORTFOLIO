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
  c.fillStyle = '#e3e5ea';
  c.textAlign = 'center';
  c.font = 'italic 900 65px Arial';
  c.fillText('lenovo', 1024, 151);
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
  cloth.repeat.set(65, 3);
  cloth.anisotropy = 4;
  part(
    box(0.892, 0.046, 0.026, 0.012),
    new T.MeshStandardMaterial({ map: cloth, roughness: 0.68 }),
    0,
    -0.353,
    -0.012,
    head,
  );
  // Bend the stand in side profile, then sweep across its width.
  const stand = new T.Shape();
  stand.moveTo(0.147, 0);
  stand.lineTo(-0.119, 0);
  stand.bezierCurveTo(-0.2, 0, -0.164, 0.127, -0.119, 0.216);
  stand.lineTo(-0.091, 0.216);
  stand.bezierCurveTo(-0.138, 0.075, -0.158, 0.016, -0.098, 0.016);
  stand.lineTo(0.147, 0.016);
  stand.closePath();
  const support = new T.ExtrudeGeometry(stand, {
    depth: 0.232,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 4,
  }).rotateY(-Math.PI / 2);
  part(support, ink, 0.116, 0.005, 0);
  const foot = shell(0.39, 0.284, 0.042, 0.042, 0.012).rotateX(-Math.PI / 2);
  part(
    foot,
    new T.MeshStandardMaterial({ color: 0x131418, roughness: 0.48, metalness: 0.28 }),
    0,
    0.003,
    0.022,
  ).receiveShadow = true;
  part(
    box(0.039, 0.002, 0.046, 0.001),
    new T.MeshStandardMaterial({ color: 0x1570ab }),
    -0.124,
    0.019,
    0.099,
  );
  part(box(0.035, 0.002, 0.042, 0.001), chrome, -0.081, 0.019, 0.099);
  // Moulded rear cooling slots.
  const vents = new T.InstancedMesh(box(0.004, 0.048, 0.004, 0.001), ink, 54);
  for (let i = 0; i < 54; i++)
    vents.setMatrixAt(i, new T.Matrix4().makeTranslation((i - 26.5) * 0.013, 0.212, -0.107));
  head.add(vents);
}
