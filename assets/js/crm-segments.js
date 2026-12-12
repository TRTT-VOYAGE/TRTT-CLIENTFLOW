(()=> {
  const KEYS=new Set(["all","leads","active","unassigned","preference-review"]);
  function matches(customer,key){
    const selected=KEYS.has(key)?key:"all";
    if(selected==="all")return true;
    if(selected==="leads")return customer.status==="Lead";
    if(selected==="active")return customer.status==="Active";
    if(selected==="unassigned")return String(customer.owner||"").trim().toLowerCase()==="unassigned";
    const preferences=customer.communicationPreferences||{};
    return (preferences.emailMarketing||"unknown")==="unknown"||(preferences.smsMarketing||"unknown")==="unknown";
  }
  function filter(records,key){return records.filter(customer=>matches(customer,key));}
  function summary(records){
    return {all:records.length,leads:filter(records,"leads").length,active:filter(records,"active").length,unassigned:filter(records,"unassigned").length,"preference-review":filter(records,"preference-review").length};
  }
  window.CLIENTFLOW_CRM_SEGMENTS={matches,filter,summary};
})();