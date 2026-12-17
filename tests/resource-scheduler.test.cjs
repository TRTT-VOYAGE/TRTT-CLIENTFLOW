const test = require("node:test");
const assert = require("node:assert/strict");
const { scheduleTask, BLOCKED } = require("../assets/js/resource-scheduler.js");

function profile(overrides = {}) {
  return {
    schema_version: "1.0",
    node_ref: "node-ref-0001",
    node_class: "phone_edge",
    observed_at: "2026-12-17T00:00:00Z",
    capabilities: {
      cpu: { status: "available", logical_processors: 8 },
      memory: { status: "available", available_bytes: 4096 },
      gpu: { status: "unknown", runtime_verified: false, dedicated_memory_bytes: null, shared_memory_bytes: null },
      npu: { status: "unknown", runtime_verified: false },
      storage: { status: "unknown", available_bytes: null }
    },
    authorization: { enrolled: true, cloud_execution_allowed: false }
  , ...overrides };
}

function task(overrides = {}) {
  return {
    task_ref: "task-ref-0001",
    task_type: "business_rule",
    data_classification: "internal",
    execution_policy: { local_only: true, cloud_allowed: false, paid_compute_allowed: false },
    requirements: { cpu: true, gpu: false, npu: false, min_available_memory_bytes: 512 },
    ...overrides
  };
}

test("routes a supported CPU task to an enrolled phone edge node", () => {
  const decision = scheduleTask(task(), [profile()]);
  assert.equal(decision.status, "ELIGIBLE");
  assert.equal(decision.execution_class, "phone_edge");
  assert.equal(decision.node_ref, "node-ref-0001");
});

test("unknown NPU is not treated as available", () => {
  const decision = scheduleTask(task({ requirements: { cpu: true, gpu: false, npu: true, min_available_memory_bytes: null } }), [profile()]);
  assert.equal(decision.reason, BLOCKED.CAPABILITY_UNAVAILABLE);
});

test("GPU tasks require both verified capability and runtime", () => {
  const decision = scheduleTask(task({ requirements: { cpu: false, gpu: true, npu: false, min_available_memory_bytes: null } }), [profile()]);
  assert.equal(decision.reason, BLOCKED.CAPABILITY_UNAVAILABLE);
});

test("insufficient memory returns a capacity denial", () => {
  const decision = scheduleTask(task({ requirements: { cpu: true, gpu: false, npu: false, min_available_memory_bytes: 8192 } }), [profile()]);
  assert.equal(decision.reason, BLOCKED.RESOURCE_CAPACITY_EXCEEDED);
});

test("invoice calculations require CPU and never route to AI accelerators", () => {
  const decision = scheduleTask(task({
    task_type: "invoice_calculation",
    requirements: { cpu: false, gpu: true, npu: false, min_available_memory_bytes: null }
  }), [profile()]);
  assert.equal(decision.reason, BLOCKED.CAPABILITY_UNAVAILABLE);
});

test("restricted data cannot leave the local-only policy", () => {
  const decision = scheduleTask(task({
    data_classification: "restricted",
    execution_policy: { local_only: false, cloud_allowed: false, paid_compute_allowed: false }
  }), [profile()]);
  assert.equal(decision.reason, BLOCKED.DATA_TRANSFER_DENIED);
});

test("cloud and paid execution remain denied even if requested by a task", () => {
  const decision = scheduleTask(task({
    execution_policy: { local_only: false, cloud_allowed: true, paid_compute_allowed: true }
  }), [profile()]);
  assert.equal(decision.reason, BLOCKED.OWNER_AUTHORIZATION_REQUIRED);
});

test("cloud compute nodes are never candidates in this baseline", () => {
  const cloud = profile({ node_class: "cloud_compute" });
  const decision = scheduleTask(task(), [cloud]);
  assert.equal(decision.reason, BLOCKED.OWNER_AUTHORIZATION_REQUIRED);
});

test("un-enrolled nodes are never candidates", () => {
  const untrusted = profile({ authorization: { enrolled: false, cloud_execution_allowed: false } });
  const decision = scheduleTask(task(), [untrusted]);
  assert.equal(decision.reason, BLOCKED.OWNER_AUTHORIZATION_REQUIRED);
});
