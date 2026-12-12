const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = { window: {} };
vm.runInNewContext(fs.readFileSync("assets/js/crm-persistence.js", "utf8"), context, {
  filename: "assets/js/crm-persistence.js"
});
const persistence = context.window.CLIENTFLOW_CRM_PERSISTENCE;

function makeStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    values
  };
}

function snapshot() {
  return {
    schemaVersion: 1,
    customers: [{
      id: "CF-1", name: "Example Company", contact: "Maya", email: "maya@example.test",
      phone: "+39 333 123 4567", type: "Company", status: "Lead", owner: "Unassigned",
      updated: "Today", communicationPreferences: {
        emailMarketing: "unknown", smsMarketing: "unknown", updatedAt: ""
      }
    }],
    tasks: [{
      id: "CF-T-1", customerId: "CF-1", title: "Call customer", owner: "Sales",
      dueAt: "2026-12-13T10:00:00.000Z", status: "Open"
    }],
    timeline: { "CF-1": [["Lead created", "Imported local record"]] },
    audit: [{
      id: "CF-A-1", at: "2026-12-12T10:00:00.000Z",
      action: "create", entity: "customer", recordId: "CF-1"
    }]
  };
}

test("normalizes a valid ClientFlow workspace snapshot", () => {
  const result = persistence.normalizeSnapshot(snapshot());
  assert.equal(result.customers.length, 1);
  assert.equal(result.tasks[0].customerId, "CF-1");
  assert.equal(result.timeline["CF-1"][0][0], "Lead created");
});

test("rejects unsupported schema versions and invalid customer records", () => {
  assert.equal(persistence.normalizeSnapshot({ ...snapshot(), schemaVersion: 2 }), null);
  const invalid = snapshot();
  invalid.customers[0].status = "Admin";
  assert.equal(persistence.normalizeSnapshot(invalid), null);
});

test("rejects duplicate IDs and tasks linked to unknown customers", () => {
  const duplicate = snapshot();
  duplicate.customers.push({ ...duplicate.customers[0] });
  assert.equal(persistence.normalizeSnapshot(duplicate), null);
  const orphan = snapshot();
  orphan.tasks[0].customerId = "CF-MISSING";
  assert.equal(persistence.normalizeSnapshot(orphan), null);
});

test("saves and reloads a validated snapshot from browser storage", () => {
  const storage = makeStorage();
  assert.equal(persistence.save(snapshot(), storage).ok, true);
  const loaded = persistence.load(storage);
  assert.equal(loaded.customers[0].name, "Example Company");
  assert.equal(loaded.audit.length, 1);
});

test("returns a safe failure when browser storage is unavailable", () => {
  const storage = { getItem() { return null; }, setItem() { throw new Error("quota"); } };
  assert.equal(persistence.save(snapshot(), storage).reason, "storage-unavailable");
});

test("exports a portable JSON backup with the schema version", () => {
  const exported = JSON.parse(persistence.exportJSON(snapshot()));
  assert.equal(exported.schemaVersion, 1);
  assert.equal(exported.customers[0].id, "CF-1");
  assert.ok(exported.exportedAt);
});


test("migrates schema v1 backups with an empty opportunity collection", () => {
  const legacy = persistence.normalizeSnapshot(snapshot());
  assert.equal(legacy.schemaVersion, 2);
  assert.deepEqual(Array.from(legacy.opportunities), []);
});

test("accepts valid customer-linked opportunities in schema v2", () => {
  const current = snapshot();
  current.schemaVersion = 2;
  current.opportunities = [{id:"CF-O-1",customerId:"CF-1",title:"Annual service agreement",owner:"Sales",stage:"Proposal",currency:"EUR",amount:1250,expectedCloseAt:"2027-01-15T12:00:00.000Z"}];
  const normalized = persistence.normalizeSnapshot(current);
  assert.equal(normalized.opportunities[0].stage, "Proposal");
  assert.equal(normalized.opportunities[0].amount, 1250);
});

test("rejects orphaned, duplicate and invalid opportunities", () => {
  const orphan = snapshot(); orphan.schemaVersion = 2;
  orphan.opportunities = [{id:"CF-O-1",customerId:"CF-MISSING",title:"Deal",stage:"Discovery",currency:"BDT",amount:10}];
  assert.equal(persistence.normalizeSnapshot(orphan), null);
  const invalid = snapshot(); invalid.schemaVersion = 2;
  invalid.opportunities = [{id:"CF-O-1",customerId:"CF-1",title:"Deal",stage:"Unknown",currency:"BDT",amount:10}];
  assert.equal(persistence.normalizeSnapshot(invalid), null);
  const duplicate = snapshot(); duplicate.schemaVersion = 2;
  const item = {id:"CF-O-1",customerId:"CF-1",title:"Deal",stage:"Discovery",currency:"BDT",amount:10};
  duplicate.opportunities = [item,{...item}];
  assert.equal(persistence.normalizeSnapshot(duplicate), null);
});
