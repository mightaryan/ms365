import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { SectionId } from '../types';
import { MsProductLogo, type MsProductKey } from './MicrosoftLogos';

interface Hero3DConstellationProps {
  theme: 'light' | 'dark';
  onNavigate: (section: SectionId) => void;
}

const PILLAR_NODES: { label: string; sub: string; section: SectionId; color: string; logo: MsProductKey }[] = [
  { label: 'Tenant Setup', sub: '500+ Guides & DNS', section: 'tenant', color: '#10b981', logo: 'entra' },
  { label: 'IT Tools Hub', sub: '12 Admin & Net Tools', section: 'tools', color: '#06b6d4', logo: 'powershell' },
  { label: 'AI & LinkedIn', sub: 'Copilot & Newsroom', section: 'news', color: '#8b5cf6', logo: 'copilot' },
  { label: '3D Academy', sub: '36 Labs & All Certs', section: 'academy', color: '#0ea5e9', logo: 'azure' },
  { label: 'Health & Errors', sub: '36+ Error Codes + ETA', section: 'health', color: '#f59e0b', logo: 'defender' },
  { label: 'Roadmaps & CLI', sub: 'Deprecations & Store', section: 'roadmap', color: '#14b8a6', logo: 'teams' },
];

export function Hero3DConstellation({ theme, onNavigate }: Hero3DConstellationProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredPillar, setHoveredPillar] = useState<string>('Drag to Orbit • 3D Microsoft Cloud');
  const [explodeCloud, setExplodeCloud] = useState<boolean>(false);
  const explodeRef = useRef<boolean>(false);

  useEffect(() => {
    explodeRef.current = explodeCloud;
  }, [explodeCloud]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.9, 9.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Rich 3D Lighting Rig (Soft Hemisphere + Mint/Sky/Gold Rim Spotlights)
    const hemi = new THREE.HemisphereLight(
      theme === 'light' ? 0xe0f2fe : 0x38bdf8,
      theme === 'light' ? 0x10b981 : 0x064e3b,
      theme === 'light' ? 1.45 : 1.05
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, theme === 'light' ? 1.65 : 1.35);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const skyRim = new THREE.PointLight(0x38bdf8, 4.5, 20);
    skyRim.position.set(-4.5, 2.5, 3.5);
    scene.add(skyRim);

    const goldRim = new THREE.PointLight(0xfbbf24, 3.2, 18);
    goldRim.position.set(4.5, -1.5, 3.2);
    scene.add(goldRim);

    const mintRim = new THREE.PointLight(0x10b981, 4.0, 18);
    mintRim.position.set(0, 3.5, -4);
    scene.add(mintRim);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Subtle 3D Azure Cloud Perspective Grid Floor
    const floorGrid = new THREE.GridHelper(
      11,
      14,
      theme === 'light' ? 0x10b981 : 0x34d399,
      theme === 'light' ? 0xa7f3d0 : 0x064e3b
    );
    floorGrid.position.y = -2.25;
    (floorGrid.material as THREE.Material).transparent = true;
    (floorGrid.material as THREE.Material).opacity = theme === 'light' ? 0.38 : 0.25;
    rootGroup.add(floorGrid);

    // 2. Central Volumetric 3D Sculpted Microsoft Cloud Cluster
    const cloudGroup = new THREE.Group();
    cloudGroup.position.set(0, 0.35, 0);
    rootGroup.add(cloudGroup);

    const cloudMat = new THREE.MeshPhysicalMaterial({
      color: theme === 'light' ? 0xf0fdfa : 0xd1fae5,
      emissive: theme === 'light' ? 0x0ea5e9 : 0x059669,
      emissiveIntensity: theme === 'light' ? 0.14 : 0.22,
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
      transmission: 0.18,
      transparent: true,
      opacity: 0.94,
    });

    // Multi-lobe volumetric cloud geometry (bottom base + 5 sculpted domes)
    const cloudPuffs: [number, number, number, number][] = [
      [0, 0.28, 0, 1.08],
      [-0.95, 0.05, 0.22, 0.78],
      [0.98, 0.02, -0.18, 0.82],
      [-0.45, 0.65, -0.28, 0.72],
      [0.48, 0.58, 0.26, 0.75],
      [0, -0.25, 0.48, 0.64],
      [0, -0.25, -0.45, 0.64],
    ];
    const puffMeshes = cloudPuffs.map(([x, y, z, r]) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 28), cloudMat);
      mesh.position.set(x, y, z);
      mesh.userData.base = new THREE.Vector3(x, y, z);
      cloudGroup.add(mesh);
      return mesh;
    });

    // Sculpted glossy base pill underneath cloud
    const cloudBase = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.56, 1.5, 12, 24),
      cloudMat
    );
    cloudBase.rotation.z = Math.PI / 2;
    cloudBase.position.set(0, -0.32, 0);
    cloudGroup.add(cloudBase);

    // Inner glowing 4-color Microsoft Holographic Cube Core suspended inside the cloud
    const prismGroup = new THREE.Group();
    const prismOffsets: [number, number][] = [
      [-0.25, 0.25],
      [0.25, 0.25],
      [-0.25, -0.25],
      [0.25, -0.25],
    ];
    const prismColors = [0xf87171, 0x34d399, 0x38bdf8, 0xfbbf24];
    prismOffsets.forEach(([x, y], idx) => {
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.36, 0.36),
        new THREE.MeshStandardMaterial({
          color: prismColors[idx],
          roughness: 0.15,
          metalness: 0.25,
          emissive: prismColors[idx],
          emissiveIntensity: 0.55,
        })
      );
      cube.position.set(x, y, 0);
      prismGroup.add(cube);
    });
    prismGroup.position.set(0, 0.15, 0);
    cloudGroup.add(prismGroup);

    // 3. Elevated 3D Zero-Trust Security Torus + Orbiting Azure Service Monoliths
    const shieldRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.045, 20, 100),
      new THREE.MeshPhysicalMaterial({
        color: 0x0ea5e9,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        roughness: 0.2,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0.72,
      })
    );
    shieldRing.rotation.x = Math.PI / 2.35;
    shieldRing.rotation.y = 0.22;
    rootGroup.add(shieldRing);

    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.35, 0.03, 18, 100),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.35,
      })
    );
    goldRing.rotation.x = -Math.PI / 2.8;
    goldRing.rotation.y = -0.35;
    rootGroup.add(goldRing);

    // Floating 3D Azure Data Center Towers & Satellites with curved Tube uplinks
    const nodesConfig = [
      { pos: [-2.95, -0.95, 0.9], color: 0x10b981, size: [0.58, 1.15, 0.58] as [number, number, number] },
      { pos: [2.95, -0.85, -0.7], color: 0x0ea5e9, size: [0.58, 1.25, 0.58] as [number, number, number] },
      { pos: [-2.1, -1.25, -1.8], color: 0x8b5cf6, size: [0.52, 0.95, 0.52] as [number, number, number] },
      { pos: [2.2, -1.15, 1.65], color: 0xf59e0b, size: [0.52, 1.05, 0.52] as [number, number, number] },
    ];

    const monoliths: { mesh: THREE.Mesh; ring: THREE.Mesh; packet: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; speed: number; offset: number }[] = [];

    nodesConfig.forEach((cfg, idx) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(...cfg.size),
        new THREE.MeshPhysicalMaterial({
          color: cfg.color,
          emissive: cfg.color,
          emissiveIntensity: 0.22,
          roughness: 0.28,
          metalness: 0.15,
          clearcoat: 0.65,
        })
      );
      mesh.position.set(...(cfg.pos as [number, number, number]));
      rootGroup.add(mesh);

      const capRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.035, 12, 32),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })
      );
      capRing.rotation.x = Math.PI / 2;
      capRing.position.set(cfg.pos[0], cfg.pos[1] + cfg.size[1] / 2 + 0.16, cfg.pos[2]);
      rootGroup.add(capRing);

      // Curved 3D Tube connecting tower to the central volumetric cloud!
      const start = new THREE.Vector3(cfg.pos[0], cfg.pos[1] + cfg.size[1] / 2, cfg.pos[2]);
      const mid = new THREE.Vector3(cfg.pos[0] * 0.45, 1.4, cfg.pos[2] * 0.45);
      const end = new THREE.Vector3(0, 0.25, 0);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);

      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.024, 8, false),
        new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.48 })
      );
      rootGroup.add(tube);

      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      rootGroup.add(packet);

      monoliths.push({
        mesh,
        ring: capRing,
        packet,
        curve,
        speed: 0.42 + idx * 0.09,
        offset: idx * 0.25,
      });
    });

    // Ambient cloud dust particles
    const partCount = 95;
    const positions = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      partGeo,
      new THREE.PointsMaterial({
        color: theme === 'light' ? 0x0ea5e9 : 0x6ee7b7,
        size: 0.055,
        transparent: true,
        opacity: 0.55,
      })
    );
    rootGroup.add(particles);

    // Interactive Drag-to-Orbit + Tilt
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let dragRotY = 0.25;
    let dragRotX = 0.08;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        dragRotY += (e.clientX - prevX) * 0.008;
        dragRotX = Math.max(-0.55, Math.min(0.65, dragRotX + (e.clientY - prevY) * 0.006));
        prevX = e.clientX;
        prevY = e.clientY;
      } else {
        const rect = container.getBoundingClientRect();
        dragRotY += ((e.clientX - rect.left) / rect.width - 0.5) * 0.012;
      }
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 460;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const targetScale = explodeRef.current ? 1.55 : 1.0;

      puffMeshes.forEach((p, idx) => {
        const b = p.userData.base as THREE.Vector3;
        const bob = Math.sin(t * 1.4 + idx) * 0.04;
        p.position.set(
          b.x * targetScale,
          b.y * targetScale + bob,
          b.z * targetScale
        );
      });

      cloudGroup.position.y = 0.35 + Math.sin(t * 1.1) * 0.1;
      prismGroup.rotation.y = t * 0.8;
      prismGroup.rotation.x = Math.sin(t * 0.7) * 0.3;

      shieldRing.rotation.z = t * 0.24;
      goldRing.rotation.z = -t * 0.18;
      particles.rotation.y = t * 0.04;

      monoliths.forEach((m, i) => {
        const pulseY = Math.sin(t * 1.5 + i) * 0.06;
        m.ring.position.y += pulseY * 0.04;
        const u = (t * m.speed + m.offset) % 1;
        const pt = m.curve.getPoint(u);
        m.packet.position.copy(pt);
      });

      if (!isDragging) {
        dragRotY += 0.0028;
      }
      rootGroup.rotation.y += (dragRotY - rootGroup.rotation.y) * 0.09;
      rootGroup.rotation.x += (dragRotX - rootGroup.rotation.x) * 0.09;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div className="relative flex flex-col">
      <div className="relative h-[300px] sm:h-[360px] w-full rounded-3xl overflow-hidden glass-card">
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        <div className="pointer-events-none absolute top-3 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
          <span className="sky-accent-badge rounded-full px-3 py-1 text-[11px] font-extrabold">
            Volumetric 3D Cloud Mesh
          </span>
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setExplodeCloud((v) => !v)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold cursor-pointer transition ${
                explodeCloud
                  ? 'gold-pill-btn'
                  : 'bg-white/85 dark:bg-emerald-950/80 border border-emerald-500/20 text-[var(--text-primary)]'
              }`}
            >
              {explodeCloud ? 'Collapse Cloud' : 'Expand 3D Layers'}
            </button>
            <span className="hidden sm:inline-block rounded-full bg-white/85 dark:bg-emerald-950/80 backdrop-blur-md border border-emerald-500/20 px-2.5 py-1 font-mono text-[10px] text-[var(--text-secondary)]">
              {hoveredPillar}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Jump Nodes (3x2 grid with Microsoft Logos) */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {PILLAR_NODES.map((node) => (
          <button
            key={node.section}
            type="button"
            onMouseEnter={() => setHoveredPillar(`${node.label} • ${node.sub}`)}
            onMouseLeave={() => setHoveredPillar('Drag to Orbit • 3D Microsoft Cloud')}
            onClick={() => onNavigate(node.section)}
            className="glass-card glass-3d-hover rounded-2xl px-3 py-2.5 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <MsProductLogo product={node.logo} size={17} />
              <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                {node.label}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)] truncate">{node.sub}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
