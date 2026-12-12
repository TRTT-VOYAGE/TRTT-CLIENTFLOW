const test=require("node:test");
const assert=require("node:assert/strict");
const preferences=require("../assets/js/preferences.js");
test("supports English, Bangla and Italian",()=>assert.deepEqual(preferences.supported,["en","bn","it"]));
test("translates known labels and safely leaves unknown copy unchanged",()=>{
assert.equal(preferences.translateText("Language","bn"),"ভাষা");
assert.equal(preferences.translateText("Dark","it"),"Scuro");
assert.equal(preferences.translateText("Customer entered note","bn"),"Customer entered note");
});
test("resolves explicit dark and light themes",()=>{
assert.equal(preferences.resolveTheme("dark",false),"dark");
assert.equal(preferences.resolveTheme("light",true),"light");
});
test("system theme follows the operating system preference",()=>{
assert.equal(preferences.resolveTheme("system",true),"dark");
assert.equal(preferences.resolveTheme("system",false),"light");
});
test("rejects unsupported language and theme settings",()=>{
assert.equal(preferences.setLanguage("xx"),false);
assert.equal(preferences.setTheme("sepia"),false);
});
test("accepts supported language and theme settings without browser globals",()=>{
assert.equal(preferences.setLanguage("bn"),true);
assert.equal(preferences.localeTag(),"bn-BD");
assert.equal(preferences.setTheme("system"),true);
assert.equal(preferences.getTheme(),"system");
preferences.setLanguage("en");preferences.setTheme("dark");
});
