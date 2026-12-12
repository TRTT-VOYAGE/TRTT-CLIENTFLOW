(()=> {
  const STATES = new Set(["unknown","granted","withdrawn"]);
  const normalizeState = value => STATES.has(value) ? value : "unknown";
  function createDefaults(){
    return {emailMarketing:"unknown",smsMarketing:"unknown",updatedAt:null};
  }
  function normalize(value){
    const source=value&&typeof value==="object"?value:{};
    return {
      emailMarketing:normalizeState(source.emailMarketing),
      smsMarketing:normalizeState(source.smsMarketing),
      updatedAt:typeof source.updatedAt==="string"?source.updatedAt:null
    };
  }
  function apply(customer,next,timestamp){
    const previous=normalize(customer.communicationPreferences);
    const emailMarketing=normalizeState(next&&next.emailMarketing);
    const smsMarketing=normalizeState(next&&next.smsMarketing);
    const changed=previous.emailMarketing!==emailMarketing||previous.smsMarketing!==smsMarketing;
    if(!changed)return {changed:false,preferences:previous};
    const preferences={emailMarketing,smsMarketing,updatedAt:typeof timestamp==="string"?timestamp:null};
    customer.communicationPreferences=preferences;
    return {changed:true,preferences};
  }
  window.CLIENTFLOW_CRM_CONSENT={createDefaults,normalize,apply};
})();
