import { lang, t, fmt, panelTop, escape, save } from './ui.mjs';
import { benchmark, metrics } from './retrieval.mjs';

async function read(name) {
  const response = await fetch(new URL('../data/' + name + '.json', import.meta.url));
  if (!response.ok) throw Error('Missing fixture: ' + name);
  return response.json();
}

export async function mount(app) {
  const [data, vectors] = await Promise.all([read('library'), read('cosines')]);
  app.innerHTML =
    '<div class="toolbar"><label>' +
    t('Pregunta → documentos', 'Query → documents') +
    ' <select id="languages">' +
    ['es-es', 'en-en', 'en-es', 'es-en']
      .map((l) => '<option value="' + l + '">' + l.toUpperCase().replace('-', ' → ') + '</option>')
      .join('') +
    '</select></label>' +
    '<label>' +
    t('Resultados', 'Results') +
    ' <select id="limit"><option>1</option><option selected>3</option><option>5</option></select></label><button class="light-btn failure">' +
    t('Ver fallo 09', 'Inspect failure 09') +
    '</button><button class="light-btn export">CSV ↓</button></div>' +
    '<label class="field query">' +
    t('Pregunta de prueba', 'Test question') +
    '<select id="question"></select></label>' +
    '<div id="ranking" aria-live="polite"></div>';
  const languages = app.querySelector('#languages'),
    limit = app.querySelector('#limit'),
    question = app.querySelector('#question');
  languages.value = lang + '-' + lang;
  let rows, source, target;
  function compute() {
    const index = question.selectedIndex;
    [source, target] = languages.value.split('-');
    rows = benchmark(data, vectors, source, target);
    question.innerHTML = rows
      .map(({ id, text }) => '<option>' + id + ' · ' + escape(text) + '</option>')
      .join('');
    question.selectedIndex = Math.max(index, 0);
    question.lang = source;
  }
  function render() {
    const k = Number(limit.value),
      row = rows[question.selectedIndex];
    const document = (id) => data.documents.find((d) => d[0] === id);
    const title = (id) => escape(document(id)[target === 'es' ? 1 : 2]);
    const body = (id) => escape(document(id)[target === 'es' ? 3 : 4]);
    function column(method, name) {
      const { hits, recall, mrr } = metrics(rows, method, k);
      const ranking = row[method],
        idx = ranking.findIndex((r) => r.id === row.expected);
      const items = ranking
        .slice(0, k)
        .map(
          ({ id, score }, i) =>
            '<details ' +
            (id === row.expected ? 'class="hit"' : '') +
            '><summary><span>' +
            (i + 1) +
            '. <span lang="' +
            target +
            '">' +
            title(id) +
            '</span>' +
            (id === row.expected ? ' ✓' : '') +
            '</span><span class="score">' +
            fmt(score, 3) +
            '</span></summary><p lang="' +
            target +
            '">' +
            body(id) +
            '</p></details>',
        )
        .join('');
      return (
        '<div class="panel result">' +
        panelTop(name, method === 'lexical' ? 'BM25' : 'MiniLM') +
        '<div class="recall"><strong>' +
        hits +
        ' / ' +
        rows.length +
        '</strong><span>Recall@' +
        k +
        ' · ' +
        fmt(100 * recall) +
        ' %<br>MRR@' +
        k +
        ' · ' +
        fmt(mrr, 3) +
        '</span></div>' +
        '<div class="meter"><div style="width:' +
        recall * 100 +
        '%"></div></div>' +
        '<p class="ranking-caption">' +
        row.id +
        ' · ' +
        (idx === -1
          ? t('Sin coincidencia para la fuente correcta', 'No match for the target')
          : t('Fuente correcta en posición ', 'Correct source at rank ') + (idx + 1)) +
        '</p>' +
        '<div class="rank">' +
        (items || '<p class="meta">' + t('Ninguna palabra coincide.', 'No matching terms.') + '</p>') +
        '</div></div>'
      );
    }
    app.querySelector('#ranking').innerHTML =
      '<p class="query-text" lang="' +
      source +
      '">' +
      escape(row.text) +
      '</p><div class="split">' +
      column('lexical', t('Por palabras', 'Keyword search')) +
      column('semantic', t('Por significado', 'Semantic search')) +
      '</div>' +
      '<div class="expected"><b>' +
      t('Fuente esperada', 'Expected source') +
      ' · ' +
      row.expected +
      ' · <span lang="' +
      target +
      '">' +
      title(row.expected) +
      '</span></b><p lang="' +
      target +
      '">' +
      body(row.expected) +
      '</p></div>' +
      '<p class="note">' +
      t(
        'El primer indicador cuenta aciertos entre las 24 preguntas. MRR premia las respuestas correctas que aparecen antes. Abre un resultado para leer el texto. Las puntuaciones de BM25 y MiniLM usan escalas distintas.',
        'The first figure counts hits across all 24 questions. MRR rewards earlier correct answers. Expand a result to read it. BM25 and MiniLM scores use different scales.',
      ) +
      '</p>';
  }
  app.querySelector('.failure').onclick = () => {
    languages.value = 'es-es';
    limit.value = '3';
    compute();
    question.selectedIndex = 8;
    render();
  };
  app.querySelector('.export').onclick = () => {
    const lines = ['query_lang,doc_lang,query_id,expected_id,method,rank,result_id,score,hit'];
    for (const row of rows)
      for (const method of ['lexical', 'semantic']) {
        const hits = row[method].slice(0, Number(limit.value));
        if (!hits.length)
          lines.push([source, target, row.id, row.expected, method, '', '', '', false].join(','));
        hits.forEach(({ id, score }, i) =>
          lines.push(
            [
              source,
              target,
              row.id,
              row.expected,
              method,
              i + 1,
              id,
              score.toFixed(6),
              id === row.expected,
            ].join(','),
          ),
        );
      }
    save(lines.join('\r\n'), 'retrieval-' + languages.value + '-top' + limit.value + '.csv', 'text/csv');
  };
  languages.onchange = () => {
    compute();
    render();
  };
  question.onchange = limit.onchange = render;
  compute();
  render();
}
