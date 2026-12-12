window.ClientFlowDashboard = {
  render(){
    const data=window.CLIENTFLOW_DATA;
    const metricRoot=document.getElementById("metric-grid");
    const priorityRoot=document.getElementById("priority-list");
    const productRoot=document.getElementById("product-grid");
    if(!metricRoot||!priorityRoot||!productRoot)return;
    metricRoot.innerHTML=data.metrics.map(m=>`<article class="metric-card" style="--accent:${m.accent};--glow:${m.glow}"><div class="metric-top"><span>${m.label}</span><span class="metric-icon">${m.icon}</span></div><div class="metric-value">${m.value}</div><div class="metric-foot"><em>${m.change}</em> ${m.foot}</div></article>`).join("");
    priorityRoot.innerHTML=data.priorities.map(p=>`<div class="priority-item"><i class="priority-dot" style="background:${p.color}"></i><div><strong>${p.title}</strong><small>${p.detail}</small></div><span class="priority-tag">${p.tag}</span></div>`).join("");
    productRoot.innerHTML=data.products.map(p=>`<article class="product-card" data-route="${p.id}" tabindex="0" role="button" aria-label="Open ${p.name}" style="--product-accent:${p.accent};--product-bg:${p.bg}"><div class="product-top"><span class="product-symbol">${p.symbol}</span><span class="product-status">${p.status}</span></div><h3>${p.name}</h3><p>${p.description}</p><span class="product-link">Open workspace <b>→</b></span></article>`).join("");
  }
};
