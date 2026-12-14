// Keep direct links to individual results and tables usable.
const bar = document.querySelector('.links');
const tabs = [...bar.querySelectorAll('a')];
const panels = tabs.map(a => document.getElementById(a.hash.slice(1)));
bar.setAttribute('role', 'tablist');

function select(i) {
  tabs.forEach((a, j) => {
    a.setAttribute('aria-selected', String(i === j));
    a.tabIndex = i === j ? 0 : -1;
    panels[j].hidden = i !== j;
  });
}
tabs.forEach((a, i) => {
  const panel = panels[i];
  a.id = 'tab-' + panel.id;
  a.setAttribute('role', 'tab');
  a.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', a.id);
  panel.tabIndex = 0;
  a.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(i);
    history.replaceState(null, '', a.hash);
    if (bar.getBoundingClientRect().top > innerHeight * .35) bar.scrollIntoView();
    readPosition();
  });
  a.addEventListener('keydown', event => {
    const n = tabs.length;
    const next = {ArrowRight:(i+1)%n, ArrowLeft:(i+n-1)%n, Home:0, End:n-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  });
});
function showTarget(initial) {
  const target = document.getElementById(location.hash.slice(1));
  const i = panels.findIndex(p => p.contains(target));
  if (i >= 0) {
    select(i);
    requestAnimationFrame(() => {
      (target === panels[i] ? bar : target).scrollIntoView();
    });
  } else if (initial || target?.id === 'experiments') {
    select(0);
  }
}
window.addEventListener('hashchange', () => showTarget(false));
showTarget(true);

const nav = [...document.querySelectorAll('nav a')];
function readPosition() {
  const edge = document.querySelector('header').offsetHeight + 75;
  const current = location.hash && panels.some(p => '#'+p.id === location.hash) && bar.getBoundingClientRect().top < innerHeight * .52 && document.querySelector('#experiments').getBoundingClientRect().top < innerHeight / 2 ? nav[nav.length-1] : nav.filter(a => document.getElementById(a.hash.slice(1)).getBoundingClientRect().top <= edge).pop();
  for (const a of nav) {
    if (a === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', readPosition, {passive:true});
window.addEventListener('resize', readPosition);
readPosition();

const modal = document.querySelector('dialog');
const image = modal.querySelector('img');
document.querySelectorAll('.zoom').forEach(link => {
  link.addEventListener('click', event => {
    if (!modal.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    image.classList.remove('full');
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    modal.showModal();
    image.parentElement.scrollTo(0, 0);
  });
});
image.addEventListener('click', () => image.classList.toggle('full'));
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
