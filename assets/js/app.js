(()=>{
  const $=s=>document.querySelector(s);
  const navRoot=$("#primary-nav"),sidebar=$("#sidebar"),scrim=$("#mobile-scrim"),search=$("#global-search"),toast=$("#toast");
  let activeRoute="overview",toastTimer;
  function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2400)}
  function navigate(id){
    const route=window.CLIENTFLOW_ROUTES[id];
    if(!route){notify("This destination is not available yet.");return}
    activeRoute=id;
    document.querySelectorAll(".nav-link,.nav-child").forEach(el=>el.classList.toggle("active",el.dataset.route===id));
    $("#page-crumb").textContent=route.label;
    if(id!=="overview")notify(route.label+" workspace is part of the next implementation slice.");
    sidebar.classList.remove("open");scrim.classList.remove("show");$("#mobile-menu").setAttribute("aria-expanded","false");
    $("#page-content").focus();
  }
  function renderNav(){
    navRoot.innerHTML=window.CLIENTFLOW_NAV.map(item=>{
      if(item.type==="group")return `<div class="nav-group"><button class="nav-parent" aria-expanded="false" aria-controls="children-${item.id}"><span class="nav-icon">${item.icon}</span><span class="nav-label">${item.label}</span><span class="nav-chevron">⌄</span></button><div class="nav-children" id="children-${item.id}" hidden>${item.children.map(child=>`<button class="nav-child" data-route="${child.id}" title="${child.hint||child.label}">${child.label}</button>`).join("")}</div></div>`;
      return `<button class="nav-link ${item.id==="overview"?"active":""}" data-route="${item.id}"><span class="nav-icon">${item.icon}</span><span class="nav-label">${item.label}</span></button>`;
    }).join("");
  }
  renderNav();window.ClientFlowDashboard.render();
  navRoot.addEventListener("click",e=>{
    const parent=e.target.closest(".nav-parent");
    if(parent){const expanded=parent.getAttribute("aria-expanded")==="true";parent.setAttribute("aria-expanded",String(!expanded));$("#"+parent.getAttribute("aria-controls")).hidden=expanded;return}
    const link=e.target.closest("[data-route]");if(link)navigate(link.dataset.route);
  });
  document.addEventListener("click",e=>{const target=e.target.closest("[data-route]");if(target&&!navRoot.contains(target))navigate(target.dataset.route)});
  document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();search.focus()}});
  search.addEventListener("input",()=>{
    const q=search.value.trim().toLowerCase();
    document.querySelectorAll(".nav-link,.nav-parent,.nav-child").forEach(el=>{el.hidden=q&&!el.textContent.toLowerCase().includes(q)});
    if(q){document.querySelectorAll(".nav-group").forEach(group=>{const children=group.querySelector(".nav-children");const has=[...group.querySelectorAll(".nav-child")].some(el=>!el.hidden);if(has){children.hidden=false;group.querySelector(".nav-parent").setAttribute("aria-expanded","true")}})}
    if(q&&!document.querySelector(".nav-link:not([hidden]),.nav-child:not([hidden])"))notify("No matching destination found.");
  });
  search.addEventListener("keydown",e=>{if(e.key==="Escape"){search.value="";search.dispatchEvent(new Event("input"));search.blur()}});
  $("#mobile-menu").addEventListener("click",()=>{const open=sidebar.classList.toggle("open");scrim.classList.toggle("show",open);$("#mobile-menu").setAttribute("aria-expanded",String(open))});
  scrim.addEventListener("click",()=>{sidebar.classList.remove("open");scrim.classList.remove("show")});
  $("#quick-action").addEventListener("click",()=>$("#action-dialog").showModal());
  $("#action-dialog").addEventListener("close",()=>{const value=$("#action-dialog").returnValue;if(value)navigate(value)});
  $("#notice-dismiss").addEventListener("click",()=>$(".notice").remove());
  $("#range-button").addEventListener("click",()=>notify("Date-range filtering will be connected to verified data in a later slice."));
  $("#help-button").addEventListener("click",()=>notify("ClientFlow help center is not configured yet."));
  $("#profile-button").addEventListener("click",()=>notify("Local preview workspace · authentication not connected."));
  document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches(".product-card"))navigate(e.target.dataset.route)});
})();
