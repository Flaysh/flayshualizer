precision highp float;

uniform float time;
uniform vec2 resolution;
uniform float audioBands[6]; // sub, bass, lowMid, mid, highMid, treble
uniform float rms;

varying vec2 vUv;

// FBM noise for domain warping
float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int i = 0; i < 5; i++) {
        value += amplitude * noise(p);
        p *= 2.0;
        amplitude *= 0.5;
    }

    return value;
}

// SDF for sphere
float sdSphere(vec3 p, float r) {
    return length(p) - r;
}

// Smooth minimum for metaball blending
float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * h * k * (1.0 / 6.0);
}

// Scene SDF with metaballs
float scene(vec3 p) {
    float d = 1000.0;

    // Domain warping with FBM
    vec3 warp = vec3(
        fbm(p.xy + time * 0.1),
        fbm(p.yz + time * 0.1),
        fbm(p.xz + time * 0.1)
    ) * 0.5;

    vec3 wp = p + warp;

    // Create metaballs with audio reactivity
    for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float phase = fi * 2.0 + time * 0.3;

        vec3 pos = vec3(
            cos(phase) * 0.8,
            sin(phase * 1.3) * 0.8,
            sin(phase * 0.7) * 0.8
        );

        // Audio reactive radius - make blobs much bigger
        float baseRadius = 1.2;
        float audioMod = audioBands[i % 6] * 0.8;
        float radius = baseRadius + audioMod;

        float sphere = sdSphere(wp - pos, radius);
        d = smin(d, sphere, 0.5);
    }

    return d;
}

// Calculate normal
vec3 calcNormal(vec3 p) {
    const float eps = 0.001;
    vec2 h = vec2(eps, 0.0);
    return normalize(vec3(
        scene(p + h.xyy) - scene(p - h.xyy),
        scene(p + h.yxy) - scene(p - h.yxy),
        scene(p + h.yyx) - scene(p - h.yyx)
    ));
}

// Raymarch
float raymarch(vec3 ro, vec3 rd) {
    float t = 0.0;

    for (int i = 0; i < 64; i++) {
        vec3 p = ro + rd * t;
        float d = scene(p);

        if (d < 0.001 || t > 20.0) break;

        t += d;
    }

    return t;
}

void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    uv.x *= resolution.x / resolution.y;

    // Camera setup
    vec3 ro = vec3(0.0, 0.0, 5.0);
    vec3 rd = normalize(vec3(uv, -1.0));

    // Raymarch
    float t = raymarch(ro, rd);

    vec3 color = vec3(0.0);

    if (t < 20.0) {
        vec3 p = ro + rd * t;
        vec3 normal = calcNormal(p);

        // Lighting
        vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
        float diff = max(dot(normal, lightDir), 0.0);

        // Fresnel
        float fresnel = pow(1.0 - max(dot(-rd, normal), 0.0), 3.0);

        // Iridescent color based on normal and audio
        vec3 baseColor = vec3(
            0.5 + 0.5 * sin(normal.x * 3.0 + time + audioBands[0] * 5.0),
            0.5 + 0.5 * sin(normal.y * 3.0 + time * 1.3 + audioBands[2] * 5.0),
            0.5 + 0.5 * sin(normal.z * 3.0 + time * 1.7 + audioBands[4] * 5.0)
        );

        // Cyberpunk palette: purples, blues, teals
        baseColor = mix(
            vec3(0.5, 0.2, 0.8),  // purple
            vec3(0.0, 0.8, 0.8),  // cyan
            baseColor.x
        );

        baseColor = mix(
            baseColor,
            vec3(0.2, 0.4, 1.0),  // blue
            baseColor.y * 0.5
        );

        // Combine lighting
        color = baseColor * diff;
        color += fresnel * vec3(0.0, 1.0, 1.0) * 0.5;
        color += audioBands[1] * vec3(0.8, 0.2, 0.5) * 0.3; // bass glow
    }

    gl_FragColor = vec4(color, 1.0);
}
