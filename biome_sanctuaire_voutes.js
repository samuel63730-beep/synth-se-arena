/* BIOME 8 — SANCTUAIRE ASTRAL : Z4 VOÛTES ASTRALES (refonte visuelle Temple des Rêves)
   Temple des Rêves flottant (36×36) en 100 % vraies tuiles s8.* validées :
   sols étoilés lisses star_v_0..2 & star_r_0..1 (ZÉRO marble_v_c / cloud_b_c / egb_slate_c),
   marbre argent-bleu cfloor_s / cf_s, escalier 9-slice dstair_v, ponts de cristal continus
   avec balustrades rail_vh/vv uniquement sur le vide, bannières violet-or sur mâts dorés,
   lampadaires sur socle, brasiers braz_vb/vo & vasques d'éther étoilé. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isPath,isWalk,osc}=RH;
 const {fr,el,star4,sprT,boxAt,astralBorderExit,drawExitEdgeFade}=SA;

 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_S=["s8.cf_s_0","s8.cf_s_1","s8.cf_s_2"];
 const K_STAR_V=["s8.star_v_0","s8.star_v_1","s8.star_v_2"];
 const K_STAR_R=["s8.star_r_0","s8.star_r_1","s8.star_r_2"];
 const K_CREST_S=seq("crest_s_",2);
 const K_FLW_P=["s8.flw_p_2","s8.flw_p_3","s8.flw_p_4","s8.flw_p_5"];
 const K_PMUSH=seq("pmush_s_",4),K_CRYST=seq("cryst_",8),K_PAD_V=seq("pad_v_",4);
 const p9Key=(pre,n,sv,w,e)=>pre+(!n&&!w?"tl":!n&&!e?"tr":!sv&&!w?"bl":!sv&&!e?"br":!n?"t":!sv?"b":!w?"l":!e?"r":"c");
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const isLand=(s,r,c)=>{const t=getCell(s,r,c);return t>=0&&t!==T_HAZARD&&t!==T_WALL;};
 const P_CYAN="125,211,252",P_GOLD="253,224,71",P_VIO="196,181,253",P_ROSE="244,114,182";

 const inNef=(r,c)=>r>=12&&r<=24&&c>=12&&c<=24;
 const inNefCore=(r,c)=>r>=15&&r<=21&&c>=15&&c<=21;
 const inPortalDais=(r,c)=>r>=24&&r<=28&&c>=27&&c<=31;
 const isGrassPlanter=(s,r,c)=>getCell(s,r,c)===T_GRASS;

 /* 1. SOLS ÉTOILÉS INDIGO & PRUNE (LISSES, BORDURES SCULPTÉES SUR LE VIDE) */
 function drawPlanterBed(ctx,sx,sy,r,c,s){
  const nG=isGrassPlanter(s,r-1,c),sG=isGrassPlanter(s,r+1,c),wG=isGrassPlanter(s,r,c-1),eG=isGrassPlanter(s,r,c+1);
  sprT(ctx,"s8.egb_teal_c",sx,sy,"#1c204e");
  fr(ctx,"rgba(36,18,76,0.46)",sx,sy,T,T);
  fr(ctx,"rgba(124,92,214,0.16)",sx,sy,T,T);
  // Margelle argent-violet autour de chaque jardinière
  const edge="#9da6dc",sh="rgba(14,12,42,0.58)";
  if(!nG){fr(ctx,edge,sx,sy,T,2);fr(ctx,sh,sx,sy+2,T,1);}
  if(!sG){fr(ctx,sh,sx,sy+T-2,T,2);fr(ctx,"rgba(196,181,253,0.44)",sx,sy+T-3,T,1);}
  if(!wG){fr(ctx,edge,sx,sy,2,T);fr(ctx,sh,sx+2,sy,1,T);}
  if(!eG){fr(ctx,sh,sx+T-2,sy,2,T);fr(ctx,"rgba(196,181,253,0.40)",sx+T-3,sy,1,T);}
 }
 function drawVoutesFloor(ctx,sx,sy,r,c,s,t){
  const h=tileHash(r,c,4049);
  const nL=isLand(s,r-1,c),sL=isLand(s,r+1,c),wL=isLand(s,r,c-1),eL=isLand(s,r,c+1);
  if(inNef(r,c)&&!nL||inNef(r,c)&&!sL||inNef(r,c)&&!wL||inNef(r,c)&&!eL){
   sprT(ctx,p9Key("s8.cfloor_s_",nL,sL,wL,eL),sx,sy,"#28285e");
   fr(ctx,"rgba(34,22,78,0.28)",sx,sy,T,T);
  }else if(inPortalDais(r,c)){
   sprT(ctx,K_STAR_R[h%3],sx,sy,"#2d1c48");
   fr(ctx,"rgba(28,14,62,0.18)",sx,sy,T,T);
  }else if((r===13||r===23)&&(c===13||c===23)){
   sprT(ctx,K_CREST_S[0],sx,sy,"#27255a");
   fr(ctx,"rgba(30,20,70,0.26)",sx,sy,T,T);
  }else{
   sprT(ctx,K_STAR_V[0],sx,sy,"#221f52");
   fr(ctx,"rgba(20,15,58,0.28)",sx,sy,T,T);
  }
  // Socle sacré discret sous les 3 coffres au trésor
  if((r===16&&c===5)||(r===31&&c===18)||(r===13&&c===14)){
   fr(ctx,"rgba(253,224,71,0.16)",sx+2,sy+2,T-4,T-4);
   fr(ctx,"rgba(253,224,71,0.52)",sx+2,sy+2,T-4,1);fr(ctx,"rgba(253,224,71,0.42)",sx+2,sy+T-3,T-4,1);
   fr(ctx,"rgba(253,224,71,0.42)",sx+2,sy+2,1,T-4);fr(ctx,"rgba(253,224,71,0.42)",sx+T-3,sy+2,1,T-4);
  }
  // Bordure céleste raffinée face au vide étoilé
  if(!nL){fr(ctx,"rgba(216,198,255,0.72)",sx,sy,T,2);fr(ctx,"rgba(253,230,138,0.34)",sx,sy+2,T,1);}
  if(!sL){fr(ctx,"rgba(12,10,34,0.58)",sx,sy+T-2,T,2);fr(ctx,"rgba(196,181,253,0.48)",sx,sy+T-3,T,1);}
  if(!wL){fr(ctx,"rgba(216,198,255,0.62)",sx,sy,2,T);fr(ctx,"rgba(253,230,138,0.26)",sx+2,sy,1,T);}
  if(!eL){fr(ctx,"rgba(12,10,34,0.52)",sx+T-2,sy,2,T);fr(ctx,"rgba(196,181,253,0.42)",sx+T-3,sy,1,T);}
  if(h%19===0){
   const tw=osc(t,1.8+(h%3)*0.3,r*1.3+c);
   if(tw>0.46)star4(ctx,sx+9+(h%14),sy+9+((h>>3)%14),1.4+tw*0.8,`rgba(226,214,255,${(0.24+0.36*tw).toFixed(2)})`);
  }
 }

 /* 2. ESCALIER 9-SLICE, ALLÉES CÉRÉMONIELLES & PARVIS DU PORTAIL */
 function drawVoutesStair(ctx,sx,sy,r,c,box,t){
  const rowK=r===box.y0?"t":r===box.y1?"b":"";
  const key=c===box.x0?("s8.dstair_v_"+rowK+"l"):c===box.x1?("s8.dstair_v_"+rowK+"r"):("s8.dstair_v_"+(rowK||"c"));
  sprT(ctx,key,sx,sy,"#2e2864");
  fr(ctx,"rgba(24,14,62,0.10)",sx,sy,T,T);
  if(r===box.y0)fr(ctx,`rgba(${P_VIO},${(0.58+0.20*osc(t,2.0,c)).toFixed(2)})`,sx,sy,T,2);
  if(c===box.x0)fr(ctx,"rgba(14,10,38,0.34)",sx,sy,2,T);
  if(c===box.x1)fr(ctx,"rgba(14,10,38,0.34)",sx+T-2,sy,2,T);
  return true;
 }
 function drawVoutesPath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawVoutesStair(ctx,sx,sy,r,c,st,t);
  const h=tileHash(r,c,4093);
  // Parvis royal du Portail SE (5×5 en prune lisse sans coupure interne !)
  if(inPortalDais(r,c)){
   const nD=inPortalDais(r-1,c),sD=inPortalDais(r+1,c),wD=inPortalDais(r,c-1),eD=inPortalDais(r,c+1);
   sprT(ctx,K_STAR_R[h%3],sx,sy,"#2e1f50");
   fr(ctx,"rgba(24,12,56,0.22)",sx,sy,T,T);
   const rim="rgba(253,230,138,0.72)",glow="rgba(125,211,252,0.48)";
   if(!nD){fr(ctx,rim,sx,sy,T,2);fr(ctx,glow,sx,sy+2,T,1);}
   if(!sD){fr(ctx,rim,sx,sy+T-2,T,2);fr(ctx,glow,sx,sy+T-3,T,1);}
   if(!wD){fr(ctx,rim,sx,sy,2,T);fr(ctx,glow,sx+2,sy,1,T);}
   if(!eD){fr(ctx,rim,sx+T-2,sy,2,T);fr(ctx,glow,sx+T-3,sy,1,T);}
   if(r===24&&c===29)fr(ctx,glow,sx+6,sy,20,3);
   return true;
  }
  // Sanctuaire central 7×7 de la Nef (lisse, zéro ligne parasite à travers le cercle runique)
  if(inNefCore(r,c)){
   const nC=inNefCore(r-1,c),sC=inNefCore(r+1,c),wC=inNefCore(r,c-1),eC=inNefCore(r,c+1);
   const inner=(r>=16&&r<=20&&c>=16&&c<=20);
   if(inner)sprT(ctx,K_STAR_R[h%3],sx,sy,"#2f2054");
   else sprT(ctx,(r===15||r===21)&&(c===15||c===21)?K_CREST_S[0]:K_CF_S[0],sx,sy,"#322c68");
   fr(ctx,"rgba(24,14,58,0.16)",sx,sy,T,T);
   const trim="rgba(216,198,255,0.62)",gold="rgba(253,230,138,0.36)";
   if(!nC){fr(ctx,trim,sx,sy,T,2);fr(ctx,gold,sx,sy+2,T,1);}
   if(!sC){fr(ctx,trim,sx,sy+T-2,T,2);}
   if(!wC){fr(ctx,trim,sx,sy,2,T);fr(ctx,gold,sx+2,sy,1,T);}
   if(!eC){fr(ctx,trim,sx+T-2,sy,2,T);}
   return true;
  }
  // Allées cérémonielles de marbre argent-bleu teintées lavande
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const edge=!n||!sv||!w||!e;
  const isSpine=(c===18&&r>=1&&r<=31)||(r===18&&c>=5&&c<=24)||(r===14&&c>=20&&c<=34)||(c===29&&r>=14&&r<=24);
  if(edge)sprT(ctx,p9Key("s8.cfloor_s_",n,sv,w,e),sx,sy,"#2d2b66");
  else if(isSpine)sprT(ctx,((r+c)%2===0)?K_CREST_S[1]:K_CF_S[2],sx,sy,"#333070");
  else sprT(ctx,K_CF_S[0],sx,sy,"#2c2a62");
  fr(ctx,"rgba(36,24,84,0.22)",sx,sy,T,T);
  const trim="rgba(196,181,253,0.62)",hi="rgba(253,230,138,0.36)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv)fr(ctx,trim,sx,sy+T-2,T,2);
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e)fr(ctx,trim,sx+T-2,sy,2,T);
  if(isSpine&&((r+c)%4===0))el(ctx,`rgba(${P_VIO},${(0.24+0.14*osc(t,2.0,r+c)).toFixed(2)})`,sx+16,sy+16,2.2,2.2);
  void nb;void th;return true;
 }

 /* 3. PONTS DE CRISTAL CONTINUS (BALUSTRADES UNIQUEMENT FACE AU VIDE) */
 function drawVoutesBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const nVoid=!nB&&!nW,sVoid=!sB&&!sW,wVoid=!wB&&!wW,eVoid=!eB&&!eW;
  const onHBridge=(r>=13&&r<=15&&c>=25&&c<=27)||(r>=17&&r<=19&&c>=9&&c<=11);
  const isHoriz=onHBridge||((nVoid||sVoid)&&!(wVoid||eVoid));
  const isSpine=isHoriz?(r===14||r===18):(c===18||c===29);
  if(nVoid||sVoid||wVoid||eVoid)sprT(ctx,p9Key("s8.cfloor_s_",!nVoid,!sVoid,!wVoid,!eVoid),sx,sy,"#2e2968");
  else sprT(ctx,isSpine?(((r+c)%2===0)?K_CREST_S[1]:K_CF_S[2]):K_CF_S[0],sx,sy,"#322d70");
  fr(ctx,"rgba(38,24,88,0.22)",sx,sy,T,T);
  const gl=`rgba(196,181,253,${(0.22+0.10*osc(t,2.2,r*0.5+c*0.5)).toFixed(2)})`;
  if(isHoriz&&isSpine){
   fr(ctx,gl,sx,sy+10,T,12);fr(ctx,"rgba(243,232,255,0.28)",sx,sy+15,T,2);
  }else if(!isHoriz&&isSpine){
   fr(ctx,gl,sx+10,sy,12,T);fr(ctx,"rgba(243,232,255,0.28)",sx+15,sy,2,T);
  }
  if(nVoid){
   fr(ctx,"rgba(216,198,255,0.72)",sx,sy,T,2);
   if(!sprClean(ctx,"s8.rail_vh",sx,sy-3,T,11))fr(ctx,"#c4b5fd",sx,sy,T,3);
  }
  if(sVoid){
   fr(ctx,"rgba(12,10,36,0.62)",sx,sy+T-1,T,4);
   fr(ctx,"rgba(216,198,255,0.58)",sx,sy+T-3,T,1);
   if(!sprClean(ctx,"s8.rail_vh",sx,sy+T-11,T,11))fr(ctx,"#c4b5fd",sx,sy+T-3,T,3);
  }
  if(wVoid){
   fr(ctx,"rgba(216,198,255,0.66)",sx,sy,2,T);
   if(!sprClean(ctx,"s8.rail_vv",sx-1,sy,10,T))fr(ctx,"#c4b5fd",sx,sy,3,T);
  }
  if(eVoid){
   fr(ctx,"rgba(216,198,255,0.66)",sx+T-2,sy,2,T);
   if(!sprClean(ctx,"s8.rail_vv",sx+T-10,sy,10,T))fr(ctx,"#c4b5fd",sx+T-3,sy,3,T);
  }
  return true;
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0;
  if(tile===T_WALL&&s){
   const ex=astralBorderExit(s,r,c);
   if(ex){drawVoutesFloor(ctx,sx,sy,r,c,s,t);drawVoutesPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}
   return false;
  }
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE)return drawVoutesBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);
  if(tile===T_GRASS){drawPlanterBed(ctx,sx,sy,r,c,s);return true;}
  drawVoutesFloor(ctx,sx,sy,r,c,s,t);
  if(isPathTile(tile))drawVoutesPath(ctx,sx,sy,r,c,nb,th,s,t);
  return true;
 }

 /* 4. DÉCORS NOBLES DU TEMPLE DES RÊVES (ZÉRO FLOTTANT, ZÉRO SURCHARGE) */
 function drawDreamBrazier(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,4127),f4=Math.floor((t||0)*6+h)&3,gold=(r>=24&&r<=28&&c>=27&&c<=31);
  drawShadow(ctx,sx+16,sy+27,11.5,4.8,0.46);
  // Socle sculpté bronze-indigo & or à fort contraste
  fr(ctx,"#13112e",sx+6,sy+21,20,7);
  fr(ctx,"#2f2764",sx+7,sy+20,18,3);
  fr(ctx,"#f5d378",sx+6,sy+21,20,1);
  fr(ctx,"#1d173d",sx+8,sy+12,16,9);
  sprClean(ctx,(gold?"s8.braz_vo_":"s8.braz_vb_")+f4,sx+4,sy-1,24,24);
  drawGlow(ctx,sx+16,sy+9,34,gold?P_GOLD:P_CYAN,0.34+0.12*osc(t,5.0,h));
  drawGlow(ctx,sx+16,sy+11,20,P_VIO,0.20+0.07*osc(t,4.2,h));
 }
 function drawDreamCrystal(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,4153),p=osc(t,2.3+(h%3)*0.3,h&31);
  drawShadow(ctx,sx+16,sy+26,10.5,4.6,0.34);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-10,24,38);
  drawGlow(ctx,sx+16,sy+6,26,P_VIO,0.24+0.10*p);
  drawGlow(ctx,sx+16,sy-2,14,P_GOLD,0.16+0.08*p);
  if(p>0.64)star4(ctx,sx+16,sy-4,2.4,"#f3e8ff");
 }
 function drawDreamStatue(ctx,sx,sy,r,c,t,it){
  const p=osc(t,1.8,c*0.6+r),kd=(it&&it.kind)||"dreamer";
  if(kd==="throne"){
   drawShadow(ctx,sx+16,sy+28,14.5,6,0.48);
   fr(ctx,"#17133a",sx+4,sy+22,24,6);fr(ctx,"#f5d378",sx+4,sy+22,24,1);
   sprClean(ctx,"s8.d_throne_v",sx,sy-7,32,32);
   drawGlow(ctx,sx+16,sy+8,28,P_VIO,0.26+0.09*p);
   if(p>0.68)star4(ctx,sx+16,sy+1,2.5,"#fde68a");
   return;
  }
  drawShadow(ctx,sx+16,sy+28,12.5,5.2,0.42);
  sprClean(ctx,"s8.d_ped_v",sx+5,sy+10,22,20);
  sprClean(ctx,"s8.d_angel_v",sx+4,sy-20,24,42);
  ctx.save();ctx.strokeStyle=`rgba(216,198,255,${(0.50+0.26*p).toFixed(2)})`;
  ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(sx+16,sy-15,7.5,2.4,0,0,6.2832);ctx.stroke();ctx.restore();
  drawGlow(ctx,sx+16,sy-8,22,P_VIO,0.22+0.08*p);
 }
 function drawDreamLantern(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,4229),p=osc(t,2.6,h);
  // Lampadaire céleste sur socle de pierre et mât doré (ZÉRO applique flottante)
  drawShadow(ctx,sx+16,sy+27,9.5,4.2,0.34);
  fr(ctx,"#1d1a46",sx+10,sy+23,12,5);
  fr(ctx,"#413a7c",sx+11,sy+22,10,2);
  fr(ctx,"#f5d378",sx+10,sy+23,12,1);
  fr(ctx,"#7e5f22",sx+14.5,sy-8,3,31);
  fr(ctx,"#f5d378",sx+14.5,sy-8,1.2,31);
  fr(ctx,"#9c7628",sx+11,sy-9,10,2.5);
  drawGlow(ctx,sx+16,sy-12,26,P_VIO,0.32+0.10*p);
  drawGlow(ctx,sx+16,sy-12,12,P_CYAN,0.26+0.08*p);
  el(ctx,"#c4b5fd",sx+16,sy-12,4.2,5.0);
  el(ctx,"#f5f3ff",sx+16,sy-12,2.2,2.8);
  fr(ctx,"#f5d378",sx+13,sy-17,6,2);
 }
 function drawDreamBanner(ctx,sx,sy,r,c,t){
  const h=tileHash(r,c,4253),sw=Math.sin((t||0)*2.4+c*0.9)*1.3;
  // Mât doré sur socle + étendard royal indigo-violet & or (jamais flottant)
  drawShadow(ctx,sx+16,sy+28,10.5,4.4,0.36);
  fr(ctx,"#1d1a46",sx+10,sy+24,12,5);
  fr(ctx,"#3e3878",sx+11,sy+23,10,2);
  fr(ctx,"#f5d378",sx+10,sy+24,12,1);
  fr(ctx,"#7a5a1e",sx+15,sy-18,2.5,42);
  fr(ctx,"#f5d378",sx+15,sy-18,1.2,42);
  fr(ctx,"#a17726",sx+7,sy-12,18,3);
  fr(ctx,"#fff2b2",sx+8,sy-12,16,1);
  ctx.save();
  ctx.fillStyle="#3f2b82";
  ctx.beginPath();ctx.moveTo(sx+8,sy-9);ctx.lineTo(sx+24,sy-9);ctx.lineTo(sx+24+sw*0.4,sy+13);ctx.lineTo(sx+16+sw*0.5,sy+19);ctx.lineTo(sx+8+sw*0.4,sy+13);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#f5d378";ctx.lineWidth=1.2;ctx.stroke();
  star4(ctx,sx+16+sw*0.2,sy+2,3.4,"#fde68a");
  ctx.restore();
  drawGlow(ctx,sx+16,sy-19,10,P_VIO,0.28+0.10*osc(t,2.4,h));
  el(ctx,"#fde68a",sx+16,sy-19,2.4,2.4);
 }
 function drawDreamProp(ctx,sx,sy,r,c,t,it){
  const h=tileHash(r,c,4177),kd=(it&&it.kind)||"astral_urn",f4=Math.floor((t||0)*3+h)&3,bob=Math.sin((t||0)*2.2+h)*1.5;
  if(kd==="ether_basin"){
   // Vasque sacrée octogonale d'éther étoilé (glaçage violet profond + cœur cristallin)
   drawShadow(ctx,sx+16,sy+26,12.5,5.4,0.38);
   fr(ctx,"#1f1a4e",sx+4,sy+6,24,22);
   fr(ctx,"#1f1a4e",sx+6,sy+4,20,26);
   fr(ctx,"#f5d378",sx+6,sy+4,20,1.5);fr(ctx,"#f5d378",sx+6,sy+28.5,20,1.5);
   fr(ctx,"#c4b5fd",sx+4,sy+6,1.5,22);fr(ctx,"#c4b5fd",sx+26.5,sy+6,1.5,22);
   if(!sprClean(ctx,"s8.ether_c_"+f4,sx+6,sy+7,20,20))el(ctx,"#a855f7",sx+16,sy+17,9,8);
   fr(ctx,"rgba(66,24,118,0.36)",sx+6,sy+7,20,20);
   el(ctx,`rgba(232,121,249,${(0.32+0.14*osc(t,2.6,h)).toFixed(2)})`,sx+16,sy+17,6.5,5.5);
   el(ctx,`rgba(255,245,255,${(0.55+0.25*osc(t,3.0,h)).toFixed(2)})`,sx+16,sy+16,2.8,2.2);
   drawGlow(ctx,sx+16,sy+16,26,P_VIO,0.28+0.10*osc(t,2.2,h));
   drawGlow(ctx,sx+16,sy+16,16,P_ROSE,0.20+0.08*osc(t,2.8,h));
   if(osc(t,2.6,h)>0.58)star4(ctx,sx+16,sy+15+bob*0.4,2.4,"#fff");
   return;
  }
  if(kd==="glow_mushroom"){
   drawShadow(ctx,sx+16,sy+26,11.5,4.6,0.28);
   sprClean(ctx,"s8.pmush_md_0",sx+2,sy-1,28,28);
   drawGlow(ctx,sx+16,sy+14,20,"210,168,255",0.22+0.08*osc(t,2.2,h));
   return;
  }
  if(kd==="star_shard"){
   drawShadow(ctx,sx+16,sy+25,8.5,3.8,0.28);
   sprClean(ctx,K_CRYST[h&7],sx+7,sy+2,18,26);
   drawGlow(ctx,sx+16,sy+14,18,P_VIO,0.22+0.08*osc(t,2.5,h));
   return;
  }
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
  sprClean(ctx,"s8.d_ped_v",sx+7,sy+8,18,20);
  sprClean(ctx,"s8.orb_vo_"+f4,sx+10,sy-4+bob,12,12);
  drawGlow(ctx,sx+16,sy+4+bob,16,P_GOLD,0.20+0.07*osc(t,2.2,h));
 }

 const DECAL_MAP={
  trees:a=>SA.drawAstralTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{kind:"purple"}),a.th),
  pillars:a=>{SA.drawAstralPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th);drawGlow(a.ctx,a.sx+16,a.sy-8,20,P_VIO,0.16+0.06*osc(a.t,1.6,a.c));},
  obelisks:a=>{SA.drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th);drawGlow(a.ctx,a.sx+16,a.sy-10,24,P_VIO,0.18+0.06*osc(a.t,1.9,a.r));},
  statues:a=>drawDreamStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it),
  crystals:a=>drawDreamCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  braziers:a=>drawDreamBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  lanterns:a=>drawDreamLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  banners:a=>drawDreamBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t),
  signs:a=>SA.drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),
  fences:a=>SA.drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawDreamProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it)
 };

 function drawVoutesScatter(ctx,sx,sy,r,c,tile,idx,t){
  if(idx&&idx.keepOut[c+","+r])return;
  const h=tileHash(r,c,4211);
  if(tile===T_GRASS){
   if(h%3===0)sprClean(ctx,K_FLW_P[h&3],sx+7+(h%4),sy+8+((h>>2)%4),16,16);
   else if(h%5===0)sprClean(ctx,K_PMUSH[h&3],sx+8,sy+10,16,16);
   return;
  }
  if(h%23===0&&osc(t,2.0,h)>0.46)star4(ctx,sx+12+(h%8),sy+12+((h>>3)%8),1.7,h&1?"rgba(216,198,255,0.74)":"rgba(253,230,138,0.68)");
 }

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc0=lm.runeCircles[i];
   if(rc0&&rc0.x===c&&rc0.y===r){
    drawRuneCircle(ctx,sx+16,sy+16,rc0.r||54,P_VIO,P_GOLD,t,i*1.3);
    if(c===18&&r===18){
     sprClean(ctx,K_PAD_V[Math.floor(t*3)&3],sx-2,sy-2,T+4,T+4);
     drawGlow(ctx,sx+16,sy+16,42,P_VIO,0.24+0.09*osc(t,2.1,0));
    }
   }
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th});}
  else if(tile===T_FLOOR||tile===T_GRASS)drawVoutesScatter(ctx,sx,sy,r,c,tile,idx,t);
  return true;
 }

 /* 5. HAUTES HERBES ONIRIQUES DANS LES JARDINIÈRES */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void rc;void th;
  if(tile!==T_GRASS)return false;
  const t=(rc&&rc.t)||0,pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy);
  const push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?5.6:2.4),h=tileHash(r,c,4241),wind=Math.sin((t||0)*1.7+c*0.7+r*0.5)*1.5;
  el(ctx,"rgba(18,12,48,0.30)",sx+16,sy+24,11,4.5);
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<5;i++){
   const bx=sx+6+i*4.6+((h+i*7)%3)-1,by=sy+23+((i+h)&1)*2,lean=(i-2)*1.6+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=6.0+((h+i*3)%4)*1.1;
   ctx.strokeStyle=i%3===0?"#6d5bc4":i%3===1?"#c4b5fd":"#f5f3ff";ctx.lineWidth=i===1||i===3?1.8:1.3;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.35,by-th2*0.55,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%3===0)el(ctx,"rgba(243,232,255,0.82)",sx+11+(h%10),sy+19+((h>>3)%4),1.6,1.6);
  return true;
 }

 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>SA.drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);

 /* 6. AMBIANCE RÊVE VIOLET-LAVANDE & RAYONS ÉTOILÉS */
 function drawAtmosphere(rc,th){
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0,idx=getLmIndex(rc.session,th);
  ctx.save();
  fr(ctx,"rgba(24,14,66,0.14)",0,0,w,h);
  drawGlow(ctx,w*0.5,h*0.08,w*0.52,P_VIO,0.11+0.04*osc(t,1.0,0));
  drawGlow(ctx,w*0.20,h*0.84,w*0.40,P_CYAN,0.06+0.03*osc(t,1.2,1.1));
  for(let bi=0;bi<3;bi++){
   const x0=((((bi*176+Math.sin(t*0.22+bi*2.1)*24)-cx*0.14)%(w+160)+w+160)%(w+160))-80,rw=44+bi*14,ba=0.09*(0.7+0.3*osc(t,0.82+bi*0.2,bi*1.3));
   const g=ctx.createLinearGradient(x0,0,x0+68,h*0.88);
   g.addColorStop(0,`rgba(196,181,253,${ba.toFixed(3)})`);g.addColorStop(0.55,`rgba(253,230,138,${(ba*0.36).toFixed(3)})`);g.addColorStop(1,"rgba(196,181,253,0)");
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x0+rw,0);ctx.lineTo(x0+rw+84,h);ctx.lineTo(x0+64,h);ctx.closePath();ctx.fill();
  }
  if(idx&&idx.lights.length)for(let i=0;i<idx.lights.length;i++){
   const L=idx.lights[i],lx=L.x*T+16-cx,ly=L.y*T+12-cy;
   if(lx>=-L.rad*1.5&&lx<=w+L.rad*1.5&&ly>=-L.rad*1.5&&ly<=h+L.rad*1.5)drawGlow(ctx,lx,ly,L.rad,L.rgb,L.a*(0.78+0.22*osc(t,L.spd,L.ph)));
  }
  for(let i=0;i<24;i++){
   const sd=(i*1597334677)>>>0,tw=osc(t,1.15+(i%5)*0.30,sd&63);if(tw<0.28)continue;
   const x=(((sd%w)+t*(i&1?3.0:-2.3)-cx*0.25)%w+w)%w,y=((((sd>>>10)%h)+t*(-4.2-(i%3)*1.6)-cy*0.25)%h+h)%h;
   const col=i%3===0?`rgba(186,230,253,${Math.min(0.76,(tw-0.28)*0.90).toFixed(2)})`:`rgba(216,198,255,${Math.min(0.78,(tw-0.28)*0.92).toFixed(2)})`;
   if(i%6===0&&tw>0.70)star4(ctx,x,y,2.2,col);else fr(ctx,col,x,y,i%4===0?2:1.4,i%4===0?2:1.4);
  }
  for(let si=0;si<6;si++){
   const sd=(si*9301+49297)>>>0,tw=osc(t,1.6+(si%3)*0.5,sd&31);if(tw<0.55)continue;
   const sxp=(((sd%w)-cx*0.35)%w+w)%w,syp=((((sd>>>8)%h)-cy*0.35)%h+h)%h;
   star4(ctx,sxp,syp,2.4+(tw-0.55)*4.0,`rgba(${si&1?"216,198,255":"254,240,138"},${((tw-0.5)*1.20).toFixed(2)})`);
  }
  for(let i=0;i<4;i++){
   const sd=(i*2654435761)>>>0,bx=(((sd%w)+t*(i&1?6.8:-5.4)+Math.sin(t*1.3+i*1.8)*14-cx*0.44)%w+w)%w;
   const by=((((sd>>>9)%h)+Math.sin(t*1.8+i*2.2)*12+Math.cos(t*0.7+i)*8-cy*0.44)%h+h)%h;
   const fl=Math.abs(Math.sin(t*8.6+i*2.1)),gold=(i===0),ww=1.4+fl*2.4;
   drawGlow(ctx,bx,by,9,gold?P_GOLD:P_VIO,0.22+0.10*fl);ctx.fillStyle=gold?"#fde68a":"#c4b5fd";
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.5,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.5,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fff",bx-0.6,by-0.8,1.2,1.6);
  }
  ctx.restore();
 }

 const api={VERSION:"V8.0-v83z4",replaceAtmosphere:true,drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawAtmosphere};
 SA.registerZone("sanctuaire_voutes",api);
 WE.SANCTUAIRE_VOUTES=api;
})();
