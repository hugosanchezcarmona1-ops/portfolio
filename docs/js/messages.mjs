import { lang, t, panelTop, metric, escape } from './ui.mjs';
import { replay } from './inbox.mjs';
export async function mount(app) {
  const response = await fetch(new URL('../data/events.json', import.meta.url));
  if (!response.ok) throw Error('Missing inbox fixture');
  const events = await response.json();
  const reviewed = new Set();
  const actions = {
    lead: t('Preparar propuesta', 'Prepare proposal'),
    quote: t('Revisar presupuesto', 'Review quote'),
    meeting: t('Coordinar reunión', 'Arrange meeting'),
    review: t('Revisar intención', 'Check intent'),
    duplicate: t('Duplicado ignorado', 'Duplicate ignored'),
  };
  app.innerHTML =
    '<div class="split"><div class="panel dark"><div id="message" aria-live="polite"></div><div class="steps"><button class="light-btn" id="next"></button><button class="reset">' +
    t('Reiniciar', 'Reset') +
    ' ↺</button></div></div>' +
    '<div class="panel">' +
    panelTop(t('Seguimiento', 'Follow-up')) +
    '<div id="leads"></div></div></div>';
  let n = 1;
  const next = app.querySelector('#next');
  function show() {
    const state = replay(events.slice(0, n), lang);
    const last = state.log.at(-1),
      end = n === events.length;
    app.querySelector('#message').innerHTML =
      panelTop(t('Entrada', 'Inbox') + ' · ' + escape(last.id), n + ' / ' + events.length) +
      '<p class="meta">' +
      escape(last.name) +
      ' · ' +
      escape(last.channel) +
      '</p><p class="quote">“' +
      escape(last.text) +
      '”</p><p class="ready">' +
      actions[last.reason] +
      '</p>';
    app.querySelector('#leads').innerHTML =
      '<div class="numbers three">' +
      metric(t('Únicos', 'Unique'), state.unique) +
      metric(t('Duplicados', 'Duplicates'), state.duplicates) +
      metric(t('Contactos', 'Contacts'), state.contacts.length) +
      '</div><ul class="contacts">' +
      state.contacts
        .map(
          (c) =>
            '<li><div><details><summary>' +
            escape(c.name) +
            ' · ' +
            escape(c.channel) +
            ' (' +
            c.history.length +
            ')</summary>' +
            c.history.map((text) => '<p>' + escape(text) + '</p>').join('') +
            '</details><span>' +
            actions[c.reason] +
            '</span></div><label><input type="checkbox" ' +
            (reviewed.has(c.last) ? 'checked' : '') +
            ' aria-label="' +
            escape(c.name) +
            ' · ' +
            t('Revisado', 'Reviewed') +
            '">' +
            t('Revisado', 'Reviewed') +
            '</label></li>',
        )
        .join('') +
      '</ul>';
    app.querySelectorAll('.contacts input').forEach(
      (box, i) =>
        (box.onchange = () => {
          const id = state.contacts[i].last;
          if (box.checked) reviewed.add(id);
          else reviewed.delete(id);
        }),
    );
    next.textContent = end
      ? t('Bandeja al día', 'All caught up')
      : t('Siguiente mensaje →', 'Next message →');
    next.disabled = end;
  }
  next.onclick = () => {
    if (n < events.length) n++;
    show();
  };
  app.querySelector('.reset').onclick = () => {
    n = 1;
    reviewed.clear();
    show();
  };
  show();
}
