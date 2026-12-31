import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function timber(refresh: () => void) {
  const loader = new T.TextureLoader();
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
  const rows = ['~1234567890-=', 'QWERTYUIOP[]', 'ASDFGHJKL;', 'ZXCVBNM,./', '    '];
  const geometry = new RoundedBoxGeometry(0.026, 0.012, 0.022, 2, 0.0028);
  const caps = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ roughness: 0.54 }), 64);
  const atlas = document.createElement('canvas');
  atlas.width = 1024;
  atlas.height = 320;
  const ctx = atlas.getContext('2d')!;
  ctx.font = '500 27px monospace';
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  const matrix = new T.Matrix4();
  let i = 0;
  rows.forEach((letters, row) => {
    const widths = [1.1, 1.55, 1.85, 2.25, 1.4];
    const sizes = [widths[row], ...Array.from(letters, (_, j) => (row === 4 && j === 1 ? 7 : 1))];
    sizes.push(15.3 - sizes.reduce((a, b) => a + b, 0));
    let left = -0.1989;
    sizes.forEach((size, j) => {
      const w = size * 0.026,
        x = left + w / 2,
        z = (row - 2) * 0.025;
      matrix.makeScale((w - 0.002) / 0.026, 1, 1).setPosition(x, 0.012, z);
      caps.setMatrixAt(i, matrix);
      caps.setColorAt(
        i++,
        new T.Color(
          row === 0 && j === 0
            ? 0xff803a
            : row === 2 && j === sizes.length - 1
              ? 0x46bab3
              : j === 0 || j === sizes.length - 1
                ? 0x444956
                : 0x262a32,
        ),
      );
      ctx.fillText(letters[j - 1] || '', (x / 0.42 + 0.5) * 1024, (z / 0.14 + 0.5) * 320 + 9);
      left += w;
    });
  });
  caps.count = i;
  parent.add(caps);
  const legends = new T.Mesh(
    new T.PlaneGeometry(0.42, 0.14),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(atlas),
      transparent: true,
      depthWrite: false,
      opacity: 0.8,
    }),
  );
  legends.rotation.x = -Math.PI / 2;
  legends.position.y = 0.0181;
  parent.add(legends);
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
