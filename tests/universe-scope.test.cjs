const test = require('node:test');
const assert = require('node:assert/strict');
const scope = require('../assets/js/universe-scope.js');

test('mounts the Universe only on the visible home hero', () => {
  assert.equal(scope.shouldMount('overview', true, false), true);
  for (const route of ['crm', 'customer', 'follow-up', 'invoice', 'erp', 'tasks']) {
    assert.equal(scope.shouldMount(route, true, false), false, route);
  }
  assert.equal(scope.shouldMount('overview', false, false), false);
  assert.equal(scope.shouldMount('overview', true, true), false);
});

test('keeps a canvas only when it belongs to the active home hero', () => {
  assert.equal(scope.isAllowedCanvas('overview', true), true);
  assert.equal(scope.isAllowedCanvas('crm', true), false);
  assert.equal(scope.isAllowedCanvas('overview', false), false);
  assert.equal(scope.isAllowedCanvas('invoice', false), false);
});
