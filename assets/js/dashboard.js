(function(){
  const $=selector=>document.querySelector(selector);
  let clockTimer=null;
  function escape(value){return window.CLIENTFLOW_SESSION.escapeHTML(value);}
  function activityMarkup(){
    const items=window.CLIENTFLOW_SESSION.snapshot();
    if(!items.length)return '<li class="activity-empty">No activity yet. Open a workspace to start your session trace.</li>';
    return items.map(item=>'<li class="activity-entry"><span class="activity-mark"></span><div><strong>'+escape(item.label)+'</strong><p>'+escape(item.detail)+'</p><time datetime="'+new Date(item.at).toISOString()+'">'+window.CLIENTFLOW_SESSION.formatClock(new Date(item.at))+'</time></div></li>').join("");
  }
  function updateClock(){
    const now=new Date(),clock=$("#live-clock"),date=$("#live-date"),elapsed=$("#session-duration");
    if(clock)clock.textContent=window.CLIENTFLOW_SESSION.formatClock(now);
    if(date)date.textContent=new Intl.DateTimeFormat(window.ClientFlowI18n?window.ClientFlowI18n.localeTag():undefined,{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(now);
    if(elapsed)elapsed.textContent=window.CLIENTFLOW_SESSION.formatElapsed(Date.now()-window.CLIENTFLOW_SESSION.startedAt);
  }
  function snapshot(){
    const source=window.ClientFlowCRM&&window.ClientFlowCRM.getDashboardSnapshot?window.ClientFlowCRM.getDashboardSnapshot():{customers:[],tasks:[]};
    return window.CLIENTFLOW_DASHBOARD_MODEL.summarize(source.customers,source.tasks,Date.now());
  }
  function actionMarkup(model){
    if(!model.nextActions.length)return '<div class="action-empty"><strong>No open follow-ups.</strong><span>Your CRM queue is clear in this local preview.</span></div>';
    return model.nextActions.map(item=>{
      const stateClass=item.state.toLowerCase().replace(/\s+/g,"-");
      const due=new Date(item.dueAt);
      const dueLabel=Number.isNaN(due.getTime())?"Due date unavailable":new Intl.DateTimeFormat(window.ClientFlowI18n?window.ClientFlowI18n.localeTag():undefined,{day:"numeric",month:"short"}).format(due);
      return '<li class="next-action"><span class="action-marker '+stateClass+'"></span><div class="next-action-copy"><strong>'+escape(item.title)+'</strong><small>'+escape(item.customerName)+' · '+escape(item.owner)+'</small></div><span class="action-meta"><b class="'+stateClass+'">'+escape(item.state)+'</b><small>'+escape(dueLabel)+'</small></span></li>';
    }).join("");
  }
  function metric(label,value,detail,icon,accent){
    return '<article class="pulse-card" style="--pulse-accent:'+accent+'"><div class="pulse-card-head"><span>'+label+'</span><i>'+icon+'</i></div><strong>'+value+'</strong><small>'+detail+'</small></article>';
  }
  function render(){
    const root=$("#command-center");
    if(!root)return;
    const model=snapshot();
    root.innerHTML=[
      '<section class="command-hero">',
        '<div class="hero-copy"><p class="eyebrow">TRTT VOYAGE · DIAMOND EDITION</p>',
        '<h1>Your business.<br><span>In command.</span></h1>',
        '<p class="hero-subtitle">A focused workspace to move customer relationships forward, keep commitments visible and make the next decision clear.</p>',
        '<div class="hero-actions"><button class="primary-button" id="open-crm" type="button">Open CRM workspace <b>↗</b></button><button class="hero-secondary" id="add-customer-shortcut" type="button">＋ Add customer</button><span class="hero-owner">OWNER CONSOLE · ABU TAHER</span></div></div>',
        '<div class="hero-clock"><span class="clock-kicker"><i></i> YOUR LOCAL TIME</span><strong id="live-clock">--:--:--</strong><span id="live-date">Loading local date…</span><div class="clock-divider"></div><small>SESSION ACTIVE · <b id="session-duration">0s</b></small></div>',
      '</section>',
      '<section class="truth-strip" aria-label="Product and data status"><span class="truth-icon">◇</span><div><strong>Independent ClientFlow · local preview</strong><p>Figures below are calculated from fictional sample records in this browser session. They are not customer data, saved business records or live financial analytics.</p></div><span class="truth-status"><i></i> FRONT-END ACTIVE</span></section>',
      '<section class="pulse-section" aria-labelledby="pulse-title"><div class="pulse-heading"><div><p class="eyebrow">YOUR CRM PULSE</p><h2 id="pulse-title">Know what needs attention.</h2><p>Session preview counts · recalculated from the CRM workspace data.</p></div><span class="pulse-scope">CRM ONLY</span></div>',
        '<div class="pulse-grid">',
          metric("Customer records",model.totalCustomers,"Fictional preview records","♙","#67e8f9"),
          metric("Active accounts",model.activeCustomers,"Status = Active","◈","#69d5a5"),
          metric("Leads to review",model.leads,"Status = Lead","⌁","#e98baf"),
          metric("Open follow-ups",model.openTasks,"Open, in progress or overdue","↗","#d6a542"),
          metric("Overdue actions",model.overdueTasks,"Past due · not completed","!","#f18a9a"),
        '</div></section>',
      '<section class="command-section-heading"><div><p class="eyebrow">YOUR CONTROL SURFACE</p><h2>Product workspaces</h2><p>Distinct products. One coherent command experience.</p></div><span class="section-counter">01 <small>ACTIVE PREVIEW</small></span></section>',
      '<section class="workspace-grid" aria-label="Product workspaces">',
        '<button class="workspace-card workspace-crm" data-route="crm" type="button"><span class="workspace-card-top"><span class="workspace-glyph">♙</span><span class="workspace-state state-preview">CRM PREVIEW</span></span><strong>ClientFlow CRM</strong><span class="workspace-description">Customer directory, ownership, follow-up desk, segments and interaction notes.</span><span class="workspace-card-foot">OPEN CUSTOMER WORKSPACE <b>↗</b></span></button>',
        '<article class="workspace-card workspace-erp is-unavailable"><span class="workspace-card-top"><span class="workspace-glyph">▦</span><span class="workspace-state">PLANNED</span></span><strong>Enterprise ERP</strong><span class="workspace-description">Operations, inventory and procurement. Not available in this build.</span><span class="workspace-card-foot">NOT YET AVAILABLE <b>—</b></span></article>',
        '<article class="workspace-card workspace-invoice is-unavailable"><span class="workspace-card-top"><span class="workspace-glyph">▤</span><span class="workspace-state">PLANNED</span></span><strong>Smart Invoice</strong><span class="workspace-description">Billing, payment tracking and collections. Not available in this build.</span><span class="workspace-card-foot">NOT YET AVAILABLE <b>—</b></span></article>',
      '</section>',
      '<section class="command-lower-grid">',
        '<article class="command-panel action-panel"><div class="command-panel-head"><div><p class="eyebrow">NEXT BEST ACTIONS</p><h2>Follow-up command queue</h2><p>Prioritized from current CRM preview tasks. Overdue work appears first.</p></div><button class="quiet-button" id="view-followups" type="button">View CRM queue ↗</button></div><ol class="next-action-list">'+actionMarkup(model)+'</ol><div class="action-panel-foot"><span>'+model.openTasks+' active · '+model.overdueTasks+' overdue</span><button class="text-button" id="new-followup-shortcut" type="button">＋ Create follow-up</button></div></article>',
        '<aside class="command-panel system-panel"><p class="eyebrow">SYSTEM CONTEXT</p><h2>What is really connected?</h2><div class="system-row"><span>ClientFlow interface</span><strong class="status-good">ACTIVE</strong></div><div class="system-row"><span>CRM workspace</span><strong class="status-good">LOCAL PREVIEW</strong></div><div class="system-row"><span>Session persistence</span><strong class="status-warn">MEMORY ONLY</strong></div><div class="system-row"><span>Authentication / roles</span><strong>NOT IMPLEMENTED</strong></div><div class="system-row"><span>Server / database</span><strong>NOT CONNECTED</strong></div><div class="system-row"><span>ERP / Smart Invoice</span><strong>PLANNED</strong></div><div class="system-note">No simulated revenue, uptime, customer totals or integrations are presented as production facts.</div></aside>',
      '</section>',
      '<section class="command-panel session-panel"><div class="command-panel-head"><div><p class="eyebrow">SESSION TRACE</p><h2>Recent workspace activity</h2><p>Actions observed in this browser tab only.</p></div><span class="live-badge"><i></i> LOCAL</span></div><ol class="activity-list" id="activity-list">'+activityMarkup()+'</ol></section>',
      '<footer class="command-footer"><span>TRTT CLIENTFLOW <b>·</b> DIAMOND COMMAND</span><span>BROTHERHOOD · VISION · INNOVATION · TRUTH</span></footer>'
    ].join("");
    $("#open-crm").addEventListener("click",()=>navigateTo("crm"));
    $("#add-customer-shortcut").addEventListener("click",()=>{navigateTo("crm");window.ClientFlowCRM.openAddCustomer();});
    $("#view-followups").addEventListener("click",()=>navigateTo("crm"));
    $("#new-followup-shortcut").addEventListener("click",()=>{navigateTo("crm");window.ClientFlowCRM.openAddTask();});
    if(!clockTimer)clockTimer=window.setInterval(updateClock,1000);
    updateClock();
  }
  function navigateTo(route){document.dispatchEvent(new CustomEvent("clientflow:command",{detail:{route}}));}
  function recordActivity(label,detail){
    if(!window.CLIENTFLOW_SESSION)return;
    window.CLIENTFLOW_SESSION.record(label,detail||"Workspace opened in this browser session.");
    const list=$("#activity-list");
    if(list)list.innerHTML=activityMarkup();
  }
  window.ClientFlowDashboard={render,recordActivity};
})();
