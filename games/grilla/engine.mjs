import { places, seeded } from '../geoarg/atlas.mjs';

function bands(key, lower, upper, labels) {
  return labels.map((label,index) => ({
    label, fits: p => (p[key] < lower ? 0 : p[key] < upper ? 1 : 2) === index
  }));
}
const axes = [
  bands('pop',650000,1400000,['Menos de 650 mil hab.','650 mil a menos de 1,4 M hab.','1,4 M hab. o más']),
  bands('area',85000,150000,['Menos de 85 mil km²','85 mil a menos de 150 mil km²','150 mil km² o más']),
  bands('lat',-36,-28,['Punto al sur de 36° S','Punto entre 28° S y 36° S','Punto al norte de 28° S']),
  bands('lon',-67,-61,['Punto al oeste de 67° O','Punto entre 61° O y 67° O','Punto al este de 61° O']),
  bands('density',6,16,['Menos de 6 hab./km²','6 a menos de 16 hab./km²','16 hab./km² o más']),
  [
    {label:'Nombre con A',fits:p=>/a/i.test(p.name.normalize('NFD'))},
    {label:'Nombre con O',fits:p=>/o/i.test(p.name.normalize('NFD'))},
    {label:'Nombre con N',fits:p=>/n/i.test(p.name.normalize('NFD'))}
  ],
  [
    {label:'Capital con A',fits:p=>p.short!=='CABA'&&/a/i.test(p.capital.normalize('NFD'))},
    {label:'Capital con E',fits:p=>p.short!=='CABA'&&/e/i.test(p.capital.normalize('NFD'))},
    {label:'Capital con O',fits:p=>p.short!=='CABA'&&/o/i.test(p.capital.normalize('NFD'))}
  ]
];
export function solve(cells) {
  const ordered = cells.map((options,i)=>({options,i})).sort((a,b)=>a.options.length-b.options.length);
  const used = new Set(), answer = [];
  function search(index) {
    if (index === 9) return true;
    const {options,i} = ordered[index];
    for (const value of options) {
      if (used.has(value)) continue;
      answer[i] = value;
      used.add(value);
      if (search(index+1)) return true;
      used.delete(value);
    }
    return false;
  }
  return search(0) ? answer : null;
}
const pairs = axes.flatMap((a,i)=>axes.slice(i+1).map(b=>[a,b])).filter(([a,b])=>solve(
  a.flatMap(r=>b.map(c=>places.filter(p=>r.fits(p)&&c.fits(p)).map(p=>p.name)))
));
export function puzzle(seed) {
  const pair = pairs[seed % pairs.length];
  const [a,b] = Math.floor(seed/pairs.length)%2 ? [...pair].reverse() : pair;
  const rows = seeded(a,seed*317), columns = seeded(b,seed*103);
  const cells = rows.flatMap(r=>columns.map(c=>places.filter(p=>r.fits(p)&&c.fits(p)).map(p=>p.name)));
  return {rows,columns,cells,solution:solve(cells)};
}
export const fresh = () => ({values:Array(9).fill(null),misses:[],end:false});
export function play(board,state,move) {
  const reject = message => ({changed:false,message});
  if (state.end || !move || !Number.isInteger(move.cell) || move.cell<0 || move.cell>=9) return reject('Elegí una casilla.');
  const {cell,name} = move;
  if (name === null && state.values[cell]) {
    const values = [...state.values]; values[cell] = null;
    return {changed:true,state:{...state,values},message:'Casilla liberada.'};
  }
  if (!places.some(p=>p.name===name)) return reject('Elegí una jurisdicción.');
  if (state.values.includes(name)) return reject('Esa jurisdicción ya ocupa una casilla.');
  if (!board.cells[cell].includes(name)) {
    const signature = cell+'|'+name;
    if (state.misses.includes(signature)) return reject('Ya probaste esa respuesta en este cruce.');
    const misses = [...state.misses,signature];
    const place=places.find(p=>p.name===name);
    const missing=[board.rows[Math.floor(cell/3)],board.columns[cell%3]].filter(axis=>!axis.fits(place)).map(axis=>axis.label);
    return {changed:true,state:{...state,misses,end:misses.length===3},message:'No cumple: '+missing.join(' y ')+'.'};
  }
  const values = [...state.values]; values[cell] = name;
  return {changed:true,state:{...state,values,end:values.every(Boolean)},message:'¡Cruce correcto!'};
}
