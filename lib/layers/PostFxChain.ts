import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { PostFxConfig } from "../types";

// @ts-ignore
import chromaticFragShader from "../shaders/chromatic.frag.glsl";
// @ts-ignore
import grainFragShader from "../shaders/grain.frag.glsl";
// @ts-ignore
import vignetteFragShader from "../shaders/vignette.frag.glsl";
// @ts-ignore
import copyVertShader from "../shaders/copy.vert.glsl";

export class PostFxChain {
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private chromaticPass: ShaderPass;
  private grainPass: ShaderPass;
  private vignettePass: ShaderPass;
  private config: PostFxConfig;

  constructor(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
    config: PostFxConfig
  ) {
    this.config = config;

    this.composer = new EffectComposer(renderer);

    // Add render pass
    const renderPass = new RenderPass(scene, camera);
    this.composer.addPass(renderPass);

    // Bloom pass
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(1920, 1080),
      config.bloom.strength,
      config.bloom.radius,
      config.bloom.threshold
    );
    this.composer.addPass(this.bloomPass);

    // Chromatic aberration pass
    const chromaticShader = {
      uniforms: {
        tDiffuse: { value: null },
        offset: { value: config.chromaticAberration.offset },
      },
      vertexShader: copyVertShader,
      fragmentShader: chromaticFragShader,
    };
    this.chromaticPass = new ShaderPass(chromaticShader);
    this.composer.addPass(this.chromaticPass);

    // Film grain pass
    const grainShader = {
      uniforms: {
        tDiffuse: { value: null },
        amount: { value: config.filmGrain.amount },
        time: { value: 0.0 },
      },
      vertexShader: copyVertShader,
      fragmentShader: grainFragShader,
    };
    this.grainPass = new ShaderPass(grainShader);
    this.composer.addPass(this.grainPass);

    // Vignette pass
    const vignetteShader = {
      uniforms: {
        tDiffuse: { value: null },
        darkness: { value: config.vignette.darkness },
      },
      vertexShader: copyVertShader,
      fragmentShader: vignetteFragShader,
    };
    this.vignettePass = new ShaderPass(vignetteShader);
    this.vignettePass.renderToScreen = true;
    this.composer.addPass(this.vignettePass);
  }

  updateConfig(config: PostFxConfig, time: number): void {
    this.config = config;

    // Bloom
    this.bloomPass.enabled = config.bloom.enabled;
    this.bloomPass.threshold = config.bloom.threshold;
    this.bloomPass.strength = config.bloom.strength;
    this.bloomPass.radius = config.bloom.radius;

    // Chromatic aberration
    this.chromaticPass.enabled = config.chromaticAberration.enabled;
    this.chromaticPass.uniforms.offset.value = config.chromaticAberration.offset;

    // Film grain
    this.grainPass.enabled = config.filmGrain.enabled;
    this.grainPass.uniforms.amount.value = config.filmGrain.amount;
    this.grainPass.uniforms.time.value = time;

    // Vignette
    this.vignettePass.enabled = config.vignette.enabled;
    this.vignettePass.uniforms.darkness.value = config.vignette.darkness;
  }

  render(): void {
    this.composer.render();
  }

  setSize(width: number, height: number): void {
    this.composer.setSize(width, height);
  }

  dispose(): void {
    this.composer.passes.forEach((pass) => {
      if (pass instanceof ShaderPass && pass.fsQuad) {
        pass.fsQuad.dispose();
      }
    });
  }
}
