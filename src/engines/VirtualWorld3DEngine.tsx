import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  VirtualWorldActionSpec,
  VirtualWorldCharacterSpec,
  VirtualWorldEnv,
  VirtualWorldObjectSpec,
} from '../types';
import { getLabSceneConfig } from './LabSceneRegistry';
import { buildPresetEnvironment3D, type InteractivePropHandle } from './lab3DSceneBuilders';

export interface VirtualWorldInteractionEvent {
  kind: 'lamp' | 'book' | 'door' | 'custom';
  actionId?: string;
  phase: 'start' | 'done';
  active: boolean;
  state: boolean;
  commandEn: string;
  resultEn: string;
}

export interface VirtualWorldClickEvent {
  kind: 'object' | 'character' | 'prop';
  id?: string;
  label: string;
  objectSpec?: VirtualWorldObjectSpec;
  characterSpec?: VirtualWorldCharacterSpec;
  toggledState?: { lampOn?: boolean; doorOpen?: boolean; bookPicked?: boolean; customActionId?: string };
}

export interface VirtualWorld3DHandle {
  resetScene: () => void;
  toggleAutoRotate: () => boolean;
  zoomIn: () => void;
  zoomOut: () => void;
  togglePanMode: () => boolean;
  nudgeMovable: (dx: number, dz: number) => void;
  placeBallOnTable: () => void;
  placeBallUnderTable: () => void;
  toggleLamp: () => boolean;
  toggleDoor: () => boolean;
  toggleBook: () => boolean;
  triggerCustomAction: (action: VirtualWorldActionSpec) => void;
  focusOnObject: (objectId: string) => void;
  getStateSnapshot: () => {
    ballPos: { x: number; y: number; z: number };
    avatarPos: { x: number; y: number; z: number };
    lampOn: boolean;
    doorOpen: boolean;
    bookPicked: boolean;
  };
}

interface VirtualWorld3DEngineProps {
  env: VirtualWorldEnv;
  targetPosition?: { x: number; y: number; z: number };
  focusMovable: 'ball' | 'avatar';
  graphicsQuality?: 'auto' | 'low' | 'standard' | 'high';
  initialLampOn?: boolean;
  initialDoorOpen?: boolean;
  initialBookPicked?: boolean;
  onSceneClick?: (ev: VirtualWorldClickEvent) => void;
  onInteractionUpdate?: (ev: VirtualWorldInteractionEvent) => void;
  onPositionChanged?: (snapshot: {
    ballPos: { x: number; y: number; z: number };
    avatarPos: { x: number; y: number; z: number };
    lampOn: boolean;
    doorOpen: boolean;
    bookPicked: boolean;
  }) => void;
}

interface AnimatedRig {
  group: THREE.Group;
  spec: VirtualWorldCharacterSpec;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  rightHandSocket: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  baseY: number;
  walkPulse: number;
}

interface FloorLampRig {
  group: THREE.Group;
  pointLight: THREE.PointLight;
  spotLight: THREE.SpotLight;
  spotTarget: THREE.Object3D;
  bulbMat: THREE.MeshStandardMaterial;
  shadeMat: THREE.MeshStandardMaterial;
  glowSpriteMat: THREE.SpriteMaterial;
  spillConeMat: THREE.MeshBasicMaterial;
  floorPoolMat: THREE.MeshBasicMaterial;
  highlightMat: THREE.MeshBasicMaterial;
  bulbLocalY: number;
}

interface BookshelfRig {
  group: THREE.Group;
  pickableBook: THREE.Group;
  bookHighlightMat: THREE.MeshBasicMaterial;
  slotHighlightMat: THREE.LineBasicMaterial;
  slotFillMat: THREE.MeshBasicMaterial;
  slotLocalPos: THREE.Vector3;
  slotLocalRot: THREE.Euler;
}

// Reusable scratch math objects (zero per-frame GC in render loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _cWarm = new THREE.Color('#FFF6E3');
const _cCool = new THREE.Color('#94A7C4');
const _cKeyWarm = new THREE.Color('#FFE8C4');
const _cKeyCool = new THREE.Color('#C8D6E8');
const _cBulbOn = new THREE.Color('#FFFBEB');
const _cBulbOff = new THREE.Color('#64748B');
const _cShadeOn = new THREE.Color('#FEF3C7');
const _cShadeOff = new THREE.Color('#CBD5E1');
const _cWinOn = new THREE.Color('#BAE6FD');
const _cWinOff = new THREE.Color('#64748B');
const _cBgOn = new THREE.Color('#FFF4E4');
const _cBgOff = new THREE.Color('#273142');
const _cTmp = new THREE.Color();

const BOOK_HELD_LOCAL_POS = new THREE.Vector3(0.03, -0.02, 0.085);
const BOOK_HELD_LOCAL_EULER = new THREE.Euler(Math.PI * 0.42, 0.14, 0.06);

function smoothstep(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

function createRadialGlowTexture(innerRgba: string, midRgba: string, outerRgba: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.38, midRgba);
    grad.addColorStop(1, outerRgba);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLightSpillConeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(255, 244, 204, 0.85)');
    grad.addColorStop(0.35, 'rgba(255, 214, 122, 0.42)');
    grad.addColorStop(0.75, 'rgba(251, 191, 36, 0.14)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Detect software WebGL (SwiftShader / llvmpipe) to cap pixelRatio & pace frames smoothly */
function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Softpipe|Microsoft Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

/** Tag every child mesh in a group so raycasting resolves cleanly to its semantic metadata */
function tagInteractiveGroup(group: THREE.Object3D, data: Record<string, unknown>) {
  group.userData = { ...group.userData, ...data };
}

/** Articulated 3D Humanoid Character with expressive face, hair, clothes, shoes, and procedural animations */
function buildHumanoidCharacter3D(spec: VirtualWorldCharacterSpec): AnimatedRig {
  const group = new THREE.Group();
  group.name = spec.name;
  tagInteractiveGroup(group, {
    clickKind: 'character',
    characterId: spec.id,
    label: spec.name,
  });

  const skinMat = new THREE.MeshStandardMaterial({ color: spec.skinColor || '#F2C9A8', roughness: 0.62 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: spec.shirtColor || '#2563EB', roughness: 0.56 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: spec.pantsColor || '#1E293B', roughness: 0.68 });
  const hairMat = new THREE.MeshStandardMaterial({ color: spec.hairColor || '#2B1F19', roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.35 });
  const darkEyeMat = new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.15 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: '#B45348', roughness: 0.5 });
  const collarMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.6 });

  const isSeated = spec.animation === 'sitting' || spec.animation === 'reading' || spec.animation === 'holding';
  const isFemale =
    spec.role === 'mother' || spec.role === 'student-girl' || spec.role === 'grandmother';

  // Left & Right articulated legs
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.11, 0.56, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.11, 0.56, 0);

  [leftLegPivot, rightLegPivot].forEach((pivot) => {
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.48, 12), pantsMat);
    legMesh.position.set(0, -0.24, 0);
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.24), shoeMat);
    shoe.position.set(0, -0.5, 0.05);
    shoe.castShadow = true;
    pivot.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.025, 0.25), whiteMat);
    sole.position.set(0, -0.54, 0.05);
    pivot.add(sole);
    group.add(pivot);
  });

  // Pelvis / Skirt hint
  const hips = new THREE.Mesh(
    isFemale ? new THREE.CylinderGeometry(0.18, 0.25, 0.22, 14) : new THREE.BoxGeometry(0.36, 0.16, 0.22),
    pantsMat,
  );
  hips.position.set(0, 0.6, 0);
  hips.castShadow = true;
  group.add(hips);

  // Upper torso + shirt collar
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.34, 8, 14), shirtMat);
  torso.position.set(0, 0.92, 0);
  torso.scale.set(1.05, 1, 0.78);
  torso.castShadow = true;
  group.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 16), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.18, 0.01);
  group.add(collar);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.12, 10), skinMat);
  neck.position.set(0, 1.24, 0);
  group.add(neck);

  // Articulated Head Group (eyes, pupils, eyebrows, nose, smile, hair)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.43, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 18), skinMat);
  head.scale.set(0.96, 1.04, 0.95);
  head.castShadow = true;
  headGroup.add(head);

  // Ears
  [-0.2, 0.2].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), skinMat);
    ear.position.set(ex, -0.01, 0);
    headGroup.add(ear);
  });

  // Hair cap + sculpted hair volume
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.224, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  hairTop.position.set(0, 0.03, -0.015);
  headGroup.add(hairTop);

  if (isFemale) {
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.16), hairMat);
    hairBack.position.set(0, -0.06, -0.14);
    headGroup.add(hairBack);

    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), hairMat);
    bun.position.set(0, 0.06, -0.22);
    headGroup.add(bun);
  } else {
    const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.09), hairMat);
    fringe.position.set(0, 0.14, 0.14);
    fringe.rotation.x = 0.25;
    headGroup.add(fringe);
  }

  // Eyes (sclera + iris + sparkle) & eyebrows
  [-0.072, 0.072].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), whiteMat);
    sclera.position.set(ex, 0.02, 0.182);
    sclera.scale.set(1, 1, 0.6);
    headGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), darkEyeMat);
    pupil.position.set(ex, 0.02, 0.198);
    headGroup.add(pupil);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), hairMat);
    brow.position.set(ex, 0.072, 0.192);
    headGroup.add(brow);
  });

  // Subtle nose & warm smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), skinMat);
  nose.position.set(0, -0.02, 0.205);
  headGroup.add(nose);

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 8, 16, Math.PI), mouthMat);
  smile.position.set(0, -0.062, 0.188);
  smile.rotation.z = Math.PI;
  headGroup.add(smile);

  group.add(headGroup);

  // Articulated Left & Right Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.24, 1.09, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.24, 1.09, 0);

  const rightHandSocket = new THREE.Group();
  rightHandSocket.name = 'rightHandSocket';
  rightHandSocket.position.set(0, -0.47, 0.075);

  [leftArmPivot, rightArmPivot].forEach((pivot, idx) => {
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.24, 6, 10), shirtMat);
    sleeve.position.set(0, -0.15, 0);
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.2, 10), skinMat);
    forearm.position.set(0, -0.34, 0);
    pivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), skinMat);
    hand.position.set(0, -0.45, 0);
    pivot.add(hand);

    if (idx === 1) {
      pivot.add(rightHandSocket);
    }

    pivot.rotation.z = idx === 0 ? 0.14 : -0.14;
    group.add(pivot);
  });

  // Role-specific held props
  if (spec.animation === 'reading') {
    const openBook = new THREE.Group();
    const coverMat = new THREE.MeshStandardMaterial({ color: '#1D4ED8', roughness: 0.55 });
    const pageMat = new THREE.MeshStandardMaterial({ color: '#FEFCE8', roughness: 0.75 });
    const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.26), pageMat);
    leftPage.position.set(-0.1, 0.01, 0);
    leftPage.rotation.z = -0.22;
    openBook.add(leftPage);
    const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.26), pageMat);
    rightPage.position.set(0.1, 0.01, 0);
    rightPage.rotation.z = 0.22;
    openBook.add(rightPage);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.016, 0.28), coverMat);
    spine.position.set(0, -0.015, 0);
    openBook.add(spine);
    openBook.position.set(0, 0.85, 0.42);
    openBook.rotation.x = 0.35;
    group.add(openBook);

    leftArmPivot.rotation.x = -0.95;
    leftArmPivot.rotation.z = -0.22;
    rightArmPivot.rotation.x = -0.95;
    rightArmPivot.rotation.z = 0.22;
  } else if (spec.animation === 'holding') {
    const cupGroup = new THREE.Group();
    const cupMat = new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.3 });
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.02, 14), whiteMat);
    cupGroup.add(saucer);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.09, 14), cupMat);
    cup.position.y = 0.055;
    cupGroup.add(cup);
    cupGroup.position.set(0, -0.45, 0.06);
    rightArmPivot.add(cupGroup);
    rightArmPivot.rotation.x = -1.0;
    leftArmPivot.rotation.x = -0.35;
  }

  // Seated posture adjustment
  if (isSeated) {
    leftLegPivot.rotation.x = -Math.PI * 0.44;
    rightLegPivot.rotation.x = -Math.PI * 0.44;
  }

  // Ground indicator ring for interactive character feedback
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.39, 24),
    new THREE.MeshBasicMaterial({ color: '#38BDF8', side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.025;
  group.add(ring);

  const scale = spec.scale || 1;
  group.scale.setScalar(scale);

  // Ground cleanly: if sitting on sofa vs floor rug
  const baseY =
    spec.animation === 'reading' || spec.animation === 'holding'
      ? 0.06
      : spec.animation === 'sitting'
        ? -0.22
        : 0;
  group.position.set(spec.position3D.x, baseY, spec.position3D.z);
  group.rotation.y = spec.rotationY || 0;

  return {
    group,
    spec,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    rightHandSocket,
    leftLegPivot,
    rightLegPivot,
    baseY,
    walkPulse: 0,
  };
}

/** Composite Wooden Table (7 parts, grounded at y = 0) */
function buildCoffeeTable(id: string, nameEn: string, accentHex: string): THREE.Group {
  const group = new THREE.Group();
  group.name = nameEn;
  tagInteractiveGroup(group, { clickKind: 'object', objectId: id, label: nameEn });

  const woodMat = new THREE.MeshStandardMaterial({ color: '#A16236', roughness: 0.56, metalness: 0.04 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#6E3F1E', roughness: 0.68 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.11, 1.2), woodMat);
  top.position.set(0, 0.68, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 0.96), darkWoodMat);
  lowerShelf.position.set(0, 0.24, 0);
  group.add(lowerShelf);

  const legGeo = new THREE.CylinderGeometry(0.05, 0.038, 0.66, 12);
  const legOffsets: Array<[number, number]> = [
    [-0.86, -0.46],
    [0.86, -0.46],
    [-0.86, 0.46],
    [0.86, 0.46],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, darkWoodMat);
    leg.position.set(lx, 0.33, lz);
    leg.castShadow = true;
    group.add(leg);
  });

  // Ceramic teapot + 2 cups on tray
  const tray = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.03, 0.48),
    new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.55 }),
  );
  tray.position.set(-0.2, 0.75, 0);
  group.add(tray);

  const potMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.25, metalness: 0.08 });
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), potMat);
  teapot.position.set(-0.34, 0.87, 0);
  teapot.castShadow = true;
  group.add(teapot);

  const potLid = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35 }));
  potLid.position.set(-0.34, 1.02, 0);
  group.add(potLid);

  [-0.02, 0.14].forEach((cx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.09, 12), potMat);
    cup.position.set(cx, 0.81, 0.08);
    group.add(cup);
  });

  return group;
}

/** Cozy 3-Seat Family Sofa (10 parts) */
function buildFamilySofa(id: string, accentHex: string): THREE.Group {
  const g = new THREE.Group();
  g.name = 'family sofa';
  tagInteractiveGroup(g, { clickKind: 'object', objectId: id, label: 'family sofa' });

  const fabricMat = new THREE.MeshStandardMaterial({ color: accentHex || '#C25934', roughness: 0.82 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#D97757', roughness: 0.85 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: '#FEF3C7', roughness: 0.78 });
  const woodLegMat = new THREE.MeshStandardMaterial({ color: '#5C3415', roughness: 0.65 });

  // Base deck
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 1.06), fabricMat);
  base.position.set(0, 0.32, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Backrest
  const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.82, 0.24), fabricMat);
  back.position.set(0, 0.82, -0.42);
  back.castShadow = true;
  g.add(back);

  // 2 Armrests
  [-1.52, 1.52].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 1.06), fabricMat);
    arm.position.set(ax, 0.56, 0);
    arm.castShadow = true;
    g.add(arm);
  });

  // 3 Seat Cushions
  [-0.95, 0, 0.95].forEach((cx) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.86), cushionMat);
    seat.position.set(cx, 0.53, 0.08);
    seat.castShadow = true;
    g.add(seat);
  });

  // 2 Throw Pillows
  [-1.18, 1.18].forEach((px, i) => {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.14), pillowMat);
    pillow.position.set(px, 0.78, -0.2);
    pillow.rotation.z = i === 0 ? 0.18 : -0.18;
    pillow.rotation.y = i === 0 ? 0.25 : -0.25;
    g.add(pillow);
  });

  // 4 Wooden Feet
  [
    [-1.4, -0.4],
    [1.4, -0.4],
    [-1.4, 0.4],
    [1.4, 0.4],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.18, 10), woodLegMat);
    leg.position.set(lx, 0.09, lz);
    g.add(leg);
  });

  return g;
}

/** Stocked Tall Wooden Bookshelf with composite interactive storybook & clear open target slot */
function buildStockedBookshelf(id: string): BookshelfRig {
  const shelf = new THREE.Group();
  shelf.name = 'bookshelf';
  tagInteractiveGroup(shelf, { clickKind: 'object', objectId: id, label: 'bookshelf' });

  const woodMat = new THREE.MeshStandardMaterial({ color: '#7C4A26', roughness: 0.68 });
  const backMat = new THREE.MeshStandardMaterial({ color: '#5A341A', roughness: 0.78 });

  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.35, 0.06), backMat);
  backPanel.position.set(0, 1.18, -0.2);
  backPanel.castShadow = true;
  backPanel.receiveShadow = true;
  shelf.add(backPanel);

  [-0.86, 0.86].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 0.48), woodMat);
    side.position.set(sx, 1.18, 0);
    side.castShadow = true;
    side.receiveShadow = true;
    shelf.add(side);
  });

  const plankHeights = [0.1, 0.68, 1.24, 1.8, 2.32];
  plankHeights.forEach((py) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.07, 0.48), woodMat);
    plank.position.set(0, py, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    shelf.add(plank);
  });

  const bookColors = ['#DC2626', '#0D9488', '#D97706', '#7C3AED', '#16A34A', '#EA580C', '#0284C7', '#BE123C'];
  const slotRowY = 1.275; // Top surface of plank at y = 1.24 (thickness 0.07 -> top = 1.275)
  const interactiveBookH = 0.36;
  const interactiveBookW = 0.085;
  const interactiveBookD = 0.27;
  const slotLocalPos = new THREE.Vector3(0.32, slotRowY + interactiveBookH / 2, 0.04);
  const slotLocalRot = new THREE.Euler(0, 0, 0);

  [0.715, slotRowY, 1.835].forEach((rowY, rowIdx) => {
    for (let i = 0; i < 6; i++) {
      // Leave a clean dedicated slot on middle shelf (rowIdx === 1, i === 4) for the interactive storybook
      if (rowIdx === 1 && i === 4) continue;
      const h = 0.33 + ((i + rowIdx) % 3) * 0.045;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, h, 0.27),
        new THREE.MeshStandardMaterial({ color: bookColors[(i + rowIdx * 2) % bookColors.length], roughness: 0.54 }),
      );
      b.position.set(-0.62 + i * 0.235, rowY + h / 2, 0.04);
      b.castShadow = true;
      b.receiveShadow = true;
      shelf.add(b);
    }
  });

  // Composite Hero Interactive Storybook (Hardcover + Cream Pages + Gold Spine Bands + Ribbon + Highlight Shell)
  const pickableBook = new THREE.Group();
  pickableBook.name = 'English storybook';
  tagInteractiveGroup(pickableBook, { clickKind: 'object', objectId: id, label: 'storybook' });

  const coverMat = new THREE.MeshStandardMaterial({ color: '#1D4ED8', roughness: 0.42, metalness: 0.08 });
  const pagesMat = new THREE.MeshStandardMaterial({ color: '#FEF9C3', roughness: 0.8 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#F59E0B', roughness: 0.3, metalness: 0.55 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.55 });

  // Page block
  const pages = new THREE.Mesh(
    new THREE.BoxGeometry(interactiveBookW - 0.02, interactiveBookH - 0.02, interactiveBookD - 0.018),
    pagesMat,
  );
  pages.position.set(0, 0, -0.004);
  pages.castShadow = true;
  pickableBook.add(pages);

  // Left & Right Hardcovers
  [-1, 1].forEach((side) => {
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, interactiveBookH, interactiveBookD),
      coverMat,
    );
    cover.position.set(side * (interactiveBookW / 2 - 0.007), 0, 0);
    cover.castShadow = true;
    pickableBook.add(cover);
  });

  // Front Spine (facing +Z when placed upright on shelf)
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(interactiveBookW, interactiveBookH, 0.018),
    coverMat,
  );
  spine.position.set(0, 0, interactiveBookD / 2 - 0.008);
  spine.castShadow = true;
  pickableBook.add(spine);

  // Gold decorative bands on spine & cover emblem so orientation is unmistakably readable
  [-0.1, 0.09].forEach((by) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(interactiveBookW + 0.006, 0.026, 0.022), goldMat);
    band.position.set(0, by, interactiveBookD / 2 - 0.006);
    pickableBook.add(band);
  });

  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.06, 0.028), ribbonMat);
  ribbon.position.set(0, interactiveBookH / 2 + 0.015, 0.02);
  pickableBook.add(ribbon);

  // Subtle highlight glow shell around the book (fades in during active interaction, off when idle)
  const bookHighlightMat = new THREE.MeshBasicMaterial({
    color: '#FDE047',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
  const bookHighlightMesh = new THREE.Mesh(
    new THREE.BoxGeometry(interactiveBookW + 0.045, interactiveBookH + 0.045, interactiveBookD + 0.045),
    bookHighlightMat,
  );
  bookHighlightMesh.renderOrder = 3;
  pickableBook.add(bookHighlightMesh);

  pickableBook.position.copy(slotLocalPos);
  pickableBook.rotation.copy(slotLocalRot);
  shelf.add(pickableBook);

  // Subtle Bookshelf Target Slot Outline (visible ONLY during book placement/pickup)
  const slotBoxGeo = new THREE.BoxGeometry(interactiveBookW + 0.04, interactiveBookH + 0.02, interactiveBookD + 0.03);
  const slotEdges = new THREE.EdgesGeometry(slotBoxGeo);
  const slotHighlightMat = new THREE.LineBasicMaterial({
    color: '#FACC15',
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const slotOutline = new THREE.LineSegments(slotEdges, slotHighlightMat);
  slotOutline.position.copy(slotLocalPos);
  slotOutline.renderOrder = 4;
  shelf.add(slotOutline);

  const slotFillMat = new THREE.MeshBasicMaterial({
    color: '#FDE047',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const slotFill = new THREE.Mesh(slotBoxGeo, slotFillMat);
  slotFill.position.copy(slotLocalPos);
  slotFill.renderOrder = 3;
  shelf.add(slotFill);

  return {
    group: shelf,
    pickableBook,
    bookHighlightMat,
    slotHighlightMat,
    slotFillMat,
    slotLocalPos,
    slotLocalRot,
  };
}

/** Television & Media Console */
function buildTVConsole(id: string): THREE.Group {
  const g = new THREE.Group();
  g.name = 'television';
  tagInteractiveGroup(g, { clickKind: 'object', objectId: id, label: 'television' });

  const cabinetMat = new THREE.MeshStandardMaterial({ color: '#6E3F1E', roughness: 0.6 });
  const screenBezelMat = new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.35, metalness: 0.4 });
  const screenGlowMat = new THREE.MeshStandardMaterial({
    color: '#1E3A8A',
    emissive: '#1D4ED8',
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 0.52), cabinetMat);
  cabinet.position.set(0, 0.31, 0);
  cabinet.castShadow = true;
  g.add(cabinet);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.22), screenBezelMat);
  stand.position.set(0, 0.69, 0);
  g.add(stand);

  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.88, 0.08), screenBezelMat);
  tvFrame.position.set(0, 1.18, 0);
  tvFrame.castShadow = true;
  g.add(tvFrame);

  const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.78, 0.09), screenGlowMat);
  tvScreen.position.set(0, 1.18, 0.01);
  g.add(tvScreen);

  return g;
}

/** Interactive Floor Lamp with real bulb glow, PointLight + SpotLight spill, warm floor pool & highlight ring */
function buildInteractiveFloorLamp(id: string, isOutdoor: boolean): FloorLampRig {
  const g = new THREE.Group();
  g.name = isOutdoor ? 'street lamp' : 'floor lamp';
  tagInteractiveGroup(g, { clickKind: 'object', objectId: id, label: g.name });

  const brassMat = new THREE.MeshStandardMaterial({
    color: isOutdoor ? '#334155' : '#B45309',
    metalness: 0.62,
    roughness: 0.28,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.29, 0.09, 20), brassMat);
  base.position.y = 0.045;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.12, 16), brassMat);
  collar.position.y = 0.14;
  g.add(collar);

  const poleH = isOutdoor ? 2.4 : 1.76;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, poleH, 14), brassMat);
  pole.position.y = poleH / 2 + 0.08;
  pole.castShadow = true;
  g.add(pole);

  const bulbLocalY = poleH + 0.04;

  // Pull-chain switch bead
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 8), brassMat);
  chain.position.set(0.11, bulbLocalY - 0.14, 0.04);
  g.add(chain);
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), brassMat);
  bead.position.set(0.11, bulbLocalY - 0.26, 0.04);
  g.add(bead);

  // Real Visible Light Bulb inside shade
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#FFFBEB',
    emissive: '#FDE047',
    emissiveIntensity: 4.2,
    roughness: 0.18,
    metalness: 0.05,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 16), bulbMat);
  bulb.position.y = bulbLocalY;
  g.add(bulb);

  // Warm Linen Lampshade (emissive glow when ON, muted off-white when OFF)
  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#FEF3C7',
    emissive: '#F59E0B',
    emissiveIntensity: 1.35,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });

  const shade = new THREE.Mesh(
    isOutdoor ? new THREE.SphereGeometry(0.24, 18, 16) : new THREE.CylinderGeometry(0.19, 0.36, 0.42, 24, 1, true),
    shadeMat,
  );
  shade.position.y = bulbLocalY + 0.05;
  shade.castShadow = false;
  g.add(shade);

  // Brass finial cap
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), brassMat);
  finial.position.y = bulbLocalY + 0.3;
  g.add(finial);

  // Light Glow Halo Sprite (Additive corona around bulb & shade)
  const glowTex = createRadialGlowTexture(
    'rgba(255, 251, 224, 0.95)',
    'rgba(253, 211, 105, 0.48)',
    'rgba(245, 158, 11, 0.0)',
  );
  const glowSpriteMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowSprite = new THREE.Sprite(glowSpriteMat);
  glowSprite.position.set(0, bulbLocalY + 0.03, 0);
  glowSprite.scale.set(1.85, 1.85, 1);
  glowSprite.renderOrder = 5;
  g.add(glowSprite);

  // Soft Volumetric Light Spill Cone descending from lampshade to floor
  const spillTex = createLightSpillConeTexture();
  const spillConeMat = new THREE.MeshBasicMaterial({
    map: spillTex,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const spillCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 1.48, poleH - 0.08, 24, 1, true),
    spillConeMat,
  );
  spillCone.position.set(0, (poleH - 0.08) / 2 + 0.04, 0);
  spillCone.renderOrder = 4;
  g.add(spillCone);

  // Warm Floor Light Pool (offset slightly above rug y=0.034 so zero Z-fighting)
  const poolTex = createRadialGlowTexture(
    'rgba(255, 226, 148, 0.85)',
    'rgba(251, 191, 36, 0.34)',
    'rgba(245, 158, 11, 0.0)',
  );
  const floorPoolMat = new THREE.MeshBasicMaterial({
    map: poolTex,
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const floorPool = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), floorPoolMat);
  floorPool.rotation.x = -Math.PI / 2;
  floorPool.position.set(0.35, 0.038, 0.25);
  floorPool.renderOrder = 2;
  g.add(floorPool);

  // Subtle Interaction Highlight Ring (turns on gently during lamp toggle, fades out on settle)
  const highlightMat = new THREE.MeshBasicMaterial({
    color: '#FDE047',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const highlightBaseRing = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.44, 32), highlightMat);
  highlightBaseRing.rotation.x = -Math.PI / 2;
  highlightBaseRing.position.y = 0.042;
  g.add(highlightBaseRing);

  const highlightShadeRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.018, 10, 32), highlightMat);
  highlightShadeRing.rotation.x = Math.PI / 2;
  highlightShadeRing.position.y = bulbLocalY - 0.16;
  g.add(highlightShadeRing);

  // Real Omnidirectional Warm Bulb Light (illuminates left wall, back wall, curtains, sofa, plant, floor)
  const pointLight = new THREE.PointLight('#FFC663', 11.5, 13.0, 1.35);
  pointLight.position.set(0, bulbLocalY, 0);
  g.add(pointLight);

  // Real Downward Warm Spill SpotLight aimed toward floor, rug & sofa edge
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(1.15, 0.1, 0.55);
  g.add(spotTarget);

  const spotLight = new THREE.SpotLight('#FFD480', 14.0, 11.5, Math.PI * 0.46, 0.78, 1.2);
  spotLight.position.set(0, bulbLocalY - 0.04, 0);
  spotLight.target = spotTarget;
  g.add(spotLight);

  return {
    group: g,
    pointLight,
    spotLight,
    spotTarget,
    bulbMat,
    shadeMat,
    glowSpriteMat,
    spillConeMat,
    floorPoolMat,
    highlightMat,
    bulbLocalY,
  };
}

/** Interactive Hinged Wooden Door */
function buildInteractiveDoor(id: string): { group: THREE.Group; doorPivot: THREE.Group } {
  const g = new THREE.Group();
  g.name = 'living room door';
  tagInteractiveGroup(g, { clickKind: 'object', objectId: id, label: 'living room door' });

  const frameMat = new THREE.MeshStandardMaterial({ color: '#5C3415', roughness: 0.65 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.55 });
  const knobMat = new THREE.MeshStandardMaterial({ color: '#F59E0B', metalness: 0.75, roughness: 0.25 });

  // Outer Door Frame
  [-0.56, 0.56].forEach((fx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.28, 0.16), frameMat);
    jamb.position.set(fx, 1.14, 0);
    g.add(jamb);
  });
  const header = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.1, 0.16), frameMat);
  header.position.set(0, 2.28, 0);
  g.add(header);

  // Hinged Pivot on left edge
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.5, 0, 0);

  const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.18, 0.08), leafMat);
  leaf.position.set(0.5, 1.09, 0);
  leaf.castShadow = true;
  doorPivot.add(leaf);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), knobMat);
  knob.position.set(0.86, 1.02, 0.07);
  doorPivot.add(knob);

  g.add(doorPivot);
  return { group: g, doorPivot };
}

/** Potted Indoor Plant */
function buildIndoorPlant(scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.name = 'indoor plant';
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.16, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.75 }),
  );
  pot.position.y = 0.17;
  pot.castShadow = true;
  g.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.65 });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), leafMat);
    leaf.scale.set(0.7, 1.45, 0.5);
    leaf.position.set(Math.cos(angle) * 0.16, 0.52 + (i % 2) * 0.14, Math.sin(angle) * 0.16);
    leaf.rotation.z = Math.cos(angle) * 0.35;
    leaf.castShadow = true;
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  return g;
}


/** Interactive Movable Object (Toy Ball / Eco Module) */
function buildMovableItem(isFutureCity: boolean, id: string, nameEn: string): THREE.Group {
  const g = new THREE.Group();
  g.name = nameEn || (isFutureCity ? 'smart eco module' : 'toy ball');
  tagInteractiveGroup(g, { clickKind: 'object', objectId: id, label: g.name });

  if (isFutureCity) {
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.38, 6),
      new THREE.MeshStandardMaterial({ color: '#0D9488', roughness: 0.3, metalness: 0.4 }),
    );
    core.position.y = 0.19;
    core.castShadow = true;
    g.add(core);
  } else {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 22, 20),
      new THREE.MeshStandardMaterial({ color: '#2563EB', roughness: 0.32, metalness: 0.08 }),
    );
    sphere.position.y = 0.25;
    sphere.castShadow = true;
    g.add(sphere);

    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.245, 0.022, 8, 24),
      new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.38 }),
    );
    stripe.position.y = 0.25;
    g.add(stripe);
  }

  return g;
}

export const VirtualWorld3DEngine = React.forwardRef<VirtualWorld3DHandle, VirtualWorld3DEngineProps>(
  (
    {
      env,
      targetPosition,
      focusMovable,
      graphicsQuality = 'auto',
      initialLampOn = true,
      initialDoorOpen = false,
      initialBookPicked = false,
      onSceneClick,
      onInteractionUpdate,
      onPositionChanged,
    },
    ref,
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [webglUnavailable, setWebglUnavailable] = useState(false);

    // Keep latest callbacks in ref so the persistent WebGL effect never sees stale closures
    const callbacksRef = useRef({
      onSceneClick,
      onInteractionUpdate,
      onPositionChanged,
      focusMovable,
    });
    callbacksRef.current = { onSceneClick, onInteractionUpdate, onPositionChanged, focusMovable };

    const apiRef = useRef<{
      scene: THREE.Scene | null;
      renderer: THREE.WebGLRenderer | null;
      controls: OrbitControls | null;
      camera: THREE.PerspectiveCamera | null;
      ballGroup: THREE.Group | null;
      avatarRig: AnimatedRig | null;
      lampRig: FloorLampRig | null;
      bookshelfRig: BookshelfRig | null;
      doorPivot: THREE.Group | null;
      lampOn: boolean;
      doorOpen: boolean;
      bookPicked: boolean;
      panMode: boolean;
      triggerLampToggle: () => boolean;
      triggerBookToggle: () => boolean;
      triggerDoorToggle: () => boolean;
      triggerCustomAction: (action: VirtualWorldActionSpec) => void;
      focusOnObject: (objectId: string) => void;
      triggerResetScene: () => void;
      cancelCameraFocus: () => void;
      requestRender: () => void;
    }>({
      scene: null,
      renderer: null,
      controls: null,
      camera: null,
      ballGroup: null,
      avatarRig: null,
      lampRig: null,
      bookshelfRig: null,
      doorPivot: null,
      lampOn: initialLampOn,
      doorOpen: initialDoorOpen,
      bookPicked: initialBookPicked,
      panMode: false,
      triggerLampToggle: () => true,
      triggerBookToggle: () => false,
      triggerDoorToggle: () => false,
      triggerCustomAction: () => {},
      focusOnObject: () => {},
      triggerResetScene: () => {},
      cancelCameraFocus: () => {},
      requestRender: () => {},
    });

    const emitSnapshot = () => {
      const b = apiRef.current.ballGroup?.position;
      const a = apiRef.current.avatarRig?.group.position;
      if (b && a && callbacksRef.current.onPositionChanged) {
        callbacksRef.current.onPositionChanged({
          ballPos: { x: Number(b.x.toFixed(2)), y: Number(b.y.toFixed(2)), z: Number(b.z.toFixed(2)) },
          avatarPos: { x: Number(a.x.toFixed(2)), y: Number(a.y.toFixed(2)), z: Number(a.z.toFixed(2)) },
          lampOn: apiRef.current.lampOn,
          doorOpen: apiRef.current.doorOpen,
          bookPicked: apiRef.current.bookPicked,
        });
      }
    };

    useImperativeHandle(ref, () => ({
      resetScene: () => apiRef.current.triggerResetScene(),
      toggleAutoRotate: () => {
        if (!apiRef.current.controls) return false;
        apiRef.current.cancelCameraFocus();
        const next = !apiRef.current.controls.autoRotate;
        apiRef.current.controls.autoRotate = next;
        apiRef.current.requestRender();
        return next;
      },
      zoomIn: () => {
        if (!apiRef.current.camera || !apiRef.current.controls) return;
        apiRef.current.cancelCameraFocus();
        const dir = _v1.subVectors(apiRef.current.controls.target, apiRef.current.camera.position);
        if (dir.length() > 3.0) {
          apiRef.current.camera.position.addScaledVector(dir.normalize(), 0.95);
          apiRef.current.controls.update();
          apiRef.current.requestRender();
        }
      },
      zoomOut: () => {
        if (!apiRef.current.camera || !apiRef.current.controls) return;
        apiRef.current.cancelCameraFocus();
        const dir = _v1.subVectors(apiRef.current.camera.position, apiRef.current.controls.target);
        if (dir.length() < 14.5) {
          apiRef.current.camera.position.addScaledVector(dir.normalize(), 1.0);
          apiRef.current.controls.update();
          apiRef.current.requestRender();
        }
      },
      togglePanMode: () => {
        if (!apiRef.current.controls) return false;
        apiRef.current.panMode = !apiRef.current.panMode;
        apiRef.current.controls.mouseButtons = apiRef.current.panMode
          ? { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }
          : { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
        return apiRef.current.panMode;
      },
      nudgeMovable: (dx: number, dz: number) => {
        apiRef.current.cancelCameraFocus();
        if (callbacksRef.current.focusMovable === 'ball' && apiRef.current.ballGroup) {
          apiRef.current.ballGroup.position.x = THREE.MathUtils.clamp(apiRef.current.ballGroup.position.x + dx, -4.2, 4.2);
          apiRef.current.ballGroup.position.z = THREE.MathUtils.clamp(apiRef.current.ballGroup.position.z + dz, -3.4, 3.4);
        } else if (apiRef.current.avatarRig) {
          const g = apiRef.current.avatarRig.group;
          g.position.x = THREE.MathUtils.clamp(g.position.x + dx, -4.2, 4.2);
          g.position.z = THREE.MathUtils.clamp(g.position.z + dz, -3.4, 3.4);
          if (dx !== 0 || dz !== 0) {
            g.rotation.y = Math.atan2(dx, dz);
            apiRef.current.avatarRig.walkPulse = 1.0;
          }
        }
        emitSnapshot();
        apiRef.current.requestRender();
      },
      placeBallOnTable: () => {
        if (!apiRef.current.ballGroup) return;
        const tableObj = env.interactiveObjects.find((o) => o.id === 'obj-coffee-table');
        const tx = tableObj?.position3D.x ?? 0.3;
        const tz = tableObj?.position3D.z ?? 0.45;
        apiRef.current.ballGroup.position.set(tx + 0.35, 0.74, tz);
        emitSnapshot();
        apiRef.current.requestRender();
      },
      placeBallUnderTable: () => {
        if (!apiRef.current.ballGroup) return;
        const tableObj = env.interactiveObjects.find((o) => o.id === 'obj-coffee-table');
        const tx = tableObj?.position3D.x ?? 0.3;
        const tz = tableObj?.position3D.z ?? 0.45;
        apiRef.current.ballGroup.position.set(tx, 0.0, tz);
        emitSnapshot();
        apiRef.current.requestRender();
      },
      toggleLamp: () => apiRef.current.triggerLampToggle(),
      toggleDoor: () => apiRef.current.triggerDoorToggle(),
      toggleBook: () => apiRef.current.triggerBookToggle(),
      triggerCustomAction: (action: VirtualWorldActionSpec) => apiRef.current.triggerCustomAction(action),
      focusOnObject: (objectId: string) => apiRef.current.focusOnObject(objectId),
      getStateSnapshot: () => ({
        ballPos: apiRef.current.ballGroup
          ? {
              x: Number(apiRef.current.ballGroup.position.x.toFixed(2)),
              y: Number(apiRef.current.ballGroup.position.y.toFixed(2)),
              z: Number(apiRef.current.ballGroup.position.z.toFixed(2)),
            }
          : { x: 0, y: 0, z: 0 },
        avatarPos: apiRef.current.avatarRig
          ? {
              x: Number(apiRef.current.avatarRig.group.position.x.toFixed(2)),
              y: Number(apiRef.current.avatarRig.group.position.y.toFixed(2)),
              z: Number(apiRef.current.avatarRig.group.position.z.toFixed(2)),
            }
          : { x: 0, y: 0, z: 0 },
        lampOn: apiRef.current.lampOn,
        doorOpen: apiRef.current.doorOpen,
        bookPicked: apiRef.current.bookPicked,
      }),
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      let renderer: THREE.WebGLRenderer;
      let isSoftwareGl = false;
      try {
        const probeCanvas = document.createElement('canvas');
        const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!probeGl) {
          setWebglUnavailable(true);
          return;
        }
        isSoftwareGl = detectSoftwareWebGL(probeGl);
        const lowMode = graphicsQuality === 'low' || (graphicsQuality === 'auto' && isSoftwareGl);
        const highMode = graphicsQuality === 'high' && !isSoftwareGl;

        renderer = new THREE.WebGLRenderer({
          antialias: !lowMode,
          powerPreference: 'high-performance',
        });
        const maxDpr = lowMode
          ? 1
          : highMode
            ? Math.min(window.devicePixelRatio || 1, 2)
            : Math.min(window.devicePixelRatio || 1, 1.5);
        renderer.setPixelRatio(maxDpr);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = !lowMode;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      } catch {
        setWebglUnavailable(true);
        return;
      }

      setWebglUnavailable(false);
      const width = container.clientWidth || 720;
      const height = container.clientHeight || 460;
      renderer.setSize(width, height);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const sceneConfig = getLabSceneConfig(env);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(env.skyColor);
      scene.fog = new THREE.Fog(env.skyColor, sceneConfig.lighting.fogNear, sceneConfig.lighting.fogFar);

      const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 90);
      camera.position.set(...sceneConfig.camera.position);

      // RoomEnvironment IBL
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();

      // Balanced Three-Point Educational Studio Lighting (per scene preset!)
      const hemi = new THREE.HemisphereLight(
        sceneConfig.lighting.hemiSky,
        sceneConfig.lighting.hemiGround,
        sceneConfig.lighting.hemiIntensity,
      );
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(
        sceneConfig.lighting.keyColor,
        sceneConfig.lighting.keyIntensity,
      );
      keyLight.position.set(5.5, 9, 6);
      if (renderer.shadowMap.enabled) {
        keyLight.castShadow = true;
        const mapSz = graphicsQuality === 'high' ? 2048 : 1024;
        keyLight.shadow.mapSize.set(mapSz, mapSz);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 28;
        keyLight.shadow.camera.left = -8;
        keyLight.shadow.camera.right = 8;
        keyLight.shadow.camera.top = 8;
        keyLight.shadow.camera.bottom = -8;
        keyLight.shadow.bias = -0.0004;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(
        sceneConfig.lighting.rimColor,
        sceneConfig.lighting.rimIntensity,
      );
      rimLight.position.set(-6, 5, -5);
      scene.add(rimLight);

      // Ground plane
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(34, 34),
        new THREE.MeshStandardMaterial({ color: env.groundColor, roughness: 0.84 }),
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      ground.name = 'Ground';
      scene.add(ground);

      let lampRig: FloorLampRig | null = null;
      let bookshelfRig: BookshelfRig | null = null;
      let doorPivot: THREE.Group | null = null;
      let winGlassMat: THREE.MeshStandardMaterial | null = null;
      let customAnimatedParts: Array<{ object: THREE.Object3D; mode: 'spin-z' | 'spin-y' | 'bob' | 'flicker'; speed: number; baseY: number }> = [];
      let customInteractiveHandles = new Map<string, InteractivePropHandle>();

      const isFamilyRoom = env.scenePreset === 'family-room';
      const isFuture =
        env.scenePreset === 'smart-city' ||
        env.scenePreset === 'tech-life-lab' ||
        env.scenePreset === 'sustainable-development' ||
        env.scenePreset === 'global-challenges';

      // Helper to disable raycasting on decorative volumetric overlays so clicks only hit real solid objects
      const disableOverlayRaycast = (root: THREE.Object3D) => {
        root.traverse((child) => {
          if (child instanceof THREE.Sprite || child instanceof THREE.LineSegments) {
            child.raycast = () => {};
          } else if (child instanceof THREE.Mesh) {
            const mat = child.material as THREE.Material;
            if (mat && 'transparent' in mat && mat.transparent && 'depthWrite' in mat && !mat.depthWrite) {
              child.raycast = () => {};
            }
          }
        });
      };

      if (isFamilyRoom) {
        // Cozy Living Room Architecture (Walls + Baseboards + Woven Rug + Window/Curtains + Clock + Photos + Plants + Toy Blocks)
        const wallMat = new THREE.MeshStandardMaterial({ color: '#FAF3E7', roughness: 0.88 });
        const trimMat = new THREE.MeshStandardMaterial({ color: '#E7DAC6', roughness: 0.7 });

        const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.8, 4.2, 0.22), wallMat);
        backWall.position.set(0, 2.1, -3.8);
        backWall.receiveShadow = true;
        scene.add(backWall);

        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.2, 8.2), wallMat);
        leftWall.position.set(-5.2, 2.1, 0.2);
        leftWall.receiveShadow = true;
        scene.add(leftWall);

        const baseboard = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.2, 0.26), trimMat);
        baseboard.position.set(0, 0.1, -3.76);
        scene.add(baseboard);

        // Woven living room rug (y = 0.02 prevents z-fighting)
        const rugOuter = new THREE.Mesh(
          new THREE.BoxGeometry(5.6, 0.03, 3.8),
          new THREE.MeshStandardMaterial({ color: '#E2C9A2', roughness: 0.94 }),
        );
        rugOuter.position.set(0.2, 0.015, 0.5);
        rugOuter.receiveShadow = true;
        scene.add(rugOuter);

        const rugInner = new THREE.Mesh(
          new THREE.BoxGeometry(4.9, 0.034, 3.15),
          new THREE.MeshStandardMaterial({ color: '#D4B282', roughness: 0.94 }),
        );
        rugInner.position.set(0.2, 0.017, 0.5);
        rugInner.receiveShadow = true;
        scene.add(rugInner);

        // Window + Draped Curtains on left wall
        winGlassMat = new THREE.MeshStandardMaterial({
          color: '#BAE6FD',
          emissive: '#7DD3FC',
          emissiveIntensity: 0.32,
          roughness: 0.15,
        });
        const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.85, 2.1), winGlassMat);
        winGlass.position.set(-5.06, 2.15, -0.5);
        scene.add(winGlass);

        const curtainMat = new THREE.MeshStandardMaterial({ color: '#F5EFE6', roughness: 0.85 });
        [-1.65, 0.65].forEach((cz) => {
          const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.55, 10), curtainMat);
          curtain.position.set(-4.95, 1.9, cz);
          curtain.castShadow = true;
          curtain.receiveShadow = true;
          scene.add(curtain);
        });

        // Wall Clock
        const clockFace = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 0.06, 24),
          new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 }),
        );
        clockFace.rotation.x = Math.PI / 2;
        clockFace.position.set(-2.6, 2.8, -3.66);
        scene.add(clockFace);

        const clockRim = new THREE.Mesh(
          new THREE.TorusGeometry(0.32, 0.04, 10, 24),
          new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.5 }),
        );
        clockRim.position.set(-2.6, 2.8, -3.65);
        scene.add(clockRim);

        // Framed Family Photos on back wall
        [
          { x: -3.55, y: 2.1, col: '#F59E0B' },
          { x: 2.1, y: 2.55, col: '#0D9488' },
        ].forEach((ph) => {
          const frame = new THREE.Mesh(
            new THREE.BoxGeometry(0.76, 0.58, 0.05),
            new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.55 }),
          );
          frame.position.set(ph.x, ph.y, -3.66);
          scene.add(frame);
          const art = new THREE.Mesh(
            new THREE.BoxGeometry(0.64, 0.46, 0.06),
            new THREE.MeshStandardMaterial({ color: ph.col, roughness: 0.6 }),
          );
          art.position.set(ph.x, ph.y, -3.65);
          scene.add(art);
        });

        // 3-Seat Sofa
        const sofa = buildFamilySofa('obj-sofa', env.accentColor);
        sofa.position.set(-1.1, 0, -1.75);
        scene.add(sofa);

        // Wooden Coffee Table + Teapot
        const coffeeTable = buildCoffeeTable('obj-coffee-table', 'coffee table', env.accentColor);
        coffeeTable.position.set(0.3, 0, 0.45);
        scene.add(coffeeTable);

        // Tall Stocked Bookshelf
        const bs = buildStockedBookshelf('obj-bookshelf');
        bs.group.position.set(0.4, 0, -3.38);
        disableOverlayRaycast(bs.group);
        scene.add(bs.group);
        bookshelfRig = bs;

        // TV & Media Console
        const tv = buildTVConsole('obj-tv');
        tv.position.set(3.25, 0, -1.65);
        tv.rotation.y = -0.45;
        scene.add(tv);

        // Clickable Floor Lamp
        const lamp = buildInteractiveFloorLamp('obj-lamp', false);
        lamp.group.position.set(-3.5, 0, -2.0);
        disableOverlayRaycast(lamp.group);
        scene.add(lamp.group);
        lampRig = lamp;

        // Clickable Swinging Living Room Door
        const door = buildInteractiveDoor('obj-door');
        door.group.position.set(4.1, 0, 1.35);
        door.group.rotation.y = -Math.PI / 2;
        scene.add(door.group);
        doorPivot = door.doorPivot;

        // Indoor Plants
        const plant1 = buildIndoorPlant(1.1);
        plant1.position.set(-4.35, 0, -2.9);
        scene.add(plant1);

        const plant2 = buildIndoorPlant(0.85);
        plant2.position.set(2.35, 0, -3.15);
        scene.add(plant2);

        // Wooden Toy Blocks near Little Sister on the rug
        const blockCols = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#A855F7'];
        blockCols.forEach((col, i) => {
          const blk = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.18, 0.18),
            new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }),
          );
          blk.position.set(1.0 + (i % 3) * 0.22, i >= 3 ? 0.28 : 0.11, 1.75 + Math.floor(i / 3) * 0.16);
          blk.rotation.y = i * 0.35;
          blk.castShadow = true;
          blk.name = 'wooden toy blocks';
          scene.add(blk);
        });
      } else {
        // Dedicated 3D Environment Builder for ALL 29 non-Family-Room Cambridge presets!
        const built = buildPresetEnvironment3D(scene, env, sceneConfig);
        winGlassMat = built.winGlassMat;
        customAnimatedParts = built.animatedParts;
        customInteractiveHandles = built.interactiveHandles;

        // Spawn interactive Bookshelf ONLY if this scene declares a pick-book object
        const bookSpec = env.interactiveObjects.find((o) => o.interactiveType === 'pick-book');
        if (bookSpec) {
          const bs = buildStockedBookshelf(bookSpec.id);
          bs.group.position.set(bookSpec.position3D.x, 0, bookSpec.position3D.z);
          disableOverlayRaycast(bs.group);
          scene.add(bs.group);
          bookshelfRig = bs;
        }

        // Spawn interactive Lamp ONLY if this scene declares a toggle-lamp object
        const lampSpec = env.interactiveObjects.find((o) => o.interactiveType === 'toggle-lamp');
        if (lampSpec) {
          const lamp = buildInteractiveFloorLamp(lampSpec.id, !env.isIndoor);
          lamp.group.position.set(lampSpec.position3D.x, 0, lampSpec.position3D.z);
          disableOverlayRaycast(lamp.group);
          scene.add(lamp.group);
          lampRig = lamp;
        }

        // Spawn interactive Door ONLY if this scene declares a toggle-door object
        const doorSpec = env.interactiveObjects.find((o) => o.interactiveType === 'toggle-door');
        if (doorSpec) {
          const door = buildInteractiveDoor(doorSpec.id);
          door.group.position.set(doorSpec.position3D.x, 0, doorSpec.position3D.z);
          door.group.rotation.y = -Math.PI / 2;
          scene.add(door.group);
          doorPivot = door.doorPivot;
        }
      }

      // Target Zone Ring for spatial placement tasks
      const targetPos = targetPosition || { x: 0.3, y: 0.04, z: 0.45 };
      const targetPad = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.68, 32),
        new THREE.MeshBasicMaterial({ color: '#10B981', side: THREE.DoubleSide }),
      );
      targetPad.rotation.x = -Math.PI / 2;
      targetPad.position.set(targetPos.x, Math.max(0.035, targetPos.y), targetPos.z);
      targetPad.name = 'Target Zone';
      scene.add(targetPad);

      // Movable Interactive Ball / Eco Module
      const movableSpec = env.interactiveObjects.find((o) => o.interactiveType === 'moveable');
      const ballGroup = buildMovableItem(isFuture, movableSpec?.id || 'obj-ball', movableSpec?.nameEn || 'toy ball');
      ballGroup.position.set(movableSpec?.position3D.x ?? -1.4, 0, movableSpec?.position3D.z ?? 1.9);
      scene.add(ballGroup);

      // Build all 3D Humanoid Characters from env.characters!
      const animatedRigs: AnimatedRig[] = [];
      let mainAvatarRig: AnimatedRig | null = null;
      env.characters.forEach((charSpec, idx) => {
        const rig = buildHumanoidCharacter3D(charSpec);
        scene.add(rig.group);
        animatedRigs.push(rig);
        if (charSpec.id === 'char-main' || idx === env.characters.length - 1) {
          mainAvatarRig = rig;
        }
      });

      // OrbitControls
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI * 0.47;
      controls.minDistance = sceneConfig.camera.minDistance;
      controls.maxDistance = sceneConfig.camera.maxDistance;
      controls.target.set(...sceneConfig.camera.target);
      controls.update();

      // =========================================================================
      // 1. SMOOTH CAMERA FOCUS CONTROLLER (No Shake, Yields to User Orbit)
      // =========================================================================
      const camFocus = {
        active: false,
        camPos: new THREE.Vector3(...sceneConfig.camera.position),
        target: new THREE.Vector3(...sceneConfig.camera.target),
        lambda: 4.5,
      };

      const startCameraFocus = (posX: number, posY: number, posZ: number, tarX: number, tarY: number, tarZ: number, lambda = 4.6) => {
        controls.autoRotate = false;
        camFocus.camPos.set(posX, posY, posZ);
        camFocus.target.set(tarX, tarY, tarZ);
        camFocus.lambda = lambda;
        camFocus.active = true;
      };

      const cancelCameraFocus = () => {
        camFocus.active = false;
      };

      controls.addEventListener('start', cancelCameraFocus);

      // =========================================================================
      // 2. REAL 3D LIGHTING CONTROLLER (Smooth 750ms Transition + Glow + Spill + Room Contrast)
      // =========================================================================
      const lampAnim = {
        current: initialLampOn ? 1 : 0,
        start: initialLampOn ? 1 : 0,
        target: initialLampOn ? 1 : 0,
        elapsed: 0.75,
        duration: 0.75, // 750ms smooth transition (within 500–1000ms requirement)
        active: false,
        highlightTimer: 0,
        highlightDuration: 1.15,
      };

      const applyLampVisuals = (factor: number, highlightAlpha: number) => {
        const f = THREE.MathUtils.clamp(factor, 0, 1);

        if (lampRig) {
          lampRig.pointLight.intensity = f * (isFamilyRoom ? 12.0 : 8.5);
          lampRig.spotLight.intensity = f * (isFamilyRoom ? 15.0 : 9.0);

          lampRig.bulbMat.emissiveIntensity = f * 4.4;
          _cTmp.copy(_cBulbOff).lerp(_cBulbOn, f);
          lampRig.bulbMat.color.copy(_cTmp);

          lampRig.shadeMat.emissiveIntensity = 0.02 + f * 1.38;
          _cTmp.copy(_cShadeOff).lerp(_cShadeOn, f);
          lampRig.shadeMat.color.copy(_cTmp);

          lampRig.glowSpriteMat.opacity = f * 0.88;
          lampRig.spillConeMat.opacity = f * 0.25;
          lampRig.floorPoolMat.opacity = f * 0.5;
          lampRig.highlightMat.opacity = THREE.MathUtils.clamp(highlightAlpha, 0, 1) * 0.72;
        }

        // Dynamic Indoor Ambient / Key Contrast so Turning OFF visibly darkens the room & Turning ON warms it up
        if (env.isIndoor) {
          const hemiOff = isFamilyRoom ? 0.26 : 0.42;
          const hemiOn = isFamilyRoom ? 0.64 : 0.78;
          const keyOff = isFamilyRoom ? 0.30 : 0.58;
          const keyOn = isFamilyRoom ? 0.96 : 1.25;
          const envOff = isFamilyRoom ? 0.26 : 0.44;
          const envOn = isFamilyRoom ? 0.70 : 0.82;

          hemi.intensity = THREE.MathUtils.lerp(hemiOff, hemiOn, f);
          hemi.color.copy(_cCool).lerp(_cWarm, f);

          keyLight.intensity = THREE.MathUtils.lerp(keyOff, keyOn, f);
          keyLight.color.copy(_cKeyCool).lerp(_cKeyWarm, f);

          rimLight.intensity = THREE.MathUtils.lerp(0.18, 0.36, f);
          scene.environmentIntensity = THREE.MathUtils.lerp(envOff, envOn, f);
          renderer.toneMappingExposure = THREE.MathUtils.lerp(0.86, 1.08, f);

          if (winGlassMat) {
            winGlassMat.emissiveIntensity = THREE.MathUtils.lerp(0.12, 0.38, f);
            winGlassMat.color.copy(_cWinOff).lerp(_cWinOn, f);
          }

          if (isFamilyRoom) {
            _cTmp.copy(_cBgOff).lerp(_cBgOn, f);
            if (scene.background instanceof THREE.Color) {
              scene.background.copy(_cTmp);
            }
            if (scene.fog instanceof THREE.Fog) {
              scene.fog.color.copy(_cTmp);
            }
          }
        }
      };

      // =========================================================================
      // 3. ARTICULATED 3D BOOK PICK-UP & PUT-BACK CHOREOGRAPHY (1.85s / 2.2s)
      // =========================================================================
      let hasUsedBook = initialBookPicked;

      const bookAnim = {
        active: false,
        mode: 'put-back' as 'pick-up' | 'put-back',
        elapsed: 0,
        duration: 2.25,
        handoffDone: false,
        attachDone: false,
        startAvatarPos: new THREE.Vector3(),
        standPos: new THREE.Vector3(),
        reachPos: new THREE.Vector3(),
        walkPath: [] as THREE.Vector3[],
        startAvatarRotY: 0,
        handoffPos: new THREE.Vector3(),
        handoffQuat: new THREE.Quaternion(),
        slotWorldPos: new THREE.Vector3(),
        slotWorldQuat: new THREE.Quaternion(),
      };

      // Evaluate a smooth piecewise-linear polyline with facing yaw (zero furniture collisions)
      const sampleWalkPath = (path: THREE.Vector3[], p: number, outPos: THREE.Vector3): number => {
        if (path.length <= 1) {
          if (path[0]) outPos.copy(path[0]);
          return Math.PI;
        }
        const segLens: number[] = [];
        let totalLen = 0;
        for (let i = 0; i < path.length - 1; i++) {
          const d = path[i].distanceTo(path[i + 1]);
          segLens.push(d);
          totalLen += d;
        }
        if (totalLen < 0.001) {
          outPos.copy(path[path.length - 1]);
          return Math.PI;
        }
        const targetDist = THREE.MathUtils.clamp(p, 0, 1) * totalLen;
        let accum = 0;
        for (let i = 0; i < segLens.length; i++) {
          const segD = segLens[i];
          if (accum + segD >= targetDist || i === segLens.length - 1) {
            const localT = segD > 0.0001 ? THREE.MathUtils.clamp((targetDist - accum) / segD, 0, 1) : 1;
            outPos.lerpVectors(path[i], path[i + 1], localT);
            const dx = path[i + 1].x - path[i].x;
            const dz = path[i + 1].z - path[i].z;
            return Math.hypot(dx, dz) > 0.01 ? Math.atan2(dx, dz) : Math.PI;
          }
          accum += segD;
        }
        outPos.copy(path[path.length - 1]);
        return Math.PI;
      };

      const computeShelfWorldSlot = (outPos: THREE.Vector3, outQuat: THREE.Quaternion) => {
        if (!bookshelfRig) return;
        bookshelfRig.group.updateMatrixWorld(true);
        outPos.copy(bookshelfRig.slotLocalPos).applyMatrix4(bookshelfRig.group.matrixWorld);
        bookshelfRig.group.getWorldQuaternion(outQuat);
        _q2.setFromEuler(bookshelfRig.slotLocalRot);
        outQuat.multiply(_q2);
      };

      const seatBookOnShelfImmediate = () => {
        if (!bookshelfRig) return;
        bookshelfRig.group.add(bookshelfRig.pickableBook);
        bookshelfRig.pickableBook.position.copy(bookshelfRig.slotLocalPos);
        bookshelfRig.pickableBook.rotation.copy(bookshelfRig.slotLocalRot);
        bookshelfRig.pickableBook.scale.set(1, 1, 1);
        bookshelfRig.bookHighlightMat.opacity = 0;
        bookshelfRig.slotHighlightMat.opacity = 0;
        bookshelfRig.slotFillMat.opacity = 0;
      };

      const attachBookToHandImmediate = () => {
        if (!bookshelfRig || !mainAvatarRig) return;
        mainAvatarRig.rightHandSocket.add(bookshelfRig.pickableBook);
        bookshelfRig.pickableBook.position.copy(BOOK_HELD_LOCAL_POS);
        bookshelfRig.pickableBook.rotation.copy(BOOK_HELD_LOCAL_EULER);
        bookshelfRig.pickableBook.scale.set(1, 1, 1);
        mainAvatarRig.rightArmPivot.rotation.set(-0.92, 0, -0.08);
        bookshelfRig.bookHighlightMat.opacity = 0;
        bookshelfRig.slotHighlightMat.opacity = 0;
        bookshelfRig.slotFillMat.opacity = 0;
      };

      const triggerLampToggle = () => {
        const next = !apiRef.current.lampOn;
        apiRef.current.lampOn = next;

        lampAnim.start = lampAnim.current;
        lampAnim.target = next ? 1 : 0;
        lampAnim.elapsed = 0;
        lampAnim.duration = 0.8; // 800ms smooth lighting fade (within 500–1000ms)
        lampAnim.active = true;
        lampAnim.highlightTimer = lampAnim.highlightDuration;

        // Focus camera smoothly on the lamp + surrounding wall/sofa/floor spill (medium framing preserving context)
        if (lampRig) {
          lampRig.group.updateMatrixWorld(true);
          lampRig.group.getWorldPosition(_v1);
          if (isFamilyRoom) {
            if (next) {
              startCameraFocus(-0.45, 2.75, 2.65, _v1.x + 0.85, 1.18, _v1.z + 0.15, 4.4);
            } else {
              startCameraFocus(-0.15, 3.05, 3.35, _v1.x + 1.0, 1.15, _v1.z + 0.25, 4.0);
            }
          } else {
            startCameraFocus(_v1.x + 2.7, 2.9, _v1.z + 4.0, _v1.x + 0.5, 1.25, _v1.z, 4.2);
          }
        }

        callbacksRef.current.onInteractionUpdate?.({
          kind: 'lamp',
          phase: 'start',
          active: true,
          state: next,
          commandEn: next ? 'Turn on the light.' : 'Turn off the light.',
          resultEn: next ? 'The light is on.' : 'The light is off.',
        });

        emitSnapshot();
        requestRender();
        return next;
      };

      const triggerBookToggle = () => {
        if (!bookshelfRig || !mainAvatarRig) {
          const next = !apiRef.current.bookPicked;
          apiRef.current.bookPicked = next;
          emitSnapshot();
          return next;
        }

        // If an animation was mid-flight, settle its current book ownership cleanly before starting the reverse
        if (bookAnim.active) {
          if (bookAnim.mode === 'pick-up') {
            attachBookToHandImmediate();
            apiRef.current.bookPicked = true;
          } else {
            seatBookOnShelfImmediate();
            apiRef.current.bookPicked = false;
          }
          bookAnim.active = false;
        }

        const nextPicked = !apiRef.current.bookPicked;
        apiRef.current.bookPicked = nextPicked;
        hasUsedBook = true;

        computeShelfWorldSlot(bookAnim.slotWorldPos, bookAnim.slotWorldQuat);

        // Stand directly in front of the book slot with right shoulder aligned to slotWorldPos.x
        const charScale = mainAvatarRig.spec.scale || 1;
        const rightShoulderOffsetX = 0.24 * charScale;
        bookAnim.standPos.set(
          bookAnim.slotWorldPos.x + rightShoulderOffsetX,
          mainAvatarRig.baseY,
          bookAnim.slotWorldPos.z + 0.74,
        );
        bookAnim.reachPos.set(
          bookAnim.slotWorldPos.x + rightShoulderOffsetX,
          mainAvatarRig.baseY,
          bookAnim.slotWorldPos.z + 0.62,
        );

        bookAnim.startAvatarPos.copy(mainAvatarRig.group.position);
        bookAnim.startAvatarRotY = mainAvatarRig.group.rotation.y;

        // Build collision-free walking route around sofa & coffee table in Living Room
        const startP = bookAnim.startAvatarPos.clone();
        const endP = bookAnim.standPos.clone();
        if (isFamilyRoom && startP.distanceTo(endP) > 0.5 && (startP.x < 0.55 || startP.z > -1.05)) {
          const waypoints: THREE.Vector3[] = [startP];
          if (startP.x < -0.55 && startP.z > -0.2) {
            waypoints.push(new THREE.Vector3(-1.35, mainAvatarRig.baseY, -0.58));
          }
          waypoints.push(new THREE.Vector3(1.18, mainAvatarRig.baseY, -0.72));
          waypoints.push(endP);
          bookAnim.walkPath = waypoints;
        } else {
          bookAnim.walkPath = [startP, endP];
        }

        bookAnim.mode = nextPicked ? 'pick-up' : 'put-back';
        bookAnim.elapsed = 0;
        bookAnim.duration = nextPicked ? 1.95 : 2.3; // Clear classroom-visible Put Back & Pick Up animations
        bookAnim.handoffDone = false;
        bookAnim.attachDone = false;
        bookAnim.active = true;

        // Ensure proper starting parent before animation begins
        if (nextPicked) {
          seatBookOnShelfImmediate();
        } else {
          attachBookToHandImmediate();
        }

        // Smoothly focus camera on Character + Book + Bookshelf with unobstructed diagonal framing
        const sx = bookAnim.slotWorldPos.x;
        const sz = bookAnim.slotWorldPos.z;
        if (isFamilyRoom) {
          startCameraFocus(sx + 1.55, 2.35, sz + 2.95, sx + 0.05, 1.25, sz + 0.35, 4.2);
        } else {
          startCameraFocus(sx - 1.55, 2.35, sz + 3.05, sx, 1.25, sz + 0.35, 4.2);
        }

        callbacksRef.current.onInteractionUpdate?.({
          kind: 'book',
          phase: 'start',
          active: true,
          state: nextPicked,
          commandEn: nextPicked ? 'Pick up the book from the bookshelf.' : 'Put the book back on the bookshelf.',
          resultEn: nextPicked ? 'You are holding the book.' : 'The book is back on the bookshelf.',
        });

        emitSnapshot();
        requestRender();
        return nextPicked;
      };

      const triggerDoorToggle = () => {
        const next = !apiRef.current.doorOpen;
        apiRef.current.doorOpen = next;
        callbacksRef.current.onInteractionUpdate?.({
          kind: 'door',
          phase: 'done',
          active: false,
          state: next,
          commandEn: next ? 'Open the door.' : 'Close the door.',
          resultEn: next ? 'The door is open.' : 'The door is closed.',
        });
        emitSnapshot();
        requestRender();
        return next;
      };

      const focusOnObject = (objectId: string) => {
        const objSpec = env.interactiveObjects.find((o) => o.id === objectId);
        if (objSpec) {
          const px = objSpec.position3D.x;
          const py = Math.max(0.95, objSpec.position3D.y + 0.8);
          const pz = objSpec.position3D.z;
          const camOffsetX = px < 0 ? 2.1 : -2.1;
          startCameraFocus(px + camOffsetX, py + 1.65, pz + 3.4, px, py * 0.8, pz, 4.6);
          const handle = customInteractiveHandles.get(objectId);
          if (handle) handle.pulseTimer = 1.4;
          requestRender();
          return;
        }
        const charSpec = env.characters.find((c) => c.id === objectId);
        if (charSpec) {
          const px = charSpec.position3D.x;
          const pz = charSpec.position3D.z;
          startCameraFocus(px + 1.6, 2.4, pz + 3.2, px, 1.05, pz, 4.6);
          requestRender();
        }
      };

      const triggerCustomAction = (action: VirtualWorldActionSpec) => {
        const targetObj = env.interactiveObjects.find((o) => o.id === action.targetObjectId);
        const fx = action.focusPoint3D?.x ?? targetObj?.position3D.x ?? 0;
        const fy = action.focusPoint3D?.y ?? Math.max(1.0, (targetObj?.position3D.y ?? 0) + 0.9);
        const fz = action.focusPoint3D?.z ?? targetObj?.position3D.z ?? 0;
        const camOffsetX = fx < 0 ? 2.1 : -2.1;
        startCameraFocus(fx + camOffsetX, fy + 1.55, fz + 3.35, fx, fy * 0.82, fz, 4.5);

        const handle = customInteractiveHandles.get(action.targetObjectId);
        if (handle) {
          handle.pulseTimer = 1.6;
        }
        if (mainAvatarRig) {
          const dx = fx - mainAvatarRig.group.position.x;
          const dz = fz - mainAvatarRig.group.position.z;
          if (Math.hypot(dx, dz) > 0.2) {
            mainAvatarRig.group.rotation.y = Math.atan2(dx, dz);
          }
          mainAvatarRig.walkPulse = 0.65;
        }

        callbacksRef.current.onInteractionUpdate?.({
          kind: 'custom',
          actionId: action.id,
          phase: 'done',
          active: false,
          state: true,
          commandEn: action.commandEn,
          resultEn: action.resultEn,
        });
        emitSnapshot();
        requestRender();
      };

      const triggerResetScene = () => {
        // Cancel any running animations cleanly
        bookAnim.active = false;
        lampAnim.active = false;
        lampAnim.current = 1;
        lampAnim.start = 1;
        lampAnim.target = 1;
        lampAnim.highlightTimer = 0;
        hasUsedBook = false;

        if (ballGroup) {
          ballGroup.position.set(movableSpec?.position3D.x ?? -1.4, 0, movableSpec?.position3D.z ?? 1.9);
        }
        if (mainAvatarRig) {
          const sp = mainAvatarRig.spec;
          mainAvatarRig.group.position.set(sp.position3D.x, mainAvatarRig.baseY, sp.position3D.z);
          mainAvatarRig.group.rotation.y = sp.rotationY;
          mainAvatarRig.leftLegPivot.rotation.set(0, 0, 0);
          mainAvatarRig.rightLegPivot.rotation.set(0, 0, 0);
          mainAvatarRig.leftArmPivot.rotation.set(0, 0, 0.14);
          mainAvatarRig.rightArmPivot.rotation.set(0, 0, -0.14);
          mainAvatarRig.walkPulse = 0;
        }

        apiRef.current.lampOn = true;
        apiRef.current.doorOpen = false;
        apiRef.current.bookPicked = false;

        applyLampVisuals(1, 0);
        seatBookOnShelfImmediate();

        if (doorPivot) doorPivot.rotation.y = 0;
        controls.autoRotate = false;
        startCameraFocus(
          sceneConfig.camera.position[0],
          sceneConfig.camera.position[1],
          sceneConfig.camera.position[2],
          sceneConfig.camera.target[0],
          sceneConfig.camera.target[1],
          sceneConfig.camera.target[2],
          6.0,
        );

        emitSnapshot();
        requestRender();
      };

      // Apply initial synced state (important for 2D -> 3D parity!)
      apiRef.current.lampOn = initialLampOn;
      apiRef.current.doorOpen = initialDoorOpen;
      apiRef.current.bookPicked = initialBookPicked;
      applyLampVisuals(initialLampOn ? 1 : 0, 0);
      if (doorPivot) {
        doorPivot.rotation.y = initialDoorOpen ? -Math.PI * 0.48 : 0;
      }
      if (initialBookPicked && bookshelfRig && mainAvatarRig) {
        attachBookToHandImmediate();
      } else {
        seatBookOnShelfImmediate();
      }

      let pendingRaf = 0;
      let pendingTimeout = 0;
      let disposed = false;
      const clock = new THREE.Clock();

      // Software WebGL fence-based pacing per Three.js performance guidelines
      const afterDraw = (cb: () => void) => {
        if (disposed) return;
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
            if (status === gl.UNSIGNALED) {
              pendingTimeout = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              pendingTimeout = window.setTimeout(cb, 80);
            }
          };
          pendingTimeout = window.setTimeout(poll, 5);
        } else {
          pendingTimeout = window.setTimeout(cb, 80);
        }
      };

      const updateBookChoreography = (dt: number, elapsedClock: number) => {
        if (!bookAnim.active || !bookshelfRig || !mainAvatarRig) return;

        bookAnim.elapsed += dt;
        const u = Math.min(1, bookAnim.elapsed / bookAnim.duration);
        const book = bookshelfRig.pickableBook;

        // Smooth subtle highlight pulse during active book animation (fades cleanly to 0 at end)
        const hlFadeIn = smoothstep(u / 0.12);
        const hlFadeOut = 1 - smoothstep((u - 0.84) / 0.16);
        const hlStrength = hlFadeIn * hlFadeOut;
        bookshelfRig.bookHighlightMat.opacity = hlStrength * 0.34;
        bookshelfRig.slotHighlightMat.opacity = hlStrength * 0.92;
        bookshelfRig.slotFillMat.opacity = hlStrength * 0.18;

        if (bookAnim.mode === 'put-back') {
          // ===============================================================
          // PUT THE BOOK BACK (2.25s, 9 choreographed steps)
          // ===============================================================
          if (u < 0.30) {
            // Steps 1-2: Walk along obstacle-free route & turn smoothly toward bookshelf while carrying book in hand
            const p = smoothstep(u / 0.30);
            const pathYaw = sampleWalkPath(bookAnim.walkPath, p, mainAvatarRig.group.position);
            const walkDist = bookAnim.startAvatarPos.distanceTo(bookAnim.standPos);
            const desiredYaw = walkDist > 0.35 && p < 0.82 ? pathYaw : Math.PI;
            mainAvatarRig.group.rotation.y = lerpAngle(mainAvatarRig.group.rotation.y, desiredYaw, Math.min(1, dt * 11));
            mainAvatarRig.rightArmPivot.rotation.set(-0.92, 0, -0.08);
            const walkAmp = walkDist > 0.15 ? Math.sin(p * Math.PI) * 0.45 : 0;
            const swing = Math.sin(elapsedClock * 11) * walkAmp;
            mainAvatarRig.leftLegPivot.rotation.x = swing;
            mainAvatarRig.rightLegPivot.rotation.x = -swing;
            mainAvatarRig.leftArmPivot.rotation.x = -swing * 0.65;
          } else if (u < 0.56) {
            // Steps 2-4: Extend right arm holding book toward the open shelf slot; rotate book toward upright
            const p = smoothstep((u - 0.30) / 0.26);
            mainAvatarRig.group.position.lerpVectors(bookAnim.standPos, bookAnim.reachPos, p);
            mainAvatarRig.group.rotation.y = lerpAngle(mainAvatarRig.group.rotation.y, Math.PI, Math.min(1, dt * 10));
            mainAvatarRig.leftLegPivot.rotation.x *= Math.max(0, 1 - dt * 10);
            mainAvatarRig.rightLegPivot.rotation.x *= Math.max(0, 1 - dt * 10);
            mainAvatarRig.leftArmPivot.rotation.x *= Math.max(0, 1 - dt * 10);

            mainAvatarRig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(-0.92, -2.28, p);
            mainAvatarRig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(-0.08, 0.04, p);

            // Rotate book gently inside hand toward vertical alignment while still synced to hand
            book.position.set(
              THREE.MathUtils.lerp(BOOK_HELD_LOCAL_POS.x, 0.0, p),
              THREE.MathUtils.lerp(BOOK_HELD_LOCAL_POS.y, -0.06, p),
              THREE.MathUtils.lerp(BOOK_HELD_LOCAL_POS.z, 0.14, p),
            );
            book.rotation.set(
              THREE.MathUtils.lerp(BOOK_HELD_LOCAL_EULER.x, Math.PI * 0.72, p),
              THREE.MathUtils.lerp(BOOK_HELD_LOCAL_EULER.y, 0, p),
              THREE.MathUtils.lerp(BOOK_HELD_LOCAL_EULER.z, 0, p),
            );
          } else if (u < 0.80) {
            // Steps 4-6: Seamless world-space handoff & smooth glide into exact bookshelf slot (upright, zero clip)
            if (!bookAnim.handoffDone) {
              mainAvatarRig.group.updateMatrixWorld(true);
              book.updateMatrixWorld(true);
              book.getWorldPosition(bookAnim.handoffPos);
              book.getWorldQuaternion(bookAnim.handoffQuat);
              scene.add(book);
              book.position.copy(bookAnim.handoffPos);
              book.quaternion.copy(bookAnim.handoffQuat);
              bookAnim.handoffDone = true;
            }

            const p = smoothstep((u - 0.56) / 0.24);
            computeShelfWorldSlot(bookAnim.slotWorldPos, bookAnim.slotWorldQuat);

            // Smooth arc slightly above plank bottom so book never clips shelf wood as it slides in
            book.position.lerpVectors(bookAnim.handoffPos, bookAnim.slotWorldPos, p);
            book.position.y += Math.sin(p * Math.PI) * 0.035;
            book.quaternion.slerpQuaternions(bookAnim.handoffQuat, bookAnim.slotWorldQuat, p);

            // Hand follows gently behind the spine as book slides into slot
            mainAvatarRig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(-2.28, -2.40, p);
            mainAvatarRig.rightArmPivot.rotation.z = 0.04;
          } else {
            // Steps 7-9: Detach completely onto bookshelf + smoothly retract arm to resting posture
            if (!bookAnim.attachDone) {
              seatBookOnShelfImmediate();
              bookAnim.attachDone = true;
            }
            const p = smoothstep((u - 0.80) / 0.20);
            mainAvatarRig.group.position.lerpVectors(bookAnim.reachPos, bookAnim.standPos, p);
            mainAvatarRig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(-2.40, 0, p);
            mainAvatarRig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(0.04, -0.14, p);
            mainAvatarRig.group.rotation.y = lerpAngle(Math.PI, Math.PI * 0.82, p);
          }

          if (u >= 1) {
            seatBookOnShelfImmediate();
            mainAvatarRig.rightArmPivot.rotation.set(0, 0, -0.14);
            mainAvatarRig.leftLegPivot.rotation.x = 0;
            mainAvatarRig.rightLegPivot.rotation.x = 0;
            bookAnim.active = false;
            callbacksRef.current.onInteractionUpdate?.({
              kind: 'book',
              phase: 'done',
              active: false,
              state: false,
              commandEn: 'Put the book back on the bookshelf.',
              resultEn: 'The book is back on the bookshelf.',
            });
            emitSnapshot();
          }
        } else {
          // ===============================================================
          // PICK UP THE BOOK (1.85s smooth reverse choreography)
          // ===============================================================
          if (u < 0.34) {
            const p = smoothstep(u / 0.34);
            const pathYaw = sampleWalkPath(bookAnim.walkPath, p, mainAvatarRig.group.position);
            const walkDist = bookAnim.startAvatarPos.distanceTo(bookAnim.standPos);
            const desiredYaw = walkDist > 0.35 && p < 0.82 ? pathYaw : Math.PI;
            mainAvatarRig.group.rotation.y = lerpAngle(mainAvatarRig.group.rotation.y, desiredYaw, Math.min(1, dt * 11));
            mainAvatarRig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(mainAvatarRig.rightArmPivot.rotation.x, -0.3, p);
            mainAvatarRig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(mainAvatarRig.rightArmPivot.rotation.z, -0.1, p);
            const walkAmp = walkDist > 0.15 ? Math.sin(p * Math.PI) * 0.45 : 0;
            const swing = Math.sin(elapsedClock * 11) * walkAmp;
            mainAvatarRig.leftLegPivot.rotation.x = swing;
            mainAvatarRig.rightLegPivot.rotation.x = -swing;
            mainAvatarRig.leftArmPivot.rotation.x = -swing * 0.65;
          } else if (u < 0.60) {
            const p = smoothstep((u - 0.34) / 0.26);
            mainAvatarRig.group.position.lerpVectors(bookAnim.standPos, bookAnim.reachPos, p);
            mainAvatarRig.group.rotation.y = lerpAngle(mainAvatarRig.group.rotation.y, Math.PI, Math.min(1, dt * 10));
            mainAvatarRig.leftLegPivot.rotation.x *= Math.max(0, 1 - dt * 10);
            mainAvatarRig.rightLegPivot.rotation.x *= Math.max(0, 1 - dt * 10);
            mainAvatarRig.leftArmPivot.rotation.x *= Math.max(0, 1 - dt * 10);
            mainAvatarRig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(-0.3, -2.36, p);
            mainAvatarRig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(-0.1, 0.04, p);
          } else if (u < 0.78) {
            if (!bookAnim.handoffDone) {
              computeShelfWorldSlot(bookAnim.handoffPos, bookAnim.handoffQuat);
              scene.add(book);
              book.position.copy(bookAnim.handoffPos);
              book.quaternion.copy(bookAnim.handoffQuat);
              bookAnim.handoffDone = true;
            }
            const p = smoothstep((u - 0.60) / 0.18);
            mainAvatarRig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(-2.36, -1.75, p);
            mainAvatarRig.group.updateMatrixWorld(true);
            mainAvatarRig.rightHandSocket.getWorldPosition(_v2);
            mainAvatarRig.rightHandSocket.getWorldQuaternion(_q1);
            _q2.setFromEuler(BOOK_HELD_LOCAL_EULER);
            _q1.multiply(_q2);
            book.position.lerpVectors(bookAnim.handoffPos, _v2, p);
            book.quaternion.slerpQuaternions(bookAnim.handoffQuat, _q1, p);
          } else {
            if (!bookAnim.attachDone) {
              mainAvatarRig.rightHandSocket.add(book);
              book.position.copy(BOOK_HELD_LOCAL_POS);
              book.rotation.copy(BOOK_HELD_LOCAL_EULER);
              bookAnim.attachDone = true;
            }
            const p = smoothstep((u - 0.78) / 0.22);
            mainAvatarRig.group.position.lerpVectors(bookAnim.reachPos, bookAnim.standPos, p);
            mainAvatarRig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(-1.75, -0.92, p);
            mainAvatarRig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(0.04, -0.08, p);
            mainAvatarRig.group.rotation.y = lerpAngle(Math.PI, Math.PI * 0.68, p);
          }

          if (u >= 1) {
            attachBookToHandImmediate();
            mainAvatarRig.leftLegPivot.rotation.x = 0;
            mainAvatarRig.rightLegPivot.rotation.x = 0;
            bookAnim.active = false;
            callbacksRef.current.onInteractionUpdate?.({
              kind: 'book',
              phase: 'done',
              active: false,
              state: true,
              commandEn: 'Pick up the book from the bookshelf.',
              resultEn: 'You are holding the book.',
            });
            emitSnapshot();
          }
        }
      };

      const drawFrame = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.14);
        const t = clock.elapsedTime;

        // 1. Update Smooth Lamp Lighting Transition (750ms) & Highlight Fade-Out
        if (lampAnim.active || lampAnim.highlightTimer > 0) {
          if (lampAnim.active) {
            lampAnim.elapsed += dt;
            const rawP = Math.min(1, lampAnim.elapsed / lampAnim.duration);
            const eased = smoothstep(rawP);
            lampAnim.current = THREE.MathUtils.lerp(lampAnim.start, lampAnim.target, eased);
            if (rawP >= 1) {
              lampAnim.current = lampAnim.target;
              lampAnim.active = false;
              callbacksRef.current.onInteractionUpdate?.({
                kind: 'lamp',
                phase: 'done',
                active: false,
                state: apiRef.current.lampOn,
                commandEn: apiRef.current.lampOn ? 'Turn on the light.' : 'Turn off the light.',
                resultEn: apiRef.current.lampOn ? 'The light is on.' : 'The light is off.',
              });
            }
          }
          if (lampAnim.highlightTimer > 0) {
            lampAnim.highlightTimer = Math.max(0, lampAnim.highlightTimer - dt);
          }
          const hlNorm = lampAnim.highlightTimer / lampAnim.highlightDuration;
          const hlAlpha = Math.sin(THREE.MathUtils.clamp(hlNorm, 0, 1) * Math.PI);
          applyLampVisuals(lampAnim.current, hlAlpha);
        }

        // 2. Update Articulated Book Pick-Up / Put-Back Animation
        updateBookChoreography(dt, t);

        // 3. Smooth Procedural Animations for All Humanoid Characters
        animatedRigs.forEach((rig, i) => {
          const phase = t * 2.2 + i * 1.1;
          const isMainControlled = rig === mainAvatarRig && (bookAnim.active || apiRef.current.bookPicked || hasUsedBook);

          if (isMainControlled) {
            if (!bookAnim.active) {
              if (apiRef.current.bookPicked) {
                // Steady natural book-holding pose (never waves arm while holding book!)
                rig.rightArmPivot.rotation.x = -0.92 + Math.sin(phase * 0.55) * 0.03;
                rig.rightArmPivot.rotation.z = -0.08;
                rig.headGroup.rotation.y = Math.sin(phase * 0.45) * 0.08;
              } else {
                // Calm resting pose after putting the book back on the shelf
                rig.rightArmPivot.rotation.x = THREE.MathUtils.damp(rig.rightArmPivot.rotation.x, 0, 6, dt);
                rig.rightArmPivot.rotation.z = THREE.MathUtils.damp(rig.rightArmPivot.rotation.z, -0.14, 6, dt);
                rig.headGroup.rotation.y = Math.sin(phase * 0.4) * 0.08;
              }
            }
          } else if (rig.spec.animation === 'waving') {
            rig.rightArmPivot.rotation.z = -2.45 + Math.sin(t * 5.2) * 0.35;
            rig.headGroup.rotation.y = Math.sin(phase * 0.6) * 0.12;
          } else if (rig.spec.animation === 'talking') {
            rig.rightArmPivot.rotation.x = -0.55 + Math.sin(t * 4.0) * 0.18;
            rig.leftArmPivot.rotation.x = -0.35 + Math.cos(t * 3.2) * 0.14;
            rig.headGroup.rotation.x = Math.sin(t * 3.0) * 0.08;
          } else if (rig.spec.animation === 'reading') {
            rig.headGroup.rotation.x = 0.22 + Math.sin(phase * 0.5) * 0.04;
          } else if (rig.spec.animation === 'holding') {
            rig.rightArmPivot.rotation.x = -0.95 + Math.sin(phase * 0.7) * 0.08;
            rig.headGroup.rotation.y = Math.sin(phase * 0.5) * 0.14;
          } else if (rig.spec.animation === 'sitting') {
            rig.rightArmPivot.rotation.x = -0.55 + Math.sin(t * 3.4) * 0.22;
            rig.leftArmPivot.rotation.x = -0.45 + Math.cos(t * 3.4) * 0.18;
          } else {
            rig.headGroup.rotation.y = Math.sin(phase * 0.45) * 0.08;
          }

          if (!bookAnim.active && rig.walkPulse > 0.01) {
            rig.walkPulse = Math.max(0, rig.walkPulse - dt * 2.2);
            const swing = Math.sin(t * 14) * 0.55 * rig.walkPulse;
            rig.leftLegPivot.rotation.x = swing;
            rig.rightLegPivot.rotation.x = -swing;
            rig.leftArmPivot.rotation.x = -swing * 0.7;
          }
        });

        // 4. Smooth Door Swing Animation + Custom Environment Animations & Pulse Rings
        if (doorPivot) {
          const targetRot = apiRef.current.doorOpen ? -Math.PI * 0.48 : 0;
          doorPivot.rotation.y = THREE.MathUtils.damp(doorPivot.rotation.y, targetRot, 8, dt);
        }

        customAnimatedParts.forEach((part) => {
          if (part.mode === 'spin-z') part.object.rotation.z += dt * part.speed;
          else if (part.mode === 'spin-y') part.object.rotation.y += dt * part.speed;
          else if (part.mode === 'bob') part.object.position.y = part.baseY + Math.sin(t * part.speed) * 0.08;
          else if (part.mode === 'flicker') {
            const sc = 0.92 + Math.sin(t * part.speed) * 0.14;
            part.object.scale.set(1, sc, 1);
          }
        });

        customInteractiveHandles.forEach((handle) => {
          if (handle.pulseTimer > 0) {
            handle.pulseTimer = Math.max(0, handle.pulseTimer - dt);
            const p = Math.sin(handle.pulseTimer * 10) * 0.5 + 0.5;
            handle.pulseRingMat.opacity = 0.5 + p * 0.48;
            const s = 1 + Math.sin((handle.pulseTimer / 1.6) * Math.PI) * 0.05;
            handle.group.scale.setScalar(s);
          } else {
            handle.pulseRingMat.opacity = 0.34;
            handle.group.scale.setScalar(1);
          }
        });

        // 5. Smooth Shake-Free Camera Focus Damping (cancels on arrival or user drag)
        if (camFocus.active) {
          const dampAlpha = 1 - Math.exp(-camFocus.lambda * dt);
          camera.position.lerp(camFocus.camPos, dampAlpha);
          controls.target.lerp(camFocus.target, dampAlpha);
          if (
            camera.position.distanceTo(camFocus.camPos) < 0.025 &&
            controls.target.distanceTo(camFocus.target) < 0.025
          ) {
            camera.position.copy(camFocus.camPos);
            controls.target.copy(camFocus.target);
            camFocus.active = false;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        if (isSoftwareGl || graphicsQuality === 'low') {
          afterDraw(() => {
            if (!disposed) requestRender();
          });
        } else {
          requestRender();
        }
      };

      const requestRender = () => {
        if (disposed || pendingRaf) return;
        pendingRaf = requestAnimationFrame(() => {
          pendingRaf = 0;
          drawFrame();
        });
      };

      apiRef.current = {
        scene,
        renderer,
        controls,
        camera,
        ballGroup,
        avatarRig: mainAvatarRig,
        lampRig,
        bookshelfRig,
        doorPivot,
        lampOn: initialLampOn,
        doorOpen: initialDoorOpen,
        bookPicked: initialBookPicked,
        panMode: false,
        triggerLampToggle,
        triggerBookToggle,
        triggerDoorToggle,
        triggerCustomAction,
        focusOnObject,
        triggerResetScene,
        cancelCameraFocus,
        requestRender,
      };

      // Raycasting click-to-interact on objects & characters
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      let downX = 0;
      let downY = 0;

      const handlePointerDown = (ev: PointerEvent) => {
        downX = ev.clientX;
        downY = ev.clientY;
      };

      const handlePointerUp = (ev: PointerEvent) => {
        if (ev.button !== 0) return;
        // Ignore orbit drags
        if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 7) return;

        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        if (ev.shiftKey) {
          if (raycaster.ray.intersectPlane(groundPlane, _v3)) {
            if (callbacksRef.current.focusMovable === 'ball') {
              ballGroup.position.set(
                THREE.MathUtils.clamp(_v3.x, -4.2, 4.2),
                0,
                THREE.MathUtils.clamp(_v3.z, -3.4, 3.4),
              );
            } else if (mainAvatarRig) {
              mainAvatarRig.group.position.x = THREE.MathUtils.clamp(_v3.x, -4.2, 4.2);
              mainAvatarRig.group.position.z = THREE.MathUtils.clamp(_v3.z, -3.4, 3.4);
              mainAvatarRig.walkPulse = 1.0;
            }
            emitSnapshot();
            requestRender();
            return;
          }
        }

        const hits = raycaster.intersectObjects(scene.children, true);
        if (hits.length === 0) return;

        let curr: THREE.Object3D | null = hits[0].object;
        while (curr && !curr.userData?.clickKind && !curr.name) {
          curr = curr.parent;
        }
        if (!curr || curr.name === 'Ground') return;

        if (curr.userData?.clickKind === 'character') {
          const charSpec = env.characters.find((c) => c.id === curr?.userData.characterId);
          callbacksRef.current.onSceneClick?.({
            kind: 'character',
            id: charSpec?.id,
            label: charSpec?.name || curr.name,
            characterSpec: charSpec,
          });
          return;
        }

        if (curr.userData?.clickKind === 'object') {
          const objSpec = env.interactiveObjects.find((o) => o.id === curr?.userData.objectId);
          const toggledState: { lampOn?: boolean; doorOpen?: boolean; bookPicked?: boolean; customActionId?: string } = {};
          if (objSpec?.interactiveType === 'toggle-lamp') {
            toggledState.lampOn = triggerLampToggle();
          } else if (objSpec?.interactiveType === 'toggle-door') {
            toggledState.doorOpen = triggerDoorToggle();
          } else if (objSpec?.interactiveType === 'pick-book') {
            toggledState.bookPicked = triggerBookToggle();
          } else if (objSpec?.interactiveType === 'custom-action' || objSpec?.actionId) {
            const matchedAction = env.sceneActions.find(
              (a) => a.id === objSpec.actionId || a.targetObjectId === objSpec.id,
            );
            if (matchedAction) {
              triggerCustomAction(matchedAction);
              toggledState.customActionId = matchedAction.id;
            } else if (objSpec) {
              focusOnObject(objSpec.id);
            }
          } else if (objSpec) {
            focusOnObject(objSpec.id);
          }
          callbacksRef.current.onSceneClick?.({
            kind: 'object',
            id: objSpec?.id,
            label: objSpec?.nameEn || curr.name,
            objectSpec: objSpec,
            toggledState,
          });
          return;
        }

        callbacksRef.current.onSceneClick?.({ kind: 'prop', label: curr.name });
      };

      const handleContextLost = (ev: Event) => {
        ev.preventDefault();
        setWebglUnavailable(true);
      };
      const handleContextRestored = () => {
        setWebglUnavailable(false);
        requestRender();
      };

      renderer.domElement.addEventListener('pointerdown', handlePointerDown);
      renderer.domElement.addEventListener('pointerup', handlePointerUp);
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      const ro = new ResizeObserver(() => {
        if (disposed || !container) return;
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 460;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      ro.observe(container);

      emitSnapshot();
      requestRender();

      return () => {
        disposed = true;
        if (pendingRaf) cancelAnimationFrame(pendingRaf);
        if (pendingTimeout) clearTimeout(pendingTimeout);
        ro.disconnect();
        controls.removeEventListener('start', cancelCameraFocus);
        controls.dispose();
        renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
        renderer.domElement.removeEventListener('pointerup', handlePointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        envRT.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              const mat = obj.material as THREE.Material & { map?: THREE.Texture | null };
              mat?.map?.dispose();
              mat?.dispose();
            }
          } else if (obj instanceof THREE.Sprite) {
            obj.material.map?.dispose();
            obj.material.dispose();
          }
        });
        renderer.dispose();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [env.id, graphicsQuality]);

    if (webglUnavailable) {
      return (
        <div className="relative w-full h-full min-h-[420px] rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
          <img src={env.heroImage} alt={env.nameEn} className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-slate-950/60">
            <p className="text-lg font-bold">Thiết bị đang tạm hạn chế WebGL 3D</p>
            <p className="mt-1 text-sm text-slate-200">
              Hãy bấm nút “Chuyển đổi 2D/3D” để thực hành tương tác đầy đủ ở chế độ 2D.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={containerRef}
        className="w-full h-full min-h-[420px] rounded-2xl overflow-hidden bg-slate-900 cursor-grab active:cursor-grabbing"
      />
    );
  },
);

VirtualWorld3DEngine.displayName = 'VirtualWorld3DEngine';
