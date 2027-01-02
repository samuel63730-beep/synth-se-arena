/* BIOME 8 — SANCTUAIRE ASTRAL : Z5 JARDINS SUSPENDUS (v83 — refonte visuelle)
   Six îlots fleuris suspendus (38×38) en 100 % tuiles liste blanche :
   - Prairies turquoise unifiées sans coutures 32×32 (egb_teal_c + voiles solaires doux)
   - Allées & parvis central 7×7 en marbre ivoire-or (cfloor_w_* 9-slice / cf_w_0..2 / crest_w_0)
   - Fontaine octogonale sacrée (fnt_md + fnt_jet) centrée sur le parvis royal (20,20)
   - 2 socles de portails 5×5 lisses : SO star_v_0..2 (vers Z2) & N star_r_0..2 (vers Z7)
   - Ponts plats continus cf_w_0 / cfloor_w_* avec balustrades rail_wh/wv uniquement sur le vide
   - Flore non coupée (bt_blue/bt_purp crop 0..44, dojo_blue, champignons bmush/pmush/amush_md),
     vraies fleurs flw_b_2..5 / flw_p_2..5, piliers recadrés (sy=7, sh=41), brasiers braz_c / braz_vb,
     lampadaires dorés sur socle et bannières toujours sur mât doré. */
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
 const K_CF_W=["s8.cf_w_0","s8.cf_w_1","s8.cf_w_2"];
 const K_CREST_W=seq("crest_w_",2);
 const K_STAR_V=["s8.star_v_0","s8.star_v_1","s8.star_v_2"];
 const K_STAR_R=["s8.star_r_0","s8.star_r_1","s8.star_r_2"];
 const K_FLW_B=["s8.flw_b_4","s8.flw_b_5","s8.flw_b_4","s8.flw_b_3"];
 const K_FLW_P=["s8.flw_p_4","s8.flw_p_5","s8.flw_p_4","s8.flw_p_3"];
 const K_BMUSH=seq("bmush_s_",4),K_PMUSH=seq("pmush_s_",4),K_AMUSH=seq("amush_s_",4);
 const K_BNR_WR=seq("banner_wr_",5);
 const K_BT_BLUE=seq("bt_blue_",5),K_BT_PURP=seq("bt_purp_",5);
 const K_DOJO_T=["village.sanc_tree_a","village.sanc_tree_b"];
 const K_CRYST=seq("cryst_",8),K_BRAZ_C=seq("braz_c_",8);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isLand=(s,r,c)=>{const t=getCell(s,r,c);return t>=0&&t!==T_HAZARD&&t!==T_WALL;};
 const p9Key=(pre,n,sv,w,e)=>pre+(!n&&!w?"tl":!n&&!e?"tr":!sv&&!w?"bl":!sv&&!e?"br":!n?"t":!sv?"b":!w?"l":!e?"r":"c");
 const P_CYAN="125,211,252",P_GOLD="253,224,71",P_VIO="196,181,253";

 /* Zones architecturales dédiées */
 const isSwPortalDais=(r,c)=>r>=29&&r<=33&&c>=7&&c<=11;
 const isNorthPortalDais=(r,c)=>r>=4&&r<=8&&c>=18&&c<=22;
 const isCentralCourt=(r,c)=>r>=17&&r<=23&&c>=17&&c<=23;

 /* Crop mis en cache (arbres bt_* 48×64 -> y=0..44 ; piliers fc_w_cpillar_v -> y=7..47) */
 const _cropCache=Object.create(null);
 function drawCrop(ctx,key,x,y,w,h,natW,natH,sx,sy,sw,sh){
  const a=(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
  if(!a||!a.isReady||!a.isReady(key))return false;
  if(typeof document==="undefined")return spr(ctx,key,x,y,w,h);
  let e=_cropCache[key];
  if(!e){
   const cv=document.createElement("canvas");cv.width=natW+2;cv.height=natH+2;
   const o=cv.getContext("2d");
   if(o){o.imageSmoothingEnabled=false;a.drawTile(o,key,1,1,natW,natH);e=_cropCache[key]=cv;}
  }
  if(!e)return spr(ctx,key,x,y,w,h);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(e,1+(sx||0),1+(sy||0),sw,sh,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  return true;
 }

 /* 1. SOCLES DE PORTAILS 5×5 & PARVIS ROYAL 7×7 */
 function drawPortalDais(ctx,sx,sy,r,c,isNorth){
  const inside=isNorth?isNorthPortalDais:isSwPortalDais;
  const nD=inside(r-1,c),sD=inside(r+1,c),wD=inside(r,c-1),eD=inside(r,c+1);
  const h=tileHash(r,c,isNorth?5101:5107);
  const cx=isNorth?20:9,cy=isNorth?6:31;
  const corner=Math.abs(c-cx)===2&&Math.abs(r-cy)===2;
  const pal=isNorth?K_STAR_R:K_STAR_V;
  sprT(ctx,corner?pal[2]:(h%7===0?pal[1]:pal[0]),sx,sy,isNorth?"#3c2444":"#1f1e4c");
  fr(ctx,isNorth?"rgba(36,18,44,0.18)":"rgba(18,16,58,0.20)",sx,sy,T,T);
  const rim=isNorth?"rgba(253,224,71,0.78)":"rgba(125,211,252,0.76)";
  const sub=isNorth?"rgba(255,248,200,0.48)":"rgba(253,224,71,0.38)";
  if(!nD){fr(ctx,rim,sx,sy,T,2);fr(ctx,sub,sx,sy+2,T,1);}
  if(!sD){fr(ctx,rim,sx,sy+T-2,T,2);fr(ctx,sub,sx,sy+T-3,T,1);}
  if(!wD){fr(ctx,rim,sx,sy,2,T);fr(ctx,sub,sx+2,sy,1,T);}
  if(!eD){fr(ctx,rim,sx+T-2,sy,2,T);fr(ctx,sub,sx+T-3,sy,1,T);}
 }

 function drawCentralCourtTile(ctx,sx,sy,r,c){
  const nP=isCentralCourt(r-1,c),sP=isCentralCourt(r+1,c),wP=isCentralCourt(r,c-1),eP=isCentralCourt(r,c+1);
  if(!nP||!sP||!wP||!eP)sprT(ctx,p9Key("s8.cfloor_w_",nP,sP,wP,eP),sx,sy,"#453f5c");
  else if((r===18||r===22)&&(c===18||c===22))sprT(ctx,K_CREST_W[0],sx,sy,"#453f5c");
  else if((r===18||r===22)&&c===20)sprT(ctx,K_CF_W[2],sx,sy,"#453f5c");
  else if(r===20&&(c===18||c===22))sprT(ctx,K_CF_W[2],sx,sy,"#453f5c");
  else sprT(ctx,K_CF_W[0],sx,sy,"#453f5c");
  fr(ctx,"rgba(26,22,48,0.16)",sx,sy,T,T);
  if(!nP){fr(ctx,"rgba(253,224,71,0.62)",sx,sy,T,2);fr(ctx,"rgba(255,248,200,0.52)",sx,sy+2,T,1);}
  if(!sP){fr(ctx,"rgba(12,18,40,0.44)",sx,sy+T-2,T,2);fr(ctx,"rgba(253,224,71,0.34)",sx,sy+T-3,T,1);}
  if(!wP)fr(ctx,"rgba(253,224,71,0.54)",sx,sy,2,T);
  if(!eP)fr(ctx,"rgba(12,18,40,0.38)",sx+T-2,sy,2,T);
 }

 /* 2. PRAIRIES TURQUOISE/ÉMERAUDE UNIFIÉES (ZÉRO DAMIER NI COUTURE 32×32) */
 function drawJardinsFloor(ctx,sx,sy,r,c,t,s){
  if(isSwPortalDais(r,c)){drawPortalDais(ctx,sx,sy,r,c,false);return;}
  if(isNorthPortalDais(r,c)){drawPortalDais(ctx,sx,sy,r,c,true);return;}
  if(isCentralCourt(r,c)){drawCentralCourtTile(ctx,sx,sy,r,c);return;}
  const h=tileHash(r,c,5051),wv=Math.sin(r*0.26+c*0.22)+Math.cos(r*0.19-c*0.28);
  // Base herbe turquoise unifiée sur les 6 îlots (zéro patchwork olive/cyan/violet)
  sprT(ctx,"s8.egb_teal_c",sx,sy,"#16444e");
  fr(ctx,"rgba(10,32,52,0.28)",sx,sy,T,T);
  // Halo doré/émeraude continu et très doux vers le cœur solaire et l'îlot Nord
  const dSun=Math.min(Math.hypot(c-20,r-20),Math.hypot(c-20,r-6));
  const sunLift=Math.max(0,1-dSun/10.5)*0.085;
  if(sunLift>0.01)fr(ctx,`rgba(190,224,116,${sunLift.toFixed(3)})`,sx,sy,T,T);
  const wvGlow=Math.max(0,Math.min(0.11,(wv+1.0)*0.038));
  if(wvGlow>0.015)fr(ctx,`rgba(52,172,158,${wvGlow.toFixed(3)})`,sx,sy,T,T);
  else if(wv<-0.8)fr(ctx,"rgba(8,24,48,0.12)",sx,sy,T,T);
  // Socles discrets dorés sous les 3 coffres au trésor
  if((r===15&&c===34)||(r===34&&c===30)||(r===6&&c===16)){
   sprT(ctx,K_CF_W[0],sx,sy,"#453f5c");
   fr(ctx,"rgba(253,224,71,0.20)",sx+2,sy+2,T-4,T-4);
   fr(ctx,"rgba(253,224,71,0.68)",sx+1,sy+1,T-2,1);fr(ctx,"rgba(253,224,71,0.52)",sx+1,sy+T-2,T-2,1);
   fr(ctx,"rgba(253,224,71,0.52)",sx+1,sy+1,1,T-2);fr(ctx,"rgba(253,224,71,0.52)",sx+T-2,sy+1,1,T-2);
  }
  // Liseré cristallin/or discret sur les bords des îlots face au vide
  if(s){
   if(!isLand(s,r-1,c)){fr(ctx,"rgba(245,224,158,0.56)",sx,sy,T,2);fr(ctx,"rgba(186,238,255,0.34)",sx,sy+2,T,1);}
   if(!isLand(s,r+1,c)){fr(ctx,"rgba(8,16,38,0.46)",sx,sy+T-2,T,2);fr(ctx,"rgba(125,211,252,0.28)",sx,sy+T-3,T,1);}
   if(!isLand(s,r,c-1))fr(ctx,"rgba(245,224,158,0.44)",sx,sy,2,T);
   if(!isLand(s,r,c+1))fr(ctx,"rgba(8,16,38,0.40)",sx+T-2,sy,2,T);
  }
  if(h%25===0){
   const tw=osc(t,1.9+(h%3)*0.3,r*0.9+c*1.3);
   if(tw>0.44)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,h&1?`rgba(254,240,138,${(0.24+0.34*tw).toFixed(2)})`:`rgba(186,238,255,${(0.22+0.30*tw).toFixed(2)})`);
  }
 }

 /* 3. ALLÉES EN MARBRE IVOIRE & OR (ZÉRO marble_r_c / DAMIER) */
 function drawJardinsPath(ctx,sx,sy,r,c,nb,th,s,t){
  if(isSwPortalDais(r,c)){drawPortalDais(ctx,sx,sy,r,c,false);return true;}
  if(isNorthPortalDais(r,c)){drawPortalDais(ctx,sx,sy,r,c,true);return true;}
  if(isCentralCourt(r,c)){drawCentralCourtTile(ctx,sx,sy,r,c);return true;}
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const edge=!n||!sv||!w||!e;
  const spine=(r===20&&c>=1&&c<=34)||(c===20&&r>=8&&r<=17)||(c===9&&r>=22&&r<=29)||(r===31&&c>=11&&c<=33)||(c===32&&r>=21&&r<=31);
  if(edge)sprT(ctx,p9Key("s8.cfloor_w_",n,sv,w,e),sx,sy,"#453f5c");
  else if(spine)sprT(ctx,((r+c)%4===0)?K_CREST_W[1]:K_CF_W[2],sx,sy,"#453f5c");
  else sprT(ctx,K_CF_W[0],sx,sy,"#453f5c");
  fr(ctx,"rgba(28,22,48,0.16)",sx,sy,T,T);
  if(spine)fr(ctx,"rgba(253,224,71,0.08)",sx,sy,T,T);
  const trim="rgba(253,224,71,0.62)",hi="rgba(255,248,200,0.56)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  if(spine&&((r+c)%4===0))el(ctx,`rgba(${P_GOLD},${(0.20+0.12*osc(t,2.0,r+c)).toFixed(2)})`,sx+16,sy+16,2.2,2.2);
  void nb;void th;return true;
 }

 /* 4. PONTS PLATS EN MARBRE DORÉ (BALUSTRADES UNIQUEMENT SUR LE VIDE) */
 function drawJardinsBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const nVoid=!nB&&!nW,sVoid=!sB&&!sW,wVoid=!wB&&!wW,eVoid=!eB&&!eW;
  const isHoriz=(nVoid||sVoid)&&!(wVoid||eVoid);
  const isSpine=isHoriz?(r===20||r===31):(c===9||c===20||c===32);
  // Deck continu en vraies dalles cfloor_w_* / cf_w_0 (JAMAIS fc_w_cbridge ni cbridge_w écrasé)
  sprT(ctx,(nVoid||sVoid||wVoid||eVoid)?p9Key("s8.cfloor_w_",!nVoid,!sVoid,!wVoid,!eVoid):(isSpine?K_CF_W[2]:K_CF_W[0]),sx,sy,"#453f5c");
  fr(ctx,"rgba(28,22,48,0.16)",sx,sy,T,T);
  const gl=`rgba(${P_GOLD},${(0.18+0.10*osc(t,2.2,r*0.5+c*0.5)).toFixed(2)})`;
  if(isHoriz&&isSpine){fr(ctx,gl,sx,sy+10,T,12);fr(ctx,"rgba(255,248,200,0.32)",sx,sy+15,T,2);}
  else if(!isHoriz&&isSpine){fr(ctx,gl,sx+10,sy,12,T);fr(ctx,"rgba(255,248,200,0.32)",sx+15,sy,2,T);}
  if(nVoid){
   fr(ctx,"rgba(253,224,71,0.72)",sx,sy,T,2);
   if(!sprClean(ctx,"s8.rail_wh",sx,sy-3,T,11))fr(ctx,"#f5d378",sx,sy,T,3);
  }
  if(sVoid){
   fr(ctx,"rgba(8,14,34,0.58)",sx,sy+T-2,T,4);
   fr(ctx,"rgba(253,224,71,0.62)",sx,sy+T-3,T,1);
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
   if(ex){drawJardinsFloor(ctx,sx,sy,r,c,t,s);drawJardinsPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE)return drawJardinsBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawJardinsFloor(ctx,sx,sy,r,c,t,s);
  if(tile!==T_GRASS&&isPathTile(tile))drawJardinsPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 5. FLORE & DÉCORS EN VRAIES TUILES PROPRES (ZÉRO wt_amb, ZÉRO FLOTTANT) */
 function drawGardenTree(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,719),kd=(it&&it.kind)||"dojo_blue";
  const sw=Math.sin((t||0)*1.1+c*0.8+r*0.4)*0.55;
  drawShadow(ctx,sx+16,sy+27,16,6.8,0.34);
  if(kd==="bt_blue"||kd==="bt_purp"){
   const isP=(kd==="bt_purp"),ls=isP?K_BT_PURP:K_BT_BLUE,k=ls[h%ls.length];
   drawGlow(ctx,sx+16,sy-4,32,isP?P_VIO:"56,189,248",0.20+0.07*osc(t,1.6,h));
   // Crop exact y=0..44 (48×45) sur la feuille native 48×64 : tronc 100 % plein ancré sur l'ombre !
   if(!drawCrop(ctx,k,sx-8+sw*0.5,sy-18,48,45,48,64,0,0,48,45)){
    spr(ctx,K_DOJO_T[h&1],sx-6+sw*0.4,sy-30,44,62);
   }
   if(osc(t,2.0+(h%3)*0.4,h&31)>0.44)star4(ctx,sx+6+(h%20)+sw,sy-12+((h>>3)%12),1.9,isP?"#e9d5ff":"#bae6fd");
   return;
  }
  drawGlow(ctx,sx+16,sy-2,28,"125,211,252",0.18+0.06*osc(t,1.7,h));
  if(!spr(ctx,K_DOJO_T[h&1],sx-6+sw*0.4,sy-30,44,62)){
   drawCrop(ctx,K_BT_BLUE[h%K_BT_BLUE.length],sx-8+sw*0.5,sy-18,48,45,48,64,0,0,48,45);
  }
  if(osc(t,2.2+(h%3)*0.3,h&31)>0.46)star4(ctx,sx+8+(h%16)+sw,sy-14+((h>>3)%12),1.8,"#fef08a");
 }

 function drawGardenPillar(ctx,sx,sy,r,c,t){
  const p=osc(t,1.5,c+r);
  drawShadow(ctx,sx+16,sy+27,12,5,0.36);
  sprClean(ctx,"s8.plinth_r",sx+5,sy+13,22,16);
  // Crop obligatoire sy=7, sh=41 sur fc_w_cpillar_v (retire le bandeau noir supérieur !)
  if(!drawCrop(ctx,"s8.fc_w_cpillar_v",sx+7,sy-24,18,46,16,48,0,7,16,41)){
   drawCrop(ctx,"s8.d_pillar_w",sx+6,sy-16,20,38,16,48,0,0,16,32);
  }
  drawGlow(ctx,sx+16,sy-10,18,P_GOLD,0.16+0.06*p);
 }

 function drawGardenBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,5147),f4=Math.floor((t||0)*6+h)&3,f8=Math.floor((t||0)*6+h)&7;
  const cyan=isSwPortalDais(r,c);
  drawShadow(ctx,sx+16,sy+27,11.5,4.8,0.42);
  // Socle sculpté bronze-or (chaud) ou ardoise-or (Portail SO vers Bosquet d'Azur)
  fr(ctx,cyan?"#151f3e":"#261d2e",sx+6,sy+21,20,7);
  fr(ctx,cyan?"#324a7c":"#5a4236",sx+7,sy+20,18,3);
  fr(ctx,"#f5d378",sx+6,sy+21,20,1);
  if(cyan){
   sprClean(ctx,"s8.braz_vb_"+f4,sx+4,sy-2,24,24);
   drawGlow(ctx,sx+16,sy+6,32,P_CYAN,0.34+0.12*osc(t,5.0,h));
  }else{
   if(!sprClean(ctx,K_BRAZ_C[f8],sx+3,sy-16,26,42)){
    sprClean(ctx,"s8.braz_ro_"+f4,sx+4,sy-2,24,24);
   }
   drawGlow(ctx,sx+16,sy+2,34,"255,204,104",0.34+0.12*osc(t,5.0,h));
  }
 }

 function drawGardenCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,5171),p=osc(t,2.3+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.5+h)*1.8;
  drawShadow(ctx,sx+16,sy+26,10.5,4.6,0.38);
  el(ctx,"#282038",sx+16,sy+25,8.5,3.5);
  el(ctx,"rgba(253,224,71,0.62)",sx+16,sy+24,6.5,2.2);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-10+bob*0.5,24,38);
  drawGlow(ctx,sx+16,sy+6+bob*0.4,28,P_GOLD,0.30+0.12*p);
  star4(ctx,sx+16,sy+3+bob*0.5,2.1+p*0.8,"rgba(255,250,205,0.88)");
  if(p>0.60)star4(ctx,sx+16,sy-5+bob*0.5,2.5,"#fffbe0");
 }

 function drawGardenBanner(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,5189),f5=Math.floor((t||0)*2.4+h)%5;
  drawShadow(ctx,sx+16,sy+28,11,4.5,0.36);
  fr(ctx,"#24203c",sx+10,sy+24,12,5);
  fr(ctx,"#4b4268",sx+11,sy+23,10,2);
  fr(ctx,"#f5d378",sx+10,sy+24,12,1);
  fr(ctx,"#7c5c1e",sx+15,sy-16,2.5,40);
  fr(ctx,"#f5d378",sx+15,sy-16,1.2,40);
  fr(ctx,"#a17726",sx+6,sy-11,20,3);
  fr(ctx,"#fff2b2",sx+7,sy-11,18,1);
  drawGlow(ctx,sx+16,sy-16,11,P_GOLD,0.30+0.10*osc(t,2.4,h));
  el(ctx,"#fef08a",sx+16,sy-17,2.6,2.6);
  sprClean(ctx,K_BNR_WR[f5],sx+7,sy-9,18,32);
 }

 function drawGardenLantern(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,5197),p=osc(t,2.8,h);
  // Lampadaire céleste sur socle de pierre et mât doré (zéro applique flottante !)
  drawShadow(ctx,sx+16,sy+27,9.5,4.2,0.34);
  fr(ctx,"#242848",sx+10,sy+23,12,5);
  fr(ctx,"#4b537e",sx+11,sy+22,10,2);
  fr(ctx,"#f5d378",sx+10,sy+23,12,1);
  fr(ctx,"#8a6822",sx+14.5,sy-8,3,31);
  fr(ctx,"#f5d378",sx+14.5,sy-8,1.2,31);
  fr(ctx,"#a87e28",sx+11,sy-9,10,2.5);
  drawGlow(ctx,sx+16,sy-12,26,P_GOLD,0.32+0.10*p);
  el(ctx,"#fde047",sx+16,sy-12,4.2,5.0);
  el(ctx,"#fffbe0",sx+16,sy-12,2.2,2.8);
  fr(ctx,"#f5d378",sx+13,sy-17,6,2);
 }

 function drawGardenProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,5227),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3;
  if(kd==="glow_mushroom"){
   drawShadow(ctx,sx+16,sy+26,12,5,0.28);
   sprClean(ctx,(h&1)?"s8.bmush_md_1":"s8.bmush_md_0",sx+2,sy-1,28,28);
   drawGlow(ctx,sx+16,sy+12,22,P_CYAN,0.22+0.08*osc(t,2.2,h));return;
  }
  if(kd==="purp_mushroom"){
   drawShadow(ctx,sx+16,sy+26,12,5,0.28);
   sprClean(ctx,"s8.pmush_md_0",sx+2,sy-1,28,28);
   drawGlow(ctx,sx+16,sy+12,22,P_VIO,0.22+0.08*osc(t,2.0,h));return;
  }
  if(kd==="amber_mushroom"){
   drawShadow(ctx,sx+16,sy+26,12,5,0.28);
   sprClean(ctx,"s8.amush_md",sx+2,sy-1,28,28);
   drawGlow(ctx,sx+16,sy+12,22,"255,212,118",0.22+0.08*osc(t,2.2,h));return;
  }
  if(kd==="celestial_sundial"){
   const ang=(t||0)*0.45+h;
   drawShadow(ctx,sx+16,sy+26,12,5,0.34);
   sprClean(ctx,"s8.d_altar_w_0",sx+2,sy+2,28,26);
   ctx.save();ctx.strokeStyle="#fff4be";ctx.lineWidth=1.6;
   ctx.beginPath();ctx.moveTo(sx+16,sy+14);ctx.lineTo(sx+16+Math.cos(ang)*6.5,sy+14+Math.sin(ang)*3.8);ctx.stroke();
   ctx.restore();
   drawGlow(ctx,sx+16,sy+12,24,P_GOLD,0.20+0.06*osc(t,1.8,h));return;
  }
  if(kd==="star_shard"){drawGardenCrystal(ctx,sx,sy,r,c,t);return;}
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.32);
  sprClean(ctx,"s8.d_ped_w",sx+7,sy+8,18,20);
  sprClean(ctx,"s8.orb_ro_"+f4,sx+10,sy+1,12,12);
  drawGlow(ctx,sx+16,sy+8,18,P_GOLD,0.20+0.06*osc(t,2.2,h));
 }

 function drawGardenFountain(ctx,sx,sy,t){
  const p=osc(t,2.3,0);
  drawShadow(ctx,sx+16,sy+22,22,12,0.34);
  if(!sprClean(ctx,"s8.fnt_md",sx-8,sy-10,48,48)){
   el(ctx,"#453f5c",sx+16,sy+16,18,12);el(ctx,"#38bdf8",sx+16,sy+16,13,8);
  }
  sprClean(ctx,"s8.fnt_jet",sx+4,sy-18-Math.round(p*1.4),24,34);
  const rx=17+Math.sin(t*2.8)*2.0;
  ctx.save();ctx.strokeStyle=`rgba(186,238,255,${(0.32+0.18*p).toFixed(2)})`;ctx.lineWidth=1.2;
  ctx.beginPath();ctx.ellipse(sx+16,sy+12,rx,rx*0.48,0,0,6.2832);ctx.stroke();ctx.restore();
  drawGlow(ctx,sx+16,sy+10,42,P_CYAN,0.26+0.10*p);
  drawGlow(ctx,sx+16,sy+6,24,P_GOLD,0.12+0.06*p);
  if(p>0.55)star4(ctx,sx+16,sy-16,2.6,"#fffbe0");
 }

 const DECAL_MAP={
  trees:a=>drawGardenTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it),
  pillars:a=>drawGardenPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{kind:"solar"}),a.th),
  crystals:a=>drawGardenCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawGardenBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>drawGardenLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>drawGardenBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawGardenProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawJardinsScatter(ctx,sx,sy,r,c,idx,t){
  if(idx&&(idx.keepOut[c+","+r]||idx.keepOut[c+","+(r+1)]))return;
  if(isSwPortalDais(r,c)||isNorthPortalDais(r,c)||isCentralCourt(r,c))return;
  const h=tileHash(r,c,5261);
  // Vraies grappes fleuries flw_b_3..5 & flw_p_3..5 uniquement (zéro 0..1 !)
  if(h%3===0)sprClean(ctx,(h%2===0?K_FLW_B:K_FLW_P)[h&3],sx+5+(h%4),sy+6+((h>>2)%4),18,18);
  else if(h%11===0)sprClean(ctx,K_BMUSH[h&3],sx+7,sy+10,16,16);
  else if(h%13===0)sprClean(ctx,K_PMUSH[h&3],sx+7,sy+10,16,16);
  else if(h%19===0)sprClean(ctx,K_AMUSH[h&3],sx+7,sy+10,16,16);
  else if(h%9===0&&osc(t,2.0,h)>0.36)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.8,h&1?"rgba(254,240,138,0.80)":"rgba(186,238,255,0.76)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||56,P_GOLD,P_CYAN,t,i*1.3);
    if(c===20&&r===20)drawGardenFountain(ctx,sx,sy,t);
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th,s});}
  else if(tile===T_FLOOR)drawJardinsScatter(ctx,sx,sy,r,c,idx,t);
  return true;
 }

 /* 6. HAUTES HERBES ÉMERAUDE & OR (DOUCES, DENSES ET NATURELLES) */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;
  if(tile!==T_GRASS)return false;
  const t=(rc&&rc.t)||0,pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?5.6:2.4),h=tileHash(r,c,5303),wind=Math.sin((t||0)*1.7+c*0.65+r*0.45)*1.5;
  el(ctx,"rgba(8,36,44,0.34)",sx+16,sy+24,13,5.2);
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<6;i++){
   const bx=sx+5+i*4.4+((h+i*7)%3)-1,by=sy+24+((i+h)&1)*2.0,lean=(i-2.5)*1.5+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=6.8+((h+i*3)%4)*1.4;
   ctx.strokeStyle=i%3===0?"#1a786e":i%3===1?"#5eead4":"#fef08a";ctx.lineWidth=i===1||i===4?1.9:1.4;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.35,by-th2*0.55,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%3===0)el(ctx,h&1?"rgba(254,240,138,0.86)":"rgba(186,238,255,0.82)",sx+10+(h%12),sy+18+((h>>3)%4),1.7,1.7);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 7. AMBIANCE SOLAIRE & BRUME TURQUOISE */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  drawGlow(ctx,w*0.5,h*0.04,w*0.50,P_GOLD,0.09+0.03*osc(t,1.2,0.4));
  const mg=ctx.createLinearGradient(0,h*0.70,0,h);
  mg.addColorStop(0,"rgba(94,234,212,0)");
  mg.addColorStop(1,"rgba(94,234,212,0.06)");
  ctx.fillStyle=mg;ctx.fillRect(0,h*0.70,w,h*0.30);
  for(let i=0;i<6;i++){
   const sd=(i*134775813+1)>>>0;
   const bx=(((sd%w)+t*(i&1?5.8:-4.6)+Math.sin(t*1.5+i*2.0)*15-cx*0.42)%w+w)%w;
   const by=((((sd>>>8)%h)+Math.cos(t*1.4+i*1.8)*12+Math.sin(t*0.8+i)*7-cy*0.42)%h+h)%h;
   const fl=Math.abs(Math.sin(t*8.2+i*2.1)),ww=1.4+fl*2.2;
   drawGlow(ctx,bx,by,10,i&1?P_CYAN:P_GOLD,0.20+0.10*fl);
   ctx.fillStyle=i&1?"#67e8f9":"#fde68a";
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.5,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.5,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fffbe0",bx-0.6,by-0.8,1.2,1.6);
  }
 }

 const api={VERSION:"V8.0-v83",drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_jardins",api);
 WE.SANCTUAIRE_JARDINS=api;
})();
