(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;root.TRTT_UNIVERSE_GRAPH=api;})(typeof window!=="undefined"?window:globalThis,function(){
"use strict";
function connect(nodes,maxNeighbors){const limit=Number.isInteger(maxNeighbors)&&maxNeighbors>0?maxNeighbors:2;const edges=new Map();for(let i=0;i<nodes.length;i++){const nearest=[];for(let j=0;j<nodes.length;j++){if(i===j)continue;const dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y;nearest.push({index:j,distance:Math.hypot(dx,dy)})}nearest.sort((a,b)=>a.distance-b.distance||a.index-b.index);nearest.slice(0,limit).forEach(item=>{const from=Math.min(i,item.index),to=Math.max(i,item.index),key=from+":"+to;if(!edges.has(key))edges.set(key,{from,to,distance:item.distance})})}return Array.from(edges.values()).sort((a,b)=>a.from-b.from||a.to-b.to)}
return Object.freeze({connect});
});
