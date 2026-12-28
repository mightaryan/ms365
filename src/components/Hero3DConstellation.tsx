import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { SectionId } from '../types';

interface Hero3DConstellationProps {
  theme: 'light' | 'dark';
  onNavigate: (section: SectionId) => void;
}

const PILLAR_NODES: { label: string; sub: string; section: SectionId; color: string }[] = [
  { label: 'Tenant Setup', sub: '240+ Guides & DNS', section: 'tenant', color: '#10b981' },
  { label: 'IT Tools Hub', sub: 'TenantID, IP & NetTest', section: 'tools', color: '#06b6d4' },
  { label: 'AI & News', sub: 'Copilot & Products', section: 'news', color: '#8b5cf6' },
  { label: '3D Academy', sub: '18 Cert Labs (900-305)', section: 'academy', color: '#0ea5e9' },
  { label: 'Service Health', sub: 'Incidents & ETAs', section: 'health', color: '#f59e0b' },
  { label: 'Roadmaps & CLI', sub: 'Deprecations & Store', section: 'roadmap', color: '#14b8a6' },
];

export function Hero3DConstellation({ theme, onNavigate }: Hero3DConstellationProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredPillar, setHoveredPillar] = useState<string>('ms365.help 3D Cloud Core');

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 1.3, 8.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, theme === 'light' ? 1.25 : 0.85);
    scene.add(ambient);

    const dirLight1 = new THREE.DirectionalLight(0x34d399, 1.8);
    dirLight1.position.set(5, 7, 6);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 1.4);
    dirLight2.position.set(-6, -3, 5);
    scene.add(dirLight2);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.45, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: theme === 'light' ? 0x34d399 : 0x10b981,
      roughness: 0.38,
      metalness: 0.04,
      transparent: true,
      opacity: 0.9,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(1.62, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: theme === 'light' ? 0x059669 : 0x6ee7b7,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // Inner 4 Microsoft-inspired colored floating glass cubes
    const prismGroup = new THREE.Group();
    const prismOffsets: [number, number][] = [
      [-0.24, 0.24],
      [0.24, 0.24],
      [-0.24, -0.24],
      [0.24, -0.24],
    ];
    const prismColors = [0xf87171, 0x34d399, 0x38bdf8, 0xfbbf24];
    prismOffsets.forEach(([x, y], idx) => {
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.36, 0.36),
        new THREE.MeshStandardMaterial({
          color: prismColors[idx],
          roughness: 0.2,
          metalness: 0.2,
          emissive: prismColors[idx],
          emissiveIntensity: 0.22,
        })
      );
      cube.position.set(x, y, 0);
      prismGroup.add(cube);
    });
    rootGroup.add(prismGroup);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.025, 16, 100),
      new THREE.MeshBasicMaterial({
        color: theme === 'light' ? 0x10b981 : 0x34d399,
        transparent: true,
        opacity: 0.42,
      })
    );
    ring1.rotation.x = Math.PI / 2.6;
    ring1.rotation.y = 0.2;
    rootGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.02, 16, 100),
      new THREE.MeshBasicMaterial({
        color: 0x0ea5e9,
        transparent: true,
        opacity: 0.3,
      })
    );
    ring2.rotation.x = -Math.PI / 3.1;
    ring2.rotation.y = -0.35;
    rootGroup.add(ring2);

    const satellites: { mesh: THREE.Mesh; angle: number; radius: number; speed: number; yAmp: number }[] = [];
    const satColors = [0x34d399, 0xfbbf24, 0xf59e0b, 0x38bdf8, 0x2dd4bf, 0x10b981];
    satColors.forEach((col, i) => {
      const sat = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 24),
        new THREE.MeshPhysicalMaterial({
          color: col,
          roughness: 0.36,
          metalness: 0.05,
          clearcoat: 0.4,
          emissive: col,
          emissiveIntensity: 0.18,
        })
      );
      rootGroup.add(sat);
      satellites.push({
        mesh: sat,
        angle: (i / satColors.length) * Math.PI * 2,
        radius: 2.85 + (i % 2) * 0.55,
        speed: 0.34 + i * 0.04,
        yAmp: 0.72 + (i % 2) * 0.32,
      });
    });

    const partCount = 85;
    const positions = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 9.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const partMat = new THREE.PointsMaterial({
      color: theme === 'light' ? 0x059669 : 0x6ee7b7,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(partGeo, partMat);
    rootGroup.add(particles);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 1.4;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 1.1;
    };
    container.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 460;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      coreMesh.rotation.y = t * 0.35;
      coreMesh.rotation.x = Math.sin(t * 0.4) * 0.2;
      wireMesh.rotation.y = -t * 0.22;
      wireMesh.rotation.z = t * 0.15;
      prismGroup.rotation.y = t * 0.65;
      prismGroup.rotation.x = Math.sin(t * 0.7) * 0.25;

      ring1.rotation.z = t * 0.18;
      ring2.rotation.z = -t * 0.14;
      particles.rotation.y = t * 0.05;

      satellites.forEach((s) => {
        const a = s.angle + t * s.speed;
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          Math.sin(a * 1.3) * s.yAmp,
          Math.sin(a) * s.radius * 0.68
        );
        s.mesh.rotation.y = t * 1.2;
        s.mesh.rotation.x = t * 0.8;
      });

      rootGroup.rotation.y += (pointerX * 0.55 - rootGroup.rotation.y) * 0.05;
      rootGroup.rotation.x += (pointerY * 0.35 - rootGroup.rotation.x) * 0.05;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div className="relative flex flex-col">
      <div className="relative h-[290px] sm:h-[330px] w-full rounded-3xl overflow-hidden glass-card">
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        <div className="pointer-events-none absolute top-3 left-4 right-4 flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/85 dark:bg-emerald-950/80 backdrop-blur-md border border-emerald-500/25 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            WebGL 3D Interactive Core
          </span>
          <span className="rounded-full bg-white/85 dark:bg-emerald-950/80 backdrop-blur-md border border-emerald-500/20 px-3 py-1 font-mono text-[10px] text-[var(--text-secondary)]">
            {hoveredPillar}
          </span>
        </div>
      </div>

      {/* Interactive Jump Nodes (3x2 grid, zero truncation) */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {PILLAR_NODES.map((node) => (
          <button
            key={node.section}
            type="button"
            onMouseEnter={() => setHoveredPillar(`${node.label} • ${node.sub}`)}
            onMouseLeave={() => setHoveredPillar('ms365.help 3D Cloud Core')}
            onClick={() => onNavigate(node.section)}
            className="glass-card glass-3d-hover rounded-2xl px-3.5 py-2.5 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: node.color }}
              />
              <span className="text-xs font-bold text-[var(--text-primary)]">
                {node.label}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{node.sub}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
