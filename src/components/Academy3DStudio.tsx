import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Activity,
  Award,
  BookOpen,
  Box,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Eye,
  Flame,
  GraduationCap,
  Layers,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Terminal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ACADEMY_3D_LESSONS,
  CERT_BLUEPRINTS,
  CERT_STUDY_TRACKS,
  TECH_PRACTICE_DRILLS,
  type Academy3DLesson,
  type LessonNode3D,
} from '../data/academy3d';
import type { UIStrings } from '../i18n/translations';
import type { LanguageCode, LearnArticle, LearnCertification } from '../types';
import { MsProductLogo, inferProductLogo } from './MicrosoftLogos';

interface Academy3DStudioProps {
  articles: LearnArticle[];
  certifications: LearnCertification[];
  theme: 'light' | 'dark';
  lang: LanguageCode;
  strings: UIStrings;
}

type CameraPreset = 'iso' | 'top' | 'front';

function buildGeometry(shape: LessonNode3D['shape']) {
  switch (shape) {
    case 'octahedron':
      return new THREE.OctahedronGeometry(0.72, 0);
    case 'cylinder':
      return new THREE.CylinderGeometry(0.48, 0.48, 0.96, 24);
    case 'torus':
      return new THREE.TorusGeometry(0.48, 0.16, 16, 36);
    case 'sphere':
      return new THREE.SphereGeometry(0.56, 28, 28);
    default:
      return new THREE.BoxGeometry(0.98, 0.72, 0.98);
  }
}

export function Academy3DStudio({
  articles,
  theme,
  lang,
  strings,
}: Academy3DStudioProps) {
  const [trackFilter, setTrackFilter] = useState<'All' | 'Fundamentals' | 'Associate' | 'Expert'>('All');
  const [lessonQuery, setLessonQuery] = useState<string>('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(ACADEMY_3D_LESSONS[0].id);
  const [selectedCertCode, setSelectedCertCode] = useState<string>('AZ-305');
  const [stepIndex, setStepIndex] = useState<number>(0);

  const [simulateTraffic, setSimulateTraffic] = useState<boolean>(true);
  const [simulateFailover, setSimulateFailover] = useState<boolean>(false);
  const [explodedLayers, setExplodedLayers] = useState<boolean>(false);
  const [xrayMode, setXrayMode] = useState<boolean>(false);
  const [showFloatingLabels, setShowFloatingLabels] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [zoomDistance, setZoomDistance] = useState<number>(10.2);

  const [selectedNode, setSelectedNode] = useState<LessonNode3D | null>(null);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [copiedCli, setCopiedCli] = useState<boolean>(false);
  const [localizedCerts, setLocalizedCerts] = useState<LearnCertification[]>([]);
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ms365_academy_mastered');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Composite SLA Calculator state
  const [slaAppPct, setSlaAppPct] = useState<number>(99.95);
  const [slaDbPct, setSlaDbPct] = useState<number>(99.99);
  const [slaMultiRegion, setSlaMultiRegion] = useState<boolean>(true);
  const [examIdx, setExamIdx] = useState<number>(0);
  const [examPick, setExamPick] = useState<number | null>(null);
  const [examScore, setExamScore] = useState<{ correct: number; answered: number }>({
    correct: 0,
    answered: 0,
  });

  // Hub Section Mode + Tech Practice + 1-Stop Planner state
  const [academyMode, setAcademyMode] = useState<'certs' | 'practice' | 'planner'>('certs');
  const [certQuery, setCertQuery] = useState<string>('');
  const [activeDrillIdx, setActiveDrillIdx] = useState<number>(0);
  const [drillInput, setDrillInput] = useState<string>(TECH_PRACTICE_DRILLS[0].starterCmd);
  const [drillVerified, setDrillVerified] = useState<'idle' | 'pass' | 'retry'>('idle');
  const [drillShowHint, setDrillShowHint] = useState<boolean>(false);
  const [completedDrills, setCompletedDrills] = useState<string[]>([]);
  const [selectedPlanTrackId, setSelectedPlanTrackId] = useState<string>(CERT_STUDY_TRACKS[0].id);
  const [weeklyHours, setWeeklyHours] = useState<number>(10);
  const [completedMilestones, setCompletedMilestones] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ms365_academy_plan_done');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('ms365_academy_plan_done', JSON.stringify(completedMilestones));
  }, [completedMilestones]);

  const activeDrill = TECH_PRACTICE_DRILLS[activeDrillIdx] || TECH_PRACTICE_DRILLS[0];
  const activePlanTrack =
    CERT_STUDY_TRACKS.find((t) => t.id === selectedPlanTrackId) || CERT_STUDY_TRACKS[0];
  const adjustedWeeks = Math.max(
    4,
    Math.round((activePlanTrack.weeksBaseAt10Hrs * 10) / Math.max(3, weeklyHours))
  );
  const filteredCerts = CERT_BLUEPRINTS.filter((c) =>
    !certQuery.trim()
      ? true
      : `${c.code} ${c.title} ${c.roleFocus} ${c.level}`
          .toLowerCase()
          .includes(certQuery.trim().toLowerCase())
  );

  const examPool = ACADEMY_3D_LESSONS;
  const activeExamLesson = examPool[examIdx % examPool.length];

  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const zoomRef = useRef<number>(zoomDistance);
  const presetRef = useRef<CameraPreset>(cameraPreset);
  const explodedRef = useRef<boolean>(explodedLayers);

  useEffect(() => {
    zoomRef.current = zoomDistance;
  }, [zoomDistance]);

  useEffect(() => {
    presetRef.current = cameraPreset;
  }, [cameraPreset]);

  useEffect(() => {
    explodedRef.current = explodedLayers;
  }, [explodedLayers]);

  useEffect(() => {
    localStorage.setItem('ms365_academy_mastered', JSON.stringify(completedLessons));
  }, [completedLessons]);

  const filteredLessons = useMemo(() => {
    const q = lessonQuery.trim().toLowerCase();
    return ACADEMY_3D_LESSONS.filter((l) => {
      if (trackFilter !== 'All' && l.trackLevel !== trackFilter) return false;
      if (q && !`${l.title} ${l.certCode} ${l.certTag} ${l.tldr}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [trackFilter, lessonQuery]);

  const lesson: Academy3DLesson =
    ACADEMY_3D_LESSONS.find((l) => l.id === selectedLessonId) ||
    filteredLessons[0] ||
    ACADEMY_3D_LESSONS[0];

  const activeStep = lesson.steps[stepIndex] || lesson.steps[0];
  const activeCert = CERT_BLUEPRINTS.find((c) => c.code === selectedCertCode) || CERT_BLUEPRINTS[0];

  const singleRegionSla = (slaAppPct / 100) * (slaDbPct / 100);
  const effectiveSla = slaMultiRegion
    ? 1 - (1 - singleRegionSla) * (1 - singleRegionSla)
    : singleRegionSla;
  const effectiveSlaPct = Math.min(99.99999, effectiveSla * 100);
  const annualDowntimeMins = ((1 - effectiveSla) * 525600).toFixed(2);

  useEffect(() => {
    let active = true;
    fetch(`/api/learn/localized?lang=${encodeURIComponent(lang)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.certifications) setLocalizedCerts(data.certifications);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lang]);

  useEffect(() => {
    setStepIndex(0);
    setSelectedNode(lesson.nodes[0] || null);
    setQuizChoice(null);
    setSimulateFailover(false);
    // Sync cert blueprint selector when switching lessons if matching blueprint exists
    if (CERT_BLUEPRINTS.some((c) => c.code === lesson.certCode)) {
      setSelectedCertCode(lesson.certCode);
    }
  }, [lesson.id]);

  function handleAnswerQuiz(idx: number) {
    setQuizChoice(idx);
    if (idx === lesson.quiz.correctIndex) {
      setCompletedLessons((prev) => (prev.includes(lesson.id) ? prev : [...prev, lesson.id]));
    }
  }

  function toggleMastered(id: string) {
    setCompletedLessons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  // Advanced Three.js Interactive 3D Renderer with Projected Floating Labels, Zoom & X-Ray
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    camera.position.set(0, 3.2, zoomRef.current);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, theme === 'light' ? 1.35 : 0.95);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0x34d399, 1.8);
    sun.position.set(7, 10, 7);
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x38bdf8, 1.3);
    rim.position.set(-8, 4, -6);
    scene.add(rim);

    const gridHelper = new THREE.GridHelper(
      16,
      16,
      theme === 'light' ? 0x10b981 : 0x34d399,
      theme === 'light' ? 0xa7f3d0 : 0x134e4a
    );
    gridHelper.position.y = -2.4;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.25;
    scene.add(gridHelper);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const nodeMap = new Map<
      string,
      { mesh: THREE.Mesh; ring: THREE.Mesh; wire: THREE.Mesh; data: LessonNode3D }
    >();
    const clickableMeshes: THREE.Mesh[] = [];

    lesson.nodes.forEach((n, idx) => {
      const isHighlighted = activeStep.highlightNodes.includes(n.id);
      const isFailedNode = simulateFailover && idx === Math.min(2, lesson.nodes.length - 1);
      const col = new THREE.Color(isFailedNode ? '#f43f5e' : n.color);

      const geom = buildGeometry(n.shape);
      const mat = new THREE.MeshPhysicalMaterial({
        color: col,
        roughness: xrayMode ? 0.12 : 0.36,
        metalness: 0.05,
        clearcoat: xrayMode ? 0.8 : 0.45,
        clearcoatRoughness: 0.22,
        transparent: xrayMode,
        opacity: xrayMode ? 0.38 : 1,
        emissive: col,
        emissiveIntensity: isHighlighted ? 0.3 : 0.1,
      });

      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(...n.position);
      mesh.userData = { node: n };
      worldGroup.add(mesh);
      clickableMeshes.push(mesh);

      const wire = new THREE.Mesh(
        geom,
        new THREE.MeshBasicMaterial({
          color: isHighlighted ? 0x34d399 : col,
          wireframe: true,
          transparent: true,
          opacity: xrayMode ? 0.72 : isHighlighted ? 0.24 : 0.08,
        })
      );
      wire.position.copy(mesh.position);
      wire.scale.setScalar(1.04);
      worldGroup.add(wire);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.86, 0.032, 12, 48),
        new THREE.MeshBasicMaterial({
          color: isHighlighted ? 0x10b981 : 0x94a3b8,
          transparent: true,
          opacity: isHighlighted ? 0.9 : 0.2,
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(n.position[0], n.position[1] - 0.62, n.position[2]);
      worldGroup.add(ring);

      nodeMap.set(n.id, { mesh, ring, wire, data: n });
    });

    // Build curved 3D connectors & animated data packets
    const packets: {
      mesh: THREE.Mesh;
      p1: THREE.Vector3;
      p2: THREE.Vector3;
      elevate: number;
      speed: number;
      offset: number;
    }[] = [];

    lesson.edges.forEach((edge, i) => {
      const a = nodeMap.get(edge.from);
      const b = nodeMap.get(edge.to);
      if (!a || !b) return;

      const p1 = new THREE.Vector3(...a.data.position);
      const p2 = new THREE.Vector3(...b.data.position);
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const elevate = edge.failover ? 1.15 : 0.65;
      mid.y += elevate;

      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.036, 8, false);
      const tubeColor =
        edge.failover && simulateFailover ? 0xf59e0b : new THREE.Color(edge.color).getHex();
      const tubeMat = new THREE.MeshBasicMaterial({
        color: tubeColor,
        transparent: true,
        opacity: edge.failover && !simulateFailover ? 0.25 : 0.78,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      worldGroup.add(tube);

      if (simulateTraffic && (!edge.failover || simulateFailover)) {
        const packet = new THREE.Mesh(
          new THREE.SphereGeometry(0.115, 14, 14),
          new THREE.MeshBasicMaterial({
            color: edge.failover && simulateFailover ? 0xf59e0b : 0xffffff,
          })
        );
        worldGroup.add(packet);
        packets.push({
          mesh: packet,
          p1,
          p2,
          elevate,
          speed: 0.36 + (i % 3) * 0.08,
          offset: (i * 0.27) % 1,
        });
      }
    });

    // Drag-to-orbit + wheel zoom + click raycaster
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0.08;
    let targetRotX = 0.06;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      targetRotY += (e.clientX - prevX) * 0.008;
      targetRotX = Math.max(-0.85, Math.min(0.85, targetRotX + (e.clientY - prevY) * 0.006));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved < 6) {
        const rect = dom.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0) {
          const hitNode = hits[0].object.userData?.node as LessonNode3D | undefined;
          if (hitNode) setSelectedNode(hitNode);
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const next = Math.max(5.5, Math.min(16, zoomRef.current + e.deltaY * 0.008));
      zoomRef.current = next;
      setZoomDistance(Number(next.toFixed(1)));
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();

      // Smooth camera preset interpolation
      const preset = presetRef.current;
      const zDist = zoomRef.current;
      const goalCam =
        preset === 'top'
          ? new THREE.Vector3(0, zDist * 0.96, 1.8)
          : preset === 'front'
          ? new THREE.Vector3(0, 0.4, zDist)
          : new THREE.Vector3(0, 3.1, zDist);
      camera.position.lerp(goalCam, 0.08);
      camera.lookAt(0, 0, 0);

      worldGroup.rotation.y += (targetRotY - worldGroup.rotation.y) * 0.08;
      worldGroup.rotation.x += (targetRotX - worldGroup.rotation.x) * 0.08;
      if (!isDragging && preset !== 'top') {
        targetRotY += 0.0012;
      }

      const w = container.clientWidth || 720;
      const h = container.clientHeight || 460;
      const layerOffset = explodedRef.current ? 0.65 : 0;

      nodeMap.forEach(({ mesh, ring, wire, data }, id) => {
        const highlighted = activeStep.highlightNodes.includes(id);
        const targetY =
          data.position[1] +
          (data.layer ?? 1) * layerOffset -
          (explodedRef.current ? 0.7 : 0) +
          Math.sin(t * 1.5 + data.position[0]) * 0.07;

        mesh.position.y += (targetY - mesh.position.y) * 0.1;
        wire.position.copy(mesh.position);
        ring.position.y = mesh.position.y - 0.62;

        mesh.rotation.y = t * (highlighted ? 0.85 : 0.28);
        wire.rotation.copy(mesh.rotation);

        const scale = highlighted ? 1.15 + Math.sin(t * 3.2) * 0.045 : 1;
        mesh.scale.setScalar(scale);
        wire.scale.setScalar(scale * 1.04);
        ring.scale.setScalar(highlighted ? 1.18 + Math.sin(t * 3) * 0.06 : 1);

        // Project 3D node position onto 2D screen coordinates for floating labels
        const lbl = labelRefs.current[id];
        if (lbl) {
          mesh.getWorldPosition(projVec);
          projVec.y += 0.88;
          projVec.project(camera);
          const x2d = (projVec.x * 0.5 + 0.5) * w;
          const y2d = (-projVec.y * 0.5 + 0.5) * h;
          const visible = projVec.z < 1 && x2d > 20 && x2d < w - 20 && y2d > 24 && y2d < h - 24;
          lbl.style.transform = `translate3d(${x2d}px, ${y2d}px, 0) translate(-50%, -100%)`;
          lbl.style.opacity = visible ? '1' : '0';
        }
      });

      packets.forEach((p) => {
        const u = (t * p.speed + p.offset) % 1;
        const mid = p.p1.clone().add(p.p2).multiplyScalar(0.5);
        mid.y += p.elevate;
        const tempCurve = new THREE.QuadraticBezierCurve3(p.p1, mid, p.p2);
        const pos = tempCurve.getPointAt(u);
        p.mesh.position.copy(pos);
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [lesson, activeStep, simulateTraffic, simulateFailover, xrayMode, theme]);

  function copyCliSnippet(text: string) {
    navigator.clipboard.writeText(text);
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 1600);
  }

  const masteredPct = Math.round((completedLessons.length / ACADEMY_3D_LESSONS.length) * 100);

  return (
    <div className="space-y-6 animate-panel-reveal">
      {/* Academy Master Header + Progress Tracker */}
      <div className="glass-card rounded-3xl p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2">
          <div className="sky-accent-badge inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-extrabold">
            <Box className="h-3.5 w-3.5" /> Interactive 3D Microsoft Certification Academy (Fundamentals → Expert)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {strings.academyTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-3xl">
            Learn every Microsoft certification concept from small fundamentals (AZ-900, MS-900, SC-900, AI-900) to Associate engineering (AZ-104, SC-300, MD-102, AI-102) and Expert architecture (AZ-305, MS-102, SC-100, AZ-400) inside interactive 3D topologies.
          </p>
        </div>

        {/* Mastery Progress Card */}
        <div className="skeuo-well rounded-2xl px-5 py-4 min-w-[260px] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
            <span>3D Lab Mastery</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-300">
              {completedLessons.length} / {ACADEMY_3D_LESSONS.length} ({masteredPct}%)
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-emerald-500/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-sky-500 to-violet-500 transition-all duration-300"
              style={{ width: `${masteredPct}%` }}
            />
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            Pass any 3D lab quiz to earn mastery!
          </div>
        </div>
      </div>

      {/* Track Filter + Search + Single-Row Scrollable 3D Lab Browser */}
      <section className="glass-card rounded-[2rem] p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="skeuo-well clay-rail rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'All', label: `All Concepts (${ACADEMY_3D_LESSONS.length})`, activeClass: 'mint-pill-btn' },
                {
                  id: 'Fundamentals',
                  label: `Fundamentals (${ACADEMY_3D_LESSONS.filter((l) => l.trackLevel === 'Fundamentals').length})`,
                  activeClass: 'sky-pill-btn',
                },
                {
                  id: 'Associate',
                  label: `Associate (${ACADEMY_3D_LESSONS.filter((l) => l.trackLevel === 'Associate').length})`,
                  activeClass: 'violet-pill-btn',
                },
                {
                  id: 'Expert',
                  label: `Expert (${ACADEMY_3D_LESSONS.filter((l) => l.trackLevel === 'Expert').length})`,
                  activeClass: 'gold-pill-btn',
                },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTrackFilter(t.id)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  trackFilter === t.id
                    ? t.activeClass
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
            <input
              type="text"
              value={lessonQuery}
              onChange={(e) => setLessonQuery(e.target.value)}
              placeholder="Search AZ-900, NSG, RBAC, Arc, AI..."
              className="w-full rounded-2xl border border-emerald-500/20 bg-white/75 dark:bg-emerald-950/45 pl-9 pr-3.5 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>

        {/* Clean Single-Row Horizontally Scrollable Clay Pill Rail */}
        <div className="skeuo-well clay-rail rounded-2xl p-2 flex items-center gap-2 overflow-x-auto">
          {filteredLessons.map((l) => {
            const active = l.id === lesson.id;
            const mastered = completedLessons.includes(l.id);
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedLessonId(l.id)}
                className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'mint-pill-btn'
                    : 'bg-white/75 dark:bg-emerald-950/50 border border-emerald-500/15 text-[var(--text-secondary)] hover:border-amber-500/45'
                }`}
              >
                <span className="font-mono text-[10px] opacity-85">{l.certCode}</span>
                <span>{l.title}</span>
                {mastered && <CheckCircle2 className="h-3.5 w-3.5 text-amber-300 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Interactive 3D Viewport + Advanced Controls */}
          <div className="xl:col-span-7 space-y-3">
            <div className="relative h-[400px] sm:h-[470px] w-full rounded-3xl overflow-hidden border border-emerald-500/25 bg-gradient-to-br from-emerald-50/90 via-white/75 to-sky-50/90 dark:from-[#061813] dark:via-[#081512] dark:to-[#071821]">
              <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

              {/* Real-time 3D Projected Floating Labels */}
              {showFloatingLabels && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  {lesson.nodes.map((node) => {
                    const isSelected = selectedNode?.id === node.id;
                    const inStep = activeStep.highlightNodes.includes(node.id);
                    return (
                      <button
                        key={node.id}
                        ref={(el) => {
                          labelRefs.current[node.id] = el;
                        }}
                        type="button"
                        onClick={() => setSelectedNode(node)}
                        className={`pointer-events-auto absolute top-0 left-0 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap border ${
                          isSelected
                            ? 'bg-emerald-500 text-white border-white/60'
                            : inStep
                            ? 'bg-white/95 dark:bg-emerald-950/95 text-emerald-700 dark:text-emerald-200 border-emerald-500/60'
                            : 'bg-white/85 dark:bg-emerald-950/80 text-[var(--text-primary)] border-emerald-500/25'
                        }`}
                      >
                        {node.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Top Overlay Controls */}
              <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <span className="rounded-full bg-white/90 dark:bg-emerald-950/85 backdrop-blur-md border border-emerald-500/25 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  {lesson.certTag} • Drag / Scroll Zoom / Click Nodes
                </span>

                <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
                  <button
                    type="button"
                    onClick={() => setSimulateTraffic((v) => !v)}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                      simulateTraffic
                        ? 'mint-pill-btn'
                        : 'bg-white/85 dark:bg-emerald-950/80 text-[var(--text-primary)] border border-emerald-500/25'
                    }`}
                  >
                    <Play className="h-3 w-3" /> {strings.simulateTraffic}
                  </button>

                  <button
                    type="button"
                    onClick={() => setExplodedLayers((v) => !v)}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                      explodedLayers
                        ? 'bg-sky-500 text-white shadow-md'
                        : 'bg-white/85 dark:bg-emerald-950/80 text-[var(--text-primary)] border border-emerald-500/25'
                    }`}
                  >
                    <Layers className="h-3 w-3" /> Exploded
                  </button>

                  <button
                    type="button"
                    onClick={() => setXrayMode((v) => !v)}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                      xrayMode
                        ? 'bg-teal-600 text-white shadow-md'
                        : 'bg-white/85 dark:bg-emerald-950/80 text-[var(--text-primary)] border border-emerald-500/25'
                    }`}
                  >
                    <Eye className="h-3 w-3" /> X-Ray
                  </button>

                  <button
                    type="button"
                    onClick={() => setSimulateFailover((v) => !v)}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                      simulateFailover
                        ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                        : 'bg-white/85 dark:bg-emerald-950/80 text-[var(--text-primary)] border border-emerald-500/25'
                    }`}
                  >
                    <Flame className="h-3 w-3" /> Failover
                  </button>
                </div>
              </div>

              {/* Camera Presets + Zoom Strip (Bottom Right) */}
              <div className="absolute top-14 right-3 flex flex-col gap-1 pointer-events-auto">
                {(
                  [
                    { id: 'iso', label: 'ISO' },
                    { id: 'top', label: 'TOP' },
                    { id: 'front', label: 'FRONT' },
                  ] as const
                ).map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => setCameraPreset(cam.id)}
                    className={`rounded-lg px-2 py-1 font-mono text-[9px] font-extrabold border cursor-pointer ${
                      cameraPreset === cam.id
                        ? 'bg-emerald-500 text-white border-emerald-400'
                        : 'bg-white/80 dark:bg-emerald-950/80 text-[var(--text-primary)] border-emerald-500/25'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setZoomDistance((z) => Math.max(5.5, Number((z - 1.2).toFixed(1))))}
                  className="rounded-lg bg-white/80 dark:bg-emerald-950/80 border border-emerald-500/25 p-1 text-[var(--text-primary)] cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="h-3.5 w-3.5 mx-auto" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomDistance((z) => Math.min(16, Number((z + 1.2).toFixed(1))))}
                  className="rounded-lg bg-white/80 dark:bg-emerald-950/80 border border-emerald-500/25 p-1 text-[var(--text-primary)] cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-3.5 w-3.5 mx-auto" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowFloatingLabels((v) => !v)}
                  className="rounded-lg bg-white/80 dark:bg-emerald-950/80 border border-emerald-500/25 p-1 text-[var(--text-primary)] cursor-pointer"
                  title="Toggle 3D Labels"
                >
                  <Compass className="h-3.5 w-3.5 mx-auto" />
                </button>
              </div>

              {/* Bottom Inspected 3D Node Deep-Dive Panel */}
              {selectedNode && (
                <div className="absolute bottom-3 left-3 right-3 glass-card-strong rounded-2xl p-3.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: selectedNode.color }}
                      />
                      <span className="text-xs font-extrabold text-[var(--text-primary)]">
                        {selectedNode.label}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        ({selectedNode.subtitle})
                      </span>
                    </div>
                    {selectedNode.cliTip && (
                      <button
                        type="button"
                        onClick={() => copyCliSnippet(selectedNode.cliTip!)}
                        className="flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                      >
                        {copiedCli ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedCli ? strings.copied : 'Copy CLI'}</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{selectedNode.explanation}</p>
                  {selectedNode.whenToUse && (
                    <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      <strong>When to choose:</strong> {selectedNode.whenToUse}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Node Quick-Select Pills */}
            <div className="flex flex-wrap gap-2">
              {lesson.nodes.map((node) => {
                const isActive = selectedNode?.id === node.id;
                const inStep = activeStep.highlightNodes.includes(node.id);
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNode(node)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-500/18 text-[var(--text-primary)]'
                        : inStep
                        ? 'border-emerald-500/35 bg-emerald-500/8 text-[var(--text-primary)]'
                        : 'border-emerald-500/15 bg-white/55 dark:bg-emerald-950/30 text-[var(--text-secondary)]'
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: node.color }} />
                    <span>{node.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Crisp Step-by-Step Mini-Lesson + Quiz */}
          <div className="xl:col-span-5 space-y-4">
            <div className="rounded-3xl border border-emerald-500/20 bg-white/75 dark:bg-emerald-950/40 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  {lesson.trackLevel} • {lesson.duration}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleMastered(lesson.id)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border cursor-pointer ${
                      completedLessons.includes(lesson.id)
                        ? 'bg-emerald-500 text-white border-emerald-500'
                        : 'border-emerald-500/30 text-[var(--text-muted)]'
                    }`}
                  >
                    {completedLessons.includes(lesson.id) ? 'Mastered ✓' : 'Mark Mastered'}
                  </button>
                  <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                    Step {stepIndex + 1}/{lesson.steps.length}
                  </span>
                </div>
              </div>

              <div>
                <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                  {lesson.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">{lesson.tldr}</p>
              </div>

              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 space-y-2.5">
                <div className="text-sm font-extrabold text-[var(--text-primary)]">
                  {activeStep.stepNumber}. {activeStep.title}
                </div>
                <p className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                  {activeStep.crispSummary}
                </p>
                <div className="rounded-xl bg-white/80 dark:bg-emerald-950/60 p-3 text-xs text-[var(--text-secondary)]">
                  <strong className="text-emerald-700 dark:text-emerald-300">Plain Meaning: </strong>
                  {activeStep.meaningPlain}
                </div>
                <div className="flex items-start gap-2 rounded-xl bg-sky-500/10 border border-sky-500/25 p-3 text-xs text-sky-900 dark:text-sky-200">
                  <Sparkles className="h-4 w-4 text-sky-500 shrink-0 mt-0.5" />
                  <span>{activeStep.examTip}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => setStepIndex((s) => Math.max(0, s - 1))}
                  className="flex items-center gap-1 rounded-xl border border-emerald-500/25 px-3 py-2 text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </button>

                <div className="flex items-center gap-1.5">
                  {lesson.steps.map((st, idx) => (
                    <button
                      key={st.stepNumber}
                      type="button"
                      onClick={() => setStepIndex(idx)}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        idx === stepIndex ? 'w-7 bg-emerald-500' : 'w-2.5 bg-emerald-500/25'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setStepIndex((s) => (s + 1 < lesson.steps.length ? s + 1 : 0))
                  }
                  className="mint-pill-btn flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  {stepIndex + 1 < lesson.steps.length ? (
                    <>
                      Next <ChevronRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" /> Replay
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Interactive Mini-Quiz Check */}
            <div className="rounded-3xl border border-emerald-500/20 bg-white/75 dark:bg-emerald-950/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <Award className="h-4 w-4" /> Quick Exam Check ({lesson.certCode})
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                {lesson.quiz.question}
              </p>
              <div className="space-y-2">
                {lesson.quiz.options.map((opt, idx) => {
                  const chosen = quizChoice === idx;
                  const isCorrect = idx === lesson.quiz.correctIndex;
                  const style =
                    quizChoice === null
                      ? 'border-emerald-500/20 hover:border-emerald-500/50 bg-white/70 dark:bg-emerald-950/35'
                      : isCorrect
                      ? 'border-emerald-500 bg-emerald-500/18 text-emerald-800 dark:text-emerald-200'
                      : chosen
                      ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200'
                      : 'border-emerald-500/10 opacity-60';

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswerQuiz(idx)}
                      className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-xs font-medium transition cursor-pointer flex items-center justify-between gap-2 ${style}`}
                    >
                      <span>{opt}</span>
                      {quizChoice !== null && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      )}
                      {quizChoice !== null && chosen && !isCorrect && (
                        <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
              {quizChoice !== null && (
                <p className="rounded-xl bg-emerald-500/10 p-3 text-xs text-[var(--text-primary)]">
                  <strong>Explanation:</strong> {lesson.quiz.explanation}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 1-Stop Certification Directory, Tech Practice Labs & Study Planner */}
      <section className="glass-card rounded-[2rem] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
              All Microsoft Certifications ({CERT_BLUEPRINTS.length}), Tech Practice &amp; 1-Stop Planner
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Plan your Microsoft role roadmap, inspect every exam blueprint ({CERT_BLUEPRINTS.length} certs), practice hands-on CLI/KQL scenarios, and pass 3D exam checks in one workspace.
            </p>
          </div>

          <div className="skeuo-well clay-rail rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto shrink-0 max-w-full">
            <button
              type="button"
              onClick={() => setAcademyMode('certs')}
              className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                academyMode === 'certs' ? 'mint-pill-btn' : 'text-[var(--text-secondary)]'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" /> All Certifications ({CERT_BLUEPRINTS.length})
            </button>
            <button
              type="button"
              onClick={() => setAcademyMode('practice')}
              className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                academyMode === 'practice' ? 'sky-pill-btn' : 'text-[var(--text-secondary)]'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" /> Tech Practice ({TECH_PRACTICE_DRILLS.length})
            </button>
            <button
              type="button"
              onClick={() => setAcademyMode('planner')}
              className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                academyMode === 'planner' ? 'gold-pill-btn' : 'text-[var(--text-secondary)]'
              }`}
            >
              <CalendarClock className="h-3.5 w-3.5" /> 1-Stop Study Planner + Exam Sim
            </button>
          </div>
        </div>

        {academyMode === 'certs' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
                <input
                  type="text"
                  value={certQuery}
                  onChange={(e) => setCertQuery(e.target.value)}
                  placeholder="Filter certs (AZ-305, Fabric, Sentinel, AI, PL-300)..."
                  className="w-full rounded-2xl border border-emerald-500/20 bg-white/75 dark:bg-emerald-950/45 pl-9 pr-3.5 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>
              <span className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                Showing {filteredCerts.length} / {CERT_BLUEPRINTS.length} Microsoft Certifications
              </span>
            </div>

            <div className="skeuo-well clay-rail rounded-2xl p-2 flex items-center gap-1.5 overflow-x-auto">
              {filteredCerts.map((c) => {
                const activeClass =
                  c.level === 'Expert'
                    ? 'gold-pill-btn'
                    : c.level === 'Associate'
                    ? 'violet-pill-btn'
                    : 'sky-pill-btn';
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setSelectedCertCode(c.code)}
                    className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      c.code === selectedCertCode
                        ? activeClass
                        : 'bg-white/70 dark:bg-emerald-950/45 text-[var(--text-secondary)] hover:border-amber-500/45 border border-emerald-500/15'
                    }`}
                  >
                    <MsProductLogo product={inferProductLogo(`${c.code} ${c.title} ${c.roleFocus}`)} size={14} />
                    <span>
                      {c.code} • {c.level}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {academyMode === 'certs' && (
          <div className="rounded-3xl border border-emerald-500/20 bg-white/70 dark:bg-emerald-950/35 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                {activeCert.code} • {activeCert.level}
              </span>
              <h3 className="mt-2 font-display text-xl font-extrabold text-[var(--text-primary)]">
                {activeCert.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                {activeCert.roleFocus}
              </p>
            </div>

            <a
              href={activeCert.officialUrl}
              target="_blank"
              rel="noreferrer"
              className="mint-pill-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
            >
              Official Exam Page <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-emerald-500/18 bg-emerald-500/8 p-4 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                1. {strings.certWhatToGet}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-primary)]">
                {activeCert.whatToGet}
              </p>
              <div className="pt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
                <div><strong>Duration:</strong> {activeCert.examDetails.duration}</div>
                <div><strong>Passing Score:</strong> {activeCert.examDetails.passingScore}</div>
                <div><strong>Fee:</strong> {activeCert.examDetails.cost}</div>
                <div><strong>Renewal:</strong> {activeCert.examDetails.renewal}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/18 bg-white/80 dark:bg-emerald-950/50 p-4 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-300">
                2. {strings.certHowToGet}
              </div>
              <ul className="space-y-2 text-xs text-[var(--text-primary)]">
                {activeCert.howToGet.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-500/18 bg-white/80 dark:bg-emerald-950/50 p-4 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                3. {strings.certWhatToStudy}
              </div>
              <div className="space-y-2">
                {activeCert.whatToStudy.map((d) => (
                  <div key={d.domain} className="rounded-xl bg-emerald-500/8 p-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--text-primary)]">
                      <span>{d.domain}</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-300 shrink-0">
                        {d.weight}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{d.topics}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        )}

        {academyMode === 'practice' && (
          <div className="space-y-5">
            <div className="skeuo-well clay-rail rounded-2xl p-2 flex items-center gap-2 overflow-x-auto">
              {TECH_PRACTICE_DRILLS.map((d, idx) => {
                const done = completedDrills.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setActiveDrillIdx(idx);
                      setDrillInput(d.starterCmd);
                      setDrillVerified('idle');
                      setDrillShowHint(false);
                    }}
                    className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
                      idx === activeDrillIdx
                        ? 'sky-pill-btn'
                        : 'bg-white/75 dark:bg-emerald-950/50 text-[var(--text-secondary)] border border-emerald-500/15'
                    }`}
                  >
                    <MsProductLogo product={inferProductLogo(d.productKey + ' ' + d.certCode)} size={14} />
                    <span>{d.certCode} • {d.title.split(' ').slice(0, 3).join(' ')}</span>
                    {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
                  </button>
                );
              })}
            </div>

            <div className="rounded-3xl border border-sky-500/25 bg-white/75 dark:bg-emerald-950/40 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="sky-accent-badge inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[10px] font-extrabold">
                    Hands-On CLI / PowerShell / KQL Drill ({activeDrillIdx + 1}/{TECH_PRACTICE_DRILLS.length})
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-extrabold text-[var(--text-primary)]">
                    {activeDrill.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">{activeDrill.scenario}</p>
                </div>
                <span className="rounded-xl bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  Solved: {completedDrills.length} / {TECH_PRACTICE_DRILLS.length}
                </span>
              </div>

              <div className="rounded-2xl bg-sky-500/10 border border-sky-500/20 p-3.5 text-xs font-semibold text-[var(--text-primary)]">
                <strong>Mission:</strong> {activeDrill.taskPrompt}
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Your Command / Query Input
                </label>
                <textarea
                  rows={3}
                  value={drillInput}
                  onChange={(e) => setDrillInput(e.target.value)}
                  className="code-glass w-full rounded-2xl p-3.5 font-mono text-xs text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const normalized = drillInput.toLowerCase();
                    const passed = activeDrill.expectedKeywords.every((kw) =>
                      normalized.includes(kw.toLowerCase())
                    );
                    if (passed) {
                      setDrillVerified('pass');
                      setCompletedDrills((prev) =>
                        prev.includes(activeDrill.id) ? prev : [...prev, activeDrill.id]
                      );
                    } else {
                      setDrillVerified('retry');
                    }
                  }}
                  className="mint-pill-btn rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  Verify Command
                </button>
                <button
                  type="button"
                  onClick={() => setDrillShowHint((v) => !v)}
                  className="sky-pill-btn rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  {drillShowHint ? 'Hide Verified Solution' : 'Reveal Verified Solution'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrillInput(activeDrill.solutionCmd);
                    setDrillVerified('pass');
                    setCompletedDrills((prev) =>
                      prev.includes(activeDrill.id) ? prev : [...prev, activeDrill.id]
                    );
                  }}
                  className="gold-pill-btn rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  Auto-Fill &amp; Verify
                </button>
              </div>

              {drillVerified === 'pass' && (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-3.5 text-xs text-emerald-800 dark:text-emerald-200 space-y-1">
                  <div className="font-extrabold">Verified ✓ Production-safe command!</div>
                  <p>{activeDrill.explanation}</p>
                </div>
              )}

              {drillVerified === 'retry' && (
                <div className="rounded-2xl bg-amber-500/15 border border-amber-500/30 p-3.5 text-xs text-amber-800 dark:text-amber-200">
                  Missing expected keywords ({activeDrill.expectedKeywords.join(', ')}). Check flags or click Reveal Solution!
                </div>
              )}

              {drillShowHint && (
                <div className="code-glass rounded-2xl p-3.5 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    Official Solution Command
                  </div>
                  <pre className="font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap break-words">
                    {activeDrill.solutionCmd}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {academyMode === 'planner' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center rounded-3xl border border-amber-500/25 bg-white/75 dark:bg-emerald-950/40 p-5">
              <div className="lg:col-span-8 space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Choose Your Microsoft Career Track
                </div>
                <div className="flex flex-wrap gap-2">
                  {CERT_STUDY_TRACKS.map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => setSelectedPlanTrackId(tr.id)}
                      className={`flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                        tr.id === activePlanTrack.id
                          ? 'gold-pill-btn'
                          : 'skeuo-well text-[var(--text-primary)]'
                      }`}
                    >
                      <MsProductLogo product={inferProductLogo(tr.productKey)} size={16} />
                      <span>{tr.roleTitle}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 skeuo-well rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
                  <span>Study Pace ({weeklyHours} hrs/wk)</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-300">
                    ~{adjustedWeeks} Weeks Total
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={25}
                  step={1}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Path: <strong>{activePlanTrack.certSequence.join(' → ')}</strong>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activePlanTrack.milestones.map((ms) => (
                <div key={ms.phase} className="skeuo-well rounded-3xl p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="sky-accent-badge rounded-full px-2.5 py-0.5 text-[10px] font-extrabold">
                      {ms.focusCert}
                    </span>
                    <span className="text-[11px] font-bold text-[var(--text-muted)]">{ms.phase}</span>
                  </div>

                  <div className="space-y-1.5">
                    {ms.actionChecklist.map((task) => {
                      const key = `${activePlanTrack.id}:${task}`;
                      const checked = completedMilestones.includes(key);
                      return (
                        <label key={key} className="flex items-start gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setCompletedMilestones((prev) =>
                                prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
                              )
                            }
                            className="mt-0.5 accent-emerald-500"
                          />
                          <span className={checked ? 'line-through opacity-60' : ''}>{task}</span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ms.linkedLabIds.map((labId) => {
                      const lab = ACADEMY_3D_LESSONS.find((l) => l.id === labId);
                      if (!lab) return null;
                      return (
                        <button
                          key={lab.id}
                          type="button"
                          onClick={() => {
                            setSelectedLessonId(lab.id);
                            window.scrollTo({ top: 140, behavior: 'smooth' });
                          }}
                          className="rounded-xl bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                        >
                          Launch 3D Lab: {lab.title.split(' ').slice(0, 3).join(' ')} ↑
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Azure Composite SLA Interactive Calculator */}
        <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-white/75 to-sky-500/10 dark:from-emerald-950/55 dark:via-emerald-950/40 dark:to-sky-950/45 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              AZ-305 Architect Tool • Composite SLA &amp; Redundancy Simulator
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="block space-y-1">
                <span className="font-bold text-[var(--text-primary)]">Compute Tier SLA</span>
                <select
                  value={slaAppPct}
                  onChange={(e) => setSlaAppPct(Number(e.target.value))}
                  className="w-full rounded-xl border border-emerald-500/25 bg-white/85 dark:bg-emerald-950/60 px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value={99.9}>Single-Zone VM / App Service (99.9%)</option>
                  <option value={99.95}>AKS Standard / App Service P1v3 (99.95%)</option>
                  <option value={99.99}>Availability Zone VMSS / Front Door (99.99%)</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-bold text-[var(--text-primary)]">Data Tier SLA</span>
                <select
                  value={slaDbPct}
                  onChange={(e) => setSlaDbPct(Number(e.target.value))}
                  className="w-full rounded-xl border border-emerald-500/25 bg-white/85 dark:bg-emerald-950/60 px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value={99.9}>Azure Storage LRS (99.9%)</option>
                  <option value={99.99}>Azure SQL Business Critical (99.99%)</option>
                  <option value={99.999}>Cosmos DB Multi-Region Writes (99.999%)</option>
                </select>
              </label>
            </div>
            <button
              type="button"
              onClick={() => setSlaMultiRegion((v) => !v)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer ${
                slaMultiRegion
                  ? 'border-emerald-500 bg-emerald-500/18 text-[var(--text-primary)]'
                  : 'border-emerald-500/20 text-[var(--text-secondary)]'
              }`}
            >
              {slaMultiRegion
                ? 'Active-Active Dual Region Redundancy: ON'
                : 'Single Region Deployment (Click to add Active-Active)'}
            </button>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-emerald-500/25 bg-white/85 dark:bg-emerald-950/60 p-4 space-y-1">
            <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
              Resulting Composite SLA
            </div>
            <div className="font-display text-3xl font-extrabold text-emerald-600 dark:text-emerald-300">
              {effectiveSlaPct.toFixed(4)}%
            </div>
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Max Estimated Downtime: <span className="font-mono">{annualDowntimeMins} min / year</span>
            </div>
          </div>
        </div>

        {/* Multi-Certification Interactive Exam Practice Simulator */}
        <div className="rounded-3xl border border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-white/80 to-emerald-500/10 dark:from-amber-950/30 dark:via-emerald-950/50 dark:to-emerald-950/40 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="gold-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                Certification Exam Simulator
              </span>
              <h3 className="mt-1 font-display text-lg font-extrabold text-[var(--text-primary)]">
                Practice Question {examIdx + 1} / {examPool.length} ({activeExamLesson.certCode})
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="rounded-xl bg-emerald-500/15 px-3 py-1.5 font-mono text-emerald-700 dark:text-emerald-300">
                Score: {examScore.correct}/{examScore.answered} (
                {examScore.answered ? Math.round((examScore.correct / examScore.answered) * 100) : 0}%)
              </span>
              <button
                type="button"
                onClick={() => {
                  setExamIdx((i) => (i + 1) % examPool.length);
                  setExamPick(null);
                }}
                className="gold-pill-btn rounded-xl px-4 py-1.5 text-xs font-bold cursor-pointer"
              >
                Next Question →
              </button>
            </div>
          </div>

          <p className="text-sm font-bold text-[var(--text-primary)]">{activeExamLesson.quiz.question}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {activeExamLesson.quiz.options.map((opt, idx) => {
              const chosen = examPick === idx;
              const isCorrect = idx === activeExamLesson.quiz.correctIndex;
              const style =
                examPick === null
                  ? 'border-emerald-500/20 bg-white/80 dark:bg-emerald-950/45 hover:border-amber-500/50'
                  : isCorrect
                  ? 'border-emerald-500 bg-emerald-500/18 text-emerald-800 dark:text-emerald-200'
                  : chosen
                  ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200'
                  : 'opacity-55 border-emerald-500/10';

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={examPick !== null}
                  onClick={() => {
                    setExamPick(idx);
                    setExamScore((s) => ({
                      correct: s.correct + (isCorrect ? 1 : 0),
                      answered: s.answered + 1,
                    }));
                  }}
                  className={`rounded-2xl border p-3.5 text-left text-xs font-semibold transition cursor-pointer ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {examPick !== null && (
            <div className="rounded-2xl bg-emerald-500/12 border border-emerald-500/25 p-3 text-xs text-[var(--text-primary)]">
              <strong>Answer Insight ({activeExamLesson.certCode}):</strong> {activeExamLesson.quiz.explanation}
            </div>
          )}
        </div>

        {/* Localized Microsoft Learn Live Catalog Certifications */}
        {localizedCerts.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <Activity className="h-3.5 w-3.5 text-emerald-500" />
              Official Microsoft Learn Credentials ({lang.toUpperCase()})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {localizedCerts.slice(0, 6).map((c) => (
                <a
                  key={c.uid}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-emerald-500/15 bg-white/65 dark:bg-emerald-950/30 p-3.5 hover:border-emerald-500/45 transition flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate">{c.title}</div>
                    <div className="mt-0.5 text-[10px] font-mono text-[var(--text-muted)] truncate">
                      {(c.exams || []).join(', ') || c.type}
                    </div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Live Microsoft Learn Articles & Modules */}
      <section className="glass-card rounded-[2rem] p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
              {strings.learnArticlesHeading}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Synced hourly from the official Microsoft Learn Catalog API
            </p>
          </div>
          <BookOpen className="h-5 w-5 text-emerald-500" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {articles.slice(0, 12).map((art) => (
            <a
              key={art.uid}
              href={art.url}
              target="_blank"
              rel="noreferrer"
              className="glass-card glass-3d-hover rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  <div className="flex items-center gap-1.5">
                    <MsProductLogo product={inferProductLogo(`${art.title} ${art.products.join(' ')}`)} size={18} />
                    <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 uppercase">
                      {art.level}
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" /> {art.durationMinutes} min
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-[var(--text-primary)] line-clamp-2">
                  {art.title}
                </h3>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-3">
                  {art.summary}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-500/12 text-[11px]">
                <span className="text-[var(--text-muted)] truncate">
                  {art.products.slice(0, 2).join(' • ')}
                </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                  Learn <ExternalLink className="h-3 w-3" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
