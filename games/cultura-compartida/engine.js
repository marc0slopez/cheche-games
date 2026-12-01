export function normalize(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
export function lookup(items, text) {
  const answer = normalize(text);
  if (!answer) return undefined;
  return items.find(item => [item.name,...item.aliases].some(name => normalize(name) === answer));
}
export const dayNumber = day => Math.floor(Date.parse(day+'T00:00:00Z') / 86400000);
export function shuffled(items, seed) {
  let state = seed >>> 0;
  const result = [...items];
  for (let i=result.length-1; i>0; i--) {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 4294967296) * (i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
export function dailyItem(items, number) {
  const cycle = Math.floor(number / items.length);
  return shuffled(items,cycle)[((number % items.length)+items.length)%items.length];
}
export function evaluate(items, target, attempts, text, limit) {
  const item = lookup(items,text);
  if (attempts.includes(target.name) || attempts.length >= limit) return 'finished';
  if (!item) return 'invalid';
  if (attempts.includes(item.name)) return 'repeat';
  return item === target ? 'correct' : 'wrong';
}
export function restore(items, target, saved, limit) {
  const attempts = [];
  if (Array.isArray(saved?.attempts) && saved.target === target.name) {
    for (const name of saved.attempts.slice(0,limit)) {
      const verdict = evaluate(items,target,attempts,name,limit);
      if (!['correct','wrong'].includes(verdict)) continue;
      attempts.push(lookup(items,name).name);
    }
  }
  const hints = saved?.target === target.name && Number.isInteger(saved?.hints)
    ? Math.max(0,Math.min(2,saved.hints)) : 0;
  return {target:target.name,attempts,hints};
}
