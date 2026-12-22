// Repeatable fictional companies. No market data or price forecasts.
export function companies() {
  let seed = 381;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const noise = () => random() + random() + random() - 1.5;
  const round = (value) => Math.round(value * 10) / 10;
  const groups = [
    [290, 21],
    [615, 4],
    [860, 18],
  ];
  return Array.from({ length: 48 }, (_, i) => {
    const [size, margin] = groups[i % 3];
    return {
      id: 'C' + String(i + 1).padStart(2, '0'),
      revenue: round(size + noise() * 255),
      margin: round(margin + noise() * 8),
    };
  });
}

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const dist = ([x, y], [u, v]) => Math.hypot(x - u, y - v);
const center = (rows) => [mean(rows.map((p) => p[0])), mean(rows.map((p) => p[1]))];

export function standardize(points) {
  const avg = center(points);
  const sd = avg.map((mu, j) => Math.sqrt(mean(points.map((p) => (p[j] - mu) ** 2))) || 1);
  return points.map((p) => p.map((x, j) => (x - avg[j]) / sd[j]));
}

// Deterministic farthest-first initialization. Stop once assignments stabilize.
export function cluster(points, k, scale = true) {
  if (
    !Number.isInteger(k) ||
    k < 2 ||
    k >= points.length ||
    points.some((p) => p.length !== 2 || !p.every(Number.isFinite))
  )
    throw RangeError('Invalid data or group count');
  const data = scale ? standardize(points) : points;
  const centers = [data[0]];
  while (centers.length < k) {
    const nearest = data.map((p) => Math.min(...centers.map((c) => dist(c, p))));
    const max = Math.max(...nearest);
    if (!max) throw RangeError('Not enough distinct points');
    centers.push(data[nearest.indexOf(max)]);
  }
  let labels = [],
    groups;
  for (let step = 0; step < 100; step++) {
    const next = data.map((p) => {
      const ds = centers.map((c) => dist(p, c));
      return ds.indexOf(Math.min(...ds));
    });
    if (next.every((v, i) => labels[i] === v)) break;
    if (step === 99) throw Error('Clustering did not converge');
    labels = next;
    groups = centers.map((_, g) => data.filter((_, i) => labels[i] === g));
    if (groups.some((g) => !g.length)) throw Error('Empty group');
    groups.forEach((g, i) => {
      centers[i] = center(g);
    });
  }
  const silhouette = mean(
    data.map((p, i) => {
      const own = groups[labels[i]];
      if (own.length === 1) return 0;
      const a = own.reduce((sum, q) => sum + dist(p, q), 0) / (own.length - 1);
      const b = Math.min(
        ...groups.flatMap((g, j) => (j === labels[i] ? [] : [mean(g.map((q) => dist(p, q)))])),
      );
      return (b - a) / (Math.max(a, b) || 1);
    }),
  );
  const centroids = groups.map((_, g) => center(points.filter((_, i) => labels[i] === g)));
  return { labels, silhouette, centroids, counts: groups.map((g) => g.length) };
}
