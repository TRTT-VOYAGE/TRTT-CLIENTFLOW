(() => {
  function summarize(customers, tasks, now = Date.now()) {
    const customerRows = Array.isArray(customers) ? customers : [];
    const taskRows = Array.isArray(tasks) ? tasks : [];
    const customerNames = new Map(customerRows.map(customer => [customer.id, customer.name]));
    const stateOf = task => {
      if (task.status === "Done" || task.status === "Cancelled") return task.status;
      const due = Date.parse(task.dueAt);
      return Number.isFinite(due) && due < now ? "Overdue" : task.status;
    };
    const actionable = taskRows
      .filter(task => task.status !== "Done" && task.status !== "Cancelled")
      .map(task => ({
        id: String(task.id || ""),
        title: String(task.title || "Untitled follow-up"),
        customerName: customerNames.get(task.customerId) || "Unlinked customer",
        owner: String(task.owner || "Unassigned"),
        dueAt: task.dueAt,
        state: stateOf(task)
      }))
      .sort((a, b) => {
        const priority = item => item.state === "Overdue" ? 0 : item.state === "In Progress" ? 1 : 2;
        return priority(a) - priority(b) || (Date.parse(a.dueAt) || 0) - (Date.parse(b.dueAt) || 0);
      });
    const overdue = taskRows.filter(task => stateOf(task) === "Overdue").length;
    const inProgress = taskRows.filter(task => task.status === "In Progress").length;
    const open = taskRows.filter(task => task.status === "Open").length;
    const done = taskRows.filter(task => task.status === "Done").length;
    return {
      totalCustomers: customerRows.length,
      activeCustomers: customerRows.filter(customer => customer.status === "Active").length,
      leads: customerRows.filter(customer => customer.status === "Lead").length,
      unassignedCustomers: customerRows.filter(customer => !customer.owner || customer.owner === "Unassigned").length,
      totalTasks: taskRows.length,
      openTasks: open + inProgress + overdue,
      overdueTasks: overdue,
      inProgressTasks: inProgress,
      completedTasks: done,
      nextActions: actionable.slice(0, 4)
    };
  }
  window.CLIENTFLOW_DASHBOARD_MODEL = { summarize };
})();
