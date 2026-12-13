(()=> {
  const KEYS=new Set(["all","leads","active","unassigned","preference-review"]);
  const FIELDS=new Set(["status","owner","type","email","phone","emailMarketing","smsMarketing"]);
  const ENUM_FIELDS=new Set(["status","emailMarketing","smsMarketing"]);
  const STATUSES=new Set(["Active","Lead","Inactive"]);
  const PREFS=new Set(["unknown","granted","withdrawn"]);
  const OPERATORS=new Set(["equals","contains"]);

  function normalizeSegment(value){
    if(!value||typeof value!=="object"||Array.isArray(value))return null;
    const id=typeof value.id==="string"?value.id.trim():"";
    const name=typeof value.name==="string"?value.name.trim():"";
    const match=value.match;
    if(!id||!id.startsWith("CF-S-")||id.length>80||!name||name.length>48||!["all","any"].includes(match)||!Array.isArray(value.rules)||value.rules.length<1||value.rules.length>5)return null;
    const rules=value.rules.map(rule=>{
      if(!rule||typeof rule!=="object"||Array.isArray(rule)||!FIELDS.has(rule.field)||!OPERATORS.has(rule.operator))return null;
      if(ENUM_FIELDS.has(rule.field)&&rule.operator!=="equals")return null;
      const val=typeof rule.value==="string"?rule.value.trim():"";
      if(!val||val.length>120)return null;
      if(rule.field==="status"&&!STATUSES.has(val))return null;
      if((rule.field==="emailMarketing"||rule.field==="smsMarketing")&&!PREFS.has(val))return null;
      return {field:rule.field,operator:rule.operator,value:val};
    });
    if(rules.some(rule=>!rule))return null;
    return {id,name,match,rules};
  }

  function fieldValue(customer,field){
    if(field==="emailMarketing"||field==="smsMarketing")return customer.communicationPreferences?.[field]||"unknown";
    return customer[field]===undefined||customer[field]===null?"":String(customer[field]);
  }
  function ruleMatches(customer,rule){
    const actual=fieldValue(customer,rule.field).trim().toLowerCase();
    const expected=rule.value.trim().toLowerCase();
    return rule.operator==="contains"?actual.includes(expected):actual===expected;
  }
  function matches(customer,key,definitions=[]){
    const selected=KEYS.has(key)?key:"all";
    if(selected==="all")return true;
    if(selected==="leads")return customer.status==="Lead";
    if(selected==="active")return customer.status==="Active";
    if(selected==="unassigned")return String(customer.owner||"").trim().toLowerCase()==="unassigned";
    if(selected==="preference-review"){
      const preferences=customer.communicationPreferences||{};
      return (preferences.emailMarketing||"unknown")==="unknown"||(preferences.smsMarketing||"unknown")==="unknown";
    }
    const definition=definitions.find(item=>item.id===key);
    if(!definition)return true;
    const normalized=normalizeSegment(definition);
    if(!normalized)return false;
    const results=normalized.rules.map(rule=>ruleMatches(customer,rule));
    return normalized.match==="any"?results.some(Boolean):results.every(Boolean);
  }
  function filter(records,key,definitions=[]){return records.filter(customer=>matches(customer,key,definitions));}
  function summary(records){
    return {all:records.length,leads:filter(records,"leads").length,active:filter(records,"active").length,unassigned:filter(records,"unassigned").length,"preference-review":filter(records,"preference-review").length};
  }
  window.CLIENTFLOW_CRM_SEGMENTS={matches,filter,summary,normalizeSegment};
})();
