import { z } from "zod";
import { Preset } from "../types";
import { generateStarterPresets } from "./Randomize";

const MidiMappingSchema = z.object({
  cc: z.number(),
  parameter: z.string(),
  min: z.number(),
  max: z.number(),
});

const CameraConfigSchema = z.object({
  motionProfile: z.enum(["orbit", "push-pull", "jitter", "static"]),
  speed: z.number(),
  amplitude: z.number(),
});

const PostFxConfigSchema = z.object({
  bloom: z.object({
    enabled: z.boolean(),
    threshold: z.number(),
    strength: z.number(),
    radius: z.number(),
  }),
  chromaticAberration: z.object({
    enabled: z.boolean(),
    offset: z.number(),
  }),
  filmGrain: z.object({
    enabled: z.boolean(),
    amount: z.number(),
  }),
  vignette: z.object({
    enabled: z.boolean(),
    darkness: z.number(),
  }),
  glitch: z.object({
    enabled: z.boolean(),
    intensity: z.number(),
  }),
});

const PresetSchema = z.object({
  name: z.string(),
  activeLayers: z.array(z.string()),
  layerParams: z.record(z.record(z.any())),
  postFx: PostFxConfigSchema,
  camera: CameraConfigSchema,
  midiMappings: z.record(MidiMappingSchema).optional(),
});

const STORAGE_KEY = "flayshualizer_presets";
const STARTER_PRESETS_KEY = "flayshualizer_starter_loaded";

export class PresetEngine {
  private presets: Map<string, Preset> = new Map();

  constructor() {
    this.loadStarterPresets();
    this.loadFromLocalStorage();
  }

  private loadStarterPresets(): void {
    // Only load starter presets once
    if (typeof window === "undefined") return;

    const starterLoaded = localStorage.getItem(STARTER_PRESETS_KEY);
    if (starterLoaded) return;

    const starterPresets = generateStarterPresets();
    starterPresets.forEach((preset) => {
      this.presets.set(preset.name, preset);
    });

    localStorage.setItem(STARTER_PRESETS_KEY, "true");
    this.saveToLocalStorage();
  }

  private loadFromLocalStorage(): void {
    if (typeof window === "undefined") return;

    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        Object.keys(parsed).forEach((key) => {
          try {
            const preset = PresetSchema.parse(parsed[key]);
            this.presets.set(key, preset);
          } catch (error) {
            console.error("Failed to parse preset:", key, error);
          }
        });
      }
    } catch (error) {
      console.error("Failed to load presets from localStorage:", error);
    }
  }

  private saveToLocalStorage(): void {
    if (typeof window === "undefined") return;

    try {
      const data: Record<string, Preset> = {};
      this.presets.forEach((preset, name) => {
        data[name] = preset;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Failed to save presets to localStorage:", error);
    }
  }

  save(preset: Preset): void {
    this.presets.set(preset.name, preset);
    this.saveToLocalStorage();
  }

  load(name: string): Preset | null {
    return this.presets.get(name) || null;
  }

  delete(name: string): void {
    this.presets.delete(name);
    this.saveToLocalStorage();
  }

  list(): Preset[] {
    return Array.from(this.presets.values());
  }

  export(name: string): string {
    const preset = this.presets.get(name);
    if (!preset) {
      throw new Error(`Preset not found: ${name}`);
    }
    return JSON.stringify(preset, null, 2);
  }

  import(json: string): void {
    try {
      const parsed = JSON.parse(json);
      const preset = PresetSchema.parse(parsed);
      this.save(preset);
    } catch (error) {
      console.error("Failed to import preset:", error);
      throw new Error("Invalid preset format");
    }
  }

  exportAll(): string {
    const data: Record<string, Preset> = {};
    this.presets.forEach((preset, name) => {
      data[name] = preset;
    });
    return JSON.stringify(data, null, 2);
  }
}
