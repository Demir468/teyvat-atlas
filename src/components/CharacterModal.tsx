import React, { useEffect, useState } from 'react';
import { X, Star, Sparkles, BookOpen, ChevronLeft, ChevronRight, Shield, Swords, Calendar } from 'lucide-react';
import type { Character } from '../types';
import { ELEMENT_META, formatBirthdayTr } from '../utils/elements';
import { NATION_MAP } from '../data/nations';

interface CharacterModalProps {
  character: Character | null;
  siblings: Character[];
  onClose: () => void;
  onSelectCharacter: (char: Character) => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({
  character,
  siblings,
  onClose,
  onSelectCharacter,
}) => {
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);

  useEffect(() => {
    setActiveStoryIdx(0);
  }, [character?.id]);

  useEffect(() => {
    if (!character) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [character, onClose]);

  if (!character) return null;

  const elMeta = ELEMENT_META[character.element] ?? ELEMENT_META.None;
  const nation = NATION_MAP[character.nationId];
  const currentIdx = siblings.findIndex((c) => c.id === character.id);
  const prevChar = currentIdx > 0 ? siblings[currentIdx - 1] : null;
  const nextChar = currentIdx >= 0 && currentIdx < siblings.length - 1 ? siblings[currentIdx + 1] : null;
  const activeStory = character.stories[activeStoryIdx];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-[#0a1019] border border-[#c8aa6e]/35 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top elemental ambient glow */}
        <div
          className="pointer-events-none absolute top-0 left-0 right-0 h-44 opacity-30"
          style={{
            background: `radial-gradient(ellipse at 20% 0%, ${elMeta.color}, transparent 70%)`,
          }}
        />

        {/* Header */}
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5 p-5 sm:p-6 border-b border-[#c8aa6e]/20">
          {/* Portrait */}
          <div className="relative shrink-0">
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-[3px] shadow-xl"
              style={{
                background:
                  character.rank === 5
                    ? 'linear-gradient(135deg, #f5d08a, #b88332, #f0e6d2)'
                    : 'linear-gradient(135deg, #c4b5fd, #7c3aed, #a78bfa)',
              }}
            >
              <div className="w-full h-full rounded-full overflow-hidden bg-[#101827]">
                <img
                  src={character.icon}
                  alt={character.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <span
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border whitespace-nowrap"
              style={{
                color: elMeta.color,
                backgroundColor: '#090f18',
                borderColor: elMeta.border,
              }}
            >
              {elMeta.labelTr}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {nation ? (
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#c8aa6e] font-semibold">
                  {nation.name}
                </span>
              ) : (
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#c8aa6e] font-semibold">
                  Teyvat Gezgini
                </span>
              )}
              <span className="text-[#c8aa6e]/40">•</span>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: character.rank }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5"
                    fill={character.rank === 5 ? '#f0c46c' : '#c084fc'}
                    color={character.rank === 5 ? '#f0c46c' : '#c084fc'}
                  />
                ))}
              </div>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f0e6d2] tracking-wide leading-tight">
              {character.name}
            </h2>
            {character.title && (
              <p className="text-sm text-[#c8aa6e] font-medium mt-0.5 italic">
                “{character.title}”
              </p>
            )}
            {character.detail && (
              <p className="text-xs sm:text-sm text-[#c7d0dd] mt-2.5 leading-relaxed">
                {character.detail}
              </p>
            )}
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center border border-[#c8aa6e]/30 bg-[#0d1522] text-[#c8aa6e] hover:bg-[#c8aa6e]/20 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Metadata bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#c8aa6e]/15 border-b border-[#c8aa6e]/20">
          <div className="bg-[#0b121d] px-4 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8e9aad]">
              <Shield className="w-3 h-3 text-[#c8aa6e]" />
              Bağlılık
            </div>
            <div className="text-xs sm:text-sm text-[#f0e6d2] font-medium mt-0.5 truncate">
              {character.native || 'Bilinmiyor'}
            </div>
          </div>
          <div className="bg-[#0b121d] px-4 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8e9aad]">
              <Sparkles className="w-3 h-3 text-[#c8aa6e]" />
              Takımyıldızı
            </div>
            <div className="text-xs sm:text-sm text-[#f0e6d2] font-medium mt-0.5 truncate">
              {character.constellation || 'Bilinmiyor'}
            </div>
          </div>
          <div className="bg-[#0b121d] px-4 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8e9aad]">
              <Swords className="w-3 h-3 text-[#c8aa6e]" />
              Silah
            </div>
            <div className="text-xs sm:text-sm text-[#f0e6d2] font-medium mt-0.5">
              {character.weaponType}
            </div>
          </div>
          <div className="bg-[#0b121d] px-4 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8e9aad]">
              <Calendar className="w-3 h-3 text-[#c8aa6e]" />
              Doğum Günü
            </div>
            <div className="text-xs sm:text-sm text-[#f0e6d2] font-medium mt-0.5">
              {formatBirthdayTr(character.birthday)}
            </div>
          </div>
        </div>

        {/* Character Stories Viewer */}
        <div className="flex-1 min-h-0 flex flex-col sm:flex-row overflow-hidden">
          {character.stories.length > 0 ? (
            <>
              {/* Story chapter tabs */}
              <div className="sm:w-56 shrink-0 border-b sm:border-b-0 sm:border-r border-[#c8aa6e]/15 bg-[#080d15] p-2.5 flex sm:flex-col gap-1.5 overflow-x-auto sm:overflow-y-auto lore-scroll">
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#c8aa6e]/80 font-semibold">
                  <BookOpen className="w-3.5 h-3.5" />
                  Karakter Hikayeleri
                </div>
                {character.stories.map((st, idx) => {
                  const isActive = idx === activeStoryIdx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveStoryIdx(idx)}
                      className={`text-left px-3 py-2 text-xs font-medium transition-all shrink-0 sm:shrink border cursor-pointer ${
                        isActive
                          ? 'bg-[#c8aa6e]/15 border-[#c8aa6e]/50 text-[#f0e6d2]'
                          : 'bg-transparent border-transparent text-[#96a3b6] hover:bg-white/5 hover:text-[#e2e8f0]'
                      }`}
                    >
                      {st.title}
                    </button>
                  );
                })}
              </div>

              {/* Active story text */}
              <div className="flex-1 overflow-y-auto lore-scroll p-5 sm:p-7 bg-[#0a1019]">
                {activeStory && (
                  <div>
                    <h3 className="font-display text-lg text-[#c8aa6e] tracking-wider uppercase mb-4">
                      {activeStory.title}
                    </h3>
                    <div className="space-y-3.5 text-sm leading-7 text-[#d5dce6] whitespace-pre-line">
                      {activeStory.text}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 p-8 text-center text-sm text-[#8e9aad]">
              Bu karakter için henüz hikaye kaydı bulunmuyor.
            </div>
          )}
        </div>

        {/* Footer navigation between sibling characters */}
        {siblings.length > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-[#c8aa6e]/20 bg-[#070c13]">
            <button
              disabled={!prevChar}
              onClick={() => prevChar && onSelectCharacter(prevChar)}
              className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#c8aa6e] disabled:opacity-30 hover:text-white transition-colors cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{prevChar ? prevChar.name : 'Önceki'}</span>
            </button>
            <span className="text-[11px] text-[#8e9aad]">
              {currentIdx + 1} / {siblings.length}
            </span>
            <button
              disabled={!nextChar}
              onClick={() => nextChar && onSelectCharacter(nextChar)}
              className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#c8aa6e] disabled:opacity-30 hover:text-white transition-colors cursor-pointer disabled:cursor-default"
            >
              <span>{nextChar ? nextChar.name : 'Sonraki'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
