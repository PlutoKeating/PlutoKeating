import { readFile, writeFile, mkdir, copyFile, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const origin = 'https://plutokeating.beer';
const readme = await readFile(path.join(root, 'README.md'), 'utf8');
const template = await readFile(path.join(root, 'site', 'index.html'), 'utf8');

// The first locale is served at the root; the others live under /<code>/.
const localeCodes = ['zh', 'en', 'ar', 'fr', 'ru', 'es'];
const locales = await Promise.all(localeCodes.map(async (code) => ({
  code, ...JSON.parse(await readFile(path.join(root, 'site', 'i18n', `${code}.json`), 'utf8')),
})));

const sections = [
  { id: 'experience', marker: '## 🚀' },
  { id: 'family', marker: '## 🌊' },
  { id: 'tools', marker: '## 🛠' },
  { id: 'learning', marker: '## 📚' },
  { id: 'hardware', marker: '## 🔧' },
  { id: 'contributions', marker: '## 🤝' },
];
const inDevelopment = new Set(['earthOnline']);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function safeUrl(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:') throw new Error(`Unsupported URL: ${value}`);
  return escapeHtml(url.href);
}

// README rows hold the facts plus the Chinese and English copy ("中文<br>English").
function parseRows(block, section) {
  return block.split('\n').filter((line) => /^\| \[/.test(line)).map((line) => {
    const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
    const title = cells[0].match(/^\[([^\]]+)\]\((https:\/\/[^)]+)\)$/);
    const stars = cells[2].match(/⭐\s*\*\*(\d+)\*\*/);
    const source = cells[1].match(/ · \[源码\]\((https:\/\/[^)]+)\)/);
    const [zh, en] = cells[1].replace(source?.[0] ?? '', '').split(/<br\s*\/?>/);
    if (!title || !zh || !en || (!stars && cells[2] !== '—')) throw new Error(`Cannot parse project row: ${line}`);
    return {
      key: title[1].split(' · ')[0], name: title[1], url: title[2], sourceUrl: source?.[1] ?? null,
      copy: { zh, en }, stars: stars ? Number(stars[1]) : null,
      tech: section.id === 'contributions' ? 'Open Source' : cells[3], section: section.id,
    };
  });
}

for (const [index, section] of sections.entries()) {
  const start = readme.indexOf(section.marker);
  const end = readme.indexOf(sections[index + 1]?.marker ?? '## 📊');
  if (start < 0 || end < start) throw new Error(`Missing README section: ${section.marker}`);
  section.projects = parseRows(readme.slice(start, end), section);
  if (!section.projects.length) throw new Error(`No projects found in ${section.marker}`);
}
const allProjects = sections.flatMap((section) => section.projects);

// Every page must be complete in its own language, so a gap fails the build.
const reference = locales[0];
for (const locale of locales) {
  const missing = [
    ...Object.keys(reference.ui).filter((key) => !locale.ui[key]).map((key) => `ui.${key}`),
    ...sections.filter(({ id }) => locale.sections[id]?.length !== 3).map(({ id }) => `sections.${id}`),
    ...allProjects.filter(({ key, copy }) => !copy[locale.code] && !locale.projects?.[key]).map(({ key }) => `projects.${key}`),
  ];
  const stale = Object.keys(locale.projects ?? {}).filter((key) => !allProjects.some((project) => project.key === key));
  if (missing.length || stale.length) throw new Error(`site/i18n/${locale.code}.json: missing [${missing.join(', ')}] stale [${stale.join(', ')}]`);
}

const arrow = '<svg class="qz-dir-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const themes = [
  { id: 'dark', file: '', color: '#000000' },
  { id: 'morning', file: 'morning.html', color: '#fffcf7' },
];
const pagePath = (locale, theme) => `${locale === reference ? '/' : `/${locale.code}/`}${theme.file}`;

function projectCard(project, locale) {
  const { ui, code } = locale;
  const name = code === 'zh' ? project.name : project.key;
  const description = project.copy[code] ?? locale.projects[project.key];
  const status = inDevelopment.has(project.key)
    ? `<span class="qz-state is-amber project-status"><i aria-hidden="true"></i>${escapeHtml(ui.dev)}</span>`
    : project.stars === null ? ''
      : `<span class="qz-meta project-status"><span aria-hidden="true">★</span> <span class="visually-hidden">${escapeHtml(ui.stars)}</span>${project.stars}</span>`;
  const search = `${project.name} ${description} ${project.tech}`.toLowerCase();
  return `<article class="qz-card is-link project-card" data-search="${escapeHtml(search)}">
    <div class="project-meta"><span class="qz-meta" dir="ltr">${project.tech.split(' / ').map(escapeHtml).join(' · ')}</span>${status}</div>
    <h4><a class="project-title" href="${safeUrl(project.url)}" target="_blank" rel="noopener noreferrer"><bdi>${escapeHtml(name)}</bdi></a></h4>
    <p class="card-description">${escapeHtml(description)}</p>
    <div class="project-bottom"><span class="project-open" aria-hidden="true">${escapeHtml(['experience', 'family'].includes(project.section) ? ui.open : ui.view)}${arrow}</span>${project.sourceUrl
      ? `<a class="project-source" href="${safeUrl(project.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(ui.sourceAria.replace('{name}', project.key))}">${escapeHtml(ui.source)}</a>`
      : `<span>${escapeHtml(ui.closed)}</span>`}</div>
  </article>`;
}

function projectSections(locale) {
  return sections.map(({ id, projects }) => {
    const [title, , note] = locale.sections[id];
    return `<section class="project-section" id="${id}" aria-labelledby="heading-${id}">
  <div class="section-heading"><h3 id="heading-${id}">${escapeHtml(title)}<span class="qz-meta section-count">${projects.length}</span></h3><p>${escapeHtml(note)}</p></div>
  <div class="qz-cards">${projects.map((project) => projectCard(project, locale)).join('\n')}</div>
</section>`;
  }).join('\n');
}

// The view counter's server mis-sizes non-Latin labels, so its caption is page text.
function statImages({ ui, streakLocale }, theme) {
  const dark = theme.id === 'dark';
  const colors = dark ? { label: '141414', value: '262626' } : { label: '574951', value: '382d32' };
  const badge = (kind, label) => `https://img.shields.io/github/${kind}/PlutoKeating?style=flat-square&label=${encodeURIComponent(label)}&labelColor=${colors.label}&color=${colors.value}`;
  const streak = dark
    ? 'theme=dark&background=00000000&stroke=242424&ring=BAE6FD&fire=E5A03D&currStreakLabel=BAE6FD&currStreakNum=FFFFFF&sideNums=FFFFFF&sideLabels=B5B5B5&dates=8A8A8A'
    : 'background=00000000&stroke=D8CCC4&ring=226378&fire=97420C&currStreakLabel=226378&currStreakNum=282039&sideNums=282039&sideLabels=574951&dates=615362';
  return [
    [`https://komarev.com/ghpvc/?username=PlutoKeating&style=flat-square&color=${colors.value}&label=GitHub`, ui.views, ui.views],
    [badge('followers', ui.followers), ui.followers],
    [badge('stars', ui.stars), ui.stars],
    [`https://streak-stats.demolab.com/?user=PlutoKeating&locale=${streakLocale}&disable_animations=true&hide_border=true&${streak}`, ui.streak],
  ].map(([src, alt, caption]) => `${caption ? `<span class="stat-caption" aria-hidden="true">${escapeHtml(caption)}</span>` : ''}<img class="remote-stat" loading="lazy" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`).join('\n');
}

// Runs before first paint. A saved choice wins; otherwise the browser's language
// list decides. Only the root address redirects, so a shared /fr/ link stays French.
function localeScript(locale, theme) {
  if (locale !== reference) return '';
  const paths = Object.fromEntries(locales.map((item) => [item.code, pagePath(item, theme)]));
  return `<script>(function(){var p=${JSON.stringify(paths)},c;try{c=localStorage.getItem("pk-lang")}catch(e){}
if(!p[c]){c="en";var l=navigator.languages||[navigator.language];for(var i=0;i<l.length;i++){var k=String(l[i]).toLowerCase().split("-")[0];if(p[k]){c=k;break}}}
if(c!=="${reference.code}")location.replace(p[c]+location.search+location.hash)})()</script>`;
}

function render(locale, theme) {
  const { ui } = locale;
  const otherTheme = themes.find((item) => item !== theme);
  const raw = {
    localeScript: localeScript(locale, theme),
    alternates: [
      ...locales.map((item) => `<link rel="alternate" hreflang="${item.htmlLang}" href="${origin}${pagePath(item, theme)}">`),
      `<link rel="alternate" hreflang="x-default" href="${origin}${pagePath(reference, theme)}">`,
    ].join('\n  '),
    languageOptions: locales.map((item) => `<a class="qz-menu-item${item === locale ? ' is-current' : ''}" href="${pagePath(item, theme)}" hreflang="${item.htmlLang}" lang="${item.htmlLang}" data-lang="${item.code}"${item === locale ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`).join(''),
    heroIm: escapeHtml(ui.heroIm).replace('{name}', '<bdi>PlutoKeating</bdi>'),
    categoryLinks: sections.map(({ id }) => `<a class="qz-segment category-link" href="#${id}">${escapeHtml(locale.sections[id][1])}</a>`).join(''),
    projectSections: projectSections(locale),
    statImages: statImages(locale, theme),
    arrow,
  };
  const text = {
    ...ui, htmlLang: locale.htmlLang, dir: locale.dir, short: locale.short, ogLocale: locale.ogLocale,
    theme: theme.id, themeColor: theme.color, canonical: `${origin}${pagePath(locale, theme)}`,
    projectCount: allProjects.length, areaCount: sections.length,
    initialCount: ui.count.replace('{n}', allProjects.length), chartFile: `contribution-${theme.id}-${locale.code}.svg`,
    otherThemePath: pagePath(locale, otherTheme), otherThemeLabel: theme.id === 'dark' ? ui.light : ui.dark,
  };
  const fill = (values, transform) => (_match, key) => {
    if (!(key in values)) throw new Error(`Unknown template key: ${key}`);
    return transform(values[key]);
  };
  return template
    .replace(/\{\{([a-zA-Z0-9]+)\}\}(?!\})/g, fill({ ...text, ...Object.fromEntries(Object.keys(raw).map((key) => [key, `{{${key}}}`])) }, (value) => (/^\{\{\w+\}\}$/.test(value) ? value : escapeHtml(value))))
    .replace(/\{\{\{([a-zA-Z0-9]+)\}\}\}/g, fill(raw, String));
}

// Recolour GitHub's green ramp into the brand's monochrome ramp; the busiest days
// catch the ice light. Cells are rounded and the labels follow the page language.
const contributionSvg = await readFile(path.join(root, 'contribution-dark.svg'), 'utf8');
const ramps = {
  dark: ['#1c1c1c', '#3a3a3a', '#6b6b6b', '#d4d4d4', '#bae6fd', '#8a8a8a'],
  morning: ['#ece4da', '#cbbcb4', '#9c8890', '#5b4a60', '#226378', '#615362'],
};
const githubRamp = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353', '#7d8590'];
const { months, days } = JSON.parse(await readFile(path.join(root, 'site', 'i18n', 'en.json'), 'utf8'));
function contributionChart(locale, theme) {
  const labels = new Map([...months.map((label, i) => [label, locale.months[i]]), ...days.map((label, i) => [label, locale.days[i]])]);
  return contributionSvg
    .replace(/#[0-9a-f]{6}/gi, (color) => ramps[theme.id][githubRamp.indexOf(color.toLowerCase())] ?? color)
    .replaceAll('shape-rendering:crispedges;', '')
    .replace(/<rect /g, '<rect rx="2.5" ')
    .replace(/(<text[^>]*>)([^<]+)/g, (_match, tag, label) => tag + escapeHtml(labels.get(label.trim()) ?? label));
}

const system = path.join(root, 'Quetzalcoatl design system');
await rm(output, { recursive: true, force: true });
await mkdir(path.join(output, 'fonts'), { recursive: true });
for (const locale of locales) {
  for (const theme of themes) {
    const file = path.join(output, pagePath(locale, theme), theme.file ? '' : 'index.html');
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, render(locale, theme));
    await writeFile(path.join(output, `contribution-${theme.id}-${locale.code}.svg`), contributionChart(locale, theme));
  }
}
for (const file of ['app.js', 'favicon.ico', 'pluto-portrait.jpg', '_headers']) {
  await copyFile(path.join(root, 'site', file), path.join(output, file));
}
await copyFile(path.join(system, 'scripts', 'optics.js'), path.join(output, 'optics.js'));
for (const file of (await readdir(path.join(system, 'fonts'))).filter((name) => /\.(woff2?|txt)$/i.test(name))) {
  await copyFile(path.join(system, 'fonts', file), path.join(output, 'fonts', file));
}
console.log(`Built ${allProjects.length} projects in ${locales.length} languages into dist/`);
