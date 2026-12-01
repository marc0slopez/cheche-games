import {P,normalize} from '../argentle/engine.js';
export const flagName = target => target[0] === P[23][0] ? 'caba' : normalize(target[0]).replaceAll(' ','-');
export const descriptions = {
  'buenos-aires':'Celeste y verde con engranaje y sol en el centro.',
  caba:'Blanca con un escudo pequeño que contiene un águila oscura.',
  catamarca:'Borde amarillo, campo inferior rojo y ramas que rodean un sol.',
  chaco:'Franjas verticales verde, blanca y celeste, con sol y arado.',
  chubut:'Sobre celeste se ven líneas blancas de montañas y olas, con un engranaje central.',
  cordoba:'Franjas verticales roja, blanca y celeste con un sol en forma de anillo.',
  corrientes:'Franjas horizontales celestes y blanca, triángulo lateral y escudo con leyenda.',
  'entre-rios':'Franjas celestes y blanca atravesadas por una banda roja diagonal.',
  formosa:'Fondo celeste con una cuña blanca, estrellas y hojas verdes.',
  jujuy:'Paño blanco con un escudo ovalado y sol dorado en lo alto.',
  'la-pampa':'Franjas horizontales celestes y blanca con un pequeño escudo de borde amarillo.',
  'la-rioja':'Dos campos horizontales blanco y azul con banda roja ascendente y ramas.',
  mendoza:'Dos campos horizontales blanco y celeste con un escudo ovalado central y laureles.',
  misiones:'Tres franjas horizontales roja, azul oscura y blanca.',
  neuquen:'Franjas verticales celestes y blanca con un árbol en el centro.',
  'rio-negro':'Franjas azul, blanca y verde con estrellas blancas en un cantón negro.',
  salta:'Fondo bordó con líneas negras horizontales y escudo central.',
  'san-juan':'Franjas horizontales celestes y blanca con un escudo sobre una orla de pergamino.',
  'san-luis':'Paño blanco con un escudo que muestra montañas y animales.',
  'santa-cruz':'Un sol detrás de una montaña y olas azul oscuro en la parte inferior.',
  'santa-fe':'Franjas verticales roja, blanca y celeste con un óvalo amarillo central.',
  'santiago-del-estero':'Sol amarillo en un campo rojo central, líneas blancas y extremos celestes.',
  'tierra-del-fuego':'Campos naranja y azul con un ave blanca y estrellas.',
  tucuman:'Franja celeste horizontal entre dos franjas blancas.'
};
