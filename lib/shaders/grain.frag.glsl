precision highp float;

uniform sampler2D tDiffuse;
uniform float amount;
uniform float time;
varying vec2 vUv;

float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

void main() {
    vec4 color = texture2D(tDiffuse, vUv);

    float grain = random(vUv + time) * 2.0 - 1.0;
    color.rgb += grain * amount;

    gl_FragColor = color;
}
