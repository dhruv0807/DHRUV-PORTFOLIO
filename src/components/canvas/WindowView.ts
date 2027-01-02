import { bayDepth } from "./BayDepth";
import * as T from "three";

export function windowView(manager: T.LoadingManager) {
  const rooms = new T.TextureLoader(manager).load("/bay-rooms.png");
  const bay = new T.TextureLoader(manager).load("/back-bay-lights.png");
  const morning = new T.TextureLoader(manager).load("/back-bay.jpg");
  for (const texture of [bay, morning]) {
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 8;
  }
  return new T.ShaderMaterial({
    uniforms: {
      daylight: { value: 0 },
      morning: { value: morning },
      buildings: { value: bayDepth() },
      rooms: { value: rooms },
      bay: { value: bay },
      clock: { value: 0 },
    },
    vertexShader: `
      varying vec2 pane;
      varying vec3 sight;
      void main(){
        pane=uv;
        vec4 world=modelMatrix*vec4(position,1.);
        sight=world.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
      varying vec2 pane;
      varying vec3 sight;
      uniform sampler2D bay, morning, rooms, buildings;
      uniform float daylight;
      uniform float clock;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float pulse(float seed){
        return sin(clock*(.55+seed*.75)+seed*117.)*.11+
               sin(clock*1.83+seed*231.)*.055;
      }
      // Follow a view ray through the masonry reveal, glazing and room.
      vec3 apartment(vec2 opening,vec2 slope,vec2 cell,float sun,vec3 stone){
        float id=hash(cell), curtain=hash(cell+37.);
        vec2 direction=slope*vec2(1.,1.45);
        vec2 glass=opening+.18*direction;
        if(any(lessThan(glass,vec2(0.)))||any(greaterThan(glass,vec2(1.)))){
          return stone*(glass.y<0.?.95:glass.y>1.?.16:.39);
        }
        vec2 size=vec2(1.22,1.28);
        vec3 origin=vec3(.11+glass.x,.17+glass.y,0.);
        vec3 ray=vec3(direction,1.);
        vec3 box=vec3(size,1.4+.85*id);
        vec3 hit=(step(vec3(0.),ray)*box-origin)/(ray+vec3(.00001));
        vec3 p=(origin+ray*min(hit.x,min(hit.y,hit.z)))/box;
        float back=step(.999,p.z);
        float u=mix(p.z,p.x,back);
        vec3 light=mix(vec3(.49,.67,.85),vec3(1.,.56,.24),smoothstep(.09,.34,curtain));
        float lit=smoothstep(.63,.79,id);
        vec3 room=light*lit*(1.-sun)*(.19+.55*id)+vec3(.004,.008,.017)+sun*vec3(.072,.065,.054);
        room*=.42+.54*back+.29*p.y;
        if(p.y<.001||p.y>.999) room*=.36;
        // A doorway on the rear wall and furniture on a separate depth plane.
        if(back>.5 && abs(u-.69)<.15 && p.y<.78) room*=.24;
        vec2 shelf=origin.xy+direction*.52;
        if(hit.x>.52 && hit.y>.52 && shelf.x<.61 && shelf.y<.46)room*=.16;
        float x=glass.x+.075*direction.x;
        if(x<.06+.34*curtain || x>.94-.14*curtain){
          room=mix(room,stone*.66+light*lit*.19*(1.-sun),.72)*(.81+.18*cos(x*69.));
        }
        vec3 sky=mix(vec3(.007,.012,.028),vec3(.17,.25,.34),sun*sun);
        room+=sky*(.14+.33*glass.y+.08*id);
        float edge=min(min(glass.x,1.-glass.x),min(glass.y,1.-glass.y));
        float bar=min(edge,abs(glass.x-.53));
        if(mod(cell.x,3.)<1.) bar=min(bar,abs(glass.y-.74));
        return mix(stone*.105,room,smoothstep(.013,.046,bar));
      }
      vec3 facade(vec2 grid,vec2 slope,float sun){
        vec2 cell=floor(grid),f=fract(grid);
        float col=hash(vec2(floor(grid.x+.5),5.));
        float grain=hash(floor(grid*vec2(55.,42.)));
        vec3 stone=mix(vec3(.014,.021,.042),vec3(.46,.404,.344),sun*sun);
        stone*=.76+.13*col+.07*grain+.04*hash(cell);
        float pier=min(f.x,1.-f.x);
        vec3 surface=stone*(.41+.59*smoothstep(.0,.27,1.-f.y));
        if(pier<.115){
          float across=f.x>.5?f.x-1.:f.x;
          float trim=.62+.36*smoothstep(-.068,.005,across);
          surface=mix(stone*trim,surface,smoothstep(.052,.105,pier));
        }
        else if(f.y<.065)surface*=.46;
        else if(f.y<.11)surface=stone*1.12;
        else if(f.y<.17)surface*=.53;
        vec2 w=(f-vec2(.115,.215))/vec2(.77,.69);
        if(all(greaterThanEqual(w,vec2(0.))) && all(lessThanEqual(w,vec2(1.))))
          surface=apartment(w,slope,cell,sun,stone);
        else if(f.y>.18 && f.y<.215 && pier>.10)surface=stone*1.24;
        if(grid.y>-.13)surface=stone*(grid.y>-.036?1.23:grid.y>-.085?.38:.76);
        return surface;
      }
      // Sum the slopes of crossing wave trains, fading wavelengths below
      // the pixel footprint to prevent aliasing on the moving camera.
      vec2 swell(vec2 p,vec2 k,float speed,vec2 pixel){
        float footprint=dot(abs(k),pixel);
        return normalize(k)*cos(dot(p,k)-clock*speed)*(1.-smoothstep(1.2,3.8,footprint));
      }
      vec2 waves(vec2 p,vec2 pixel){
        return swell(p,vec2(63.,125.),.86,pixel)*.43
              +swell(p,vec2(-103.,211.),1.18,pixel)*.39
              +swell(p,vec2(84.,-329.),1.52,pixel)*.33
              +swell(p,vec2(194.,486.),1.94,pixel)*.28
              +swell(p,vec2(-143.,697.),2.27,pixel)*.23
              +swell(p,vec2(308.,-913.),2.69,pixel)*.19;
      }
      // Reflect a ray into the light map. Keep a tight core for each
      // waterfront source and a broader lobe for scattered window light.
      vec3 reflectedLights(vec2 uv,float depth,vec2 tilt){
        float x=uv.x+tilt.x*(.004+.031*depth);
        float y=.339+depth*.88+tilt.y*(.016+.19*depth);
        float lod=1.55+depth*4.2;
        vec3 high=textureLod(bay,vec2(x,max(.366,y)),lod).rgb;
        high+=textureLod(bay,vec2(x,y+.027),lod+1.15).rgb*.85;
        float line=.349+.003*x;
        vec3 core=textureLod(bay,vec2(x,line),1.45+depth*2.4).rgb;
        vec3 scatter=textureLod(bay,vec2(x,line),lod+1.52).rgb;
        float angle=tilt.y-.08-depth*.62;
        float glint=exp(-17.*angle*angle);
        float sheen=exp(-3.8*angle*angle);
        vec3 streak=core*(.062+1.65*glint)+scatter*(.32+1.8*sheen);
        return (high*(.36+.45*sheen)+streak)*exp(-depth*2.15);
      }
      float layerAt(vec2 p){
        vec3 id=step(vec3(.5),textureLod(buildings,p,0.).rgb);
        return id.b>0.?3.+id.r:id.g>0.?2.:id.r;
      }
      vec2 facadeUV(vec2 p,float stepX){
        // Test the foremost facade first. Reveal a narrow mirrored strip
        // of the adjacent background where the photo has no hidden pixels.
        vec2 delta=vec2(stepX,0.);
        for(int i=4;i>=0;--i){
          vec2 q=p+delta*float(i);
          float layer=layerAt(q);
          if(layer==float(i)) return q;
          if(layer>float(i)){
            vec2 outside=q+delta;
            vec2 inside=q;
            for(int j=0;j<4;++j){
              vec2 mid=.5*(outside+inside);
              if(layerAt(mid)>float(i)) inside=mid;
              else outside=mid;
            }
            return outside+(outside-q);
          }
        }
        return p;
      }
      vec3 daylightRay(vec2 uv,float depth,vec2 tilt,float stepX){
        // The same facet angles and reflected footprint as the night lights.
        vec2 ray=uv+vec2(tilt.x*(.004+.031*depth),
                          depth*1.88+tilt.y*(.016+.19*depth));
        ray.y=max(.35,ray.y);
        // Approximate the facade offset with one depth lookup per ray.
        ray.x+=stepX*layerAt(ray);
        vec3 skyline=textureLod(morning,ray,1.55+depth*4.2).rgb;
        float angle=tilt.y-.08-depth*.62;
        float sheen=exp(-3.8*angle*angle);
        float glint=exp(-17.*angle*angle)*smoothstep(.14,.68,skyline.r);
        return skyline*(.65+.35*sheen)+vec3(.34,.302,.246)*glint;
      }
      void main(){
        vec2 slope=sight.xy/max(.1,-sight.z);
        vec2 uv=.5+(pane-.5)*vec2(.84,.84)+slope*vec2(.081,.11);
        uv.y+=.035;
        // Reproject from the opening camera. Limit travel for close-up shots
        // where the photograph has no extra pixels outside the frame.
        vec2 reference=(vec2(.57,1.345)+(pane-.5)*vec2(3.12,2.12)-vec2(.68,1.76))/5.346;
        vec2 travel=slope-reference;
        // Limit the camera offset once per view. A per-fragment limiter
        // curves straight walls when the camera moves along its path.
        vec2 offset=(vec2(.68,1.76)-cameraPosition.xy)/max(.1,cameraPosition.z+2.986);
        vec2 shift=offset/sqrt(1.+64.*offset*offset)+(travel-offset)*.32;
        vec2 margin=smoothstep(vec2(0.),vec2(.16),min(uv,1.-uv));
        // Water meets the far plane continuously and falls away toward the sill.
        float distanceFactor=mix(.38,1.,smoothstep(.02,.339,uv.y));
        uv+=margin*shift*vec2(1.19,1.67)*distanceFactor;
        float shore=0.339;
        float depth=max(0.,shore-uv.y);
        float water=smoothstep(.001,.017,depth);
        vec2 pixel=fwidth(uv);
        vec2 tilt=vec2(0.);
        if(water>0.){
          tilt=waves(vec2(uv.x,uv.y-.85*depth*depth),pixel*vec2(1.,1.+1.7*depth));
        }
        // Fine wind ripples only affect reflected rays. Use derivatives
        // before branching to reconstruct the slope within each pixel.
        vec2 rayTilt=tilt;
        if(water>0.){
          vec2 waveUV=uv+vec2(.0015,.0008)*tilt;
          rayTilt+=swell(waveUV,vec2(178.,1250.),3.4,pixel)*.21
                  +swell(waveUV,vec2(-211.,1780.),3.95,pixel)*.14;
        }
        vec2 tx=dFdx(rayTilt),ty=dFdy(rayTilt);
        // Keep the original pixel footprint across discontinuous depth edges.
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        // Rigid translation per facade, including the lowest floors.
        // Limit the reveal to two source pixels per depth step.
        float stepX=-offset.x*inversesqrt(1.+64.*offset.x*offset.x)*.008;
        if(uv.y>.355 && uv.y<.72 && abs(stepX)>.00001){
          uv=facadeUV(uv,stepX);
        }
        // Preserve the boats near the shoreline and resolve fine ripples
        // through the reflected light rather than large image displacement.
        vec2 flow=uv+smoothstep(.035,.14,depth)*vec2(.0012,.0016)*tilt;
        // One physical viewpoint. Only illumination varies with time.
        vec3 photo=textureGrad(morning,flow,dx,dy).rgb;
        // Restore facade contrast lost to texture filtering without
        // sharpening the sky, waves or high-contrast silhouette edges.
        if(uv.y>.36 && uv.y<.72){
          if(daylight>0.){
            vec2 a=(dx+3.*dy)*.125,b=(3.*dx-dy)*.125;
            vec3 fine=textureGrad(morning,flow+a,dx*.5,dy*.5).rgb
                     +textureGrad(morning,flow-a,dx*.5,dy*.5).rgb
                     +textureGrad(morning,flow+b,dx*.5,dy*.5).rgb
                     +textureGrad(morning,flow-b,dx*.5,dy*.5).rgb;
            photo=mix(photo,.25*fine,.58*daylight);
          }
          vec3 soft=textureLod(morning,flow,1.45).rgb;
          vec3 detail=clamp(photo-soft, -photo*.24, photo*.24);
          float footprint=max(length(dx),length(dy))*1920.;
          photo+=detail*(.69+.16*daylight)*(1.-smoothstep(1.5,3.,footprint));
        }
        float luma=dot(photo,vec3(.2126,.7152,.0722));
        float sky=smoothstep(.40,.68,luma)*smoothstep(.36,.47,uv.y);
        // Warm horizon first, then rose afterglow as the sun drops.
        float dusk=smoothstep(.06,.48,daylight)*(1.-smoothstep(.55,.98,daylight));
        float gold=smoothstep(.32,.68,daylight);
        vec3 horizon=mix(vec3(.74,.155,.194),vec3(1.,.47,.136),gold);
        vec3 upper=mix(vec3(.073,.067,.192),vec3(.35,.41,.65),gold);
        float west=exp(-13.*(uv.x-.56)*(uv.x-.56));
        float sun=smoothstep(.06,1.,daylight);
        vec3 daylightTint=mix(vec3(.93,.985,1.04),vec3(.48,.71,1.08),sky*smoothstep(.44,.91,uv.y));
        vec3 night=photo*vec3(.066,.076,.124)+vec3(.002,.004,.012);
        night+=sky*vec3(.028,.012,.04)*(1.-smoothstep(.4,.9,uv.y));
        vec3 city=mix(night,photo*daylightTint,sun*sun);
        float altitude=smoothstep(.452,.88,uv.y);
        vec3 sunset=mix(horizon,upper,altitude);
        sunset+=vec3(.32,.14,.044)*west*(1.-altitude);
        vec3 warmFacade=city*vec3(1.25,.86,.72)+photo*vec3(.14,.042,.016)*west;
        city=mix(city,mix(warmFacade,sunset,sky),dusk);

        // The emission map follows the photographed floor and window spacing.
        float power=1.-smoothstep(.12,.82,daylight);
        vec3 lamps=textureGrad(bay,uv,dx,dy).rgb;
        // RG stores local coordinates within each lit opening, B its coverage.
        // Trace room walls only for resolved windows, fading to averaged
        // emission as the camera moves away.
        vec3 opening=textureGrad(rooms,uv,dx,dy).rgb;
        if(opening.b>.12 && power>0.){
          vec2 local=clamp(2.*opening.rg/opening.b,.001,.999);
          vec3 roomRay=vec3(slope*vec2(1.35,1.1),1.);
          vec3 start=vec3(local.x,1.-local.y,0.);
          vec3 t=(step(vec3(0.),roomRay)-start)/(roomRay+.00001);
          float side=min(t.x,t.y);
          float back=smoothstep(.85,1.05,side);
          vec3 hit=start+roomRay*min(side,1.);
          float light=mix(.32+.43*hit.z,1.08,back);
          light*=.82+.26*hit.y;
          lamps*=mix(1.,light,smoothstep(.12,.87,opening.b));
        }
        // Stagger adjacent banks of windows using fixed facade coordinates.
        float switchAt=.23+.44*hash(floor(uv*vec2(43.,27.)));
        float occupied=1.-smoothstep(switchAt-.12,switchAt+.12,daylight);
        city+=lamps*occupied*(1.+pulse(uv.x)*.24);
        if(water>0.){
          vec3 sea=photo*mix(vec3(.018,.037,.089),vec3(.63,.81,.92),sun*sun);
          sea*=1.+.11*tilt.y;
          // Shared rotated sample grid for both lighting conditions.
          vec2 a=(dx+3.*dy)*.125,b=(3.*dx-dy)*.125;
          vec2 da=(tx+3.*ty)*.125,db=(3.*tx-ty)*.125;
          if(sun>0.){
            vec3 reflected=.25*(daylightRay(uv+a,depth,rayTilt+da,stepX)
                              +daylightRay(uv-a,depth,rayTilt-da,stepX)
                              +daylightRay(uv+b,depth,rayTilt+db,stepX)
                              +daylightRay(uv-b,depth,rayTilt-db,stepX));
            float nearWater=smoothstep(.02,.25,depth);
            vec3 tint=mix(vec3(.53,.81,.91),vec3(.24,.64,.79),nearWater);
            vec3 surface=photo*tint*(1.+.16*rayTilt.y)+vec3(.008,.044,.055);
            float coverage=.32*(1.-smoothstep(.11,.31,depth));
            vec3 bayWater=mix(surface,reflected*vec3(.74,.88,.96)+vec3(.02,.07,.09),coverage);
            sea=mix(sea,bayWater,sun*sun*smoothstep(.018,.052,depth));
          }
          // Reflect the sunset on the same wave field, preserving boat silhouettes.
          if(dusk>0.){
            float skyAngle=smoothstep(-.8,.85,rayTilt.y);
            vec3 skyLight=mix(upper,horizon,.28+.58*skyAngle);
            float pathX=uv.x-.56+rayTilt.x*(.009+.053*depth);
            float path=exp(-pathX*pathX/(.0018+.028*depth));
            float glint=exp(-13.*pow(abs(rayTilt.y-.11-.6*depth),2.));
            vec3 amber=skyLight*(.16+.62*photo.g)+horizon*path*(.09+.57*glint);
            sea=mix(sea,amber,dusk*.81*smoothstep(.003,.038,depth));
          }
          if(power>0.){
            vec3 sum=reflectedLights(uv+a,depth,rayTilt+da)
                    +reflectedLights(uv-a,depth,rayTilt-da)
                    +reflectedLights(uv+b,depth,rayTilt+db)
                    +reflectedLights(uv-b,depth,rayTilt-db);
            sea+=.25*power*sum;
          }
          city=mix(city,sea,water);
        }
        // A separate near plane moves against the far shore.
        vec2 nearUV=pane+reference*vec2(.204,.30)+shift*vec2(.56,.82);
        float roof=nearUV.x>.94?.39:nearUV.x>.87?.24:-.4;
        if(nearUV.y<roof){
          float wing=step(.94,nearUV.x);
          vec2 grid=(nearUV-vec2(.87+.07*wing,roof))*vec2(28.57,21.);
          city=facade(grid,slope,sun)*(.78+.22*wing);
        }
        gl_FragColor=vec4(city,1.);
        #include <colorspace_fragment>
      }`,
  });
}
