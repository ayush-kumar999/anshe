import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OraThemeSpec, WINTER_EDITIONS } from '../data/editions';

interface OraScrollCanvasProps {
  edition: OraThemeSpec;
  scrollProgress?: number;
  itemSeed?: number;
  variant?: 'hero' | 'showcase';
  className?: string;
}

const isTouchDevice = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches ||
    navigator.maxTouchPoints > 0);

function detectSoftwareWebGL(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
): boolean {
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

// Pre-allocated scratch helpers outside render loop (zero per-frame GC)
const _targetRim = new THREE.Color();
const _targetAccent = new THREE.Color();
const _targetKey = new THREE.Color();
const _targetCore = new THREE.Color();
const _targetAtten = new THREE.Color();

function OraCanvasFallback({ edition }: { edition: OraThemeSpec }) {
  return (
    <div
      className="w-full h-full flex items-center justify-center relative overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="w-56 h-56 sm:w-72 sm:h-72 rounded-full transition-all duration-700"
        style={{
          background: `radial-gradient(circle, ${edition.glowRgba} 0%, ${edition.secondaryGlowRgba} 45%, transparent 72%)`,
        }}
      />
      <div
        className="absolute w-44 h-64 sm:w-56 sm:h-80 rounded-[36px] border transition-colors duration-500 rotate-12 flex items-center justify-center bg-white/[0.03]"
        style={{ borderColor: `${edition.accentHex}55` }}
      >
        <div
          className="w-24 h-36 sm:w-32 sm:h-48 rounded-2xl border -rotate-12 bg-black/50"
          style={{ borderColor: `${edition.secondaryHex}50` }}
        />
      </div>
    </div>
  );
}

export function OraScrollCanvas({
  edition,
  scrollProgress,
  itemSeed = 0,
  variant = 'hero',
  className = '',
}: OraScrollCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  const editionRef = useRef<OraThemeSpec>(edition);
  const externalScrollRef = useRef<number | undefined>(scrollProgress);
  const itemSeedRef = useRef<number>(itemSeed);

  useEffect(() => {
    editionRef.current = edition;
  }, [edition]);

  useEffect(() => {
    externalScrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    itemSeedRef.current = itemSeed;
  }, [itemSeed]);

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
    const maxDpr = isSoftwareGl ? 1 : touch ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    const handleContextRestored = () => {
      setFallbackActive(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      handleContextRestored,
    );

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 0.08, variant === 'hero' ? 6.1 : 5.4);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const disposables: Array<{ dispose: () => void }> = [envRT, pmremGenerator];

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xd8e2f0, 0x0b0b0f, 0.72);
    scene.add(hemiLight);

    const initial = editionRef.current ?? WINTER_EDITIONS[0];

    const keyLight = new THREE.DirectionalLight(initial.threeKeyHex, 2.6);
    keyLight.position.set(4.2, 4.8, 4.6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(initial.threeRimHex, 7.5, 22);
    rimLight.position.set(-3.4, 1.9, 2.8);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(initial.threeAccentHex, 5.8, 20);
    accentLight.position.set(3.2, -2.0, 2.4);
    scene.add(accentLight);

    // Composite 7-Part Architectural Sculptural Capsule
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Part 1: Outer Optical Glass Monolith Housing
    const outerGeo = new THREE.OctahedronGeometry(1.38, 1);
    outerGeo.scale(0.84, 1.38, 0.84);
    disposables.push(outerGeo);

    const outerGlassMat = isSoftwareGl
      ? new THREE.MeshPhysicalMaterial({
          color: 0xf4f7fb,
          roughness: 0.09,
          metalness: 0.12,
          transparent: true,
          opacity: 0.36,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          envMapIntensity: 2.0,
          side: THREE.DoubleSide,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xf8fbff,
          roughness: 0.045,
          metalness: 0.02,
          transmission: 0.93,
          thickness: 1.5,
          ior: 1.54,
          attenuationColor: new THREE.Color(initial.threeGlassAttenuation),
          attenuationDistance: 2.1,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          iridescence: 0.42,
          iridescenceIOR: 1.33,
          envMapIntensity: 1.75,
        });
    disposables.push(outerGlassMat);

    const outerMesh = new THREE.Mesh(outerGeo, outerGlassMat);
    rootGroup.add(outerMesh);

    // Part 2: Architectural Edge Hairline Wireframe
    const edgeGeo = new THREE.EdgesGeometry(outerGeo, 18);
    disposables.push(edgeGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: initial.threeRimHex,
      transparent: true,
      opacity: 0.28,
    });
    disposables.push(edgeMat);
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
    outerMesh.add(edgeLines);

    // Part 3: Inner Thermal Alloy Core
    const coreGeo = new THREE.IcosahedronGeometry(0.62, 1);
    coreGeo.scale(0.86, 1.28, 0.86);
    disposables.push(coreGeo);
    const coreMat = new THREE.MeshStandardMaterial({
      color: initial.threeCoreHex,
      emissive: initial.threeRimHex,
      emissiveIntensity: 0.22,
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 1.85,
    });
    disposables.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // Part 4 & 5: Equator & Meridian Calibration Rings
    const ringGeoA = new THREE.TorusGeometry(1.78, 0.018, 16, 100);
    const ringGeoB = new THREE.TorusGeometry(1.52, 0.013, 14, 96);
    disposables.push(ringGeoA, ringGeoB);

    const metalTrimMat = new THREE.MeshStandardMaterial({
      color: 0xc5aa82,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 1.9,
    });
    disposables.push(metalTrimMat);

    const ringMeshA = new THREE.Mesh(ringGeoA, metalTrimMat);
    ringMeshA.rotation.set(Math.PI / 2.8, Math.PI / 7, 0);
    rootGroup.add(ringMeshA);

    const ringMeshB = new THREE.Mesh(ringGeoB, edgeMat);
    ringMeshB.rotation.set(-Math.PI / 3.4, -Math.PI / 5, 0);
    rootGroup.add(ringMeshB);

    // Part 6: 4 Radial Architectural Collar Fins (separate radially on scroll)
    const finGeo = new THREE.BoxGeometry(0.14, 1.05, 0.34);
    disposables.push(finGeo);
    const finMat = new THREE.MeshStandardMaterial({
      color: 0x16181f,
      metalness: 0.86,
      roughness: 0.28,
      envMapIntensity: 1.6,
    });
    disposables.push(finMat);

    const finMeshes: { mesh: THREE.Mesh; angle: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      const fin = new THREE.Mesh(finGeo, finMat);
      fin.position.set(Math.cos(angle) * 1.15, 0, Math.sin(angle) * 1.15);
      fin.rotation.y = -angle;
      rootGroup.add(fin);
      finMeshes.push({ mesh: fin, angle });
    }

    // Part 7: 6 Floating Optical Micro-Prism Shards
    const shardGeo = new THREE.TetrahedronGeometry(0.13, 0);
    disposables.push(shardGeo);
    const shardPositions: [number, number, number][] = [
      [-1.9, 0.95, 0.5],
      [2.05, -0.82, 0.4],
      [-1.35, -1.2, 0.95],
      [1.45, 1.15, -0.55],
      [0.3, 1.78, 0.3],
      [-0.4, -1.72, -0.45],
    ];
    const shardMeshes: THREE.Mesh[] = shardPositions.map(([x, y, z]) => {
      const shard = new THREE.Mesh(shardGeo, outerGlassMat);
      shard.position.set(x, y, z);
      rootGroup.add(shard);
      return shard;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Continuous Mouse & Scroll Coupling
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let dampedScroll = 0;
    let dampedSeed = 0;

    const readNormalizedWindowScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (touch || e.pointerType !== 'mouse') return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      pointerTarget.y = nx * 0.42;
      pointerTarget.x = -ny * 0.28;
    };

    if (!touch) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      },
      { threshold: 0.02 },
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

      const delta = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const motionFactor = prefersReducedMotion ? 0.08 : 1;

      const targetScroll =
        externalScrollRef.current !== undefined
          ? externalScrollRef.current
          : readNormalizedWindowScroll();

      dampedScroll = THREE.MathUtils.damp(dampedScroll, targetScroll, 6.5, delta);
      dampedSeed = THREE.MathUtils.damp(
        dampedSeed,
        itemSeedRef.current * 0.35,
        5.5,
        delta,
      );
      pointerCurrent.x = THREE.MathUtils.damp(
        pointerCurrent.x,
        pointerTarget.x,
        5.5,
        delta,
      );
      pointerCurrent.y = THREE.MathUtils.damp(
        pointerCurrent.y,
        pointerTarget.y,
        5.5,
        delta,
      );

      // Smoothly lerp lighting & materials toward active WinterEdition or active Product swatch
      const activeEd = editionRef.current ?? WINTER_EDITIONS[0];
      _targetRim.setHex(activeEd.threeRimHex);
      _targetAccent.setHex(activeEd.threeAccentHex);
      _targetKey.setHex(activeEd.threeKeyHex);
      _targetCore.setHex(activeEd.threeCoreHex);
      _targetAtten.setHex(activeEd.threeGlassAttenuation);

      const colorDamp = 1 - Math.exp(-5.5 * delta);
      rimLight.color.lerp(_targetRim, colorDamp);
      accentLight.color.lerp(_targetAccent, colorDamp);
      keyLight.color.lerp(_targetKey, colorDamp);
      edgeMat.color.lerp(_targetRim, colorDamp);
      coreMat.color.lerp(_targetCore, colorDamp);
      coreMat.emissive.lerp(_targetRim, colorDamp);
      if (outerGlassMat.attenuationColor) {
        outerGlassMat.attenuationColor.lerp(_targetAtten, colorDamp);
      }

      // Scroll-Driven 3D Choreography (Rotation + Exploded Expansion + Camera Depth)
      const scrollSpin = dampedScroll * Math.PI * 2.4 + dampedSeed;
      const scrollTilt = (dampedScroll - 0.5) * 0.65;
      const explodeRadius = 1.12 + Math.sin(dampedScroll * Math.PI) * 0.42;

      rootGroup.rotation.y =
        elapsed * 0.16 * motionFactor + scrollSpin + pointerCurrent.y;
      rootGroup.rotation.x =
        0.16 +
        scrollTilt +
        pointerCurrent.x +
        Math.sin(elapsed * 0.55 * motionFactor) * 0.06;
      rootGroup.rotation.z = Math.sin(dampedScroll * Math.PI * 2) * 0.14;

      coreMesh.rotation.y = -elapsed * 0.28 * motionFactor - scrollSpin * 0.6;
      coreMesh.scale.setScalar(1 + Math.sin(dampedScroll * Math.PI) * 0.08);

      ringMeshA.rotation.z = elapsed * 0.14 * motionFactor + dampedScroll * 2.2;
      ringMeshB.rotation.x =
        -Math.PI / 3.4 + elapsed * 0.1 * motionFactor - dampedScroll * 1.4;

      finMeshes.forEach(({ mesh, angle }, idx) => {
        mesh.position.x = Math.cos(angle) * explodeRadius;
        mesh.position.z = Math.sin(angle) * explodeRadius;
        mesh.position.y =
          Math.sin(dampedScroll * Math.PI * 2 + idx * 1.2) * 0.16;
      });

      shardMeshes.forEach((shard, idx) => {
        const base = shardPositions[idx];
        const radialBoost = 1 + dampedScroll * 0.18;
        shard.position.set(
          base[0] * radialBoost,
          base[1] + Math.sin(elapsed * 1.15 + idx) * 0.12 * motionFactor,
          base[2] * radialBoost,
        );
        shard.rotation.x = elapsed * (0.35 + idx * 0.08) * motionFactor;
        shard.rotation.y =
          elapsed * (0.3 + idx * 0.09) * motionFactor + dampedScroll * 2.0;
      });

      // Subtle scroll-linked camera depth glide
      const baseZ = variant === 'hero' ? 6.1 : 5.4;
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        baseZ - Math.sin(dampedScroll * Math.PI) * 0.45,
        5,
        delta,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.08 + (dampedScroll - 0.5) * 0.25,
        5,
        delta,
      );

      renderer.render(scene, camera);
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      if (!touch) {
        window.removeEventListener('pointermove', onPointerMove);
      }
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost,
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored,
      );
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  if (fallbackActive) {
    return (
      <div className={`w-full h-full ${className}`}>
        <OraCanvasFallback edition={edition} />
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
