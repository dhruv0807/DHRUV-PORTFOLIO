import { StoryBeat, ProjectCaseStudy, SkillCategory } from '../types';

export const STORY_BEATS: StoryBeat[] = [
  { id: 'boot', name: 'STUDIO', subtitle: 'The desk', range: [0.00, 0.12], cameraNodeIndex: 0 },
  { id: 'identity', name: 'IDENTITY', subtitle: 'Software and design', range: [0.12, 0.28], cameraNodeIndex: 1 },
  { id: 'metro_ux', name: 'MUMBAI METRO', subtitle: 'Tickets and wayfinding', range: [0.28, 0.46], cameraNodeIndex: 2 },
  { id: 'blender_3d', name: 'BLENDER 3D', subtitle: 'Donut & Ceramic Cup · Procedural Shaders', range: [0.46, 0.64], cameraNodeIndex: 3 },
  { id: 'digicam', name: 'DIGICAM', subtitle: 'Pocket cameras in Three.js', range: [0.64, 0.80], cameraNodeIndex: 4 },
  { id: 'sys_stack', name: 'TOOLKIT', subtitle: 'Tools and techniques', range: [0.80, 0.92], cameraNodeIndex: 5 },
  { id: 'transmit', name: 'CONTACT', subtitle: 'Get in touch', range: [0.92, 1.00], cameraNodeIndex: 6 }
];

export const MUG_VIDEO='https://youtu.be/2eWrtdwnSKQ';
export const DIGICAM_SITE='https://digicam-beryl.vercel.app/';
export const METRO_FIGMA = 'https://www.figma.com/design/Ezn7j8EIkXzsN02pddvjih/MUMBAI-METROOOOOOOO?node-id=0-1&t=yib6MzaHCD7NjV0r-1';

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'mumbai-metro',
    number: '01',
    title: 'MUMBAI METRO UI/UX REDESIGN',
    category: 'TRANSIT SYSTEMS · CLAYMORPHISM UI & HACKATHON WINNER',
    tagline: 'Claymorphism mobile app & transit kiosk UI, real-time coach crowd telemetry, and rapid 8-second ticketing.',
    description: 'Designed and engineered during a 36-hour hackathon to solve peak-hour commuter congestion across Mumbai Metro Line 1 (Versova-Ghatkopar), Line 2A, Line 7, and Aqua Line 3. Features an authentic Claymorphism UI design system created in Figma, bilingual rapid-tap ticketing kiosk UX, dynamic coach crowd density heatmaps, NFC smart-card simulation, and high-contrast WCAG AAA spatial signage.',
    longDescription: 'Commuters at high-traffic Mumbai interchanges like Ghatkopar and Andheri face brutal queue times with legacy ticketing machines averaging 42+ seconds per transaction. This redesign created a tactile Claymorphism UI system in Figma with 3D puffy touch cards, pill selectors, and collapsed 7 tedious nested sub-menus into a frictionless 2-tap destination matrix, reducing average transaction time to under 8 seconds. Includes an offline QR ticket caching engine, coach-by-coach live crowd load indicator with real-time green/yellow/red boarding guidance, and instant English/Hindi/Marathi language switching.',
    techStack: ['React 18', 'TypeScript', 'Tailwind CSS', 'Figma', 'Claymorphism 3D UI', 'GSAP', 'Transit Graph API', 'Web Audio API'],
    metrics: [
      { label: 'UI Style', value: 'Claymorphism 3D' },
      { label: 'Kiosk Flow Time', value: '7.8s (from 42s)' },
      { label: 'Hackathon Award', value: '1st Place Gold' },
      { label: 'Accessibility', value: 'WCAG AAA Bilingual' }
    ],
    highlights: [
      '1st Place Hackathon Winner for civic transportation and smart city accessibility',
      'Tactile Claymorphism 3D Design System with puffy pill touch targets and soft dual-light inner shadows',
      'Rapid 2-tap destination matrix reducing kiosk queue transaction time by 81% (42s down to 7.8s)',
      'Figma Master File (MUMBAI-METROOOOOOOO) with multilingual typography tokens (English, Marathi, Hindi)',
      'Live coach crowd density telemetry with optical load sensor visualizations',
      'Virtual NFC Metro Card tap simulator with haptic chimes and dynamic QR token generator'
    ],
    renderDetails: [
      { title: 'Claymorphism 3D Architecture', desc: 'Tactile inflated pill shapes, dual inner lighting highlights, deep diffuse drop shadows, and 64px thumb-friendly touch targets.' },
      { title: 'Figma Kiosk Architecture', desc: 'Touch-optimized 1080x1920 portrait kiosk canvas with zero nested menus and instant 2-tap booking.' },
      { title: 'Multilingual Typography Tokens', desc: 'Bilingual font pairings (Plus Jakarta Sans + Noto Sans Devanagari) passing WCAG AAA contrast.' },
      { title: 'Dynamic Fare & Route Engine', desc: 'Instant interchange computation across Line 1, 2A, 7, and Aqua Line 3 with live fare calculation.' }
    ],
    codeSnippet: `// Mumbai Metro Inter-Corridor Graph Routing Engine
export class MetroRoutingEngine {
  private networkGraph: Map<StationId, TransitNode> = new Map();

  calculateOptimalRoute(origin: StationId, destination: StationId): RouteSolution {
    const pq = new PriorityQueue<{ id: StationId; cost: number; transfers: number }>();
    const distances = new Map<StationId, number>();
    const previous = new Map<StationId, StationId>();

    pq.enqueue({ id: origin, cost: 0, transfers: 0 });
    distances.set(origin, 0);

    while (!pq.isEmpty()) {
      const { id: current, cost, transfers } = pq.dequeue()!;
      if (current === destination) break;

      const node = this.networkGraph.get(current);
      for (const edge of node.edges) {
        const transferPenalty = edge.line !== node.line ? 180 : 0; // 3 min transfer
        const nextCost = cost + edge.travelSeconds + transferPenalty;
        if (!distances.has(edge.target) || nextCost < distances.get(edge.target)!) {
          distances.set(edge.target, nextCost);
          previous.set(edge.target, current);
          pq.enqueue({ id: edge.target, cost: nextCost, transfers: transfers + (transferPenalty > 0 ? 1 : 0) });
        }
      }
    }
    return this.reconstructPath(origin, destination, previous);
  }
}`,
    // Offline (404).     paperUrl: 'https://github.com/dhruv0807/mumbai-metro-redesign',
    // Offline (404).     githubUrl: 'https://github.com/dhruv0807/mumbai-metro-redesign',
    figmaUrl: METRO_FIGMA,
    demoUrl: '#',
    playgroundType: 'metro',
    accentColor: '#6ee7d8'
  },
  {
    id: 'blender-donut-cup',
    number: '02',
    title: 'BLENDER 3D: TOTORO MUG & STRAWBERRY DONUT',
    category: '3D SCULPTING, PBR MATERIALS & PROCEDURAL NODES',
    tagline: 'Custom sculpted Totoro ceramic mug, glossy strawberry glaze with dripping physics, porcelain saucer plate & scattered sprinkles.',
    description: 'A signature 3D masterwork crafted in Blender Cycles. Features a hand-sculpted Totoro ceramic mug with glazed ears, hand-painted facial markings, and frothy espresso crema, paired with a photorealistic pink strawberry frosted donut resting on a ceramic saucer plate with loose fallen sprinkles and warm morning directional lighting.',
    longDescription: 'Starting from the iconic Blender doughnut pipeline and taking it to an imaginative, high-fidelity character art level. Highlights include: 1) Hand-sculpted Totoro ceramic mug with custom ear topology, smooth handle bevels, and glazed ceramic clearcoat with subtle micro-scratches; 2) Subsurface Scattering (SSS) strawberry icing with physics-based drip geometry and surface tension; 3) Geometry Nodes sprinkle system scattering multi-colored cylindrical sprinkles across the icing and naturally tumbling onto the ceramic plate; 4) Warm directional sunlight casting soft geometric window shadows across the wood plank tabletop.',
    techStack: ['Blender 4.x', 'Cycles Engine', 'Subsurface Scattering (SSS)', 'Geometry Nodes', 'PBR Glaze Shaders', 'Three.js / WebGL'],
    metrics: [
      { label: 'Cycles Samples', value: '4,096 SSS Pass' },
      { label: 'Geometry Nodes', value: '2,400+ Sprinkles' },
      { label: 'Ceramic Glaze', value: '0.04 Roughness' },
      { label: 'Lighting Rig', value: 'Sun + Window Gobo' }
    ],
    highlights: [
      'Custom sculpted Totoro ceramic mug with tactile ears, handle, and hand-painted facial markings',
      'Realistic coffee crema foam with subtle bubbly micro-displacement inside the mug',
      'Procedural Subsurface Scattering (SSS) pink strawberry icing with natural drip thickness',
      'Ceramic saucer plate with both glazed and loose fallen rainbow sprinkle physics',
      'Warm morning directional sunlight streaming across wood plank table with soft contact shadows'
    ],
    imageUrl: '/ceramic.webp',
    renderDetails: [
      { title: 'Totoro Ceramic Mug', desc: 'Sculpted ears, hand-painted eyes & whiskers decal, beige ceramic glaze, and frothy coffee crema.' },
      { title: 'Strawberry Glaze Donut', desc: 'Golden baked pastry torus with multi-layer SSS pink icing and organic gravity drip topology.' },
      { title: 'Geometry Nodes Sprinkles', desc: 'Cyan, pastel green, pink, purple, and white sprinkles scattered on the donut and loose on the saucer.' },
      { title: 'Ceramic Saucer Plate', desc: 'Smooth beveled porcelain plate catching cast shadows and loose sprinkles on the wooden tabletop.' }
    ],
    codeSnippet: `// Blender Geometry Nodes & Subsurface Scattering (SSS) Configuration
# Python API / Shader Node Graph Excerpt
def build_totoro_and_donut_scene():
    # 1. Totoro Ceramic Mug Material
    ceramic_mat = bpy.data.materials.new("Totoro_Glaze")
    ceramic_mat.use_nodes = True
    bsdf = ceramic_mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.75, 0.72, 0.65, 1.0) # Warm beige ceramic
    bsdf.inputs["Roughness"].default_value = 0.04
    bsdf.inputs["Coat Weight"].default_value = 0.95 # Glossy ceramic clearcoat
    
    # 2. Strawberry Icing Subsurface Scattering (SSS)
    icing_mat = bpy.data.materials.new("Strawberry_SSS_Icing")
    icing_bsdf = icing_mat.node_tree.nodes["Principled BSDF"]
    icing_bsdf.inputs["Base Color"].default_value = (0.92, 0.35, 0.60, 1.0) # Strawberry Pink
    icing_bsdf.inputs["Subsurface Weight"].default_value = 0.65
    icing_bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.2, 0.1) # Red light wavelength penetration
    
    # 3. Geometry Nodes Sprinkle Scatter on Donut & Plate
    geo_nodes = donut_object.modifiers.new("SprinkleScatter", type='NODES')
    # Distribute Points on Faces with Poisson Disk minimum distance = 0.004m
    return "Render ready: 4096 samples Cycles"`,
    // Offline (404).     githubUrl: 'https://github.com/dhruv0807/blender-donut-render',
    demoUrl: '#',
    playgroundType: 'donut',
    accentColor: '#f4a259'
  }
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'ai_ml',
    name: 'Artificial Intelligence & Neural Systems',
    iconName: 'Brain',
    accent: '#6ee7d8',
    skills: [
      { name: 'PyTorch & TorchScript', level: 96, experience: '4+ Years', description: 'Custom model architectures, training loops, distributed data parallelism.' },
      { name: 'Diffusion Models & ControlNet', level: 94, experience: '3+ Years', description: 'Latent diffusion, SDXL, LoRA fine-tuning, spatial conditioning.' },
      { name: 'ONNX Runtime & TensorRT', level: 92, experience: '3+ Years', description: 'Kernel fusion, model quantization (INT8/FP16), edge GPU acceleration.' },
      { name: 'LLMs & Agentic Architectures', level: 95, experience: '3+ Years', description: 'RAG systems, function calling, tool use, reasoning chains, Gemini API.' },
      { name: 'CUDA & GPU Computing', level: 88, experience: '2+ Years', description: 'Custom compute shaders, memory hierarchy optimization, Triton.' }
    ]
  },
  {
    id: 'graphics_3d',
    name: 'Real-Time 3D & Creative Computing',
    iconName: 'Box',
    accent: '#f4a259',
    skills: [
      { name: 'Three.js & WebGL2', level: 98, experience: '5+ Years', description: 'Post-processing pipelines, custom PBR shaders, instanced rendering, buffer math.' },
      { name: 'WebGPU & WGSL', level: 90, experience: '2+ Years', description: 'Compute pipelines, storage buffers, modern low-level graphics API.' },
      { name: 'GLSL Shaders & Raymarching', level: 95, experience: '4+ Years', description: 'Volumetric godrays, SDF geometry, post-processing FX, water & caustics.' },
      { name: 'Blender & 3D Asset Pipeline', level: 92, experience: '4+ Years', description: 'Procedural geometry nodes, Python automation scripting, low-poly baking.' },
      { name: 'GSAP & Fluid Motion Design', level: 97, experience: '5+ Years', description: 'Timeline orchestration, ScrollTrigger, magnetic micro-interactions.' }
    ]
  },
  {
    id: 'systems_game',
    name: 'Systems Engineering & High-Performance Web',
    iconName: 'Cpu',
    accent: '#10b981',
    skills: [
      { name: 'C++20 & Systems Programming', level: 90, experience: '4+ Years', description: 'Memory management, multi-threading, cache optimization, ECS.' },
      { name: 'WebAssembly (WASM) & SIMD', level: 92, experience: '3+ Years', description: 'High-performance math modules, Emscripten, byte-level memory interop.' },
      { name: 'Rust & Web Audio API', level: 88, experience: '3+ Years', description: 'Procedural sound synthesis, DSP filters, frequency analysis.' },
      { name: 'WebRTC & Low Latency Streaming', level: 91, experience: '3+ Years', description: 'Real-time telemetry, peer-to-peer data channels, audio pipelines.' }
    ]
  },
  {
    id: 'fullstack_creative',
    name: 'Modern Web & Creative Interface Design',
    iconName: 'Layers',
    accent: '#8b5cf6',
    skills: [
      { name: 'TypeScript & React Architecture', level: 98, experience: '6+ Years', description: 'Component state isolation, custom hooks, performant rendering tree.' },
      { name: 'Web Audio API & Synthesizers', level: 95, experience: '4+ Years', description: 'Custom polyphonic oscillator engines, spatial audio, frequency spectral visualizers.' },
      { name: 'Tailwind CSS & Design Systems', level: 96, experience: '5+ Years', description: 'Mathematical spacing grids, typographic scales, fluid responsive UI.' },
      { name: 'Vite & Modern Build Tooling', level: 95, experience: '4+ Years', description: 'Bundle splitting, asset pipeline optimization, PWA service workers.' }
    ]
  }
];

export const BIO_DATA = {
  name: 'Dhruv Rajput',
  role: 'Creative Engineer & UI/UX Architect',
  specialization: 'Human-Centered UI/UX · Blender 3D & Procedural Shaders · High-Performance WebGL & Audio Synthesis',
  location: 'Global Remote / Worldwide',
  email: 'devdhruv88@gmail.com',
  github: 'https://github.com/dhruv0807',
  twitter: 'https://twitter.com/dhruv_creative',
  linkedin: 'https://www.linkedin.com/in/dhruv-rajput-dev/',
  status: 'Open for Select Creative Engineering Contracts & High-Impact Roles',
  summary: 'A hybrid creative engineer and UI/UX innovator blending high-stakes hackathon product design with photorealistic Blender 3D procedural shaders, real-time graphics, and audio synthesis. Creator of the Mumbai Metro UI/UX redesign and production 3D shader pipelines.'
};

