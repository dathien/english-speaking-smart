import * as THREE from 'three';
import type { VirtualWorldEnv, VirtualWorldObjectSpec } from '../types';
import type { LabSceneRegistryEntry } from './LabSceneRegistry';

export interface InteractivePropHandle {
  objectId: string;
  group: THREE.Group;
  pulseRingMat: THREE.MeshBasicMaterial;
  baseScale: number;
  pulseTimer: number;
}

export interface BuiltEnvironment3D {
  winGlassMat: THREE.MeshStandardMaterial | null;
  animatedParts: Array<{ object: THREE.Object3D; mode: 'spin-z' | 'spin-y' | 'bob' | 'flicker'; speed: number; baseY: number }>;
  interactiveHandles: Map<string, InteractivePropHandle>;
  tableSurfacePos: THREE.Vector3;
}

export function tagInteractive3D(group: THREE.Object3D, data: Record<string, unknown>) {
  group.userData = { ...group.userData, ...data };
}

function makeMat(color: string, roughness = 0.62, metalness = 0.06, emissive?: string, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...(emissive ? { emissive, emissiveIntensity } : {}),
  });
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

function addCyl(
  parent: THREE.Object3D,
  rt: number,
  rb: number,
  h: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  segs = 14,
  castShadow = true,
) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** Shared architectural indoor L-shell (back wall, left wall, baseboard, floor rug/tile) */
function addIndoorShell(
  scene: THREE.Scene,
  wallColor: string,
  trimColor: string,
  floorAccent: string,
  opts?: { withWindow?: boolean; accentStripe?: string },
): THREE.MeshStandardMaterial | null {
  const wallMat = makeMat(wallColor, 0.86, 0.02);
  const trimMat = makeMat(trimColor, 0.65, 0.05);

  addBox(scene, 11.2, 4.4, 0.22, 0, 2.2, -3.85, wallMat, false, true);
  addBox(scene, 0.22, 4.4, 8.6, -5.35, 2.2, 0.35, wallMat, false, true);
  addBox(scene, 11.2, 0.18, 0.26, 0, 0.09, -3.8, trimMat, false, true);
  addBox(scene, 0.26, 0.18, 8.6, -5.3, 0.09, 0.35, trimMat, false, true);

  if (opts?.accentStripe) {
    addBox(scene, 11.1, 0.14, 0.06, 0, 3.85, -3.72, makeMat(opts.accentStripe, 0.5), false, false);
  }

  // Floor area rug / architectural inset (offset y=0.014 to avoid z-fighting)
  const inset = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.028, 4.0),
    makeMat(floorAccent, 0.9, 0.02),
  );
  inset.position.set(0.15, 0.014, 0.45);
  inset.receiveShadow = true;
  scene.add(inset);

  if (opts?.withWindow) {
    const winMat = new THREE.MeshStandardMaterial({
      color: '#BAE6FD',
      emissive: '#7DD3FC',
      emissiveIntensity: 0.34,
      roughness: 0.15,
    });
    addBox(scene, 0.09, 1.9, 2.3, -5.21, 2.2, -0.5, winMat, false, false);
    addBox(scene, 0.12, 2.02, 0.1, -5.2, 2.2, -1.68, trimMat, false, false);
    addBox(scene, 0.12, 2.02, 0.1, -5.2, 2.2, 0.68, trimMat, false, false);
    addBox(scene, 0.12, 0.1, 2.46, -5.2, 3.18, -0.5, trimMat, false, false);
    addBox(scene, 0.12, 0.1, 2.46, -5.2, 1.22, -0.5, trimMat, false, false);
    return winMat;
  }
  return null;
}

/** Shared outdoor layered tree */
export function buildStylizedTree(scale = 1, leafColor = '#16A34A'): THREE.Group {
  const g = new THREE.Group();
  g.name = 'tree';
  addCyl(g, 0.12, 0.22, 1.45, 0, 0.72, 0, makeMat('#784824', 0.88));
  const darkLeaf = makeMat(leafColor, 0.75);
  const brightLeaf = makeMat('#22C55E', 0.72);
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), darkLeaf);
  c1.position.set(-0.34, 1.72, 0.14);
  c1.castShadow = true;
  g.add(c1);
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.64, 1), darkLeaf);
  c2.position.set(0.36, 1.68, -0.14);
  c2.castShadow = true;
  g.add(c2);
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.82, 1), brightLeaf);
  c3.position.set(0, 2.18, 0);
  c3.castShadow = true;
  g.add(c3);
  g.scale.setScalar(scale);
  return g;
}

/** Shared outdoor horizon mountains/hedges perimeter so outdoor scenes feel open, never trapped in a box */
function addOutdoorHorizon(scene: THREE.Scene, variant: 'park' | 'urban' | 'mountain' | 'eco') {
  if (variant === 'mountain') {
    const peakMat = makeMat('#64748B', 0.85);
    const snowMat = makeMat('#F8FAFC', 0.6);
    [
      [-7.5, -10.5, 4.4, 5.2],
      [-2.2, -12.0, 5.2, 6.4],
      [4.5, -11.0, 4.8, 5.6],
      [9.5, -9.8, 3.8, 4.2],
    ].forEach(([x, z, r, h]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), peakMat);
      m.position.set(x, h / 2 - 0.1, z);
      scene.add(m);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, h * 0.34, 6), snowMat);
      cap.position.set(x, h * 0.82, z);
      scene.add(cap);
    });
  } else if (variant === 'urban') {
    const skyMat = makeMat('#94A3B8', 0.55, 0.25);
    const winMat = makeMat('#BAE6FD', 0.2, 0.3, '#38BDF8', 0.18);
    [
      [-8.5, -10.0, 2.2, 5.5],
      [-5.2, -11.2, 2.5, 7.2],
      [5.5, -10.8, 2.4, 6.4],
      [8.8, -9.6, 2.1, 4.8],
    ].forEach(([x, z, w, h]) => {
      addBox(scene, w, h, 2.0, x, h / 2, z, skyMat, false, false);
      addBox(scene, w - 0.3, h - 0.8, 0.08, x, h / 2 + 0.1, z + 1.02, winMat, false, false);
    });
  } else {
    // Low rolling green hills / distant tree line
    const hillMat = makeMat(variant === 'eco' ? '#15803D' : '#4ADE80', 0.9);
    [
      [-8, -10, 4.5, 1.4],
      [-1, -11.5, 5.5, 1.8],
      [7, -10.2, 4.8, 1.5],
    ].forEach(([x, z, r, h]) => {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), hillMat);
      hill.scale.set(1.3, h / r, 0.7);
      hill.position.set(x, 0, z);
      scene.add(hill);
    });
  }
}

/** Shared central counter / table where moveable items can be placed ON or UNDER */
function buildCenterDeskOrTable(
  accentColor: string,
  style: 'wood' | 'white-desk' | 'marble' | 'tech' | 'picnic',
  pos: [number, number, number],
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'central table';
  const topColor =
    style === 'marble'
      ? '#F1F5F9'
      : style === 'tech'
        ? '#1E293B'
        : style === 'white-desk'
          ? '#F8FAFC'
          : style === 'picnic'
            ? '#92400E'
            : '#A16236';
  const legColor =
    style === 'marble' ? '#B45309' : style === 'tech' ? '#38BDF8' : style === 'white-desk' ? '#64748B' : '#6E3F1E';

  const topMat = makeMat(topColor, style === 'marble' ? 0.25 : 0.52, style === 'tech' ? 0.35 : 0.06);
  const legMat = makeMat(legColor, 0.5, style === 'marble' || style === 'tech' ? 0.45 : 0.08);

  addBox(g, 2.0, 0.11, 1.18, 0, 0.68, 0, topMat);
  if (style === 'tech') {
    addBox(g, 1.88, 0.03, 1.06, 0, 0.74, 0, makeMat(accentColor, 0.3, 0.2, accentColor, 0.25), false, false);
  }
  [
    [-0.86, -0.46],
    [0.86, -0.46],
    [-0.86, 0.46],
    [0.86, 0.46],
  ].forEach(([lx, lz]) => {
    addCyl(g, 0.048, 0.038, 0.66, lx, 0.33, lz, legMat, 10);
  });
  g.position.set(pos[0], pos[1], pos[2]);
  return g;
}

/** Build a recognizable interactive prop anchor for any custom-action / inspect object */
function buildInteractiveAnchorForSpec(
  spec: VirtualWorldObjectSpec,
  scenePreset: VirtualWorldEnv['scenePreset'],
): InteractivePropHandle {
  const g = new THREE.Group();
  g.name = spec.nameEn;
  tagInteractive3D(g, {
    clickKind: 'object',
    objectId: spec.id,
    label: spec.nameEn,
  });

  const col = spec.color || '#2563EB';
  const primaryMat = makeMat(col, 0.45, 0.15);
  const darkMat = makeMat('#1E293B', 0.4, 0.3);
  const creamMat = makeMat('#F8FAFC', 0.4, 0.05);
  const woodMat = makeMat('#8B5A2B', 0.65);

  const lower = `${spec.id} ${spec.nameEn}`.toLowerCase();

  if (lower.includes('board') || lower.includes('screen') || lower.includes('chart') || lower.includes('map') || lower.includes('timetable') || lower.includes('departure') || lower.includes('menu')) {
    // Wall/Stand Display Board
    addCyl(g, 0.05, 0.07, 1.2, 0, 0.6, 0, darkMat, 10);
    addBox(g, 1.75, 1.05, 0.1, 0, 1.38, 0, darkMat);
    addBox(g, 1.58, 0.88, 0.12, 0, 1.38, 0.02, makeMat(col, 0.35, 0.1, col, 0.28));
    // Data bars on screen
    [-0.45, -0.15, 0.15, 0.45].forEach((bx, idx) => {
      const bh = 0.22 + (idx % 3) * 0.16;
      addBox(g, 0.16, bh, 0.04, bx, 1.18 + bh / 2, 0.08, creamMat, false, false);
    });
  } else if (lower.includes('bed')) {
    // Bed (Bedroom or Hospital Clinic)
    addBox(g, 1.7, 0.34, 2.2, 0, 0.24, 0, woodMat);
    addBox(g, 1.62, 0.22, 2.08, 0, 0.5, 0, creamMat);
    addBox(g, 1.62, 0.24, 1.32, 0, 0.52, 0.35, primaryMat);
    addBox(g, 1.7, 1.0, 0.14, 0, 0.62, -1.06, woodMat);
    addBox(g, 0.62, 0.14, 0.38, -0.36, 0.66, -0.74, creamMat);
    addBox(g, 0.62, 0.14, 0.38, 0.36, 0.66, -0.74, creamMat);
  } else if (lower.includes('bin') || lower.includes('recycl')) {
    // 3 Colour-Coded Recycling Bins
    ['#16A34A', '#2563EB', '#EAB308'].forEach((binCol, idx) => {
      const bx = (idx - 1) * 0.62;
      addBox(g, 0.46, 0.84, 0.46, bx, 0.42, 0, makeMat(binCol, 0.45));
      addBox(g, 0.5, 0.09, 0.5, bx, 0.88, 0, darkMat);
    });
  } else if (lower.includes('ticket') || lower.includes('kiosk') || lower.includes('machine') || lower.includes('solar') || lower.includes('station')) {
    // Interactive Kiosk / Ticket Machine
    addBox(g, 0.85, 1.65, 0.58, 0, 0.825, 0, primaryMat);
    addBox(g, 0.62, 0.54, 0.06, 0, 1.2, 0.29, makeMat('#0EA5E9', 0.2, 0.2, '#38BDF8', 0.45));
    addBox(g, 0.42, 0.1, 0.12, 0, 0.72, 0.32, darkMat);
  } else if (lower.includes('tent') || lower.includes('camp')) {
    // A-Frame Tent
    const tentGeo = new THREE.ConeGeometry(1.35, 1.55, 4);
    const tent = new THREE.Mesh(tentGeo, primaryMat);
    tent.position.set(0, 0.78, 0);
    tent.rotation.y = Math.PI / 4;
    tent.castShadow = true;
    g.add(tent);
    addBox(g, 0.56, 0.82, 0.08, 0, 0.42, 0.82, darkMat);
  } else if (lower.includes('globe') || lower.includes('earth')) {
    // Illuminated World Globe Stand
    addCyl(g, 0.36, 0.46, 0.72, 0, 0.36, 0, darkMat, 16);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 20, 16),
      makeMat('#0284C7', 0.3, 0.15, '#38BDF8', 0.35),
    );
    globe.position.set(0, 1.22, 0);
    globe.castShadow = true;
    g.add(globe);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.025, 8, 28), makeMat('#F59E0B', 0.3, 0.6));
    ring.position.set(0, 1.22, 0);
    ring.rotation.x = 0.4;
    g.add(ring);
  } else if (lower.includes('animal') || lower.includes('giraffe') || lower.includes('panda') || lower.includes('elephant') || lower.includes('enclosure')) {
    // Stylized Zoo Animal Pedestal + Friendly Giraffe Silhouette
    addBox(g, 1.6, 0.14, 1.2, 0, 0.07, 0, makeMat('#86EFAC', 0.85));
    // Wooden fence posts
    [-0.74, 0.74].forEach((fx) => {
      addCyl(g, 0.05, 0.05, 0.75, fx, 0.42, 0.54, woodMat, 8);
    });
    addBox(g, 1.56, 0.07, 0.06, 0, 0.66, 0.54, woodMat);
    // Stylized giraffe
    const gMat = makeMat('#F59E0B', 0.6);
    addBox(g, 0.48, 0.42, 0.74, 0, 0.92, -0.05, gMat);
    addCyl(g, 0.1, 0.14, 1.1, 0, 1.55, 0.25, gMat, 10);
    addBox(g, 0.26, 0.22, 0.38, 0, 2.12, 0.34, gMat);
    [
      [-0.16, -0.25],
      [0.16, -0.25],
      [-0.16, 0.22],
      [0.16, 0.22],
    ].forEach(([lx, lz]) => addCyl(g, 0.055, 0.045, 0.78, lx, 0.42, lz, gMat, 8));
  } else if (lower.includes('stall') || lower.includes('fruit') || lower.includes('market') || lower.includes('boutique') || lower.includes('rack') || lower.includes('shelf') || lower.includes('toy')) {
    // Display Stall / Boutique Rack / Toy Display
    addBox(g, 1.8, 0.86, 0.82, 0, 0.43, 0, woodMat);
    addCyl(g, 0.045, 0.045, 1.85, -0.82, 0.92, -0.34, woodMat, 8);
    addCyl(g, 0.045, 0.045, 1.85, 0.82, 0.92, -0.34, woodMat, 8);
    const awning = addBox(g, 1.96, 0.14, 1.05, 0, 1.88, 0.04, primaryMat);
    awning.rotation.x = 0.2;
    // Colourful items on display
    ['#EF4444', '#F59E0B', '#22C55E', '#3B82F6'].forEach((itemCol, idx) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), makeMat(itemCol, 0.45));
      m.position.set(-0.55 + idx * 0.36, 1.0, 0.06);
      m.castShadow = true;
      g.add(m);
    });
  } else if (lower.includes('podium') || lower.includes('lectern') || lower.includes('mic') || lower.includes('reception') || lower.includes('desk') || lower.includes('counter') || lower.includes('check-in') || lower.includes('bar')) {
    // Counter / Reception Desk / Conference Podium
    addBox(g, 1.65, 1.02, 0.72, 0, 0.51, 0, primaryMat);
    addBox(g, 1.74, 0.08, 0.8, 0, 1.04, 0, creamMat);
    // Laptop / Monitor on desk
    addBox(g, 0.46, 0.32, 0.04, 0, 1.24, -0.06, darkMat);
    addBox(g, 0.4, 0.26, 0.05, 0, 1.24, -0.04, makeMat('#38BDF8', 0.2, 0.1, '#0EA5E9', 0.35), false, false);
  } else if (lower.includes('robot') || lower.includes('server') || lower.includes('tech') || lower.includes('ai')) {
    // Tech Workstation / Robotics Rig
    addBox(g, 1.1, 0.78, 0.72, 0, 0.39, 0, darkMat);
    addCyl(g, 0.16, 0.22, 0.28, 0, 0.92, 0, primaryMat, 12);
    const arm = addBox(g, 0.12, 0.58, 0.12, 0.14, 1.28, 0, makeMat('#F59E0B', 0.35, 0.5));
    arm.rotation.z = -0.35;
    addBox(g, 0.24, 0.16, 0.18, 0.28, 1.56, 0, makeMat('#38BDF8', 0.2, 0.4, '#38BDF8', 0.4));
  } else if (lower.includes('treadmill') || lower.includes('gym') || lower.includes('fitness')) {
    // Fitness Treadmill
    addBox(g, 0.86, 0.14, 1.68, 0, 0.08, 0, darkMat);
    addBox(g, 0.66, 0.04, 1.44, 0, 0.16, 0.06, makeMat('#334155', 0.8));
    [-0.36, 0.36].forEach((hx) => addCyl(g, 0.035, 0.035, 1.15, hx, 0.65, -0.64, primaryMat, 8));
    addBox(g, 0.78, 0.28, 0.24, 0, 1.24, -0.64, darkMat);
  } else if (lower.includes('artifact') || lower.includes('display') || lower.includes('museum') || lower.includes('heritage') || lower.includes('vase')) {
    // Illuminated Museum Artifact Case
    addBox(g, 0.88, 0.92, 0.88, 0, 0.46, 0, creamMat);
    const vase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.22, 0.48, 16),
      makeMat('#D97706', 0.32, 0.45),
    );
    vase.position.set(0, 1.18, 0);
    vase.castShadow = true;
    g.add(vase);
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.78, 0.76),
      new THREE.MeshPhysicalMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.26, roughness: 0.1 }),
    );
    glass.position.set(0, 1.32, 0);
    g.add(glass);
  } else if (lower.includes('wind') || lower.includes('turbine')) {
    // Wind Turbine Pedestal
    addCyl(g, 0.08, 0.14, 2.4, 0, 1.2, 0, creamMat, 12);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), primaryMat);
    hub.position.set(0, 2.42, 0.1);
    g.add(hub);
    for (let b = 0; b < 3; b++) {
      const blade = addBox(g, 0.12, 0.95, 0.04, 0, 2.42, 0.14, creamMat);
      blade.rotation.z = (b * Math.PI * 2) / 3;
    }
  } else {
    // Clean thematic interactive pedestal/station tailored by preset
    addBox(g, 1.1, 0.82, 0.72, 0, 0.41, 0, scenePreset.includes('conference') ? darkMat : primaryMat);
    addBox(g, 1.18, 0.08, 0.8, 0, 0.85, 0, creamMat);
    addBox(g, 0.46, 0.34, 0.34, 0, 1.06, 0, makeMat(col, 0.35, 0.15, col, 0.15));
  }

  // Ground interactive highlight ring (pulses brightly when clicked or triggered)
  const pulseRingMat = new THREE.MeshBasicMaterial({
    color: col,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 28), pulseRingMat);
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.y = 0.032;
  pulseRing.raycast = () => {};
  g.add(pulseRing);

  g.position.set(spec.position3D.x, 0, spec.position3D.z);

  return {
    objectId: spec.id,
    group: g,
    pulseRingMat,
    baseScale: 1,
    pulseTimer: 0,
  };
}

/**
 * Builds bespoke 3D architecture, signature landmarks, and interactive objects for
 * ALL 29 non-Family-Room Cambridge environments (Family Room is built directly in VirtualWorld3DEngine
 * with its signature warm-lamp + storybook choreography).
 */
export function buildPresetEnvironment3D(
  scene: THREE.Scene,
  env: VirtualWorldEnv,
  config: LabSceneRegistryEntry,
): BuiltEnvironment3D {
  const animatedParts: BuiltEnvironment3D['animatedParts'] = [];
  const interactiveHandles = new Map<string, InteractivePropHandle>();
  let winGlassMat: THREE.MeshStandardMaterial | null = null;

  const { wallColor, trimColor, floorAccentColor } = config.lighting;
  const preset = env.scenePreset;
  const tablePos = config.defaultTablePos;

  // 1. ARCHITECTURAL SHELL + SIGNATURE LANDMARKS PER SCENE PRESET (ALL 30 DISTINCT!)
  switch (preset) {
    case 'classroom': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#16A34A' });
      // Large Green Chalkboard + chalk tray + alphabet strip
      addBox(scene, 4.4, 1.9, 0.12, -0.3, 2.25, -3.72, makeMat('#78350F', 0.6));
      addBox(scene, 4.12, 1.65, 0.14, -0.3, 2.25, -3.7, makeMat('#166534', 0.55));
      addBox(scene, 4.1, 0.24, 0.06, -0.3, 3.35, -3.72, makeMat('#FEF08A', 0.7), false, false);
      // 2 rows of colourful student desks
      [
        [-2.2, 1.5],
        [2.2, 1.5],
      ].forEach(([dx, dz]) => {
        addBox(scene, 1.1, 0.07, 0.65, dx, 0.68, dz, makeMat('#D97706', 0.55));
        addCyl(scene, 0.035, 0.035, 0.66, dx - 0.45, 0.33, dz - 0.24, makeMat('#475569', 0.4), 8);
        addCyl(scene, 0.035, 0.035, 0.66, dx + 0.45, 0.33, dz - 0.24, makeMat('#475569', 0.4), 8);
        addCyl(scene, 0.035, 0.035, 0.66, dx - 0.45, 0.33, dz + 0.24, makeMat('#475569', 0.4), 8);
        addCyl(scene, 0.035, 0.035, 0.66, dx + 0.45, 0.33, dz + 0.24, makeMat('#475569', 0.4), 8);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'wood', tablePos));
      break;
    }

    case 'bedroom': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#6366F1' });
      // Star & Moon bedroom poster on back wall
      addBox(scene, 1.4, 1.0, 0.06, -2.2, 2.35, -3.72, makeMat('#312E81', 0.5));
      const moon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), makeMat('#FDE047', 0.3, 0, '#FDE047', 0.5));
      moon.position.set(-2.2, 2.45, -3.66);
      scene.add(moon);
      // Wardrobe on right back
      addBox(scene, 1.35, 2.35, 0.65, -3.7, 1.18, -3.35, makeMat('#9A6B47', 0.62));
      scene.add(buildCenterDeskOrTable(env.accentColor, 'white-desk', tablePos));
      break;
    }

    case 'toy-shop': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#F97316' });
      // Striped shop sign banner along back wall
      for (let i = 0; i < 8; i++) {
        addBox(scene, 1.2, 0.48, 0.16, -4.2 + i * 1.2, 3.65, -3.65, makeMat(i % 2 === 0 ? '#EF4444' : '#FEF3C7', 0.5));
      }
      // Colourful toy display wall shelves
      [1.0, 1.85, 2.65].forEach((sy) => {
        addBox(scene, 4.4, 0.08, 0.45, -0.4, sy, -3.55, makeMat('#F59E0B', 0.55));
        ['#EF4444', '#3B82F6', '#10B981', '#A855F7', '#F97316'].forEach((tc, ti) => {
          const toy = new THREE.Mesh(
            ti % 2 === 0 ? new THREE.BoxGeometry(0.28, 0.32, 0.24) : new THREE.SphereGeometry(0.17, 12, 10),
            makeMat(tc, 0.4),
          );
          toy.position.set(-2.0 + ti * 0.82, sy + 0.22, -3.52);
          toy.castShadow = true;
          scene.add(toy);
        });
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'wood', tablePos));
      break;
    }

    case 'zoo-park': {
      addOutdoorHorizon(scene, 'park');
      // Safari sandy pathway
      addBox(scene, 14, 0.03, 2.6, 0, 0.015, 0.9, makeMat('#D6B78D', 0.9), false, true);
      // Wooden Zoo Entrance Arch
      addCyl(scene, 0.14, 0.16, 3.1, -2.1, 1.55, -3.4, makeMat('#78350F', 0.8), 10);
      addCyl(scene, 0.14, 0.16, 3.1, 2.1, 1.55, -3.4, makeMat('#78350F', 0.8), 10);
      addBox(scene, 4.7, 0.55, 0.24, 0, 3.15, -3.4, makeMat('#15803D', 0.65));
      // Lush zoo trees
      [
        [-4.5, -2.5, 1.15],
        [4.6, -2.2, 1.05],
        [-4.8, 2.4, 0.9],
        [4.8, 2.6, 0.95],
      ].forEach(([tx, tz, sc]) => {
        const t = buildStylizedTree(sc, '#15803D');
        t.position.set(tx, 0, tz);
        scene.add(t);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'picnic', tablePos));
      break;
    }

    case 'house-interior': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#0284C7' });
      // Kitchen cabinets & refrigerator on back wall
      addBox(scene, 3.6, 0.92, 0.72, -1.6, 0.46, -3.42, makeMat('#F8FAFC', 0.45));
      addBox(scene, 3.7, 0.08, 0.78, -1.6, 0.94, -3.4, makeMat('#64748B', 0.35, 0.2));
      addBox(scene, 3.6, 0.72, 0.42, -1.6, 2.35, -3.55, makeMat('#E0F2FE', 0.45));
      // Fridge
      addBox(scene, 0.95, 2.25, 0.78, 1.15, 1.125, -3.38, makeMat('#CBD5E1', 0.25, 0.35));
      addBox(scene, 0.06, 0.55, 0.06, 0.8, 1.5, -2.97, makeMat('#475569', 0.3, 0.6));
      scene.add(buildCenterDeskOrTable(env.accentColor, 'wood', tablePos));
      break;
    }

    case 'park-sunny': {
      addOutdoorHorizon(scene, 'park');
      // Blue duck pond
      const pond = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.1, 0.04, 28),
        makeMat('#38BDF8', 0.15, 0.12, '#0284C7', 0.15),
      );
      pond.position.set(-2.5, 0.02, -2.1);
      scene.add(pond);
      // Park jogging path
      addBox(scene, 14, 0.03, 2.2, 0, 0.015, 0.9, makeMat('#D6C7B2', 0.9), false, true);
      // Playground slide
      addBox(scene, 0.9, 1.35, 0.9, 3.2, 0.68, -2.4, makeMat('#F59E0B', 0.5));
      const chute = addBox(gHelper(scene), 0.55, 0.08, 1.85, 3.2, 0.76, -1.2, makeMat('#EF4444', 0.35));
      chute.rotation.x = 0.62;
      [
        [-4.6, -2.8, 1.15],
        [4.7, -2.6, 1.05],
        [-4.5, 2.6, 0.88],
      ].forEach(([tx, tz, sc]) => {
        const t = buildStylizedTree(sc, '#16A34A');
        t.position.set(tx, 0, tz);
        scene.add(t);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'picnic', tablePos));
      break;
    }

    case 'market-stalls': {
      addOutdoorHorizon(scene, 'urban');
      // Cobblestone market square
      addBox(scene, 13, 0.03, 9, 0, 0.014, 0, makeMat('#94A3B8', 0.88), false, true);
      // 3 colourful striped awnings along back row
      [
        [-3.2, '#EF4444'],
        [0.0, '#16A34A'],
        [3.2, '#F59E0B'],
      ].forEach(([sx, col]) => {
        const x = sx as number;
        const c = col as string;
        addBox(scene, 2.4, 0.86, 0.95, x, 0.43, -3.1, makeMat('#92400E', 0.72));
        addCyl(scene, 0.05, 0.05, 2.2, x - 1.1, 1.1, -3.45, makeMat('#78350F', 0.7), 8);
        addCyl(scene, 0.05, 0.05, 2.2, x + 1.1, 1.1, -3.45, makeMat('#78350F', 0.7), 8);
        const roof = addBox(scene, 2.6, 0.14, 1.35, x, 2.2, -3.0, makeMat(c, 0.55));
        roof.rotation.x = 0.22;
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'wood', tablePos));
      break;
    }

    case 'food-cafe': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#B45309' });
      // Cafe Bar Counter & Espresso Machine + Chalkboard Menu
      addBox(scene, 4.0, 1.05, 0.85, -1.0, 0.525, -3.2, makeMat('#78350F', 0.55));
      addBox(scene, 4.1, 0.08, 0.92, -1.0, 1.08, -3.2, makeMat('#FEF3C7', 0.35));
      addBox(scene, 0.72, 0.52, 0.46, -2.1, 1.36, -3.2, makeMat('#334155', 0.25, 0.7));
      addBox(scene, 2.8, 1.15, 0.08, -1.0, 2.55, -3.72, makeMat('#1E293B', 0.5));
      scene.add(buildCenterDeskOrTable(env.accentColor, 'wood', tablePos));
      break;
    }

    case 'daily-routine': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#0EA5E9' });
      // Large Morning Wall Clock
      const face = addCyl(scene, 0.48, 0.48, 0.08, -1.6, 2.75, -3.7, makeMat('#FFFFFF', 0.35), 24);
      face.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.05, 10, 24), makeMat('#0284C7', 0.4));
      rim.position.set(-1.6, 2.75, -3.68);
      scene.add(rim);
      // Daily schedule chart board
      addBox(scene, 2.1, 1.35, 0.08, 1.0, 2.45, -3.72, makeMat('#E0F2FE', 0.45));
      scene.add(buildCenterDeskOrTable(env.accentColor, 'white-desk', tablePos));
      break;
    }

    case 'airport-terminal': {
      addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: false, accentStripe: '#0284C7' });
      // Panoramic Terminal Glass Wall with runway & stylized aircraft visible
      const glassPanel = new THREE.Mesh(
        new THREE.BoxGeometry(8.6, 2.5, 0.08),
        makeMat('#7DD3FC', 0.12, 0.2, '#38BDF8', 0.28),
      );
      glassPanel.position.set(-0.5, 2.4, -3.72);
      scene.add(glassPanel);
      // Stylized white airplane parked outside window
      const planeGroup = new THREE.Group();
      addCyl(planeGroup, 0.26, 0.22, 2.4, 0, 0, 0, makeMat('#F8FAFC', 0.25, 0.2), 14).rotation.z = Math.PI / 2;
      addBox(planeGroup, 0.65, 0.06, 2.2, -0.1, 0, 0, makeMat('#0284C7', 0.35));
      addBox(planeGroup, 0.32, 0.58, 0.08, -1.0, 0.34, 0, makeMat('#0284C7', 0.35));
      planeGroup.position.set(-1.5, 1.9, -4.6);
      scene.add(planeGroup);
      // Departures LED Board
      addBox(scene, 2.6, 1.1, 0.12, 2.4, 2.85, -3.62, makeMat('#0F172A', 0.3));
      addBox(scene, 2.38, 0.88, 0.14, 2.4, 2.85, -3.6, makeMat('#0F172A', 0.2, 0.1, '#FACC15', 0.35));
      // Check-in counter
      scene.add(buildCenterDeskOrTable(env.accentColor, 'white-desk', tablePos));
      break;
    }

    case 'hospital-clinic': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#0D9488' });
      // Medical Cross Emblem on Back Wall
      addBox(scene, 0.72, 0.22, 0.06, -1.5, 2.75, -3.72, makeMat('#DC2626', 0.4));
      addBox(scene, 0.22, 0.72, 0.06, -1.5, 2.75, -3.72, makeMat('#DC2626', 0.4));
      // Eye-test vision chart
      addBox(scene, 0.85, 1.25, 0.06, 0.6, 2.45, -3.72, makeMat('#FFFFFF', 0.4));
      // Medicine cabinet
      addBox(scene, 1.5, 1.65, 0.52, -3.4, 0.825, -3.48, makeMat('#F8FAFC', 0.35));
      scene.add(buildCenterDeskOrTable(env.accentColor, 'white-desk', tablePos));
      break;
    }

    case 'around-town': {
      addOutdoorHorizon(scene, 'urban');
      // Asphalt road + white zebra crosswalk stripes
      addBox(scene, 16, 0.03, 3.2, 0, 0.015, 0.85, makeMat('#334155', 0.86), false, true);
      for (let z = -0.35; z <= 2.05; z += 0.48) {
        addBox(scene, 1.5, 0.034, 0.22, -0.5, 0.018, z, makeMat('#F8FAFC', 0.6), false, false);
      }
      // Town Bakery + Library Clocktower facades
      addBox(scene, 2.8, 2.5, 1.8, -3.0, 1.25, -2.7, makeMat('#F59E0B', 0.6));
      addBox(scene, 3.0, 0.16, 0.7, -3.0, 1.62, -1.5, makeMat('#DC2626', 0.5)).rotation.x = 0.22;
      addBox(scene, 2.8, 3.1, 1.8, 2.8, 1.55, -2.7, makeMat('#E2E8F0', 0.55));
      const clock = addCyl(scene, 0.36, 0.36, 0.08, 2.8, 2.65, -1.78, makeMat('#FFFFFF', 0.35), 20);
      clock.rotation.x = Math.PI / 2;
      // Traffic Light Pole
      addCyl(scene, 0.055, 0.07, 2.8, 0.8, 1.4, -1.2, makeMat('#334155', 0.4, 0.5), 10);
      addBox(scene, 0.28, 0.72, 0.24, 0.8, 2.5, -1.1, makeMat('#0F172A', 0.4));
      ['#EF4444', '#FACC15', '#22C55E'].forEach((c, idx) => {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), makeMat(c, 0.2, 0, c, idx === 2 ? 1.4 : 0.25));
        bulb.position.set(0.8, 2.7 - idx * 0.2, -0.96);
        scene.add(bulb);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'picnic', tablePos));
      break;
    }

    case 'holiday-adventure': {
      addOutdoorHorizon(scene, 'mountain');
      // Blue alpine lake on right
      const lake = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 0.04, 4.5),
        makeMat('#38BDF8', 0.12, 0.15, '#0284C7', 0.2),
      );
      lake.position.set(4.5, 0.02, -2.8);
      scene.add(lake);
      // Glowing stone campfire ring in center-left
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), makeMat('#64748B', 0.85));
        st.position.set(-1.6 + Math.cos(ang) * 0.42, 0.1, -0.6 + Math.sin(ang) * 0.42);
        scene.add(st);
      }
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.62, 8),
        makeMat('#F97316', 0.2, 0, '#FB923C', 2.2),
      );
      flame.position.set(-1.6, 0.36, -0.6);
      scene.add(flame);
      animatedParts.push({ object: flame, mode: 'flicker', speed: 6, baseY: 0.36 });
      // Pine trees
      [
        [-4.5, -2.6, 1.2],
        [-3.4, -3.5, 1.0],
        [4.8, 2.2, 1.05],
      ].forEach(([tx, tz, sc]) => {
        const pine = new THREE.Group();
        addCyl(pine, 0.1, 0.15, 0.9, 0, 0.45, 0, makeMat('#78350F', 0.85), 8);
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.4, 8), makeMat('#166534', 0.78));
        c1.position.y = 1.35;
        pine.add(c1);
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 8), makeMat('#15803D', 0.78));
        c2.position.y = 2.15;
        pine.add(c2);
        pine.position.set(tx, 0, tz);
        pine.scale.setScalar(sc);
        scene.add(pine);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'picnic', tablePos));
      break;
    }

    case 'restaurant': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#9A3412' });
      // Warm dining tables with white linen cloths & wine rack on back wall
      addBox(scene, 3.2, 2.0, 0.42, -1.8, 1.0, -3.52, makeMat('#5C2D16', 0.6));
      [-2.4, 2.4].forEach((tx) => {
        addCyl(scene, 0.65, 0.65, 0.06, tx, 0.76, -1.5, makeMat('#FFFFFF', 0.55), 20);
        addCyl(scene, 0.08, 0.24, 0.74, tx, 0.37, -1.5, makeMat('#451A03', 0.6), 12);
        // Candle centerpiece
        addCyl(scene, 0.04, 0.04, 0.18, tx, 0.88, -1.5, makeMat('#FEF3C7', 0.4, 0, '#F59E0B', 0.9), 10);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'marble', tablePos));
      break;
    }

    case 'shopping-mall': {
      addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: false, accentStripe: '#0D9488' });
      // Upper mezzanine balcony + glass balustrade + diagonal escalator
      addBox(scene, 10.6, 0.22, 1.35, 0, 2.95, -3.15, makeMat('#CBD5E1', 0.4));
      addBox(scene, 10.6, 0.65, 0.06, 0, 3.38, -2.5, new THREE.MeshPhysicalMaterial({ color: '#BAE6FD', transparent: true, opacity: 0.45 }));
      const esc = addBox(scene, 1.05, 0.18, 3.6, -0.4, 1.48, -2.2, makeMat('#475569', 0.35, 0.5));
      esc.rotation.x = -0.58;
      scene.add(buildCenterDeskOrTable(env.accentColor, 'marble', tablePos));
      break;
    }

    case 'public-transport': {
      addOutdoorHorizon(scene, 'urban');
      // Transit bus lane + raised station platform
      addBox(scene, 16, 0.04, 3.4, 0, 0.02, -2.1, makeMat('#334155', 0.85), false, true);
      addBox(scene, 12, 0.18, 4.4, 0, 0.09, 1.6, makeMat('#CBD5E1', 0.72), false, true);
      // Yellow safety tactile strip
      addBox(scene, 12, 0.02, 0.22, 0, 0.19, -0.45, makeMat('#FACC15', 0.55), false, false);
      // Detailed 3D Electric Bus parked at Bay 2!
      const bus = new THREE.Group();
      addBox(bus, 4.4, 1.68, 1.55, 0, 1.15, 0, makeMat('#0284C7', 0.35, 0.15));
      addBox(bus, 4.1, 0.68, 1.58, 0, 1.42, 0, makeMat('#BAE6FD', 0.15, 0.2, '#7DD3FC', 0.25));
      addBox(bus, 1.8, 0.22, 0.08, 0, 1.9, 0.78, makeMat('#0F172A', 0.3, 0, '#FACC15', 0.4));
      [-1.4, 1.4].forEach((wx) => {
        [-0.78, 0.78].forEach((wz) => {
          const w = addCyl(bus, 0.34, 0.34, 0.18, wx, 0.34, wz, makeMat('#0F172A', 0.8), 16);
          w.rotation.x = Math.PI / 2;
        });
      });
      bus.position.set(1.8, 0, -2.2);
      scene.add(bus);
      scene.add(buildCenterDeskOrTable(env.accentColor, 'tech', tablePos));
      break;
    }

    case 'hotel-lobby': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#B45309' });
      // Grand Marble Reception Backdrop + Brass Chandelier
      addBox(scene, 4.4, 2.4, 0.12, -0.3, 2.1, -3.72, makeMat('#1E293B', 0.35));
      addBox(scene, 2.4, 0.36, 0.14, -0.3, 2.95, -3.68, makeMat('#D97706', 0.25, 0.7));
      // Brass Chandelier overhead
      const chand = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 10, 28), makeMat('#F59E0B', 0.2, 0.8, '#FDE047', 0.55));
      chand.rotation.x = Math.PI / 2;
      chand.position.set(0, 3.65, -0.6);
      scene.add(chand);
      scene.add(buildCenterDeskOrTable(env.accentColor, 'marble', tablePos));
      break;
    }

    case 'travel-agency': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#2563EB' });
      // World Map Feature Wall with glowing destination pins
      addBox(scene, 4.8, 2.2, 0.1, -0.3, 2.25, -3.72, makeMat('#0369A1', 0.45));
      [
        [-1.6, 2.55, 1.0, 0.7],
        [0.1, 2.45, 1.3, 0.8],
        [1.4, 2.0, 0.9, 0.65],
      ].forEach(([cx, cy, cw, ch]) => {
        addBox(scene, cw, ch, 0.13, cx, cy, -3.68, makeMat('#22C55E', 0.65), false, false);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'white-desk', tablePos));
      break;
    }

    case 'healthy-living': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#059669' });
      // Yoga mats on floor
      [-2.1, -1.1].forEach((mx, idx) => {
        addBox(scene, 0.68, 0.03, 1.75, mx, 0.032, 1.15, makeMat(idx === 0 ? '#10B981' : '#0EA5E9', 0.8), false, true);
      });
      // Wall mirror + nutrition pyramid board
      addBox(scene, 3.6, 2.0, 0.08, -0.8, 2.1, -3.72, makeMat('#BAE6FD', 0.08, 0.75));
      scene.add(buildCenterDeskOrTable(env.accentColor, 'white-desk', tablePos));
      break;
    }

    case 'eco-protection': {
      addOutdoorHorizon(scene, 'eco');
      addBox(scene, 13, 0.03, 2.4, 0, 0.015, 0.9, makeMat('#CBD5E1', 0.85), false, true);
      // Solar array canopy
      const solar = addBox(scene, 3.2, 0.1, 1.6, 2.8, 2.2, -2.6, makeMat('#1D4ED8', 0.2, 0.55));
      solar.rotation.x = 0.25;
      addCyl(scene, 0.07, 0.09, 2.2, 1.7, 1.1, -2.6, makeMat('#475569', 0.4, 0.5), 10);
      addCyl(scene, 0.07, 0.09, 2.2, 3.9, 1.1, -2.6, makeMat('#475569', 0.4, 0.5), 10);
      // Trees
      [
        [-4.5, -2.4, 1.15],
        [-3.2, -3.2, 0.95],
        [4.8, 2.2, 1.0],
      ].forEach(([tx, tz, sc]) => {
        const t = buildStylizedTree(sc, '#15803D');
        t.position.set(tx, 0, tz);
        scene.add(t);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'picnic', tablePos));
      break;
    }

    case 'school-activities': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#4F46E5' });
      // Club Fair Banner + Colourful Pennants
      addBox(scene, 5.2, 0.58, 0.1, -0.2, 3.35, -3.7, makeMat('#4F46E5', 0.45));
      ['#F59E0B', '#10B981', '#EC4899', '#0EA5E9', '#8B5CF6'].forEach((col, i) => {
        addBox(scene, 0.72, 0.9, 0.06, -2.2 + i * 1.1, 2.1, -3.72, makeMat(col, 0.55));
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'white-desk', tablePos));
      break;
    }

    case 'job-interview-office': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#1E293B' });
      // Panoramic City Skyline Window Panel on back wall
      addBox(scene, 5.4, 2.3, 0.08, -0.6, 2.25, -3.72, makeMat('#93C5FD', 0.15, 0.25, '#BAE6FD', 0.22));
      [-2.4, -1.4, -0.3, 0.8, 1.6].forEach((bx, i) => {
        const h = 0.9 + (i % 3) * 0.45;
        addBox(scene, 0.62, h, 0.1, bx, 1.1 + h / 2, -3.68, makeMat('#334155', 0.5), false, false);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'tech', tablePos));
      break;
    }

    case 'smart-city': {
      addOutdoorHorizon(scene, 'urban');
      // Smart transit plaza + glowing bike/shuttle lane
      addBox(scene, 16, 0.03, 3.0, 0, 0.015, 0.85, makeMat('#334155', 0.82), false, true);
      addBox(scene, 16, 0.034, 0.18, 0, 0.02, 0.85, makeMat('#38BDF8', 0.2, 0.2, '#38BDF8', 0.65), false, false);
      // 2 Green Eco Sky-Towers
      [-3.4, 3.2].forEach((tx, idx) => {
        const h = idx === 0 ? 4.2 : 3.6;
        addBox(scene, 1.9, h, 1.7, tx, h / 2, -2.9, makeMat('#0F766E', 0.35, 0.35));
        addBox(scene, 1.7, h - 0.6, 1.74, tx, h / 2, -2.9, makeMat('#7DD3FC', 0.15, 0.3, '#38BDF8', 0.2));
        addBox(scene, 1.8, 0.22, 1.6, tx, h + 0.11, -2.9, makeMat('#22C55E', 0.8));
      });
      // Autonomous Electric Shuttle Pod
      const pod = new THREE.Group();
      addBox(pod, 2.2, 1.25, 1.25, 0, 0.82, 0, makeMat('#F8FAFC', 0.25, 0.2));
      addBox(pod, 1.95, 0.56, 1.28, 0, 0.98, 0, makeMat('#0EA5E9', 0.12, 0.3, '#38BDF8', 0.3));
      pod.position.set(0.2, 0, -2.4);
      scene.add(pod);
      scene.add(buildCenterDeskOrTable(env.accentColor, 'tech', tablePos));
      break;
    }

    case 'heritage-museum': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: false, accentStripe: '#92400E' });
      // Classical Marble Columns along back gallery
      [-4.2, -1.6, 1.6, 4.2].forEach((cx) => {
        addCyl(scene, 0.22, 0.24, 3.9, cx, 1.95, -3.45, makeMat('#E7E5E4', 0.4), 16);
        addBox(scene, 0.6, 0.18, 0.6, cx, 0.09, -3.45, makeMat('#D6D3D1', 0.45));
        addBox(scene, 0.6, 0.18, 0.6, cx, 3.9, -3.45, makeMat('#D6D3D1', 0.45));
      });
      // Gold-framed heritage paintings
      [-2.9, 0.0, 2.9].forEach((px, i) => {
        addBox(scene, 1.35, 1.0, 0.08, px, 2.25, -3.72, makeMat('#B45309', 0.35, 0.55));
        addBox(scene, 1.15, 0.8, 0.1, px, 2.25, -3.7, makeMat(['#0F766E', '#9A3412', '#1D4ED8'][i], 0.55));
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'marble', tablePos));
      break;
    }

    case 'tech-life-lab': {
      addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: false, accentStripe: '#4F46E5' });
      // Glowing AI Server Racks on left-back
      [-3.2, -1.9].forEach((sx) => {
        addBox(scene, 0.95, 2.55, 0.78, sx, 1.275, -3.35, makeMat('#0F172A', 0.35, 0.5));
        for (let r = 0; r < 6; r++) {
          addBox(scene, 0.72, 0.07, 0.05, sx, 0.55 + r * 0.34, -2.94, makeMat('#38BDF8', 0.2, 0.1, '#38BDF8', 0.9), false, false);
        }
      });
      // Smart Holographic Wall Display
      addBox(scene, 3.0, 1.65, 0.1, 1.1, 2.25, -3.7, makeMat('#1E1B4B', 0.25, 0.2, '#6366F1', 0.32));
      scene.add(buildCenterDeskOrTable(env.accentColor, 'tech', tablePos));
      break;
    }

    case 'business-meeting': {
      winGlassMat = addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true, accentStripe: '#0F172A' });
      // Widescreen Financial KPI Display on back wall
      addBox(scene, 4.6, 2.0, 0.12, -0.2, 2.35, -3.7, makeMat('#0F172A', 0.3));
      addBox(scene, 4.35, 1.75, 0.14, -0.2, 2.35, -3.68, makeMat('#1E293B', 0.25));
      // Rising KPI bars on screen
      ['#38BDF8', '#22C55E', '#6366F1', '#F59E0B', '#10B981'].forEach((c, i) => {
        const h = 0.35 + i * 0.22;
        addBox(scene, 0.36, h, 0.05, -1.4 + i * 0.62, 1.65 + h / 2, -3.6, makeMat(c, 0.3, 0, c, 0.55), false, false);
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'tech', tablePos));
      break;
    }

    case 'international-conference': {
      addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: false, accentStripe: '#0284C7' });
      // Raised Diplomatic Stage + Massive Summit Backdrop Screen + Flags
      addBox(scene, 8.8, 0.34, 2.8, 0, 0.17, -2.4, makeMat('#334155', 0.45));
      addBox(scene, 6.2, 2.5, 0.12, 0, 2.35, -3.68, makeMat('#0369A1', 0.3, 0.1, '#0284C7', 0.4));
      // Summit Globe Emblem on Screen
      const emblem = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 10, 28), makeMat('#F8FAFC', 0.2, 0.3, '#E0F2FE', 0.5));
      emblem.position.set(0, 2.4, -3.58);
      scene.add(emblem);
      // 6 International Flag Poles along stage back
      ['#DC2626', '#2563EB', '#16A34A', '#F59E0B', '#0EA5E9', '#7C3AED'].forEach((fc, i) => {
        const fx = -3.7 + (i < 3 ? i * 0.42 : 5.6 + (i - 3) * 0.42);
        addCyl(scene, 0.025, 0.03, 2.6, fx, 1.5, -3.35, makeMat('#CBD5E1', 0.3, 0.7), 8);
        addBox(scene, 0.34, 0.52, 0.04, fx + 0.16, 2.42, -3.35, makeMat(fc, 0.55));
      });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'tech', tablePos));
      break;
    }

    case 'sustainable-development': {
      addOutdoorHorizon(scene, 'eco');
      addBox(scene, 14, 0.03, 2.4, 0, 0.015, 0.9, makeMat('#CBD5E1', 0.82), false, true);
      // Tall Spinning Wind Turbine
      addCyl(scene, 0.12, 0.22, 4.4, -3.2, 2.2, -3.0, makeMat('#F8FAFC', 0.35), 14);
      const rotor = new THREE.Group();
      rotor.position.set(-3.2, 4.4, -2.82);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 0.05), makeMat('#F8FAFC', 0.3));
        blade.position.y = 0.72;
        const pivot = new THREE.Group();
        pivot.rotation.z = (b * Math.PI * 2) / 3;
        pivot.add(blade);
        rotor.add(pivot);
      }
      scene.add(rotor);
      animatedParts.push({ object: rotor, mode: 'spin-z', speed: 1.4, baseY: 4.4 });
      // Glass Vertical Farm Greenhouse
      addBox(scene, 2.6, 2.4, 1.8, 3.0, 1.2, -2.8, new THREE.MeshPhysicalMaterial({ color: '#A7F3D0', transparent: true, opacity: 0.42, roughness: 0.15 }));
      [0.6, 1.3, 2.0].forEach((gy) => addBox(scene, 2.2, 0.14, 1.3, 3.0, gy, -2.8, makeMat('#16A34A', 0.75)));
      scene.add(buildCenterDeskOrTable(env.accentColor, 'tech', tablePos));
      break;
    }

    case 'global-challenges': {
      addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: false, accentStripe: '#38BDF8' });
      // Triple Curved Global Telemetry Screens on back wall
      [
        [-3.0, 0.26, '#0284C7'],
        [0, 0, '#0F766E'],
        [3.0, -0.26, '#4338CA'],
      ].forEach(([sx, rotY, col]) => {
        const scr = addBox(scene, 2.6, 1.75, 0.1, sx as number, 2.35, -3.45, makeMat(col as string, 0.25, 0.15, col as string, 0.42));
        scr.rotation.y = rotY as number;
      });
      // Central Rotating Holographic Globe Pedestal (behind table)
      const globeGroup = new THREE.Group();
      const earth = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 24, 20),
        makeMat('#0284C7', 0.25, 0.2, '#38BDF8', 0.48),
      );
      globeGroup.add(earth);
      const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.025, 8, 32), makeMat('#38BDF8', 0.2, 0.4, '#38BDF8', 0.7));
      orbit.rotation.x = 1.1;
      globeGroup.add(orbit);
      globeGroup.position.set(0, 1.55, -1.7);
      scene.add(globeGroup);
      animatedParts.push({ object: globeGroup, mode: 'spin-y', speed: 0.55, baseY: 1.55 });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'tech', tablePos));
      break;
    }

    default: {
      // Type-safe exhaustive guard (never falls back to Living Room)
      addIndoorShell(scene, wallColor, trimColor, floorAccentColor, { withWindow: true });
      scene.add(buildCenterDeskOrTable(env.accentColor, 'white-desk', tablePos));
      break;
    }
  }

  // 2. BUILD DEDICATED INTERACTIVE 3D ANCHORS FOR EVERY CUSTOM-ACTION / INSPECT OBJECT
  // (toggle-lamp, toggle-door, pick-book, moveable are wired by VirtualWorld3DEngine core rigs)
  env.interactiveObjects.forEach((spec) => {
    if (
      spec.interactiveType === 'toggle-lamp' ||
      spec.interactiveType === 'toggle-door' ||
      spec.interactiveType === 'pick-book' ||
      spec.interactiveType === 'moveable'
    ) {
      return;
    }
    const handle = buildInteractiveAnchorForSpec(spec, preset);
    scene.add(handle.group);
    interactiveHandles.set(spec.id, handle);
  });

  return {
    winGlassMat,
    animatedParts,
    interactiveHandles,
    tableSurfacePos: new THREE.Vector3(tablePos[0], 0.74, tablePos[2]),
  };
}

function gHelper(scene: THREE.Scene): THREE.Scene {
  return scene;
}
