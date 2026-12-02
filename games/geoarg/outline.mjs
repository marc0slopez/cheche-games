// Silhouettes are shown only for a named card or after the player reveals the answer.
import { silhouettes } from '../argentle/silhouettes.js';

export function outline(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 320 240');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('focusable','false');
  svg.setAttribute('class','atlas-outline');
  const shape = document.createElementNS(ns,'path');
  shape.setAttribute('d',silhouettes[name]);
  shape.setAttribute('fill-rule','evenodd');
  svg.append(shape);
  return svg;
}
