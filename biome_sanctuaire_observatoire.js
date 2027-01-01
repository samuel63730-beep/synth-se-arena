/* BIOME 8 — SANCTUAIRE ASTRAL : Z10 OBSERVATOIRE CÉLESTE (v81c — 2/6)
   Intérieur 22×22 en 100 % vraies tuiles s8.* (fdr_interior / fd_castle / fd_dreams / fd_animated_dream)
   + Oracle Aeliana (scholar) & Gardien Lyros (tower_guard) en vrais sprites RPG char.*.
   Zéro effet extérieur (ni rayons de ciel, ni papillons, ni poussières d'étoiles extérieures). */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers,SA=WE.SANCTUAIRE_ASTRAL;
 if(!RH||!SA)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const T_WALL=WE.T_WALL!==undefined?WE.T_WALL:2,T_PASSAGE=WE.T_PASSAGE!==undefined?WE.T_PASSAGE:9;
 const {spr,sprClean,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,osc}=RH;
 const {fr,el,star4,inBox,sprT,drawChevron}=SA;

 const P=Object.freeze({
  voidCol:"#0b1228",slate:"#162348",gold:"#f5d378",goldHi:"#fff4cc",goldRgb:"253,224,71",cyanRgb:"125,211,252"
 });
 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const K_CF_S=seq("cf_s_",4),K_STAR_V=seq("star_v_",4),K_OBS_B=seq("obs_blue_",3);
 const K_WALL_F=seq("fc_s_wall_f",3),K_WALL_B=seq("fc_s_wall_b",3),K_CWIN=seq("fc_s_cwin_",4);
 const K_BNR_SG=seq("banner_sg_",5),K_LNT_WS=seq("lantern_ws_",4),K_LNT_WT=seq("lantern_wt_",4);
 const K_CREST_S=seq("crest_s_",5),K_ORB_RB=seq("orb_rb_",4),K_PAD_V=seq("pad_v_",4),K_PAD_R=seq("pad_r_",4);
 const K_EORB=seq("ether_orb_",4),K_ESWIRL=seq("ether_swirl_",4);

 const inBoxList=(ls,c,r)=>{if(!Array.isArray(ls))return false;for(let i=0;i<ls.length;i++)if(inBox(ls[i],c,r,0))return true;return false;};
 const hasCarpet=(lm,c,r)=>Boolean((lm&&inBoxList(lm.carpets,c,r))||(r===20&&(c===10||c===11)));

 /* 1. SOLS & TAPIS ROYAL 9-SLICE EN VRAIES TUILES */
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
  else if(r>=14&&r<=16&&(c===10||c===11))k="s8.rug_blue_c";
  sprT(ctx,k,sx,sy,"#183570");
  fr(ctx,"rgba(16,38,96,0.34)",sx,sy,T,T);
  if(!n){fr(ctx,P.gold,sx,sy,T,2);fr(ctx,P.goldHi,sx,sy,T,1);}
  if(!sv){fr(ctx,P.gold,sx,sy+T-2,T,2);fr(ctx,P.goldHi,sx,sy+T-2,T,1);}
  if(!w){fr(ctx,P.gold,sx,sy,2,T);fr(ctx,P.goldHi,sx,sy,1,T);}
  if(!e){fr(ctx,P.gold,sx+T-2,sy,2,T);fr(ctx,P.goldHi,sx+T-2,sy,1,T);}
 }

 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  if(tile===T_WALL)return false;
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,sp=lm&&lm.astralSphere;
  const rm=(lm&&lm.room)||{x0:2,y0:3,x1:19,y1:19},h=tileHash(r,c,1013);
  void nb;void th;
  if(!inBox(rm,c,r,0)){
   if(r===20&&(c===10||c===11)){
    sprT(ctx,"s8.marble_v_c",sx,sy,"#18264e");
    fr(ctx,"rgba(14,24,58,0.34)",sx,sy,T,T);
    fr(ctx,P.gold,sx,sy,T,2);
    sprClean(ctx,c===10?"s8.rug_blue_l":"s8.rug_blue_r",sx,sy,T,T);
    fr(ctx,"rgba(16,38,96,0.32)",sx,sy,T,T);
   }else{
    fr(ctx,P.voidCol,sx,sy,T,T);
   }
   return true;
  }
  const dist=sp?Math.hypot(c-(sp.x+0.5),r-(sp.y+0.5)):99;
  if(sp&&dist<3.5){
   sprT(ctx,(h%5===0)?K_STAR_V[h&3]:"s8.marble_v_c",sx,sy,"#16244c");
   fr(ctx,"rgba(12,22,56,0.30)",sx,sy,T,T);
   if(dist>2.45&&dist<3.05){
    fr(ctx,`rgba(245,211,120,${(0.24+0.08*osc(t,1.8,dist)).toFixed(2)})`,sx,sy,T,T);
    fr(ctx,"rgba(255,244,204,0.22)",sx,sy,T,1);
   }
  }else if(r<=5||c<=3||c>=18){
   sprT(ctx,((r+c)&1)?K_CF_S[h&3]:"s8.marble_r_c",sx,sy,"#142044");
   fr(ctx,"rgba(10,18,48,0.38)",sx,sy,T,T);
   if(r===5&&c>=4&&c<=17)fr(ctx,"rgba(245,211,120,0.52)",sx,sy+T-2,T,2);
   if(c===3&&r>=5&&r<=19)fr(ctx,"rgba(245,211,120,0.52)",sx+T-2,sy,2,T);
   if(c===18&&r>=5&&r<=19)fr(ctx,"rgba(245,211,120,0.52)",sx,sy,2,T);
  }else{
   sprT(ctx,(h%9===0)?K_STAR_V[h&3]:(h%3===0?K_CF_S[h&3]:K_OBS_B[h%3]),sx,sy,P.slate);
   fr(ctx,"rgba(14,24,58,0.48)",sx,sy,T,T);
   if(h%17===0)star4(ctx,sx+16,sy+16,1.6,"rgba(245,211,120,0.38)");
  }
  // Faisceaux lumineux doux sous les 4 vitraux Nord (strictement intérieurs)
  if((c===7||c===10||c===11||c===14)&&(r===3||r===4)){
   fr(ctx,r===3?"rgba(125,211,252,0.14)":"rgba(255,232,168,0.06)",sx+3,sy,T-6,T);
  }
  // Tapis royal continu 9-slice en vraies tuiles
  if(hasCarpet(lm,c,r))drawRugTile(ctx,sx,sy,r,c,lm);
  // Ombres de contact au pied des murs périphériques
  if(r===rm.y0)fr(ctx,"rgba(6,10,28,0.34)",sx,sy,T,5);
  if(c===rm.x0)fr(ctx,"rgba(6,10,28,0.20)",sx,sy,4,T);
  if(c===rm.x1)fr(ctx,"rgba(6,10,28,0.20)",sx+T-4,sy,4,T);
  return true;
 }

 /* 2. MURS PÉRIPHÉRIQUES EN VRAIES TUILES */
 function drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
  const rm=s&&s.landmarks&&s.landmarks.room;
  const x0=rm?rm.x0:2,y0=rm?rm.y0:3,x1=rm?rm.x1:19,y1=rm?rm.y1:19;
  const h=tileHash(r,c,1031),f4=Math.floor((t||0)*4.2+c+r)&3,f5=Math.floor((t||0)*2.4+c)%5;
  void th;
  if(r<y0-1){
   fr(ctx,"#0c1430",sx,sy,T,T);
   if(r===1&&c>=x0-1&&c<=x1+1){fr(ctx,P.gold,sx,sy+T-3,T,2);fr(ctx,P.goldHi,sx,sy+T-3,T,1);}
   else if((c+r)%5===0)star4(ctx,sx+16,sy+14,1.4,"rgba(182,216,255,0.24)");
   return true;
  }
  const isNorthFace=!sW&&r===y0-1&&c>=x0-1&&c<=x1+1;
  const isSideL=!eW&&c===x0-1&&r>=y0-1&&r<=y1+1;
  const isSideR=!wW&&c===x1+1&&r>=y0-1&&r<=y1+1;
  const isSouthWall=r===y1+1&&c>=x0-1&&c<=x1+1;
  if(isNorthFace){
   sprT(ctx,K_WALL_F[c%3],sx,sy,P.slate);
   spr(ctx,K_WALL_B[c%3],sx,sy+16,T,16);
   fr(ctx,"rgba(12,20,50,0.34)",sx,sy,T,T);
   fr(ctx,P.gold,sx,sy,T,2);fr(ctx,P.goldHi,sx,sy+1,T,1);
   fr(ctx,P.gold,sx,sy+T-3,T,2);fr(ctx,"#0b1228",sx,sy+T-1,T,1);
   if(c===7||c===10||c===11||c===14){
    if(!sprClean(ctx,"s8.win_r1",sx+5,sy+2,22,26))sprClean(ctx,K_CWIN[h&3],sx+6,sy+3,20,24);
    if(c===10||c===11)sprClean(ctx,"s8.rose_win",sx+8,sy+5,16,16);
    star4(ctx,sx+16,sy+12,2.2+osc(t,2.1,c)*0.8,"#fffbe0");
   }else if(c===9||c===12){
    sprClean(ctx,K_BNR_SG[f5],sx+7,sy+2,18,28);
   }else if(c===6||c===15){
    sprClean(ctx,K_LNT_WS[f4],sx+8,sy+8,16,16);
    drawGlow(ctx,sx+16,sy+16,18,"255,214,124",0.22+0.07*osc(t,4.5,c));
   }else if(c===4||c===17){
    sprClean(ctx,K_CREST_S[(c+r)%5],sx+8,sy+8,16,16);
   }
   return true;
  }
  if(isSideL||isSideR){
   sprT(ctx,"s8.fc_s_roof_c",sx,sy,P.slate);
   spr(ctx,K_WALL_F[r%3],isSideL?sx+T-10:sx,sy,10,T);
   fr(ctx,"rgba(10,18,46,0.40)",sx,sy,T,T);
   fr(ctx,P.gold,isSideL?sx+T-3:sx+1,sy,2,T);
   if(r===7||r===13){
    sprClean(ctx,K_LNT_WT[f4],isSideL?sx+T-14:sx-2,sy+8,16,16);
   }else if(r===10){
    sprClean(ctx,K_CWIN[0],isSideL?sx+T-15:sx+1,sy+4,14,24);
   }
   return true;
  }
  if(isSouthWall){
   sprT(ctx,K_WALL_B[c%3],sx,sy,P.slate);
   fr(ctx,"rgba(12,20,50,0.42)",sx,sy,T,T);
   fr(ctx,P.gold,sx,sy,T,2);fr(ctx,P.goldHi,sx,sy+1,T,1);
   if(c===9||c===12){fr(ctx,P.gold,c===9?sx+T-4:sx,sy,4,T);fr(ctx,P.goldHi,c===9?sx+T-3:sx+1,sy,1,T);}
   return true;
  }
  fr(ctx,P.voidCol,sx,sy,T,T);
  if(!nW)fr(ctx,P.gold,sx,sy,T,2);
  if(!wW)fr(ctx,P.gold,sx,sy,2,T);
  if(!eW)fr(ctx,P.gold,sx+T-2,sy,2,T);
  return true;
 }

 /* 3. MOBILIER, ASTROLABE & PNJ (VRAIES TUILES + VRAIS SPRITES RPG) */
 function drawBookshelf(ctx,sx,sy,bs,c,r,t){
  const horiz=bs.x1>bs.x0,f4=Math.floor((t||0)*3.5+c+r)&3;
  drawShadow(ctx,sx+16,sy+26,15,4.8,0.38);
  if(horiz){
   const k=c===bs.x0?"s8.obs_shelf_1":c===bs.x1?"s8.obs_shelf_2":"s8.obs_cab_w";
   sprClean(ctx,k,sx,sy-12,T,40);
   fr(ctx,"rgba(14,24,58,0.22)",sx,sy-12,T,40);
   fr(ctx,P.gold,sx,sy-12,T,2);
   if(c>bs.x0&&c<bs.x1){
    sprClean(ctx,K_ORB_RB[f4],sx+9,sy-20,14,14);
    drawGlow(ctx,sx+16,sy-13,14,P.cyanRgb,0.22+0.08*osc(t,2.6,c));
   }
  }else{
   const k=r===bs.y0?"s8.obs_shelf_1":r===bs.y1?"s8.obs_shelf_2":"s8.obs_shelf_1";
   sprClean(ctx,k,sx+2,sy-8,28,36);
   fr(ctx,"rgba(14,24,58,0.24)",sx+2,sy-8,28,36);
   if(r===bs.y0)fr(ctx,P.gold,sx+2,sy-8,28,2);
   if(r>bs.y0&&r<bs.y1){
    sprClean(ctx,K_LNT_WS[f4],sx+8,sy-10,16,16);
    drawGlow(ctx,sx+16,sy-2,16,"255,214,124",0.20+0.07*osc(t,4.2,r));
   }
  }
 }

 function drawTable(ctx,sx,sy,tb,c,t){
  const f4=Math.floor((t||0)*4+c)&3;
  if(tb.style==="lectern"){
   drawShadow(ctx,sx+16,sy+26,11,4.5,0.36);
   sprClean(ctx,"s8.d_lectern_w",sx+4,sy-12,24,40);
   sprClean(ctx,"s8.obs_chart_0",sx+8,sy-4,16,16);
   drawGlow(ctx,sx+16,sy+4,16,P.cyanRgb,0.22+0.08*osc(t,2.2,c));
   return;
  }
  if(c!==tb.x0)return;
  const tw=(tb.x1-tb.x0+1)*T;
  drawShadow(ctx,sx+tw*0.5,sy+26,tw*0.46,5.5,0.38);
  sprClean(ctx,"s8.obs_stool_0",sx+6,sy+14,20,20);
  sprClean(ctx,"s8.d_altar_v_0",sx,sy-4,T,T);
  sprClean(ctx,"s8.d_desk_v",sx+T,sy-4,T,T);
  fr(ctx,"rgba(12,20,52,0.18)",sx,sy-4,tw,T);
  sprClean(ctx,"s8.obs_chart_0",sx+8,sy-2,18,18);
  sprClean(ctx,"s8.obs_chart_1",sx+T+6,sy-2,18,18);
  sprClean(ctx,K_LNT_WT[f4],sx+tw-16,sy-10,14,14);
  drawGlow(ctx,sx+tw-9,sy-3,15,"255,214,124",0.22+0.07*osc(t,4.8,tb.x0));
 }

 function drawAstralSphere(ctx,sx,sy,sp,r,c,t){
  if(!sp||r!==sp.y1||c!==sp.x1)return;
  const cx=sx,cy=sy,f4=Math.floor((t||0)*3.2)&3,p=osc(t,2.0,0.3);
  drawShadow(ctx,cx,cy+14,32,16,0.44);
  drawRuneCircle(ctx,cx,cy+4,44,P.cyanRgb,P.goldRgb,t,0.4);
  sprClean(ctx,K_PAD_V[f4],cx-26,cy-18,52,44);
  sprClean(ctx,"s8.d_altar_v_0",cx-22,cy-12,44,36);
  sprClean(ctx,K_ESWIRL[f4],cx-28,cy-36,56,40);
  sprClean(ctx,K_EORB[f4],cx-26,cy-42,52,52);
  drawGlow(ctx,cx,cy-16,42+p*6,P.cyanRgb,0.28+0.10*p);
 }

 const OBS_DECAL={
  pillars:a=>SA.drawAstralPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  braziers:a=>SA.drawAstralBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"warm"}),a.th),
  lanterns:a=>SA.drawAstralLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  banners:a=>SA.drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,Object.assign({},a.it,{style:"gold"}),a.th),
  props:a=>SA.drawAstralProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th)
 };

 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th);
  void tile;
  if(lm){
   if(Array.isArray(lm.bookshelves))for(let i=0;i<lm.bookshelves.length;i++)if(inBox(lm.bookshelves[i],c,r,0))drawBookshelf(ctx,sx,sy,lm.bookshelves[i],c,r,t);
   if(Array.isArray(lm.tables))for(let i=0;i<lm.tables.length;i++)if(inBox(lm.tables[i],c,r,0))drawTable(ctx,sx,sy,lm.tables[i],c,t);
   if(lm.astralSphere)drawAstralSphere(ctx,sx,sy,lm.astralSphere,r,c,t);
   if(Array.isArray(lm.npcSpots))for(let i=0;i<lm.npcSpots.length;i++)if(lm.npcSpots[i].x===c&&lm.npcSpots[i].y===r)SA.drawAstralNpc(ctx,sx,sy,lm.npcSpots[i],t);
  }
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=OBS_DECAL[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,th});}
  return true;
 }

 /* 4. RELIEF DE SORTIE SUD & AMBIANCE STRICTEMENT INTÉRIEURE */
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  void rc;void th;void ex;
  if(tile!==T_PASSAGE)return false;
  if(r!==20||(c!==10&&c!==11))return false;
  const t=(rc&&rc.t)||0,p=osc(t,2.8,c*0.4),f4=Math.floor(t*3.2+c)&3;
  sprClean(ctx,K_PAD_R[f4],sx,sy+12,T,20);
  fr(ctx,"rgba(24,20,56,0.28)",sx,sy+12,T,20);
  fr(ctx,P.gold,sx,sy+12,T,2);fr(ctx,P.goldHi,sx,sy+12,T,1);
  drawChevron(ctx,sx,sy+4,"S",t,"255,246,198",c*0.3);
  drawGlow(ctx,sx+16,sy+16,24,P.goldRgb,0.20+0.08*p);
  return true;
 }

 const drawWallCanopy=()=>true;

 function drawAtmosphere(rc,th){
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,s=rc.session,t=rc.t||0,cx=rc.camX||0,cy=rc.camY||0;
  const w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352;
  const lm=s&&s.landmarks,sp=lm&&lm.astralSphere,idx=getLmIndex(s,th);
  ctx.save();
  fr(ctx,"rgba(18,24,58,0.06)",0,0,w,h);
  if(sp){
   const ax=(sp.x0+sp.x1+1)*0.5*T-cx,ay=(sp.y0+sp.y1+1)*0.5*T-cy-14,p=osc(t,2.0,0.4);
   ctx.save();ctx.translate(ax,ay);
   [[30,10,0.25,0.85,"#ffe488"],[25,8.5,-0.58,-0.68,"#9ce2ff"],[34,6.5,0.04,0.45,"#fff4cc"]].forEach(([rx,ry,tilt,spd,col],i)=>{
    const rot=tilt+Math.sin(t*0.25+i)*0.08;
    ctx.strokeStyle=i===1?"rgba(156,220,255,0.72)":"rgba(240,204,108,0.82)";
    ctx.lineWidth=i===0?1.8:1.3;
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,rot,0,6.2832);ctx.stroke();
    const a=t*spd+i*2.1,px=Math.cos(a)*rx,py=Math.sin(a)*ry;
    el(ctx,col,px*Math.cos(rot)-py*Math.sin(rot),px*Math.sin(rot)+py*Math.cos(rot),2.6,2.6);
   });
   ctx.restore();
   drawGlow(ctx,ax,ay,58+p*8,"148,214,255",0.20+0.08*p);
   drawGlow(ctx,ax,ay,28,"255,228,142",0.14+0.06*p);
  }
  [7,10,11,14].forEach((vc,i)=>{
   drawGlow(ctx,(vc+0.5)*T-cx,2.5*T-cy,34,i&1?"255,226,142":"138,214,255",0.14+0.06*osc(t,2.1,i));
  });
  if(idx&&idx.lights.length)for(let i=0;i<idx.lights.length;i++){
   const L=idx.lights[i],lx=L.x*T+16-cx,ly=L.y*T+12-cy;
   if(lx>=-L.rad*1.5&&lx<=w+L.rad*1.5&&ly>=-L.rad*1.5&&ly<=h+L.rad*1.5)drawGlow(ctx,lx,ly,L.rad,L.rgb,L.a*(0.78+0.22*osc(t,L.spd,L.ph)));
  }
  ctx.restore();
 }

 const api={VERSION:"V8.0-v81c",replaceAtmosphere:true,drawGroundTile,drawGroundDecal,drawReliefTile,drawWallTile,drawWallCanopy,drawAtmosphere};
 SA.registerZone("sanctuaire_observatoire",api);
 WE.SANCTUAIRE_OBSERVATOIRE=api;
})();
