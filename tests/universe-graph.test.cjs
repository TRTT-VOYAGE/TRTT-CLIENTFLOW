const test=require("node:test");
const assert=require("node:assert/strict");
const graph=require("../assets/js/universe-graph.js");
function connected(nodeCount,edges){
if(nodeCount<2)return true;
const seen=new Set([0]),queue=[0];
for(let i=0;i<queue.length;i++)for(const edge of edges){const next=edge.from===queue[i]?edge.to:edge.to===queue[i]?edge.from:-1;if(next>=0&&!seen.has(next)){seen.add(next);queue.push(next)}}
return seen.size===nodeCount;
}
test("connects each point to nearby constellation points",()=>{const edges=graph.connect([{x:0,y:0},{x:10,y:0},{x:20,y:0}],1);assert.deepEqual(edges.map(edge=>[edge.from,edge.to]),[[0,1],[1,2]])});
test("returns unique undirected edges",()=>{const edges=graph.connect([{x:0,y:0},{x:0,y:10}],2);assert.equal(edges.length,1);assert.deepEqual(edges[0],{from:0,to:1,distance:10})});
test("handles empty and single-node scenes",()=>{assert.deepEqual(graph.connect([]),[]);assert.deepEqual(graph.connect([{x:4,y:9}]),[])});
test("uses deterministic index ordering for equal distances",()=>{const edges=graph.connect([{x:0,y:0},{x:1,y:0},{x:-1,y:0}],1);assert.deepEqual(edges.map(edge=>[edge.from,edge.to]),[[0,1],[0,2]])});
test("uses the safe default when neighbour limit is invalid",()=>{const edges=graph.connect([{x:0,y:0},{x:1,y:0},{x:2,y:0}],0);assert.ok(edges.length>=2)});
test("bridges separated clusters so the complete spider web is connected",()=>{const points=[{x:0,y:0},{x:1,y:0},{x:100,y:100},{x:101,y:100},{x:500,y:4}];const edges=graph.connect(points,1);assert.equal(connected(points.length,edges),true)});
test("connected graph has no duplicate undirected edges",()=>{const edges=graph.connect([{x:0,y:0},{x:1,y:0},{x:0,y:1},{x:90,y:90}],1);assert.equal(new Set(edges.map(e=>e.from+":"+e.to)).size,edges.length);assert.equal(connected(4,edges),true)});
