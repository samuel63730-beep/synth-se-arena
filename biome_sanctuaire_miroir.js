/* BIOME 8 — SANCTUAIRE ASTRAL : Z6 BASSIN DES ÉTOILES (v83 — Refonte Visuelle)
   Grand lac miroir cosmique (38×38) en 100 % vraies tuiles liste blanche :
   marbre argent-bleu lisse (cfloor_s / cf_s), parvis & socle portail étoilés
   (star_v_0..3), parterres d'herbe turquoise (egb_teal_c + flw_b/p_2..5),
   arbres sacrés complets (zéro wt_amb), lampadaires dorés sur socle,
   escaliers 9-slice dstair_v, Autel Miroir circulaire d'éther animé et
   reflets stellaires doux sur le lac cosmique. */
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
 const K_CF_S=seq("cf_s_",4),K_STAR_V=seq("star_v_",4),K_CREST_S=seq("crest_s_",5);
 const K_FLW_B=["s8.flw_b_2","s8.flw_b_3","s8.flw_b_4","s8.flw_b_5"];
 const K_FLW_P=["s8.flw_p_2","s8.flw_p_3","s8.flw_p_4","s8.flw_p_5"];
 const K_BMUSH_S=seq("bmush_s_",4),K_DOJO_T=["village.sanc_tree_a","village.sanc_tree_b"];
 const K_BT_BLUE=seq("bt_blue_",5),K_BT_PURP=seq("bt_purp_",5);
 const K_BNR_SG=seq("banner_sg_",5),K_BNR_WG=seq("banner_wg_",5);
 const K_CRYST=seq("cryst_",8),K_PAD_V=seq("pad_v_",4),K_SWIRL=seq("ether_swirl_",4),K_EORB=seq("ether_orb_",4);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isLand=(s,r,c)=>{const t=getCell(s,r,c);return t===T_FLOOR||t===T_PATH||t===T_GRASS||t===T_BRIDGE||t===T_CAMP||t===T_ALTAR||t===T_FOUNTAIN||t===T_PASSAGE;};
 const isGrassCell=(s,r,c)=>getCell(s,r,c)===T_GRASS;
 const isBridgeCell=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isPortalDais=(r,c)=>r>=17&&r<=21&&c>=30&&c<=34;
 const isCentralSanctum=(r,c)=>r>=17&&r<=21&&c>=17&&c<=21;
 const isCentralCrown=(r,c)=>r>=13&&r<=25&&c>=13&&c<=25&&Math.abs(r-19)+Math.abs(c-19)<=10;
 const p9Key=(pre,n,sv,w,e)=>pre+(!n&&!w?"tl":!n&&!e?"tr":!sv&&!w?"bl":!sv&&!e?"br":!n?"t":!sv?"b":!w?"l":!e?"r":"c");
 const P_CYAN="125,211,252",P_ICE="208,244,255",P_GOLD="253,224,71",P_VIO="196,181,253";

 /* Helper local de recadrage propre (arbres 48×64, piliers 16×48 sans bandeau noir) */
 const _cleanCache=Object.create(null);
 function drawCrop(ctx,key,x,y,w,h,sx,sy,sw,sh){
  const a=(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
  if(!a||!a.isReady||!a.isReady(key))return false;
  if(typeof document==="undefined")return spr(ctx,key,x,y,w,h);
  let e=_cleanCache[key];
  if(!e){
   const nw=sx+sw,nh=sy+sh;
   const c=document.createElement("canvas");c.width=Math.max(nw,64)+2;c.height=Math.max(nh,64)+2;
   const o=c.getContext("2d");
   if(o){o.imageSmoothingEnabled=false;a.drawTile(o,key,1,1,key.indexOf("bt_")>=0?48:16,key.indexOf("bt_")>=0?64:48);e=_cleanCache[key]=c;}
  }
  if(!e)return spr(ctx,key,x,y,w,h);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(e,1+sx,1+sy,sw,sh,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  return true;
 }

 /* 1. SOLS MIROIR CÉLESTES : MARBRE ARGENT-BLEU, PARVIS & SOCLE ÉTOILÉS, HERBE TURQUOISE */
 function drawEdgeRim(ctx,sx,sy,n,sv,w,e,hiCol,shCol){
  if(!n){fr(ctx,hiCol,sx,sy,T,2);fr(ctx,"rgba(255,255,255,0.42)",sx,sy,T,1);}
  if(!sv)fr(ctx,shCol,sx,sy+T-2,T,2);
  if(!w){fr(ctx,hiCol,sx,sy,2,T);}
  if(!e){fr(ctx,shCol,sx+T-2,sy,2,T);}
 }
 function drawMiroirGrass(ctx,sx,sy,r,c,s){
  const nG=isGrassCell(s,r-1,c),sG=isGrassCell(s,r+1,c),wG=isGrassCell(s,r,c-1),eG=isGrassCell(s,r,c+1);
  const h=tileHash(r,c,6043);
  sprT(ctx,"s8.egb_teal_c",sx,sy,"#143d4c");
  fr(ctx,"rgba(8,28,58,0.30)",sx,sy,T,T);
  if(h%9===0){ctx.save();ctx.globalAlpha=0.50;spr(ctx,"s8.egb_leaf_t",sx+4,sy+4,24,24);ctx.restore();}
  // Bordure en pierre argent-bleu biseautée autour des parterres
  if(!nG){fr(ctx,"rgba(186,220,248,0.62)",sx,sy,T,2);fr(ctx,"rgba(10,22,48,0.46)",sx,sy+2,T,1);}
  if(!sG){fr(ctx,"rgba(10,22,48,0.52)",sx,sy+T-2,T,2);fr(ctx,"rgba(125,211,252,0.38)",sx,sy+T-3,T,1);}
  if(!wG){fr(ctx,"rgba(186,220,248,0.56)",sx,sy,2,T);fr(ctx,"rgba(10,22,48,0.40)",sx+2,sy,1,T);}
  if(!eG){fr(ctx,"rgba(10,22,48,0.48)",sx+T-2,sy,2,T);fr(ctx,"rgba(125,211,252,0.30)",sx+T-3,sy,1,T);}
 }
 function drawMiroirFloor(ctx,sx,sy,r,c,s,t){
  const h=tileHash(r,c,6067);
  // Socle 5×5 lisse sous le Portail Est (30..34 × 17..21)
  if(isPortalDais(r,c)){
   const nD=isPortalDais(r-1,c),sD=isPortalDais(r+1,c),wD=isPortalDais(r,c-1),eD=isPortalDais(r,c+1);
   const onCorner=(r===17||r===21)&&(c===30||c===34);
   sprT(ctx,onCorner?K_STAR_V[1]:K_STAR_V[0],sx,sy,"#1c1d46");
   fr(ctx,"rgba(14,18,54,0.22)",sx,sy,T,T);
   if(!nD){fr(ctx,"rgba(125,211,252,0.72)",sx,sy,T,2);fr(ctx,"rgba(253,224,71,0.44)",sx,sy+2,T,1);}
   if(!sD){fr(ctx,"rgba(125,211,252,0.62)",sx,sy+T-2,T,2);fr(ctx,"rgba(253,224,71,0.36)",sx,sy+T-3,T,1);}
   if(!wD){fr(ctx,"rgba(125,211,252,0.68)",sx,sy,2,T);fr(ctx,"rgba(253,224,71,0.38)",sx+2,sy,1,T);}
   if(!eD){fr(ctx,"rgba(125,211,252,0.68)",sx+T-2,sy,2,T);fr(ctx,"rgba(253,224,71,0.38)",sx+T-3,sy,1,T);}
   if(h%11===0){const tw=osc(t,2.0,r+c);if(tw>0.4)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,"rgba(224,247,255,0.58)");}
   return;
  }
  // Sanctuaire central étoilé 5×5 autour de l'Autel Miroir (17..21 × 17..21)
  if(isCentralSanctum(r,c)){
   const nS=isCentralSanctum(r-1,c),sS=isCentralSanctum(r+1,c),wS=isCentralSanctum(r,c-1),eS=isCentralSanctum(r,c+1);
   const isC=(r===17||r===21)&&(c===17||c===21);
   sprT(ctx,isC?K_STAR_V[2]:K_STAR_V[0],sx,sy,"#1b214d");
   fr(ctx,"rgba(14,22,60,0.20)",sx,sy,T,T);
   if(!nS){fr(ctx,"rgba(125,211,252,0.62)",sx,sy,T,2);fr(ctx,"rgba(253,224,71,0.34)",sx,sy+2,T,1);}
   if(!sS){fr(ctx,"rgba(125,211,252,0.52)",sx,sy+T-2,T,2);fr(ctx,"rgba(253,224,71,0.26)",sx,sy+T-3,T,1);}
   if(!wS){fr(ctx,"rgba(125,211,252,0.56)",sx,sy,2,T);fr(ctx,"rgba(253,224,71,0.30)",sx+2,sy,1,T);}
   if(!eS){fr(ctx,"rgba(125,211,252,0.56)",sx+T-2,sy,2,T);fr(ctx,"rgba(253,224,71,0.30)",sx+T-3,sy,1,T);}
   return;
  }
  const nL=s?isLand(s,r-1,c):true,sL=s?isLand(s,r+1,c):true,wL=s?isLand(s,r,c-1):true,eL=s?isLand(s,r,c+1):true;
  const edge=!nL||!sL||!wL||!eL;
  if(edge){
   sprT(ctx,p9Key("s8.cfloor_s_",nL,sL,wL,eL),sx,sy,"#1d315a");
  }else if(isCentralCrown(r,c)&&(r===15||r===23)&&(c===15||c===23)){
   sprT(ctx,K_CREST_S[0],sx,sy,"#1d315a");
  }else{
   sprT(ctx,K_CF_S[0],sx,sy,"#1d315a");
  }
  fr(ctx,"rgba(14,28,68,0.24)",sx,sy,T,T);
  if(edge)drawEdgeRim(ctx,sx,sy,nL,sL,wL,eL,"rgba(148,218,255,0.58)","rgba(10,18,46,0.48)");
  if(h%29===0){
   const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c*0.7);
   if(tw>0.46)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(204,242,255,${(0.22+0.30*tw).toFixed(2)})`);
  }
 }

 /* 2. ESCALIERS CONTINUS ARGENT-BLEU (zéro coupure violette) & ALLÉES NOBLES */
 function drawMiroirStair(ctx,sx,sy,r,c,box,t){
  const isL=c===box.x0,isR=c===box.x1,isT=r===box.y0,isB=r===box.y1;
  sprT(ctx,K_CF_S[0],sx,sy,"#284272");
  fr(ctx,"rgba(14,28,68,0.16)",sx,sy,T,T);
  // 4 marches continues et nettes par tuile, parfaitement alignées d'un bord à l'autre
  const stepH=8,padL=isL?5:0,padR=isR?5:0,sw=T-padL-padR;
  for(let i=0;i<4;i++){
   const yy=sy+i*stepH;
   fr(ctx,i&1?"#7f98c4":"#90a8d2",sx+padL,yy,sw,stepH-2);
   fr(ctx,"rgba(232,248,255,0.48)",sx+padL,yy,sw,1);
   fr(ctx,"#283f6e",sx+padL,yy+stepH-2,sw,2);
  }
  // Limons latéraux sculptés en pierre argent-bleu avec liseré cyan
  if(isL){
   fr(ctx,"#233862",sx,sy,5,T);
   fr(ctx,"#9ab8de",sx+1,sy,2,T);
   fr(ctx,"rgba(125,211,252,0.72)",sx+4,sy,1,T);
  }
  if(isR){
   fr(ctx,"#233862",sx+T-5,sy,5,T);
   fr(ctx,"#9ab8de",sx+T-3,sy,2,T);
   fr(ctx,"rgba(125,211,252,0.72)",sx+T-5,sy,1,T);
  }
  if(isT){
   const p=osc(t,2.2,c*0.6);
   fr(ctx,`rgba(${P_CYAN},${(0.55+0.20*p).toFixed(2)})`,sx+padL,sy,sw,2);
   fr(ctx,"rgba(255,255,255,0.65)",sx+padL,sy,sw,1);
  }
  if(isB)fr(ctx,"rgba(8,14,34,0.44)",sx+padL,sy+T-2,sw,2);
  return true;
 }
 function drawMiroirPath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawMiroirStair(ctx,sx,sy,r,c,st,t);
  if(isPortalDais(r,c)||isCentralSanctum(r,c)){
   drawMiroirFloor(ctx,sx,sy,r,c,s,t);
   return true;
  }
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const edge=!n||!sv||!w||!e;
  const onMainAxis=(c===19&&r>=2&&r<=36)||(r===19&&c>=4&&c<=29);
  if(onMainAxis){
   const ax=(c===19&&r!==19)?r:c;
   sprT(ctx,ax%4===0?K_CREST_S[1]:K_CF_S[0],sx,sy,"#284272");
  }else{
   sprT(ctx,edge?p9Key("s8.cfloor_s_",n,sv,w,e):K_CF_S[0],sx,sy,"#284272");
  }
  fr(ctx,"rgba(14,30,72,0.18)",sx,sy,T,T);
  // Fin liseré lumineux cyan sur les bords du chemin
  const trim="rgba(148,224,255,0.52)",hi="rgba(232,248,255,0.48)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  if(onMainAxis&&((c===19?r:c)%6===0)){
   el(ctx,`rgba(${P_ICE},${(0.20+0.12*osc(t,2.0,r+c)).toFixed(2)})`,sx+16,sy+16,2.2,2.2);
  }
  void nb;void th;return true;
 }

 /* 3. PONTS DE CRISTAL HARMONISÉS (vraies dalles cf_s/cfloor_s + balustrades UNIQUEMENT vide/eau) */
 function drawMiroirBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridgeCell(s,r-1,c),sB=isBridgeCell(s,r+1,c),wB=isBridgeCell(s,r,c-1),eB=isBridgeCell(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const nVoid=!nB&&!nW,sVoid=!sB&&!sW,wVoid=!wB&&!wW,eVoid=!eB&&!eW;
  const isHoriz=(nVoid||sVoid)&&!(wVoid||eVoid);
  sprT(ctx,(nVoid||sVoid||wVoid||eVoid)?p9Key("s8.cfloor_s_",!nVoid,!sVoid,!wVoid,!eVoid):K_CF_S[0],sx,sy,"#243d6b");
  fr(ctx,"rgba(14,30,72,0.18)",sx,sy,T,T);
  const gl=`rgba(125,211,252,${(0.14+0.08*osc(t,2.1,r*0.4+c*0.4)).toFixed(2)})`;
  if(isHoriz){
   if(r===19){fr(ctx,gl,sx,sy+8,T,16);fr(ctx,"rgba(232,248,255,0.28)",sx,sy+15,T,2);}
  }else if(wVoid||eVoid){
   if(c===19||(!nVoid&&!sVoid&&((r+c)%2===0||true))){
    fr(ctx,gl,sx+10,sy,12,T);
    if(c===19)fr(ctx,"rgba(232,248,255,0.28)",sx+15,sy,2,T);
   }
  }
  if(nVoid){fr(ctx,"rgba(125,211,252,0.70)",sx,sy,T,2);if(!sprClean(ctx,"s8.rail_vh",sx,sy-3,T,11))fr(ctx,"#7dd3fc",sx,sy,T,3);}
  if(sVoid){fr(ctx,"rgba(8,14,34,0.58)",sx,sy+T-2,T,4);fr(ctx,"rgba(125,211,252,0.56)",sx,sy+T-3,T,1);if(!sprClean(ctx,"s8.rail_vh",sx,sy+T-11,T,11))fr(ctx,"#7dd3fc",sx,sy+T-3,T,3);}
  if(wVoid){fr(ctx,"rgba(125,211,252,0.64)",sx,sy,2,T);if(!sprClean(ctx,"s8.rail_vv",sx-1,sy,10,T))fr(ctx,"#7dd3fc",sx,sy,3,T);}
  if(eVoid){fr(ctx,"rgba(125,211,252,0.64)",sx+T-2,sy,2,T);if(!sprClean(ctx,"s8.rail_vv",sx+T-10,sy,10,T))fr(ctx,"#7dd3fc",sx+T-3,sy,3,T);}
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawMiroirFloor(ctx,sx,sy,r,c,s,t);drawMiroirPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){
   RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
   if(s&&isWater(s,r-1,c)&&isWater(s,r+1,c)&&isWater(s,r,c-1)&&isWater(s,r,c+1)){
    const h=tileHash(r,c,6143);
    if(h%9===0){
     const tw=osc(t,1.5+(h%4)*0.25,h&63);
     if(tw>0.40){
      const rx=sx+6+(h%18),ry=sy+8+((h>>4)%16);
      el(ctx,`rgba(165,243,252,${(0.05+0.07*tw).toFixed(2)})`,rx,ry,7+tw*3,1.8);
      star4(ctx,rx,ry,1.4+tw*1.2,`rgba(232,248,255,${(0.24+0.38*tw).toFixed(2)})`);
     }
    }
   }
   return true;
  }
  if(tile===T_BRIDGE)return drawMiroirBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  if(tile===T_GRASS){drawMiroirGrass(ctx,sx,sy,r,c,s);return true;}
  drawMiroirFloor(ctx,sx,sy,r,c,s,t);
  if(isPathTile(tile))drawMiroirPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. AUTEL MIROIR CENTRAL CIRCULAIRE & DÉCORS PROPRES */
 function drawStarMirrorAltar(ctx,sx,sy,t){
  const cx=sx+16,cy=sy+16,f4=Math.floor((t||0)*3.0)&3,p=osc(t,2.0,0.2);
  // Grands cercles runiques doubles cyan/or
  drawRuneCircle(ctx,cx,cy,56,P_CYAN,P_GOLD,t*0.8,0.2);
  drawRuneCircle(ctx,cx,cy,38,P_GOLD,P_ICE,-t*1.1,1.0);
  // Margelle octogonale/circulaire en pierre argent-bleu + liseré or
  drawShadow(ctx,cx,cy+3,28,24,0.34);
  el(ctx,"#182a52",cx,cy,26,24);
  el(ctx,"#9ec8ea",cx,cy,24,22);
  el(ctx,"#132248",cx,cy,21,19);
  el(ctx,`rgba(${P_GOLD},0.58)`,cx,cy,22,20);
  el(ctx,"#0f1c42",cx,cy,20,18);
  // Éther stellaire animé découpé proprement EN CERCLE (zéro carré rose débordant !)
  ctx.save();
  ctx.beginPath();ctx.ellipse(cx,cy,19,17,0,0,6.2832);ctx.clip();
  sprClean(ctx,K_PAD_V[f4],cx-22,cy-22,44,44);
  ctx.globalAlpha=0.72;
  sprClean(ctx,K_SWIRL[f4],cx-24,cy-18,48,36);
  ctx.globalAlpha=0.45;
  sprClean(ctx,K_EORB[(f4+1)&3],cx-20,cy-20,40,40);
  ctx.restore();
  // Reflet miroir azur pur + orbe flottante au centre
  const mg=ctx.createRadialGradient(cx,cy-2,2,cx,cy,20);
  mg.addColorStop(0,"rgba(240,252,255,0.82)");
  mg.addColorStop(0.45,"rgba(125,211,252,0.42)");
  mg.addColorStop(1,"rgba(18,38,88,0)");
  ctx.fillStyle=mg;ctx.beginPath();ctx.ellipse(cx,cy,20,18,0,0,6.2832);ctx.fill();
  sprClean(ctx,"s8.orb_vb_"+f4,cx-10,cy-12+Math.sin((t||0)*2.4)*1.5,20,20);
  drawGlow(ctx,cx,cy,46,P_CYAN,0.28+0.09*p);
  drawGlow(ctx,cx,cy-2,22,P_ICE,0.24+0.08*osc(t,2.6,1.1));
  for(let i=0;i<6;i++){
   const a=(t||0)*1.1+i*1.0472;
   star4(ctx,cx+Math.cos(a)*23,cy+Math.sin(a)*19,2.0+p*0.7,i&1?"#fef08a":"#e0f8ff");
  }
 }

 /* Arbres célestes complets (ZÉRO wt_amb_* coupé !) */
 function drawMiroirTree(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,701),kd=(it&&it.kind)||"dojo_blue",isP=kd==="purple"||kd==="mushroom";
  const sw=Math.sin((t||0)*1.1+c*0.8+r*0.4)*0.5;
  drawShadow(ctx,sx+16,sy+27,16,6.5,0.34);
  drawGlow(ctx,sx+16,sy-2,30,isP?P_VIO:"56,189,248",0.18+0.07*osc(t,1.6,h));
  let ok=!isP&&spr(ctx,K_DOJO_T[h&1],sx-6+sw*0.4,sy-30,44,62);
  if(!ok){
   const k=(isP?K_BT_PURP:K_BT_BLUE)[h%5];
   if(drawCrop(ctx,k,sx-8+sw*0.4,sy+14,48,16,0,48,48,16)){
    drawCrop(ctx,k,sx-8+sw*0.4,sy-29,48,45,0,0,48,45);
    ok=true;
   }
  }
  if(!ok)sprClean(ctx,"s8.bmush_md_0",sx+4,sy-10,24,38);
  if(osc(t,2.0+(h%3)*0.4,h&31)>0.46)star4(ctx,sx+7+(h%18)+sw,sy-14+((h>>3)%14),1.9,isP?"#e9d5ff":"#bae6fd");
 }

 /* Pilier argent-bleu (crop obligatoire sy=8, sh=40 si fallback fc_s_cpillar_v) */
 function drawMiroirPillar(ctx,sx,sy,r,c,t){
  const p=osc(t,1.5,c+r);
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.34);
  if(spr(ctx,"village.sanc_pillar_tall",sx+7,sy-24,18,52)){
   drawGlow(ctx,sx+16,sy-2,18,P_CYAN,0.16+0.06*p);
   return;
  }
  sprClean(ctx,"s8.plinth_v",sx+5,sy+13,22,16);
  if(!drawCrop(ctx,"s8.fc_s_cpillar_v",sx+7,sy-22,18,44,0,8,16,40)){
   sprClean(ctx,"s8.d_pillar_v",sx+6,sy-20,20,44);
  }
  drawGlow(ctx,sx+16,sy-10,18,P_CYAN,0.14+0.06*p);
 }

 /* Vrai lampadaire céleste sur socle de pierre et mât doré (zéro applique murale flottante !) */
 function drawMiroirLantern(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,829),p=osc(t,2.8,h);
  drawShadow(ctx,sx+16,sy+27,10.5,4.5,0.36);
  fr(ctx,"#18274a",sx+9,sy+22,14,6);
  fr(ctx,"#3d5a8e",sx+10,sy+21,12,3);
  fr(ctx,"#f5d378",sx+10,sy+22,12,1);
  fr(ctx,"#7c5c1e",sx+14,sy-8,4,30);
  fr(ctx,"#f5d378",sx+14,sy-8,1.5,30);
  fr(ctx,"#a87e28",sx+10,sy-9,12,2.5);
  drawGlow(ctx,sx+16,sy-12,28,P_CYAN,0.34+0.10*p);
  el(ctx,"#38bdf8",sx+16,sy-12,4.8,5.5);
  el(ctx,"#e0f8ff",sx+16,sy-12,2.6,3.2);
  fr(ctx,"#f5d378",sx+13,sy-17,6,2);
 }

 /* Bannières nobles sur mât doré & socle (harmonisées azur/argent & or) */
 function drawMiroirBanner(ctx,sx,sy,r,c,t,it,s){
  const h=tileHash(r,c,853),f5=Math.floor((t||0)*2.2+h)%5;
  const gold=r>=28||(it&&it.style==="gold");
  if(s&&SA.drawAstralBanner){
   SA.drawAstralBanner(ctx,sx,sy,r,c,t,{style:gold?"gold":"silver",wallMounted:false},"sanctuaire_miroir",s);
   return;
  }
  drawShadow(ctx,sx+16,sy+28,11,4.5,0.34);
  fr(ctx,"#1f2d4f",sx+10,sy+24,12,5);
  fr(ctx,"#f5d378",sx+15,sy-16,2,40);
  sprClean(ctx,(gold?K_BNR_WG:K_BNR_SG)[f5],sx+7,sy-9,18,32);
 }

 function drawMiroirProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,6197),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3;
  if(kd==="star_shard"){
   drawShadow(ctx,sx+16,sy+25,9,4,0.28);
   sprClean(ctx,K_CRYST[h&7],sx+7,sy+2,18,26);
   sprClean(ctx,"s8.orb_vb_"+f4,sx+10,sy-4,12,12);
   drawGlow(ctx,sx+16,sy+15,20,P_ICE,0.22+0.08*osc(t,2.6,h));
   return;
  }
  if(kd==="celestial_sundial"){
   drawShadow(ctx,sx+16,sy+26,12,5,0.30);
   sprClean(ctx,"s8.d_altar_v_0",sx+2,sy+2,28,26);
   drawGlow(ctx,sx+16,sy+12,20,P_CYAN,0.18+0.06*osc(t,1.8,h));
   return;
  }
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
  sprClean(ctx,"s8.d_ped_v",sx+7,sy+8,18,20);
  sprClean(ctx,"s8.orb_vb_"+f4,sx+10,sy+1,12,12);
  drawGlow(ctx,sx+16,sy+8,16,P_CYAN,0.18+0.06*osc(t,2.2,h));
 }

 const DECAL_MAP={
  trees:a=>drawMiroirTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it),
  pillars:a=>drawMiroirPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  obelisks:a=>{SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th);drawGlow(a.ctx,a.sx+16,a.sy-8,24,P_ICE,0.16+0.06*osc(a.t,2.0,a.r));},
  statues:a=>{SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th);drawGlow(a.ctx,a.sx+16,a.sy-10,22,P_ICE,0.14+0.06*osc(a.t,1.8,a.c));},
  crystals:a=>SA.drawAstralCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  braziers:a=>SA.drawAstralBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  lanterns:a=>drawMiroirLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>drawMiroirBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.s),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawMiroirProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawMiroirScatter(ctx,sx,sy,r,c,tile,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,6229);
  if(tile===T_GRASS){
   // Uniquement vraies fleurs flw_b_2..5 / flw_p_2..5 sur l'herbe dégagée
   if(h%5===0)sprClean(ctx,(h%3===0?K_FLW_P:K_FLW_B)[h%4],sx+7,sy+8,16,16);
   else if(h%13===0)sprClean(ctx,K_BMUSH_S[h&3],sx+7,sy+9,16,16);
   return;
  }
  if(tile===T_FLOOR&&h%23===0&&osc(t,2.0,h)>0.46){
   star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.7,h&1?"rgba(255,255,255,0.72)":"rgba(165,243,252,0.68)");
  }
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(lm&&lm.centralAltar&&lm.centralAltar.x===c&&lm.centralAltar.y===r)drawStarMirrorAltar(ctx,sx,sy,t);
  if(r===19&&c===32)drawGlow(ctx,sx+16,sy+16,56,P_GOLD,0.18+0.07*osc(t,2.2,0.8));
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r&&!(lm.centralAltar&&lm.centralAltar.x===c&&lm.centralAltar.y===r)){
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||52,P_CYAN,P_GOLD,t,i*1.3);
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th,s});}
  else drawMiroirScatter(ctx,sx,sy,r,c,tile,idx,t);
  return true;
 }

 /* 5. HAUTES HERBES CRISTAL (UNIQUEMENT T_GRASS) */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;
  if(tile!==T_GRASS)return false;
  const t=(rc&&rc.t)||0,pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?6.0:2.6),h=tileHash(r,c,6271),wind=Math.sin((t||0)*1.8+c*0.7+r*0.5)*1.5;
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<5;i++){
   const bx=sx+6+i*4.8+((h+i*7)%3)-1,by=sy+23+((i+h)&1)*2.5,lean=(i-2)*1.8+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=6.0+((h+i*3)%4)*1.2;
   ctx.strokeStyle=i%3===0?"#25769c":i%3===1?"#a5f3fc":"#e8faff";ctx.lineWidth=i===1||i===3?1.8:1.3;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.35,by-th2*0.55,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%4===0)el(ctx,"rgba(255,255,255,0.82)",sx+11+(h%10),sy+19+((h>>3)%4),1.6,1.6);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 6. REFLETS STELLAIRES MIROIR & BRUME GLACÉE DOUCE */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  const mg=ctx.createLinearGradient(0,h*0.68,0,h);
  mg.addColorStop(0,"rgba(165,243,252,0)");
  mg.addColorStop(1,"rgba(165,243,252,0.06)");
  ctx.fillStyle=mg;ctx.fillRect(0,h*0.68,w,h*0.32);
  for(let si=0;si<7;si++){
   const sd=(si*9301+49297)>>>0,tw=osc(t,1.6+(si%3)*0.5,sd&31);
   if(tw<0.50)continue;
   const sxp=(((sd%w)-cx*0.35)%w+w)%w,syp=((((sd>>>8)%h)-cy*0.35)%h+h)%h;
   star4(ctx,sxp,syp,2.2+(tw-0.50)*4.2,`rgba(${si&1?"214,244,255":"255,238,176"},${((tw-0.46)*1.15).toFixed(2)})`);
  }
 }

 const api={VERSION:"V8.0-v83",drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_miroir",api);
 WE.SANCTUAIRE_MIROIR=api;
})();
