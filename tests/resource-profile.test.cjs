const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeResourceProfile } = require("../assets/js/resource-profile.js");

function profile(overrides = {}) {
  return {
    schema_version: "1.0",
    node_ref: "node-ref-0001",
    node_class: "phone_edge",
    observed_at: "2026-12-17T00:00:00Z",
    capabilities: {
      cpu: { status: "available", logical_processors: 8 },
      memory: { status: "available", available_bytes: 1024 },
      gpu: { status: "unknown", runtime_verified: false, dedicated_memory_bytes: null, shared_memory_bytes: null },
      npu: { status: "not_probed", runtime_verified: false },
      storage: { status: "unknown", available_bytes: null }
    },
    authorization: { enrolled: true, cloud_execution_allowed: false }
  , ...overrides };
}

test("normalizes a phone profile without inventing GPU, NPU or VRAM capability", () => {
  const result = normalizeResourceProfile(profile());
  assert.equal(result.capabilities.gpu.status, "unknown");
  assert.equal(result.capabilities.gpu.dedicated_memory_bytes, null);
  assert.equal(result.capabilities.npu.status, "not_probed");
  assert.equal(result.authorization.cloud_execution_allowed, false);
});

test("accepts CPU-only and partially probed devices", () => {
  const input = profile();
  input.capabilities.gpu = { status: "unavailable", runtime_verified: false };
  input.capabilities.npu = { status: "unknown", runtime_verified: false };
  assert.equal(normalizeResourceProfile(input).capabilities.cpu.status, "available");
});

test("rejects cloud-enabled profiles", () => {
  const input = profile();
  input.authorization.cloud_execution_allowed = true;
  assert.throws(() => normalizeResourceProfile(input), /cloud execution must remain disabled/);
});

test("rejects identifying or malformed enrollment references", () => {
  const input = profile();
  input.node_ref = "IMEI-123456";
  assert.throws(() => normalizeResourceProfile(input), /node_ref/);
});

test("rejects invalid processor counts and negative memory", () => {
  const input = profile();
  input.capabilities.cpu.logical_processors = 0;
  assert.throws(() => normalizeResourceProfile(input), /logical_processors/);
  const second = profile();
  second.capabilities.memory.available_bytes = -1;
  assert.throws(() => normalizeResourceProfile(second), /memory.available_bytes/);
});

test("does not mutate the caller profile", () => {
  const input = profile();
  const before = JSON.stringify(input);
  normalizeResourceProfile(input);
  assert.equal(JSON.stringify(input), before);
});
