export const lang = document.documentElement.lang;
export const t = (es, en) => (lang === 'en' ? en : es);
export const fmt = (n, d = 1) =>
  n.toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
export const escape = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
export function save(text, name, mime = 'text/plain') {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=UTF-8' }));
  link.download = name;
  link.href = url;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function modes(label, items) {
  return (
    '<div class="modes" role="group" aria-label="' +
    label +
    '">' +
    items
      .map(
        ([id, text], i) =>
          '<button data-mode="' + id + '" aria-pressed="' + (i === 0) + '">' + text + '</button>',
      )
      .join('') +
    '</div>'
  );
}
export function switchMode(app, fn) {
  const buttons = app.querySelectorAll('button[data-mode]');
  for (const b of buttons)
    b.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === b));
      fn(b.dataset.mode);
    });
  fn(buttons[0].dataset.mode);
}
export const metric = (label, value, extra = '') =>
  '<div class="metric"><span>' + label + '</span><strong>' + value + '</strong>' + extra + '</div>';
export const panelTop = (label, info = '') =>
  '<div class="panel-top"><span class="label">' +
  label +
  '</span><span class="meta">' +
  info +
  '</span></div>';
export const repo = 'https://github.com/hugosanchezcarmona1-ops/portfolio/blob/main/';
