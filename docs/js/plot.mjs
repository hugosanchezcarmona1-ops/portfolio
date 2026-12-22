import { t, fmt, save, panelTop, metric } from './ui.mjs';
import { companies, cluster } from './clustering.mjs';

const rows = companies(),
  points = rows.map(({ revenue, margin }) => [revenue, margin]);
const x = (v) => 52 + (v / 1100) * 494,
  y = (v) => 244 - (v + 5) * 6.45;
const colors = ['#1549db', '#c64312', '#008674', '#8b37bd', '#384960'];

function scatter(groups, selected) {
  let svg =
    '<svg viewBox="0 0 575 294" role="img" aria-label="' +
    t(
      'Dispersión de ingresos y margen. El selector permite explorar los 48 puntos.',
      'Revenue and margin scatter plot. Explore all 48 points with the selector.',
    ) +
    '">';
  const label = (x, y, text, align = 'middle') =>
    '<text x="' + x + '" y="' + y + '" text-anchor="' + align + '">' + text + '</text>';
  for (let n = 0; n <= 1000; n += 200) {
    svg += '<path d="M' + x(n) + ' 18V244"/>' + label(x(n), 263, n);
  }
  for (let n = -5; n <= 30; n += 5) {
    svg += '<path d="M52 ' + y(n) + 'H546"/>' + label(40, y(n) + 4, n, 'end');
  }
  svg +=
    label(52, 12, t('Margen (%)', 'Margin (%)'), 'start') +
    label(545, 288, t('Ingresos (M€)', 'Revenue (€M)'), 'end');
  rows.forEach((c, i) => {
    const px = x(c.revenue),
      py = y(c.margin),
      g = groups.labels[i];
    svg +=
      '<g data-index="' +
      i +
      '"><title>' +
      c.id +
      ' · ' +
      String.fromCharCode(65 + g) +
      ' · ' +
      fmt(c.revenue) +
      ' M€ / ' +
      fmt(c.margin) +
      ' %</title><circle cx="' +
      px +
      '" cy="' +
      py +
      '" r="7" stroke="white" stroke-width="1.5" fill="' +
      colors[g] +
      '"/></g>';
  });
  const px = x(rows[selected].revenue),
    py = y(rows[selected].margin);
  return (
    svg +
    '<g pointer-events="none"><circle cx="' +
    px +
    '" cy="' +
    py +
    '" r="11" stroke="#131923" stroke-width="2" fill="none"/><rect x="' +
    (px - 22) +
    '" y="' +
    (py < 45 ? py + 15 : py - 38) +
    '" width="44" height="22" rx="5" fill="#131923"/><text x="' +
    px +
    '" y="' +
    (py < 45 ? py + 30 : py - 23) +
    '" text-anchor="middle" class="selected">' +
    rows[selected].id +
    '</text></g></svg>'
  );
}
export function mount(app) {
  app.innerHTML =
    '<div class="toolbar"><label>' +
    t('Grupos', 'Groups') +
    ' <select id="group">' +
    [2, 3, 4, 5].map((k) => '<option ' + (k === 3 ? 'selected' : '') + '>' + k + '</option>').join('') +
    '</select></label>' +
    '<label><input id="scale" type="checkbox" checked>' +
    t('Normalizar variables', 'Standardize variables') +
    '</label>' +
    '<label>' +
    t('Empresa', 'Company') +
    ' <select id="company">' +
    rows.map((r, i) => '<option value="' + i + '">' + r.id + '</option>').join('') +
    '</select></label>' +
    '<button class="light-btn export">CSV ↓</button></div>' +
    '<div class="split wide"><div class="panel plot"><div id="chart"></div><div class="legend"></div></div><div class="panel dark" id="profile" role="status"></div></div>';
  const selector = app.querySelector('#company'),
    chart = app.querySelector('#chart');
  let groups;
  function render() {
    const k = Number(app.querySelector('#group').value),
      scale = app.querySelector('#scale').checked;
    const index = Number(selector.value);
    groups = cluster(points, k, scale);
    const g = groups.labels[index],
      centroid = groups.centroids[g];
    chart.innerHTML = scatter(groups, index);
    app.querySelector('.legend').innerHTML = groups.counts
      .map(
        (n, j) =>
          '<span><i style="background:' +
          colors[j] +
          '"></i>' +
          String.fromCharCode(65 + j) +
          ' · ' +
          n +
          '</span>',
      )
      .join('');
    app.querySelector('#profile').innerHTML =
      panelTop(
        t('Empresa', 'Company') + ' ' + rows[index].id,
        t('Grupo', 'Group') + ' ' + String.fromCharCode(65 + g),
      ) +
      '<div class="numbers">' +
      metric(t('Ingresos', 'Revenue'), fmt(points[index][0]) + ' M€') +
      metric(t('Margen', 'Margin'), fmt(points[index][1]) + ' %') +
      '</div>' +
      '<p class="meta">' +
      t('Media del grupo', 'Group average') +
      ' · ' +
      fmt(centroid[0]) +
      ' M€ / ' +
      fmt(centroid[1]) +
      ' %</p><div class="divide"></div>' +
      metric(t('Silueta media', 'Mean silhouette'), fmt(groups.silhouette, 3)) +
      '<p class="meta">' +
      (scale
        ? t('Ambas variables pesan en unidades comparables.', 'Both features use comparable units.')
        : t('La escala de los ingresos domina la distancia.', 'The revenue scale dominates distance.')) +
      '</p>';
  }
  chart.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-index]');
    if (dot) {
      selector.value = dot.dataset.index;
      render();
    }
  });
  app.querySelector('.export').onclick = () => {
    const csv = [
      'id,revenue_m_eur,margin_pct,group,k,standardized',
      ...rows.map((r, i) =>
        [
          r.id,
          r.revenue,
          r.margin,
          String.fromCharCode(65 + groups.labels[i]),
          groups.counts.length,
          app.querySelector('#scale').checked,
        ].join(','),
      ),
    ].join('\r\n');
    save(csv, 'investoria-demo.csv', 'text/csv');
  };
  app.addEventListener('change', render);
  render();
}
