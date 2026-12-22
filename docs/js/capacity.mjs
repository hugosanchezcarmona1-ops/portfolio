export const sample = [
  [525, 585],
  [550, 560],
  [570, 615],
  [630, 690],
];

export function capacity(bookings, open = 540, close = 660) {
  if (!Number.isInteger(open) || !Number.isInteger(close) || close <= open) throw RangeError('Invalid shift');
  const clipped = [];
  for (const [from, to] of bookings) {
    if (!Number.isInteger(from) || !Number.isInteger(to) || from >= to) throw RangeError('Invalid booking');
    if (from < close && to > open) clipped.push([Math.max(open, from), Math.min(close, to)]);
  }
  const spans = [],
    gaps = [];
  let cursor = open,
    sum = 0;
  for (const [from, to] of clipped.sort((a, b) => a[0] - b[0])) {
    sum += to - from;
    if (from > cursor) gaps.push([cursor, from]);
    if (from > cursor || !spans.length) spans.push([from, to]);
    else spans.at(-1)[1] = Math.max(cursor, to);
    cursor = Math.max(cursor, to);
  }
  if (cursor < close) gaps.push([cursor, close]);
  const busy = spans.reduce((n, [a, b]) => n + b - a, 0);
  return {
    spans,
    gaps,
    sum,
    busy,
    free: close - open - busy,
    overlap: sum - busy,
    percentage: (100 * busy) / (close - open),
  };
}
