import { readFileSync } from 'node:fs';
import { benchmark, metrics } from '../docs/js/retrieval.mjs';
function load(name) {
  return JSON.parse(readFileSync(new URL('../docs/data/' + name + '.json', import.meta.url)));
}
const data = load('library'),
  vectors = load('cosines');
console.log('query,document,method,k,hits,n,recall,mrr');
for (const source of ['es', 'en'])
  for (const target of ['es', 'en']) {
    const rows = benchmark(data, vectors, source, target);
    for (const method of ['lexical', 'semantic'])
      for (const k of [1, 3, 5]) {
        const { hits, recall, mrr } = metrics(rows, method, k);
        console.log(
          [source, target, method, k, hits, rows.length, recall.toFixed(4), mrr.toFixed(4)].join(','),
        );
      }
  }
