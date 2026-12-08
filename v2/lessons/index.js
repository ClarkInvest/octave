/* Liste des leçons du cours, dans l'ordre, rangées en chapitres. */
import L1 from './ch1/L1.js';
import L2 from './ch1/L2.js';
import L3 from './ch1/L3.js';
import L4 from './ch1/L4.js';
import L5 from './ch1/L5.js';
import L6 from './ch1/L6.js';
import L7 from './ch1/L7.js';
import L8 from './ch2/L8.js';
import L9 from './ch2/L9.js';
import L10 from './ch2/L10.js';
import L11 from './ch2/L11.js';
import L12 from './ch2/L12.js';
import L13 from './ch2/L13.js';
import L14 from './ch3/L14.js';
import L15 from './ch3/L15.js';
import L16 from './ch3/L16.js';
import L17 from './ch3/L17.js';
import L18 from './ch3/L18.js';
import L19 from './ch3/L19.js';

/** title : nom adulte ; kid : nom du chapitre pour l'enfant ; ids : ses leçons, dans l'ordre. */
export const CHAPTERS = [
  { n: 1, title: 'Premiers pas', kid: 'Le garage', ids: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'] },
  { n: 2, title: 'Lire et compter', kid: 'La salle des fêtes', ids: ['L8', 'L9', 'L10', 'L11', 'L12', 'L13'] },
  { n: 3, title: 'Deux mains', kid: 'Le festival', ids: ['L14', 'L15', 'L16', 'L17', 'L18', 'L19'] }
].map((c) => ({ ...c, size: c.ids.length }));
export const LESSONS = [L1, L2, L3, L4, L5, L6, L7, L8, L9, L10, L11, L12, L13, L14, L15, L16, L17, L18, L19];

export const lessonById = (id) => LESSONS.find((l) => l.id === id) || null;
/** La leçon d'après dans le cours, ou null à la fin. */
export function nextLesson(id) {
  const i = LESSONS.findIndex((l) => l.id === id);
  return i >= 0 && i < LESSONS.length - 1 ? LESSONS[i + 1] : null;
}
/** Le chapitre d'une leçon, ou null. */
export const chapterOf = (id) => CHAPTERS.find((c) => c.ids.includes(id)) || null;
/** Les leçons d'un chapitre. */
export const chapterLessons = (ch) => ch.ids.map(lessonById);
