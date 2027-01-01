/* BIOME 8 — SANCTUAIRE ASTRAL : Z3 DEGRÉS CÉLESTES (v81d — 3/6)
   Terrasses flottantes (40×40) autour de l'îlot du gardien en 100 % vraies tuiles s8.*
   (fd_dreams / fdr_castle / fd_castle / fdr_enchanted_grounds_blue / fdr_enchanted_forest_blue).
   Escaliers 9-slice dorés (N) & azur (S), ponts or/cristal sans rambarde en travers. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,tileHash,drawGlow,drawRuneCircle,getLmIndex,getCell,isPath,isWalk,osc}=RH;
 const {fr,el,star4,boxAt,sprT,astralBorderExit,drawExitEdgeFade}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_W=seq("cf_w_",4),K_CF_S=seq("cf_s_",4),K_GOLD_F=seq("gold_floor_",3);
 const K_STAR_R=seq("star_r_",4),K_STAR_V=seq("star_v_",4),K_FLW_B=seq("flw_b_",6);
 const K_CREST_W=seq("crest_w_",5),K_CREST_S=seq("crest_s_",5),K_PAD_R=seq("pad_r_",4);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isGuardianIsle=(r,c)=>r>=14&&r<=26&&c>=14&&c<=26;
 const isSolarTerrace=r=>r<=12;
 const isWestWing=(r,c)=>c<=11&&r>=13&&r<=27;
 const isEastWing=(r,c)=>c>=29&&r>=13&&r<=27;
 const isWarmDecor=(r,c)=>isSolarTerrace(r)||isGuardianIsle(r,c);
 const P_CYAN="125,211,252",P_GOLD="253,224,71",P_VIO="196,181,253";

 /* 1. SOLS MULTI-TERRASSES EN VRAIES TUILES */
 function drawDegresFloor(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,3037),wv=Math.sin(r*0.26+c*0.22)+Math.cos(r*0.21-c*0.28);
  if(isSolarTerrace(r)){
   const k=h%11===0?K_STAR_R[h&3]:(wv>0.55?"s8.cloud_p_c":(wv<-0.62?K_GOLD_F[h%3]:K_CF_W[(h%6===0)?(1+(h&1)):0]));
   sprT(ctx,k,sx,sy,"#2e2f58");
   fr(ctx,"rgba(22,22,58,0.28)",sx,sy,T,T);
   if(h%7===0)fr(ctx,"rgba(253,224,71,0.08)",sx+2,sy+2,T-4,T-4);
   if(h%21===0){const tw=osc(t,1.8+(h%3)*0.3,r+c);if(tw>0.42)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw,`rgba(254,240,138,${(0.24+0.34*tw).toFixed(2)})`);}
   return;
  }
  if(isGuardianIsle(r,c)){
   const dist=Math.hypot(c-20,r-20);
   const k=h%9===0?K_STAR_R[h&3]:(wv>0.45?"s8.marble_r_c":K_CF_W[h&3]);
   sprT(ctx,k,sx,sy,"#2d2d56");
   fr(ctx,"rgba(20,22,56,0.28)",sx,sy,T,T);
   if(dist>=4.8&&dist<=5.6){
    fr(ctx,`rgba(253,224,71,${(0.20+0.08*osc(t,1.9,dist)).toFixed(2)})`,sx,sy,T,T);
    fr(ctx,"rgba(125,211,252,0.18)",sx,sy,T,1);
   }
   if(h%19===0){const tw=osc(t,2.0,r*1.3+c*0.9);if(tw>0.44)star4(ctx,sx+11+(h%10),sy+11+((h>>3)%10),1.5+tw,`rgba(253,230,138,${(0.22+0.32*tw).toFixed(2)})`);}
   return;
  }
  if(isWestWing(r,c)){
   sprT(ctx,h%10===0?K_STAR_V[h&3]:(wv>0.50?"s8.marble_v_c":K_CF_S[h&3]),sx,sy,"#222652");
   fr(ctx,"rgba(28,18,68,0.36)",sx,sy,T,T);
   if(h%9===0)fr(ctx,"rgba(196,181,253,0.08)",sx+3,sy+3,T-6,T-6);
   if(h%23===0){const tw=osc(t,1.9,r+c*1.4);if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(216,198,255,${(0.24+0.32*tw).toFixed(2)})`);}
   return;
  }
  if(isEastWing(r,c)){
   sprT(ctx,wv>0.45?"s8.egb_gold_c":(wv<-0.55?"s8.egb_cyan_c":"s8.egb_teal_c"),sx,sy,"#1c3b4c");
   fr(ctx,"rgba(14,34,56,0.34)",sx,sy,T,T);
   if(h%7===0)spr(ctx,"s8.egb_leaf_g",sx+4,sy+4,24,24);
   if(h%23===0){const tw=osc(t,2.0,r*0.9+c);if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(254,240,138,${(0.22+0.30*tw).toFixed(2)})`);}
   return;
  }
  // Terrasse basse Sud (azur & transition île 1)
  const k=wv>0.72?"s8.egb_cyan_c":(wv<-0.62?"s8.marble_v_c":K_CF_S[(h%6===0)?(1+(h&1)):0]);
  sprT(ctx,k,sx,sy,"#1a2b52");
  fr(ctx,"rgba(14,26,62,0.34)",sx,sy,T,T);
  if(h%25===0){const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c);if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(186,238,255,${(0.22+0.32*tw).toFixed(2)})`);}
 }

 /* 2. GRANDS ESCALIERS 9-SLICE (DORÉS N / AZUR S) & CHEMINS */
 function drawDegresStair(ctx,sx,sy,r,c,box,t){
  const lx=c-box.x0,ly=r-box.y0,wC=box.x1-box.x0,hR=box.y1-box.y0;
  const gold=box.y0<20;
  const sN=ly===0,sS=ly===hR,sW=lx===0,sE=lx===wC;
  const suf=sN&&sW?"tl":sN&&sE?"tr":sS&&sW?"bl":sS&&sE?"br":sN?"t":sS?"b":sW?"l":sE?"r":"c";
  drawDegresFloor(ctx,sx,sy,r,c,t);
  if(!sprClean(ctx,(gold?"s8.dstair_w_":"s8.dstair_v_")+suf,sx,sy,T,T)&&!spr(ctx,gold?"s8.stair_w":"s8.stair_s",sx,sy,T,T)){
   fr(ctx,gold?"#464e82":"#3b598a",sx,sy,T,T);
  }
  fr(ctx,gold?"rgba(253,224,71,0.10)":"rgba(125,211,252,0.12)",sx,sy,T,T);
  if(sN){
   const p=osc(t,2.2,c*0.6);
   fr(ctx,`rgba(${gold?P_GOLD:P_CYAN},${(0.42+0.18*p).toFixed(2)})`,sx,sy,T,2);
   fr(ctx,gold?"rgba(255,248,200,0.45)":"rgba(224,242,254,0.42)",sx,sy+2,T,1);
  }
  if(sS)fr(ctx,"rgba(8,12,32,0.38)",sx,sy+T-3,T,3);
  return true;
 }

 function drawDegresPath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawDegresStair(ctx,sx,sy,r,c,st,t);
  const gold=r<=25&&c>=12&&c<=28;
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1),h=tileHash(r,c,3089);
  const k=gold?(h%9===0?K_STAR_R[h&3]:(h%4===0?"s8.cloud_p_c":"s8.marble_r_c")):(h%11===0?K_STAR_V[h&3]:(h%4===0?"s8.cloud_b_c":"s8.marble_v_c"));
  sprT(ctx,k,sx,sy,gold?"#3d3b6a":"#2d4978");
  fr(ctx,gold?"rgba(28,22,58,0.28)":"rgba(16,30,68,0.30)",sx,sy,T,T);
  const trim=gold?"rgba(253,224,71,0.62)":"rgba(125,211,252,0.54)",hi=gold?"rgba(255,246,196,0.66)":"rgba(224,242,254,0.56)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  if(h%10===0)el(ctx,`rgba(${gold?P_GOLD:"148,224,255"},${(0.22+0.12*osc(t,2,r+c)).toFixed(2)})`,sx+16,sy+16,2.5,2.5);
  void nb;void th;return true;
 }

 /* 3. PONTS DE CRISTAL & OR (ZÉRO RAMBARDE EN TRAVERS) */
 function drawDegresBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const isH=(!nB&&!sB)?true:(!wB&&!eB)?false:((wB||eB)&&!(nB&&sB));
  const gold=r<=24&&c>=11&&c<=29;
  const gl=`rgba(${gold?P_GOLD:P_CYAN},${(0.18+0.09*osc(t,2.2,r*0.5+c*0.5)).toFixed(2)})`;
  const rH=gold?"s8.rail_wh":"s8.rail_vh",rV=gold?"s8.rail_wv":"s8.rail_vv",rCol=gold?"#f5d378":"#7dd3fc";
  if(isH){
   const pk=gold?(!wB?"s8.fc_w_cbridge_l":!eB?"s8.fc_w_cbridge_r":"s8.fc_w_cbridge_d"):(!wB?"s8.fc_s_cbridge_l":!eB?"s8.fc_s_cbridge_r":"s8.fc_s_cbridge_d");
   sprT(ctx,pk,sx,sy,gold?"#473c68":"#2c4c7e");
   fr(ctx,gold?"rgba(253,224,71,0.18)":"rgba(125,211,252,0.22)",sx,sy,T,T);fr(ctx,gl,sx,sy+11,T,10);
   if(!nB&&!nW&&!sprClean(ctx,rH,sx,sy-2,T,10))fr(ctx,rCol,sx,sy,T,3);
   if(!sB&&!sW&&!sprClean(ctx,rH,sx,sy+T-9,T,10))fr(ctx,rCol,sx,sy+T-3,T,3);
  }else{
   sprT(ctx,gold?"s8.cbridge_w":"s8.cbridge_s",sx,sy,gold?"#473c68":"#2c4c7e");
   fr(ctx,gold?"rgba(253,224,71,0.18)":"rgba(125,211,252,0.22)",sx,sy,T,T);fr(ctx,gl,sx+11,sy,10,T);
   if(!wB&&!wW&&!sprClean(ctx,rV,sx-2,sy,10,T))fr(ctx,rCol,sx,sy,3,T);
   if(!eB&&!eW&&!sprClean(ctx,rV,sx+T-9,sy,10,T))fr(ctx,rCol,sx+T-3,sy,3,T);
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawDegresFloor(ctx,sx,sy,r,c,t);drawDegresPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE)return drawDegresBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawDegresFloor(ctx,sx,sy,r,c,t);
  if(tile!==T_GRASS&&isPathTile(tile))drawDegresPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. DÉCORS OR / AZUR & SCATTER MULTI-TERRASSES */
 const DECAL_MAP={
  trees:a=>SA.drawAstralTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  pillars:a=>SA.drawAstralPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isWarmDecor(a.r,a.c)?Object.assign({},a.it,{style:"gold"}):a.it,a.th),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isWarmDecor(a.r,a.c)?Object.assign({},a.it,{style:"gold"}):a.it,a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isWarmDecor(a.r,a.c)?Object.assign({},a.it,{kind:"solar"}):a.it,a.th),
  crystals:a=>SA.drawAstralCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  braziers:a=>SA.drawAstralBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isWarmDecor(a.r,a.c)?Object.assign({},a.it,{style:"warm"}):a.it,a.th),
  lanterns:a=>SA.drawAstralLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isWarmDecor(a.r,a.c)?Object.assign({},a.it,{style:"gold"}):a.it,a.th),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  props:a=>SA.drawAstralProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx)
 };

 function drawDegresScatter(ctx,sx,sy,r,c,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,3121);
  if(isEastWing(r,c)){
   if(h%11===0)spr(ctx,"s8.egb_leaf_g",sx+6,sy+8,18,18);
   else if(h%23===0)sprClean(ctx,K_FLW_B[h%6],sx+7,sy+9,16,16);
   return;
  }
  if(isSolarTerrace(r)||isGuardianIsle(r,c)){
   if(h%29===0)spr(ctx,K_CREST_W[h%5],sx+8,sy+8,16,16);
   else if(h%23===0&&osc(t,1.9,h)>0.42)star4(ctx,sx+11+(h%10),sy+11+((h>>2)%10),1.8,"rgba(254,240,138,0.72)");
   return;
  }
  if(h%19===0)sprClean(ctx,K_FLW_B[h%6],sx+7,sy+9,16,16);
  else if(h%37===0)spr(ctx,K_CREST_S[h%5],sx+8,sy+8,16,16);
  else if(h%29===0&&osc(t,2.0,h)>0.44)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.8,"rgba(186,238,255,0.68)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    const col=rc0.style==="gold"?P_GOLD:rc0.style==="violet"?P_VIO:P_CYAN;
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||52,col,rc0.style==="gold"?P_CYAN:P_GOLD,t,i*1.3);
    if(c===20&&r===20){
     sprClean(ctx,K_PAD_R[Math.floor(t*3)&3],sx-2,sy-2,T+4,T+4);
     drawGlow(ctx,sx+16,sy+16,38,P_GOLD,0.22+0.08*osc(t,2.2,0));
    }
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th});}
  else if(tile===T_FLOOR)drawDegresScatter(ctx,sx,sy,r,c,idx,t);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 5. HALO SOLAIRE SOMMITAL & POUSSIÈRES OR-AZUR */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  drawGlow(ctx,w*0.5,h*0.04,w*0.46,P_GOLD,0.09+0.04*osc(t,1.2,0.5));
  for(let i=0;i<4;i++){
   const sd=(i*1664525+1013904223)>>>0;
   const x=(((sd%w)+t*(i&1?2.8:-2.2)-cx*0.22)%w+w)%w;
   const y=((((sd>>>9)%h)+t*(-6.2-(i%2)*2.0)-cy*0.22)%h+h)%h;
   const tw=osc(t,1.7+i*0.3,i*1.9);
   if(tw<0.28)continue;
   const col=i&1?`rgba(186,238,255,${(0.32+0.42*tw).toFixed(2)})`:`rgba(254,240,138,${(0.36+0.44*tw).toFixed(2)})`;
   star4(ctx,x,y,1.9+tw*1.4,col);
  }
 }

 const api={VERSION:"V8.0-v81d",drawGroundTile,drawGroundDecal,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_degres",api);
 WE.SANCTUAIRE_DEGRES=api;
})();
