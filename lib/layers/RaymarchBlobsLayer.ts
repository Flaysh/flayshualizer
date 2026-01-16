import * as THREE from "three";
import { FrameInputs, VisualLayer } from "../types";

// @ts-ignore
import raymarchFragShader from "../shaders/raymarch.frag.glsl";
// @ts-ignore
import basicVertShader from "../shaders/basic.vert.glsl";

export class RaymarchBlobsLayer implements VisualLayer {
  name = "raymarchBlobs";
  enabled = true;

  private mesh: THREE.Mesh | null = null;
  private material: THREE.ShaderMaterial | null = null;

  init(scene: THREE.Scene): void {
    const geometry = new THREE.PlaneGeometry(2, 2);

    this.material = new THREE.ShaderMaterial({
      vertexShader: basicVertShader,
      fragmentShader: raymarchFragShader,
      uniforms: {
        time: { value: 0.0 },
        resolution: { value: [1920, 1080] },
        audioBands: { value: [0, 0, 0, 0, 0, 0] },
        rms: { value: 0.0 },
      },
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.position.z = -1;
    scene.add(this.mesh);

    console.log("RaymarchBlobsLayer initialized");
  }

  update(inputs: FrameInputs): void {
    if (!this.material) return;

    this.material.uniforms.time.value = inputs.time;
    this.material.uniforms.resolution.value = inputs.resolution;
    this.material.uniforms.audioBands.value = [
      inputs.audio.bands.sub,
      inputs.audio.bands.bass,
      inputs.audio.bands.lowMid,
      inputs.audio.bands.mid,
      inputs.audio.bands.highMid,
      inputs.audio.bands.treble,
    ];
    this.material.uniforms.rms.value = inputs.audio.rms;
  }

  dispose(): void {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      if (this.material) {
        this.material.dispose();
      }
      this.mesh.parent?.remove(this.mesh);
      this.mesh = null;
      this.material = null;
    }
  }
}
