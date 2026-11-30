import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, MapPin, Compass, User, Sparkles } from 'lucide-react';
import { NATIONS, NATION_MAP } from '../data/nations';
import { LANDMARKS } from '../data/landmarks';
import { CHARACTERS } from '../data/characters';
import { ELEMENT_META, normalizeTr } from '../utils/elements';
import type { Character, Landmark, Nation } from '../types';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectNation: (nation: Nation) => void;
  onSelectLandmark: (landmark: Landmark) => void;
  onSelectCharacter: (char: Character) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onSelectNation,
  onSelectLandmark,
  onSelectCharacter,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = normalizeTr(query.trim());
    if (!q) {
      return {
        nations: NATIONS,
        landmarks: LANDMARKS.filter((l) => l.kind === 'capital' || l.kind === 'realm').slice(0, 8),
        characters: CHARACTERS.slice(0, 8),
      };
    }
    return {
      nations: NATIONS.filter(
        (n) =>
          normalizeTr(n.name).includes(q) ||
          normalizeTr(n.subtitle).includes(q) ||
          normalizeTr(n.archonLabel).includes(q)
      ),
      landmarks: LANDMARKS.filter(
        (l) =>
          normalizeTr(l.nameTr).includes(q) ||
          normalizeTr(l.nameEn).includes(q) ||
          normalizeTr(l.areaTr).includes(q) ||
          normalizeTr(l.tagline).includes(q)
      ).slice(0, 12),
      characters: CHARACTERS.filter(
        (c) =>
          normalizeTr(c.name).includes(q) ||
          normalizeTr(c.title).includes(q) ||
          normalizeTr(c.native).includes(q)
      ).slice(0, 14),
    };
  }, [query]);

  if (!open) return null;

  const totalCount =
    results.nations.length + results.landmarks.length + results.characters.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-black/75 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#0a1019] border border-[#c8aa6e]/40 shadow-[0_24px_80px_rgba(0,0,0,0.9)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#c8aa6e]/20 bg-[#0d1522]">
          <Search className="w-5 h-5 text-[#c8aa6e] shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ulus, bölge, alt diyar veya karakter ara... (örn. Ejdersırtı, Enkanomiya, Flins, Snezhnograd)"
            className="flex-1 bg-transparent text-sm text-[#f0e6d2] placeholder-[#6b7a90] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="text-[#8e9aad] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[65vh] overflow-y-auto lore-scroll p-4 space-y-5">
          {totalCount === 0 && (
            <div className="py-10 text-center text-sm text-[#8e9aad]">
              “{query}” için sonuç bulunamadı.
            </div>
          )}

          {results.nations.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#c8aa6e] font-semibold mb-2">
                <Compass className="w-3.5 h-3.5" />
                Uluslar ({results.nations.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.nations.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      onSelectNation(n);
                      onClose();
                    }}
                    className="flex items-center gap-3 p-2.5 bg-[#0f1724] hover:bg-[#162234] border border-[#c8aa6e]/15 hover:border-[#c8aa6e]/50 transition-all text-left cursor-pointer"
                  >
                    <img src={n.emblem} alt={n.name} className="w-9 h-9 object-contain shrink-0" />
                    <div className="min-w-0">
                      <div className="font-display text-sm font-semibold text-[#f0e6d2] truncate">
                        {n.name}
                      </div>
                      <div className="text-[11px] text-[#8e9aad] truncate">{n.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.landmarks.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#c8aa6e] font-semibold mb-2">
                <MapPin className="w-3.5 h-3.5" />
                İkonik Bölgeler & Ayrı Diyarlar ({results.landmarks.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.landmarks.map((lm) => {
                  const nat = NATION_MAP[lm.nationId];
                  return (
                    <button
                      key={lm.id}
                      onClick={() => {
                        onSelectLandmark(lm);
                        onClose();
                      }}
                      className="flex items-center gap-3 p-2 bg-[#0f1724] hover:bg-[#162234] border border-[#c8aa6e]/15 hover:border-[#c8aa6e]/50 transition-all text-left cursor-pointer"
                    >
                      <img
                        src={lm.image}
                        alt={lm.nameTr}
                        className="w-12 h-10 object-cover shrink-0 border border-[#c8aa6e]/20"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#f0e6d2] truncate">
                            {lm.nameTr}
                          </span>
                          {lm.kind === 'realm' && (
                            <Sparkles className="w-3 h-3 text-[#38bdf8] shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-[#8e9aad] truncate">
                          {nat?.name} • {lm.areaTr}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {results.characters.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#c8aa6e] font-semibold mb-2">
                <User className="w-3.5 h-3.5" />
                Karakterler ({results.characters.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.characters.map((ch) => {
                  const el = ELEMENT_META[ch.element] ?? ELEMENT_META.None;
                  const nat = NATION_MAP[ch.nationId];
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        onSelectCharacter(ch);
                        onClose();
                      }}
                      className="flex items-center gap-3 p-2 bg-[#0f1724] hover:bg-[#162234] border border-[#c8aa6e]/15 hover:border-[#c8aa6e]/50 transition-all text-left cursor-pointer"
                    >
                      <img
                        src={ch.icon}
                        alt={ch.name}
                        className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#c8aa6e]/30 bg-[#101827]"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#f0e6d2] truncate">
                            {ch.name}
                          </span>
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: el.color }}
                          />
                        </div>
                        <div className="text-[11px] text-[#8e9aad] truncate">
                          {nat ? nat.name : 'Gezginler'} • {ch.native || ch.title}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
