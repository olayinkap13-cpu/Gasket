// Pure functions, shared by the app and the tests.
(function (root) {
  const FIELDS = ['name', 'role', 'workplace', 'met', 'followUp'];

  function clean(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const c = {};
    for (const f of FIELDS) c[f] = typeof raw[f] === 'string' ? raw[f].trim() : '';
    if (!c.name) return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.followUp)) c.followUp = '';
    c.id = typeof raw.id === 'string' && raw.id ? raw.id : Date.now().toString(36) + Math.random().toString(36).slice(2);
    return c;
  }

  // Due = follow-up date is today or earlier. Dates are YYYY-MM-DD strings.
  function split(list, today, query = '') {
    const q = query.trim().toLowerCase();
    const hits = list.filter(c => !q || FIELDS.some(f => c[f].toLowerCase().includes(q)));
    const isDue = c => c.followUp && c.followUp <= today;
    return {
      due: hits.filter(isDue).sort((a, b) => a.followUp.localeCompare(b.followUp)),
      others: hits.filter(c => !isDue(c)).sort((a, b) => a.name.localeCompare(b.name))
    };
  }

  // Restoring adds or updates by id; it never removes contacts.
  function merge(current, incoming) {
    const byId = new Map(current.map(c => [c.id, c]));
    for (const raw of incoming) { const c = clean(raw); if (c) byId.set(c.id, c); }
    return [...byId.values()];
  }

  const api = { clean, split, merge };
  if (typeof module !== 'undefined') module.exports = api; else root.Gasket = api;
})(this);
