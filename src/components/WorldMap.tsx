import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Star, Sparkles } from 'lucide-react';
import type { Landmark, Nation } from '../types';
import { NATIONS } from '../data/nations';
import { LANDMARKS } from '../data/landmarks';

export const MAP_W = 4400;
export const MAP_H = 3800;

interface WorldMapProps {
  selectedNation: Nation | null;
  selectedLandmark: Landmark | null;
  panelOpen: boolean;
  cameraRequest: {
    x: number;
    y: number;
    zoom: number;
    seq: number;
  } | null;
  onSelectNation: (nation: Nation) => void;
  onSelectLandmark: (landmark: Landmark) => void;
  onBackgroundClick: () => void;
  onZoomChange?: (zoom: number) => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  selectedNation,
  selectedLandmark,
  panelOpen,
  cameraRequest,
  onSelectNation,
  onSelectLandmark,
  onBackgroundClick,
  onZoomChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ w: window.innerWidth, h: window.innerHeight });

  // Compute baseScale so zoom=1 fits the whole world map cleanly on screen
  const baseScale = Math.min(viewport.w / MAP_W, viewport.h / MAP_H) * 0.98;

  const [cam, setCam] = useState(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const bs = Math.min(w / MAP_W, h / MAP_H) * 0.98;
    return {
      zoom: 1.04,
      tx: (w - MAP_W * bs * 1.04) / 2,
      ty: (h - MAP_H * bs * 1.04) / 2,
    };
  });
  const [animateCam, setAnimateCam] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hoveredLandmarkId, setHoveredLandmarkId] = useState<string | null>(null);
  const [hoveredNationId, setHoveredNationId] = useState<string | null>(null);

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origTx: 0,
    origTy: 0,
  });

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setViewport({ w, h });
      if (!selectedNation) {
        const bs = Math.min(w / MAP_W, h / MAP_H) * 0.96;
        setCam({
          zoom: 1.0,
          tx: (w - MAP_W * bs) / 2,
          ty: (h - MAP_H * bs) / 2,
        });
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [selectedNation]);

  const clampCam = useCallback(
    (tx: number, ty: number, zoom: number) => {
      const z = Math.min(Math.max(zoom, 0.85), 6.2);
      const scale = baseScale * z;
      const mapPxW = MAP_W * scale;
      const mapPxH = MAP_H * scale;
      const marginX = viewport.w * 0.35;
      const marginY = viewport.h * 0.35;
      const minTx = viewport.w - mapPxW - marginX;
      const maxTx = marginX;
      const minTy = viewport.h - mapPxH - marginY;
      const maxTy = marginY;
      return {
        zoom: z,
        tx: Math.min(Math.max(tx, minTx), maxTx),
        ty: Math.min(Math.max(ty, minTy), maxTy),
      };
    },
    [baseScale, viewport.w, viewport.h]
  );

  // Fly smoothly to requested coordinates when cameraRequest changes
  useEffect(() => {
    if (!cameraRequest) return;
    const { x, y, zoom } = cameraRequest;
    const z = Math.min(Math.max(zoom, 0.85), 6.2);
    const scale = baseScale * z;
    // Offset horizontal center when desktop side panel (420px) is visible
    const isDesktop = viewport.w >= 768;
    const panelOffset = panelOpen && isDesktop ? 210 : 0;
    const targetCenterX = viewport.w / 2 - panelOffset;
    const targetCenterY = viewport.h / 2;
    const mapX = (x / 100) * MAP_W;
    const mapY = (y / 100) * MAP_H;
    const nextTx = targetCenterX - mapX * scale;
    const nextTy = targetCenterY - mapY * scale;

    setAnimateCam(true);
    setCam(clampCam(nextTx, nextTy, z));
  }, [cameraRequest, baseScale, viewport.w, viewport.h, panelOpen, clampCam]);

  useEffect(() => {
    onZoomChange?.(cam.zoom);
  }, [cam.zoom, onZoomChange]);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      setAnimateCam(false);
      setCam((prev) => {
        const factor = e.deltaY < 0 ? 1.18 : 0.85;
        const nextZoom = Math.min(Math.max(prev.zoom * factor, 0.85), 6.2);
        const ratio = nextZoom / prev.zoom;
        const nextTx = mx - (mx - prev.tx) * ratio;
        const nextTy = my - (my - prev.ty) * ratio;
        return clampCam(nextTx, nextTy, nextZoom);
      });
    },
    [clampCam]
  );

  const handlePointerDown = (e: React.PointerEvent) => {
    // Only primary mouse button or touch
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    // Ignore if clicking a pin button
    if ((e.target as HTMLElement).closest('button[data-map-pin="true"]')) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setAnimateCam(false);
    setDragging(true);
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origTx: cam.tx,
      origTy: cam.ty,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setCam((prev) =>
      clampCam(dragRef.current.origTx + dx, dragRef.current.origTy + dy, prev.zoom)
    );
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (!dragRef.current.moved && selectedNation) {
      // Clicking bare ocean/map while not on a pin keeps nation or could deselect landmark
      if (selectedLandmark) {
        onBackgroundClick();
      }
    }
  };

  const actualScale = baseScale * cam.zoom;
  const invScale = 1 / actualScale;

  // Show landmarks for the selected nation, OR for all nations when zoomed in past 2.2x
  const showLandmarksForNation = (nationId: string) => {
    if (selectedNation?.id === nationId) return true;
    if (!selectedNation && cam.zoom >= 2.35) return true;
    return false;
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`relative w-full h-full overflow-hidden bg-[#060b12] touch-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Transformed Map World Layer */}
      <div
        style={{
          width: MAP_W,
          height: MAP_H,
          transformOrigin: '0 0',
          transform: `translate3d(${cam.tx}px, ${cam.ty}px, 0) scale(${actualScale})`,
          transition: animateCam
            ? 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'none',
          willChange: 'transform',
        }}
        className="relative select-none"
      >
        {/* High-res Runeterra-ocean Teyvat World Image */}
        <img
          src="map/teyvat-world.webp"
          alt="Teyvat Haritası"
          draggable={false}
          className="w-full h-full block pointer-events-none select-none"
        />

        {/* NATION EMBLEM PINS (Overview & Faded Neighbor Pins) */}
        {NATIONS.map((nation) => {
          const isSelected = selectedNation?.id === nation.id;
          const isOtherSelected = selectedNation !== null && !isSelected;
          const isHovered = hoveredNationId === nation.id;
          // Hide the selected nation's giant overview emblem once zoomed in so its landmarks shine cleanly!
          const hideOverviewPin = isSelected && cam.zoom >= 1.9;

          return (
            <div
              key={nation.id}
              style={{
                left: `${nation.pinX}%`,
                top: `${nation.pinY}%`,
                transform: `translate(-50%, -50%) scale(${invScale})`,
              }}
              className={`absolute z-20 transition-opacity duration-300 ${
                hideOverviewPin
                  ? 'opacity-0 pointer-events-none'
                  : isOtherSelected
                  ? 'opacity-55 hover:opacity-100'
                  : 'opacity-100'
              }`}
            >
              <button
                data-map-pin="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectNation(nation);
                }}
                onMouseEnter={() => setHoveredNationId(nation.id)}
                onMouseLeave={() => setHoveredNationId(null)}
                className="group flex flex-col items-center cursor-pointer focus:outline-none"
              >
                {/* Glowing Circular Medallion — faithful to LoL Runeterra Map */}
                <div className="relative flex items-center justify-center">
                  {/* Hover/ambient pulse ring */}
                  <span
                    className={`absolute inset-0 rounded-full transition-opacity duration-300 ${
                      isHovered ? 'animate-pulse-ring opacity-100' : 'opacity-0'
                    }`}
                    style={{
                      boxShadow: `0 0 0 2px ${nation.accentColor}, 0 0 22px ${nation.glowColor}`,
                    }}
                  />
                  <div
                    className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-[#09111d]/92 border-2 transition-all duration-300 group-hover:scale-110 shadow-[0_6px_24px_rgba(0,0,0,0.85)]"
                    style={{
                      borderColor: isHovered ? nation.accentColor : 'rgba(200, 170, 110, 0.72)',
                      boxShadow: isHovered
                        ? `0 0 24px ${nation.glowColor}, inset 0 0 14px ${nation.glowColor}`
                        : '0 6px 24px rgba(0,0,0,0.85), inset 0 0 10px rgba(200,170,110,0.18)',
                    }}
                  >
                    <img
                      src={nation.emblem}
                      alt={nation.name}
                      draggable={false}
                      className="w-8 h-8 sm:w-9 sm:h-9 object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.35)]"
                    />
                  </div>
                </div>

                {/* Nation Title Label */}
                <span
                  className="mt-1.5 font-display text-[13px] sm:text-[15px] font-bold tracking-[0.22em] uppercase whitespace-nowrap map-label-shadow transition-colors duration-200"
                  style={{
                    color: isHovered ? '#ffffff' : '#f0e6d2',
                  }}
                >
                  {nation.name}
                </span>

                {/* Subtle subtitle on hover in overview */}
                {!selectedNation && (
                  <span
                    className={`mt-0.5 text-[10px] tracking-wide whitespace-nowrap px-2 py-0.5 rounded-sm bg-[#060b12]/80 border border-[#c8aa6e]/30 text-[#c8aa6e] transition-all duration-200 ${
                      isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1 pointer-events-none'
                    }`}
                  >
                    {nation.subtitle}
                  </span>
                )}
              </button>
            </div>
          );
        })}

        {/* ICONIC LANDMARK & SEPARATE REALM PINS (Appear on Nation Zoom!) */}
        {LANDMARKS.map((lm) => {
          const visible = showLandmarksForNation(lm.nationId);
          if (!visible) return null;

          const isSelected = selectedLandmark?.id === lm.id;
          const isHovered = hoveredLandmarkId === lm.id;
          const isCapital = lm.kind === 'capital';
          const isRealm = lm.kind === 'realm';

          return (
            <div
              key={lm.id}
              style={{
                left: `${lm.x}%`,
                top: `${lm.y}%`,
                transform: `translate(-50%, -50%) scale(${invScale})`,
              }}
              className={`absolute transition-all duration-300 ${
                isSelected || isHovered ? 'z-40' : isCapital ? 'z-30' : 'z-25'
              }`}
            >
              <button
                data-map-pin="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLandmark(lm);
                }}
                onMouseEnter={() => setHoveredLandmarkId(lm.id)}
                onMouseLeave={() => setHoveredLandmarkId(null)}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
              >
                {/* Hover mini-card tooltip above pin */}
                {isHovered && !isSelected && (
                  <div className="pointer-events-none absolute bottom-full mb-2.5 w-48 bg-[#09101a]/95 border border-[#c8aa6e]/50 shadow-[0_12px_32px_rgba(0,0,0,0.9)] overflow-hidden text-left">
                    <img
                      src={lm.image}
                      alt={lm.nameTr}
                      className="w-full h-20 object-cover"
                    />
                    <div className="p-2">
                      <div className="text-[11px] font-semibold text-[#f0e6d2] leading-snug">
                        {lm.nameTr}
                      </div>
                      <div className="text-[10px] text-[#98a6b9] line-clamp-2 mt-0.5 leading-tight">
                        {lm.tagline}
                      </div>
                    </div>
                  </div>
                )}

                {/* Pin Icon based on Kind */}
                {isCapital ? (
                  <div
                    className={`relative w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${
                      isSelected
                        ? 'scale-120 bg-[#c8aa6e] border-[#fff7e0] text-[#090f18] shadow-[0_0_24px_rgba(200,170,110,0.9)]'
                        : 'bg-[#0a121e]/92 border-[#e3c687] text-[#f0e6d2] group-hover:scale-115 shadow-[0_4px_16px_rgba(0,0,0,0.9)]'
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                ) : isRealm ? (
                  <div
                    className={`relative w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${
                      isSelected
                        ? 'scale-120 bg-[#38bdf8] border-white text-[#060b12] shadow-[0_0_28px_rgba(56,189,248,0.95)]'
                        : 'bg-[#071829]/92 border-[#38bdf8] text-[#7dd3fc] group-hover:scale-115 shadow-[0_0_18px_rgba(56,189,248,0.55)]'
                    }`}
                  >
                    <span className="absolute inset-[-5px] rounded-full border border-dashed border-[#38bdf8]/60 animate-slow-spin" />
                    <Sparkles className="w-4 h-4" />
                  </div>
                ) : (
                  <div
                    className={`w-4 h-4 rotate-45 border-2 transition-all duration-200 ${
                      isSelected
                        ? 'scale-135 bg-[#f0e6d2] border-[#c8aa6e] shadow-[0_0_18px_rgba(240,230,210,0.95)]'
                        : 'bg-[#0d1624]/92 border-[#c8aa6e] group-hover:bg-[#c8aa6e] group-hover:scale-125 shadow-[0_2px_10px_rgba(0,0,0,0.9)]'
                    }`}
                  />
                )}

                {/* Pin Label */}
                <div className="mt-1 flex flex-col items-center">
                  {isRealm && (
                    <span className="text-[8px] font-bold tracking-[0.18em] uppercase px-1.5 py-[1px] rounded-xs bg-[#071a2b]/90 border border-[#38bdf8]/50 text-[#7dd3fc] mb-0.5 whitespace-nowrap">
                      {lm.realmLabel?.split('/')[0]?.trim() || 'AYRI DİYAR'}
                    </span>
                  )}
                  <span
                    className={`font-display uppercase whitespace-nowrap map-label-shadow transition-colors ${
                      isCapital
                        ? 'text-[12px] font-bold tracking-[0.16em] text-[#fff6df]'
                        : isRealm
                        ? 'text-[11px] font-bold tracking-[0.13em] text-[#bae6fd]'
                        : isSelected || isHovered
                        ? 'text-[11px] font-bold tracking-[0.12em] text-white'
                        : 'text-[10px] font-semibold tracking-[0.11em] text-[#e8dec7]/95'
                    }`}
                  >
                    {lm.nameTr}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Atmospheric Runeterra Edge Mist Vignette (pointer-events-none) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 130px rgba(4, 8, 14, 0.85)',
        }}
      />

      {/* Subtle Bottom-Center Overview Hint */}
      {!selectedNation && (
        <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 bg-[#090f18]/80 backdrop-blur-md border border-[#c8aa6e]/25 text-[11px] tracking-[0.16em] uppercase text-[#c8aa6e]/90 whitespace-nowrap">
          Keşfetmek için bir ulusa tıklayın • Yakınlaştırmak için kaydırın
        </div>
      )}
    </div>
  );
};
