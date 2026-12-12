(()=> {
"use strict";
const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scope=window.TRTTUniverseScope;
let active=null,raf=0,resizeObserver=null,mutationObserver=null;
const random=(min,max)=>min+Math.random()*(max-min);
function stop(){
 if(raf)cancelAnimationFrame(raf);raf=0;
 if(resizeObserver)resizeObserver.disconnect();resizeObserver=null;
 if(active){active.removeEventListener("pointermove",onPointerMove);active.removeEventListener("click",onHeroClick);const canvas=active.querySelector(":scope > .trtt-universe-canvas");if(canvas)canvas.remove()}
 active=null;
}
let pointer=null,pulseAt=0;
function onPointerMove(event){const r=active.getBoundingClientRect();pointer={x:event.clientX-r.left,y:event.clientY-r.top}}
function onHeroClick(){pulseAt=performance.now()}
function start(hero){
 stop();active=hero;pointer=null;
 hero.querySelectorAll(":scope > .trtt-universe-canvas").forEach(node=>node.remove());
 const canvas=document.createElement("canvas");canvas.className="trtt-universe-canvas";canvas.setAttribute("aria-hidden","true");canvas.setAttribute("role","presentation");hero.insertBefore(canvas,hero.firstChild);
 const ctx=canvas.getContext("2d",{alpha:true,desynchronized:true});if(!ctx){canvas.remove();active=null;return}
 let width=0,height=0,dpr=1,stars=[];
 function resize(){const r=hero.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);dpr=Math.min(window.devicePixelRatio||1,1.25);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:Math.max(28,Math.min(64,Math.round(width*height/6500)))},()=>({x:random(0,width),y:random(0,height),r:random(.4,1.25),a:random(.2,.62),speed:random(.025,.09),phase:random(0,6.28)}))}
 const worlds=[{name:"CRM",status:"ACTIVE",color:"#f0cc7a"},{name:"CUSTOMER",status:"ACTIVE",color:"#67e8f9"},{name:"FOLLOW-UP",status:"ACTIVE",color:"#e98baf"},{name:"INVOICE",status:"PLANNED",color:"#d6a542"}];
 function draw(now){
  if(!active||!hero.isConnected||document.documentElement.dataset.route!=="overview"){stop();return}
  ctx.clearRect(0,0,width,height);
  stars.forEach(s=>{if(!reduced){s.y-=s.speed;if(s.y<0)s.y=height}ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle="rgba(190,213,255,"+(reduced?s.a:s.a*(.78+.22*Math.sin(now*.001+s.phase)))+")";ctx.fill()});
  const mobile=width<=760,cx=width*(mobile?.76:.76),cy=height*(mobile?.48:.5),scale=mobile?.58:1;
  ctx.save();ctx.globalAlpha=.72;
  worlds.forEach((world,i)=>{const radius=(mobile?[32,48,64,80][i]:[55,83,112,142][i])*scale,ry=radius*.34,angle=(reduced?0:now*.000075)*(i%2?-1:1)+i*1.72;ctx.beginPath();ctx.ellipse(cx,cy,radius,ry,-.13,0,Math.PI*2);ctx.strokeStyle="rgba(214,165,66,.15)";ctx.lineWidth=.7;ctx.stroke();const x=cx+Math.cos(angle)*radius,y=cy+Math.sin(angle)*ry;ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fillStyle=world.color;ctx.fill();ctx.font="10px ui-sans-serif,system-ui";ctx.textAlign=x>cx?"right":"left";ctx.fillStyle="rgba(8,10,24,.42)";const label=world.name+" · "+world.status,tx=x+(x>cx?-6:6),ty=y-5,w=ctx.measureText(label).width+8;ctx.fillRect(x>cx?tx-w:tx,ty-10,w,13);ctx.fillStyle=world.color;ctx.fillText(label,tx,ty)});
  const glow=ctx.createRadialGradient(cx,cy,1,cx,cy,mobile?30:42);glow.addColorStop(0,"rgba(255,230,174,.52)");glow.addColorStop(.4,"rgba(214,165,66,.2)");glow.addColorStop(1,"rgba(214,165,66,0)");ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,mobile?30:42,0,Math.PI*2);ctx.fill();
  ctx.restore();
  if(pulseAt&&now-pulseAt<1200){const p=(now-pulseAt)/1200;ctx.beginPath();ctx.arc(cx,cy,12+p*90,0,Math.PI*2);ctx.strokeStyle="rgba(255,218,150,"+((1-p)*.28)+")";ctx.lineWidth=1.2;ctx.stroke()}
  if(!reduced)raf=requestAnimationFrame(draw);
 }
 resize();hero.addEventListener("pointermove",onPointerMove,{passive:true});hero.addEventListener("click",onHeroClick);if(typeof ResizeObserver!=="undefined"){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(hero)}
 if(!reduced)raf=requestAnimationFrame(draw);else draw(0);
}
function sync(){
 const route=document.documentElement.dataset.route||"overview";
 const crmView=document.querySelector("#crm-workspace-view");
 const crmVisible=!!crmView&&!crmView.hidden;
 const hero=document.querySelector("#command-center:not([hidden]) .command-hero");
 const target=scope&&scope.shouldMount(route,!!hero,crmVisible)?hero:null;
 document.querySelectorAll(".trtt-universe-canvas").forEach(canvas=>{
  const insideActiveHero=!!target&&target.contains(canvas);
  if(!scope||!scope.isAllowedCanvas(route,insideActiveHero))canvas.remove();
 });
 if(target){if(active!==target)start(target)}
 else if(active)stop();
}
function boot(){sync();mutationObserver=new MutationObserver(sync);mutationObserver.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","class"]});const routeObserver=new MutationObserver(sync);routeObserver.observe(document.documentElement,{attributes:true,attributeFilter:["data-route"]})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
window.TRTTUniverse={refresh:sync,destroy(){stop();if(mutationObserver)mutationObserver.disconnect()}};
})();