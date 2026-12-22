import { t, save, modes, switchMode, panelTop } from './ui.mjs';
import { review } from './catalog.mjs';

import { campaign } from './campaign.mjs';
export function mount(host) {
  host.innerHTML =
    '<div id="editor"></div><details class="quality"><summary>' +
    t(
      'Control adicional · ¿Qué pasa si el catálogo ha cambiado?',
      'Additional check · What if the catalog has changed?',
    ) +
    '</summary><p>' +
    t(
      'Prueba un cambio de título sobre una ficha ya publicada. Una edición posterior o un SKU repetido bloquean este segundo XML.',
      'Try editing a published listing. A newer title or a duplicate SKU blocks this separate XML preview.',
    ) +
    '</p><div id="changes"></div></details>';
  campaign(host.querySelector('#editor'));
  const app = host.querySelector('#changes');
  const before = t('Crema hidratante', 'Moisturizing cream');
  const replacement = t('Crema hidratante · Día & noche', 'Moisturizing cream · Day & night');
  const original = { sku: 'P01', title: before };
  const samples = {
    clean: [original],
    stale: [{ sku: 'P01', title: t('Crema hidratante 50 ml', 'Moisturizing cream 50 ml') }],
    duplicate: [original, { ...original }],
  };
  const errors = {
    duplicate: t(
      'Hay dos fichas con el mismo SKU. Revisa las referencias antes de aplicar el cambio.',
      'Two records share this SKU. Check the references before making changes.',
    ),
    stale: t(
      'El título actual es distinto al aprobado. Revisa la versión de 50 ml antes de continuar.',
      'The current title differs from the approved version. Review the 50 ml edition before continuing.',
    ),
    empty: t('Escribe un título.', 'Enter a title.'),
    invalid: t(
      'El título contiene un carácter no válido en XML.',
      'This title contains an invalid XML character.',
    ),
    unchanged: t(
      'El título ya coincide. No hay un cambio que exportar.',
      'The title is identical. There is no change to export.',
    ),
  };
  app.innerHTML =
    modes(t('Escenario', 'Scenario'), [
      ['clean', t('Cambio válido', 'Valid edit')],
      ['stale', t('Edición posterior', 'Later edit')],
      ['duplicate', t('SKU duplicado', 'Duplicate SKU')],
    ]) +
    '<div class="split"><div class="panel">' +
    panelTop('Brief', 'SKU · P01') +
    '<dl><dt>' +
    t('Título aprobado', 'Approved title') +
    '</dt><dd>' +
    before +
    '</dd><dt>' +
    t('Título actual en la tienda', 'Current store title') +
    '</dt><dd id="stored"></dd></dl>' +
    '<label class="field">' +
    t('Nuevo título', 'New title') +
    '<input maxlength="110" autocomplete="off"></label></div>' +
    '<div class="panel dark">' +
    panelTop(t('Vista previa', 'Preview'), 'XML') +
    '<div role="status" id="status"></div><pre></pre><button class="light-btn">' +
    t('Descargar XML', 'Download XML') +
    ' ↓</button></div></div>';
  const input = app.querySelector('input'),
    download = app.querySelector('.light-btn'),
    status = app.querySelector('#status'),
    code = app.querySelector('pre');
  let scenario;
  input.value = replacement;
  function render() {
    const catalog = samples[scenario];
    const result = review(catalog, { sku: 'P01', expected: before, title: input.value });
    const current = app.querySelector('#stored');
    current.textContent = catalog.map((row) => row.title).join(' / ');
    current.classList.toggle('warn', scenario !== 'clean');
    download.disabled = !result.xml;
    status.className = result.error ? 'blocked' : 'ready';
    status.textContent = result.error
      ? t('Bloqueado. ', 'Blocked. ') + errors[result.error]
      : t('✓ Listo para revisión', '✓ Ready for review');
    code.textContent = result.xml || '';
  }
  input.addEventListener('input', render);
  download.addEventListener('click', () => save(code.textContent, 'preview-P01.xml', 'application/xml'));
  switchMode(app, (id) => {
    scenario = id;
    render();
  });
}
