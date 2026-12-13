import { resources } from "../../../utils/resources";
import {
  Mesh,
  Vector3,
  Euler,
  Group,
  ShaderMaterial,
  LinearSRGBColorSpace,
  SphereGeometry,
  SkinnedMesh,
  TorusGeometry,
  CylinderGeometry,
  CircleGeometry,
  CatmullRomCurve3,
  TubeGeometry,
  Color,
} from "three";
import progressVertex from "../../shaders/includes/avatar-progress/vertex.glsl";
import progressFragment from "../../shaders/includes/avatar-progress/fragment.glsl";
import { scene } from "../../core/scene";
import { animations } from "./animations";
import { sceneWeights, sceneWeightsInOut } from "../../../animations/scenes";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import { face } from "./face";
import { leftDesktop as avatarLeftDesktop } from "./left-desktop";
import matcapVertexShader from "../../shaders/avatar-matcap/vertex.glsl";
import matcapFragmentShader from "../../shaders/avatar-matcap/fragment.glsl";
import headVertexShader from "../../shaders/avatar-head/vertex.glsl";
import headFragmentShader from "../../shaders/avatar-head/fragment.glsl";
import gsap from "gsap";
import { aboutProgress } from "../../../animations/transitions/about";
import { avatarHologram } from "./hologram";

import type { Object3D, Material, Bone, Texture } from "three";

let mesh: Mesh | null = null;
let rightHandBone: Bone | null = null;

const tIdleIntensity = { value: 0 };

const waypointsPosition = new Vector3();
const waypointsRotation = new Euler();
const transform = new Group();
const uniforms = { uProgress: { value: 0 }, uAmbientStrength: { value: 0 } };
const contactPosition = new Vector3(0, -13, 0);
const contactRotation = new Euler(0, -Math.PI, 0);

const init = () => {
  setupMesh();
  animations.init();
  face.init();
  avatarLeftDesktop.init();
  gsap.ticker.add(tick);
};

const getMaterial = (name: string): Material | null => {
  if (name === "face") return face.getMaterial();
  if (name === "head") {
    const texture = resources.items["head-texture"];
    texture.flipY = false;
    texture.colorSpace = LinearSRGBColorSpace;
    texture.generateMipmaps = false;
    return new ShaderMaterial({
      vertexShader: headVertexShader,
      fragmentShader: headFragmentShader,
      transparent: true,
      uniforms: {
        uHeadTexture: { value: texture },
        ...uniforms,
      },
    });
  }

  const tex = resources.items["matcap-black"];
  tex.colorSpace = LinearSRGBColorSpace;
  tex.generateMipmaps = false;

  return new ShaderMaterial({
    vertexShader: matcapVertexShader,
    fragmentShader: matcapFragmentShader,
    transparent: true,
    uniforms: {
      uMatcap: { value: tex },
      uFabric: { value: name === "gray" ? 1 : name === "black" ? 2 : 0 },
      ...uniforms,
    },
  });
};

const assignMatcap = (child: Mesh): boolean => {
  let tex: Texture | null = null;

  if (child.name === "black") {
    tex = resources.items["matcap-black"];
  } else if (child.name === "gray") {
    tex = resources.items["matcap-gray"];
  } else if (child.name === "skin") {
    tex = resources.items["matcap-skin"];
  } else if (child.name === "white") {
    tex = resources.items["matcap-white"];
  }

  if (tex) {
    tex.colorSpace = LinearSRGBColorSpace;
    child.userData.matcap = tex;
    return true;
  }

  return false;
};

const detailMaterial = (color: number, opacity: number) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: opacity === 1,
    uniforms: { ...uniforms, tint: { value: new Color(color) }, opacity: { value: opacity } },
    vertexShader: `${progressVertex}
    varying vec3 n;
    varying vec2 vUv;
    void main() {
      n = normalMatrix * normal;
      vUv = uv;
      vModelProgress = getModelProgress(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
    fragmentShader: `${progressFragment}
    varying vec3 n;
    varying vec2 vUv;
    uniform vec3 tint;
    uniform float opacity;
    void main() {
      vec3 normal = normalize(n);
      float light = dot(normal, normalize(vec3(-0.35, 0.8, 0.55)));
      vec3 color = tint * (0.74 + 0.53 * light) + 0.013 * pow(max(light, 0.0), 16.0);
      float glint = 1.0 - smoothstep(0.02, 0.085, abs(vUv.x - 0.52*vUv.y - 0.01 + normal.x*0.18));
      float alpha = opacity < 1.0 ? opacity + glint * 0.105 : opacity;
      float coverage = getProgress();
      if (coverage <= 0.0) discard;
      gl_FragColor = vec4(color, alpha * coverage);
      #include <colorspace_fragment>
    }`,
  });

// Coordinates are local to the bind pose of avatar.glb.
const addDetails = (root: Mesh) => {
  const head = root.getObjectByName("headBone");
  const chest = root.getObjectByName("spine2Bone");
  if (!head || !chest) return;
  const ball = new SphereGeometry(1, 32, 20);
  const oval = (
    parent: Object3D,
    material: ShaderMaterial,
    position: [number, number, number],
    scale: [number, number, number],
    tilt = 0,
  ) => {
    const part = new Mesh(ball, material);
    part.position.set(...position);
    part.scale.set(...scale);
    part.rotation.z = tilt;
    part.renderOrder = 24;
    parent.add(part);
    return part;
  };
  const hair = detailMaterial(0x302723, 1);
  const ear = detailMaterial(0xffb998, 1);
  const collar = detailMaterial(0x242123, 1);
  oval(head, hair, [0, 0.65, -0.123], [0.706, 0.59, 0.529]);
  oval(head, hair, [0.24, 1.17, -0.01], [0.058, 0.15, 0.06], 0.73);
  oval(head, hair, [0.38, 1.14, -0.01], [0.05, 0.11, 0.052], -1.04);

  // Bend each lock around the forehead and taper its lower end.
  const lock = (x: number, y: number, z: number, width: number, length: number, bend: number) => {
    const geometry = ball.clone();
    const vertices = geometry.attributes.position!;
    for (let i = 0; i < vertices.count; i++) {
      const t = vertices.getY(i);
      const taper = 1 + 0.34 * t;
      vertices.setXYZ(
        i,
        vertices.getX(i) * width * taper + bend * t * t,
        t * length,
        vertices.getZ(i) * 0.145 * taper - 0.17 * t * t - 0.095 * t,
      );
    }
    geometry.computeVertexNormals();
    const part = new Mesh(geometry, hair);
    part.position.set(x, y, z);
    part.renderOrder = 24;
    head.add(part);
  };
  lock(-0.31, 0.737, 0.405, 0.18, 0.36, -0.02);
  lock(0.316, 0.73, 0.408, 0.164, 0.36, -0.01);
  lock(-0.035, 0.75, 0.474, 0.262, 0.386, 0.103);
  for (const side of [-1, 1]) {
    lock(side * 0.508, 0.623, 0.302, 0.135, 0.39, side * 0.035);
    oval(head, ear, [side * 0.571, 0.078, -0.006], [0.146, 0.16, 0.1]);
    oval(chest, collar, [side * 0.139, 0.119, 0.016], [0.116, 0.097, 0.211], side * 0.26).rotation.x = 0.27;
  }
};

const addGlasses = (root: Mesh) => {
  const head = root.getObjectByName("headBone");
  if (!head) return;

  const glasses = new Group();
  glasses.name = "avatar-glasses";
  glasses.position.set(0.015, 0.156, 0.51);
  head.add(glasses);

  const frame = detailMaterial(0x20212a, 1);
  const lens = detailMaterial(0x92cee8, 0.1);
  const rim = new TorusGeometry(0.185, 0.01, 12, 64);
  const glass = new CircleGeometry(0.18, 48);
  const bridge = new Mesh(new CylinderGeometry(0.009, 0.009, 0.055, 8), frame);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.03, 0.038);
  glasses.add(bridge);

  for (const side of [-1, 1]) {
    const eye = new Group();
    eye.position.x = side * 0.205;
    eye.scale.y = 0.9;
    eye.rotation.y = side * 0.21;
    eye.add(new Mesh(rim, frame), new Mesh(glass, lens));
    const path = new CatmullRomCurve3([
      new Vector3(side * 0.385, 0.025, -0.038),
      new Vector3(side * 0.51, 0.025, -0.09),
      new Vector3(side * 0.59, 0, -0.48),
      new Vector3(side * 0.59, -0.08, -0.64),
    ]);
    glasses.add(eye, new Mesh(new TubeGeometry(path, 16, 0.01, 8), frame));
  }
  glasses.traverse((part) => {
    if (part instanceof Mesh) part.renderOrder = part.material === lens ? 27 : 26;
  });
};

const setupMesh = () => {
  if (mesh) return;
  const resource = resources.items["avatar-model"];
  if (!resource?.scene) {
    console.error("[avatar] avatar-model missing from resources");
    return;
  }

  // Prefer full scene clone so skinned meshes keep skeleton hierarchy.
  // Fallback to first child (armature) for older export layouts.
  const sourceRoot = resource.scene.children[0] ?? resource.scene;
  const cloned = cloneSkeleton(sourceRoot);
  mesh = cloned as Mesh;

  mesh.frustumCulled = false;

  // Use the exported bind pose, independent of the current animation frame.
  for (const name of ["gray", "black"]) {
    const clothing = mesh.getObjectByName(name);
    if (!(clothing instanceof SkinnedMesh)) continue;
    const rig = clothing.skeleton;
    const inverse = rig.boneInverses[rig.bones.findIndex((b) => b.name === "spine2Bone")];
    if (!inverse) continue;
    const local = inverse.clone().multiply(clothing.bindMatrix);
    clothing.geometry.setAttribute("garment", clothing.geometry.attributes.position!.clone().applyMatrix4(local));
  }
  mesh.traverse((child) => {
    if (child instanceof Mesh) {
      const mat = getMaterial(child.name);
      if (!mat) {
        // Still keep mesh visible with a simple fallback if name is unexpected
        console.warn("[avatar] no material for mesh:", child.name);
        return;
      }
      child.material = mat;
      child.frustumCulled = false;
      child.renderOrder = child.name === "face" ? 25 : 24;

      const hasMatcap = assignMatcap(child);
      if (hasMatcap) {
        child.onBeforeRender = () => {
          const material = child.material as ShaderMaterial | undefined;
          if (material?.uniforms?.uMatcap) {
            material.uniforms.uMatcap.value = child.userData.matcap;
          }
        };
      }
    }
  });

  const brain = mesh.getObjectByName("brain") as Mesh;
  if (brain) {
    mesh.remove(brain);
  }
  addDetails(mesh);
  addGlasses(mesh);
  avatarHologram.attachDetails(mesh);

  mesh.rotation.z = 0;
  mesh.visible = true;
  transform.visible = true;

  transform.add(mesh);

  rightHandBone = mesh.getObjectByName("bone-right-hand") as Bone;

  scene.instance.add(transform);
  console.log("[avatar] mesh ready", {
    name: mesh.name,
    children: mesh.children.length,
    position: transform.position.toArray(),
  });
};

const tick = () => {
  animations.update();

  const isContact = sceneWeights.contact > 0.001;

  if (isContact) {
    transform.position.copy(contactPosition);
    transform.rotation.copy(contactRotation);
    uniforms.uProgress.value = 0;
    uniforms.uAmbientStrength.value = 0;
    transform.visible = true;
    return;
  }

  transform.position.copy(waypointsPosition);
  transform.rotation.copy(waypointsRotation);

  //uniforms.uProgress.value = sceneWeightsInOut.about.in * 1.1 - 0.1;
  uniforms.uProgress.value = aboutProgress.value * 1.1 - 0.1;
  uniforms.uAmbientStrength.value = sceneWeightsInOut.about.in;

  if (!mesh) return;
  if (uniforms.uProgress.value > 0.999 && sceneWeights.contact > 0.99) {
    mesh.visible = false;
  } else {
    mesh.visible = true;
  }
};

const destroy = () => {
  //mesh = null;
  //transform.clear();
  face.destroy();
  gsap.ticker.remove(tick);
};

export const avatar = {
  init,
  destroy,
  getMesh: () => mesh,
  getRightHandBone: () => rightHandBone,
  tIdleIntensity,
  waypointsPosition,
  waypointsRotation,
  uniforms,
  transform,
};
