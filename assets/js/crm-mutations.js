(() => {
  "use strict";

  function commit(apply, persist, rollback) {
    if (typeof apply !== "function" || typeof persist !== "function" || typeof rollback !== "function") {
      return false;
    }

    try {
      apply();
      if (persist() === true) return true;
    } catch {
      // A failed persistence attempt must not leave the in-memory state ahead of storage.
    }

    try {
      rollback();
    } catch {
      // Keep the failure result deterministic even if a rollback callback itself fails.
    }
    return false;
  }

  window.CLIENTFLOW_CRM_MUTATIONS = Object.freeze({ commit });
})();
