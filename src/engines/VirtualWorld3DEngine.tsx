import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { VirtualWorldEnv } from '../types';

export interface VirtualWorld3DHandle {
  resetScene: () => void;
  toggleAutoRotate: () => boolean;
  zoomIn: () => void;
  zoomOut: () => void;
  togglePanMode: () => boolean;
  nudgeMovable: (dx: number, dz: number) => void;
  placeBallOnTable: () => void;
  placeBallUnderTable: () => void;
  getStateSnapshot: () => {
    ballPos: { x: number; y: number; z: number };
    avatarPos: { x: number; y: number; z: number };
  };
}

interface VirtualWorld3DEngineProps {
  env: VirtualWorldEnv;
  targetPosition?: { x: number; y: number; z: number };
  focusMovable: 'ball' | 'avatar';
  onObjectClicked?: (label: string) => void;
  onPositionChanged?: (snapshot: {
    ballPos: { x: number; y: number; z: number };
    avatarPos: { x: number; y: number; z: number };
  }) => void;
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

/** Composite Wooden Table (6 parts, bottom-grounded at y = 0) */
function buildCompositeTable(accentHex: string): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Wooden Table';

  const woodMat = new THREE.MeshStandardMaterial({ color: '#A16236', roughness: 0.62, metalness: 0.05 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#6E3F1E', roughness: 0.7 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.45), woodMat);
  top.position.set(0, 0.88, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 1.2), darkWoodMat);
  apron.position.set(0, 0.76, 0);
  group.add(apron);

  const legGeo = new THREE.CylinderGeometry(0.06, 0.045, 0.82, 12);
  const legOffsets: Array<[number, number]> = [
    [-0.98, -0.56],
    [0.98, -0.56],
    [-0.98, 0.56],
    [0.98, 0.56],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, darkWoodMat);
    leg.position.set(lx, 0.41, lz);
    leg.castShadow = true;
    group.add(leg);
  });

  // Table lamp prop (3 parts)
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.5, roughness: 0.35 }),
  );
  lampBase.position.set(-0.78, 0.99, -0.35);
  group.add(lampBase);

  const lampStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.36, 10),
    new THREE.MeshStandardMaterial({ color: '#64748B', metalness: 0.6, roughness: 0.3 }),
  );
  lampStem.position.set(-0.78, 1.18, -0.35);
  group.add(lampStem);

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.25, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45, side: THREE.DoubleSide }),
  );
  lampShade.position.set(-0.78, 1.4, -0.35);
  group.add(lampShade);

  return group;
}

/** Composite Layered Tree (6 parts — organic trunk + multi-sphere foliage, never a bare lollipop) */
function buildCompositeTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Green Tree';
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

/** Composite Architectural Building / Eco-Tower / Corner Bookstore (8+ parts) */
function buildCompositeBuilding(variant: 'shop' | 'eco-tower' | 'museum', accentHex: string): THREE.Group {
  const g = new THREE.Group();
  g.name = variant === 'shop' ? 'Corner Bookstore' : variant === 'eco-tower' ? 'Eco Smart Tower' : 'Heritage Pavilion';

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

  // Glass windows grid
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: variant === 'eco-tower' ? '#7DD3FC' : '#FEF3C7',
    roughness: 0.12,
    metalness: 0.1,
    transmission: 0.15,
  });
  const rows = variant === 'eco-tower' ? 3 : 1;
  for (let r = 0; r < rows; r++) {
    for (let c = -1; c <= 1; c += 2) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.06), glassMat);
      win.position.set(c * 0.45, 1.05 + r * 0.92, bodyD / 2 + 0.02);
      g.add(win);
    }
  }

  // Entrance door
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.95, 0.08),
    new THREE.MeshStandardMaterial({ color: '#451A03', roughness: 0.6 }),
  );
  door.position.set(0, 0.64, bodyD / 2 + 0.03);
  g.add(door);

  // Striped awning or rooftop solar garden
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

    const solarPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.06, 0.75),
      new THREE.MeshStandardMaterial({ color: '#1E3A8A', metalness: 0.6, roughness: 0.25 }),
    );
    solarPanel.position.set(0, 0.16 + bodyH + 0.35, 0);
    solarPanel.rotation.x = 0.3;
    g.add(solarPanel);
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

/** Composite Student Avatar (9 parts, grounded at y = 0) */
function buildCharacterAvatar(shirtHex: string): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Student Character';

  const skinMat = new THREE.MeshStandardMaterial({ color: '#F5C6A0', roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#2B1F19', roughness: 0.8 });

  // Left & right legs + shoes
  [-0.12, 0.12].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.52, 10), pantsMat);
    leg.position.set(lx, 0.3, 0);
    leg.castShadow = true;
    g.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.5 }));
    shoe.position.set(lx, 0.04, 0.04);
    g.add(shoe);
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.34, 6, 12), shirtMat);
  torso.position.y = 0.82;
  torso.castShadow = true;
  g.add(torso);

  // Arms
  [-0.28, 0.28].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.3, 4, 8), shirtMat);
    arm.position.set(ax, 0.82, 0);
    arm.rotation.z = ax < 0 ? 0.18 : -0.18;
    g.add(arm);
  });

  // Head + Hair Cap
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), skinMat);
  head.position.y = 1.32;
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.225, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 1.35, -0.02);
  g.add(hair);

  // Eyes
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.2 });
  [-0.07, 0.07].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeMat);
    eye.position.set(ex, 1.33, 0.19);
    g.add(eye);
  });

  // Ground indicator ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.4, 24),
    new THREE.MeshBasicMaterial({ color: '#38BDF8', side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  g.add(ring);

  return g;
}

/** Interactive Movable Object (Red Soccer Ball / Smart Eco Module, 3 parts) */
function buildInteractiveItem(isFutureCity: boolean): THREE.Group {
  const g = new THREE.Group();
  g.name = isFutureCity ? 'Green Smart Module' : 'Red Soccer Ball';

  if (isFutureCity) {
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.42, 6),
      new THREE.MeshStandardMaterial({ color: '#0D9488', roughness: 0.3, metalness: 0.4 }),
    );
    core.position.y = 0.21;
    core.castShadow = true;
    g.add(core);

    const canopy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.1, 6),
      new THREE.MeshStandardMaterial({ color: '#22C55E', roughness: 0.6 }),
    );
    canopy.position.y = 0.46;
    g.add(canopy);
  } else {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 20, 18),
      new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.35, metalness: 0.08 }),
    );
    sphere.position.y = 0.26;
    sphere.castShadow = true;
    g.add(sphere);

    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.255, 0.022, 8, 24),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 }),
    );
    stripe.position.y = 0.26;
    g.add(stripe);
  }

  return g;
}

export const VirtualWorld3DEngine = React.forwardRef<VirtualWorld3DHandle, VirtualWorld3DEngineProps>(
  ({ env, targetPosition, focusMovable, onObjectClicked, onPositionChanged }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [webglUnavailable, setWebglUnavailable] = useState(false);

    const apiRef = useRef<{
      controls: OrbitControls | null;
      camera: THREE.PerspectiveCamera | null;
      ballGroup: THREE.Group | null;
      avatarGroup: THREE.Group | null;
      requestRender: () => void;
      panMode: boolean;
    }>({
      controls: null,
      camera: null,
      ballGroup: null,
      avatarGroup: null,
      requestRender: () => {},
      panMode: false,
    });

    const emitSnapshot = () => {
      const b = apiRef.current.ballGroup?.position;
      const a = apiRef.current.avatarGroup?.position;
      if (b && a && onPositionChanged) {
        onPositionChanged({
          ballPos: { x: Number(b.x.toFixed(2)), y: Number(b.y.toFixed(2)), z: Number(b.z.toFixed(2)) },
          avatarPos: { x: Number(a.x.toFixed(2)), y: Number(a.y.toFixed(2)), z: Number(a.z.toFixed(2)) },
        });
      }
    };

    useImperativeHandle(ref, () => ({
      resetScene: () => {
        if (apiRef.current.ballGroup) {
          apiRef.current.ballGroup.position.set(-2.1, 0, 1.5);
        }
        if (apiRef.current.avatarGroup) {
          apiRef.current.avatarGroup.position.set(-2.3, 0, 1.8);
          apiRef.current.avatarGroup.rotation.y = 0.4;
        }
        if (apiRef.current.camera && apiRef.current.controls) {
          apiRef.current.camera.position.set(0, 4.6, 7.2);
          apiRef.current.controls.target.set(0, 0.9, 0);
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
        if (dir.length() > 3.2) {
          apiRef.current.camera.position.addScaledVector(dir.normalize(), 1.0);
          apiRef.current.controls.update();
          apiRef.current.requestRender();
        }
      },
      zoomOut: () => {
        if (!apiRef.current.camera || !apiRef.current.controls) return;
        const dir = new THREE.Vector3().subVectors(apiRef.current.camera.position, apiRef.current.controls.target);
        if (dir.length() < 15) {
          apiRef.current.camera.position.addScaledVector(dir.normalize(), 1.1);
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
        const target = focusMovable === 'ball' ? apiRef.current.ballGroup : apiRef.current.avatarGroup;
        if (!target) return;
        target.position.x = THREE.MathUtils.clamp(target.position.x + dx, -4.4, 4.4);
        target.position.z = THREE.MathUtils.clamp(target.position.z + dz, -3.8, 3.8);
        if (focusMovable === 'avatar' && (dx !== 0 || dz !== 0)) {
          target.rotation.y = Math.atan2(dx, dz);
        }
        emitSnapshot();
        apiRef.current.requestRender();
      },
      placeBallOnTable: () => {
        if (!apiRef.current.ballGroup) return;
        apiRef.current.ballGroup.position.set(0, 0.95, 0);
        emitSnapshot();
        apiRef.current.requestRender();
      },
      placeBallUnderTable: () => {
        if (!apiRef.current.ballGroup) return;
        apiRef.current.ballGroup.position.set(0, 0.0, 0);
        emitSnapshot();
        apiRef.current.requestRender();
      },
      getStateSnapshot: () => ({
        ballPos: apiRef.current.ballGroup
          ? {
              x: Number(apiRef.current.ballGroup.position.x.toFixed(2)),
              y: Number(apiRef.current.ballGroup.position.y.toFixed(2)),
              z: Number(apiRef.current.ballGroup.position.z.toFixed(2)),
            }
          : { x: 0, y: 0, z: 0 },
        avatarPos: apiRef.current.avatarGroup
          ? {
              x: Number(apiRef.current.avatarGroup.position.x.toFixed(2)),
              y: Number(apiRef.current.avatarGroup.position.y.toFixed(2)),
              z: Number(apiRef.current.avatarGroup.position.z.toFixed(2)),
            }
          : { x: 0, y: 0, z: 0 },
      }),
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      let renderer: THREE.WebGLRenderer;
      try {
        // Probe software WebGL first
        const probeCanvas = document.createElement('canvas');
        const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!probeGl) {
          setWebglUnavailable(true);
          return;
        }
        const isSoftwareGl = detectSoftwareWebGL(probeGl);
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        });
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.04;
        renderer.shadowMap.enabled = !isSoftwareGl;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      } catch {
        setWebglUnavailable(true);
        return;
      }

      const isSoftwareGl = detectSoftwareWebGL(renderer.getContext());
      setWebglUnavailable(false);

      const width = container.clientWidth || 720;
      const height = container.clientHeight || 420;
      renderer.setSize(width, height);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(env.skyColor);
      scene.fog = new THREE.Fog(env.skyColor, 12, 32);

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 80);
      camera.position.set(0, 4.6, 7.2);

      // IBL RoomEnvironment for physically based metallic/glossy shading
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();

      // Balanced Three-Point Educational Studio Lighting
      const hemi = new THREE.HemisphereLight('#E0F2FE', '#927962', 0.9);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#FFF7ED', 1.65);
      keyLight.position.set(6, 9, 6);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 26;
        keyLight.shadow.camera.left = -7;
        keyLight.shadow.camera.right = 7;
        keyLight.shadow.camera.top = 7;
        keyLight.shadow.camera.bottom = -7;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#BAE6FD', 0.45);
      rimLight.position.set(-6, 5, -5);
      scene.add(rimLight);

      // Ground plane + subtle architectural grid
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 24),
        new THREE.MeshStandardMaterial({ color: env.groundColor, roughness: 0.85 }),
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      ground.name = 'Ground';
      scene.add(ground);

      // Indoor back & side walls for interior themes (NO indoor sun!)
      if (env.isIndoor) {
        const wallMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.9 });
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 4.4, 0.2), wallMat);
        backWall.position.set(0, 2.2, -4.2);
        backWall.receiveShadow = true;
        scene.add(backWall);

        // Chalkboard or Smart Presentation Wall
        const boardFrame = new THREE.Mesh(
          new THREE.BoxGeometry(4.2, 1.9, 0.14),
          new THREE.MeshStandardMaterial({ color: env.stage === 'primary' ? '#92400E' : '#1E293B', roughness: 0.5 }),
        );
        boardFrame.position.set(0, 2.2, -4.04);
        scene.add(boardFrame);

        const boardFace = new THREE.Mesh(
          new THREE.BoxGeometry(3.9, 1.65, 0.16),
          new THREE.MeshStandardMaterial({ color: env.stage === 'primary' ? '#166534' : '#0F172A', roughness: 0.45 }),
        );
        boardFace.position.set(0, 2.2, -4.02);
        boardFace.name = env.stage === 'primary' ? 'Green Chalkboard' : 'Smart Display Board';
        scene.add(boardFace);
      } else {
        // Outdoor street or eco-pathway
        const road = new THREE.Mesh(
          new THREE.PlaneGeometry(14, 2.2),
          new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.85 }),
        );
        road.rotation.x = -Math.PI / 2;
        road.position.set(0, 0.015, 0.8);
        road.receiveShadow = true;
        scene.add(road);
      }

      // Centre focal wooden table / urban plaza pad
      const table = buildCompositeTable(env.accentColor);
      table.position.set(0, 0, 0);
      scene.add(table);

      // Context-specific architectural props
      const isFuture = env.scenePreset === 'future-city' || env.scenePreset === 'future-transit' || env.scenePreset === 'climate-lab';
      const isShop = env.scenePreset === 'neighbourhood' || env.scenePreset === 'traffic-junction' || env.scenePreset === 'transport-street';

      if (!env.isIndoor) {
        const building = buildCompositeBuilding(isFuture ? 'eco-tower' : isShop ? 'shop' : 'museum', env.accentColor);
        building.position.set(2.9, 0, -2.2);
        scene.add(building);

        const treeLeft = buildCompositeTree(0.95);
        treeLeft.position.set(-3.4, 0, -2.0);
        scene.add(treeLeft);

        const treeRight = buildCompositeTree(0.8);
        treeRight.position.set(4.1, 0, 1.6);
        scene.add(treeRight);
      } else {
        // Indoor bookshelf / museum pedestal
        const shelf = new THREE.Group();
        shelf.name = 'Bookshelf';
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 2.1, 0.48),
          new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.7 }),
        );
        frame.position.y = 1.05;
        frame.castShadow = true;
        shelf.add(frame);
        ['#EF4444', '#2563EB', '#10B981', '#F59E0B'].forEach((col, i) => {
          const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.34, 0.3),
            new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }),
          );
          book.position.set(-0.36 + i * 0.24, 1.45, 0.14);
          shelf.add(book);
        });
        shelf.position.set(3.2, 0, -2.6);
        scene.add(shelf);
      }

      // Glowing target zone ring for spatial tasks
      const targetPos = targetPosition || { x: 2.5, y: 0.04, z: -1.5 };
      const targetPad = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.72, 32),
        new THREE.MeshBasicMaterial({ color: '#10B981', side: THREE.DoubleSide }),
      );
      targetPad.rotation.x = -Math.PI / 2;
      targetPad.position.set(targetPos.x, Math.max(0.03, targetPos.y), targetPos.z);
      targetPad.name = 'Target Zone';
      scene.add(targetPad);

      // Interactive movable object (Ball or Eco Module)
      const ballGroup = buildInteractiveItem(isFuture);
      ballGroup.position.set(-2.1, 0, 1.5);
      scene.add(ballGroup);

      // Movable Student Character Avatar
      const avatarGroup = buildCharacterAvatar(env.accentColor);
      avatarGroup.position.set(-2.3, 0, 1.8);
      avatarGroup.rotation.y = 0.5;
      scene.add(avatarGroup);

      // OrbitControls
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI * 0.47;
      controls.minDistance = 3.0;
      controls.maxDistance = 15.0;
      controls.target.set(0, 0.9, 0);
      controls.update();

      // Coalesced render scheduling + software WebGL pacing
      let pendingRaf = 0;
      let pendingTimeout = 0;
      let disposed = false;

      const drawFrame = () => {
        if (disposed) return;
        const needsMore = controls.update();
        renderer.render(scene, camera);
        if (controls.autoRotate || needsMore) {
          if (isSoftwareGl) {
            pendingTimeout = window.setTimeout(() => {
              if (!disposed) requestRender();
            }, 90);
          } else {
            requestRender();
          }
        }
      };

      const requestRender = () => {
        if (disposed || pendingRaf) return;
        pendingRaf = requestAnimationFrame(() => {
          pendingRaf = 0;
          drawFrame();
        });
      };

      controls.addEventListener('change', requestRender);

      apiRef.current = {
        controls,
        camera,
        ballGroup,
        avatarGroup,
        requestRender,
        panMode: false,
      };

      // Raycasting click-to-interact / click-to-move
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

      const handlePointerDown = (ev: PointerEvent) => {
        if (ev.button !== 0) return;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        const hits = raycaster.intersectObjects(scene.children, true);
        if (hits.length > 0) {
          let curr: THREE.Object3D | null = hits[0].object;
          while (curr && !curr.name) curr = curr.parent;
          if (curr?.name && curr.name !== 'Ground') {
            onObjectClicked?.(curr.name);
          }
        }

        // If Shift+Click or double click on ground/table, move active object directly
        if (ev.shiftKey) {
          const hitPoint = new THREE.Vector3();
          if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
            const movable = focusMovable === 'ball' ? ballGroup : avatarGroup;
            movable.position.x = THREE.MathUtils.clamp(hitPoint.x, -4.4, 4.4);
            movable.position.z = THREE.MathUtils.clamp(hitPoint.z, -3.8, 3.8);
            movable.position.y = 0;
            emitSnapshot();
            requestRender();
          }
        }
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
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      // Resize observer
      const ro = new ResizeObserver(() => {
        if (disposed || !container) return;
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      });
      ro.observe(container);

      emitSnapshot();
      requestRender();

      return () => {
        disposed = true;
        if (pendingRaf) cancelAnimationFrame(pendingRaf);
        if (pendingTimeout) clearTimeout(pendingTimeout);
        ro.disconnect();
        controls.removeEventListener('change', requestRender);
        controls.dispose();
        renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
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
    }, [env.id]);

    if (webglUnavailable) {
      return (
        <div className="relative w-full h-full min-h-[380px] rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
          <img src={env.heroImage} alt={env.nameEn} className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-slate-950/50">
            <p className="text-lg font-bold">Thiết bị đang tạm hạn chế WebGL 3D</p>
            <p className="mt-1 text-sm text-slate-200">
              Hãy bấm nút “Chuyển đổi 2D/3D” để thực hành tương tác mượt mà ở chế độ 2D.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={containerRef}
        className="w-full h-full min-h-[380px] rounded-2xl overflow-hidden bg-slate-900 cursor-grab active:cursor-grabbing"
      />
    );
  },
);

VirtualWorld3DEngine.displayName = 'VirtualWorld3DEngine';
