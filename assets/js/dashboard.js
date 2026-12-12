(function(){
  const $=selector=>document.querySelector(selector);
  let clockTimer=null;
  function escape(value){return window.CLIENTFLOW_SESSION.escapeHTML(value);}
  function activityMarkup(){
    const items=window.CLIENTFLOW_SESSION.snapshot();
    return items.map(item=>'<li class="activity-entry"><span class="activity-mark"></span><div><strong>'+escape(item.label)+'</strong><p>'+escape(item.detail)+'</p><time datetime="'+new Date(item.at).toISOString()+'">'+window.CLIENTFLOW_SESSION.formatClock(new Date(item.at))+'</time></div></li>').join("");
  }
  function updateClock(){
    const now=new Date();
    const clock=$("#live-clock");
    const date=$("#live-date");
    const elapsed=$("#session-duration");
    if(clock)clock.textContent=window.CLIENTFLOW_SESSION.formatClock(now);
    if(date)date.textContent=new Intl.DateTimeFormat(undefined,{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(now);
    if(elapsed)elapsed.textContent=window.CLIENTFLOW_SESSION.formatElapsed(Date.now()-window.CLIENTFLOW_SESSION.startedAt);
  }
  function render(){
    const root=$("#command-center");
    if(!root)return;
    root.innerHTML=[
      '<section class="command-hero">',
        '<div class="hero-copy"><p class="eyebrow">TRTT VOYAGE · DIAMOND EDITION</p>',
        '<h1>Command with <span>clarity.</span></h1>',
        '<p class="hero-subtitle">One considered workspace for customers, operations and financial control.</p>',
        '<div class="hero-actions"><button class="primary-button" id="open-command">＋ Open a workspace</button><span class="hero-owner">OWNER CONSOLE <i></i> ABU TAHER</span></div></div>',
        '<div class="hero-clock"><span class="clock-kicker"><i></i> YOUR LOCAL TIME</span><strong id="live-clock">--:--:--</strong><span id="live-date">Loading local date…</span><div class="clock-divider"></div><small>SESSION ACTIVE · <b id="session-duration">0s</b></small></div>',
      '</section>',
      '<section class="truth-strip" aria-label="Connection status"><span class="truth-icon">◇</span><div><strong>Local command session</strong><p>Clock and activity update live in this browser. Business records are preview-only; no backend or external data source is connected.</p></div><span class="truth-status"><i></i> FRONT-END ACTIVE</span></section>',
      '<div class="command-section-heading"><div><p class="eyebrow">YOUR CONTROL SURFACE</p><h2>Product workspaces</h2><p>Distinct products. One coherent command experience.</p></div><span class="section-counter">03 <small>DOMAINS</small></span></div>',
      '<section class="workspace-grid" aria-label="Product workspaces">',
        '<button class="workspace-card workspace-crm" data-route="crm"><span class="workspace-card-top"><span class="workspace-glyph">♙</span><span class="workspace-state">PREVIEW</span></span><strong>ClientFlow CRM</strong><span class="workspace-description">Customer relationships, pipeline, follow-ups and service history.</span><span class="workspace-card-foot">ENTER CUSTOMER SPACE <b>↗</b></span></button>',
        '<button class="workspace-card workspace-erp" data-route="erp"><span class="workspace-card-top"><span class="workspace-glyph">▦</span><span class="workspace-state">PLANNED</span></span><strong>Enterprise ERP</strong><span class="workspace-description">Operations, inventory, procurement and resource visibility.</span><span class="workspace-card-foot">EXPLORE OPERATIONS <b>↗</b></span></button>',
        '<button class="workspace-card workspace-invoice" data-route="invoice"><span class="workspace-card-top"><span class="workspace-glyph">▤</span><span class="workspace-state">PLANNED</span></span><strong>Smart Invoice</strong><span class="workspace-description">Billing, payment tracking, tax-ready records and collections.</span><span class="workspace-card-foot">EXPLORE FINANCE <b>↗</b></span></button>',
      '</section>',
      '<section class="command-lower-grid">',
        '<article class="command-panel activity-panel"><div class="command-panel-head"><div><p class="eyebrow">SESSION TRACE</p><h2>Live activity</h2><p>Actions observed in this browser session only.</p></div><span class="live-badge"><i></i> LIVE</span></div><ol class="activity-list" id="activity-list">'+activityMarkup()+'</ol></article>',
        '<aside class="command-panel system-panel"><p class="eyebrow">SYSTEM CONTEXT</p><h2>Know what is connected.</h2><div class="system-row"><span>Interface runtime</span><strong class="status-good">ACTIVE</strong></div><div class="system-row"><span>Local clock</span><strong class="status-good">LIVE</strong></div><div class="system-row"><span>Business data</span><strong class="status-warn">PREVIEW ONLY</strong></div><div class="system-row"><span>Server / API</span><strong>NOT CONNECTED</strong></div><div class="system-row"><span>Authentication</span><strong>NOT IMPLEMENTED</strong></div><div class="system-note">No simulated uptime, revenue or customer totals are presented as live facts.</div></aside>',
      '</section>',
      '<footer class="command-footer"><span>TRTT CLIENTFLOW <b>·</b> DIAMOND COMMAND</span><span>BROTHERHOOD · VISION · INNOVATION · TRUTH</span></footer>'
    ].join("");
    const open=$("#open-command");
    if(open)open.addEventListener("click",()=>$("#action-dialog").showModal());
    if(!clockTimer)clockTimer=window.setInterval(updateClock,1000);
    updateClock();
  }
  function recordActivity(label,detail){
    if(!window.CLIENTFLOW_SESSION)return;
    window.CLIENTFLOW_SESSION.record(label,detail||"Workspace opened in this browser session.");
    const list=$("#activity-list");
    if(list)list.innerHTML=activityMarkup();
  }
  window.ClientFlowDashboard={render,recordActivity};
})();
