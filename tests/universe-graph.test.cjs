const test=require("node:test");
const assert=require("node:assert/strict");
const graph=require("../assets/js/universe-graph.js");
test("connects each point to nearby constellation points",()=>{const edges=graph.connect([{x:0,y:0},{x:10,y:0},{x:20,y:0}],1);assert.deepEqual(edges.map(edge=>[edge.from,edge.to]),[[0,1],[1,2]])});
test("returns unique undirected edges",()=>{const edges=graph.connect([{x:0,y:0},{x:0,y:10}],2);assert.equal(edges.length,1);assert.deepEqual(edges[0],{from:0,to:1,distance:10})});
test("handles empty and single-node scenes",()=>{assert.deepEqual(graph.connect([]),[]);assert.deepEqual(graph.connect([{x:4,y:9}]),[])});
test("uses deterministic index ordering for equal distances",()=>{const edges=graph.connect([{x:0,y:0},{x:1,y:0},{x:-1,y:0}],1);assert.deepEqual(edges.map(edge=>[edge.from,edge.to]),[[0,1],[0,2]])});
test("uses the safe default when neighbour limit is invalid",()=>{const edges=graph.connect([{x:0,y:0},{x:1,y:0},{x:2,y:0}],0);assert.ok(edges.length>=2)});
