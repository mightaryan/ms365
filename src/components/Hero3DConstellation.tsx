import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { SectionId } from '../types';
import { createProductBadgeTexture } from '../utils/ms3dNodes';
import { MsProductLogo, type MsProductKey } from './MicrosoftLogos';

interface Hero3DConstellationProps {
  theme: 'light' | 'dark';
  onNavigate: (section: SectionId) => void;
}

const PILLAR_NODES: { label: string; sub: string; section: SectionId; color: string; logo: MsProductKey }[] = [
  { label: 'Tenant Setup', sub: '500+ Guides & DNS', section: 'tenant', color: '#10b981', logo: 'entra' },
  { label: 'IT Tools Hub', sub: '12 Admin & Net Tools', section: 'tools', color: '#06b6d4', logo: 'powershell' },
  { label: 'AI & Newsroom', sub: 'Copilot & LinkedIn', section: 'news', color: '#8b5cf6', logo: 'copilot' },
  { label: '3D Academy', sub: '30 Labs & 24 Certs', section: 'academy', color: '#0ea5e9', logo: 'azure' },
  { label: 'Health & Errors', sub: '36+ Error Codes + ETA', section: 'health', color: '#f59e0b', logo: 'defender' },
  { label: 'Roadmaps & CLI', sub: 'Deprecations & Store', section: 'roadmap', color: '#14b8a6', logo: 'teams' },
];

export function Hero3DConstellation({ theme, onNavigate }: Hero3DConstellationProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<'studio' | 'interactive'>('studio');
  const [hoveredPillar, setHoveredPillar] = useState<string>('Microsoft 3D Ecosystem Universe');
  const [explodeCloud, setExplodeCloud] = useState<boolean>(false);
  const explodeRef = useRef<boolean>(false);

  useEffect(() => {
    explodeRef.current = explodeCloud;
  }, [explodeCloud]);

  useEffect(() => {
    if (viewMode !== 'interactive') return;
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.5, 9.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm Claymorphism Studio Lighting
    const hemi = new THREE.HemisphereLight(
      theme === 'light' ? 0xffffff : 0x38bdf8,
      theme === 'light' ? 0xd1fae5 : 0x064e3b,
      theme === 'light' ? 1.65 : 1.15
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, theme === 'light' ? 1.7 : 1.4);
    keyLight.position.set(5, 8, 7);
    scene.add(keyLight);

    const mintRim = new THREE.PointLight(0x10b981, 3.2, 18);
    mintRim.position.set(-4, 2, 4);
    scene.add(mintRim);

    const goldRim = new THREE.PointLight(0xfbbf24, 2.8, 18);
    goldRim.position.set(4, -1.5, 3);
    scene.add(goldRim);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Subtle 3D Grid Floor
    const floorGrid = new THREE.GridHelper(
      11,
      14,
      theme === 'light' ? 0x10b981 : 0x34d399,
      theme === 'light' ? 0xa7f3d0 : 0x064e3b
    );
    floorGrid.position.y = -2.2;
    (floorGrid.material as THREE.Material).transparent = true;
    (floorGrid.material as THREE.Material).opacity = theme === 'light' ? 0.34 : 0.22;
    rootGroup.add(floorGrid);

    // Cute Puffy Translucent 3D Cloud Backdrop
    const cloudGroup = new THREE.Group();
    cloudGroup.position.set(0, 0.25, -0.45);
    rootGroup.add(cloudGroup);

    const cloudMat = new THREE.MeshPhysicalMaterial({
      color: theme === 'light' ? 0xffffff : 0xd1fae5,
      emissive: theme === 'light' ? 0x0ea5e9 : 0x059669,
      emissiveIntensity: theme === 'light' ? 0.1 : 0.2,
      roughness: 0.22,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.86,
    });

    const puffs: [number, number, number, number][] = [
      [0, 0.28, 0, 1.15],
      [-1.05, -0.05, 0.15, 0.84],
      [1.08, -0.02, -0.1, 0.86],
      [-0.48, 0.68, -0.15, 0.72],
      [0.52, 0.62, 0.12, 0.76],
    ];
    const puffMeshes = puffs.map(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 24), cloudMat);
      m.position.set(x, y, z);
      m.userData.base = new THREE.Vector3(x, y, z);
      cloudGroup.add(m);
      return m;
    });

    // Accurate Iconic 4-Square Puffy Clay Microsoft Logo right in the center!
    const msLogoGroup = new THREE.Group();
    msLogoGroup.position.set(0, 0.28, 0.75);
    rootGroup.add(msLogoGroup);

    const paneShape = new THREE.Shape();
    const s = 0.56;
    const rad = 0.1;
    paneShape.moveTo(-s / 2 + rad, -s / 2);
    paneShape.lineTo(s / 2 - rad, -s / 2);
    paneShape.quadraticCurveTo(s / 2, -s / 2, s / 2, -s / 2 + rad);
    paneShape.lineTo(s / 2, s / 2 - rad);
    paneShape.quadraticCurveTo(s / 2, s / 2, s / 2 - rad, s / 2);
    paneShape.lineTo(-s / 2 + rad, s / 2);
    paneShape.quadraticCurveTo(-s / 2, s / 2, -s / 2, s / 2 - rad);
    paneShape.lineTo(-s / 2, -s / 2 + rad);
    paneShape.quadraticCurveTo(-s / 2, -s / 2, -s / 2 + rad, -s / 2);

    const paneGeo = new THREE.ExtrudeGeometry(paneShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.045,
      bevelThickness: 0.045,
    });
    paneGeo.center();

    const logoSquares: [number, number, number][] = [
      [-0.36, 0.36, 0xf25022], // Coral Red
      [0.36, 0.36, 0x7fba00],  // Leaf Green
      [-0.36, -0.36, 0x00a4ef], // Azure Blue
      [0.36, -0.36, 0xffb900], // Warm Amber-Gold
    ];

    logoSquares.forEach(([x, y, col]) => {
      const mesh = new THREE.Mesh(
        paneGeo,
        new THREE.MeshPhysicalMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.18,
          roughness: 0.2,
          clearcoat: 0.9,
        })
      );
      mesh.position.set(x, y, 0);
      msLogoGroup.add(mesh);
    });

    // Artistic Mint & Gold Orbital Ribbons
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.036, 16, 96),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.45 })
    );
    ring1.rotation.x = Math.PI / 2.35;
    ring1.rotation.y = 0.22;
    rootGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.35, 0.028, 16, 96),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35 })
    );
    ring2.rotation.x = -Math.PI / 2.7;
    ring2.rotation.y = -0.32;
    rootGroup.add(ring2);

    // Orbiting Cute Recognizable Product Logo Medallions (Teams, Windows, SharePoint, Copilot, Azure, OneDrive, Exchange)
    const orbitApps = [
      { brand: 'teams' as const, label: 'Teams', radius: 2.85, yAmp: 0.65, speed: 0.28 },
      { brand: 'windows' as const, label: 'Windows', radius: 3.15, yAmp: 0.55, speed: 0.24 },
      { brand: 'sharepoint' as const, label: 'SharePoint', radius: 2.9, yAmp: 0.7, speed: 0.3 },
      { brand: 'copilot' as const, label: 'Copilot', radius: 3.35, yAmp: 0.6, speed: 0.26 },
      { brand: 'azure' as const, label: 'Azure', radius: 2.75, yAmp: 0.5, speed: 0.32 },
      { brand: 'onedrive' as const, label: 'OneDrive', radius: 3.1, yAmp: 0.75, speed: 0.22 },
      { brand: 'exchange' as const, label: 'Outlook', radius: 2.95, yAmp: 0.45, speed: 0.29 },
    ];

    const medallionSprites = orbitApps.map((cfg, i) => {
      const tex = createProductBadgeTexture(cfg.brand, cfg.label);
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
        })
      );
      sprite.scale.set(0.92, 0.92, 1);
      rootGroup.add(sprite);
      return {
        sprite,
        angle: (i / orbitApps.length) * Math.PI * 2,
        ...cfg,
      };
    });

    // Drag-to-orbit
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let dragRotY = 0.12;
    let dragRotX = 0.06;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      dragRotY += (e.clientX - prevX) * 0.008;
      dragRotX = Math.max(-0.45, Math.min(0.5, dragRotX + (e.clientY - prevY) * 0.006));
      prevX = e.clientX;
      prevY = e.clientY;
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
      const targetScale = explodeRef.current ? 1.45 : 1.0;

      puffMeshes.forEach((p, idx) => {
        const b = p.userData.base as THREE.Vector3;
        p.position.set(
          b.x * targetScale,
          b.y * targetScale + Math.sin(t * 1.4 + idx) * 0.04,
          b.z * targetScale
        );
      });

      msLogoGroup.position.y = 0.28 + Math.sin(t * 1.3) * 0.08;
      msLogoGroup.rotation.y = Math.sin(t * 0.65) * 0.22;

      medallionSprites.forEach((m) => {
        const a = m.angle + t * m.speed;
        const r = m.radius * (explodeRef.current ? 1.18 : 1.0);
        m.sprite.position.set(
          Math.cos(a) * r,
          Math.sin(a * 1.4) * m.yAmp + 0.15,
          Math.sin(a) * r * 0.65
        );
      });

      ring1.rotation.z = t * 0.18;
      ring2.rotation.z = -t * 0.14;

      if (!isDragging) {
        dragRotY += 0.002;
      }
      rootGroup.rotation.y += (dragRotY - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.x += (dragRotX - rootGroup.rotation.x) * 0.08;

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
  }, [theme, viewMode]);

  return (
    <div className="relative flex flex-col">
      <div className="relative aspect-[16/10] sm:aspect-auto sm:h-[360px] w-full rounded-3xl overflow-hidden glass-card bg-[#effaf5] dark:bg-[#0d221c]">
        {viewMode === 'studio' ? (
          <img
            src="/images/ms-universe-3d.jpg"
            alt="Cute 3D Microsoft Logo surrounded by Teams, Windows 11, SharePoint, Copilot, Azure, OneDrive, and Outlook"
            className="h-full w-full object-cover animate-float-gentle"
          />
        ) : (
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        )}

        <div className="pointer-events-none absolute top-3 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
          <span className="sky-accent-badge rounded-full px-3 py-1 text-[11px] font-extrabold">
            {viewMode === 'studio' ? '3D Microsoft Cloud Art' : 'Interactive 3D Microsoft Mesh'}
          </span>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {viewMode === 'interactive' && (
              <button
                type="button"
                onClick={() => setExplodeCloud((v) => !v)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold cursor-pointer transition ${
                  explodeCloud
                    ? 'gold-pill-btn'
                    : 'bg-white/90 dark:bg-emerald-950/85 border border-emerald-500/20 text-[var(--text-primary)]'
                }`}
              >
                {explodeCloud ? 'Reset Orbit' : 'Expand 3D Orbit'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'studio' ? 'interactive' : 'studio'))}
              className="mint-pill-btn rounded-full px-3 py-1 text-[10px] font-extrabold cursor-pointer"
            >
              {viewMode === 'studio' ? 'Launch Live 3D Canvas' : 'Cute 3D Artwork'}
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/90 dark:bg-emerald-950/85 backdrop-blur-md border border-emerald-500/20 px-3 py-1 text-[10px] font-bold text-[var(--text-primary)]">
            {hoveredPillar}
          </span>
        </div>
      </div>

      {/* Interactive Jump Nodes (3x2 grid with Microsoft Logos) */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {PILLAR_NODES.map((node) => (
          <button
            key={node.section}
            type="button"
            onMouseEnter={() => setHoveredPillar(`${node.label} • ${node.sub}`)}
            onMouseLeave={() => setHoveredPillar('Microsoft 3D Ecosystem Universe')}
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
