import { t, modes, switchMode, repo } from './ui.mjs';
const questions = {
  data: [
    'SQL · ' + t('Intervalos', 'Intervals'),
    t('¿Por qué puede fallar LAG al medir la ocupación?', 'Where can LAG fail in an occupancy report?'),
    t(
      'Imagina tres citas de 09:00 a 09:45, de 09:10 a 09:20 y de 09:30 a 10:15. Si solo comparas la última con la anterior, inventas un hueco de diez minutos. El máximo de todos los finales anteriores conserva las 09:45 y permite contar los 75 minutos una sola vez.',
      'Consider bookings at 09:00–09:45, 09:10–09:20 and 09:30–10:15. Comparing the last one only with its immediate predecessor invents a ten-minute gap. The running maximum keeps 09:45 as the prior end and counts all 75 minutes once.',
    ),
    'agenda',
    'occupancy.sql',
  ],
  software: [
    'XML · ' + t('Control de versiones', 'Version checks'),
    t(
      '¿Cómo evitarías sobrescribir la edición de un compañero?',
      'How would you avoid overwriting a colleague’s edit?',
    ),
    t(
      'Primero comprobaría que solo existe una ficha con ese SKU y que conserva el valor revisado. Si el título difiere, bloquearía la exportación. Para evitar otra edición entre la lectura y la escritura usaría una actualización condicional con la versión esperada.',
      'First check there is just one record with that SKU and its value is unchanged. If the title has changed, block the export. To prevent a concurrent change between reading and writing, use a conditional update with the expected version.',
    ),
    'fasart',
    'docs/js/catalog.mjs',
  ],
  ai: [
    'RAG · ' + t('Evaluación', 'Evaluation'),
    t(
      '¿Cómo distinguirías un fallo de búsqueda de un fallo de generación?',
      'How would you distinguish retrieval failure from generation failure?',
    ),
    t(
      'Etiquetaría la fuente correcta y comprobaría si aparece entre los primeros resultados. En la pregunta 09 en español, MiniLM la coloca novena. Si solo pasamos tres fragmentos al generador, falta la fuente necesaria. Probaría el mismo generador con esa fuente antes de modificarlo.',
      'Label the correct source and check its rank. On Spanish query 09 against Spanish documents, MiniLM ranks it ninth. A generator receiving three passages lacks the required source. I would test that same generator with the correct source before changing it.',
    ),
    'biblioteca',
    'research/encode.py',
  ],
};
export function mount(app) {
  app.innerHTML =
    modes(t('Perfil', 'Role'), [
      ['data', 'Data Analyst'],
      ['software', 'Software Engineer'],
      ['ai', 'AI Specialist'],
    ]) + '<div class="panel prompt" aria-live="polite"></div>';
  switchMode(app, (id) => {
    const [tag, q, answer, slug, file] = questions[id];
    app.querySelector('.prompt').innerHTML =
      '<span class="label">' +
      tag +
      '</span><h3>' +
      q +
      '</h3><details><summary>' +
      t('Ver respuesta', 'Show answer') +
      '</summary><p>' +
      answer +
      '</p></details><div class="actions"><a href="../' +
      slug +
      '/" class="primary">' +
      t('Probar el caso', 'Try the demo') +
      ' →</a><a href="' +
      repo +
      file +
      '" class="inline">' +
      t('Ver código', 'View code') +
      ' ↗</a></div>';
  });
}
