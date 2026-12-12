const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = { window: {} };
vm.runInNewContext(
  fs.readFileSync("assets/js/navigation.js", "utf8"),
  context,
  { filename: "assets/js/navigation.js" }
);
const filterNavigation = context.window.CLIENTFLOW_FILTER_NAV;
const navigation = context.window.CLIENTFLOW_NAV;

test("empty query keeps every navigation destination visible", () => {
  const result = filterNavigation("", navigation);
  assert.ok(result.every(item => item.visible));
  assert.deepEqual(Array.from(result.find(item => item.id === "workspace").visibleChildren),
    ["crm", "erp", "invoice"]);
});

test("matching a nested destination keeps its parent group visible", () => {
  const result = filterNavigation("invoice", navigation);
  const group = result.find(item => item.id === "workspace");
  assert.equal(group.visible, true);
  assert.equal(group.expanded, true);
  assert.deepEqual(Array.from(group.visibleChildren), ["invoice"]);
});

test("matching a group label keeps the group visible without forcing expansion", () => {
  const result = filterNavigation("operations", navigation);
  const group = result.find(item => item.id === "operations");
  assert.equal(group.visible, true);
  assert.equal(group.expanded, false);
  assert.deepEqual(Array.from(group.visibleChildren), ["tasks", "calendar", "team"]);
});

test("search is case-insensitive and ignores surrounding whitespace", () => {
  const result = filterNavigation("  cRm  ", navigation);
  const group = result.find(item => item.id === "workspace");
  assert.equal(group.visible, true);
  assert.deepEqual(Array.from(group.visibleChildren), ["crm"]);
});

test("unmatched query hides every destination", () => {
  const result = filterNavigation("not-a-real-destination", navigation);
  assert.ok(result.every(item => !item.visible));
});
