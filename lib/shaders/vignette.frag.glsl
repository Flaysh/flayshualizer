precision highp float;

uniform sampler2D tDiffuse;
uniform float darkness;
varying vec2 vUv;

void main() {
    vec4 color = texture2D(tDiffuse, vUv);

    vec2 uv = vUv - 0.5;
    float vignette = 1.0 - dot(uv, uv) * darkness;

    color.rgb *= vignette;

    gl_FragColor = color;
}
