import React, { useCallback, useEffect, useState } from 'react';
import { WorldMap } from './components/WorldMap';
import { SidePanel } from './components/SidePanel';
import { LeftRail } from './components/LeftRail';
import { CharacterModal } from './components/CharacterModal';
import { SearchModal } from './components/SearchModal';
import { NATION_MAP } from './data/nations';
import { getCharactersByNation } from './data/characters';
import type { Character, Landmark, Nation } from './types';

export default function App() {
  const [selectedNation, setSelectedNation] = useState<Nation | null>(null);
  const [selectedLandmark, setSelectedLandmark] = useState<Landmark | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [zoom, setZoom] = useState(1.04);
  const [cameraRequest, setCameraRequest] = useState<{
    x: number;
    y: number;
    zoom: number;
    seq: number;
  } | null>(null);

  const [activeCharacter, setActiveCharacter] = useState<{
    char: Character;
    siblings: Character[];
  } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const requestCamera = useCallback((x: number, y: number, z: number) => {
    setCameraRequest((prev) => ({ x, y, zoom: z, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleSelectNation = useCallback(
    (nation: Nation) => {
      setSelectedNation(nation);
      setSelectedLandmark(null);
      setPanelOpen(true);
      requestCamera(nation.focusX, nation.focusY, nation.focusZoom);
    },
    [requestCamera]
  );

  const handleSelectLandmark = useCallback(
    (landmark: Landmark) => {
      const parent = NATION_MAP[landmark.nationId];
      if (parent) {
        setSelectedNation(parent);
      }
      setSelectedLandmark(landmark);
      setPanelOpen(true);
      requestCamera(landmark.x, landmark.y, Math.max(parent?.focusZoom ?? 3.4, 4.3));
    },
    [requestCamera]
  );

  const handleClearLandmark = useCallback(() => {
    setSelectedLandmark(null);
    if (selectedNation) {
      requestCamera(selectedNation.focusX, selectedNation.focusY, selectedNation.focusZoom);
    }
  }, [selectedNation, requestCamera]);

  const handleResetWorld = useCallback(() => {
    setSelectedNation(null);
    setSelectedLandmark(null);
    setPanelOpen(false);
    requestCamera(50, 50, 1.04);
  }, [requestCamera]);

  const handleZoomStep = useCallback(
    (multiplier: number) => {
      const targetX = selectedLandmark?.x ?? selectedNation?.focusX ?? 50;
      const targetY = selectedLandmark?.y ?? selectedNation?.focusY ?? 50;
      requestCamera(targetX, targetY, Math.min(Math.max(zoom * multiplier, 0.85), 6.0));
    },
    [zoom, selectedLandmark, selectedNation, requestCamera]
  );

  const handleOpenCharacterFromSearch = useCallback((char: Character) => {
    const siblings = getCharactersByNation(char.nationId);
    const parent = NATION_MAP[char.nationId];
    if (parent) {
      setSelectedNation(parent);
      setSelectedLandmark(null);
      setPanelOpen(true);
      requestCamera(parent.focusX, parent.focusY, parent.focusZoom);
    }
    setActiveCharacter({ char, siblings });
  }, [requestCamera]);

  // Global Ctrl+K shortcut for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#060b12]">
      {/* Interactive Pan/Zoom World Map */}
      <WorldMap
        selectedNation={selectedNation}
        selectedLandmark={selectedLandmark}
        panelOpen={panelOpen}
        cameraRequest={cameraRequest}
        onSelectNation={handleSelectNation}
        onSelectLandmark={handleSelectLandmark}
        onBackgroundClick={handleClearLandmark}
        onZoomChange={setZoom}
      />

      {/* Runeterra-Style Left Navigation Rail */}
      <LeftRail
        selectedNation={selectedNation}
        zoom={zoom}
        onResetWorld={handleResetWorld}
        onOpenSearch={() => setSearchOpen(true)}
        onSelectNation={handleSelectNation}
        onZoomStep={handleZoomStep}
        onOpenCharacter={(char, siblings) => setActiveCharacter({ char, siblings })}
      />

      {/* Runeterra-Style Right Nation & Landmark Lore Drawer */}
      <SidePanel
        nation={selectedNation}
        landmark={selectedLandmark}
        open={panelOpen}
        onToggleOpen={() => setPanelOpen((v) => !v)}
        onSelectNation={handleSelectNation}
        onSelectLandmark={handleSelectLandmark}
        onClearLandmark={handleClearLandmark}
        onClearAll={handleResetWorld}
        onOpenCharacter={(char, siblings) => setActiveCharacter({ char, siblings })}
      />

      {/* Character Lore & Official Stories Modal */}
      <CharacterModal
        character={activeCharacter?.char ?? null}
        siblings={activeCharacter?.siblings ?? []}
        onClose={() => setActiveCharacter(null)}
        onSelectCharacter={(char) =>
          setActiveCharacter((prev) => ({ char, siblings: prev?.siblings ?? [] }))
        }
      />

      {/* Instant Global Search Modal */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectNation={handleSelectNation}
        onSelectLandmark={handleSelectLandmark}
        onSelectCharacter={handleOpenCharacterFromSearch}
      />
    </div>
  );
}
