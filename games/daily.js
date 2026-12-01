export const dayKey = (date = new Date()) => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Argentina/Buenos_Aires',
  year: 'numeric', month: '2-digit', day: '2-digit'
}).format(date);

export function onDayChange(callback) {
  let current = dayKey();
  function check() {
    const today = dayKey();
    if (today !== current) {
      current = today;
      callback(today);
    }
  }
  window.addEventListener('focus', check);
  document.addEventListener('visibilitychange', check);
  window.setInterval(check, 1000);
}

export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

export function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* Games also work in memory when storage is unavailable. */ }
}

export function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function shareResult(text, status) {
  try {
    if (navigator.share) await navigator.share({text});
    else {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Resultado copiado.';
    }
  } catch (error) {
    if (error.name !== 'AbortError') window.prompt('Copiá tu resultado', text);
  }
}
