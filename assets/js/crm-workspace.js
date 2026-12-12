(()=> {
  const seed = [
    {id:"CF-1001",name:"Northstar Trading",contact:"Maya Rahman",email:"maya@example.test",phone:"+880 1700-000-101",type:"Company",status:"Active",owner:"Sales Team",updated:"Today"},
    {id:"CF-1002",name:"Aster Digital Studio",contact:"Rafi Ahmed",email:"rafi@example.test",phone:"+880 1700-000-102",type:"Company",status:"Lead",owner:"Unassigned",updated:"Today"},
    {id:"CF-1003",name:"Meadow & Co.",contact:"Nadia Karim",email:"nadia@example.test",phone:"+880 1700-000-103",type:"Company",status:"Active",owner:"A. Taher",updated:"Yesterday"},
    {id:"CF-1004",name:"Blue Harbor Supplies",contact:"Imran Chowdhury",email:"imran@example.test",phone:"+880 1700-000-104",type:"Company",status:"Inactive",owner:"Sales Team",updated:"2 days ago"},
    {id:"CF-1005",name:"Sundial Learning",contact:"Tania Sultana",email:"tania@example.test",phone:"+880 1700-000-105",type:"Organization",status:"Lead",owner:"A. Taher",updated:"3 days ago"},
    {id:"CF-1006",name:"Orchid Works",contact:"Samiul Haque",email:"samiul@example.test",phone:"+880 1700-000-106",type:"Company",status:"Active",owner:"Sales Team",updated:"4 days ago"}
  ];
  let customers = seed.map(item=>({...item}));
  let query = "", status = "All";
  window.CLIENTFLOW_CRM_FILTER = function(records, searchTerm, statusFilter) {
    const q=String(searchTerm||"").trim().toLowerCase();
    const state=String(statusFilter||"All");
    return records.filter(c=>(state==="All"||c.status===state)&&[c.name,c.contact,c.email,c.id,c.owner].some(v=>String(v).toLowerCase().includes(q)));
  };
  const byId = id => document.getElementById(id);
  const el = (tag, cls, value) => {const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=value;return node;};
  const initials = name => name.split(/\s+/).slice(0,2).map(part=>part[0]||"").join("").toUpperCase();
  function visible(){return window.CLIENTFLOW_CRM_FILTER(customers,query,status);}
  function renderRows(){
    const body=byId("crm-customer-rows"), rows=visible();body.replaceChildren();
    rows.forEach(c=>{
      const tr=document.createElement("tr"), nameCell=document.createElement("td"), person=el("div","crm-customer"), avatar=el("span","crm-avatar",initials(c.name)), copy=el("span","");
      copy.append(el("strong","",c.name),el("small","",c.id));person.append(avatar,copy);nameCell.append(person);
      const contact=el("td","",c.contact), email=el("td","",c.email), state=el("td",""), pill=el("span","crm-status "+c.status.toLowerCase(),c.status), owner=el("td","",c.owner), action=el("td",""), open=el("button","crm-open","View →");
      open.type="button";open.dataset.customerId=c.id;open.setAttribute("aria-label","View "+c.name);action.append(open);
      tr.append(nameCell,contact,email,state,owner,action);state.append(pill);body.append(tr);
    });
    byId("crm-empty").hidden=rows.length!==0;
    byId("crm-row-count").textContent=rows.length+" of "+customers.length+" records";
    byId("crm-total").textContent=String(customers.length);
    byId("crm-active").textContent=String(customers.filter(c=>c.status==="Active").length);
    byId("crm-leads").textContent=String(customers.filter(c=>c.status==="Lead").length);
    byId("crm-inactive").textContent=String(customers.filter(c=>c.status==="Inactive").length);
  }
  function showDetail(id){
    const c=customers.find(item=>item.id===id);if(!c)return;
    byId("crm-detail-title").textContent=c.name;
    byId("crm-detail-id").textContent=c.id+" · "+c.type;
    byId("crm-detail-contact").textContent=c.contact;
    byId("crm-detail-email").textContent=c.email;
    byId("crm-detail-phone").textContent=c.phone;
    byId("crm-detail-status").textContent=c.status;
    byId("crm-detail-owner").textContent=c.owner;
    byId("crm-detail-updated").textContent=c.updated;
    byId("crm-detail-dialog").showModal();
  }
  function toast(message){const node=byId("toast");if(!node)return;node.textContent=message;node.classList.add("show");}
  function render(){
    const root=byId("crm-workspace-view");if(!root)return;
    root.innerHTML=`
      <div class="crm-workspace">
        <div class="page-heading"><div><p class="eyebrow">CUSTOMER RELATIONSHIP MANAGEMENT</p><h1>ClientFlow <span>CRM.</span></h1><p class="subheading">A focused view of relationships, ownership and next actions.</p></div><span class="preview-pill"><i></i> LOCAL PREVIEW DATA</span></div>
        <div class="crm-demo-note"><span>◇</span><div><strong>Preview workspace only.</strong> Records below are fictional sample data. Changes remain in this browser session and are not saved to a server or database.</div></div>
        <div class="crm-toolbar"><div class="crm-toolbar-copy"><h2>Customer directory</h2><p>Find the relationship, understand its status, and see who owns the next step.</p></div><div class="crm-actions"><label class="sr-only" for="crm-search">Search customers</label><input id="crm-search" class="crm-search" type="search" placeholder="Search name, contact or ID…"><label class="sr-only" for="crm-status">Filter by status</label><select id="crm-status" class="crm-filter"><option>All</option><option>Active</option><option>Lead</option><option>Inactive</option></select><button id="crm-add" class="crm-primary" type="button">＋ Add customer</button></div></div>
        <div class="crm-summary"><div class="crm-stat"><span>Total records</span><strong id="crm-total">0</strong></div><div class="crm-stat"><span>Active customers</span><strong id="crm-active">0</strong></div><div class="crm-stat"><span>Qualified leads</span><strong id="crm-leads">0</strong></div><div class="crm-stat"><span>Inactive</span><strong id="crm-inactive">0</strong></div></div>
        <div class="section-head"><div><h2>All relationships</h2><p id="crm-row-count">0 records</p></div><span class="section-meta">CRM · DIRECTORY</span></div>
        <div class="crm-table-wrap"><table class="crm-table"><thead><tr><th>Customer</th><th>Primary contact</th><th>Email</th><th>Status</th><th>Owner</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody id="crm-customer-rows"></tbody></table><div id="crm-empty" class="crm-empty" hidden>No customers match this search. Try another term or status.</div></div>
        <div id="crm-followups-root"></div>
      </div>
      <dialog class="crm-dialog" id="crm-add-dialog"><form id="crm-add-form" class="crm-form"><h3>Add a customer</h3><p>Creates a temporary preview record only; nothing is sent to a server.</p><label>Customer or organization name<input name="name" required maxlength="80" autocomplete="organization"></label><label>Primary contact<input name="contact" required maxlength="80" autocomplete="name"></label><label>Email address<input name="email" type="email" required maxlength="120" autocomplete="email"></label><label>Phone (optional)<input name="phone" type="tel" maxlength="32" autocomplete="tel"></label><label>Relationship status<select name="status"><option>Lead</option><option>Active</option><option>Inactive</option></select></label><div class="crm-form-actions"><button type="button" class="crm-secondary" id="crm-cancel-add">Cancel</button><button type="submit" class="crm-primary">Add preview record</button></div></form></dialog>
      <dialog class="crm-dialog" id="crm-detail-dialog"><button type="button" class="dialog-close" id="crm-close-detail" aria-label="Close customer details">×</button><p class="eyebrow">CUSTOMER PROFILE</p><h3 id="crm-detail-title">Customer</h3><p id="crm-detail-id"></p><div class="crm-detail-grid"><div class="crm-detail-item"><small>Primary contact</small><strong id="crm-detail-contact"></strong></div><div class="crm-detail-item"><small>Email</small><strong id="crm-detail-email"></strong></div><div class="crm-detail-item"><small>Phone</small><strong id="crm-detail-phone"></strong></div><div class="crm-detail-item"><small>Status</small><strong id="crm-detail-status"></strong></div><div class="crm-detail-item"><small>Record owner</small><strong id="crm-detail-owner"></strong></div><div class="crm-detail-item"><small>Last updated</small><strong id="crm-detail-updated"></strong></div></div><button type="button" class="crm-secondary" id="crm-detail-done">Close profile</button></dialog>`;
    byId("crm-search").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();renderRows();});
    byId("crm-status").addEventListener("change",e=>{status=e.target.value;renderRows();});
    byId("crm-add").addEventListener("click",()=>byId("crm-add-dialog").showModal());
    byId("crm-cancel-add").addEventListener("click",()=>byId("crm-add-dialog").close());
    byId("crm-add-form").addEventListener("submit",e=>{
      e.preventDefault();const form=e.currentTarget,values=new FormData(form);
      const name=String(values.get("name")||"").trim(),contact=String(values.get("contact")||"").trim(),email=String(values.get("email")||"").trim();
      if(!name||!contact||!email){return;}
      const id="CF-"+String(1001+customers.length).padStart(4,"0");
      customers.unshift({id,name,contact,email,phone:String(values.get("phone")||"").trim()||"Not provided",type:"Company",status:String(values.get("status")),owner:"Unassigned",updated:"Just now"});
      form.reset();byId("crm-add-dialog").close();query="";status="All";byId("crm-search").value="";byId("crm-status").value="All";renderRows();toast("Preview customer added in this session.");
    });
    byId("crm-customer-rows").addEventListener("click",e=>{const button=e.target.closest("[data-customer-id]");if(button)showDetail(button.dataset.customerId);});
    ["crm-close-detail","crm-detail-done"].forEach(id=>byId(id).addEventListener("click",()=>byId("crm-detail-dialog").close()));
    renderRows();
    if(window.ClientFlowFollowups)window.ClientFlowFollowups.mount(byId("crm-followups-root"),customers);
  }
  window.ClientFlowCRM={render};
})();