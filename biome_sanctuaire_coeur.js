/* BIOME 8 — SANCTUAIRE ASTRAL : Z11 CŒUR D'ÉTHER — BOSS solar_eye (v81g — 6/6)
   Île sommitale cosmique (32×32) en 100 % vraies tuiles s8.*
   (fd_dreams / fd_animated_dream / fdr_castle / fd_castle / fdr_interior /
   fdr_caves / fdr_village / fd_castle_animations).
   4 pylônes flottants 3×3 en cache, autel solaire monumental centré sous solar_eye,
   chaussée royale à tapis cérémoniel, pont de cristal or-éther sans rambarde
   en travers et astrolabe céleste contre-rotatif. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,ready,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isWater,isPath,isWalk,osc}=RH;
 const {fr,el,star4,inBox,sprT,astralBorderExit,drawExitEdgeFade,drawChevron}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_W=seq("cf_w_",4),K_GOLD_F=seq("gold_floor_",3),K_STAR_R=seq("star_r_",4),K_STAR_V=seq("star_v_",4);
 const K_CREST_W=seq("crest_w_",5),K_CREST_W2=seq("crest_w2_",5);
 const K_WALL_F=seq("fc_w_wall_f",3),K_WALL_B=seq("fc_w_wall_b",3);
 const K_CRYST=seq("cryst_",8),K_CBRAZ_W=seq("cbraz_w_",8);
 const K_PAD_R=seq("pad_r_",4),K_PAD_V=seq("pad_v_",4),K_SWIRL=seq("ether_swirl_",4),K_EORB=seq("ether_orb_",4);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isBossAlive=(s,ex)=>(ex&&typeof ex.bossAlive==="boolean")?ex.bossAlive:Boolean(s&&s.bossEntity?!s.bossEntity.defeated:(!s||!("bossEntity" in s)));
 const P_GOLD="253,224,71",P_CYAN="125,211,252";
 const PYLONS=[
  {x0:2,y0:2,x1:4,y1:4},{x0:27,y0:2,x1:29,y1:4},
  {x0:2,y0:27,x1:4,y1:29},{x0:27,y0:27,x1:29,y1:29}
 ];

 /* 1. SOLS COSMIQUES DE L'ARÈNE DU BOSS EN VRAIES TUILES */
 function drawCoeurFloor(ctx,sx,sy,r,c,t){
  const dx=c-15.0,dy=r-13.0,dist=Math.hypot(dx,dy),h=tileHash(r,c,11047);
  const wv=Math.sin(r*0.28+c*0.24)+Math.cos(r*0.22-c*0.30);
  if(dist<4.3){
   const k=h%7===0?K_STAR_R[h&3]:(wv>0.40?"s8.cloud_p_c":"s8.marble_r_c");
   sprT(ctx,k,sx,sy,"#222658");
   fr(ctx,"rgba(18,16,54,0.30)",sx,sy,T,T);
   if(dist>=3.2){
    fr(ctx,`rgba(${P_GOLD},${(0.14+0.06*osc(t,1.8,dist)).toFixed(2)})`,sx,sy,T,T);
    fr(ctx,"rgba(255,244,196,0.24)",sx,sy,T,1);
   }
   return;
  }
  if(dist>=7.2&&dist<=8.6){
   const k=h%6===0?K_STAR_V[h&3]:(wv>0.40?"s8.marble_v_c":K_CF_W[h&3]);
   sprT(ctx,k,sx,sy,"#263470");
   fr(ctx,"rgba(18,22,62,0.28)",sx,sy,T,T);
   fr(ctx,`rgba(${P_GOLD},${(0.15+0.06*osc(t,2.0,dist)).toFixed(2)})`,sx,sy,T,T);
   fr(ctx,"rgba(255,244,196,0.26)",sx,sy,T,1);
   if(dist>8.0)fr(ctx,"rgba(245,211,120,0.28)",sx+2,sy+T-3,T-4,2);
   return;
  }
  const k=h%11===0?K_STAR_R[h&3]:(wv>0.55?"s8.cloud_p_c":(wv<-0.55?"s8.marble_v_c":(h&1?"s8.marble_r_c":K_CF_W[h&3])));
  sprT(ctx,k,sx,sy,"#1c1b4a");
  fr(ctx,"rgba(20,14,54,0.34)",sx,sy,T,T);
  if(h%15===0){
   const tw=osc(t,1.7+(h%3)*0.3,r+c);
   if(tw>0.38)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw*0.9,h&1?`rgba(255,232,162,${(0.28+0.36*tw).toFixed(2)})`:`rgba(186,238,255,${(0.24+0.32*tw).toFixed(2)})`);
  }
 }

 /* 2. CHAUSSÉE ROYALE & TAPIS CÉRÉMONIEL VERS L'AUTEL */
 function drawCoeurPath(ctx,sx,sy,r,c,nb,th,s,t){
  const h=tileHash(r,c,11093);
  const k=h%9===0?K_STAR_R[h&3]:(h%3===0?K_GOLD_F[h%3]:"s8.marble_r_c");
  sprT(ctx,k,sx,sy,"#3b4272");
  fr(ctx,"rgba(22,18,54,0.26)",sx,sy,T,T);
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const trim="rgba(253,224,71,0.68)",hi="rgba(255,250,210,0.70)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  if(r>=17&&r<=31){
   if(c===14){fr(ctx,"#f5d378",sx,sy,3,T);fr(ctx,"#fff4cc",sx+1,sy,1,T);}
   if(c===16){fr(ctx,"#f5d378",sx+T-3,sy,3,T);fr(ctx,"#fff4cc",sx+T-2,sy,1,T);}
   if(c===15){
    ctx.save();ctx.beginPath();ctx.rect(sx+4,sy,T-8,T);ctx.clip();
    if(!sprClean(ctx,"s8.rug_red_m",sx,sy,T,T))fr(ctx,"rgba(156,44,62,0.62)",sx+4,sy,T-8,T);
    fr(ctx,"rgba(24,14,44,0.20)",sx+4,sy,T-8,T);
    ctx.restore();
    fr(ctx,"#f5d378",sx+3,sy,2,T);fr(ctx,"#f5d378",sx+T-5,sy,2,T);
    if(r%2===0)sprClean(ctx,K_CREST_W[(r>>1)%5],sx+9,sy+9,14,14);
   }
  }
  if(h%10===0)el(ctx,`rgba(${P_GOLD},${(0.22+0.12*osc(t,2.0,r+c)).toFixed(2)})`,sx+16,sy+16,2.4,2.4);
  void nb;void th;return true;
 }

 /* 3. PONT DE CRISTAL OR-ÉTHER (ZÉRO RAMBARDE EN TRAVERS) */
 function drawCoeurBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const isH=(!nB&&!sB)?true:(!wB&&!eB)?false:((wB||eB)&&!(nB&&sB));
  const p=osc(t,2.2,r*0.5+c*0.5);
  if(isH){
   sprT(ctx,!wB?"s8.fc_w_cbridge_l":!eB?"s8.fc_w_cbridge_r":"s8.fc_w_cbridge_d",sx,sy,"#433868");
   fr(ctx,"rgba(253,224,71,0.18)",sx,sy,T,T);
   fr(ctx,`rgba(${P_GOLD},${(0.18+0.09*p).toFixed(2)})`,sx,sy+11,T,10);
   if(!nB&&!nW&&!sprClean(ctx,"s8.rail_wh",sx,sy-2,T,10))fr(ctx,"#f5d378",sx,sy,T,3);
   if(!sB&&!sW&&!sprClean(ctx,"s8.rail_wh",sx,sy+T-9,T,10))fr(ctx,"#f5d378",sx,sy+T-3,T,3);
  }else{
   sprT(ctx,"s8.cbridge_w",sx,sy,"#433868");
   fr(ctx,"rgba(253,224,71,0.16)",sx,sy,T,T);
   fr(ctx,`rgba(${P_GOLD},${(0.18+0.08*p).toFixed(2)})`,sx+11,sy,10,T);
   fr(ctx,`rgba(${P_CYAN},${(0.14+0.06*p).toFixed(2)})`,sx+14,sy,4,T);
   if(!wB&&!wW){
    if(!sprClean(ctx,"s8.rail_wv",sx-2,sy,10,T))fr(ctx,"#f5d378",sx,sy,3,T);
    if(r%2===0)el(ctx,`rgba(255,244,196,${(0.55+0.30*p).toFixed(2)})`,sx+2,sy+16,1.6,1.6);
   }
   if(!eB&&!eW){
    if(!sprClean(ctx,"s8.rail_wv",sx+T-9,sy,10,T))fr(ctx,"#f5d378",sx+T-3,sy,3,T);
    if(r%2===0)el(ctx,`rgba(255,244,196,${(0.55+0.30*p).toFixed(2)})`,sx+T-2,sy+16,1.6,1.6);
   }
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawCoeurFloor(ctx,sx,sy,r,c,t);drawCoeurPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){
   RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
   if(s&&isWater(s,r-1,c)&&isWater(s,r+1,c)&&isWater(s,r,c-1)&&isWater(s,r,c+1)){
    const h=tileHash(r,c,11149);
    if(h%7===0){
     const tw=osc(t,1.6+(h%4)*0.3,h&63);
     if(tw>0.36){
      const rx=sx+6+(h%18),ry=sy+6+((h>>4)%18);
      el(ctx,`rgba(${h%3===0?"196,181,253":h&1?"253,224,71":"165,243,252"},${(0.06+0.08*tw).toFixed(2)})`,rx,ry,6+tw*3,2.2);
      star4(ctx,rx,ry,1.6+tw*1.4,h&1?`rgba(255,240,180,${(0.30+0.42*tw).toFixed(2)})`:`rgba(216,244,255,${(0.28+0.40*tw).toFixed(2)})`);
     }
    }
   }
   return true;
  }
  if(tile===T_BRIDGE)return drawCoeurBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawCoeurFloor(ctx,sx,sy,r,c,t);
  if(tile!==T_GRASS&&isPathTile(tile))drawCoeurPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. 4 PYLÔNES FLOTTANTS 3×3 EN CACHE VRAIES TUILES */
 let _pylonCv=null;
 function getPylonCanvas(){
  if(typeof document==="undefined")return null;
  const rdy=(ready("s8.fc_w_tower")?1:0)|(ready("s8.fc_w_wall_f0")?2:0)|(ready("s8.rose_win")?4:0)|(ready("s8.pav_blue_sm")?8:0);
  const sig="v81g,"+rdy;
  if(_pylonCv&&_pylonCv.sig===sig)return _pylonCv.cv;
  const w=3*T,h=3*T,cv=document.createElement("canvas");cv.width=w;cv.height=h;
  const o=cv.getContext("2d");if(!o)return null;o.imageSmoothingEnabled=false;
  for(let gy=0;gy<3;gy++)for(let gx=0;gx<3;gx++){
   const px=gx*T,py=gy*T;
   if(gy<2)sprT(o,"s8.fc_w_roof_c",px,py,"#222a5a");
   else{sprT(o,K_WALL_F[gx%3],px,py,"#1e2654");spr(o,K_WALL_B[gx%3],px,py+16,T,16);}
   fr(o,"rgba(18,16,52,0.28)",px,py,T,T);
  }
  fr(o,"#f5d378",2,2,w-4,2);fr(o,"#fff6d2",4,2,w-8,1);
  fr(o,"#f5d378",2,h-4,w-4,2);
  sprClean(o,"s8.fc_w_tower",20,10,56,82);
  sprClean(o,"s8.pav_blue_sm",16,0,64,46);
  sprClean(o,"s8.rose_win",34,18,28,24);
  sprClean(o,"s8.win_r0",8,38,18,32);sprClean(o,"s8.win_r1",w-26,38,18,32);
  sprClean(o,"s8.crest_w_0",38,52,20,20);
  return(_pylonCv={sig,cv}).cv;
 }
 function findPylon(r,c){
  for(let i=0;i<PYLONS.length;i++)if(inBox(PYLONS[i],c,r,0))return PYLONS[i];
  return null;
 }
 function drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
  void th;
  if(s&&astralBorderExit(s,r,c))return true;
  const b=findPylon(r,c);
  if(b){
   const cv=getPylonCanvas();
   if(cv){
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cv,(c-b.x0)*T,(r-b.y0)*T,T,T,Math.round(sx),Math.round(sy),T,T);
   }else{
    sprT(ctx,r<b.y1?"s8.fc_w_roof_c":K_WALL_F[c%3],sx,sy,"#1d2658");
    if(r===b.y1)spr(ctx,K_WALL_B[c%3],sx,sy+16,T,16);
    fr(ctx,"#f5d378",sx,sy,T,2);
   }
   const f4=Math.floor((t||0)*3.8+b.x0+b.y0)&3,p=osc(t,2.1,b.x0*0.3+b.y0*0.2);
   if(c===b.x0+1&&r===b.y0){
    sprClean(ctx,"s8.orb_ro_"+f4,sx+8,sy+2+Math.sin((t||0)*2.4+b.x0)*1.8,16,16);
    drawGlow(ctx,sx+16,sy+10,24,P_GOLD,0.28+0.10*p);
   }
   if(r===b.y1&&(c===b.x0||c===b.x1)){
    sprClean(ctx,"s8.lantern_wt_"+f4,sx+9,sy+6,14,14);
    drawGlow(ctx,sx+16,sy+13,18,P_GOLD,0.22+0.08*p);
   }
   return true;
  }
  const h=tileHash(r,c,11197);
  if(sW){
   sprT(ctx,"s8.fc_w_roof_c",sx,sy,"#1c2352");
   fr(ctx,"rgba(18,16,52,0.32)",sx,sy,T,T);
  }else{
   sprT(ctx,K_WALL_F[c%3],sx,sy,"#1c2352");
   spr(ctx,K_WALL_B[c%3],sx,sy+16,T,16);
   if(c%2===0)sprClean(ctx,K_CREST_W[h%5],sx+8,sy+12,16,16);
  }
  if(!nW)fr(ctx,"#f5d378",sx,sy,T,2);
  if(!wW)fr(ctx,"#f5d378",sx,sy,2,T);
  if(!eW)fr(ctx,"#f5d378",sx+T-2,sy,2,T);
  return true;
 }

 /* 5. DÉCORS DORÉS EN VRAIES TUILES */
 function drawCoeurPillar(ctx,sx,sy,r,c,t,it,th){
  SA.drawAstralPillar(ctx,sx,sy,r,c,t,Object.assign({},it,{style:"gold"}),th);
  const f4=Math.floor((t||0)*4+c+r)&3,p=osc(t,1.8,c+r);
  sprClean(ctx,"s8.lantern_wt_"+f4,sx+10,sy-24,12,12);
  drawGlow(ctx,sx+16,sy-18,18,P_GOLD,0.24+0.08*p);
 }
 function drawCoeurObelisk(ctx,sx,sy,r,c,t,it,th){
  SA.drawAstralObelisk(ctx,sx,sy,r,c,t,Object.assign({},it,{style:"gold"}),th);
  const p=osc(t,2.1,c*0.7+r);
  star4(ctx,sx+16,sy-20,3.6+p*1.4,"#fffbe0");
  drawGlow(ctx,sx+16,sy-18,22,P_GOLD,0.26+0.10*p);
 }
 function drawCoeurBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,11251),f4=Math.floor((t||0)*6+h)&3,f8=Math.floor((t||0)*6+h)&7;
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.36);
  if(!sprClean(ctx,K_CBRAZ_W[f8],sx+4,sy-12,24,42)){
   sprClean(ctx,"s8.braz_ro_"+f4,sx+6,sy+8,20,20);
   sprClean(ctx,"s8.flm_ro_"+f4,sx+8,sy-4,16,16);
  }
  drawGlow(ctx,sx+16,sy+2,32,"255,212,112",0.30+0.10*osc(t,4.8,h));
 }
 function drawCoeurCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,11287),p=osc(t,2.3+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.5+h)*2.0,f4=Math.floor((t||0)*4+(h&3))&3;
  drawShadow(ctx,sx+16,sy+26,11,4.8,0.32);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-10,24,38);
  sprClean(ctx,"s8.orb_ro_"+f4,sx+8,sy-10+bob,16,16);
  drawGlow(ctx,sx+16,sy+8+bob*0.4,24,P_GOLD,0.24+0.10*p);
  drawGlow(ctx,sx+16,sy+2+bob,16,"196,181,253",0.14+0.06*p);
  if(p>0.64)star4(ctx,sx+16,sy-2+bob,2.4,"#fffbe0");
 }
 function drawCoeurProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,11317),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3;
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
  pillars:a=>drawCoeurPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  obelisks:a=>drawCoeurObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  braziers:a=>drawCoeurBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  crystals:a=>drawCoeurCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  props:a=>drawCoeurProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,idx=getLmIndex(s,th);
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th});}
  else if(tile===T_FLOOR&&!(idx&&idx.keepOut[c+","+r])){
   const h=tileHash(r,c,11351);
   if(h%27===0)spr(ctx,(h&1?K_CREST_W:K_CREST_W2)[h%5],sx+8,sy+8,16,16);
   else if(h%19===0&&osc(t,1.9,h)>0.42)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.8,"rgba(255,236,162,0.72)");
  }
  return true;
 }

 /* 6. AUTEL SOLAIRE DU BOSS solar_eye & SEUIL SUD */
 function drawCoeurAltar(ctx,sx,sy,t,alive){
  const cx=sx+16,cy=sy+16,p=osc(t,2.2,0.2),f4=Math.floor((t||0)*3.6)&3,cf=Math.floor((t||0)*2.8)%5;
  drawRuneCircle(ctx,cx,cy,48,alive?P_GOLD:P_CYAN,alive?P_CYAN:P_GOLD,t,0.2);
  sprClean(ctx,(alive?K_PAD_R:K_PAD_V)[f4],sx-6,sy-6,T+12,T+12);
  ctx.save();ctx.globalAlpha=alive?0.68:0.44;sprClean(ctx,K_SWIRL[f4],sx-8,sy-2,48,36);ctx.restore();
  sprClean(ctx,K_CREST_W[cf],sx+6,sy+6,20,20);
  ctx.save();
  ctx.strokeStyle=alive?`rgba(255,224,126,${(0.76+0.22*p).toFixed(2)})`:"rgba(168,216,255,0.52)";
  ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(cx,cy+1,22,13,0,0,6.2832);ctx.stroke();
  ctx.strokeStyle=alive?`rgba(165,243,252,${(0.56+0.24*p).toFixed(2)})`:"rgba(200,224,255,0.40)";
  ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(cx,cy+1,14,8.2,0,0,6.2832);ctx.stroke();
  ctx.restore();
  if(alive){
   drawGlow(ctx,cx,cy-2,48+p*6,"255,218,120",0.30+0.10*p);
  }else{
   ctx.save();ctx.globalAlpha=0.72;sprClean(ctx,K_EORB[f4],sx-2,sy-4,36,36);ctx.restore();
   drawGlow(ctx,cx,cy,28,"148,208,255",0.24+0.06*p);
  }
  return true;
 }

 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_ALTAR)return drawCoeurAltar(ctx,sx,sy,t,isBossAlive(s,ex));
  if(tile===T_PASSAGE){
   fr(ctx,"#f5d378",sx,sy+T-3,T,2);fr(ctx,"#fff6d2",sx,sy+T-3,T,1);
   if(c===15)drawChevron(ctx,sx,sy+2,"S",t,"255,244,196",0.2);
   drawGlow(ctx,sx+16,sy+16,20,P_GOLD,0.16+0.06*osc(t,2.6,c));
   return true;
  }
  return false;
 }

 const drawWallCanopy=()=>true;

 /* 7. ASTROLABE CÉLESTE CONTRE-ROTATIF & ATMOSPHÈRE ROYALE (replaceAtmosphere) */
 function drawAtmosphere(rc,th){
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,s=rc.session,t=rc.t||0,cx=rc.camX||0,cy=rc.camY||0;
  const w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352;
  const lm=s&&s.landmarks,al=lm&&(lm.bossAltar||lm.altarSpot)||{x:15,y:13};
  const alive=isBossAlive(s,null),p=osc(t,2.0,0.3),idx=getLmIndex(s,th),f4=Math.floor(t*4)&3;
  ctx.save();
  fr(ctx,"rgba(20,14,54,0.08)",0,0,w,h);
  drawGlow(ctx,w*0.5,h*0.18,w*0.48,P_GOLD,0.11+0.04*osc(t,1.3,0));
  if(idx&&idx.lights.length)for(let i=0;i<idx.lights.length;i++){
   const L=idx.lights[i],lx=L.x*T+16-cx,ly=L.y*T+12-cy;
   if(lx>=-L.rad*1.5&&lx<=w+L.rad*1.5&&ly>=-L.rad*1.5&&ly<=h+L.rad*1.5)drawGlow(ctx,lx,ly,L.rad,L.rgb,L.a*(0.78+0.22*osc(t,L.spd,L.ph)));
  }
  const ax=(al.x+0.5)*T-cx,ay=(al.y+0.5)*T-cy;
  ctx.save();ctx.translate(ax,ay);
  const rO=50,rOy=33,rI=29,rIy=19;
  ctx.strokeStyle=alive?`rgba(255,222,126,${(0.64+0.24*p).toFixed(2)})`:"rgba(176,204,238,0.44)";
  ctx.lineWidth=2.0;ctx.beginPath();ctx.ellipse(0,0,rO,rOy,0,0,6.2832);ctx.stroke();
  ctx.strokeStyle=alive?`rgba(138,208,255,${(0.56+0.24*p).toFixed(2)})`:"rgba(156,192,226,0.34)";
  ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,0,rI,rIy,0,0,6.2832);ctx.stroke();
  for(let i=0;i<12;i++){
   const a=(i/12)*6.2832+t*(alive?0.38:0.12);
   star4(ctx,Math.cos(a)*((rO+rI)*0.5),Math.sin(a)*((rOy+rIy)*0.5),i%3===0?3.1:1.9,alive?(i&1?"#9ce2ff":"#fff2b5"):"#c8dff8");
  }
  for(let i=0;i<6;i++){
   const a=(i/6)*6.2832-t*(alive?0.58:0.18);
   fr(ctx,alive?"rgba(255,232,148,0.80)":"rgba(182,212,248,0.42)",Math.cos(a)*rI-1.5,Math.sin(a)*rIy-1.5,3,3);
  }
  if(alive)for(let i=0;i<4;i++){
   const a=i*1.5708+t*1.15,ex=Math.cos(a)*44,ey=Math.sin(a)*26-10+Math.sin(t*3+i)*3;
   sprClean(ctx,"s8.orb_ro_"+((f4+i)&3),ex-8,ey-8,16,16);
   drawGlow(ctx,ex,ey,16,"255,222,126",0.30);
  }
  ctx.restore();
  for(let i=0;i<24;i++){
   const sd=(i*1597334677)>>>0,tw=osc(t,1.3+(i%5)*0.3,sd&63);
   if(tw<0.28)continue;
   const x=(((sd%w)+t*(i&1?4.2:-3.2)-cx*0.25)%w+w)%w;
   const y=((((sd>>>10)%h)-t*(4.6+(i%3)*2.0)-cy*0.25)%h+h)%h;
   const col=`rgba(${i&1?"255,236,166":"172,228,255"},${Math.min(0.82,(tw-0.26)*0.95).toFixed(2)})`;
   if(i%4===0&&tw>0.58)star4(ctx,x,y,2.2,col);else fr(ctx,col,x,y,1.6,1.6);
  }
  ctx.restore();
 }

 const api={VERSION:"V8.0-v81g",replaceAtmosphere:true,drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawWallCanopy,drawAtmosphere};
 SA.registerZone("sanctuaire_coeur",api);
 WE.SANCTUAIRE_COEUR=api;
})();
