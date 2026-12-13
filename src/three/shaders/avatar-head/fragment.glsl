#include ../includes/avatar-progress/fragment.glsl;
#include ../includes/about-ambient.glsl;

uniform sampler2D uHeadTexture;
uniform vec2 uHeadTextureSize;

varying vec3 vHead;
varying vec2 vUv;

void main() {
    vec3 color = texture2D(uHeadTexture, vUv).rgb;
    float hair = 1.0 - smoothstep(0.63, 0.79, color.r);
    color = mix(color * vec3(1.04, 1.01, 1.06), vec3(0.07,0.06,0.06) + color*0.24, hair);
    gl_FragColor = vec4(applyAmbient(color), getProgress());
}