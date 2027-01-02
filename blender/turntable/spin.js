import * as T from 'three'
import {GLTFLoader} from '/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
const scene=new T.Scene(), cam=new T.PerspectiveCamera(26,960/622,.1,40)
cam.position.z=11.65
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
gl.setSize(960,622)
const axis=new T.Group(),body=new T.Group()
scene.add(axis)
axis.add(body)
const loader=new GLTFLoader()
for(const file of ['Sony','SonyFront'])body.add((await loader.loadAsync('/public/models/'+file+'.glb')).scene)
const timer={value:0}
function metal(kind){
 return new T.ShaderMaterial({
 uniforms:{time:timer,kind:{value:kind}},
 vertexShader:`varying vec3 N,V,P;
 void main(){
 vec4 q=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*q;
 N=normalMatrix*normal; V=-q.xyz; P=position;
 }`,
 fragmentShader:`varying vec3 N,V,P; uniform float kind,time;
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
 }`
 })
}
const chrome=metal(0),oil=metal(1),dark=metal(2),glass=metal(3)
body.traverse(m=>{
 if(!m.isMesh)return
 const id=m.material.name
 if(/Multi coat/.test(id))m.visible=false
 else if(/Lacquer|Peened|Enamel/.test(id))m.material=oil
 else if(/chamfer|Xenon/.test(id))m.material=chrome
 else if(/glass|Flint|crown/.test(id))m.material=glass
 else if(/Pad print|Silkscreen|Status/.test(id))m.material=new T.MeshBasicMaterial({color:0xf9f7ff})
 else m.material=dark
})
body.position.z=.5
const badge=document.createElement('canvas')
badge.width=640;badge.height=460
const ink=badge.getContext('2d')
ink.fillStyle='#080812';ink.fillRect(0,0,640,460)
ink.textAlign='center'
ink.font='italic 900 131px Arial'
const foil=ink.createLinearGradient(0,166,0,277)
for(const [a,c] of [[0,'#8f9ba6'],[.31,'#ffffff'],[.5,'#656972'],[.56,'#f8f9ff'],[.84,'#b4c7de'],[1,'#fff']])foil.addColorStop(a,c)
ink.fillStyle=foil;ink.fillText('DigiCam',320,269,601)
ink.font='bold 19px monospace';ink.fillStyle='white';ink.fillText('D H R U V    /    0 1',320,329)
const tex=new T.CanvasTexture(badge);tex.colorSpace=T.SRGBColorSpace
const lcd=new T.Mesh(new T.PlaneGeometry(1.77,1.27),new T.MeshBasicMaterial({map:tex}))
lcd.position.set(-.53,-.12,.064);body.add(lcd)
// Tapered chrome fins around the camera, swept along curved spines.
function fin(points,width){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const g=new T.TubeGeometry(curve,60,1,20,false)
 const pos=g.attributes.position
 for(let i=0;i<=60;i++){
  const u=i/60,center=curve.getPointAt(u)
  for(let j=0;j<=20;j++){
   const index=i*21+j
   const a=new T.Vector3().fromBufferAttribute(pos,index).sub(center)
   const w=width*(.001+Math.pow(Math.sin(Math.PI*u),.78)*(1.6-u*1.35))
   a.multiplyScalar(w);a.z*=.70;a.add(center)
   pos.setXYZ(index,a.x,a.y,a.z)
  }
 }
 g.computeVertexNormals()
 axis.add(new T.Mesh(g,chrome))
}
for(const sign of [-1,1]){
 const sweep=(pts,w)=>fin(pts.map(([x,y,z])=>[x*sign,y*sign,z]),w)
 sweep([[-1.99,.66,-.45],[-1.72,.92,-.72],[-1.26,1.17,-.77],[-.78,1.22,-.68],[-.14,1.46,-.3]],.14)
 sweep([[-2.02,.58,-.41],[-1.68,.15,-.78],[-1.41,-.43,-.88],[-.86,-.78,-.93]],.136)
 sweep([[-1.81,.19,-.61],[-1.47,.16,-.78],[-1.13,.40,-.86]],.096)
 sweep([[-1.13,1.49,-.12],[-1.72,1.14,.04],[-1.88,.49,.38],[-1.66,-.33,.59],[-1.11,-1.29,.81]],.174)
 sweep([[-1.76,.07,.38],[-1.6,.79,.68],[-1.23,1.11,.69],[-.3,1.22,.41],[.45,1.60,-.06]],.122)
 sweep([[-1.8,.48,.28],[-2.08,.17,.06],[-2.15,-.34,-.30],[-1.86,-1.02,-.55]],.098)
 sweep([[-1.37,1.,-.31],[-1.88,.95,-.53],[-2.14,.64,-.22]],.083)
 sweep([[-1.9,.28,.41],[-1.55,.4,.77],[-1.21,.66,.85]],.075)
}
const out=document.createElement('canvas');out.width=960;out.height=622
const ctx=out.getContext('2d')
window.draw=(u)=>{
 const a=u*Math.PI*2
 timer.value=a
 axis.rotation.set(.15+.125*Math.sin(a),Math.PI+a-.32-.075*Math.sin(2*a),.145*Math.cos(a)-.08,'ZXY')
 axis.position.y=.056*Math.sin(a*2)
 gl.render(scene,cam)
 ctx.drawImage(gl.domElement,0,0)
 ctx.globalCompositeOperation='screen'
 ctx.globalAlpha=.20;ctx.filter='blur(10px)';ctx.drawImage(gl.domElement,0,0)
 ctx.filter='none';ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 return out.toDataURL('image/jpeg',.96).split(',')[1]
}
