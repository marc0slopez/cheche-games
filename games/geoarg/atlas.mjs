import { feedback } from '../argentle/engine.js';
import { P } from '../argentle/jurisdictions.js';

// Jurisdiction, 2022 Census population, IGN surface (km²), local landmark.
const facts = [
  ['Buenos Aires',17523996,305907.4,6745665,5970702,5774684,'la Basílica de Luján'],
  ['Catamarca',429562,101486.1,156168,131978,128381,'el Campo de Piedra Pómez de Antofagasta de la Sierra'],
  ['Chaco',1129606,99763.3,411116,368728,344602,'el Parque Nacional El Impenetrable'],
  ['Chubut',592621,224302.3,240945,213317,207576,'la pingüinera de Punta Tombo'],
  ['Córdoba',3840905,164707.8,1614694,1378237,1356699,'la Estancia Jesuítica de Alta Gracia'],
  ['Corrientes',1212696,89123.3,408470,370958,344205,'los Esteros del Iberá'],
  ['Entre Ríos',1425578,78383.7,557956,494473,477920,'el Palacio San José de Justo José de Urquiza'],
  ['Formosa',607419,75488.3,218558,194689,178539,'el Bañado La Estrella'],
  ['Jujuy',811611,53244.2,266244,238141,224098,'el Pucará de Tilcara'],
  ['La Pampa',361859,143492.5,164268,140879,139460,'el Parque Nacional Lihué Calel'],
  ['La Rioja',383865,91493.7,148070,124149,118025,'el cañón de Talampaya'],
  ['Mendoza',2043540,149069.2,701357,639467,622359,'el cerro Aconcagua'],
  ['Misiones',1278873,29911.4,464102,420101,398039,'la reducción jesuítica de San Ignacio Miní'],
  ['Neuquén',710814,94422,283756,254545,245116,'el bosque de arrayanes de la península de Quetrihué'],
  ['Río Negro',750768,202168.6,307730,276371,268171,'el Centro Cívico de San Carlos de Bariloche'],
  ['Salta',1441351,155340.5,457992,404504,366337,'el viaducto La Polvorilla del Tren a las Nubes'],
  ['San Juan',822853,88296.2,263402,241436,228795,'el Parque Provincial Ischigualasto'],
  ['San Luis',542069,75347.1,204364,182886,177602,'el Parque Nacional Sierra de las Quijadas'],
  ['Santa Cruz',337226,244457.5,134840,118047,113881,'la Cueva de las Manos del río Pinturas'],
  ['Santa Fe',3544908,133249.1,1450807,1273460,1244667,'el Monumento Nacional a la Bandera de Rosario'],
  ['Santiago del Estero',1060906,136934.3,345428,311361,291011,'el autódromo de Termas de Río Hondo'],
  ['Tierra del Fuego',185732,910324.4,69757,65535,58348,'el Museo Marítimo del antiguo presidio de Ushuaia'],
  ['Tucumán',1731820,22592.1,552986,493794,472311,'la Casa Histórica de la Independencia'],
  ['Ciudad Autónoma de Buenos Aires',3121707,205.9,1614354,1391258,1339671,'el Teatro Colón sobre la calle Libertad']
];
export const places = facts.map(([name,pop,area,homes,occupied,apartmentsAndHouses,landmark]) => {
  const [,lat,lon,capital] = P.find(p => p[0] === name);
  const distance = feedback([name,lat,lon], P[23])[0];
  return {name,pop,area,homes,occupancy:100*occupied/homes,houseShare:100*apartmentsAndHouses/occupied,distance,landmark,lat,lon,capital,short:name.startsWith('Ciudad Autónoma')?'CABA':name,density:pop/area};
});
export const number = value => value.toLocaleString('es-AR',{maximumFractionDigits:1});
export function seeded(items, seed) {
  const copy = [...items];
  let state = ((seed % 2147483646) + 2147483646) % 2147483646 + 1;
  for (let i = copy.length - 1; i > 0; i--) {
    state = state * 48271 % 2147483647;
    const j = Math.floor(state / 2147483647 * (i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}
