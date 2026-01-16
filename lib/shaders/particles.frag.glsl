precision highp float;

varying vec3 vColor;

void main() {
    // Circular particle shape
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);

    if (dist > 0.5) {
        discard;
    }

    float alpha = 1.0 - smoothstep(0.0, 0.5, dist);

    gl_FragColor = vec4(vColor, alpha);
}
