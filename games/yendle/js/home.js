const intro = document.querySelector('.intro');
const spriteField = document.getElementById('sprite-field');
const homeHowModal = document.getElementById('home-how-modal');
const homeHelpBtn = document.getElementById('home-help-btn');
const homeHowClose = document.getElementById('home-how-close');
const homeHowStart = document.getElementById('home-how-start');

const spriteAssets = {
  'caba-barrios': [
    'data/images/caba/bandera - copia.webp',
    'data/images/caba/caminito.webp',
    'data/images/caba/empa frasco.webp',
    'data/images/caba/fernet caba.webp',
    'data/images/caba/messi.webp',
    'data/images/caba/obelo.webp',
    'data/images/caba/salchi.webp',
    'data/images/caba/tango.webp',
    'data/images/caba/teatro colon.webp',
    'data/images/caba/vino.webp'
  ],
  'gba-partidos': [
    'data/images/amba/bandera.webp',
    'data/images/amba/bondi 8 bit.webp',
    'data/images/amba/cartonero 8 bit.webp',
    'data/images/amba/casilla 8 bit.webp',
    'data/images/amba/choripan.webp',
    'data/images/amba/diego.webp',
    'data/images/amba/empanada.webp',
    'data/images/amba/fernet gba 8 bit.webp',
    'data/images/amba/mate.webp',
    'data/images/amba/se\u00f1ora tortilla 8 bit.webp',
    'data/images/amba/vino con jugo 8bit.webp'
  ]
};

const spriteSlots = {
  desktop: [
    { x: 86, y: 14, size: 190, opacity: 0.46 },
    { x: 92, y: 37, size: 176, opacity: 0.44 },
    { x: 88, y: 66, size: 188, opacity: 0.46 },
    { x: 77, y: 86, size: 182, opacity: 0.52 },
    { x: 57, y: 88, size: 172, opacity: 0.50 },
    { x: 31, y: 86, size: 176, opacity: 0.48 },
    { x: 12, y: 72, size: 164, opacity: 0.44 },
    { x: 9, y: 49, size: 144, opacity: 0.34 },
    { x: 59, y: 17, size: 138, opacity: 0.34 }
  ],
  compact: [
    { x: 86, y: 16, size: 116, opacity: 0.48 },
    { x: 92, y: 48, size: 118, opacity: 0.50 },
    { x: 84, y: 76, size: 124, opacity: 0.54 },
    { x: 60, y: 86, size: 124, opacity: 0.56 },
    { x: 34, y: 86, size: 120, opacity: 0.52 },
    { x: 12, y: 72, size: 112, opacity: 0.46 }
  ]
};

const homePackMeta = {
  'caba-barrios': {
    short: 'CABA',
    title: 'YENDLE x CABA',
    daily: 'Ruta diaria para CABA'
  },
  'gba-partidos': {
    short: 'GBA',
    title: 'YENDLE x GBA',
    daily: 'Ruta diaria para GBA'
  }
};

const homePackAliases = {
  'amba-partidos': 'gba-partidos',
  'gba-norte-partidos': 'gba-partidos',
  'gba-oeste-partidos': 'gba-partidos',
  'gba-sur-partidos': 'gba-partidos',
  'san-isidro-localidades': 'gba-partidos'
};

let selectedPack = resolveHomePack(localStorage.getItem('yendle_pack') || localStorage.getItem('travle_pack') || 'caba-barrios');
let activeSpritePack = '';

function resolveHomePack(value) {
  const id = homePackAliases[value] || value;
  return homePackMeta[id] ? id : 'caba-barrios';
}

function openHomeHow() {
  if (!homeHowModal) return;
  homeHowModal.hidden = false;
  document.querySelector('.home-shell').inert = true;
  document.querySelector('.arcade-nav').inert = true;
  document.body.classList.add('has-modal');
  homeHowClose.focus();
}

function closeHomeHow() {
  if (!homeHowModal) return;
  homeHowModal.hidden = true;
  document.querySelector('.home-shell').inert = false;
  document.querySelector('.arcade-nav').inert = false;
  document.body.classList.remove('has-modal');
  homeHelpBtn.focus();
}

function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function renderSpritesForPack(packId, force = false) {
  if (!spriteField) return;
  const assets = spriteAssets[packId] || spriteAssets['caba-barrios'];
  const compact = window.matchMedia('(max-width: 900px)').matches;
  const maxSprites = compact ? 6 : 9;

  if (force || activeSpritePack !== packId || !spriteField.children.length) {
    spriteField.replaceChildren();
    for (const asset of shuffle(assets).slice(0, maxSprites)) {
      const image = document.createElement('img');
      image.className = 'sprite';
      image.src = asset;
      image.alt = '';
      image.decoding = 'async';
      image.draggable = false;
      spriteField.appendChild(image);
    }
    activeSpritePack = packId;
  }

  randomizeSprites();
}

function randomizeSprites() {
  if (!spriteField) return;
  const sprites = Array.from(spriteField.querySelectorAll('.sprite'));
  const compact = window.matchMedia('(max-width: 900px)').matches;
  const slots = shuffle(compact ? spriteSlots.compact : spriteSlots.desktop);

  sprites.forEach((sprite, index) => {
    const slot = slots[index % slots.length];
    const jitter = compact ? 1.1 : 1.8;
    const left = clamp(slot.x + (Math.random() - 0.5) * jitter, 6, 95);
    const top = clamp(slot.y + (Math.random() - 0.5) * jitter, 9, 90);
    const rotation = Math.round((Math.random() - 0.5) * 24);
    const duration = (7.2 + Math.random() * 2.8).toFixed(2);
    const size = slot.size + (Math.random() - 0.5) * (compact ? 8 : 14);
    const depth = (Math.random() * 0.024 - 0.012).toFixed(3);

    sprite.style.left = left.toFixed(2) + '%';
    sprite.style.top = top.toFixed(2) + '%';
    sprite.style.setProperty('--size', size.toFixed(0) + 'px');
    sprite.style.setProperty('--opacity', slot.opacity.toFixed(2));
    sprite.style.setProperty('--depth', depth);
    sprite.style.setProperty('--rotate', rotation + 'deg');
    sprite.style.setProperty('--duration', duration + 's');
    sprite.style.setProperty('--delay', (-Math.random() * 6).toFixed(2) + 's');
  });
}

function syncPack() {
  intro.dataset.pack = selectedPack;
  const meta = homePackMeta[selectedPack] || homePackMeta['caba-barrios'];
  document.title = meta.title;
  document.getElementById('home-region-label').textContent = 'x ' + meta.short;
  document.getElementById('daily-copy').textContent = meta.daily;

  for (const button of document.querySelectorAll('.map-option')) {
    button.classList.toggle('is-active', button.dataset.pack === selectedPack);
    button.setAttribute('aria-pressed', String(button.dataset.pack === selectedPack));
  }

  renderSpritesForPack(selectedPack);
}

homeHelpBtn?.addEventListener('click', openHomeHow);
homeHowClose?.addEventListener('click', closeHomeHow);
homeHowStart?.addEventListener('click', closeHomeHow);
homeHowModal?.addEventListener('click', (event) => {
  if (event.target === homeHowModal) closeHomeHow();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeHomeHow();
});

for (const button of document.querySelectorAll('.map-option')) {
  button.addEventListener('click', () => {
    selectedPack = resolveHomePack(button.dataset.pack || 'caba-barrios');
    localStorage.setItem('yendle_pack', selectedPack);
    syncPack();
  });
}

document.getElementById('daily-route-btn')?.addEventListener('click', () => {
  localStorage.setItem('yendle_dificultad', 'diaria');
  localStorage.setItem('yendle_pack', selectedPack);
  location.href = 'yendle.html?p=' + encodeURIComponent(selectedPack) + '&daily=1';
});

window.addEventListener('resize', () => {
  window.clearTimeout(window.__yendleSpriteResize);
  window.__yendleSpriteResize = window.setTimeout(() => renderSpritesForPack(selectedPack, true), 160);
});

if (intro && spriteField && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  intro.addEventListener('pointermove', (event) => {
    const rect = intro.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 28;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 28;
    spriteField.style.setProperty('--mx', x.toFixed(2) + 'px');
    spriteField.style.setProperty('--my', y.toFixed(2) + 'px');
  });

  intro.addEventListener('pointerleave', () => {
    spriteField.style.setProperty('--mx', '0px');
    spriteField.style.setProperty('--my', '0px');
  });
}

syncPack();
