/* BIOME 8 — SANCTUAIRE ASTRAL : Z8 PONT DE L'ÉTHER (v83 — Refonte Visuelle)
   Grand viaduc suspendu dans l'abîme étoilé (38×38, Île 3) en 100 % vraies tuiles
   liste blanche : transition chromatique épique argent-azur (Sud vers Z6) ->
   saphir & indigo étoilé (Grand Palier Central & Balcons de Cristal O/E) ->
   ivoire & or solaire (Nord vers Z9 et aile SE vers Z7).
   Zéro marble_v_c (créneaux), zéro damier cloud_b, zéro cbridge creux/écrasé,
   ponts plats cfloor_s/w + balustrades rail_vh/vv/wh/wv UNIQUEMENT sur le vide,
   escalier continu biseauté ivoire/or, piliers recadrés (sy=8, sh=40),
   lampadaires sur socle, bannières sur mâts dorés, fleurs flw_b/p_2..5 sur herbe. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isPath,isWalk,osc}=RH;
 const {fr,el,star4,boxAt,sprT,astralBorderExit,drawExitEdgeFade}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_S=seq("cf_s_",4),K_CF_W=seq("cf_w_",4);
 const K_STAR_V=seq("star_v_",4),K_STAR_R=seq("star_r_",4);
 const K_CREST_S=seq("crest_s_",5),K_CREST_W=seq("crest_w_",5);
 const K_FLW_B=["s8.flw_b_2","s8.flw_b_3","s8.flw_b_4","s8.flw_b_5"];
 const K_FLW_P=["s8.flw_p_2","s8.flw_p_3","s8.flw_p_4","s8.flw_p_5"];
 const K_BMUSH_S=seq("bmush_s_",4),K_DOJO_T=["village.sanc_tree_a","village.sanc_tree_b"];
 const K_BT_BLUE=seq("bt_blue_",5),K_CRYST=seq("cryst_",8);
 const K_CBRAZ_S=seq("cbraz_s_",8),K_CBRAZ_W=seq("cbraz_w_",8);
 const K_PAD_V=seq("pad_v_",4),K_SWIRL=seq("ether_swirl_",4);
 const K_BNR_SG=seq("banner_sg_",5),K_BNR_SR=seq("banner_sr_",5);
 const K_BNR_WG=seq("banner_wg_",5),K_BNR_WR=seq("banner_wr_",5);

 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isLand=(s,r,c)=>{const t=getCell(s,r,c);return t===T_FLOOR||t===T_PATH||t===T_GRASS||t===T_BRIDGE||t===T_CAMP||t===T_ALTAR||t===T_FOUNTAIN||t===T_PASSAGE;};
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isAbyss=(s,r,c)=>Boolean(s&&r>=0&&c>=0&&r<s.grid.length&&c<s.grid[0].length&&getCell(s,r,c)===T_HAZARD);
 const p9Key=(pre,n,sv,w,e)=>pre+(!n&&!w?"tl":!n&&!e?"tr":!sv&&!w?"bl":!sv&&!e?"br":!n?"t":!sv?"b":!w?"l":!e?"r":"c");

 /* Zones géométriques précises (synchronisées avec buildZ8) */
 const isNorthAbutment=r=>r<=8;
 const isSolarWing=(r,c)=>isNorthAbutment(r)||(r>=29&&c>=26);
 const isCentralSanctum=(r,c)=>r>=13&&r<=17&&c>=17&&c<=21;
 const isWestBalconyDais=(r,c)=>r>=13&&r<=17&&c>=4&&c<=8;
 const isEastBalconyDais=(r,c)=>r>=13&&r<=17&&c>=30&&c<=34;
 const isTreasureAlcove=(r,c)=>r>=30&&r<=33&&c>=30&&c<=32;
 const isGarden=(r,c)=>(r>=30&&r<=33&&c>=12&&c<=14)||(r>=34&&r<=35&&c>=20&&c<=24);

 const P_CYAN="125,211,252",P_ICE="216,244,255",P_GOLD="253,224,71",P_AMBER="255,196,96",P_VIO="196,181,253";

 /* Recadrage propre (piliers 16×48 sans bandeau noir de 7 px, arbres 48×64) */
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

 /* 1. SOLS DU VIADUC : ARGENT-AZUR -> SAPHIR ÉTOILÉ -> IVOIRE/OR SOLAIRE */
 function drawEdgeRim(ctx,sx,sy,n,sv,w,e,hiCol,shCol){
  if(!n){fr(ctx,hiCol,sx,sy,T,2);fr(ctx,"rgba(255,252,236,0.52)",sx,sy,T,1);}
  if(!sv)fr(ctx,shCol,sx,sy+T-2,T,2);
  if(!w)fr(ctx,hiCol,sx,sy,2,T);
  if(!e)fr(ctx,shCol,sx+T-2,sy,2,T);
 }
 function drawGardenTile(ctx,sx,sy,r,c){
  const nG=isGarden(r-1,c),sG=isGarden(r+1,c),wG=isGarden(r,c-1),eG=isGarden(r,c+1);
  const h=tileHash(r,c,8017);
  sprT(ctx,"s8.egb_teal_c",sx,sy,"#184256");
  fr(ctx,"rgba(10,28,56,0.28)",sx,sy,T,T);
  if(h%6===0){ctx.save();ctx.globalAlpha=0.52;spr(ctx,"s8.egb_leaf_t",sx+4,sy+4,24,24);ctx.restore();}
  // Margelle en pierre argent-azur biseautée autour de chaque jardinière
  if(!nG){fr(ctx,"rgba(196,226,252,0.78)",sx,sy,T,2);fr(ctx,"rgba(12,24,52,0.48)",sx,sy+2,T,1);}
  if(!sG){fr(ctx,"rgba(12,24,52,0.58)",sx,sy+T-2,T,2);fr(ctx,"rgba(125,211,252,0.48)",sx,sy+T-3,T,1);}
  if(!wG){fr(ctx,"rgba(196,226,252,0.72)",sx,sy,2,T);fr(ctx,"rgba(12,24,52,0.42)",sx+2,sy,1,T);}
  if(!eG){fr(ctx,"rgba(12,24,52,0.54)",sx+T-2,sy,2,T);fr(ctx,"rgba(125,211,252,0.42)",sx+T-3,sy,1,T);}
 }
 function drawDaisTile(ctx,sx,sy,r,c,t,isIn,keys,crestKey,hiCol,subCol,twCol){
  const nD=isIn(r-1,c),sD=isIn(r+1,c),wD=isIn(r,c-1),eD=isIn(r,c+1);
  const corner=(!nD&&!wD)||(!nD&&!eD)||(!sD&&!wD)||(!sD&&!eD);
  const h=tileHash(r,c,8029);
  // keys[1] (star_v_1 / star_r_1) = vraie dalle plate lisse sans bordure verticale !
  sprT(ctx,corner?crestKey:keys[1],sx,sy,"#202a4e");
  fr(ctx,"rgba(14,20,50,0.16)",sx,sy,T,T);
  if(!nD){fr(ctx,hiCol,sx,sy,T,2);fr(ctx,subCol,sx,sy+2,T,1);}
  if(!sD){fr(ctx,hiCol,sx,sy+T-2,T,2);fr(ctx,subCol,sx,sy+T-3,T,1);}
  if(!wD){fr(ctx,hiCol,sx,sy,2,T);fr(ctx,subCol,sx+2,sy,1,T);}
  if(!eD){fr(ctx,hiCol,sx+T-2,sy,2,T);fr(ctx,subCol,sx+T-3,sy,1,T);}
  if(h%13===0){
   const tw=osc(t,1.9+(h%3)*0.3,r+c*0.8);
   if(tw>0.42)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,twCol);
  }
 }
 function drawPlatformRails(ctx,sx,sy,r,c,s,warm){
  // Balustrades décoratives le long du bord Sud/Nord donnant sur l'abîme (jamais devant un passage ni un pont !)
  if(!s||isBridge(s,r,c))return;
  const rH=warm?"s8.rail_wh":"s8.rail_vh";
  if(r===35&&c>=19&&c<=25&&isAbyss(s,r+1,c)){
   if(!sprClean(ctx,rH,sx,sy+T-11,T,11))fr(ctx,"#7dd3fc",sx,sy+T-3,T,3);
  }else if(r===26&&(c===14||c===15||c===16||c===22||c===23||c===24)&&isAbyss(s,r+1,c)){
   if(!sprClean(ctx,rH,sx,sy+T-11,T,11))fr(ctx,"#7dd3fc",sx,sy+T-3,T,3);
  }else if(r===22&&(c===14||c===15||c===16||c===22||c===23||c===24)&&isAbyss(s,r-1,c)){
   if(!sprClean(ctx,rH,sx,sy-3,T,11))fr(ctx,"#7dd3fc",sx,sy,T,3);
  }else if(r===18&&(c===4||c===5||c===6||c===7||c===8||c===30||c===31||c===32||c===33||c===34)&&isAbyss(s,r+1,c)){
   if(!sprClean(ctx,rH,sx,sy+T-11,T,11))fr(ctx,"#7dd3fc",sx,sy+T-3,T,3);
  }else if(r===12&&(c===4||c===5||c===6||c===7||c===8||c===30||c===31||c===32||c===33||c===34)&&isAbyss(s,r-1,c)){
   if(!sprClean(ctx,rH,sx,sy-3,T,11))fr(ctx,"#7dd3fc",sx,sy,T,3);
  }
 }
 function drawPontFloor(ctx,sx,sy,r,c,s,t){
  // 1. Parterres d'herbe sacrée (préservés même sous l'arbre après clearGrassUnderDecors)
  if(isGarden(r,c)){drawGardenTile(ctx,sx,sy,r,c);return;}
  // 2. Sanctum central 5×5 (indigo étoilé + liseré cyan/or)
  if(isCentralSanctum(r,c)){
   drawDaisTile(ctx,sx,sy,r,c,t,isCentralSanctum,K_STAR_V,K_CREST_S[0],"rgba(125,211,252,0.82)","rgba(253,224,71,0.48)","rgba(224,248,255,0.72)");
   return;
  }
  // 3. Médaillons de cristal Ouest & Est (symétrie parfaite)
  if(isWestBalconyDais(r,c)){
   drawDaisTile(ctx,sx,sy,r,c,t,isWestBalconyDais,K_STAR_V,K_CREST_S[0],"rgba(125,211,252,0.76)","rgba(196,181,253,0.44)","rgba(216,244,255,0.70)");
   return;
  }
  if(isEastBalconyDais(r,c)){
   drawDaisTile(ctx,sx,sy,r,c,t,isEastBalconyDais,K_STAR_V,K_CREST_S[0],"rgba(125,211,252,0.76)","rgba(253,224,71,0.46)","rgba(254,240,138,0.72)");
   return;
  }
  // 4. Alcôve trésor dorée SE (annonce le Cloître Solaire Z7)
  if(isTreasureAlcove(r,c)){
   drawDaisTile(ctx,sx,sy,r,c,t,isTreasureAlcove,K_STAR_R,K_CREST_W[0],"rgba(253,224,71,0.80)","rgba(245,180,108,0.44)","rgba(254,240,138,0.70)");
   return;
  }

  // 5. Dallage 9-slice propre : ivoire/or au Nord & aile SE, argent-azur partout ailleurs (ZÉRO damier !)
  const warm=isSolarWing(r,c);
  const nL=s?isLand(s,r-1,c):true,sL=s?isLand(s,r+1,c):true,wL=s?isLand(s,r,c-1):true,eL=s?isLand(s,r,c+1):true;
  const edge=!nL||!sL||!wL||!eL;
  const h=tileHash(r,c,8053);
  if(warm){
   sprT(ctx,edge?p9Key("s8.cfloor_w_",nL,sL,wL,eL):K_CF_W[0],sx,sy,"#4a4152");
   fr(ctx,"rgba(28,22,42,0.16)",sx,sy,T,T);
   if(edge)drawEdgeRim(ctx,sx,sy,nL,sL,wL,eL,"rgba(253,224,71,0.68)","rgba(38,26,18,0.52)");
  }else{
   sprT(ctx,edge?p9Key("s8.cfloor_s_",nL,sL,wL,eL):K_CF_S[0],sx,sy,"#20345c");
   fr(ctx,"rgba(14,26,64,0.22)",sx,sy,T,T);
   if(edge)drawEdgeRim(ctx,sx,sy,nL,sL,wL,eL,"rgba(125,211,252,0.66)","rgba(10,18,44,0.56)");
  }
  // Liseré doré subtil et dégradé de jonction entre l'aile SE (Z7) et la culée Sud (Z6)
  if(r>=29&&c===26){
   const gr=ctx.createLinearGradient(sx,sy,sx+10,sy);
   gr.addColorStop(0,"rgba(125,211,252,0.20)");gr.addColorStop(0.5,"rgba(253,224,71,0.34)");gr.addColorStop(1,"rgba(253,224,71,0)");
   ctx.fillStyle=gr;ctx.fillRect(sx,sy,10,T);
  }
  // Scintillements stellaires rares et délicats
  if(!edge&&h%29===0){
   const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c*0.8);
   if(tw>0.46)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,warm?`rgba(254,240,138,${(0.24+0.30*tw).toFixed(2)})`:`rgba(210,242,255,${(0.24+0.30*tw).toFixed(2)})`);
  }
 }

 /* 2. ESCALIER MONUMENTAL CONTINU (TRANSITION AZUR -> OR) & CHAUSSÉE CÉLESTE */
 function drawPontStair(ctx,sx,sy,r,c,box,t){
  const isL=c===box.x0,isR=c===box.x1,isT=r===box.y0,isB=r===box.y1;
  sprT(ctx,K_CF_W[0],sx,sy,"#4a4152");
  fr(ctx,"rgba(24,18,38,0.14)",sx,sy,T,T);
  const stepH=8,padL=isL?5:0,padR=isR?5:0,sw=T-padL-padR;
  for(let i=0;i<4;i++){
   const yy=sy+i*stepH;
   // Dégradé subtil : marches hautes ivoire/or, marches basses légèrement plus fraîches
   const hi=r===box.y0?(i&1?"#dfd0aa":"#eee1c2"):r===box.y1?(i&1?"#cbd5e6":"#dce4f2"):(i&1?"#d7d2cc":"#e6e0d2");
   fr(ctx,hi,sx+padL,yy,sw,stepH-2);
   fr(ctx,"rgba(255,252,232,0.64)",sx+padL,yy,sw,1);
   fr(ctx,r===box.y1?"#47557a":"#6b5336",sx+padL,yy+stepH-2,sw,2);
  }
  if(isL){
   fr(ctx,"#544028",sx,sy,5,T);
   fr(ctx,"#e8d19e",sx+1,sy,2,T);
   fr(ctx,"rgba(253,224,71,0.82)",sx+4,sy,1,T);
  }
  if(isR){
   fr(ctx,"#544028",sx+T-5,sy,5,T);
   fr(ctx,"#e8d19e",sx+T-3,sy,2,T);
   fr(ctx,"rgba(253,224,71,0.82)",sx+T-5,sy,1,T);
  }
  if(isT){
   const p=osc(t,2.2,c*0.6);
   fr(ctx,`rgba(${P_GOLD},${(0.62+0.20*p).toFixed(2)})`,sx+padL,sy,sw,2);
   fr(ctx,"rgba(255,252,226,0.74)",sx+padL,sy,sw,1);
  }
  if(isB)fr(ctx,"rgba(16,22,48,0.52)",sx+padL,sy+T-3,sw,3);
  return true;
 }

 function drawPontPath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawPontStair(ctx,sx,sy,r,c,st,t);
  if(isCentralSanctum(r,c)||isWestBalconyDais(r,c)||isEastBalconyDais(r,c)||isTreasureAlcove(r,c)){
   drawPontFloor(ctx,sx,sy,r,c,s,t);
   return true;
  }
  const warm=isSolarWing(r,c);
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const edge=!n||!sv||!w||!e;
  const onNS=c===19&&r>=2&&r<=33,onEW=r===15&&c>=6&&c<=32;
  const onZ6=c===16&&r>=31&&r<=36,onZ7=c===28&&r>=31&&r<=36;
  const onMain=onNS||onEW||onZ6||onZ7;
  if(warm){
   sprT(ctx,edge?p9Key("s8.cfloor_w_",n,sv,w,e):(onMain&&((onZ7?r:c)%4===0)?K_CF_W[2]:K_CF_W[0]),sx,sy,"#52465a");
   fr(ctx,"rgba(28,22,42,0.14)",sx,sy,T,T);
  }else{
   sprT(ctx,edge?p9Key("s8.cfloor_s_",n,sv,w,e):(onMain&&((onNS||onZ6?r:c)%4===0)?K_CF_S[2]:K_CF_S[0]),sx,sy,"#28426e");
   fr(ctx,"rgba(14,28,68,0.18)",sx,sy,T,T);
  }
  // Fil d'éther axial discret sur la chaussée royale du viaduc
  const p=osc(t,2.0,r*0.35+c*0.35);
  if(onNS&&!onEW){
   const rgb=r<=10?P_GOLD:P_CYAN;
   fr(ctx,`rgba(${rgb},${(0.14+0.07*p).toFixed(2)})`,sx+11,sy,10,T);
   fr(ctx,`rgba(${r<=10?"255,250,214":P_ICE},0.28)`,sx+15,sy,2,T);
  }else if(onEW&&!onNS){
   fr(ctx,`rgba(${P_CYAN},${(0.14+0.07*p).toFixed(2)})`,sx,sy+11,T,10);
   fr(ctx,`rgba(${P_ICE},0.28)`,sx,sy+15,T,2);
  }else if(onZ6){
   fr(ctx,`rgba(${P_CYAN},${(0.16+0.07*p).toFixed(2)})`,sx+12,sy,8,T);
  }else if(onZ7){
   fr(ctx,`rgba(${P_GOLD},${(0.16+0.07*p).toFixed(2)})`,sx+12,sy,8,T);
  }
  // Bordures ciselées de la chaussée
  const trim=warm?"rgba(253,224,71,0.58)":"rgba(125,211,252,0.56)";
  const hi=warm?"rgba(255,250,214,0.62)":"rgba(224,244,255,0.56)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  // Subtle sparkle along axis
  if(onMain&&((onEW?c:r)%5===0)){
   el(ctx,`rgba(${warm?P_GOLD:P_ICE},${(0.22+0.12*p).toFixed(2)})`,sx+16,sy+16,2.1,2.1);
  }
  void nb;void th;return true;
 }

 /* 3. GRAND VIADUC & PONTS TRANSVERSAUX (DECK PLAT cfloor_s/w + BALUSTRADES UNIQUEMENT SUR VIDE) */
 function drawPontBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const nVoid=!nB&&!nW,sVoid=!sB&&!sW,wVoid=!wB&&!wW,eVoid=!eB&&!eW;
  const isHoriz=(nVoid||sVoid)&&!(wVoid||eVoid);
  const warm=r<=9; // Transition naturelle du viaduc vers l'or solaire à l'approche de la Culée Nord !
  const p=osc(t,2.1,r*0.45+c*0.45);
  const pre=warm?"s8.cfloor_w_":"s8.cfloor_s_";
  const kFlat=warm?K_CF_W[0]:K_CF_S[0];
  sprT(ctx,(nVoid||sVoid||wVoid||eVoid)?p9Key(pre,!nVoid,!sVoid,!wVoid,!eVoid):kFlat,sx,sy,warm?"#4e4258":"#243d6b");
  fr(ctx,warm?"rgba(28,22,42,0.14)":"rgba(14,30,72,0.20)",sx,sy,T,T);
  // Ruban lumineux central guidant le regard à travers l'abîme étoilé
  if(isHoriz&&r===15){
   fr(ctx,`rgba(${P_CYAN},${(0.20+0.09*p).toFixed(2)})`,sx,sy+10,T,12);
   fr(ctx,"rgba(224,244,255,0.34)",sx,sy+15,T,2);
  }else if((wVoid||eVoid)&&c===19){
   const rgb=warm?P_GOLD:P_CYAN;
   fr(ctx,`rgba(${rgb},${(0.20+0.09*p).toFixed(2)})`,sx+10,sy,12,T);
   fr(ctx,`rgba(${warm?"255,250,214":"224,244,255"},0.36)`,sx+15,sy,2,T);
  }
  // Balustrades UNIQUEMENT face au vide étoilé (jamais en travers d'une jonction !)
  const rH=warm?"s8.rail_wh":"s8.rail_vh",rV=warm?"s8.rail_wv":"s8.rail_vv";
  const rimCol=warm?"rgba(253,224,71,0.74)":"rgba(125,211,252,0.72)";
  const fbCol=warm?"#f5d378":"#7dd3fc";
  if(nVoid){
   fr(ctx,rimCol,sx,sy,T,2);
   if(!sprClean(ctx,rH,sx,sy-3,T,11))fr(ctx,fbCol,sx,sy,T,3);
  }
  if(sVoid){
   // Corniche / tablier ombré sous les ponts horizontaux pour ancrer le viaduc dans le vide
   fr(ctx,"rgba(8,14,36,0.68)",sx,sy+T-2,T,7);
   fr(ctx,warm?"#4e4030":"#1e3460",sx,sy+T-1,T,4);
   fr(ctx,rimCol,sx,sy+T-3,T,1);
   if(!sprClean(ctx,rH,sx,sy+T-11,T,11))fr(ctx,fbCol,sx,sy+T-3,T,3);
  }
  if(wVoid){
   fr(ctx,rimCol,sx,sy,2,T);
   if(!sprClean(ctx,rV,sx-1,sy,10,T))fr(ctx,fbCol,sx,sy,3,T);
   if(r%2===0)el(ctx,`rgba(${warm?"254,240,138":P_ICE},${(0.55+0.25*p).toFixed(2)})`,sx+2,sy+16,1.6,1.6);
  }
  if(eVoid){
   fr(ctx,rimCol,sx+T-2,sy,2,T);
   if(!sprClean(ctx,rV,sx+T-10,sy,10,T))fr(ctx,fbCol,sx+T-3,sy,3,T);
   if(r%2===0)el(ctx,`rgba(${warm?"254,240,138":P_ICE},${(0.55+0.25*p).toFixed(2)})`,sx+T-2,sy+16,1.6,1.6);
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawPontFloor(ctx,sx,sy,r,c,s,t);drawPontPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){
   RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
   if(s&&isAbyss(s,r-1,c)&&isAbyss(s,r+1,c)&&isAbyss(s,r,c-1)&&isAbyss(s,r,c+1)){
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
  if(tile===T_GRASS){drawGardenTile(ctx,sx,sy,r,c);drawPlatformRails(ctx,sx,sy,r,c,s,isSolarWing(r,c));return true;}
  drawPontFloor(ctx,sx,sy,r,c,s,t);
  if(isPathTile(tile))drawPontPath(ctx,sx,sy,r,c,nb,th,s,t);
  drawPlatformRails(ctx,sx,sy,r,c,s,isSolarWing(r,c));
  return true;
 }

 /* 4. DÉCORS DU VIADUC EN VRAIES TUILES (RECADRÉS, ANCRÉS & HARMONISÉS) */
 function drawPontTree(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,8161),sw=Math.sin((t||0)*1.1+c*0.8+r*0.4)*0.5;
  drawShadow(ctx,sx+16,sy+27,16,6.5,0.34);
  drawGlow(ctx,sx+16,sy-2,28,P_CYAN,0.20+0.07*osc(t,1.6,h));
  let ok=spr(ctx,K_DOJO_T[h&1],sx-6+sw*0.4,sy-30,44,62);
  if(!ok){
   const k=K_BT_BLUE[h%5];
   if(drawCrop(ctx,k,sx-8+sw*0.4,sy+14,48,16,0,48,48,16)){
    drawCrop(ctx,k,sx-8+sw*0.4,sy-29,48,45,0,0,48,45);
    ok=true;
   }
  }
  if(!ok)sprClean(ctx,"s8.bmush_md_0",sx+4,sy-10,24,38);
  if(osc(t,2.0+(h%3)*0.4,h&31)>0.46)star4(ctx,sx+7+(h%18)+sw,sy-14+((h>>3)%14),1.9,"#bae6fd");
  void it;
 }
 function drawPontPillar(ctx,sx,sy,r,c,t){
  const g=isSolarWing(r,c),p=osc(t,1.5,c+r);
  drawShadow(ctx,sx+16,sy+27,12,5,0.34);
  if(!g&&spr(ctx,"village.sanc_pillar_tall",sx+7,sy-24,18,52)){
   drawGlow(ctx,sx+16,sy-2,18,P_CYAN,0.16+0.06*p);
   return;
  }
  sprClean(ctx,g?"s8.plinth_r":"s8.plinth_v",sx+5,sy+13,22,16);
  // Crop obligatoire sy=8, sh=40 pour supprimer le bandeau noir de 7 px en haut
  if(!drawCrop(ctx,g?"s8.fc_w_cpillar_v":"s8.fc_s_cpillar_v",sx+7,sy-22,18,44,0,8,16,40)){
   sprClean(ctx,g?"s8.d_pillar_w":"s8.d_pillar_v",sx+6,sy-20,20,44);
  }
  drawGlow(ctx,sx+16,sy-10,18,g?P_GOLD:P_CYAN,0.16+0.06*p);
 }
 function drawPontBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,8179),f4=Math.floor((t||0)*6+h)&3,f8=Math.floor((t||0)*6+h)&7;
  const warm=isSolarWing(r,c);
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.36);
  if(!sprClean(ctx,(warm?K_CBRAZ_W:K_CBRAZ_S)[f8],sx+4,sy-12,24,42)){
   sprClean(ctx,(warm?"s8.braz_ro_":"s8.braz_vb_")+f4,sx+6,sy+8,20,20);
   sprClean(ctx,(warm?"s8.flm_ro_":"s8.flm_vb_")+f4,sx+8,sy-4,16,16);
  }
  drawGlow(ctx,sx+16,sy+2,30,warm?"255,208,108":"56,189,248",0.26+0.10*osc(t,5.0,h));
 }
 function drawPontLantern(ctx,sx,sy,r,c,t){
  // Vrai lampadaire céleste/solaire sur socle de pierre et mât doré (zéro applique flottante !)
  const h=tileHash(r,c,8191),p=osc(t,2.8,h);
  const warm=isSolarWing(r,c);
  drawShadow(ctx,sx+16,sy+27,10.5,4.5,0.36);
  fr(ctx,warm?"#4a3724":"#1f2f54",sx+9,sy+22,14,6);
  fr(ctx,warm?"#e8d19e":"#3a5486",sx+10,sy+21,12,3);
  fr(ctx,warm?"#fde047":"#7dd3fc",sx+10,sy+22,12,1);
  fr(ctx,warm?"#8a6822":"#466294",sx+14,sy-8,4,30);
  fr(ctx,warm?"#f5d378":"#bae6fd",sx+14,sy-8,1.5,30);
  fr(ctx,warm?"#b68928":"#5a78ad",sx+10,sy-9,12,2.5);
  drawGlow(ctx,sx+16,sy-12,28,warm?P_AMBER:P_CYAN,0.32+0.10*p);
  el(ctx,warm?"#fbbf24":"#38bdf8",sx+16,sy-12,4.8,5.5);
  el(ctx,warm?"#fffbe0":"#e0f8ff",sx+16,sy-12,2.6,3.2);
  fr(ctx,warm?"#fde047":"#bae6fd",sx+13,sy-17,6,2);
 }
 function drawPontBanner(ctx,sx,sy,r,c,t,it,s){
  const h=tileHash(r,c,8209),f5=Math.floor((t||0)*2.2+h)%5,w=isSolarWing(r,c);
  if(s&&SA.drawAstralBanner){
   SA.drawAstralBanner(ctx,sx,sy,r,c,t,{style:w?"gold":"silver",wallMounted:false},"sanctuaire_pont",s);
   return;
  }
  drawShadow(ctx,sx+16,sy+28,11,4.5,0.34);
  fr(ctx,"#1f2d4f",sx+10,sy+24,12,5);
  fr(ctx,"#f5d378",sx+15,sy-16,2,40);
  sprClean(ctx,(w?(h&1?K_BNR_WG:K_BNR_WR):(h&1?K_BNR_SG:K_BNR_SR))[f5],sx+7,sy-9,18,32);
  void it;
 }
 function drawPontCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,8221),warm=isSolarWing(r,c),p=osc(t,2.3+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.5+h)*1.8,f4=Math.floor((t||0)*4+(h&3))&3;
  drawShadow(ctx,sx+16,sy+26,11,4.8,0.32);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-10,24,38);
  sprClean(ctx,(warm?"s8.orb_ro_":"s8.orb_rb_")+f4,sx+8,sy-10+bob,16,16);
  drawGlow(ctx,sx+16,sy+8+bob*0.4,24,warm?P_GOLD:P_CYAN,0.22+0.10*p);
  if(p>0.64)star4(ctx,sx+16,sy-2+bob,2.4,warm?"#fffbe0":"#e0f8ff");
 }
 function drawPontProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,8233),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3,warm=isSolarWing(r,c);
  if(kd==="celestial_sundial"){
   const cx=sx+16,cy=sy+16,ang=(t||0)*0.45+h,p=osc(t,1.8,h);
   drawShadow(ctx,cx,cy+10,13,5.5,0.34);
   el(ctx,"#283a62",cx,cy+6,12,6.5);
   fr(ctx,"#3c5482",cx-12,cy-1,24,7);
   el(ctx,"#9ec2e6",cx,cy-1,12,7);
   el(ctx,"#d8ecff",cx,cy-1,10,5.6);
   ctx.save();ctx.strokeStyle="#4668a0";ctx.lineWidth=1.1;
   ctx.beginPath();ctx.ellipse(cx,cy-1,7.8,4.2,0,0,6.2832);ctx.stroke();
   for(let i=0;i<8;i++){const a=i*0.7854;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*5.5,cy-1+Math.sin(a)*2.9);ctx.lineTo(cx+Math.cos(a)*8.2,cy-1+Math.sin(a)*4.4);ctx.stroke();}
   ctx.strokeStyle="#f5d378";ctx.lineWidth=1.8;
   ctx.beginPath();ctx.moveTo(cx,cy-1);ctx.lineTo(cx+Math.cos(ang)*6.2,cy-1+Math.sin(ang)*3.3);ctx.stroke();
   ctx.restore();
   el(ctx,"#fde047",cx,cy-1,1.8,1.5);
   drawGlow(ctx,cx,cy-2,22,P_CYAN,0.20+0.07*p);
   return;
  }
  if(kd==="star_shard"){
   drawShadow(ctx,sx+16,sy+25,9,4,0.26);
   sprClean(ctx,K_CRYST[h&7],sx+7,sy+2,18,26);
   sprClean(ctx,(warm?"s8.orb_ro_":"s8.orb_rb_")+f4,sx+10,sy-4,12,12);
   drawGlow(ctx,sx+16,sy+15,20,warm?P_GOLD:P_ICE,0.22+0.08*osc(t,2.6,h));
   return;
  }
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
  sprClean(ctx,warm?"s8.d_ped_w":"s8.d_ped_v",sx+7,sy+8,18,20);
  sprClean(ctx,(warm?"s8.orb_ro_":"s8.orb_vb_")+f4,sx+10,sy+1,12,12);
  drawGlow(ctx,sx+16,sy+8,16,warm?P_GOLD:P_CYAN,0.18+0.06*osc(t,2.2,h));
 }

 const DECAL_MAP={
  trees:a=>drawPontTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it),
  pillars:a=>drawPontPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isSolarWing(a.r,a.c)?Object.assign({},a.it,{style:"gold"}):a.it,a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isNorthAbutment(a.r)?Object.assign({},a.it,{kind:"solar"}):a.it,a.th),
  crystals:a=>drawPontCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawPontBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>drawPontLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>drawPontBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.s),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawPontProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawPontScatter(ctx,sx,sy,r,c,tile,idx,t){
  const h=tileHash(r,c,8237);
  if(tile===T_GRASS){
   // Vraies fleurs lumineuses flw_b_2..5 / flw_p_2..5 (ZÉRO 0..1) épanouies dans les jardinières !
   if(h%2===0)sprClean(ctx,(h&1?K_FLW_P:K_FLW_B)[(h>>1)%4],sx+7,sy+8,16,16);
   else if(h%5===0)sprClean(ctx,K_BMUSH_S[h&3],sx+8,sy+10,16,16);
   return;
  }
  if(idx&&idx.keepOut[c+","+r])return;
  if(tile===T_FLOOR&&!isGarden(r,c)&&h%31===0&&osc(t,2.0,h)>0.46){
   star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.7,isSolarWing(r,c)?"rgba(254,240,138,0.72)":"rgba(216,244,255,0.74)");
  }
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th),f4=Math.floor(t*3.2)&3;
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    const cx=sx+16,cy=sy+16,p=osc(t,2.0,0.2);
    drawRuneCircle(ctx,cx,cy,rc0.r||52,P_CYAN,P_GOLD,t*0.9,i*1.3);
    // Médaillon astral circulaire proprement découpé (zéro coins carrés !)
    el(ctx,"#1c2a50",cx,cy,21,19);
    el(ctx,"rgba(125,211,252,0.72)",cx,cy,19.5,17.5);
    ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,18,16,0,0,6.2832);ctx.clip();
    sprClean(ctx,K_PAD_V[f4],cx-19,cy-19,38,38);
    ctx.globalAlpha=0.45;
    sprClean(ctx,K_SWIRL[f4],cx-22,cy-18,44,36);
    ctx.restore();
    drawGlow(ctx,cx,cy,46,P_VIO,0.22+0.07*p);
    drawGlow(ctx,cx,cy,32,P_CYAN,0.26+0.08*p);
    drawGlow(ctx,cx,cy-2,18,P_GOLD,0.16+0.06*osc(t,2.4,0.8));
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th,s});}
  else drawPontScatter(ctx,sx,sy,r,c,tile,idx,t);
  return true;
 }

 /* 5. HAUTES HERBES ÉTOILÉES DOUCES (LAISSE T_PASSAGE À SA.drawReliefTile) */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;
  if(tile!==T_GRASS)return false;
  const t=(rc&&rc.t)||0,pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?5.6:2.2),h=tileHash(r,c,8273),wind=Math.sin(t*1.7+c*0.65+r*0.45)*1.4;
  el(ctx,"rgba(8,28,48,0.22)",sx+16,sy+24,10.5,4.2);
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<5;i++){
   const bx=sx+7+i*4.5+((h+i*5)%3)-1,by=sy+23+((i+h)&1)*1.8,lean=(i-2)*1.5+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=5.2+((h+i*3)%3)*1.1;
   ctx.strokeStyle=i%3===0?"#24718a":i%3===1?"#7dd3fc":"#e0f8ff";ctx.lineWidth=i===1||i===3?1.7:1.2;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.4,by-th2*0.6,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%3===0)el(ctx,"rgba(216,248,255,0.78)",sx+11+(h%10),sy+19+((h>>3)%4),1.4,1.4);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 6. AMBIANCE ABYSSALE : BRUME AZUR AU SUD, HALO SOLAIRE AU NORD, ÉTOILES & LUCIOLES */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  const mg=ctx.createLinearGradient(0,h*0.66,0,h);
  mg.addColorStop(0,"rgba(125,211,252,0)");
  mg.addColorStop(1,"rgba(125,211,252,0.07)");
  ctx.fillStyle=mg;ctx.fillRect(0,h*0.66,w,h*0.34);
  drawGlow(ctx,w*0.5,h*0.04,w*0.48,P_GOLD,0.09+0.03*osc(t,1.2,0.4));
  for(let si=0;si<8;si++){
   const sd=(si*9301+49297)>>>0,tw=osc(t,1.6+(si%3)*0.5,sd&31);
   if(tw<0.48)continue;
   const sxp=(((sd%w)-cx*0.35)%w+w)%w,syp=((((sd>>>8)%h)-cy*0.35)%h+h)%h;
   star4(ctx,sxp,syp,2.2+(tw-0.48)*4.0,`rgba(${si&1?"214,244,255":"255,238,176"},${((tw-0.44)*1.18).toFixed(2)})`);
  }
 }

 const api={VERSION:"V8.0-v83",drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_pont",api);
 WE.SANCTUAIRE_PONT=api;
})();
