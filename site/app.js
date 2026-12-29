const data = window.UMI_DATA;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'k' : String(n);
const external = 'target="_blank" rel="noopener"';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* intro: once per session, skipped for deep links */
(() => {
  const boot = $('#boot');
  let seen = false;
  try { seen = sessionStorage.getItem('umiBooted'); } catch {}
  const forced = /[?&]intro=1/.test(location.search);
  if ((seen && !forced) || location.hash.length > 1 || reduced) {
    boot.remove();
    return;
  }
  document.body.classList.add('lock');
  const done = () => {
    if (boot.classList.contains('out')) return;
    try { sessionStorage.setItem('umiBooted', 1); } catch {}
    boot.classList.add('out');
    document.body.classList.remove('lock');
    dispatchEvent(new Event('boot:done'));
    setTimeout(() => boot.remove(), 1100);
  };
  setTimeout(done, 2500);
  boot.onclick = done;
  addEventListener('keydown', done, { once: true });
})();

/* hero stats */
function countUp(el, to) {
  let start = null;
  const step = time => {
    start ??= time;
    const p = Math.min((time - start) / 1100, 1);
    el.textContent = fmt(Math.round(to * (1 - (1 - p) ** 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const stats = [
  [data.devices.length, 'devices'],
  [data.datasets.length, 'datasets'],
  [data.repos.length, 'repos'],
  [data.datasets.reduce((sum, d) => sum + d.downloads, 0), 'downloads'],
];
$('#stats').innerHTML = stats.map(([, label]) => `<div><b>0</b><span>${label}</span></div>`).join('');
document.querySelectorAll('#stats b').forEach((el, i) => countUp(el, stats[i][0]));

/* featured */
const featured = [
  { size: 'big', label: 'The original', title: 'Universal Manipulation Interface', img: 'assets/figures/umi.jpg', pos: '50% 60%', text: 'Stanford’s in-the-wild robot teaching system: handheld gripper, SLAM pipeline and policy training.', url: 'https://umi-gripper.github.io/' },
  { size: 'big narrow', label: 'Most downloaded', title: 'RealOmin 10Kh', img: 'img/device/das-finger.jpg', text: '13,000+ hours of manipulation data from GenRobot.', url: 'https://huggingface.co/datasets/genrobot2025/10Kh-RealOmin-OpenData' },
  { size: 's3', label: 'Japan · Airoa', title: 'YUBI by Airoa', img: 'img/38988e829d.jpg', pos: '50% 40%', text: 'Open dexterous gripper stack with public UMI-arena datasets on Hugging Face.', url: 'https://yubi.airoa.io/' },
  { size: 's3', label: 'Open hardware', title: 'Grabette', img: 'img/featured-grabette.jpg', text: 'Low-cost handheld gripper from Pollen Robotics with LeRobot output.', url: 'https://huggingface.co/blog/grabette' },
  { label: 'Wearable', title: 'HandUMI', img: 'img/featured-handumi.jpg', pos: '50% 100%', text: 'Hand-worn UMI for bimanual data without a robot.', url: 'https://github.com/murobotics-ai/handumi-hw' },
  { label: 'Force sensing', title: 'UMI-FT', img: 'img/featured-umift.jpg', text: 'Per-finger force/torque for compliant manipulation.', url: 'https://umi-ft.github.io/' },
  { label: 'Dexterous', title: 'DexUMI', img: 'assets/figures/dexumi.jpg', text: 'The human hand as the interface for dexterous robots.', url: 'https://dex-umi.github.io/' },
];
$('#bento').innerHTML = featured.map(f => `
  <a class="bt ${f.size || ''}" href="${f.url}" ${external}>
    <div class="bg" style="background-image:url(${f.img});background-position:${f.pos || '50% 50%'}"></div>
    <div class="in"><span class="label">${f.label}</span><h3>${f.title}</h3><p>${f.text}</p></div>
  </a>`).join('');

/* cards */
const initials = name => {
  name = name.split(' /')[0];
  return name.length <= 12 ? name : name.split(/[\s_-]+/).map(w => w[0]).join('').slice(0, 4).toUpperCase();
};
const placeholder = text => `<div class="ph">${esc(text)}</div>`;
const thumbs = window.UMI_THUMBS;
const picture = (src, name) => src
  ? `<img loading="lazy" src="${esc(src)}" alt="" data-fallback="${esc(initials(name))}">`
  : placeholder(initials(name));
const stars = n => n ? ` <span>★ ${esc(n)}</span>` : '';
const link = (url, label, solid) => `<a class="link${solid ? ' solid' : ''}" href="${esc(url)}" ${external}>${label}</a>`;
const maxDownloads = Math.max(...data.datasets.map(d => d.downloads));

// Gated datasets expose no frames, so they show their device family instead.
const familyPictures = {
  GenRobot: 'img/device/das.jpg',
  FastUMI: 'assets/figures/fast-umi.jpg',
  'HiFi-UMI': 'img/device/hifi.jpg',
  'Airoa / YUBI (Japan)': 'img/38988e829d.jpg',
  Grabette: 'img/featured-grabette.jpg',
  HandUMI: 'img/featured-handumi.jpg',
  'Touch in the Wild': 'assets/figures/touch-in-the-wild.jpg',
  DexWild: 'assets/figures/dexwild.jpg',
  'Stanford / LeRobot': 'assets/figures/umi.jpg',
};

function datasetCard(d) {
  const [owner, name] = d.id.split('/');
  return `<article class="card ds" data-id="${esc(d.id)}" tabindex="0">
    <div class="thumb">${picture(thumbs[d.id] || familyPictures[d.family], d.family.split(' ')[0])}<span class="badge">${esc(d.family)}</span>${d.gated ? '<span class="badge right">Gated</span>' : ''}</div>
    <div class="body">
      <h3>${esc(name)}</h3>
      <div class="org">by <b>${esc(owner)}</b> · updated ${esc(d.updated || 'n/a')}</div>
      <div class="bar"><i style="width:${Math.max(3, Math.sqrt(d.downloads / maxDownloads) * 100)}%"></i></div>
      <div class="meta"><span><b>${fmt(d.downloads)}</b> downloads</span>${d.likes ? `<span><b>${d.likes}</b> likes</span>` : ''}</div>
      <div class="row"><span class="link solid">View details →</span></div>
    </div>
  </article>`;
}

function deviceCard(d) {
  const license = d.license || '';
  const open = !/proprietary/i.test(license) && /MIT|Apache|open/i.test(license);
  const paper = d.links.find(l => l.t === 'paper');
  const code = d.links.find(l => l.t === 'code');
  const buy = d.buy && link(d.buy.url, d.buy.type === 'buy' ? `Buy${d.buy.price ? ' · ' + esc(d.buy.price) : ''} ↗` : 'Get a quote ↗', true);
  return `<article class="card">
    <div class="thumb${/figures\//.test(d.img) ? ' figure' : ''}">${picture(d.img, d.name)}</div>
    <div class="body">
      <h3>${esc(d.name)}${stars(d.stars)}</h3>
      <div class="tags"><span class="tag">${esc(d.category)}</span>${license ? `<span class="tag${open ? ' strong' : ''}">${esc(license)}</span>` : ''}${d.buy ? `<span class="tag strong">${d.buy.type === 'buy' ? 'For sale' : 'On request'}</span>` : ''}</div>
      <div class="org"><b>${esc(d.org)}</b>${d.year ? ' · ' + esc(d.year) : ''}</div>
      <p>${esc(d.summary)}</p>
      <div class="row">${buy || ''}${link(d.url, 'Website ↗', !d.buy)}${paper ? link(paper.u, 'Paper') : ''}${code ? link(code.u, 'Code') : ''}</div>
    </div>
  </article>`;
}

function repoCard(r) {
  return `<article class="card">
    <div class="thumb">${picture(thumbs[r.name], r.name.split('/')[1])}</div>
    <div class="body">
      <h3>${esc(r.name)}${stars(r.stars)}</h3>
      <div class="tags"><span class="tag">${esc(r.section)}</span></div>
      <p>${esc(r.desc)}</p>
      <div class="row">${link(r.url, 'GitHub ↗', true)}</div>
    </div>
  </article>`;
}

/* browse */
const tabs = {
  devices: { label: 'Devices', items: data.devices, card: deviceCard, text: d => [d.name, d.org, d.summary, d.license, d.category] },
  datasets: { label: 'Datasets', items: data.datasets, card: datasetCard, text: d => [d.id, d.family] },
  repos: { label: 'Code', items: data.repos, card: repoCard, text: r => [r.name, r.desc, r.section] },
};
const PAGE = 48;
let tab = 'devices';
let query = '';
let limit = PAGE;

const matches = key => tabs[key].items.filter(item => !query || tabs[key].text(item).join(' ').toLowerCase().includes(query));
const autoLoad = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.click()), { rootMargin: '240px' });

function render() {
  $('#tabs').innerHTML = Object.keys(tabs).map(key =>
    `<button class="tab${key === tab ? ' on' : ''}" role="tab" aria-selected="${key === tab}" data-k="${key}">${tabs[key].label}<small>${matches(key).length}</small></button>`).join('');
  const list = matches(tab);
  $('#count').textContent = `${list.length} result${list.length === 1 ? '' : 's'}`;
  autoLoad.disconnect();
  $('#out').innerHTML = list.length
    ? `<div class="grid">${list.slice(0, limit).map(tabs[tab].card).join('')}</div>`
    : '<div class="empty">Nothing matches that. Try another word or tab.</div>';
  if (list.length > limit) appendMoreButton(list);
}

// Appends the next page in place so cards already on screen don't replay.
function appendMoreButton(list) {
  const button = document.createElement('button');
  button.className = 'more';
  button.textContent = `Show ${list.length - limit} more`;
  button.onclick = () => {
    autoLoad.disconnect();
    button.remove();
    $('#out .grid').insertAdjacentHTML('beforeend', list.slice(limit, limit + PAGE).map(tabs[tab].card).join(''));
    limit += PAGE;
    if (list.length > limit) appendMoreButton(list);
  };
  $('#out').append(button);
  autoLoad.observe(button);
}

function show(key) {
  tab = key;
  limit = PAGE;
  render();
}
$('#tabs').onclick = e => { const key = e.target.closest('.tab')?.dataset.k; if (key) show(key); };
document.querySelectorAll('[data-go]').forEach(a => { a.onclick = () => show(a.dataset.go); });
$('#q').oninput = e => {
  query = e.target.value.toLowerCase().trim();
  limit = PAGE;
  render();
};
$('#q').onkeydown = e => { if (e.key === 'Enter' && query) $('#browse').scrollIntoView(); };

// A broken preview image falls back to the device initials.
$('#out').addEventListener('error', e => {
  if (e.target.tagName === 'IMG') e.target.outerHTML = placeholder(e.target.dataset.fallback);
}, true);

/* dataset drawer */
const drawer = $('#drawer');
const details = $('#details');
let openId = null;
let opener = null;

const description = text => String(text).replace(/[\t\r]/g, '').trim().slice(0, 4500).split(/\n{2,}/).map(block => {
  block = block.trim();
  if (!block) return '';
  const heading = block.match(/^#{1,6}\s*(.+)$/);
  return heading ? `<h5>${esc(heading[1])}</h5>` : `<p>${esc(block.replace(/^#{1,6}\s*/gm, '')).replace(/\n/g, '<br>')}</p>`;
}).join('');

function drawDetails(d, live, about) {
  const downloadCommand = `hf download ${d.id} --repo-type dataset`;
  const pills = [d.gated ? 'Gated' : 'Open', d.license && 'License: ' + d.license, d.size && 'Size: ' + d.size, ...(d.modality || []), d.family].filter(Boolean);
  const facts = [
    [fmt(live?.downloads ?? d.downloads), 'downloads'],
    [live?.likes ?? d.likes, 'likes'],
    [d.updated || 'n/a', 'last updated'],
    [d.files ? fmt(d.files) : 'n/a', 'files'],
  ];
  details.innerHTML = `
    <h2>${esc(d.title || d.id.split('/')[1])}</h2>
    <p class="by">${esc(d.id)}</p>
    <div class="tags">${pills.map(p => `<span class="tag">${esc(p)}</span>`).join('')}</div>
    ${d.gated ? '<div class="note"><b>Access is gated.</b> You need a Hugging Face account and must request access and accept the dataset terms before you can download it.</div>' : ''}
    <div class="facts">${facts.map(([value, label]) => `<div><b>${esc(value)}</b><span>${label}</span></div>`).join('')}</div>
    <h4>About</h4><div class="desc">${about}</div>
    <h4>Download</h4><div class="code"><code>${esc(downloadCommand)}</code><button class="link" id="copy">Copy</button></div>
    <div class="actions"><a class="link solid" href="${esc(d.url)}" ${external}>Open on Hugging Face ↗</a><a class="link" href="${esc(d.url)}/viewer" ${external}>Data viewer ↗</a></div>`;
  $('#copy').onclick = e => navigator.clipboard?.writeText(downloadCommand).then(() => { e.target.textContent = 'Copied'; });
}

function setDrawer(open) {
  drawer.classList.toggle('open', open);
  drawer.inert = !open;
  $('#scrim').classList.toggle('open', open);
  document.body.classList.toggle('lock', open);
}

async function openDataset(id) {
  const d = data.datasets.find(x => x.id === id);
  if (!d) return;
  openId = id;
  opener = document.activeElement;
  drawDetails(d, null, '<p>Loading description…</p>');
  details.scrollTop = 0;
  setDrawer(true);
  $('#close').focus();
  history.replaceState(null, '', '#ds=' + id);
  try {
    const response = await fetch('https://huggingface.co/api/datasets/' + id);
    if (!response.ok) throw new Error(response.status);
    const live = await response.json();
    if (openId === id) drawDetails(d, live, description(live.description || '') || '<p>No description provided.</p>');
  } catch {
    if (openId === id) drawDetails(d, null, '<p>Could not load the description. Open the dataset on Hugging Face for the full card.</p>');
  }
}

function closeDrawer() {
  if (!openId) return;
  openId = null;
  setDrawer(false);
  opener?.focus();
  history.replaceState(null, '', location.pathname + location.search);
}

$('#out').addEventListener('click', e => {
  const card = e.target.closest('.card.ds');
  if (card && !e.target.closest('a')) openDataset(card.dataset.id);
});
$('#out').addEventListener('keydown', e => {
  const card = e.target.closest('.card.ds');
  if (card && e.key === 'Enter') openDataset(card.dataset.id);
});
$('#close').onclick = closeDrawer;
$('#scrim').onclick = closeDrawer;

/* page chrome */
addEventListener('keydown', e => {
  if (e.key === 'Escape') closeDrawer();
  if (e.key === '/' && !openId && document.activeElement !== $('#q')) {
    e.preventDefault();
    scrollTo({ top: 0 });
    $('#q').focus({ preventScroll: true });
  }
});

const root = document.documentElement;
const wanted = new URLSearchParams(location.search).get('theme');
if (wanted) root.dataset.theme = wanted;
$('#theme').onclick = () => { root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; };

addEventListener('scroll', () => {
  const max = root.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, { passive: true });

// Cursor spotlight on cards.
addEventListener('pointermove', e => {
  const card = e.target.closest?.('.card');
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--x', `${e.clientX - box.left}px`);
  card.style.setProperty('--y', `${e.clientY - box.top}px`);
});

const revealer = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  revealer.unobserve(e.target);
}));
document.querySelectorAll('h2, .sub, .bt').forEach(el => {
  if (el.closest('.drawer')) return;
  el.classList.add('reveal');
  revealer.observe(el);
});

const hash = location.hash.slice(1);
if (tabs[hash]) tab = hash;
if (hash.startsWith('ds=')) tab = 'datasets';
render();
if (hash.startsWith('ds=')) openDataset(decodeURIComponent(hash.slice(3)));
else if (tabs[hash]) $('#browse').scrollIntoView();

// The explainer plays by itself while it is on screen.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) entry.target.play().catch(() => {});
    else entry.target.pause();
  }, { threshold: 0.4 }).observe(document.querySelector('.film'));
}
