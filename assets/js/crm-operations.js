(function(){
  const VALID_FILTERS = new Set(["All","Open","In Progress","Overdue","Done","Cancelled"]);
  function state(task, now) {
    if (task.status === "Done" || task.status === "Cancelled") return task.status;
    const due = Date.parse(task.dueAt);
    return Number.isFinite(due) && due < (Number.isFinite(now) ? now : Date.now()) ? "Overdue" : task.status;
  }
  function filter(tasks, selected, now) {
    const mode = VALID_FILTERS.has(selected) ? selected : "All";
    return (Array.isArray(tasks) ? tasks : []).filter(task => mode === "All" || state(task, now) === mode);
  }
  function summary(tasks, now) {
    const rows = Array.isArray(tasks) ? tasks : [];
    return rows.reduce((counts, task) => {
      counts.total += 1;
      counts[state(task, now)] = (counts[state(task, now)] || 0) + 1;
      return counts;
    }, {total:0,Open:0,"In Progress":0,Overdue:0,Done:0,Cancelled:0});
  }
  function canComplete(task) {
    return Boolean(task) && task.status !== "Done" && task.status !== "Cancelled";
  }
  window.CLIENTFLOW_CRM_OPERATIONS = {state,filter,summary,canComplete};
})();