varying float vModelProgress;

float getModelProgress(vec3 position) {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    float modelProgress = (worldPosition.y + 0.2) / 5.15;
    return modelProgress;
}