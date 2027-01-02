import { windowView } from "./WindowView";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

function print(
  w: number,
  h: number,
  paint: (g: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function sleeve() {
  return print(768, 1024, (g) => {
    g.fillStyle = "#2337d5";
    g.fillRect(0, 0, 768, 1024);
    g.fillStyle = "#c4e5ff";
    g.font = "italic 900 167px Helvetica,Arial";
    g.fillText("Orbit", 23, 169, 710);
    g.font = "25px monospace";
    g.fillText("STEREO     ✳    2002             VOL. 1", 32, 221);
    g.translate(385, 575);
    g.rotate(-0.37);
    const chrome = g.createLinearGradient(0, -220, 0, 220);
    [
      "#213299",
      "#ecffff",
      "#7f9df8",
      "#0a1352",
      "#b0efff",
      "#fff",
      "#495cd1",
    ].forEach((c, i) => chrome.addColorStop(i / 6, c));
    for (let j = 0; j < 3; j++) {
      g.beginPath();
      g.ellipse(0, 0, 405 - j * 22, 108 + j * 37, 0, 0, 7);
      g.strokeStyle = chrome;
      g.lineWidth = 10;
      g.stroke();
    }
    g.fillStyle = chrome;
    g.beginPath();
    g.moveTo(0, -292);
    for (let i = 0; i < 4; i++) {
      g.bezierCurveTo(34, -68, 67, -36, 292, 0);
      g.rotate(Math.PI / 2);
    }
    g.fill();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#d2ecff";
    for (let j = 0; j < 72; j++) g.fillRect(38 + j * 4, 930, 1 + (j % 3), 56);
    g.font = "italic bold 58px Arial";
    g.fillText("03:45", 570, 980);
  });
}

export function furnish(room: T.Group, manager: T.LoadingManager) {
  const metal = new T.MeshStandardMaterial({
    color: 0xb9c5e2,
    metalness: 0.83,
    roughness: 0.26,
  });
  const frame = new T.MeshStandardMaterial({
    color: 0x282841,
    roughness: 0.48,
  });
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: T.Material,
  ) {
    const mesh = new T.Mesh(new RoundedBoxGeometry(w, h, d, 1, 0.009), m);
    mesh.position.set(x, y, z);
    room.add(mesh);
    return mesh;
  }
  const view = windowView(manager);
  box(0.57, 1.345, -3.07, 3.23, 2.22, 0.11, frame);
  const pane = new T.Mesh<T.PlaneGeometry, T.Material>(
    new T.PlaneGeometry(3.12, 2.12),
    view,
  );
  pane.position.set(0.57, 1.345, -2.986);
  room.add(pane);
  for (const x of [-0.92, 0.596, 2.07])
    box(x, 1.345, -2.95, 0.041, 2.15, 0.065, frame);
  box(0.57, 0.28, -2.87, 3.4, 0.06, 0.43, metal);
  const slats = new T.InstancedMesh(
    new T.BoxGeometry(3.19, 0.014, 0.103),
    metal,
    10,
  );
  for (let i = 0; i < 10; i++)
    slats.setMatrixAt(
      i,
      new T.Matrix4()
        .makeRotationX(0.32)
        .setPosition(0.57, 2.43 - i * 0.076, -2.88),
    );
  room.add(slats);
  for (const x of [-0.69, 1.82]) box(x, 2.07, -2.825, 0.009, 0.82, 0.01, frame);
  box(-3.58, 1.306, -3.09, 1.28, 1.6, 0.045, metal);
  box(
    -3.58,
    1.306,
    -3.061,
    1.24,
    1.56,
    0.018,
    new T.MeshBasicMaterial({ map: sleeve(), toneMapped: false }),
  );
  box(-2.02, 1.97, -2.84, 1.51, 0.046, 0.51, metal);
  // Three suspended discs pick up the blue and pink light from the window.
  const discMap = print(384, 384, (g) => {
    const foil = g.createConicGradient(0.24, 192, 192);
    const bands = [
      "#9ba6be",
      "#edfaff",
      "#93ddff",
      "#ada4ff",
      "#ffb2cb",
      "#fdefbe",
      "#bbfaff",
      "#f1f3ff",
      "#8892ac",
      "#697692",
    ];
    for (let i = 0; i < 2; i++)
      bands.forEach((c, j) => foil.addColorStop((i + j / bands.length) / 2, c));
    foil.addColorStop(1, bands[0]);
    g.fillStyle = foil;
    g.fillRect(0, 0, 384, 384);
    for (let i = 32; i < 192; i += 2) {
      g.strokeStyle = i < 47 ? "#45496077" : "#efefff33";
      g.beginPath();
      g.arc(192, 192, i, 0, 7);
      g.stroke();
    }
  });
  const foil = new T.MeshPhysicalMaterial({
    map: discMap,
    metalness: 0.51,
    roughness: 0.24,
    iridescence: 0.65,
    emissiveMap: discMap,
    emissive: 0x686880,
    side: T.DoubleSide,
  });
  const discs = [
    [-4.66, 1.62],
    [-4.57, 1.12],
    [-4.49, 0.62],
  ].map(([x, y]) => {
    const cd = new T.Mesh(new T.RingGeometry(0.028, 0.202, 64), foil);
    cd.position.set(x, y, -3.03);
    room.add(cd);
    box(x - 0.026, y + 0.26, -3.04, 0.006, 0.52, 0.005, metal).rotation.z =
      0.17;
    return cd;
  });
  const fern = new T.Group();
  room.add(fern);
  const foliage: T.BufferGeometry[] = [];
  // The blade UV runs from stem to tip. Draw the ribs in that same
  // coordinate system so the relief stays attached as the blade flexes.
  const veins = print(512, 1024, (g) => {
    let seed = 472;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const wash = g.createLinearGradient(0, 0, 512, 0);
    for (const [stop, shade] of [[0,133],[.28,188],[.5,158],[.73,185],[1,124]])
      wash.addColorStop(stop, `rgb(${shade},${shade},${shade})`);
    g.fillStyle = wash;
    g.fillRect(0,0,512,1024);
    g.lineCap = "round";
    for (const side of [-1,1]) {
      for(let i=0;i<18;i++){
        const y=1080-i*65+random()*20;
        const rise=125+random()*48;
        for(let j=0;j<12;j++){
          const x=j/12;
          g.beginPath();
          g.moveTo(256+side*251*x,y-rise*(.68*x+.32*x*x));
          g.quadraticCurveTo(256+side*(251*x+14),y-rise*x-13,256+side*(251*x+25),y-rise*x-53);
          g.strokeStyle="rgba(228,232,195,.33)";
          g.lineWidth=1.8;
          g.stroke();
        }
        g.beginPath();
        g.moveTo(256,y);
        g.quadraticCurveTo(256+side*125,y-rise*.34,256+side*251,y-rise);
        g.strokeStyle="rgba(47,62,27,.42)";
        g.lineWidth=7;
        g.stroke();
        g.strokeStyle="rgba(220,229,167,.86)";
        g.lineWidth=4.6;
        g.stroke();
      }
    }
    g.fillStyle="#ede6a6";
    g.beginPath();
    g.moveTo(247,1024); g.lineTo(256,0); g.lineTo(265,1024); g.fill();
    for(let i=0;i<29000;i++){
      g.fillStyle=random()<.5?"rgba(50,60,18,.13)":"rgba(213,230,157,.13)";
      g.fillRect(random()*512,random()*1024,1+random()*3,1+random()*4);
    }
  });
  veins.anisotropy=4;
  const green = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map: veins,
    bumpMap: veins,
    bumpScale: .0016,
    roughness: .72,
    envMapIntensity: 0.33,
    emissive: 0x010301,
  });
  green.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = view.uniforms.clock;
    shader.vertexShader = "uniform float windTime; attribute vec2 flex;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", `
        #include <begin_vertex>
        float gust = sin(windTime*1.18+position.x*2.1+position.z);
        float flutter = sin(windTime*2.16+flex.y+uv.y*1.7);
        transformed.x += flex.x*(gust+.32*flutter);
        transformed.z += flex.x*.48*flutter;
        transformed.y += flex.x*(uv.x-.5)*.63*flutter;
      `);
  };
  function add(geo: T.BufferGeometry, color: number) {
    const c = new T.Color(color),
      colors = [];
    for (let i = 0; i < geo.attributes.position.count; i++)
      colors.push(c.r, c.g, c.b);
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    for (let i=0;i<geo.attributes.uv.count;i++) geo.attributes.uv.setXY(i,.3,.52);
    geo.setAttribute("flex", new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
    foliage.push(geo);
  }
  function leaf(
    p: T.Vector3,
    length: number,
    width: number,
    az: number,
    bend: number,
    roll: number,
    index: number,
  ) {
    const geo = new T.PlaneGeometry(1, 1, 24, 64),
      pos = geo.attributes.position;
    const colors = [],
      flex = [],
      base = new T.Color([0x578944, 0x8aa752, 0x297951, 0x537137][index % 4]);
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2,
        v = pos.getY(i) + 0.5,
        a = Math.abs(u);
      flex.push(length*.038*v*v,index*2.43);
      const rib = (v-.16*(.68*a+.32*a*a))*Math.PI*31.5;
      const vein = Math.pow(Math.max(0, Math.cos(rib)), 4);
      const profile = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.76)), 0.73);
      const notch =
        length > 0.33
          ? 1 - 0.015 * vein * Math.pow(a, 2) * Math.sin(v * Math.PI)
          : 1;
      pos.setXYZ(
        i,
        width * u * profile * notch +
          width * 0.18 * Math.sin(v * 3 + index) * v,
        length * (v - bend * v * v),
        length * (0.54 * v * v + 0.07 * v) +
          width *
            profile *
            (0.21 * a - 0.005 * vein * a + 0.06 * Math.sin(16 * v + u) * a),
      );
      const light =
        (1 + .023*Math.sin(rib) + .16*u) *
        (1 - 0.19 * a) *
        (0.72 + 0.34 * v + 0.08 * Math.sin(18 * u + index + 10 * v));
      colors.push(base.r * light, base.g * light, base.b * light);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.setAttribute("flex",new T.Float32BufferAttribute(flex,2));
    geo.rotateZ(roll);
    geo.rotateY(az);
    geo.translate(p.x, p.y, p.z);
    geo.computeVertexNormals();
    foliage.push(geo);
  }
  function pot(x: number, y: number, z: number, s: number) {
    const pot = new T.Mesh(
      new T.LatheGeometry(
        [
          [0, 0],
          [0.138, 0],
          [0.172, 0.021],
          [0.205, 0.29],
          [0.202, 0.307],
          [0.19, 0.314],
          [0.179, 0.3],
          [0.174, 0.27],
          [0, 0.27],
        ].map(([a, b]) => new T.Vector2(a, b)),
        64,
      ),
      new T.MeshPhysicalMaterial({
        color: 0xded9e6,
        clearcoat: 0.8,
        roughness: 0.26,
      }),
    );
    pot.scale.setScalar(s);
    pot.position.set(x, y, z);
    room.add(pot);
    const soil = new T.Mesh(
      new T.CylinderGeometry(0.18, 0.18, 0.012, 32),
      new T.MeshStandardMaterial({ color: 0x231817 }),
    );
    soil.position.y = 0.282;
    pot.add(soil);
  }
  const root = new T.Vector3(1.42, 0.404, -0.85);
  pot(root.x, 0, root.z, 1.46);
  for (let i = 0; i < 18; i++) {
    const angle = i * 2.4,
      reach = 0.115 + 0.365 * (1 - i / 18),
      h = 0.285 + (0.62 * i) / 18;
    const p = root
      .clone()
      .add(new T.Vector3(Math.sin(angle) * reach, h, Math.cos(angle) * reach));
    const middle = root.clone().lerp(p, 0.48);
    middle.y += 0.14;
    add(
      new T.TubeGeometry(
        new T.QuadraticBezierCurve3(root, middle, p),
        12,
        0.006,
        6,
      ),
      0x427644,
    );
    leaf(
      p,
      0.396 + 0.14 * Math.sin(i * 3.1 + 1),
      0.14 + 0.036 * Math.cos(i),
      angle,
      0.99 - (0.63 * i) / 18,
      Math.sin(i) * 0.55,
      i,
    );
  }
  pot(-2.46, 1.994, -2.8, 0.83);
  pot(-1.46, 1.994, -2.8, 0.62);
  for (let k = 0; k < 7; k++) {
    const small = k >= 5,
      origin = small ? -1.46 : -2.46;
    const nodes = [new T.Vector3(origin, small ? 2.17 : 2.23, -2.8)];
    for (let j = 0; j < (small ? 7 : 11); j++) {
      const p = new T.Vector3(
        origin + (small ? k - 5.5 : k - 2) * 0.083 + 0.036 * Math.sin(j + k),
        (small ? 2.25 : 2.32) - j * (small ? 0.103 : 0.067 + 0.015 * k),
        -2.52 - 0.21 * Math.exp(-j),
      );
      nodes.push(p);
      leaf(
        p,
        0.153,
        0.061,
        0.3 * Math.sin(j),
        0.34,
        (j % 2 ? 1 : -1) * (1.48 + j * 0.065),
        j + k,
      );
    }
    add(
      new T.TubeGeometry(new T.CatmullRomCurve3(nodes), 36, 0.004, 5),
      0x548546,
    );
  }
  const leaves = new T.Mesh(mergeGeometries(foliage), green);
  leaves.receiveShadow = true;
  fern.add(leaves);
  return {
    update(daylight: number, time: number) {
      view.uniforms.daylight.value = daylight;
      view.uniforms.clock.value = time;
      discs.forEach(
        (cd, i) => (cd.rotation.y = 0.43 + 0.19 * Math.sin(time * 0.5 + i * 2)),
      );

    },
    dispose() {
      veins.dispose();
      view.uniforms.buildings.value.dispose();
      view.uniforms.rooms.value.dispose();
      view.uniforms.bay.value.dispose();
      view.uniforms.morning.value.dispose();
    },
  };
}
