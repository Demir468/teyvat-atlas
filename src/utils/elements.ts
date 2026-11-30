import type { ElementType } from '../types';

export interface ElementMeta {
  labelTr: string;
  color: string;
  bg: string;
  border: string;
}

export const ELEMENT_META: Record<ElementType, ElementMeta> = {
  Wind: {
    labelTr: 'Rüzgar',
    color: '#5eead4',
    bg: 'rgba(94, 234, 212, 0.14)',
    border: 'rgba(94, 234, 212, 0.45)',
  },
  Rock: {
    labelTr: 'Toprak',
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.14)',
    border: 'rgba(251, 191, 36, 0.45)',
  },
  Electric: {
    labelTr: 'Elektrik',
    color: '#c084fc',
    bg: 'rgba(192, 132, 252, 0.14)',
    border: 'rgba(192, 132, 252, 0.45)',
  },
  Grass: {
    labelTr: 'Doğa',
    color: '#4ade80',
    bg: 'rgba(74, 222, 128, 0.14)',
    border: 'rgba(74, 222, 128, 0.45)',
  },
  Water: {
    labelTr: 'Su',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.45)',
  },
  Fire: {
    labelTr: 'Ateş',
    color: '#fb7185',
    bg: 'rgba(251, 113, 133, 0.14)',
    border: 'rgba(251, 113, 133, 0.45)',
  },
  Ice: {
    labelTr: 'Buz',
    color: '#bae6fd',
    bg: 'rgba(186, 230, 253, 0.14)',
    border: 'rgba(186, 230, 253, 0.45)',
  },
  None: {
    labelTr: 'Kuuvahki',
    color: '#93c5fd',
    bg: 'rgba(147, 197, 253, 0.14)',
    border: 'rgba(147, 197, 253, 0.45)',
  },
};

export function normalizeTr(s: string): string {
  return s
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

const MONTHS_TR = [
  '',
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

export function formatBirthdayTr(birthday: number[]): string {
  if (!birthday || birthday.length < 2 || !birthday[0] || !birthday[1]) {
    return 'Bilinmiyor';
  }
  return `${birthday[1]} ${MONTHS_TR[birthday[0]] ?? ''}`.trim();
}
