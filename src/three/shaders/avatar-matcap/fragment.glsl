varying vec3 vCloth;
#include ../includes/avatar-progress/fragment.glsl;
#include ../includes/about-ambient.glsl;

uniform int uFabric;
uniform sampler2D uMatcap;

varying vec3 vViewNormal;
varying vec3 vViewPosition;
varying vec3 vNormal;

void main() {
    vec3 viewDir = normalize(vViewPosition);

    vec3 x = normalize(vec3(viewDir.z, 0.0, -viewDir.x));
    vec3 y = cross(viewDir, x);
    vec2 uv = vec2(dot(x, vNormal), dot(y, vNormal)) * 0.495 + 0.5;

    vec3 matcapColor = texture2D(uMatcap, uv).rgb;

    float lateral = abs(vCloth.x);
    float height = vCloth.y;
    if (uFabric == 1 && height > -1.9) {
        vec3 jacket = matcapColor * vec3(0.41,0.4,0.41);
        if (lateral > 0.425 && height > -0.075 && abs(vCloth.z) < 0.085)
            jacket = 0.48 + matcapColor * 0.85;
        if (vCloth.z > 0.14 && lateral < 0.047) {
            jacket *= 0.7;
            if (length(vec2(lateral, mod(height + 0.085,0.18)-0.09)) < 0.023) jacket += 0.1;
        }
        matcapColor = jacket;
    }
    if (uFabric == 2 && lateral > 0.4 && abs(vCloth.z + 0.05) < 0.07)
        matcapColor = vec3(0.88);

    float progress = getProgress();

    matcapColor = applyAmbient(matcapColor);

    gl_FragColor = vec4(matcapColor, progress);
}