import { Preset, CameraMotionProfile } from "../types";

class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  random(): number {
    const x = Math.sin(this.seed++) * 10000;
    return x - Math.floor(x);
  }

  randomRange(min: number, max: number): number {
    return min + this.random() * (max - min);
  }

  randomInt(min: number, max: number): number {
    return Math.floor(this.randomRange(min, max + 1));
  }

  choice<T>(array: T[]): T {
    return array[Math.floor(this.random() * array.length)];
  }
}

export function generateRandomPreset(seed?: number): Preset {
  const rng = new SeededRandom(seed || Date.now());

  // Randomly select 2-4 active layers
  const allLayers = ["raymarchBlobs", "randomObjects", "particles"];
  const layerCount = rng.randomInt(2, 4);
  const activeLayers: string[] = [];

  // Always include raymarchBlobs as base
  activeLayers.push("raymarchBlobs");

  // Add other layers randomly
  const otherLayers = allLayers.filter((l) => l !== "raymarchBlobs");
  for (let i = 0; i < layerCount - 1 && otherLayers.length > 0; i++) {
    const index = rng.randomInt(0, otherLayers.length - 1);
    activeLayers.push(otherLayers[index]);
    otherLayers.splice(index, 1);
  }

  // Generate layer parameters with more variety
  const layerParams: Record<string, Record<string, any>> = {
    raymarchBlobs: {
      blobCount: rng.randomInt(3, 6),
      colorShift: rng.randomRange(0, 2),
      warpIntensity: rng.randomRange(0.3, 2.5),
      blobScale: rng.randomRange(1.5, 4.0),
    },
    randomObjects: {
      objectCount: rng.randomInt(5, 25),
      rotationSpeed: rng.randomRange(0.3, 3.0),
      scale: rng.randomRange(0.5, 2.5),
    },
    particles: {
      particleCount: rng.randomInt(3000, 25000),
      size: rng.randomRange(0.5, 2.5),
      speed: rng.randomRange(0.3, 2.0),
    },
  };

  // Generate post-processing effects with more variety
  const postFx = {
    bloom: {
      enabled: rng.random() > 0.1,
      threshold: rng.randomRange(0.4, 0.9),
      strength: rng.randomRange(0.3, 2.5),
      radius: rng.randomRange(0.2, 0.9),
    },
    chromaticAberration: {
      enabled: rng.random() > 0.4,
      offset: rng.randomRange(0.2, 3.0),
    },
    filmGrain: {
      enabled: rng.random() > 0.5,
      amount: rng.randomRange(0.03, 0.2),
    },
    vignette: {
      enabled: rng.random() > 0.4,
      darkness: rng.randomRange(0.2, 0.8),
    },
    glitch: {
      enabled: false,
      intensity: 0,
    },
  };

  // Generate camera motion profile
  const cameraProfiles: CameraMotionProfile[] = ["orbit", "push-pull", "jitter", "static"];
  const camera = {
    motionProfile: rng.choice(cameraProfiles),
    speed: rng.randomRange(0.5, 1.5),
    amplitude: rng.randomRange(0.5, 1.5),
  };

  return {
    name: `Random-${Date.now()}`,
    activeLayers,
    layerParams,
    postFx,
    camera,
    midiMappings: {},
  };
}

export function generateStarterPresets(): Preset[] {
  return [
    {
      name: "Cyber Blobs",
      activeLayers: ["raymarchBlobs"],
      layerParams: {
        raymarchBlobs: {
          blobCount: 5,
          colorShift: 0.8,
          warpIntensity: 1.5,
        },
        randomObjects: { objectCount: 0, rotationSpeed: 1.0, scale: 1.0 },
        particles: { particleCount: 0, size: 1.0, speed: 1.0 },
      },
      postFx: {
        bloom: { enabled: true, threshold: 0.7, strength: 1.5, radius: 0.5 },
        chromaticAberration: { enabled: true, offset: 1.5 },
        filmGrain: { enabled: true, amount: 0.08 },
        vignette: { enabled: true, darkness: 0.6 },
        glitch: { enabled: false, intensity: 0 },
      },
      camera: { motionProfile: "orbit", speed: 0.8, amplitude: 1.0 },
      midiMappings: {},
    },
    {
      name: "Particle Storm",
      activeLayers: ["raymarchBlobs", "particles"],
      layerParams: {
        raymarchBlobs: {
          blobCount: 3,
          colorShift: 0.3,
          warpIntensity: 0.8,
        },
        randomObjects: { objectCount: 0, rotationSpeed: 1.0, scale: 1.0 },
        particles: { particleCount: 15000, size: 1.2, speed: 1.3 },
      },
      postFx: {
        bloom: { enabled: true, threshold: 0.8, strength: 1.2, radius: 0.4 },
        chromaticAberration: { enabled: false, offset: 1.0 },
        filmGrain: { enabled: true, amount: 0.12 },
        vignette: { enabled: false, darkness: 0.5 },
        glitch: { enabled: false, intensity: 0 },
      },
      camera: { motionProfile: "push-pull", speed: 1.2, amplitude: 1.5 },
      midiMappings: {},
    },
    {
      name: "Geometric Chaos",
      activeLayers: ["raymarchBlobs", "randomObjects"],
      layerParams: {
        raymarchBlobs: {
          blobCount: 3,
          colorShift: 0.5,
          warpIntensity: 0.7,
        },
        randomObjects: { objectCount: 18, rotationSpeed: 1.5, scale: 1.2 },
        particles: { particleCount: 0, size: 1.0, speed: 1.0 },
      },
      postFx: {
        bloom: { enabled: true, threshold: 0.75, strength: 1.0, radius: 0.5 },
        chromaticAberration: { enabled: true, offset: 0.8 },
        filmGrain: { enabled: false, amount: 0.1 },
        vignette: { enabled: true, darkness: 0.4 },
        glitch: { enabled: false, intensity: 0 },
      },
      camera: { motionProfile: "jitter", speed: 1.0, amplitude: 0.8 },
      midiMappings: {},
    },
    {
      name: "Minimal Pulse",
      activeLayers: ["raymarchBlobs"],
      layerParams: {
        raymarchBlobs: {
          blobCount: 3,
          colorShift: 0.2,
          warpIntensity: 0.5,
        },
        randomObjects: { objectCount: 0, rotationSpeed: 1.0, scale: 1.0 },
        particles: { particleCount: 0, size: 1.0, speed: 1.0 },
      },
      postFx: {
        bloom: { enabled: true, threshold: 0.85, strength: 0.7, radius: 0.6 },
        chromaticAberration: { enabled: false, offset: 1.0 },
        filmGrain: { enabled: false, amount: 0.05 },
        vignette: { enabled: true, darkness: 0.3 },
        glitch: { enabled: false, intensity: 0 },
      },
      camera: { motionProfile: "orbit", speed: 0.5, amplitude: 1.0 },
      midiMappings: {},
    },
    {
      name: "Full Stack",
      activeLayers: ["raymarchBlobs", "randomObjects", "particles"],
      layerParams: {
        raymarchBlobs: {
          blobCount: 4,
          colorShift: 0.6,
          warpIntensity: 1.0,
        },
        randomObjects: { objectCount: 12, rotationSpeed: 1.0, scale: 1.0 },
        particles: { particleCount: 10000, size: 1.0, speed: 1.0 },
      },
      postFx: {
        bloom: { enabled: true, threshold: 0.8, strength: 1.0, radius: 0.5 },
        chromaticAberration: { enabled: true, offset: 1.0 },
        filmGrain: { enabled: true, amount: 0.1 },
        vignette: { enabled: true, darkness: 0.5 },
        glitch: { enabled: false, intensity: 0 },
      },
      camera: { motionProfile: "orbit", speed: 1.0, amplitude: 1.0 },
      midiMappings: {},
    },
  ];
}
