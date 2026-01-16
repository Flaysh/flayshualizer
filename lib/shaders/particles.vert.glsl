uniform float time;
uniform float audioHigh;
uniform float audioMid;
uniform float size;

attribute vec3 velocity;
attribute float phase;

varying vec3 vColor;

void main() {
    vec3 pos = position;

    // Audio reactive movement
    float audioOffset = sin(time + phase) * audioHigh * 2.0;
    pos += velocity * (time * 0.5 + audioOffset);

    // Wrap particles
    pos.x = mod(pos.x + 10.0, 20.0) - 10.0;
    pos.y = mod(pos.y + 10.0, 20.0) - 10.0;
    pos.z = mod(pos.z + 10.0, 20.0) - 10.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Size attenuation
    float dist = length(mvPosition.xyz);
    gl_PointSize = size * (300.0 / dist) * (1.0 + audioMid * 0.5);

    // Color based on position and audio
    vColor = vec3(
        0.5 + 0.5 * sin(pos.x * 0.5 + time),
        0.5 + 0.5 * sin(pos.y * 0.5 + time * 1.3),
        0.5 + 0.5 * sin(pos.z * 0.5 + time * 1.7)
    );

    vColor = mix(vColor, vec3(0.0, 1.0, 1.0), audioHigh);
}
