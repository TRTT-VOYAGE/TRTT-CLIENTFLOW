const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadMutations() {
  const context = { window: {} };
  vm.runInNewContext(
    fs.readFileSync("assets/js/crm-mutations.js", "utf8"),
    context,
    { filename: "assets/js/crm-mutations.js" }
  );
  return context.window.CLIENTFLOW_CRM_MUTATIONS;
}

test("commits in-memory state only when persistence succeeds", () => {
  const mutations = loadMutations();
  const state = { value: "before" };
  const saved = mutations.commit(
    () => { state.value = "after"; },
    () => true,
    () => { state.value = "before"; }
  );
  assert.equal(saved, true);
  assert.equal(state.value, "after");
});

test("rolls back in-memory state when persistence returns false", () => {
  const mutations = loadMutations();
  const state = { value: "before" };
  const saved = mutations.commit(
    () => { state.value = "after"; },
    () => false,
    () => { state.value = "before"; }
  );
  assert.equal(saved, false);
  assert.equal(state.value, "before");
});

test("rolls back in-memory state when persistence throws", () => {
  const mutations = loadMutations();
  const state = { value: "before" };
  const saved = mutations.commit(
    () => { state.value = "after"; },
    () => { throw new Error("storage quota"); },
    () => { state.value = "before"; }
  );
  assert.equal(saved, false);
  assert.equal(state.value, "before");
});

test("rolls back partial in-memory changes when apply throws", () => {
  const mutations = loadMutations();
  const state = { first: "before", second: "before" };
  const saved = mutations.commit(
    () => { state.first = "after"; throw new Error("mutation failed"); },
    () => true,
    () => { state.first = "before"; state.second = "before"; }
  );
  assert.equal(saved, false);
  assert.deepEqual(state, { first: "before", second: "before" });
});

test("rejects missing callbacks without changing state", () => {
  const mutations = loadMutations();
  assert.equal(mutations.commit(() => {}, () => true, null), false);
});
