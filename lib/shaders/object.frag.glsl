precision highp float;

uniform float time;
uniform float audioLow;
uniform float audioMid;
uniform vec3 baseColor;

varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    // Fresnel effect
    vec3 viewDir = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.0);

    // Iridescence based on normal
    vec3 iridescent = vec3(
        0.5 + 0.5 * sin(vNormal.x * 3.0 + time),
        0.5 + 0.5 * sin(vNormal.y * 3.0 + time * 1.3),
        0.5 + 0.5 * sin(vNormal.z * 3.0 + time * 1.7)
    );

    vec3 color = mix(baseColor, iridescent, 0.5);

    // Audio reactive emissive
    float emissive = audioLow * 0.5 + audioMid * 0.3;
    color += emissive * vec3(0.0, 1.0, 1.0);

    // Fresnel glow
    color += fresnel * vec3(0.0, 0.8, 0.8) * 0.3;

    gl_FragColor = vec4(color, 1.0);
}
