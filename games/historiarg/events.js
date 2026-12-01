// Factual dates and original descriptions. Sources are displayed after confirmation.
const electoral = 'https://www.argentina.gob.ar/node/389602';
const olympics = 'https://www.argentina.gob.ar/noticias/las-doradas-que-rompieron-la-sequia-olimpica';
const cups = 'https://www.afa.com.ar/seleccion/posts/argentina-obtuvo-su-tercer-titulo-en-la-historia-de-la-copa-del-mundo';
const satellites = 'https://www.argentina.gob.ar/ciencia/conae/centros-y-estaciones/centro-de-control-de-mision/antecedentes';
const saocom = 'https://www.argentina.gob.ar/node/60496';
const houssay = 'https://www.argentina.gob.ar/node/421460';
const records = [
  ['junta',1810,'Instituciones','Se forma la Primera Junta en Buenos Aires','https://www.argentina.gob.ar/node/431366'],
  ['independencia',1816,'Instituciones','El Congreso de Tucumán declara la independencia','https://www.argentina.gob.ar/noticias/9-de-julio-de-1816-declaracion-de-la-independencia-de-la-argentina'],
  ['constitucion',1853,'Instituciones','El Congreso de Santa Fe sanciona la Constitución Nacional','https://www.argentina.gob.ar/normativa/nacional/ley-25863-91818/texto'],
  ['ley-electoral',1857,'Instituciones','Se sanciona la primera ley electoral nacional',electoral],
  ['saenz-pena',1912,'Instituciones','La Ley Sáenz Peña establece el voto secreto y obligatorio para el electorado masculino',electoral],
  ['sufragio',1947,'Instituciones','Se sanciona la ley argentina de sufragio femenino',electoral],
  ['democracia',1983,'Instituciones','Asume Raúl Alfonsín con el retorno de la democracia',electoral],
  ['cupo',1991,'Instituciones','Se sanciona la Ley de Cupo Femenino para candidaturas legislativas',electoral],
  ['voto-joven',2012,'Instituciones','Se habilita el voto optativo desde los 16 años en elecciones nacionales',electoral],
  ['teatro',1908,'Cultura','Se inaugura el edificio actual del Teatro Colón','https://www.argentina.gob.ar/node/438078'],
  ['radio',1920,'Cultura','Los Locos de la Azotea transmiten Parsifal por radio','https://www.argentina.gob.ar/node/274705'],
  ['tango',2009,'Cultura','La UNESCO inscribe al tango como patrimonio cultural inmaterial de Argentina y Uruguay','https://ich.unesco.org/es/RL/el-tango-00258'],
  ['houssay',1947,'Ciencia','Bernardo Houssay recibe el Nobel de Medicina',houssay],
  ['conicet',1958,'Ciencia','Bernardo Houssay se convierte en el primer presidente del CONICET',houssay],
  ['leloir',1970,'Ciencia','Luis Federico Leloir recibe el Nobel de Química','https://www.argentina.gob.ar/prefecturanaval/buque-cientifico-spa-1-dr-luis-federico-leloir/dr-luis-federico-leloir'],
  ['sac-b',1996,'Espacio','Se lanza el satélite científico SAC-B',satellites],
  ['sac-a',1998,'Espacio','Se lanza el satélite experimental SAC-A',satellites],
  ['sac-c',2000,'Espacio','Se lanza el SAC-C para observar la Tierra',satellites],
  ['aquarius',2011,'Espacio','Despega la misión SAC-D/Aquarius de CONAE y NASA',satellites],
  ['saocom-a',2018,'Espacio','Despega el primer satélite de la constelación SAOCOM',saocom],
  ['saocom-b',2020,'Espacio','El SAOCOM 1B completa el lanzamiento de la pareja de satélites radar argentinos',saocom],
  ['remo',1952,'Deportes','Capozzo y Guerrero ganan el oro olímpico en remo en Helsinki',olympics],
  ['mundial-local',1978,'Deportes','La Selección masculina gana su primer Mundial de fútbol como local',cups],
  ['mexico',1986,'Deportes','La Selección de Maradona levanta la Copa del Mundo en México',cups],
  ['basquet',2004,'Deportes','La selección masculina de básquet logra el oro olímpico en Atenas',olympics],
  ['catar',2022,'Deportes','Argentina vence a Francia en la final del Mundial de Catar',cups]
];
export const events = records.map(([id,year,category,title,source])=>({id,year,category,title,source}));
