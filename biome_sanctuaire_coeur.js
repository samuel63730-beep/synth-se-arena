/* BIOME 8 — SANCTUAIRE ASTRAL : Z11 CŒUR D'ÉTHER — BOSS solar_eye (v83 — refonte apothéose)
   Arène sommitale octogonale strictement symétrique (32×32) autour de (15, 13).
   Zéro marble_r/v_c au sol, zéro cloud_p, zéro cbridge écrasé, zéro ether_swirl sale,
   zéro orb_ro_ terne, zéro banner_wg creuse.
   Marbre ivoire/or lisse (cf_w_0 recadré) + cœur saphir nocturne profond (star_v_1) pour
   sublimer solar_eye, tapis royal cramoisi/or 9-slice continu sur le pont de cristal
   (rail_wv uniquement sur le vide), 4 pylônes stellaires flottants refondus, colonnes
   recadrées (sy=8, sh=40), lampadaires dorés et grand astrolabe solaire contre-rotatif. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,ready,tileHash,drawGlow,drawShadow,getLmIndex,getCell,isWater,isWalk,osc}=RH;
 const {fr,el,star4,inBox,sprT,astralBorderExit,drawExitEdgeFade,drawChevron}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CRYST=seq("cryst_",8),K_CBRAZ_W=seq("cbraz_w_",8);
 const K_BNR_WR=seq("banner_wr_",5),K_STELE_W=seq("d_stele_w_",3);
 const K_PAD_R=seq("pad_r_",4),K_PAD_V=seq("pad_v_",4);

 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isSolidLand=(s,r,c)=>{const v=getCell(s,r,c);return v!==T_HAZARD&&v!==-1;};
 const isBossAlive=(s,ex)=>(ex&&typeof ex.bossAlive==="boolean")?ex.bossAlive:Boolean(s&&s.bossEntity?!s.bossEntity.defeated:(!s||!("bossEntity" in s)));

 const P_GOLD="253,224,71",P_CYAN="125,211,252",P_WARM="255,212,118",P_VIO="196,181,253";
 const GOLD="#f5d378",GOLD_DK="#9c7222",GOLD_HI="#fff7d6";
 const CX=15.0,CY=13.0;
 // Coordonnées strictement symétriques autour de x=15 (alignées avec buildZ11)
 const PYLONS=[
  {x0:1,y0:2,x1:3,y1:4},{x0:27,y0:2,x1:29,y1:4},
  {x0:1,y0:26,x1:3,y1:28},{x0:27,y0:26,x1:29,y1:28}
 ];

 /* Helper de recadrage propre (retire le cadre brun de cf_w_0 et le bandeau noir de fc_w_cpillar_v) */
 const _cropCache=Object.create(null);
 function drawCrop(ctx,key,sx,sy,sw,sh,dx,dy,dw,dh,natW,natH){
  const a=(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
  if(!a||!a.isReady||!a.isReady(key))return false;
  if(typeof document==="undefined")return spr(ctx,key,dx,dy,dw,dh);
  const nw=natW||(sx+sw),nh=natH||(sy+sh),ck=key+"|"+sx+","+sy+","+sw+","+sh+","+nw+","+nh;
  let cv=_cropCache[ck];
  if(!cv){
   let full=_cropCache["F|"+key];
   if(!full){
    full=document.createElement("canvas");full.width=nw+2;full.height=nh+2;
    const fo=full.getContext("2d");if(!fo)return false;fo.imageSmoothingEnabled=false;
    a.drawTile(fo,key,1,1,nw,nh);
    _cropCache["F|"+key]=full;
   }
   cv=document.createElement("canvas");cv.width=sw;cv.height=sh;
   const co=cv.getContext("2d");if(!co)return false;co.imageSmoothingEnabled=false;
   co.drawImage(full,1+sx,1+sy,sw,sh,0,0,sw,sh);
   _cropCache[ck]=cv;
  }
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(cv,0,0,sw,sh,Math.round(dx),Math.round(dy),Math.round(dw),Math.round(dh));
  return true;
 }

 /* Socle en marbre ivoire et or harmonisé */
 function drawGoldPlinth(ctx,sx,sy,yTop,w){
  const x0=Math.round(sx+(T-w)*0.5),h=Math.round(sy+28-yTop);
  fr(ctx,"#282144",x0-1,yTop+h-3,w+2,4);
  fr(ctx,"#625474",x0,yTop,w,h-2);
  fr(ctx,"#bfa996",x0+1,yTop+1,w-2,h-4);
  fr(ctx,"#f2e6cc",x0+1,yTop+1,w-2,3);
  fr(ctx,GOLD_DK,x0,yTop+h-4,w,2);
  fr(ctx,GOLD,x0-1,yTop,w+2,2);
  fr(ctx,GOLD_HI,x0,yTop,w,1);
 }

 /* Orbe solaire/astrale procédurale lumineuse (remplace s8.orb_ro_ banni) */
 function drawSolarOrb(ctx,cx,cy,rad,t,ph,rgb){
  const p=osc(t,2.8,ph||0),col=rgb||P_GOLD;
  drawGlow(ctx,cx,cy,rad*3.2,col,0.34+0.14*p);
  el(ctx,`rgba(${col},${(0.75+0.20*p).toFixed(2)})`,cx,cy,rad*1.2,rad*1.2);
  el(ctx,"#fffbe8",cx,cy,rad*0.62,rad*0.62);
  star4(ctx,cx,cy,rad*1.85+p*0.8,"rgba(255,250,224,0.88)");
 }

 /* Dalle de marbre ivoire/or ultra-lisse sans cadrillage brun épais */
 function drawSmoothIvory(ctx,sx,sy,tone){
  if(!drawCrop(ctx,"s8.cf_w_0",2,2,12,12,sx,sy,T,T,16,16))fr(ctx,"#cfc5b2",sx,sy,T,T);
  if(tone)fr(ctx,tone,sx,sy,T,T);
  fr(ctx,"rgba(255,250,232,0.16)",sx,sy,T,1);
  fr(ctx,"rgba(255,250,232,0.10)",sx,sy,1,T);
  fr(ctx,"rgba(82,66,62,0.16)",sx,sy+T-1,T,1);
  fr(ctx,"rgba(82,66,62,0.14)",sx+T-1,sy,1,T);
 }

 /* Dalle saphir nocturne cosmique lisse (met en valeur solar_eye en or éclatant !) */
 function drawCosmicSlate(ctx,sx,sy,h){
  if(!drawCrop(ctx,"s8.star_v_1",2,2,12,12,sx,sy,T,T,16,16))fr(ctx,"#181c4c",sx,sy,T,T);
  fr(ctx,"rgba(14,18,56,0.44)",sx,sy,T,T);
  // Subtle geometric diamond seam every other tile
  if((h&1)===0)fr(ctx,"rgba(125,211,252,0.05)",sx,sy,T,T);
  fr(ctx,"rgba(186,230,253,0.06)",sx,sy,T,1);
  fr(ctx,"rgba(6,10,32,0.28)",sx,sy+T-1,T,1);
  fr(ctx,"rgba(186,230,253,0.05)",sx,sy,1,T);
  fr(ctx,"rgba(6,10,32,0.26)",sx+T-1,sy,1,T);
 }

 /* 1. SOLS COSMIQUES : MARBRE IVOIRE/OR OCTOGONAL + ÉCRIN SAPHIR CIRCULAIRE PARFAIT (r=112px) */
 function drawCoeurFloor(ctx,sx,sy,r,c,t,s){
  const h=tileHash(r,c,11047);
  const nL=!s||isSolidLand(s,r-1,c),sL=!s||isSolidLand(s,r+1,c),wL=!s||isSolidLand(s,r,c-1),eL=!s||isSolidLand(s,r,c+1);
  const onEdge=!nL||!sL||!wL||!eL;

  // Grande terrasse octogonale en marbre ivoire/or lumineux harmonisé à la nuit stellaire
  const checker=((r+c)&1)?"rgba(24,20,52,0.06)":"rgba(255,246,216,0.05)";
  const isLanding=r>=26;
  const isWing=((c===6||c===7||c===23||c===24)&&r>=11&&r<=15);
  const isCardinal=(c===15&&r>=5&&r<=9)||(r===13&&c>=7&&c<=23);
  drawSmoothIvory(ctx,sx,sy,isWing?"rgba(255,232,162,0.08)":(isLanding?"rgba(22,18,48,0.08)":checker));
  fr(ctx,"rgba(24,20,56,0.22)",sx,sy,T,T);

  // Incrustations discrètes de boussole solaire (N, E, O)
  const dist=Math.hypot(c-CX,r-CY);
  if(isCardinal&&dist>3.5){
   if(c===15){fr(ctx,"rgba(245,211,120,0.44)",sx+13,sy,6,T);fr(ctx,"rgba(255,248,214,0.48)",sx+15,sy,2,T);}
   if(r===13&&c!==7&&c!==23){fr(ctx,"rgba(245,211,120,0.42)",sx,sy+13,T,6);fr(ctx,"rgba(255,248,214,0.46)",sx,sy+15,T,2);}
  }
  // Angles décoratifs à médaillons géométriques fins (retiré de la culée Sud pour ne pas chevaucher les lampadaires)
  const corner=((r===7||r===19)&&(c===10||c===20))||((r===11||r===15)&&(c===8||c===22));
  if(corner){
   fr(ctx,"rgba(245,211,120,0.46)",sx+6,sy+6,20,20);
   fr(ctx,"#282454",sx+8,sy+8,16,16);
   fr(ctx,"rgba(125,211,252,0.34)",sx+11,sy+11,10,10);
   fr(ctx,"rgba(253,224,71,0.72)",sx+13,sy+13,6,6);
  }
  if(h%23===0&&dist>3.7){
   const tw=osc(t,1.8+(h%3)*0.3,r+c);
   if(tw>0.52)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.4+tw*0.7,`rgba(255,238,176,${(0.24+0.30*tw).toFixed(2)})`);
  }

  // Écrin cosmique circulaire parfait r=112px (touche exactement le bord Nord du tapis royal r=17 !)
  const acx=sx+(CX+0.5-c)*T,acy=sy+(CY+0.5-r)*T;
  const discR=112;
  if(Math.hypot(acx-(sx+16),acy-(sy+16))<=discR+26){
   ctx.save();
   ctx.beginPath();ctx.rect(sx,sy,T,T);ctx.clip();
   ctx.beginPath();ctx.arc(acx,acy,discR,0,6.2832);ctx.clip();
   drawCosmicSlate(ctx,sx,sy,h);
   // Gradient radial lumineux saphir -> or doux vers le centre du boss
   const rg=ctx.createRadialGradient(acx,acy,8,acx,acy,discR);
   rg.addColorStop(0,"rgba(48,40,108,0.08)");
   rg.addColorStop(0.58,"rgba(20,24,74,0.28)");
   rg.addColorStop(1,"rgba(10,14,48,0.52)");
   ctx.fillStyle=rg;ctx.fillRect(sx,sy,T,T);
   if(h%5===0){
    const tw=osc(t,1.9+(h%3)*0.3,r*1.7+c*2.3);
    if(tw>0.46)star4(ctx,sx+8+(h%16),sy+8+((h>>3)%16),1.3+tw*0.9,h&1?`rgba(255,238,176,${(0.32+0.36*tw).toFixed(2)})`:`rgba(186,238,255,${(0.28+0.34*tw).toFixed(2)})`);
   }
   ctx.restore();
   // Biseau doré très fin en bordure exacte du disque (sans jamais déborder en carré)
   ctx.save();
   ctx.beginPath();ctx.rect(sx,sy,T,T);ctx.clip();
   ctx.strokeStyle="rgba(16,14,42,0.55)";ctx.lineWidth=4;
   ctx.beginPath();ctx.arc(acx,acy,discR+1,0,6.2832);ctx.stroke();
   ctx.strokeStyle="rgba(245,211,120,0.82)";ctx.lineWidth=2;
   ctx.beginPath();ctx.arc(acx,acy,discR,0,6.2832);ctx.stroke();
   ctx.restore();
  }

  // Bordure biseautée dorée et ivoire ultra-nette sur tout le pourtour de l'octogone & de la culée Sud
  if(onEdge){
   if(!nL){fr(ctx,GOLD_DK,sx,sy,T,3);fr(ctx,GOLD,sx,sy,T,2);fr(ctx,GOLD_HI,sx,sy,T,1);}
   if(!sL){fr(ctx,"#181534",sx,sy+T-2,T,2);fr(ctx,GOLD,sx,sy+T-4,T,2);fr(ctx,GOLD_HI,sx,sy+T-4,T,1);}
   if(!wL){fr(ctx,GOLD_DK,sx,sy,3,T);fr(ctx,GOLD,sx,sy,2,T);fr(ctx,GOLD_HI,sx,sy,1,T);}
   if(!eL){fr(ctx,GOLD_DK,sx+T-3,sy,3,T);fr(ctx,GOLD,sx+T-2,sy,2,T);}
  }
 }

 /* 2. TAPIS ROYAL CRAMOISI/OR 9-SLICE CONTINU (y=17..31, c=14..16) */
 function drawRoyalCarpetTile(ctx,sx,sy,r,c,isBridgeTile){
  const isTop=(r===17);
  const inset=isBridgeTile?6:3;
  const rx=c===14?sx+inset:sx,rw=c===15?T:T-inset;
  let rk="s8.rug_red_m";
  if(isTop)rk=c===14?"s8.rug_red_tl":c===16?"s8.rug_red_tr":"s8.rug_red_t";
  else rk=c===14?"s8.rug_red_l":c===16?"s8.rug_red_r":"s8.rug_red_m";

  // Ombre douce latérale qui ancre le tapis royal sur le marbre ivoire
  if(c===14)fr(ctx,"rgba(18,10,36,0.38)",rx-2,sy,2,T);
  if(c===16)fr(ctx,"rgba(18,10,36,0.38)",rx+rw,sy,2,T);
  if(isTop)fr(ctx,"rgba(18,10,36,0.36)",rx,sy-2,rw,2);

  ctx.save();
  ctx.beginPath();ctx.rect(rx,sy,rw,T);ctx.clip();
  const drawX=c===14?sx+inset:c===16?sx-inset:sx;
  sprT(ctx,rk,drawX,sy,"#7c1d32");
  fr(ctx,"rgba(38,10,28,0.16)",rx,sy,rw,T);
  ctx.restore();

  // Double liseré d'or royal continu le long de la chaussée cérémonielle
  if(c===14){fr(ctx,GOLD,rx,sy,2,T);fr(ctx,GOLD_HI,rx+2,sy,1,T);fr(ctx,"rgba(253,224,71,0.34)",rx+5,sy,1,T);}
  if(c===16){fr(ctx,GOLD,rx+rw-2,sy,2,T);fr(ctx,GOLD_HI,rx+rw-3,sy,1,T);fr(ctx,"rgba(253,224,71,0.34)",rx+rw-6,sy,1,T);}
  if(isTop){fr(ctx,GOLD,rx,sy,rw,2);fr(ctx,GOLD_HI,rx,sy+2,rw,1);}

  // Losanges d'or fins et réguliers tissés dans la trame centrale
  if(c===15&&!isTop&&((r%2)===0)){
   fr(ctx,"rgba(253,224,71,0.30)",sx+12,sy+12,8,8);
   fr(ctx,isBridgeTile?"rgba(125,211,252,0.58)":"rgba(255,244,196,0.58)",sx+14,sy+14,4,4);
  }
 }

 function drawCoeurPath(ctx,sx,sy,r,c,nb,th,s,t){
  // L'autel central est entièrement recouvert par le grand médaillon circulaire saphir/or
  if(r<=16){
   // Marbre/ardoise saphir propre déjà posé par drawCoeurFloor (zéro contour carré jaune cassé !)
   void nb;void th;return true;
  }
  // Chaussée royale (y=17..31, c=14..16) : grand tapis cramoisi/or continu
  if(c>=14&&c<=16){
   drawRoyalCarpetTile(ctx,sx,sy,r,c,false);
  }
  void t;void s;void nb;void th;return true;
 }

 /* 3. PONT DE CRISTAL OR-ÉTHER (deck lisse + tapis royal + rail_wv UNIQUEMENT sur le vide) */
 function drawCoeurBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const wVoid=!isBridge(s,r,c-1)&&!isWalk(s,r,c-1);
  const eVoid=!isBridge(s,r,c+1)&&!isWalk(s,r,c+1);
  const p=osc(t,2.3,r*0.5+c*0.3);

  // Arche sculptée en pierre ivoire/or visible sous la rangée Sud du pont (y=25)
  if(r===25&&c===14){
   sprClean(ctx,"s8.fc_w_bridge_arch",sx+16,sy+24,64,28);
  }
  // Deck continu en marbre ivoire lisse + tapis royal légèrement en retrait + filets de cristal cyan
  drawSmoothIvory(ctx,sx,sy,"rgba(28,22,58,0.16)");
  if(wVoid)fr(ctx,`rgba(${P_CYAN},${(0.45+0.20*p).toFixed(2)})`,sx+3,sy,2,T);
  if(eVoid)fr(ctx,`rgba(${P_CYAN},${(0.45+0.20*p).toFixed(2)})`,sx+T-5,sy,2,T);
  if(c>=14&&c<=16){
   drawRoyalCarpetTile(ctx,sx,sy,r,c,true);
  }
  // Balustrades dorées rail_wv UNIQUEMENT sur les bords donnant sur le vide
  if(wVoid){
   if(!sprClean(ctx,"s8.rail_wv",sx-4,sy,9,T))fr(ctx,GOLD,sx,sy,3,T);
   fr(ctx,GOLD_DK,sx,sy,1,T);
   if(r===22||r===25){
    fr(ctx,GOLD,sx-1,sy+(r===22?0:T-6),6,6);
    fr(ctx,GOLD_HI,sx,sy+(r===22?1:T-5),3,3);
    drawGlow(ctx,sx+2,sy+(r===22?3:T-3),14,P_GOLD,0.28+0.10*p);
   }
  }
  if(eVoid){
   if(!sprClean(ctx,"s8.rail_wv",sx+T-5,sy,9,T))fr(ctx,GOLD,sx+T-3,sy,3,T);
   fr(ctx,GOLD_DK,sx+T-1,sy,1,T);
   if(r===22||r===25){
    fr(ctx,GOLD,sx+T-5,sy+(r===22?0:T-6),6,6);
    fr(ctx,GOLD_HI,sx+T-4,sy+(r===22?1:T-5),3,3);
    drawGlow(ctx,sx+T-2,sy+(r===22?3:T-3),14,P_GOLD,0.28+0.10*p);
   }
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){
    drawCoeurFloor(ctx,sx,sy,r,c,t,s);
    if(c>=14&&c<=16)drawRoyalCarpetTile(ctx,sx,sy,r,c,false);
    drawExitEdgeFade(ctx,sx,sy,ex.dir);
    return true;
   }
   return false;
  }
  if(tile===T_HAZARD){
   RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
   if(s&&isWater(s,r-1,c)&&isWater(s,r+1,c)&&isWater(s,r,c-1)&&isWater(s,r,c+1)){
    const h=tileHash(r,c,11149);
    if(h%7===0){
     const tw=osc(t,1.6+(h%4)*0.3,h&63);
     if(tw>0.38){
      const rx=sx+6+(h%18),ry=sy+6+((h>>4)%18);
      el(ctx,`rgba(${h%3===0?P_VIO:h&1?P_GOLD:"165,243,252"},${(0.05+0.08*tw).toFixed(2)})`,rx,ry,5.5+tw*2.5,2.0);
      star4(ctx,rx,ry,1.6+tw*1.2,h&1?`rgba(255,240,180,${(0.32+0.42*tw).toFixed(2)})`:`rgba(216,244,255,${(0.28+0.40*tw).toFixed(2)})`);
     }
    }
   }
   return true;
  }
  if(tile===T_BRIDGE)return drawCoeurBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawCoeurFloor(ctx,sx,sy,r,c,t,s);
  if(tile!==T_GRASS&&isPathTile(tile))drawCoeurPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. 4 PYLÔNES STELLAIRES FLOTTANTS 3×3 (bastion saphir & or plein — zéro grille parasite !) */
 let _pylonCv=null;
 function getPylonCanvas(){
  if(typeof document==="undefined")return null;
  const rdy=(ready("s8.rose_win")?1:0)|(ready("s8.fc_w_cpillar_v")?2:0)|(ready("s8.cf_w_0")?4:0);
  const sig="v83q,"+rdy;
  if(_pylonCv&&_pylonCv.sig===sig)return _pylonCv.cv;
  const w=3*T,h=3*T,cv=document.createElement("canvas");cv.width=w;cv.height=h;
  const o=cv.getContext("2d");if(!o)return null;o.imageSmoothingEnabled=false;

  // Base bastion pleine en saphir nuit royal (couvre proprement la grille 3×3 sans aucune coupure)
  const bg=o.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,"#1f2050");bg.addColorStop(0.55,"#181844");bg.addColorStop(1,"#0f0e2c");
  o.fillStyle=bg;o.fillRect(0,0,w,h);
  // Subtle starlight mosaic floor + inner chamfered frame
  fr(o,"rgba(125,211,252,0.08)",4,4,w-8,h-8);
  fr(o,"#18153e",6,6,w-12,h-12);
  // Fine gold outer frame harmonizing cleanly with the void cliff rim
  o.strokeStyle=GOLD_DK;o.lineWidth=3;o.strokeRect(1.5,1.5,w-3,h-3);
  o.strokeStyle=GOLD;o.lineWidth=1.5;o.strokeRect(2.5,2.5,w-5,h-5);
  // 4 corner golden bastion finials + cyan runes
  for(const [bx,by] of [[6,6],[w-14,6],[6,h-14],[w-14,h-14]]){
   fr(o,GOLD_DK,bx,by,8,8);fr(o,GOLD,bx+1,by+1,6,6);fr(o,"#38bdf8",bx+2.5,by+2.5,3,3);
  }
  // Inner circular astral sigil on the bastion terrace
  o.strokeStyle="rgba(253,224,71,0.42)";o.lineWidth=1.4;
  o.beginPath();o.ellipse(w*0.5,58,32,20,0,0,6.2832);o.stroke();
  o.strokeStyle="rgba(125,211,252,0.34)";o.lineWidth=1;
  o.beginPath();o.ellipse(w*0.5,58,24,14,0,0,6.2832);o.stroke();
  // Stepped ivory-gold sanctuary plinth beneath the spire
  fr(o,"#282146",20,56,w-40,14);fr(o,"#b5a290",22,55,w-44,10);fr(o,"#f2e6cc",24,55,w-48,4);
  fr(o,GOLD,20,66,w-40,2);fr(o,GOLD,22,55,w-44,1.5);
  // Sculpted central golden obelisk spire + cropped fluted side columns + rose window
  fr(o,"#2a2248",32,16,32,44);
  fr(o,"#6a587e",34,18,28,40);
  fr(o,"#dfd0b4",37,18,22,38);
  fr(o,"#fff6dc",41,18,14,36);
  drawCrop(o,"s8.fc_w_cpillar_v",0,8,16,40,20,24,14,34,16,48);
  drawCrop(o,"s8.fc_w_cpillar_v",0,8,16,40,w-34,24,14,34,16,48);
  sprClean(o,"s8.rose_win",36,26,24,22);
  fr(o,GOLD,35,25,26,2);fr(o,GOLD,35,47,26,2);
  // Golden pyramidal apex
  o.fillStyle=GOLD_DK;o.beginPath();o.moveTo(29,21);o.lineTo(w*0.5,5);o.lineTo(w-29,21);o.closePath();o.fill();
  o.fillStyle=GOLD;o.beginPath();o.moveTo(32,20);o.lineTo(w*0.5,7);o.lineTo(w-32,20);o.closePath();o.fill();
  o.fillStyle=GOLD_HI;o.beginPath();o.moveTo(41,19);o.lineTo(w*0.5,8);o.lineTo(w*0.5+4,19);o.closePath();o.fill();
  // Bottom rune veins descending toward the cliff edge
  fr(o,"rgba(125,211,252,0.52)",w*0.5-1,72,2,16);
  fr(o,"rgba(253,224,71,0.45)",w*0.5-14,74,2,12);
  fr(o,"rgba(253,224,71,0.45)",w*0.5+12,74,2,12);

  return(_pylonCv={sig,cv}).cv;
 }
 function findPylon(r,c){
  for(let i=0;i<PYLONS.length;i++)if(inBox(PYLONS[i],c,r,0))return PYLONS[i];
  return null;
 }
 function drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
  void th;void nW;void sW;void wW;void eW;
  if(s&&astralBorderExit(s,r,c))return true;
  const b=findPylon(r,c);
  if(b){
   const cv=getPylonCanvas();
   if(cv){
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cv,(c-b.x0)*T,(r-b.y0)*T,T,T,Math.round(sx),Math.round(sy),T,T);
   }else{
    fr(ctx,"#1d1c48",sx,sy,T,T);
    fr(ctx,GOLD,sx,sy,T,2);
   }
   // Couronne astrolabe & cristal étoilé animés au sommet du pylône
   if(c===b.x0+1&&r===b.y0){
    const p=osc(t,2.1,b.x0*0.4+b.y0*0.2),bob=Math.sin((t||0)*2.2+b.x0)*1.8;
    const ox=sx+16,oy=sy-2+bob;
    ctx.save();
    ctx.strokeStyle=`rgba(255,228,136,${(0.58+0.28*p).toFixed(2)})`;ctx.lineWidth=1.4;
    ctx.beginPath();ctx.ellipse(ox,oy,15,5,(t||0)*0.7+b.x0,0,6.2832);ctx.stroke();
    ctx.strokeStyle=`rgba(125,211,252,${(0.48+0.25*p).toFixed(2)})`;ctx.lineWidth=1.1;
    ctx.beginPath();ctx.ellipse(ox,oy,12,4,-(t||0)*0.9+b.y0,0,6.2832);ctx.stroke();
    ctx.restore();
    drawSolarOrb(ctx,ox,oy,4.0,t,b.x0+b.y0,P_GOLD);
   }
   if(c===b.x0+1&&r===b.y0+1){
    drawGlow(ctx,sx+16,sy+6,28,P_CYAN,0.22+0.08*osc(t,1.9,b.x0));
   }
   return true;
  }
  return false;
 }

 /* 5. DÉCORS DORÉS 100 % LISTE BLANCHE (zéro bandeau noir, zéro orb_ro_, zéro banner_wg) */
 function drawCoeurPillar(ctx,sx,sy,r,c,t){
  const p=osc(t,1.7,c+r);
  drawShadow(ctx,sx+16,sy+27,12,5,0.38);
  drawGoldPlinth(ctx,sx,sy,sy+14,22);
  if(!drawCrop(ctx,"s8.fc_w_cpillar_v",0,8,16,40,sx+7,sy-24,18,42,16,48)){
   sprClean(ctx,"s8.d_pillar_w",sx+6,sy-20,20,42);
  }
  // Chapiteau doré + flamme sacrée intégrée (jamais de lanterne murale flottante !)
  fr(ctx,GOLD_DK,sx+5,sy-26,22,4);
  fr(ctx,GOLD,sx+4,sy-27,24,3);
  fr(ctx,GOLD_HI,sx+6,sy-27,20,1);
  drawSolarOrb(ctx,sx+16,sy-32,2.8,t,c*0.6+r,P_GOLD);
  drawGlow(ctx,sx+16,sy-16,22,P_GOLD,0.18+0.08*p);
 }

 function drawCoeurObelisk(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,11213),p=osc(t,2.0,c*0.7+r);
  drawShadow(ctx,sx+16,sy+28,13,5.5,0.38);
  drawGoldPlinth(ctx,sx,sy,sy+13,22);
  sprClean(ctx,K_STELE_W[h%3],sx+4,sy-13,24,40);
  drawGlow(ctx,sx+16,sy-14,24,P_GOLD,0.22+0.09*p);
  star4(ctx,sx+16,sy-17,3.2+p*1.2,"#fffbe0");
 }

 function drawCoeurStatue(ctx,sx,sy,r,c,t){
  const p=osc(t,1.8,c*0.5+r);
  drawShadow(ctx,sx+16,sy+28,13,5.5,0.38);
  drawGoldPlinth(ctx,sx,sy,sy+10,22);
  sprClean(ctx,"s8.d_angel_w",sx+4,sy-22,24,44);
  // Auréole d'or fine flottant au-dessus de la statue angélique
  ctx.save();
  ctx.strokeStyle=`rgba(255,228,136,${(0.55+0.28*p).toFixed(2)})`;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.ellipse(sx+16,sy-18,7.5,2.6,0,0,6.2832);ctx.stroke();
  ctx.restore();
  drawGlow(ctx,sx+16,sy-12,22,P_GOLD,0.18+0.08*p);
 }

 function drawCoeurBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,11251),f8=Math.floor((t||0)*6+h)&7,p=osc(t,4.8,h);
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.40);
  drawGoldPlinth(ctx,sx,sy,sy+18,16);
  if(!sprClean(ctx,K_CBRAZ_W[f8],sx+4,sy-11,24,40)){
   el(ctx,"#9c7222",sx+16,sy+14,9,5);
   el(ctx,GOLD,sx+16,sy+12,8,3.5);
  }
  // Cœur de flamme solaire vive pour ressortir parfaitement sur l'écrin saphir
  drawGlow(ctx,sx+16,sy+2,34,P_WARM,0.36+0.12*p);
  el(ctx,"rgba(255,192,72,0.85)",sx+16,sy+8-p*1.2,4.5,6.2+p*1.4);
  el(ctx,"#fffbe0",sx+16,sy+9-p*0.8,2.4,3.6);
 }

 function drawCoeurCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,11287),p=osc(t,2.3+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.4+h)*2.0;
  drawShadow(ctx,sx+16,sy+27,12,5,0.36);
  drawGoldPlinth(ctx,sx,sy,sy+16,20);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-12,24,38);
  drawSolarOrb(ctx,sx+16,sy-14+bob,2.8,t,h,P_CYAN);
  drawGlow(ctx,sx+16,sy+2,24,P_CYAN,0.20+0.09*p);
 }

 function drawCoeurBanner(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,11303),f5=Math.floor((t||0)*2.4+h)%5;
  // Socle marbre/or + vrai mât doré + barre horizontale + bannière cramoisie/or SYMÉTRIQUE (jamais banner_wg !)
  drawShadow(ctx,sx+16,sy+28,11,4.5,0.36);
  drawGoldPlinth(ctx,sx,sy,sy+23,14);
  fr(ctx,GOLD_DK,sx+14.5,sy-18,3,41);
  fr(ctx,GOLD,sx+14.5,sy-18,1.5,41);
  fr(ctx,GOLD_DK,sx+6,sy-12,20,3.5);
  fr(ctx,GOLD,sx+6,sy-12,20,2);
  fr(ctx,GOLD_HI,sx+7,sy-12,18,1);
  drawSolarOrb(ctx,sx+16,sy-19,2.4,t,h,P_GOLD);
  sprClean(ctx,K_BNR_WR[f5],sx+7,sy-10,18,33);
 }

 function drawCoeurLantern(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,11311),p=osc(t,2.6,h);
  // Lampadaire céleste doré sur socle (jamais de torche murale flottante !)
  drawShadow(ctx,sx+16,sy+27,10,4.2,0.34);
  drawGoldPlinth(ctx,sx,sy,sy+22,12);
  fr(ctx,GOLD_DK,sx+14.5,sy-10,3,32);
  fr(ctx,GOLD,sx+14.5,sy-10,1.4,32);
  fr(ctx,GOLD_DK,sx+10.5,sy-11,11,3);
  fr(ctx,GOLD,sx+11,sy-10.5,10,1.5);
  drawGlow(ctx,sx+16,sy-14,28,P_WARM,0.30+0.10*p);
  el(ctx,"#fde047",sx+16,sy-14,4.2,5.0);
  el(ctx,"#fffbe8",sx+16,sy-14,2.2,2.8);
  fr(ctx,GOLD,sx+13,sy-20,6,2);
  fr(ctx,GOLD_HI,sx+14,sy-21,4,1);
 }

 function drawCoeurProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,11317),kd=(it&&it.kind)||"astral_urn";
  if(kd==="solar_throne"){
   // Emblème ailé sacré du trône solaire (s8.d_throne_w liste blanche, ancré à l'apse Nord)
   const p=osc(t,1.9,0.2);
   drawShadow(ctx,sx+16,sy+28,20,8,0.40);
   drawGoldPlinth(ctx,sx,sy,sy+14,44);
   sprClean(ctx,"s8.d_throne_w",sx-6,sy-14,44,42);
   drawSolarOrb(ctx,sx+16,sy-15,3.8,t,0.4,P_GOLD);
   drawGlow(ctx,sx+16,sy-2,38,P_GOLD,0.24+0.10*p);
   return;
  }
  if(kd==="star_shard"){
   drawShadow(ctx,sx+16,sy+25,9,4,0.28);
   drawGoldPlinth(ctx,sx,sy,sy+18,16);
   sprClean(ctx,K_CRYST[h&7],sx+7,sy-2,18,26);
   drawSolarOrb(ctx,sx+16,sy-5,2.2,t,h,P_GOLD);
   return;
  }
  // Urne/piédestal astral couronné d'un orbe solaire procédural lumineux
  drawShadow(ctx,sx+16,sy+27,9,4,0.34);
  sprClean(ctx,"s8.d_ped_w",sx+7,sy+8,18,20);
  drawSolarOrb(ctx,sx+16,sy+2,3.0,t,h,P_GOLD);
 }

 const DECAL_MAP={
  pillars:a=>drawCoeurPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  obelisks:a=>drawCoeurObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  statues:a=>drawCoeurStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawCoeurBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  crystals:a=>drawCoeurCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>drawCoeurBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>drawCoeurLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  props:a=>drawCoeurProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,idx=getLmIndex(s,th);
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th});}
  void tile;return true;
 }

 /* 6. GRAND AUTEL SOLAIRE (zéro ether_swirl carré sale !) & SEUIL SUD */
 function drawCoeurAltar(ctx,sx,sy,t,alive){
  const cx=sx+16,cy=sy+16,p=osc(t,2.1,0.2),f4=Math.floor((t||0)*3.2)&3;
  // Base runique propre et centrée sous solar_eye (le grand astrolabe circulaire est peint en espace monde dans drawAtmosphere)
  drawGlow(ctx,cx,cy,alive?58+p*6:40,alive?P_GOLD:P_CYAN,alive?0.34+0.12*p:0.22+0.08*p);
  sprClean(ctx,(alive?K_PAD_R:K_PAD_V)[f4],sx-4,sy-4,T+8,T+8);
  ctx.save();
  // Halo circulaire solaire pur (aucun rectangle rose !)
  const rg=ctx.createRadialGradient(cx,cy,4,cx,cy,26);
  if(alive){
   rg.addColorStop(0,"rgba(255,248,206,0.48)");
   rg.addColorStop(0.55,"rgba(253,210,92,0.22)");
   rg.addColorStop(1,"rgba(253,210,92,0)");
  }else{
   rg.addColorStop(0,"rgba(216,244,255,0.46)");
   rg.addColorStop(0.55,"rgba(125,211,252,0.20)");
   rg.addColorStop(1,"rgba(125,211,252,0)");
  }
  ctx.fillStyle=rg;ctx.beginPath();ctx.arc(cx,cy,26,0,6.2832);ctx.fill();
  ctx.strokeStyle=alive?`rgba(255,232,148,${(0.76+0.20*p).toFixed(2)})`:"rgba(176,226,255,0.62)";
  ctx.lineWidth=2.0;ctx.beginPath();ctx.ellipse(cx,cy+1,21,14,0,0,6.2832);ctx.stroke();
  ctx.strokeStyle=alive?`rgba(165,243,252,${(0.58+0.22*p).toFixed(2)})`:"rgba(224,244,255,0.45)";
  ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(cx,cy+1,13,8.6,0,0,6.2832);ctx.stroke();
  ctx.restore();
  return true;
 }

 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_ALTAR)return drawCoeurAltar(ctx,sx,sy,t,isBossAlive(s,ex));
  if(tile===T_PASSAGE){
   fr(ctx,GOLD,sx,sy+T-3,T,2);fr(ctx,GOLD_HI,sx,sy+T-3,T,1);
   if(c===15)drawChevron(ctx,sx,sy+2,"S",t,"255,244,196",0.2);
   drawGlow(ctx,sx+16,sy+16,22,P_GOLD,0.18+0.07*osc(t,2.6,c));
   return true;
  }
  return false;
 }

 const drawWallCanopy=()=>true;

 /* 7. GRAND ASTROLABE SOLAIRE COSMIQUE, RAYONS SACRÉS & ATMOSPHÈRE (replaceAtmosphere) */
 function drawAtmosphere(rc,th){
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,s=rc.session,t=rc.t||0,camX=rc.camX||0,camY=rc.camY||0;
  const w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352;
  const lm=s&&s.landmarks,al=lm&&(lm.bossAltar||lm.altarSpot)||{x:15,y:13};
  const alive=isBossAlive(s,null),p=osc(t,1.9,0.3),idx=getLmIndex(s,th);
  const ax=(al.x+0.5)*T-camX,ay=(al.y+0.5)*T-camY;

  ctx.save();
  // Douce patine cosmique pour unifier toute la scène
  fr(ctx,"rgba(14,10,44,0.08)",0,0,w,h);

  // Rayons solaires célestes tombant en éventail depuis le zénith Nord vers l'autel
  ctx.save();
  ctx.translate(ax,ay);
  const rayA=alive?(0.042+0.018*osc(t,1.2,0.5)):0.024;
  for(let i=0;i<8;i++){
   const ang=(i/8)*6.2832+t*(alive?0.06:0.025);
   ctx.fillStyle=`rgba(${i&1?P_CYAN:P_GOLD},${rayA.toFixed(3)})`;
   ctx.beginPath();
   ctx.moveTo(0,0);
   ctx.lineTo(Math.cos(ang-0.085)*136,Math.sin(ang-0.085)*126);
   ctx.lineTo(Math.cos(ang+0.085)*136,Math.sin(ang+0.085)*126);
   ctx.closePath();ctx.fill();
  }
  ctx.restore();

  // Lumières douces locales des brasiers, cristaux, lampadaires & pylônes
  if(idx&&idx.lights.length)for(let i=0;i<idx.lights.length;i++){
   const L=idx.lights[i],lx=L.x*T+16-camX,ly=L.y*T+12-camY;
   if(lx>=-L.rad*1.5&&lx<=w+L.rad*1.5&&ly>=-L.rad*1.5&&ly<=h+L.rad*1.5){
    drawGlow(ctx,lx,ly,L.rad,L.rgb,L.a*(0.78+0.22*osc(t,L.spd,L.ph)));
   }
  }

  // Grand Astrolabe Solaire concentrique en espace monde (rOuter=112px frôle exactement le haut du tapis royal r=17 !)
  ctx.save();ctx.translate(ax,ay);
  const rOuter=112,rMid=82,rInner=54,rCore=32;
  // Anneau extérieur doré + cyan net entourant exactement l'écrin saphir
  ctx.strokeStyle=alive?`rgba(255,222,126,${(0.66+0.20*p).toFixed(2)})`:"rgba(168,216,255,0.48)";
  ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(0,0,rOuter,0,6.2832);ctx.stroke();
  ctx.strokeStyle=alive?`rgba(255,246,204,${(0.46+0.18*p).toFixed(2)})`:"rgba(216,240,255,0.34)";
  ctx.lineWidth=1.0;ctx.beginPath();ctx.arc(0,0,rOuter+4,0,6.2832);ctx.stroke();
  ctx.strokeStyle=alive?`rgba(125,211,252,${(0.50+0.20*p).toFixed(2)})`:"rgba(148,204,242,0.36)";
  ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,rMid,0,6.2832);ctx.stroke();

  // 12 graduations zodiacales dorées en rotation lente entre rMid et rOuter
  for(let i=0;i<12;i++){
   const a=(i/12)*6.2832+t*(alive?0.12:0.04);
   ctx.strokeStyle=alive?(i%3===0?"rgba(255,240,180,0.78)":"rgba(253,224,71,0.44)"):"rgba(182,220,255,0.34)";
   ctx.lineWidth=i%3===0?2.0:1.2;
   ctx.beginPath();
   ctx.moveTo(Math.cos(a)*(rMid+3),Math.sin(a)*(rMid+3));
   ctx.lineTo(Math.cos(a)*(rOuter-3),Math.sin(a)*(rOuter-3));
   ctx.stroke();
   if(i%3===0){
    star4(ctx,Math.cos(a)*((rMid+rOuter)*0.5),Math.sin(a)*((rMid+rOuter)*0.5),3.0,"#fff6c8");
   }
  }
  // Cercle runique intermédiaire contre-rotatif
  ctx.strokeStyle=alive?`rgba(255,222,126,${(0.70+0.22*p).toFixed(2)})`:"rgba(176,204,238,0.42)";
  ctx.lineWidth=2.0;ctx.beginPath();ctx.ellipse(0,0,rInner,rInner*0.72,0,0,6.2832);ctx.stroke();
  ctx.strokeStyle=alive?`rgba(138,208,255,${(0.58+0.24*p).toFixed(2)})`:"rgba(156,192,226,0.34)";
  ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(0,0,rCore,rCore*0.72,0,0,6.2832);ctx.stroke();
  for(let i=0;i<8;i++){
   const a=(i/8)*6.2832-t*(alive?0.36:0.12);
   star4(ctx,Math.cos(a)*rInner,Math.sin(a)*rInner*0.72,i%2===0?2.5:1.6,alive?(i&1?"#9ce2ff":"#fff2b5"):"#c8dff8");
  }
  // 4 orbes solaires lumineux procéduraux orbitant majestueusement autour du boss (zéro orb_ro_ !)
  if(alive)for(let i=0;i<4;i++){
   const a=i*1.5708+t*0.95,ex=Math.cos(a)*46,ey=Math.sin(a)*28-5+Math.sin(t*2.6+i)*2.5;
   drawSolarOrb(ctx,ex,ey,3.3,t,i*1.2,i&1?P_CYAN:P_GOLD);
  }
  ctx.restore();

  // Poussière stellaire dorée et azurée flottant doucement à travers l'arène
  for(let i=0;i<26;i++){
   const sd=(i*1597334677)>>>0,tw=osc(t,1.3+(i%5)*0.3,sd&63);
   if(tw<0.30)continue;
   const x=(((sd%w)+t*(i&1?4.0:-3.0)-camX*0.25)%w+w)%w;
   const y=((((sd>>>10)%h)-t*(4.2+(i%3)*1.8)-camY*0.25)%h+h)%h;
   const col=`rgba(${i&1?"255,236,166":"172,228,255"},${Math.min(0.84,(tw-0.26)*0.95).toFixed(2)})`;
   if(i%4===0&&tw>0.58)star4(ctx,x,y,2.2,col);else fr(ctx,col,x,y,1.6,1.6);
  }
  ctx.restore();
 }

 const api={VERSION:"V8.3-coeur",replaceAtmosphere:true,drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawWallCanopy,drawAtmosphere};
 SA.registerZone("sanctuaire_coeur",api);
 WE.SANCTUAIRE_COEUR=api;
})();
