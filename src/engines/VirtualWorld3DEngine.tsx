import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { VirtualWorldCharacterSpec, VirtualWorldEnv, VirtualWorldObjectSpec } from '../types';

export interface VirtualWorldClickEvent {
  kind: 'object' | 'character' | 'prop';
  id?: string;
  label: string;
  objectSpec?: VirtualWorldObjectSpec;
  characterSpec?: VirtualWorldCharacterSpec;
  toggledState?: { lampOn?: boolean; doorOpen?: boolean; bookPicked?: boolean };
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
  onSceneClick?: (ev: VirtualWorldClickEvent) => void;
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
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  baseY: number;
  walkPulse: number;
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

/** Stocked Tall Wooden Bookshelf with pickable storybook */
function buildStockedBookshelf(id: string): { group: THREE.Group; pickableBook: THREE.Mesh } {
  const shelf = new THREE.Group();
  shelf.name = 'bookshelf';
  tagInteractiveGroup(shelf, { clickKind: 'object', objectId: id, label: 'bookshelf' });

  const woodMat = new THREE.MeshStandardMaterial({ color: '#7C4A26', roughness: 0.68 });
  const backMat = new THREE.MeshStandardMaterial({ color: '#5A341A', roughness: 0.78 });

  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.35, 0.06), backMat);
  backPanel.position.set(0, 1.18, -0.2);
  backPanel.castShadow = true;
  shelf.add(backPanel);

  [-0.86, 0.86].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 0.48), woodMat);
    side.position.set(sx, 1.18, 0);
    side.castShadow = true;
    shelf.add(side);
  });

  const plankHeights = [0.1, 0.68, 1.24, 1.8, 2.32];
  plankHeights.forEach((py) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.07, 0.48), woodMat);
    plank.position.set(0, py, 0);
    plank.castShadow = true;
    shelf.add(plank);
  });

  const bookColors = ['#DC2626', '#2563EB', '#0D9488', '#D97706', '#7C3AED', '#16A34A', '#EA580C', '#0284C7'];
  let pickableBook: THREE.Mesh | null = null;
  [0.72, 1.28, 1.84].forEach((rowY, rowIdx) => {
    for (let i = 0; i < 6; i++) {
      const h = 0.34 + ((i + rowIdx) % 3) * 0.05;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, h, 0.28),
        new THREE.MeshStandardMaterial({ color: bookColors[(i + rowIdx * 2) % bookColors.length], roughness: 0.5 }),
      );
      b.position.set(-0.62 + i * 0.24, rowY + h / 2, 0.04);
      if (rowIdx === 1 && i === 3) {
        b.rotation.z = -0.08;
        pickableBook = b;
      }
      shelf.add(b);
    }
  });

  return { group: shelf, pickableBook: pickableBook! };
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

/** Interactive Floor Lamp with real PointLight + emissive toggle */
function buildInteractiveFloorLamp(id: string, isOutdoor: boolean): {
  group: THREE.Group;
  light: THREE.PointLight;
  shadeMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();
  g.name = isOutdoor ? 'street lamp' : 'floor lamp';
  tagInteractiveGroup(g, { clickKind: 'object', objectId: id, label: g.name });

  const brassMat = new THREE.MeshStandardMaterial({
    color: isOutdoor ? '#334155' : '#B45309',
    metalness: 0.55,
    roughness: 0.32,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.09, 18), brassMat);
  base.position.y = 0.045;
  base.castShadow = true;
  g.add(base);

  const poleH = isOutdoor ? 2.4 : 1.78;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.045, poleH, 12), brassMat);
  pole.position.y = poleH / 2 + 0.06;
  pole.castShadow = true;
  g.add(pole);

  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#FEF3C7',
    emissive: '#F59E0B',
    emissiveIntensity: 0.85,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });

  const shade = new THREE.Mesh(
    isOutdoor ? new THREE.SphereGeometry(0.24, 16, 14) : new THREE.ConeGeometry(0.32, 0.38, 20, 1, true),
    shadeMat,
  );
  shade.position.y = poleH + 0.1;
  g.add(shade);

  const light = new THREE.PointLight('#FDE68A', 2.4, 8.5, 1.6);
  light.position.set(0, poleH, 0);
  g.add(light);

  return { group: g, light, shadeMat };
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

/** Composite Layered Outdoor Tree */
function buildCompositeTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.name = 'green tree';
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#784824', roughness: 0.88 });
  const leafDark = new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.75 });
  const leafMid = new THREE.MeshStandardMaterial({ color: '#22C55E', roughness: 0.7 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.5, 10), trunkMat);
  trunk.position.y = 0.75;
  trunk.castShadow = true;
  g.add(trunk);

  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 1), leafDark);
  c1.position.set(-0.35, 1.75, 0.12);
  c1.castShadow = true;
  g.add(c1);

  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), leafDark);
  c2.position.set(0.38, 1.72, -0.15);
  c2.castShadow = true;
  g.add(c2);

  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.84, 1), leafMid);
  c3.position.set(0, 2.2, 0);
  c3.castShadow = true;
  g.add(c3);

  g.scale.setScalar(scale);
  return g;
}

/** Composite Architectural Building for Outdoor Environments */
function buildCompositeBuilding(variant: 'shop' | 'eco-tower' | 'museum', accentHex: string): THREE.Group {
  const g = new THREE.Group();
  g.name = variant === 'shop' ? 'corner shop' : variant === 'eco-tower' ? 'eco smart tower' : 'heritage pavilion';

  const baseColor = variant === 'shop' ? '#B45309' : variant === 'eco-tower' ? '#0F766E' : '#E2D9C8';
  const bodyH = variant === 'eco-tower' ? 3.8 : 2.3;
  const bodyW = variant === 'eco-tower' ? 1.85 : 2.5;
  const bodyD = 1.7;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.24, 0.16, bodyD + 0.24),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.7 }),
  );
  plinth.position.y = 0.08;
  g.add(plinth);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW, bodyH, bodyD),
    new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.52, metalness: variant === 'eco-tower' ? 0.25 : 0.05 }),
  );
  body.position.y = 0.16 + bodyH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: variant === 'eco-tower' ? '#7DD3FC' : '#FEF3C7',
    roughness: 0.14,
    metalness: 0.1,
  });
  const rows = variant === 'eco-tower' ? 3 : 1;
  for (let r = 0; r < rows; r++) {
    for (let c = -1; c <= 1; c += 2) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.06), glassMat);
      win.position.set(c * 0.45, 1.05 + r * 0.92, bodyD / 2 + 0.02);
      g.add(win);
    }
  }

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.95, 0.08),
    new THREE.MeshStandardMaterial({ color: '#451A03', roughness: 0.6 }),
  );
  door.position.set(0, 0.64, bodyD / 2 + 0.03);
  g.add(door);

  if (variant === 'shop') {
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.12, 0.16, 0.65),
      new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.55 }),
    );
    awning.position.set(0, 1.48, bodyD / 2 + 0.3);
    awning.rotation.x = 0.22;
    g.add(awning);
  } else if (variant === 'eco-tower') {
    const roofGarden = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW - 0.1, 0.2, bodyD - 0.1),
      new THREE.MeshStandardMaterial({ color: '#22C55E', roughness: 0.8 }),
    );
    roofGarden.position.y = 0.16 + bodyH + 0.1;
    g.add(roofGarden);
  } else {
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(1.9, 0.72, 4),
      new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.5 }),
    );
    roof.position.y = 0.16 + bodyH + 0.36;
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
  }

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
  ({ env, targetPosition, focusMovable, graphicsQuality = 'auto', onSceneClick, onPositionChanged }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [webglUnavailable, setWebglUnavailable] = useState(false);

    const apiRef = useRef<{
      controls: OrbitControls | null;
      camera: THREE.PerspectiveCamera | null;
      ballGroup: THREE.Group | null;
      avatarRig: AnimatedRig | null;
      lampLight: THREE.PointLight | null;
      lampShadeMat: THREE.MeshStandardMaterial | null;
      doorPivot: THREE.Group | null;
      pickableBook: THREE.Mesh | null;
      bookBaseY: number;
      lampOn: boolean;
      doorOpen: boolean;
      bookPicked: boolean;
      panMode: boolean;
      requestRender: () => void;
    }>({
      controls: null,
      camera: null,
      ballGroup: null,
      avatarRig: null,
      lampLight: null,
      lampShadeMat: null,
      doorPivot: null,
      pickableBook: null,
      bookBaseY: 1.45,
      lampOn: true,
      doorOpen: false,
      bookPicked: false,
      panMode: false,
      requestRender: () => {},
    });

    const emitSnapshot = () => {
      const b = apiRef.current.ballGroup?.position;
      const a = apiRef.current.avatarRig?.group.position;
      if (b && a && onPositionChanged) {
        onPositionChanged({
          ballPos: { x: Number(b.x.toFixed(2)), y: Number(b.y.toFixed(2)), z: Number(b.z.toFixed(2)) },
          avatarPos: { x: Number(a.x.toFixed(2)), y: Number(a.y.toFixed(2)), z: Number(a.z.toFixed(2)) },
          lampOn: apiRef.current.lampOn,
          doorOpen: apiRef.current.doorOpen,
          bookPicked: apiRef.current.bookPicked,
        });
      }
    };

    const applyLampToggle = () => {
      const next = !apiRef.current.lampOn;
      apiRef.current.lampOn = next;
      if (apiRef.current.lampLight) {
        apiRef.current.lampLight.intensity = next ? 2.4 : 0;
      }
      if (apiRef.current.lampShadeMat) {
        apiRef.current.lampShadeMat.emissiveIntensity = next ? 0.85 : 0.04;
      }
      emitSnapshot();
      apiRef.current.requestRender();
      return next;
    };

    const applyDoorToggle = () => {
      const next = !apiRef.current.doorOpen;
      apiRef.current.doorOpen = next;
      emitSnapshot();
      apiRef.current.requestRender();
      return next;
    };

    const applyBookToggle = () => {
      const next = !apiRef.current.bookPicked;
      apiRef.current.bookPicked = next;
      if (apiRef.current.pickableBook) {
        apiRef.current.pickableBook.position.y = next
          ? apiRef.current.bookBaseY + 0.22
          : apiRef.current.bookBaseY;
        apiRef.current.pickableBook.position.z = next ? 0.24 : 0.04;
      }
      emitSnapshot();
      apiRef.current.requestRender();
      return next;
    };

    useImperativeHandle(ref, () => ({
      resetScene: () => {
        if (apiRef.current.ballGroup) {
          apiRef.current.ballGroup.position.set(-1.4, 0, 1.9);
        }
        if (apiRef.current.avatarRig) {
          const sp = apiRef.current.avatarRig.spec;
          apiRef.current.avatarRig.group.position.set(sp.position3D.x, apiRef.current.avatarRig.baseY, sp.position3D.z);
          apiRef.current.avatarRig.group.rotation.y = sp.rotationY;
        }
        apiRef.current.lampOn = true;
        if (apiRef.current.lampLight) apiRef.current.lampLight.intensity = 2.4;
        if (apiRef.current.lampShadeMat) apiRef.current.lampShadeMat.emissiveIntensity = 0.85;
        apiRef.current.doorOpen = false;
        apiRef.current.bookPicked = false;
        if (apiRef.current.pickableBook) {
          apiRef.current.pickableBook.position.y = apiRef.current.bookBaseY;
          apiRef.current.pickableBook.position.z = 0.04;
        }
        if (apiRef.current.camera && apiRef.current.controls) {
          apiRef.current.camera.position.set(0, 4.3, 6.8);
          apiRef.current.controls.target.set(0, 1.0, -0.4);
          apiRef.current.controls.autoRotate = false;
          apiRef.current.controls.update();
        }
        emitSnapshot();
        apiRef.current.requestRender();
      },
      toggleAutoRotate: () => {
        if (!apiRef.current.controls) return false;
        const next = !apiRef.current.controls.autoRotate;
        apiRef.current.controls.autoRotate = next;
        apiRef.current.requestRender();
        return next;
      },
      zoomIn: () => {
        if (!apiRef.current.camera || !apiRef.current.controls) return;
        const dir = new THREE.Vector3().subVectors(apiRef.current.controls.target, apiRef.current.camera.position);
        if (dir.length() > 3.0) {
          apiRef.current.camera.position.addScaledVector(dir.normalize(), 0.95);
          apiRef.current.controls.update();
          apiRef.current.requestRender();
        }
      },
      zoomOut: () => {
        if (!apiRef.current.camera || !apiRef.current.controls) return;
        const dir = new THREE.Vector3().subVectors(apiRef.current.camera.position, apiRef.current.controls.target);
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
        if (focusMovable === 'ball' && apiRef.current.ballGroup) {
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
      toggleLamp: applyLampToggle,
      toggleDoor: applyDoorToggle,
      toggleBook: applyBookToggle,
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
        const maxDpr = lowMode ? 1 : highMode ? Math.min(window.devicePixelRatio || 1, 2) : Math.min(window.devicePixelRatio || 1, 1.5);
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

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(env.skyColor);
      scene.fog = new THREE.Fog(env.skyColor, 14, 34);

      const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
      camera.position.set(0, 4.3, 6.8);

      // RoomEnvironment IBL
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();

      // Balanced Three-Point Educational Studio Lighting
      const hemi = new THREE.HemisphereLight('#FFFBEB', '#927962', 0.92);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#FFF7ED', 1.55);
      keyLight.position.set(5.5, 9, 6);
      if (renderer.shadowMap.enabled) {
        keyLight.castShadow = true;
        const mapSz = graphicsQuality === 'high' ? 2048 : 1024;
        keyLight.shadow.mapSize.set(mapSz, mapSz);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 26;
        keyLight.shadow.camera.left = -7;
        keyLight.shadow.camera.right = 7;
        keyLight.shadow.camera.top = 7;
        keyLight.shadow.camera.bottom = -7;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#BAE6FD', 0.42);
      rimLight.position.set(-6, 5, -5);
      scene.add(rimLight);

      // Ground plane
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 24),
        new THREE.MeshStandardMaterial({ color: env.groundColor, roughness: 0.84 }),
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      ground.name = 'Ground';
      scene.add(ground);

      let lampLight: THREE.PointLight | null = null;
      let lampShadeMat: THREE.MeshStandardMaterial | null = null;
      let doorPivot: THREE.Group | null = null;
      let pickableBook: THREE.Mesh | null = null;
      let bookBaseY = 1.45;

      const isFamilyRoom = env.scenePreset === 'family-room' || env.scenePreset === 'modern-family-home';
      const isFuture =
        env.scenePreset === 'future-city' ||
        env.scenePreset === 'future-transit' ||
        env.scenePreset === 'climate-lab' ||
        env.scenePreset === 'ai-innovation-lab';
      const isShop =
        env.scenePreset === 'neighbourhood' ||
        env.scenePreset === 'traffic-junction' ||
        env.scenePreset === 'transport-street' ||
        env.scenePreset === 'shopping-mall';

      if (isFamilyRoom) {
        // Cozy Living Room Architecture (Walls + Baseboards + Woven Rug + Window/Curtains + Clock + Photos + Plants + Toy Blocks)
        const wallMat = new THREE.MeshStandardMaterial({ color: '#FAF3E7', roughness: 0.9 });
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
          new THREE.MeshStandardMaterial({ color: '#E2C9A2', roughness: 0.95 }),
        );
        rugOuter.position.set(0.2, 0.015, 0.5);
        rugOuter.receiveShadow = true;
        scene.add(rugOuter);

        const rugInner = new THREE.Mesh(
          new THREE.BoxGeometry(4.9, 0.034, 3.15),
          new THREE.MeshStandardMaterial({ color: '#D4B282', roughness: 0.95 }),
        );
        rugInner.position.set(0.2, 0.017, 0.5);
        rugInner.receiveShadow = true;
        scene.add(rugInner);

        // Sunlit Window + Draped Curtains on left wall
        const winGlass = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 1.85, 2.1),
          new THREE.MeshStandardMaterial({ color: '#BAE6FD', emissive: '#7DD3FC', emissiveIntensity: 0.45, roughness: 0.15 }),
        );
        winGlass.position.set(-5.06, 2.15, -0.5);
        scene.add(winGlass);

        const curtainMat = new THREE.MeshStandardMaterial({ color: '#F5EFE6', roughness: 0.85 });
        [-1.65, 0.65].forEach((cz) => {
          const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.55, 10), curtainMat);
          curtain.position.set(-4.95, 1.9, cz);
          curtain.castShadow = true;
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
        scene.add(bs.group);
        pickableBook = bs.pickableBook;
        bookBaseY = bs.pickableBook.position.y;

        // TV & Media Console
        const tv = buildTVConsole('obj-tv');
        tv.position.set(3.25, 0, -1.65);
        tv.rotation.y = -0.45;
        scene.add(tv);

        // Clickable Floor Lamp
        const lamp = buildInteractiveFloorLamp('obj-lamp', false);
        lamp.group.position.set(-3.5, 0, -2.0);
        scene.add(lamp.group);
        lampLight = lamp.light;
        lampShadeMat = lamp.shadeMat;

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
      } else if (env.isIndoor) {
        // Rich Indoor Classroom / Studio / AI Lab / Museum / Office
        const wallMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.88 });
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 4.3, 0.22), wallMat);
        backWall.position.set(0, 2.15, -3.8);
        backWall.receiveShadow = true;
        scene.add(backWall);

        // Presentation Smart Board / Chalkboard
        const boardFrame = new THREE.Mesh(
          new THREE.BoxGeometry(4.2, 1.9, 0.14),
          new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.45 }),
        );
        boardFrame.position.set(-0.4, 2.25, -3.65);
        scene.add(boardFrame);

        const boardFace = new THREE.Mesh(
          new THREE.BoxGeometry(3.92, 1.65, 0.16),
          new THREE.MeshStandardMaterial({ color: env.styleTier === 'primary-cartoon' ? '#166534' : '#0F172A', roughness: 0.4 }),
        );
        boardFace.position.set(-0.4, 2.25, -3.63);
        boardFace.name = env.styleTier === 'primary-cartoon' ? 'green chalkboard' : 'smart display board';
        scene.add(boardFace);

        const table = buildCoffeeTable('obj-coffee-table', 'study table', env.accentColor);
        table.position.set(0.3, 0, 0.45);
        scene.add(table);

        const bs = buildStockedBookshelf('obj-book');
        bs.group.position.set(2.9, 0, -3.25);
        scene.add(bs.group);
        pickableBook = bs.pickableBook;
        bookBaseY = bs.pickableBook.position.y;

        const lamp = buildInteractiveFloorLamp('obj-lamp', false);
        lamp.group.position.set(-3.4, 0, -2.2);
        scene.add(lamp.group);
        lampLight = lamp.light;
        lampShadeMat = lamp.shadeMat;

        const door = buildInteractiveDoor('obj-door');
        door.group.position.set(4.1, 0, 1.1);
        door.group.rotation.y = -Math.PI / 2;
        scene.add(door.group);
        doorPivot = door.doorPivot;

        const plant = buildIndoorPlant(1.0);
        plant.position.set(-4.1, 0, -3.0);
        scene.add(plant);
      } else {
        // Outdoor Environments (Streets, Parks, Airport, Eco Bay, Future City)
        const road = new THREE.Mesh(
          new THREE.PlaneGeometry(16, 2.5),
          new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.85 }),
        );
        road.rotation.x = -Math.PI / 2;
        road.position.set(0, 0.015, 0.7);
        road.receiveShadow = true;
        scene.add(road);

        const table = buildCoffeeTable('obj-coffee-table', 'plaza bench table', env.accentColor);
        table.position.set(0.3, 0, 0.45);
        scene.add(table);

        const building = buildCompositeBuilding(isFuture ? 'eco-tower' : isShop ? 'shop' : 'museum', env.accentColor);
        building.position.set(2.8, 0, -2.3);
        scene.add(building);

        const treeLeft = buildCompositeTree(1.0);
        treeLeft.position.set(-3.5, 0, -2.2);
        scene.add(treeLeft);

        const treeRight = buildCompositeTree(0.82);
        treeRight.position.set(4.2, 0, 1.7);
        scene.add(treeRight);

        const lamp = buildInteractiveFloorLamp('obj-lamp', true);
        lamp.group.position.set(-2.5, 0, -1.6);
        scene.add(lamp.group);
        lampLight = lamp.light;
        lampShadeMat = lamp.shadeMat;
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
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI * 0.47;
      controls.minDistance = 2.8;
      controls.maxDistance = 14.5;
      controls.target.set(0, 1.0, -0.4);
      controls.update();

      let pendingRaf = 0;
      let pendingTimeout = 0;
      let disposed = false;
      const clock = new THREE.Clock();

      const drawFrame = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.1);
        const t = clock.elapsedTime;

        // Smooth procedural animations for all humanoid characters
        animatedRigs.forEach((rig, i) => {
          const phase = t * 2.2 + i * 1.1;
          if (rig.spec.animation === 'waving') {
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

          if (rig.walkPulse > 0.01) {
            rig.walkPulse = Math.max(0, rig.walkPulse - dt * 2.2);
            const swing = Math.sin(t * 14) * 0.55 * rig.walkPulse;
            rig.leftLegPivot.rotation.x = swing;
            rig.rightLegPivot.rotation.x = -swing;
            rig.leftArmPivot.rotation.x = -swing * 0.7;
          }
        });

        // Smooth door swing animation
        if (doorPivot) {
          const targetRot = apiRef.current.doorOpen ? -Math.PI * 0.48 : 0;
          doorPivot.rotation.y += (targetRot - doorPivot.rotation.y) * Math.min(1, dt * 8);
        }

        controls.update();
        renderer.render(scene, camera);

        if (isSoftwareGl || graphicsQuality === 'low') {
          pendingTimeout = window.setTimeout(() => {
            if (!disposed) requestRender();
          }, 85);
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
        controls,
        camera,
        ballGroup,
        avatarRig: mainAvatarRig,
        lampLight,
        lampShadeMat,
        doorPivot,
        pickableBook,
        bookBaseY,
        lampOn: true,
        doorOpen: false,
        bookPicked: false,
        panMode: false,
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
          const hitPoint = new THREE.Vector3();
          if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
            if (focusMovable === 'ball') {
              ballGroup.position.set(
                THREE.MathUtils.clamp(hitPoint.x, -4.2, 4.2),
                0,
                THREE.MathUtils.clamp(hitPoint.z, -3.4, 3.4),
              );
            } else if (mainAvatarRig) {
              mainAvatarRig.group.position.x = THREE.MathUtils.clamp(hitPoint.x, -4.2, 4.2);
              mainAvatarRig.group.position.z = THREE.MathUtils.clamp(hitPoint.z, -3.4, 3.4);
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
          onSceneClick?.({
            kind: 'character',
            id: charSpec?.id,
            label: charSpec?.name || curr.name,
            characterSpec: charSpec,
          });
          return;
        }

        if (curr.userData?.clickKind === 'object') {
          const objSpec = env.interactiveObjects.find((o) => o.id === curr?.userData.objectId);
          const toggledState: { lampOn?: boolean; doorOpen?: boolean; bookPicked?: boolean } = {};
          if (objSpec?.interactiveType === 'toggle-lamp') {
            toggledState.lampOn = applyLampToggle();
          } else if (objSpec?.interactiveType === 'toggle-door') {
            toggledState.doorOpen = applyDoorToggle();
          } else if (objSpec?.interactiveType === 'pick-book') {
            toggledState.bookPicked = applyBookToggle();
          }
          onSceneClick?.({
            kind: 'object',
            id: objSpec?.id,
            label: objSpec?.nameEn || curr.name,
            objectSpec: objSpec,
            toggledState,
          });
          return;
        }

        onSceneClick?.({ kind: 'prop', label: curr.name });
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
        controls.dispose();
        renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
        renderer.domElement.removeEventListener('pointerup', handlePointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        envRT.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              obj.material?.dispose();
            }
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
