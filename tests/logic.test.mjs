import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { compileBrief, review } from '../docs/js/catalog.mjs';
import { cluster, companies, standardize } from '../docs/js/clustering.mjs';
import { benchmark, bm25, metrics } from '../docs/js/retrieval.mjs';
import { capacity, sample } from '../docs/js/capacity.mjs';
import { replay, route } from '../docs/js/inbox.mjs';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('An independent page brief compiles to ordered XML', () => {
  const result = compileBrief(read('research/brief.txt'), 'es');
  assert.deepEqual(
    result.blocks.map((b) => b.type),
    ['title', 'copy', 'product', 'section', 'copy', 'product'],
  );
  assert.match(result.xml, /ref="P02"/);
});
test('Copy and titles are XML data, never markup', () => {
  const { xml } = compileBrief('# A & B\r\n> <demo> "sample"\r\n@ P01', 'en');
  assert.match(xml, /A &amp; B/);
  assert.match(xml, /&lt;demo&gt; &quot;sample&quot;/);
  assert.doesNotMatch(xml, /<demo>/);
});
test('Unsupported blocks, unbound products and incomplete briefs never produce partial output', () => {
  for (const [text, reason] of [
    ['', 'first'],
    ['> Hello', 'first'],
    ['# X\n# X', 'title'],
    ['# X\n@ P01', 'copy'],
    ['# X\n> Body', 'missing'],
    ['# X\n> Body\n@ P01\n@ P01', 'duplicate'],
    ['# X\n> Body\n@ P00', 'product'],
    ['##Section', 'syntax'],
    ['# X\n> Body\n@ P02\n## End', 'copy'],
    ['# X\n> X\u0001\n@ P02', 'invalid'],
  ]) {
    const result = compileBrief(text, 'es');
    assert.equal(result.error, reason);
    assert.equal(result.xml, undefined);
  }
});
test('A stale, duplicate, absent, unchanged or empty listing cannot be exported', () => {
  const current = { sku: 'P01', title: 'A' };
  const brief = { sku: 'P01', expected: 'A', title: 'B' };
  assert.equal(review([current], brief).error, undefined);
  assert.equal(review([current, current], brief).error, 'duplicate');
  assert.equal(review([], brief).error, 'missing');
  assert.equal(review([current], { ...brief, expected: 'C' }).error, 'stale');
  assert.equal(review([current], { ...brief, title: ' ' }).error, 'empty');
  assert.equal(review([current], { ...brief, title: ' A ' }).error, 'unchanged');
});
test('Calendar union clips, merges nested bookings, handles adjacency and preserves gaps', () => {
  const report = capacity(sample);
  assert.deepEqual(report.gaps, [[615, 630]]);
  assert.deepEqual([report.sum, report.busy, report.overlap, report.free], [130, 105, 25, 15]);
  assert.deepEqual(
    capacity([
      [560, 580],
      [540, 560],
    ]).spans,
    [[540, 580]],
  );
  assert.deepEqual(
    capacity([
      [530, 540],
      [660, 701],
    ]).gaps,
    [[540, 660]],
  );
  assert.throws(() => capacity([[540, 539]]), RangeError);
});
test('All 16 interactive states match an independent minute-by-minute count', () => {
  for (let mask = 0; mask < 16; mask++) {
    const active = sample.filter((_, i) => mask & (1 << i));
    const expected = new Set();
    for (const [a, b] of active) for (let t = a; t < b; t++) if (t >= 540 && t < 660) expected.add(t);
    const result = capacity(active);
    assert.equal(result.busy, expected.size);
    assert.equal(
      result.gaps.reduce((s, [a, b]) => s + b - a, 0),
      120 - expected.size,
    );
  }
});
const events = JSON.parse(read('docs/data/events.json'));
test('Contact updates and duplicate message retries are separate operations', () => {
  for (const lang of ['es', 'en']) {
    const state = replay(events, lang),
      retried = replay(events.concat(events), lang);
    assert.equal(state.unique, 5);
    assert.equal(state.duplicates, 1);
    assert.equal(state.contacts.length, 4);
    assert.equal(state.contacts[0].reason, 'meeting');
    assert.deepEqual(state.contacts, retried.contacts);
  }
});
test('Price or appointment overrides generic commercial intent', () => {
  assert.equal(route('precio de una web'), 'quote');
  assert.equal(route('web y reunión'), 'meeting');
  assert.equal(route('I do not want a website'), 'review');
  assert.equal(route('No necesito web'), 'review');
  assert.equal(route('automate this'), 'lead');
  const lead = replay([
    { ...events[0], es: 'precio' },
    { ...events[2], es: 'web' },
  ]);
  assert.equal(lead.contacts[0].reason, 'quote');
});
test('Scaling centers nonconstant features and handles a constant column', () => {
  assert.deepEqual(
    standardize([
      [0, 42],
      [20, 42],
    ]),
    [
      [-1, 0],
      [1, 0],
    ],
  );
});
test('K-means is deterministic and assigns every company to a nearest centroid', () => {
  const points = companies().map(({ revenue, margin }) => [revenue, margin]);
  assert.equal(points.length, 48);
  for (const k of [2, 3, 4, 5])
    for (const scale of [false, true]) {
      const result = cluster(points, k, scale);
      assert.deepEqual(cluster(points, k, scale), result);
      assert.equal(
        result.counts.reduce((a, b) => a + b),
        48,
      );
      assert.ok(result.counts.every((n) => n > 0));
      assert.ok(result.silhouette >= -1 && result.silhouette <= 1);
      const matrix = scale ? standardize(points) : points;
      const means = result.counts.map((n, g) =>
        [0, 1].map((j) => matrix.reduce((s, p, i) => s + (result.labels[i] === g ? p[j] : 0), 0) / n),
      );
      matrix.forEach((p, i) => {
        const distances = means.map(([a, b]) => Math.hypot(a - p[0], b - p[1]));
        assert.equal(distances[result.labels[i]], Math.min(...distances));
      });
    }
});
test('A simple two-cluster silhouette has the expected value', () => {
  const result = cluster(
    [
      [0, 0],
      [1, 0],
      [10, 0],
      [11, 0],
    ],
    2,
    false,
  );
  assert.deepEqual(result.labels, [0, 0, 1, 1]);
  assert.ok(Math.abs(result.silhouette - (1 - (1 / 10.5 + 1 / 9.5) / 2)) < 1e-10);
  assert.throws(() =>
    cluster(
      [
        [2, 1],
        [2, 1],
        [2, 1],
      ],
      2,
    ),
  );
});

const raw = read('docs/data/library.json');
const data = JSON.parse(raw),
  vectors = JSON.parse(read('docs/data/cosines.json'));
test('Every score matrix matches the authored corpus, shape and labels', () => {
  assert.equal(createHash('sha256').update(raw).digest('hex'), vectors.sha256);
  assert.equal(vectors.dimensions, 384);
  assert.equal(new Set(data.documents.map((d) => d[0])).size, 16);
  assert.equal(new Set(data.queries.map((q) => q[0])).size, 24);
  assert.ok(data.queries.every((q) => data.documents.some((d) => d[0] === q[1])));
  assert.equal(Object.keys(vectors.scores).length, 4);
  for (const matrix of Object.values(vectors.scores)) {
    assert.equal(matrix.length, 24);
    assert.ok(matrix.every((r) => r.length === 16 && r.every((n) => Number.isFinite(n) && Math.abs(n) <= 1)));
  }
});
test('BM25 folds accents, ignores a repeated query term and gives no credit for zero overlap', () => {
  const texts = ['día de entrega', 'noche'];
  assert.deepEqual(bm25('DIA dia', texts), bm25('día', texts));
  assert.deepEqual(bm25('unrelated', texts), [0, 0]);
  assert.ok(bm25('entrega', texts)[0] > 0);
});
test('Evaluated rankings reproduce the reported scores and include a shared miss', () => {
  const rows = benchmark(data, vectors);
  assert.equal(metrics(rows, 'semantic', 3).hits, 23);
  assert.equal(metrics(rows, 'lexical', 3).hits, 19);
  assert.equal(metrics(rows, 'semantic', 3).mrr.toFixed(4), '0.8403');
  assert.equal(rows[8].semantic[8].id, 'D04');
  assert.equal(rows[8].lexical[14].id, 'D04');
  assert.equal(metrics(benchmark(data, vectors, 'en', 'es'), 'semantic', 1).hits, 22);
});
test('Rank and cutoff count misses in the denominator', () => {
  const cases = [
    { expected: 'A', rank: [{ id: 'B' }, { id: 'A' }] },
    { expected: 'B', rank: [] },
  ];
  assert.deepEqual(metrics(cases, 'rank', 2), { hits: 1, recall: 0.5, mrr: 0.25 });
  assert.equal(metrics(cases, 'rank', 1).recall, 0);
  assert.throws(() => metrics(cases, 'rank', 0));
});

test('Sender identity is independent of display name and event IDs are scoped by channel', () => {
  const first = events[0],
    another = { ...first, id: 'e6', sender: 'new' };
  assert.equal(replay([first, another]).contacts.length, 2);
  assert.equal(replay([first, { ...first, channel: 'Email' }]).contacts.length, 2);
  assert.throws(() => replay([first, { ...first, es: 'different' }]), /Conflicting/);
});
