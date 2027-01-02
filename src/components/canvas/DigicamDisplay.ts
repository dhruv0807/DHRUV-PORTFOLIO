import * as T from 'three';

// The display artwork and the UV hit targets use the same 960 × 622 layout.
export function digicamDisplay(screen:T.Mesh) {
  const W=960, H=622;
  const canvas=document.createElement('canvas');
  canvas.width=W;
  canvas.height=H;
  const c=canvas.getContext('2d')!;
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=8;
  const ink=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false});
  const overlay=new T.Mesh(new T.PlaneGeometry(.327,.21165),ink);
  overlay.position.z=.00009;
  screen.add(overlay);
  const marker=new T.Mesh(new T.PlaneGeometry(.002,.008),
    new T.MeshBasicMaterial({color:0xc1ff49,toneMapped:false,depthWrite:false,transparent:true}));
  marker.renderOrder=2;
  marker.position.set(0,.21165*(.5-567/H),.00014);
  overlay.raycast=marker.raycast=()=>{};
  screen.add(marker);
  let last:boolean|undefined;
  function update(running:boolean,fraction:number){
    marker.position.x=.327*((118+fraction*676)/W-.5);
    if(last===running)return;
    last=running;
    c.clearRect(0,0,W,H);
    c.fillStyle='#fafafa';
    c.font='bold 32px Arial';
    c.fillText('Visit website ↗',38,64);
    c.textAlign='right';
    c.fillText('View spin',872,64);
    c.textAlign='left';
    c.strokeStyle='#c1ff49';
    c.lineWidth=5;
    c.beginPath();
    c.moveTo(893,65);c.lineTo(919,39);c.lineTo(895,39);
    c.moveTo(919,39);c.lineTo(919,63);c.stroke();
    c.fillStyle='#a7a7aa';
    for(const x of [44,916]) for(const y of [134,484]){
      c.fillRect(x,y,x===44?30:-30,3);
      c.fillRect(x,y,3,y===134?30:-30);
    }
    for(let i=0;i<=60;i++){
      const h=i%5===0?22:9;
      c.fillRect(118+676*i/60,567-h/2,2,h);
    }
    c.fillStyle='#f7f8fb';
    c.font='bold 32px monospace';
    c.fillText('360°',837,578);
    if(running){
      c.fillRect(46,552,9,30);
      c.fillRect(65,552,9,30);
    }else{
      c.beginPath();c.moveTo(47,549);c.lineTo(77,567);c.lineTo(47,585);c.fill();
    }
    texture.needsUpdate=true;
  }
  function control(uv?:T.Vector2){
    if(uv && uv.y>.84 && uv.x<.33)return 'visit';
    if(!uv || uv.y>.18)return 'spin';
    if(uv.x*W<105)return 'play';
    return 'seek';
  }
  return {update,control};
}
