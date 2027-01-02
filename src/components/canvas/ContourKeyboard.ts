import * as T from "three";

// A compact 84-key layout. Key widths are expressed in switch pitches.
type Key = string | [string, number];
const rows: Key[][] = [
  [
    "Esc",
    ...Array.from({ length: 12 }, (_, i) => "F" + (i + 1)),
    "Prt",
    "Ins",
    "Home",
  ],
  [
    "~",
    "1 !",
    "2 @",
    "3 #",
    "4 $",
    "5 %",
    "6 ^",
    "7 &",
    "8 *",
    "9 (",
    "0 )",
    "-",
    "=",
    ["Back", 2],
    "End",
  ],
  [["Tab", 1.5], ..."QWERTYUIOP[]", ["\\", 1.5], "Pg↑"],
  [["Caps", 1.75], ..."ASDFGHJKL;'", ["Enter", 2.25], "Pg↓"],
  [["Shift", 2.25], ..."ZXCVBNM,./", ["Shift", 1.75], "↑", "Del"],
  [
    ["Ctrl", 1.25],
    ["Win", 1.25],
    ["Alt", 1.25],
    ["", 6.25],
    "Alt",
    "Fn",
    "Ctrl",
    "←",
    "↓",
    "→",
  ],
];

export function contourKeyboard(parent: T.Mesh) {
  const atlas = document.createElement("canvas");
  atlas.width = 2048;
  atlas.height = 768;
  const ctx = atlas.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "white";
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    height: number[] = [],
    front: number[] = [];
  const pitch = 0.025;
  const depth = 0.0218;
  const steps = 5;
  const sides = 4 * steps;
  for (const [row, keys] of rows.entries()) {
    let column = 0;
    const z = (row - 2.5) * depth;
    for (const entry of keys) {
      const [text, units] = typeof entry === "string" ? [entry, 1] : entry;
      const x = (column + units * 0.5 - 8) * pitch;
      const w = (units * pitch - 0.0016) * 0.5,
        h = (depth - 0.0016) * 0.5;
      const rise = 0.013 + 0.0005 * Math.abs(row - 3);
      ctx.font = "bold " + (text.length > 2 ? 39 : 56) + "px Arial";
      ctx.fillText(
        text,
        (column + units * 0.5) * 128,
        (row + 0.5) * 128,
        units * 95,
      );
      column += units;
      // Ring cross-sections form the skirt, shoulder radius, and dished top.
      const profile = [
        [0.0, 0.0],
        [0.00065, 0.00004],
        [rise - 0.001, 0.00225],
        [rise - 0.00025, 0.00267],
        [rise, 0.0031],
        [rise, 0.0042],
        [rise, 0.0056],
        [rise, 0.0073],
      ];
      for (const [k, [y, inset]] of profile.entries()) {
        const first = positions.length / 3;
        const radius = Math.min(0.0021, h - inset - 0.0001);
        for (let j = 0; j < sides; j++) {
          const corner = Math.floor(j / steps);
          const angle = ((corner + (j % steps) / (steps - 1)) * Math.PI) / 2;
          const dx =
            (corner === 0 || corner === 3 ? 1 : -1) * (w - inset - radius) +
            radius * Math.cos(angle);
          const dz =
            (corner < 2 ? 1 : -1) * (h - inset - radius) +
            radius * Math.sin(angle);
          const dish =
            k < 4 ? 0 : 0.00072 * (1 - Math.min(1, (dz / (h - 0.0031)) ** 2));
          positions.push(
            x + dx,
            0.009 + y - dish + dz * (row - 2) * 0.016,
            z + dz,
          );
          height.push(y / rise);
          // Only the front wall maps to a letter. The tops are etched in the shader.
          front.push(dz / (h - inset));
          uv.push(0.5 + (x + dx) / 0.4, 1 - (row + 1 - y / rise) / 6);
          if (k) {
            const a = first + j,
              b = first + ((j + 1) % sides);
            indices.push(a - sides, a, b - sides, b - sides, a, b);
          }
        }
        if (k === profile.length - 1) {
          for (let j = 1; j < sides - 1; j++)
            indices.push(first, first + j + 1, first + j);
        }
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute("elevation", new T.Float32BufferAttribute(height, 1));
  geo.setAttribute("facing", new T.Float32BufferAttribute(front, 1));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const legends = new T.CanvasTexture(atlas);
  legends.anisotropy = 8;
  const resin = new T.MeshStandardMaterial({
    color: 0xfafaff,
    roughness: 0.62,
    emissiveMap: legends,
    emissive: 0x083ffe,
    emissiveIntensity: .94,
  });
  resin.onBeforeCompile = (shader) => {
    const shared =
      "varying vec3 keyPosition; varying float level; varying float faceZ;\n";
    shader.vertexShader =
      shared +
      "attribute float elevation; attribute float facing;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nkeyPosition=position;level=elevation;faceZ=facing;",
      );
    shader.fragmentShader =
      shared +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
      #include <emissivemap_fragment>
      totalEmissiveRadiance*=smoothstep(.955,.996,faceZ);
      vec2 q=keyPosition.xz*106.;
      float field=sin(q.x+.9*sin(1.1*q.y))+sin(q.y+.7*sin(.73*q.x))+.4*cos(1.6*q.x-.6*q.y);
      float aa=max(.001,fwidth(field));
      float grad=length(vec2(cos(q.x+.9*sin(1.1*q.y)),cos(q.y+.7*sin(.73*q.x))));
      float stroke=.047*grad;
      float line=(1.-smoothstep(stroke-.5*aa,stroke+.5*aa,abs(fract(field+.25)-.5)))*min(1.,2.*stroke/aa);
      vec3 blue=vec3(.001,.052,1.);
      float engraving=line*smoothstep(.91,.99,level);
      float letter=smoothstep(.955,.996,faceZ)*texture2D(emissiveMap,vEmissiveMapUv).r;
      // The skirt is shaded by adjacent keys while the porcelain top catches light.
      diffuseColor.rgb*=mix(.09,.94,smoothstep(.12,.98,level))*(1.-.99*max(letter,engraving));
      // Cool light leaks through the switch gaps and fades up each skirt.
      float spill=exp(-level*5.4);
      float core=exp(-level*13.);
      vec3 ice=vec3(.018,.28,1.);
      totalEmissiveRadiance+=blue*(engraving*.96+spill*1.14)+ice*core*.65;
      totalEmissiveRadiance+=ice*letter*.045;
    `,
      );
  };
  const caps = new T.Mesh(geo, resin);
  caps.castShadow = true;
  parent.add(caps);
  const tray = new T.Mesh(
    new T.PlaneGeometry(.396,.127),
    new T.ShaderMaterial({
      vertexShader:`
        varying vec2 st;
        void main(){
          st=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 st;
        void main(){
          vec2 edge=min(st,1.-st)*vec2(16.,6.);
          float fade=smoothstep(0.,.32,min(edge.x,edge.y));
          float pool=.5+.5*cos(6.28318*(st.x*16.+.5))*cos(6.28318*st.y*6.);
          vec3 blue=mix(vec3(.004,.04,.62),vec3(.07,.47,1.4),pool);
          gl_FragColor=vec4(mix(vec3(.16,.20,.31),blue,fade),1.);
          #include <colorspace_fragment>
        }`
    }),
  );
  tray.rotation.x=-Math.PI/2;
  tray.position.y = .0081;
  parent.add(tray);
  parent.traverse((child) => (child.name = "contour_keyboard"));
  return resin;
}
