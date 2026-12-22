const escapeXML = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
const validXML = /^[\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]*$/u;

export function review(catalog, { sku, expected, title }) {
  const matches = catalog.filter((item) => item.sku === sku);
  if (!matches.length) return { error: 'missing' };
  if (matches.length > 1) return { error: 'duplicate' };
  if (matches[0].title !== expected) return { error: 'stale' };
  if (!title.trim()) return { error: 'empty' };
  if (title.trim() === expected) return { error: 'unchanged' };
  if (![sku, expected, title].every((value) => validXML.test(value))) return { error: 'invalid' };
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<preview sku="' + escapeXML(sku) + '">',
    '  <before>' + escapeXML(expected) + '</before>',
    '  <after>' + escapeXML(title.trim()) + '</after>',
    '</preview>',
  ].join('\n');
  return { xml };
}

// Tiny, purpose-built public grammar. The preview format is intentionally independent of SFCC.
const tags = { '#': 'title', '##': 'section', '>': 'copy', '@': 'product' };
export function compileBrief(input, language) {
  if (!['es', 'en'].includes(language)) throw RangeError('Unsupported language');
  const blocks = [],
    products = new Set();
  const lines = input.split(/\r?\n/);
  const fail = (error, line) => ({ error, line });
  let previous;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw) continue;
    const match = raw.match(/^(##|#|>|@)\s+(.+)$/u);
    if (!match) return fail('syntax', i + 1);
    const [, mark, value] = match;
    const type = tags[mark];
    if (!validXML.test(value)) return fail('invalid', i + 1);
    if (!previous && type !== 'title') return fail('first', i + 1);
    if (previous && type === 'title') return fail('title', i + 1);
    if ((previous === 'section' || previous === 'title') && type !== 'copy') return fail('copy', i + 1);
    if (type === 'product') {
      if (!['P01', 'P02'].includes(value)) return fail('product', i + 1);
      if (products.has(value)) return fail('duplicate', i + 1);
      products.add(value);
    }
    blocks.push({ type, value });
    previous = type;
  }
  if (!blocks.length) return fail('first', 1);
  if (previous === 'section' || previous === 'title') return fail('copy', lines.length);
  if (!products.size) return fail('missing', lines.length);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<campaign lang="' + language + '">',
    ...blocks.map(({ type, value }) =>
      type === 'product'
        ? '  <product ref="' + value + '"/>'
        : '  <' + type + '>' + escapeXML(value) + '</' + type + '>',
    ),
    '</campaign>',
  ].join('\n');
  return { blocks, xml };
}
