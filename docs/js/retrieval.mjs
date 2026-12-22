// The same scoring code runs in the browser and in the command-line report.
const words = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .match(/[\p{L}\p{N}]+/gu) || [];

export function bm25(query, documents, k1 = 1.2, b = 0.75) {
  const tokens = documents.map(words);
  const average = tokens.reduce((sum, d) => sum + d.length, 0) / tokens.length || 1;
  const terms = [...new Set(words(query))].map((term) => {
    const df = tokens.filter((d) => d.includes(term)).length;
    return { term, idf: Math.log(1 + (tokens.length - df + 0.5) / (df + 0.5)) };
  });
  return tokens.map((d) =>
    terms.reduce((score, { term, idf }) => {
      const tf = d.filter((t) => t === term).length;
      return score + (idf * tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * d.length) / average));
    }, 0),
  );
}

function rank(ids, scores, positiveOnly) {
  return ids
    .map((id, i) => ({ id, score: scores[i] }))
    .filter((hit) => !positiveOnly || hit.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}

export function benchmark(data, vectors, source = 'es', target = 'es') {
  const cos = vectors.scores[source + '-' + target];
  const ids = data.documents.map((d) => d[0]);
  const corpus = data.documents.map((d) => d[target === 'es' ? 3 : 4]);
  return data.queries.map((q, i) => {
    const text = q[source === 'es' ? 2 : 3];
    return {
      id: q[0],
      expected: q[1],
      text,
      lexical: rank(ids, bm25(text, corpus), true),
      semantic: rank(ids, cos[i], false),
    };
  });
}

export function metrics(cases, method, k) {
  if (!Number.isInteger(k) || k < 1 || !cases.length)
    throw RangeError('Expected queries and a positive integer k');
  let hits = 0,
    rr = 0;
  for (const row of cases) {
    const index = row[method].slice(0, k).findIndex((hit) => hit.id === row.expected);
    if (index >= 0) {
      hits++;
      rr += 1 / (1 + index);
    }
  }
  return { hits, recall: hits / cases.length, mrr: rr / cases.length };
}
