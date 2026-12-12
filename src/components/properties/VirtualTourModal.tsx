import {
  Compass,
  Eye,
  EyeOff,
  Info,
  Maximize2,
  MoveHorizontal,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { formatNumber } from '../../i18n/translations';
import type { Locale, PropertyRecord } from '../../types/awzan';
import { HOVER_SPRING, LUXURY_SPRING } from '../motion/MotionPrimitives';

interface VirtualTourModalProps {
  open: boolean;
  onClose: () => void;
  property: PropertyRecord;
}

interface TourHotspot {
  id: string;
  type: 'navigate' | 'info';
  yaw: number; // 0..360 degrees
  pitch: number; // -14..14 degrees
  label: { en: string; ar: string };
  summary: { en: string; ar: string };
  metric?: { en: string; ar: string };
  targetSceneId?: string;
}

interface TourScene {
  id: string;
  index: number;
  title: { en: string; ar: string };
  subtitle: { en: string; ar: string };
  image: string;
  initialYaw: number;
  radarPos: { x: number; y: number };
  hotspots: TourHotspot[];
}

function normalizeDeg(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

function shortestAngleDiff(targetDeg: number, currentDeg: number): number {
  return ((targetDeg - currentDeg + 540) % 360) - 180;
}

function getCardinalLabel(yaw: number, locale: Locale): string {
  const norm = normalizeDeg(yaw);
  const dirsEn = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const dirsAr = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  const idx = Math.round(norm / 45) % 8;
  return locale === 'ar' ? dirsAr[idx] : dirsEn[idx];
}

function buildScenesForProperty(property: PropertyRecord): TourScene[] {
  const imgs = property.images.length > 0 ? property.images : [''];
  const img0 = imgs[0];
  const img1 = imgs[1] ?? img0;
  const img2 = imgs[2] ?? img1;

  return [
    {
      id: 'scene-reception',
      index: 0,
      title: {
        en: '01. Principal Living & Aspect',
        ar: '01. الصالة الرئيسية والإطلالة',
      },
      subtitle: {
        en: property.subtitle.en,
        ar: property.subtitle.ar,
      },
      image: img0,
      initialYaw: 180,
      radarPos: { x: 46, y: 78 },
      hotspots: [
        {
          id: 'hs-rec-terrace',
          type: 'navigate',
          yaw: 152,
          pitch: -2,
          targetSceneId: 'scene-terrace',
          label: { en: 'Step to Terrace & Panorama', ar: 'الانتقال إلى التراس والإطلالة' },
          summary: {
            en: 'Continue outward to inspect the outdoor terrace frontage and community sightlines.',
            ar: 'انتقل إلى الشرفة الخارجية لمعاينة الواجهة والإطلالات المفتوحة.',
          },
          metric: {
            en: `${property.floorPlanSpecs.balconySqFt} Sq.Ft. Terrace`,
            ar: `${property.floorPlanSpecs.balconySqFt} قدم² شرفة`,
          },
        },
        {
          id: 'hs-rec-ceiling',
          type: 'info',
          yaw: 196,
          pitch: -7,
          label: { en: 'Architectural Volume', ar: 'الارتفاع والتهوية المعمارية' },
          summary: {
            en: 'Generous floor-to-ceiling glazing brings natural daylight across the main living reception.',
            ar: 'نوافذ زجاجية ممتدة توفر إضاءة طبيعية واسعة داخل صالة الاستقبال الرئيسية.',
          },
          metric: {
            en: `${property.floorPlanSpecs.ceilingHeightMeters} m Ceiling Height`,
            ar: `ارتفاع السقف ${property.floorPlanSpecs.ceilingHeightMeters} م`,
          },
        },
        {
          id: 'hs-rec-suites',
          type: 'navigate',
          yaw: 238,
          pitch: 3,
          targetSceneId: 'scene-suites',
          label: { en: 'Enter Private Suites Wing', ar: 'دخول جناح الغرف الخاصة' },
          summary: {
            en: 'Explore the private bedroom layout and interior finish specification.',
            ar: 'استعرض توزيع غرف النوم الخاصة ومواصفات التشطيب الداخلي.',
          },
          metric: {
            en: `${property.bedrooms} Beds · ${property.bathrooms} Baths`,
            ar: `${property.bedrooms} غرف · ${property.bathrooms} حمامات`,
          },
        },
        {
          id: 'hs-rec-orientation',
          type: 'info',
          yaw: 68,
          pitch: 1,
          label: { en: 'Solar & View Orientation', ar: 'اتجاه الإطلالة والشمس' },
          summary: {
            en: property.floorPlanSpecs.orientation.en,
            ar: property.floorPlanSpecs.orientation.ar,
          },
          metric: {
            en: property.locationName.en,
            ar: property.locationName.ar,
          },
        },
      ],
    },
    {
      id: 'scene-terrace',
      index: 1,
      title: {
        en: '02. Terrace & District Panorama',
        ar: '02. التراس وبانوراما المنطقة',
      },
      subtitle: {
        en: property.floorPlanSpecs.orientation.en,
        ar: property.floorPlanSpecs.orientation.ar,
      },
      image: img1,
      initialYaw: 185,
      radarPos: { x: 112, y: 42 },
      hotspots: [
        {
          id: 'hs-ter-back',
          type: 'navigate',
          yaw: 136,
          pitch: 3,
          targetSceneId: 'scene-reception',
          label: { en: 'Return to Living Gallery', ar: 'العودة إلى الصالة الرئيسية' },
          summary: {
            en: 'Step back inside to the main double-aspect reception hall.',
            ar: 'العودة إلى صالة الاستقبال الرئيسية.',
          },
        },
        {
          id: 'hs-ter-skyline',
          type: 'info',
          yaw: 192,
          pitch: -3,
          label: { en: 'Surrounding Masterplan', ar: 'المخطط العام للمنطقة' },
          summary: {
            en: property.coordinates.districtLabel.en,
            ar: property.coordinates.districtLabel.ar,
          },
          metric: {
            en: property.developerName.en,
            ar: property.developerName.ar,
          },
        },
        {
          id: 'hs-ter-suites',
          type: 'navigate',
          yaw: 245,
          pitch: 1,
          targetSceneId: 'scene-suites',
          label: { en: 'Proceed to Upper Aspect', ar: 'الانتقال إلى الجناح الداخلي' },
          summary: {
            en: 'Inspect the upper residential wing and architectural finishing.',
            ar: 'معاينة الجناح السكني والتفاصيل المعمارية.',
          },
        },
      ],
    },
    {
      id: 'scene-suites',
      index: 2,
      title: {
        en: '03. Private Wing & Specifications',
        ar: '03. الجناح الخاص والمواصفات',
      },
      subtitle: {
        en: `${property.areaSqFt.toLocaleString('en-US')} Sq.Ft. · ${property.floorPlanSpecs.levels} Level(s)`,
        ar: `${property.areaSqFt.toLocaleString('ar-AE')} قدم² · ${property.floorPlanSpecs.levels} طوابق`,
      },
      image: img2,
      initialYaw: 175,
      radarPos: { x: 76, y: 108 },
      hotspots: [
        {
          id: 'hs-sui-rec',
          type: 'navigate',
          yaw: 132,
          pitch: 2,
          targetSceneId: 'scene-reception',
          label: { en: 'Main Reception Hall', ar: 'العودة لصالة الاستقبال' },
          summary: {
            en: 'Navigate back to the primary entrance and reception showcase.',
            ar: 'الانتقال إلى المدخل الرئيسي وصالة الاستقبال.',
          },
        },
        {
          id: 'hs-sui-area',
          type: 'info',
          yaw: 184,
          pitch: -1,
          label: { en: 'Spatial Allocation & Parking', ar: 'المساحة الإجمالية والمواقف' },
          summary: {
            en: `Balanced layout across ${property.floorPlanSpecs.levels} level(s) with dedicated resident parking bays.`,
            ar: `توزيع هندسي متوازن على ${property.floorPlanSpecs.levels} طابق مع مواقف سيارات مخصصة.`,
          },
          metric: {
            en: `${property.areaSqFt.toLocaleString('en-US')} Sq.Ft. · ${property.floorPlanSpecs.parkingSpaces} Parking`,
            ar: `${property.areaSqFt.toLocaleString('ar-AE')} قدم² · ${property.floorPlanSpecs.parkingSpaces} مواقف`,
          },
        },
        {
          id: 'hs-sui-terrace',
          type: 'navigate',
          yaw: 226,
          pitch: -3,
          targetSceneId: 'scene-terrace',
          label: { en: 'Open Terrace Vista', ar: 'إطلالة التراس المفتوحة' },
          summary: {
            en: 'Switch to the terrace vantage point to inspect exterior sightlines.',
            ar: 'عرض نقطة المعاينة الخارجية للتراس والواجهة.',
          },
        },
      ],
    },
  ];
}

export function VirtualTourModal({ open, onClose, property }: VirtualTourModalProps) {
  const { locale, dir } = usePlatform();
  const scenes = useMemo(() => buildScenesForProperty(property), [property]);

  const [sceneId, setSceneId] = useState<string>(scenes[0].id);
  const [yaw, setYaw] = useState<number>(scenes[0].initialYaw);
  const [pitch, setPitch] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1.08);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startYaw: number;
    startPitch: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startYaw: 180,
    startPitch: 0,
    moved: false,
  });

  const currentScene = useMemo(
    () => scenes.find((s) => s.id === sceneId) ?? scenes[0],
    [scenes, sceneId]
  );

  const activeHotspot = useMemo(
    () => currentScene.hotspots.find((h) => h.id === activeHotspotId) ?? null,
    [currentScene, activeHotspotId]
  );

  // Reset state cleanly when opening modal or changing property
  useEffect(() => {
    if (!open) return;
    setSceneId(scenes[0].id);
    setYaw(scenes[0].initialYaw);
    setPitch(0);
    setZoom(1.08);
    setAutoRotate(true);
    setActiveHotspotId(null);
  }, [open, scenes]);

  const navigateToScene = useCallback(
    (targetId: string) => {
      const target = scenes.find((s) => s.id === targetId);
      if (!target) return;
      setSceneId(target.id);
      setYaw(target.initialYaw);
      setPitch(0);
      setActiveHotspotId(null);
    },
    [scenes]
  );

  // Smooth Auto-Orbit Loop (pauses while dragging or inspecting hotspot)
  useEffect(() => {
    if (!open || !autoRotate || isDragging || activeHotspotId) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      setYaw((prev) => normalizeDeg(prev + dt * 6.5));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, autoRotate, isDragging, activeHotspotId]);

  // Keyboard Navigation
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeHotspotId) {
          setActiveHotspotId(null);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight') {
        setAutoRotate(false);
        setYaw((prev) => normalizeDeg(prev + 12));
      } else if (e.key === 'ArrowLeft') {
        setAutoRotate(false);
        setYaw((prev) => normalizeDeg(prev - 12));
      } else if (e.key === 'ArrowUp') {
        setAutoRotate(false);
        setPitch((prev) => Math.max(-12, prev - 3));
      } else if (e.key === 'ArrowDown') {
        setAutoRotate(false);
        setPitch((prev) => Math.min(12, prev + 3));
      } else if (e.key === '+' || e.key === '=') {
        setZoom((prev) => Math.min(1.75, Number((prev + 0.15).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((prev) => Math.max(1.0, Number((prev - 0.15).toFixed(2))));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, activeHotspotId, onClose]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, [data-tour-control]')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setAutoRotate(false);
    setIsDragging(true);
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startYaw: yaw,
      startPitch: pitch,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragState.current.moved = true;
    }
    const sensitivity = 0.24 / zoom;
    setYaw(normalizeDeg(dragState.current.startYaw - dx * sensitivity));
    setPitch(Math.max(-12, Math.min(12, dragState.current.startPitch - dy * 0.12)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors when target unmounts
    }
    dragState.current.active = false;
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 4) return;
    setZoom((prev) => {
      const next = prev + (e.deltaY < 0 ? 0.08 : -0.08);
      return Math.max(1.0, Math.min(1.75, Number(next.toFixed(2))));
    });
  };

  const copy =
    locale === 'ar'
      ? {
          badge: 'جولة افتراضية ٣٦٠°',
          dragHint: 'اسحب للاستعراض ٣٦٠° أو انقر على النقاط التفاعلية',
          autoRotateOn: 'إيقاف الدوران',
          autoRotateOff: 'دوران تلقائي',
          hideHotspots: 'إخفاء النقاط',
          showHotspots: 'إظهار النقاط',
          resetView: 'إعادة ضبط الزاوية',
          enterScene: 'الانتقال إلى المشهد',
          closeInfo: 'إغلاق التفاصيل',
          scenesLabel: 'محطات الجولة',
          headingLabel: 'الاتجاه',
          radarLabel: 'خريطة التنقل',
          closeModal: 'إغلاق الجولة الافتراضية',
        }
      : {
          badge: '360° Virtual Tour',
          dragHint: 'Drag to look 360° or select an interactive hotspot',
          autoRotateOn: 'Pause Orbit',
          autoRotateOff: 'Auto Orbit',
          hideHotspots: 'Hide Pins',
          showHotspots: 'Show Pins',
          resetView: 'Reset Camera',
          enterScene: 'Move to Vantage',
          closeInfo: 'Dismiss',
          scenesLabel: 'Tour Stations',
          headingLabel: 'Heading',
          radarLabel: 'Station Radar',
          closeModal: 'Close 360° Tour',
        };

  // Seamless 360° cylindrical strip offset: 4 panels [flipped, normal, flipped, normal] -> 0..360 maps over 2-panel repeat cycle
  const cyclePct = (yaw / 360) * 50; // 0..50% shift across 200% seamless period inside 400% strip
  const fovHalfDeg = 54 / zoom;

  const compassMarkers = [
    { deg: 0, en: 'N', ar: 'ش' },
    { deg: 90, en: 'E', ar: 'شر' },
    { deg: 180, en: 'S', ar: 'ج' },
    { deg: 270, en: 'W', ar: 'غ' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="virtual-tour-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-2 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={copy.badge}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28, mass: 0.85 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl h-[88vh] max-h-[820px] rounded-2xl overflow-hidden border border-white/15 bg-[#0E0F12] shadow-2xl flex flex-col text-white"
          >
            {/* Top HUD Header */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#131418]/90 backdrop-blur-md">
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#C5A939]/15 border border-[#C5A939]/45 text-[11px] font-semibold text-[#DFC663] whitespace-nowrap shrink-0">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.badge}</span>
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-white truncate">
                    {currentScene.title[locale]}
                  </h2>
                  <p className="text-[11px] text-white/60 truncate">
                    {property.title[locale]} · {currentScene.subtitle[locale]}
                  </p>
                </div>
              </div>

              {/* Center Live Compass Strip */}
              <div className="hidden md:flex items-center gap-3">
                <div
                  aria-label={copy.headingLabel}
                  className="relative w-44 h-8 rounded-full border border-white/15 bg-black/55 overflow-hidden flex items-center justify-center"
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-[#C5A939] z-20" />
                  {compassMarkers.map((cm) => {
                    const diff = shortestAngleDiff(cm.deg, yaw);
                    if (Math.abs(diff) > 78) return null;
                    const leftPct = 50 + (diff / 78) * 46;
                    return (
                      <span
                        key={cm.deg}
                        style={{ left: `${leftPct}%` }}
                        className="absolute -translate-x-1/2 text-[10px] font-mono-data font-semibold text-white/80"
                      >
                        {locale === 'ar' ? cm.ar : cm.en}
                      </span>
                    );
                  })}
                </div>
                <span className="font-mono-data text-xs text-[#DFC663] tabular-nums min-w-[68px] text-center">
                  {getCardinalLabel(yaw, locale)} · {formatNumber(Math.round(yaw), locale)}°
                </span>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.06, rotate: 90 }}
                whileTap={{ scale: 0.94 }}
                transition={HOVER_SPRING}
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/10 border border-white/15 text-white flex items-center justify-center hover:bg-[#C5A939] hover:text-[#111215] hover:border-[#C5A939] transition-colors shrink-0"
                aria-label={copy.closeModal}
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Interactive 360° Cylindrical Panorama Stage */}
            <div
              ref={stageRef}
              dir="ltr"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              className={`relative flex-1 min-h-0 overflow-hidden select-none touch-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Scene Crossfade */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentScene.id}
                  initial={{ opacity: 0.35, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={LUXURY_SPRING}
                  className="absolute inset-0 overflow-hidden"
                >
                  {/* Seamless 400%-Width Mirrored Cylindrical Panorama Loop */}
                  <div
                    style={{
                      transform: `translate3d(-${cyclePct}%, ${-pitch * 1.15}%, 0) scale(${zoom})`,
                      transformOrigin: 'center center',
                    }}
                    className="h-full w-[400%] flex will-change-transform"
                  >
                    {[true, false, true, false].map((flipped, panelIdx) => (
                      <div key={panelIdx} className="w-1/4 h-full shrink-0 overflow-hidden">
                        <img
                          src={currentScene.image}
                          alt={currentScene.title[locale]}
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover pointer-events-none ${
                            flipped ? '-scale-x-100' : ''
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Subtle Architectural Vignette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_52%,rgba(10,11,14,0.58)_100%)]"
              />

              {/* Drag Hint Pill at Top-Start */}
              <div className="pointer-events-none absolute top-3.5 start-3.5 sm:top-4 sm:start-4 z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-[11px] text-white/85">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
                <span>{copy.dragHint}</span>
              </div>

              {/* Interactive Pinned 360° Hotspots */}
              <AnimatePresence>
                {showHotspots &&
                  currentScene.hotspots.map((hotspot) => {
                    const dYaw = shortestAngleDiff(hotspot.yaw, yaw);
                    if (Math.abs(dYaw) > fovHalfDeg) return null;

                    const leftPct = 50 + (dYaw / fovHalfDeg) * 46;
                    const topPct = 50 + ((hotspot.pitch - pitch) / 26) * 42;
                    const isSelected = activeHotspotId === hotspot.id;
                    const isNav = hotspot.type === 'navigate';

                    return (
                      <motion.div
                        key={hotspot.id}
                        initial={{ opacity: 0, scale: 0.75 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.75 }}
                        transition={HOVER_SPRING}
                        style={{
                          left: `${leftPct}%`,
                          top: `${Math.max(16, Math.min(82, topPct))}%`,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                      >
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.94 }}
                          transition={HOVER_SPRING}
                          onClick={(e) => {
                            e.stopPropagation();
                            setAutoRotate(false);
                            setActiveHotspotId(isSelected ? null : hotspot.id);
                          }}
                          aria-expanded={isSelected}
                          aria-label={hotspot.label[locale]}
                          className={`group flex items-center gap-2 px-3 py-1.5 rounded-full border backdrop-blur-md shadow-lg transition-colors ${
                            isSelected
                              ? 'bg-[#C5A939] text-[#111215] border-[#DFC663]'
                              : isNav
                                ? 'bg-black/75 text-white border-[#C5A939]/70 hover:bg-[#C5A939] hover:text-[#111215]'
                                : 'bg-black/75 text-white border-white/30 hover:border-[#C5A939]'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-[#111215] text-[#C5A939]'
                                : isNav
                                  ? 'bg-[#C5A939]/20 text-[#DFC663] group-hover:bg-[#111215] group-hover:text-[#C5A939]'
                                  : 'bg-white/15 text-white'
                            }`}
                          >
                            {isNav ? (
                              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <Info className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </span>
                          <span className="text-xs font-semibold whitespace-nowrap max-w-[160px] truncate">
                            {hotspot.label[locale]}
                          </span>
                        </motion.button>
                      </motion.div>
                    );
                  })}
              </AnimatePresence>

              {/* Interactive Hotspot Detail Overlay Card */}
              <AnimatePresence>
                {activeHotspot && (
                  <motion.div
                    key={activeHotspot.id}
                    data-tour-control="true"
                    dir={dir}
                    initial={{ opacity: 0, y: 16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.96 }}
                    transition={LUXURY_SPRING}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-4 start-4 end-4 sm:end-auto sm:w-88 z-30 rounded-xl border border-[#C5A939]/45 bg-[#141519]/92 backdrop-blur-lg p-4 shadow-2xl space-y-3 text-white"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-[11px] font-semibold text-[#DFC663]">
                          {activeHotspot.type === 'navigate'
                            ? copy.enterScene
                            : property.locationName[locale]}
                        </div>
                        <h3 className="text-sm font-semibold text-white">
                          {activeHotspot.label[locale]}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveHotspotId(null)}
                        aria-label={copy.closeInfo}
                        className="w-7 h-7 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs text-white/75 leading-relaxed">
                      {activeHotspot.summary[locale]}
                    </p>

                    {activeHotspot.metric && (
                      <div className="text-xs font-semibold tabular-nums text-[#DFC663] pt-1 border-t border-white/10">
                        {activeHotspot.metric[locale]}
                      </div>
                    )}

                    {activeHotspot.type === 'navigate' && activeHotspot.targetSceneId && (
                      <button
                        type="button"
                        onClick={() => navigateToScene(activeHotspot.targetSceneId!)}
                        className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold bg-[#C5A939] text-[#111215] hover:bg-[#D4B94C] transition-colors"
                      >
                        <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copy.enterScene}</span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Station Mini-Map Radar (Desktop Bottom-Right) */}
              <div
                data-tour-control="true"
                dir={dir}
                className="hidden sm:flex flex-col gap-1.5 absolute bottom-4 end-4 z-20 p-3 rounded-xl border border-white/15 bg-[#121317]/88 backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-4 text-[10px] font-medium text-white/65">
                  <span>{copy.radarLabel}</span>
                  <span className="font-mono-data text-[#DFC663] tabular-nums">
                    {Math.round(zoom * 100)}%
                  </span>
                </div>
                <svg
                  viewBox="0 0 150 135"
                  className="w-32 h-28 text-white/25"
                  role="img"
                  aria-label={copy.radarLabel}
                >
                  {/* Architectural Boundary Lines */}
                  <rect
                    x="14"
                    y="14"
                    width="122"
                    height="108"
                    rx="6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <line
                    x1="14"
                    y1="62"
                    x2="92"
                    y2="62"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1="84"
                    y1="14"
                    x2="84"
                    y2="122"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Connecting Tour Paths */}
                  <polyline
                    points={scenes.map((s) => `${s.radarPos.x},${s.radarPos.y}`).join(' ')}
                    fill="none"
                    stroke="rgba(197,169,57,0.45)"
                    strokeWidth="1.2"
                  />

                  {/* Live Field-of-View Radar Wedge */}
                  <g
                    transform={`translate(${currentScene.radarPos.x}, ${currentScene.radarPos.y}) rotate(${yaw - 90})`}
                  >
                    <path
                      d="M 0 0 L 28 -14 A 31 31 0 0 1 28 14 Z"
                      fill="rgba(197, 169, 57, 0.28)"
                      stroke="rgba(197, 169, 57, 0.7)"
                      strokeWidth="0.8"
                    />
                  </g>

                  {/* Interactive Scene Nodes */}
                  {scenes.map((sc) => {
                    const active = sc.id === currentScene.id;
                    return (
                      <g
                        key={sc.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigateToScene(sc.id);
                        }}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={sc.radarPos.x}
                          cy={sc.radarPos.y}
                          r={active ? 6.5 : 5}
                          fill={active ? '#C5A939' : '#252830'}
                          stroke={active ? '#FFFFFF' : 'rgba(255,255,255,0.5)'}
                          strokeWidth="1.5"
                        />
                        <text
                          x={sc.radarPos.x}
                          y={sc.radarPos.y + 3}
                          textAnchor="middle"
                          fontSize="7"
                          fontWeight="700"
                          fill={active ? '#111215' : '#FFFFFF'}
                        >
                          {sc.index + 1}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Bottom Controls & Scene Dock */}
            <div className="relative z-20 px-4 sm:px-6 py-3 border-t border-white/10 bg-[#131418]/95 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Scene Station Selector */}
              <div
                className="flex items-center gap-2 overflow-x-auto awzan-carousel-scroll pb-1 md:pb-0"
                role="tablist"
                aria-label={copy.scenesLabel}
              >
                {scenes.map((sc) => {
                  const isActive = sc.id === currentScene.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => navigateToScene(sc.id)}
                      className={`relative flex items-center gap-2.5 p-1.5 pe-3 rounded-lg border text-start shrink-0 transition-colors ${
                        isActive
                          ? 'border-[#C5A939] bg-[#C5A939]/12 text-white'
                          : 'border-white/12 bg-white/5 text-white/70 hover:text-white hover:border-white/30'
                      }`}
                    >
                      <div className="w-12 h-8 rounded overflow-hidden shrink-0 bg-black/40">
                        <img
                          src={sc.image}
                          alt={sc.title[locale]}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-xs font-medium whitespace-nowrap">
                        {sc.title[locale]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Camera & Viewport Controls */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setAutoRotate((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                    autoRotate
                      ? 'border-[#C5A939] bg-[#C5A939]/15 text-[#DFC663]'
                      : 'border-white/15 bg-white/5 text-white/80 hover:border-white/35'
                  }`}
                >
                  {autoRotate ? (
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{autoRotate ? copy.autoRotateOn : copy.autoRotateOff}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowHotspots((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                    showHotspots
                      ? 'border-white/20 bg-white/10 text-white'
                      : 'border-white/15 bg-white/5 text-white/65 hover:text-white'
                  }`}
                >
                  {showHotspots ? (
                    <Eye className="w-3.5 h-3.5 text-[#C5A939]" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {showHotspots ? copy.hideHotspots : copy.showHotspots}
                  </span>
                </button>

                <div className="inline-flex items-center rounded-md border border-white/15 bg-white/5 overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((prev) => Math.max(1.0, Number((prev - 0.15).toFixed(2))))
                    }
                    aria-label="Zoom out"
                    className="p-2 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((prev) => Math.min(1.75, Number((prev + 0.15).toFixed(2))))
                    }
                    aria-label="Zoom in"
                    className="p-2 text-white/80 hover:text-white hover:bg-white/10 transition-colors border-s border-white/15"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setYaw(currentScene.initialYaw);
                    setPitch(0);
                    setZoom(1.08);
                    setActiveHotspotId(null);
                  }}
                  aria-label={copy.resetView}
                  title={copy.resetView}
                  className="p-2 rounded-md border border-white/15 bg-white/5 text-white/80 hover:text-white hover:border-[#C5A939] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (stageRef.current?.requestFullscreen) {
                      stageRef.current.requestFullscreen().catch(() => {});
                    }
                  }}
                  aria-label="Fullscreen panorama"
                  className="hidden sm:inline-flex p-2 rounded-md border border-white/15 bg-white/5 text-white/80 hover:text-white hover:border-[#C5A939] transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
