const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const context={window:{}};
vm.runInNewContext(fs.readFileSync("assets/js/crm-identity.js","utf8"),context,{filename:"assets/js/crm-identity.js"});
const identity=context.window.CLIENTFLOW_CRM_IDENTITY;
const records=[
 {id:"CF-1",email:"maya@example.test",phone:"+880 1700-000-101"},
 {id:"CF-2",email:"rafi@example.test",phone:"+39 333 123 4567"}
];
test("normalizes email by trimming and case folding",()=>{
 assert.equal(identity.normalizeEmail("  MAYA@Example.Test "), "maya@example.test");
});
test("normalizes phone punctuation while retaining digits",()=>{
 assert.equal(identity.normalizePhone("+39 (333) 123-4567"),"393331234567");
});
test("detects duplicate email despite case and whitespace differences",()=>{
 const match=identity.findDuplicate(records,{email:" MAYA@EXAMPLE.TEST ",phone:""});
 assert.equal(match.field,"email");
 assert.equal(match.record.id,"CF-1");
});
test("detects duplicate phone across formatting differences",()=>{
 const match=identity.findDuplicate(records,{email:"new@example.test",phone:"+39 (333) 123-4567"});
 assert.equal(match.field,"phone");
 assert.equal(match.record.id,"CF-2");
});
test("does not treat blank or short phone values as duplicates",()=>{
 assert.equal(identity.findDuplicate(records,{email:"",phone:""}),null);
 assert.equal(identity.findDuplicate(records,{email:"new@example.test",phone:"12345"}),null);
});
test("allows a new email and phone combination",()=>{
 assert.equal(identity.findDuplicate(records,{email:"new@example.test",phone:"+880 1800-000-222"}),null);
});
