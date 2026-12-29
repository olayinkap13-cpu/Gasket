const test = require('node:test');
const assert = require('node:assert');
const { clean, split, merge } = require('../contacts.js');

test('a name is required', () => assert.strictEqual(clean({ name: '  ' }), null));
test('due contacts include today and earlier', () => {
  const list = merge([], [
    { name: 'A', followUp: '2026-12-29' },
    { name: 'B', followUp: '2027-01-05' },
    { name: 'C' }
  ]);
  const r = split(list, '2026-12-29');
  assert.deepStrictEqual(r.due.map(c => c.name), ['A']);
  assert.deepStrictEqual(r.others.map(c => c.name), ['B', 'C']);
});
test('restore updates by id without removing anyone', () => {
  const out = merge(merge([], [{ id: '1', name: 'A' }, { id: '2', name: 'B' }]), [{ id: '1', name: 'A2' }]);
  assert.deepStrictEqual(out.map(c => c.name), ['A2', 'B']);
});
