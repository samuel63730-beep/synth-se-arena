/* BIOME 8 — SANCTUAIRE ASTRAL : Z9 VESTIBULE DES ASTRES (v83 — refonte complète)
   Esplanade solaire royale (36×36) en marbre ivoire/or pur (grass=0).
   Zéro créneau marble_r/v au sol, zéro damier cloud_p, zéro cbridge écrasé, zéro wt_amb.
   Tapis royal 9-slice continu, grand escalier en pierre sculptée, ponts cristallins dorés
   (rail_wh/wv uniquement sur le vide), colonnes croppées (sy=8,sh=40), lampadaires célestes
   sur mât doré et Grand Portail Solaire monumental (r=0..1, c=14..22). */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,ready,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isWall,isWater,isPath,isWalk,osc}=RH;
 const {fr,el,star4,boxAt,sprT,astralBorderExit,drawExitEdgeFade,drawChevron}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_WALL_F=seq("fc_w_wall_f",3),K_WALL_B=seq("fc_w_wall_b",3),K_NICHE_R=seq("niche_r_",3);
 const K_CRYST=seq("cryst_",8),K_BRAZ_C=seq("braz_c_",8),K_PAD_R=seq("pad_r_",4);
 const K_BNR_WR=seq("banner_wr_",5),K_STELE_W=seq("d_stele_w_",3);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isSolidLand=(s,r,c)=>{const v=getCell(s,r,c);return v!==T_HAZARD&&v!==-1;};
 const vWall=(s,r,c)=>isWall(s,r,c)&&!astralBorderExit(s,r,c);
 const getSolarGate=s=>(s&&s.landmarks&&s.landmarks.solarGate)||null;
 const p9Key=(pre,n,sv,w,e)=>pre+(!n&&!w?"tl":!n&&!e?"tr":!sv&&!w?"bl":!sv&&!e?"br":!n?"t":!sv?"b":!w?"l":!e?"r":"c");
 const P_GOLD="253,224,71",P_CYAN="125,211,252",P_WARM="255,214,122";
 const GOLD="#f5d378",GOLD_DK="#a67c28",GOLD_HI="#fff6d2";

 /* Helper de recadrage propre via canvas tampon 1px (crope le bandeau noir de fc_w_cpillar_v, etc.) */
 const _cropCache=Object.create(null);
 function drawCrop(ctx,key,sx,sy,sw,sh,dx,dy,dw,dh){
  const a=(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
  if(!a||!a.isReady||!a.isReady(key))return false;
  if(typeof document==="undefined")return spr(ctx,key,dx,dy,dw,dh);
  const ck=key+"|"+sx+","+sy+","+sw+","+sh;
  let cv=_cropCache[ck];
  if(!cv){
   let full=_cropCache["F|"+key];
   if(!full){
    full=document.createElement("canvas");full.width=sw+sx+2;full.height=sh+sy+2;
    const fo=full.getContext("2d");if(!fo)return false;fo.imageSmoothingEnabled=false;
    const nat=(key==="s8.fc_w_cpillar_v")?[16,48]:(key==="s8.stair_w")?[32,48]:(key==="s8.cf_w_0"||key==="s8.cfloor_w_c")?[16,16]:[sw+sx,sh+sy];
    full.width=nat[0]+2;full.height=nat[1]+2;
    const fo2=full.getContext("2d");if(!fo2)return false;fo2.imageSmoothingEnabled=false;
    a.drawTile(fo2,key,1,1,nat[0],nat[1]);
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

 /* Socle en marbre ivoire/or harmonisé (remplace plinth_r rose/violet) */
 function drawGoldPlinth(ctx,sx,sy,yTop,w){
  const x0=Math.round(sx+(T-w)*0.5),h=Math.round(sy+28-yTop);
  fr(ctx,"#3e3a58",x0-1,yTop+h-3,w+2,4);
  fr(ctx,"#6c6278",x0,yTop,w,h-2);
  fr(ctx,"#b8a898",x0+1,yTop+1,w-2,h-4);
  fr(ctx,"#efe3c8",x0+1,yTop+1,w-2,3);
  fr(ctx,GOLD_DK,x0,yTop+h-4,w,2);
  fr(ctx,GOLD,x0-1,yTop,w+2,2);
  fr(ctx,GOLD_HI,x0,yTop,w,1);
 }

 /* 1. SOLS EN MARBRE IVOIRE/OR LISSE & LUMINEUX (zéro cadrillage brun, zéro créneau rose) */
 function drawSmoothIvory(ctx,sx,sy,tone){
  // Centre lisse de cf_w_0 (12×12 sans bord brun épais) + joints architecturaux ultra fins
  if(!drawCrop(ctx,"s8.cf_w_0",2,2,12,12,sx,sy,T,T)){
   fr(ctx,"#cfc8b4",sx,sy,T,T);
  }
  if(tone)fr(ctx,tone,sx,sy,T,T);
  fr(ctx,"rgba(255,250,232,0.18)",sx,sy,T,1);
  fr(ctx,"rgba(255,250,232,0.12)",sx,sy,1,T);
  fr(ctx,"rgba(92,76,68,0.18)",sx,sy+T-1,T,1);
  fr(ctx,"rgba(92,76,68,0.16)",sx+T-1,sy,1,T);
 }
 function drawVestibuleFloor(ctx,sx,sy,r,c,t,s){
  const h=tileHash(r,c,9043);
  const nL=!s||isSolidLand(s,r-1,c),sL=!s||isSolidLand(s,r+1,c),wL=!s||isSolidLand(s,r,c-1),eL=!s||isSolidLand(s,r,c+1);
  const onEdge=!nL||!sL||!wL||!eL;
  const isParvis=r>=1&&r<=7&&c>=13&&c<=23;
  const isReliq=(c<=8||c>=28)&&r>=10&&r<=24;
  const isNave=!isParvis&&!isReliq&&r>=10&&r<=24;
  const subtleTone=((r+c)&1)?"rgba(24,20,48,0.06)":"rgba(255,246,216,0.05)";

  // Dalle de marbre ivoire lisse et lumineuse partout (parvis, nef, reliquaires, culée Sud)
  const cornerAccent=(isParvis&&((r===2||r===6)&&(c===14||c===22)))||
   (isNave&&((r===11||r===23)&&(c===15||c===21)))||
   (isReliq&&((r===11||r===23)&&(c===3||c===7||c===29||c===33)));
  const diamondAccent=(isNave&&((r===13||r===21)&&(c===14||c===22)))||(r===31&&(c===13||c===27))||
   (isReliq&&(r===14||r===20)&&(c===3||c===7||c===29||c===33));

  if(cornerAccent){
   drawSmoothIvory(ctx,sx,sy,"rgba(24,20,48,0.08)");
   sprClean(ctx,"s8.crest_w_0",sx+4,sy+4,24,24);
   fr(ctx,"rgba(24,20,48,0.10)",sx,sy,T,T);
  }else if(diamondAccent){
   drawSmoothIvory(ctx,sx,sy,"rgba(255,240,188,0.06)");
   fr(ctx,"rgba(245,211,120,0.44)",sx+6,sy+6,20,20);
   fr(ctx,"#cfc8b4",sx+8,sy+8,16,16);
   fr(ctx,"rgba(24,20,48,0.14)",sx+11,sy+11,10,10);
   fr(ctx,"rgba(253,224,71,0.34)",sx+13,sy+13,6,6);
  }else{
   drawSmoothIvory(ctx,sx,sy,isParvis?"rgba(255,242,196,0.08)":(isReliq?"rgba(32,26,58,0.07)":subtleTone));
  }
  // Subtile patine céleste uniforme pour intégrer le marbre à la nuit étoilée
  fr(ctx,"rgba(22,22,52,0.20)",sx,sy,T,T);

  // Halo solaire chaleureux rayonnant sur le parvis du Grand Portail
  if(isParvis){
   const dG=Math.hypot(c-18,r-1.5);
   if(dG<5.8)fr(ctx,`rgba(255,228,138,${((5.8-dG)*0.026).toFixed(3)})`,sx,sy,T,T);
  }
  // Bordure biseautée dorée et ivoire nette tout autour de chaque îlot
  if(!nL){fr(ctx,GOLD_DK,sx,sy,T,4);fr(ctx,GOLD,sx,sy,T,2);fr(ctx,GOLD_HI,sx,sy,T,1);fr(ctx,"rgba(255,246,208,0.24)",sx,sy+4,T,2);}
  if(!sL){fr(ctx,"rgba(48,40,56,0.44)",sx,sy+T-5,T,2);fr(ctx,GOLD_DK,sx,sy+T-3,T,3);fr(ctx,GOLD,sx,sy+T-2,T,1);}
  if(!wL){fr(ctx,GOLD_DK,sx,sy,4,T);fr(ctx,GOLD,sx,sy,2,T);fr(ctx,GOLD_HI,sx,sy,1,T);fr(ctx,"rgba(255,246,208,0.18)",sx+4,sy,2,T);}
  if(!eL){fr(ctx,"rgba(48,40,56,0.38)",sx+T-5,sy,2,T);fr(ctx,GOLD_DK,sx+T-3,sy,3,T);fr(ctx,GOLD,sx+T-2,sy,1,T);}
  // Ombre douce au pied de la façade Nord du Grand Portail
  if(s&&vWall(s,r-1,c)){fr(ctx,"rgba(12,10,28,0.34)",sx,sy,T,5);fr(ctx,"rgba(12,10,28,0.14)",sx,sy+5,T,4);}
  // Scintillements discrets
  if(!onEdge&&h%31===0){
   const tw=osc(t,1.9+(h%3)*0.25,r*1.1+c*0.8);
   if(tw>0.52)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw*0.9,`rgba(255,246,196,${(0.24+0.30*tw).toFixed(2)})`);
  }
 }

 /* 2. GRAND ESCALIER CONTINU EN MARBRE IVOIRE/OR (box 17..19, 4..6 = 96×96) */
 let _stairCv=null;
 function getStairCanvas(w,h){
  const rdy=ready("s8.stair_w")?1:0;
  const sig=`v83,${w},${h},${rdy}`;
  if(_stairCv&&_stairCv.sig===sig)return _stairCv.cv;
  if(typeof document==="undefined")return null;
  const cv=document.createElement("canvas");cv.width=w;cv.height=h;
  const o=cv.getContext("2d");if(!o)return null;o.imageSmoothingEnabled=false;
  const rail=6,inX=rail,inW=w-rail*2;
  // Base pierre chaude continue + 9 marches sculptées nettes et biseautées
  fr(o,"#5b5064",0,0,w,h);
  if(!drawCrop(o,"s8.stair_w",0,0,32,48,inX,0,inW,h)){
   const steps=9,sh=h/steps;
   for(let i=0;i<steps;i++){
    const yy=Math.round(i*sh),hh=Math.ceil(sh);
    fr(o,i&1?"#dfd1b4":"#e8dcc2",inX,yy,inW,Math.max(2,hh-3));
    fr(o,"#fff6dc",inX,yy,inW,1);
    fr(o,"#8e7f68",inX,yy+hh-3,inW,3);
    fr(o,"rgba(28,22,44,0.34)",inX,yy+hh-1,inW,1);
   }
  }
  // Subtile lumière dorée descendante et contraste net entre chaque marche
  const sg=o.createLinearGradient(0,0,0,h);
  sg.addColorStop(0,"rgba(255,244,188,0.16)");sg.addColorStop(0.5,"rgba(255,232,150,0.04)");sg.addColorStop(1,"rgba(18,16,38,0.20)");
  o.fillStyle=sg;o.fillRect(inX,0,inW,h);
  // Bandeau doré discret de la marche sommitale
  fr(o,GOLD,inX,0,inW,2);fr(o,GOLD_HI,inX,0,inW,1);
  // Limons latéraux sculptés en marbre ivoire/or encadrant l'escalier
  const drawRail=x0=>{
   fr(o,"#473c54",x0,0,rail,h);
   fr(o,"#c8b698",x0+1,0,rail-2,h);
   fr(o,"#efe2c4",x0+1,0,2,h);
   fr(o,GOLD,x0,0,1,h);fr(o,GOLD,x0+rail-1,0,1,h);
   // Petits chapiteaux dorés en haut et en bas
   fr(o,GOLD_DK,x0-1,0,rail+2,5);fr(o,GOLD,x0,0,rail,3);fr(o,GOLD_HI,x0,0,rail,1);
   fr(o,GOLD_DK,x0-1,h-6,rail+2,6);fr(o,GOLD,x0,h-5,rail,3);fr(o,GOLD_HI,x0,h-5,rail,1);
  };
  drawRail(0);drawRail(w-rail);
  // Ombre douce au pied de la dernière marche
  fr(o,"rgba(10,12,30,0.34)",inX,h-3,inW,3);
  return(_stairCv={sig,cv}).cv;
 }
 function drawVestibuleStair(ctx,sx,sy,r,c,box,t){
  const w=(box.x1-box.x0+1)*T,h=(box.y1-box.y0+1)*T;
  const cv=getStairCanvas(w,h);
  if(cv){
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(cv,(c-box.x0)*T,(r-box.y0)*T,T,T,Math.round(sx),Math.round(sy),T,T);
  }else{
   sprT(ctx,"s8.cf_w_0",sx,sy,"#8c7f72");
  }
  if(r===box.y0){
   const p=osc(t,2.0,c*0.5);
   fr(ctx,`rgba(${P_GOLD},${(0.22+0.14*p).toFixed(2)})`,sx+(c===box.x0?6:0),sy,T-(c===box.x0?6:0)-(c===box.x1?6:0),2);
  }
  return true;
 }

 /* 3. ALLÉE ROYALE & TAPIS CRAMOISI 9-SLICE (c=17..19, continu vers le Grand Portail) */
 function isMainCarpet(r,c){
  if(c<17||c>19)return false;
  return(r>=2&&r<=3)||(r>=10&&r<=24)||(r>=28&&r<=30);
 }
 function drawCarpetTile(ctx,sx,sy,r,c,t){
  const nC=isMainCarpet(r-1,c),sC=isMainCarpet(r+1,c),wC=isMainCarpet(r,c-1),eC=isMainCarpet(r,c+1);
  // Le tapis s'étend sur les 3 tuiles c=17..19 avec vrais bords or brodés 9-slice
  const rk=!nC&&!wC?"tl":!nC&&!eC?"tr":!sC&&!wC?"bl":!sC&&!eC?"br":!nC?"t":!sC?"b":!wC?"l":!eC?"r":"m";
  if(!sprClean(ctx,"s8.rug_red_"+rk,sx,sy,T,T)){
   fr(ctx,"#8f243b",sx,sy,T,T);
   if(!wC)fr(ctx,GOLD,sx,sy,3,T);if(!eC)fr(ctx,GOLD,sx+T-3,sy,3,T);
   if(!nC)fr(ctx,GOLD,sx,sy,T,3);if(!sC)fr(ctx,GOLD,sx,sy+T-3,T,3);
  }
  // Médaillons dorés solaires centrés AVANT la patine globale (0 couture rouge visible !)
  if(c===18&&(r===17||r===21||r===13||r===29)){
   const sz=r===17?30:22,off=(T-sz)>>1;
   sprClean(ctx,"s8.rug_red_c",sx+off,sy+off,sz,sz);
  }
  // Légère patine nocturne uniforme sur tapis + médaillon pour une fusion parfaite
  fr(ctx,"rgba(28,12,38,0.18)",sx,sy,T,T);
  if(c===18&&r===17){
   drawGlow(ctx,sx+16,sy+16,30,P_GOLD,0.20+0.06*osc(t,2.0,0.4));
  }
 }
 function drawVestibulePath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawVestibuleStair(ctx,sx,sy,r,c,st,t);
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const isEW=(r>=16&&r<=18&&c>=5&&c<=31);
  const isReliqSpur=((c===5||c===31)&&r>=12&&r<=22);

  // Dalles claires en marbre ivoire lisse légèrement rehaussé (voie royale très lisible)
  drawSmoothIvory(ctx,sx,sy,"rgba(255,244,206,0.14)");
  fr(ctx,"rgba(20,18,46,0.12)",sx,sy,T,T);

  // Fin liseré doré uniquement sur les rebords de chemin qui donnent sur T_FLOOR
  const trim="rgba(245,211,120,0.58)",hi="rgba(255,248,208,0.52)";
  if(!n&&isSolidLand(s,r-1,c)){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy,T,1);}
  if(!sv&&isSolidLand(s,r+1,c))fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w&&isSolidLand(s,r,c-1)){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx,sy,1,T);}
  if(!e&&isSolidLand(s,r,c+1))fr(ctx,trim,sx+T-2,sy,2,T);

  // Ruban cramoisi/or royal continu le long des allées O/E & reliquaires
  if(isEW&&r===17&&(c<16||c>20)){
   fr(ctx,"rgba(154,36,64,0.72)",sx,sy+9,T,14);
   fr(ctx,GOLD,sx,sy+8,T,1);
   fr(ctx,GOLD,sx,sy+23,T,1);
   if(c%3===0)star4(ctx,sx+16,sy+16,2.3,"#fde68a");
  }else if(isReliqSpur&&(r<16||r>18)){
   fr(ctx,"rgba(154,36,64,0.68)",sx+10,sy,12,T);
   fr(ctx,GOLD,sx+9,sy,1,T);
   fr(ctx,GOLD,sx+22,sy,1,T);
   if(r%3===0)star4(ctx,sx+16,sy+16,2.0,"#fde68a");
  }
  // Grand tapis royal cramoisi/or 9-slice (3 cases de large sur toute la nef)
  if(isMainCarpet(r,c))drawCarpetTile(ctx,sx,sy,r,c,t);
  void nb;void th;return true;
 }

 /* 4. PONTS CRISTALLINS DORÉS (dalles cfloor_w/cf_w + rail_wh/wv uniquement sur le vide) */
 function drawVestibuleBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const nVoid=!nB&&!nW,sVoid=!sB&&!sW,wVoid=!wB&&!wW,eVoid=!eB&&!eW;
  const isHoriz=(nVoid||sVoid)&&!(wVoid||eVoid);
  const p=osc(t,2.0,r*0.4+c*0.4);
  // Deck continu en dalles de marbre ivoire lisse (zéro fc_w_cbridge_l/d/r ni cbridge_w écrasé !)
  drawSmoothIvory(ctx,sx,sy,"rgba(255,244,206,0.14)");
  fr(ctx,"rgba(20,18,46,0.12)",sx,sy,T,T);
  // Chemin royal lumineux traversant le pont
  if(isHoriz&&r===17){
   fr(ctx,"rgba(154,36,64,0.72)",sx,sy+9,T,14);
   fr(ctx,GOLD,sx,sy+8,T,1);fr(ctx,GOLD,sx,sy+23,T,1);
   fr(ctx,`rgba(${P_GOLD},${(0.14+0.08*p).toFixed(2)})`,sx,sy+13,T,6);
  }else if(!isHoriz&&c===18){
   fr(ctx,"rgba(154,36,64,0.76)",sx+4,sy,T-8,T);
   fr(ctx,GOLD,sx+3,sy,2,T);fr(ctx,GOLD,sx+T-5,sy,2,T);
   fr(ctx,`rgba(${P_GOLD},${(0.16+0.08*p).toFixed(2)})`,sx+11,sy,10,T);
  }else{
   fr(ctx,`rgba(${P_GOLD},${(0.06+0.04*p).toFixed(2)})`,sx,sy,T,T);
  }
  // Balustrades rail_wh / rail_wv UNIQUEMENT face au vide T_HAZARD
  if(nVoid){
   fr(ctx,GOLD,sx,sy,T,2);
   if(!sprClean(ctx,"s8.rail_wh",sx,sy-3,T,10))fr(ctx,GOLD,sx,sy,T,3);
  }
  if(sVoid){
   fr(ctx,"rgba(16,12,32,0.52)",sx,sy+T-2,T,4);
   fr(ctx,GOLD_DK,sx,sy+T-3,T,1);
   if(!sprClean(ctx,"s8.rail_wh",sx,sy+T-10,T,10))fr(ctx,GOLD,sx,sy+T-3,T,3);
  }
  if(wVoid){
   fr(ctx,GOLD,sx,sy,2,T);
   if(!sprClean(ctx,"s8.rail_wv",sx-1,sy,10,T))fr(ctx,GOLD,sx,sy,3,T);
  }
  if(eVoid){
   fr(ctx,GOLD_DK,sx+T-2,sy,2,T);
   if(!sprClean(ctx,"s8.rail_wv",sx+T-9,sy,10,T))fr(ctx,GOLD,sx+T-3,sy,3,T);
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawVestibuleFloor(ctx,sx,sy,r,c,t,s);drawVestibulePath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){
   RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
   if(s&&isWater(s,r-1,c)&&isWater(s,r+1,c)&&isWater(s,r,c-1)&&isWater(s,r,c+1)){
    const h=tileHash(r,c,9137);
    if(h%9===0){
     const tw=osc(t,1.6+(h%3)*0.3,h&63);
     if(tw>0.44)star4(ctx,sx+8+(h%16),sy+8+((h>>4)%16),1.5+tw*1.1,h&1?`rgba(255,242,188,${(0.28+0.38*tw).toFixed(2)})`:`rgba(186,238,255,${(0.24+0.34*tw).toFixed(2)})`);
    }
   }
   return true;
  }
  if(tile===T_BRIDGE)return drawVestibuleBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  drawVestibuleFloor(ctx,sx,sy,r,c,t,s);
  if(tile!==T_GRASS&&isPathTile(tile))drawVestibulePath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 5. GRAND PORTAIL SOLAIRE MONUMENTAL (cache offscreen 9 tuiles = 288×32 sur r=0, raccord parfait r=1) */
 let _gateCv=null;
 function getSolarGateCanvas(){
  const rdy=(ready("s8.fc_w_wall_f0")?1:0)|(ready("s8.cdoor_w_o")?2:0)|(ready("s8.fc_w_cpillar_v")?4:0)|(ready("s8.rose_win")?8:0);
  const sig=`v83,${rdy}`;
  if(_gateCv&&_gateCv.sig===sig)return _gateCv.cv;
  if(typeof document==="undefined")return null;
  const W=9*T,H=T,cv=document.createElement("canvas");cv.width=W;cv.height=H;
  const o=cv.getContext("2d");if(!o)return null;o.imageSmoothingEnabled=false;
  // Base maçonnée continue sur les 9 tuiles c=14..22
  fr(o,"#2c2640",0,0,W,H);
  for(let i=0;i<9;i++){
   const tx=i*T;
   sprT(o,K_WALL_F[i%3],tx,0,"#4a3e4c");
   spr(o,K_WALL_B[i%3],tx,16,T,16);
  }
  fr(o,"rgba(24,18,46,0.22)",0,0,W,H);
  // Corniche supérieure dorée continue + socle inférieur ciselé
  fr(o,GOLD_DK,0,0,W,4);fr(o,GOLD,0,0,W,3);fr(o,GOLD_HI,0,1,W,1);
  fr(o,GOLD_DK,0,H-3,W,3);fr(o,GOLD,0,H-3,W,2);
  // Contreforts / colonnes sculptées croppées (zéro px noir) en c=14, 16.5, 20.5, 22
  const drawPil=x=>{
   if(!drawCrop(o,"s8.fc_w_cpillar_v",0,8,16,40,x,2,16,H-4)){
    fr(o,"#968478",x,2,16,H-4);fr(o,GOLD,x,2,2,H-4);
   }
   fr(o,GOLD,x-1,2,18,3);fr(o,GOLD_HI,x,2,16,1);
   fr(o,GOLD_DK,x-1,H-5,18,3);fr(o,GOLD,x,H-5,16,2);
  };
  drawPil(8);drawPil(W-24);         // Contreforts extrêmes c=14 et c=22
  drawPil(3*T-14);drawPil(6*T-2);   // Pilastres monumentaux encadrant l'arche c=17..19
  // Arche solaire centrale monumentale (x=96..192 = c=17..19)
  const ax=3*T,aw=3*T;
  const g=o.createLinearGradient(ax+aw*0.5,5,ax+aw*0.5,H);
  g.addColorStop(0,"#fff9d8");g.addColorStop(0.32,"#fde047");g.addColorStop(0.68,"#7dd3fc");g.addColorStop(1,"#1d4ed8");
  o.fillStyle=g;o.fillRect(ax+8,7,aw-16,H-7);
  sprClean(o,"s8.cdoor_w_o",ax+2,0,aw-4,H);
  // Fronton doré sculpté au-dessus de l'ouverture avec rosace lumineuse centrée
  fr(o,GOLD_DK,ax-2,0,aw+4,8);fr(o,GOLD,ax,0,aw,6);fr(o,GOLD_HI,ax+2,1,aw-4,1);
  sprClean(o,"s8.rose_win",ax+aw*0.5-9,1,18,16);
  // Niches runiques symétriques dans les ailes c=15 et c=21
  sprClean(o,K_NICHE_R[0],1*T+8,9,16,18);
  sprClean(o,K_NICHE_R[0],7*T+8,9,16,18);
  return(_gateCv={sig,cv}).cv;
 }
 function drawSolarGateWall(ctx,sx,sy,r,c,t,s){
  const sg=getSolarGate(s);
  if(!sg||r!==0||c<14||c>22)return false;
  const cv=getSolarGateCanvas();
  const p=osc(t,2.0,c*0.35),f5=Math.floor((t||0)*2.4+c)%5,f4=Math.floor((t||0)*4+c)&3;
  ctx.save();ctx.beginPath();ctx.rect(Math.round(sx),Math.round(sy),T,T);ctx.clip();
  if(cv){ctx.imageSmoothingEnabled=false;ctx.drawImage(cv,(c-14)*T,0,T,T,Math.round(sx),Math.round(sy),T,T);}
  else fr(ctx,"#3e3654",sx,sy,T,T);
  // Bannières murales royales cramoisi/or animées et STRICTEMENT symétriques en c=16 et c=20
  if(c===16)sprClean(ctx,K_BNR_WR[f5],sx+3,sy+2,16,28);
  if(c===20)sprClean(ctx,K_BNR_WR[f5],sx+13,sy+2,16,28);
  // Appliques murales allumées fixées proprement sur les ailes (c=15 et c=21)
  if(c===15){sprClean(ctx,"s8.lantern_wt_"+f4,sx+1,sy+8,11,11);drawGlow(ctx,sx+6,sy+13,16,P_WARM,0.22+0.06*p);}
  if(c===21){sprClean(ctx,"s8.lantern_wt_"+f4,sx+20,sy+8,11,11);drawGlow(ctx,sx+26,sy+13,16,P_WARM,0.22+0.06*p);}
  // Scintillement sur la rosace centrale c=18
  if(c===18){
   drawGlow(ctx,sx+16,sy+10,22,P_WARM,0.34+0.12*p);
   star4(ctx,sx+16,sy+9,4.2+p*1.2,`rgba(255,250,210,${(0.75+0.25*p).toFixed(2)})`);
  }
  ctx.restore();
  return true;
 }
 function drawSolarGateFlankBrazier(ctx,sx,sy,r,c,t,s){
  const sg=getSolarGate(s);
  if(!sg||r!==sg.y||(c!==sg.x0-1&&c!==sg.x1+1))return;
  const f8=Math.floor((t||0)*6+c*2)&7,p=osc(t,3.2,c);
  drawShadow(ctx,sx+16,sy+27,11,4.5,0.38);
  drawGoldPlinth(ctx,sx,sy,sy+16,18);
  sprClean(ctx,K_BRAZ_C[f8],sx+6,sy-10,20,32);
  drawGlow(ctx,sx+16,sy+2,28,P_WARM,0.32+0.10*p);
 }
 function drawSolarGatePassage(ctx,sx,sy,r,c,t,s){
  const sg=getSolarGate(s);
  if(!sg||r!==sg.y||c<sg.x0||c>sg.x1)return false;
  const mid=(sg.x0+sg.x1)>>1,p=osc(t,2.4,c*0.5),wave=(t||0)*2.5,f4=Math.floor((t||0)*3.2)&3;
  // Base de lumière solaire ascendante prolongeant exactement l'arche ouverte de r=0
  fr(ctx,"#182852",sx,sy,T,T);
  ctx.save();ctx.globalAlpha=0.55;sprClean(ctx,K_PAD_R[f4],sx,sy,T,T);ctx.restore();
  const xL=c===sg.x0?3:0,wC=T-(c===sg.x0?3:0)-(c===sg.x1?3:0);
  const vg=ctx.createLinearGradient(sx,sy,sx,sy+T);
  vg.addColorStop(0,`rgba(255,244,178,${(0.76+0.16*p).toFixed(2)})`);
  vg.addColorStop(0.55,`rgba(125,211,252,${(0.46+0.14*p).toFixed(2)})`);
  vg.addColorStop(1,"rgba(24,52,118,0.28)");
  ctx.fillStyle=vg;ctx.fillRect(sx+xL,sy,wC,T);
  for(let i=0;i<3;i++){
   const rx=sx+xL+4+i*8+Math.sin(wave+i*1.6+c)*1.2,ry=T-((wave*12+i*11+c*5)%(T+6));
   fr(ctx,i&1?"rgba(255,250,210,0.72)":"rgba(186,236,255,0.62)",rx,sy+Math.max(0,ry),2,Math.min(8,T-Math.max(0,ry)));
  }
  // Pilastres dorés latéraux reliant exactement r=0 à la base du seuil r=1
  if(c===sg.x0){fr(ctx,GOLD_DK,sx,sy,4,T);fr(ctx,GOLD,sx+1,sy,2,T);fr(ctx,GOLD_HI,sx+1,sy,1,T);}
  if(c===sg.x1){fr(ctx,GOLD_DK,sx+T-4,sy,4,T);fr(ctx,GOLD,sx+T-3,sy,2,T);fr(ctx,GOLD_HI,sx+T-2,sy,1,T);}
  fr(ctx,GOLD_DK,sx,sy+T-3,T,3);fr(ctx,GOLD,sx,sy+T-3,T,2);fr(ctx,GOLD_HI,sx,sy+T-3,T,1);
  if(c===mid){
   drawGlow(ctx,sx+16,sy+10,44,P_WARM,0.34+0.12*p);
   drawChevron(ctx,sx,sy+2,"N",t,"255,252,216",0.1);
  }
  return true;
 }
 function drawSouthExitPassage(ctx,sx,sy,r,c,t,s){
  if(!s||r<33)return false;
  const p=osc(t,2.8,c*0.5);
  // Seuil de sortie Sud net (c=14..16 vers Z8, c=24..26 vers Z7)
  if(c===15||c===25){
   drawGlow(ctx,sx+16,sy+16,24,P_GOLD,0.22+0.08*p);
   drawChevron(ctx,sx,sy,"S",t,"255,248,200",c*0.3);
  }else{
   fr(ctx,`rgba(${P_GOLD},${(0.14+0.08*p).toFixed(2)})`,sx+2,sy+T-4,T-4,2);
  }
  return true;
 }

 /* 6. DÉCORS SOLAIRES HARMONISÉS (zéro px noir, zéro potence en bois, zéro arbre coupé) */
 function drawVestPillar(ctx,sx,sy,r,c,t){
  const p=osc(t,1.6,c*0.7+r);
  drawShadow(ctx,sx+16,sy+27,12,4.8,0.36);
  drawGoldPlinth(ctx,sx,sy,sy+16,20);
  // Crop obligatoire sy=8, sh=40 pour supprimer le bandeau noir opaque de 7px en haut !
  if(!drawCrop(ctx,"s8.fc_w_cpillar_v",0,8,16,40,sx+7,sy-22,18,40)){
   sprClean(ctx,"s8.d_pillar_w",sx+6,sy-20,20,44);
  }
  fr(ctx,GOLD_DK,sx+5,sy-24,22,4);fr(ctx,GOLD,sx+6,sy-24,20,2);fr(ctx,GOLD_HI,sx+7,sy-24,18,1);
  drawGlow(ctx,sx+16,sy-16,14,P_GOLD,0.14+0.05*p);
 }
 function drawVestObelisk(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,9157),p=osc(t,2.0,c*0.6+r);
  drawShadow(ctx,sx+16,sy+27,12,5,0.34);
  drawGoldPlinth(ctx,sx,sy,sy+15,20);
  sprClean(ctx,K_STELE_W[h%3],sx+5,sy-12,22,36);
  drawGlow(ctx,sx+16,sy-5,22,P_GOLD,0.20+0.07*p);
  if(p>0.72)star4(ctx,sx+16,sy-12,2.4,"#fffbe0");
 }
 function drawVestStatue(ctx,sx,sy,r,c,t){
  const p=osc(t,1.7,c*0.6+r);
  drawShadow(ctx,sx+16,sy+27,12,5,0.36);
  drawGoldPlinth(ctx,sx,sy,sy+16,20);
  sprClean(ctx,"s8.d_angel_w",sx+5,sy-22,22,44);
  ctx.save();ctx.strokeStyle=`rgba(255,228,138,${(0.46+0.26*p).toFixed(2)})`;
  ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(sx+16,sy-16,7.5,2.5,0,0,6.2832);ctx.stroke();ctx.restore();
  drawGlow(ctx,sx+16,sy-12,22,P_GOLD,0.18+0.07*p);
 }
 function drawVestBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,9181),f8=Math.floor((t||0)*6+h)&7;
  drawShadow(ctx,sx+16,sy+27,10.5,4.5,0.34);
  drawGoldPlinth(ctx,sx,sy,sy+18,16);
  sprClean(ctx,K_BRAZ_C[f8],sx+6,sy-10,20,32);
  drawGlow(ctx,sx+16,sy+1,26,P_WARM,0.26+0.08*osc(t,5.0,h));
 }
 function drawVestLantern(ctx,sx,sy,r,c,t){
  // Vrai lampadaire céleste sur socle de marbre & mât doré (zéro potence en bois flottante !)
  const h=tileHash(r,c,9209),p=osc(t,2.6,h);
  drawShadow(ctx,sx+16,sy+27,9.5,4,0.34);
  drawGoldPlinth(ctx,sx,sy,sy+22,12);
  fr(ctx,"#7c5c1e",sx+14.5,sy-9,3,31);
  fr(ctx,GOLD,sx+14.5,sy-9,1.2,31);
  fr(ctx,GOLD_DK,sx+11,sy-10,10,2.5);
  fr(ctx,GOLD_HI,sx+12,sy-10,8,1);
  drawGlow(ctx,sx+16,sy-13,26,P_WARM,0.28+0.09*p);
  el(ctx,"#fde047",sx+16,sy-13,4.2,5.0);
  el(ctx,"#fffbe0",sx+16,sy-13,2.2,2.8);
  fr(ctx,GOLD,sx+13,sy-18,6,2);
 }
 function drawSolarOrb(ctx,cx,cy,rad,t,ph){
  const p=osc(t,2.4,ph);
  drawGlow(ctx,cx,cy,rad*4.2,P_GOLD,0.26+0.10*p);
  el(ctx,GOLD_DK,cx,cy,rad+1.0,rad+1.0);
  el(ctx,"#fde047",cx,cy,rad,rad);
  el(ctx,"#fffbe0",cx-rad*0.25,cy-rad*0.25,rad*0.52,rad*0.52);
  if(p>0.62)star4(ctx,cx,cy-rad-2,2.2,"#fffbe0");
 }
 function drawVestCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,9241),p=osc(t,2.2+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.4+h)*1.8;
  drawShadow(ctx,sx+16,sy+26,10,4.5,0.30);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+5,sy-9,22,36);
  drawSolarOrb(ctx,sx+16,sy-6+bob,2.6,t,h);
  drawGlow(ctx,sx+16,sy+7+bob*0.4,24,P_GOLD,0.20+0.08*p);
 }
 function drawVestProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,9283),kd=(it&&it.kind)||"astral_urn",bob=Math.sin((t||0)*2.4+h)*1.4;
  if(kd==="celestial_sundial"){
   // Cadran solaire royal doré circulaire posé sur socle de marbre ivoire/or
   const ang=(t||0)*0.45+h;
   drawShadow(ctx,sx+16,sy+26,12,5,0.34);
   drawGoldPlinth(ctx,sx,sy,sy+14,20);
   el(ctx,GOLD_DK,sx+16,sy+13,11,7.5);
   el(ctx,"#efe3c8",sx+16,sy+12,9.5,6.2);
   el(ctx,GOLD,sx+16,sy+12,6.5,4.2);
   el(ctx,"#283058",sx+16,sy+12,4.8,3.0);
   ctx.save();ctx.strokeStyle="#fff6c8";ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(sx+16,sy+12);ctx.lineTo(sx+16+Math.cos(ang)*7,sy+12+Math.sin(ang)*4);ctx.stroke();
   ctx.restore();
   el(ctx,"#fffbe0",sx+16,sy+12,1.6,1.6);
   drawGlow(ctx,sx+16,sy+11,24,P_GOLD,0.20+0.06*osc(t,1.9,h));
   return;
  }
  drawShadow(ctx,sx+16,sy+27,8.5,3.8,0.30);
  drawGoldPlinth(ctx,sx,sy,sy+14,14);
  drawSolarOrb(ctx,sx+16,sy+5+bob,4.4,t,h);
 }
 function drawVestBanner(ctx,sx,sy,r,c,t){
  // Bannière royale cramoisi/or sur socle de marbre & mât doré (100 % symétrique, jamais creuse ni flottante !)
  const h=tileHash(r,c,9353),f5=Math.floor((t||0)*2.4+h)%5;
  drawShadow(ctx,sx+16,sy+28,11,4.5,0.34);
  drawGoldPlinth(ctx,sx,sy,sy+23,12);
  fr(ctx,"#7c5c1e",sx+15,sy-16,2.5,39);
  fr(ctx,GOLD,sx+15,sy-16,1.2,39);
  fr(ctx,GOLD_DK,sx+6,sy-11,20,3);
  fr(ctx,GOLD_HI,sx+7,sy-11,18,1);
  drawGlow(ctx,sx+16,sy-16,10,P_GOLD,0.28+0.10*osc(t,2.4,h));
  el(ctx,"#fef08a",sx+16,sy-17,2.6,2.6);
  sprClean(ctx,K_BNR_WR[f5],sx+7,sy-9,18,32);
 }

 const DECAL_MAP={
  trees:()=>{},
  pillars:a=>drawVestPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  obelisks:a=>drawVestObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  statues:a=>drawVestStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  crystals:a=>drawVestCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawVestBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>drawVestLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>drawVestBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawVestProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  drawSolarGateFlankBrazier(ctx,sx,sy,r,c,t,s);
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    // Grand anneau solaire doré net autour du médaillon royal (sans ether_swirl rose sale !)
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||58,P_GOLD,P_CYAN,t,i*1.1);
    drawGlow(ctx,sx+16,sy+16,52,P_GOLD,0.20+0.07*osc(t,2.0,0.3));
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th,s});}
  void tile;return true;
 }

 /* 7. RELIEF : PASSAGES NORD (GRAND PORTAIL) & SUD (VERS Z8 / Z7) */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;void ex;
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_PASSAGE)return drawSolarGatePassage(ctx,sx,sy,r,c,t,s)||drawSouthExitPassage(ctx,sx,sy,r,c,t,s);
  return false;
 }

 /* 8. MURS DORÉS & FAÇADE MONUMENTALE DU GRAND PORTAIL SOLAIRE */
 function drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
  if(s&&astralBorderExit(s,r,c))return true;
  if(drawSolarGateWall(ctx,sx,sy,r,c,t,s))return true;
  if(s){nW=vWall(s,r-1,c);sW=vWall(s,r+1,c);wW=vWall(s,r,c-1);eW=vWall(s,r,c+1);}
  const h=tileHash(r,c,9397);
  sprT(ctx,K_WALL_F[c%3],sx,sy,"#4a3e4c");
  spr(ctx,K_WALL_B[c%3],sx,sy+16,T,16);
  fr(ctx,"rgba(20,18,46,0.24)",sx,sy,T,T);
  if(!nW){fr(ctx,GOLD,sx,sy,T,2);fr(ctx,GOLD_HI,sx,sy,T,1);}
  if(!sW)fr(ctx,GOLD_DK,sx,sy+T-2,T,2);
  if(!wW)fr(ctx,"rgba(14,12,32,0.52)",sx,sy,2,T);
  if(!eW)fr(ctx,"rgba(14,12,32,0.52)",sx+T-2,sy,2,T);
  if(c%5===2)sprClean(ctx,K_NICHE_R[h%3],sx+8,sy+8,16,18);
  void t;void th;return true;
 }

 /* 9. AMBIANCE SOLAIRE & RAYONNEMENT DU GRAND PORTAIL */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,s=rc.session,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  // Subtile aura dorée sommitale
  drawGlow(ctx,w*0.5,h*0.02,w*0.48,P_GOLD,0.09+0.03*osc(t,1.1,0.3));
  const sg=getSolarGate(s);
  if(sg){
   const gx=(sg.x0+sg.x1+1)*0.5*T-cx,gy=(sg.y+0.2)*T-cy,p=osc(t,1.8,0.4);
   drawGlow(ctx,gx,gy+12,108+p*12,P_WARM,0.24+0.08*p);
   drawGlow(ctx,gx,gy+2,56,"148,216,255",0.14+0.05*osc(t,2.6,1.2));
   for(let i=0;i<6;i++){
    const l=(t*0.34+i*0.166)%1;
    fr(ctx,`rgba(${i%3===0?"186,232,255":"255,244,186"},${((1-l)*0.80).toFixed(2)})`,gx+(i-2.5)*16+Math.sin(l*5+i)*4,gy+36-l*46,2,2);
   }
  }
  // Quelques lucioles dorées subtiles
  for(let i=0;i<4;i++){
   const sd=(i*1664525+1013904223)>>>0;
   const bx=(((sd%w)+t*(i&1?5.2:-4.4)+Math.sin(t*1.3+i*1.9)*12-cx*0.40)%w+w)%w;
   const by=((((sd>>>8)%h)+Math.cos(t*1.2+i*2.1)*10-cy*0.40)%h+h)%h;
   const fl=Math.abs(Math.sin(t*7.2+i*2.0));
   drawGlow(ctx,bx,by,8,P_GOLD,0.18+0.08*fl);
   fr(ctx,"#fffbe0",bx-1,by-1,2,2);
  }
 }

 const api={VERSION:"V8.0-v83",drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_vestibule",api);
 WE.SANCTUAIRE_VESTIBULE=api;
})();
