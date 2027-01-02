/* BIOME 8 — SANCTUAIRE ASTRAL : Z3 DEGRÉS CÉLESTES (v83 — refonte visuelle)
   Terrasses flottantes (40×40) en progression argent-azur -> ivoire-or autour de l'îlot du gardien.
   100 % tuiles liste blanche : cf_s/cf_w, cfloor_s/cfloor_w 9-slice, star_v, dstair_v/w,
   rail_vh/vv/wh/wv, flw_b/p_2..5, sanc_tree_a/b, bt_blue, piliers recadrés (sy=7, sh=41).
   Zéro marble_v_c/marble_r_c, zéro cloud_b_c/p_c en damier, zéro cbridge écrasé, zéro wt_amb. */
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
 const K_CF_W=["s8.cf_w_0","s8.cf_w_1","s8.cf_w_2"];
 const K_CF_S=["s8.cf_s_0","s8.cf_s_1","s8.cf_s_2"];
 const K_STAR_V=seq("star_v_",4);
 const K_FLW_B=["s8.flw_b_2","s8.flw_b_3","s8.flw_b_4","s8.flw_b_5"];
 const K_FLW_P=["s8.flw_p_2","s8.flw_p_3","s8.flw_p_4","s8.flw_p_5"];
 const K_BMUSH_S=seq("bmush_s_",4);
 const K_CREST_W=seq("crest_w_",2),K_CREST_S=seq("crest_s_",2);
 const K_PAD_R=seq("pad_r_",4);
 const K_BT_BLUE=seq("bt_blue_",5);
 const K_DOJO_T=["village.sanc_tree_a","village.sanc_tree_b"];

 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isVoid=(s,r,c)=>{const t=getCell(s,r,c);return t===T_HAZARD||t===null||t===undefined;};
 const isGrass=(s,r,c)=>getCell(s,r,c)===T_GRASS;
 const isGuardianIsle=(r,c)=>r>=14&&r<=26&&c>=14&&c<=26;
 const isSolarTerrace=r=>r<=12;
 const isWestWing=(r,c)=>c<=11&&r>=13&&r<=27;
 const isEastWing=(r,c)=>c>=29&&r>=13&&r<=27;
 const isWarmDecor=(r,c)=>isSolarTerrace(r)||isGuardianIsle(r,c);
 const p9=(pre,n,sv,w,e)=>pre+(!n&&!w?"tl":!n&&!e?"tr":!sv&&!w?"bl":!sv&&!e?"br":!n?"t":!sv?"b":!w?"l":!e?"r":"c");
 const P_CYAN="125,211,252",P_GOLD="253,224,71",P_VIO="196,181,253";

 /* Helper crop mis en cache (évite le bandeau noir de 7 px sur fc_*_cpillar_v) */
 const _cropCache=Object.create(null);
 function drawCrop(ctx,key,x,y,w,h,sx,sy,sw,sh){
  const a=(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
  if(!a||!a.isReady||!a.isReady(key))return false;
  if(typeof document==="undefined")return spr(ctx,key,x,y,w,h);
  const ck=key+":"+sx+","+sy+","+sw+","+sh;
  let e=_cropCache[ck];
  if(!e){
   const cv=document.createElement("canvas");
   cv.width=sw+2;cv.height=sh+2;
   const o=cv.getContext("2d");
   if(o){o.imageSmoothingEnabled=false;a.drawTile(o,key,1-sx,1-sy,sw+sx,sh+sy);e=_cropCache[ck]=cv;}
  }
  if(!e)return spr(ctx,key,x,y,w,h);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(e,1,1,sw,sh,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  return true;
 }
 function drawTrim(ctx,sx,sy,n,sv,w,e,mainCol,hiCol){
  if(!n){fr(ctx,mainCol,sx,sy,T,2);if(hiCol)fr(ctx,hiCol,sx,sy+2,T,1);}
  if(!sv)fr(ctx,mainCol,sx,sy+T-2,T,2);
  if(!w){fr(ctx,mainCol,sx,sy,2,T);if(hiCol)fr(ctx,hiCol,sx+2,sy,1,T);}
  if(!e)fr(ctx,mainCol,sx+T-2,sy,2,T);
 }
 function drawVoidRim(ctx,sx,sy,nV,sV,wV,eV,warm){
  const hi=warm?"rgba(255,244,196,0.52)":"rgba(186,232,255,0.48)";
  const edge=warm?"rgba(245,208,108,0.62)":"rgba(125,211,252,0.58)";
  if(nV){fr(ctx,edge,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(sV){fr(ctx,"rgba(8,14,34,0.50)",sx,sy+T-2,T,2);fr(ctx,edge,sx,sy+T-3,T,1);}
  if(wV){fr(ctx,edge,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(eV){fr(ctx,"rgba(8,14,34,0.42)",sx+T-2,sy,2,T);fr(ctx,edge,sx+T-3,sy,1,T);}
 }

 /* 1. SOLS MULTI-TERRASSES HARMONIEUX (MARBRE, ÉTOILES & JARDIN) */
 function drawGardenBedTile(ctx,sx,sy,r,c,s,warm,east){
  const h=tileHash(r,c,3209);
  const nG=isGrass(s,r-1,c),sG=isGrass(s,r+1,c),wG=isGrass(s,r,c-1),eG=isGrass(s,r,c+1);
  // Base verte/sauge veloutée sans tuile feuille carrée ni couture interne
  sprT(ctx,"s8.egb_teal_c",sx,sy,warm?"#2d5952":"#1c4654");
  fr(ctx,warm?"rgba(74,98,52,0.38)":"rgba(14,48,62,0.24)",sx,sy,T,T);
  if(h%5===0)fr(ctx,warm?"rgba(253,230,138,0.05)":"rgba(125,211,252,0.05)",sx,sy,T,T);
  if(east)return; // Dans le jardin de l'aile Est, l'herbe se fond sans bordure de bac !
  const curb=warm?"rgba(235,212,158,0.82)":"rgba(176,204,232,0.78)";
  const shade="rgba(12,22,48,0.42)";
  if(!nG){fr(ctx,curb,sx,sy,T,2);fr(ctx,shade,sx,sy+2,T,1);}
  if(!sG){fr(ctx,shade,sx,sy+T-3,T,1);fr(ctx,curb,sx,sy+T-2,T,2);}
  if(!wG){fr(ctx,curb,sx,sy,2,T);fr(ctx,shade,sx+2,sy,1,T);}
  if(!eG){fr(ctx,shade,sx+T-3,sy,1,T);fr(ctx,curb,sx+T-2,sy,2,T);}
 }

 function drawDegresFloor(ctx,sx,sy,r,c,t,s,tile){
  const h=tileHash(r,c,3037),wv=Math.sin(r*0.26+c*0.22)+Math.cos(r*0.21-c*0.28);
  const nV=isVoid(s,r-1,c),sV=isVoid(s,r+1,c),wV=isVoid(s,r,c-1),eV=isVoid(s,r,c+1);
  const onRim=nV||sV||wV||eV;
  if(tile===T_GRASS){
   drawGardenBedTile(ctx,sx,sy,r,c,s,isSolarTerrace(r),isEastWing(r,c));
   return;
  }
  if(isSolarTerrace(r)){
   // Terrasse haute solaire : marbre ivoire/or radieux et lisse
   const key=onRim?p9("s8.cfloor_w_",!nV,!sV,!wV,!eV):(((r===5||r===9)&&(c===12||c===28||c===16||c===24))?K_CREST_W[0]:(h%9===0?K_CF_W[2]:(h%5===0?K_CF_W[1]:K_CF_W[0])));
   sprT(ctx,key,sx,sy,"#3c3a5c");
   fr(ctx,"rgba(24,22,52,0.18)",sx,sy,T,T);
   if(wv>0.55)fr(ctx,"rgba(254,240,138,0.06)",sx,sy,T,T);
   if(onRim)drawVoidRim(ctx,sx,sy,nV,sV,wV,eV,true);
   if(h%23===0){const tw=osc(t,1.8+(h%3)*0.3,r+c);if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(254,240,138,${(0.24+0.34*tw).toFixed(2)})`);}
   return;
  }
  if(isGuardianIsle(r,c)){
   // Îlot octogonal du Gardien : parvis royal ivoire/or avec anneau sacré
   const dist=Math.hypot(c-20,r-20);
   const corner=(r===16||r===24)&&(c===16||c===24);
   const diagIn=(r===17||r===23)&&(c===17||c===23);
   const key=onRim?p9("s8.cfloor_w_",!nV,!sV,!wV,!eV):(corner?K_CREST_W[0]:(diagIn?K_CF_W[2]:(h%7===0?K_CF_W[1]:K_CF_W[0])));
   sprT(ctx,key,sx,sy,"#353258");
   fr(ctx,"rgba(22,20,52,0.19)",sx,sy,T,T);
   if(dist>=4.2&&dist<=5.15){
    fr(ctx,`rgba(253,224,71,${(0.14+0.07*osc(t,1.9,dist)).toFixed(2)})`,sx,sy,T,T);
    fr(ctx,"rgba(255,248,200,0.22)",sx+1,sy+1,T-2,1);
   }else if(dist>=2.8&&dist<=3.6){
    fr(ctx,"rgba(125,211,252,0.09)",sx,sy,T,T);
   }
   if(onRim)drawVoidRim(ctx,sx,sy,nV,sV,wV,eV,true);
   if(h%19===0){const tw=osc(t,2.0,r*1.3+c*0.9);if(tw>0.46)star4(ctx,sx+11+(h%10),sy+11+((h>>3)%10),1.4+tw,`rgba(253,230,138,${(0.24+0.32*tw).toFixed(2)})`);}
   return;
  }
  if(isWestWing(r,c)){
   // Aile Ouest (vers Z4 Voûtes Astrales) : pierre étoilée indigo veloutée bordée de marbre argenté
   if(onRim){
    sprT(ctx,p9("s8.cfloor_s_",!nV,!sV,!wV,!eV),sx,sy,"#242c5c");
    fr(ctx,"rgba(24,20,66,0.26)",sx,sy,T,T);
    drawVoidRim(ctx,sx,sy,nV,sV,wV,eV,false);
   }else{
    sprT(ctx,K_STAR_V[h&3],sx,sy,"#282356");
    fr(ctx,"rgba(20,16,58,0.22)",sx,sy,T,T);
    if(h%13===0)fr(ctx,"rgba(196,181,253,0.06)",sx+3,sy+3,T-6,T-6);
   }
   if(h%21===0){const tw=osc(t,1.9,r+c*1.4);if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(216,198,255,${(0.24+0.34*tw).toFixed(2)})`);}
   return;
  }
  if(isEastWing(r,c)){
   // Aile Est (vers Z5 Jardins Suspendus) : terrasse argentée entourant une prairie émeraude veloutée
   if(onRim){
    sprT(ctx,p9("s8.cfloor_s_",!nV,!sV,!wV,!eV),sx,sy,"#213b52");
    fr(ctx,"rgba(14,32,58,0.26)",sx,sy,T,T);
    drawVoidRim(ctx,sx,sy,nV,sV,wV,eV,false);
   }else{
    sprT(ctx,"s8.egb_teal_c",sx,sy,"#1c484c");
    fr(ctx,"rgba(14,48,62,0.24)",sx,sy,T,T);
    if(wv>0.45)fr(ctx,"rgba(74,222,128,0.07)",sx,sy,T,T);
    else if(wv<-0.45)fr(ctx,"rgba(14,38,54,0.10)",sx,sy,T,T);
   }
   if(h%23===0){const tw=osc(t,2.0,r*0.9+c);if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(220,252,231,${(0.24+0.30*tw).toFixed(2)})`);}
   return;
  }
  // Terrasse basse Sud (argent & azur — transition depuis Île 1 Z1/Z2)
  const key=onRim?p9("s8.cfloor_s_",!nV,!sV,!wV,!eV):(((r===34||r===35)&&(c===16||c===24))?K_CREST_S[0]:(h%11===0?K_CF_S[2]:(h%6===0?K_CF_S[1]:K_CF_S[0])));
  sprT(ctx,key,sx,sy,"#1e315c");
  fr(ctx,"rgba(14,28,64,0.22)",sx,sy,T,T);
  if(wv>0.6)fr(ctx,"rgba(125,211,252,0.05)",sx,sy,T,T);
  if(onRim)drawVoidRim(ctx,sx,sy,nV,sV,wV,eV,false);
  if(h%25===0){const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c);if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(186,238,255,${(0.22+0.32*tw).toFixed(2)})`);}
 }

 /* 2. GRANDS ESCALIERS 9-SLICE (DORÉS N / AZUR S) & PROMENADES EN MARBRE */
 function drawDegresStair(ctx,sx,sy,r,c,box,t){
  const lx=c-box.x0,ly=r-box.y0,wC=box.x1-box.x0,hR=box.y1-box.y0;
  const gold=box.y0<20;
  const sN=ly===0,sS=ly===hR,sW=lx===0,sE=lx===wC;
  const suf=sN&&sW?"tl":sN&&sE?"tr":sS&&sW?"bl":sS&&sE?"br":sN?"t":sS?"b":sW?"l":sE?"r":"c";
  sprT(ctx,gold?K_CF_W[0]:K_CF_S[0],sx,sy,gold?"#3d3b66":"#293f6e");
  if(!sprClean(ctx,(gold?"s8.dstair_w_":"s8.dstair_v_")+suf,sx,sy,T,T)&&!spr(ctx,gold?"s8.stair_w":"s8.stair_s",sx,sy,T,T)){
   fr(ctx,gold?"#6b5a42":"#3b598a",sx,sy,T,T);
  }
  fr(ctx,gold?"rgba(253,224,71,0.12)":"rgba(125,211,252,0.12)",sx,sy,T,T);
  if(sN){
   const p=osc(t,2.2,c*0.6);
   fr(ctx,`rgba(${gold?P_GOLD:P_CYAN},${(0.46+0.18*p).toFixed(2)})`,sx,sy,T,2);
   fr(ctx,gold?"rgba(255,248,200,0.48)":"rgba(224,242,254,0.44)",sx,sy+2,T,1);
  }
  if(sS)fr(ctx,"rgba(8,12,32,0.42)",sx,sy+T-3,T,3);
  if(sW)fr(ctx,gold?"rgba(253,224,71,0.34)":"rgba(125,211,252,0.34)",sx,sy,2,T);
  if(sE)fr(ctx,gold?"rgba(253,224,71,0.34)":"rgba(125,211,252,0.34)",sx+T-2,sy,2,T);
  return true;
 }

 function drawDegresPath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawDegresStair(ctx,sx,sy,r,c,st,t);
  const gold=isSolarTerrace(r)||isGuardianIsle(r,c);
  const west=isWestWing(r,c);
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const edge=!n||!sv||!w||!e;
  const centerRun=(c===20&&r>=2&&r<=37)||(r===20&&c>=2&&c<=37)||(c===31&&r>=33&&r<=37)||(r===32&&c>=13&&c<=27);
  if(gold){
   const k=centerRun?((r+c)%3===0?K_CREST_W[1]:K_CF_W[2]):K_CF_W[0];
   sprT(ctx,k,sx,sy,"#453f5e");
   fr(ctx,"rgba(28,22,48,0.16)",sx,sy,T,T);
   if(centerRun)fr(ctx,"rgba(253,224,71,0.10)",sx,sy,T,T);
   drawTrim(ctx,sx,sy,n,sv,w,e,"rgba(253,224,71,0.62)","rgba(255,248,200,0.58)");
  }else{
   const k=centerRun?((r+c)%3===0?K_CREST_S[1]:K_CF_S[2]):K_CF_S[0];
   sprT(ctx,k,sx,sy,"#293f6e");
   fr(ctx,west?"rgba(32,20,68,0.22)":"rgba(14,32,72,0.18)",sx,sy,T,T);
   if(centerRun)fr(ctx,west?"rgba(196,181,253,0.12)":"rgba(125,211,252,0.10)",sx,sy,T,T);
   drawTrim(ctx,sx,sy,n,sv,w,e,west?"rgba(196,181,253,0.58)":"rgba(125,211,252,0.54)",west?"rgba(233,213,255,0.48)":"rgba(224,242,254,0.48)");
  }
  if(centerRun&&(r+c)%4===0){
   el(ctx,`rgba(${gold?P_GOLD:west?P_VIO:P_CYAN},${(0.18+0.12*osc(t,2.0,r*0.7+c*0.5)).toFixed(2)})`,sx+16,sy+16,2.2,2.2);
  }
  void nb;void th;return true;
 }

 /* 3. PONTS DE MARBRE CONTINU (OR SUR LE PARVIS DU GARDIEN, ARGENT/AZUR AU SUD & FLANCS) */
 function drawDegresBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const nVoid=!nB&&!nW,sVoid=!sB&&!sW,wVoid=!wB&&!wW,eVoid=!eB&&!eW;
  const gold=(r<=15)||(r>=19&&r<=21&&c>=11&&c<=29);
  const horiz=(r>=19&&r<=21);
  // Deck plat, uniforme et continu en vraies dalles cf_w_0 / cf_s_0 (JAMAIS fc_*_cbridge ni cbridge écrasé)
  sprT(ctx,gold?K_CF_W[0]:K_CF_S[0],sx,sy,gold?"#473f5e":"#243d6b");
  fr(ctx,gold?"rgba(28,22,48,0.16)":"rgba(14,32,72,0.18)",sx,sy,T,T);
  // Ruban lumineux central suivant strictement l'axe de traversée
  const gl=`rgba(${gold?P_GOLD:P_CYAN},${(0.18+0.10*osc(t,2.2,r*0.5+c*0.5)).toFixed(2)})`;
  const hi=gold?"rgba(255,248,200,0.30)":"rgba(224,242,254,0.28)";
  if(horiz){
   if(r===20){fr(ctx,gl,sx,sy+10,T,12);fr(ctx,hi,sx,sy+15,T,2);}
  }else{
   if(c===20){fr(ctx,gl,sx+10,sy,12,T);fr(ctx,hi,sx+15,sy,2,T);}
   else if(c===6||c===33){fr(ctx,gl,sx+T-6,sy,6,T);fr(ctx,hi,sx+T-2,sy,2,T);}
   else if(c===7||c===34){fr(ctx,gl,sx,sy,6,T);fr(ctx,hi,sx,sy,2,T);}
  }
  // Balustrades UNIQUEMENT sur les bords donnant sur le vide
  const rH=gold?"s8.rail_wh":"s8.rail_vh",rV=gold?"s8.rail_wv":"s8.rail_vv";
  const rCol=gold?"#f5d378":"#7dd3fc",eCol=gold?"rgba(253,224,71,0.68)":"rgba(125,211,252,0.66)";
  if(nVoid){
   fr(ctx,eCol,sx,sy,T,2);
   if(!sprClean(ctx,rH,sx,sy-3,T,11))fr(ctx,rCol,sx,sy,T,3);
  }
  if(sVoid){
   fr(ctx,"rgba(8,14,34,0.60)",sx,sy+T-2,T,4);
   fr(ctx,eCol,sx,sy+T-3,T,1);
   if(!sprClean(ctx,rH,sx,sy+T-11,T,11))fr(ctx,rCol,sx,sy+T-3,T,3);
  }
  if(wVoid){
   fr(ctx,eCol,sx,sy,2,T);
   if(!sprClean(ctx,rV,sx-1,sy,10,T))fr(ctx,rCol,sx,sy,3,T);
  }
  if(eVoid){
   fr(ctx,eCol,sx+T-2,sy,2,T);
   if(!sprClean(ctx,rV,sx+T-10,sy,10,T))fr(ctx,rCol,sx+T-3,sy,3,T);
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawDegresFloor(ctx,sx,sy,r,c,t,s,T_FLOOR);drawDegresPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE)return drawDegresBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawDegresFloor(ctx,sx,sy,r,c,t,s,tile);
  if(tile!==T_GRASS&&isPathTile(tile))drawDegresPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. DÉCORS PROPRES (PILIERS RECADRÉS, ARBRES COMPLETS, BANNIÈRES SUR MÂT) */
 function drawDegresTree(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,701),sw=Math.sin((t||0)*1.1+c*0.8+r*0.4)*0.5;
  const east=isEastWing(r,c),west=isWestWing(r,c);
  // Petit parterre de mousse/terre sous l'arbre lorsqu'il est posé sur pierre (0 T_GRASS en dessous)
  if(!east){
   el(ctx,west?"rgba(176,198,232,0.52)":"rgba(186,214,242,0.58)",sx+16,sy+24,18,9);
   el(ctx,west?"#2a3560":"#1d4b57",sx+16,sy+24,15,7);
   el(ctx,west?"#3b4880":"#2b6e72",sx+16,sy+23,12,5);
  }
  drawShadow(ctx,sx+16,sy+26,16,6.5,0.34);
  drawGlow(ctx,sx+16,sy-2,30,west?P_VIO:"56,189,248",0.20+0.06*osc(t,1.7,h));
  // Arbres propres uniquement : village.sanc_tree_a/b ou s8.bt_blue_* (JAMAIS wt_amb_*)
  if(!west&&spr(ctx,K_DOJO_T[h&1],sx-6+sw*0.4,sy-30,44,62)){
   if(osc(t,2.0+(h%3)*0.4,h&31)>0.46)star4(ctx,sx+8+(h%16)+sw,sy-16+((h>>3)%14),2.0,"#bae6fd");
   void it;return;
  }
  const k=K_BT_BLUE[h%K_BT_BLUE.length];
  if(!drawCrop(ctx,k,sx-8+sw*0.4,sy+10,48,16,0,48,48,16)||!drawCrop(ctx,k,sx-8+sw*0.4,sy-34,48,44,0,0,48,44)){
   sprClean(ctx,"s8.bmush_md_0",sx+2,sy-4,28,32);
  }else if(osc(t,2.0+(h%3)*0.4,h&31)>0.46){
   star4(ctx,sx+8+(h%16)+sw,sy-14+((h>>3)%14),2.0,west?"#e9d5ff":"#bae6fd");
  }
  void it;
 }

 function drawDegresPillar(ctx,sx,sy,r,c,t){
  const g=isWarmDecor(r,c),p=osc(t,1.5,c+r);
  drawShadow(ctx,sx+16,sy+27,12,5,0.34);
  sprClean(ctx,g?"s8.plinth_r":"s8.plinth_v",sx+5,sy+13,22,16);
  // Recadrage sy=8, sh=40 pour supprimer totalement le bandeau noir et la ligne sombre de tête
  const pk=g?"s8.fc_w_cpillar_v":"s8.fc_s_cpillar_v";
  if(!drawCrop(ctx,pk,sx+7,sy-19,18,40,0,8,16,40)){
   sprClean(ctx,g?"s8.d_pillar_w":"s8.d_pillar_v",sx+6,sy-20,20,44);
  }
  drawGlow(ctx,sx+16,sy-10,18,g?P_GOLD:P_CYAN,0.16+0.06*p);
 }

 function drawDegresProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,881),kd=(it&&it.kind)||"astral_urn",warm=isWarmDecor(r,c);
  if(kd==="celestial_sundial"){
   drawShadow(ctx,sx+16,sy+26,13,5,0.30);
   if(!sprClean(ctx,warm?"s8.d_altar_w_1":"s8.d_altar_v_1",sx+2,sy+1,28,28))sprClean(ctx,"s8.d_altar_v_0",sx+2,sy+2,28,26);
   drawGlow(ctx,sx+16,sy+12,24,P_GOLD,0.22+0.08*osc(t,1.9,h));
   return;
  }
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
  sprClean(ctx,warm?"s8.d_ped_w":"s8.d_ped_v",sx+7,sy+8,18,20);
  sprClean(ctx,(warm?"s8.orb_vo_":"s8.orb_vb_")+(Math.floor((t||0)*3+h)&3),sx+10,sy+1,12,12);
  drawGlow(ctx,sx+16,sy+8,16,warm?P_GOLD:P_CYAN,0.20+0.07*osc(t,2.2,h));
 }

 const DECAL_MAP={
  trees:a=>drawDegresTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it),
  pillars:a=>drawDegresPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isWarmDecor(a.r,a.c)?Object.assign({},a.it,{style:"gold"}):a.it,a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isWarmDecor(a.r,a.c)?Object.assign({},a.it,{kind:"solar"}):a.it,a.th),
  crystals:a=>SA.drawAstralCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  braziers:a=>SA.drawAstralBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isWarmDecor(a.r,a.c)?Object.assign({},a.it,{style:"warm"}):a.it,a.th),
  lanterns:a=>SA.drawAstralLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,isWarmDecor(a.r,a.c)?Object.assign({},a.it,{style:"gold"}):a.it,a.th,a.s),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  props:a=>drawDegresProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx)
 };

 function drawDegresScatter(ctx,sx,sy,r,c,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,3121);
  if(isEastWing(r,c)){
   // Fleurs flw_b/p_2..5 uniquement (jamais 0..1) et petits champignons bleus
   if(h%7===0)sprClean(ctx,(h%3===0?K_FLW_P:K_FLW_B)[h&3],sx+7,sy+8,16,16);
   else if(h%13===0)sprClean(ctx,K_BMUSH_S[h&3],sx+8,sy+9,16,16);
   return;
  }
  if(isSolarTerrace(r)||isGuardianIsle(r,c)){
   if(h%29===0&&osc(t,1.9,h)>0.44)star4(ctx,sx+11+(h%10),sy+11+((h>>2)%10),1.8,"rgba(254,240,138,0.72)");
   return;
  }
  if(isWestWing(r,c)){
   if(h%23===0&&osc(t,1.9,h)>0.44)star4(ctx,sx+11+(h%10),sy+11+((h>>2)%10),1.8,"rgba(216,198,255,0.70)");
   return;
  }
  if(h%31===0&&osc(t,2.0,h)>0.44)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.8,"rgba(186,238,255,0.68)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    const col=rc0.style==="gold"?P_GOLD:rc0.style==="violet"?P_VIO:P_CYAN;
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||54,col,rc0.style==="gold"?P_CYAN:P_GOLD,t,i*1.3);
    if(c===20&&r===20){
     sprClean(ctx,K_PAD_R[Math.floor(t*3)&3],sx-2,sy-2,T+4,T+4);
     drawGlow(ctx,sx+16,sy+16,44,P_GOLD,0.24+0.09*osc(t,2.2,0));
    }
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th,s});}
  else if(tile===T_FLOOR)drawDegresScatter(ctx,sx,sy,r,c,idx,t);
  return true;
 }

 /* 5. HAUTES HERBES BOTANIQUES DOUCES (HARMONISÉES OR/AZUR SELON LA TERRASSE) */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  if(tile!==T_GRASS)return false;
  const t=(rc&&rc.t)||0,warm=isSolarTerrace(r),h=tileHash(r,c,3313);
  const pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?5.0:2.0);
  const wind=Math.sin(t*1.6+c*0.7+r*0.5)*1.2;
  el(ctx,"rgba(8,28,38,0.22)",sx+16,sy+24,10.5,4);
  ctx.save();ctx.lineCap="round";
  const c0=warm?"#3b694a":"#185f6b",c1=warm?"#7cad64":"#2ca7b8",c2=warm?"#f3e6a1":"#8fe2ec";
  for(let i=0;i<5;i++){
   const bx=sx+6+i*4.6+((h+i*7)%3)-1,by=sy+23+((i+h)&1)*2;
   const lean=(i-2)*1.1+wind+(bx>=sx+16+pDx*16?1:-1)*push,bh=4.8+((h+i*3)%3)*1.0;
   ctx.strokeStyle=i%3===0?c0:i%3===1?c1:c2;
   ctx.lineWidth=i===1||i===3?1.6:1.2;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.35,by-bh*0.55,bx+lean,by-bh);ctx.stroke();
  }
  ctx.restore();
  if(h%3===0)sprClean(ctx,(warm?K_FLW_P:K_FLW_B)[h&3],sx+8+((h>>2)%6),sy+10,12,12);
  void th;return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 6. HALO SOLAIRE SOMMITAL & POUSSIÈRES OR-AZUR */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  drawGlow(ctx,w*0.5,h*0.04,w*0.48,P_GOLD,0.10+0.04*osc(t,1.2,0.5));
  for(let i=0;i<5;i++){
   const sd=(i*1664525+1013904223)>>>0;
   const x=(((sd%w)+t*(i&1?2.8:-2.2)-cx*0.22)%w+w)%w;
   const y=((((sd>>>9)%h)+t*(-6.0-(i%2)*2.0)-cy*0.22)%h+h)%h;
   const tw=osc(t,1.7+i*0.3,i*1.9);
   if(tw<0.28)continue;
   const col=i&1?`rgba(186,238,255,${(0.32+0.42*tw).toFixed(2)})`:`rgba(254,240,138,${(0.36+0.44*tw).toFixed(2)})`;
   star4(ctx,x,y,1.9+tw*1.4,col);
  }
 }

 const api={VERSION:"V8.0-v83",drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_degres",api);
 WE.SANCTUAIRE_DEGRES=api;
})();
