(function(){
  const startedAt=Date.now();
  const events=[];
  function escapeHTML(value){
    return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function formatElapsed(milliseconds){
    const total=Math.max(0,Math.floor(Number(milliseconds||0)/1000));
    const hours=Math.floor(total/3600);
    const minutes=Math.floor((total%3600)/60);
    const seconds=total%60;
    if(hours)return hours+"h "+String(minutes).padStart(2,"0")+"m";
    if(minutes)return minutes+"m "+String(seconds).padStart(2,"0")+"s";
    return seconds+"s";
  }
  function formatClock(date,locale){
    return new Intl.DateTimeFormat(locale||undefined,{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(date);
  }
  function record(label,detail){
    const entry={label:String(label),detail:String(detail||""),at:Date.now()};
    events.unshift(entry);
    if(events.length>8)events.length=8;
    return Object.assign({},entry);
  }
  function snapshot(){return events.map(entry=>Object.assign({},entry));}
  record("Session opened","Local browser session started. No server connection is configured.");
  window.CLIENTFLOW_SESSION={startedAt,escapeHTML,formatElapsed,formatClock,record,snapshot};
})();
