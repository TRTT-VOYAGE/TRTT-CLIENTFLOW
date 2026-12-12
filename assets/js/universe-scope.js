(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.TRTTUniverseScope=api;
})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  function shouldMount(route,heroExists,crmVisible){
    return route==="overview"&&heroExists===true&&crmVisible!==true;
  }
  function isAllowedCanvas(route,canvasInsideActiveHero){
    return route==="overview"&&canvasInsideActiveHero===true;
  }
  return Object.freeze({shouldMount,isAllowedCanvas});
});
