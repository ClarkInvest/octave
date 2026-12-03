/* Liste des leçons du cours, dans l'ordre. */
import lesson1 from './lesson1.js';

export const CHAPTERS = [{ n: 1, title: 'Premiers pas', size: 7 }];
export const LESSONS = [lesson1];

export const lessonById = (id) => LESSONS.find((l) => l.id === id) || null;
