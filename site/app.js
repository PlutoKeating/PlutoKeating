// Remember an explicit language choice; the root page reads it before first paint.
const languageMenu = document.querySelector('.lang-menu');
languageMenu.querySelectorAll('[data-lang]').forEach((link) => link.addEventListener('click', () => {
  try { localStorage.setItem('pk-lang', link.dataset.lang); } catch { /* storage can be blocked */ }
  link.hash = location.hash;
}));
document.addEventListener('click', (event) => {
  if (!languageMenu.contains(event.target)) languageMenu.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !languageMenu.open) return;
  languageMenu.open = false;
  languageMenu.querySelector('summary').focus();
});

const search = document.querySelector('#project-search');
const cards = [...document.querySelectorAll('.project-card')];
const sections = [...document.querySelectorAll('.project-section, .project-group')];
const count = document.querySelector('#result-count');
const empty = document.querySelector('#empty-state');

search?.addEventListener('input', () => {
  const query = search.value.trim().toLocaleLowerCase();
  let visible = 0;
  document.body.classList.toggle('is-searching', query !== '');
  for (const card of cards) {
    const match = card.dataset.search.includes(query);
    card.hidden = !match;
    if (match) visible++;
  }
  for (const section of sections) {
    section.hidden = !section.querySelector('.project-card:not([hidden])');
  }
  count.textContent = document.body.dataset.count.replace('{n}', visible);
  empty.hidden = visible !== 0;
});

document.querySelector('#year').textContent = new Date().getFullYear();

// 贡献墙在窄屏上需要横向滚动时，默认显示最右侧（最近的几个月）
const activityChart = document.querySelector('.activity-chart');
const chartImage = activityChart?.querySelector('img');
const scrollChartToLatest = () => {
  if (activityChart) activityChart.scrollLeft = activityChart.scrollWidth;
};
if (chartImage?.complete) scrollChartToLatest();
else chartImage?.addEventListener('load', scrollChartToLatest, { once: true });
window.addEventListener('resize', scrollChartToLatest);

document.querySelector('#clear-search')?.addEventListener('click', () => {
  search.value = '';
  search.dispatchEvent(new Event('input'));
  search.focus();
});
// Remote statistics retain useful alternative text if a third-party image is unavailable.
document.querySelectorAll('.remote-stat').forEach((img) => {
  const fallback = () => {
    const link = document.createElement('a');
    link.href = 'https://github.com/PlutoKeating';
    link.textContent = `${img.alt} · ${document.body.dataset.statFallback}`;
    link.className = 'stat-fallback';
    img.replaceWith(link);
  };
  if (img.complete && !img.naturalWidth) fallback();
  else img.addEventListener('error', fallback, { once: true });
});
