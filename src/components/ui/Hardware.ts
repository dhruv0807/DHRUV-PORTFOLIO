import * as T from "three";

// Each point has a fixed home on the hardware and an orbit on the moving shell.
export function hardware(index: number) {
  const data: number[] = [];
  let seed = 97;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function point(x: number, y: number, z: number, light: number) {
    data.push(x, y, z, light);
  }
  function plate(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    n: number,
  ) {
    for (let i = 0; i < n; i++) {
      const a = rand() - 0.5,
        b = rand() - 0.5;
      const edge = i % 4 === 0;
      if (i % 3 === 0)
        point(
          x + a * w,
          y + Math.sign(b) * h * 0.5,
          z + (edge ? 0 : -rand() * d),
          edge ? 1 : 0.44,
        );
      else if (i % 3 === 1)
        point(
          x + Math.sign(a) * w * 0.5,
          y + b * h,
          z + (edge ? 0 : -rand() * d),
          edge ? 1 : 0.24,
        );
      else point(x + a * w, y + b * h, z, 0.16);
    }
  }
  if (index === 1) {
    plate(0, 0, -0.08, 2.44, 1, 0.12, 9000);
    for (let row = 0; row < 5; row++) {
      const keys =
        row === 4
          ? [1, 1, 1, 6, 1, 1, 1]
          : [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
      let x = -1.17;
      for (const units of keys) {
        const w = units * 0.195;
        plate(
          x + w / 2,
          0.38 - row * 0.19,
          0.062,
          w - 0.036,
          0.154,
          0.13,
          670 * units,
        );
        x += w;
      }
    }
  } else if (index === 2) {
    for (let i = 0; i < 54000; i++) {
      const a = rand() * Math.PI * 2;
      const ring = i % 12;
      const radius = [
        0.18, 0.25, 0.32, 0.39, 0.46, 0.51, 0.59, 0.62, 0.65, 0.68, 0.69, 0.71,
      ][ring];
      const side = ring > 7 && i % 5 !== 0;
      const r = side ? 0.7 + 0.013 * Math.cos(a * 96) : radius + rand() * 0.014;
      const z = side
        ? rand() * 0.96 - 0.48
        : 0.48 - Math.max(0, 0.56 - radius) * 0.68;
      point(
        r * Math.sin(a),
        r * Math.cos(a),
        z,
        side ? 0.27 + 0.16 * Math.cos(a * 96) : 0.55,
      );
    }
  } else {
    plate(0, 0, 0, 1.55, 1.55, 0.13, 9500);
    plate(0, 0, 0.09, 1.31, 1.31, 0.09, 6500);
    for (let x = 0; x < 4; x++)
      for (let y = 0; y < 4; y++)
        plate(
          (x - 1.5) * 0.29,
          (y - 1.5) * 0.29,
          0.14,
          0.257,
          0.257,
          0.05,
          790,
        );
    for (let i = 0; i < 24000; i++) {
      const a = (Math.floor(rand() * 25) - 12) * 0.059 + rand() * 0.018;
      const b = 0.77 + rand() * 0.22,
        z = -0.08 + rand() * 0.03;
      const sign = i % 2 ? 1 : -1;
      if (i % 4 < 2) point(a, b * sign, z, 0.68);
      else point(b * sign, a, z, 0.68);
    }
  }
  const geo = new T.BufferGeometry();
  const buffer = new T.InterleavedBuffer(new Float32Array(data), 4);
  geo.setAttribute("position", new T.InterleavedBufferAttribute(buffer, 3, 0));
  geo.setAttribute("intensity", new T.InterleavedBufferAttribute(buffer, 1, 3));
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: {
      clock: { value: 0 },
      progress: { value: 0 },
      part: { value: index },
      pixel: { value: 1 },
    },
    vertexShader: `
   uniform float clock,progress,part,pixel;
   attribute float intensity;
   varying vec3 tint;
   mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
   void main(){
     float id=float(gl_VertexID);
     float h=fract(id*.618034), t=clock*.75;
     float a=id*2.399963, b=fract(id*.754877)*2.-1.;
     float r=sqrt(max(0.,1.-b*b));
     vec3 p=vec3(cos(a)*r,sin(a)*r,b);
     float l=sin(4.*p.y+2.*t+p.x*2.)*.09+cos(p.z*5.-t)*.085;
     p*=.665+l;
     p.xy*=rot(t*.51+p.z*.85);
     p.yz*=rot(t);
     float lit=.29+.49*pow(abs(b),6.)+.5*pow(abs(sin(8.*p.y+3.*p.z+t)),12.);
     vec3 hue=vec3(.92,.91,1.);
     if(mod(id,7.)<1.){
       float lane=mod(floor(id/7.),3.);
       float phi=6.28318*h+t*(1.+lane*.3);
       float width=.42+.1*sin(2.*t+lane);
       float tail=pow(.5+.5*cos(phi*2.-t*4.+lane),8.);
       float jitter=(fract(id*.3236)-.5)*(.005+tail*.048);
       p=vec3(cos(phi)*1.15,sin(phi)*width+jitter,jitter);
       p.xy*=rot(.45+lane*1.01+t*.22+.16*sin(t*2.+lane));
       p.y*=.86; p.yz*=rot(.36*sin(t+lane));
       lit=.18+1.2*tail;
       hue=mix(hue,.52+.48*cos(110.*jitter+vec3(0.,2.,4.)),.93);
     }else{
       hue+=.33*cos(32.*l+vec3(0.,2.,4.)+a*.01);
     }
     vec3 target=position;
     if(part==2.){
       target.xz*=rot(.72+.19*sin(t));
       target.yz*=rot(-.32);
     }else{
       target.xy*=rot(part==3.?.6:.15);
       target.yz*=rot(part==3.?.79:.56);
       target.xz*=rot(.23*sin(t));
     }
     target.xy*=rot(.08*sin(t));
     float k=smoothstep(.0,1.,clamp(progress*1.22-h*.22,0.,1.));
     // Separate the spectral channels at the folded silhouette.
     float fold=sin(5.*p.x-3.*p.y+t)*cos(4.*p.z+t);
     float flare=mod(id,7.)<1.?0.:pow(abs(fold),6.);
     p.xy*=.91+flare*.43;
     hue=mix(hue,.51+.49*cos(19.*fold+vec3(0.,2.,4.)),smoothstep(.62,.94,abs(fold)));
     lit+=flare*.85;
     p=mix(p,target,k);
     p.xy*=rot(sin(k*3.14159)*(.7+1.3*b));
     tint=mix(hue*lit,vec3(.78,.86,1.)*intensity,k);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     gl_PointSize=pixel*(1.4+fract(id*.427)*.95);
   }`,
    fragmentShader: `
   varying vec3 tint;
   void main(){
     float alpha=1.-smoothstep(.18,.5,length(gl_PointCoord-.5));
     gl_FragColor=vec4(tint,alpha);
   }`,
  });
  const points = new T.Points(geo, material);
  points.frustumCulled = false;
  return points;
}
