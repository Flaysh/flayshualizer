precision highp float;

uniform sampler2D tDiffuse;
uniform float offset;
varying vec2 vUv;

void main() {
    vec2 dir = vUv - 0.5;
    float d = length(dir);

    vec2 rOffset = dir * offset * 0.001;
    vec2 bOffset = -dir * offset * 0.001;

    float r = texture2D(tDiffuse, vUv + rOffset).r;
    float g = texture2D(tDiffuse, vUv).g;
    float b = texture2D(tDiffuse, vUv + bOffset).b;

    gl_FragColor = vec4(r, g, b, 1.0);
}
