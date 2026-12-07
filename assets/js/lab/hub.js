// Lab hub: filter the experiment cards by kind.
const cards = [...document.querySelectorAll('[data-lxg]')];
document.querySelectorAll('[data-lxcat]').forEach((b) => b.addEventListener('click', () => {
  const c = b.dataset.lxcat; document.querySelectorAll('[data-lxcat]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  cards.forEach((t) => { t.hidden = c !== 'all' && t.dataset.lxg !== c; });
}));
if (location.hash === '#games') location.replace('/games');
