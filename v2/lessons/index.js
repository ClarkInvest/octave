/* Liste des leçons du cours, dans l'ordre. Chapitre 1 : « Premiers pas ». */
import L1 from './ch1/L1.js';
import L2 from './ch1/L2.js';
import L3 from './ch1/L3.js';
import L4 from './ch1/L4.js';
import L5 from './ch1/L5.js';
import L6 from './ch1/L6.js';
import L7 from './ch1/L7.js';

export const CHAPTERS = [{ n: 1, title: 'Premiers pas', size: 7 }];
export const LESSONS = [L1, L2, L3, L4, L5, L6, L7];

export const lessonById = (id) => LESSONS.find((l) => l.id === id) || null;
/** La leçon d'après dans le cours, ou null à la fin. */
export function nextLesson(id) {
  const i = LESSONS.findIndex((l) => l.id === id);
  return i >= 0 && i < LESSONS.length - 1 ? LESSONS[i + 1] : null;
}
