const en = document.documentElement.lang === 'en';
const filters = document.querySelectorAll('[data-filter]');
const items = document.querySelectorAll('[data-roles]');
const count = document.querySelector('#count');
count.setAttribute('aria-live', 'polite');
const list = document.querySelector('.cards');
const order = {
  data: ['investoria', 'agenda', 'biblioteca', 'entrevista'],
  software: ['fasart', 'hub', 'agenda', 'entrevista'],
  ai: ['biblioteca', 'investoria', 'entrevista'],
};
function select(role) {
  const ranked = order[role];
  if (ranked) {
    for (const name of ranked)
      list.append(document.querySelector('a[href="' + name + '/"]').closest('article'));
  } else {
    list.append(...items);
  }
  let n = 0;
  for (const chip of filters) chip.setAttribute('aria-pressed', String(chip.dataset.filter === role));
  for (const item of items) {
    item.hidden = role !== 'all' && !item.dataset.roles.split(' ').includes(role);
    if (!item.hidden) n++;
  }
  count.textContent = String(n).padStart(2, '0');
}
const params = new URLSearchParams(location.search);
const languageLink = document.querySelector('.language');
function syncLanguageLink(key) {
  const target = new URL(languageLink.href);
  target.search = key && key !== 'all' ? '?area=' + key : '';
  target.hash = target.search ? 'projects' : '';
  languageLink.href = target.href;
}
const requested = params.get('area');
if (Object.hasOwn(order, requested)) {
  select(requested);
  syncLanguageLink(requested);
}
for (const chip of filters)
  chip.addEventListener('click', () => {
    const key = chip.dataset.filter;
    select(key);
    syncLanguageLink(key);
    const url = new URL(location.href);
    if (key === 'all') url.searchParams.delete('area');
    else url.searchParams.set('area', key);
    history.replaceState(null, '', url);
  });

// An illustrative demand surface. Peaks shift throughout a simulated month.
const host = document.getElementById('terrain');
const round = (n) => +n.toFixed(1);
const hill = (x, mean, width) => Math.exp(-((x - mean) ** 2) / width);
function volume(t, d) {
  const morning =
    hill(t, 0.26 + 0.042 * Math.sin(7 * d), 0.008 + 0.004 * d) * (0.32 + 0.45 * hill(d, 0.72, 0.055));
  const evening = hill(t, 0.65 + 0.12 * Math.sin(4 * d), 0.016) * (0.38 + 0.61 * hill(d, 0.36, 0.065));
  const noon = hill(t, 0.48, 0.012) * (0.08 + 0.27 * hill(d, 0.88, 0.05));
  return (morning + evening + noon) * 156 + 4 + 4 * Math.sin(24 * t + 7 * d);
}
function point(t, d) {
  return [round(168 + 440 * t - 142 * d), round(181 + 68 * t + 120 * d - volume(t, d) * 1.12)];
}
const line = (x, y, x2, y2, stroke) =>
  '<path d="M' + x + ' ' + y + ' L' + x2 + ' ' + y2 + '" stroke="' + stroke + '"/>';
let parts = [];
for (const [x, y] of [
  [26, 29],
  [608, 29],
  [26, 368],
  [608, 368],
]) {
  parts.push(line(x - 5, y, x + 5, y, '#b4becf'), line(x, y - 5, x, y + 5, '#b4becf'));
}
for (let n = 0; n <= 10; n++) {
  const f = n / 10;
  parts.push(line(168 + 440 * f, 181 + 68 * f, 26 + 440 * f, 301 + 68 * f, '#d7e0f9'));
  parts.push(line(168 - 142 * f, 181 + 120 * f, 608 - 142 * f, 249 + 120 * f, '#d7e0f9'));
}
for (let i = 0; i <= 44; i++) {
  const d = i / 44;
  const path = Array.from({ length: 121 }, (_, j) => point(j / 120, d).join(' ')).join(' ');
  const color = 'hsl(' + (224 + 9 * d) + ' 87% ' + (78 - 32 * d) + '%)';
  parts.push(
    '<polygon points="' +
      path +
      ' ' +
      (608 - 142 * d) +
      ' ' +
      (249 + 120 * d) +
      ' ' +
      (168 - 142 * d) +
      ' ' +
      (181 + 120 * d) +
      '" fill="url(#wash)"/>',
  );
  parts.push(
    '<polyline points="' +
      path +
      '" stroke="' +
      color +
      '" stroke-width="1.7" fill="none" stroke-linejoin="round"/>',
  );
}
host.innerHTML =
  '<svg aria-hidden="true" viewBox="0 0 640 398"><defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#f8faff"/><stop offset="1" stop-color="#dfe8ff"/></linearGradient></defs>' +
  parts.join('') +
  '<g id="cursor"></g></svg><input type="range" min="0" max="48" step="1" value="35" aria-label="' +
  (en ? 'Simulated demand by time of day' : 'Demanda simulada por hora del día') +
  '">';
const slider = host.querySelector('input');
const cursor = host.querySelector('#cursor');
function draw(index) {
  const t = index / 48,
    d = 16 / 44;
  const [x, y] = point(t, d);
  const value = Math.round(volume(t, d));
  const time =
    String(8 + Math.floor(index / 4)).padStart(2, '0') + ':' + String((index % 4) * 15).padStart(2, '0');
  const msg = time + '  /  ' + value + (en ? ' orders' : ' pedidos');
  const boxX = Math.min(433, Math.max(14, x - 66)),
    boxY = Math.max(2, y - 78);
  slider.setAttribute('aria-valuetext', msg);
  cursor.innerHTML =
    '<path d="M' +
    x +
    ' ' +
    (boxY + 35) +
    'V' +
    y +
    '" fill="none" stroke="#131923" stroke-width="1.3" stroke-dasharray="3 3"/><circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="7" stroke="white" stroke-width="3" fill="#fd5b29"/><rect x="' +
    boxX +
    '" y="' +
    boxY +
    '" width="196" height="35" rx="8" fill="#141b2d"/><text x="' +
    (boxX + 98) +
    '" y="' +
    (boxY + 23) +
    '" fill="white" font-size="14" font-family="Plex, monospace" text-anchor="middle" xml:space="preserve">' +
    msg +
    '</text>';
}
draw(+slider.value);
slider.oninput = () => draw(+slider.value);
slider.addEventListener('pointermove', (ev) => {
  if (ev.pointerType !== 'mouse' || ev.buttons) return;
  const rect = host.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) * 640) / rect.width;
  slider.value = String(Math.round(((x - point(0, 16 / 44)[0]) * 48) / 440));
  draw(+slider.value);
});
