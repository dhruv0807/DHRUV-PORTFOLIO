import {lightLayer} from "../exposure";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {compactCamera,warmLights} from './AfterHours';
import {portraitStand,ceramicBody,coffee,pastry,sugarPose} from './DeskStudy';
import { fitC200 } from './LenovoC200';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { keybed, turned, leafBlade, studioReflections, timber } from './StudioDetails';
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ThemeMode, CameraMode } from '../../types';
import { ScreenRenderers, texFromCanvas, makeCanvas } from './DynamicScreenCanvas';
import { sound } from '../../utils/soundEngine';

interface Scene3DProps {
  inspectionAngle:number;
  scrollProgress: number;
  theme: ThemeMode;
  cameraMode: CameraMode;
  isLampOn: boolean;
  onToggleLamp: () => void;
  onSelectProject: (projectId: string) => void;
  onOpenTerminal: () => void;
  onOpenPlayground: (type: 'metro' | 'donut' | 'diffusion' | 'raymarcher' | 'boids' | 'network') => void;
  onOpenDigicam?: () => void;
  setHoveredObject: (name: string | null) => void;
  onFailure:()=>void;
  onFpsUpdate?: (fps: number) => void;
}

export const Scene3D: React.FC<Scene3DProps> = ({
  scrollProgress,
  theme,
  cameraMode,
  isLampOn,
  onToggleLamp,
  onSelectProject,
  onOpenTerminal,
  onOpenPlayground,
  onOpenDigicam,
  setHoveredObject,
  onFpsUpdate, onFailure, inspectionAngle
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Keep references to internal state to avoid recreating Three.js scene
  const stateRef = useRef({
    scrollProgress,
    theme,
    cameraMode,
    isLampOn,
    isDragging: false,
    prevMouseX: 0,
    prevMouseY: 0,
    orbitTheta: 0, inspectionAngle,
    orbitPhi: Math.PI / 4,
    orbitRadius: 4.8,
    targetLookAt: new THREE.Vector3(0, 1.1, -0.2)
  });

  stateRef.current.scrollProgress = scrollProgress;
  stateRef.current.theme = theme;
  stateRef.current.inspectionAngle = inspectionAngle;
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, width<900?1.25:1.5,Math.sqrt(2500000/(width*height))));
    renderer.setSize(width, height);
    const exposure=lightLayer(canvas);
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
    screenRenderers.loadPicture(()=>{lastState=''});
    const matDesk = timber(()=>{lastState=''});
    const matDeskLeg = new THREE.MeshStandardMaterial({ color: 0x222328, roughness: 0.5, metalness: 0.4 });
    const matPlastic = new THREE.MeshStandardMaterial({ color: 0x272b36, roughness: 0.4, metalness: 0.2 });
    const matCeramic = new THREE.MeshPhysicalMaterial({ color: 0xf8f6f0, roughness: 0.15, metalness: 0.0, clearcoat: 0.9 });
    const matWood = new THREE.MeshStandardMaterial({ color: 0x38281d, roughness: 0.7 });
    const matLeaf = new THREE.MeshStandardMaterial({ color: 0x2e6644, roughness: 0.75, side:THREE.DoubleSide });
    const matPot = new THREE.MeshStandardMaterial({ color: 0xba5a36, roughness: 0.85 });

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

    // Desk Pad
    const matPad = new THREE.MeshStandardMaterial({ color: 0x242835, roughness: 0.8 });
    const pad = new THREE.Mesh(new RoundedBoxGeometry(1.8, 0.006, 0.65, 3, .003), matPad);
    pad.position.set(0, 0.778, 0.05);
    pad.receiveShadow = true;
    desk.add(pad);

    /* ---------- Monitors ---------- */
    const monitorBaseGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.012, 24);
    const monitorStandGeo = new THREE.CylinderGeometry(0.018, 0.024, 0.28, 16);

    // 1. Interactive primary display
    const mainMon = new THREE.Group();
    mainMon.position.set(0, 0.775, -0.22);
    mainMon.name = 'main_monitor';
    desk.add(mainMon);

    const scrMat = new THREE.MeshBasicMaterial({ map: screenRenderers.scrTex });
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
    sideMon.position.set(-0.74, 0.775, -0.15);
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

    const lapBase = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.012, 0.25, 3, .005), matPlastic);
    lapBase.position.y = 0.006;
    laptop.add(lapBase);

    const lapLid = new THREE.Group();
    lapLid.position.set(0, 0.012, -0.125);
    lapLid.rotation.x = -0.24;
    laptop.add(lapLid);

    const lapScreenFrame = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.25, 0.008, 3, .004), matPlastic);
    lapScreenFrame.position.set(0, 0.125, 0);
    lapLid.add(lapScreenFrame);

    const lapMat = new THREE.MeshBasicMaterial({ map: screenRenderers.lapTex });
    const lapMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.23), lapMat);
    lapMesh.position.set(0, 0.125, 0.005);
    lapMesh.name = 'laptop_screen_interactive';
    lapLid.add(lapMesh);

    /* ---------- Keyboard & Mouse ---------- */
    const keyboard = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.014, 0.14, 3, .006), matPlastic);
    keyboard.position.set(0, 0.786, 0.1);
    keyboard.castShadow = true;
    desk.add(keyboard);
    keybed(keyboard);
    const trackpad = new THREE.Mesh(new RoundedBoxGeometry(.122,.002,.068,2,.001),matDeskLeg);
    trackpad.position.set(0,.012,.076);
    laptop.add(trackpad);
    const keys=new THREE.Group();
    keys.scale.set(.79,.25,.91);
    keys.position.set(0,.011,-.042);
    keybed(keys);
    laptop.add(keys);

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
      sp.position.set(x, 0.775, -0.28);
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
    createSpeaker(-0.64, 0.24);
    createSpeaker(0.64, -0.24);

    /* ---------- Interactive Desk Lamp ---------- */
    const lamp = new THREE.Group();
    lamp.position.set(-1.12,.784,.075);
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
    for(const [x,y,z,size] of [[-.351,.78125,.19,.143],[-.21,.7813,.26,.22],[-.21,.7863,.26,.135]]){
      const contact=new THREE.Mesh(new THREE.PlaneGeometry(size,size),shadowMaterial);
      contact.position.set(x,y,z);contact.rotation.x=-Math.PI/2;desk.add(contact);
    }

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

    /* ---------- Monstera Plant ---------- */
    const plant = new THREE.Group();
    plant.position.set(1.56, 0, -.74);
    room.add(plant);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.45, 20), matPot);
    pot.position.y = 0.225;
    pot.castShadow = true;
    plant.add(pot);

    const plantLeaves: THREE.Group[] = [];
    for (let i = 0; i < 11; i++) {
      const leafGroup = new THREE.Group();
      leafGroup.position.y = 0.4 + i * 0.055;
      leafGroup.rotation.y = i * 2.399; // Golden ratio
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.01, 0.58, 6), matLeaf);
      stem.position.set(0.2, 0.2, 0);
      stem.rotation.z = -0.85;
      leafGroup.add(stem);

      const blade = new THREE.Mesh(leafBlade(), matLeaf);
      blade.position.set(0.45, 0.4, 0);
      blade.rotation.z = -0.95;
      blade.rotation.y = 0.3;
      blade.castShadow = true;
      leafGroup.add(blade);

      plantLeaves.push(leafGroup);
      plant.add(leafGroup);
    }

    /* ---------- Dynamic Generative Wall Art (Back Wall) ---------- */
    const wallArtFrame = new THREE.Group();
    wallArtFrame.position.set(-1.8, 2.7, -3.18);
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
    const camNodes = [
      { t: 0.00, pos: new THREE.Vector3(1.04, 1.88, 3.32), look: new THREE.Vector3(0.00, 1.02, -0.02) },
      { t: 0.12, pos: new THREE.Vector3(0.86, 1.72, 2.56), look: new THREE.Vector3(0.00, 1.10, -0.2) },
      { t: 0.28, pos: new THREE.Vector3(-.18, 1.24, 1.32), look: new THREE.Vector3(0.00, 1.14, -0.22) },
      { t: 0.46, pos: new THREE.Vector3(0.04, 1.23, 1.30), look: new THREE.Vector3(0.00, 1.14, -0.22) },
      { t:.55,pos:new THREE.Vector3(-.218,1.079,.621),look:new THREE.Vector3(-.286,.833,.213) },
      { t: 0.64, pos: new THREE.Vector3(-0.20, 1.15, 0.92), look: new THREE.Vector3(0.00, 1.14, -0.22) },
      { t:.72,pos:new THREE.Vector3(.447,.962,.558),look:new THREE.Vector3(.542,.85,.188) },
      { t: 0.80, pos: new THREE.Vector3(0.12, 1.12, 0.94), look: new THREE.Vector3(0.00, 1.14, -0.22) },
      { t: 0.92, pos: new THREE.Vector3(-0.50, 1.20, 0.78), look: new THREE.Vector3(-0.74, 1.18, -0.15) },
      { t: 1.00, pos: new THREE.Vector3(0.00, 1.45, 2.10), look: new THREE.Vector3(0.00, 1.12, -0.22) }
    ];

    function sampleCamSpline(t: number) {
      t = Math.max(0, Math.min(1, t));
      for (let i = 0; i < camNodes.length - 1; i++) {
        const a = camNodes[i];
        const b = camNodes[i + 1];
        if (t >= a.t && t <= b.t) {
          const u = (t - a.t) / (b.t - a.t);
          const ease = u * u * (3 - 2 * u);
          const p = new THREE.Vector3().lerpVectors(a.pos, b.pos, ease);
          const l = new THREE.Vector3().lerpVectors(a.look, b.look, ease);
          return { pos: p, look: l };
        }
      }
      return { pos: camNodes[0].pos.clone(), look: camNodes[0].look.clone() };
    }

    /* ==================================================================
       RAYCASTING & INTERACTION
       ================================================================== */
    const raycaster = new THREE.Raycaster();
    const mouseCoord = new THREE.Vector2();
    let currentHoveredLabel: string | null = null;

    const digicam=compactCamera();
    desk.add(digicam);
    // Keep screen textures, hinges, printed graphics and picking targets live.
    const loader = new GLTFLoader();
    let disposed = false;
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
      if(head!==mainMon)mount(head,get("AllInOne"),head.children.filter(o=>o.name==="original-shell"));
      mount(sideMon,get("Portrait"),[sideFrame]);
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
    const interactiveObjects = [digicam,scrMesh,sideMesh,lapMesh,lampHead,artCanvasMesh,totoroMugGroup,plateGroup];

    function updateHoverState(label: string | null) {
      if (currentHoveredLabel !== label) {
        currentHoveredLabel = label;
        setHoveredObject(label);
      }
    }

    function onPointerMove(e: MouseEvent) {
      if(stateRef.current.cameraMode==='focus_main'||e.target!==canvas&&!stateRef.current.isDragging){updateHoverState(null);return;}
      const rect = canvas.getBoundingClientRect();
      mouseCoord.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseCoord.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      // Check hover
      raycaster.setFromCamera(mouseCoord, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects, true);

      if (intersects.length > 0) {
        const hit = intersects[0].object;
        if (hit.name === 'main_screen_interactive') {
          const p = stateRef.current.scrollProgress;
          if (p < 0.46) updateHoverState('Try the Metro kiosk');
          else if (p < 0.64) updateHoverState('Explore materials');
          else if (p < 0.80) updateHoverState('Open camera roll');
          else updateHoverState('Open Metro case study');
        } else if (hit.name === 'side_screen_interactive') {
          updateHoverState('Open terminal');
        } else if (hit.name === 'laptop_screen_interactive' || hit.name==='digicam') {
          updateHoverState('Open camera roll');
        } else if (hit.name === 'lamp_head_interactive') {
          updateHoverState('Switch lamp');
        } else if (hit.name === 'wall_art_mesh') {
          updateHoverState('Change print');
        } else if (hit.name === 'coffee_mug' || hit.name === 'blender_donut') {
          updateHoverState('Explore materials');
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

      if(stateRef.current.cameraMode==='focus_main'){
        if(intersects[0]?.object===scrMesh) onOpenPlayground('metro');
        return;
      }

      if (intersects.length > 0) {
        const hit = intersects[0].object;
        sound.playClick(900);

        if (hit.name === 'main_screen_interactive') {
          const p = stateRef.current.scrollProgress;
          if (p < 0.46) onOpenPlayground('metro');
          else if (p < 0.64) onOpenPlayground('donut');
          else if (p < 0.80) {
            if (onOpenDigicam) onOpenDigicam();

          }
          else onSelectProject('mumbai-metro');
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
          onOpenPlayground('donut');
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
    let elapsed=0,lastScreen=-Infinity,lastWall=-Infinity;
    document.fonts.ready.then(()=>{lastState=''});
    const compact=matchMedia('(max-width: 900px)');

    let interpolatedScroll = 0;

    const shift=new THREE.Vector2(camera.aspect>1.1?.204:0,camera.aspect>1.1?0:-.205);
    function animate() {
      animationFrameId = requestAnimationFrame(animate);
      const now = performance.now();
      const state=stateRef.current;
      const still=reduced.matches||containerRef.current?.parentElement?.dataset.paused==='true';
      if(document.hidden || containerRef.current?.parentElement?.dataset.modal==='true'){fpsStart=now;frameCount=0;return}
      const moving=Math.abs(interpolatedScroll-state.scrollProgress)>.0001 || state.isDragging;
      const token=[still,state.scrollProgress,state.theme,state.isLampOn,state.cameraMode,state.orbitPhi,state.orbitTheta,state.inspectionAngle,screenRenderers.currentArtMode,canvas.width,canvas.height].join('/');
      if(still && lastState===token)return;
      if(!still && now-lastTime < (moving||exposure.active()?15:32))return;
      lastState=token;
      const dt=Math.min(.1,(now-lastTime)/1000);
      lastTime=now;
      if(!still) elapsed+=dt;

      // FPS counter
      frameCount++;
      fpsTimer = (now - fpsStart)/1000;
      if (fpsTimer >= 1.0) {
        onFpsUpdate?.(Math.round((frameCount / fpsTimer)));
        frameCount = 0;
        fpsTimer = 0; fpsStart=now;
      }


      // Smooth scroll interpolation
      interpolatedScroll = THREE.MathUtils.lerp(interpolatedScroll, stateRef.current.scrollProgress, still?1:1-Math.exp(-dt*5.6));

      // Camera positioning
      if (stateRef.current.cameraMode === 'story') {
        const camState = sampleCamSpline(interpolatedScroll);
        camera.position.copy(camState.pos);
        // Portrait view leaves the lower half for the case-study controls.
        const portrait=camera.aspect<=1.1;
        const detail=portrait?THREE.MathUtils.smoothstep(interpolatedScroll,.46,.53)*(1-THREE.MathUtils.smoothstep(interpolatedScroll,.57,.64)):0;
        const transit=portrait?THREE.MathUtils.smoothstep(interpolatedScroll,.26,.33)*(1-THREE.MathUtils.smoothstep(interpolatedScroll,.41,.46)):0;
        if(transit>0){
          const distance=Math.max(1.6,1.34/camera.aspect);
          camera.position.lerp(new THREE.Vector3(.025,1.26,-.18+distance),transit);
          camState.look.lerp(new THREE.Vector3(0,1.21,-.18),transit);
        }
        if(detail>0){
          const distance=Math.max(.56,.55/camera.aspect);
          camera.position.lerp(new THREE.Vector3(-.272,.83+.51*distance,.209+.86*distance),detail);
          camState.look.lerp(new THREE.Vector3(-.305,.835,.218),detail);
        }

        if(!portrait){
          const framing=THREE.MathUtils.smoothstep(interpolatedScroll,.46,.52)*(1-THREE.MathUtils.smoothstep(interpolatedScroll,.58,.64));
          camera.position.lerp(new THREE.Vector3(-.254,1.005,.215+Math.max(.46,.81/camera.aspect)),framing);
          camState.look.lerp(new THREE.Vector3(-.293,.832,.215),framing);
        }
        // Subtle breathing sway
        const swayX = Math.sin(elapsed * 0.7) * 0.003;
        const swayY = Math.cos(elapsed * 0.5) * 0.002;
        camera.position.x += swayX;
        camera.position.y += swayY;

        camera.lookAt(camState.look);
        const wide=camera.aspect>1.1;
        const cross=(at:number)=>THREE.MathUtils.smoothstep(interpolatedScroll,at-.043,at+.043);
        const chapterOffset = wide ? .204-.416*cross(.28)+.424*cross(.46)-.422*cross(.64)+.21*cross(.8):0;
        const photo=portrait?THREE.MathUtils.smoothstep(interpolatedScroll,.64,.7)*(1-THREE.MathUtils.smoothstep(interpolatedScroll,.74,.8)):0;
        if(photo>0){
          camera.position.lerp(new THREE.Vector3(.438,1.01,.208+Math.max(.37,.315/camera.aspect)),photo);
          camState.look.lerp(new THREE.Vector3(.532,.838,.209),photo);
          camera.lookAt(camState.look);
        }
        const yOffset=wide?0:(interpolatedScroll<.12?-.205:-.12-.135*detail-.14*photo-.073*transit);
        shift.x=THREE.MathUtils.lerp(shift.x,chapterOffset,still?1:1-Math.exp(-dt*5.2));
        shift.y=THREE.MathUtils.lerp(shift.y,yOffset,still?1:1-Math.exp(-dt*5.2));
        camera.setViewOffset(canvas.width,canvas.height,-shift.x*canvas.width,-shift.y*canvas.height,canvas.width,canvas.height);
      } else if(state.cameraMode==='focus_main'){
        camera.clearViewOffset();
        const yaw=THREE.MathUtils.degToRad(state.inspectionAngle);
        const radius=Math.max(1.46,1.48/camera.aspect);
        const target=new THREE.Vector3(Math.sin(yaw)*radius,1.37,-.2+Math.cos(yaw)*radius);
        camera.position.lerp(target,still?1:1-Math.exp(-dt*6));
        camera.lookAt(0,1.177,-.215);
      } else if (stateRef.current.cameraMode === 'free') {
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

      // Plant waving animation
      plantLeaves.forEach((leaf, idx) => {
        leaf.rotation.z = Math.sin(elapsed * 1.5 + idx * 0.5) * 0.04;
      });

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
      const targetLampIntensity = state.isLampOn ? 2.1 : 0;
      lampLight.intensity = THREE.MathUtils.lerp(lampLight.intensity, targetLampIntensity, still?1:dt*8);

      // Lighting themes interpolation
      const curTheme = stateRef.current.theme;
      lights(curTheme!=='day' && state.isLampOn);
      bounce.intensity=state.isLampOn?(curTheme==='day'?1:8):.85;
      cyanFill.color.lerp(new THREE.Color(curTheme==='day'?0xdaf2ff:curTheme==='sunset'?0xffb999:0xabbcff),still?1:Math.min(1,dt*3));
      cyanFill.intensity=curTheme==='night'?3.2:2.4;
      const targetFog = curTheme === 'day' ? new THREE.Color(0x8ad7ff) : curTheme === 'sunset' ? new THREE.Color(0x2d1810) : new THREE.Color(0x0a0c2b);
      const targetAmbColor = curTheme === 'day' ? new THREE.Color(0xfff8ee) : curTheme === 'sunset' ? new THREE.Color(0xffc3a3) : new THREE.Color(0x6254b9);
      const targetAmbInt = curTheme === 'day' ? 2.4 : curTheme === 'sunset' ? 2.0 : 1.4;
      const targetSunColor = curTheme === 'day' ? new THREE.Color(0xfff5ea) : curTheme === 'sunset' ? new THREE.Color(0xff7733) : new THREE.Color(0x997acb);
      const targetSunInt = curTheme === 'day' ? 4.5 : curTheme === 'sunset' ? 4.8 : 2.4;

      if (scene.fog) {
        scene.fog.color.lerp(targetFog, still?1:dt*3);
        renderer.setClearColor(scene.fog.color);
      }
      ambLight.color.lerp(targetAmbColor, still?1:dt*3);
      ambLight.intensity = THREE.MathUtils.lerp(ambLight.intensity, targetAmbInt, still?1:dt*3);
      sunMoonLight.color.lerp(targetSunColor, still?1:dt*3);
      sunMoonLight.intensity = THREE.MathUtils.lerp(sunMoonLight.intensity, targetSunInt, still?1:dt*3);

      // Update Screen Canvas textures
      if(now-lastScreen>75 || still){
      lastScreen=now;
      screenRenderers.renderMainScreen(state.cameraMode==='focus_main'?0:interpolatedScroll, elapsed);
      screenRenderers.renderSideScreen(interpolatedScroll, elapsed);

      }
      if(now-lastWall>240 || still){
        lastWall=now;
        screenRenderers.renderWallArt(elapsed);
      }

      if(exposure.active() && scene.fog){
        const day=curTheme!=="day";
        const amb=ambLight.color.getHex(),sun=sunMoonLight.color.getHex(),fog=scene.fog.color.getHex();
        const ai=ambLight.intensity,si=sunMoonLight.intensity,bi=bounce.intensity;
        ambLight.color.setHex(day?0xfff8ee:0x6254b9);ambLight.intensity=day?2.4:1.4;
        sunMoonLight.color.setHex(day?0xfff5ea:0x997acb);sunMoonLight.intensity=day?4.5:2.4;
        bounce.intensity=state.isLampOn?(day?1:8):.85;
        lights(!day&&state.isLampOn);
        scene.fog.color.setHex(day?0x8ad7ff:0x0a0c2b);
        renderer.setClearColor(scene.fog.color);
        renderer.render(scene,camera);
        exposure.capture();
        ambLight.color.setHex(amb);sunMoonLight.color.setHex(sun);scene.fog.color.setHex(fog);
        renderer.setClearColor(scene.fog.color);
        ambLight.intensity=ai;sunMoonLight.intensity=si;bounce.intensity=bi;
        lights(curTheme!=="day"&&state.isLampOn);
      }
      renderer.render(scene,camera);
      canvas.dataset.calls=String(renderer.info.render.calls);
    }

    animate();

    /* ---------- Resize handler ---------- */
    function onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio,w<900?1.25:1.5,Math.sqrt(2500000/(w*h))));
      renderer.setSize(w, h);
      lastState="";
    }
    window.addEventListener('resize', onResize);

    return () => {

      disposed=true;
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
      exposure.dispose();renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="fixed inset-0 w-full h-full z-0 overflow-hidden pointer-events-auto">
      <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />
    </div>
  );
};