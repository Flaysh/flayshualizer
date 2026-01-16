import * as THREE from "three";
import { FrameInputs, VisualLayer } from "../types";

// @ts-ignore
import objectVertShader from "../shaders/object.vert.glsl";
// @ts-ignore
import objectFragShader from "../shaders/object.frag.glsl";

interface RandomObject {
  mesh: THREE.Mesh;
  rotationSpeed: THREE.Vector3;
  basePosition: THREE.Vector3;
  material: THREE.ShaderMaterial;
}

export class RandomObjectsLayer implements VisualLayer {
  name = "randomObjects";
  enabled = false;

  private objects: RandomObject[] = [];
  private objectCount: number = 12;

  init(scene: THREE.Scene): void {
    this.createRandomObjects(scene);
    console.log("RandomObjectsLayer initialized with", this.objectCount, "objects");
  }

  private createRandomObjects(scene: THREE.Scene): void {
    const geometries = [
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.TorusGeometry(1, 0.4, 16, 32),
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.CapsuleGeometry(0.5, 1, 4, 8),
    ];

    for (let i = 0; i < this.objectCount; i++) {
      const geometry = geometries[Math.floor(Math.random() * geometries.length)];

      const material = new THREE.ShaderMaterial({
        vertexShader: objectVertShader,
        fragmentShader: objectFragShader,
        uniforms: {
          time: { value: 0.0 },
          audioLow: { value: 0.0 },
          audioMid: { value: 0.0 },
          baseColor: {
            value: new THREE.Color(
              Math.random() * 0.5 + 0.5,
              Math.random() * 0.5 + 0.5,
              Math.random() * 0.5 + 0.5
            ),
          },
        },
      });

      const mesh = new THREE.Mesh(geometry, material);

      // Random position
      const radius = 3 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      mesh.position.set(x, y, z);

      // Random scale
      const scale = 0.5 + Math.random() * 2.5;
      mesh.scale.set(scale, scale, scale);

      // Random rotation speed
      const rotationSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      );

      this.objects.push({
        mesh,
        rotationSpeed,
        basePosition: mesh.position.clone(),
        material,
      });

      scene.add(mesh);
    }
  }

  update(inputs: FrameInputs): void {
    this.objects.forEach((obj, index) => {
      // Update shader uniforms
      obj.material.uniforms.time.value = inputs.time;
      obj.material.uniforms.audioLow.value = inputs.audio.bands.bass;
      obj.material.uniforms.audioMid.value = inputs.audio.bands.mid;

      // Audio reactive rotation
      const rotationMult = 1.0 + inputs.audio.bands.mid * 2.0;
      obj.mesh.rotation.x += obj.rotationSpeed.x * inputs.delta * rotationMult;
      obj.mesh.rotation.y += obj.rotationSpeed.y * inputs.delta * rotationMult;
      obj.mesh.rotation.z += obj.rotationSpeed.z * inputs.delta * rotationMult;

      // Subtle position oscillation
      const offset = Math.sin(inputs.time + index) * 0.5 * inputs.audio.rms;
      obj.mesh.position.y = obj.basePosition.y + offset;
    });
  }

  dispose(): void {
    this.objects.forEach((obj) => {
      obj.mesh.geometry.dispose();
      obj.material.dispose();
      obj.mesh.parent?.remove(obj.mesh);
    });
    this.objects = [];
  }
}
