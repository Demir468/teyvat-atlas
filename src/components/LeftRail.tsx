import React, { useState } from 'react';
import {
  Compass,
  Search,
  Plus,
  Minus,
  RotateCcw,
  Globe,
  Sparkles,
  X,
} from 'lucide-react';
import { NATIONS } from '../data/nations';
import { getCharactersByNation } from '../data/characters';
import type { Character, Nation } from '../types';
import { ELEMENT_META } from '../utils/elements';

interface LeftRailProps {
  selectedNation: Nation | null;
  zoom: number;
  onResetWorld: () => void;
  onOpenSearch: () => void;
  onSelectNation: (nation: Nation) => void;
  onZoomStep: (delta: number) => void;
  onOpenCharacter: (char: Character, siblings: Character[]) => void;
}

export const LeftRail: React.FC<LeftRailProps> = ({
  selectedNation,
  zoom,
  onResetWorld,
  onOpenSearch,
  onSelectNation,
  onZoomStep,
  onOpenCharacter,
}) => {
  const [nationsMenuOpen, setNationsMenuOpen] = useState(false);
  const [wanderersOpen, setWanderersOpen] = useState(false);

  const wanderers = getCharactersByNation('wanderers');

  return (
    <>
      {/* Left Runeterra-Style Minimal Vertical Rail */}
      <div className="fixed top-0 left-0 z-30 h-full w-14 flex flex-col items-center justify-between py-4 bg-[#070c14]/90 backdrop-blur-md border-r border-[#c8aa6e]/20">
        {/* Top Action Icons */}
        <div className="flex flex-col items-center gap-2.5">
          {/* Teyvat Crest / World Overview */}
          <button
            onClick={() => {
              setNationsMenuOpen(false);
              setWanderersOpen(false);
              onResetWorld();
            }}
            title="Teyvat Genel Haritası"
            className={`w-10 h-10 flex items-center justify-center border transition-all cursor-pointer ${
              !selectedNation
                ? 'bg-[#c8aa6e]/20 border-[#c8aa6e] text-[#f5d896] shadow-[0_0_16px_rgba(200,170,110,0.35)]'
                : 'bg-[#0c1421] border-[#c8aa6e]/30 text-[#c8aa6e] hover:bg-[#c8aa6e]/15 hover:text-white'
            }`}
          >
            <Compass className="w-5 h-5" />
          </button>

          <div className="w-7 h-px bg-[#c8aa6e]/20 my-0.5" />

          {/* Search */}
          <button
            onClick={onOpenSearch}
            title="Ara (Ctrl+K)"
            className="w-10 h-10 flex items-center justify-center bg-[#0c1421] border border-[#c8aa6e]/25 text-[#b7c3d4] hover:border-[#c8aa6e] hover:text-[#f0e6d2] transition-all cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Nations Quick Jump Drawer */}
          <button
            onClick={() => {
              setWanderersOpen(false);
              setNationsMenuOpen((v) => !v);
            }}
            title="Uluslar Listesi (Mondstadt → Snezhnaya)"
            className={`w-10 h-10 flex items-center justify-center border transition-all cursor-pointer ${
              nationsMenuOpen
                ? 'bg-[#c8aa6e]/20 border-[#c8aa6e] text-white'
                : 'bg-[#0c1421] border-[#c8aa6e]/25 text-[#b7c3d4] hover:border-[#c8aa6e] hover:text-[#f0e6d2]'
            }`}
          >
            <Globe className="w-4 h-4" />
          </button>

          {/* Wanderers / Gezginler */}
          <button
            onClick={() => {
              setNationsMenuOpen(false);
              setWanderersOpen((v) => !v);
            }}
            title="Gezginler & Diyarsızlar (Gezgin, Skirk, Aloy)"
            className={`w-10 h-10 flex items-center justify-center border transition-all cursor-pointer ${
              wanderersOpen
                ? 'bg-[#c8aa6e]/20 border-[#c8aa6e] text-white'
                : 'bg-[#0c1421] border-[#c8aa6e]/25 text-[#b7c3d4] hover:border-[#c8aa6e] hover:text-[#f0e6d2]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Zoom Controls */}
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[9px] font-mono text-[#8e9aad] tracking-tighter mb-0.5">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => onZoomStep(1.35)}
            title="Yakınlaştır"
            className="w-9 h-9 flex items-center justify-center bg-[#0c1421] border border-[#c8aa6e]/25 text-[#c8aa6e] hover:bg-[#152236] hover:text-white transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => onZoomStep(0.74)}
            title="Uzaklaştır"
            className="w-9 h-9 flex items-center justify-center bg-[#0c1421] border border-[#c8aa6e]/25 text-[#c8aa6e] hover:bg-[#152236] hover:text-white transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={onResetWorld}
            title="Haritayı Sıfırla"
            className="w-9 h-9 flex items-center justify-center bg-[#0c1421] border border-[#c8aa6e]/25 text-[#8e9aad] hover:text-[#f0e6d2] hover:border-[#c8aa6e]/60 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Top-Left Brand Badge (just right of the rail) */}
      <div className="pointer-events-none fixed top-4 left-[72px] z-20 hidden sm:flex items-center gap-3 px-3.5 py-2 bg-[#070c14]/82 backdrop-blur-md border border-[#c8aa6e]/25">
        <div>
          <div className="font-display text-sm font-bold tracking-[0.22em] uppercase text-[#f0e6d2]">
            TEYVAT ATLASI
          </div>
          <div className="text-[10px] tracking-[0.14em] uppercase text-[#c8aa6e]/85">
            Genshin Impact İnteraktif Evren Haritası
          </div>
        </div>
      </div>

      {/* Popout Drawer: Nations in Arrival Order */}
      {nationsMenuOpen && (
        <div className="fixed top-4 left-[68px] z-40 w-72 bg-[#090f18]/96 backdrop-blur-xl border border-[#c8aa6e]/40 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#c8aa6e]/20">
            <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
              Teyvat Ulusları
            </span>
            <button
              onClick={() => setNationsMenuOpen(false)}
              className="text-[#8e9aad] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-2 space-y-1 max-h-[75vh] overflow-y-auto lore-scroll">
            {NATIONS.map((nat, idx) => {
              const active = selectedNation?.id === nat.id;
              return (
                <button
                  key={nat.id}
                  onClick={() => {
                    onSelectNation(nat);
                    setNationsMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-left border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#c8aa6e]/15 border-[#c8aa6e]/60'
                      : 'bg-transparent border-transparent hover:bg-white/5 hover:border-[#c8aa6e]/25'
                  }`}
                >
                  <img src={nat.emblem} alt={nat.name} className="w-7 h-7 object-contain shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold uppercase tracking-wider text-[#f0e6d2]">
                        {nat.name}
                      </span>
                      <span className="text-[10px] text-[#7e8ca0]">0{idx + 1}</span>
                    </div>
                    <div className="text-[10px] truncate" style={{ color: nat.accentColor }}>
                      {nat.elementLabelTr} • {nat.idealLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Popout Drawer: Wanderers / Cross-Nation Characters */}
      {wanderersOpen && (
        <div className="fixed top-4 left-[68px] z-40 w-80 bg-[#090f18]/96 backdrop-blur-xl border border-[#c8aa6e]/40 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#c8aa6e]/20">
            <div>
              <div className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
                Gezginler & Diyarsızlar
              </div>
              <div className="text-[10px] text-[#8e9aad] mt-0.5">
                Yedi Ulus\'un ötesinden gelen karakterler
              </div>
            </div>
            <button
              onClick={() => setWanderersOpen(false)}
              className="text-[#8e9aad] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-2.5 space-y-2">
            {wanderers.map((ch) => {
              const el = ELEMENT_META[ch.element] ?? ELEMENT_META.None;
              return (
                <button
                  key={ch.id}
                  onClick={() => {
                    onOpenCharacter(ch, wanderers);
                    setWanderersOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-2 bg-[#0d1522] hover:bg-[#142033] border border-[#c8aa6e]/15 hover:border-[#c8aa6e]/50 transition-all text-left cursor-pointer"
                >
                  <img
                    src={ch.icon}
                    alt={ch.name}
                    className="w-11 h-11 rounded-full object-cover border border-[#c8aa6e]/40 bg-[#101827] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-xs font-bold text-[#f0e6d2] truncate">
                        {ch.name}
                      </span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: el.color }}
                      />
                    </div>
                    <div className="text-[11px] text-[#c8aa6e] truncate">
                      {ch.native && ch.native !== '-' ? ch.native : ch.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
