/* L'avatar de Léonard : dessin du personnage entier et de sa tête (2.22). */
import { figure } from './rig.js';
import { avatarLook } from '../rewards/wardrobe.js';

const look = (store) => avatarLook(store.avatar(), (id) => store.owns(id));

/** Le personnage entier, avec les seules pièces que le profil possède. */
export function avatarFigure(store, { mood = 'calme' } = {}) {
  return figure(look(store), { mood, label: 'Ton avatar' });
}

/** La tête seule : le même dessin, recadré. */
export function avatarHead(store) {
  return avatarFigure(store)
    .replace('viewBox="0 0 120 220"', 'viewBox="36 14 46 52"')
    .replace('class="fig ', 'class="fig av-head ');
}
