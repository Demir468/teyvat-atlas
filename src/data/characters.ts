import type { Character } from '../types';
import rawCharacters from './characters.json';

export const CHARACTERS: Character[] = rawCharacters as Character[];

export function getCharactersByNation(nationId: string): Character[] {
  return CHARACTERS.filter((c) => c.nationId === nationId);
}
