import { resources } from "../../../utils/resources";
import {
  Mesh,
  Vector3,
  Euler,
  Group,
  ShaderMaterial,
  LinearSRGBColorSpace,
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
//import { avatarHologram } from "./hologram";

import type { Material, Bone, Texture } from "three";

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

const glassesMaterial = (color: number, opacity: number) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: opacity === 1,
    uniforms: { ...uniforms, tint: { value: new Color(color) }, opacity: { value: opacity } },
    vertexShader: `${progressVertex}
    void main() {
      vModelProgress = getModelProgress(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
    fragmentShader: `${progressFragment}
    uniform vec3 tint;
    uniform float opacity;
    void main() {
      gl_FragColor = vec4(tint, opacity * getProgress());
      #include <colorspace_fragment>
    }`,
  });

const addGlasses = (root: Mesh) => {
  const head = root.getObjectByName("headBone");
  if (!head) return;

  const glasses = new Group();
  glasses.name = "avatar-glasses";
  glasses.position.set(0.015, 0.195, 0.51);
  head.add(glasses);

  const frame = glassesMaterial(0x20212a, 1);
  const lens = glassesMaterial(0x92cee8, 0.1);
  const rim = new TorusGeometry(0.185, 0.016, 8, 48);
  const glass = new CircleGeometry(0.18, 48);
  const bridge = new Mesh(new CylinderGeometry(0.014, 0.014, 0.055, 8), frame);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.03, 0.038);
  glasses.add(bridge);

  for (const side of [-1, 1]) {
    const eye = new Group();
    eye.position.x = side * 0.205;
    eye.rotation.y = side * 0.21;
    eye.add(new Mesh(rim, frame), new Mesh(glass, lens));
    const path = new CatmullRomCurve3([
      new Vector3(side * 0.385, 0.025, -0.038),
      new Vector3(side * 0.51, 0.025, -0.09),
      new Vector3(side * 0.59, 0, -0.48),
      new Vector3(side * 0.59, -0.08, -0.64),
    ]);
    glasses.add(eye, new Mesh(new TubeGeometry(path, 16, 0.014, 8), frame));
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
  addGlasses(mesh);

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
