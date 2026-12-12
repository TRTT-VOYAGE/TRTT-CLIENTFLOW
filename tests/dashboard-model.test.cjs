const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = { window: {} };
vm.runInNewContext(
  fs.readFileSync("assets/js/dashboard-model.js", "utf8"),
  context,
  { filename: "assets/js/dashboard-model.js" }
);
const summarize = context.window.CLIENTFLOW_DASHBOARD_MODEL.summarize;

const customers = [
  { id: "C-1", name: "Northstar", status: "Active", owner: "Sales" },
  { id: "C-2", name: "Aster", status: "Lead", owner: "Unassigned" },
  { id: "C-3", name: "Meadow", status: "Inactive", owner: "Taher" }
];
const tasks = [
  { id: "T-1", customerId: "C-1", title: "Overdue call", owner: "Sales", dueAt: "2026-12-10T10:00:00Z", status: "Open" },
  { id: "T-2", customerId: "C-2", title: "Discovery", owner: "Taher", dueAt: "2026-12-20T10:00:00Z", status: "Open" },
  { id: "T-3", customerId: "C-3", title: "Review", owner: "Taher", dueAt: "2026-12-20T10:00:00Z", status: "In Progress" },
  { id: "T-4", customerId: "C-1", title: "Closed", owner: "Sales", dueAt: "2026-12-01T10:00:00Z", status: "Done" },
  { id: "T-5", customerId: "C-3", title: "Cancelled", owner: "Sales", dueAt: "2026-12-01T10:00:00Z", status: "Cancelled" }
];
const now = Date.parse("2026-12-12T12:00:00Z");

test("customer counts are derived from supplied records", () => {
  const result = summarize(customers, tasks, now);
  assert.equal(result.totalCustomers, 3);
  assert.equal(result.activeCustomers, 1);
  assert.equal(result.leads, 1);
  assert.equal(result.unassignedCustomers, 1);
});

test("task counts distinguish overdue, open, in-progress and completed", () => {
  const result = summarize(customers, tasks, now);
  assert.equal(result.totalTasks, 5);
  assert.equal(result.overdueTasks, 1);
  assert.equal(result.openTasks, 3);
  assert.equal(result.inProgressTasks, 1);
  assert.equal(result.completedTasks, 1);
});

test("next actions put overdue work first and exclude terminal tasks", () => {
  const result = summarize(customers, tasks, now);
  assert.equal(result.nextActions[0].id, "T-1");
  assert.deepEqual(Array.from(result.nextActions.map(item => item.id)), ["T-1", "T-3", "T-2"]);
  assert.equal(result.nextActions[0].customerName, "Northstar");
});

test("empty or invalid inputs produce a safe empty snapshot", () => {
  const result = summarize(null, undefined, now);
  assert.equal(result.totalCustomers, 0);
  assert.equal(result.totalTasks, 0);
  assert.deepEqual(Array.from(result.nextActions), []);
});

test("source records are not mutated while deriving the dashboard", () => {
  const before = JSON.stringify({ customers, tasks });
  summarize(customers, tasks, now);
  assert.equal(JSON.stringify({ customers, tasks }), before);
});
