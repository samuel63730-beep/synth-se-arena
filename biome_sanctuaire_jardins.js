/* BIOME 8 — SANCTUAIRE ASTRAL : Z5 JARDINS SUSPENDUS (v81e — 4/6)
   Six îlots fleuris flottants (38×38) en 100 % vraies tuiles s8.*
   (fdr_enchanted_grounds / fdr_enchanted_grounds_blue / fdr_enchanted_forest /
   fdr_enchanted_forest_blue / fd_dreams / fdr_castle / fd_castle / fdr_caves).
   Ponts de cristal dorés sans rambarde en travers, flore dorée & turquoise,
   braseros/lanternes solaires et portails inter-îles préservés. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isPath,isWalk,osc}=RH;
 const {fr,el,star4,sprT,astralBorderExit,drawExitEdgeFade}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_W=seq("cf_w_",4),K_STAR_R=seq("star_r_",4);
 const K_FLW_B=seq("flw_b_",6),K_FLW_P=seq("flw_p_",6);
 const K_AMUSH=seq("amush_s_",4),K_CRYST=seq("cryst_",8);
 const K_CBRAZ_W=seq("cbraz_w_",8),K_PAD_R=seq("pad_r_",4);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const P_CYAN="125,211,252",P_GOLD="253,224,71";

 /* 1. SOLS DES SIX TERRASSES FLEURIES EN VRAIES TUILES */
 function drawJardinsFloor(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,5051),wv=Math.sin(r*0.26+c*0.23)+Math.cos(r*0.20-c*0.29);
  const dCore=Math.hypot(c-20,r-19),dNorth=Math.hypot(c-20,r-6),dSw=Math.hypot(c-9,r-31);
  if(dCore<=5.6||dNorth<=4.4){
   const k=h%11===0?K_STAR_R[h&3]:(wv>0.55?"s8.egb_gold_c":(wv<-0.45?"s8.eg_gold_c":K_CF_W[(h%5===0)?(1+(h&1)):0]));
   sprT(ctx,k,sx,sy,"#1c414d");
   fr(ctx,"rgba(14,32,54,0.32)",sx,sy,T,T);
   if(h%7===0)spr(ctx,h&1?"s8.egb_leaf_g":"s8.eg_leaf_g",sx+4,sy+4,24,24);
   if(h%23===0){const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c);if(tw>0.42)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw,`rgba(254,240,138,${(0.24+0.34*tw).toFixed(2)})`);}
   return;
  }
  if(dSw<=4.6){
   const k=wv>0.52?"s8.egb_cyan_c":(wv<-0.58?"s8.marble_v_c":"s8.egb_teal_c");
   sprT(ctx,k,sx,sy,"#14354a");
   fr(ctx,"rgba(10,28,56,0.36)",sx,sy,T,T);
   if(h%9===0)spr(ctx,"s8.egb_leaf_t",sx+4,sy+4,24,24);
   if(h%23===0){const tw=osc(t,2.0,r+c*1.4);if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(186,238,255,${(0.22+0.32*tw).toFixed(2)})`);}
   return;
  }
  const k=wv>0.62?"s8.eg_gold_c":(wv<-0.55?"s8.egb_teal_c":"s8.eg_emer_c");
  sprT(ctx,k,sx,sy,"#153b46");
  fr(ctx,"rgba(10,34,54,0.38)",sx,sy,T,T);
  if(h%8===0)spr(ctx,(h%16===0)?"s8.egb_leaf_g":"s8.eg_leaf_e",sx+4,sy+4,24,24);
  if(h%23===0){
   const tw=osc(t,1.8+(h%3)*0.3,r*0.9+c*1.3);
   if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,h&1?`rgba(254,240,138,${(0.22+0.32*tw).toFixed(2)})`:`rgba(186,238,255,${(0.22+0.30*tw).toFixed(2)})`);
  }
 }

 /* 2. ALLÉES SABLE DORÉ & CRÈME */
 function drawJardinsPath(ctx,sx,sy,r,c,nb,th,s,t){
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1),h=tileHash(r,c,5099);
  const k=h%11===0?K_STAR_R[h&3]:(h%5===0?"s8.marble_r_c":(h&1?"s8.eg_sand_c":"s8.egb_cream_c"));
  sprT(ctx,k,sx,sy,"#3c4060");
  fr(ctx,"rgba(22,28,54,0.28)",sx,sy,T,T);
  const trim="rgba(253,224,71,0.62)",hi="rgba(255,248,200,0.66)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  if(h%10===0)el(ctx,`rgba(${P_GOLD},${(0.22+0.12*osc(t,2.0,r+c)).toFixed(2)})`,sx+16,sy+16,2.5,2.5);
  void nb;void th;return true;
 }

 /* 3. PONTS DE CRISTAL DORÉS (ZÉRO RAMBARDE EN TRAVERS) */
 function drawJardinsBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const isH=(!nB&&!sB)?true:(!wB&&!eB)?false:((wB||eB)&&!(nB&&sB));
  const gl=`rgba(${P_GOLD},${(0.18+0.09*osc(t,2.2,r*0.5+c*0.5)).toFixed(2)})`;
  if(isH){
   sprT(ctx,!wB?"s8.fc_w_cbridge_l":!eB?"s8.fc_w_cbridge_r":"s8.fc_w_cbridge_d",sx,sy,"#473c68");
   fr(ctx,"rgba(253,224,71,0.18)",sx,sy,T,T);fr(ctx,gl,sx,sy+11,T,10);
   if(!nB&&!nW&&!sprClean(ctx,"s8.rail_wh",sx,sy-2,T,10))fr(ctx,"#f5d378",sx,sy,T,3);
   if(!sB&&!sW&&!sprClean(ctx,"s8.rail_wh",sx,sy+T-9,T,10))fr(ctx,"#f5d378",sx,sy+T-3,T,3);
  }else{
   sprT(ctx,"s8.cbridge_w",sx,sy,"#473c68");
   fr(ctx,"rgba(253,224,71,0.18)",sx,sy,T,T);fr(ctx,gl,sx+11,sy,10,T);
   if(!wB&&!wW&&!sprClean(ctx,"s8.rail_wv",sx-2,sy,10,T))fr(ctx,"#f5d378",sx,sy,3,T);
   if(!eB&&!eW&&!sprClean(ctx,"s8.rail_wv",sx+T-9,sy,10,T))fr(ctx,"#f5d378",sx+T-3,sy,3,T);
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawJardinsFloor(ctx,sx,sy,r,c,t);drawJardinsPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE)return drawJardinsBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawJardinsFloor(ctx,sx,sy,r,c,t);
  if(tile!==T_GRASS&&isPathTile(tile))drawJardinsPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. DÉCORS SOLAIRES & FLORE DORÉE EN VRAIES TUILES */
 function drawGardenBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,5147),f4=Math.floor((t||0)*6+h)&3,f8=Math.floor((t||0)*6+h)&7;
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.36);
  if(!sprClean(ctx,K_CBRAZ_W[f8],sx+4,sy-12,24,42)){
   sprClean(ctx,"s8.braz_ro_"+f4,sx+6,sy+8,20,20);
   sprClean(ctx,"s8.flm_ro_"+f4,sx+8,sy-4,16,16);
  }
  drawGlow(ctx,sx+16,sy+2,32,"255,208,108",0.28+0.10*osc(t,5.0,h));
 }
 function drawGardenCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,5171),p=osc(t,2.3+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.5+h)*2.0,f4=Math.floor((t||0)*4+(h&3))&3;
  drawShadow(ctx,sx+16,sy+26,11,4.8,0.32);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-10,24,38);
  sprClean(ctx,"s8.orb_ro_"+f4,sx+8,sy-10+bob,16,16);
  drawGlow(ctx,sx+16,sy+8+bob*0.4,24,P_GOLD,0.22+0.10*p);
  drawGlow(ctx,sx+16,sy+2+bob,14,P_CYAN,0.12+0.06*p);
  if(p>0.64)star4(ctx,sx+16,sy-2+bob,2.4,"#fffbe0");
 }
 function drawGardenLantern(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,5197),f4=Math.floor((t||0)*4+h)&3;
  drawShadow(ctx,sx+16,sy+27,9,4,0.30);
  sprClean(ctx,(c&1)?"s8.lantern_r":"s8.lantern_l",sx+1,sy-8,30,36);
  sprClean(ctx,(h&1?"s8.lantern_ws_":"s8.lantern_wt_")+f4,sx+9,sy+2,14,14);
  drawGlow(ctx,sx+16,sy+9,26,P_GOLD,0.24+0.07*osc(t,3.1,h));
 }
 function drawGardenProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,5227),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3;
  if(kd==="glow_mushroom"){
   drawShadow(ctx,sx+16,sy+26,10,4.2,0.24);
   sprClean(ctx,"s8.amush_md",sx+4,sy+2,18,26);
   sprClean(ctx,K_AMUSH[h&3],sx+14,sy+11,16,16);
   drawGlow(ctx,sx+16,sy+17,18,"255,224,132",0.20+0.08*osc(t,2.2,h));
   return;
  }
  if(kd==="celestial_sundial"){
   const ang=(t||0)*0.45+h;
   drawShadow(ctx,sx+16,sy+26,12,5,0.30);
   sprClean(ctx,"s8.d_altar_w_0",sx+2,sy+2,28,26);
   ctx.save();ctx.strokeStyle="#fff4be";ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(sx+16,sy+14);ctx.lineTo(sx+16+Math.cos(ang)*6,sy+14+Math.sin(ang)*3.5);ctx.stroke();
   ctx.restore();
   drawGlow(ctx,sx+16,sy+12,22,P_GOLD,0.18+0.06*osc(t,1.8,h));
   return;
  }
  if(kd==="star_shard"){
   drawShadow(ctx,sx+16,sy+25,9,4,0.26);
   sprClean(ctx,K_CRYST[h&7],sx+7,sy+2,18,26);
   sprClean(ctx,"s8.orb_ro_"+f4,sx+10,sy-4,12,12);
   drawGlow(ctx,sx+16,sy+15,18,P_GOLD,0.20+0.08*osc(t,2.6,h));
   return;
  }
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
  sprClean(ctx,"s8.d_ped_w",sx+7,sy+8,18,20);
  sprClean(ctx,"s8.orb_ro_"+f4,sx+10,sy+1,12,12);
  drawGlow(ctx,sx+16,sy+8,16,P_GOLD,0.18+0.06*osc(t,2.2,h));
 }

 const DECAL_MAP={
  trees:a=>SA.drawAstralTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  pillars:a=>SA.drawAstralPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{kind:"solar"}),a.th),
  crystals:a=>drawGardenCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawGardenBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>drawGardenLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawGardenProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawJardinsScatter(ctx,sx,sy,r,c,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,5261);
  if(h%13===0)sprClean(ctx,(h&1?K_FLW_B:K_FLW_P)[h%6],sx+7+(h%4),sy+9+((h>>2)%4),16,16);
  else if(h%29===0)sprClean(ctx,K_AMUSH[h&3],sx+7,sy+10,16,16);
  else if(h%17===0)spr(ctx,h&1?"s8.eg_leaf_g":"s8.egb_leaf_g",sx+6,sy+8,18,18);
  else if(h%23===0&&osc(t,2.0,h)>0.42)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.8,h&1?"rgba(254,240,138,0.74)":"rgba(186,238,255,0.68)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||44,P_GOLD,P_CYAN,t,i*1.3);
    if(c===20&&r===19){
     sprClean(ctx,K_PAD_R[Math.floor(t*3)&3],sx-2,sy-2,T+4,T+4);
     drawGlow(ctx,sx+16,sy+16,36,P_GOLD,0.22+0.08*osc(t,2.1,0));
    }
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th});}
  else if(tile===T_FLOOR)drawJardinsScatter(ctx,sx,sy,r,c,idx,t);
  return true;
 }

 /* 5. HAUTES HERBES ÉMERAUDE & OR (LAISSE T_PASSAGE À SA.drawReliefTile) */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;
  if(tile!==T_GRASS)return false;
  const t=(rc&&rc.t)||0,pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?6.0:2.6),h=tileHash(r,c,5303),wind=Math.sin((t||0)*1.8+c*0.7+r*0.5)*1.6;
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<5;i++){
   const bx=sx+6+i*4.8+((h+i*7)%3)-1,by=sy+23+((i+h)&1)*2.5,lean=(i-2)*1.9+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=6.5+((h+i*3)%4)*1.3;
   ctx.strokeStyle=i%3===0?"#1f827c":i%3===1?"#67e8f9":"#fef08a";ctx.lineWidth=i===1||i===3?1.9:1.4;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.35,by-th2*0.55,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%4===0)el(ctx,"rgba(254,240,138,0.84)",sx+11+(h%10),sy+19+((h>>3)%4),1.8,1.8);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 6. AMBIANCE COMPLÉMENTAIRE : LUEUR DORÉE, BRUME TURQUOISE & PÉTALES D'OR */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  drawGlow(ctx,w*0.5,h*0.04,w*0.48,P_GOLD,0.08+0.03*osc(t,1.2,0.4));
  const mg=ctx.createLinearGradient(0,h*0.70,0,h);
  mg.addColorStop(0,"rgba(94,234,212,0)");
  mg.addColorStop(1,"rgba(94,234,212,0.05)");
  ctx.fillStyle=mg;ctx.fillRect(0,h*0.70,w,h*0.30);
  for(let i=0;i<5;i++){
   const sd=(i*134775813+1)>>>0;
   const bx=(((sd%w)+t*(i&1?6.2:-5.0)+Math.sin(t*1.5+i*2.0)*15-cx*0.42)%w+w)%w;
   const by=((((sd>>>8)%h)+Math.cos(t*1.4+i*1.8)*12+Math.sin(t*0.8+i)*7-cy*0.42)%h+h)%h;
   const fl=Math.abs(Math.sin(t*8.2+i*2.1)),ww=1.4+fl*2.3;
   drawGlow(ctx,bx,by,10,i&1?P_CYAN:P_GOLD,0.20+0.10*fl);
   ctx.fillStyle=i&1?"#67e8f9":"#fde68a";
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.5,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.5,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fffbe0",bx-0.6,by-0.8,1.2,1.6);
  }
 }

 const api={VERSION:"V8.0-v81e",drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_jardins",api);
 WE.SANCTUAIRE_JARDINS=api;
})();
