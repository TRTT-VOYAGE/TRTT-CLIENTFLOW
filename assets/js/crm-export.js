(()=> {
  const columns=["id","name","contact","email","phone","type","status","owner","updated"];
  function safeCell(value){
    let text=String(value??"");
    if(/^[\u0000-\u0020]*[=+\-@]/.test(text))text="'"+text;
    return '"'+text.replace(/"/g,'""')+'"';
  }
  function toCSV(records){
    const header=columns.map(safeCell).join(",");
    const rows=records.map(record=>columns.map(key=>safeCell(record[key])).join(","));
    return "\uFEFF"+[header,...rows].join("\r\n")+"\r\n";
  }
  window.CLIENTFLOW_CRM_EXPORT={columns,toCSV,safeCell};
})();