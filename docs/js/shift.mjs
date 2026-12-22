import { t, metric, fmt, panelTop } from './ui.mjs';
import { capacity, sample } from './capacity.mjs';
const clock = (n) => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
const slot = ([start, end]) => clock(start) + ' – ' + clock(end);
function bar([from, to], total = false) {
  const x = Math.max(from, 540),
    y = Math.min(to, 660);
  return (
    '<span class="bar' +
    (total ? ' combined' : '') +
    '" style="left:' +
    (x - 540) / 1.2 +
    '%;width:' +
    (y - x) / 1.2 +
    '%"></span>'
  );
}
export function mount(app) {
  app.innerHTML =
    '<div class="split wide"><div class="panel">' +
    panelTop(t('Citas', 'Bookings'), '09:00 — 11:00') +
    '<div class="schedule"><div class="row"><span></span><div class="ticks"><span>09:00</span><span>10:00</span><span>11:00</span></div></div>' +
    sample
      .map(
        (s, i) =>
          '<label class="row"><span><input type="checkbox" checked>' +
          'ABCD'[i] +
          '<small>' +
          slot(s) +
          '</small></span><span class="track">' +
          bar(s) +
          '</span></label>',
      )
      .join('') +
    '<div class="row last"><strong>' +
    t('Ocupación', 'Occupied') +
    '</strong><div class="track" id="merged"></div></div></div></div>' +
    '<div class="panel dark" id="result" role="status"></div></div>';
  const boxes = [...app.querySelectorAll('input')];
  function update() {
    const { spans, gaps, sum, busy, free, overlap, percentage } = capacity(
      sample.filter((_, i) => boxes[i].checked),
    );
    app.querySelector('#merged').innerHTML = spans.map((s) => bar(s, true)).join('');
    app.querySelector('#result').innerHTML =
      panelTop(t('Turno', 'Shift'), '120 min') +
      '<div class="big-value">' +
      fmt(percentage) +
      ' %</div><div class="numbers">' +
      metric(t('Suma en turno', 'Within shift'), sum + ' min') +
      metric(t('Solape', 'Overlap'), overlap + ' min') +
      metric(t('Ocupados', 'Occupied'), busy + ' min') +
      metric(t('Libres', 'Free'), free + ' min') +
      '</div>' +
      '<p class="ready">' +
      t('Huecos', 'Open slots') +
      ' · ' +
      gaps.map(slot).join(' / ') +
      '</p>';
  }
  boxes.forEach((box) => (box.onchange = update));
  update();
}
