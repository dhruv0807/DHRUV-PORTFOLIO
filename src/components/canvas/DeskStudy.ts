import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function portraitStand(parent: T.Group, body: T.Material, metal: T.Material) {
  function add(geometry: T.BufferGeometry, material: T.Material, x: number, y: number, z: number) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  // The top of the felt pad is six millimetres above the desktop.
  add(new RoundedBoxGeometry(0.244, 0.015, 0.175, 3, 0.007), metal, 0, 0.014, -0.045);
  add(new RoundedBoxGeometry(0.212, 0.006, 0.146, 2, 0.003), body, 0, 0.008, -0.046);
  add(new RoundedBoxGeometry(0.058, 0.363, 0.033, 3, 0.009), metal, 0, 0.198, -0.076).rotation.x = -0.085;
  add(new RoundedBoxGeometry(0.09, 0.107, 0.018, 3, 0.006), body, 0, 0.352, -0.022);
  add(new T.CylinderGeometry(0.026, 0.026, 0.086, 32), metal, 0, 0.348, -0.069).rotation.z = Math.PI / 2;
  add(new RoundedBoxGeometry(0.056, 0.035, 0.048, 2, 0.006), body, 0, 0.348, -0.05);
}

export function ceramicBody() {
  const profile = [
    [0.001, -0.047],
    [0.029, -0.047],
    [0.032, -0.046],
    [0.036, -0.042],
    [0.04, -0.035],
    [0.043, -0.022],
    [0.044, -0.009],
    [0.0438, 0.004],
    [0.042, 0.024],
    [0.041, 0.038],
    [0.042, 0.047],
  ];
  const surface = new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    80,
  );
  const { position, uv } = surface.attributes;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (position.getY(i) + 0.047) / 0.094);
  return surface;
}

export function coffee() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d')!;
  const background = ctx.createRadialGradient(240, 284, 20, 256, 256, 256);
  background.addColorStop(0, '#884018');
  background.addColorStop(0.78, '#ad5c25');
  background.addColorStop(0.96, '#efbc70');
  background.addColorStop(1, '#54200b');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 512, 512);
  ctx.translate(256, 256);
  ctx.rotate(-0.38);
  ctx.fillStyle = '#fff0ce';
  for (let j = 0; j < 9; j++) {
    const y = 141 - 32 * j,
      w = 145 * Math.sin((j + 1) * 0.305);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.5 * s, y, w * s, y - 81, w * s, y - 55);
      ctx.bezierCurveTo(w * s, y - 24, w * 0.4 * s, y + 22, 0, y + 20);
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.moveTo(0, 182);
  ctx.lineTo(-8, -103);
  ctx.lineTo(8, -103);
  ctx.fill();
  let seed = 123;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 3900; i++) {
    const a = random() * 2 * Math.PI,
      r = 238 - 110 * random() ** 4;
    ctx.fillStyle = i % 2 ? '#fff3d550' : '#74300d30';
    ctx.beginPath();
    ctx.arc(r * Math.cos(a), r * Math.sin(a), random() ** 4 * 3 + 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// The pastry, glaze and sugar all share a slightly uneven centreline.
function point(a: number, b: number, layer: number) {
  const thickness = 0.019 + 0.00085 * Math.sin(5 * a) + 0.00046 * Math.sin(13 * a + 2 * b) + layer;
  const radius = 0.034 + 0.00085 * Math.cos(a * 3) + thickness * Math.cos(b);
  return new T.Vector3(
    radius * Math.cos(a),
    0.94 * thickness * Math.sin(b) + 0.00045 * Math.sin(a * 4),
    radius * Math.sin(a),
  );
}
export function pastry(iced: boolean) {
  const rings = 144,
    rows = iced ? 32 : 44;
  const geometry = new T.PlaneGeometry(1, 1, rings, rows);
  const pos = geometry.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const u = (i % (rings + 1)) / rings,
      v = Math.floor(i / (rings + 1)) / rows;
    const a = 2 * Math.PI * u;
    const drip = (0.5 + 0.5 * Math.sin(13 * a + 1.6 * Math.sin(4 * a))) ** 5;
    const outer = 0.21 - 0.84 * drip - 0.17 * Math.cos(7 * a);
    const inner = 3.04 + 0.26 * Math.sin(8 * a);
    const b = iced ? T.MathUtils.lerp(outer, inner, v) : v * 2 * Math.PI;
    const edge = Math.min(v, 1 - v);
    const coat = iced ? 0.0022 * T.MathUtils.smoothstep(edge, 0, 0.065) - 0.00038 : 0;
    const p = point(a, b, coat);
    pos.setXYZ(i, p.x, p.y, p.z);
    const tone = iced
      ? new T.Color(0xf58aa3)
      : new T.Color(0xa34412).lerp(new T.Color(0xf1b35e), Math.exp(-Math.abs(Math.sin(b)) * 3));
    tone.multiplyScalar(0.96 + 0.04 * Math.cos(a * 15 + b * 6));
    tone.toArray(colors, i * 3);
  }
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
export function sugarPose(i: number, loose: boolean) {
  const a = i * 2.39996,
    b = 1.54 + 0.91 * Math.sin(i * 4.77);
  const pose = new T.Object3D();
  const normal = new T.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b));
  const tangent = new T.Vector3(-Math.sin(a), 0, Math.cos(a));
  if (loose) {
    const r = 0.058 + 0.005 * Math.sin(i * 17);
    pose.position.set(Math.cos(a) * r, 0.006, Math.sin(a) * r);
    normal.set(0, 1, 0);
  } else pose.position.copy(point(a, b, 0.00249));
  tangent.applyAxisAngle(normal, i * 1.73);
  pose.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tangent);
  pose.scale.y = 0.83 + 0.21 * Math.sin(i * 8);
  pose.updateMatrix();
  return pose.matrix;
}
