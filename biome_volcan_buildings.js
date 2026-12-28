/* BIOME 5 — VOLCAN CENDRÉ : BÂTIMENTS EXTÉRIEURS, GROTTES, FORGE Z8 & SANCTUAIRE Z7 (v75b — C1+C2)
   Enregistre window._WE.VOLCAN_BUILDINGS (Z0/Z2 Boyau, Z1 Forge+parvis, Z6 Bastions+Z7 Gate,
   Z0/Z6 Bivouacs, Z7 Sanctuaire Boss Cœur du Cratère & Z8 Intérieur Forge des Cendres). */
(()=>{
"use strict";
const WE=(window._WE=window._WE||{}),VH=WE._volcanRenderHelpers;
if(!VH)return;
const T_P=WE.T_PATH??1,TW=WE.T_WALL??2,TH=WE.T_HAZARD??4,TB=WE.T_BRIDGE??5,TC=WE.T_CAMP??6,TA=WE.T_ALTAR??7,TP=WE.T_PASSAGE??9,T=WE.TILE_PX||32;
const {ready,spr,tileHash,drawVolcanFloor,drawVolcanLava,getLavaFrame,getAnim3Frame}=VH;
const seq=(p,n)=>Array.from({length:n},(_,i)=>"v5."+p+"_"+i);
const K={
braz:seq("brazier",4),fst:seq("forge_stone",6),fhr:seq("forge_hearth",6),fwo:seq("forge_wood",6),fir:seq("forge_iron",6),
wtop:seq("wall_top",3),wrim:seq("wall_rim",3),wfac:seq("wall_face",4),wlow:seq("wall_low",3),wft:seq("wall_foot",4),
ctop:seq("cliff_top",2),cmid:seq("cliff_mid",2),cwal:seq("cliff_wall",4),cbas:seq("cliff_base",4),
bfl:seq("basalt_fill",4),obs:seq("obsid_wall",3),obf:seq("obsid",3),gfl:seq("cave_floor",4),gwl:seq("cave_wall",4),
bdk:seq("bridge_deck",3),mck:["v5.magma_crack_a","v5.magma_crack_b","v5.magma_crack_c","v5.magma_crack_d"],
mcre:seq("magma_crest",4),plk:["v5.plank_a","v5.plank_b","v5.plank_c"]
};
const _cache=typeof WeakMap!=="undefined"?new WeakMap():null;
const fR=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
const fRs=(g,ox,oy,a)=>{for(let i=0;i<a.length;i++){const q=a[i];g.fillStyle=q[4];g.fillRect(ox+q[0],oy+q[1],q[2],q[3]);}};
const osc=(t,s,p)=>0.5+0.5*Math.sin((t||0)*s+(p||0));
const f4=(t,s)=>getLavaFrame?getLavaFrame((t||0)+(s||0)*0.13):(Math.floor((t||0)*5+(s||0))&3);
const f3=(t,s)=>getAnim3Frame?getAnim3Frame((t||0)+(s||0)*0.17):(Math.floor((t||0)*3.5+(s||0))%3);
const S=(g,k,x,y,w,h)=>Boolean(ready&&ready()&&spr&&spr(g,k,x,y,w,h));
const pick=(a,r,c,s)=>a[tileHash(r,c,s||1)%a.length];
const inRect=(c,r,b)=>Boolean(b&&c>=b.x0&&c<=b.x1&&r>=b.y0&&r<=b.y1);
const cellAt=(s,r,c)=>(s&&s.grid&&s.grid[r]&&s.grid[r][c]!==undefined)?s.grid[r][c]:-1;
const rgba=(rgb,a)=>"rgba("+rgb+","+a.toFixed(2)+")";
const hasLavaNear=(s,r,c,rad)=>{for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++)if(cellAt(s,r+dy,c+dx)===TH)return true;return false;};
function drawShadow(g,cx,cy,rx,ry,a){g.save();g.fillStyle=rgba("10,6,12",a||0.34);g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);g.fill();g.restore();}
function drawGlow(g,cx,cy,rad,rgb,a0){g.save();const gr=g.createRadialGradient(cx,cy,1,cx,cy,rad);gr.addColorStop(0,rgba(rgb,a0));gr.addColorStop(1,rgba(rgb,0));g.fillStyle=gr;g.beginPath();g.arc(cx,cy,rad,0,Math.PI*2);g.fill();g.restore();}
function drawFlame(g,cx,cy,t,sc,salt){
const k=sc||1,p=osc(t,9.5,salt||0),sw=Math.round(Math.sin((t||0)*7.2+(salt||0))*1.3*k);
fR(g,Math.round(cx-4*k),Math.round(cy-4*k),Math.round(8*k),Math.round(5*k),"#c2410c");
fR(g,Math.round(cx-3*k+sw*0.4),Math.round(cy-(6+p*2.5)*k),Math.round(6*k),Math.round((6+p*2)*k),"#f97316");
fR(g,Math.round(cx-2*k+sw*0.7),Math.round(cy-(8+p*3)*k),Math.round(4*k),Math.round(5*k),"#facc15");
fR(g,Math.round(cx-k+sw),Math.round(cy-(5+p*1.5)*k),Math.round(2*k),Math.round(3*k),"#fef9c3");
}
function drawBrazier(g,cx,cy,t,salt,lg){
const sz=lg?22:18,x=Math.round(cx-sz*0.5),y=Math.round(cy-sz*0.5);
drawGlow(g,cx,cy-2,lg?22:16,"251,146,60",(lg?0.30:0.24)*(0.85+0.15*osc(t,8.5,salt)));
if(!S(g,K.braz[f4(t,salt)],x,y,sz,sz)){fRs(g,x,y,[[3,sz-7,sz-6,5,"#2b2430"],[2,sz-9,sz-4,3,"#524658"]]);drawFlame(g,cx,y+sz-8,t,lg?1.05:0.85,salt);}
}
function drawChevron(g,cx,cy,dir,col,t){
const o=Math.round(Math.sin((t||0)*4.6)*1.5);
g.save();g.globalAlpha=0.65+0.35*osc(t,4.6,cx*0.1);g.strokeStyle=col;g.lineWidth=2.5;g.lineCap="round";g.lineJoin="round";g.beginPath();
if(dir==="N"){g.moveTo(cx-5,cy+2-o);g.lineTo(cx,cy-3-o);g.lineTo(cx+5,cy+2-o);}
else if(dir==="S"){g.moveTo(cx-5,cy-2+o);g.lineTo(cx,cy+3+o);g.lineTo(cx+5,cy-2+o);}
else if(dir==="E"){g.moveTo(cx-2+o,cy-5);g.lineTo(cx+3+o,cy);g.lineTo(cx-2+o,cy+5);}
else{g.moveTo(cx+2-o,cy-5);g.lineTo(cx-3-o,cy);g.lineTo(cx+2-o,cy+5);}
g.stroke();g.restore();
}
const normR=v=>!v?null:(Array.isArray(v)?{x0:v[0],y0:v[1],x1:v[2],y1:v[3]}:{x0:v.x0,y0:v.y0,x1:v.x1,y1:v.y1});
const getMeta=s=>!s?{}:(s.landmarks||s.meta||s.areaMeta||s.biomeMeta||(s.area&&(s.area.landmarks||s.area.meta))||{});
function scanP(s){const g=s&&s.grid,o=[];if(!g)return o;for(let r=0;r<g.length;r++)for(let c=0;g[r]&&c<g[r].length;c++)if(g[r][c]===TP)o.push({c,r});return o;}
function indexProps(list){const m=Object.create(null);if(!list)return m;for(let i=0;i<list.length;i++){const p=list[i];m[p.x+","+p.y]=p.kind;}return m;}

const DEF_Z7_PROPS=[
{x:2,y:11,kind:"brazier"},{x:2,y:16,kind:"brazier"},{x:10,y:11,kind:"brazier"},{x:10,y:16,kind:"brazier"},
{x:13,y:11,kind:"obsidian_pillar"},{x:13,y:16,kind:"obsidian_pillar"},{x:16,y:9,kind:"obsidian_pillar"},{x:16,y:18,kind:"obsidian_pillar"},
{x:20,y:9,kind:"brazier"},{x:20,y:18,kind:"brazier"},{x:21,y:12,kind:"brazier"},{x:21,y:15,kind:"brazier"}
];
const DEF_Z8_PROPS=[
{x:8,y:3,kind:"bellows"},{x:13,y:3,kind:"quench_trough"},
{x:3,y:3,kind:"weapon_rack"},{x:4,y:3,kind:"weapon_rack"},{x:5,y:3,kind:"tool_rack"},{x:2,y:13,kind:"tool_rack"},
{x:2,y:6,kind:"workbench"},{x:2,y:7,kind:"workbench"},{x:2,y:8,kind:"workbench"},{x:4,y:14,kind:"workbench"},{x:5,y:14,kind:"workbench"},
{x:5,y:7,kind:"anvil"},{x:7,y:7,kind:"anvil"},
{x:2,y:17,kind:"ore_crate"},{x:2,y:18,kind:"ore_crate"},{x:3,y:18,kind:"ore_crate"},
{x:18,y:3,kind:"bunk"},{x:19,y:3,kind:"bunk"},{x:18,y:5,kind:"bunk"},{x:19,y:5,kind:"bunk"},{x:18,y:7,kind:"bunk"},{x:19,y:7,kind:"bunk"},
{x:16,y:14,kind:"map_table"},{x:17,y:14,kind:"map_table"},
{x:19,y:13,kind:"supply_rack"},{x:19,y:17,kind:"supply_rack"},{x:19,y:18,kind:"supply_rack"},
{x:7,y:18,kind:"brazier"},{x:14,y:18,kind:"brazier"}
];

function getLayout(s,th){
if(s&&_cache&&_cache.has(s)){const h=_cache.get(s);if(h._th===th)return h;}
const m=getMeta(s),g=s&&s.grid,H=g?g.length:36,W=(g&&g[0])?g[0].length:36,L={_th:th,w:W,h:H};
if(th==="volcan_pied"){L.cliffRect=normR(m.cliffRect)||{x0:11,y0:31,x1:17,y1:35};L.mouth=m.lavaTubeMouth||{x0:14,x1:15,y:35};}
else if(th==="volcan_avant_poste"){
const fb=m.forgeBuilding||{};
L.forge={x0:fb.x0??21,y0:fb.y0??5,x1:fb.x1??28,y1:fb.y1??10,doorX0:fb.doorX0??24,doorX1:fb.doorX1??25,doorY:fb.doorY??10,parvisY0:fb.parvisY0??11,parvisY1:fb.parvisY1??13};
L.parvis={x0:L.forge.x0-1,y0:L.forge.parvisY0,x1:L.forge.x1+1,y1:L.forge.parvisY1};
}else if(th==="volcan_boyau"){
const ps=scanP(s).filter(p=>p.r>=H-4);
L.southExit=ps.length?{x0:Math.min(...ps.map(p=>p.c)),x1:Math.max(...ps.map(p=>p.c)),y:Math.max(...ps.map(p=>p.r))}:{x0:14,x1:15,y:25};
}else if(th==="volcan_remparts"){
L.bastions=(m.bastions||[[3,3,9,7],[26,28,32,32]]).map(normR).filter(Boolean);
const ps=scanP(s),eP=ps.filter(p=>p.c>=W-3),wP=ps.filter(p=>p.c<=2);
L.eastGate=eP.length?{x:Math.max(...eP.map(p=>p.c)),y0:Math.min(...eP.map(p=>p.r)),y1:Math.max(...eP.map(p=>p.r))}:{x:34,y0:18,y1:19};
L.westGate=wP.length?{x:Math.min(...wP.map(p=>p.c)),y0:Math.min(...wP.map(p=>p.r)),y1:Math.max(...wP.map(p=>p.r))}:{x:1,y0:18,y1:19};
}else if(th==="volcan_cratere"){
const enc=m.sanctuaryEnclosure||{};
L.moat=normR(m.moatRect)||{x0:2,y0:2,x1:25,y1:25};
L.enc={x0:enc.x0??7,y0:enc.y0??4,x1:enc.x1??23,y1:enc.y1??23,gateX:enc.gateX??7,gateY0:enc.gateY0??13,gateY1:enc.gateY1??14};
L.dais={x0:15,y0:11,x1:20,y1:16};
L.bridge={x0:4,y0:L.enc.gateY0,x1:L.enc.gateX,y1:L.enc.gateY1};
const alt=m.altarSpot||{};
L.altar={x:alt.x??(s&&s.bossX>=0?s.bossX:18),y:alt.y??(s&&s.bossY>=0?s.bossY:13)};
const wP=scanP(s).filter(p=>p.c<=2);
L.westGate=wP.length?{x:Math.min(...wP.map(p=>p.c)),y0:Math.min(...wP.map(p=>p.r)),y1:Math.max(...wP.map(p=>p.r))}:{x:1,y0:13,y1:14};
L.props=indexProps(m.craterProps||DEF_Z7_PROPS);
}else if(th==="volcan_forge"){
L.room={x0:2,y0:3,x1:19,y1:18};
L.furnace=normR(m.furnaceRect)||{x0:9,y0:3,x1:12,y1:4};
L.part=normR(m.partitionWall)||{x0:14,y0:3,x1:14,y1:6};
const ps=scanP(s).filter(p=>p.r>=H-4);
L.exit=ps.length?{x0:Math.min(...ps.map(p=>p.c)),x1:Math.max(...ps.map(p=>p.c)),y:Math.max(...ps.map(p=>p.r))}:{x0:10,x1:11,y:19};
L.rugs=[{x0:15,y0:5,x1:17,y1:8},{x0:15,y0:15,x1:18,y1:17},{x0:10,y0:15,x1:11,y1:18}];
L.props=indexProps(m.forgeProps||DEF_Z8_PROPS);
}
if(s&&_cache)_cache.set(s,L);return L;
}

/* 1. BIVOUACS VOLCANIQUES (Z0 & Z6 — T_CAMP) */
function drawCampGround(g,sx,sy,r,c,th,s){
drawVolcanFloor(g,sx,sy,r,c,th,s);drawShadow(g,sx+16,sy+17,14,11,0.28);
if(!S(g,"v5.path_ochre_0",sx+4,sy+5,24,22))fR(g,sx+5,sy+6,22,20,"#5c4638");
g.save();g.strokeStyle="rgba(42,33,38,0.85)";g.lineWidth=2;g.beginPath();g.ellipse(sx+16,sy+17,13,10,0,0,Math.PI*2);g.stroke();g.restore();
fRs(g,sx,sy,[[4,10,3,2,"#4b414d"],[25,10,3,2,"#635764"],[3,21,3,2,"#4b414d"],[26,21,3,2,"#635764"],[11,26,3,2,"#4b414d"],[20,26,3,2,"#635764"]]);
return true;
}
function drawCampRelief(g,sx,sy,r,c,t){
const p=osc(t,3.8,r+c),tx=sx+1,ty=sy-7;
g.save();g.strokeStyle=rgba("251,191,36",0.28+0.22*p);g.lineWidth=1.5;g.setLineDash([4,3]);g.beginPath();g.ellipse(sx+16,sy+20,14,9,0,0,Math.PI*2);g.stroke();g.restore();
drawShadow(g,sx+11,sy+15,10,5,0.42);
g.save();
const tri=(col,q)=>{g.fillStyle=col;g.beginPath();g.moveTo(tx+q[0],ty+q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(tx+q[i],ty+q[i+1]);g.closePath();g.fill();};
tri("#4a2224",[10,1,20,18,17,21,2,21,0,18]);tri("#7c2d2a",[10,2,18,19,10,20]);tri("#5c2526",[10,2,2,19,10,20]);g.restore();
fRs(g,tx,ty,[[7,12,6,8,"#1b141a"],[8,13,4,6,"#2c1e22"],[9,0,2,12,"#9ca3af"],[8,1,4,2,"#d6d3d1"],[0,19,2,3,"#78716c"],[19,19,2,3,"#78716c"]]);
const bx=sx+26,by=sy-6,fl=Math.round(Math.sin((t||0)*5.2)*1.2);
fRs(g,bx,by,[[0,2,2,18,"#52525b"],[-1,18,4,2,"#3f3f46"],[2,3,5,3,"#d97706"],[4,4+fl,4,2,"#fbbf24"]]);
drawGlow(g,bx+1,by+1,9,"56,189,248",0.34+0.24*p);fRs(g,bx,by,[[0,-1,2,3,"#38bdf8"],[0,0,2,1,"#e0f2fe"]]);
const fx=sx+19,fy=sy+22;
drawGlow(g,fx,fy-2,19,"251,146,60",0.34+0.12*osc(t,8.2,r));
fRs(g,fx,fy,[[-6,-1,12,5,"#2c252d"],[-5,-2,10,3,"#4c434f"],[-3,-1,6,3,"#9a3412"]]);
if(!S(g,K.braz[f4(t,r*3+c)],fx-7,fy-13,14,14))drawFlame(g,fx,fy-1,t,1,r+c);
for(let i=0;i<3;i++){const cyc=((t||0)*1.4+i*0.37)%1;fR(g,fx+Math.round(Math.sin(cyc*7+i*2)*3.5),Math.round(fy-5-cyc*14),1.5,1.5,rgba("254,240,138",(1-cyc)*0.9));}
return true;
}

/* 2. Z1 AVANT-POSTE : FORGE DES CENDRES & PARVIS DALLÉ */
const isForgeDoor=(c,r,f)=>r===f.doorY&&c>=f.doorX0&&c<=f.doorX1;
function drawParvisGround(g,sx,sy,r,c,f,p,t){
const st=c>=f.doorX0&&c<=f.doorX1;
if(!S(g,st?K.fst[(r+c)&1]:pick(K.fst,r,c,31),sx,sy,T,T))fR(g,sx,sy,T,T,st?"#443a42":"#3a3239");
fRs(g,sx,sy,[[0,0,T,T,st?"rgba(28,20,24,0.34)":"rgba(22,18,24,0.46)"],[0,0,T,1,"rgba(14,10,16,0.55)"],[0,0,1,T,"rgba(14,10,16,0.50)"],[1,1,T-2,1,"rgba(168,152,148,0.14)"]]);
if(st){fR(g,sx+2,sy+2,T-4,T-4,"rgba(82,62,54,0.22)");if(c===f.doorX0)fR(g,sx+1,sy,2,T,"#6b4f3a");if(c===f.doorX1)fR(g,sx+T-3,sy,2,T,"#6b4f3a");if(r===f.parvisY0)drawGlow(g,sx+16,sy+3,22,"251,146,60",0.24+0.06*osc(t,6.2,c));}
if(r===p.y1)fRs(g,sx,sy,[[0,T-4,T,4,"#241d24"],[0,T-5,T,1,"#6b5d66"]]);
if(c===p.x0)fR(g,sx,sy,3,T,"#261f26");if(c===p.x1)fR(g,sx+T-3,sy,3,T,"#261f26");
if(r===p.y0&&c>=f.x0&&c<=f.x1)fR(g,sx,sy,T,7,"rgba(10,6,12,0.36)");
return true;
}
function drawForgeDoorGround(g,sx,sy,r,c,f,t){
if(!S(g,"v5.forge_stone_0",sx,sy,T,T))fR(g,sx,sy,T,T,"#3b3036");
fRs(g,sx,sy,[[0,0,T,T,"rgba(20,12,14,0.45)"],[0,T-5,T,5,"#2c2228"],[0,T-6,T,1,"#856a58"]]);
drawGlow(g,sx+(c===f.doorX0?T:0),sy+20,26,"251,146,60",0.28+0.08*osc(t,5.5,1));return true;
}
function drawForgeDoorRelief(g,sx,sy,r,c,f,t){
const isL=c===f.doorX0,dx=isL?sx+4:sx+1,dw=T-5;
fRs(g,sx,sy,[[0,0,T,5,"#231b22"],[isL?0:T-4,0,4,T,"#2c242c"]]);
if(!S(g,isL?"v5.forge_wood_0":"v5.forge_wood_1",dx,sy+4,dw,T-8))fR(g,dx,sy+4,dw,T-8,"#4c2d1f");
fRs(g,dx,sy,[[0,4,dw,T-8,"rgba(38,18,12,0.38)"],[0,9,dw,3,"#27232b"],[0,19,dw,3,"#27232b"]]);
fR(g,isL?sx+T-6:sx+3,sy+14,3,3,"#d97706");
fR(g,isL?sx+T-2:sx,sy+5,2,T-10,rgba("251,146,60",0.55+0.25*osc(t,7.2,2)));
if(isL)drawChevron(g,sx+T,sy+T-5,"N","#fbbf24",t);return true;
}
function drawForgeWall(g,sx,sy,r,c,t,f){
const rr=r-f.y0,isL=c===f.x0,isR=c===f.x1,isW=c===f.x0+1||c===f.x1-1,isD=c>=f.doorX0&&c<=f.doorX1;
if(rr===0){
if(!S(g,pick(K.wtop,r,c,11),sx,sy,T,T))fR(g,sx,sy,T,T,"#2b242c");
fRs(g,sx,sy,[[0,0,T,T,"rgba(24,18,28,0.48)"],[0,2,T,4,"#4b414e"],[0,6,T,2,"#1c1720"]]);
for(let x=2;x<T;x+=8)fR(g,sx+x,sy+12,6,T-14,"rgba(58,48,62,0.42)");
if(isL)fR(g,sx,sy,4,T,"#201a24");if(isR)fR(g,sx+T-4,sy,4,T,"#201a24");return true;
}
if(rr===1){
if(!S(g,pick(K.bfl,r,c,17),sx,sy,T,T))fR(g,sx,sy,T,T,"#342b35");fR(g,sx,sy,T,T,"rgba(28,20,30,0.42)");
for(let y=0;y<T;y+=8)fRs(g,sx,sy+y,[[0,0,T,1,"rgba(15,11,18,0.60)"],[0,1,T,1,"rgba(130,115,128,0.16)"]]);
if(isL||isR||c===f.doorX0-1||c===f.doorX1+1)fR(g,sx+(isR?T-5:1),sy,4,T,"#221d26");return true;
}
if(rr===2){
if(!S(g,pick(K.wrim,r,c,23),sx,sy,T,T))fR(g,sx,sy,T,T,"#2f2630");
fRs(g,sx,sy,[[0,0,T,T-8,"rgba(26,18,26,0.44)"],[0,T-9,T,4,"#4b3e48"],[0,T-5,T,5,"#19131c"]]);
for(let x=4;x<T;x+=8)fR(g,sx+x,sy+T-8,2,2,"#8c7a7e");if(isD)fR(g,sx,sy+T-11,T,3,"#7c4a2d");return true;
}
if(rr===3){
if(!S(g,pick(K.fst,r,c,37),sx,sy,T,T))fR(g,sx,sy,T,T,"#453b42");
fRs(g,sx,sy,[[0,0,T,T,"rgba(22,16,22,0.34)"],[0,0,T,4,"rgba(10,7,12,0.45)"]]);
if(isL)fR(g,sx,sy,5,T,"#29222b");if(isR)fR(g,sx+T-5,sy,5,T,"#29222b");
if(isW)fRs(g,sx,sy,[[7,10,18,14,"#1b141a"],[9,12,14,10,"#ea580c"],[11,14,10,6,"#fbbf24"],[15,10,2,14,"#272028"]]);
else if(isD)fRs(g,sx,sy,[[0,8,T,16,"#2c2024"],[0,7,T,2,"#6e564c"],[0,24,T,2,"#171117"]]);return true;
}
if(rr===4){
if(!S(g,pick(K.fst,r,c,43),sx,sy,T,T))fR(g,sx,sy,T,T,"#483e45");fR(g,sx,sy,T,T,"rgba(20,15,22,0.30)");
if(isL)fR(g,sx,sy,5,T,"#2b232d");if(isR)fR(g,sx+T-5,sy,5,T,"#2b232d");
if(isW){
fR(g,sx+5,sy+4,22,22,"#1c151c");
if(!S(g,K.fhr[f4(t,c)%K.fhr.length],sx+7,sy+6,18,18))fR(g,sx+7,sy+6,18,18,"#c2410c");
fRs(g,sx,sy,[[8,8,16,14,rgba("251,146,60",0.33+0.10*osc(t,7.8,c))],[15,4,2,22,"#241d26"],[5,14,22,2,"#241d26"],[4,25,24,3,"#5a4d57"]]);
}else if(isD){if(!S(g,"v5.wall_face_1",sx,sy,T,T))fR(g,sx,sy,T,T,"#3f363e");fRs(g,sx,sy,[[0,20,T,12,"#231b22"],[0,18,T,3,"#78666e"],[4,22,T-8,6,"#57392b"]]);}
return true;
}
if(!S(g,pick(K.wft,r,c,53),sx,sy,T,T))fR(g,sx,sy,T,T,"#362e36");
fRs(g,sx,sy,[[0,0,T,T,"rgba(18,14,20,0.28)"],[0,T-4,T,4,"#1e1820"]]);
if(c===f.doorX0-1||c===f.doorX1+1){if(!S(g,"v5.forge_iron_0",sx+4,sy+2,24,26))fR(g,sx+5,sy+2,22,26,"#443a44");fR(g,sx+3,sy,26,4,"#5c505b");drawBrazier(g,sx+16,sy+18,t,c*5,false);}
else if(c===f.x0+1){if(!S(g,"v5.forge_quench_0",sx+4,sy+8,24,20))fRs(g,sx,sy,[[5,10,22,16,"#3b2f2f"],[7,12,18,10,"#1d4ed8"]]);fR(g,sx+11,sy+5-Math.round(osc(t,3.2,c)*3),10,2,"rgba(226,232,240,0.32)");}
else if(c===f.x0){if(!S(g,"v5.forge_iron_3",sx+5,sy+10,22,18))fR(g,sx+6,sy+14,20,12,"#4b5563");}
else if(c===f.x1-1){if(!S(g,"v5.forge_iron_4",sx+4,sy+8,24,20))fRs(g,sx,sy,[[7,14,18,6,"#52525b"],[11,20,10,6,"#3f3f46"]]);}
else if(c===f.x1){if(!S(g,"v5.int_crate",sx+6,sy+14,20,14))fR(g,sx+6,sy+14,20,14,"#5c3b28");S(g,"v5.int_pot_a",sx+10,sy+5,13,12);}
return true;
}
function drawForgeCanopy(g,sx,sy,r,c,t,f){
const rr=r-f.y0;
if(rr===0&&c===f.x0+1){
const cx=sx+5,cy=sy-20;
fRs(g,cx,cy,[[0,0,22,28,"#292129"],[2,2,18,24,"#3b303a"],[-2,-2,26,5,"#4d404c"],[0,10,22,2,"#1b151d"],[0,19,22,2,"#1b151d"],[4,0,14,3,"#ea580c"]]);
drawGlow(g,cx+11,cy,18,"251,146,60",0.34+0.14*osc(t,6,3));
for(let i=0;i<4;i++){const cyc=((t||0)*0.65+i*0.25)%1,px=cx+11+Math.sin(cyc*5+i*1.7)*(4+cyc*8),py=cy-4-cyc*24;g.fillStyle=rgba("74,64,72",(1-cyc)*0.42);g.beginPath();g.arc(px,py,4+cyc*6,0,Math.PI*2);g.fill();if(i<2)fR(g,px-1,py,2,2,rgba("253,186,116",(1-cyc)*0.85));}
return true;
}
if(rr===0&&c===f.x1-1){fRs(g,sx,sy,[[10,-10,12,16,"#2b242c"],[8,-11,16,4,"#4b414d"],[12,-9,8,2,"#f97316"]]);return true;}
if(rr===3&&c===f.doorX0){
const ex=sx+8,ey=sy+6;
fRs(g,ex,ey,[[5,-5,2,6,"#71717a"],[41,-5,2,6,"#71717a"],[0,0,48,18,"#1f171c"],[2,2,44,14,"#3b231c"],[17,5,14,3,"#fbbf24"],[15,6,3,2,"#f59e0b"],[21,8,6,3,"#f59e0b"],[18,11,12,3,"#d97706"]]);
g.strokeStyle="#d97706";g.lineWidth=1.5;g.strokeRect(ex+1.5,ey+1.5,45,15);drawGlow(g,ex+24,ey+9,22,"251,146,60",0.16+0.08*osc(t,4.2,1));return true;
}
if(rr===4&&(c===f.x0+1||c===f.x1-1))drawGlow(g,sx+16,sy+16,20,"251,146,60",0.20+0.08*osc(t,7.5,c));
return true;
}
function drawParvisProp(g,sx,sy,r,c,t,f,p){
drawParvisGround(g,sx,sy,r,c,f,p,t);const k=tileHash(r,c,71)%3;drawShadow(g,sx+16,sy+24,11,5,0.42);
if(k===0)drawBrazier(g,sx+16,sy+15,t,r*7+c,true);
else if(k===1){if(!S(g,"v5.forge_quench_1",sx+4,sy+6,24,22))fRs(g,sx,sy,[[6,10,20,14,"#4b3832"],[8,12,16,8,"#2563eb"]]);}
else{if(!S(g,"v5.int_crate",sx+5,sy+10,22,16))fR(g,sx+6,sy+10,20,16,"#5c3b28");S(g,"v5.forge_iron_1",sx+8,sy+4,16,14);}
return true;
}

/* 3. Z0 PORCHE/FALAISE DU BOYAU & Z2 GALERIES / SORTIE */
function drawZ0Wall(g,sx,sy,r,c,t,cr,m){
const inP=c>=m.x0-1&&c<=m.x1+1;
if(r===cr.y0){if(!S(g,c===cr.x1?"v5.cliff_top_r":pick(K.ctop,r,c,13),sx,sy,T,T))fR(g,sx,sy,T,T,"#3a3038");fR(g,sx,sy,T,4,"#241d24");return true;}
if(r<=cr.y1-2){
const k=c===cr.x0?"v5.cliff_mid_l":(c===cr.x1?"v5.cliff_mid_r":pick(K.cmid,r,c,19));
if(!S(g,k,sx,sy,T,T))fR(g,sx,sy,T,T,"#332932");
if(r===cr.y1-2&&inP)fRs(g,sx,sy,[[6,18,20,2,"rgba(192,132,252,0.28)"],[10,24,12,3,"rgba(234,88,12,0.22)"]]);return true;
}
if(r===m.y-1){
if(inP){
const ak=c===m.x0-1?"v5.tube_arch_l":(c===m.x1+1?"v5.tube_arch_r":"v5.tube_arch_c");
if(!S(g,ak,sx,sy,T,T))fRs(g,sx,sy,[[0,0,T,T,"#2a202a"],[2,18,T-4,14,"#120c14"]]);
if(c>=m.x0&&c<=m.x1)drawGlow(g,sx+16,sy+T,20,"234,88,12",0.24+0.08*osc(t,4.4,c));return true;
}
if(!S(g,pick(K.cwal,r,c,29),sx,sy,T,T))fR(g,sx,sy,T,T,"#2e252e");return true;
}
if(c===m.x0-1||c===m.x1+1){const isL=c===m.x0-1;if(!S(g,isL?"v5.tube_open_l":"v5.tube_open_r",sx,sy,T,T))fR(g,sx,sy,T,T,"#281f28");S(g,isL?"v5.cave_pillar_a":"v5.cave_pillar_b",sx+(isL?2:14),sy+6,16,22);return true;}
if(!S(g,pick(K.cbas,r,c,37),sx,sy,T,T))fR(g,sx,sy,T,T,"#2b222a");
if(c===m.x0-2||c===m.x1+2)drawBrazier(g,sx+16,sy+18,t,c*3,false);return true;
}
function drawZ0Canopy(g,sx,sy,r,c,t,cr,m){
if(r===cr.y0){const h=tileHash(r,c,83);if((h&3)!==0)fRs(g,sx,sy,[[4+(h%8),-5,14,7,"#3a2f39"],[6+(h%8),-6,8,2,"#594b57"]]);return true;}
if(r===m.y-1&&c===m.x0){S(g,"v5.tube_mouth_a",sx-16,sy-4,T*3,T*2);drawGlow(g,sx+T,sy+T+10,34,"234,88,12",0.24+0.08*osc(t,4,2));}
return true;
}
function drawZ2Wall(g,sx,sy,r,c,t,nW,sW,wW,eW,ex,s){
if(r>=ex.y-1&&r<=ex.y+1&&c>=ex.x0-2&&c<=ex.x1+2){
if(r===ex.y&&(c===ex.x0-1||c===ex.x1+1)){const isL=c===ex.x0-1;if(!S(g,isL?"v5.cave_open_l":"v5.cave_open_r",sx,sy,T,T))fR(g,sx,sy,T,T,"#2d222e");S(g,isL?"v5.cave_pillar_a":"v5.cave_pillar_b",sx+(isL?2:14),sy+4,16,24);drawBrazier(g,sx+16,sy+18,t,c*9,false);return true;}
if(r===ex.y-1&&c>=ex.x0-1&&c<=ex.x1+1){if(!S(g,c<=ex.x0?"v5.cave_arch_tl":"v5.cave_arch_tr",sx,sy,T,T))fR(g,sx,sy,T,T,"#2a202c");return true;}
if(r===ex.y+1){if(!S(g,c<=ex.x0?"v5.cave_arch_bl":"v5.cave_arch_br",sx,sy,T,T))fR(g,sx,sy,T,T,"#221924");return true;}
}
if(!sW||(!wW&&!eW)){
if(!S(g,pick(K.gwl,r,c,61),sx,sy,T,T))fR(g,sx,sy,T,T,"#2c222d");fR(g,sx,sy,T,T,"rgba(18,10,22,0.28)");
if(!wW&&!eW)S(g,(tileHash(r,c,67)&1)?"v5.cave_pillar_a":"v5.cave_pillar_b",sx+6,sy+2,20,28);
else{S(g,"v5.cave_rim",sx,sy+T-14,T,14);fRs(g,sx,sy,[[2,10,T-4,2,"rgba(14,8,18,0.45)"],[4,18,T-8,1,"rgba(156,134,162,0.16)"]]);}
if(hasLavaNear(s,r,c,2))fR(g,sx,sy+T-4,T,4,rgba("234,88,12",0.26+0.10*osc(t,4.5,r+c)));return true;
}
return false;
}

/* 4. Z6 REMPARTS DE BASALTE : BASTIONS, CRÉNEAUX & PILIERS VERS Z7 */
function drawBastionWall(g,sx,sy,r,c,t,b){
const rr=r-b.y0,h=b.y1-b.y0+1,isL=c===b.x0,isR=c===b.x1;
if(rr===0){if(!S(g,pick(K.wtop,r,c,15),sx,sy,T,T))fR(g,sx,sy,T,T,"#36303b");fRs(g,sx,sy,[[2,0,11,7,"#4b4352"],[19,0,11,7,"#4b4352"],[2,0,11,2,"#6e6478"],[19,0,11,2,"#6e6478"]]);if(isL)fR(g,sx,sy,4,T,"#251f2a");if(isR)fR(g,sx+T-4,sy,4,T,"#251f2a");return true;}
if(rr===1&&h>=5){if(!S(g,pick(K.bfl,r,c,21),sx,sy,T,T))fR(g,sx,sy,T,T,"#3d3642");fRs(g,sx,sy,[[0,0,T,T,"rgba(28,22,34,0.34)"],[0,15,T,1,"rgba(15,12,20,0.45)"],[15,0,1,T,"rgba(15,12,20,0.40)"]]);if(isL)fR(g,sx,sy,5,T,"#2a2330");if(isR)fR(g,sx+T-5,sy,5,T,"#2a2330");return true;}
if(rr===h-3){if(!S(g,pick(K.wrim,r,c,27),sx,sy,T,T))fR(g,sx,sy,T,T,"#3a3340");fRs(g,sx,sy,[[0,T-10,T,10,"#241e29"],[2,T-13,11,9,"#544a5c"],[19,T-13,11,9,"#544a5c"],[2,T-13,11,2,"#7e7388"],[19,T-13,11,2,"#7e7388"]]);return true;}
if(rr===h-2){if(!S(g,pick(K.wfac,r,c,33),sx,sy,T,T))fR(g,sx,sy,T,T,"#322b37");fR(g,sx,sy,T,4,"rgba(10,6,14,0.45)");if(isL)fR(g,sx,sy,6,T,"#251e2b");if(isR)fR(g,sx+T-6,sy,6,T,"#251e2b");if(c===b.x0+2||c===b.x1-2)fRs(g,sx,sy,[[13,7,6,18,"#17111a"],[15,9,2,14,rgba("251,146,60",0.65+0.25*osc(t,5.2,c))]]);return true;}
if(!S(g,pick(K.wft,r,c,39),sx,sy,T,T))fR(g,sx,sy,T,T,"#2a232e");S(g,pick(K.wlow,r,c,45),sx,sy,T,14);fR(g,sx,sy+T-4,T,4,"#18121c");
if(isL||isR)fRs(g,isL?sx:sx+T-7,sy,[[0,2,7,T-4,"#433a4a"],[0,2,7,2,"#6c6176"]]);return true;
}
const isZ7Pylon=(c,r,e)=>c>=e.x-1&&c<=e.x+1&&((r>=e.y0-2&&r<=e.y0-1)||(r>=e.y1+1&&r<=e.y1+2));
function drawZ7Pylon(g,sx,sy,r,c,t,e){
if(!S(g,pick(K.obs,r,c,91),sx,sy,T,T))fR(g,sx,sy,T,T,"#241b2b");fR(g,sx,sy,T,T,"rgba(18,10,24,0.34)");
S(g,r<e.y0?"v5.cave_pillar_a":"v5.cave_pillar_b",sx+4,sy+2,24,28);
const p=0.55+0.45*osc(t,3.6,r);
if(c===e.x-1||c===e.x)fRs(g,sx,sy,[[14,3,4,T-6,rgba("249,115,22",0.68*p)],[15,5,2,T-10,rgba("254,240,138",0.75*p)]]);
if((r===e.y0-1||r===e.y1+1)&&c===e.x-1)fRs(g,sx,sy,[[2,0,T-4,3,"#6d5d7a"],[2,T-3,T-4,3,"#1a1220"]]);return true;
}

/* 5. Z8 FORGE DES CENDRES — INTÉRIEUR ATELIER & REFUGE DES PROSPECTEURS (22×22) */
function drawRugTile(g,sx,sy,r,c,b){
const rx=c===b.x0?"l":(c===b.x1?"r":"m"),ry=r===b.y0?"t":(r===b.y1?"b":"m");
const k="v5.int_rug_"+ry+rx;
if(!S(g,k,sx,sy,T,T)){
fR(g,sx+1,sy+1,T-2,T-2,"#6b2727");
fR(g,sx+4,sy+4,T-8,T-8,"#853530");
if(ry==="t")fR(g,sx+1,sy+2,T-2,2,"#d97706");
if(ry==="b")fR(g,sx+1,sy+T-4,T-2,2,"#d97706");
if(rx==="l")fR(g,sx+2,sy+1,2,T-2,"#d97706");
if(rx==="r")fR(g,sx+T-4,sy+1,2,T-2,"#d97706");
}
fR(g,sx,sy,T,T,"rgba(24,12,10,0.16)");
}
function drawZ8BaseFloor(g,sx,sy,r,c,tile,L,t){
const isRefuge=c>=15||(c===14&&r>L.part.y1&&r<=10);
const isAisle=tile===T_P||((c>=9&&c<=12&&r>=8&&r<=18)||(r>=11&&r<=12&&c>=4&&c<=17));
if(isRefuge){
if(!S(g,pick(K.fwo,r,c,23),sx,sy,T,T))fR(g,sx,sy,T,T,"#563c2d");
fRs(g,sx,sy,[[0,0,T,T,"rgba(22,12,10,0.22)"],[0,15,T,1,"rgba(18,10,8,0.34)"],[0,31,T,1,"rgba(18,10,8,0.34)"]]);
}else if(isAisle){
if(!S(g,pick(K.fwo,r,c,37),sx,sy,T,T))fR(g,sx,sy,T,T,"#5e4332");
fRs(g,sx,sy,[[0,0,T,T,"rgba(28,16,12,0.26)"],[0,0,T,1,"rgba(16,10,10,0.32)"]]);
if(c===9&&r>=8)fR(g,sx,sy,2,T,"#332420");
if(c===12&&r>=8)fR(g,sx+T-2,sy,2,T,"#332420");
}else{
if(!S(g,pick(K.fst,r,c,19),sx,sy,T,T))fR(g,sx,sy,T,T,"#3b3438");
fRs(g,sx,sy,[[0,0,T,T,"rgba(18,14,20,0.34)"],[0,0,T,1,"rgba(12,9,14,0.45)"],[0,0,1,T,"rgba(12,9,14,0.40)"]]);
}
if(r===L.room.y0)fR(g,sx,sy,T,5,"rgba(10,6,12,0.38)");
if(c===L.room.x0)fR(g,sx,sy,4,T,"rgba(10,6,12,0.28)");
if(c===L.room.x1)fR(g,sx+T-4,sy,4,T,"rgba(10,6,12,0.28)");
if(r>=L.furnace.y1+1&&r<=L.furnace.y1+2&&c>=L.furnace.x0&&c<=L.furnace.x1){
const intense=r===L.furnace.y1+1?0.28:0.14;
fR(g,sx,sy,T,T,rgba("251,146,60",intense*(0.85+0.15*osc(t,6.4,c))));
if(r===L.furnace.y1+1&&(c===10||c===11))fRs(g,sx,sy,[[2,2,T-4,6,"#271b1c"],[4,3,T-8,3,rgba("249,115,22",0.55+0.25*osc(t,8.2,c))]]);
}
for(let i=0;i<L.rugs.length;i++)if(inRect(c,r,L.rugs[i]))drawRugTile(g,sx,sy,r,c,L.rugs[i]);
}
function drawZ8Ground(g,sx,sy,r,c,tile,L,t){
if(tile===TP&&r===L.exit.y&&c>=L.exit.x0&&c<=L.exit.x1){
if(!S(g,"v5.forge_stone_0",sx,sy,T,T))fR(g,sx,sy,T,T,"#3c3238");
fRs(g,sx,sy,[[0,0,T,T,"rgba(20,12,14,0.36)"],[0,0,T,4,"#6e5648"],[0,T-5,T,5,"#1b141a"]]);
drawGlow(g,sx+(c===L.exit.x0?T:0),sy+T-4,28,"251,191,36",0.26+0.08*osc(t,4.8,1));
return true;
}
if(inRect(c,r,L.room)){drawZ8BaseFloor(g,sx,sy,r,c,tile,L,t);return true;}
return false;
}
function drawZ8Furnace(g,sx,sy,r,c,t,fn){
const top=r===fn.y0,isL=c===fn.x0,isR=c===fn.x1,mid=!isL&&!isR;
if(!S(g,pick(K.fst,r,c,73),sx,sy,T,T))fR(g,sx,sy,T,T,"#352c34");
fR(g,sx,sy,T,T,"rgba(18,12,18,0.35)");
if(top){
fRs(g,sx,sy,[[0,0,T,5,"#1e171f"],[0,5,T,3,"#524652"],[0,T-4,T,4,"#271f28"]]);
if(isL)fR(g,sx,sy,5,T,"#211a24");
if(isR)fR(g,sx+T-5,sy,5,T,"#211a24");
if(mid){
fR(g,sx+3,sy+9,T-6,15,"#1a1218");
if(!S(g,K.fhr[f4(t,c+2)%K.fhr.length],sx+5,sy+11,T-10,12))fR(g,sx+5,sy+11,T-10,12,"#c2410c");
fRs(g,sx,sy,[[6,12,T-12,3,"#272028"],[6,18,T-12,2,"#272028"]]);
drawGlow(g,sx+16,sy+18,18,"251,146,60",0.28+0.12*osc(t,7.6,c));
}else fRs(g,sx,sy,[[9,10,14,14,"#2c242e"],[11,12,10,10,"#443a47"]]);
return true;
}
if(isL||isR){
fRs(g,sx,sy,[[isL?0:T-6,0,6,T,"#201922"],[isL?6:2,3,T-8,T-6,"#3d333d"],[isL?6:2,T-5,T-8,5,"#201922"]]);
S(g,isL?"v5.forge_iron_0":"v5.forge_iron_2",sx+(isL?7:3),sy+8,20,20);
fR(g,isL?sx+T-4:sx,sy+6,4,T-10,rgba("251,146,60",0.24+0.10*osc(t,8,c)));
}else{
fRs(g,sx,sy,[[0,0,T,6,"#251d24"],[2,4,T-4,T-6,"#160e12"]]);
if(!S(g,K.fhr[f4(t,c)%K.fhr.length],sx+3,sy+7,T-6,T-11))fR(g,sx+3,sy+7,T-6,T-11,"#ea580c");
drawFlame(g,sx+16,sy+24,t,1.15,c*3+1);
fRs(g,sx,sy,[[4,T-6,T-8,4,"#1c161c"],[9,10,2,16,"#2a222b"],[21,10,2,16,"#2a222b"],[2,T-3,T-4,3,"#5c4a46"]]);
drawGlow(g,sx+16,sy+22,26,"255,120,32",0.36+0.14*osc(t,8.8,c));
}
return true;
}
function drawZ8Prop(g,sx,sy,r,c,kind,t,L){
drawZ8BaseFloor(g,sx,sy,r,c,0,L,t);
drawShadow(g,sx+16,sy+25,12,5,0.38);
if(kind==="bellows"){
if(!S(g,"v5.forge_wood_4",sx+3,sy+5,26,22))fRs(g,sx,sy,[[5,8,20,16,"#5c3a27"],[7,11,16,10,"#3b2318"]]);
const pw=Math.round(osc(t,4.2,1)*2);
fRs(g,sx,sy,[[22,13,8,5,"#52525b"],[6,9+pw,16,3,"#92400e"],[6,19-pw,16,3,"#92400e"],[28,14,3,3,rgba("251,146,60",0.5+0.3*osc(t,6,1))]]);
}else if(kind==="quench_trough"){
if(!S(g,"v5.forge_quench_0",sx+3,sy+6,26,22))fRs(g,sx,sy,[[4,8,24,18,"#4b3428"],[6,10,20,12,"#1d4ed8"]]);
S(g,"v5.forge_quench_1",sx+6,sy+10,20,14);
const st=Math.round(osc(t,3.4,c)*4);
fRs(g,sx,sy,[[8,6-st,6,2,"rgba(226,232,240,0.42)"],[17,4-st,7,2,"rgba(226,232,240,0.34)"]]);
}else if(kind==="anvil"){
fRs(g,sx,sy,[[7,18,18,10,"#4a3224"],[9,20,14,6,"#362319"]]);
if(!S(g,c===5?"v5.forge_iron_4":"v5.forge_iron_5",sx+4,sy+4,24,20))fRs(g,sx,sy,[[5,9,22,6,"#52525b"],[9,15,14,6,"#3f3f46"],[2,10,5,3,"#71717a"]]);
fR(g,sx+10,sy+9,8,2,"rgba(253,186,116,0.52)");
}else if(kind==="workbench"){
const horiz=r>=14;
if(!S(g,horiz?"v5.forge_wood_2":"v5.forge_wood_3",sx+2,sy+4,28,24))fRs(g,sx,sy,[[3,6,26,20,"#69442d"],[5,8,22,12,"#7c5238"],[4,22,4,6,"#3e271b"],[24,22,4,6,"#3e271b"]]);
S(g,((r+c)&1)?"v5.forge_iron_1":"v5.forge_iron_3",sx+7,sy+5,18,15);
}else if(kind==="weapon_rack"||kind==="tool_rack"){
if(!S(g,kind==="weapon_rack"?"v5.forge_iron_0":"v5.forge_iron_2",sx+4,sy+2,24,26))fRs(g,sx,sy,[[5,4,22,22,"#4b3428"],[8,6,3,18,"#94a3b8"],[14,6,3,18,"#cbd5e1"],[20,6,3,18,"#94a3b8"]]);
fR(g,sx+4,sy+23,24,3,"#2a1d17");
}else if(kind==="ore_crate"){
if(!S(g,"v5.int_crate",sx+3,sy+9,26,18))fRs(g,sx,sy,[[4,10,24,16,"#613e28"],[6,12,20,12,"#472c1c"]]);
S(g,((r+c)&1)?"v5.int_pot_a":"v5.int_pot_b",sx+8,sy+3,15,15);
fRs(g,sx,sy,[[10,11,4,3,"#f97316"],[17,12,3,3,"#fbbf24"]]);
}else if(kind==="bunk"){
const isL=c===18,alt=(r===5);
const bk=alt?(isL?"v5.int_bunk_alt_l":"v5.int_bunk_alt_r"):(isL?"v5.int_bunk_l":"v5.int_bunk_r");
if(!S(g,bk,sx+2,sy+1,28,30))fRs(g,sx,sy,[[2,4,28,24,"#5b3a29"],[4,6,24,18,alt?"#7c2d12":"#1e3a5f"],[isL?6:18,7,8,6,"#e7e5e4"]]);
}else if(kind==="map_table"){
const isL=c===16;
if(!S(g,isL?"v5.int_table_l":"v5.int_table_r",sx+1,sy+5,30,24))fRs(g,sx,sy,[[2,7,28,20,"#6a442d"],[4,9,24,14,"#80553a"]]);
S(g,isL?"v5.int_map_a":"v5.int_map_b",sx+5,sy+7,22,16);
if(!isL)S(g,"v5.int_map_c",sx+12,sy+12,14,10);
}else if(kind==="supply_rack"){
if(!S(g,((r+c)&1)?"v5.int_shelf_a":"v5.int_shelf_b",sx+3,sy+1,26,28))fRs(g,sx,sy,[[4,3,24,26,"#573826"],[6,7,20,4,"#362116"],[6,15,20,4,"#362116"],[6,23,20,4,"#362116"]]);
if(r===13)S(g,"v5.int_pot_b",sx+9,sy+4,14,16);
}else if(kind==="brazier"){
fRs(g,sx,sy,[[6,17,20,10,"#2c242f"],[8,15,16,4,"#4a3f4e"]]);
drawBrazier(g,sx+16,sy+14,t,r*7+c,true);
}else{
if(!S(g,"v5.int_crate",sx+5,sy+10,22,16))fR(g,sx+5,sy+10,22,16,"#5c3b28");
}
return true;
}
function drawZ8Wall(g,sx,sy,r,c,t,L){
if(inRect(c,r,L.furnace))return drawZ8Furnace(g,sx,sy,r,c,t,L.furnace);
if(inRect(c,r,L.part)){
if(!S(g,r===L.part.y1?"v5.wall_foot_1":pick(K.fst,r,c,67),sx,sy,T,T))fR(g,sx,sy,T,T,"#3c323a");
fRs(g,sx,sy,[[0,0,4,T,"#221b22"],[T-4,0,4,T,"#221b22"],[4,0,T-8,3,"#5e4b45"]]);
if(r===L.part.y1){fRs(g,sx,sy,[[2,T-6,T-4,6,"#231b22"],[6,10,20,10,"#4b3428"]]);drawGlow(g,sx+16,sy+18,16,"251,191,36",0.22+0.08*osc(t,5.2,r));}
return true;
}
const pk=L.props[c+","+r];
if(pk&&inRect(c,r,L.room))return drawZ8Prop(g,sx,sy,r,c,pk,t,L);
if(r===L.room.y0-1&&c>=L.room.x0-1&&c<=L.room.x1+1){
const isFlue=c>=L.furnace.x0&&c<=L.furnace.x1,isRef=c>=15&&c<=L.room.x1;
if(!S(g,isFlue?pick(K.wfac,r,c,11):pick(K.fst,r,c,13),sx,sy,T,T))fR(g,sx,sy,T,T,isRef?"#48362e":"#362e36");
fRs(g,sx,sy,[[0,0,T,6,"#201920"],[0,6,T,2,"#5c4a46"],[0,T-4,T,4,"#1c151c"]]);
if(isRef)fR(g,sx,sy+8,T,T-12,"rgba(110,66,42,0.28)");
if(isFlue)fRs(g,sx,sy,[[0,0,T,T,"rgba(18,10,14,0.34)"],[4,6,T-8,T-10,"#2a2129"]]);
if(c===6||c===16){fRs(g,sx,sy,[[13,10,6,8,"#272028"],[14,11,4,5,"#fbbf24"]]);drawGlow(g,sx+16,sy+14,18,"251,146,60",0.24+0.08*osc(t,6,c));}
return true;
}
if(r===L.room.y1+1&&c>=L.room.x0-1&&c<=L.room.x1+1){
if(!S(g,pick(K.wtop,r,c,29),sx,sy,T,T))fR(g,sx,sy,T,T,"#261f28");
fRs(g,sx,sy,[[0,0,T,5,"#4f4350"],[0,5,T,T-5,"#1b151e"]]);
if(c===L.exit.x0-1||c===L.exit.x1+1)fRs(g,sx,sy,[[c<L.exit.x0?T-8:0,0,8,T,"#3f323b"],[c<L.exit.x0?T-7:1,3,6,3,"#fbbf24"]]);
return true;
}
if((c===L.room.x0-1||c===L.room.x1+1)&&r>=L.room.y0&&r<=L.room.y1){
if(!S(g,pick(K.wrim,r,c,31),sx,sy,T,T))fR(g,sx,sy,T,T,"#2c242e");
const isL=c===L.room.x0-1;
fRs(g,sx,sy,[[isL?T-6:0,0,6,T,"#4a3e48"],[isL?0:6,0,T-6,T,"#19131c"]]);
if(r===7||r===14)fR(g,sx+(isL?T-5:1),sy+10,4,12,"#7c4a2d");
return true;
}
fR(g,sx,sy,T,T,"#140f17");
if(r===1&&c>=L.furnace.x0&&c<=L.furnace.x1)fRs(g,sx,sy,[[2,4,T-4,T-4,"#28202a"],[4,6,T-8,T-8,"#3a2f3c"]]);
return true;
}
function drawZ8Canopy(g,sx,sy,r,c,t,L){
if(r===L.furnace.y0&&(c===L.furnace.x0+1||c===L.furnace.x1-1)){
fRs(g,sx,sy,[[3,-12,T-6,16,"#271e28"],[1,-14,T-2,4,"#4d404c"]]);
drawGlow(g,sx+16,sy-8,20,"251,146,60",0.26+0.12*osc(t,6.8,c));
for(let i=0;i<3;i++){const cyc=((t||0)*0.95+i*0.33+c*0.2)%1;fR(g,sx+10+Math.round(Math.sin(cyc*6+i)*5),Math.round(sy-4-cyc*18),2,2,rgba("254,215,170",(1-cyc)*0.85));}
return true;
}
if(r===L.part.y1&&c===L.part.x0){drawGlow(g,sx+16,sy+12,20,"251,191,36",0.18+0.06*osc(t,5,1));return true;}
return false;
}
function drawZ8Relief(g,sx,sy,r,c,tile,L,t){
if(tile===TP&&r===L.exit.y&&c>=L.exit.x0&&c<=L.exit.x1){
const isL=c===L.exit.x0;
fRs(g,sx,sy,[[isL?0:T-5,0,5,T,"#3b2b28"],[isL?5:0,T-6,T-5,6,"#271d1e"]]);
if(isL)drawChevron(g,sx+T,sy+18,"S","#fbbf24",t);
return true;
}
return false;
}

/* 6. Z7 CŒUR DU CRATÈRE — ENCEINTE BASALTIQUE, PONT OUEST, ARÈNE & AUTEL BOSS (28×28) */
const isEncWall=(c,r,e)=>inRect(c,r,e)&&(c===e.x0||c===e.x1||r===e.y0||r===e.y1)&&!(c===e.gateX&&r>=e.gateY0&&r<=e.gateY1);
function drawZ7BridgeGround(g,sx,sy,r,c,nb,L,t,s){
if(drawVolcanLava)drawVolcanLava(g,sx,sy,r,c,t,nb,"volcan_cratere",s);else fR(g,sx,sy,T,T,"#ea580c");
const isTop=r===L.bridge.y0,isGate=c===L.enc.gateX;
const dk=isGate?"v5.forge_stone_2":(c===L.bridge.x0?"v5.bridge_h_l":pick(K.bdk,r,c,41));
if(!S(g,dk,sx,sy,T,T))fR(g,sx,sy,T,T,isGate?"#342838":"#45343c");
fRs(g,sx,sy,[[0,0,T,T,"rgba(24,14,22,0.30)"],[0,isTop?0:T-4,T,4,"#241a26"],[0,isTop?4:T-6,T,2,rgba("249,115,22",0.55+0.25*osc(t,4.8,c))]]);
if(isGate){
fRs(g,sx,sy,[[0,0,4,T,"#1d1522"],[T-4,0,4,T,"#1d1522"],[12,2,8,T-4,"rgba(251,146,60,0.18)"]]);
drawGlow(g,sx+16,sy+16,22,"255,96,24",0.22+0.10*osc(t,5.2,r));
}
return true;
}
function drawZ7CeremonialPath(g,sx,sy,r,c,L,t){
const inDais=inRect(c,r,L.dais);
if(!S(g,inDais?pick(K.fst,r,c,59):pick(K.obf,r,c,53),sx,sy,T,T))fR(g,sx,sy,T,T,inDais?"#3c2d35":"#31252f");
fRs(g,sx,sy,[[0,0,T,T,inDais?"rgba(32,14,18,0.30)":"rgba(24,14,24,0.38)"],[0,0,T,1,"rgba(14,8,16,0.52)"],[0,0,1,T,"rgba(14,8,16,0.48)"]]);
const pulse=0.42+0.28*osc(t,3.8,r*0.7+c*0.5);
if(inDais){
if(r===L.dais.y0)fR(g,sx,sy+1,T,3,rgba("249,115,22",pulse));
if(r===L.dais.y1)fR(g,sx,sy+T-4,T,3,rgba("249,115,22",pulse));
if(c===L.dais.x0&&(r<13||r>14))fR(g,sx+1,sy,3,T,rgba("249,115,22",pulse));
if(c===L.dais.x1)fR(g,sx+T-4,sy,3,T,rgba("249,115,22",pulse));
const dx=c-L.altar.x,dy=r-L.altar.y,d2=dx*dx+dy*dy;
if(d2>=2&&d2<=5)fR(g,sx+10,sy+10,12,12,rgba("251,146,60",0.14*pulse));
}else if(r===13||r===14){
fR(g,sx,sy+(r===13?1:T-3),T,2,rgba("234,88,12",0.34+0.14*pulse));
}else if(c===11||c===12){
fR(g,sx+(c===11?1:T-3),sy,2,T,rgba("234,88,12",0.28+0.12*pulse));
}
return true;
}
function drawZ7AltarGround(g,sx,sy,r,c,L,t){
drawZ7CeremonialPath(g,sx,sy,r,c,L,t);
const p=osc(t,4.4,1.3);
S(g,K.mck[f4(t,2)%K.mck.length],sx+2,sy+2,T-4,T-4);
drawGlow(g,sx+16,sy+16,28,"255,82,20",0.34+0.16*p);
g.save();
g.strokeStyle=rgba("251,191,36",0.48+0.32*p);g.lineWidth=2;
g.beginPath();g.arc(sx+16,sy+16,13,0,Math.PI*2);g.stroke();
g.strokeStyle=rgba("239,68,68",0.40+0.28*p);g.lineWidth=1.5;g.setLineDash([4,3]);
g.beginPath();g.arc(sx+16,sy+16,10,0,Math.PI*2);g.stroke();
g.restore();
return true;
}
function drawZ7Ground(g,sx,sy,r,c,tile,nb,L,t,s){
if(tile===TB&&inRect(c,r,L.bridge))return drawZ7BridgeGround(g,sx,sy,r,c,nb,L,t,s);
if(tile===TP&&c===L.westGate.x&&r>=L.westGate.y0&&r<=L.westGate.y1){
if(!S(g,"v5.forge_stone_2",sx,sy,T,T))fR(g,sx,sy,T,T,"#2e2330");
const p=0.45+0.35*osc(t,4.2,r);
fRs(g,sx,sy,[[0,0,T,T,"rgba(24,12,24,0.40)"],[2,2,T-4,2,rgba("249,115,22",p)],[2,T-4,T-4,2,rgba("249,115,22",p)]]);
drawGlow(g,sx+6,sy+16,22,"255,96,24",0.22+0.10*p);
return true;
}
if(tile===TA)return drawZ7AltarGround(g,sx,sy,r,c,L,t);
if(tile===T_P&&inRect(c,r,L.enc))return drawZ7CeremonialPath(g,sx,sy,r,c,L,t);
return false;
}
function drawZ7EnclosureWall(g,sx,sy,r,c,t,e){
const isCorner=(c===e.x0||c===e.x1)&&(r===e.y0||r===e.y1);
const isGatePylon=c===e.gateX&&(r===e.gateY0-1||r===e.gateY1+1);
const isEastApse=c===e.x1&&r>=11&&r<=16;
const p=0.55+0.45*osc(t,3.8,r+c);
if(!S(g,isCorner||isGatePylon?pick(K.obs,r,c,81):pick(K.wfac,r,c,83),sx,sy,T,T))fR(g,sx,sy,T,T,"#221928");
fR(g,sx,sy,T,T,"rgba(18,10,24,0.34)");
if(r===e.y0||r===e.y1){
fRs(g,sx,sy,[[0,0,T,4,"#4f425c"],[0,T-4,T,4,"#140e19"]]);
if(((c-e.x0)%3)===0&&!isCorner)fRs(g,sx,sy,[[6,6,20,6,"#392d45"],[13,12,6,12,rgba("249,115,22",0.58*p)]]);
}else{
fRs(g,sx,sy,[[0,0,4,T,"#4a3e57"],[T-4,0,4,T,"#150f1a"]]);
}
if(isCorner){
fRs(g,sx,sy,[[2,2,T-4,T-4,"rgba(48,32,64,0.45)"],[6,6,T-12,T-12,"#2a1e36"],[11,11,10,10,rgba("249,115,22",0.70*p)]]);
drawGlow(g,sx+16,sy+16,18,"251,146,60",0.24*p);
}else if(isGatePylon){
S(g,r<e.gateY0?"v5.cave_pillar_a":"v5.cave_pillar_b",sx+4,sy+2,24,28);
fRs(g,sx,sy,[[13,3,6,T-6,rgba("249,115,22",0.72*p)],[15,5,2,T-10,rgba("254,240,138",0.82*p)]]);
drawGlow(g,sx+16,sy+16,20,"255,110,28",0.28*p);
}else if(isEastApse){
fRs(g,sx,sy,[[4,3,6,T-6,rgba("239,68,68",0.52*p)],[6,6,2,T-12,rgba("253,224,71",0.70*p)]]);
}
return true;
}
function drawZ7PropWall(g,sx,sy,r,c,kind,t,s){
drawVolcanFloor(g,sx,sy,r,c,"volcan_cratere",s);
drawShadow(g,sx+16,sy+26,12,5,0.44);
if(kind==="brazier"){
fRs(g,sx,sy,[[5,17,22,11,"#261d2c"],[7,14,18,5,"#4a3d56"],[10,20,12,4,rgba("249,115,22",0.48+0.25*osc(t,6,r+c))]]);
drawBrazier(g,sx+16,sy+13,t,r*9+c*3,true);
}else{
const k=((r+c)&1)?"v5.obsidian_crys_a":"v5.obsidian_crys_b";
if(!S(g,k,sx+5,sy-4,22,32))fRs(g,sx,sy,[[7,3,18,25,"#1f162a"],[10,1,12,24,"#352748"],[13,4,6,18,"#4c3b64"]]);
const p=0.55+0.45*osc(t,4.2,r*2+c);
fRs(g,sx,sy,[[14,6,4,16,rgba("249,115,22",0.70*p)],[15,8,2,12,rgba("254,240,138",0.85*p)],[6,24,20,4,"#191220"]]);
drawGlow(g,sx+16,sy+14,18,"249,115,22",0.24*p);
}
return true;
}
function drawZ7Wall(g,sx,sy,r,c,t,L,s){
const pk=L.props[c+","+r];
if(pk)return drawZ7PropWall(g,sx,sy,r,c,pk,t,s);
if(isEncWall(c,r,L.enc))return drawZ7EnclosureWall(g,sx,sy,r,c,t,L.enc);
if((c===L.westGate.x-1&&(r===L.westGate.y0-1||r===L.westGate.y1+1))||(c===L.westGate.x&&(r===L.westGate.y0-3||r===L.westGate.y1+3))){
if(!S(g,pick(K.obs,r,c,97),sx,sy,T,T))fR(g,sx,sy,T,T,"#271e30");
S(g,"v5.cave_pillar_a",sx+5,sy+3,22,26);
drawBrazier(g,sx+16,sy+14,t,r*5+1,false);
return true;
}
return false;
}
function drawZ7Canopy(g,sx,sy,r,c,t,L){
const e=L.enc;
if(isEncWall(c,r,e)){
const isCorner=(c===e.x0||c===e.x1)&&(r===e.y0||r===e.y1);
const isGatePylon=c===e.gateX&&(r===e.gateY0-1||r===e.gateY1+1);
const isTopBraz=(r===e.y0||r===e.y1)&&(c===11||c===15||c===19);
const isApseBraz=c===e.x1&&(r===10||r===17);
if(isCorner||isGatePylon||isTopBraz||isApseBraz){
if(isGatePylon)fRs(g,sx,sy,[[5,-10,22,12,"#261b32"],[3,-12,26,4,"#4f3d62"]]);
drawBrazier(g,sx+16,isGatePylon?sy-14:sy+4,t,r*11+c*5,isGatePylon||isCorner||isApseBraz);
return true;
}
return false;
}
if(L.props[c+","+r]==="obsidian_pillar"){
const p=0.5+0.5*osc(t,4.5,r+c);
fRs(g,sx,sy,[[12,-6,8,8,"#2b1e3b"],[14,-9,4,5,rgba("251,146,60",0.75*p)]]);
drawGlow(g,sx+16,sy-5,14,"251,146,60",0.22*p);
return true;
}
return false;
}
function drawZ7AltarRelief(g,sx,sy,r,c,t){
const p=osc(t,4.6,0.7),cx=sx+16,cy=sy+16;
drawGlow(g,cx,cy-2,36,"255,72,18",0.34+0.16*p);
drawShadow(g,cx,sy+27,15,6,0.52);
fRs(g,sx,sy,[[1,19,30,10,"#1c1324"],[3,16,26,10,"#2f223b"],[5,12,22,10,"#433152"]]);
S(g,"v5.obsid_wall_0",sx+5,sy+8,22,16);
fRs(g,sx,sy,[[4,-4,5,20,"#23182e"],[23,-4,5,20,"#23182e"],[5,-7,3,6,"#4c3a61"],[24,-7,3,6,"#4c3a61"],[5,-1,3,12,rgba("249,115,22",0.65+0.25*p)],[24,-1,3,12,rgba("249,115,22",0.65+0.25*p)]]);
if(!S(g,K.mcre[f4(t,3)],sx+9,sy+6,14,12))fR(g,sx+9,sy+6,14,12,"#ea580c");
drawFlame(g,cx,sy+12,t,1.1,5);
for(let i=0;i<5;i++){
const ang=(t||0)*1.9+i*(Math.PI*2/5),rad=11+Math.sin((t||0)*3+i)*2;
fR(g,Math.round(cx+Math.cos(ang)*rad)-1,Math.round(cy-4+Math.sin(ang)*rad*0.55)-1,2.5,2.5,rgba("254,240,138",0.6+0.35*osc(t,6,i)));
}
return true;
}
function drawZ7Relief(g,sx,sy,r,c,tile,L,t){
if(tile===TA)return drawZ7AltarRelief(g,sx,sy,r,c,t);
if(tile===TP&&c===L.westGate.x&&r>=L.westGate.y0&&r<=L.westGate.y1){
if(r===L.westGate.y0)drawChevron(g,sx+14,sy+T,"W","#fb923c",t);
return true;
}
return false;
}

/* 7. DISPATCH PUBLIC — window._WE.VOLCAN_BUILDINGS */
function drawGroundTile(g,sx,sy,r,c,tile,nb,rc,th){
const s=rc&&rc.session,t=(rc&&rc.t)||0;
if(tile===TC)return drawCampGround(g,sx,sy,r,c,th,s);
const L=getLayout(s,th);
if(th==="volcan_forge")return drawZ8Ground(g,sx,sy,r,c,tile,L,t);
if(th==="volcan_cratere")return drawZ7Ground(g,sx,sy,r,c,tile,nb,L,t,s);
if(th==="volcan_avant_poste"){if(isForgeDoor(c,r,L.forge))return drawForgeDoorGround(g,sx,sy,r,c,L.forge,t);if(inRect(c,r,L.parvis)&&tile!==TH&&tile!==TB&&tile!==TW)return drawParvisGround(g,sx,sy,r,c,L.forge,L.parvis,t);}
else if(th==="volcan_pied"&&tile===TP&&r===L.mouth.y&&c>=L.mouth.x0&&c<=L.mouth.x1){if(!S(g,pick(K.gfl,r,c,41),sx,sy,T,T))fR(g,sx,sy,T,T,"#1d151c");fR(g,sx,sy,T,10,"rgba(8,4,10,0.65)");drawGlow(g,sx+(c===L.mouth.x0?T:0),sy+8,26,"234,88,12",0.28+0.10*osc(t,4.8,1));return true;}
else if(th==="volcan_boyau"&&tile===TP&&r===L.southExit.y&&c>=L.southExit.x0&&c<=L.southExit.x1){if(!S(g,pick(K.gfl,r,c,47),sx,sy,T,T))fR(g,sx,sy,T,T,"#2a2029");drawGlow(g,sx+(c===L.southExit.x0?T:0),sy+T,26,"226,214,206",0.22+0.05*osc(t,3,2));return true;}
else if(th==="volcan_remparts"&&tile===TP&&c===L.eastGate.x&&r>=L.eastGate.y0&&r<=L.eastGate.y1){if(!S(g,"v5.forge_stone_2",sx,sy,T,T))fR(g,sx,sy,T,T,"#2b2230");const p=0.45+0.35*osc(t,4.2,r);fRs(g,sx,sy,[[0,0,T,T,"rgba(26,12,24,0.42)"],[2,2,T-4,2,rgba("249,115,22",p)],[2,T-4,T-4,2,rgba("249,115,22",p)]]);drawGlow(g,sx+T-4,sy+16,24,"255,96,24",0.24+0.10*p);return true;}
return false;
}
function drawWallTile(g,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
const L=getLayout(s,th);
if(th==="volcan_forge")return drawZ8Wall(g,sx,sy,r,c,t,L);
if(th==="volcan_cratere")return drawZ7Wall(g,sx,sy,r,c,t,L,s);
if(th==="volcan_avant_poste"){if(inRect(c,r,L.forge)&&!isForgeDoor(c,r,L.forge))return drawForgeWall(g,sx,sy,r,c,t,L.forge);if(inRect(c,r,L.parvis))return drawParvisProp(g,sx,sy,r,c,t,L.forge,L.parvis);}
else if(th==="volcan_pied"&&inRect(c,r,L.cliffRect))return drawZ0Wall(g,sx,sy,r,c,t,L.cliffRect,L.mouth);
else if(th==="volcan_boyau")return drawZ2Wall(g,sx,sy,r,c,t,nW,sW,wW,eW,L.southExit,s);
else if(th==="volcan_remparts"){
for(let i=0;i<L.bastions.length;i++)if(inRect(c,r,L.bastions[i]))return drawBastionWall(g,sx,sy,r,c,t,L.bastions[i]);
if(isZ7Pylon(c,r,L.eastGate))return drawZ7Pylon(g,sx,sy,r,c,t,L.eastGate);
if(c===L.westGate.x&&(r===L.westGate.y0-1||r===L.westGate.y1+1)){if(!S(g,pick(K.wfac,r,c,97),sx,sy,T,T))fR(g,sx,sy,T,T,"#332c38");S(g,"v5.cave_pillar_a",sx+6,sy+4,20,24);drawBrazier(g,sx+16,sy+14,t,r*3,false);return true;}
}
return false;
}
function drawWallCanopy(g,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
const L=getLayout(s,th);
if(th==="volcan_forge")return drawZ8Canopy(g,sx,sy,r,c,t,L);
if(th==="volcan_cratere")return drawZ7Canopy(g,sx,sy,r,c,t,L);
if(th==="volcan_avant_poste"&&inRect(c,r,L.forge)&&!isForgeDoor(c,r,L.forge))return drawForgeCanopy(g,sx,sy,r,c,t,L.forge);
if(th==="volcan_pied"&&inRect(c,r,L.cliffRect))return drawZ0Canopy(g,sx,sy,r,c,t,L.cliffRect,L.mouth);
if(th==="volcan_boyau"){if(r===L.southExit.y-1&&c===L.southExit.x0){drawGlow(g,sx+T,sy+T+12,34,"214,204,198",0.16+0.04*osc(t,2.6,1));return true;}if(!sW&&nW&&(tileHash(r,c,73)%3===0)){fRs(g,sx,sy,[[4,-3,10,4,"#241a26"],[18,-2,8,3,"#2b1f2d"]]);return true;}return false;}
if(th==="volcan_remparts"){
for(let i=0;i<L.bastions.length;i++){const b=L.bastions[i];if(inRect(c,r,b)){const tc=r===b.y0&&(c===b.x0||c===b.x1),fc=r===b.y1-2&&(c===b.x0||c===b.x1);if(tc||fc)drawBrazier(g,sx+16,sy+8,t,r*11+c*3,fc);return true;}}
if(isZ7Pylon(c,r,L.eastGate)){if((r===L.eastGate.y0-1||r===L.eastGate.y1+1)&&c===L.eastGate.x-1){fRs(g,sx,sy,[[5,-10,22,12,"#2a1f34"],[3,-12,26,4,"#4c3b5c"]]);drawBrazier(g,sx+16,sy-14,t,r*5+7,true);}return true;}
}
return false;
}
function drawReliefTile(g,sx,sy,r,c,tile,rc,th){
const s=rc&&rc.session,t=(rc&&rc.t)||0;
if(tile===TC)return drawCampRelief(g,sx,sy,r,c,t);
const L=getLayout(s,th);
if(th==="volcan_forge")return drawZ8Relief(g,sx,sy,r,c,tile,L,t);
if(th==="volcan_cratere")return drawZ7Relief(g,sx,sy,r,c,tile,L,t);
if(th==="volcan_avant_poste"&&tile===TP&&isForgeDoor(c,r,L.forge))return drawForgeDoorRelief(g,sx,sy,r,c,L.forge,t);
if(th==="volcan_pied"&&tile===TP&&r===L.mouth.y&&c>=L.mouth.x0&&c<=L.mouth.x1){if(c===L.mouth.x0)fR(g,sx,sy,5,T,"rgba(10,5,12,0.55)");if(c===L.mouth.x1)fR(g,sx+T-5,sy,5,T,"rgba(10,5,12,0.55)");if(c===L.mouth.x0)drawChevron(g,sx+T,sy+18,"N","#fb923c",t);return true;}
if(th==="volcan_boyau"&&tile===TP&&r===L.southExit.y&&c>=L.southExit.x0&&c<=L.southExit.x1){if(c===L.southExit.x0)drawChevron(g,sx+T,sy+16,"S","#fde68a",t);return true;}
if(th==="volcan_remparts"&&tile===TP&&c===L.eastGate.x&&r>=L.eastGate.y0&&r<=L.eastGate.y1){if(r===L.eastGate.y0)drawChevron(g,sx+18,sy+T,"E","#fb923c",t);return true;}
return false;
}
WE.VOLCAN_BUILDINGS={
VERSION:"V8.0-v75b",drawGroundTile,drawWallTile,drawWallCanopy,drawReliefTile,
_helpers:{fR,fRs,osc,f4,f3,S,pick,inRect,cellAt,hasLavaNear,rgba,drawShadow,drawGlow,drawFlame,drawBrazier,drawChevron,getLayout,getMeta,indexProps,drawRugTile}
};
})();
