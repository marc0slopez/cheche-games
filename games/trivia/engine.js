import {dayNumber,shuffled} from '../cultura-compartida/engine.js';
export const editionSeed = day => Math.floor(dayNumber(day)/7);
export function editionKey(day) {
  return new Date(editionSeed(day)*7*86400000).toISOString().slice(0,10);
}

export function makeBank(written,films,cities) {
  const directors=[...new Set(films.map(film=>film.director))];
  const filmQuestions=films.map((film,i)=>({
    category:'Cine',prompt:'¿Quién dirigió '+film.name+'?',answer:film.director,
    distractors:shuffled(directors.filter(name=>name!==film.director),i+35).slice(0,3),
    why:'La dirección de '+film.name+' estuvo a cargo de '+film.director+'. Se estrenó en Argentina en '+film.year+'.',source:film.source
  }));
  const features = [
    ['Trelew','¿En qué ciudad está el Museo Paleontológico Egidio Feruglio?'],
    ['San Martín de los Andes','¿Qué ciudad se encuentra sobre el lago Lácar?'],
    ['Rosario','¿En qué ciudad se levanta el Monumento Nacional a la Bandera?'],
    ['Oberá','¿En qué ciudad misionera se celebra la Fiesta Nacional del Inmigrante?'],
    ['San Carlos de Bariloche','¿En qué ciudad está el Centro Cívico a orillas del Nahuel Huapi?'],
    ['Malargüe','¿Desde qué ciudad mendocina opera el Observatorio Pierre Auger?'],
    ['Purmamarca','¿A qué pueblo jujeño llegás para ver el Cerro de los Siete Colores?'],
    ['Cosquín','¿Dónde queda la plaza Próspero Molina, sede de un festival de folklore?'],
    ['El Calafate','¿Qué ciudad del lago Argentino es base habitual para visitar el glaciar Perito Moreno?'],
    ['Posadas','¿Qué ciudad argentina conecta con Encarnación a través de un puente sobre el Paraná?'],
    ['Goya','¿Qué ciudad correntina organiza la Fiesta Nacional del Surubí?'],
    ['San Antonio de Areco','¿Qué ciudad bonaerense alberga el Parque Criollo Ricardo Güiraldes?'],
    ['Esquel','¿De qué ciudad parte el recorrido chubutense de La Trochita hacia Nahuel Pan?'],
    ['Chilecito','¿Desde qué ciudad riojana partía el cablecarril minero de La Mejicana?'],
    ['Resistencia','¿Qué capital provincial alberga la Bienal Internacional de Escultura del Chaco?']
  ];
  const places=features.map(([answer,prompt],i)=>{
    const city=cities.find(item=>item.name===answer);
    const options=shuffled(cities.filter(item=>item!==city),i+70);
    return {category:'Geografía',prompt,answer,distractors:options.slice(0,3).map(item=>item.name),
      why:city.landmark,source:city.reference};
  });
  return [...written,...filmQuestions,...places];
}
export function makeDeck(bank,seed) {
  const byCategory = Map.groupBy ? Map.groupBy(bank,q=>q.category) : bank.reduce((map,q)=>{
    if (!map.has(q.category)) map.set(q.category,[]);
    map.get(q.category).push(q);return map;
  },new Map());
  const deck=[];
  for (const [category,questions] of byCategory) {
    const categorySeed = [...category].reduce((s,c)=>s+c.codePointAt(0),17);
    const rotation = shuffled(questions,categorySeed);
    const first = ((seed*5)%rotation.length+rotation.length)%rotation.length;
    for (let i=0;i<5;i++) {
      const question=rotation[(first+i)%rotation.length];
      deck.push({...question,options:shuffled([question.answer,...question.distractors],seed*31+categorySeed+i)});
    }
  }
  return shuffled(deck,seed+4321);
}
export function restoreRound(deck,saved) {
  const answers=[];
  if (Array.isArray(saved?.answers)) {
    for (const answer of saved.answers.slice(0,deck.length)) {
      if (!deck[answers.length].options.includes(answer)) break;
      answers.push(answer);
    }
  }
  const advanced = Number.isInteger(saved?.advanced) ? saved.advanced : 0;
  return {answers,advanced:Math.min(answers.length,Math.max(answers.length-1,advanced,0))};
}
