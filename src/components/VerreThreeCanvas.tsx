import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type VerreSceneMode = 'hero-prism' | 'amber-cube' | 'optical-lens';

interface VerreThreeCanvasProps {
  mode: VerreSceneMode;
  className?: string;
  zoomLevel?: number;
  lightAngleDeg?: number;
}

const isTouchDevice = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches ||
    navigator.maxTouchPoints > 0);

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const renderer = String(
        gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '',
      );
      if (/SwiftShader|llvmpipe|Mesa|Software|Microsoft Basic/i.test(renderer)) {
        return true;
      }
    }
  } catch {
    // Ignore extension read restrictions
  }
  return false;
}

function GlassFallback({ mode }: { mode: VerreSceneMode }) {
  const accent =
    mode === 'amber-cube'
      ? 'from-[#FF6B1A]/35 via-[#D97706]/15 to-transparent'
      : mode === 'optical-lens'
        ? 'from-[#111111]/15 via-[#657451]/12 to-transparent'
        : 'from-[#0EA5E9]/25 via-[#B49A75]/20 to-transparent';

  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden">
      <div
        className={`w-56 h-56 sm:w-72 sm:h-72 rounded-3xl border border-white/20 bg-gradient-to-br ${accent} shadow-2xl rotate-12 flex items-center justify-center`}
      >
        <div className="w-32 h-32 sm:w-44 sm:h-44 rounded-2xl border border-white/25 -rotate-12 bg-white/5" />
      </div>
    </div>
  );
}

export function VerreThreeCanvas({
  mode,
  className = '',
  zoomLevel = 1.6,
  lightAngleDeg = 42,
}: VerreThreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  const zoomRef = useRef(zoomLevel);
  const lightAngleRef = useRef(lightAngleDeg);

  useEffect(() => {
    zoomRef.current = zoomLevel;
  }, [zoomLevel]);

  useEffect(() => {
    lightAngleRef.current = lightAngleDeg;
  }, [lightAngleDeg]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const touch = isTouchDevice();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !touch,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      setFallbackActive(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL(gl);
    const maxDpr = touch ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = mode === 'optical-lens' ? 1.08 : 1.22;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.15, mode === 'optical-lens' ? 5.1 : 5.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const disposables: Array<{ dispose: () => void }> = [envRT, pmremGenerator];

    const makeGlassMaterial = (
      tintHex: number,
      attenuationHex: number,
      roughness = 0.06,
      iridescence = 0.35,
    ) => {
      if (isSoftwareGl) {
        const mat = new THREE.MeshPhysicalMaterial({
          color: tintHex,
          roughness: roughness + 0.04,
          metalness: 0.12,
          transparent: true,
          opacity: 0.38,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          reflectivity: 1.0,
          envMapIntensity: 2.1,
          side: THREE.DoubleSide,
        });
        disposables.push(mat);
        return mat;
      }

      const mat = new THREE.MeshPhysicalMaterial({
        color: tintHex,
        roughness,
        metalness: 0.02,
        transmission: 0.94,
        thickness: 1.4,
        ior: 1.52,
        attenuationColor: new THREE.Color(attenuationHex),
        attenuationDistance: 2.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        iridescence,
        iridescenceIOR: 1.32,
        envMapIntensity: 1.65,
      });
      disposables.push(mat);
      return mat;
    };

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Pre-allocated animation refs (zero GC per frame)
    let keyLight: THREE.DirectionalLight | null = null;
    let rimLight: THREE.PointLight | null = null;
    let accentLight: THREE.PointLight | null = null;
    let innerCoreMesh: THREE.Mesh | null = null;
    let outerGlassMesh: THREE.Mesh | null = null;
    let ringMesh: THREE.Mesh | null = null;
    const shardMeshes: THREE.Mesh[] = [];

    if (mode === 'hero-prism') {
      const ambient = new THREE.AmbientLight(0xdce6f5, 0.55);
      scene.add(ambient);

      keyLight = new THREE.DirectionalLight(0xfaf8f2, 2.4);
      keyLight.position.set(4, 5, 4);
      scene.add(keyLight);

      rimLight = new THREE.PointLight(0x38bdf8, 4.2, 18);
      rimLight.position.set(-3.4, 2.0, 2.5);
      scene.add(rimLight);

      accentLight = new THREE.PointLight(0xd97706, 3.6, 18);
      accentLight.position.set(3.2, -2.1, 2.2);
      scene.add(accentLight);

      // Sculptural faceted optical monolith
      const prismGeo = new THREE.OctahedronGeometry(1.42, 0);
      prismGeo.scale(0.86, 1.48, 0.86);
      disposables.push(prismGeo);

      const glassMat = makeGlassMaterial(0xf5f9ff, 0xd8ebff, 0.04, 0.48);
      outerGlassMesh = new THREE.Mesh(prismGeo, glassMat);
      rootGroup.add(outerGlassMesh);

      // Inner dark obsidian architectural core
      const coreGeo = new THREE.OctahedronGeometry(0.58, 0);
      coreGeo.scale(0.85, 1.38, 0.85);
      disposables.push(coreGeo);

      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x16181d,
        metalness: 0.92,
        roughness: 0.2,
        envMapIntensity: 1.8,
      });
      disposables.push(coreMat);
      innerCoreMesh = new THREE.Mesh(coreGeo, coreMat);
      rootGroup.add(innerCoreMesh);

      // Precision brushed brass / sand orbital ring
      const ringGeo = new THREE.TorusGeometry(1.92, 0.016, 16, 96);
      disposables.push(ringGeo);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xb49a75,
        metalness: 0.95,
        roughness: 0.16,
      });
      disposables.push(ringMat);
      ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.set(Math.PI / 3.1, Math.PI / 6, 0);
      rootGroup.add(ringMesh);

      // Subtle orbiting glass shards
      const shardGeo = new THREE.TetrahedronGeometry(0.16, 0);
      disposables.push(shardGeo);
      const shardMat = makeGlassMaterial(0xeef6ff, 0x93c5fd, 0.05, 0.6);
      const shardPositions: [number, number, number][] = [
        [-1.85, 0.9, 0.6],
        [1.95, -0.75, 0.45],
        [-1.25, -1.25, 1.0],
        [1.4, 1.25, -0.5],
      ];
      shardPositions.forEach(([x, y, z]) => {
        const shard = new THREE.Mesh(shardGeo, shardMat);
        shard.position.set(x, y, z);
        rootGroup.add(shard);
        shardMeshes.push(shard);
      });
    } else if (mode === 'amber-cube') {
      const ambient = new THREE.AmbientLight(0x2a180d, 0.6);
      scene.add(ambient);

      keyLight = new THREE.DirectionalLight(0xffb26b, 2.8);
      keyLight.position.set(3.5, 4.2, 4.5);
      scene.add(keyLight);

      rimLight = new THREE.PointLight(0xff6b1a, 7.5, 16);
      rimLight.position.set(-2.6, 1.6, 2.6);
      scene.add(rimLight);

      accentLight = new THREE.PointLight(0xd97706, 6.2, 16);
      accentLight.position.set(2.8, -1.8, 2.2);
      scene.add(accentLight);

      // Outer bevelled optical glass cube (Edges + Smooth Cube)
      const cubeGeo = new THREE.BoxGeometry(2.05, 2.05, 2.05, 4, 4, 4);
      disposables.push(cubeGeo);
      const cubeGlassMat = makeGlassMaterial(0xfff1e0, 0xff8a3d, 0.06, 0.25);
      outerGlassMesh = new THREE.Mesh(cubeGeo, cubeGlassMat);
      rootGroup.add(outerGlassMesh);

      // Crisp architectural hairline wireframe around glass cube
      const edgeGeo = new THREE.EdgesGeometry(cubeGeo);
      disposables.push(edgeGeo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xffb26b,
        transparent: true,
        opacity: 0.42,
      });
      disposables.push(edgeMat);
      const wireframe = new THREE.LineSegments(edgeGeo, edgeMat);
      outerGlassMesh.add(wireframe);

      // Inner molten bronze/obsidian textile core prism
      const coreGeo = new THREE.IcosahedronGeometry(0.86, 1);
      disposables.push(coreGeo);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x3b1f0e,
        emissive: 0x92400e,
        emissiveIntensity: 0.55,
        metalness: 0.85,
        roughness: 0.26,
        wireframe: false,
      });
      disposables.push(coreMat);
      innerCoreMesh = new THREE.Mesh(coreGeo, coreMat);
      rootGroup.add(innerCoreMesh);

      const ringGeo = new THREE.TorusGeometry(1.75, 0.015, 16, 80);
      disposables.push(ringGeo);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.92,
        roughness: 0.2,
      });
      disposables.push(ringMat);
      ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.set(Math.PI / 2.4, -0.35, 0);
      rootGroup.add(ringMesh);
    } else {
      // 'optical-lens' — Light Alabaster Technical Bench
      const ambient = new THREE.AmbientLight(0xffffff, 0.95);
      scene.add(ambient);

      keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
      keyLight.position.set(2.8, 3.8, 4.2);
      scene.add(keyLight);

      rimLight = new THREE.PointLight(0x657451, 3.2, 14);
      rimLight.position.set(-2.5, -1.6, 2.5);
      scene.add(rimLight);

      // Precision circular convex optical lens
      const lensGeo = new THREE.SphereGeometry(1.62, 48, 32);
      lensGeo.scale(1, 1, 0.34);
      disposables.push(lensGeo);
      const lensMat = makeGlassMaterial(0xf8fafc, 0xdbeafe, 0.03, 0.3);
      outerGlassMesh = new THREE.Mesh(lensGeo, lensMat);
      rootGroup.add(outerGlassMesh);

      // Brushed dark gunmetal caliper bezel
      const bezelGeo = new THREE.TorusGeometry(1.66, 0.065, 24, 96);
      disposables.push(bezelGeo);
      const bezelMat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        metalness: 0.92,
        roughness: 0.24,
      });
      disposables.push(bezelMat);
      ringMesh = new THREE.Mesh(bezelGeo, bezelMat);
      rootGroup.add(ringMesh);

      // Secondary inner brass measurement hairline ring
      const tickRingGeo = new THREE.TorusGeometry(1.42, 0.012, 12, 72);
      disposables.push(tickRingGeo);
      const tickRingMat = new THREE.MeshStandardMaterial({
        color: 0x657451,
        metalness: 0.8,
        roughness: 0.28,
      });
      disposables.push(tickRingMat);
      innerCoreMesh = new THREE.Mesh(tickRingGeo, tickRingMat);
      innerCoreMesh.position.z = 0.24;
      rootGroup.add(innerCoreMesh);
    }

    // Smooth pointer parallax state
    const targetRot = { x: 0, y: 0 };
    const currentRot = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      if (touch || e.pointerType !== 'mouse') return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      targetRot.y = nx * 0.45;
      targetRot.x = -ny * 0.32;
    };

    const onScroll = () => {
      if (!touch) return;
      const rect = container.getBoundingClientRect();
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const clamped = Math.max(-0.5, Math.min(0.5, progress - 0.5));
      targetRot.x = clamped * 0.38;
      targetRot.y = clamped * 0.28;
    };

    if (!touch) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    } else {
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    const renderFrame = () => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();
      const speed = prefersReducedMotion ? 0.08 : 1;

      currentRot.x += (targetRot.x - currentRot.x) * 0.06;
      currentRot.y += (targetRot.y - currentRot.y) * 0.06;

      if (mode === 'hero-prism') {
        rootGroup.rotation.x = currentRot.x * 0.75 + Math.sin(elapsed * 0.55 * speed) * 0.08;
        rootGroup.rotation.y = currentRot.y * 0.9 + elapsed * 0.22 * speed;
        if (innerCoreMesh) {
          innerCoreMesh.rotation.y = -elapsed * 0.32 * speed;
        }
        if (ringMesh) {
          ringMesh.rotation.z = elapsed * 0.16 * speed;
        }
        shardMeshes.forEach((shard, idx) => {
          shard.rotation.x = elapsed * (0.4 + idx * 0.1) * speed;
          shard.rotation.y = elapsed * (0.35 + idx * 0.12) * speed;
          shard.position.y += Math.sin(elapsed * 1.4 + idx) * 0.0012 * speed;
        });
      } else if (mode === 'amber-cube') {
        rootGroup.rotation.x = 0.28 + currentRot.x * 0.7 + Math.sin(elapsed * 0.5 * speed) * 0.06;
        rootGroup.rotation.y = elapsed * 0.26 * speed + currentRot.y;
        if (innerCoreMesh) {
          innerCoreMesh.rotation.x = -elapsed * 0.36 * speed;
          innerCoreMesh.rotation.y = -elapsed * 0.42 * speed;
        }
        if (ringMesh) {
          ringMesh.rotation.z = elapsed * 0.2 * speed;
        }
      } else {
        // 'optical-lens' driven by zoom & light angle sliders
        const angleRad = (lightAngleRef.current * Math.PI) / 180;
        const zoomScale = 0.86 + (zoomRef.current - 1) * 0.16;
        rootGroup.scale.setScalar(zoomScale);
        rootGroup.rotation.x = currentRot.x * 0.5 + Math.sin(angleRad) * 0.16;
        rootGroup.rotation.y = currentRot.y * 0.6 + Math.cos(angleRad) * 0.26;
        if (keyLight) {
          keyLight.position.set(
            Math.cos(angleRad) * 4.5,
            2.6 + Math.sin(angleRad) * 2.2,
            3.8,
          );
        }
        if (innerCoreMesh) {
          innerCoreMesh.rotation.z = elapsed * 0.18 * speed;
        }
      }

      renderer.render(scene, camera);
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      if (!touch) {
        window.removeEventListener('pointermove', onPointerMove);
      } else {
        window.removeEventListener('scroll', onScroll);
      }
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  if (fallbackActive) {
    return (
      <div className={className}>
        <GlassFallback mode={mode} />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none ${className}`}
      aria-hidden="true"
    />
  );
}
