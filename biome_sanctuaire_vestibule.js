/* BIOME 8 — SANCTUAIRE ASTRAL : Z9 VESTIBULE DES ASTRES (v81g — 6/6)
   Esplanade solaire flottante (36×36) en 100 % vraies tuiles s8.*
   (fd_dreams / fd_animated_dream / fdr_castle / fd_castle / fdr_interior /
   fdr_enchanted_grounds_blue / fdr_enchanted_forest_blue / fdr_caves / fdr_village).
   Escaliers 9-slice dorés, ponts dorés sans rambarde en travers, tapis royal
   cérémoniel et Grand Portail Solaire (r=0 strictement clippé). */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isWall,isWater,isPath,isWalk,osc}=RH;
 const {fr,el,star4,boxAt,sprT,astralBorderExit,drawExitEdgeFade,drawChevron}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_W=seq("cf_w_",4),K_CF_S=seq("cf_s_",4),K_GOLD_F=seq("gold_floor_",3);
 const K_STAR_R=seq("star_r_",4),K_STAR_V=seq("star_v_",4);
 const K_CREST_W=seq("crest_w_",5),K_CREST_W2=seq("crest_w2_",5);
 const K_FLW_P=seq("flw_p_",6),K_FLW_B=seq("flw_b_",6);
 const K_WALL_F=seq("fc_w_wall_f",3),K_WALL_B=seq("fc_w_wall_b",3),K_NICHE_R=seq("niche_r_",3);
 const K_CRYST=seq("cryst_",8),K_CBRAZ_W=seq("cbraz_w_",8),K_PAD_R=seq("pad_r_",4);
 const K_BNR_WG=seq("banner_wg_",5),K_SWIRL=seq("ether_swirl_",4);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const vWall=(s,r,c)=>isWall(s,r,c)&&!astralBorderExit(s,r,c);
 const getSolarGate=s=>(s&&s.landmarks&&s.landmarks.solarGate)||null;
 const P_GOLD="253,224,71",P_CYAN="125,211,252";

 /* 1. SOLS SOLAIRES DU VESTIBULE EN VRAIES TUILES */
 function drawVestibuleFloor(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,9043),wv=Math.sin(r*0.26+c*0.22)+Math.cos(r*0.20-c*0.28);
  const dCenter=Math.hypot(c-18,r-17);
  // Parvis du Grand Portail Solaire (Nord)
  if(r<=7&&c>=13&&c<=23){
   const k=h%8===0?K_STAR_R[h&3]:(wv>0.46?K_GOLD_F[h%3]:(wv<-0.48?"s8.marble_r_c":K_CF_W[h&3]));
   sprT(ctx,k,sx,sy,"#322f58");
   fr(ctx,"rgba(24,20,56,0.28)",sx,sy,T,T);
   if(h%6===0)fr(ctx,"rgba(253,224,71,0.09)",sx+2,sy+2,T-4,T-4);
   if(h%17===0){
    const tw=osc(t,1.9+(h%3)*0.3,r+c*1.2);
    if(tw>0.38)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.7+tw,`rgba(255,244,178,${(0.26+0.36*tw).toFixed(2)})`);
   }
   return;
  }
  // Nef solaire centrale
  if(dCenter<=7.0){
   const k=h%9===0?K_STAR_R[h&3]:(wv>0.50?"s8.cloud_p_c":(wv<-0.50?"s8.marble_r_c":K_CF_W[(h%5===0)?(1+(h&1)):0]));
   sprT(ctx,k,sx,sy,"#2e2f58");
   fr(ctx,"rgba(18,22,56,0.30)",sx,sy,T,T);
   if(dCenter>=5.2&&dCenter<=6.0){
    fr(ctx,`rgba(${P_GOLD},${(0.18+0.10*osc(t,2.0,dCenter)).toFixed(2)})`,sx,sy,T,T);
    fr(ctx,"rgba(255,250,210,0.24)",sx,sy,T,1);
   }
   if(h%19===0){
    const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c*0.9);
    if(tw>0.40)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw,`rgba(254,240,138,${(0.26+0.34*tw).toFixed(2)})`);
   }
   return;
  }
  // Reliquaires Ouest & Est
  if(c<=9||c>=27){
   const k=h%11===0?K_STAR_V[h&3]:(wv>0.46?"s8.egb_gold_c":(wv<-0.48?"s8.marble_v_c":K_CF_S[h&3]));
   sprT(ctx,k,sx,sy,"#263058");
   fr(ctx,"rgba(16,24,58,0.32)",sx,sy,T,T);
   if(h%21===0){
    const tw=osc(t,2.0,r*0.9+c*1.3);
    if(tw>0.42)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw,h&1?`rgba(254,240,138,${(0.24+0.34*tw).toFixed(2)})`:`rgba(186,238,255,${(0.24+0.34*tw).toFixed(2)})`);
   }
   return;
  }
  // Culée Sud
  const k=wv>0.52?"s8.cloud_p_c":(wv<-0.52?"s8.marble_v_c":K_CF_W[h&3]);
  sprT(ctx,k,sx,sy,"#2a2d54");
  fr(ctx,"rgba(18,22,56,0.32)",sx,sy,T,T);
  if(h%23===0){
   const tw=osc(t,1.8+(h%3)*0.3,r*1.2+c);
   if(tw>0.42)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(254,240,138,${(0.24+0.32*tw).toFixed(2)})`);
  }
 }

 /* 2. ESCALIERS 9-SLICE DORÉS & ALLÉE CÉRÉMONIELLE */
 function drawVestibuleStair(ctx,sx,sy,r,c,box,t){
  const lx=c-box.x0,ly=r-box.y0,wC=box.x1-box.x0,hR=box.y1-box.y0;
  const sN=ly===0,sS=ly===hR,sW=lx===0,sE=lx===wC;
  const suf=sN&&sW?"tl":sN&&sE?"tr":sS&&sW?"bl":sS&&sE?"br":sN?"t":sS?"b":sW?"l":sE?"r":"c";
  drawVestibuleFloor(ctx,sx,sy,r,c,t);
  if(!sprClean(ctx,"s8.dstair_w_"+suf,sx,sy,T,T)&&!spr(ctx,"s8.stair_w",sx,sy,T,T)){
   fr(ctx,"#464e82",sx,sy,T,T);
  }
  fr(ctx,"rgba(253,224,71,0.12)",sx,sy,T,T);
  if(sN){
   const p=osc(t,2.2,c*0.6);
   fr(ctx,`rgba(${P_GOLD},${(0.46+0.18*p).toFixed(2)})`,sx,sy,T,2);
   fr(ctx,"rgba(255,250,210,0.52)",sx,sy+2,T,1);
  }
  if(sS)fr(ctx,"rgba(8,12,32,0.38)",sx,sy+T-3,T,3);
  return true;
 }

 function drawVestibulePath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawVestibuleStair(ctx,sx,sy,r,c,st,t);
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1),h=tileHash(r,c,9091);
  const k=h%10===0?K_STAR_R[h&3]:(h%4===0?"s8.marble_r_c":(h%3===0?"s8.egb_cream_c":K_CF_W[h&3]));
  sprT(ctx,k,sx,sy,"#3c3a66");
  fr(ctx,"rgba(24,20,56,0.28)",sx,sy,T,T);
  const trim="rgba(253,224,71,0.66)",hi="rgba(255,250,210,0.68)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  // Tapis royal cérémoniel le long de la nef centrale
  if(c===18&&r>=7&&r<=26&&r!==17){
   ctx.save();ctx.beginPath();ctx.rect(sx+4,sy,T-8,T);ctx.clip();
   if(!sprClean(ctx,"s8.rug_red_m",sx,sy,T,T))fr(ctx,"rgba(156,44,62,0.58)",sx+4,sy,T-8,T);
   fr(ctx,"rgba(26,14,42,0.22)",sx+4,sy,T-8,T);
   ctx.restore();
   fr(ctx,"#f5d378",sx+3,sy,2,T);fr(ctx,"#f5d378",sx+T-5,sy,2,T);
   if(r%3===0)sprClean(ctx,K_CREST_W[(r/3|0)%5],sx+9,sy+9,14,14);
  }
  if(h%10===0)el(ctx,`rgba(${P_GOLD},${(0.22+0.12*osc(t,2.0,r+c)).toFixed(2)})`,sx+16,sy+16,2.5,2.5);
  void nb;void th;return true;
 }

 /* 3. PONTS DE CRISTAL DORÉS (ZÉRO RAMBARDE EN TRAVERS) */
 function drawVestibuleBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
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
   if(ex){drawVestibuleFloor(ctx,sx,sy,r,c,t);drawVestibulePath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){
   RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
   if(s&&isWater(s,r-1,c)&&isWater(s,r+1,c)&&isWater(s,r,c-1)&&isWater(s,r,c+1)){
    const h=tileHash(r,c,9137);
    if(h%8===0){
     const tw=osc(t,1.7+(h%3)*0.3,h&63);
     if(tw>0.40)star4(ctx,sx+8+(h%16),sy+8+((h>>4)%16),1.6+tw*1.2,h&1?`rgba(255,242,188,${(0.28+0.40*tw).toFixed(2)})`:`rgba(186,238,255,${(0.26+0.38*tw).toFixed(2)})`);
    }
   }
   return true;
  }
  if(tile===T_BRIDGE)return drawVestibuleBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawVestibuleFloor(ctx,sx,sy,r,c,t);
  if(tile!==T_GRASS&&isPathTile(tile))drawVestibulePath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. GRAND PORTAIL SOLAIRE EN VRAIES TUILES (STRICTEMENT CLIPPÉ SUR r=0) */
 function drawSolarGateWall(ctx,sx,sy,r,c,t,s){
  const sg=getSolarGate(s);
  if(!sg||r!==0||c<sg.x0-2||c>sg.x1+2)return false;
  const p=osc(t,2.1,c*0.4),mid=(sg.x0+sg.x1)>>1,cf=Math.floor((t||0)*3.2)%5,f5=Math.floor((t||0)*2.4+c)%5,f4=Math.floor((t||0)*4+c)&3;
  ctx.save();ctx.beginPath();ctx.rect(Math.round(sx),Math.round(sy),T,T);ctx.clip();
  fr(ctx,"#121b3d",sx,sy,T,T);
  if(c<sg.x0||c>sg.x1){
   const inner=c===sg.x0-1||c===sg.x1+1,isL=c===sg.x0-1;
   sprT(ctx,K_WALL_F[c%3],sx,sy,"#2c2e56");
   spr(ctx,K_WALL_B[c%3],sx,sy+16,T,16);
   fr(ctx,inner?"rgba(22,26,64,0.28)":"rgba(14,18,48,0.40)",sx,sy,T,T);
   fr(ctx,"#c99c38",sx,sy,T,3);fr(ctx,"#f5d378",sx,sy,T,2);fr(ctx,"#fff6d2",sx,sy+1,T,1);
   fr(ctx,"#f5d378",sx,sy+T-3,T,2);fr(ctx,"#8f6f2a",sx,sy+T-1,T,1);
   if(inner){
    sprClean(ctx,K_BNR_WG[f5],isL?sx+5:sx+10,sy+2,17,29);
    sprClean(ctx,"s8.lantern_wt_"+f4,isL?sx+18:sx+2,sy+3,11,11);
    fr(ctx,`rgba(255,232,148,${(0.68+0.30*p).toFixed(2)})`,isL?sx+T-3:sx+1,sy+2,2,T-4);
   }else{
    sprClean(ctx,"s8.fc_w_cpillar_v",sx+7,sy-4,18,38);
    sprClean(ctx,K_CREST_W[cf],sx+8,sy+8,16,16);
    star4(ctx,sx+16,sy+10,2.2,"#fff4cc");
   }
  }else{
   sprT(ctx,K_WALL_F[1],sx,sy,"#2c2e56");
   fr(ctx,"rgba(18,22,58,0.26)",sx,sy,T,21);
   fr(ctx,"#c99c38",sx,sy,T,3);fr(ctx,"#f5d378",sx,sy,T,2);fr(ctx,"#fff6d2",sx,sy+1,T,1);
   sprClean(ctx,c===mid?"s8.cdoor_w_o":"s8.dorb_r_o",sx,sy+14,T,20);
   fr(ctx,"#0d1738",sx,sy+21,T,11);
   fr(ctx,`rgba(255,222,126,${(0.46+0.24*p).toFixed(2)})`,sx,sy+22,T,10);
   fr(ctx,"#f5d378",sx,sy+19,T,2);fr(ctx,"#fff6d2",sx,sy+19,T,1);
   if(c===mid){
    sprClean(ctx,"s8.rose_win",sx+5,sy+2,22,18);
    sprClean(ctx,K_CREST_W[cf],sx+9,sy+4,14,14);
    star4(ctx,sx+16,sy+11,6.5+p*1.4,`rgba(255,248,200,${(0.72+0.24*p).toFixed(2)})`);
   }else{
    sprClean(ctx,K_NICHE_R[c%3],sx+7,sy+3,18,16);
    star4(ctx,sx+16,sy+11,2.2,"#fffbe0");
   }
  }
  ctx.restore();
  return true;
 }

 function drawSolarGateFlankBrazier(ctx,sx,sy,r,c,t,s){
  const sg=getSolarGate(s);
  if(!sg||r!==sg.y||(c!==sg.x0-1&&c!==sg.x1+1))return;
  const f8=Math.floor((t||0)*6+c*2)&7,f4=Math.floor((t||0)*6+c)&3,p=osc(t,3.0,c);
  drawShadow(ctx,sx+16,sy+26,11,4.5,0.38);
  sprClean(ctx,"s8.plinth_r",sx+5,sy+14,22,16);
  if(!sprClean(ctx,K_CBRAZ_W[f8],sx+4,sy-12,24,42)){
   sprClean(ctx,"s8.braz_ro_"+f4,sx+6,sy+8,20,20);
   sprClean(ctx,"s8.flm_ro_"+f4,sx+8,sy-4,16,16);
  }
  drawGlow(ctx,sx+16,sy+5,28,"255,218,118",0.30+0.10*p);
 }

 function drawSolarGatePassage(ctx,sx,sy,r,c,t,s){
  const sg=getSolarGate(s);
  if(!sg||r!==sg.y||c<sg.x0||c>sg.x1)return false;
  const mid=(sg.x0+sg.x1)>>1,p=osc(t,2.5,c*0.55),wave=(t||0)*2.6,f4=Math.floor((t||0)*3.4)&3;
  fr(ctx,"#0d1738",sx,sy,T,T);
  sprClean(ctx,K_PAD_R[f4],sx,sy,T,T);
  if(c===mid)sprClean(ctx,"s8.dorb_r_o",sx,sy-2,T,28);
  const xL=c===sg.x0?5:0,wC=T-(c===sg.x0?5:0)-(c===sg.x1?5:0);
  const vg=ctx.createLinearGradient(sx,sy,sx,sy+T);
  vg.addColorStop(0,`rgba(255,238,158,${(0.68+0.16*p).toFixed(2)})`);
  vg.addColorStop(0.5,`rgba(116,198,255,${(0.46+0.16*p).toFixed(2)})`);
  vg.addColorStop(1,"rgba(32,64,148,0.22)");
  ctx.fillStyle=vg;ctx.fillRect(sx+xL,sy,wC,T);
  for(let i=0;i<3;i++){
   const rx=sx+xL+4+i*8+Math.sin(wave+i*1.5+c)*1.4,ry=T-((wave*11+i*12+c*6)%(T+8));
   fr(ctx,i&1?"rgba(255,248,200,0.68)":"rgba(182,232,255,0.60)",rx,sy+Math.max(0,ry),2,Math.min(9,T-Math.max(0,ry)));
  }
  if(c===sg.x0){fr(ctx,"#f5d378",sx,sy,5,T);fr(ctx,"#fff6d2",sx+1,sy,2,T);}
  if(c===sg.x1){fr(ctx,"#f5d378",sx+T-5,sy,5,T);fr(ctx,"#fff6d2",sx+T-3,sy,2,T);}
  fr(ctx,"#f5d378",sx,sy+T-3,T,2);fr(ctx,"#fff6d2",sx,sy+T-3,T,1);
  if(c===mid){
   drawGlow(ctx,sx+16,sy+12,38,"255,226,134",0.34+0.12*p);
   drawChevron(ctx,sx,sy+2,"N",t,"255,248,196",0.1);
  }
  return true;
 }

 /* 5. DÉCORS SOLAIRES EN VRAIES TUILES */
 function drawVestBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,9181),f4=Math.floor((t||0)*6+h)&3,f8=Math.floor((t||0)*6+h)&7;
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.36);
  if(!sprClean(ctx,K_CBRAZ_W[f8],sx+4,sy-12,24,42)){
   sprClean(ctx,"s8.braz_ro_"+f4,sx+6,sy+8,20,20);
   sprClean(ctx,"s8.flm_ro_"+f4,sx+8,sy-4,16,16);
  }
  drawGlow(ctx,sx+16,sy+2,32,"255,208,108",0.28+0.10*osc(t,5.0,h));
 }
 function drawVestLantern(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,9209),f4=Math.floor((t||0)*4+h)&3;
  drawShadow(ctx,sx+16,sy+27,9,4,0.30);
  sprClean(ctx,(c&1)?"s8.lantern_r":"s8.lantern_l",sx+1,sy-8,30,36);
  sprClean(ctx,(h&1?"s8.lantern_ws_":"s8.lantern_wt_")+f4,sx+9,sy+2,14,14);
  drawGlow(ctx,sx+16,sy+9,26,P_GOLD,0.24+0.07*osc(t,3.1,h));
 }
 function drawVestCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,9241),p=osc(t,2.3+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.5+h)*2.0,f4=Math.floor((t||0)*4+(h&3))&3;
  drawShadow(ctx,sx+16,sy+26,11,4.8,0.32);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-10,24,38);
  sprClean(ctx,"s8.orb_ro_"+f4,sx+8,sy-10+bob,16,16);
  drawGlow(ctx,sx+16,sy+8+bob*0.4,24,P_GOLD,0.22+0.10*p);
  drawGlow(ctx,sx+16,sy+2+bob,14,P_CYAN,0.12+0.06*p);
  if(p>0.64)star4(ctx,sx+16,sy-2+bob,2.4,"#fffbe0");
 }
 function drawVestProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,9283),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3;
  if(kd==="celestial_sundial"){
   const ang=(t||0)*0.45+h;
   drawShadow(ctx,sx+16,sy+26,12,5,0.30);
   sprClean(ctx,"s8.d_altar_w_0",sx+2,sy+2,28,26);
   ctx.save();ctx.strokeStyle="#fff4be";ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(sx+16,sy+14);ctx.lineTo(sx+16+Math.cos(ang)*6,sy+14+Math.sin(ang)*3.5);ctx.stroke();
   ctx.restore();
   drawGlow(ctx,sx+16,sy+12,24,P_GOLD,0.18+0.06*osc(t,1.8,h));
   return;
  }
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
  sprClean(ctx,"s8.d_ped_w",sx+7,sy+8,18,20);
  sprClean(ctx,"s8.orb_ro_"+f4,sx+10,sy+1,12,12);
  drawGlow(ctx,sx+16,sy+8,18,P_GOLD,0.18+0.06*osc(t,2.2,h));
 }

 const DECAL_MAP={
  trees:a=>SA.drawAstralTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  pillars:a=>SA.drawAstralPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{kind:"solar"}),a.th),
  crystals:a=>drawVestCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawVestBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>drawVestLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawVestProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawVestibuleScatter(ctx,sx,sy,r,c,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,9319);
  if(h%25===0)spr(ctx,(h&1?K_CREST_W:K_CREST_W2)[h%5],sx+8,sy+8,16,16);
  else if(h%37===0)sprClean(ctx,(h&1?K_FLW_P:K_FLW_B)[h%6],sx+7,sy+9,16,16);
  else if(h%21===0&&osc(t,2.0,h)>0.42)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.9,"rgba(254,240,138,0.74)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th),f4=Math.floor(t*3.2)&3;
  drawSolarGateFlankBrazier(ctx,sx,sy,r,c,t,s);
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||50,P_GOLD,P_CYAN,t,i*1.3);
    sprClean(ctx,K_PAD_R[f4],sx-4,sy-4,T+8,T+8);
    ctx.save();ctx.globalAlpha=0.52;sprClean(ctx,K_SWIRL[f4],sx-8,sy-2,48,36);ctx.restore();
    drawGlow(ctx,sx+16,sy+16,44,P_GOLD,0.24+0.09*osc(t,2.0,0.2));
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th});}
  else if(tile===T_FLOOR)drawVestibuleScatter(ctx,sx,sy,r,c,idx,t);
  return true;
 }

 /* 6. RELIEF : GRAND PORTAIL SOLAIRE & HERBES DORÉES */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;void ex;
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_PASSAGE)return drawSolarGatePassage(ctx,sx,sy,r,c,t,s);
  if(tile!==T_GRASS)return false;
  const pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?6.0:2.6),h=tileHash(r,c,9349),wind=Math.sin((t||0)*1.8+c*0.7+r*0.5)*1.6;
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<5;i++){
   const bx=sx+6+i*4.8+((h+i*7)%3)-1,by=sy+23+((i+h)&1)*2.5,lean=(i-2)*1.9+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=6.5+((h+i*3)%4)*1.3;
   ctx.strokeStyle=i%3===0?"#4c6e98":i%3===1?"#fde68a":"#fffbeb";ctx.lineWidth=i===1||i===3?1.9:1.4;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.35,by-th2*0.55,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%4===0)el(ctx,"rgba(254,240,138,0.84)",sx+11+(h%10),sy+19+((h>>3)%4),1.8,1.8);
  return true;
 }

 /* 7. MURS DORÉS & GRAND PORTAIL SOLAIRE */
 function drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
  if(s&&astralBorderExit(s,r,c))return true;
  if(drawSolarGateWall(ctx,sx,sy,r,c,t,s))return true;
  if(s){nW=vWall(s,r-1,c);sW=vWall(s,r+1,c);wW=vWall(s,r,c-1);eW=vWall(s,r,c+1);}
  const h=tileHash(r,c,9397);
  if(sW){
   sprT(ctx,h%5===0?"s8.marble_r_c":"s8.fc_w_roof_c",sx,sy,"#2e2f58");
   fr(ctx,"rgba(20,22,56,0.34)",sx,sy,T,T);
   if(h%11===0)sprClean(ctx,K_CREST_W[h%5],sx+8,sy+8,16,16);
  }else{
   sprT(ctx,K_WALL_F[c%3],sx,sy,"#2c2e56");
   spr(ctx,K_WALL_B[c%3],sx,sy+16,T,16);
   fr(ctx,"rgba(18,20,52,0.28)",sx,sy,T,T);
   fr(ctx,"#f5d378",sx,sy+1,T,2);
   if(c%5===2)sprClean(ctx,K_NICHE_R[h%3],sx+8,sy+10,16,18);
   else if(c%6===3)sprClean(ctx,K_CREST_W[(r+c)%5],sx+8,sy+12,16,16);
  }
  if(!nW)fr(ctx,"#fde047",sx,sy,T,2);
  if(!wW)fr(ctx,"rgba(14,18,44,0.55)",sx,sy,2,T);
  if(!eW)fr(ctx,"rgba(14,18,44,0.55)",sx+T-2,sy,2,T);
  void t;void th;return true;
 }

 /* 8. AMBIANCE SOLAIRE & RAYONNEMENT DU GRAND PORTAIL */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,s=rc.session,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  drawGlow(ctx,w*0.5,h*0.03,w*0.52,P_GOLD,0.11+0.04*osc(t,1.1,0.3));
  const sg=getSolarGate(s);
  if(sg){
   const gx=(sg.x0+sg.x1+1)*0.5*T-cx,gy=(sg.y+0.4)*T-cy,p=osc(t,1.9,0.4);
   drawGlow(ctx,gx,gy+10,98+p*12,"255,220,122",0.26+0.09*p);
   drawGlow(ctx,gx,gy,58,"148,216,255",0.16+0.06*osc(t,2.8,1.2));
   for(let i=0;i<8;i++){
    const l=(t*0.40+i*0.125)%1;
    fr(ctx,`rgba(${i%3===0?"172,228,255":"255,242,178"},${((1-l)*0.86).toFixed(2)})`,gx+(i-3.5)*14+Math.sin(l*6+i)*5,gy+38-l*50,2,2);
   }
  }
  for(let i=0;i<5;i++){
   const sd=(i*1664525+1013904223)>>>0;
   const bx=(((sd%w)+t*(i&1?5.8:-4.6)+Math.sin(t*1.4+i*1.9)*14-cx*0.40)%w+w)%w;
   const by=((((sd>>>8)%h)+Math.cos(t*1.3+i*2.1)*12+Math.sin(t*0.7+i)*7-cy*0.40)%h+h)%h;
   const fl=Math.abs(Math.sin(t*7.8+i*2.0)),ww=1.4+fl*2.3;
   drawGlow(ctx,bx,by,10,P_GOLD,0.22+0.10*fl);
   ctx.fillStyle=i%2===0?"#fef08a":"#fde68a";
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.5,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.5,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fffbe0",bx-0.6,by-0.8,1.2,1.6);
  }
 }

 const api={VERSION:"V8.0-v81g",drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_vestibule",api);
 WE.SANCTUAIRE_VESTIBULE=api;
})();
