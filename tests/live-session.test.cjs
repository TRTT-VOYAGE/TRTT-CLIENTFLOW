const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = { window: {}, Date, Intl };
vm.runInNewContext(
  fs.readFileSync("assets/js/live-session.js", "utf8"),
  context,
  { filename: "assets/js/live-session.js" }
);
const session = context.window.CLIENTFLOW_SESSION;

test("elapsed time formats seconds, minutes and hours", () => {
  assert.equal(session.formatElapsed(12000), "12s");
  assert.equal(session.formatElapsed(125000), "2m 05s");
  assert.equal(session.formatElapsed(3661000), "1h 01m");
});

test("elapsed time never becomes negative", () => {
  assert.equal(session.formatElapsed(-5000), "0s");
});

test("session records are newest first and capped at eight", () => {
  for (let index = 1; index <= 10; index += 1) {
    session.record("Event " + index, "Local test event");
  }
  const events = session.snapshot();
  assert.equal(events.length, 8);
  assert.equal(events[0].label, "Event 10");
  assert.equal(events[7].label, "Event 3");
});

test("snapshot returns copies rather than mutable internal records", () => {
  const snapshot = session.snapshot();
  snapshot[0].label = "Changed outside";
  assert.notEqual(session.snapshot()[0].label, "Changed outside");
});

test("HTML escaping protects user-controlled text", () => {
  assert.equal(session.escapeHTML("<script>"x" & 'y'</script>"), "&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;");
});
