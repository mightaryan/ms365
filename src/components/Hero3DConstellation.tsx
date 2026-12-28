import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { SectionId } from '../types';
import { MsProductLogo, type MsProductKey } from './MicrosoftLogos';

interface Hero3DConstellationProps {
  theme?: 'light' | 'dark';
  onNavigate: (section: SectionId) => void;
}

interface OrbitAppNode {
  id: string;
  label: string;
  target: SectionId;
  gradient: string;
  shadow: string;
  icon: (size: number) => ReactNode;
}

const ORBIT_APPS: OrbitAppNode[] = [
  {
    id: 'teams',
    label: 'Microsoft Teams',
    target: 'health',
    gradient: 'linear-gradient(145deg, #8b80fc 0%, #5b4ce2 100%)',
    shadow: '0 14px 26px -8px rgba(91, 76, 226, 0.55), inset 2px 3px 6px rgba(255,255,255,0.45), inset -2px -4px 8px rgba(49, 46, 129, 0.45)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
        <circle cx="22.2" cy="10.2" r="3" fill="#E0E7FF" />
        <rect x="16.8" y="14.2" width="9.8" height="9.4" rx="3.5" fill="#C7D2FE" />
        <rect x="5" y="9" width="14.2" height="14.2" rx="4" fill="#FFFFFF" />
        <path d="M9.6 13.2H14.6M12.1 13.2V19.6" stroke="#5B4CE2" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'windows',
    label: 'Windows 11 / CSP',
    target: 'store',
    gradient: 'linear-gradient(145deg, #60b8ff 0%, #1d7de8 100%)',
    shadow: '0 14px 26px -8px rgba(29, 125, 232, 0.55), inset 2px 3px 6px rgba(255,255,255,0.5), inset -2px -4px 8px rgba(12, 74, 158, 0.45)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
        <rect x="5.5" y="5.5" width="9.5" height="9.5" rx="2.2" fill="#FFFFFF" />
        <rect x="17" y="5.5" width="9.5" height="9.5" rx="2.2" fill="#E0F2FE" />
        <rect x="5.5" y="17" width="9.5" height="9.5" rx="2.2" fill="#E0F2FE" />
        <rect x="17" y="17" width="9.5" height="9.5" rx="2.2" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 'sharepoint',
    label: 'SharePoint & Tenant',
    target: 'tenant',
    gradient: 'linear-gradient(145deg, #2dd4bf 0%, #0f766e 100%)',
    shadow: '0 14px 26px -8px rgba(15, 118, 110, 0.55), inset 2px 3px 6px rgba(255,255,255,0.45), inset -2px -4px 8px rgba(17, 94, 89, 0.45)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
        <circle cx="15.5" cy="11.5" r="6.5" fill="#99F6E4" fillOpacity="0.85" />
        <circle cx="21.8" cy="17.5" r="5" fill="#CCFBF1" fillOpacity="0.85" />
        <rect x="5.5" y="11" width="12.5" height="12.5" rx="3.4" fill="#FFFFFF" />
        <text x="11.75" y="20.4" textAnchor="middle" fill="#0F766E" fontSize="10" fontWeight="900">S</text>
      </svg>
    ),
  },
  {
    id: 'copilot',
    label: 'Copilot AI & News',
    target: 'news',
    gradient: 'linear-gradient(145deg, #ffffff 0%, #e5f5f0 100%)',
    shadow: '0 14px 26px -8px rgba(16, 185, 129, 0.35), inset 2px 3px 6px rgba(255,255,255,0.95), inset -2px -4px 8px rgba(148, 163, 184, 0.35)',
    icon: (s) => <MsProductLogo product="copilot" size={s} />,
  },
  {
    id: 'azure',
    label: 'Azure 3D Academy',
    target: 'academy',
    gradient: 'linear-gradient(145deg, #62c5ff 0%, #0284c7 100%)',
    shadow: '0 14px 26px -8px rgba(2, 132, 199, 0.55), inset 2px 3px 6px rgba(255,255,255,0.5), inset -2px -4px 8px rgba(7, 89, 133, 0.45)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
        <path d="M14.5 5.5L5.5 24.5H12L17.8 11.8L14.5 5.5Z" fill="#E0F2FE" />
        <path d="M16.2 8.4L12.3 18.8H20.8L14.2 26.2H26.6L16.2 8.4Z" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 'onedrive',
    label: 'OneDrive & Cloud',
    target: 'roadmap',
    gradient: 'linear-gradient(145deg, #4f9cff 0%, #1d4ed8 100%)',
    shadow: '0 14px 26px -8px rgba(29, 78, 216, 0.55), inset 2px 3px 6px rgba(255,255,255,0.45), inset -2px -4px 8px rgba(30, 58, 138, 0.48)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
        <path
          d="M12.2 12.2C8.8 12.2 6 14.9 6 18.2C6 21.4 8.6 24 11.9 24H21.6C24.6 24 27 21.7 27 18.8C27 16.2 25.1 14.1 22.6 13.8C21.3 10.9 18.4 9 15.1 9C12.5 9 10.1 10.3 8.8 12.4"
          fill="#DBEAFE"
        />
        <path
          d="M12.8 15.6C10.3 15.6 8.3 17.5 8.3 19.9C8.3 22.2 10.2 24 12.6 24H22C24.3 24 26.1 22.3 26.1 20.2C26.1 18.3 24.6 16.8 22.7 16.7C21.6 14.8 19.6 13.5 17.2 13.5C15.3 13.5 13.7 14.3 12.8 15.6Z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    id: 'outlook',
    label: 'Exchange & Tools',
    target: 'tools',
    gradient: 'linear-gradient(145deg, #38bdf8 0%, #0369a1 100%)',
    shadow: '0 14px 26px -8px rgba(3, 105, 161, 0.55), inset 2px 3px 6px rgba(255,255,255,0.48), inset -2px -4px 8px rgba(12, 74, 110, 0.45)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
        <rect x="10" y="6.2" width="16.5" height="19.6" rx="3.4" fill="#E0F2FE" />
        <path d="M10.5 12L18.2 17.8L26 12" stroke="#0284C7" strokeWidth="2.1" strokeLinecap="round" />
        <rect x="4.5" y="10" width="13" height="13" rx="3.2" fill="#FFFFFF" />
        <circle cx="11" cy="16.5" r="3.2" stroke="#0369A1" strokeWidth="2.2" />
      </svg>
    ),
  },
];

const PILLAR_NODES: { label: string; sub: string; section: SectionId; logo: MsProductKey }[] = [
  { label: 'Tenant Setup', sub: '500+ Guides & DNS', section: 'tenant', logo: 'entra' },
  { label: 'IT Tools Hub', sub: '12 Live IT Tools', section: 'tools', logo: 'powershell' },
  { label: 'AI & Newsroom', sub: 'Copilot & LinkedIn', section: 'news', logo: 'copilot' },
  { label: '3D Academy', sub: '30 Labs & 24 Certs', section: 'academy', logo: 'azure' },
  { label: 'Health & Errors', sub: '36+ Errors & ETA', section: 'health', logo: 'defender' },
  { label: 'Roadmaps', sub: 'Deprecations & CLI', section: 'roadmap', logo: 'teams' },
];

const TILT_DEG = -10;
const TILT_RAD = (TILT_DEG * Math.PI) / 180;

function computeOrbitPosition(
  angleRad: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number
) {
  const cosT = Math.cos(TILT_RAD);
  const sinT = Math.sin(TILT_RAD);
  const u = rx * Math.cos(angleRad);
  const v = ry * Math.sin(angleRad);
  const x = cx + u * cosT - v * sinT;
  const y = cy + u * sinT + v * cosT;
  const depth = Math.sin(angleRad); // -1 = top/back, +1 = bottom/front
  return { x, y, depth };
}

export function Hero3DConstellation({ theme = 'dark', onNavigate }: Hero3DConstellationProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pausedRef = useRef(false);
  const angleOffsetRef = useRef(0.35);

  const [hoveredApp, setHoveredApp] = useState<string | null>(null);
  const [stageSize, setStageSize] = useState({ w: 480, h: 350 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const orbitGeo = useMemo(() => {
    const cx = stageSize.w / 2;
    const cy = stageSize.h / 2 - 2;
    const rx = Math.min(Math.max(stageSize.w * 0.385, 108), 210);
    const ry = Math.min(Math.max(stageSize.h * 0.25, 62), 88);
    const leftPt = computeOrbitPosition(Math.PI, cx, cy, rx, ry);
    const rightPt = computeOrbitPosition(0, cx, cy, rx, ry);

    // Upper/back half (theta: PI -> 2*PI) and lower/front half (theta: 0 -> PI)
    const backArcPath = `M ${leftPt.x.toFixed(2)} ${leftPt.y.toFixed(2)} A ${rx.toFixed(2)} ${ry.toFixed(2)} ${TILT_DEG} 0 1 ${rightPt.x.toFixed(2)} ${rightPt.y.toFixed(2)}`;
    const frontArcPath = `M ${rightPt.x.toFixed(2)} ${rightPt.y.toFixed(2)} A ${rx.toFixed(2)} ${ry.toFixed(2)} ${TILT_DEG} 0 1 ${leftPt.x.toFixed(2)} ${leftPt.y.toFixed(2)}`;
    return { cx, cy, rx, ry, backArcPath, frontArcPath };
  }, [stageSize]);

  useEffect(() => {
    const applyPositions = (baseAngle: number) => {
      const { cx, cy, rx, ry } = orbitGeo;
      ORBIT_APPS.forEach((_, idx) => {
        const el = nodeRefs.current[idx];
        if (!el) return;
        const theta = baseAngle + (idx * Math.PI * 2) / ORBIT_APPS.length;
        const { x, y, depth } = computeOrbitPosition(theta, cx, cy, rx, ry);
        const norm = (depth + 1) / 2; // 0 (back) .. 1 (front)
        const scale = 0.82 + norm * 0.28;
        const opacity = 0.78 + norm * 0.22;
        const zIndex = depth >= 0 ? Math.round(30 + depth * 12) : Math.round(8 + (depth + 1) * 7);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(3);
      });
    };

    applyPositions(angleOffsetRef.current);

    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.06);
      lastTs = now;
      if (!pausedRef.current) {
        angleOffsetRef.current = (angleOffsetRef.current + dt * 0.36) % (Math.PI * 2);
      }
      applyPositions(angleOffsetRef.current);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [orbitGeo]);

  const isDark = theme === 'dark';
  const tilePx = stageSize.w < 400 ? 44 : 52;
  const iconPx = stageSize.w < 400 ? 24 : 28;

  return (
    <div className="relative flex flex-col">
      {/* Transparent 3D Frosted Microsoft Cloud + Orbiting App Ring (Zero Box Background) */}
      <div
        ref={stageRef}
        aria-label="Interactive 3D Microsoft Cloud surrounded by rotating Microsoft apps"
        className="relative h-[290px] sm:h-[356px] w-full flex items-center justify-center select-none overflow-visible bg-transparent"
      >
        {/* Subtle ambient radial aura behind cloud (no rectangular card) */}
        <div
          className="pointer-events-none absolute rounded-full blur-3xl"
          style={{
            width: Math.min(stageSize.w * 0.56, 270),
            height: 170,
            background: isDark
              ? 'radial-gradient(circle, rgba(16,185,129,0.24) 0%, rgba(56,189,248,0.14) 55%, transparent 78%)'
              : 'radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(251,191,36,0.14) 55%, transparent 78%)',
          }}
        />

        {/* Back Half of Same Orbital Ring (behind cloud top) */}
        <svg
          width={stageSize.w}
          height={stageSize.h}
          viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
          className="pointer-events-none absolute inset-0"
          style={{ zIndex: 5 }}
        >
          <defs>
            <linearGradient id="ms-ring-back" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isDark ? '#6ee7b7' : '#10b981'} stopOpacity="0.22" />
              <stop offset="50%" stopColor={isDark ? '#fde68a' : '#f59e0b'} stopOpacity="0.45" />
              <stop offset="100%" stopColor={isDark ? '#7dd3fc' : '#0ea5e9'} stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <path
            d={orbitGeo.backArcPath}
            fill="none"
            stroke="url(#ms-ring-back)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Centerpiece: Cute Floating Frosted 3D Cloud + 4-Color Microsoft Logo */}
        <div
          className="pointer-events-none relative flex items-center justify-center animate-float-gentle"
          style={{ zIndex: 20 }}
        >
          <svg
            width={stageSize.w < 400 ? 190 : 228}
            height={stageSize.w < 400 ? 132 : 156}
            viewBox="0 0 240 164"
            fill="none"
            className="overflow-visible"
            style={{
              filter: isDark
                ? 'drop-shadow(0 22px 34px rgba(0, 0, 0, 0.55))'
                : 'drop-shadow(0 20px 30px rgba(10, 74, 54, 0.16))',
            }}
          >
            <defs>
              <linearGradient id="ms-cloud-body" x1="30" y1="20" x2="210" y2="152" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDark ? 'rgba(236, 253, 245, 0.34)' : 'rgba(255, 255, 255, 0.96)'} />
                <stop offset="55%" stopColor={isDark ? 'rgba(209, 250, 229, 0.22)' : 'rgba(236, 253, 245, 0.92)'} />
                <stop offset="100%" stopColor={isDark ? 'rgba(110, 231, 183, 0.16)' : 'rgba(209, 245, 231, 0.88)'} />
              </linearGradient>
              <linearGradient id="ms-cloud-rim" x1="120" y1="16" x2="120" y2="148" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDark ? 'rgba(255, 255, 255, 0.58)' : 'rgba(255, 255, 255, 0.98)'} />
                <stop offset="100%" stopColor={isDark ? 'rgba(52, 211, 153, 0.24)' : 'rgba(16, 185, 129, 0.28)'} />
              </linearGradient>
              <linearGradient id="ms-tile-red" x1="88" y1="54" x2="116" y2="82" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF6B4A" />
                <stop offset="100%" stopColor="#E13E18" />
              </linearGradient>
              <linearGradient id="ms-tile-green" x1="124" y1="54" x2="152" y2="82" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#99D624" />
                <stop offset="100%" stopColor="#6AA400" />
              </linearGradient>
              <linearGradient id="ms-tile-blue" x1="88" y1="90" x2="116" y2="118" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3BC1FF" />
                <stop offset="100%" stopColor="#008AD6" />
              </linearGradient>
              <linearGradient id="ms-tile-yellow" x1="124" y1="90" x2="152" y2="118" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFD23F" />
                <stop offset="100%" stopColor="#EE9B00" />
              </linearGradient>
            </defs>

            {/* Translucent Puffy Frosted Cloud Silhouette */}
            <path
              d="M62 140C39.9 140 22 122.4 22 100.7C22 81.9 35.4 66.2 53.3 62.4C58.6 38.7 79.8 21 105.2 21C124.2 21 140.9 30.9 150.4 45.9C155.3 44 160.7 43 166.3 43C190.5 43 210 61.9 211.2 85.8C215.5 91.5 218 98.7 218 106.5C218 125 203 140 184.5 140H62Z"
              fill="url(#ms-cloud-body)"
              stroke="url(#ms-cloud-rim)"
              strokeWidth="2.4"
            />
            {/* Top specular puff sheen */}
            <ellipse
              cx="106"
              cy="46"
              rx="42"
              ry="14"
              fill={isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)'}
            />

            {/* 4-Color 3D Microsoft Clay Squares inside Cloud */}
            <g style={{ filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.22))' }}>
              <rect x="86" y="54" width="30" height="30" rx="6.5" fill="url(#ms-tile-red)" />
              <rect x="124" y="54" width="30" height="30" rx="6.5" fill="url(#ms-tile-green)" />
              <rect x="86" y="92" width="30" height="30" rx="6.5" fill="url(#ms-tile-blue)" />
              <rect x="124" y="92" width="30" height="30" rx="6.5" fill="url(#ms-tile-yellow)" />
              {/* Glossy top-left highlights on each square */}
              <rect x="89" y="56.5" width="24" height="5" rx="2.5" fill="rgba(255,255,255,0.28)" />
              <rect x="127" y="56.5" width="24" height="5" rx="2.5" fill="rgba(255,255,255,0.28)" />
              <rect x="89" y="94.5" width="24" height="5" rx="2.5" fill="rgba(255,255,255,0.28)" />
              <rect x="127" y="94.5" width="24" height="5" rx="2.5" fill="rgba(255,255,255,0.28)" />
            </g>
          </svg>
        </div>

        {/* Front Half of Same Orbital Ring (sweeps cleanly across cloud bottom) */}
        <svg
          width={stageSize.w}
          height={stageSize.h}
          viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
          className="pointer-events-none absolute inset-0"
          style={{ zIndex: 25 }}
        >
          <defs>
            <linearGradient id="ms-ring-front" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isDark ? '#6ee7b7' : '#059669'} stopOpacity="0.65" />
              <stop offset="50%" stopColor={isDark ? '#fde68a' : '#f59e0b'} stopOpacity="0.88" />
              <stop offset="100%" stopColor={isDark ? '#7dd3fc' : '#0284c7'} stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <path
            d={orbitGeo.frontArcPath}
            fill="none"
            stroke="url(#ms-ring-front)"
            strokeWidth="4"
            strokeLinecap="round"
            style={{
              filter: isDark
                ? 'drop-shadow(0 0 8px rgba(110, 231, 183, 0.35))'
                : 'drop-shadow(0 2px 6px rgba(16, 185, 129, 0.25))',
            }}
          />
        </svg>

        {/* Orbiting Subtle Decorative Pearls */}
        <span
          className="pointer-events-none absolute h-2.5 w-2.5 rounded-full bg-amber-300/80 shadow-sm animate-pulse"
          style={{ top: '16%', left: '24%', zIndex: 6 }}
        />
        <span
          className="pointer-events-none absolute h-2 w-2 rounded-full bg-emerald-300/80 shadow-sm animate-pulse"
          style={{ bottom: '18%', right: '20%', zIndex: 26 }}
        />

        {/* 7 Microsoft App Clay Tiles Continuously Orbiting in the Same 3D Ring */}
        {ORBIT_APPS.map((app, idx) => {
          const initTheta = angleOffsetRef.current + (idx * Math.PI * 2) / ORBIT_APPS.length;
          const initPos = computeOrbitPosition(
            initTheta,
            orbitGeo.cx,
            orbitGeo.cy,
            orbitGeo.rx,
            orbitGeo.ry
          );
          const norm = (initPos.depth + 1) / 2;
          const initScale = 0.82 + norm * 0.28;

          return (
            <button
              key={app.id}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => onNavigate(app.target)}
              onMouseEnter={() => {
                pausedRef.current = true;
                setHoveredApp(app.label);
              }}
              onMouseLeave={() => {
                pausedRef.current = false;
                setHoveredApp(null);
              }}
              title={`${app.label} — click to open`}
              aria-label={`Open ${app.label}`}
              className="group absolute top-0 left-0 flex items-center justify-center rounded-2xl cursor-pointer transition-shadow hover:ring-2 hover:ring-amber-300/80"
              style={{
                width: tilePx,
                height: tilePx,
                background: app.gradient,
                boxShadow: app.shadow,
                transform: `translate3d(${initPos.x.toFixed(1)}px, ${initPos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${initScale.toFixed(3)})`,
                zIndex: initPos.depth >= 0 ? 32 : 10,
                willChange: 'transform',
              }}
            >
              {app.icon(iconPx)}
              <span
                className={`pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold shadow-md transition-opacity ${
                  hoveredApp === app.label ? 'opacity-100' : 'opacity-0'
                } bg-slate-950/90 text-white`}
              >
                {app.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive Jump Nodes (3x2 grid, zero truncation) */}
      <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {PILLAR_NODES.map((node) => (
          <button
            key={node.section}
            type="button"
            onClick={() => onNavigate(node.section)}
            className="glass-card glass-3d-hover rounded-2xl px-3 py-2.5 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <MsProductLogo product={node.logo} size={17} />
              <span className="text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                {node.label}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)] whitespace-nowrap">{node.sub}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
