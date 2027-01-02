/* BIOME 8 — SANCTUAIRE ASTRAL : Z7 CLOÎTRE SOLAIRE (v83 — Refonte Visuelle)
   Bastion cruciforme solaire (38×38, Île 3) en 100 % vraies tuiles liste blanche :
   marbre ivoire/or lisse (cfloor_w / cf_w), socles de portails 5×5 (star_r prune/or
   vers Z5, star_v indigo/cyan vers Z6), parterres d'herbe sacrée encadrés
   (eg_gold_c + flw_b/p_2..5), arbres complets (zéro wt_amb), piliers recadrés
   (sy=8, sh=40), escaliers continus ivoire/or, ponts plats cfloor_w/cf_w à
   balustrades rail_wh/wv uniquement sur le vide, lampadaires dorés sur socle,
   bannières sur mâts dorés et bivouac solaire chaleureux sur tapis cramoisi/or. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isWall,isPath,isWalk,osc}=RH;
 const {fr,el,star4,boxAt,sprT,astralBorderExit,drawExitEdgeFade}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_W=seq("cf_w_",4),K_STAR_R=seq("star_r_",4),K_STAR_V=seq("star_v_",4);
 const K_CREST_W=seq("crest_w_",5);
 const K_FLW_P=["s8.flw_p_2","s8.flw_p_3","s8.flw_p_4","s8.flw_p_5"];
 const K_FLW_B=["s8.flw_b_2","s8.flw_b_3","s8.flw_b_4","s8.flw_b_5"];
 const K_BMUSH_S=seq("bmush_s_",4),K_PMUSH_S=seq("pmush_s_",4);
 const K_DOJO_T=["village.sanc_tree_a","village.sanc_tree_b"];
 const K_BT_BLUE=seq("bt_blue_",5),K_BT_PURP=seq("bt_purp_",5);
 const K_WALL_F=seq("fc_w_wall_f",3),K_WALL_B=seq("fc_w_wall_b",3),K_NICHE_R=seq("niche_r_",3);
 const K_CRYST=seq("cryst_",8),K_CBRAZ_W=seq("cbraz_w_",8),K_CBRAZ_S=seq("cbraz_s_",8);
 const K_PAD_R=seq("pad_r_",4),K_PAD_V=seq("pad_v_",4);
 const K_BNR_WG=seq("banner_wg_",5),K_BNR_WR=seq("banner_wr_",5);

 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isLand=(s,r,c)=>{const t=getCell(s,r,c);return t===T_FLOOR||t===T_PATH||t===T_GRASS||t===T_BRIDGE||t===T_CAMP||t===T_ALTAR||t===T_FOUNTAIN||t===T_PASSAGE;};
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const cWall=(s,r,c)=>isWall(s,r,c)&&!astralBorderExit(s,r,c);
 const p9Key=(pre,n,sv,w,e)=>pre+(!n&&!w?"tl":!n&&!e?"tr":!sv&&!w?"bl":!sv&&!e?"br":!n?"t":!sv?"b":!w?"l":!e?"r":"c");

 /* Zones géométriques précises (synchronisées avec buildZ7) */
 const isSouthPortalDais=(r,c)=>r>=29&&r<=33&&c>=17&&c<=21;
 const isWestPortalDais=(r,c)=>r>=17&&r<=21&&c>=4&&c<=8;
 const isCentralSanctum=(r,c)=>r>=17&&r<=21&&c>=17&&c<=21;
 const isCampRug=(r,c)=>r>=20&&r<=22&&c>=13&&c<=16;
 const isGarden=(r,c)=>
  (r>=15&&r<=17&&c>=32&&c<=35)||
  (r>=22&&r<=23&&c>=30&&c<=32)||
  (r>=27&&r<=29&&c>=6&&c<=9)||
  (r>=32&&r<=33&&c>=3&&c<=5);

 const P_GOLD="253,224,71",P_AMBER="255,190,92",P_PLUM="216,132,218",P_CYAN="125,211,252",P_VIO="196,181,253";

 /* Helper local de recadrage propre (arbres 48×64, piliers 16×48 sans bandeau noir 7 px) */
 const _cleanCache=Object.create(null);
 function drawCrop(ctx,key,x,y,w,h,sx,sy,sw,sh){
  const a=(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
  if(!a||!a.isReady||!a.isReady(key))return false;
  if(typeof document==="undefined")return spr(ctx,key,x,y,w,h);
  let e=_cleanCache[key];
  if(!e){
   const isTree=key.indexOf("bt_")>=0;
   const c=document.createElement("canvas");c.width=Math.max(sx+sw,64)+2;c.height=Math.max(sy+sh,64)+2;
   const o=c.getContext("2d");
   if(o){o.imageSmoothingEnabled=false;a.drawTile(o,key,1,1,isTree?48:16,isTree?64:48);e=_cleanCache[key]=c;}
  }
  if(!e)return spr(ctx,key,x,y,w,h);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(e,1+sx,1+sy,sw,sh,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  return true;
 }

 /* 1. SOLS SOLAIRES NOBLES : IVOIRE/OR, SOCLES 5×5, TAPIS BIVOUAC & JARDINS */
 function drawEdgeRim(ctx,sx,sy,n,sv,w,e,hiCol,shCol){
  if(!n){fr(ctx,hiCol,sx,sy,T,2);fr(ctx,"rgba(255,252,226,0.52)",sx,sy,T,1);}
  if(!sv)fr(ctx,shCol,sx,sy+T-2,T,2);
  if(!w)fr(ctx,hiCol,sx,sy,2,T);
  if(!e)fr(ctx,shCol,sx+T-2,sy,2,T);
 }
 function drawGardenTile(ctx,sx,sy,r,c){
  const nG=isGarden(r-1,c),sG=isGarden(r+1,c),wG=isGarden(r,c-1),eG=isGarden(r,c+1);
  const h=tileHash(r,c,7013);
  sprT(ctx,"s8.eg_gold_c",sx,sy,"#3c563a");
  fr(ctx,"rgba(26,28,44,0.22)",sx,sy,T,T);
  if(h%7===0){ctx.save();ctx.globalAlpha=0.55;spr(ctx,"s8.eg_leaf_g",sx+4,sy+4,24,24);ctx.restore();}
  // Bordure en pierre ivoire/or biseautée autour de chaque parterre d'herbe
  if(!nG){fr(ctx,"rgba(245,222,168,0.78)",sx,sy,T,2);fr(ctx,"rgba(48,34,20,0.48)",sx,sy+2,T,1);}
  if(!sG){fr(ctx,"rgba(42,28,18,0.55)",sx,sy+T-2,T,2);fr(ctx,"rgba(245,214,132,0.50)",sx,sy+T-3,T,1);}
  if(!wG){fr(ctx,"rgba(245,222,168,0.72)",sx,sy,2,T);fr(ctx,"rgba(48,34,20,0.40)",sx+2,sy,1,T);}
  if(!eG){fr(ctx,"rgba(42,28,18,0.52)",sx+T-2,sy,2,T);fr(ctx,"rgba(245,214,132,0.44)",sx+T-3,sy,1,T);}
 }
 function drawDaisTile(ctx,sx,sy,r,c,t,isIn,keys,hiCol,subCol,twCol){
  const nD=isIn(r-1,c),sD=isIn(r+1,c),wD=isIn(r,c-1),eD=isIn(r,c+1);
  const corner=(!nD&&!wD)||(!nD&&!eD)||(!sD&&!wD)||(!sD&&!eD);
  const h=tileHash(r,c,7027);
  sprT(ctx,corner?keys[1]:keys[0],sx,sy,"#2e2246");
  fr(ctx,"rgba(22,18,48,0.18)",sx,sy,T,T);
  if(!nD){fr(ctx,hiCol,sx,sy,T,2);fr(ctx,subCol,sx,sy+2,T,1);}
  if(!sD){fr(ctx,hiCol,sx,sy+T-2,T,2);fr(ctx,subCol,sx,sy+T-3,T,1);}
  if(!wD){fr(ctx,hiCol,sx,sy,2,T);fr(ctx,subCol,sx+2,sy,1,T);}
  if(!eD){fr(ctx,hiCol,sx+T-2,sy,2,T);fr(ctx,subCol,sx+T-3,sy,1,T);}
  if(h%13===0){
   const tw=osc(t,2.0,r+c);
   if(tw>0.42)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,twCol);
  }
 }
 function drawCampRugTile(ctx,sx,sy,r,c){
  sprT(ctx,K_CF_W[0],sx,sy,"#4a3f54");
  const rk=(r===20?(c===13?"tl":c===16?"tr":"t"):r===22?(c===13?"bl":c===16?"br":"b"):(c===13?"l":c===16?"r":"m"));
  if(!sprClean(ctx,"s8.rug_red_"+rk,sx,sy,T,T)){
   fr(ctx,"#7c2434",sx,sy,T,T);
   fr(ctx,"rgba(253,224,71,0.55)",sx,sy,T,1);
  }
  fr(ctx,"rgba(255,220,148,0.08)",sx,sy,T,T);
 }
 function drawCloitreFloor(ctx,sx,sy,r,c,s,t){
  // 1. Parterres d'herbe sacrée (reste sous l'arbre même si clearGrassUnderDecors passe T_GRASS -> T_FLOOR)
  if(isGarden(r,c)){drawGardenTile(ctx,sx,sy,r,c);return;}
  // 2. Socle 5×5 Portail Sud (Z5 — prune/or solaire)
  if(isSouthPortalDais(r,c)){
   drawDaisTile(ctx,sx,sy,r,c,t,isSouthPortalDais,K_STAR_R,"rgba(253,224,71,0.80)","rgba(232,148,224,0.48)","rgba(254,240,138,0.68)");
   return;
  }
  // 3. Socle 5×5 Portail Ouest (Z6 — indigo/cyan stellaire)
  if(isWestPortalDais(r,c)){
   drawDaisTile(ctx,sx,sy,r,c,t,isWestPortalDais,K_STAR_V,"rgba(125,211,252,0.80)","rgba(253,224,71,0.44)","rgba(224,247,255,0.68)");
   return;
  }
  // 4. Sanctuaire central 5×5 (17..21 × 17..21)
  if(isCentralSanctum(r,c)){
   const nS=isCentralSanctum(r-1,c),sS=isCentralSanctum(r+1,c),wS=isCentralSanctum(r,c-1),eS=isCentralSanctum(r,c+1);
   const isC=(r===17||r===21)&&(c===17||c===21);
   sprT(ctx,isC?K_CREST_W[0]:K_STAR_R[0],sx,sy,"#3c2c48");
   fr(ctx,"rgba(24,18,46,0.16)",sx,sy,T,T);
   if(!nS){fr(ctx,"rgba(253,224,71,0.74)",sx,sy,T,2);fr(ctx,"rgba(255,250,210,0.46)",sx,sy+2,T,1);}
   if(!sS){fr(ctx,"rgba(253,224,71,0.60)",sx,sy+T-2,T,2);fr(ctx,"rgba(255,250,210,0.34)",sx,sy+T-3,T,1);}
   if(!wS){fr(ctx,"rgba(253,224,71,0.66)",sx,sy,2,T);fr(ctx,"rgba(255,250,210,0.38)",sx+2,sy,1,T);}
   if(!eS){fr(ctx,"rgba(253,224,71,0.66)",sx+T-2,sy,2,T);fr(ctx,"rgba(255,250,210,0.38)",sx+T-3,sy,1,T);}
   return;
  }
  // 5. Tapis de bivouac solaire cramoisi/or autour de campSpot (15,21)
  if(isCampRug(r,c)){drawCampRugTile(ctx,sx,sy,r,c);return;}

  // 6. Marbre ivoire/or noble 9-slice propre (ZÉRO damier !)
  const nL=s?isLand(s,r-1,c):true,sL=s?isLand(s,r+1,c):true,wL=s?isLand(s,r,c-1):true,eL=s?isLand(s,r,c+1):true;
  const edge=!nL||!sL||!wL||!eL;
  const h=tileHash(r,c,7039);
  if(edge)sprT(ctx,p9Key("s8.cfloor_w_",nL,sL,wL,eL),sx,sy,"#4a4152");
  else sprT(ctx,K_CF_W[0],sx,sy,"#4a4152");
  fr(ctx,"rgba(30,22,44,0.16)",sx,sy,T,T);
  if(edge)drawEdgeRim(ctx,sx,sy,nL,sL,wL,eL,"rgba(253,224,71,0.64)","rgba(38,26,18,0.52)");
  // Subtile variation d'éclat doré
  if(!edge&&h%31===0){
   const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c*0.8);
   if(tw>0.46)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(254,240,138,${(0.24+0.30*tw).toFixed(2)})`);
  }
 }

 /* 2. ESCALIERS CONTINUS IVOIRE/OR & ALLÉES SOLAIRES */
 function drawCloitreStair(ctx,sx,sy,r,c,box,t){
  const isL=c===box.x0,isR=c===box.x1,isT=r===box.y0,isB=r===box.y1;
  sprT(ctx,K_CF_W[0],sx,sy,"#4a4152");
  fr(ctx,"rgba(30,22,40,0.14)",sx,sy,T,T);
  // 4 marches continues ivoire/or par tuile, parfaitement alignées
  const stepH=8,padL=isL?5:0,padR=isR?5:0,sw=T-padL-padR;
  for(let i=0;i<4;i++){
   const yy=sy+i*stepH;
   fr(ctx,i&1?"#dfd0aa":"#eee1c2",sx+padL,yy,sw,stepH-2);
   fr(ctx,"rgba(255,250,224,0.62)",sx+padL,yy,sw,1);
   fr(ctx,"#6c5334",sx+padL,yy+stepH-2,sw,2);
  }
  // Limons latéraux sculptés en pierre dorée
  if(isL){
   fr(ctx,"#544028",sx,sy,5,T);
   fr(ctx,"#e8d19e",sx+1,sy,2,T);
   fr(ctx,"rgba(253,224,71,0.78)",sx+4,sy,1,T);
  }
  if(isR){
   fr(ctx,"#544028",sx+T-5,sy,5,T);
   fr(ctx,"#e8d19e",sx+T-3,sy,2,T);
   fr(ctx,"rgba(253,224,71,0.78)",sx+T-5,sy,1,T);
  }
  if(isT){
   const p=osc(t,2.2,c*0.6);
   fr(ctx,`rgba(${P_GOLD},${(0.60+0.20*p).toFixed(2)})`,sx+padL,sy,sw,2);
   fr(ctx,"rgba(255,252,226,0.72)",sx+padL,sy,sw,1);
  }
  if(isB)fr(ctx,"rgba(28,18,12,0.52)",sx+padL,sy+T-3,sw,3);
  return true;
 }
 function drawCloitrePath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawCloitreStair(ctx,sx,sy,r,c,st,t);
  if(isSouthPortalDais(r,c)||isWestPortalDais(r,c)||isCentralSanctum(r,c)||isCampRug(r,c)){
   drawCloitreFloor(ctx,sx,sy,r,c,s,t);
   return true;
  }
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const edge=!n||!sv||!w||!e;
  const onMainAxis=(c===19&&r>=2&&r<=33)||(r===19&&c>=9&&c<=32)||(c===30&&r>=2&&r<=19);
  if(onMainAxis&&!edge){
   const ax=(c===19||c===30)&&r!==19?r:c;
   sprT(ctx,ax%4===0?K_CF_W[2]:K_CF_W[0],sx,sy,"#54485c");
  }else{
   sprT(ctx,edge?p9Key("s8.cfloor_w_",n,sv,w,e):K_CF_W[0],sx,sy,"#54485c");
  }
  fr(ctx,"rgba(30,22,42,0.14)",sx,sy,T,T);
  const trim="rgba(253,224,71,0.56)",hi="rgba(255,250,214,0.58)";
  const nVoid=s&&r>1&&getCell(s,r-1,c)===T_HAZARD,sVoid=s&&r<s.grid.length-2&&getCell(s,r+1,c)===T_HAZARD;
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  // Balustrade dorée sur tout bord de chemin donnant directement sur le vide (ex. col 25 entre N et NE)
  if(nVoid&&!sprClean(ctx,"s8.rail_wh",sx,sy-3,T,11))fr(ctx,"#f5d378",sx,sy,T,3);
  if(sVoid&&!sprClean(ctx,"s8.rail_wh",sx,sy+T-11,T,11))fr(ctx,"#f5d378",sx,sy+T-3,T,3);
  if(onMainAxis&&((c===19||c===30?r:c)%6===0)){
   el(ctx,`rgba(${P_GOLD},${(0.22+0.12*osc(t,2.0,r+c)).toFixed(2)})`,sx+16,sy+16,2.2,2.2);
  }
  void nb;void th;return true;
 }

 /* 3. PONTS DE CRISTAL IVOIRE/OR (dalles plates cfloor_w/cf_w + rail_wh/wv UNIQUEMENT sur vide) */
 function drawCloitreBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const nVoid=!nB&&!nW,sVoid=!sB&&!sW,wVoid=!wB&&!wW,eVoid=!eB&&!eW;
  const isHoriz=(nVoid||sVoid)&&!(wVoid||eVoid);
  sprT(ctx,(nVoid||sVoid||wVoid||eVoid)?p9Key("s8.cfloor_w_",!nVoid,!sVoid,!wVoid,!eVoid):K_CF_W[0],sx,sy,"#52465a");
  fr(ctx,"rgba(30,22,42,0.14)",sx,sy,T,T);
  const gl=`rgba(${P_GOLD},${(0.14+0.08*osc(t,2.1,r*0.4+c*0.4)).toFixed(2)})`;
  if(isHoriz&&(r===19||r===31||r===6)){
   fr(ctx,gl,sx,sy+8,T,16);fr(ctx,"rgba(255,250,214,0.34)",sx,sy+15,T,2);
  }else if((wVoid||eVoid)&&(c===19||c===30)){
   fr(ctx,gl,sx+10,sy,12,T);fr(ctx,"rgba(255,250,214,0.34)",sx+15,sy,2,T);
  }
  if(nVoid){
   fr(ctx,"rgba(253,224,71,0.72)",sx,sy,T,2);
   if(!sprClean(ctx,"s8.rail_wh",sx,sy-3,T,11))fr(ctx,"#f5d378",sx,sy,T,3);
  }
  if(sVoid){
   fr(ctx,"rgba(22,16,28,0.60)",sx,sy+T-2,T,4);
   fr(ctx,"rgba(253,224,71,0.58)",sx,sy+T-3,T,1);
   if(!sprClean(ctx,"s8.rail_wh",sx,sy+T-11,T,11))fr(ctx,"#f5d378",sx,sy+T-3,T,3);
  }
  if(wVoid){
   fr(ctx,"rgba(253,224,71,0.68)",sx,sy,2,T);
   if(!sprClean(ctx,"s8.rail_wv",sx-1,sy,10,T))fr(ctx,"#f5d378",sx,sy,3,T);
  }
  if(eVoid){
   fr(ctx,"rgba(253,224,71,0.68)",sx+T-2,sy,2,T);
   if(!sprClean(ctx,"s8.rail_wv",sx+T-10,sy,10,T))fr(ctx,"#f5d378",sx+T-3,sy,3,T);
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawCloitreFloor(ctx,sx,sy,r,c,s,t);drawCloitrePath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE)return drawCloitreBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  if(tile===T_GRASS){drawGardenTile(ctx,sx,sy,r,c);return true;}
  drawCloitreFloor(ctx,sx,sy,r,c,s,t);
  if(isPathTile(tile))drawCloitrePath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. BIVOUAC SOLAIRE, ROSACE CENTRALE & DÉCORS EN VRAIES TUILES */
 function drawSolarCampfire(ctx,sx,sy,t){
  const cx=sx+16,cy=sy+17,p=osc(t,4.8,0.4),fl=Math.sin((t||0)*7.5)*1.6;
  drawGlow(ctx,cx,cy,62,P_AMBER,0.28+0.09*p);
  drawGlow(ctx,cx,cy,32,P_GOLD,0.28+0.10*osc(t,5.6,1.1));
  drawShadow(ctx,cx,cy+6,16,8,0.34);
  // Cercle de pierres ivoire/or autour du foyer
  for(let i=0;i<8;i++){
   const a=i*0.7854;
   el(ctx,i&1?"#c8b694":"#b8a07a",cx+Math.cos(a)*11.5,cy+4+Math.sin(a)*6.8,3.6,2.8);
   el(ctx,"#fff4d4",cx+Math.cos(a)*11.5,cy+2.8+Math.sin(a)*6.8,1.9,1.2);
  }
  // Lit de braises chaudes + bûches croisées
  el(ctx,"#4b1d18",cx,cy+4,9.5,5.2);
  el(ctx,"#b4381c",cx,cy+3.5,7.0,3.6);
  ctx.save();ctx.strokeStyle="#5c3622";ctx.lineWidth=3.2;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(cx-7,cy+6);ctx.lineTo(cx+7,cy+1);ctx.moveTo(cx-7,cy+1);ctx.lineTo(cx+7,cy+6);ctx.stroke();
  ctx.restore();
  // Flammes solaires multicouches animées
  const f4=Math.floor((t||0)*6)&3;
  if(!sprClean(ctx,"s8.flm_ro_"+f4,cx-9,cy-13,18,18)){
   el(ctx,"#f97316",cx,cy-1,6.5,8.5);
  }
  el(ctx,"rgba(249,115,22,0.88)",cx+fl*0.25,cy-1,5.2,7.4);
  el(ctx,"rgba(253,224,71,0.94)",cx-fl*0.2,cy-2,3.4,5.4);
  el(ctx,"#fffbe6",cx,cy-1,1.9,2.8);
  // Étincelles ascendantes douces
  for(let i=0;i<3;i++){
   const ph=((t||0)*1.3+i*0.33)%1;
   const ex=cx+Math.sin((t||0)*3.2+i*2.1)*6.5;
   const ey=cy-3-ph*22;
   star4(ctx,ex,ey,1.4*(1-ph*0.4),`rgba(254,240,138,${((1-ph)*0.85).toFixed(2)})`);
  }
 }
 function drawCloitreTree(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,701),kd=(it&&it.kind)||"dojo_blue",isP=kd==="purple"||kd==="mushroom";
  const sw=Math.sin((t||0)*1.1+c*0.8+r*0.4)*0.5;
  drawShadow(ctx,sx+16,sy+27,16,6.5,0.34);
  drawGlow(ctx,sx+16,sy-2,28,isP?P_VIO:P_CYAN,0.18+0.07*osc(t,1.6,h));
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
 function drawCloitrePillar(ctx,sx,sy,r,c,t){
  const p=osc(t,1.5,c+r);
  drawShadow(ctx,sx+16,sy+27,12,5,0.34);
  sprClean(ctx,"s8.plinth_r",sx+5,sy+13,22,16);
  // Crop obligatoire sy=8, sh=40 pour retirer le bandeau noir de 7 px en haut de fc_w_cpillar_v
  if(!drawCrop(ctx,"s8.fc_w_cpillar_v",sx+7,sy-22,18,44,0,8,16,40)){
   sprClean(ctx,"s8.d_pillar_w",sx+6,sy-20,20,44);
  }
  drawGlow(ctx,sx+16,sy-10,18,P_GOLD,0.16+0.06*p);
 }
 function drawCloitreBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,7127),f4=Math.floor((t||0)*6+h)&3,f8=Math.floor((t||0)*6+h)&7;
  // Brasiers cyan autour du Portail Ouest (Z6), dorés chaleureux partout ailleurs
  const isWest=c<=9&&r>=16&&r<=22;
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.36);
  if(!sprClean(ctx,(isWest?K_CBRAZ_S:K_CBRAZ_W)[f8],sx+4,sy-12,24,42)){
   sprClean(ctx,(isWest?"s8.braz_vb_":"s8.braz_ro_")+f4,sx+6,sy+8,20,20);
   sprClean(ctx,(isWest?"s8.flm_vb_":"s8.flm_ro_")+f4,sx+8,sy-4,16,16);
  }
  drawGlow(ctx,sx+16,sy+2,30,isWest?P_CYAN:"255,208,108",0.26+0.10*osc(t,5.0,h));
 }
 function drawCloitreLantern(ctx,sx,sy,r,c,t){
  // Vrai lampadaire solaire sur socle en pierre ivoire/or et mât en bronze doré
  const h=tileHash(r,c,7159),p=osc(t,2.8,h);
  drawShadow(ctx,sx+16,sy+27,10.5,4.5,0.36);
  fr(ctx,"#4a3724",sx+9,sy+22,14,6);
  fr(ctx,"#e8d19e",sx+10,sy+21,12,3);
  fr(ctx,"#fde047",sx+10,sy+22,12,1);
  fr(ctx,"#8a6822",sx+14,sy-8,4,30);
  fr(ctx,"#f5d378",sx+14,sy-8,1.5,30);
  fr(ctx,"#b68928",sx+10,sy-9,12,2.5);
  drawGlow(ctx,sx+16,sy-12,28,P_AMBER,0.32+0.10*p);
  el(ctx,"#fbbf24",sx+16,sy-12,4.8,5.5);
  el(ctx,"#fffbe0",sx+16,sy-12,2.6,3.2);
  fr(ctx,"#fde047",sx+13,sy-17,6,2);
 }
 function drawCloitreBanner(ctx,sx,sy,r,c,t,it,s){
  const h=tileHash(r,c,7177),f5=Math.floor((t||0)*2.2+h)%5;
  if(s&&SA.drawAstralBanner){
   SA.drawAstralBanner(ctx,sx,sy,r,c,t,{style:"gold",wallMounted:false},"sanctuaire_cloitre",s);
   return;
  }
  drawShadow(ctx,sx+16,sy+28,11,4.5,0.34);
  fr(ctx,"#4a3724",sx+10,sy+24,12,5);
  fr(ctx,"#fde047",sx+15,sy-16,2,40);
  sprClean(ctx,(h&1?K_BNR_WG:K_BNR_WR)[f5],sx+7,sy-9,18,32);
  void it;
 }
 function drawCloitreCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,7193),p=osc(t,2.3+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.5+h)*1.8,f4=Math.floor((t||0)*4+(h&3))&3;
  drawShadow(ctx,sx+16,sy+26,11,4.8,0.32);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-10,24,38);
  sprClean(ctx,"s8.orb_ro_"+f4,sx+8,sy-10+bob,16,16);
  drawGlow(ctx,sx+16,sy+8+bob*0.4,24,P_GOLD,0.22+0.10*p);
  if(p>0.64)star4(ctx,sx+16,sy-2+bob,2.4,"#fffbe0");
 }
 function drawCloitreProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,7219),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3;
  if(kd==="celestial_sundial"){
   const cx=sx+16,cy=sy+16,ang=(t||0)*0.45+h,p=osc(t,1.8,h);
   drawShadow(ctx,cx,cy+10,13,5.5,0.34);
   // Socle cylindrique ivoire/or + cadran solaire circulaire gravé
   el(ctx,"#544028",cx,cy+6,12,6.5);
   fr(ctx,"#6c5334",cx-12,cy-1,24,7);
   el(ctx,"#d8c296",cx,cy-1,12,7);
   el(ctx,"#f5e4be",cx,cy-1,10,5.6);
   ctx.save();ctx.strokeStyle="#8a6822";ctx.lineWidth=1.1;
   ctx.beginPath();ctx.ellipse(cx,cy-1,7.8,4.2,0,0,6.2832);ctx.stroke();
   for(let i=0;i<8;i++){const a=i*0.7854;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*5.5,cy-1+Math.sin(a)*2.9);ctx.lineTo(cx+Math.cos(a)*8.2,cy-1+Math.sin(a)*4.4);ctx.stroke();}
   ctx.strokeStyle="#b68928";ctx.lineWidth=1.8;
   ctx.beginPath();ctx.moveTo(cx,cy-1);ctx.lineTo(cx+Math.cos(ang)*6.2,cy-1+Math.sin(ang)*3.3);ctx.stroke();
   ctx.restore();
   el(ctx,"#fde047",cx,cy-1,1.8,1.5);
   drawGlow(ctx,cx,cy-2,22,P_GOLD,0.20+0.07*p);
   return;
  }
  if(kd==="star_shard"){
   drawShadow(ctx,sx+16,sy+25,9,4,0.28);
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
  trees:a=>drawCloitreTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it),
  pillars:a=>drawCloitrePillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{kind:"solar"}),a.th),
  crystals:a=>drawCloitreCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawCloitreBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>drawCloitreLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>drawCloitreBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.s),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawCloitreProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawCloitreScatter(ctx,sx,sy,r,c,tile,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,7253);
  if(tile===T_GRASS){
   // Vraies fleurs lumineuses flw_b_2..5 / flw_p_2..5 (ZÉRO 0..1 !) uniquement sur herbe dégagée
   if(h%5===0)sprClean(ctx,(h&1?K_FLW_P:K_FLW_B)[h%4],sx+7,sy+8,16,16);
   else if(h%13===0)sprClean(ctx,(h&1?K_BMUSH_S:K_PMUSH_S)[h&3],sx+7,sy+9,16,16);
   return;
  }
  if(tile===T_FLOOR&&!isCampRug(r,c)&&!isGarden(r,c)&&h%29===0&&osc(t,2.0,h)>0.46){
   star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.7,"rgba(254,240,138,0.72)");
  }
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(tile===T_CAMP)drawSolarCampfire(ctx,sx,sy,t);
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||54,P_GOLD,P_AMBER,t*0.8,i*1.3);
    if(c===19&&r===19){
     const cx=sx+16,cy=sy+16,p=osc(t,2.1,0);
     el(ctx,"#544028",cx,cy,18,16);
     el(ctx,"rgba(253,224,71,0.72)",cx,cy,16.5,14.5);
     ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,15,13,0,0,6.2832);ctx.clip();
     sprClean(ctx,K_PAD_R[Math.floor(t*3)&3],cx-18,cy-18,36,36);
     ctx.restore();
     drawGlow(ctx,cx,cy,44,P_GOLD,0.26+0.09*p);
     el(ctx,"rgba(255,250,210,0.62)",cx,cy,5.5,5);
    }
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th,s});}
  else drawCloitreScatter(ctx,sx,sy,r,c,tile,idx,t);
  return true;
 }

 /* 5. PORTAILS LUMINEUX (S→Z5 prune/or, O→Z6 indigo/cyan) & HAUTES HERBES DORÉES */
 function drawCloitrePortal(ctx,sx,sy,r,c,t,warm){
  const cx=sx+16,cy=sy+16,f=Math.floor((t||0)*4)&3,p=osc(t,3.0,r*0.7+c*0.9);
  const c1=warm?P_PLUM:"56,189,248",c2=warm?P_GOLD:P_VIO;
  drawGlow(ctx,cx,cy,62,c1,0.38+0.14*p);
  drawGlow(ctx,cx,cy,34,c2,0.34+0.12*p);
  drawRuneCircle(ctx,cx,cy,44,c2,c1,(t||0)*1.3,r+c);
  drawRuneCircle(ctx,cx,cy,26,c1,c2,-(t||0)*1.9,r+c+1);
  // Clipping circulaire propre du pad runique (zéro carré anguleux !)
  el(ctx,`rgba(${c2},0.55)`,cx,cy,19.5,19.5);
  ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,18,18,0,0,6.2832);ctx.clip();
  sprClean(ctx,(warm?K_PAD_R:K_PAD_V)[f],sx-4,sy-4,T+8,T+8);
  ctx.restore();
  el(ctx,`rgba(${c1},${(0.46+0.18*p).toFixed(2)})`,cx,cy,16,16);
  el(ctx,`rgba(${c2},${(0.56+0.18*p).toFixed(2)})`,cx,cy,11.5,11.5);
  el(ctx,`rgba(255,252,235,${(0.84+0.16*p).toFixed(2)})`,cx,cy,6.2,6.2);
  sprClean(ctx,(warm?"s8.orb_ro_":"s8.orb_vb_")+f,sx+4,sy+2,24,24);
  for(let i=0;i<6;i++){
   const a=(t||0)*2.0+i*1.0472;
   star4(ctx,cx+Math.cos(a)*28,cy+Math.sin(a)*22,2.5,warm?(i&1?"#fde68a":"#f5d0fe"):(i&1?"#fde68a":"#bae6fd"));
  }
 }
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;
  const t=(rc&&rc.t)||0;
  if(tile===T_PASSAGE){
   const psg=ex&&ex.psgInfo,kd=(psg&&psg.kind)||(ex&&ex.pKind)||"";
   if(kd==="astral_portal"){
    const arr=Boolean(psg&&psg.id&&(psg.id.endsWith("_1")||!/_\d+$/.test(psg.id)));
    if(arr)drawCloitrePortal(ctx,sx,sy,r,c,t,r>=25);
    return true;
   }
   return false;
  }
  if(tile!==T_GRASS)return false;
  const pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?5.6:2.2),h=tileHash(r,c,7297),wind=Math.sin(t*1.7+c*0.65+r*0.45)*1.4;
  el(ctx,"rgba(34,42,24,0.22)",sx+16,sy+24,10.5,4.2);
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<5;i++){
   const bx=sx+7+i*4.5+((h+i*5)%3)-1,by=sy+23+((i+h)&1)*1.8,lean=(i-2)*1.5+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=5.2+((h+i*3)%3)*1.1;
   ctx.strokeStyle=i%3===0?"#466a42":i%3===1?"#9eb86b":"#f8ebb2";ctx.lineWidth=i===1||i===3?1.7:1.2;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.4,by-th2*0.6,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%4===0)el(ctx,"rgba(254,240,138,0.76)",sx+11+(h%10),sy+19+((h>>3)%4),1.4,1.4);
  return true;
 }

 /* 6. MURS PIERRE DORÉE EN VRAIES TUILES */
 function drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
  if(s&&astralBorderExit(s,r,c))return true;
  if(s){nW=cWall(s,r-1,c);sW=cWall(s,r+1,c);wW=cWall(s,r,c-1);eW=cWall(s,r,c+1);}
  const h=tileHash(r,c,7331);
  if(sW){
   sprT(ctx,"s8.fc_w_roof_c",sx,sy,"#3c3450");
   fr(ctx,"rgba(24,18,44,0.28)",sx,sy,T,T);
  }else{
   sprT(ctx,K_WALL_F[c%3],sx,sy,"#3c3450");
   spr(ctx,K_WALL_B[c%3],sx,sy+16,T,16);
   fr(ctx,"rgba(24,18,44,0.24)",sx,sy,T,T);
   fr(ctx,"#f5d378",sx,sy+1,T,2);
   if(c%5===2)sprClean(ctx,K_NICHE_R[h%3],sx+8,sy+10,16,18);
   else if(c%6===3)sprClean(ctx,K_CREST_W[(r+c)%5],sx+8,sy+12,16,16);
  }
  if(!nW)fr(ctx,"#fde047",sx,sy,T,2);
  if(!wW)fr(ctx,"rgba(18,14,34,0.55)",sx,sy,2,T);
  if(!eW)fr(ctx,"rgba(18,14,34,0.55)",sx+T-2,sy,2,T);
  void t;void th;return true;
 }

 /* 7. AMBIANCE SOLAIRE CHAUDE : HALO ZÉNITHAL & LUCIOLES D'OR */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  drawGlow(ctx,w*0.5,h*0.04,w*0.54,P_GOLD,0.12+0.04*osc(t,1.1,0.3));
  const mg=ctx.createLinearGradient(0,0,0,h*0.36);
  mg.addColorStop(0,"rgba(253,224,71,0.08)");
  mg.addColorStop(1,"rgba(253,224,71,0)");
  ctx.fillStyle=mg;ctx.fillRect(0,0,w,h*0.36);
  for(let i=0;i<6;i++){
   const sd=(i*1664525+1013904223)>>>0;
   const bx=(((sd%w)+t*(i&1?5.6:-4.4)+Math.sin(t*1.4+i*1.9)*14-cx*0.40)%w+w)%w;
   const by=((((sd>>>8)%h)+Math.cos(t*1.3+i*2.1)*12+Math.sin(t*0.7+i)*7-cy*0.40)%h+h)%h;
   const fl=Math.abs(Math.sin(t*7.8+i*2.0)),ww=1.4+fl*2.2;
   drawGlow(ctx,bx,by,10,P_GOLD,0.22+0.10*fl);
   ctx.fillStyle=i%2===0?"#fef08a":"#fde68a";
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.5,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.5,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fffbe0",bx-0.6,by-0.8,1.2,1.6);
  }
 }

 const api={VERSION:"V8.0-v83",drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_cloitre",api);
 WE.SANCTUAIRE_CLOITRE=api;
})();
