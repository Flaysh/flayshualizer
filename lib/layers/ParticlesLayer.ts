import * as THREE from "three";
import { FrameInputs, VisualLayer } from "../types";

// @ts-ignore
import particlesVertShader from "../shaders/particles.vert.glsl";
// @ts-ignore
import particlesFragShader from "../shaders/particles.frag.glsl";

export class ParticlesLayer implements VisualLayer {
  name = "particles";
  enabled = false;

  private points: THREE.Points | null = null;
  private material: THREE.ShaderMaterial | null = null;
  private particleCount: number = 10000;

  init(scene: THREE.Scene): void {
    const geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(this.particleCount * 3);
    const velocities = new Float32Array(this.particleCount * 3);
    const phases = new Float32Array(this.particleCount);

    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;

      // Random initial positions
      positions[i3] = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = (Math.random() - 0.5) * 20;
      positions[i3 + 2] = (Math.random() - 0.5) * 20;

      // Random velocities
      velocities[i3] = (Math.random() - 0.5) * 0.5;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.5;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.5;

      // Random phase for animation
      phases[i] = Math.random() * Math.PI * 2;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("velocity", new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute("phase", new THREE.BufferAttribute(phases, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader: particlesVertShader,
      fragmentShader: particlesFragShader,
      uniforms: {
        time: { value: 0.0 },
        audioHigh: { value: 0.0 },
        audioMid: { value: 0.0 },
        size: { value: 1.0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.points = new THREE.Points(geometry, this.material);
    scene.add(this.points);

    console.log("ParticlesLayer initialized with", this.particleCount, "particles");
  }

  update(inputs: FrameInputs): void {
    if (!this.material) return;

    this.material.uniforms.time.value = inputs.time;
    this.material.uniforms.audioHigh.value = inputs.audio.bands.highMid;
    this.material.uniforms.audioMid.value = inputs.audio.bands.mid;
    this.material.uniforms.size.value = 1.0 + inputs.audio.bands.treble * 2.0;
  }

  dispose(): void {
    if (this.points) {
      this.points.geometry.dispose();
      if (this.material) {
        this.material.dispose();
      }
      this.points.parent?.remove(this.points);
      this.points = null;
      this.material = null;
    }
  }
}
