import {mountGuess,node} from '../cultura-compartida/guess-ui.js';
const items = await (await fetch('./films.json')).json();
mountGuess({
  id:'cinearg',title:'CineARG',items,limit:3,manualHints:true,
  showCue(film,root) {
    const group=node('div','', 'symbols');
    group.setAttribute('role','img');group.setAttribute('aria-label',film.alt);
    for (const symbol of film.symbols.split(' ')) {
      const image = node('img');
      const code = Array.from(symbol).map(ch=>ch.codePointAt(0)).filter(cp=>cp!==0xfe0f).map(cp=>cp.toString(16)).join('-');
      image.src='./emoji/'+code+'.svg';image.alt='';
      group.append(image);
    }
    const description=node('details');
    description.append(node('summary','Descripción de los pictogramas'),node('p',film.alt));
    root.replaceChildren(group,description);
  },
  hints:film=>['Estreno en Argentina: '+film.year+'. Dirección: '+film.director+'.',film.clue],
  reveal:film=>film.why+' Estreno en Argentina: '+film.year+'.'
});
