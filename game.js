const yendle = 'https://marc0slopez.github.io/YENDLE/web/';
const games = [
  ['rutas', 'YENDLE', 'Uní barrios o partidos vecinos por la ruta más corta.', yendle],
  ['siluetas', 'Argentle', 'Reconocé una jurisdicción argentina por su silueta.', 'argentle'],
  ['departamentos', 'LocalidARG', 'Descubrí una ciudad argentina con pistas progresivas.', 'localidarg'],
  ['provincia', 'Provinciale', 'Poné a prueba lo que sabés de las provincias.', 'provinciale'],
  ['bandera', 'Banderale', 'Reconocé una bandera a medida que se revelan sus partes.', 'banderale'],
  ['conexiones', 'Conexiones', 'Encontrá cuatro grupos de palabras relacionadas.', 'conexiones'],
  ['historia', 'HistoriARG', 'Ordená seis hechos argentinos en una línea de tiempo.', 'historiarg'],
  ['cine', 'CineARG', 'Descifrá una película argentina en tres intentos.', 'cinearg'],
  ['trivia', 'Trivia Argentina', 'Respondé las treinta preguntas de la semana.', 'trivia'],
  ['angulo', 'Angulito', 'Estimá la apertura de un ángulo en cuatro intentos.', 'angulito'],
  ['grilla', 'Grilla Argentina', 'Completá nueve cruces sin repetir jurisdicción.', 'grilla'],
  ['geo', 'GeoARG', 'Asigná jurisdicciones a categorías según sus datos.', 'geoarg'],
  ['dibujo', 'DibujARG', 'Dibujá un contorno de memoria y comparalo con el real.', 'dibujarg']
];

const destination = game => game[3] === yendle ? yendle : 'games/' + game[3] + '/';
const previous = new URLSearchParams(location.search).get('g');
const requested = previous && games.find(game => game[0] === previous);

if (requested) {
  location.replace(destination(requested));
} else {
  const list = document.querySelector('#cards');
  const template = document.querySelector('#game-card');
  for (const game of games) {
    const card = template.content.firstElementChild.cloneNode(true);
    card.href = destination(game);
    card.querySelector('use').setAttribute('href', 'assets/catalogo.svg#' + game[0]);
    card.querySelector('h2').textContent = game[1];
    card.querySelector('p').textContent = game[2];
    list.append(card);
  }
  const theme = document.querySelector('#theme');
  theme.addEventListener('click', () => {
    theme.setAttribute('aria-pressed', String(document.body.classList.toggle('dark')));
  });
}
