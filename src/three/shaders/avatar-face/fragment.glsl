#include ../includes/avatar-progress/fragment.glsl;

varying vec2 vUv;
uniform sampler2D uTexture;
uniform float uFrame;

#define ROWS 4.
#define COLUMNS 4.

void main() {
  // Calculate tile position
  float column = mod(uFrame, COLUMNS);
  float row = floor(uFrame / COLUMNS);

  // Flip Y because texture atlases often start from top-left
  row = (ROWS - 1.0) - row;

  // Scale UVs to a single tile
  vec2 uv = vUv;
  uv.x = (uv.x + column) / COLUMNS;
  uv.y = (uv.y + row) / ROWS;

  vec4 textureColor = texture2D(uTexture, uv);

  float progress = getProgress();

  vec2 cheek = vec2(abs(vUv.x - 0.46) - 0.31, vUv.y - 0.39);
  float blush = 0.2 * (1.0 - smoothstep(0.0, 1.0, length(cheek * vec2(7., 13.))));
  vec3 color = mix(textureColor.rgb, vec3(1.0, 0.35, 0.28), blush * (1.0 - textureColor.a) / max(textureColor.a + blush, 0.0001));
  gl_FragColor = vec4(color, progress * max(textureColor.a, blush));
}