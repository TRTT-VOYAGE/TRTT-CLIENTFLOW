(function (root) {
  "use strict";

  const profileApi = typeof require === "function"
    ? require("./resource-profile.js")
    : root.CLIENTFLOW_RESOURCE_PROFILE;

  const BLOCKED = Object.freeze({
    CAPABILITY_UNAVAILABLE: "CAPABILITY_UNAVAILABLE",
    RESOURCE_CAPACITY_EXCEEDED: "RESOURCE_CAPACITY_EXCEEDED",
    RESOURCE_UNAVAILABLE: "RESOURCE_UNAVAILABLE",
    OWNER_AUTHORIZATION_REQUIRED: "OWNER_AUTHORIZATION_REQUIRED",
    DATA_TRANSFER_DENIED: "DATA_TRANSFER_DENIED"
  });

  function result(status, reason, nodeRef, executionClass) {
    return Object.freeze({ status, reason, node_ref: nodeRef || null, execution_class: executionClass || null });
  }

  function scheduleTask(task, profiles) {
    if (!task || typeof task !== "object" || Array.isArray(task)) throw new TypeError("task must be an object");
    if (!Array.isArray(profiles)) throw new TypeError("profiles must be an array");
    if (!task.requirements || typeof task.requirements !== "object") throw new TypeError("task requirements are required");
    const policy = task.execution_policy || {};
    const classification = task.data_classification;
    if (!["public", "internal", "confidential", "restricted"].includes(classification)) {
      throw new TypeError("unsupported data_classification");
    }
    if (policy.cloud_allowed !== false || policy.paid_compute_allowed !== false) {
      return result("BLOCKED", BLOCKED.OWNER_AUTHORIZATION_REQUIRED);
    }
    if (classification === "restricted" && policy.local_only !== true) {
      return result("BLOCKED", BLOCKED.DATA_TRANSFER_DENIED);
    }
    if (task.task_type === "invoice_calculation" && task.requirements.cpu !== true) {
      return result("BLOCKED", BLOCKED.CAPABILITY_UNAVAILABLE);
    }

    const normalized = profiles.map(profileApi.normalizeResourceProfile);
    const candidates = normalized.filter(profile =>
      profile.node_class !== "cloud_compute" &&
      profile.authorization.enrolled === true &&
      profile.authorization.cloud_execution_allowed === false
    );
    if (candidates.length === 0) {
      return result("BLOCKED", normalized.length ? BLOCKED.OWNER_AUTHORIZATION_REQUIRED : BLOCKED.RESOURCE_UNAVAILABLE);
    }

    const req = task.requirements;
    let sawCapacityFailure = false;
    let sawUnknownCapability = false;
    for (const profile of candidates) {
      const caps = profile.capabilities;
      if (req.cpu && caps.cpu.status !== "available") {
        if (caps.cpu.status === "unknown" || caps.cpu.status === "not_probed") sawUnknownCapability = true;
        continue;
      }
      if (req.gpu && (caps.gpu.status !== "available" || caps.gpu.runtime_verified !== true)) {
        if (caps.gpu.status === "unknown" || caps.gpu.status === "not_probed") sawUnknownCapability = true;
        continue;
      }
      if (req.npu && (caps.npu.status !== "available" || caps.npu.runtime_verified !== true)) {
        if (caps.npu.status === "unknown" || caps.npu.status === "not_probed") sawUnknownCapability = true;
        continue;
      }
      if (req.runtime && (profile.runtime.verified !== true || profile.runtime.provider !== req.runtime)) continue;
      const minimum = req.min_available_memory_bytes;
      if (minimum != null) {
        const available = caps.memory.available_bytes;
        if (caps.memory.status !== "available" || available == null) {
          if (caps.memory.status === "unknown" || caps.memory.status === "not_probed") sawUnknownCapability = true;
          continue;
        }
        if (available < minimum) {
          sawCapacityFailure = true;
          continue;
        }
      }
      if (task.task_type === "invoice_calculation" && profile.capabilities.cpu.status !== "available") continue;
      return result("ELIGIBLE", "LOCAL_CAPABILITY_MATCH", profile.node_ref,
        profile.node_class === "phone_edge" ? "phone_edge" : "local_compute");
    }
    if (sawCapacityFailure) return result("BLOCKED", BLOCKED.RESOURCE_CAPACITY_EXCEEDED);
    if (sawUnknownCapability) return result("BLOCKED", BLOCKED.CAPABILITY_UNAVAILABLE);
    return result("BLOCKED", BLOCKED.CAPABILITY_UNAVAILABLE);
  }

  const api = Object.freeze({ scheduleTask, BLOCKED });
  root.CLIENTFLOW_RESOURCE_SCHEDULER = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
