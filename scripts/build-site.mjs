import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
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
// Pixel sizes of everything in site/art, written by the script that prepares the images.
const sizes = JSON.parse(await readFile(path.join(root, 'site', 'art', 'sizes.json'), 'utf8'));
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
  // "### 中文 · English" headings split a room into groups, shown in README order.
  const [head, ...groups] = readme.slice(start, end).split(/^### /m);
  section.groups = groups.map((block) => {
    const [zh, en] = block.split('\n', 1)[0].split(' · ');
    return { copy: { zh, en }, key: en, projects: parseRows(block, section) };
  });
  section.projects = groups.length ? section.groups.flatMap(({ projects }) => projects) : parseRows(head, section);
  if (!section.projects.length) throw new Error(`No projects found in ${section.marker}`);
}
const allProjects = sections.flatMap((section) => section.projects);
const allGroups = sections.flatMap((section) => section.groups);
const products = ['SayIt', 'JellIt', 'HailIt', 'GleanIt'];

// Every page must be complete in its own language, so a gap fails the build.
const reference = locales[0];
for (const locale of locales) {
  const missing = [
    ...Object.keys(reference.ui).filter((key) => !locale.ui[key]).map((key) => `ui.${key}`),
    ...sections.filter(({ id }) => locale.sections[id]?.length !== 3).map(({ id }) => `sections.${id}`),
    ...allProjects.filter(({ key, copy }) => !copy[locale.code] && !locale.projects?.[key]).map(({ key }) => `projects.${key}`),
    ...allGroups.filter(({ key, copy }) => !copy[locale.code] && !locale.groups?.[key]).map(({ key }) => `groups.${key}`),
    ...products.filter((key) => !locale.slogans?.[key]).map((key) => `slogans.${key}`),
  ];
  const stale = Object.keys(locale.projects ?? {}).filter((key) => !allProjects.some((project) => project.key === key));
  if (missing.length || stale.length) throw new Error(`site/i18n/${locale.code}.json: missing [${missing.join(', ')}] stale [${stale.join(', ')}]`);
}

const pagePath = (locale) => (locale === reference ? '/' : `/${locale.code}/`);
// Product screens exist in Chinese and English; every other page shows the English one.
const shotLanguage = (locale) => (locale.code === 'zh' ? 'zh' : 'en');

// Each project is one <article class="project-card">; the rooms differ in how they show it.
function parts(project, locale, heading = 'h3') {
  const { ui, code } = locale;
  const name = code !== 'zh' ? project.key : project.section === 'learning' ? project.name.split(' · ').at(-1) : project.name;
  const description = project.copy[code] ?? locale.projects[project.key];
  const status = inDevelopment.has(project.key)
    ? `<span class="project-status is-dev">${escapeHtml(ui.dev)}</span>`
    : project.stars ? `<span class="project-status"><span aria-hidden="true">★</span> <span class="visually-hidden">${escapeHtml(ui.stars)}</span>${project.stars}</span>` : '';
  return {
    open: (className, style = '') => `<article class="project-card ${className}"${style && ` style="${style}"`} data-search="${escapeHtml(`${project.name} ${description} ${project.tech}`.toLowerCase())}">`,
    title: `<${heading} class="project-name"><a class="project-title" href="${safeUrl(project.url)}" target="_blank" rel="noopener noreferrer"><bdi>${escapeHtml(name)}</bdi></a></${heading}>`,
    text: `<p class="project-text">${escapeHtml(description)}</p>`,
    foot: `<p class="project-foot"><span class="project-tech" dir="ltr">${project.tech.split(' / ').map(escapeHtml).join(' · ')}</span>${status}${project.sourceUrl && project.sourceUrl !== project.url
      ? `<a class="project-source" href="${safeUrl(project.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(ui.sourceAria.replace('{name}', project.key))}">${escapeHtml(ui.source)}</a>` : ''}</p>`,
    alt: escapeHtml(ui.shotAlt.replace('{name}', project.key)),
  };
}

const body = ({ title, text, foot }) => title + text + foot;
const image = (file, alt = '', className = '') => {
  const [width, height] = sizes[file];
  return `<img${className && ` class="${className}"`} src="/art/${file}.webp" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
};

// Screens hung on the parlour wall: crop ratio and frame colour differ per product.
const frames = {
  UltraCode: 'oak', Jobs: 'blue', GoGoGo: 'brick', BeenHere: 'walnut',
  earthOnline: 'oak', WordToFlush: 'green', Up2Down: 'blue', Cyberpsychosis: 'walnut',
};

const groupTitle = (group, locale) => `<h3 class="group-title">${escapeHtml(group.copy[locale.code] ?? locale.groups[group.key])}</h3>`;

const rooms = {
  experience: (_projects, locale, groups) => `<div class="wall wall-sea">${groups.map((group) => `<div class="project-group">${groupTitle(group, locale)}<div class="gallery">${group.projects.map((project) => {
    const part = parts(project, locale, 'h4');
    return `${part.open(`hung hung-${project.key.toLowerCase()}`)}<div class="frame is-${frames[project.key]}"><div class="mat">${image(`ui-${project.key.toLowerCase()}-${shotLanguage(locale)}`, part.alt)}</div></div><div class="placard">${body(part)}</div></article>`;
  }).join('\n')}</div></div>`).join('\n')}</div>`,

  // Each product keeps the closing card of its own site: emblem, wordmark, colours, slogan.
  family: ([wave, ...matrix], locale) => {
    const sea = parts(wave, locale);
    return `${sea.open('sea')}${image('sea', '', 'painting')}<div class="sea-text">${body(sea)}</div></article>
<div class="products">${matrix.map((project) => {
  const part = parts(project, locale); const id = project.key.toLowerCase();
  const picture = image(`${id}-${shotLanguage(locale)}`, part.alt);
  return `${part.open(`product is-${id}`)}<div class="product-card"><div class="product-text"><h3 class="wordmark"><a class="project-title" href="${safeUrl(project.url)}" target="_blank" rel="noopener noreferrer"><img src="/art/brand/${id}-icon.svg" alt="" width="64" height="64"><bdi><span>${project.key.slice(0, -2)}</span>It</bdi></a></h3><p class="product-slogan">${escapeHtml(locale.slogans[project.key])}</p>${part.text}${part.foot}</div><img class="product-emblem" src="/art/brand/${id}.svg" alt="" width="1024" height="1024" loading="lazy"></div>${id === 'gleanit' ? `<div class="product-picture frame is-oak"><div class="mat">${picture}</div></div>` : `<div class="product-picture is-hand">${picture}</div>`}</article>`;
}).join('\n')}</div>`;
  },

  tools: (projects, locale) => `<div class="cabinet">${projects.map((project) => {
    const part = parts(project, locale);
    return `${part.open('drawer')}<div class="drawer-label">${body(part)}</div><span class="drawer-pull" aria-hidden="true"></span></article>`;
  }).join('\n')}</div>`,

  learning: (_projects, locale, groups) => `<div class="shelves">${groups.map((group) => `<div class="project-group pile">${groupTitle(group, locale)}${group.projects.map((project) => {
    const part = parts(project, locale, 'h4');
    return `${part.open('book')}${body(part)}</article>`;
  }).join('\n')}</div>`).join('\n')}</div>`,

  hardware: (projects, locale) => `<div class="sheet">${projects.map((project) => { const part = parts(project, locale); return `${part.open('entry')}${body(part)}</article>`; }).join('\n')}</div>`,
  contributions: (projects, locale) => `<div class="entries">${projects.map((project) => { const part = parts(project, locale); return `${part.open('entry')}${body(part)}</article>`; }).join('\n')}</div>`,
};
const paintings = { experience: 'parlour', tools: 'workshop', learning: 'study', hardware: 'shed', contributions: 'fence' };

function projectSections(locale) {
  return sections.map(({ id, projects, groups }) => {
    const [title, , note] = locale.sections[id];
    const picture = paintings[id] && image(paintings[id], '', 'painting room-painting');
    const painting = id === 'hardware' ? `<div class="frame is-walnut room-picture"><div class="mat">${picture}</div></div>` : picture ?? '';
    return `<section class="room room-${id} project-section" id="${id}" aria-labelledby="heading-${id}">
  <div class="room-head"><h2 class="room-title" id="heading-${id}">${escapeHtml(title)}</h2><p class="room-note">${escapeHtml(note)}</p></div>
  ${painting}
  ${rooms[id](projects, locale, groups)}
</section>`;
  }).join('\n');
}

// The view counter's server mis-sizes non-Latin labels, so its caption is page text.
function statImages({ ui, streakLocale }) {
  const colors = { label: '5a4a3c', value: '8a3a2c' };
  const badge = (kind, label) => `https://img.shields.io/github/${kind}/PlutoKeating?style=flat-square&label=${encodeURIComponent(label)}&labelColor=${colors.label}&color=${colors.value}`;
  const streak = 'background=00000000&stroke=00000000&ring=3F8577&fire=C67A17&currStreakLabel=2F6B5F&currStreakNum=2B2540&sideNums=2B2540&sideLabels=5B5262&dates=6B6170';
  return [
    [`https://komarev.com/ghpvc/?username=PlutoKeating&style=flat-square&color=${colors.value}&label=GitHub`, ui.views, ui.views],
    [badge('followers', ui.followers), ui.followers],
    [badge('stars', ui.stars), ui.stars],
    [`https://streak-stats.demolab.com/?user=PlutoKeating&locale=${streakLocale}&disable_animations=true&hide_border=true&${streak}`, ui.streak],
  ].map(([src, alt, caption]) => `${caption ? `<span class="stat-caption" aria-hidden="true">${escapeHtml(caption)}</span>` : ''}<img class="remote-stat" loading="lazy" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`).join('\n');
}

// Runs before first paint. A saved choice wins; otherwise the browser's language
// list decides. Only the root address redirects, so a shared /fr/ link stays French.
function localeScript(locale) {
  if (locale !== reference) return '';
  const paths = Object.fromEntries(locales.map((item) => [item.code, pagePath(item)]));
  return `<script>(function(){var p=${JSON.stringify(paths)},c;try{c=localStorage.getItem("pk-lang")}catch(e){}
if(!p[c]){c="en";var l=navigator.languages||[navigator.language];for(var i=0;i<l.length;i++){var k=String(l[i]).toLowerCase().split("-")[0];if(p[k]){c=k;break}}}
if(c!=="${reference.code}")location.replace(p[c]+location.search+location.hash)})()</script>`;
}

function render(locale) {
  const { ui } = locale;
  const raw = {
    localeScript: localeScript(locale),
    alternates: [
      ...locales.map((item) => `<link rel="alternate" hreflang="${item.htmlLang}" href="${origin}${pagePath(item)}">`),
      `<link rel="alternate" hreflang="x-default" href="${origin}${pagePath(reference)}">`,
    ].join('\n  '),
    languageOptions: locales.map((item) => `<a class="lang-item${item === locale ? ' is-current' : ''}" href="${pagePath(item)}" hreflang="${item.htmlLang}" lang="${item.htmlLang}" data-lang="${item.code}"${item === locale ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`).join(''),
    heroIm: escapeHtml(ui.heroIm).replace('{name}', '<bdi>PlutoKeating</bdi>'),
    categoryLinks: sections.map(({ id, projects }) => `<a class="category-link is-${id}" href="#${id}"><span>${escapeHtml(locale.sections[id][1])}</span><span class="category-count">${projects.length}</span></a>`).join(''),
    projectSections: projectSections(locale),
    statImages: statImages(locale),
    heroPainting: image('house', escapeHtml(ui.heroAlt), 'painting hero-painting').replace('loading="lazy"', 'fetchpriority="high"'),
    nightPainting: image('night', '', 'night-painting'),
  };
  const text = {
    ...ui, htmlLang: locale.htmlLang, dir: locale.dir, short: locale.short, ogLocale: locale.ogLocale,
    canonical: `${origin}${pagePath(locale)}`,
    initialCount: ui.count.replace('{n}', allProjects.length), chartFile: `contribution-${locale.code}.svg`,
  };
  const fill = (values, transform) => (_match, key) => {
    if (!(key in values)) throw new Error(`Unknown template key: ${key}`);
    return transform(values[key]);
  };
  return template
    .replace(/\{\{([a-zA-Z0-9]+)\}\}(?!\})/g, fill({ ...text, ...Object.fromEntries(Object.keys(raw).map((key) => [key, `{{${key}}}`])) }, (value) => (/^\{\{\w+\}\}$/.test(value) ? value : escapeHtml(value))))
    .replace(/\{\{\{([a-zA-Z0-9]+)\}\}\}/g, fill(raw, String));
}

// Recolour GitHub's green ramp into garden pigments, straw to deep green. Cells are
// rounded and the labels follow the page language.
const contributionSvg = await readFile(path.join(root, 'contribution-dark.svg'), 'utf8');
const ramp = ['#e6dcc6', '#c9cba0', '#93ab7c', '#578467', '#24564b', '#6b6170'];
const githubRamp = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353', '#7d8590'];
const { months, days } = JSON.parse(await readFile(path.join(root, 'site', 'i18n', 'en.json'), 'utf8'));
function contributionChart(locale) {
  const labels = new Map([...months.map((label, i) => [label, locale.months[i]]), ...days.map((label, i) => [label, locale.days[i]])]);
  return contributionSvg
    .replace(/#[0-9a-f]{6}/gi, (color) => ramp[githubRamp.indexOf(color.toLowerCase())] ?? color)
    .replaceAll('shape-rendering:crispedges;', '')
    .replace(/<rect /g, '<rect rx="2.5" ')
    .replace(/(<text[^>]*>)([^<]+)/g, (_match, tag, label) => tag + escapeHtml(labels.get(label.trim()) ?? label));
}

const system = path.join(root, 'design-system');
await rm(output, { recursive: true, force: true });
for (const locale of locales) {
  const file = path.join(output, pagePath(locale), 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, render(locale));
  await writeFile(path.join(output, `contribution-${locale.code}.svg`), contributionChart(locale));
}
for (const file of ['app.js', 'favicon.ico', '_headers', '_redirects']) {
  await cp(path.join(root, 'site', file), path.join(output, file));
}
await cp(path.join(root, 'site', 'art'), path.join(output, 'art'), { recursive: true });
await cp(path.join(system, 'fonts'), path.join(output, 'fonts'), { recursive: true });
await cp(path.join(system, 'textures'), path.join(output, 'textures'), { recursive: true });
console.log(`Built ${allProjects.length} projects in ${locales.length} languages into dist/`);
