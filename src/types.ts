export type ElementType =
  | 'Wind'
  | 'Rock'
  | 'Electric'
  | 'Grass'
  | 'Water'
  | 'Fire'
  | 'Ice'
  | 'None';

export interface CharacterStory {
  title: string;
  text: string;
}

export interface Character {
  id: string;
  name: string;
  title: string;
  detail: string;
  constellation: string;
  native: string;
  rank: number;
  element: ElementType;
  weaponType: string;
  icon: string;
  nationId: string;
  birthday: number[];
  stories: CharacterStory[];
}

export type LandmarkKind = 'capital' | 'landmark' | 'realm';

export interface Landmark {
  id: string;
  nationId: string;
  nameTr: string;
  nameEn: string;
  areaTr: string;
  kind: LandmarkKind;
  realmLabel?: string; // e.g. "Yer Altı Bölgesi", "Üst Diyar / Ay Bölgesi"
  x: number; // percentage 0..100 on world map
  y: number; // percentage 0..100 on world map
  image: string; // /assets/locations/<slug>.webp
  tagline: string;
  description: string;
  subareas?: string[];
}

export interface Nation {
  id: string;
  name: string;
  subtitle: string;
  element: ElementType;
  elementLabelTr: string;
  accentColor: string;
  glowColor: string;
  archonLabel: string;
  idealLabel: string;
  governmentLabel: string;
  capitalLabel: string;
  festivalLabel: string;
  emblem: string;
  banner: string;
  pinX: number; // percentage 0..100 on world map
  pinY: number; // percentage 0..100 on world map
  focusX: number; // zoom target X (0..100)
  focusY: number; // zoom target Y (0..100)
  focusZoom: number; // target zoom multiplier
  lore: string[];
  areasList: { areaTr: string; areaEn: string; subareas: string[] }[];
}
