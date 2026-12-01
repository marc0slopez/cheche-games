import { places, seeded } from './atlas.mjs';

const definitions = [
  ['Más población','pop',-1,'hab.'], ['Mayor superficie','area',-1,'km²'],
  ['Menor densidad','density',1,'hab./km²'], ['Referencia más al norte','lat',-1,'°'],
  ['Referencia más al oeste','lon',1,'°'], ['Mayor distancia a CABA','distance',-1,'km'],
  ['Menos viviendas particulares','homes',1,'viviendas'],
  ['Mayor % de viviendas ocupadas','occupancy',-1,'%'],
  ['Mayor % de casas y departamentos entre ocupadas','houseShare',-1,'%']
];
export const categories = definitions.map(([label,key,order,unit])=>({
  label,key,unit,rank:places.map(p=>1+places.filter(other=>order*(other[key]-p[key])<0).length)
}));
export function puzzle(seed) { return seeded(places.map((_,i)=>i),seed*673).slice(0,9); }
export const fresh=()=>({choices:[],end:false});
export function play(deck,s,category) {
  if(s.end || !Number.isInteger(category) || !categories[category] || s.choices.includes(category)) return {changed:false,message:'Elegí una categoría disponible.'};
  const choices=[...s.choices,category], points=categories[category].rank[deck[s.choices.length]];
  return {changed:true,state:{choices,end:choices.length===9},message:'Asignación confirmada. Sumaste '+points+' puntos.'};
}
export const total=(deck,choices)=>choices.reduce((sum,c,i)=>sum+categories[c].rank[deck[i]],0);
// For each set of occupied categories, retain the cheapest assignment to that set.
export function optimum(deck) {
  let frontier=new Map([[0,0]]);
  for(const place of deck){
    const next=new Map();
    for(const [mask,cost] of frontier){
      categories.forEach((cat,i)=>{
        const bit=1<<i;
        if(mask&bit)return;
        const key=mask|bit, value=cost+cat.rank[place];
        if(value<(next.get(key)??Infinity))next.set(key,value);
      });
    }
    frontier=next;
  }
  return Math.min(...frontier.values());
}
