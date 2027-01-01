/* BIOME 8 — SANCTUAIRE ASTRAL : Z2 BOSQUET D'AZUR (v81c — 2/6)
   Forêt bleue flottante (40×40) en 100 % vraies tuiles s8.* (fdr_enchanted_grounds_blue /
   fdr_enchanted_forest_blue / fd_dreams / fdr_castle) + arbres & braseros bleus du Dojo. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_WALL=d(WE.T_WALL,2),T_FLOOR=d(WE.T_FLOOR,0),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6);
 const T_PATH=d(WE.T_PATH,1),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,osc}=RH;
 const {fr,star4,sprT,astralBorderExit,drawExitEdgeFade}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_S=seq("cf_s_",4),K_FLW_B=seq("flw_b_",6),K_BMUSH=seq("bmush_s_",4),K_PMUSH=seq("pmush_s_",4),K_PAD_V=seq("pad_v_",4);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const P_CYAN="125,211,252",P_GOLD="253,224,71",P_VIO="196,181,253";

 /* 1. SOLS DES ÎLOTS DU BOSQUET D'AZUR */
 function drawBosquetFloor(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,2027),wv=Math.sin(r*0.26+c*0.22)+Math.cos(r*0.19-c*0.30);
  const dCamp=Math.hypot(c-20,r-20),dPort=Math.hypot(c-31,r-7),dGold=Math.hypot(c-34,r-9);
  if(dCamp<=4.5||dPort<=3.8){
   sprT(ctx,wv>0.55?"s8.marble_v_c":(h%3===0?"s8.egb_cyan_c":K_CF_S[h&3]),sx,sy,"#1a3154");
   fr(ctx,"rgba(12,28,62,0.34)",sx,sy,T,T);
   if(h%7===0)fr(ctx,"rgba(125,211,252,0.08)",sx+2,sy+2,T-4,T-4);
  }else if(dGold<=2.4){
   sprT(ctx,h%2===0?"s8.egb_gold_c":"s8.egb_teal_c",sx,sy,"#1f3c4e");
   fr(ctx,"rgba(18,32,54,0.34)",sx,sy,T,T);
   if(h%5===0)spr(ctx,"s8.egb_leaf_g",sx+4,sy+4,24,24);
  }else{
   sprT(ctx,wv>0.62?"s8.egb_cyan_c":(wv<-0.66?"s8.egb_slate_c":"s8.egb_teal_c"),sx,sy,"#143248");
   fr(ctx,"rgba(8,26,56,0.38)",sx,sy,T,T);
   if(h%9===0)spr(ctx,"s8.egb_leaf_t",sx+4,sy+4,24,24);
  }
  if(h%23===0){
   const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c*1.7);
   if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw,`rgba(186,238,255,${(0.24+0.34*tw).toFixed(2)})`);
  }
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawBosquetFloor(ctx,sx,sy,r,c,t);SA.drawAstralPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE){SA.drawAstralBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  drawBosquetFloor(ctx,sx,sy,r,c,t);
  if(tile!==T_GRASS&&isPathTile(tile))SA.drawAstralPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 2. DÉCORS, FLORE FORESTIÈRE BLEUE & BIVOUAC ASTRAL */
 const DECAL_MAP={
  trees:a=>SA.drawAstralTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  crystals:a=>SA.drawAstralCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  pillars:a=>SA.drawAstralPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  braziers:a=>SA.drawAstralBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  lanterns:a=>SA.drawAstralLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  props:a=>SA.drawAstralProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx)
 };

 function drawBosquetScatter(ctx,sx,sy,r,c,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,2053);
  if(h%13===0)sprClean(ctx,K_FLW_B[h%6],sx+7+(h%4),sy+9+((h>>2)%4),16,16);
  else if(h%23===0)sprClean(ctx,K_BMUSH[h&3],sx+7,sy+10,16,16);
  else if(h%41===0)sprClean(ctx,K_PMUSH[h&3],sx+7,sy+10,16,16);
  else if(h%11===0)spr(ctx,"s8.egb_leaf_t",sx+6,sy+8,18,18);
  else if(h%29===0&&osc(t,2.0,h)>0.42)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.8,"rgba(165,243,252,0.72)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(tile===T_CAMP){
   drawShadow(ctx,sx+16,sy+21,17,10.5,0.32);
   drawRuneCircle(ctx,sx+16,sy+18,22,P_CYAN,P_GOLD,t,c);
   sprClean(ctx,K_PAD_V[Math.floor(t*3)&3],sx,sy,T,T);
   drawGlow(ctx,sx+16,sy+18,32,"255,212,118",0.22+0.06*osc(t,3.8,c));
  }
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r)drawRuneCircle(ctx,sx+16,sy+16,rc0.r||38,rc0.style==="gold"?P_GOLD:rc0.style==="violet"?P_VIO:P_CYAN,rc0.style==="gold"?P_CYAN:P_GOLD,t,i*1.3);
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th});}
  else if(tile===T_FLOOR)drawBosquetScatter(ctx,sx,sy,r,c,idx,t);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 3. BRUME TURQUOISE BASSE & LUCIOLES AZUR SUPPLÉMENTAIRES */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  const mg=ctx.createLinearGradient(0,h*0.66,0,h);
  mg.addColorStop(0,"rgba(56,189,248,0)");
  mg.addColorStop(1,"rgba(56,189,248,0.06)");
  ctx.fillStyle=mg;ctx.fillRect(0,h*0.66,w,h*0.34);
  for(let i=0;i<5;i++){
   const sd=(i*1103515245+12345)>>>0;
   const bx=(((sd%w)+t*(i&1?6.4:-5.2)+Math.sin(t*1.6+i*2.1)*16-cx*0.42)%w+w)%w;
   const by=((((sd>>>8)%h)+Math.cos(t*1.5+i*1.9)*14+Math.sin(t*0.8+i)*7-cy*0.42)%h+h)%h;
   const fl=Math.abs(Math.sin(t*8.4+i*1.9)),ww=1.4+fl*2.3;
   drawGlow(ctx,bx,by,10,P_CYAN,0.22+0.10*fl);
   ctx.fillStyle=i===2?"#a5f3fc":"#7dd3fc";
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.5,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.5,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fff",bx-0.6,by-0.8,1.2,1.6);
  }
 }

 const api={VERSION:"V8.0-v81c",drawGroundTile,drawGroundDecal,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_bosquet",api);
 WE.SANCTUAIRE_BOSQUET=api;
})();
