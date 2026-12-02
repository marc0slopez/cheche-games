import {mountGuess,node} from '../cultura-compartida/guess-ui.js';
const items=await (await fetch('./cities.json')).json();
mountGuess({
  id:'localidarg',title:'LocalidARG',items,limit:6,manualHints:false,
  showCue(city,root) {
    const south=Math.round(Math.abs(city.lat)),west=Math.round(Math.abs(city.lon));
    const map=node('div','','atlas-map');
    map.setAttribute('aria-hidden','true');
    const land=node('div','','atlas-land'),pin=node('span','','atlas-pin');
    pin.style.left=((75-west)*4.6+18)/140*100+'%';
    pin.style.top=((south-20)*5+10)/200*100+'%';
    land.append(pin);map.append(land);
    const text=node('div','','atlas-readout');
    text.append(node('span','Coordenadas aproximadas','atlas-caption'));
    const coords=node('strong',south+'° S  /  '+west+'° O');
    const note=node('span','Buscá cerca del paralelo '+south+'° sur y del meridiano '+west+'° oeste.','atlas-note');
    text.append(coords,note);
    root.replaceChildren(map,text);
  },
  hints:city=>[city.landmark,(city.id==='02'?'Es una jurisdicción autónoma.':city.province===city.name?'Es una capital provincial homónima.':'Está en la provincia de '+city.province+'.')+' Su nombre empieza con «'+city.name.slice(0,2)+'» y termina en «'+city.name.slice(-2)+'».'],
  reveal:city=>city.landmark+' Ubicación: '+city.province+'.'
});
