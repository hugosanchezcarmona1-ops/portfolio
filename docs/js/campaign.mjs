import { t, lang, save, panelTop, escape } from './ui.mjs';
import { compileBrief } from './catalog.mjs';

const samples = {
  es: '# Luz de invierno\n> Cedro, ámbar y una tarde sin prisa.\n@ P01\n\n## Para regalar\n> Una edición en vidrio reciclado.\n@ P02',
  en: '# Winter light\n> Cedar, amber and a slow afternoon.\n@ P01\n\n## For someone special\n> An edition in recycled glass.\n@ P02',
};
const names = { P01: t('Vela de cedro', 'Cedar candle'), P02: t('Dúo de invierno', 'Winter duo') };
const messages = {
  syntax: t(
    'Usa #, ##, > o @ seguido de un espacio y un valor.',
    'Use #, ##, > or @ followed by a space and a value.',
  ),
  invalid: t(
    'El texto contiene un carácter no válido en XML.',
    'The text contains an invalid XML character.',
  ),
  first: t('Empieza con un título (#).', 'Start with a title (#).'),
  title: t(
    'Solo se admite un título principal. Usa ## para una sección.',
    'Use a single main title. Add a section with ##.',
  ),
  copy: t('Añade un párrafo (>) después de cada título.', 'Add a paragraph (>) after each heading.'),
  product: t('Referencia desconocida. Prueba P01 o P02.', 'Unknown reference. Try P01 or P02.'),
  duplicate: t('El producto ya aparece en la campaña.', 'This product is already in the campaign.'),
  missing: t(
    'Vincula al menos un producto con @ P01 o @ P02.',
    'Link at least one product with @ P01 or @ P02.',
  ),
};
export function campaign(app) {
  app.innerHTML =
    '<div class="split campaign"><div class="panel">' +
    panelTop(t('Brief editable', 'Editable brief'), '01 / 02') +
    '<textarea id="brief" aria-label="' +
    t('Brief de campaña', 'Campaign brief') +
    '" maxlength="1400" rows="8" autocomplete="off"></textarea>' +
    '<p class="syntax"># ' +
    t('Título · > Texto · @ Producto · ## Sección', 'Title · > Text · @ Product · ## Section') +
    '</p>' +
    '<div class="steps"><button class="light-btn" id="break">' +
    t('Simular error', 'Simulate error') +
    '</button><button class="reset">' +
    t('Restaurar', 'Restore') +
    ' ↺</button></div></div>' +
    '<div class="panel dark">' +
    panelTop(t('Resultado', 'Output'), '02 / 02') +
    '<div id="output"></div><p role="status" id="validation"></p>' +
    '<div class="steps"><button class="light-btn" id="download">' +
    t('Descargar XML', 'Download XML') +
    ' ↓</button><button id="toggle" class="reset"></button></div></div></div>';
  const find = (key) => app.querySelector(key);
  const input = find('#brief'),
    output = find('#output'),
    validation = find('#validation'),
    download = find('#download'),
    toggle = find('#toggle');
  let xmlMode = false,
    compiled;
  function update() {
    compiled = compileBrief(input.value, lang);
    const ok = !!compiled.blocks;
    validation.className = ok ? 'ready' : 'blocked';
    validation.textContent = ok
      ? '✓ ' + compiled.blocks.length + t(' bloques validados', ' blocks validated')
      : t('Línea ', 'Line ') + compiled.line + ' · ' + messages[compiled.error];
    download.disabled = toggle.disabled = !ok;
    toggle.textContent = xmlMode ? t('Ver página', 'View page') : t('Ver XML', 'View XML');
    output.hidden = !ok;
    if (!ok) {
      output.replaceChildren();
      return;
    }
    if (xmlMode) {
      const pre = document.createElement('pre');
      pre.textContent = compiled.xml;
      output.replaceChildren(pre);
    } else {
      const html = compiled.blocks
        .map(({ type, value }) => {
          if (type === 'product')
            return (
              '<div class="product"><i aria-hidden="true"></i>' +
              names[value] +
              '<small>' +
              value +
              '</small></div>'
            );
          const tag = { title: 'h3', copy: 'p', section: 'h4' }[type];
          return '<' + tag + '>' + escape(value) + '</' + tag + '>';
        })
        .join('');
      output.innerHTML = '<div class="mini-shop">' + html + '</div>';
    }
  }
  input.value = samples[lang];
  input.oninput = update;
  toggle.onclick = () => {
    xmlMode = !xmlMode;
    update();
  };
  find('#break').onclick = () => {
    const lines = input.value.split('\n');
    const i = lines.findIndex((line) => line.trim().startsWith('@'));
    if (i === -1) lines.push('@ P99');
    else lines[i] = '@ P99';
    input.value = lines.join('\n');
    update();
  };
  find('.reset').onclick = () => {
    input.value = samples[lang];
    xmlMode = false;
    update();
  };
  download.onclick = () => {
    if (compiled.xml) save(compiled.xml, 'campaign-' + lang + '.xml', 'application/xml');
  };
  update();
}
