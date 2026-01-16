import * as THREE from "three";

export interface AudioBands {
  sub: number;        // 20-60Hz
  bass: number;       // 60-250Hz
  lowMid: number;     // 250-500Hz
  mid: number;        // 500-2000Hz
  highMid: number;    // 2000-6000Hz
  treble: number;     // 6000-20000Hz
}

export interface AudioData {
  fft: Uint8Array;
  bands: AudioBands;
  rms: number;
  peak: number;
  beat?: boolean;
}

export interface FrameInputs {
  time: number;
  delta: number;
  resolution: [number, number];
  audio: AudioData;
  midi: Record<string, number>;
  cameraVideoTexture?: THREE.Texture;
}

export interface LayerConfig {
  enabled: boolean;
  params: Record<string, any>;
}

export interface PostFxConfig {
  bloom: {
    enabled: boolean;
    threshold: number;
    strength: number;
    radius: number;
  };
  chromaticAberration: {
    enabled: boolean;
    offset: number;
  };
  filmGrain: {
    enabled: boolean;
    amount: number;
  };
  vignette: {
    enabled: boolean;
    darkness: number;
  };
  glitch: {
    enabled: boolean;
    intensity: number;
  };
}

export type CameraMotionProfile = "orbit" | "push-pull" | "jitter" | "static";

export interface CameraConfig {
  motionProfile: CameraMotionProfile;
  speed: number;
  amplitude: number;
}

export interface MidiMapping {
  cc: number;
  parameter: string;
  min: number;
  max: number;
}

export interface Preset {
  name: string;
  activeLayers: string[];
  layerParams: Record<string, Record<string, any>>;
  postFx: PostFxConfig;
  camera: CameraConfig;
  midiMappings?: Record<string, MidiMapping>;
}

export interface VisualLayer {
  name: string;
  enabled: boolean;
  init(scene: THREE.Scene): void;
  update(inputs: FrameInputs): void;
  dispose(): void;
}
