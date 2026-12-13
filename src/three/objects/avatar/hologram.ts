import { resources } from "../../../utils/resources";
import { Mesh, Matrix4, Vector3, BufferAttribute, Group, SkinnedMesh } from "three";
//import { renderTarget } from "../../core/renderTarget";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import { getMaterial as getHologramMaterial, uniforms as hologramUniforms } from "./hologram-material";
import gsap from "gsap";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { sceneWeights } from "../../../animations/scenes";
import { avatar } from ".";
import { aboutProgress } from "../../../animations/transitions/about";

import type { Material, BufferGeometry, Object3D, Skeleton } from "three";

const GEOMETRY_NAMES: string[] = ["black", "gray", "skin", "white", "head", "brain"];

let mesh: SkinnedMesh | null = null;
let material: Material | null = null;
let geometry: BufferGeometry | null = null;
let skeleton: Skeleton | null = null;

const currentProgress = { value: 0 };
const transform = new Group();

const init = () => {
  setupSkeleton();
  setupGeometry();
  setupMesh();

  gsap.ticker.add(tick);
};

const setupSkeleton = () => {
  if (skeleton) return;
  const resource = resources.items["avatar-model"];
  const cloned = cloneSkeleton(resource.scene.children[0]);
  const black: SkinnedMesh = cloned.getObjectByName("black") as SkinnedMesh;
  skeleton = black.skeleton;
};

const setupGeometry = () => {
  if (geometry) return;
  const resource = resources.items["avatar-model"];
  const geometries: BufferGeometry[] = [];

  resource.scene.children[0].traverse((child: Object3D) => {
    if (child instanceof Mesh && GEOMETRY_NAMES.includes(child.name)) {
      const geometry = child.geometry.clone();
      geometries.push(geometry);
    }
  });

  //geometry = mergeGeometries(geometries).toNonIndexed();
  geometry = mergeGeometries(geometries);
  geometry.toNonIndexed();

  const vectors = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)];

  const position = geometry.attributes.position!;
  const centers = new Float32Array(position.count * 3);

  for (let i = 0, l = position.count; i < l; i++) {
    vectors[i % 3]!.toArray(centers, i * 3);
  }

  geometry.setAttribute("center", new BufferAttribute(centers, 3));
};

const setupMesh = () => {
  if (mesh) return;
  material = getHologramMaterial();
  mesh = new SkinnedMesh(geometry!, material!);
  mesh.bind(skeleton!, new Matrix4());
  mesh.add(skeleton!.bones[0] as Object3D);
  const resource = resources.items["avatar-model"];

  mesh.rotation.copy(resource.scene.children[0].rotation);
  mesh.scale.copy(resource.scene.children[0].scale);
  mesh.rotation.z = 0;

  mesh.frustumCulled = false;
  mesh.renderOrder = 23;

  avatar.transform.add(transform);
  transform.add(mesh);
};

// Both rigs share accessory geometry. Only the materials and bone parents differ.
const attachDetails = (source: Mesh) => {
  if (!skeleton || !material) return;
  const frame = getHologramMaterial().clone();
  frame.uniforms = hologramUniforms;
  frame.defines = { FRAME: 1 };
  for (const name of ["headBone", "spine2Bone"]) {
    const target = skeleton.getBoneByName(name);
    const bone = source.getObjectByName(name);
    if (!target || !bone) continue;
    for (const child of bone.children) {
      if (!(child instanceof Mesh || child instanceof Group)) continue;
      const copy = child.clone();
      copy.traverse((part) => {
        if (!(part instanceof Mesh)) return;
        // Let the face show through the lenses.
        if (part.geometry.type === "CircleGeometry") part.visible = false;
        part.material = child.name === "avatar-glasses" ? frame : getHologramMaterial();
        part.renderOrder = 23;
      });
      target.add(copy);
    }
  }
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const tick = () => {
  const time = reducedMotion.matches ? 0 : gsap.ticker.time;
  hologramUniforms.uTime.value = time;
  // Keep both silhouettes aligned until the scan has finished.
  transform.rotation.y = Math.sin(time * 0.42) * 0.72 * Math.max(0, aboutProgress.value * 25 - 24);
  //hologramUniforms.uProgress.value = sceneWeightsInOut.about.in * 1.1 - 0.1;
  hologramUniforms.uProgress.value = aboutProgress.value * 1.1 - 0.1;

  if (!mesh) return;
  mesh.visible = sceneWeights.about > 0.001;
};

const destroy = () => {
  gsap.ticker.remove(tick);
  //transform.clear();
  //mesh = null;
  //material = null;
  //geometry = null;
  //skeleton = null;
};

export const avatarHologram = {
  init,
  attachDetails,
  destroy,
  getMesh: () => mesh,
  getMaterial: () => material,
  currentProgress,
  transform,
};
