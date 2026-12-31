export type ThemeMode = 'night' | 'sunset' | 'day';

export type CameraMode = 'story' | 'free' | 'focus_main' | 'focus_code' | 'focus_laptop';

export type PlaygroundType = 'metro' | 'donut' | 'diffusion' | 'raymarcher' | 'boids' | 'network' | null;

export interface StoryBeat {
  id: string;
  name: string;
  subtitle: string;
  range: [number, number];
  cameraNodeIndex: number;
}

export interface ProjectCaseStudy {
  id: string;
  number: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  longDescription: string;
  techStack: string[];
  metrics: { label: string; value: string }[];
  highlights: string[];
  codeSnippet: string;
  paperUrl?: string;
  githubUrl?: string;
  demoUrl?: string;
  figmaUrl?: string;
  imageUrl?: string;
  renderDetails?: { title: string; desc: string }[];
  playgroundType: 'metro' | 'donut' | 'diffusion' | 'raymarcher' | 'boids' | 'network';
  accentColor: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  iconName: string;
  accent: string;
  skills: {
    name: string;
    level: number; // 0 - 100
    experience: string;
    description: string;
  }[];
}

export interface InteractiveHotspot {
  id: string;
  name: string;
  position: [number, number, number];
  hint: string;
  action: () => void;
}

export interface TerminalEntry {
  type: 'input' | 'output' | 'error' | 'system' | 'success';
  text: string;
}

