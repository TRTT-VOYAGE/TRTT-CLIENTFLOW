(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;root.TRTT_UNIVERSE_GRAPH=api;})(typeof window!=="undefined"?window:globalThis,function(){
"use strict";
function connect(nodes,maxNeighbors){
const limit=Number.isInteger(maxNeighbors)&&maxNeighbors>0?maxNeighbors:2;
const edges=new Map(),parent=nodes.map((_,index)=>index);
const find=value=>{while(parent[value]!==value){parent[value]=parent[parent[value]];value=parent[value]}return value};
const join=(a,b)=>{const ra=find(a),rb=find(b);if(ra===rb)return false;parent[rb]=ra;return true};
const add=(a,b,distance)=>{const from=Math.min(a,b),to=Math.max(a,b),key=from+":"+to;if(!edges.has(key))edges.set(key,{from,to,distance});join(from,to)};
for(let i=0;i<nodes.length;i++){
const nearest=[];
for(let j=0;j<nodes.length;j++){if(i===j)continue;const dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y;nearest.push({index:j,distance:Math.hypot(dx,dy)})}
nearest.sort((a,b)=>a.distance-b.distance||a.index-b.index);
nearest.slice(0,limit).forEach(item=>add(i,item.index,item.distance));
}
while(nodes.length>1){
let best=null;
for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
if(find(i)===find(j))continue;
const dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y,distance=Math.hypot(dx,dy);
if(!best||distance<best.distance||(distance===best.distance&&(i<best.from||(i===best.from&&j<best.to))))best={from:i,to:j,distance};
}
if(!best)break;
add(best.from,best.to,best.distance);
}
return Array.from(edges.values()).sort((a,b)=>a.from-b.from||a.to-b.to);
}
return Object.freeze({connect});
});