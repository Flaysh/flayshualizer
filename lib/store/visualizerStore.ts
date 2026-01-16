import { create } from "zustand";
import { Preset, PostFxConfig, CameraConfig } from "../types";

interface VisualizerState {
  // Audio state
  audioActive: boolean;
  setAudioActive: (active: boolean) => void;

  // Render settings
  renderScale: number;
  setRenderScale: (scale: number) => void;

  // Active layers
  activeLayers: string[];
  setActiveLayers: (layers: string[]) => void;
  toggleLayer: (layer: string) => void;

  // Layer parameters
  layerParams: Record<string, Record<string, any>>;
  setLayerParam: (layer: string, param: string, value: any) => void;

  // Post effects
  postFx: PostFxConfig;
  setPostFxParam: (effect: string, param: string, value: any) => void;

  // Camera settings
  camera: CameraConfig;
  setCameraConfig: (config: Partial<CameraConfig>) => void;

  // MIDI mappings
  midiMappings: Record<string, any>;
  setMidiMapping: (param: string, cc: number, min: number, max: number) => void;
  midiLearnMode: string | null;
  setMidiLearnMode: (param: string | null) => void;

  // Presets
  currentPreset: string | null;
  setCurrentPreset: (name: string | null) => void;
  loadPreset: (preset: Preset) => void;

  // UI state
  uiVisible: boolean;
  toggleUI: () => void;
}

export const useVisualizerStore = create<VisualizerState>((set) => ({
  // Audio state
  audioActive: false,
  setAudioActive: (active) => set({ audioActive: active }),

  // Render settings
  renderScale: 0.8,
  setRenderScale: (scale) => set({ renderScale: scale }),

  // Active layers
  activeLayers: ["raymarchBlobs"],
  setActiveLayers: (layers) => set({ activeLayers: layers }),
  toggleLayer: (layer) =>
    set((state) => ({
      activeLayers: state.activeLayers.includes(layer)
        ? state.activeLayers.filter((l) => l !== layer)
        : [...state.activeLayers, layer],
    })),

  // Layer parameters
  layerParams: {
    raymarchBlobs: {
      blobCount: 4,
      colorShift: 0.5,
      warpIntensity: 1.0,
    },
    randomObjects: {
      objectCount: 12,
      rotationSpeed: 1.0,
      scale: 1.0,
    },
    particles: {
      particleCount: 10000,
      size: 1.0,
      speed: 1.0,
    },
  },
  setLayerParam: (layer, param, value) =>
    set((state) => ({
      layerParams: {
        ...state.layerParams,
        [layer]: {
          ...state.layerParams[layer],
          [param]: value,
        },
      },
    })),

  // Post effects
  postFx: {
    bloom: {
      enabled: true,
      threshold: 0.8,
      strength: 1.0,
      radius: 0.5,
    },
    chromaticAberration: {
      enabled: true,
      offset: 1.0,
    },
    filmGrain: {
      enabled: true,
      amount: 0.1,
    },
    vignette: {
      enabled: true,
      darkness: 0.5,
    },
    glitch: {
      enabled: false,
      intensity: 0.0,
    },
  },
  setPostFxParam: (effect, param, value) =>
    set((state) => ({
      postFx: {
        ...state.postFx,
        [effect]: {
          ...state.postFx[effect as keyof PostFxConfig],
          [param]: value,
        },
      },
    })),

  // Camera settings
  camera: {
    motionProfile: "orbit",
    speed: 1.0,
    amplitude: 1.0,
  },
  setCameraConfig: (config) =>
    set((state) => ({
      camera: { ...state.camera, ...config },
    })),

  // MIDI mappings
  midiMappings: {},
  setMidiMapping: (param, cc, min, max) =>
    set((state) => ({
      midiMappings: {
        ...state.midiMappings,
        [param]: { cc, min, max },
      },
    })),
  midiLearnMode: null,
  setMidiLearnMode: (param) => set({ midiLearnMode: param }),

  // Presets
  currentPreset: null,
  setCurrentPreset: (name) => set({ currentPreset: name }),
  loadPreset: (preset) =>
    set({
      currentPreset: preset.name,
      activeLayers: preset.activeLayers,
      layerParams: preset.layerParams,
      postFx: preset.postFx,
      camera: preset.camera,
      midiMappings: preset.midiMappings || {},
    }),

  // UI state
  uiVisible: true,
  toggleUI: () => set((state) => ({ uiVisible: !state.uiVisible })),
}));
