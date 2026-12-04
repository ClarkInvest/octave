/* Liste des leçons du cours, dans l'ordre. */
import lesson1 from './lesson1.js';

export const CHAPTERS = [{ n: 1, title: 'Premiers pas', size: 7 }];
export const LESSONS = [lesson1];

export const lessonById = (id) => LESSONS.find((l) => l.id === id) || null;
/** La leçon d'après dans le cours, ou null à la fin. */
export function nextLesson(id) {
  const i = LESSONS.findIndex((l) => l.id === id);
  return i >= 0 && i < LESSONS.length - 1 ? LESSONS[i + 1] : null;
}
