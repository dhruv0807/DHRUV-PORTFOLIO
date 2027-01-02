export type ThemeMode = 'night' | 'sunset' | 'day';

export type CameraMode = 'story' | 'free' | 'focus_main' | 'focus_code' | 'focus_laptop';

export interface StoryBeat {
  id: string;
  name: string;
  subtitle: string;
  range: [number, number];
  cameraNodeIndex: number;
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

