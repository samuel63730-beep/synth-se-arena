/* BIOME 8 — SANCTUAIRE ASTRAL : Z8 PONT DE L'ÉTHER (v81f — 5/6)
   Grand viaduc suspendu dans l'abîme étoilé (38×38) en 100 % vraies tuiles s8.*
   (fd_dreams / fd_animated_dream / fdr_castle / fd_castle /
   fdr_enchanted_grounds_blue / fdr_enchanted_forest_blue / fdr_caves).
   Escaliers 9-slice azur, viaduc principal et ponts transversaux sans rambarde
   en travers, reflets stellaires dans l'abîme et transition dorée au Nord. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isWater,isPath,isWalk,osc}=RH;
 const {fr,el,star4,boxAt,sprT,astralBorderExit,drawExitEdgeFade}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_S=seq("cf_s_",4),K_SKY_F=seq("sky_floor_",3),K_STAR_V=seq("star_v_",4),K_STAR_R=seq("star_r_",4);
 const K_CREST_S=seq("crest_s_",5),K_CREST_S2=seq("crest_s2_",5),K_FLW_B=seq("flw_b_",6);
 const K_CRYST=seq("cryst_",8),K_PAD_V=seq("pad_v_",4),K_SWIRL=seq("ether_swirl_",4);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isNorthAbutment=r=>r<=9;
 const P_CYAN="125,211,252",P_ICE="208,244,255",P_GOLD="253,224,71";

 /* 1. SOLS DES PALIERS & BALCONS DU VIADUC EN VRAIES TUILES */
 function drawPontFloor(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,8053),wv=Math.sin(r*0.26+c*0.22)+Math.cos(r*0.20-c*0.29);
  const dCenter=Math.hypot(c-19,r-15);
  if(dCenter<=7.4){
   const k=h%8===0?K_STAR_V[h&3]:(wv>0.50?"s8.cloud_b_c":(wv<-0.48?"s8.marble_v_c":K_CF_S[h&3]));
   sprT(ctx,k,sx,sy,"#1c2c4e");
   fr(ctx,"rgba(14,26,64,0.30)",sx,sy,T,T);
   if(dCenter>=5.2&&dCenter<=6.0){
    fr(ctx,`rgba(${P_CYAN},${(0.18+0.08*osc(t,2.0,dCenter)).toFixed(2)})`,sx,sy,T,T);
    fr(ctx,`rgba(${P_GOLD},0.22)`,sx,sy,T,1);
   }
   if(h%17===0){
    const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c*0.8);
    if(tw>0.38)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw,`rgba(216,244,255,${(0.26+0.36*tw).toFixed(2)})`);
   }
   return;
  }
  if(isNorthAbutment(r)){
   const k=h%9===0?K_STAR_R[h&3]:(wv>0.48?"s8.cloud_p_c":(wv<-0.52?"s8.marble_v_c":K_CF_S[h&3]));
   sprT(ctx,k,sx,sy,"#282f58");
   fr(ctx,"rgba(20,24,60,0.28)",sx,sy,T,T);
   if(h%21===0){
    const tw=osc(t,1.9,r+c*1.2);
    if(tw>0.40)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw,`rgba(254,240,138,${(0.26+0.34*tw).toFixed(2)})`);
   }
   return;
  }
  if((c<=10||c>=28)&&r>=10&&r<=20){
   const k=h%23===0?"s8.sky_star":(wv>0.46?"s8.cloud_b_c":(wv<-0.52?K_SKY_F[h%3]:"s8.marble_v_c"));
   sprT(ctx,k,sx,sy,"#192a50");
   fr(ctx,"rgba(12,24,62,0.32)",sx,sy,T,T);
   if(h%19===0){
    const tw=osc(t,2.0,r*0.9+c*1.4);
    if(tw>0.42)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw,`rgba(210,242,255,${(0.26+0.34*tw).toFixed(2)})`);
   }
   return;
  }
  const k=wv>0.58?"s8.egb_cyan_c":(wv<-0.58?"s8.egb_slate_c":(h%4===0?"s8.marble_v_c":K_CF_S[h&3]));
  sprT(ctx,k,sx,sy,"#1a2b50");
  fr(ctx,"rgba(12,24,60,0.34)",sx,sy,T,T);
  if(h%21===0){
   const tw=osc(t,1.8+(h%3)*0.3,r*1.2+c);
   if(tw>0.42)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(186,238,255,${(0.24+0.34*tw).toFixed(2)})`);
  }
 }

 /* 2. ESCALIERS 9-SLICE AZUR & CHAUSSÉE CÉLESTE */
 function drawPontStair(ctx,sx,sy,r,c,box,t){
  const lx=c-box.x0,ly=r-box.y0,wC=box.x1-box.x0,hR=box.y1-box.y0;
  const sN=ly===0,sS=ly===hR,sW=lx===0,sE=lx===wC;
  const suf=sN&&sW?"tl":sN&&sE?"tr":sS&&sW?"bl":sS&&sE?"br":sN?"t":sS?"b":sW?"l":sE?"r":"c";
  drawPontFloor(ctx,sx,sy,r,c,t);
  if(!sprClean(ctx,"s8.dstair_v_"+suf,sx,sy,T,T)&&!spr(ctx,"s8.stair_s",sx,sy,T,T)){
   fr(ctx,"#34568a",sx,sy,T,T);
  }
  fr(ctx,"rgba(125,211,252,0.12)",sx,sy,T,T);
  if(sN){
   const p=osc(t,2.2,c*0.6);
   fr(ctx,`rgba(${P_CYAN},${(0.42+0.18*p).toFixed(2)})`,sx,sy,T,2);
   fr(ctx,"rgba(255,248,200,0.44)",sx,sy+2,T,1);
  }
  if(sS)fr(ctx,"rgba(8,14,34,0.38)",sx,sy+T-3,T,3);
  return true;
 }

 function drawPontPath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawPontStair(ctx,sx,sy,r,c,st,t);
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1),h=tileHash(r,c,8093);
  const k=h%9===0?K_STAR_V[h&3]:(h%3===0?"s8.cloud_p_c":(h%2===0?"s8.cloud_b_c":"s8.marble_v_c"));
  sprT(ctx,k,sx,sy,"#32497a");
  fr(ctx,"rgba(18,32,74,0.30)",sx,sy,T,T);
  const trim="rgba(186,226,255,0.62)",hi="rgba(255,250,224,0.58)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  if(h%10===0)el(ctx,`rgba(${P_ICE},${(0.24+0.14*osc(t,2.1,r+c)).toFixed(2)})`,sx+16,sy+16,2.5,2.5);
  void nb;void th;return true;
 }

 /* 3. GRAND VIADUC & PONTS TRANSVERSAUX (ZÉRO RAMBARDE EN TRAVERS) */
 function drawPontBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const isH=(!nB&&!sB)?true:(!wB&&!eB)?false:((wB||eB)&&!(nB&&sB));
  const p=osc(t,2.2,r*0.5+c*0.5);
  if(isH){
   sprT(ctx,!wB?"s8.fc_s_cbridge_l":!eB?"s8.fc_s_cbridge_r":"s8.fc_s_cbridge_d",sx,sy,"#2c4c7e");
   fr(ctx,"rgba(125,211,252,0.20)",sx,sy,T,T);
   fr(ctx,`rgba(${P_CYAN},${(0.18+0.09*p).toFixed(2)})`,sx,sy+11,T,10);
   fr(ctx,`rgba(${P_GOLD},${(0.12+0.06*p).toFixed(2)})`,sx,sy+14,T,4);
   if(!nB&&!nW&&!sprClean(ctx,"s8.rail_vh",sx,sy-2,T,10))fr(ctx,"#7dd3fc",sx,sy,T,3);
   if(!sB&&!sW&&!sprClean(ctx,"s8.rail_vh",sx,sy+T-9,T,10))fr(ctx,"#7dd3fc",sx,sy+T-3,T,3);
  }else{
   if(!spr(ctx,"s8.cbridge_w",sx,sy,T,T)&&!spr(ctx,"s8.cbridge_s",sx,sy,T,T))fr(ctx,"#344676",sx,sy,T,T);
   fr(ctx,"rgba(125,211,252,0.16)",sx,sy,T,T);
   fr(ctx,`rgba(${P_GOLD},${(0.16+0.08*p).toFixed(2)})`,sx+11,sy,10,T);
   fr(ctx,`rgba(${P_CYAN},${(0.16+0.07*p).toFixed(2)})`,sx+14,sy,4,T);
   if(!wB&&!wW){
    if(!sprClean(ctx,"s8.rail_wv",sx-2,sy,10,T))fr(ctx,"#f5d378",sx,sy,3,T);
    if(r%2===0)el(ctx,`rgba(${P_ICE},${(0.55+0.30*p).toFixed(2)})`,sx+2,sy+16,1.6,1.6);
   }
   if(!eB&&!eW){
    if(!sprClean(ctx,"s8.rail_wv",sx+T-9,sy,10,T))fr(ctx,"#f5d378",sx+T-3,sy,3,T);
    if(r%2===0)el(ctx,`rgba(${P_ICE},${(0.55+0.30*p).toFixed(2)})`,sx+T-2,sy+16,1.6,1.6);
   }
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawPontFloor(ctx,sx,sy,r,c,t);drawPontPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){
   RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
   if(s&&isWater(s,r-1,c)&&isWater(s,r+1,c)&&isWater(s,r,c-1)&&isWater(s,r,c+1)){
    const h=tileHash(r,c,8147);
    if(h%7===0){
     const tw=osc(t,1.6+(h%4)*0.3,h&63);
     if(tw>0.36){
      const rx=sx+6+(h%18),ry=sy+6+((h>>4)%18);
      el(ctx,`rgba(${h&1?"165,243,252":"253,230,138"},${(0.06+0.08*tw).toFixed(2)})`,rx,ry,6+tw*3,2.2);
      star4(ctx,rx,ry,1.6+tw*1.4,h&1?`rgba(224,248,255,${(0.30+0.42*tw).toFixed(2)})`:`rgba(255,242,188,${(0.28+0.40*tw).toFixed(2)})`);
     }
    }
   }
   return true;
  }
  if(tile===T_BRIDGE)return drawPontBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawPontFloor(ctx,sx,sy,r,c,t);
  if(tile!==T_GRASS&&isPathTile(tile))drawPontPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. DÉCORS DU VIADUC EN VRAIES TUILES */
 function drawPontProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,8191),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3;
  if(kd==="star_shard"){
   drawShadow(ctx,sx+16,sy+25,9,4,0.26);
   sprClean(ctx,K_CRYST[h&7],sx+7,sy+2,18,26);
   sprClean(ctx,"s8.orb_rb_"+f4,sx+10,sy-4,12,12);
   drawGlow(ctx,sx+16,sy+15,20,P_ICE,0.22+0.08*osc(t,2.6,h));
   return;
  }
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
  sprClean(ctx,"s8.d_ped_v",sx+7,sy+8,18,20);
  sprClean(ctx,"s8.orb_vb_"+f4,sx+10,sy+1,12,12);
  drawGlow(ctx,sx+16,sy+8,16,P_CYAN,0.18+0.06*osc(t,2.2,h));
 }

 const DECAL_MAP={
  trees:a=>SA.drawAstralTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  pillars:a=>SA.drawAstralPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isNorthAbutment(a.r)?Object.assign({},a.it,{style:"gold"}):a.it,a.th),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isNorthAbutment(a.r)?Object.assign({},a.it,{style:"gold"}):a.it,a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isNorthAbutment(a.r)?Object.assign({},a.it,{kind:"solar"}):a.it,a.th),
  crystals:a=>SA.drawAstralCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  braziers:a=>SA.drawAstralBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isNorthAbutment(a.r)?Object.assign({},a.it,{style:"warm"}):a.it,a.th),
  lanterns:a=>SA.drawAstralLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isNorthAbutment(a.r)?Object.assign({},a.it,{style:"gold"}):a.it,a.th),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawPontProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawPontScatter(ctx,sx,sy,r,c,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,8237);
  if(h%25===0)spr(ctx,(h&1?K_CREST_S:K_CREST_S2)[h%5],sx+8,sy+8,16,16);
  else if(h%37===0)sprClean(ctx,K_FLW_B[h%6],sx+7,sy+9,16,16);
  else if(h%19===0&&osc(t,2.0,h)>0.42)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.9,h&1?"rgba(224,248,255,0.76)":"rgba(254,240,138,0.72)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th),f4=Math.floor(t*3.2)&3;
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||48,P_CYAN,P_GOLD,t,i*1.3);
    sprClean(ctx,K_PAD_V[f4],sx-4,sy-4,T+8,T+8);
    ctx.save();
    ctx.globalAlpha=0.55;
    sprClean(ctx,K_SWIRL[f4],sx-8,sy-2,48,36);
    ctx.restore();
    drawGlow(ctx,sx+16,sy+16,42,P_CYAN,0.24+0.08*osc(t,2.0,0.2));
    drawGlow(ctx,sx+16,sy+14,22,P_GOLD,0.16+0.06*osc(t,2.4,0.8));
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th});}
  else if(tile===T_FLOOR)drawPontScatter(ctx,sx,sy,r,c,idx,t);
  return true;
 }

 /* 5. HAUTES HERBES ÉTOILÉES (LAISSE T_PASSAGE À SA.drawReliefTile) */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;
  if(tile!==T_GRASS)return false;
  const t=(rc&&rc.t)||0,pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?6.0:2.6),h=tileHash(r,c,8273),wind=Math.sin((t||0)*1.8+c*0.7+r*0.5)*1.6;
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<5;i++){
   const bx=sx+6+i*4.8+((h+i*7)%3)-1,by=sy+23+((i+h)&1)*2.5,lean=(i-2)*1.9+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=6.5+((h+i*3)%4)*1.3;
   ctx.strokeStyle=i%3===0?"#4678b2":i%3===1?"#bae6fd":"#fef9c3";ctx.lineWidth=i===1||i===3?1.9:1.4;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.35,by-th2*0.55,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%4===0)el(ctx,"rgba(254,249,195,0.86)",sx+11+(h%10),sy+19+((h>>3)%4),1.8,1.8);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 6. AMBIANCE ABYSSALE & STELLAIRE COMPLÉMENTAIRE */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  const mg=ctx.createLinearGradient(0,h*0.64,0,h);
  mg.addColorStop(0,"rgba(125,211,252,0)");
  mg.addColorStop(1,"rgba(125,211,252,0.06)");
  ctx.fillStyle=mg;ctx.fillRect(0,h*0.64,w,h*0.36);
  drawGlow(ctx,w*0.5,h*0.04,w*0.44,P_GOLD,0.07+0.03*osc(t,1.2,0.4));
  for(let si=0;si<9;si++){
   const sd=(si*9301+49297)>>>0,tw=osc(t,1.6+(si%3)*0.5,sd&31);
   if(tw<0.50)continue;
   const sxp=(((sd%w)-cx*0.35)%w+w)%w,syp=((((sd>>>8)%h)-cy*0.35)%h+h)%h;
   star4(ctx,sxp,syp,2.4+(tw-0.50)*4.4,`rgba(${si&1?"214,244,255":"255,238,176"},${((tw-0.46)*1.20).toFixed(2)})`);
  }
 }

 const api={VERSION:"V8.0-v81f",drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_pont",api);
 WE.SANCTUAIRE_PONT=api;
})();
