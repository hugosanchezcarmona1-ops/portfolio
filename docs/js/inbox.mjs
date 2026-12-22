export function route(text) {
  const plain = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  if (/\b(precio|presupuesto|price|quote|cost|cuesta|pagar)\b/.test(plain)) return 'quote';
  if (/\b(reunion|meet|meeting|cita|appointment)\b/.test(plain)) return 'meeting';
  if (/\b(no|nunca|never|not|don't)\b/.test(plain)) return 'review';
  if (/\b(web|website|automatizar|automate)\b/.test(plain)) return 'lead';
  return 'review';
}

export function replay(messages, lang = 'es') {
  const seen = new Map(),
    contacts = new Map(),
    log = [];
  for (const { id, channel, sender, name, es, en } of messages) {
    const key = JSON.stringify([channel, sender]);
    const eventKey = JSON.stringify([channel, id]);
    const signature = JSON.stringify([sender, name, es, en]);
    const text = lang === 'es' ? es : en;
    if (seen.has(eventKey)) {
      if (seen.get(eventKey) !== signature) throw Error('Conflicting event ID');
      log.push({ id, name, channel, text, reason: 'duplicate' });
      continue;
    }
    seen.set(eventKey, signature);
    const reason = route(text),
      existing = contacts.get(key);
    log.push({ id, name, channel, text, reason });
    // A generic lead must never clear a pending request for human review.
    const priority = existing && existing.reason !== 'lead' && reason === 'lead' ? existing.reason : reason;
    const history = existing?.history || [];
    history.push(text);
    contacts.set(key, { name, channel, reason: priority, history, last: eventKey });
  }
  return { log, contacts: [...contacts.values()], unique: seen.size, duplicates: log.length - seen.size };
}
