const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const context={window:{}};
vm.runInNewContext(fs.readFileSync("assets/js/crm-segments.js","utf8"),context,{filename:"assets/js/crm-segments.js"});
const segments=context.window.CLIENTFLOW_CRM_SEGMENTS;
const integrationContext={window:{CLIENTFLOW_CRM_CONSENT:{createDefaults:()=>({emailMarketing:"unknown",smsMarketing:"unknown",updatedAt:null})},CLIENTFLOW_CRM_OPERATIONS:{}}};
vm.runInNewContext(fs.readFileSync("assets/js/crm-workspace.js","utf8"),integrationContext,{filename:"assets/js/crm-workspace.js"});
const crmFilter=integrationContext.window.CLIENTFLOW_CRM_FILTER;
const customers=[
 {id:"1",status:"Active",owner:"Sales Team",communicationPreferences:{emailMarketing:"granted",smsMarketing:"withdrawn"}},
 {id:"2",status:"Lead",owner:" Unassigned ",communicationPreferences:{emailMarketing:"unknown",smsMarketing:"unknown"}},
 {id:"3",status:"Lead",owner:"A. Taher",communicationPreferences:{emailMarketing:"granted",smsMarketing:"unknown"}},
 {id:"4",status:"Inactive",owner:"Sales Team",communicationPreferences:{emailMarketing:"withdrawn",smsMarketing:"withdrawn"}}
];
test("all segment includes every customer",()=>assert.equal(segments.filter(customers,"all").length,4));
test("lead segment selects only leads",()=>assert.deepEqual(segments.filter(customers,"leads").map(c=>c.id),["2","3"]));
test("active segment selects active accounts only",()=>assert.deepEqual(segments.filter(customers,"active").map(c=>c.id),["1"]));
test("unassigned segment trims and case-folds owner",()=>assert.deepEqual(segments.filter(customers,"unassigned").map(c=>c.id),["2"]));
test("preference review finds any channel still unknown",()=>assert.deepEqual(segments.filter(customers,"preference-review").map(c=>c.id),["2","3"]));
test("unknown or invalid segment safely falls back to all",()=>assert.equal(segments.filter(customers,"unexpected").length,4));
test("summary counts each overlapping segment independently",()=>assert.deepEqual({...segments.summary(customers)},{all:4,leads:2,active:1,unassigned:1,"preference-review":2}));
test("filter does not mutate the source array",()=>{const before=customers.slice();segments.filter(customers,"leads");assert.deepEqual(customers,before);});
test("quick segments compose with CRM text search and status filters",()=>{const searched=crmFilter(customers,"lead","Lead");assert.deepEqual(segments.filter(searched,"leads").map(c=>c.id),["2","3"]);});
test("quick segments preserve zero-result intersections",()=>{const searched=crmFilter(customers,"northstar","Lead");assert.equal(segments.filter(searched,"active").length,0);});

