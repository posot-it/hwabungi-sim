import chromatography from './chromatography.js';
import structure from './structure.js';
import titration from './titration.js';
import thermal from './thermal.js';
import calibration from './calibration.js';
import electrochem from './electrochem.js';
import planning from './planning.js';
import atomic from './atomic.js';
import safety from './safety.js';

// 문제집(pt-test)의 파트 순서와 같아요.
export const PARTS = [chromatography, structure, titration, thermal, calibration, electrochem, planning, atomic, safety];

export const ALL_CARDS = PARTS.flatMap(p => p.cards.map(c => ({ ...c, part: p.name, partId: p.id })));

export const findPart = key => PARTS.find(p => p.id === key || p.name === key);
