(function(){
  const commands=[
    {id:"overview",label:"Open Command Center",group:"NAVIGATION",description:"Return to the Diamond Command overview",keywords:"home dashboard command overview",status:"READY",kind:"navigate"},
    {id:"crm",label:"Open ClientFlow CRM",group:"WORKSPACES",description:"Customers, relationships and follow-ups",keywords:"customer clients contacts crm pipeline",status:"PREVIEW",kind:"navigate"},
    {id:"erp",label:"Open Enterprise ERP",group:"WORKSPACES",description:"Operations, inventory and procurement",keywords:"erp stock inventory procurement operations",status:"PLANNED",kind:"navigate"},
    {id:"invoice",label:"Open Smart Invoice",group:"WORKSPACES",description:"Billing, invoices and collections",keywords:"invoice billing payments finance",status:"PLANNED",kind:"navigate"},
    {id:"tasks",label:"Open Tasks & Approvals",group:"OPERATIONS",description:"Review operational tasks and approvals",keywords:"tasks approvals operations",status:"PLANNED",kind:"navigate"},
    {id:"calendar",label:"Open Calendar",group:"OPERATIONS",description:"View upcoming work and schedules",keywords:"calendar schedule events",status:"PLANNED",kind:"navigate"},
    {id:"reports",label:"Open Reports & Analytics",group:"INTELLIGENCE",description:"Explore business reporting",keywords:"reports analytics intelligence",status:"PLANNED",kind:"navigate"},
    {id:"settings",label:"Open Settings",group:"SYSTEM",description:"Workspace preferences and controls",keywords:"settings preferences configuration",status:"PLANNED",kind:"navigate"},
    {id:"add-customer",label:"Add a CRM customer",group:"CRM ACTIONS",description:"Open the customer form in the local CRM preview",keywords:"new customer create contact add",status:"LOCAL ACTION",kind:"action",action:"customer"},
    {id:"new-followup",label:"Create a CRM follow-up",group:"CRM ACTIONS",description:"Create a task for a customer in this session",keywords:"task reminder follow up due date",status:"LOCAL ACTION",kind:"action",action:"followup"},
    {id:"session",label:"View Session Status",group:"SYSTEM",description:"Show what is active and connected",keywords:"session local browser status connection live",status:"LOCAL",kind:"session"}
  ];
  function filter(query,source){
    const q=String(query||"").trim().toLocaleLowerCase();
    const list=Array.isArray(source)?source:commands;
    if(!q)return list.slice(0,7);
    const terms=q.split(/\s+/);
    return list.filter(item=>{
      const haystack=(item.label+" "+item.group+" "+item.description+" "+item.keywords).toLocaleLowerCase();
      return terms.every(term=>haystack.includes(term));
    });
  }
  window.CLIENTFLOW_FILTER_COMMANDS=filter;
  function init(){
    const dialog=document.getElementById("command-palette");
    const input=document.getElementById("palette-query");
    const results=document.getElementById("palette-results");
    const empty=document.getElementById("palette-empty");
    const trigger=document.getElementById("command-palette-trigger");
    const close=document.getElementById("palette-close");
    if(!dialog||!input||!results||!trigger)return;
    let visible=[],activeIndex=0,lastFocus=null;
    function select(index){
      const buttons=Array.from(results.querySelectorAll("button"));
      if(!buttons.length)return;
      activeIndex=(index+buttons.length)%buttons.length;
      buttons.forEach((button,i)=>{button.classList.toggle("selected",i===activeIndex);button.setAttribute("aria-selected",String(i===activeIndex))});
      buttons[activeIndex].scrollIntoView({block:"nearest"});
    }
    function run(command){
      dialog.close();
      if(command.kind==="action"){
        document.dispatchEvent(new CustomEvent("clientflow:command",{detail:{route:"crm"}}));
        if(command.action==="customer"&&window.ClientFlowCRM)window.ClientFlowCRM.openAddCustomer();
        if(command.action==="followup"&&window.ClientFlowCRM)window.ClientFlowCRM.openAddTask();
        return;
      }
      if(command.kind==="session"){
        const session=window.CLIENTFLOW_SESSION;
        const elapsed=session?session.formatElapsed(Date.now()-session.startedAt):"unavailable";
        const toast=document.getElementById("toast");
        if(toast){toast.textContent="Local session active · "+elapsed+" · server and business data not connected.";toast.classList.add("show");}
        return;
      }
      document.dispatchEvent(new CustomEvent("clientflow:command",{detail:{route:command.id}}));
    }
    function render(){
      visible=filter(input.value,commands);activeIndex=0;results.replaceChildren();
      visible.forEach((command,index)=>{
        const button=document.createElement("button");
        button.type="button";button.className="palette-result";button.setAttribute("role","option");button.setAttribute("aria-selected",String(index===0));button.dataset.index=String(index);
        const copy=document.createElement("span");copy.className="palette-result-copy";
        const title=document.createElement("strong");title.textContent=command.label;
        const description=document.createElement("small");description.textContent=command.description;
        copy.append(title,description);
        const meta=document.createElement("span");meta.className="palette-result-meta";
        const group=document.createElement("small");group.textContent=command.group;
        const status=document.createElement("b");status.textContent=command.status;
        meta.append(group,status);button.append(copy,meta);
        button.addEventListener("click",()=>run(command));
        button.addEventListener("mousemove",()=>select(index));
        results.append(button);
      });
      empty.hidden=visible.length!==0;
      results.hidden=visible.length===0;
    }
    function open(){
      lastFocus=document.activeElement;
      input.value="";render();
      if(!dialog.open)dialog.showModal();
      requestAnimationFrame(()=>input.focus());
    }
    function dismiss(){if(dialog.open)dialog.close()}
    trigger.addEventListener("click",open);
    close.addEventListener("click",dismiss);
    dialog.addEventListener("click",event=>{if(event.target===dialog)dismiss()});
    dialog.addEventListener("close",()=>{if(lastFocus&&typeof lastFocus.focus==="function")lastFocus.focus()});
    input.addEventListener("input",render);
    input.addEventListener("keydown",event=>{
      if(event.key==="ArrowDown"){event.preventDefault();select(activeIndex+1)}
      else if(event.key==="ArrowUp"){event.preventDefault();select(activeIndex-1)}
      else if(event.key==="Enter"&&visible[activeIndex]){event.preventDefault();run(visible[activeIndex])}
    });
    results.addEventListener("keydown",event=>{
      if(event.key==="ArrowDown"){event.preventDefault();select(activeIndex+1)}
      else if(event.key==="ArrowUp"){event.preventDefault();select(activeIndex-1)}
      else if(event.key==="Enter"&&visible[activeIndex]){event.preventDefault();run(visible[activeIndex])}
    });
    window.ClientFlowPalette={open,close:dismiss,filter};
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
