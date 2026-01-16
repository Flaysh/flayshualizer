import * as THREE from "three";
import { FrameInputs, VisualLayer } from "../types";
import { FPSLimiter } from "../utils/fps-limiter";

export class RenderEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private fpsLimiter: FPSLimiter;
  private layers: Map<string, VisualLayer> = new Map();
  private renderScale: number = 0.8;
  private width: number = 1920;
  private height: number = 1080;
  private clock: THREE.Clock;
  private animationFrameId: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    // Initialize renderer with WebGL2
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
      alpha: false,
    });

    this.renderer.setPixelRatio(1);
    this.renderer.setSize(this.width, this.height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Initialize scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    // Initialize camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      this.width / this.height,
      0.1,
      1000
    );
    this.camera.position.z = 3;

    // Initialize FPS limiter
    this.fpsLimiter = new FPSLimiter(30);

    // Initialize clock
    this.clock = new THREE.Clock();

    console.log("RenderEngine initialized");
  }

  setRenderScale(scale: number): void {
    this.renderScale = Math.max(0.1, Math.min(1.0, scale));
    this.updateSize();
  }

  private updateSize(): void {
    const scaledWidth = Math.floor(this.width * this.renderScale);
    const scaledHeight = Math.floor(this.height * this.renderScale);
    this.renderer.setSize(scaledWidth, scaledHeight);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  addLayer(name: string, layer: VisualLayer): void {
    this.layers.set(name, layer);
    if (layer.enabled) {
      layer.init(this.scene);
    }
  }

  removeLayer(name: string): void {
    const layer = this.layers.get(name);
    if (layer) {
      layer.dispose();
      this.layers.delete(name);
    }
  }

  enableLayer(name: string): void {
    const layer = this.layers.get(name);
    if (layer && !layer.enabled) {
      layer.enabled = true;
      layer.init(this.scene);
    }
  }

  disableLayer(name: string): void {
    const layer = this.layers.get(name);
    if (layer && layer.enabled) {
      layer.enabled = false;
      layer.dispose();
    }
  }

  start(getFrameInputs: () => FrameInputs): void {
    const animate = () => {
      this.animationFrameId = requestAnimationFrame(animate);

      if (this.fpsLimiter.shouldRender()) {
        const inputs = getFrameInputs();
        this.update(inputs);
        this.render();
      }
    };

    animate();
  }

  stop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private update(inputs: FrameInputs): void {
    // Update camera based on motion profile (to be implemented)
    this.updateCamera(inputs);

    // Update all enabled layers
    this.layers.forEach((layer) => {
      if (layer.enabled) {
        layer.update(inputs);
      }
    });
  }

  private updateCamera(inputs: FrameInputs): void {
    // Simple orbit for now
    const time = inputs.time * 0.1;
    this.camera.position.x = Math.sin(time) * 3;
    this.camera.position.z = Math.cos(time) * 3;
    this.camera.position.y = Math.sin(time * 0.5) * 0.5;
    this.camera.lookAt(0, 0, 0);
  }

  private render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.stop();
    this.layers.forEach((layer) => layer.dispose());
    this.layers.clear();
    this.renderer.dispose();
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  getLayers(): Map<string, VisualLayer> {
    return this.layers;
  }
}
