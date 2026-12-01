// Compatibility for the previously published game.js and its bookmarked entry points.
export {feedback} from './argentle/engine.js';

const destinations = {siluetas: 'argentle', departamentos: 'localidarg', dibujo: 'dibujarg'};

export async function national(id) {
  if (!Object.hasOwn(destinations, id)) throw new Error('Juego desconocido');
  location.replace(new URL('./' + destinations[id] + '/', import.meta.url));
}
