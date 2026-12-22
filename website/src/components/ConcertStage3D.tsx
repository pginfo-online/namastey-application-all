import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TOUR_IMAGES } from '../data/tourData';

export type StageCameraPreset = 'wide' | 'piano' | 'truss' | 'balcony';

interface ConcertStage3DProps {
  mode?: 'hero' | 'showcase';
  activeCity?: string;
  cameraPreset?: StageCameraPreset;
  spotlightsOn?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
  className?: string;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software/i.test(rendererStr);
  } catch {
    return true;
  }
}

function createStageFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#151311';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle dark brushed timber planks & architectural seams
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? 'rgba(201,185,154,0.025)' : 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, y, 512, 2);
    }
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const w = 18 + Math.random() * 55;
      ctx.fillStyle =
        i % 3 === 0 ? 'rgba(242, 233, 216, 0.015)' : 'rgba(10, 9, 8, 0.16)';
      ctx.fillRect(x, y, w, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createRadialGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(242, 233, 216, 0.55)');
    grad.addColorStop(0.65, 'rgba(198, 93, 50, 0.15)');
    grad.addColorStop(1, 'rgba(17, 16, 15, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBeamGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.45)');
    grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.08)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawLedBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  cityLabel: string
) {
  // Deep Obsidian Canvas
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#0C0B0A');
  bg.addColorStop(0.45, '#1A1411');
  bg.addColorStop(1, '#0F0D0C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Warm burnt-orange horizon halo
  const halo = ctx.createRadialGradient(
    width * 0.5,
    height * 0.62,
    width * 0.04,
    width * 0.5,
    height * 0.55,
    width * 0.55
  );
  halo.addColorStop(0, 'rgba(198, 93, 50, 0.55)');
  halo.addColorStop(0.45, 'rgba(167, 71, 45, 0.22)');
  halo.addColorStop(1, 'rgba(17, 16, 15, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  // Architectural Champagne Acoustic Spectrum Columns
  const barCount = 48;
  const step = width / barCount;
  for (let i = 0; i < barCount; i++) {
    const wave =
      Math.sin(i * 0.28 + t * 1.15) * 0.5 +
      Math.cos(i * 0.14 - t * 0.7) * 0.5;
    const norm = Math.max(0.08, (wave + 1) * 0.44);
    const barH = height * 0.52 * norm;
    const x = i * step + step * 0.35;
    const y = height * 0.74 - barH * 0.5;

    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(201, 185, 154, 0.42)'
        : 'rgba(198, 93, 50, 0.32)';
    ctx.fillRect(x, y, Math.max(2, step * 0.28), barH);
  }

  // Fine Horizontal Editorial Hairlines
  ctx.strokeStyle = 'rgba(201, 185, 154, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(width * 0.08, height * 0.22);
  ctx.lineTo(width * 0.92, height * 0.22);
  ctx.moveTo(width * 0.08, height * 0.82);
  ctx.lineTo(width * 0.92, height * 0.82);
  ctx.stroke();

  // Subtle Editorial Typography projected onto the LED Wall
  ctx.fillStyle = 'rgba(242, 233, 216, 0.65)';
  ctx.textAlign = 'center';
  ctx.font = '600 18px "Manrope", sans-serif';
  ctx.fillText('NOCTURNE ACROSS BRIDGES · 2026', width * 0.5, height * 0.17);

  ctx.fillStyle = 'rgba(201, 185, 154, 0.82)';
  ctx.font = 'italic 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(cityLabel.toUpperCase(), width * 0.5, height * 0.92);
}

export const ConcertStage3D: React.FC<ConcertStage3DProps> = ({
  mode = 'hero',
  activeCity = 'London',
  cameraPreset = 'wide',
  spotlightsOn = true,
  scrollProgressRef,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  const propsRef = useRef({
    mode,
    activeCity,
    cameraPreset,
    spotlightsOn,
  });

  useEffect(() => {
    propsRef.current = {
      mode,
      activeCity,
      cameraPreset,
      spotlightsOn,
    };
  }, [mode, activeCity, cameraPreset, spotlightsOn]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      setFallbackActive(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#11100F');
    scene.fog = new THREE.FogExp2('#11100F', 0.026);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 90);
    camera.position.set(0, 3.6, 13.5);

    // PMREM Environment for luxury brass & piano clearcoat reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const floorTexture = trackTex(createStageFloorTexture(maxAniso));
    const glowTexture = trackTex(createRadialGlowTexture());
    const beamTexture = trackTex(createBeamGradientTexture());

    // Dynamic LED Backdrop CanvasTexture
    const ledCanvas = document.createElement('canvas');
    ledCanvas.width = 512;
    ledCanvas.height = 256;
    const ledCtx = ledCanvas.getContext('2d');
    if (ledCtx) {
      drawLedBackdrop(ledCtx, 512, 256, 0, propsRef.current.activeCity);
    }
    const ledTexture = trackTex(new THREE.CanvasTexture(ledCanvas));
    ledTexture.colorSpace = THREE.SRGBColorSpace;
    ledTexture.anisotropy = Math.min(8, maxAniso);

    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight('#F2E9D8', 0.35);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#C9B99A', '#11100F', 0.65);
    scene.add(hemiLight);

    // Key warm burnt-orange stage wash onto Grand Piano
    const pianoKeySpot = new THREE.SpotLight('#C65D32', 44, 30, Math.PI / 5.5, 0.55, 1.4);
    pianoKeySpot.position.set(2.4, 8.8, 3.6);
    pianoKeySpot.target.position.set(0, 1.4, -0.3);
    if (!isSoftwareGl) {
      pianoKeySpot.castShadow = true;
      pianoKeySpot.shadow.mapSize.set(1024, 1024);
      pianoKeySpot.shadow.bias = -0.0005;
    }
    scene.add(pianoKeySpot, pianoKeySpot.target);

    // Champagne rim spotlight for silhouette definition
    const rimSpot = new THREE.SpotLight('#F2E9D8', 32, 28, Math.PI / 5, 0.6, 1.4);
    rimSpot.position.set(-4.2, 7.6, -2.8);
    rimSpot.target.position.set(0, 1.6, 0);
    scene.add(rimSpot, rimSpot.target);

    // Warm Terracotta under-stage architectural bounce
    const underStageLight = new THREE.PointLight('#A7472D', 12, 16, 1.5);
    underStageLight.position.set(0, 0.65, 4.6);
    scene.add(underStageLight);

    // --- STAGE ARCHITECTURE ---
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const stageTopY = 0.88;

    // Hall Arena Floor
    const hallFloorMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0D0C0B',
        roughness: 0.72,
        metalness: 0.15,
      })
    );
    const hallFloor = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(58, 46)),
      hallFloorMat
    );
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.y = 0;
    hallFloor.receiveShadow = true;
    stageGroup.add(hallFloor);

    // Main Raised Stage Deck (Reflective Clearcoat Obsidian)
    const stageDeckMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#171513',
        map: floorTexture,
        roughness: 0.24,
        metalness: 0.18,
        clearcoat: 0.88,
        clearcoatRoughness: 0.16,
      })
    );
    const stageBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(14.6, stageTopY, 8.2)),
      stageDeckMat
    );
    stageBase.position.set(0, stageTopY * 0.5, -1.2);
    stageBase.receiveShadow = true;
    stageBase.castShadow = true;
    stageGroup.add(stageBase);

    // Curved Stage Apron Front
    const apronMesh = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(7.3, 7.3, stageTopY, 48, 1, false, -Math.PI / 2, Math.PI)
      ),
      stageDeckMat
    );
    apronMesh.scale.set(1, 1, 0.24);
    apronMesh.position.set(0, stageTopY * 0.5, 2.88);
    apronMesh.receiveShadow = true;
    stageGroup.add(apronMesh);

    // Champagne Brass Perimeter Trim along stage lip
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#C9B99A',
        metalness: 0.9,
        roughness: 0.25,
      })
    );
    const trimBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(14.66, 0.06, 0.08)),
      brassMat
    );
    trimBar.position.set(0, stageTopY - 0.02, 2.91);
    stageGroup.add(trimBar);

    // Burnt-Orange Footlight Strip along front lip
    const footlightMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#C65D32',
      })
    );
    for (let i = -5; i <= 5; i++) {
      const lamp = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.45, 0.035, 0.04)),
        footlightMat
      );
      lamp.position.set(i * 1.2, stageTopY + 0.015, 2.82);
      stageGroup.add(lamp);
    }

    // --- COMPOSITE CONCERT GRAND PIANO + PERFORMER SILHOUETTE ---
    const pianoGroup = new THREE.Group();
    pianoGroup.position.set(-0.35, stageTopY, -0.35);
    pianoGroup.rotation.y = 0.28;
    stageGroup.add(pianoGroup);

    const lacquerBlackMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#0D0C0B',
        roughness: 0.1,
        metalness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      })
    );
    const keyIvoryMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#F2E9D8',
        roughness: 0.35,
        metalness: 0.05,
      })
    );
    const silhouetteMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#181513',
        roughness: 0.55,
        metalness: 0.1,
      })
    );

    // Piano Curved Rim Shape
    const pianoShape = new THREE.Shape();
    pianoShape.moveTo(-0.82, -1.05);
    pianoShape.lineTo(0.82, -1.05);
    pianoShape.lineTo(0.82, -0.1);
    pianoShape.bezierCurveTo(0.82, 0.55, 0.32, 0.72, 0.12, 1.08);
    pianoShape.bezierCurveTo(-0.08, 1.45, -0.58, 1.42, -0.78, 0.92);
    pianoShape.lineTo(-0.82, -1.05);

    const pianoBodyGeo = trackGeo(
      new THREE.ExtrudeGeometry(pianoShape, {
        depth: 0.34,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        bevelSegments: 3,
      })
    );
    pianoBodyGeo.rotateX(Math.PI / 2);
    const pianoBody = new THREE.Mesh(pianoBodyGeo, lacquerBlackMat);
    pianoBody.position.y = 1.08;
    pianoBody.castShadow = true;
    pianoBody.receiveShadow = true;
    pianoGroup.add(pianoBody);

    // Brass Interior Harp Plate
    const harpMesh = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(pianoShape, { depth: 0.02, bevelEnabled: false })),
      brassMat
    );
    harpMesh.rotation.x = Math.PI / 2;
    harpMesh.scale.set(0.9, 0.9, 1);
    harpMesh.position.set(0, 1.04, 0.02);
    pianoGroup.add(harpMesh);

    // Propped Open Lid
    const lidGeo = trackGeo(
      new THREE.ExtrudeGeometry(pianoShape, {
        depth: 0.035,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      })
    );
    lidGeo.rotateX(Math.PI / 2);
    const lidPivot = new THREE.Group();
    lidPivot.position.set(-0.8, 1.09, 0);
    lidPivot.rotation.z = -0.56;
    const lidMesh = new THREE.Mesh(lidGeo, lacquerBlackMat);
    lidMesh.position.set(0.8, 0.02, 0);
    lidMesh.castShadow = true;
    lidPivot.add(lidMesh);
    pianoGroup.add(lidPivot);

    // Brass Lid Prop Stick
    const propStick = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.88, 10)),
      brassMat
    );
    propStick.position.set(0.45, 1.44, -0.3);
    propStick.rotation.z = 0.25;
    pianoGroup.add(propStick);

    // Keybed & Ivory Keys
    const keybed = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.56, 0.1, 0.34)),
      lacquerBlackMat
    );
    keybed.position.set(0, 0.78, -1.04);
    pianoGroup.add(keybed);

    const keysStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.42, 0.03, 0.2)),
      keyIvoryMat
    );
    keysStrip.position.set(0, 0.84, -1.06);
    pianoGroup.add(keysStrip);

    // 3 Tapered Legs + Brass Casters
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.032, 0.76, 12));
    const casterGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12));
    const legPositions: [number, number][] = [
      [-0.68, -0.88],
      [0.68, -0.88],
      [-0.36, 1.02],
    ];
    legPositions.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, lacquerBlackMat);
      leg.position.set(lx, 0.4, lz);
      leg.castShadow = true;
      pianoGroup.add(leg);

      const caster = new THREE.Mesh(casterGeo, brassMat);
      caster.position.set(lx, 0.02, lz);
      pianoGroup.add(caster);
    });

    // Piano Bench
    const bench = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.92, 0.09, 0.38)),
      lacquerBlackMat
    );
    bench.position.set(0, 0.52, -1.55);
    pianoGroup.add(bench);
    const benchLegs: [number, number][] = [
      [-0.38, -1.68],
      [0.38, -1.68],
      [-0.38, -1.42],
      [0.38, -1.42],
    ];
    benchLegs.forEach(([bx, bz]) => {
      const bLeg = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.028, 0.02, 0.5, 8)),
        lacquerBlackMat
      );
      bLeg.position.set(bx, 0.25, bz);
      pianoGroup.add(bLeg);
    });

    // Seated Artist Silhouette (Multi-Part Torso, Head & Arms)
    const artistGroup = new THREE.Group();
    artistGroup.position.set(0, 0.56, -1.52);
    pianoGroup.add(artistGroup);

    const torso = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.18, 0.38, 6, 12)),
      silhouetteMat
    );
    torso.position.set(0, 0.36, 0);
    torso.rotation.x = 0.16;
    torso.castShadow = true;
    artistGroup.add(torso);

    const head = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.125, 16, 16)),
      silhouetteMat
    );
    head.position.set(0, 0.72, 0.08);
    head.castShadow = true;
    artistGroup.add(head);

    const leftArm = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.055, 0.36, 4, 8)),
      silhouetteMat
    );
    leftArm.position.set(-0.22, 0.38, 0.2);
    leftArm.rotation.x = 1.05;
    leftArm.rotation.z = -0.14;
    artistGroup.add(leftArm);

    const rightArm = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.055, 0.36, 4, 8)),
      silhouetteMat
    );
    rightArm.position.set(0.22, 0.38, 0.2);
    rightArm.rotation.x = 1.05;
    rightArm.rotation.z = 0.14;
    artistGroup.add(rightArm);

    // --- ARCHITECTURAL LED WALLS + TRUSS RIG ---
    const trussGroup = new THREE.Group();
    scene.add(trussGroup);

    const trussSteelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#201D1A',
        metalness: 0.85,
        roughness: 0.35,
      })
    );

    const ledScreenMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: ledTexture,
      })
    );

    // Triptych LED Panels (Center Massive Screen + Two Angled Side Wings)
    const centerFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.2, 4.1, 0.16)),
      trussSteelMat
    );
    centerFrame.position.set(0, stageTopY + 2.4, -4.6);
    trussGroup.add(centerFrame);

    const centerScreen = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(6.85, 3.75)),
      ledScreenMat
    );
    centerScreen.position.set(0, stageTopY + 2.4, -4.5);
    trussGroup.add(centerScreen);

    [-1, 1].forEach((dir) => {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(dir * 5.25, stageTopY + 2.35, -3.75);
      wingGroup.rotation.y = dir * -0.34;

      const wingFrame = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.6, 3.85, 0.14)),
        trussSteelMat
      );
      const wingPanel = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(2.34, 3.55)),
        ledScreenMat
      );
      wingPanel.position.z = 0.08;
      wingGroup.add(wingFrame, wingPanel);
      trussGroup.add(wingGroup);

      // Vertical Architectural Truss Towers with Warm Burnt-Orange Light Columns
      const tower = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.28, 7.6, 0.28)),
        trussSteelMat
      );
      tower.position.set(dir * 6.95, stageTopY + 3.8, -1.6);
      trussGroup.add(tower);

      const lightTube = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.06, 6.2, 0.06)),
        footlightMat
      );
      lightTube.position.set(dir * 6.82, stageTopY + 3.4, -1.46);
      trussGroup.add(lightTube);
    });

    // Overhead Crossbeam Truss
    const overheadTruss = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(14.4, 0.32, 0.34)),
      trussSteelMat
    );
    overheadTruss.position.set(0, 7.8, -1.2);
    trussGroup.add(overheadTruss);

    // --- 6 MOVING-HEAD SPOTLIGHTS + VOLUMETRIC LIGHT CONES ---
    const beamMatOrange = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#C65D32',
        alphaMap: beamTexture,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const beamMatChampagne = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#C9B99A',
        alphaMap: beamTexture,
        transparent: true,
        opacity: 0.11,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );

    const beamGeo = trackGeo(new THREE.CylinderGeometry(0.14, 1.55, 8.6, 20, 1, true));
    beamGeo.translate(0, -4.3, 0);

    const spotHousingGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.38, 12));
    const spotlightRig: {
      pivot: THREE.Group;
      baseAngleZ: number;
      baseAngleX: number;
      phase: number;
      beam: THREE.Mesh;
    }[] = [];

    const spotXCoords = [-5.4, -3.2, -1.1, 1.1, 3.2, 5.4];
    spotXCoords.forEach((sx, idx) => {
      const pivot = new THREE.Group();
      pivot.position.set(sx, 7.62, -1.15);

      const housing = new THREE.Mesh(spotHousingGeo, trussSteelMat);
      const lens = new THREE.Mesh(
        trackGeo(new THREE.CircleGeometry(0.13, 12)),
        idx % 2 === 0
          ? footlightMat
          : trackMat(new THREE.MeshBasicMaterial({ color: '#F2E9D8' }))
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.y = -0.195;

      const beam = new THREE.Mesh(
        beamGeo,
        idx % 2 === 0 ? beamMatOrange : beamMatChampagne
      );
      beam.position.y = -0.2;

      pivot.add(housing, lens, beam);
      trussGroup.add(pivot);

      const baseAngleZ = -sx * 0.065;
      const baseAngleX = 0.16;
      pivot.rotation.set(baseAngleX, 0, baseAngleZ);

      spotlightRig.push({
        pivot,
        baseAngleZ,
        baseAngleX,
        phase: idx * 0.95,
        beam,
      });
    });

    // --- FOREGROUND AUDIENCE SILHOUETTES (InstancedMesh) ---
    const audienceCount = isMobile ? 96 : 168;
    const personGeo = trackGeo(new THREE.CapsuleGeometry(0.17, 0.42, 4, 8));
    const personMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0B0A09',
        roughness: 0.9,
        metalness: 0.05,
      })
    );
    const audienceMesh = new THREE.InstancedMesh(personGeo, personMat, audienceCount);
    const dummy = new THREE.Object3D();
    const audienceMeta: { x: number; y: number; z: number; phase: number; scale: number }[] = [];

    for (let i = 0; i < audienceCount; i++) {
      const row = Math.floor(i / (audienceCount / 4));
      const col = i % Math.ceil(audienceCount / 4);
      const colsInRow = Math.ceil(audienceCount / 4);
      const normCol = col / Math.max(1, colsInRow - 1) - 0.5;
      const x = normCol * (15.5 + row * 1.4) + (Math.random() - 0.5) * 0.35;
      const z = 4.2 + row * 1.05 + Math.cos(normCol * Math.PI) * 0.4 + (Math.random() - 0.5) * 0.2;
      const scale = 0.9 + Math.random() * 0.22;
      const y = 0.42 * scale;
      audienceMeta.push({ x, y, z, phase: Math.random() * Math.PI * 2, scale });
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      audienceMesh.setMatrixAt(i, dummy.matrix);
    }
    audienceMesh.instanceMatrix.needsUpdate = true;
    scene.add(audienceMesh);

    // --- ATMOSPHERIC SMOKE PLANES & FLOATING DUST PARTICLES ---
    const smokeMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#C9B99A',
        map: glowTexture,
        transparent: true,
        opacity: 0.065,
        depthWrite: false,
      })
    );
    const smokeGeo = trackGeo(new THREE.PlaneGeometry(7.5, 2.8));
    const smokeLayers: { mesh: THREE.Mesh; baseX: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const smoke = new THREE.Mesh(smokeGeo, smokeMat);
      const baseX = (i - 2.5) * 2.4;
      smoke.position.set(baseX, stageTopY + 0.65 + (i % 2) * 0.35, -1.8 + (i % 3) * 1.1);
      scene.add(smoke);
      smokeLayers.push({
        mesh: smoke,
        baseX,
        speed: 0.14 + (i % 3) * 0.05,
        phase: i * 1.3,
      });
    }

    const dustCount = isMobile ? 140 : 300;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 18;
      dustPositions[i * 3 + 1] = 0.8 + Math.random() * 6.8;
      dustPositions[i * 3 + 2] = -4.2 + Math.random() * 11;
      dustSeeds[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = trackGeo(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = trackMat(
      new THREE.PointsMaterial({
        color: '#F2E9D8',
        map: glowTexture,
        size: isMobile ? 0.12 : 0.1,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // --- POINTER PARALLAX ---
    const pointer = { nx: 0, ny: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // --- RESIZE OBSERVER ---
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // --- VISIBILITY & INTERSECTION PAUSING ---
    let isTabVisible = document.visibilityState !== 'hidden';
    let isInViewport = true;
    let isContextLost = false;
    let rafId: number | null = null;
    let syncTimerId: number | null = null;
    let lastDrawnLedCity = '';
    let ledFrameCounter = 0;

    const targetCamPos = new THREE.Vector3(0, 3.6, 13.5);
    const targetLookAt = new THREE.Vector3(0, 2.0, -1.2);
    const currentLookAt = new THREE.Vector3(0, 2.0, -1.2);

    const clock = new THREE.Clock();

    const gl2 = isSoftwareGl
      ? (renderer.getContext() as WebGL2RenderingContext)
      : null;

    const afterDraw = (nextFrame: () => void) => {
      if (!gl2 || typeof gl2.fenceSync !== 'function') {
        rafId = requestAnimationFrame(nextFrame);
        return;
      }
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        rafId = requestAnimationFrame(nextFrame);
        return;
      }
      gl2.flush();
      const pollSync = () => {
        if (isContextLost || !isTabVisible || !isInViewport) {
          gl2.deleteSync(sync);
          return;
        }
        const status = gl2.clientWaitSync(sync, 0, 0);
        if (status === gl2.ALREADY_SIGNALED || status === gl2.CONDITION_SATISFIED) {
          gl2.deleteSync(sync);
          syncTimerId = window.setTimeout(nextFrame, 80);
        } else {
          rafId = requestAnimationFrame(pollSync);
        }
      };
      rafId = requestAnimationFrame(pollSync);
    };

    const tick = () => {
      if (isContextLost || !isTabVisible || !isInViewport) return;

      const dt = Math.min(clock.getDelta(), 0.1);
      const t = clock.elapsedTime;
      const { mode: curMode, activeCity: curCity, cameraPreset: curPreset, spotlightsOn: curSpots } =
        propsRef.current;

      // Update LED canvas periodically (every 3 frames for zero CPU spike)
      ledFrameCounter++;
      if (ledCtx && (ledFrameCounter % 3 === 0 || curCity !== lastDrawnLedCity)) {
        lastDrawnLedCity = curCity;
        drawLedBackdrop(ledCtx, 512, 256, t, curCity);
        ledTexture.needsUpdate = true;
      }

      // Subtle seated pianist breathing & sway
      artistGroup.rotation.z = Math.sin(t * 1.15) * 0.04;
      artistGroup.rotation.x = Math.sin(t * 0.75) * 0.03;

      // Moving-head spotlights sweep
      spotlightRig.forEach((spot) => {
        spot.beam.visible = curSpots;
        if (curSpots) {
          spot.pivot.rotation.z =
            spot.baseAngleZ + Math.sin(t * 0.55 + spot.phase) * 0.22;
          spot.pivot.rotation.x =
            spot.baseAngleX + Math.cos(t * 0.42 + spot.phase) * 0.11;
        }
      });

      beamMatOrange.opacity = curSpots ? 0.13 + Math.sin(t * 0.9) * 0.025 : 0;
      beamMatChampagne.opacity = curSpots ? 0.1 + Math.cos(t * 0.8) * 0.02 : 0;
      pianoKeySpot.intensity = curSpots ? 44 : 18;
      rimSpot.intensity = curSpots ? 32 : 14;

      // Smoke drift
      smokeLayers.forEach((s) => {
        s.mesh.position.x = s.baseX + Math.sin(t * s.speed + s.phase) * 0.75;
      });

      // Dust gentle upward float
      const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let py = posAttr.getY(i) + dt * 0.16;
        if (py > 7.8) py = 0.85;
        const px = posAttr.getX(i) + Math.sin(t * 0.6 + dustSeeds[i]) * dt * 0.12;
        posAttr.setXY(i, px, py);
      }
      posAttr.needsUpdate = true;

      // Subtle audience sway
      for (let i = 0; i < audienceCount; i++) {
        const meta = audienceMeta[i];
        dummy.position.set(
          meta.x,
          meta.y + Math.sin(t * 1.3 + meta.phase) * 0.02,
          meta.z
        );
        dummy.scale.setScalar(meta.scale);
        dummy.updateMatrix();
        audienceMesh.setMatrixAt(i, dummy.matrix);
      }
      audienceMesh.instanceMatrix.needsUpdate = true;

      // Camera target framing
      const aspect = camera.aspect || 1;
      const narrowOffset = aspect < 0.9 ? 2.6 : 0;

      if (curMode === 'hero') {
        const approach = Math.min(1.1, t * 0.055);
        targetCamPos.set(
          Math.sin(t * 0.16) * 0.85 + pointer.nx * 0.85,
          3.45 - pointer.ny * 0.35 + (aspect < 0.9 ? 0.45 : 0),
          13.2 - approach + narrowOffset
        );
        targetLookAt.set(
          pointer.nx * 0.35,
          2.05 - pointer.ny * 0.2,
          -1.15
        );
      } else {
        const scrollShift = scrollProgressRef ? (scrollProgressRef.current - 0.5) * 2.2 : 0;
        if (curPreset === 'piano') {
          targetCamPos.set(2.4 + pointer.nx * 0.5, 2.35, 3.8 + narrowOffset * 0.6);
          targetLookAt.set(-0.35, 1.55, -0.35);
        } else if (curPreset === 'truss') {
          targetCamPos.set(-3.8 + pointer.nx * 0.6, 2.8, 7.6 + narrowOffset);
          targetLookAt.set(0.4, 3.6, -3.2);
        } else if (curPreset === 'balcony') {
          targetCamPos.set(0 + pointer.nx * 0.8, 6.2, 13.8 + narrowOffset);
          targetLookAt.set(0, 1.6, -1.2);
        } else {
          targetCamPos.set(
            scrollShift + pointer.nx * 0.7,
            3.35 - pointer.ny * 0.25,
            11.8 + narrowOffset
          );
          targetLookAt.set(0, 2.05, -1.3);
        }
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, 3.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, 3.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, 3.5, dt);

      currentLookAt.x = THREE.MathUtils.damp(currentLookAt.x, targetLookAt.x, 4, dt);
      currentLookAt.y = THREE.MathUtils.damp(currentLookAt.y, targetLookAt.y, 4, dt);
      currentLookAt.z = THREE.MathUtils.damp(currentLookAt.z, targetLookAt.z, 4, dt);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    const startLoop = () => {
      if (isContextLost || !isTabVisible || !isInViewport) return;
      clock.getDelta();
      tick();
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (syncTimerId !== null) {
        window.clearTimeout(syncTimerId);
        syncTimerId = null;
      }
    };

    const handleVisibility = () => {
      isTabVisible = document.visibilityState !== 'hidden';
      if (isTabVisible && isInViewport) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewport = entry.isIntersecting;
        if (isInViewport && isTabVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(container);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      stopLoop();
    };
    const handleContextRestored = () => {
      isContextLost = false;
      startLoop();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibility);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (fallbackActive) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#11100F] ${className}`}>
        <img
          src={TOUR_IMAGES.heroStage}
          alt="Sora Vale grand piano concert stage illuminated in warm burnt orange"
          className="w-full h-full object-cover object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#11100F] via-[#11100F]/35 to-[#11100F]/70"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D concert stage environment"
      className={`relative w-full h-full overflow-hidden bg-[#11100F] ${className}`}
    />
  );
};
