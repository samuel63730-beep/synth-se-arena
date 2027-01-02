/* BIOME 8 — SANCTUAIRE ASTRAL : Z10 OBSERVATOIRE CÉLESTE (v82l — Refonte intérieure royale)
   Intérieur 22×22 100 % cohérent : zéro herbe, zéro objet moderne, zéro tuile bannie.
   Sols nobles (cobalt + parquet noyer en alcôves + mosaïque marbre céleste sous l'astrolabe),
   tapis royal 9-slice avec médaillon 64×64 centré, grand astrolabe armillaire en laiton lumineux,
   vitraux célestes Nord, torches murales fixées aux murs, candélabres sur socle, bibliothèques propres,
   piliers dorés recadrés (sans bandeau noir) et mise en scène d'Oracle Aeliana & Gardien Lyros. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const T_WALL=WE.T_WALL!==undefined?WE.T_WALL:2,T_PASSAGE=WE.T_PASSAGE!==undefined?WE.T_PASSAGE:9;
 const {spr,sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,osc}=RH;
 const {fr,el,star4,inBox,sprT,drawChevron}=SA;

 const P=Object.freeze({
  voidCol:"#070c1e",slate:"#162348",wallDark:"#0d1632",
  gold:"#ecc464",goldMid:"#c89a3b",goldDark:"#6e4f16",goldHi:"#fff4cc",
  goldRgb:"253,224,71",cyan:"#7dd3fc",cyanRgb:"125,211,252",amberRgb:"255,204,116"
 });
 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_WALL_F=seq("fc_s_wall_f",3),K_WALL_B=seq("fc_s_wall_b",3);
 const K_BNR_SG=seq("banner_sg_",5),K_LNT_WT=seq("lantern_wt_",4);
 const K_CREST_S=seq("crest_s_",5),K_CBRAZ_W=seq("cbraz_w_",8);
 const K_ORB_VB=seq("orb_vb_",4),K_PAD_V=seq("pad_v_",4);

 const _cropCache=Object.create(null);
 function drawCrop(ctx,key,x,y,w,h,sx,sy,sw,sh,natW,natH){
  const a=(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
  if(!a||!a.isReady||!a.isReady(key))return false;
  if(typeof document==="undefined")return sprClean(ctx,key,x,y,w,h);
  const nw=natW||(sx+sw),nh=natH||(sy+sh);
  const ck=key+":"+sx+","+sy+","+sw+","+sh+","+nw+","+nh;
  let e=_cropCache[ck];
  if(!e){
   const cv=document.createElement("canvas");
   cv.width=sw;cv.height=sh;
   const o=cv.getContext("2d");
   if(o){o.imageSmoothingEnabled=false;a.drawTile(o,key,-sx,-sy,nw,nh);e=_cropCache[ck]=cv;}
  }
  if(!e)return sprClean(ctx,key,x,y,w,h);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(e,0,0,sw,sh,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  return true;
 }

 const inBoxList=(ls,c,r)=>{if(!Array.isArray(ls))return false;for(let i=0;i<ls.length;i++)if(inBox(ls[i],c,r,0))return true;return false;};
 const hasCarpet=(lm,c,r)=>Boolean((lm&&inBoxList(lm.carpets,c,r))||(r===20&&(c===10||c===11)));

 // Alcôves parquet chaleureux autour des bibliothèques et tables d'étude (zéro damier !)
 const isAlcove=(c,r)=>(r===3||r===4)&&c>=2&&c<=19&&!(c>=9&&c<=12)||
  ((c===2||c===3||c===18||c===19)&&r>=4&&r<=19);

 /* 1. SOLS NOBLES & TAPIS ROYAL 9-SLICE (avec médaillon 64×64 unique centré) */
 function drawRugTile(ctx,sx,sy,r,c,lm){
  const n=hasCarpet(lm,c,r-1),sv=hasCarpet(lm,c,r+1),w=hasCarpet(lm,c-1,r),e=hasCarpet(lm,c+1,r);
  let k="s8.rug_blue_m";
  if(!n&&!w)k="s8.rug_blue_tl";
  else if(!n&&!e)k="s8.rug_blue_tr";
  else if(!sv&&!w)k="s8.rug_blue_bl";
  else if(!sv&&!e)k="s8.rug_blue_br";
  else if(!n)k="s8.rug_blue_t";
  else if(!sv)k="s8.rug_blue_b";
  else if(!w)k="s8.rug_blue_l";
  else if(!e)k="s8.rug_blue_r";
  // Ombre douce sous le rebord du tapis pour l'ancrer au sol
  if(!n)fr(ctx,"rgba(4,8,24,0.34)",sx,sy-2,T,2);
  if(!sv)fr(ctx,"rgba(4,8,24,0.38)",sx,sy+T,T,2);
  if(!w)fr(ctx,"rgba(4,8,24,0.30)",sx-2,sy,2,T);
  if(!e)fr(ctx,"rgba(4,8,24,0.30)",sx+T,sy,2,T);
  sprT(ctx,k,sx,sy,"#1c3872");
  fr(ctx,"rgba(12,28,74,0.28)",sx,sy,T,T);
  // Angles rentrants dorés nets aux jonctions du transept et du couloir Sud
  if(n&&w&&!hasCarpet(lm,c-1,r-1)){fr(ctx,P.gold,sx,sy,4,2);fr(ctx,P.gold,sx,sy,2,4);fr(ctx,P.goldHi,sx,sy,2,1);}
  if(n&&e&&!hasCarpet(lm,c+1,r-1)){fr(ctx,P.gold,sx+T-4,sy,4,2);fr(ctx,P.gold,sx+T-2,sy,2,4);fr(ctx,P.goldHi,sx+T-2,sy,2,1);}
  if(sv&&w&&!hasCarpet(lm,c-1,r+1)){fr(ctx,P.gold,sx,sy+T-2,4,2);fr(ctx,P.gold,sx,sy+T-4,2,4);}
  if(sv&&e&&!hasCarpet(lm,c+1,r+1)){fr(ctx,P.gold,sx+T-4,sy+T-2,4,2);fr(ctx,P.gold,sx+T-2,sy+T-4,2,4);}
  // Liseré fin sur le bord extérieur qui renforce la broderie tissée sans la doubler
  if(!n)fr(ctx,"rgba(255,240,180,0.28)",sx,sy,T,1);
  if(!sv)fr(ctx,"rgba(218,174,78,0.30)",sx,sy+T-1,T,1);
  if(!w)fr(ctx,"rgba(255,240,180,0.22)",sx,sy,1,T);
  if(!e)fr(ctx,"rgba(218,174,78,0.22)",sx+T-1,sy,1,T);
 }

 function drawRugMedallion(ctx,sx,sy,r,c){
  // Médaillon royal 32×32 découpé en 4 quadrants 16×16 exacts (natW=32, natH=32) -> zéro écrasement !
  if((c===10||c===11)&&(r===15||r===16)){
   const qx=c===10?0:16,qy=r===15?0:16;
   ctx.save();
   ctx.globalAlpha=0.88;
   drawCrop(ctx,"s8.rug_blue_c",sx,sy,T,T,qx,qy,16,16,32,32);
   ctx.restore();
   fr(ctx,"rgba(18,40,94,0.14)",sx,sy,T,T);
  }
 }

 function drawAstrolabeDaisTile(ctx,sx,sy,r,c,acx,acy,t){
  // Disque parfaitement circulaire incrusté de marbre ivoire/azur + anneau de laiton (indépendant caméra !)
  const rad=2.05*T,lx=(acx-c)*T,ly=(acy-r)*T;
  if(Math.hypot(lx-T*0.5,ly-T*0.5)>rad+T*0.8)return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx,sy,T,T);
  ctx.clip();
  ctx.save();
  ctx.beginPath();
  ctx.arc(sx+lx,sy+ly,rad,0,6.2832);
  ctx.clip();
  sprT(ctx,"s8.obs_chk_b2",sx,sy,"#283a6e");
  fr(ctx,"rgba(14,24,62,0.22)",sx,sy,T,T);
  fr(ctx,`rgba(125,211,252,${(0.08+0.04*osc(t,2.0,0)).toFixed(2)})`,sx,sy,T,T);
  ctx.restore();
  // Anneau extérieur en laiton ciselé sur le pourtour exact du disque
  ctx.strokeStyle=P.goldDark;ctx.lineWidth=4.5;
  ctx.beginPath();ctx.arc(sx+lx,sy+ly,rad,0,6.2832);ctx.stroke();
  ctx.strokeStyle=P.gold;ctx.lineWidth=2.2;
  ctx.beginPath();ctx.arc(sx+lx,sy+ly,rad,0,6.2832);ctx.stroke();
  ctx.strokeStyle="rgba(255,244,204,0.45)";ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(sx+lx,sy+ly,rad-2,0,6.2832);ctx.stroke();
  ctx.restore();
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  if(tile===T_WALL)return false;
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,sp=lm&&lm.astralSphere;
  const rm=(lm&&lm.room)||{x0:2,y0:3,x1:19,y1:19},h=tileHash(r,c,1013);
  void nb;void th;
  if(!inBox(rm,c,r,0)){
   if(r===20&&(c===10||c===11)){
    // Seuil de sortie Sud continu, lumineux et net
    sprT(ctx,"s8.obs_blue_1",sx,sy,"#18264e");
    fr(ctx,"rgba(10,18,48,0.34)",sx,sy,T,T);
    sprClean(ctx,c===10?"s8.rug_blue_l":"s8.rug_blue_r",sx,sy,T,T);
    fr(ctx,"rgba(12,28,74,0.28)",sx,sy,T,T);
    fr(ctx,P.gold,c===10?sx:sx+T-2,sy,2,T);
    fr(ctx,P.goldHi,sx,sy+T-2,T,2);
   }else{
    fr(ctx,P.voidCol,sx,sy,T,T);
   }
   return true;
  }
  // 1) Sol de base cohérent : alcôves parquet noyer chaleureux + nef en dalles bleu royal unifiées
  if(isAlcove(c,r)){
   sprT(ctx,(h%5===0)?"s8.obs_wood_1":"s8.obs_wood_0",sx,sy,"#2e2230");
   fr(ctx,"rgba(24,18,42,0.44)",sx,sy,T,T);
   fr(ctx,"rgba(10,18,48,0.20)",sx,sy,T,T);
   // Baguette de laiton fine séparant l'alcôve bibliothèque de la nef en pierre bleue
   if(r===4&&c>=4&&c<=17&&!(c>=9&&c<=12)){fr(ctx,P.goldDark,sx,sy+T-3,T,3);fr(ctx,P.gold,sx,sy+T-2,T,1);}
   if(c===3&&r>=5&&r<=19){fr(ctx,P.goldDark,sx+T-3,sy,3,T);fr(ctx,P.gold,sx+T-2,sy,1,T);}
   if(c===18&&r>=5&&r<=19){fr(ctx,P.goldDark,sx,sy,3,T);fr(ctx,P.gold,sx+1,sy,1,T);}
  }else{
   sprT(ctx,(h%7===0)?"s8.obs_blue_2":"s8.obs_blue_1",sx,sy,P.slate);
   fr(ctx,"rgba(10,18,48,0.42)",sx,sy,T,T);
   // Subtile trame géométrique céleste (lignes de laiton discrètes encadrant la salle)
   if(r===5&&c>=4&&c<=17&&!(c>=9&&c<=12))fr(ctx,"rgba(236,196,100,0.20)",sx,sy+1,T,1);
   if(r===19&&c>=4&&c<=17&&!(c>=9&&c<=12))fr(ctx,"rgba(236,196,100,0.22)",sx,sy+T-2,T,1);
   // Petit éclat doré discret dans la pierre sur de rares dalles
   if(h%23===0&&!hasCarpet(lm,c,r))fr(ctx,"rgba(236,196,100,0.26)",sx+15,sy+15,2,2);
  }
  // 2) Tapis royal 9-slice + médaillon central 64×64 unique
  if(hasCarpet(lm,c,r)){
   drawRugTile(ctx,sx,sy,r,c,lm);
   drawRugMedallion(ctx,sx,sy,r,c);
  }
  // 3) Mosaïque circulaire en marbre céleste centrée mathématiquement sous l'astrolabe
  if(sp){
   const acx=(sp.x0+sp.x1+1)*0.5,acy=(sp.y0+sp.y1+1)*0.5;
   drawAstrolabeDaisTile(ctx,sx,sy,r,c,acx,acy,t);
  }
  // 4) Doux reflets de vitraux au sol devant la façade Nord (strictement intérieurs)
  if((r===3||r===4)&&(c===7||c===10||c===11||c===14)){
   fr(ctx,r===3?"rgba(125,211,252,0.13)":"rgba(186,230,253,0.06)",sx+2,sy,T-4,T);
  }
  // 5) Ombres douces au pied des murs pour donner de la profondeur
  if(r===rm.y0)fr(ctx,"rgba(4,8,24,0.42)",sx,sy,T,6);
  if(r===rm.y0+1)fr(ctx,"rgba(4,8,24,0.14)",sx,sy,T,4);
  if(c===rm.x0)fr(ctx,"rgba(4,8,24,0.26)",sx,sy,5,T);
  if(c===rm.x1)fr(ctx,"rgba(4,8,24,0.26)",sx+T-5,sy,5,T);
  return true;
 }

 /* 2. MURS PÉRIPHÉRIQUES EN PIERRE NOBLE & VITRAUX CÉLESTES */
 function drawVoidStar(ctx,sx,sy,c,r){
  const h=tileHash(r,c,2027);
  if(h%5===0){
   const px=sx+6+(h%20),py=sy+6+((h>>3)%20);
   fr(ctx,h%10===0?"rgba(220,235,255,0.48)":"rgba(160,196,245,0.26)",px,py,h%15===0?2:1,h%15===0?2:1);
  }
 }

 function drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
  const rm=s&&s.landmarks&&s.landmarks.room;
  const x0=rm?rm.x0:2,y0=rm?rm.y0:3,x1=rm?rm.x1:19,y1=rm?rm.y1:19;
  const f4=Math.floor((t||0)*4.2+c+r)&3,f5=Math.floor((t||0)*2.4+c)%5;
  void th;void nW;void wW;void eW;
  // Vide nocturne au-dessus de la façade (sans barre flottante qui dépasse !)
  if(r<y0-1){
   fr(ctx,P.voidCol,sx,sy,T,T);
   if(r===0||(c<x0-1||c>x1+1))drawVoidStar(ctx,sx,sy,c,r);
   // Corniche supérieure de la coupole exactement alignée sur les murs x0-1..x1+1
   if(r===y0-2&&c>=x0-1&&c<=x1+1){
    fr(ctx,"#121d3e",sx,sy+T-6,T,6);
    fr(ctx,P.goldDark,sx,sy+T-6,T,1);
    fr(ctx,P.gold,sx,sy+T-5,T,2);
    fr(ctx,P.goldHi,sx,sy+T-5,T,1);
    if(c===x0-1){fr(ctx,P.goldDark,sx,sy+T-6,2,6);fr(ctx,P.voidCol,sx,sy,2,T-6);}
    if(c===x1+1){fr(ctx,P.goldDark,sx+T-2,sy+T-6,2,6);fr(ctx,P.voidCol,sx+T-2,sy,2,T-6);}
   }
   return true;
  }
  const isNorthCorner=r===y0-1&&(c===x0-1||c===x1+1);
  const isNorthFace=!sW&&r===y0-1&&c>=x0&&c<=x1;
  const isSideL=c===x0-1&&r>=y0&&r<=y1;
  const isSideR=c===x1+1&&r>=y0&&r<=y1;
  const isSouthWall=r===y1+1&&c>=x0-1&&c<=x1+1;
  if(isNorthCorner){
   // Piliers d'angle pleins reliant sans rupture le mur Nord et les murs latéraux
   sprT(ctx,"s8.fc_s_roof_c",sx,sy,P.wallDark);
   fr(ctx,"rgba(8,14,36,0.45)",sx,sy,T,T);
   const lx=c===x0-1;
   fr(ctx,P.goldDark,lx?sx+T-5:sx,sy,5,T);
   fr(ctx,P.gold,lx?sx+T-3:sx+1,sy,2,T);
   fr(ctx,P.goldHi,lx?sx+T-3:sx+1,sy,1,T);
   fr(ctx,P.gold,sx,sy,T,2);
   fr(ctx,P.goldHi,sx,sy,T,1);
   return true;
  }
  if(isNorthFace){
   sprT(ctx,K_WALL_F[c%3],sx,sy,P.slate);
   spr(ctx,K_WALL_B[c%3],sx,sy+16,T,16);
   fr(ctx,"rgba(10,16,44,0.34)",sx,sy,T,T);
   // Corniche haute & plinthe dorée continue
   fr(ctx,P.gold,sx,sy,T,2);fr(ctx,P.goldHi,sx,sy,T,1);
   fr(ctx,P.goldDark,sx,sy+T-4,T,4);fr(ctx,P.gold,sx,sy+T-3,T,2);
   // Rythme symétrique du mur Nord
   if(c===4||c===17){
    // Carte du ciel étoilé encadrée d'or au-dessus des bibliothèques
    fr(ctx,P.goldDark,sx+4,sy+4,24,22);fr(ctx,P.gold,sx+5,sy+5,22,20);
    sprClean(ctx,"s8.obs_chart_1",sx+6,sy+6,20,18);
   }else if(c===6||c===15){
    // Torches murales fixées solidement à la pierre
    fr(ctx,"#28375c",sx+12,sy+18,8,6);
    sprClean(ctx,K_LNT_WT[f4],sx+8,sy+6,16,16);
    drawGlow(ctx,sx+16,sy+14,20,P.amberRgb,0.22+0.07*osc(t,4.5,c));
   }else if(c===7||c===14){
    // Vitraux ogivaux latéraux lumineux (win_r1 seul, sans superposition !)
    fr(ctx,"#0d1c3e",sx+4,sy+2,24,26);
    fr(ctx,P.gold,sx+4,sy+2,24,2);fr(ctx,P.goldDark,sx+4,sy+26,24,2);
    sprClean(ctx,"s8.win_r1",sx+6,sy+3,20,24);
    drawGlow(ctx,sx+16,sy+14,22,P.cyanRgb,0.16+0.05*osc(t,2.0,c));
   }else if(c===8||c===13){
    // Bannière royale bleu-azur & or fixée proprement SUR le mur Nord (zéro coupure !)
    fr(ctx,P.goldDark,sx+6,sy+2,20,3);
    fr(ctx,P.gold,sx+7,sy+2,18,2);
    fr(ctx,P.goldHi,sx+8,sy+2,16,1);
    sprClean(ctx,K_BNR_SG[f5],sx+7,sy+4,18,26);
   }else if(c===9||c===12){
    // Pilastres de pierre encadrant la grande baie centrale
    fr(ctx,"rgba(236,196,100,0.14)",sx+13,sy+2,6,T-6);
    fr(ctx,P.gold,c===9?sx+T-3:sx+1,sy+2,2,T-6);
   }else if(c===10||c===11){
    // Grande double baie céleste centrale + rosace (découpée proprement par tuile, zéro écrasement !)
    const ox=c===10?sx:sx-T;
    ctx.save();
    ctx.beginPath();ctx.rect(sx,sy,T,T);ctx.clip();
    fr(ctx,"#0a1536",ox+4,sy+2,T*2-8,26);
    fr(ctx,P.gold,ox+3,sy+2,T*2-6,2);fr(ctx,P.goldHi,ox+4,sy+2,T*2-8,1);
    fr(ctx,P.goldDark,ox+3,sy+26,T*2-6,2);
    sprClean(ctx,"s8.win_r1",ox+7,sy+4,18,22);
    sprClean(ctx,"s8.win_r1",ox+T+7,sy+4,18,22);
    el(ctx,"#0d1e48",ox+T,sy+15,11.5,11.5);
    el(ctx,P.gold,ox+T,sy+15,10.5,10.5);
    el(ctx,"#102658",ox+T,sy+15,8.5,8.5);
    sprClean(ctx,"s8.rose_win",ox+T-8,sy+7,16,16);
    drawGlow(ctx,ox+T,sy+14,34,P.cyanRgb,0.18+0.05*osc(t,1.9,0.5));
    ctx.restore();
   }else if(c===2||c===19){
    // Pilastres d'extrémité
    sprClean(ctx,K_CREST_S[(c+r)%5],sx+9,sy+8,14,14);
   }
   return true;
  }
  if(isSideL||isSideR){
   sprT(ctx,"s8.fc_s_roof_c",sx,sy,P.slate);
   spr(ctx,K_WALL_F[r%3],isSideL?sx+T-11:sx,sy,11,T);
   fr(ctx,"rgba(8,14,36,0.42)",sx,sy,T,T);
   fr(ctx,P.goldDark,isSideL?sx+T-4:sx,sy,4,T);
   fr(ctx,P.gold,isSideL?sx+T-3:sx+1,sy,2,T);
   // Torches murales fixées aux murs latéraux
   if(r===7||r===13){
    fr(ctx,"#28375c",isSideL?sx+T-12:sx+4,sy+18,8,5);
    sprClean(ctx,K_LNT_WT[f4],isSideL?sx+T-15:sx-1,sy+6,16,16);
    drawGlow(ctx,isSideL?sx+T-7:sx+7,sy+14,18,P.amberRgb,0.20+0.06*osc(t,4.3,r));
   }else if(r===10){
    // Petit blason / médaillon étoilé harmonieux (remplace l'étroite fente noire)
    const mx=isSideL?sx+T-16:sx+2;
    fr(ctx,P.goldDark,mx,sy+7,14,18);fr(ctx,P.gold,mx+1,sy+8,12,16);
    el(ctx,"#183870",mx+7,sy+16,4.5,6.5);
    fr(ctx,"#9be4ff",mx+6,sy+12,2,8);
   }
   return true;
  }
  if(isSouthWall){
   sprT(ctx,K_WALL_B[c%3],sx,sy,P.slate);
   fr(ctx,"rgba(8,14,36,0.46)",sx,sy,T,T);
   fr(ctx,P.gold,sx,sy,T,2);fr(ctx,P.goldHi,sx,sy,T,1);
   fr(ctx,P.goldDark,sx,sy+T-2,T,2);
   // Chambranles dorés sculptés encadrant la porte de sortie Sud
   if(c===9||c===12){
    const rx=c===9;
    fr(ctx,P.goldDark,rx?sx+T-6:sx,sy,6,T);
    fr(ctx,P.gold,rx?sx+T-4:sx+1,sy,3,T);
    fr(ctx,P.goldHi,rx?sx+T-3:sx+1,sy,1,T);
   }else if(c===x0-1){
    fr(ctx,P.gold,sx+T-3,sy,2,T);
   }else if(c===x1+1){
    fr(ctx,P.gold,sx+1,sy,2,T);
   }
   return true;
  }
  // Colonnes extérieures de vide (c=0, c=21)
  fr(ctx,P.voidCol,sx,sy,T,T);
  drawVoidStar(ctx,sx,sy,c,r);
  void f5;
  return true;
 }

 /* 3. MOBILIER SACRÉ & BIBLIOTHÈQUES (ZÉRO objet moderne, ZÉRO sprite flottant) */
 function drawBookshelf(ctx,sx,sy,bs,c,r){
  const horiz=bs.x1>bs.x0;
  if(horiz){
   // Bibliothèques Nord ancrées à y=sy (zéro pixels coupés par le mur Nord r=2 !)
   if(c===bs.x0){
    drawShadow(ctx,sx+T*1.5,sy+35,T*1.45,4.5,0.40);
    sprClean(ctx,"s8.obs_shelf_1",sx+1,sy+1,30,36);
    sprClean(ctx,"s8.obs_shelf_w",sx+T,sy+1,T*2-1,36);
    fr(ctx,"rgba(12,18,46,0.14)",sx+1,sy+1,T*3-2,36);
    fr(ctx,P.gold,sx+2,sy+1,T*3-4,2);
    fr(ctx,P.goldHi,sx+2,sy+1,T*3-4,1);
   }
   return;
  }
  // Bibliothèques latérales propres empilées contre les murs Ouest/Est (sans torche flottante)
  drawShadow(ctx,sx+16,sy+26,14,4.8,0.38);
  const k=(r===bs.y0+1)?"s8.obs_shelf_2":"s8.obs_shelf_1";
  sprClean(ctx,k,sx+2,sy-12,28,42);
  fr(ctx,"rgba(12,18,46,0.20)",sx+2,sy-12,28,42);
  if(r===bs.y0){fr(ctx,P.gold,sx+3,sy-12,26,2);fr(ctx,P.goldHi,sx+3,sy-12,26,1);}
 }

 function drawTable(ctx,sx,sy,tb,c,t){
  if(tb.style==="lectern"){
   // Lutrin sacré pur (sans patch parchment collé par-dessus !)
   drawShadow(ctx,sx+16,sy+27,11,4.6,0.38);
   sprClean(ctx,"s8.d_lectern_w",sx+4,sy-12,24,42);
   drawGlow(ctx,sx+16,sy+4,16,P.cyanRgb,0.20+0.07*osc(t,2.1,c));
   return;
  }
  if(c!==tb.x0)return;
  const tw=(tb.x1-tb.x0+1)*T,east=tb.x0>=10;
  drawShadow(ctx,sx+tw*0.5,sy+27,tw*0.46,5.5,0.40);
  // Paire symétrique d'archives runiques & d'autel d'étude (ZÉRO tabouret moderne, ZÉRO lanterne flottante !)
  if(east){
   sprClean(ctx,"s8.d_altar_v_1",sx,sy-3,T,T);
   sprClean(ctx,"s8.d_desk_v",sx+T,sy-3,T,T);
  }else{
   sprClean(ctx,"s8.d_desk_v",sx,sy-3,T,T);
   sprClean(ctx,"s8.d_altar_v_1",sx+T,sy-3,T,T);
  }
  fr(ctx,"rgba(12,18,48,0.14)",sx,sy-3,tw,T);
  // Parchemin stellaire posé bien à plat sur l'archive d'étude
  sprClean(ctx,"s8.obs_chart_0",sx+(east?T+8:8),sy-2,16,14);
  // Bougie dorée posée sur le coin extérieur de la table
  const bx=sx+(east?tw-10:10),by=sy+1;
  fr(ctx,P.gold,bx-2,by+1,4,4);fr(ctx,"#fffbe0",bx-1,by-4,2,5);
  el(ctx,"#ffd873",bx,by-6,2.2,3.0);
  drawGlow(ctx,bx,by-5,15,P.amberRgb,0.26+0.08*osc(t,4.8,tb.x0));
 }

 function drawGoldenPillar(ctx,sx,sy,r,c,t){
  // Pilier doré propre avec recadrage du bandeau noir de 7 px en haut (sy=7, sh=41) !
  const p=osc(t,1.5,c+r);
  drawShadow(ctx,sx+16,sy+27,13,5,0.40);
  sprClean(ctx,"s8.plinth_r",sx+5,sy+13,22,16);
  if(!drawCrop(ctx,"s8.fc_w_cpillar_v",sx+7,sy-24,18,44,0,7,16,41)){
   sprClean(ctx,"s8.d_pillar_w",sx+6,sy-20,20,44);
  }
  // Chapiteau doré sculpté coiffant nettement la colonne
  fr(ctx,P.goldDark,sx+5,sy-26,22,4);
  fr(ctx,P.gold,sx+6,sy-25,20,2);
  fr(ctx,P.goldHi,sx+7,sy-25,18,1);
  drawGlow(ctx,sx+16,sy-12,18,P.goldRgb,0.12+0.05*p);
 }

 function drawFloorLamp(ctx,sx,sy,r,c,t){
  // Lampadaire céleste sur socle de pierre et mât doré (remplace les appliques murales flottantes !)
  const p=osc(t,2.5,r*0.7+c*0.4);
  drawShadow(ctx,sx+16,sy+27,10,4.2,0.38);
  fr(ctx,"#1c2a50",sx+10,sy+23,12,5);
  fr(ctx,"#344c80",sx+11,sy+22,10,2);
  fr(ctx,P.gold,sx+10,sy+23,12,1);
  fr(ctx,P.goldDark,sx+14,sy-8,4,31);
  fr(ctx,P.gold,sx+15,sy-8,2,31);
  fr(ctx,P.goldHi,sx+15,sy-8,1,30);
  fr(ctx,P.goldDark,sx+11,sy-9,10,3);
  fr(ctx,P.gold,sx+12,sy-9,8,1);
  // Globule cristallin lumineux
  el(ctx,P.cyan,sx+16,sy-13,4.2,4.8);
  el(ctx,"#eafaff",sx+16,sy-13,2.2,2.6);
  fr(ctx,P.gold,sx+13,sy-19,6,2);
  fr(ctx,P.goldHi,sx+15,sy-21,2,2);
  drawGlow(ctx,sx+16,sy-13,26,P.cyanRgb,0.28+0.08*p);
 }

 function drawObsBanner(){
  // Les bannières royales de c=8 & c=13 sont désormais peintes directement sur la façade Nord (r=2) sans aucune coupure.
 }

 function drawObsBrazier(ctx,sx,sy,r,c,t){
  const f8=Math.floor((t||0)*6+tileHash(r,c,811))&7;
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.40);
  if(!sprClean(ctx,K_CBRAZ_W[f8],sx+4,sy-12,24,42)){
   fr(ctx,P.goldDark,sx+11,sy+8,10,18);
   el(ctx,"#ffae42",sx+16,sy+2,5,7);
  }
  drawGlow(ctx,sx+16,sy+2,30,P.amberRgb,0.26+0.09*osc(t,5.0,c));
 }

 function drawObsProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,881),kd=(it&&it.kind)||"astral_urn";
  const f4=Math.floor((t||0)*3.2+h)&3;
  // Plantes lumineuses d'intérieur dans les coins Sud (3,18 & 18,18)
  if(kd==="astral_urn"){
   drawShadow(ctx,sx+16,sy+27,10,4.2,0.36);
   sprClean(ctx,(c&1)?"s8.obs_plant_0":"s8.obs_plant_1",sx+5,sy-6,22,33);
   drawGlow(ctx,sx+16,sy+2,18,P.cyanRgb,0.18+0.06*osc(t,2.0,c));
   return;
  }
  // Paire symétrique de piédestaux de cristal céleste (4,16 & 17,16)
  drawShadow(ctx,sx+16,sy+27,10,4.2,0.38);
  sprClean(ctx,"s8.d_ped_v",sx+7,sy+4,18,24);
  const bob=Math.sin((t||0)*2.2+c)*1.4;
  sprClean(ctx,K_ORB_VB[f4],sx+9,sy-8+bob,14,14);
  drawGlow(ctx,sx+16,sy-1+bob,20,P.cyanRgb,0.24+0.08*osc(t,2.4,c));
 }

 function drawAstralSphere(ctx,sx,sy,sp,r,c,t){
  // Grand astrolabe armillaire central — ZÉRO carré rose, pur laiton doré + cristal étoilé lumineux !
  if(!sp||r!==sp.y1||c!==sp.x1)return;
  const cx=sx,cy=sy,f4=Math.floor((t||0)*3.0)&3,p=osc(t,1.9,0.2);
  // 1) Socle rond incrusté et runes de laiton au sol
  drawShadow(ctx,cx,cy+15,36,15,0.44);
  drawRuneCircle(ctx,cx,cy+4,50,P.cyanRgb,P.goldRgb,t*0.65,0.4);
  // Anneau extérieur en laiton ciselé
  ctx.save();
  ctx.strokeStyle=P.goldDark;ctx.lineWidth=4;
  ctx.beginPath();ctx.ellipse(cx,cy+4,32,22,0,0,6.2832);ctx.stroke();
  ctx.strokeStyle=P.gold;ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(cx,cy+4,32,22,0,0,6.2832);ctx.stroke();
  ctx.restore();
  // 2) Autel runique socle net & symétrique
  sprClean(ctx,K_PAD_V[f4],cx-22,cy-12,44,34);
  sprClean(ctx,"s8.d_altar_v_1",cx-22,cy-10,44,34);
  // Tige de laiton portant la sphère armillaire
  fr(ctx,P.goldDark,cx-3,cy-20,6,18);
  fr(ctx,P.gold,cx-2,cy-20,4,18);
  fr(ctx,P.goldHi,cx-1,cy-20,1,18);
  fr(ctx,P.gold,cx-12,cy-3,24,3);
  fr(ctx,P.goldHi,cx-10,cy-3,20,1);
  // 3) Halo profond derrière les anneaux
  const syC=cy-24;
  drawGlow(ctx,cx,syC,46+p*5,P.cyanRgb,0.26+0.09*p);
  drawGlow(ctx,cx,syC,24,P.goldRgb,0.24+0.08*p);
  // 4) Sphère armillaire en laiton animée (dessinée nette ici pour encadrer le cœur)
  ctx.save();ctx.translate(cx,syC);
  // Anneau méridien fixe vertical en laiton
  ctx.strokeStyle=P.goldDark;ctx.lineWidth=3.6;
  ctx.beginPath();ctx.ellipse(0,0,26,26,0,0,6.2832);ctx.stroke();
  ctx.strokeStyle=P.gold;ctx.lineWidth=1.8;
  ctx.beginPath();ctx.ellipse(0,0,26,26,0,0,6.2832);ctx.stroke();
  // 3 anneaux elliptiques inclinés en rotation douce + perles astrales orbitantes
  const rings=[
   [30,10,0.28,0.75,"#ffe89a","rgba(245,211,120,0.92)",2.0],
   [26,9,-0.56,-0.58,"#a6e6ff","rgba(138,218,255,0.88)",1.6],
   [34,6.5,0.03,0.42,"#fff7d6","rgba(255,244,204,0.84)",1.4]
  ];
  rings.forEach(([rx,ry,tilt,spd,orbCol,strokeCol,lw],i)=>{
   const rot=tilt+Math.sin(t*0.28+i*1.1)*0.07;
   ctx.strokeStyle=strokeCol;ctx.lineWidth=lw;
   ctx.beginPath();ctx.ellipse(0,0,rx,ry,rot,0,6.2832);ctx.stroke();
   const a=t*spd+i*2.094,px=Math.cos(a)*rx,py=Math.sin(a)*ry;
   const ox=px*Math.cos(rot)-py*Math.sin(rot),oy=px*Math.sin(rot)+py*Math.cos(rot);
   el(ctx,"rgba(255,255,255,0.42)",ox,oy,3.8,3.8);
   el(ctx,orbCol,ox,oy,2.3,2.3);
  });
  // Cœur d'étoile radieux au centre de la sphère
  el(ctx,"rgba(125,211,252,0.50)",0,0,11+p*1.6,11+p*1.6);
  el(ctx,"rgba(255,232,148,0.86)",0,0,6.6+p*0.9,6.6+p*0.9);
  el(ctx,"#fffef4",0,0,3.8+p*0.5,3.8+p*0.5);
  star4(ctx,0,0,10+p*2,"rgba(255,252,226,0.82)");
  ctx.restore();
 }

 const OBS_DECAL={
  pillars:a=>drawGoldenPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawObsBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>drawFloorLamp(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>drawObsBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  props:a=>drawObsProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  void tile;
  if(lm){
   if(Array.isArray(lm.bookshelves))for(let i=0;i<lm.bookshelves.length;i++)if(inBox(lm.bookshelves[i],c,r,0))drawBookshelf(ctx,sx,sy,lm.bookshelves[i],c,r);
   if(Array.isArray(lm.tables))for(let i=0;i<lm.tables.length;i++)if(inBox(lm.tables[i],c,r,0))drawTable(ctx,sx,sy,lm.tables[i],c,t);
   if(lm.astralSphere)drawAstralSphere(ctx,sx,sy,lm.astralSphere,r,c,t);
   if(Array.isArray(lm.npcSpots))for(let i=0;i<lm.npcSpots.length;i++){
    const np=lm.npcSpots[i];
    if(np.x===c&&np.y===r){
     drawRuneCircle(ctx,sx+16,sy+22,16,np.role==="oracle"?P.cyanRgb:P.goldRgb,P.goldRgb,t*0.5,i);
     SA.drawAstralNpc(ctx,sx,sy,np,t);
    }
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=OBS_DECAL[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,th});}
  return true;
 }

 /* 4. RELIEF DE SORTIE SUD (10,20..11,20 → Z1) & AMBIANCE STRICTEMENT INTÉRIEURE */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void th;void ex;
  if(tile!==T_PASSAGE||r!==20||(c!==10&&c!==11))return false;
  const t=(rc&&rc.t)||0,p=osc(t,2.6,c*0.3);
  // Seuil doré lumineux et net, chevrons évidents sans sprite coupé
  fr(ctx,"rgba(255,232,148,0.16)",sx,sy,T,T);
  fr(ctx,P.goldDark,sx,sy+T-4,T,4);
  fr(ctx,P.gold,sx,sy+T-3,T,2);
  fr(ctx,P.goldHi,sx,sy+T-3,T,1);
  drawGlow(ctx,sx+16,sy+22,28,P.goldRgb,0.22+0.08*p);
  drawChevron(ctx,sx,sy+2,"S",t,"255,248,210",0.25);
  return true;
 }

 const drawWallCanopy=()=>true;

 function drawAtmosphere(rc,th){
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,s=rc.session,t=rc.t||0,cx=rc.camX||0,cy=rc.camY||0;
  const w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352;
  const lm=s&&s.landmarks,sp=lm&&lm.astralSphere,idx=getLmIndex(s,th);
  ctx.save();
  // Douce teinte nocturne feutrée
  fr(ctx,"rgba(12,18,46,0.06)",0,0,w,h);
  // Faisceaux de lumière stellaire doux filtrant par les vitraux Nord (strictement intérieurs)
  [[7.5,22,0.06],[11.0,44,0.08],[14.5,22,0.06]].forEach(([tc,bw,al],i)=>{
   const bx=tc*T-cx,by=3*T-cy,bh=118;
   const g=ctx.createLinearGradient(bx,by,bx,by+bh);
   const a=al*(0.85+0.15*osc(t,1.6,i));
   g.addColorStop(0,`rgba(148,220,255,${a.toFixed(3)})`);
   g.addColorStop(0.6,`rgba(186,230,255,${(a*0.35).toFixed(3)})`);
   g.addColorStop(1,"rgba(186,230,255,0)");
   ctx.fillStyle=g;
   ctx.beginPath();
   ctx.moveTo(bx-bw*0.38,by);ctx.lineTo(bx+bw*0.38,by);
   ctx.lineTo(bx+bw*0.88,by+bh);ctx.lineTo(bx-bw*0.88,by+bh);
   ctx.closePath();ctx.fill();
  });
  // Lueur douce rayonnant autour de l'astrolabe central
  if(sp){
   const ax=(sp.x0+sp.x1+1)*0.5*T-cx,ay=(sp.y0+sp.y1+1)*0.5*T-cy-24,p=osc(t,1.9,0.2);
   drawGlow(ctx,ax,ay,72+p*8,"138,214,255",0.18+0.06*p);
   drawGlow(ctx,ax,ay,32,"255,228,142",0.15+0.05*p);
  }
  // Halos autour des vitraux Nord et du seuil de sortie Sud
  [7,14].forEach((vc,i)=>{
   drawGlow(ctx,(vc+0.5)*T-cx,2.5*T-cy,34,P.cyanRgb,0.14+0.04*osc(t,2.0,i));
  });
  drawGlow(ctx,11*T-cx,2.5*T-cy,48,"170,224,255",0.18+0.05*osc(t,1.8,0.4));
  drawGlow(ctx,11*T-cx,20.5*T-cy,44,P.goldRgb,0.14+0.05*osc(t,2.2,0.7));
  if(idx&&idx.lights.length)for(let i=0;i<idx.lights.length;i++){
   const L=idx.lights[i],lx=L.x*T+16-cx,ly=L.y*T+12-cy;
   if(lx>=-L.rad*1.5&&lx<=w+L.rad*1.5&&ly>=-L.rad*1.5&&ly<=h+L.rad*1.5){
    drawGlow(ctx,lx,ly,L.rad,L.rgb,L.a*(0.78+0.22*osc(t,L.spd,L.ph)));
   }
  }
  ctx.restore();
 }

 const api={VERSION:"V8.0-v82l",replaceAtmosphere:true,drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawWallCanopy,drawAtmosphere};
 SA.registerZone("sanctuaire_observatoire",api);
 WE.SANCTUAIRE_OBSERVATOIRE=api;
})();
