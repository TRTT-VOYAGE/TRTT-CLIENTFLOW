(()=>{
  const $=s=>document.querySelector(s);
  const navRoot=$("#primary-nav"),sidebar=$("#sidebar"),scrim=$("#mobile-scrim"),search=$("#global-search"),toast=$("#toast");
  let activeRoute="overview",toastTimer;
  function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2400)}
  function navigate(id){
    const route=window.CLIENTFLOW_ROUTES[id];
    if(!route){notify("This destination is not available yet.");return}
    activeRoute=id;
    document.querySelectorAll(".nav-link,.nav-child").forEach(el=>{el.classList.toggle("active",el.dataset.route===id);if(el.dataset.route===id)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current")});
    $("#page-crumb").textContent=route.label;
    if(id!=="overview")notify(route.label+" workspace is part of the next implementation slice.");
    sidebar.classList.remove("open");scrim.classList.remove("show");$("#mobile-menu").setAttribute("aria-expanded","false");
    $("#page-content").focus();
  }
  function renderNav(){
    navRoot.innerHTML=window.CLIENTFLOW_NAV.map(item=>{
      if(item.type==="group")return `<div class="nav-group"><button type="button" class="nav-parent" aria-expanded="false" aria-controls="children-${item.id}"><span class="nav-icon">${item.icon}</span><span class="nav-label">${item.label}</span><span class="nav-chevron">⌄</span></button><div class="nav-children" id="children-${item.id}" hidden>${item.children.map(child=>`<button type="button" class="nav-child" data-route="${child.id}" title="${child.hint||child.label}">${child.label}</button>`).join("")}</div></div>`;
      return `<button type="button" class="nav-link ${item.id==="overview"?"active":""}" data-route="${item.id}" ${item.id==="overview"?"aria-current=\"page\"":""}><span class="nav-icon">${item.icon}</span><span class="nav-label">${item.label}</span></button>`;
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
  function filterNavigation(){
    const q=search.value.trim().toLocaleLowerCase();
    let matches=0;
    navRoot.querySelectorAll(".nav-link").forEach(link=>{
      const match=!q||link.textContent.toLocaleLowerCase().includes(q);
      link.hidden=!match;if(match)matches++;
    });
    navRoot.querySelectorAll(".nav-group").forEach(group=>{
      const parent=group.querySelector(".nav-parent");
      const children=group.querySelector(".nav-children");
      const childLinks=[...group.querySelectorAll(".nav-child")];
      const parentMatch=!q||parent.textContent.toLocaleLowerCase().includes(q);
      const childMatches=childLinks.filter(link=>!q||link.textContent.toLocaleLowerCase().includes(q));
      childLinks.forEach(link=>{link.hidden=!!q&&!childMatches.includes(link)});
      const groupMatch=parentMatch||childMatches.length>0;
      group.hidden=!groupMatch;
      if(q&&childMatches.length){parent.dataset.searchExpanded="true";parent.setAttribute("aria-expanded","true");children.hidden=false}
      else if(!q&&parent.dataset.searchExpanded==="true"){parent.dataset.searchExpanded="";parent.setAttribute("aria-expanded","false");children.hidden=true}
      if(!q){childLinks.forEach(link=>link.hidden=false)}
      matches+=childMatches.length;
    });
    if(q&&!matches)notify("No matching destination found.");
  }
  search.addEventListener("input",filterNavigation);
  search.addEventListener("keydown",e=>{if(e.key==="Escape"){search.value="";filterNavigation();search.blur()}});
  navRoot.addEventListener("click",e=>{const parent=e.target.closest(".nav-parent");if(parent&&search.value.trim()){parent.dataset.searchExpanded="";}});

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
