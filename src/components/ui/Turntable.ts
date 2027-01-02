import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export async function turntable() {
  const axis = new T.Group(),
    body = new T.Group();
  axis.add(body);
  const loader = new GLTFLoader();
  const models = await Promise.all(
    ["Sony", "SonyFront"].map((file) =>
      loader.loadAsync("/models/" + file + ".glb"),
    ),
  );
  for (const model of models) body.add(model.scene);
  const timer = { value: 0 };
  function metal(kind: number) {
    return new T.ShaderMaterial({
      uniforms: { time: timer, kind: { value: kind } },
      vertexShader: `varying vec3 N,V,P;
 void main(){
 vec4 q=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*q;
 N=normalMatrix*normal; V=-q.xyz; P=position;
 }`,
      fragmentShader: `varying vec3 N,V,P; uniform float kind,time;
 float band(float x,float r){return exp(-x*x/(r*r));}
 void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 float f=1.-abs(dot(v,n));
 float s=r.y+.35*r.x+.16*sin(4.*r.x+time);
 float t=r.x-.27*r.y+.22*r.z;
 vec3 c=vec3(.024,.021,.037)+vec3(.45,.49,.51)*band(s-.33,.45);
 c+=vec3(.55,.51,.46)*band(t+.18,.24);
 c*=1.-.91*band(s+.07,.12);
 c+=vec3(.86,.89,1.)*band(s-.34,.07)+vec3(1.,.83,.62)*band(t+.53,.052);
 c+=vec3(.85,.91,1.)*(band(s+.58,.115)+.76*band(t-.77,.08));
 c+=vec3(.8,.72,.66)*pow(f,3.);
 vec3 rainbow=.5+.5*cos(6.*r.x+5.*r.y+time+vec3(0.,2.1,4.2)+1.7*P.x-1.3*P.y);
 c+=rainbow*rainbow*(.13*band(s+.32,.08)+.11*band(t-.4,.08));
 if(kind==1.){
   float sheen=dot(c,vec3(.24,.65,.11));
   float edge=band(t+.52,.16)+band(s-.24,.09);
   c=vec3(.94,.975,1.)*(.12+.56*sheen+.17*edge)+rainbow*rainbow*.047;
 }
 if(kind==2.)c=.035+c*.22+vec3(.03,.14,.31)*band(s,.24);
 if(kind==3.)c=c*.084+vec3(.016,.016,.025)+rainbow*.08*band(t+.2,.21);
 gl_FragColor=vec4(c,1.);
 }`,
    });
  }
  const chrome = metal(0),
    oil = metal(1),
    dark = metal(2),
    glass = metal(3);
  body.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    const id = m.material.name;
    if (/Multi coat/.test(id)) m.visible = false;
    else if (/Lacquer|Peened|Enamel/.test(id)) m.material = oil;
    else if (/chamfer|Xenon/.test(id)) m.material = chrome;
    else if (/glass|Flint|crown/.test(id)) m.material = glass;
    else if (/Pad print|Silkscreen|Status/.test(id))
      m.material = new T.MeshBasicMaterial({ color: 0xf9f7ff });
    else m.material = dark;
  });
  body.position.z = 0.5;
  const badge = document.createElement("canvas");
  badge.width = 640;
  badge.height = 460;
  const ink = badge.getContext("2d")!;
  ink.fillStyle = "#080812";
  ink.fillRect(0, 0, 640, 460);
  ink.textAlign = "center";
  ink.font = "italic 900 131px Arial";
  const foil = ink.createLinearGradient(0, 166, 0, 277);
  for (const [a, c] of [
    [0, "#8f9ba6"],
    [0.31, "#ffffff"],
    [0.5, "#656972"],
    [0.56, "#f8f9ff"],
    [0.84, "#b4c7de"],
    [1, "#fff"],
  ] as const)
    foil.addColorStop(a, c);
  ink.fillStyle = foil;
  ink.fillText("DigiCam", 320, 269, 601);
  ink.font = "bold 19px monospace";
  ink.fillStyle = "white";
  ink.fillText("D H R U V    /    0 1", 320, 329);
  const tex = new T.CanvasTexture(badge);
  tex.colorSpace = T.SRGBColorSpace;
  const lcd = new T.Mesh(
    new T.PlaneGeometry(1.77, 1.27),
    new T.MeshBasicMaterial({ map: tex }),
  );
  lcd.position.set(-0.53, -0.12, 0.064);
  body.add(lcd);
  // Tapered chrome fins around the camera, swept along curved spines.
  function fin(points: number[][], width: number) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
    );
    const g = new T.TubeGeometry(curve, 60, 1, 20, false);
    const pos = g.attributes.position;
    for (let i = 0; i <= 60; i++) {
      const u = i / 60,
        center = curve.getPointAt(u);
      for (let j = 0; j <= 20; j++) {
        const index = i * 21 + j;
        const a = new T.Vector3().fromBufferAttribute(pos, index).sub(center);
        const w =
          width *
          (0.001 + Math.pow(Math.sin(Math.PI * u), 0.78) * (1.6 - u * 1.35));
        a.multiplyScalar(w);
        a.z *= 0.7;
        a.add(center);
        pos.setXYZ(index, a.x, a.y, a.z);
      }
    }
    g.computeVertexNormals();
    axis.add(new T.Mesh(g, chrome));
  }
  for (const sign of [-1, 1]) {
    const sweep = (pts: number[][], w: number) =>
      fin(
        pts.map(([x, y, z]) => [x * sign, y * sign, z]),
        w,
      );
    sweep(
      [
        [-1.99, 0.66, -0.45],
        [-1.72, 0.92, -0.72],
        [-1.26, 1.17, -0.77],
        [-0.78, 1.22, -0.68],
        [-0.14, 1.46, -0.3],
      ],
      0.14,
    );
    sweep(
      [
        [-2.02, 0.58, -0.41],
        [-1.68, 0.15, -0.78],
        [-1.41, -0.43, -0.88],
        [-0.86, -0.78, -0.93],
      ],
      0.136,
    );
    sweep(
      [
        [-1.81, 0.19, -0.61],
        [-1.47, 0.16, -0.78],
        [-1.13, 0.4, -0.86],
      ],
      0.096,
    );
    sweep(
      [
        [-1.13, 1.49, -0.12],
        [-1.72, 1.14, 0.04],
        [-1.88, 0.49, 0.38],
        [-1.66, -0.33, 0.59],
        [-1.11, -1.29, 0.81],
      ],
      0.174,
    );
    sweep(
      [
        [-1.76, 0.07, 0.38],
        [-1.6, 0.79, 0.68],
        [-1.23, 1.11, 0.69],
        [-0.3, 1.22, 0.41],
        [0.45, 1.6, -0.06],
      ],
      0.122,
    );
    sweep(
      [
        [-1.8, 0.48, 0.28],
        [-2.08, 0.17, 0.06],
        [-2.15, -0.34, -0.3],
        [-1.86, -1.02, -0.55],
      ],
      0.098,
    );
    sweep(
      [
        [-1.37, 1, -0.31],
        [-1.88, 0.95, -0.53],
        [-2.14, 0.64, -0.22],
      ],
      0.083,
    );
    sweep(
      [
        [-1.9, 0.28, 0.41],
        [-1.55, 0.4, 0.77],
        [-1.21, 0.66, 0.85],
      ],
      0.075,
    );
  }

  return {
    axis,
    rotate(u: number) {
      const a = u * Math.PI * 2;
      timer.value = a;
      axis.rotation.set(
        0.15 + 0.125 * Math.sin(a),
        Math.PI + a - 0.32 - 0.075 * Math.sin(2 * a),
        0.145 * Math.cos(a) - 0.08,
        "ZXY",
      );
      axis.position.y = 0.056 * Math.sin(a * 2);
    },
  };
}
