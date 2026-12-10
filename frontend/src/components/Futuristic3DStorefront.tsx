"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Eye,
  Footprints,
  Plus,
  RotateCw,
  Sparkles,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useDemo } from "@/context/DemoContext";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { Product } from "@/types";
import {
  buildShowroomEnvironment,
  createShowcaseStation,
  ShowroomStation,
  StationKind,
} from "@/three/showroomBuilder";
import ProductCard from "@/components/ProductCard";

const STATION_LAYOUT: {
  slug: string;
  shortLabel: string;
  kind: StationKind;
  pos: [number, number, number];
  lookAngle: number;
  defaultHex: string;
}[] = [
  {
    slug: "aero-silk-sculpted-trench",
    shortLabel: "Look 01 · Trench",
    kind: "trench",
    pos: [-6.4, 0, -3.4],
    lookAngle: 0.72,
    defaultHex: "#FF2E7E",
  },
  {
    slug: "holo-weave-draped-gown",
    shortLabel: "Look 02 · Gown",
    kind: "gown",
    pos: [0, 0, -6.2],
    lookAngle: 0,
    defaultHex: "#00B4D8",
  },
  {
    slug: "neo-tailored-jacket-set",
    shortLabel: "Look 03 · Suit",
    kind: "suit",
    pos: [6.4, 0, -3.4],
    lookAngle: -0.72,
    defaultHex: "#4F46E5",
  },
  {
    slug: "prism-core-complexion-pod",
    shortLabel: "Prism Pod",
    kind: "complexion",
    pos: [-4.6, 0, 3.6],
    lookAngle: 2.25,
    defaultHex: "#F5B895",
  },
  {
    slug: "chrome-glaze-lip-capsule",
    shortLabel: "Lip Capsule",
    kind: "lip",
    pos: [4.6, 0, 3.6],
    lookAngle: -2.25,
    defaultHex: "#E11D48",
  },
];

export default function Futuristic3DStorefront() {
  const { setDemoId } = useDemo();
  const { addItem } = useCart();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const stationsRef = useRef<Map<string, ShowroomStation>>(new Map());

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [variantMap, setVariantMap] = useState<Record<string, number>>({});
  const [autoSpin, setAutoSpin] = useState(true);
  const [avatarRadar, setAvatarRadar] = useState({ x: 0, z: 7.5, yaw: 0 });

  // Live mutable control refs for smooth 60fps Three.js loop without re-renders
  const keysRef = useRef<Record<string, boolean>>({});
  const playerRef = useRef({
    x: 0,
    y: 1.68,
    z: 8.2,
    yaw: 0,
    pitch: -0.05,
    targetX: null as number | null,
    targetZ: null as number | null,
  });
  const inspectRef = useRef<{
    slug: string | null;
    orbitAngle: number;
    orbitPitch: number;
    orbitDist: number;
    autoSpin: boolean;
  }>({
    slug: null,
    orbitAngle: 0.25,
    orbitPitch: 0.12,
    orbitDist: 3.45,
    autoSpin: true,
  });

  useEffect(() => {
    setDemoId("futuristic1");
    apiFetch<Product[]>("/api/v1/products", {}, null, "futuristic1")
      .then((list) => setProducts(list))
      .catch(() => {});
  }, [setDemoId]);

  useEffect(() => {
    inspectRef.current.autoSpin = autoSpin;
  }, [autoSpin]);

  const enterWalkMode = useCallback(() => {
    setSelectedSlug(null);
    inspectRef.current.slug = null;
  }, []);

  const focusStation = useCallback((slug: string) => {
    setSelectedSlug(slug);
    inspectRef.current.slug = slug;
    const st = stationsRef.current.get(slug);
    if (st) {
      inspectRef.current.orbitAngle = st.lookAngle + 0.25;
      inspectRef.current.orbitPitch = 0.14;
      inspectRef.current.orbitDist = st.kind === "complexion" || st.kind === "lip" ? 2.6 : 3.6;
      playerRef.current.targetX = null;
      playerRef.current.targetZ = null;
    }
  }, []);

  // Update 3D outfit color when variant changes
  const handleSelectVariant = (slug: string, idx: number, hex?: string | null) => {
    setVariantMap((prev) => ({ ...prev, [slug]: idx }));
    const station = stationsRef.current.get(slug);
    if (station && hex) {
      const col = new THREE.Color(hex);
      station.primaryMaterials.forEach((m) => m.color.copy(col));
      station.accentEmissive.color.copy(col);
      station.accentEmissive.emissive.copy(col);
    }
  };

  // Mount Three.js WebGL Showroom
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xefeafd);
    scene.fog = new THREE.FogExp2(0xefeafd, 0.015);

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 720;

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 80);
    camera.position.set(0, 1.68, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Bright Luminous Pop Studio Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xe2dcf5, 1.45);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff9f2, 2.5);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 32;
    const d = 14;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    scene.add(keyLight);

    const rimCyan = new THREE.PointLight(0x00b4d8, 10, 26);
    rimCyan.position.set(-7, 4.5, -5);
    scene.add(rimCyan);

    const rimPink = new THREE.PointLight(0xff2e7e, 10, 26);
    rimPink.position.set(7, 4.5, -4);
    scene.add(rimPink);

    const env = buildShowroomEnvironment(scene);

    // Teleport floor marker ring
    const teleportGeo = new THREE.RingGeometry(0.28, 0.36, 32);
    const teleportMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const teleportMarker = new THREE.Mesh(teleportGeo, teleportMat);
    teleportMarker.rotation.x = -Math.PI / 2;
    teleportMarker.position.y = 0.025;
    teleportMarker.visible = false;
    scene.add(teleportMarker);

    // Build 5 Interactive Outfit & Beauty Pod Stations
    const stationDisposables: (() => void)[] = [];
    const hitboxes: THREE.Mesh[] = [];
    const stationsMap = new Map<string, ShowroomStation>();

    STATION_LAYOUT.forEach((cfg) => {
      const { station, dispose } = createShowcaseStation(
        cfg.slug,
        cfg.kind,
        new THREE.Vector3(...cfg.pos),
        cfg.lookAngle,
        cfg.defaultHex
      );
      scene.add(station.group);
      stationsMap.set(cfg.slug, station);
      hitboxes.push(station.hitbox);
      stationDisposables.push(dispose);
    });
    stationsRef.current = stationsMap;

    // Input & Raycasting State
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let movedDuringDrag = false;
    let lastX = 0;
    let lastY = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      movedDuringDrag = false;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) movedDuringDrag = true;
        lastX = e.clientX;
        lastY = e.clientY;

        if (inspectRef.current.slug) {
          inspectRef.current.orbitAngle -= dx * 0.008;
          inspectRef.current.orbitPitch = Math.max(
            -0.15,
            Math.min(0.65, inspectRef.current.orbitPitch + dy * 0.005)
          );
        } else {
          playerRef.current.yaw -= dx * 0.0045;
          playerRef.current.pitch = Math.max(
            -0.45,
            Math.min(0.45, playerRef.current.pitch - dy * 0.0035)
          );
        }
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitboxes, false);
        const slug = hits[0]?.object?.userData?.stationSlug || null;
        setHoveredSlug(slug);
        renderer.domElement.style.cursor = slug ? "pointer" : "grab";
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (movedDuringDrag) return;

      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);

      // 1. Did customer click an outfit mannequin or beauty pod?
      const stationHits = raycaster.intersectObjects(hitboxes, false);
      if (stationHits.length > 0) {
        const slug = stationHits[0].object.userData?.stationSlug;
        if (slug) {
          focusStation(slug);
          return;
        }
      }

      // 2. If in free-roam mode and customer clicked the floor, walk smoothly there!
      if (!inspectRef.current.slug) {
        const floorHits = raycaster.intersectObject(env.floor, false);
        if (floorHits.length > 0) {
          const pt = floorHits[0].point;
          const distFromCenter = Math.hypot(pt.x, pt.z);
          if (distFromCenter < 13.5) {
            playerRef.current.targetX = pt.x;
            playerRef.current.targetZ = pt.z;
            teleportMarker.position.set(pt.x, 0.025, pt.z);
            teleportMarker.visible = true;
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (inspectRef.current.slug) {
        e.preventDefault();
        inspectRef.current.orbitDist = Math.max(
          2.0,
          Math.min(6.0, inspectRef.current.orbitDist + e.deltaY * 0.0025)
        );
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === "Escape" && inspectRef.current.slug) {
        enterWalkMode();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", onResize);

    // 60fps Animation & Movement Loop
    let rafId = 0;
    let lastTime = performance.now();
    let radarTick = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Animate ceiling halos, ambient motes, and station levitation
      env.haloOuter.rotation.z += dt * 0.18;
      env.haloInner.rotation.z -= dt * 0.25;
      env.motes.rotation.y += dt * 0.025;

      stationsMap.forEach((st) => {
        if (st.kind === "complexion" || st.kind === "lip") {
          st.outfitGroup.position.y = 0.38 + Math.sin(now * 0.002 + st.position.x) * 0.08;
          st.outfitGroup.rotation.y += dt * 0.45;
        }
        const isFocus = inspectRef.current.slug === st.slug;
        const pulse = isFocus ? 1.07 + Math.sin(now * 0.006) * 0.03 : 1.0;
        st.ringMesh.scale.set(pulse, pulse, 1);
      });

      const activeSlug = inspectRef.current.slug;
      if (activeSlug && stationsMap.has(activeSlug)) {
        // 360° Orbit Inspection Camera
        const st = stationsMap.get(activeSlug)!;
        if (inspectRef.current.autoSpin && !dragging) {
          inspectRef.current.orbitAngle += dt * 0.35;
        }
        const dist = inspectRef.current.orbitDist;
        const a = inspectRef.current.orbitAngle;
        const p = inspectRef.current.orbitPitch;
        const targetCamX = st.position.x + Math.sin(a) * Math.cos(p) * dist;
        const targetCamY = 1.45 + Math.sin(p) * dist;
        const targetCamZ = st.position.z + Math.cos(a) * Math.cos(p) * dist;

        camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 1 - Math.exp(-7 * dt));
        camera.lookAt(st.position.x, 1.38, st.position.z);
      } else {
        // Free-Roam Walk Mode (WASD / Arrows / Click-to-Walk)
        const pl = playerRef.current;
        const keys = keysRef.current;
        const speed = 5.4;

        let moveForward = 0;
        let moveRight = 0;
        if (keys["KeyW"] || keys["ArrowUp"]) moveForward += 1;
        if (keys["KeyS"] || keys["ArrowDown"]) moveForward -= 1;
        if (keys["KeyD"] || keys["ArrowRight"]) moveRight += 1;
        if (keys["KeyA"] || keys["ArrowLeft"]) moveRight -= 1;

        if (moveForward !== 0 || moveRight !== 0) {
          pl.targetX = null;
          pl.targetZ = null;
          teleportMarker.visible = false;
          const sinY = Math.sin(pl.yaw);
          const cosY = Math.cos(pl.yaw);
          const dx = (-sinY * moveForward + cosY * moveRight) * speed * dt;
          const dz = (-cosY * moveForward - sinY * moveRight) * speed * dt;
          pl.x += dx;
          pl.z += dz;
        } else if (pl.targetX !== null && pl.targetZ !== null) {
          const dx = pl.targetX - pl.x;
          const dz = pl.targetZ - pl.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.22) {
            pl.targetX = null;
            pl.targetZ = null;
            teleportMarker.visible = false;
          } else {
            pl.x += (dx / dist) * speed * dt;
            pl.z += (dz / dist) * speed * dt;
            const desiredYaw = Math.atan2(-dx, -dz);
            let diff = desiredYaw - pl.yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            pl.yaw += diff * Math.min(1, 5 * dt);
          }
        }

        // Keep avatar inside circular showroom boundary & clear of dais pedestals
        const radial = Math.hypot(pl.x, pl.z);
        if (radial > 13.6) {
          pl.x = (pl.x / radial) * 13.6;
          pl.z = (pl.z / radial) * 13.6;
        }
        stationsMap.forEach((st) => {
          const sdx = pl.x - st.position.x;
          const sdz = pl.z - st.position.z;
          const sd = Math.hypot(sdx, sdz);
          if (sd < 1.85 && sd > 0.001) {
            pl.x = st.position.x + (sdx / sd) * 1.85;
            pl.z = st.position.z + (sdz / sd) * 1.85;
          }
        });

        camera.position.lerp(new THREE.Vector3(pl.x, pl.y, pl.z), 1 - Math.exp(-10 * dt));
        const lookX = pl.x - Math.sin(pl.yaw) * Math.cos(pl.pitch);
        const lookY = pl.y + Math.sin(pl.pitch);
        const lookZ = pl.z - Math.cos(pl.yaw) * Math.cos(pl.pitch);
        camera.lookAt(lookX, lookY, lookZ);
      }

      radarTick += dt;
      if (radarTick > 0.1) {
        radarTick = 0;
        setAvatarRadar({
          x: playerRef.current.x,
          z: playerRef.current.z,
          yaw: playerRef.current.yaw,
        });
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      env.dispose();
      stationDisposables.forEach((d) => d());
      teleportGeo.dispose();
      teleportMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enterWalkMode, focusStation]);

  const activeProduct = products.find((p) => p.slug === selectedSlug) || null;
  const activeVarIdx = activeProduct ? variantMap[activeProduct.slug] ?? 0 : 0;
  const activeVariant = activeProduct?.variants?.[activeVarIdx] ?? null;

  const holdKey = (code: string, down: boolean) => {
    keysRef.current[code] = down;
  };

  return (
    <div className="bg-gradient-to-b from-[#EFEAFD] via-[#F9F7FD] to-[#FFFDF8] text-[#141522]">
      {/* 1. Interactive 3D Flagship Showroom Viewport */}
      <section className="relative w-full h-[calc(100vh-110px)] min-h-[620px] max-h-[860px] overflow-hidden border-b border-[#141522]/10">
        <div ref={containerRef} className="w-full h-full" />

        {/* Top-Left HUD Status & Controls */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-4 z-10">
          <div className="pointer-events-auto bg-white/88 backdrop-blur-md border border-[#141522]/15 rounded-2xl px-4 py-3 space-y-1.5 max-w-md shadow-xl">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FF2E7E] animate-pulse" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-[#FF2E7E]">
                {selectedSlug ? "360° OUTFIT INSPECTION" : "FREE-ROAM SHOWROOM"}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#141522]">
              {activeProduct ? activeProduct.name : "Phanoré Neo-Atelier 2030"}
            </h1>
            <p className="text-[11px] text-[#4A4E69]">
              {selectedSlug
                ? "Drag to spin 360° · Scroll to zoom · Switch colorways live on the right"
                : "WASD / Arrows or click floor to walk · Drag to look · Click any 3D outfit to inspect"}
            </p>
            {selectedSlug && (
              <button
                type="button"
                onClick={enterWalkMode}
                className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FF2E7E] text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer hover:bg-[#1D4ED8] transition-colors"
              >
                <Footprints className="w-3.5 h-3.5" /> Return To Walk Mode (ESC)
              </button>
            )}
          </div>

          {/* Top-Right Showroom Floor Radar */}
          <div className="pointer-events-auto hidden md:flex flex-col items-center bg-white/88 backdrop-blur-md border border-[#141522]/15 rounded-2xl p-3 shadow-xl">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#1D4ED8] mb-1.5">
              <Compass className="w-3.5 h-3.5" /> Floor Map
            </div>
            <svg width="116" height="116" viewBox="-16 -16 32 32" className="rounded-full bg-[#F5F2FC] border border-[#141522]/15">
              <circle cx="0" cy="0" r="14" fill="none" stroke="rgba(255,46,126,0.28)" strokeWidth="0.35" />
              <circle cx="0" cy="0" r="7.5" fill="none" stroke="rgba(0,180,216,0.35)" strokeWidth="0.35" />
              {STATION_LAYOUT.map((s) => {
                const isActive = selectedSlug === s.slug;
                return (
                  <g
                    key={s.slug}
                    onClick={() => focusStation(s.slug)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={s.pos[0]}
                      cy={s.pos[2]}
                      r={isActive ? 1.6 : 1.1}
                      fill={isActive ? "#FF2E7E" : "#1D4ED8"}
                    />
                  </g>
                );
              })}
              {/* Player marker */}
              <circle cx={avatarRadar.x} cy={avatarRadar.z} r="1.15" fill="#141522" stroke="#FFFFFF" strokeWidth="0.4" />
            </svg>
          </div>
        </div>

        {/* Hover Tooltip */}
        {hoveredSlug && !selectedSlug && (
          <div className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#FF2E7E] text-white text-xs font-bold uppercase tracking-wider shadow-lg z-10">
            Click to Inspect{" "}
            {STATION_LAYOUT.find((s) => s.slug === hoveredSlug)?.shortLabel || "Item"}
          </div>
        )}

        {/* Bottom-Left Touch / Mouse Walk Pad */}
        {!selectedSlug && (
          <div className="absolute bottom-20 left-4 z-10 bg-white/88 backdrop-blur-md border border-[#141522]/15 rounded-2xl p-2 grid grid-cols-3 gap-1 w-28 shadow-lg">
            <div />
            <button
              type="button"
              onPointerDown={() => holdKey("KeyW", true)}
              onPointerUp={() => holdKey("KeyW", false)}
              onPointerLeave={() => holdKey("KeyW", false)}
              className="p-2 rounded-lg bg-[#EFEAFD] hover:bg-[#FF2E7E] hover:text-white flex justify-center cursor-pointer"
              aria-label="Walk forward"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => holdKey("KeyA", true)}
              onPointerUp={() => holdKey("KeyA", false)}
              onPointerLeave={() => holdKey("KeyA", false)}
              className="p-2 rounded-lg bg-[#EFEAFD] hover:bg-[#FF2E7E] hover:text-white flex justify-center cursor-pointer"
              aria-label="Walk left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onPointerDown={() => holdKey("KeyS", true)}
              onPointerUp={() => holdKey("KeyS", false)}
              onPointerLeave={() => holdKey("KeyS", false)}
              className="p-2 rounded-lg bg-[#EFEAFD] hover:bg-[#FF2E7E] hover:text-white flex justify-center cursor-pointer"
              aria-label="Walk backward"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onPointerDown={() => holdKey("KeyD", true)}
              onPointerUp={() => holdKey("KeyD", false)}
              onPointerLeave={() => holdKey("KeyD", false)}
              className="p-2 rounded-lg bg-[#EFEAFD] hover:bg-[#FF2E7E] hover:text-white flex justify-center cursor-pointer"
              aria-label="Walk right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right Floating Outfit / Product Inspector Panel */}
        {activeProduct && (
          <aside className="absolute top-20 right-4 bottom-20 w-[calc(100%-2rem)] sm:w-96 bg-white/92 backdrop-blur-xl border border-[#141522]/15 rounded-3xl p-6 flex flex-col justify-between gap-4 overflow-y-auto shadow-2xl z-20">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-[#FF2E7E]">
                    <Sparkles className="w-3 h-3" /> {activeProduct.badge || "3D SHOWCASE"}
                  </span>
                  <h2 className="text-2xl font-bold leading-tight mt-1 text-[#141522]">
                    {activeProduct.name}
                  </h2>
                  <p className="text-xs text-[#1D4ED8] font-medium mt-0.5">{activeProduct.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={enterWalkMode}
                  className="p-1.5 rounded-full bg-[#EFEAFD] hover:bg-[#FF2E7E] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-baseline justify-between py-3 border-y border-[#141522]/10">
                <span className="text-3xl font-bold text-[#141522]">
                  {formatINR(activeProduct.price)}
                </span>
                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                    autoSpin
                      ? "border-[#FF2E7E] text-[#FF2E7E] bg-[#FF2E7E]/10"
                      : "border-[#141522]/20 text-[#4A4E69]"
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" /> {autoSpin ? "360° Spin On" : "Paused"}
                </button>
              </div>

              <p className="text-xs text-[#4A4E69] leading-relaxed">{activeProduct.description}</p>

              {/* Live 3D Colorway / Shade Selector */}
              {activeProduct.variants && activeProduct.variants.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-bold uppercase tracking-wider text-[#4A4E69]">
                      Live 3D Colorway
                    </span>
                    <span className="text-[#FF2E7E] font-bold">{activeVariant?.name}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {activeProduct.variants.map((v, idx) => {
                      const active = idx === activeVarIdx;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            handleSelectVariant(activeProduct.slug, idx, v.shade_hex)
                          }
                          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                            active
                              ? "border-[#FF2E7E] bg-[#FF2E7E]/10 text-[#141522] font-bold"
                              : "border-[#141522]/15 bg-[#F8F7FC] text-[#4A4E69] hover:border-[#1D4ED8]"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className="w-4 h-4 rounded-full border border-black/25"
                              style={{ backgroundColor: v.shade_hex || "#FF2E7E" }}
                            />
                            {v.name}
                          </span>
                          <span className="text-[10px] font-mono opacity-75">
                            {v.stock} left
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#F8F7FC] rounded-xl p-3 border border-[#141522]/10">
                <div>
                  <span className="text-[#6B708A] block">Finish / Fabric</span>
                  <span className="font-semibold text-[#141522]">{activeProduct.finish}</span>
                </div>
                <div>
                  <span className="text-[#6B708A] block">Sizing / Volume</span>
                  <span className="font-semibold text-[#141522]">{activeProduct.skin_type}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => addItem(activeProduct, activeVariant, 1)}
                className="w-full py-3.5 rounded-full bg-[#FF2E7E] text-white text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#1D4ED8] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#FF2E7E]/25"
              >
                <Plus className="w-4 h-4" /> Add To Bag — {formatINR(activeProduct.price)}
              </button>
              <Link
                href={`/products/${activeProduct.slug}`}
                className="w-full py-2.5 rounded-full border border-[#141522]/20 text-[#141522] text-xs font-semibold uppercase tracking-wider hover:border-[#FF2E7E] flex items-center justify-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" /> Full Lookbook &amp; Specs
              </Link>
            </div>
          </aside>
        )}

        {/* Bottom Center Station Quick-Jump Dock */}
        <div className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-white/90 backdrop-blur-md border border-[#141522]/15 rounded-full p-1.5 shadow-xl max-w-[94vw] overflow-x-auto">
          {STATION_LAYOUT.map((st) => {
            const active = selectedSlug === st.slug;
            return (
              <button
                key={st.slug}
                type="button"
                onClick={() => focusStation(st.slug)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? "bg-[#FF2E7E] text-white shadow-sm"
                    : "text-[#141522] hover:bg-[#EFEAFD]"
                }`}
              >
                {st.shortLabel}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Below-the-Fold 2D Quick Catalog for Direct Shopping */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.28em] text-[#FF2E7E]">
              NEO-ATELIER 2030 · CODE FUTURE20
            </p>
            <h2 className="text-4xl font-bold tracking-tight mt-1 text-[#141522]">
              Showroom Outfits &amp; Beauty Tech
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#1D4ED8] hover:underline"
          >
            Open Full Catalog →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
