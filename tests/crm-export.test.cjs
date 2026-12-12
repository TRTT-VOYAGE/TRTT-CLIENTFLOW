const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const context={window:{}};
vm.runInNewContext(fs.readFileSync("assets/js/crm-export.js","utf8"),context,{filename:"assets/js/crm-export.js"});
const csv=context.window.CLIENTFLOW_CRM_EXPORT;
test("exports a stable header and UTF-8 BOM",()=>{
 const output=csv.toCSV([]);
 assert.equal(output.charCodeAt(0),0xFEFF);
 assert.match(output,/^﻿"id","name","contact","email","phone","type","status","owner","updated"\r\n$/);
});
test("quotes commas, quotes and line breaks safely",()=>{
 const output=csv.toCSV([{id:"1",name:'Acme, "North"\nLtd',contact:"A",email:"a@example.test"}]);
 assert.match(output,/"Acme, ""North""\nLtd"/);
});
test("neutralizes spreadsheet formula prefixes",()=>{
 for(const value of ["=1+1","+SUM(A1:A2)","-10","@SUM(A1)","  =1+1"]){
  assert.ok(csv.safeCell(value).startsWith('"\''));
 }
});
test("preserves ordinary values and blank optional fields",()=>{
 assert.equal(csv.safeCell("Northstar Trading"),'"Northstar Trading"');
 assert.equal(csv.safeCell(null),'""');
});
test("serializes only the documented customer columns in a stable order",()=>{
 const output=csv.toCSV([{id:"CF-1",name:"N",contact:"C",email:"e",phone:"p",type:"Company",status:"Lead",owner:"O",updated:"Today",secret:"do-not-export"}]);
 assert.match(output,/"CF-1","N","C","e","p","Company","Lead","O","Today"/);
 assert.doesNotMatch(output,/do-not-export/);
});
