const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = {
  window: {},
  document: { readyState: "loading", addEventListener() {} },
  Array,
  String
};
vm.runInNewContext(fs.readFileSync("assets/js/command-palette.js", "utf8"), context, {
  filename: "assets/js/command-palette.js"
});
const filter = context.window.CLIENTFLOW_FILTER_COMMANDS;
const commands = [
  { id: "crm", label: "Open ClientFlow CRM", group: "WORKSPACES", description: "Customers and relationships", keywords: "clients contacts" },
  { id: "invoice", label: "Open Smart Invoice", group: "WORKSPACES", description: "Billing and collections", keywords: "finance payments" },
  { id: "session", label: "View Session Status", group: "SYSTEM", description: "Local browser session", keywords: "live connection" },
  { id: "add-customer", label: "Add a CRM customer", group: "CRM ACTIONS", description: "Open the customer form", keywords: "new customer create contact add" },
  { id: "new-followup", label: "Create a CRM follow-up", group: "CRM ACTIONS", description: "Create a task for a customer", keywords: "task reminder follow up due date" }
];

test("empty query returns a bounded suggested command list", () => {
  assert.equal(filter("", commands).map(item => item.id).join(","), "crm,invoice,session,add-customer,new-followup");
});

test("search is case-insensitive and trims whitespace", () => {
  assert.equal(filter("  cLiEnT  ", commands)[0].id, "crm");
});

test("search includes command descriptions and keywords", () => {
  assert.equal(filter("collections", commands)[0].id, "invoice");
  assert.equal(filter("connection", commands)[0].id, "session");
});

test("CRM action shortcuts can be found by their user intent", () => {
  assert.equal(filter("add customer", commands)[0].id, "add-customer");
  assert.equal(filter("follow-up", commands)[0].id, "new-followup");
});

test("unknown search returns an empty result", () => {
  assert.equal(filter("nonexistent", commands).length, 0);
});

test("filtering does not mutate the source command list", () => {
  const before = commands.map(item => item.id).join(",");
  filter("invoice", commands);
  assert.equal(commands.map(item => item.id).join(","), before);
});
