const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = {window:{}};
vm.runInNewContext(fs.readFileSync("assets/js/crm-operations.js","utf8"),context,{filename:"assets/js/crm-operations.js"});
const ops = context.window.CLIENTFLOW_CRM_OPERATIONS;
const now = Date.parse("2026-12-12T12:00:00Z");
const tasks = [
  {id:"T-1",status:"Open",dueAt:"2026-12-12T11:00:00Z"},
  {id:"T-2",status:"Open",dueAt:"2026-12-13T11:00:00Z"},
  {id:"T-3",status:"In Progress",dueAt:"2026-12-13T11:00:00Z"},
  {id:"T-4",status:"Done",dueAt:"2026-12-10T11:00:00Z"},
  {id:"T-5",status:"Cancelled",dueAt:"2026-12-10T11:00:00Z"}
];

test("overdue is derived from due date, not stored status",()=>{
  assert.equal(ops.state(tasks[0],now),"Overdue");
  assert.equal(tasks[0].status,"Open");
});
test("completed and cancelled tasks never become overdue",()=>{
  assert.equal(ops.state(tasks[3],now),"Done");
  assert.equal(ops.state(tasks[4],now),"Cancelled");
});
test("filters return only the selected derived state",()=>{
  assert.deepEqual(ops.filter(tasks,"Overdue",now).map(x=>x.id),["T-1"]);
  assert.deepEqual(ops.filter(tasks,"In Progress",now).map(x=>x.id),["T-3"]);
});
test("unknown filter safely falls back to all tasks",()=>{
  assert.equal(ops.filter(tasks,"unexpected",now).length,5);
});
test("summary counts overdue separately from open",()=>{
  const counts=ops.summary(tasks,now);
  assert.equal(counts.total,5);
  assert.equal(counts.Overdue,1);
  assert.equal(counts.Open,1);
  assert.equal(counts.Done,1);
});
test("only active tasks can be completed",()=>{
  assert.equal(ops.canComplete(tasks[0]),true);
  assert.equal(ops.canComplete(tasks[3]),false);
  assert.equal(ops.canComplete(tasks[4]),false);
});