/* BIOME 8 — SANCTUAIRE ASTRAL : Z4 VOÛTES ASTRALES (v81d — 3/6)
   Temple des Rêves flottant (36×36) en 100 % vraies tuiles s8.* (fd_dreams / fdr_castle /
   fd_castle / fdr_enchanted_forest_blue / fdr_enchanted_grounds_blue / fdr_caves).
   Dallages indigo-violet, ponts de cristal violets, feux oniriques & ambiance lavande. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isPath,isWalk,osc}=RH;
 const {fr,el,star4,sprT,astralBorderExit,drawExitEdgeFade}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_S=seq("cf_s_",4),K_STAR_V=seq("star_v_",4),K_FLW_P=seq("flw_p_",6),K_PMUSH=seq("pmush_s_",4);
 const K_CRYST=seq("cryst_",8),K_CBRAZ_S=seq("cbraz_s_",8),K_PAD_V=seq("pad_v_",4);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const P_CYAN="125,211,252",P_GOLD="253,224,71",P_VIO="196,181,253";

 /* 1. SOLS ONIRIQUES INDIGO & VIOLET */
 function drawVoutesFloor(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,4049),wv=Math.sin(r*0.28+c*0.24)+Math.cos(r*0.20-c*0.30);
  const dNef=Math.hypot(c-18,r-18),dPort=Math.hypot(c-29,r-26);
  if(dNef<=8.5){
   const k=h%8===0?K_STAR_V[h&3]:(wv>0.38?"s8.marble_v_c":K_CF_S[h&3]);
   sprT(ctx,k,sx,sy,"#232550");
   fr(ctx,"rgba(28,18,68,0.36)",sx,sy,T,T);
   if(dNef>=7.1&&dNef<=8.1)fr(ctx,"rgba(196,181,253,0.12)",sx,sy,T,T);
   if(h%13===0){
    const tw=osc(t,1.8+(h%3)*0.3,r*1.2+c);
    if(tw>0.38)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(216,198,255,${(0.24+0.34*tw).toFixed(2)})`);
   }
   return;
  }
  if(dPort<=4.8){
   const k=h%7===0?K_STAR_V[h&3]:(wv>0.48?"s8.cloud_b_c":"s8.marble_v_c");
   sprT(ctx,k,sx,sy,"#242a58");
   fr(ctx,"rgba(24,20,72,0.32)",sx,sy,T,T);
   if(h%9===0)fr(ctx,"rgba(125,211,252,0.10)",sx+2,sy+2,T-4,T-4);
   if(h%15===0){
    const tw=osc(t,2.1,r+c*1.5);
    if(tw>0.40)star4(ctx,sx+10+(h%12),sy+10+((h>>4)%12),1.6+tw,`rgba(186,238,255,${(0.24+0.34*tw).toFixed(2)})`);
   }
   return;
  }
  const k=wv>0.65?"s8.marble_v_c":(wv<-0.65?"s8.egb_slate_c":K_CF_S[(h%6===0)?(1+(h&1)):0]);
  sprT(ctx,k,sx,sy,"#20224a");
  fr(ctx,"rgba(24,16,62,0.40)",sx,sy,T,T);
  if(h%17===0){
   const tw=osc(t,1.7+(h%3)*0.3,r*1.5+c*0.8);
   if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(210,196,255,${(0.22+0.32*tw).toFixed(2)})`);
  }
 }

 /* 2. CHEMINS & PONTS DE CRISTAL VIOLETS (ZÉRO RAMBARDE EN TRAVERS) */
 function drawVoutesPath(ctx,sx,sy,r,c,nb,th,s,t){
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1),h=tileHash(r,c,4093);
  const k=h%9===0?K_STAR_V[h&3]:(h%4===0?"s8.cloud_b_c":"s8.marble_v_c");
  sprT(ctx,k,sx,sy,"#32356a");
  fr(ctx,"rgba(34,20,76,0.30)",sx,sy,T,T);
  const trim="rgba(196,181,253,0.62)",hi="rgba(233,213,255,0.56)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  if(h%10===0)el(ctx,`rgba(${P_VIO},${(0.22+0.12*osc(t,2.0,r+c)).toFixed(2)})`,sx+16,sy+16,2.5,2.5);
  void nb;void th;return true;
 }

 function drawVoutesBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const isH=(!nB&&!sB)?true:(!wB&&!eB)?false:((wB||eB)&&!(nB&&sB));
  const gl=`rgba(196,181,253,${(0.20+0.10*osc(t,2.2,r*0.5+c*0.5)).toFixed(2)})`;
  if(isH){
   sprT(ctx,!wB?"s8.fc_s_cbridge_l":!eB?"s8.fc_s_cbridge_r":"s8.fc_s_cbridge_d",sx,sy,"#2e2f6a");
   fr(ctx,"rgba(167,139,250,0.28)",sx,sy,T,T);fr(ctx,gl,sx,sy+11,T,10);
   if(!nB&&!nW&&!sprClean(ctx,"s8.rail_vh",sx,sy-2,T,10))fr(ctx,"#c4b5fd",sx,sy,T,3);
   if(!sB&&!sW&&!sprClean(ctx,"s8.rail_vh",sx,sy+T-9,T,10))fr(ctx,"#c4b5fd",sx,sy+T-3,T,3);
  }else{
   sprT(ctx,"s8.cbridge_s",sx,sy,"#2e2f6a");
   fr(ctx,"rgba(167,139,250,0.28)",sx,sy,T,T);fr(ctx,gl,sx+11,sy,10,T);
   if(!wB&&!wW&&!sprClean(ctx,"s8.rail_vv",sx-2,sy,10,T))fr(ctx,"#c4b5fd",sx,sy,3,T);
   if(!eB&&!eW&&!sprClean(ctx,"s8.rail_vv",sx+T-9,sy,10,T))fr(ctx,"#c4b5fd",sx+T-3,sy,3,T);
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawVoutesFloor(ctx,sx,sy,r,c,t);drawVoutesPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE)return drawVoutesBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawVoutesFloor(ctx,sx,sy,r,c,t);
  if(tile!==T_GRASS&&isPathTile(tile))drawVoutesPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 3. DÉCORS ONIRIQUES VRAIES TUILES (FEUX VIOLETS, CHAMPIGNONS POURPRES, STATUES) */
 function drawDreamBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,4127),f4=Math.floor((t||0)*6+h)&3,f8=Math.floor((t||0)*6+h)&7;
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.36);
  if(!sprClean(ctx,K_CBRAZ_S[f8],sx+4,sy-12,24,42)){
   sprClean(ctx,"s8.braz_vb_"+f4,sx+6,sy+8,20,20);
  }
  sprClean(ctx,"s8.flm_vb_"+f4,sx+8,sy-6,16,16);
  drawGlow(ctx,sx+16,sy+2,32,"192,156,255",0.28+0.10*osc(t,5.0,h));
 }
 function drawDreamCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,4153),p=osc(t,2.3+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.4+h)*2.0,f4=Math.floor((t||0)*4+(h&3))&3;
  drawShadow(ctx,sx+16,sy+26,11,4.8,0.32);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-10,24,38);
  sprClean(ctx,"s8.orb_vb_"+f4,sx+8,sy-11+bob,16,16);
  drawGlow(ctx,sx+16,sy+8+bob*0.4,26,P_VIO,0.24+0.10*p);
  drawGlow(ctx,sx+16,sy-2+bob,14,P_CYAN,0.16+0.08*p);
  if(p>0.64)star4(ctx,sx+16,sy-3+bob,2.4,"#f3e8ff");
 }
 function drawDreamStatue(ctx,sx,sy,r,c,t){
  const p=osc(t,1.8,c*0.6+r),f4=Math.floor((t||0)*3.2+c)&3;
  drawShadow(ctx,sx+16,sy+28,13,5.5,0.38);
  sprClean(ctx,"s8.d_ped_v",sx+5,sy+8,22,22);
  sprClean(ctx,"s8.d_angel_v",sx+4,sy-22,24,46);
  ctx.save();ctx.strokeStyle=`rgba(196,181,253,${(0.46+0.28*p).toFixed(2)})`;
  ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(sx+16,sy-16,8,2.8,0,0,6.2832);ctx.stroke();ctx.restore();
  sprClean(ctx,"s8.orb_vb_"+f4,sx+10,sy-28+Math.sin((t||0)*2.2+c)*1.6,12,12);
  drawGlow(ctx,sx+16,sy-12,24,P_VIO,0.20+0.08*p);
 }
 function drawDreamProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,4177),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3;
  if(kd==="glow_mushroom"){
   drawShadow(ctx,sx+16,sy+26,10,4.2,0.26);
   sprClean(ctx,"s8.pmush_md_0",sx+4,sy+2,18,26);
   sprClean(ctx,K_PMUSH[h&3],sx+14,sy+11,16,16);
   drawGlow(ctx,sx+16,sy+17,20,"202,168,255",0.22+0.08*osc(t,2.2,h));
   return;
  }
  if(kd==="star_shard"){
   drawShadow(ctx,sx+16,sy+25,9,4,0.28);
   sprClean(ctx,K_CRYST[h&7],sx+7,sy+2,18,26);
   sprClean(ctx,"s8.orb_vb_"+f4,sx+10,sy-4,12,12);
   drawGlow(ctx,sx+16,sy+14,20,P_VIO,0.22+0.08*osc(t,2.5,h));
   return;
  }
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
  sprClean(ctx,"s8.d_ped_v",sx+7,sy+8,18,20);
  sprClean(ctx,"s8.orb_vb_"+f4,sx+10,sy+1,12,12);
  drawGlow(ctx,sx+16,sy+8,16,P_VIO,0.18+0.06*osc(t,2.2,h));
 }

 const DECAL_MAP={
  trees:a=>SA.drawAstralTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{kind:"purple"}),a.th),
  pillars:a=>{SA.drawAstralPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th);drawGlow(a.ctx,a.sx+16,a.sy-10,20,P_VIO,0.14+0.05*osc(a.t,1.6,a.c));},
  obelisks:a=>{SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th);drawGlow(a.ctx,a.sx+16,a.sy-10,24,P_VIO,0.16+0.06*osc(a.t,1.9,a.r));},
  statues:a=>drawDreamStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  crystals:a=>drawDreamCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawDreamBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>SA.drawAstralLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawDreamProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawVoutesScatter(ctx,sx,sy,r,c,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,4211);
  if(h%17===0)sprClean(ctx,K_FLW_P[h%6],sx+7+(h%4),sy+9+((h>>2)%4),16,16);
  else if(h%29===0)sprClean(ctx,K_PMUSH[h&3],sx+7,sy+10,16,16);
  else if(h%23===0&&osc(t,2.0,h)>0.44)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.8,h&1?"rgba(216,198,255,0.74)":"rgba(186,238,255,0.68)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||48,P_VIO,P_GOLD,t,i*1.3);
    if(c===18&&r===18){
     sprClean(ctx,K_PAD_V[Math.floor(t*3)&3],sx-2,sy-2,T+4,T+4);
     drawGlow(ctx,sx+16,sy+16,38,P_VIO,0.22+0.08*osc(t,2.1,0));
    }
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th});}
  else if(tile===T_FLOOR)drawVoutesScatter(ctx,sx,sy,r,c,idx,t);
  return true;
 }

 /* 4. HAUTES HERBES ONIRIQUES (LAISSE T_PASSAGE À SA.drawReliefTile) */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void rc;void th;
  if(tile!==T_GRASS)return false;
  const t=(rc&&rc.t)||0,pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?6.0:2.6),h=tileHash(r,c,4241),wind=Math.sin((t||0)*1.7+c*0.7+r*0.5)*1.6;
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<5;i++){
   const bx=sx+6+i*4.8+((h+i*7)%3)-1,by=sy+23+((i+h)&1)*2.5,lean=(i-2)*1.9+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=6.5+((h+i*3)%4)*1.3;
   ctx.strokeStyle=i%3===0?"#5b58a8":i%3===1?"#c4b5fd":"#f3e8ff";ctx.lineWidth=i===1||i===3?1.9:1.4;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.35,by-th2*0.55,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%4===0)el(ctx,"rgba(233,213,255,0.82)",sx+11+(h%10),sy+19+((h>>3)%4),1.8,1.8);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 5. AMBIANCE RÊVE VIOLET-LAVANDE (REMPLACE SA.drawAtmosphere) */
 function drawAtmosphere(rc,th){
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0,idx=getLmIndex(rc.session,th);
  ctx.save();
  fr(ctx,"rgba(28,16,72,0.16)",0,0,w,h);
  drawGlow(ctx,w*0.5,h*0.08,w*0.52,P_VIO,0.10+0.04*osc(t,1.0,0));
  drawGlow(ctx,w*0.20,h*0.84,w*0.40,P_CYAN,0.06+0.03*osc(t,1.2,1.1));
  for(let bi=0;bi<3;bi++){
   const x0=((((bi*176+Math.sin(t*0.22+bi*2.1)*24)-cx*0.14)%(w+160)+w+160)%(w+160))-80,rw=44+bi*14,ba=0.09*(0.7+0.3*osc(t,0.82+bi*0.2,bi*1.3));
   const g=ctx.createLinearGradient(x0,0,x0+68,h*0.88);
   g.addColorStop(0,`rgba(196,181,253,${ba.toFixed(3)})`);g.addColorStop(0.55,`rgba(253,230,138,${(ba*0.36).toFixed(3)})`);g.addColorStop(1,"rgba(196,181,253,0)");
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x0+rw,0);ctx.lineTo(x0+rw+84,h);ctx.lineTo(x0+64,h);ctx.closePath();ctx.fill();
  }
  if(idx&&idx.lights.length)for(let i=0;i<idx.lights.length;i++){
   const L=idx.lights[i],lx=L.x*T+16-cx,ly=L.y*T+12-cy;
   if(lx>=-L.rad*1.5&&lx<=w+L.rad*1.5&&ly>=-L.rad*1.5&&ly<=h+L.rad*1.5)drawGlow(ctx,lx,ly,L.rad,L.rgb,L.a*(0.78+0.22*osc(t,L.spd,L.ph)));
  }
  for(let i=0;i<26;i++){
   const sd=(i*1597334677)>>>0,tw=osc(t,1.15+(i%5)*0.30,sd&63);if(tw<0.28)continue;
   const x=(((sd%w)+t*(i&1?3.0:-2.3)-cx*0.25)%w+w)%w,y=((((sd>>>10)%h)+t*(-4.2-(i%3)*1.6)-cy*0.25)%h+h)%h;
   const col=i%3===0?`rgba(186,230,253,${Math.min(0.76,(tw-0.28)*0.90).toFixed(2)})`:`rgba(216,198,255,${Math.min(0.78,(tw-0.28)*0.92).toFixed(2)})`;
   if(i%6===0&&tw>0.70)star4(ctx,x,y,2.2,col);else fr(ctx,col,x,y,i%4===0?2:1.4,i%4===0?2:1.4);
  }
  for(let si=0;si<7;si++){
   const sd=(si*9301+49297)>>>0,tw=osc(t,1.6+(si%3)*0.5,sd&31);if(tw<0.55)continue;
   const sxp=(((sd%w)-cx*0.35)%w+w)%w,syp=((((sd>>>8)%h)-cy*0.35)%h+h)%h;
   star4(ctx,sxp,syp,2.4+(tw-0.55)*4.2,`rgba(${si&1?"216,198,255":"254,240,138"},${((tw-0.5)*1.20).toFixed(2)})`);
  }
  for(let i=0;i<4;i++){
   const sd=(i*2654435761)>>>0,bx=(((sd%w)+t*(i&1?6.8:-5.4)+Math.sin(t*1.3+i*1.8)*14-cx*0.44)%w+w)%w;
   const by=((((sd>>>9)%h)+Math.sin(t*1.8+i*2.2)*12+Math.cos(t*0.7+i)*8-cy*0.44)%h+h)%h;
   const fl=Math.abs(Math.sin(t*8.6+i*2.1)),gold=(i===0),ww=1.4+fl*2.4;
   drawGlow(ctx,bx,by,9,gold?P_GOLD:P_VIO,0.22+0.10*fl);ctx.fillStyle=gold?"#fde68a":"#c4b5fd";
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.5,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.5,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fff",bx-0.6,by-0.8,1.2,1.6);
  }
  ctx.restore();
 }

 const api={VERSION:"V8.0-v81d",replaceAtmosphere:true,drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_voutes",api);
 WE.SANCTUAIRE_VOUTES=api;
})();
