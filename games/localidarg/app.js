import {mountGuess} from '../cultura-compartida/guess-ui.js';
const items=await (await fetch('./cities.json')).json();
mountGuess({
  id:'localidarg',title:'LocalidARG',items,limit:6,manualHints:false,
  showCue(city,root) {
    root.textContent='Buscá cerca del paralelo '+Math.round(Math.abs(city.lat))+'° sur y del meridiano '+Math.round(Math.abs(city.lon))+'° oeste.';
  },
  hints:city=>[city.landmark,(city.id==='02'?'Es una jurisdicción autónoma.':city.province===city.name?'Es una capital provincial homónima.':'Está en la provincia de '+city.province+'.')+' Su nombre empieza con «'+city.name.slice(0,2)+'» y termina en «'+city.name.slice(-2)+'».'],
  reveal:city=>city.landmark+' Ubicación: '+city.province+'.'
});
