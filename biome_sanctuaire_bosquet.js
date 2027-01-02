/* BIOME 8 — SANCTUAIRE ASTRAL : Z2 BOSQUET D'AZUR (v83 — refonte visuelle)
   Archipel flottant de forêt bleue bioluminescente (40×40) en vraies tuiles s8.* / village.* :
   - Sol turquoise doux sans coutures 32×32 (egb_teal_c + nuances radiales & pétales discrets)
   - Clairière astrale centrale 7×7 en marbre argent-bleu 9-slice (cfloor_s_* / cf_s_0 / crest_s_0)
   - Socle du portail NE 5×5 en pierre indigo étoilée lisse (star_v_0..2, zéro marble_v_c)
   - Flore bioluminescente : bt_blue_*, bt_purp_*, dojo_blue (zéro wt_amb_*), grappes non coupées
   - Vraies fleurs lumineuses flw_b_2..5 & flw_p_2..5 (zéro 0..1) + lampadaires célestes dorés */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_WALL=d(WE.T_WALL,2),T_FLOOR=d(WE.T_FLOOR,0),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6);
 const T_PATH=d(WE.T_PATH,1),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isPath,osc}=RH;
 const {fr,el,star4,sprT,astralBorderExit,drawExitEdgeFade}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_S=seq("cf_s_",3),K_STAR_V=seq("star_v_",3),K_CREST_S=seq("crest_s_",3);
 const K_BT_BLUE=seq("bt_blue_",5),K_BT_PURP=seq("bt_purp_",5),K_DOJO_T=["village.sanc_tree_a","village.sanc_tree_b"];
 const K_FLW_B=["s8.flw_b_2","s8.flw_b_3","s8.flw_b_4","s8.flw_b_5"];
 const K_FLW_P=["s8.flw_p_2","s8.flw_p_3","s8.flw_p_4","s8.flw_p_5"];
 const K_BMUSH=seq("bmush_s_",4),K_PMUSH=seq("pmush_s_",4),K_PAD_V=seq("pad_v_",4);
 const K_BMUSH_LG=["s8.bmush_md_0","s8.bmush_md_1","s8.bmush_tall_a","s8.bmush_grp_a","s8.bmush_grp_b"];
 const K_CRYST=seq("cryst_",8);
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isLand=(s,r,c)=>{const t=getCell(s,r,c);return t>=0&&t!==T_HAZARD&&t!==T_WALL;};
 const p9Key=(pre,n,sv,w,e)=>pre+(!n&&!w?"tl":!n&&!e?"tr":!sv&&!w?"bl":!sv&&!e?"br":!n?"t":!sv?"b":!w?"l":!e?"r":"c");
 const P_CYAN="125,211,252",P_GOLD="253,224,71",P_VIO="196,181,253";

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

 /* Zones d'architecture dédiées */
 const isCampPlaza=(r,c)=>r>=17&&r<=23&&c>=17&&c<=23;
 const isPortalDais=(r,c)=>r>=5&&r<=9&&c>=29&&c<=33;

 /* 1. SOLS DES ÎLOTS DU BOSQUET D'AZUR (zéro damier blanc/violet, zéro couture carrée) */
 function drawPortalDaisTile(ctx,sx,sy,r,c){
  const nD=isPortalDais(r-1,c),sD=isPortalDais(r+1,c),wD=isPortalDais(r,c-1),eD=isPortalDais(r,c+1);
  const h=tileHash(r,c,2111);
  // Pierre indigo étoilée lisse (jamais marble_v_c !)
  sprT(ctx,((r===5||r===9)&&(c===29||c===33))?K_STAR_V[2]:(h%7===0?K_STAR_V[1]:K_STAR_V[0]),sx,sy,"#1c1b44");
  fr(ctx,"rgba(18,16,58,0.22)",sx,sy,T,T);
  if(!nD){fr(ctx,"rgba(125,211,252,0.72)",sx,sy,T,2);fr(ctx,"rgba(253,224,71,0.38)",sx,sy+2,T,1);}
  if(!sD){fr(ctx,"rgba(125,211,252,0.58)",sx,sy+T-2,T,2);fr(ctx,"rgba(253,224,71,0.30)",sx,sy+T-3,T,1);}
  if(!wD){fr(ctx,"rgba(125,211,252,0.64)",sx,sy,2,T);fr(ctx,"rgba(253,224,71,0.34)",sx+2,sy,1,T);}
  if(!eD){fr(ctx,"rgba(125,211,252,0.64)",sx+T-2,sy,2,T);fr(ctx,"rgba(253,224,71,0.34)",sx+T-3,sy,1,T);}
 }

 function drawCampPlazaTile(ctx,sx,sy,r,c){
  const nP=isCampPlaza(r-1,c),sP=isCampPlaza(r+1,c),wP=isCampPlaza(r,c-1),eP=isCampPlaza(r,c+1);
  if(!nP||!sP||!wP||!eP)sprT(ctx,p9Key("s8.cfloor_s_",nP,sP,wP,eP),sx,sy,"#22365e");
  else if((r===18||r===22)&&(c===18||c===22))sprT(ctx,K_CREST_S[0],sx,sy,"#22365e");
  else if((r===18||r===22)&&c===20)sprT(ctx,K_CF_S[2],sx,sy,"#22365e");
  else if(r===20&&(c===18||c===22))sprT(ctx,K_CF_S[2],sx,sy,"#22365e");
  else sprT(ctx,K_CF_S[0],sx,sy,"#22365e");
  fr(ctx,"rgba(14,28,66,0.22)",sx,sy,T,T);
  if(!nP){fr(ctx,"rgba(125,211,252,0.52)",sx,sy,T,2);fr(ctx,"rgba(253,224,71,0.28)",sx,sy+2,T,1);}
  if(!sP){fr(ctx,"rgba(12,22,52,0.44)",sx,sy+T-2,T,2);fr(ctx,"rgba(125,211,252,0.28)",sx,sy+T-3,T,1);}
  if(!wP){fr(ctx,"rgba(125,211,252,0.44)",sx,sy,2,T);}
  if(!eP){fr(ctx,"rgba(12,22,52,0.40)",sx+T-2,sy,2,T);}
 }

 function drawBosquetFloor(ctx,sx,sy,r,c,t,s){
  if(isPortalDais(r,c)){drawPortalDaisTile(ctx,sx,sy,r,c);return;}
  if(isCampPlaza(r,c)){drawCampPlazaTile(ctx,sx,sy,r,c);return;}
  const h=tileHash(r,c,2027),wv=Math.sin(r*0.30+c*0.24)+Math.cos(r*0.21-c*0.32);
  // Base herbe turquoise unifiée (plus aucune couture carrée cyan/slate/teal !)
  sprT(ctx,"s8.egb_teal_c",sx,sy,"#14384f");
  fr(ctx,"rgba(8,28,58,0.34)",sx,sy,T,T);
  // Nuances douces et organiques par voiles semi-transparents continus
  const aGlow=Math.max(0,Math.min(0.14,(wv+1.1)*0.048));
  if(aGlow>0.015)fr(ctx,`rgba(42,138,176,${aGlow.toFixed(3)})`,sx,sy,T,T);
  else if(wv<-0.75)fr(ctx,"rgba(10,24,52,0.12)",sx,sy,T,T);
  if(h%11===0){ctx.save();ctx.globalAlpha=0.42;spr(ctx,"s8.egb_leaf_t",sx+4,sy+4,24,24);ctx.restore();}
  // Liseré cristallin/ombre subtile sur les falaises donnant sur le vide étoilé
  if(s){
   if(!isLand(s,r-1,c))fr(ctx,"rgba(165,235,255,0.28)",sx,sy,T,2);
   if(!isLand(s,r+1,c))fr(ctx,"rgba(8,20,44,0.38)",sx,sy+T-2,T,2);
   if(!isLand(s,r,c-1))fr(ctx,"rgba(165,235,255,0.22)",sx,sy,2,T);
   if(!isLand(s,r,c+1))fr(ctx,"rgba(8,20,44,0.34)",sx+T-2,sy,2,T);
  }
  if(h%27===0){
   const tw=osc(t,1.9+(h%3)*0.3,r*1.1+c*1.7);
   if(tw>0.46)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.5+tw,`rgba(186,238,255,${(0.22+0.30*tw).toFixed(2)})`);
  }
 }

 function drawBosquetPath(ctx,sx,sy,r,c,th,s,t){
  if(isPortalDais(r,c)){drawPortalDaisTile(ctx,sx,sy,r,c);return;}
  if(isCampPlaza(r,c)){drawCampPlazaTile(ctx,sx,sy,r,c);return;}
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const edge=!n||!sv||!w||!e;
  const isMainAx=(c===13&&r>=2&&r<=14)||(r===13&&c>=2&&c<=14)||(r===28&&c>=2&&c<=14)||(c===15&&r>=12&&r<=29)||(r===20&&c>=15&&c<=29)||(c===31&&r>=10&&r<=26)||(r===6&&c>=14&&c<=29);
  if(edge)sprT(ctx,p9Key("s8.cfloor_s_",n,sv,w,e),sx,sy,"#28406b");
  else if(isMainAx&&((r+c)%4===0))sprT(ctx,K_CF_S[2],sx,sy,"#28406b");
  else sprT(ctx,K_CF_S[0],sx,sy,"#28406b");
  fr(ctx,"rgba(14,30,68,0.22)",sx,sy,T,T);
  const trim="rgba(125,211,252,0.44)",hi="rgba(224,242,254,0.42)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv){fr(ctx,trim,sx,sy+T-2,T,2);}
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e){fr(ctx,trim,sx+T-2,sy,2,T);}
  void th;void t;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawBosquetFloor(ctx,sx,sy,r,c,t,s);drawBosquetPath(ctx,sx,sy,r,c,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE){SA.drawAstralBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  drawBosquetFloor(ctx,sx,sy,r,c,t,s);
  if(tile!==T_GRASS&&isPathTile(tile))drawBosquetPath(ctx,sx,sy,r,c,th,s,t);
  return true;
 }

 /* 2. FLORE BIOLUMINESCENTE (zéro wt_amb_*, zéro champignon coupé), LAMPADAIRES & BIVOUAC */
 function drawBosquetTree(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,709),kd=(it&&it.kind)||"dojo_blue";
  const sw=Math.sin((t||0)*1.1+c*0.8+r*0.4)*0.55;
  drawShadow(ctx,sx+16,sy+27,16,6.8,0.34);
  if(kd==="bt_blue"||kd==="bt_purp"||kd==="golden"){
   const isP=(kd==="bt_purp"||kd==="golden"),ls=isP?K_BT_PURP:K_BT_BLUE,k=ls[h%ls.length];
   drawGlow(ctx,sx+16,sy-4,34,isP?P_VIO:"56,189,248",0.20+0.07*osc(t,1.6,h));
   // Crop exact y=0..44 (48×45) sur la feuille native 48×64 : tronc 100 % plein ancré sur l'ombre !
   if(!drawCrop(ctx,k,sx-8+sw*0.5,sy-18,48,45,48,64,0,0,48,45)){
    spr(ctx,K_DOJO_T[h&1],sx-6+sw*0.4,sy-30,44,62);
   }
   if(osc(t,2.0+(h%3)*0.4,h&31)>0.44)star4(ctx,sx+6+(h%20)+sw,sy-12+((h>>3)%12),1.9,isP?"#e9d5ff":"#bae6fd");
   return;
  }
  drawGlow(ctx,sx+16,sy-2,30,"56,189,248",0.18+0.06*osc(t,1.7,h));
  if(!spr(ctx,K_DOJO_T[h&1],sx-6+sw*0.4,sy-30,44,62)){
   drawCrop(ctx,K_BT_BLUE[h%K_BT_BLUE.length],sx-8+sw*0.5,sy-18,48,45,48,64,0,0,48,45);
  }
  if(osc(t,2.2+(h%3)*0.3,h&31)>0.46)star4(ctx,sx+8+(h%16)+sw,sy-14+((h>>3)%12),1.8,"#bae6fd");
 }

 function drawBosquetPillar(ctx,sx,sy,r,c,t){
  const p=osc(t,1.5,c+r);
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.34);
  if(spr(ctx,"village.sanc_pillar_tall",sx+7,sy-24,18,52)){
   drawGlow(ctx,sx+16,sy-2,20,P_CYAN,0.16+0.07*p);return;
  }
  sprClean(ctx,"s8.plinth_v",sx+5,sy+13,22,16);
  if(!drawCrop(ctx,"s8.fc_s_cpillar_v",sx+7,sy-24,18,46,16,48,0,7,16,41))sprClean(ctx,"s8.d_stele_v_0",sx+6,sy-18,20,42);
  drawGlow(ctx,sx+16,sy-10,18,P_CYAN,0.15+0.06*p);
 }

 function drawBosquetLantern(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,829);
  // Lampadaire céleste sur socle de pierre et mât doré (harmonie avec Z1 !)
  drawShadow(ctx,sx+16,sy+27,9.5,4.2,0.32);
  fr(ctx,"#1f2f54",sx+10,sy+23,12,5);
  fr(ctx,"#3a5486",sx+11,sy+22,10,2);
  fr(ctx,P_GOLD,sx+10,sy+23,12,1);
  fr(ctx,"#8a6822",sx+14.5,sy-8,3,31);
  fr(ctx,"#f5d378",sx+14.5,sy-8,1.2,31);
  fr(ctx,"#a87e28",sx+11,sy-9,10,2.5);
  drawGlow(ctx,sx+16,sy-12,26,P_CYAN,0.30+0.10*osc(t,2.8,h));
  el(ctx,"#38bdf8",sx+16,sy-12,4.2,5.0);
  el(ctx,"#e0f8ff",sx+16,sy-12,2.2,2.8);
  fr(ctx,"#f5d378",sx+13,sy-17,6,2);
 }

 function drawBosquetProp(ctx,sx,sy,r,c,t,it,th){
  const h=tileHash(r,c,881),kd=(it&&it.kind)||"astral_urn";
  if(kd==="glow_mushroom"){
   const k=K_BMUSH_LG[h%K_BMUSH_LG.length],tall=(k==="s8.bmush_grp_a"||k==="s8.bmush_grp_b");
   drawShadow(ctx,sx+16,sy+26,12,5,0.28);
   sprClean(ctx,k,sx+(tall?1:2),sy+(tall?-16:-1),tall?30:28,tall?44:28);
   drawGlow(ctx,sx+16,sy+10,22,"125,211,252",0.22+0.08*osc(t,2.2,h));return;
  }
  if(kd==="purp_mushroom"){
   drawShadow(ctx,sx+16,sy+26,12,5,0.28);
   sprClean(ctx,"s8.pmush_md_0",sx+2,sy-1,28,28);
   drawGlow(ctx,sx+16,sy+12,22,P_VIO,0.22+0.08*osc(t,2.0,h));return;
  }
  if(kd==="star_shard"){
   drawShadow(ctx,sx+16,sy+25,9,4,0.28);
   sprClean(ctx,K_CRYST[h&7],sx+7,sy+1,18,27);
   drawGlow(ctx,sx+16,sy+14,18,P_CYAN,0.22+0.08*osc(t,2.6,h));return;
  }
  SA.drawAstralProp(ctx,sx,sy,r,c,t,it,th);
 }

 const DECAL_MAP={
  trees:a=>drawBosquetTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it),
  crystals:a=>SA.drawAstralCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  pillars:a=>drawBosquetPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>SA.drawAstralBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  lanterns:a=>drawBosquetLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th,a.s),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  props:a=>drawBosquetProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  obelisks:a=>SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  statues:a=>SA.drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx)
 };

 function drawBosquetScatter(ctx,sx,sy,r,c,idx,t){
  if(idx&&(idx.keepOut[c+","+r]||idx.keepOut[c+","+(r+1)]))return;
  if(isCampPlaza(r,c)||isPortalDais(r,c))return;
  const h=tileHash(r,c,2053);
  if(h%5===0)sprClean(ctx,(h%3===0?K_FLW_P:K_FLW_B)[h&3],sx+7+(h%4),sy+8+((h>>2)%4),16,16);
  else if(h%13===0)sprClean(ctx,K_BMUSH[h&3],sx+7,sy+10,16,16);
  else if(h%23===0)sprClean(ctx,K_PMUSH[h&3],sx+7,sy+10,16,16);
  else if(h%17===0&&osc(t,2.0,h)>0.38)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.8,"rgba(186,238,255,0.74)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(tile===T_CAMP){
   drawShadow(ctx,sx+16,sy+21,18,10.5,0.34);
   drawRuneCircle(ctx,sx+16,sy+18,28,P_CYAN,P_GOLD,t,c);
   sprClean(ctx,K_PAD_V[Math.floor(t*3)&3],sx,sy,T,T);
   drawGlow(ctx,sx+16,sy+18,38,"255,216,128",0.24+0.07*osc(t,3.8,c));
  }
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r)drawRuneCircle(ctx,sx+16,sy+16,rc0.r||42,rc0.style==="gold"?P_GOLD:rc0.style==="violet"?P_VIO:P_CYAN,rc0.style==="gold"?P_CYAN:P_GOLD,t,i*1.3);
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th,s});}
  else if(tile===T_FLOOR)drawBosquetScatter(ctx,sx,sy,r,c,idx,t);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 3. BRUME TURQUOISE DOUCE & LUCIOLES AZUR */
 function drawAtmosphere(rc,th){
  void th;
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0;
  const mg=ctx.createLinearGradient(0,h*0.64,0,h);
  mg.addColorStop(0,"rgba(56,189,248,0)");
  mg.addColorStop(1,"rgba(56,189,248,0.065)");
  ctx.fillStyle=mg;ctx.fillRect(0,h*0.64,w,h*0.36);
  for(let i=0;i<6;i++){
   const sd=(i*1103515245+12345)>>>0;
   const bx=(((sd%w)+t*(i&1?6.2:-5.0)+Math.sin(t*1.5+i*2.1)*16-cx*0.42)%w+w)%w;
   const by=((((sd>>>8)%h)+Math.cos(t*1.4+i*1.9)*14+Math.sin(t*0.8+i)*7-cy*0.42)%h+h)%h;
   const fl=Math.abs(Math.sin(t*8.2+i*1.9)),ww=1.4+fl*2.2;
   drawGlow(ctx,bx,by,10,i===2?P_VIO:P_CYAN,0.22+0.10*fl);
   ctx.fillStyle=i===2?"#ddd6fe":(i===4?"#a5f3fc":"#7dd3fc");
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.5,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.5,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fff",bx-0.6,by-0.8,1.2,1.6);
  }
 }

 const api={VERSION:"V8.0-v83",drawGroundTile,drawGroundDecal,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_bosquet",api);
 WE.SANCTUAIRE_BOSQUET=api;
})();
