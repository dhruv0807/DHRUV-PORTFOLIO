import { standingDesk } from './StandingDesk';
import {furnish} from './Room';
import {valentine} from './Valentine';
import {albumStack} from './AlbumStack';
import type { DeskProjection, Quad } from '../ui/StudioBoot';
import { digicamDisplay } from './DigicamDisplay';
import { deskMat } from './DeskMat';
import { contourKeyboard } from "./ContourKeyboard";
import { DIGICAM_SITE, STORY_BEATS } from "../../data/portfolioData";
import { deskPath } from "./DeskPath";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {compactCamera,warmLights} from './AfterHours';
import {portraitStand,ceramicBody,coffee,pastry,sugarPose} from './DeskStudy';
import { fitC200 } from './LenovoC200';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { keybed, turned, studioReflections, timber } from './StudioDetails';
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ThemeMode, CameraMode } from '../../types';
import { ScreenRenderers, texFromCanvas, makeCanvas } from './DynamicScreenCanvas';
import { sound } from '../../utils/soundEngine';

interface Scene3DProps {
  photo:ImageBitmap|null;
  inspectionView:'pc'|'keyboard'|'mac';
  onKeyboard:()=>void;
  onAlbums:()=>void;
  onWallpaper:(time:number)=>void;
  inspectionAngle:number;
  scrollProgress: number;
  theme: ThemeMode;
  cameraMode: CameraMode;
  isLampOn: boolean;
  onToggleLamp: () => void;
  onSelectProject: (projectId: string) => void;
  onOpenTerminal: () => void;
  onOpenDigicam?: () => void;
  setHoveredObject: (name: string | null) => void;
  onProjection:(layout:DeskProjection)=>void;
  onLoadProgress:(percent:number)=>void;
  onFailure:()=>void;
  onFpsUpdate?: (fps: number) => void;
}

export const Scene3D: React.FC<Scene3DProps> = ({
  photo,scrollProgress,
  theme,
  cameraMode,
  isLampOn,
  onToggleLamp,
  onSelectProject,
  onOpenTerminal,
  onOpenDigicam,
  setHoveredObject,
  onFpsUpdate, onProjection, onLoadProgress, onFailure, inspectionAngle, inspectionView, onKeyboard, onAlbums, onWallpaper
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Keep references to internal state to avoid recreating Three.js scene
  const stateRef = useRef({
    photo,
    scrollProgress,
    theme,
    cameraMode,
    isLampOn,
    isDragging: false,
    prevMouseX: 0,
    prevMouseY: 0,
    orbitTheta: 0, inspectionAngle, inspectionView,
    orbitPhi: Math.PI / 4,
    orbitRadius: 4.8,
    targetLookAt: new THREE.Vector3(0, 1.1, -0.2)
  });

  stateRef.current.photo=photo;
  stateRef.current.scrollProgress = scrollProgress;
  stateRef.current.theme = theme;
  stateRef.current.inspectionAngle = inspectionAngle;
  stateRef.current.inspectionView=inspectionView;
  stateRef.current.cameraMode = cameraMode;
  stateRef.current.isLampOn = isLampOn;

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    if(!canvas.getContext('webgl2',{alpha:false,antialias:true})){onFailure();return}
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.addEventListener('webglcontextlost', onFailure);
    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });
    // Preserve native high-DPI detail, with a bounded framebuffer on large displays.
    let pixelBudget = width < 900 ? 2800000 : 6300000;
    let slowSeconds = 0;
    function sceneRatio(w:number,h:number) {
      return Math.min(window.devicePixelRatio, 2, Math.sqrt(pixelBudget/(w*h)));
    }
    renderer.setPixelRatio(sceneRatio(width,height));
    renderer.setSize(width, height);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=true;

    // Scene & Fog
    const scene = new THREE.Scene();
    const initFogColor = new THREE.Color(0x0a0c2b);
    scene.fog = new THREE.FogExp2(initFogColor, 0.045);

    // Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 70);
    camera.position.set(0, 1.7, 4.8);

    scene.environment=studioReflections();
    scene.environmentIntensity=.96;
    const screenRenderers=new ScreenRenderers();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');

    /* ==================================================================
       ROOM GEOMETRY & MATERIALS
       ================================================================== */
    const room = new THREE.Group();
    scene.add(room);

    const matFloor = new THREE.MeshStandardMaterial({ color: 0x121010, roughness: 0.85, metalness: 0.08 });
    const matWall = new THREE.MeshStandardMaterial({ color: 0x252734, roughness: 0.95 });
    let lastState='';
    let disposed=false, assetsReady=false, revealed=false;
    const manager = new THREE.LoadingManager();
    manager.onProgress=(_,loaded,total)=>{
      if(!disposed && !revealed) onLoadProgress(Math.round(loaded/total*95));
    };
    manager.onLoad=()=>{
      assetsReady=true;
      lastState='';
    };
    screenRenderers.loadPicture(()=>{lastState=''},manager);
    const matDeskLeg = new THREE.MeshStandardMaterial({ color: 0x222328, roughness: 0.5, metalness: 0.4 });
    const matPlastic = new THREE.MeshStandardMaterial({ color: 0x272b36, roughness: 0.4, metalness: 0.2 });
    const matCeramic = new THREE.MeshPhysicalMaterial({ color: 0xf8f6f0, roughness: 0.15, metalness: 0.0, clearcoat: 0.9 });
    const matWood = new THREE.MeshStandardMaterial({ color: 0x38281d, roughness: 0.7 });
    // Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), matFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    room.add(floor);

    // Walls
    const wallBack = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.5), matWall);
    wallBack.position.set(0, 2.75, -3.2);
    wallBack.receiveShadow = true;
    room.add(wallBack);

    const wallLeft = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.5), matWall);
    wallLeft.position.set(-5.5, 2.75, 1);
    wallLeft.rotation.y = Math.PI / 2;
    wallLeft.receiveShadow = true;
    room.add(wallLeft);

    const wallRight = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.5), matWall);
    wallRight.position.set(5.5, 2.75, 1);
    wallRight.rotation.y = -Math.PI / 2;
    wallRight.receiveShadow = true;
    room.add(wallRight);

    // Ceiling
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), matWall);
    ceiling.position.set(0, 5.5, 1);
    ceiling.rotation.x = Math.PI / 2;
    room.add(ceiling);

    // Designer Rug
    const rugTex = texFromCanvas((() => {
      const c = makeCanvas(512, 512);
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#171514';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#282320';
      ctx.lineWidth = 14;
      for (let i = 20; i < 512; i += 36) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
      return c;
    })());
    const matRug = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 });
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.6), matRug);
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.005, 0.45);
    rug.receiveShadow = true;
    room.add(rug);

    /* ---------- Desk Setup ---------- */
    const desk = new THREE.Group();
    room.add(desk);
    desk.position.set(0, 0, 0);

    const standing = new URLSearchParams(location.search).get('desk') === 'wood' ? null : standingDesk();
    if (!standing) {
      const matDesk = timber(()=>{lastState=''},manager);
      const deskTop = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.05, 1.05, 3, .012), matDesk);
      deskTop.position.set(0, 0.75, 0);
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;
      desk.add(deskTop);

      const legGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.75, 16);
      [
        [-1.2, 0.375, -0.42],
        [1.2, 0.375, -0.42],
        [-1.2, 0.375, 0.42],
        [1.2, 0.375, 0.42]
      ].forEach(p => {
        const leg = new THREE.Mesh(legGeo, matDeskLeg);
        leg.position.set(...(p as [number, number, number]));
        leg.castShadow = true;
        desk.add(leg);
      });

    } else {
      desk.add(standing.desk);
    }

    const pad = deskMat();
    desk.add(pad);

    /* ---------- Monitors ---------- */
    const monitorBaseGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.012, 24);
    const monitorStandGeo = new THREE.CylinderGeometry(0.018, 0.024, 0.28, 16);

    // 1. Interactive primary display
    const mainMon = new THREE.Group();
    mainMon.position.set(0, 0.775, -0.22);
    mainMon.name = 'main_monitor';
    desk.add(mainMon);

    const scrMat = new THREE.MeshBasicMaterial({ map: screenRenderers.scrTex, toneMapped:false });
    const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.54), scrMat);
    scrMesh.position.set(0, 0.35, 0.0135);
    scrMesh.name = 'main_screen_interactive';
    if(new URLSearchParams(location.search).get('monitor')==='classic'){
    const mainBase = new THREE.Mesh(monitorBaseGeo, matPlastic);
    mainBase.position.y = 0.006;
    mainMon.add(mainBase);

    const mainPole = new THREE.Mesh(monitorStandGeo, matPlastic);
    mainPole.position.set(0,.14,-.034);
    mainMon.add(mainPole);

    const mainFrame = new THREE.Mesh(new RoundedBoxGeometry(1.02, 0.58, 0.025, 3, .01), matPlastic);
    mainFrame.position.set(0, 0.35, 0);
    mainFrame.castShadow = true;
    mainMon.add(mainFrame);

      mainMon.add(scrMesh);
    }else{
      mainMon.position.y=.781;
      fitC200(mainMon,scrMesh);
    }

    // 2. Secondary Vertical Monitor (Left)
    const sideMon = new THREE.Group();
    sideMon.position.set(-0.89, 0.775, -0.15);
    sideMon.rotation.y = Math.PI * 0.15;
    sideMon.name = 'side_monitor';
    desk.add(sideMon);

    portraitStand(sideMon,matPlastic,matDeskLeg);

    const sideFrame = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.66, 0.025, 3, .01), matPlastic);
    sideFrame.position.set(0, 0.4, 0);
    sideFrame.castShadow = true;
    sideMon.add(sideFrame);

    const sideMat = new THREE.MeshBasicMaterial({ map: screenRenderers.sideTex });
    const sideMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.62), sideMat);
    sideMesh.position.set(0, 0.4, 0.0135);
    sideMesh.name = 'side_screen_interactive';
    sideMon.add(sideMesh);

    // 3. Developer Laptop (Right)
    const laptop = new THREE.Group();
    laptop.position.set(0.78, 0.782, 0.035);
    laptop.rotation.y = -Math.PI * 0.16;
    laptop.name = 'laptop';
    desk.add(laptop);

    const lapBase = new THREE.Mesh(new RoundedBoxGeometry(0.3404, 0.0076, 0.2376, 3, .0035), matPlastic);
    lapBase.position.y = 0.0042;
    laptop.add(lapBase);

    const lapLid = new THREE.Group();
    lapLid.position.set(0, 0.008, -0.114);
    lapLid.rotation.x = -0.24;
    laptop.add(lapLid);

    const lapScreenFrame = new THREE.Mesh(new RoundedBoxGeometry(0.3404, 0.2376, 0.003, 3, .0014), matPlastic);
    lapScreenFrame.position.set(0, 0.1188, 0);
    lapLid.add(lapScreenFrame);

    const poster=new THREE.TextureLoader(manager).load('/digicam/spin.jpg',()=>{lastState=''});
    poster.colorSpace=THREE.SRGBColorSpace;
    const lapMat=new THREE.MeshBasicMaterial({map:poster,toneMapped:false});
    const film=document.createElement('video');
    film.muted=true;
    film.playsInline=true;
    film.loop=true;
    film.preload='none';
    film.src='/digicam/spin.mp4';
    const motionTexture=new THREE.VideoTexture(film);
    motionTexture.colorSpace=THREE.SRGBColorSpace;
    let playing=false;
    let pauseSpin=reduced.matches;
    const syncMotion=()=>{pauseSpin=reduced.matches;lastState='';};
    reduced.addEventListener('change',syncMotion);
    let seekTo:number|undefined;
    film.onloadedmetadata=()=>{
      if(seekTo!==undefined)film.currentTime=seekTo*film.duration;
    };
    film.onseeked=()=>{
      if(film.readyState>=2){
        lapMat.map=motionTexture;
        motionTexture.needsUpdate=true;
        lastState='';
      }
    };
    film.onplaying=()=>{
      lapMat.map=motionTexture;
      lapMat.needsUpdate=true;
      lastState='';
    };
    film.onerror=()=>{lapMat.map=poster;lastState=''};
    const lapMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.327, 0.21165), lapMat);
    lapMesh.position.set(0, 0.125, 0.0017);
    lapMesh.name = 'laptop_screen_interactive';
    lapLid.add(lapMesh);
    const display=digicamDisplay(lapMesh);

    /* ---------- Keyboard & Mouse ---------- */
    const keyboard = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.014, 0.14, 3, .006), new THREE.MeshStandardMaterial({color:0xf8f9ff,roughness:.44}));
    keyboard.position.set(0, 0.788, 0.1);
    keyboard.castShadow = true;
    desk.add(keyboard);
    const caps = contourKeyboard(keyboard);
    // Preserve the original night colours and blue LEDs. Give the fabric,
    // laminate and keycaps distinct white points in direct daylight.
    const whites = [
      ...(standing ? [{material:standing.laminate, gain:.50}] : []),
      {material:pad.material[0], gain:.37},
      {material:pad.material[1], gain:.43},
      {material:keyboard.material, gain:.49},
      {material:caps, gain:.44},
    ].map(({material,gain})=>({material,gain,base:material.color.clone()}));
    const trackpad = new THREE.Mesh(new RoundedBoxGeometry(.148,.0004,.091,2,.00019),matDeskLeg);
    trackpad.position.set(0,.0081,.064);
    laptop.add(trackpad);
    keybed(laptop);

    const mouse = new THREE.Mesh(new THREE.SphereGeometry(.034,32,18,0,Math.PI*2,0,Math.PI/2), matPlastic);
    mouse.position.set(.32,.782,.1);
    mouse.scale.set(1,.88,1.67);
    desk.add(mouse);

    /* ---------- Studio Speakers ---------- */
    const matSpeaker = new THREE.MeshStandardMaterial({ color: 0x1f2026, roughness: 0.45, metalness: 0.3 });
    const matCone = new THREE.MeshStandardMaterial({ color: 0xf4a259, roughness: 0.35 });
    const speakerCones: THREE.Mesh[] = [];

    function createSpeaker(x: number, ry: number) {
      const sp = new THREE.Group();
      sp.position.set(x, 0.781, x<0 ? -0.174 : -0.196);
      sp.rotation.y = ry;
      const body = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.22, 0.15, 3, .012), matSpeaker);
      body.position.y = 0.11;
      body.castShadow = true;
      sp.add(body);

      const cone1 = new THREE.Mesh(turned([[0,.005],[.011,.004],[.015,-.002],[.034,.009],[.037,.008]]), matCone);
      cone1.rotation.x = Math.PI / 2;
      cone1.position.set(0, 0.08, 0.076);
      sp.add(cone1);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.04,.005,10,48),matPlastic);
      rim.position.set(0,.08,.083);sp.add(rim);
      const dome=new THREE.Mesh(new THREE.SphereGeometry(.013,20,12),matDeskLeg);
      dome.position.set(0,.08,.078);sp.add(dome);
      speakerCones.push(cone1);

      const cone2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 32), matDeskLeg);
      cone2.rotation.x = Math.PI / 2;
      cone2.position.set(0, 0.16, 0.076);
      sp.add(cone2);

      desk.add(sp);
    }
    createSpeaker(-0.574, 0.24);
    createSpeaker(0.576, -0.24);

    /* ---------- Interactive Desk Lamp ---------- */
    const lamp = new THREE.Group();
    lamp.position.set(-1.2,.784,.136);
    lamp.rotation.y=-.34;
    lamp.name = 'desk_lamp';
    desk.add(lamp);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.016, 20), matDeskLeg);
    lamp.add(lampBase);

    const lampArm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 12), matDeskLeg);
    lampArm1.position.set(-.045,.175,0);
    lampArm1.rotation.z = .26;
    lamp.add(lampArm1);

    const lampArm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.32, 12), matDeskLeg);
    lampArm2.position.set(.045,.43,0);
    lampArm2.rotation.z = -1.04;
    lamp.add(lampArm2);

    const lampHead = new THREE.Mesh(turned([[.081,-.06],[.083,-.055],[.049,.019],[.021,.039],[.02,.06],[0,.06]]), matDeskLeg);
    lampHead.position.set(.215,.464,0);
    lampHead.rotation.z = .48;
    lampHead.name = 'lamp_head_interactive';
    lamp.add(lampHead);

    const lampLight = new THREE.SpotLight(0xffbe81, 1.65, 3.6, Math.PI * 0.36, 0.45, 1.2);
    lampLight.position.set(.255,.39,0);
    const diffuser=new THREE.Mesh(new THREE.CircleGeometry(.081,40),new THREE.MeshBasicMaterial({color:0xffda98}));
    diffuser.rotation.x=Math.PI/2;diffuser.position.y=-.06;lampHead.add(diffuser);
    diffuser.name=lampHead.name;
    lampLight.shadow.camera.near=.025;
    lampLight.shadow.normalBias=.001;
    lampLight.shadow.radius=3;
    lampLight.target.position.set(0.45, 0, 0.15);
    lampLight.castShadow = true;
    lamp.add(lampLight);
    lamp.add(lampLight.target);

    /* ---------- Totoro Ceramic Mug Texture Generation ---------- */
    const totoroCanvas = document.createElement('canvas');
    totoroCanvas.width = 512;
    totoroCanvas.height = 512;
    const tctx = totoroCanvas.getContext('2d')!;
    // Warm beige ceramic body
    tctx.fillStyle = '#af9276';
    tctx.fillRect(0, 0, 512, 512);

    for(let i=0;i<3800;i++){
      tctx.fillStyle=i%2?'#77563a22':'#ffffff32';
      tctx.fillRect((i*137.64)%512,(i*i*1.37)%512,1.4,1.4);
    }

    // Totoro Face & Belly on front UV quadrant (center at x: 256, y: 280)
    // Compensate for the difference between circumference and mug height.
    tctx.translate(256,0);tctx.scale(.42,1);tctx.translate(0,-33);tctx.translate(-256,0);
    // White Belly
    tctx.fillStyle = '#eeebe3';
    tctx.beginPath();
    tctx.ellipse(256, 408, 102, 135, 0, 0, Math.PI * 2);
    tctx.fill();

    // Belly Chevron Marks (Grey ^ ^ ^)
    tctx.fillStyle = '#b59c80';
    const drawChevron = (cx: number, cy: number) => {
      tctx.beginPath();
      tctx.moveTo(cx - 14, cy + 10);
      tctx.lineTo(cx, cy - 4);
      tctx.lineTo(cx + 14, cy + 10);
      tctx.lineTo(cx + 8, cy + 12);
      tctx.lineTo(cx, cy + 2);
      tctx.lineTo(cx - 8, cy + 12);
      tctx.closePath();
      tctx.fill();
    };
    for(const x of [206,256,306])drawChevron(x,327);
    for(const x of [183,231,280,329])drawChevron(x,375);

    // Eyes
    tctx.fillStyle = '#ffffff';
    tctx.beginPath();
    tctx.ellipse(215, 205, 14, 16, 0, 0, Math.PI * 2);
    tctx.fill();tctx.beginPath();
    tctx.ellipse(297, 205, 14, 16, 0, 0, Math.PI * 2);
    tctx.fill();

    // Black Pupils with light reflections
    tctx.fillStyle = '#111111';
    tctx.beginPath();
    tctx.arc(215, 205, 7, 0, Math.PI * 2);
    tctx.fill();tctx.beginPath();
    tctx.arc(297, 205, 7, 0, Math.PI * 2);
    tctx.fill();

    tctx.fillStyle = '#ffffff';
    tctx.beginPath();
    tctx.arc(213, 202, 2.5, 0, Math.PI * 2);
    tctx.fill();tctx.beginPath();
    tctx.arc(295, 202, 2.5, 0, Math.PI * 2);
    tctx.fill();

    // Nose
    tctx.fillStyle = '#1a1916';
    tctx.beginPath();
    tctx.ellipse(256, 212, 10, 6, 0, 0, Math.PI * 2);
    tctx.fill();

    // Whiskers (3 on each cheek)
    tctx.strokeStyle = '#1a1916';
    tctx.lineWidth = 3;
    tctx.lineCap = 'round';
    // Left whiskers
    tctx.beginPath();
    tctx.moveTo(180, 215); tctx.lineTo(135, 212);
    tctx.moveTo(180, 226); tctx.lineTo(132, 230);
    tctx.moveTo(180, 237); tctx.lineTo(138, 248);
    // Right whiskers
    tctx.moveTo(332, 215); tctx.lineTo(377, 212);
    tctx.moveTo(332, 226); tctx.lineTo(380, 230);
    tctx.moveTo(332, 237); tctx.lineTo(374, 248);
    tctx.stroke();

    const totoroTex = new THREE.CanvasTexture(totoroCanvas);
    totoroTex.colorSpace=THREE.SRGBColorSpace;
    totoroTex.offset.x=.5;
    totoroTex.wrapS = THREE.RepeatWrapping;

    /* ---------- Totoro Ceramic Mug (Render Accurate) ---------- */
    const matTotoroCeramic = new THREE.MeshPhysicalMaterial({
      map: totoroTex,
      roughness: 0.26,
      metalness: 0,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08
    });

    const totoroMugGroup = new THREE.Group();
    totoroMugGroup.position.set(-0.351, 0.829, 0.19);
    totoroMugGroup.rotation.y = -0.065;
    totoroMugGroup.name = 'coffee_mug';
    desk.add(totoroMugGroup);

    const mug = new THREE.Mesh(ceramicBody(), matTotoroCeramic);
    mug.castShadow = true;
    mug.receiveShadow = true;
    mug.name = 'coffee_mug';
    totoroMugGroup.add(mug);
    const rim=new THREE.Mesh(turned([[.042,.047],[.0418,.048],[.0405,.049],[.039,.0475],[.038,.037]]),new THREE.MeshPhysicalMaterial({color:0xdbcdb8,roughness:.18,clearcoat:.9}));
    rim.name='coffee_mug';
    totoroMugGroup.add(rim);

    // Sculpted Totoro Ears on the rim
    const earGeo = turned([[.006,-.013],[.009,-.008],[.008,.001],[.004,.01],[.002,.012],[0,.0125]]);
    const earMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8c0ae,
      roughness: 0.15,
      clearcoat: 0.9
    });
    const leftEar = new THREE.Mesh(earGeo, earMat);
    leftEar.position.set(-0.022, 0.054, 0.032);
    leftEar.rotation.set(-0.15, 0, -0.2);
    leftEar.castShadow = true;
    totoroMugGroup.add(leftEar);

    const rightEar = new THREE.Mesh(earGeo, earMat);
    rightEar.position.set(0.022, 0.054, 0.032);
    rightEar.rotation.set(-0.15, 0, 0.2);
    rightEar.castShadow = true;
    totoroMugGroup.add(rightEar);

    // Ceramic Curved Handle on Left
    const handleMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8c0ae,
      roughness: 0.18,
      clearcoat: 0.85
    });
    const handlePath=new THREE.CatmullRomCurve3([
      [-.037,.027,0],[-.056,.028,0],[-.069,.019,0],[-.07,.001,0],[-.059,-.016,0],[-.036,-.026,0]
    ].map(([x,y,z])=>new THREE.Vector3(x,y,z)));
    const mugHandle=new THREE.Mesh(new THREE.TubeGeometry(handlePath,40,.0067,14,false),handleMat);
    mugHandle.name='coffee_mug';
    mugHandle.castShadow = true;
    totoroMugGroup.add(mugHandle);

    // Coffee surface inside mug with frothy crema
    const matCoffeeCrema = new THREE.MeshStandardMaterial({
      map: coffee(),
      roughness: 0.35,
      metalness: 0.05
    });
    const coffeeMesh = new THREE.Mesh(new THREE.CylinderGeometry(.0405,.0405,.003,96), matCoffeeCrema);
    coffeeMesh.position.y = 0.034;
    coffeeMesh.name='coffee_mug';
    totoroMugGroup.add(coffeeMesh);

    /* ---------- Ceramic Saucer Plate & Donut (Render Accurate) ---------- */
    const plateGroup = new THREE.Group();
    plateGroup.position.set(-0.21, 0.782, 0.26);
    desk.add(plateGroup);

    // Porcelain Saucer Plate
    const matPlate = new THREE.MeshPhysicalMaterial({
      color: 0xf5f3ee,
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 0.95,
      clearcoatRoughness: 0.05
    });
    const plate = new THREE.Mesh(turned([[.001,.0001],[.049,.0001],[.059,.001],[.075,.008],[.079,.011],[.079,.012],[.078,.0127],[.074,.012],[.063,.005],[.055,.004],[.001,.004]]),matPlate);
    plate.receiveShadow=true;
    plate.name='blender_donut';plateGroup.add(plate);

    // Blender 3D Donut sitting on the saucer plate
    const donutGroup = new THREE.Group();
    donutGroup.position.set(0, 0.022, 0);
    donutGroup.rotation.set(0.02, 0.25, 0);
    donutGroup.name = 'blender_donut';
    plateGroup.add(donutGroup);

    const crumb=new Uint8Array(256*256);
    for(let i=0;i<crumb.length;i++)crumb[i]=128+100*Math.sin(i*i*12.997);
    const pores=new THREE.DataTexture(crumb,256,256,THREE.RedFormat);
    pores.wrapS=pores.wrapT=THREE.RepeatWrapping;
    pores.repeat.set(3,1);pores.needsUpdate=true;
    const doughMesh=new THREE.Mesh(pastry(false),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84,bumpMap:pores,bumpScale:.00016}));
    const icingMesh=new THREE.Mesh(pastry(true),new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.26,clearcoat:.62,clearcoatRoughness:.16}));
    for(const mesh of [doughMesh,icingMesh]){
      mesh.castShadow=true;mesh.receiveShadow=true;mesh.name='blender_donut';donutGroup.add(mesh);
    }
    const sugar=new THREE.CapsuleGeometry(.00087,.0038,3,7);
    const palette=[0x85d5dd,0xfff2cd,0xff6476,0xb99deb,0xffe691,0x87c897];
    for(const loose of [false,true]){
      const count=loose?11:82;
      const batch=new THREE.InstancedMesh(sugar,new THREE.MeshStandardMaterial({roughness:.49}),count);
      for(let i=0;i<count;i++){
        batch.setMatrixAt(i,sugarPose(i,loose));
        batch.setColorAt(i,new THREE.Color(palette[i%palette.length]));
      }
      batch.name='blender_donut';(loose?plateGroup:donutGroup).add(batch);
    }

    // Feathered occlusion at contact points supplements the cached shadow maps.
    const shade=makeCanvas(128,128);
    const context=shade.getContext('2d')!;
    const fade=context.createRadialGradient(64,64,0,64,64,64);
    fade.addColorStop(0,'rgba(12,5,2,.85)');
    fade.addColorStop(.55,'rgba(14,6,3,.50)');
    fade.addColorStop(1,'rgba(14,6,3,0)');
    context.fillStyle=fade;context.fillRect(0,0,128,128);
    const shadowMaterial=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shade),transparent:true,depthWrite:false});
    for(const [x,y,z,size] of [[0,.78115,.1,.46],[.32,.7812,.1,.135],[-.351,.78125,.19,.143],[-.21,.7813,.26,.22],[-.21,.7863,.26,.135]]){
      const contact=new THREE.Mesh(new THREE.PlaneGeometry(size,size),shadowMaterial);
      if(x===0)contact.scale.y=.46;contact.position.set(x,y,z);contact.rotation.x=-Math.PI/2;desk.add(contact);
    }

    const contactMap=makeCanvas(512,384);
    const ctx=contactMap.getContext('2d')!;
    ctx.filter='blur(10px)';
    ctx.fillStyle='rgba(21,13,18,.65)';
    ctx.beginPath();
    ctx.roundRect(38,42,436,300,21);
    ctx.fill();
    const baseShadow=new THREE.Mesh(new THREE.PlaneGeometry(.405,.31),new THREE.MeshBasicMaterial({
      map:new THREE.CanvasTexture(contactMap),transparent:true,depthWrite:false
    }));
    baseShadow.rotation.x=-Math.PI/2;
    baseShadow.position.set(0,-.0008,0);
    laptop.add(baseShadow);

    /* ---------- Ergonomic Office Chair ---------- */
    const chair = new THREE.Group();
    chair.position.set(-1.42, 0, 1.06);
    chair.rotation.y = Math.PI-.65;
    room.add(chair);

    const chairSeat = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.07, 0.5, 3, .033), matPlastic);
    chairSeat.position.y = 0.48;
    chairSeat.castShadow = true;
    chair.add(chairSeat);

    const chairBack = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.58, 0.05, 3, .022), matPlastic);
    chairBack.position.set(0, 0.82, -0.23);
    chairBack.rotation.x = -0.08;
    chairBack.castShadow = true;
    chair.add(chairBack);

    const chairPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.44, 16), matDeskLeg);
    chairPole.position.y = 0.22;
    chair.add(chairPole);
    for(let i=0;i<5;i++){
      const spoke=new THREE.Group();
      spoke.rotation.y=i*2*Math.PI/5;
      const arm=new THREE.Mesh(new RoundedBoxGeometry(.31,.029,.04,2,.012),matDeskLeg);
      arm.position.set(.15,.075,0);spoke.add(arm);
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,.042,18),matPlastic);
      wheel.rotation.x=Math.PI/2;wheel.position.set(.29,.032,0);spoke.add(wheel);
      chair.add(spoke);
    }

    /* ---------- Wall Bookshelf (Left Wall) ---------- */
    const shelf = new THREE.Group();
    shelf.position.set(-5.3, 1.5, 0.2);
    shelf.rotation.y = Math.PI / 2;
    room.add(shelf);

    const shelfBoardGeo = new THREE.BoxGeometry(1.8, 0.03, 0.32);
    [-0.45, 0.0, 0.45, 0.9].forEach(y => {
      const b = new THREE.Mesh(shelfBoardGeo, matWood);
      b.position.y = y;
      b.castShadow = true;
      b.receiveShadow = true;
      shelf.add(b);
    });

    const shelfSideGeo = new THREE.BoxGeometry(0.03, 1.45, 0.32);
    const sLeft = new THREE.Mesh(shelfSideGeo, matWood);
    sLeft.position.set(-0.9, 0.225, 0);
    shelf.add(sLeft);
    const sRight = new THREE.Mesh(shelfSideGeo, matWood);
    sRight.position.set(0.9, 0.225, 0);
    shelf.add(sRight);

    // Books with varied colors
    const bookColors = [0xba5a36, 0x2e5488, 0x3e7450, 0xd4a373, 0x1f2421, 0x933a46, 0x4f5b6e, 0x8b5cf6];
    [-0.45, 0.0, 0.45].forEach(row => {
      let x = -0.8;
      while (x < 0.75) {
        const bw = 0.03 + Math.random() * 0.04;
        const bh = 0.18 + Math.random() * 0.14;
        const bd = 0.22 + Math.random() * 0.05;
        const bMat = new THREE.MeshStandardMaterial({
          color: bookColors[Math.floor(Math.random() * bookColors.length)],
          roughness: 0.75
        });
        const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bMat);
        book.position.set(x + bw / 2, row + 0.015 + bh / 2, (Math.random() - 0.5) * 0.02);
        book.castShadow = true;
        shelf.add(book);
        x += bw + 0.008;
        if (Math.random() < 0.15) x += 0.09;
      }
    });

    const decor=furnish(room,manager);
    /* ---------- Dynamic Generative Wall Art (Back Wall) ---------- */
    const wallArtFrame = new THREE.Group();
    wallArtFrame.position.set(-1.68, 1.31, -3.076);
    wallArtFrame.name = 'wall_art_interactive';
    room.add(wallArtFrame);

    const artOuter = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.02), matPlastic);
    wallArtFrame.add(artOuter);

    const artMat = new THREE.MeshStandardMaterial({ map: screenRenderers.artTex, roughness: 0.3 });
    const artCanvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.16), artMat);
    artCanvasMesh.position.z = 0.012;
    artCanvasMesh.name = 'wall_art_mesh';
    wallArtFrame.add(artCanvasMesh);

    /* ---------- Architectural Window (Right Wall) ---------- */
    const winGroup = new THREE.Group();
    winGroup.position.set(5.48, 2.7, 0.4);
    winGroup.rotation.y = -Math.PI / 2;
    room.add(winGroup);

    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 0.08), matDeskLeg);
    winGroup.add(winFrame);

    const winPaneMat = new THREE.MeshBasicMaterial({ color: 0x141e2b });
    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 2.66), winPaneMat);
    winPane.position.z = -0.02;
    winGroup.add(winPane);

    /* ==================================================================
       LIGHTING RIG (NIGHT / SUNSET / DAY TRANSITIONABLE)
       ================================================================== */
    const ambLight = new THREE.AmbientLight(0x6254b9, 1.4);
    scene.add(ambLight);

    const sunMoonLight = new THREE.DirectionalLight(0x997acb, 2.4);
    sunMoonLight.position.set(7, 5, 2);
    sunMoonLight.castShadow = true;
    sunMoonLight.shadow.mapSize.width = 1024;
    sunMoonLight.shadow.mapSize.height = 1024;
    sunMoonLight.shadow.bias = -0.0005;
    scene.add(sunMoonLight);

    const cyanFill = new THREE.PointLight(0xffcb95, 2.4, 7, 1.4);
    cyanFill.position.set(-2.0, 2.5, 1.2);
    scene.add(cyanFill);
    // Indirect colour from the monitor and a slatted acoustic panel behind the desk.
    const bounce = new THREE.PointLight(0xff963f,8,4,1.6);
    bounce.position.set(-.9,1.38,-2.34);
    scene.add(bounce);
    const baffles=new THREE.InstancedMesh(new THREE.BoxGeometry(.045,3.5,.065),matWall,58);
    for(let i=0;i<58;i++) baffles.setMatrixAt(i,new THREE.Matrix4().makeTranslation(-3.02+i*.082,1.75,-3.15));
    room.add(baffles);
    const task=new THREE.PointLight(0xffb96b,.2,1.4,1.2);
    task.position.set(.28,.36,.03);lamp.add(task);

    const amberFill = new THREE.PointLight(0xffab55, .68, 4.2, 1.6);
    amberFill.position.set(.82,1.54,.4);
    scene.add(amberFill);

    /* ==================================================================
       ATMOSPHERIC DUST PARTICLES
       ================================================================== */
    const moteCount = 46;
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(moteCount * 3);
    const moteSpeeds = new Float32Array(moteCount * 3);

    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3 + 0] = (Math.random() - 0.5) * 6;
      motePos[i * 3 + 1] = 0.4 + Math.random() * 3.2;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 5;

      moteSpeeds[i * 3 + 0] = (Math.random() - 0.5) * 0.002;
      moteSpeeds[i * 3 + 1] = 0.001 + Math.random() * 0.002;
      moteSpeeds[i * 3 + 2] = (Math.random() - 0.5) * 0.002;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));

    const moteMat = new THREE.PointsMaterial({
      color: 0xffedd5,
      size: 0.008,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const dust = new THREE.Points(moteGeo, moteMat);
    scene.add(dust);

    /* ==================================================================
       CAMERA SPLINE NODES (STORY MODE)
       ================================================================== */
    let path=deskPath(camera.aspect);
    const gaze=new THREE.Vector3();

    /* ==================================================================
       RAYCASTING & INTERACTION
       ================================================================== */
    const raycaster = new THREE.Raycaster();
    const mouseCoord = new THREE.Vector2();
    let currentHoveredLabel: string | null = null;

    const digicam=compactCamera();
    desk.add(digicam);
    // Keep screen textures, hinges, printed graphics and picking targets live.
    const loader = new GLTFLoader(manager);
    function mount(parent:THREE.Object3D, part:THREE.Object3D, fallback:THREE.Object3D[], hit=""){
      for(const obj of fallback)obj.visible=false;
      part.traverse(obj=>{
        if(obj instanceof THREE.Mesh){
          obj.castShadow=true;
          obj.receiveShadow=true;
          if(hit)obj.name=hit;
        }
      });
      parent.add(part);
      lastState="";
    }
    loader.loadAsync("/models/Studio.glb").then(({scene:kit})=>{
      if(disposed)return;
      const get=(id:string)=>kit.getObjectByName(id)!;
      const head=scrMesh.parent!;
      const fascia=get("AllInOne");
      fascia.traverse(o=>{
        if(o instanceof THREE.Mesh && o.material.name==='Piano black'){
          o.material=new THREE.MeshPhysicalMaterial({color:0x151519,metalness:.07,roughness:.29,clearcoat:.75,clearcoatRoughness:.14});
        }
      });
      if(head!==mainMon)mount(head,fascia,head.children.filter(o=>o.name==="original-shell"));
      mount(sideMon,get("Portrait"),[sideFrame]);
      // Keep the studio lights fixed to the desk while the inspection camera orbits.
      for(const part of [get("Notebook"),get("Display")]) part.traverse(o=>{
        if(!(o instanceof THREE.Mesh))return;
        const m=o.material as THREE.MeshStandardMaterial;
        const glass=m.name==="Frosted sky glass";
        if(!glass && m.name!=="Sky blue anodised")return;
        m.color.setHex(glass ? 0x99b9d4 : 0xa3c9e9);
        m.roughness=glass ? .49 : .29;
        m.onBeforeCompile=shader=>{
          const varyings="varying vec3 localPoint,localEye,localNormal;\n";
          shader.vertexShader=varyings+shader.vertexShader.replace("#include <begin_vertex>",`
            #include <begin_vertex>
            localPoint=position;
            localEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
            localNormal=normal;
          `);
          shader.uniforms["frost"]={value:glass ? 1 : 0};
          shader.fragmentShader=varyings+"uniform float frost;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
            vec3 N=normalize(localNormal);
            vec3 V=normalize(localEye-localPoint);
            vec3 R=reflect(-V,N);
            // Intersect the reflected ray with a split softbox above the hinge.
            vec2 hit=localPoint.xz+R.xz*(.22-localPoint.y)/max(.045,R.y);
            float x=hit.x+.22*hit.y+.035;
            float softness=.072+.081*frost;
            float pane=1.-smoothstep(.053,.053+softness,abs(x));
            float strip=exp(-pow(abs(x-.169)/(.029+.06*frost),2.));
            float fill=exp(-pow(abs(x+.25)/.10,2.));
            float falloff=smoothstep(.02,.29,R.y)*(1.-smoothstep(.28,.62,abs(hit.y+.22)));
            float fresnel=pow(1.-clamp(dot(N,V),0.,1.),3.);
            float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
            float shade=smoothstep(-.119,-.036,localPoint.z);
            vec3 reflection=vec3(.68,.83,1.)*(pane*.54+strip*.39)+vec3(1.,.85,.68)*fill*.19;
            outgoingLight*=mix(.53,.86,shade)+.085*grain;
            outgoingLight+=reflection*falloff*(.56+.44*shade)*(1.-.74*frost)*(.82+fresnel+.12*grain);
            outgoingLight+=vec3(.16,.21,.26)*fresnel;
            #include <opaque_fragment>
          `);
        };
      });
      mount(laptop,get("Notebook"),[lapBase,trackpad]);
      mount(lapLid,get("Display"),[lapScreenFrame]);
      const shell=get("Mouse");
      shell.position.copy(mouse.position);
      mount(desk,shell,[mouse]);
      const cup=get("Mug");
      cup.traverse(obj=>{if(obj instanceof THREE.Mesh)obj.material=matTotoroCeramic});
      mount(totoroMugGroup,cup,[mug],"coffee_mug");
      mount(totoroMugGroup,get("MugTrim"),[rim,leftEar,rightEar,mugHandle],"coffee_mug");
      mount(plateGroup,get("Saucer"),[plate],"blender_donut");
      mount(donutGroup,get("Bun"),[doughMesh],"blender_donut");
      mount(donutGroup,get("Glaze"),[icingMesh],"blender_donut");
    }).catch(err=>console.warn("Using desk fallback",err));
    Promise.all(["Sony","SonyFront"].map(id=>loader.loadAsync("/models/"+id+".glb"))).then(([rear,front])=>{
      if(disposed)return;
      const compact=new THREE.Group();
      compact.rotation.y=Math.PI;
      compact.scale.setScalar(.044);
      compact.position.z=-.024;
      compact.add(rear.scene,front.scene);
      front.scene.traverse(obj=>{
        if(obj instanceof THREE.Mesh && obj.material.name==="Multi coat"){
          obj.material.transmission=0;
          obj.material.transparent=true;
          obj.material.opacity=.28;
        }
      });
      mount(digicam,compact,[...digicam.children],"digicam");
    }).catch(err=>console.warn("Using camera fallback",err));
    const lights=warmLights(room);
    const records=albumStack();
    desk.add(records.group);
    const interactiveObjects = [records.group,keyboard,digicam,scrMesh,sideMesh,laptop,lampHead,artCanvasMesh,totoroMugGroup,plateGroup];

    function updateHoverState(label: string | null) {
      if (currentHoveredLabel !== label) {
        currentHoveredLabel = label;
        setHoveredObject(label);
      }
    }

    function onPointerMove(e: PointerEvent) {
      if(e.pointerType==='mouse') aim.set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5);
      if(stateRef.current.cameraMode==='focus_main'||e.target!==canvas&&!stateRef.current.isDragging){updateHoverState(null);return;}
      const rect = canvas.getBoundingClientRect();
      mouseCoord.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseCoord.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      // Check hover
      raycaster.setFromCamera(mouseCoord, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects, true);

      if (intersects.length > 0) {
        const hit = intersects[0].object;
        if(hit.name==='album-stack'){updateHoverState('Open albums');return;}
        if(hit!==lapMesh && laptop.getObjectById(hit.id)){updateHoverState('View Digicam spin');return;}
        if (hit.name === 'contour_keyboard') {updateHoverState('Inspect keyboard');return;}
        if (hit.name === 'main_screen_interactive') {
          updateHoverState('Open Metro in Figma');
        } else if (hit.name === 'side_screen_interactive') {
          updateHoverState('Open terminal');
        } else if (hit.name === 'laptop_screen_interactive' || hit.name==='digicam') {
          const action=hit===lapMesh?display.control(intersects[0].uv):'roll';
          updateHoverState(action==='visit'?'Visit website':action==='play'?(pauseSpin?'Play spin':'Pause spin'):action==='seek'?'View angle':action==='spin'?'View Digicam spin':'Open camera roll');
        } else if (hit.name === 'lamp_head_interactive') {
          updateHoverState('Switch lamp');
        } else if (hit.name === 'wall_art_mesh') {
          updateHoverState('Change print');
        } else if (hit.name === 'coffee_mug' || hit.name === 'blender_donut') {
          updateHoverState('Watch on YouTube');
        } else {
          updateHoverState(null);
        }
      } else {
        updateHoverState(null);
      }

      // Free orbit drag
      if (stateRef.current.isDragging && stateRef.current.cameraMode === 'free') {
        const deltaX = e.clientX - stateRef.current.prevMouseX;
        const deltaY = e.clientY - stateRef.current.prevMouseY;
        dragDistance+=Math.hypot(deltaX,deltaY);
        stateRef.current.orbitTheta -= deltaX * 0.005;
        stateRef.current.orbitPhi = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, stateRef.current.orbitPhi + deltaY * 0.005));
        stateRef.current.prevMouseX = e.clientX;
        stateRef.current.prevMouseY = e.clientY;
      }
    }

    let dragDistance=0;
    function onPointerDown(e: MouseEvent) {
      dragDistance=0;
      if(e.target!==canvas)return;
      if (stateRef.current.cameraMode === 'free') {
        stateRef.current.isDragging = true;
        stateRef.current.prevMouseX = e.clientX;
        stateRef.current.prevMouseY = e.clientY;
      }
    }

    function onPointerUp() {
      stateRef.current.isDragging = false;
    }

    function onClick(e: MouseEvent) {
      if(dragDistance>5)return;
      const rect = canvas.getBoundingClientRect();
      mouseCoord.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseCoord.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouseCoord, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects, true);

      const first=intersects[0]?.object;
      if(first?.name==='album-stack' && stateRef.current.cameraMode!=='focus_main'){onAlbums();return;}
      if(first && first!==lapMesh && laptop.getObjectById(first.id)){onWallpaper(film.currentTime);return;}
      if(first===lapMesh){
        const uv=intersects[0].uv!;
        const action=display.control(uv);
        if(action==='visit'){window.open(DIGICAM_SITE,'_blank','noopener,noreferrer');}
        else if(action==='play'){
          pauseSpin=!pauseSpin;
        }else if(action==='seek'){
          pauseSpin=true;
          seekTo=THREE.MathUtils.clamp((uv.x*960-118)/676,0,.999);
          if(film.readyState>=1)film.currentTime=seekTo*film.duration;
          else film.load();
        }else onWallpaper(film.currentTime);
        lastState='';
        return;
      }
      if(stateRef.current.cameraMode==='focus_main'){
        if(stateRef.current.inspectionView==='pc' && intersects[0]?.object===scrMesh) onSelectProject('mumbai-metro');
        return;
      }

      if (intersects.length > 0) {
        const hit = intersects[0].object;
        sound.playClick(900);
        if (hit.name === "contour_keyboard"){onKeyboard();return;}

        if (hit.name === 'main_screen_interactive') {
          onSelectProject('mumbai-metro');
        } else if (hit.name === 'side_screen_interactive') {
          onOpenTerminal();
        } else if (hit.name === 'laptop_screen_interactive' || hit.name==='digicam') {
          onOpenDigicam?.();
        } else if (hit.name === 'lamp_head_interactive') {
          onToggleLamp();
        } else if (hit.name === 'wall_art_mesh') {
          screenRenderers.cycleArtMode();
          sound.playBeep(1400);
        } else if (hit.name === 'coffee_mug' || hit.name === 'blender_donut') {
          onSelectProject('blender-donut-cup');
        }
      }
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('click', onClick);

    /* ==================================================================
       ANIMATION & RENDER LOOP
       ================================================================== */
    let animationFrameId: number;
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsTimer = 0, fpsStart=lastTime;
    let special:ReturnType<typeof valentine>|undefined;
    let wasSpecial=false;
    let metroStart=Infinity;
    let elapsed=0,lastScreen=-Infinity,lastWall=-Infinity;
    document.fonts.ready.then(()=>{lastState=''});
    const compact=matchMedia('(max-width: 900px)');

    let interpolatedScroll = 0;

    let followSpeed=0;
    const phases={night:0,sunset:.5,day:1};
    let phase=phases[stateRef.current.theme];
    const themeColors=(night:number,dusk:number,day:number)=>[night,dusk,day].map(hex=>new THREE.Color(hex));
    const fill=themeColors(0xabbcff,0xffb999,0xdaf2ff);
    const haze=themeColors(0x0a0c2b,0x2d1810,0x8ad7ff);
    const ambient=themeColors(0x6254b9,0xffc3a3,0xfff8ee);
    const sun=themeColors(0x997acb,0xff7733,0xfff5ea);
    const blend=(out:THREE.Color,colors:THREE.Color[])=>{
      const i=phase<.5?0:1;
      out.lerpColors(colors[i],colors[i+1],THREE.MathUtils.smoothstep(phase*2-i,0,1));
    };
    const chapters=Array.from(containerRef.current.parentElement!.querySelectorAll('.story > section'))
      .slice(1,5).map((section,index)=>{
        const [start,end]=STORY_BEATS[index+1].range;
        return {section,center:(start+end)/2,width:end-start,showing:true};
      });
    const parallax=new THREE.Vector2();
    const aim=new THREE.Vector2();
    const faceCenter=new THREE.Vector3(),gazeTarget=new THREE.Vector2();
    function animate() {
      animationFrameId = requestAnimationFrame(animate);
      const now = performance.now();
      const state=stateRef.current;
      const paused=containerRef.current?.parentElement?.dataset.paused==='true';
      const still=reduced.matches||paused;
      if(document.hidden || containerRef.current?.parentElement?.dataset.modal==='true'){fpsStart=now;frameCount=0;return}
      const moving=parallax.distanceToSquared(aim)>.00001 || Math.abs(interpolatedScroll-state.scrollProgress)>.0001 || state.isDragging;
      const secret=state.photo!==null;
      const token=[secret,still,state.scrollProgress,state.theme,state.isLampOn,state.cameraMode,state.orbitPhi,state.orbitTheta,state.inspectionAngle,state.inspectionView,screenRenderers.currentArtMode,canvas.width,canvas.height].join('/');
      const inspectingMac=state.cameraMode==='focus_main' && state.inspectionView==='mac';
      const playFilm=!secret && !pauseSpin && !paused && (state.cameraMode!=='focus_main'||inspectingMac);
      if(playFilm!==playing){
        playing=playFilm;
        if(playing)void film.play().catch(()=>{lapMat.map=poster;});
        else film.pause();
      }
      if(still && !playFilm && lastState===token)return;
      const inspectingMetro=state.cameraMode==='focus_main' && state.inspectionView==='pc';
      if(!still && !moving && !inspectingMetro && !(inspectingMac && playFilm) && phase===phases[state.theme] && now-lastTime < 31)return;
      display.update(playFilm,film.duration?film.currentTime/film.duration:0);
      lastState=token;
      const dt=Math.min(.1,(now-lastTime)/1000);
      lastTime=now;
      if(!still) elapsed+=dt;

      // FPS counter
      frameCount++;
      fpsTimer = (now - fpsStart)/1000;
      if (fpsTimer >= 1.0) {
        const fps = frameCount / fpsTimer;
        onFpsUpdate?.(Math.round(fps));
        // Ignore loading stalls and intentionally paused frames. Step down
        // only after sustained pressure, without oscillating between sizes.
        slowSeconds = !still && elapsed > 4 && fps < 24 ? slowSeconds + 1 : 0;
        if (slowSeconds >= 2 && canvas.width * canvas.height > 2600000) {
          pixelBudget = Math.max(2500000, canvas.width * canvas.height * .72);
          renderer.setPixelRatio(sceneRatio(window.innerWidth,window.innerHeight));
          slowSeconds = 0;
        }
        frameCount = 0;
        fpsTimer = 0; fpsStart=now;
      }


      // Exact critically damped spring. Wheel, touch and reverse scroll
      // keep their momentum without starting a fresh tween at each stop.
      const targetProgress=secret?0:state.scrollProgress;
      const error=interpolatedScroll-targetProgress;
      const rate=22;
      const decay=Math.exp(-rate*dt);
      const impulse=followSpeed+rate*error;
      interpolatedScroll=still ? targetProgress : targetProgress+(error+impulse*dt)*decay;
      followSpeed=still ? 0 : (followSpeed-rate*impulse*dt)*decay;

      if (state.cameraMode === 'story') {
        // Use the actual camera for entry and the user's intent for exit.
        // Different thresholds prevent replays on small trackpad reversals.
        for (const chapter of chapters) {
          const near = Math.max(Math.abs(targetProgress-chapter.center),
            Math.abs(interpolatedScroll-chapter.center)) / chapter.width;
          const show = still || near < (chapter.showing ? .315 : .245);
          if (show !== chapter.showing) {
            chapter.showing = show;
            chapter.section.toggleAttribute('data-away', !show);
          }
        }
        const pose=path(interpolatedScroll);
        camera.position.fromArray(pose);
        gaze.fromArray(pose,3);
        const home=1-THREE.MathUtils.smoothstep(interpolatedScroll,.015,.17);
        parallax.lerp(aim,1-Math.exp(-dt*4));
        if(!still){
          camera.position.x+=parallax.x*.84*home + Math.sin(elapsed*.7)*.002;
          camera.position.y+=parallax.y*.36*home + Math.cos(elapsed*.5)*.0015;
        }
        camera.lookAt(gaze);
        // Bank only during the crossing. Each shot lands level with zero roll velocity.
        const bank=still ? 0 : pose[8]!;
        camera.rotateZ(bank);
        camera.fov=42 - Math.abs(bank)*55;
        camera.setViewOffset(canvas.width,canvas.height,-pose[6]*canvas.width,-pose[7]*canvas.height,canvas.width,canvas.height);
      } else if(state.cameraMode==='focus_main'){
        camera.fov=42;
        camera.clearViewOffset();
        const yaw=THREE.MathUtils.degToRad(state.inspectionAngle);
        if(state.inspectionView==='mac'){
          const radius=Math.max(.71,.69/camera.aspect);
          const azimuth=laptop.rotation.y+yaw;
          const target=new THREE.Vector3(.78+Math.sin(azimuth)*radius*.84,.86+radius*.53,.015+Math.cos(azimuth)*radius*.84);
          camera.position.lerp(target,still?1:1-Math.exp(-dt*7));
          camera.lookAt(.78,.86,.015);
        }else if(state.inspectionView==='keyboard'){
          const distance=Math.max(.295,.66/camera.aspect);
          const angle=yaw*.53;
          const target=new THREE.Vector3(Math.sin(angle)*distance,.805+distance*.64,.10+Math.cos(angle)*distance*.77);
          camera.position.lerp(target,still?1:1-Math.exp(-dt*7));
          camera.lookAt(0,.797,.10);
        }else{
        const radius=Math.max(1.46,1.48/camera.aspect);
        const target=new THREE.Vector3(Math.sin(yaw)*radius,1.37,-.2+Math.cos(yaw)*radius);
        camera.position.lerp(target,still?1:1-Math.exp(-dt*6));
        camera.lookAt(0,1.177,-.215);
        }
      } else if (stateRef.current.cameraMode === 'free') {
        camera.fov=42;
        camera.clearViewOffset();
        // Spherical coordinates around target lookat
        const target = stateRef.current.targetLookAt;
        const r = stateRef.current.orbitRadius;
        const phi = stateRef.current.orbitPhi;
        const theta = stateRef.current.orbitTheta;

        const x = target.x + r * Math.sin(phi) * Math.sin(theta);
        const y = target.y + r * Math.cos(phi);
        const z = target.z + r * Math.sin(phi) * Math.cos(theta);

        camera.position.lerp(new THREE.Vector3(x, y, z), still?1:0.14);
        camera.lookAt(target);
      }

      const destination=phases[state.theme];
      const phaseStep=dt/6.4;
      phase=still?destination:phase+THREE.MathUtils.clamp(destination-phase,-phaseStep,phaseStep);
      const daylight=THREE.MathUtils.smoothstep(phase,0,1);
      decor.update(daylight,elapsed);
      for(const {material,gain,base} of whites){
        material.color.copy(base).multiplyScalar(1-(1-gain)*daylight);
      }
      // Speaker cone pulsing on audio
      speakerCones.forEach(cone => {
        const scale = 1.0 + Math.sin(elapsed * 8) * 0.06;
        cone.scale.set(scale, scale, 1.0);
      });

      // Dust motes drift
      const pArr = moteGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < moteCount; i++) {
        pArr[i * 3 + 0] += moteSpeeds[i * 3 + 0];
        pArr[i * 3 + 1] += moteSpeeds[i * 3 + 1];
        pArr[i * 3 + 2] += moteSpeeds[i * 3 + 2];

        if (pArr[i * 3 + 1] > 3.8) pArr[i * 3 + 1] = 0.4;
        if (pArr[i * 3 + 0] > 3.0) pArr[i * 3 + 0] = -3.0;
        if (pArr[i * 3 + 0] < -3.0) pArr[i * 3 + 0] = 3.0;
      }
      moteGeo.attributes.position.needsUpdate = true;

      // Lamp spot light intensity
      task.intensity=state.isLampOn?.52:0;
      diffuser.material.color.set(state.isLampOn?0xffda98:0x312e2c);
      lampLight.color.set(secret?0xff5997:0xffbe81);
      const targetLampIntensity = secret ? 1 : state.isLampOn ? 2.1 : 0;
      lampLight.intensity = THREE.MathUtils.lerp(lampLight.intensity, targetLampIntensity, still?1:dt*8);

      // Lighting themes interpolation
      const curTheme = stateRef.current.theme;
      lights(curTheme!=='day' && state.isLampOn);
      const evening=THREE.MathUtils.smoothstep(phase,0,.5);
      const morning=THREE.MathUtils.smoothstep(phase,.5,1);
      bounce.intensity=state.isLampOn?8-7*morning:.85;
      blend(cyanFill.color,fill);
      cyanFill.intensity=3.2-.8*evening;
      if(scene.fog){
        blend(scene.fog.color,haze);
        renderer.setClearColor(scene.fog.color);
      }
      blend(ambLight.color,ambient);
      ambLight.intensity=1.4+.6*evening+.4*morning;
      blend(sunMoonLight.color,sun);
      sunMoonLight.intensity=2.4+2.4*evening-.3*morning;

      // Update Screen Canvas textures
      screenRenderers.renderMainScreen(Math.max(0,elapsed-metroStart));
      if(now-lastScreen>40 || still){
        lastScreen=now;
        screenRenderers.renderSideScreen(elapsed);
      }
      if(now-lastWall>240 || still){
        lastWall=now;
        screenRenderers.renderWallArt(elapsed);
      }

      if(secret){
        special??=valentine(state.photo!);
        sideMesh.localToWorld(faceCenter.set(0,-.01,0)).project(camera);
        gazeTarget.set((aim.x-faceCenter.x*.5)*innerWidth,(aim.y+faceCenter.y*.5)*innerHeight);
        gazeTarget.divideScalar(Math.max(96,gazeTarget.length()));
        special.paint(elapsed,gazeTarget);
        scrMat.map=special.main.map;
        sideMat.map=special.left.map;
        lapMat.map=special.mac.map;
        lapMesh.children.forEach(o=>o.visible=false);
      }else if(wasSpecial){
        special?.dispose();special=undefined;
        scrMat.map=screenRenderers.scrTex;
        sideMat.map=screenRenderers.sideTex;
        lapMat.map=film.readyState>=2?motionTexture:poster;
        lapMesh.children.forEach(o=>o.visible=true);
      }
      wasSpecial=secret;
      renderer.render(scene,camera);
      if(assetsReady && !revealed && !disposed){
        revealed=true;
        metroStart=elapsed+3.15;
        // Capture the live camera, including its mobile framing and lens shift.
        function quad(object:THREE.Object3D,w:number,h:number,flat=false,up=0,depth=0):Quad {
          return [[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([x,y])=>{
            const v=new THREE.Vector3(x*w/2,up+(flat ? 0 : -y*h/2),depth+(flat ? y*h/2 : 0));
            object.localToWorld(v).project(camera);
            return [(1+v.x)/2,(1-v.y)/2];
          });
        }
        onProjection({
          stack:records.cases.flatMap(item=>quad(item,.22,.19,true,.0075)),
          main:quad(scrMesh,.98,.54), side:quad(sideMesh,.36,.62),
          bezel:scrMesh.parent===mainMon ? quad(scrMesh,1.02,.58) : quad(scrMesh.parent!,.956,.679,false,0,.017),
          portrait:quad(sideMon,.4,.66,false,.4,.013),
          foot:quad(mainMon,.39,.284,true,.015,.022),
          laptop:quad(lapMesh,.327,.21165), lid:quad(lapLid,.3404,.2376,false,.1188,.0015),
          base:quad(laptop,.3404,.2376,true,.008),
          keys:quad(keyboard,.42,.14,true,.014), cup:quad(totoroMugGroup,.103,.108),
          speaker:quad(speakerCones[0].parent!,.13,.22,false,.11,.076),
          right:quad(speakerCones[1].parent!,.13,.22,false,.11,.076),
        });
        onLoadProgress(100);
      }
      canvas.dataset.calls=String(renderer.info.render.calls);
    }

    animate();

    /* ---------- Resize handler ---------- */
    function onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      path = deskPath(camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(sceneRatio(w,h));
      renderer.setSize(w, h);
      lastState="";
    }
    window.addEventListener('resize', onResize);

    return () => {

      for (const {section} of chapters) section.removeAttribute('data-away');
      disposed=true;
      reduced.removeEventListener('change',syncMotion);
      film.onplaying=film.onerror=film.onloadedmetadata=film.onseeked=null;
      film.pause();
      film.removeAttribute('src');
      film.load();
      lapMat.map=null;
      special?.dispose();
      decor.dispose();
      motionTexture.dispose();
      poster.dispose();
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('webglcontextlost',onFailure);
      scene.traverse(obj=>{
        if(obj instanceof THREE.InstancedMesh)obj.dispose();
        if(obj instanceof THREE.Mesh || obj instanceof THREE.Points){
          obj.geometry.dispose();
          for(const mat of [obj.material].flat()){
            for(const tex of Object.values(mat))if(tex instanceof THREE.Texture)tex.dispose();
            mat.dispose();
          }
        }
      });
      lampLight.shadow.dispose();sunMoonLight.shadow.dispose();
      scene.environment?.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="studio-view fixed inset-0 w-full h-full z-0 overflow-hidden pointer-events-auto">
      <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />
    </div>
  );
};