const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const context={window:{}};
vm.runInNewContext(fs.readFileSync("assets/js/crm-consent.js","utf8"),context,{filename:"assets/js/crm-consent.js"});
const consent=context.window.CLIENTFLOW_CRM_CONSENT;

test("new customer preferences default to not recorded",()=>{
 assert.deepEqual({...consent.createDefaults()},{emailMarketing:"unknown",smsMarketing:"unknown",updatedAt:null});
});
test("normalizes invalid or missing preference states to unknown",()=>{
 assert.deepEqual({...consent.normalize({emailMarketing:"yes",smsMarketing:null,updatedAt:12})},{emailMarketing:"unknown",smsMarketing:"unknown",updatedAt:null});
});
test("preserves only the three supported states",()=>{
 assert.equal(consent.normalize({emailMarketing:"granted"}).emailMarketing,"granted");
 assert.equal(consent.normalize({smsMarketing:"withdrawn"}).smsMarketing,"withdrawn");
});
test("applies explicit preferences and timestamps the local preview change",()=>{
 const customer={communicationPreferences:consent.createDefaults()};
 const result=consent.apply(customer,{emailMarketing:"granted",smsMarketing:"withdrawn"},"2026-12-12T18:00:00.000Z");
 assert.equal(result.changed,true);
 assert.deepEqual({...customer.communicationPreferences},{emailMarketing:"granted",smsMarketing:"withdrawn",updatedAt:"2026-12-12T18:00:00.000Z"});
});
test("does not rewrite timestamp when preferences are unchanged",()=>{
 const customer={communicationPreferences:{emailMarketing:"granted",smsMarketing:"unknown",updatedAt:"old"}};
 const result=consent.apply(customer,{emailMarketing:"granted",smsMarketing:"unknown"},"new");
 assert.equal(result.changed,false);
 assert.equal(customer.communicationPreferences.updatedAt,"old");
});
test("changing a preference to unknown is an explicit reset",()=>{
 const customer={communicationPreferences:{emailMarketing:"granted",smsMarketing:"unknown",updatedAt:"old"}};
 const result=consent.apply(customer,{emailMarketing:"unknown",smsMarketing:"unknown"},"new");
 assert.equal(result.changed,true);
 assert.equal(customer.communicationPreferences.emailMarketing,"unknown");
 assert.equal(customer.communicationPreferences.updatedAt,"new");
});
test("does not mutate customer when no preference state changes",()=>{
 const customer={communicationPreferences:consent.createDefaults()};
 const before=JSON.stringify(customer);
 consent.apply(customer,{emailMarketing:"unknown",smsMarketing:"unknown"},"new");
 assert.equal(JSON.stringify(customer),before);
});
