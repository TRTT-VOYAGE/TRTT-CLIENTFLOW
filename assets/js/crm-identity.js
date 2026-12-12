(()=> {
  function normalizeEmail(value){
    return String(value??"").trim().toLocaleLowerCase();
  }
  function normalizePhone(value){
    const digits=String(value??"").replace(/\\D/g,"");
    return digits.length>=7?digits:"";
  }
  function findDuplicate(records,candidate){
    const email=normalizeEmail(candidate.email);
    if(email){
      const match=records.find(record=>normalizeEmail(record.email)===email);
      if(match)return {field:"email",record:match};
    }
    const phone=normalizePhone(candidate.phone);
    if(phone){
      const match=records.find(record=>normalizePhone(record.phone)===phone);
      if(match)return {field:"phone",record:match};
    }
    return null;
  }
  window.CLIENTFLOW_CRM_IDENTITY={normalizeEmail,normalizePhone,findDuplicate};
})();