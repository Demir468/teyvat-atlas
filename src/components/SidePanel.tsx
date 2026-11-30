import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  Star,
  BookOpen,
  Users,
  Layers,
  ArrowLeft,
  Compass,
} from 'lucide-react';
import type { Character, Landmark, Nation } from '../types';
import { NATIONS } from '../data/nations';
import { getLandmarksByNation } from '../data/landmarks';
import { getCharactersByNation } from '../data/characters';
import { ELEMENT_META } from '../utils/elements';

interface SidePanelProps {
  nation: Nation | null;
  landmark: Landmark | null;
  open: boolean;
  onToggleOpen: () => void;
  onSelectNation: (nation: Nation) => void;
  onSelectLandmark: (landmark: Landmark) => void;
  onClearLandmark: () => void;
  onClearAll: () => void;
  onOpenCharacter: (char: Character, siblings: Character[]) => void;
}

type NationTab = 'landmarks' | 'atlas' | 'characters';

export const SidePanel: React.FC<SidePanelProps> = ({
  nation,
  landmark,
  open,
  onToggleOpen,
  onSelectNation,
  onSelectLandmark,
  onClearLandmark,
  onClearAll,
  onOpenCharacter,
}) => {
  const [activeTab, setActiveTab] = useState<NationTab>('landmarks');
  const [showAllChars, setShowAllChars] = useState(false);
  const nationScrollRef = useRef<HTMLDivElement>(null);
  const landmarkScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveTab('landmarks');
    setShowAllChars(false);
    nationScrollRef.current?.scrollTo({ top: 0 });
  }, [nation?.id]);

  useEffect(() => {
    landmarkScrollRef.current?.scrollTo({ top: 0 });
  }, [landmark?.id]);

  if (!nation) return null;

  const nationChars = getCharactersByNation(nation.id);
  const nationLandmarks = getLandmarksByNation(nation.id);
  const surfaceLandmarks = nationLandmarks.filter((l) => l.kind !== 'realm');
  const realmLandmarks = nationLandmarks.filter((l) => l.kind === 'realm');

  const nationIdx = NATIONS.findIndex((n) => n.id === nation.id);
  const prevNation = NATIONS[(nationIdx - 1 + NATIONS.length) % NATIONS.length];
  const nextNation = NATIONS[(nationIdx + 1) % NATIONS.length];

  const MAX_STRIP = 11;
  const visibleStripChars = showAllChars ? nationChars : nationChars.slice(0, MAX_STRIP);
  const overflowCount = Math.max(0, nationChars.length - MAX_STRIP);

  return (
    <aside
      className={`fixed top-0 right-0 z-30 h-full w-full sm:w-[420px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        open ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Runeterra Diamond Collapse / Expand Tab on Left Border */}
      <button
        onClick={onToggleOpen}
        aria-label={open ? 'Paneli gizle' : 'Paneli aç'}
        className="hidden sm:flex absolute top-7 -left-4 z-40 w-8 h-8 rotate-45 items-center justify-center bg-[#0c1420] border border-[#c8aa6e]/60 text-[#c8aa6e] hover:bg-[#162336] hover:text-white shadow-[0_4px_16px_rgba(0,0,0,0.8)] transition-colors cursor-pointer"
      >
        <span className="-rotate-45">
          {open ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </span>
      </button>

      {/* Main Obsidian Drawer Container */}
      <div className="w-full h-full flex flex-col bg-[#090f18]/96 backdrop-blur-xl border-l border-[#c8aa6e]/28 shadow-[-20px_0_60px_rgba(0,0,0,0.8)]">
        {/* ============================================================
            MODE A: LANDMARK / SEPARATE REALM DETAIL VIEW
           ============================================================ */}
        {landmark ? (
          <div className="flex-1 min-h-0 flex flex-col">
            {/* Landmark Hero Image */}
            <div className="relative h-56 shrink-0 overflow-hidden border-b border-[#c8aa6e]/25">
              <img
                src={landmark.image}
                alt={landmark.nameTr}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090f18] via-[#090f18]/35 to-black/40" />

              {/* Back to Nation button */}
              <button
                onClick={onClearLandmark}
                className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 bg-[#090f18]/85 hover:bg-[#132032] border border-[#c8aa6e]/40 text-xs font-medium text-[#f0e6d2] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#c8aa6e]" />
                <span>{nation.name}</span>
              </button>

              {/* Kind Badge */}
              <div className="absolute top-4 right-4">
                {landmark.kind === 'capital' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#c8aa6e]/20 border border-[#c8aa6e]/60 text-[10px] font-bold uppercase tracking-widest text-[#f5d896]">
                    <Star className="w-3 h-3 fill-current" />
                    Başkent
                  </span>
                ) : landmark.kind === 'realm' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#082238]/90 border border-[#38bdf8]/60 text-[10px] font-bold uppercase tracking-widest text-[#7dd3fc]">
                    <Sparkles className="w-3 h-3" />
                    {landmark.realmLabel || 'Ayrı Diyar'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#090f18]/80 border border-[#c8aa6e]/40 text-[10px] font-bold uppercase tracking-widest text-[#c8aa6e]">
                    <MapPin className="w-3 h-3" />
                    İkonik Bölge
                  </span>
                )}
              </div>

              {/* Title overlay */}
              <div className="absolute bottom-3 left-5 right-5">
                <div className="text-[10px] uppercase tracking-[0.22em] text-[#c8aa6e] font-semibold">
                  {nation.name} • {landmark.areaTr}
                </div>
                <h2 className="font-display text-2xl font-bold text-[#f0e6d2] tracking-wide mt-0.5">
                  {landmark.nameTr}
                </h2>
                {landmark.nameEn !== landmark.nameTr && (
                  <div className="text-[11px] text-[#96a4b8] mt-0.5">{landmark.nameEn}</div>
                )}
              </div>
            </div>

            {/* Landmark Lore Body */}
            <div ref={landmarkScrollRef} className="flex-1 overflow-y-auto lore-scroll p-5 space-y-5">
              <p className="text-sm font-medium text-[#e4cfa3] italic leading-relaxed border-l-2 border-[#c8aa6e]/60 pl-3.5">
                {landmark.tagline}
              </p>

              <p className="text-sm text-[#cfd7e3] leading-7">{landmark.description}</p>

              {/* Subareas list if available */}
              {landmark.subareas && landmark.subareas.length > 0 && (
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#c8aa6e] font-semibold mb-2.5">
                    Öne Çıkan Alt Bölgeler & Noktalar
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {landmark.subareas.map((sa) => (
                      <span
                        key={sa}
                        className="px-2.5 py-1 text-xs bg-[#0f1826] border border-[#c8aa6e]/25 text-[#dfe6f0]"
                      >
                        {sa}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="gold-divider" />

              {/* Other Landmarks in Same Nation */}
              <div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-[#c8aa6e] font-semibold mb-3">
                  {nation.name} — Diğer İkonik Bölgeler
                </div>
                <div className="space-y-2">
                  {nationLandmarks
                    .filter((l) => l.id !== landmark.id)
                    .map((other) => (
                      <button
                        key={other.id}
                        onClick={() => onSelectLandmark(other)}
                        className="w-full flex items-center gap-3 p-2 bg-[#0d1522] hover:bg-[#142033] border border-[#c8aa6e]/15 hover:border-[#c8aa6e]/45 transition-all text-left cursor-pointer"
                      >
                        <img
                          src={other.image}
                          alt={other.nameTr}
                          className="w-16 h-11 object-cover shrink-0 border border-[#c8aa6e]/20"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-[#f0e6d2] truncate">
                              {other.nameTr}
                            </span>
                            {other.kind === 'realm' && (
                              <Sparkles className="w-3 h-3 text-[#38bdf8] shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] text-[#8e9aad] truncate">{other.areaTr}</div>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================
             MODE B: NATION OVERVIEW VIEW (Runeterra Noxus/Zaun Layout)
             ============================================================ */
          <div ref={nationScrollRef} className="flex-1 min-h-0 overflow-y-auto lore-scroll">
            {/* Nation Hero Banner + Emblem + Title */}
            <div className="relative h-52 overflow-hidden border-b border-[#c8aa6e]/20">
              <img
                src={nation.banner}
                alt={nation.name}
                className="w-full h-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090f18] via-[#090f18]/50 to-[#090f18]/30" />

              {/* Mobile close button */}
              <button
                onClick={onClearAll}
                className="sm:hidden absolute top-3 right-3 px-2.5 py-1 bg-[#090f18]/85 border border-[#c8aa6e]/40 text-xs text-[#c8aa6e]"
              >
                Harita
              </button>

              <div className="absolute bottom-4 left-5 right-5 flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center bg-[#090f18]/90 border-2 shadow-xl"
                  style={{
                    borderColor: nation.accentColor,
                    boxShadow: `0 0 22px ${nation.glowColor}`,
                  }}
                >
                  <img
                    src={nation.emblem}
                    alt={nation.name}
                    className="w-9 h-9 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.14em] uppercase text-[#f0e6d2] leading-none">
                    {nation.name}
                  </h1>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#c8aa6e] mt-1.5 leading-snug">
                    {nation.subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Character Portraits Strip (Exact Runeterra Noxus Style!) */}
            <div className="px-5 py-4 border-b border-[#c8aa6e]/15 bg-[#0b121e]/70">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#9aa7ba] font-semibold">
                  Ulusun Karakterleri ({nationChars.length})
                </span>
                <button
                  onClick={() => setActiveTab('characters')}
                  className="text-[11px] text-[#c8aa6e] hover:text-white transition-colors cursor-pointer"
                >
                  Tümünü Gör →
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {visibleStripChars.map((ch) => {
                  const el = ELEMENT_META[ch.element] ?? ELEMENT_META.None;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => onOpenCharacter(ch, nationChars)}
                      title={`${ch.name}${ch.title ? ` — ${ch.title}` : ''}`}
                      className="group relative w-11 h-11 overflow-hidden border transition-all duration-200 hover:scale-110 hover:z-10 cursor-pointer bg-[#101827]"
                      style={{
                        borderColor:
                          ch.rank === 5
                            ? 'rgba(229, 189, 108, 0.55)'
                            : 'rgba(167, 139, 250, 0.45)',
                      }}
                    >
                      <img
                        src={ch.icon}
                        alt={ch.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span
                        className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full ring-1 ring-black/80"
                        style={{ backgroundColor: el.color }}
                      />
                    </button>
                  );
                })}
                {!showAllChars && overflowCount > 0 && (
                  <button
                    onClick={() => setShowAllChars(true)}
                    className="w-11 h-11 flex items-center justify-center bg-[#121c2d] hover:bg-[#1b2940] border border-[#c8aa6e]/40 text-xs font-bold text-[#c8aa6e] transition-colors cursor-pointer"
                    title="Diğer karakterleri göster"
                  >
                    +{overflowCount}
                  </button>
                )}
              </div>
            </div>

            {/* 2x2 Metadata Grid (Exact Runeterra 4-Block Layout!) */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 px-5 py-4 border-b border-[#c8aa6e]/15">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#7e8ca0]">
                  Hükümdar / Lider
                </div>
                <div className="text-xs font-bold text-[#f0e6d2] mt-0.5 leading-snug">
                  {nation.archonLabel}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#7e8ca0]">
                  Element & İdeal
                </div>
                <div
                  className="text-xs font-bold mt-0.5 leading-snug"
                  style={{ color: nation.accentColor }}
                >
                  {nation.elementLabelTr} • {nation.idealLabel}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#7e8ca0]">
                  Yönetim Merkezi
                </div>
                <div className="text-xs font-bold text-[#f0e6d2] mt-0.5 leading-snug">
                  {nation.governmentLabel}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#7e8ca0]">
                  Başkent / Ana Yerleşim
                </div>
                <div className="text-xs font-bold text-[#f0e6d2] mt-0.5 leading-snug">
                  {nation.capitalLabel}
                </div>
              </div>
            </div>

            {/* Nation Lore Text */}
            <div className="px-5 py-4 space-y-3 border-b border-[#c8aa6e]/15">
              {nation.lore.map((para, i) => (
                <p key={i} className="text-[13px] text-[#c7d1df] leading-6">
                  {para}
                </p>
              ))}
              <div className="pt-1 text-[11px] text-[#96a4b8]">
                <span className="text-[#c8aa6e] font-semibold uppercase tracking-wider">
                  Festivaller:{' '}
                </span>
                {nation.festivalLabel}
              </div>
            </div>

            {/* Section Tabs: İkonik Bölgeler | Bölge Atlası | Karakterler */}
            <div className="sticky top-0 z-10 grid grid-cols-3 bg-[#090f18]/98 border-b border-[#c8aa6e]/20">
              <button
                onClick={() => setActiveTab('landmarks')}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'landmarks'
                    ? 'border-[#c8aa6e] text-[#f0e6d2] bg-[#c8aa6e]/8'
                    : 'border-transparent text-[#8594aa] hover:text-[#d5dce6]'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                Bölgeler
              </button>
              <button
                onClick={() => setActiveTab('characters')}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'characters'
                    ? 'border-[#c8aa6e] text-[#f0e6d2] bg-[#c8aa6e]/8'
                    : 'border-transparent text-[#8594aa] hover:text-[#d5dce6]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Karakterler
              </button>
              <button
                onClick={() => setActiveTab('atlas')}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'atlas'
                    ? 'border-[#c8aa6e] text-[#f0e6d2] bg-[#c8aa6e]/8'
                    : 'border-transparent text-[#8594aa] hover:text-[#d5dce6]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Atlas
              </button>
            </div>

            {/* Tab Contents */}
            <div className="p-5">
              {activeTab === 'landmarks' && (
                <div className="space-y-4">
                  {/* Separate Underground / Upper Realm Special Cards */}
                  {realmLandmarks.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#7dd3fc] font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        Alt & Üst Diyarlar (Özel İnceleme)
                      </div>
                      {realmLandmarks.map((lm) => (
                        <button
                          key={lm.id}
                          onClick={() => onSelectLandmark(lm)}
                          className="group relative w-full h-24 overflow-hidden border border-[#38bdf8]/45 hover:border-[#7dd3fc] text-left transition-all cursor-pointer"
                        >
                          <img
                            src={lm.image}
                            alt={lm.nameTr}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-r from-[#061322]/95 via-[#061322]/70 to-transparent" />
                          <div className="absolute inset-0 p-3.5 flex flex-col justify-center max-w-[78%]">
                            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#7dd3fc]">
                              {lm.realmLabel || 'AYRI DİYAR'}
                            </span>
                            <span className="font-display text-sm font-bold text-white tracking-wider uppercase mt-0.5">
                              {lm.nameTr}
                            </span>
                            <span className="text-[11px] text-[#b4c8df] line-clamp-1 mt-0.5">
                              {lm.tagline}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* "[NATION] KAPSAMINDA" Iconic Region Cards (Exact Runeterra Card Look!) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#c8aa6e] font-semibold">
                      <BookOpen className="w-3.5 h-3.5" />
                      {nation.name} Kapsamında ({surfaceLandmarks.length})
                    </div>
                    {surfaceLandmarks.map((lm) => (
                      <button
                        key={lm.id}
                        onClick={() => onSelectLandmark(lm)}
                        className="group relative w-full h-24 overflow-hidden border border-[#c8aa6e]/25 hover:border-[#c8aa6e]/75 text-left transition-all cursor-pointer"
                      >
                        <img
                          src={lm.image}
                          alt={lm.nameTr}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#080e17]/95 via-[#080e17]/70 to-transparent" />
                        <div className="absolute inset-0 p-3.5 flex flex-col justify-center max-w-[78%]">
                          <div className="flex items-center gap-1.5">
                            {lm.kind === 'capital' && (
                              <Star className="w-3 h-3 text-[#f0c46c] fill-current shrink-0" />
                            )}
                            <span className="font-display text-sm font-bold text-[#f0e6d2] tracking-wider uppercase truncate">
                              {lm.nameTr}
                            </span>
                          </div>
                          <span className="text-[10px] uppercase tracking-wider text-[#c8aa6e] mt-0.5">
                            {lm.areaTr}
                          </span>
                          <span className="text-[11px] text-[#adb8c8] line-clamp-1 mt-0.5">
                            {lm.tagline}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'characters' && (
                <div className="space-y-2">
                  {nationChars.map((ch) => {
                    const el = ELEMENT_META[ch.element] ?? ELEMENT_META.None;
                    return (
                      <button
                        key={ch.id}
                        onClick={() => onOpenCharacter(ch, nationChars)}
                        className="w-full flex items-center gap-3 p-2.5 bg-[#0d1522] hover:bg-[#142033] border border-[#c8aa6e]/15 hover:border-[#c8aa6e]/50 transition-all text-left cursor-pointer"
                      >
                        <div
                          className="w-12 h-12 rounded-full p-[2px] shrink-0"
                          style={{
                            background:
                              ch.rank === 5
                                ? 'linear-gradient(135deg, #f5d08a, #b88332)'
                                : 'linear-gradient(135deg, #c4b5fd, #7c3aed)',
                          }}
                        >
                          <img
                            src={ch.icon}
                            alt={ch.name}
                            loading="lazy"
                            className="w-full h-full rounded-full object-cover bg-[#101827]"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-sm font-bold text-[#f0e6d2] truncate">
                              {ch.name}
                            </span>
                            <span
                              className="text-[10px] font-semibold px-1.5 py-0.5 rounded-xs"
                              style={{ color: el.color, backgroundColor: el.bg }}
                            >
                              {el.labelTr}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#c8aa6e] truncate">
                            {ch.title || ch.native}
                          </div>
                          <div className="text-[11px] text-[#8d9cb0] line-clamp-1 mt-0.5">
                            {ch.detail}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeTab === 'atlas' && (
                <div className="space-y-3.5">
                  <p className="text-xs text-[#96a4b8] leading-relaxed">
                    {nation.name} sınırları içindeki tüm resmi oyun içi bölgeler ve alt yerleşimler:
                  </p>
                  {nation.areasList.map((area) => (
                    <div
                      key={area.areaEn}
                      className="p-3 bg-[#0d1522] border border-[#c8aa6e]/18"
                    >
                      <div className="font-display text-xs font-bold uppercase tracking-wider text-[#f0e6d2]">
                        {area.areaTr}
                      </div>
                      <div className="text-[10px] text-[#7e8ca0] mb-2">{area.areaEn}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {area.subareas.map((sa) => (
                          <span
                            key={sa}
                            className="px-2 py-0.5 text-[11px] bg-[#080e17] border border-[#c8aa6e]/20 text-[#cfd7e3]"
                          >
                            {sa}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bottom Sticky Bar (Just like LoL's "< PILTOVER VE ZAUN" footer!) */}
        <div className="shrink-0 flex items-center justify-between px-4 py-3 border-t border-[#c8aa6e]/25 bg-[#060b12]">
          <button
            onClick={() => onSelectNation(prevNation)}
            title={prevNation.name}
            className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#98a6b9] hover:text-[#f0e6d2] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-[#c8aa6e]" />
            <span className="truncate max-w-[92px]">{prevNation.name}</span>
          </button>

          <button
            onClick={onClearAll}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#101927] hover:bg-[#19273c] border border-[#c8aa6e]/35 text-[11px] font-semibold uppercase tracking-widest text-[#f0e6d2] transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-[#c8aa6e]" />
            <span>Teyvat</span>
          </button>

          <button
            onClick={() => onSelectNation(nextNation)}
            title={nextNation.name}
            className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#98a6b9] hover:text-[#f0e6d2] transition-colors cursor-pointer"
          >
            <span className="truncate max-w-[92px]">{nextNation.name}</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#c8aa6e]" />
          </button>
        </div>
      </div>
    </aside>
  );
};
