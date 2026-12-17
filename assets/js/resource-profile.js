(function (root) {
  "use strict";

  const STATES = new Set(["available", "unavailable", "unknown", "not_probed"]);
  const NODE_CLASSES = new Set(["phone_edge", "local_compute", "cloud_compute"]);

  function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function capability(value, label) {
    if (!isRecord(value) || !STATES.has(value.status)) {
      throw new TypeError(label + ".status must be a supported capability state");
    }
    return Object.freeze({ ...value });
  }

  function normalizeResourceProfile(input) {
    if (!isRecord(input)) throw new TypeError("resource profile must be an object");
    if (input.schema_version !== "1.0") throw new TypeError("unsupported resource profile schema_version");
    if (typeof input.node_ref !== "string" || !/^[A-Za-z0-9._:-]{8,96}$/.test(input.node_ref) || /^(?:IMEI|SERIAL|ANDROID[_-]?ID|DEVICE[_-]?ID)[-_:]/i.test(input.node_ref)) {
      throw new TypeError("node_ref must be a random, non-identifying enrollment reference");
    }
    if (!NODE_CLASSES.has(input.node_class)) throw new TypeError("unsupported node_class");
    if (typeof input.observed_at !== "string" || Number.isNaN(Date.parse(input.observed_at))) {
      throw new TypeError("observed_at must be a valid timestamp");
    }
    if (!isRecord(input.capabilities)) throw new TypeError("capabilities are required");
    if (!isRecord(input.authorization)) throw new TypeError("authorization is required");
    if (typeof input.authorization.enrolled !== "boolean") throw new TypeError("authorization.enrolled is required");
    if (input.authorization.cloud_execution_allowed !== false) {
      throw new TypeError("cloud execution must remain disabled in schema version 1.0");
    }

    const cpu = capability(input.capabilities.cpu, "cpu");
    const memory = capability(input.capabilities.memory, "memory");
    const gpu = capability(input.capabilities.gpu, "gpu");
    const npu = capability(input.capabilities.npu, "npu");
    const storage = capability(input.capabilities.storage, "storage");

    for (const [label, value] of [["cpu", cpu], ["memory", memory], ["gpu", gpu], ["npu", npu], ["storage", storage]]) {
      if (value.status === "available" && value.available_bytes != null &&
          (!Number.isSafeInteger(value.available_bytes) || value.available_bytes < 0)) {
        throw new TypeError(label + ".available_bytes must be a non-negative safe integer");
      }
    }
    if (memory.available_bytes != null &&
        (!Number.isSafeInteger(memory.available_bytes) || memory.available_bytes < 0)) {
      throw new TypeError("memory.available_bytes must be null or a non-negative safe integer");
    }
    if (cpu.logical_processors != null &&
        (!Number.isInteger(cpu.logical_processors) || cpu.logical_processors < 1 || cpu.logical_processors > 1024)) {
      throw new TypeError("cpu.logical_processors is outside the supported range");
    }
    if (gpu.dedicated_memory_bytes != null &&
        (!Number.isSafeInteger(gpu.dedicated_memory_bytes) || gpu.dedicated_memory_bytes < 0)) {
      throw new TypeError("gpu.dedicated_memory_bytes must be null or a non-negative safe integer");
    }
    if (gpu.shared_memory_bytes != null &&
        (!Number.isSafeInteger(gpu.shared_memory_bytes) || gpu.shared_memory_bytes < 0)) {
      throw new TypeError("gpu.shared_memory_bytes must be null or a non-negative safe integer");
    }

    return Object.freeze({
      schema_version: "1.0",
      node_ref: input.node_ref,
      node_class: input.node_class,
      observed_at: input.observed_at,
      capabilities: Object.freeze({ cpu, memory, gpu, npu, storage }),
      runtime: isRecord(input.runtime) ? Object.freeze({ ...input.runtime }) : Object.freeze({ provider: "unknown", verified: false }),
      constraints: isRecord(input.constraints) ? Object.freeze({ ...input.constraints }) : Object.freeze({}),
      authorization: Object.freeze({
        enrolled: input.authorization.enrolled,
        cloud_execution_allowed: false,
        authorization_ref: input.authorization.authorization_ref || null
      })
    });
  }

  const api = Object.freeze({ normalizeResourceProfile, STATES });
  root.CLIENTFLOW_RESOURCE_PROFILE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
