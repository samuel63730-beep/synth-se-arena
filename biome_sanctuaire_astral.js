/* BIOME 8 — SANCTUAIRE ASTRAL : SOCLE VRAIES TUILES & Z0/Z1 (v81b — 1/6)
   Z0 Parvis de l'Aube & Z1 Allée des Colonnes en 100 % vraies tuiles s8.* / village.*
   + Temple de l'Observatoire ext., Fontaine Céleste & Héraut Caelum (npc_tower). */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{}),RH=WE._sanctuaireRenderHelpers;
 if(!RH)return;
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32;
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const {spr,sprClean,ready,tileHash,drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isWall,isPath,isWalk,osc}=RH;

 const P=Object.freeze({
  night:"#0b1430",slate:"#1b2b52",teal:"#15364a",path:"#2d4978",pathGold:"#3f3b68",
  cyan:"#7dd3fc",cyanRgb:"125,211,252",gold:"#f5d378",goldRgb:"253,224,71",violetRgb:"196,181,253"
 });
 const SANCT_CHAR_IDS=Object.freeze({herald:"npc_tower",oracle:"scholar",guardian:"tower_guard"});
 const ASTRAL_ZONES=Object.create(null),CUSTOM=Object.create(null);
 ASTRAL_ZONES.sanctuaire_parvis=true;ASTRAL_ZONES.sanctuaire_colonnes=true;
 const handles=th=>Boolean(th&&ASTRAL_ZONES[th]);
 const registerZone=(id,h)=>{if(!id)return;ASTRAL_ZONES[id]=true;if(h)CUSTOM[id]=h;};

 const fr=(ctx,col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
 const el=(ctx,col,cx,cy,rx,ry)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(Math.round(cx),Math.round(cy),Math.max(0.5,rx),Math.max(0.5,ry),0,0,6.2832);ctx.fill();};
 const star4=(ctx,cx,cy,r,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(cx-r),Math.round(cy-0.6),Math.round(r*2),1.4);ctx.fillRect(Math.round(cx-0.6),Math.round(cy-r),1.4,Math.round(r*2));};
 const seq=(p,n)=>Array.from({length:n},(_,i)=>"s8."+p+i);
 const inBox=(b,c,r,pad)=>Boolean(b&&c>=b.x0-(pad||0)&&c<=b.x1+(pad||0)&&r>=b.y0-(pad||0)&&r<=b.y1+(pad||0));
 const boxAt=(ls,r,c)=>{if(!Array.isArray(ls))return null;for(let i=0;i<ls.length;i++)if(inBox(ls[i],c,r,0))return ls[i];return null;};
 const sprT=(ctx,k,x,y,fb)=>{if(!spr(ctx,k,x,y,T,T))fr(ctx,fb,x,y,T,T);};
 const isPathTile=t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE;
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;

 const K_CF_S=seq("cf_s_",4),K_CF_W=seq("cf_w_",4),K_STAR_V=seq("star_v_",4),K_STAR_R=seq("star_r_",4);
 const K_WALL_F=seq("fc_s_wall_f",3),K_WALL_B=seq("fc_s_wall_b",3),K_CWIN=seq("fc_s_cwin_",4);
 const K_CREST_S=seq("crest_s_",5),K_CREST_W=seq("crest_w_",5),K_NICHE_V=seq("niche_v_",3);
 const K_DOJO_T=["village.sanc_tree_a","village.sanc_tree_b"],K_DOJO_BRZ=["village.sanc_brazier_0","village.sanc_brazier_1"];
 const K_BT_BLUE=seq("bt_blue_",5),K_WT_BLUE=seq("wt_blue_",3),K_WT_AMB=seq("wt_amb_",3),K_BT_PURP=seq("bt_purp_",5);
 const K_STELE_V=seq("d_stele_v_",3),K_STELE_W=seq("d_stele_w_",3);
 const K_CRYST=seq("cryst_",8),K_CBRAZ_S=seq("cbraz_s_",8),K_CBRAZ_W=seq("cbraz_w_",8);
 const K_FLW_B=["s8.flw_b_2","s8.flw_b_3","s8.flw_b_4","s8.flw_b_5"],K_FLW_P=["s8.flw_p_2","s8.flw_p_3","s8.flw_p_4","s8.flw_p_5"];
 const K_BMUSH_S=seq("bmush_s_",4),K_SIGN=seq("sign_",3);
 const K_BNR_SG=seq("banner_sg_",5),K_BNR_SR=seq("banner_sr_",5),K_BNR_WG=seq("banner_wg_",5),K_BNR_WR=seq("banner_wr_",5);
 const p9Key=(pre,n,sv,w,e)=>pre+(!n&&!w?"tl":!n&&!e?"tr":!sv&&!w?"bl":!sv&&!e?"br":!n?"t":!sv?"b":!w?"l":!e?"r":"c");

 const _clean=Object.create(null);
 function drawTall(ctx,key,x,y,w,h,sx,sy,sw,sh){
  const a=(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
  if(!a||!a.isReady||!a.isReady(key))return false;
  if(typeof document==="undefined")return spr(ctx,key,x,y,w,h);
  let e=_clean[key];
  if(!e){const c=document.createElement("canvas");c.width=sw+2;c.height=sh+2;const o=c.getContext("2d");if(o){o.imageSmoothingEnabled=false;a.drawTile(o,key,1,1,sw,sh);e=_clean[key]=c;}}
  if(!e)return spr(ctx,key,x,y,w,h);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(e,1+(sx||0),1+(sy||0),sw,sh,Math.round(x),Math.round(y),Math.round(w),Math.round(h));return true;
 }
 function astralBorderExit(s,r,c){
  if(!s||!s.grid||!Array.isArray(s.passages)||s.themeHint==="sanctuaire_observatoire")return null;
  const rows=s.grid.length,cols=s.grid[0].length,lm=s.landmarks||{},ves=lm.vaultEntries,sg=lm.solarGate;
  for(let i=0;i<s.passages.length;i++){
   const p=s.passages[i],k=p.kind;
   if(k==="vault_entry"||k==="vault_exit"||k==="door_in"||k==="door_exit"||k==="astral_portal")continue;
   if(ves&&ves.some(ve=>(ve.dir==="W"||ve.dir==="E")?(p.x===ve.x&&Math.abs(p.y-ve.y)<=1):(p.y===ve.y&&Math.abs(p.x-ve.x)<=1)))continue;
   if(k==="boss_gate"&&p.y<=2)continue;
   if(sg&&p.y===sg.y&&p.x>=sg.x0&&p.x<=sg.x1)continue;
   if(p.y<=2&&r<p.y&&c===p.x)return{p,dir:"N"};
   if(p.y>=rows-3&&r>p.y&&c===p.x)return{p,dir:"S"};
   if(p.x<=2&&c<p.x&&r===p.y)return{p,dir:"W"};
   if(p.x>=cols-3&&c>p.x&&r===p.y)return{p,dir:"E"};
  }
  return null;
 }
 function drawExitEdgeFade(ctx,sx,sy,dir){
  const g=dir==="N"?ctx.createLinearGradient(sx,sy,sx,sy+16):dir==="S"?ctx.createLinearGradient(sx,sy+T,sx,sy+T-16):dir==="W"?ctx.createLinearGradient(sx,sy,sx+16,sy):ctx.createLinearGradient(sx+T,sy,sx+T-16,sy);
  g.addColorStop(0,"rgba(18,26,58,0.42)");g.addColorStop(1,"rgba(18,26,58,0)");ctx.fillStyle=g;
  if(dir==="N")ctx.fillRect(sx,sy,T,16);else if(dir==="S")ctx.fillRect(sx,sy+T-16,T,16);else if(dir==="W")ctx.fillRect(sx,sy,16,T);else ctx.fillRect(sx+T-16,sy,16,T);
 }
 const aWall=(s,r,c)=>isWall(s,r,c)&&!astralBorderExit(s,r,c);

 /* 1. SOLS EN VRAIES TUILES */
 function isParvisTerrace(r,c){return r>=14&&r<=24&&c>=14&&c<=26;}
 function isColGarden(r,c){
  return(r>=10&&r<=14&&c>=25&&c<=28)||(r>=25&&r<=27&&c>=24&&c<=28)||
   (r>=7&&r<=11&&c>=27&&c<=29)||(r>=30&&r<=34&&c>=27&&c<=29)||
   (r>=22&&r<=24&&c>=11&&c<=13)||(r>=31&&r<=33&&c>=15&&c<=17)||
   (r>=30&&r<=32&&c>=24&&c<=26)||(r>=10&&r<=12&&c>=32&&c<=34)||(r>=29&&r<=31&&c>=32&&c<=34);
 }
 function isColFountainPlaza(r,c){return r>=16&&r<=24&&c>=16&&c<=24;}
 function isColPortalDais(r,c){return r>=18&&r<=22&&c>=4&&c<=8;}
 function drawAstralFloor(ctx,sx,sy,r,c,th,s,t){
  const h=tileHash(r,c,811),wv=Math.sin(r*0.26+c*0.22)+Math.cos(r*0.19-c*0.29);
  if(th==="sanctuaire_parvis"){
   if(isParvisTerrace(r,c)){
    const nT=isParvisTerrace(r-1,c),sT=isParvisTerrace(r+1,c),wT=isParvisTerrace(r,c-1),eT=isParvisTerrace(r,c+1);
    const onEdge=!nT||!sT||!wT||!eT;
    if(onEdge){
     sprT(ctx,p9Key("s8.cfloor_s_",nT,sT,wT,eT),sx,sy,P.slate);
    }else if((r===15||r===23)&&(c===15||c===25)){
     sprT(ctx,K_CREST_S[0],sx,sy,P.slate);
    }else if((r===19&&c===20)||((r===16||r===22)&&(c===17||c===23))){
     sprT(ctx,K_CF_S[2],sx,sy,P.slate);
    }else{
     sprT(ctx,h%11===0?K_CF_S[1]:K_CF_S[0],sx,sy,P.slate);
    }
    fr(ctx,"rgba(14,26,64,0.28)",sx,sy,T,T);
    if(!nT){fr(ctx,"rgba(125,211,252,0.42)",sx,sy,T,2);}
    if(!sT){fr(ctx,"rgba(12,20,52,0.42)",sx,sy+T-2,T,2);}
    if(!wT){fr(ctx,"rgba(125,211,252,0.34)",sx,sy,2,T);}
    if(!eT){fr(ctx,"rgba(12,20,52,0.34)",sx+T-2,sy,2,T);}
   }else{
    sprT(ctx,"s8.egb_teal_c",sx,sy,P.teal);
    fr(ctx,"rgba(8,26,56,0.36)",sx,sy,T,T);
    const aTint=Math.max(0,Math.min(0.16,(wv+1.2)*0.055));
    if(aTint>0.02)fr(ctx,`rgba(28,88,128,${aTint.toFixed(3)})`,sx,sy,T,T);
    else if(wv<-0.8)fr(ctx,"rgba(8,20,48,0.12)",sx,sy,T,T);
    if(h%10===0){ctx.save();ctx.globalAlpha=0.58;spr(ctx,"s8.egb_leaf_t",sx+4,sy+4,24,24);ctx.restore();}
   }
   if(h%29===0){const tw=osc(t,1.9+(h%3)*0.3,r+c*2);if(tw>0.42)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.6+tw,`rgba(186,238,255,${(0.24+0.32*tw).toFixed(2)})`);}
   return true;
  }
  const ob=s&&s.landmarks&&s.landmarks.observatoryBuilding;
  const gold=ob&&c>=ob.x0-1&&c<=ob.x1+1&&r>=ob.y0&&r<=(ob.parvisY1||ob.y1+4);
  if(th==="sanctuaire_colonnes"){
   const obsFootprint=ob&&c>=ob.x0&&c<=ob.x1&&r>=ob.y0&&r<=(ob.parvisY1||ob.y1+4);
   if(obsFootprint){
    sprT(ctx,K_CF_S[0],sx,sy,P.slate);
    fr(ctx,"rgba(18,30,68,0.22)",sx,sy,T,T);
    if(r===ob.y0)fr(ctx,"rgba(253,224,71,0.34)",sx,sy,T,2);
   }else if(isColGarden(r,c)){
    const nG=isColGarden(r-1,c),sG=isColGarden(r+1,c),wG=isColGarden(r,c-1),eG=isColGarden(r,c+1);
    sprT(ctx,"s8.egb_teal_c",sx,sy,P.teal);
    fr(ctx,"rgba(8,26,56,0.34)",sx,sy,T,T);
    if(h%9===0){ctx.save();ctx.globalAlpha=0.52;spr(ctx,"s8.egb_leaf_t",sx+4,sy+4,24,24);ctx.restore();}
    if(!nG){fr(ctx,"rgba(186,214,242,0.58)",sx,sy,T,2);fr(ctx,"rgba(12,24,52,0.45)",sx,sy+2,T,1);}
    if(!sG){fr(ctx,"rgba(12,24,52,0.52)",sx,sy+T-2,T,2);fr(ctx,"rgba(125,211,252,0.35)",sx,sy+T-3,T,1);}
    if(!wG){fr(ctx,"rgba(186,214,242,0.52)",sx,sy,2,T);fr(ctx,"rgba(12,24,52,0.38)",sx+2,sy,1,T);}
    if(!eG){fr(ctx,"rgba(12,24,52,0.48)",sx+T-2,sy,2,T);fr(ctx,"rgba(125,211,252,0.28)",sx+T-3,sy,1,T);}
   }else if(isColPortalDais(r,c)){
    const nD=isColPortalDais(r-1,c),sD=isColPortalDais(r+1,c),wD=isColPortalDais(r,c-1),eD=isColPortalDais(r,c+1);
    sprT(ctx,K_STAR_V[0],sx,sy,"#1c1b42");
    fr(ctx,"rgba(18,16,56,0.22)",sx,sy,T,T);
    if(!nD){fr(ctx,"rgba(125,211,252,0.68)",sx,sy,T,2);fr(ctx,"rgba(253,224,71,0.36)",sx,sy+2,T,1);}
    if(!sD){fr(ctx,"rgba(125,211,252,0.56)",sx,sy+T-2,T,2);fr(ctx,"rgba(253,224,71,0.28)",sx,sy+T-3,T,1);}
    if(!wD){fr(ctx,"rgba(125,211,252,0.62)",sx,sy,2,T);fr(ctx,"rgba(253,224,71,0.30)",sx+2,sy,1,T);}
    if(!eD){fr(ctx,"rgba(125,211,252,0.62)",sx+T-2,sy,2,T);fr(ctx,"rgba(253,224,71,0.30)",sx+T-3,sy,1,T);}
   }else if(isColFountainPlaza(r,c)){
    const nP=isColFountainPlaza(r-1,c),sP=isColFountainPlaza(r+1,c),wP=isColFountainPlaza(r,c-1),eP=isColFountainPlaza(r,c+1);
    if(!nP||!sP||!wP||!eP)sprT(ctx,p9Key("s8.cfloor_s_",nP,sP,wP,eP),sx,sy,P.slate);
    else if((r===17||r===23)&&(c===17||c===23))sprT(ctx,K_CREST_S[0],sx,sy,P.slate);
    else if((r===18||r===22)&&(c===18||c===22))sprT(ctx,K_CF_S[2],sx,sy,P.slate);
    else sprT(ctx,K_CF_S[0],sx,sy,P.slate);
    fr(ctx,"rgba(16,32,74,0.22)",sx,sy,T,T);
    if(!nP)fr(ctx,"rgba(253,224,71,0.34)",sx,sy,T,1);
    if(!sP)fr(ctx,"rgba(253,224,71,0.26)",sx,sy+T-1,T,1);
    if(!wP)fr(ctx,"rgba(253,224,71,0.30)",sx,sy,1,T);
    if(!eP)fr(ctx,"rgba(253,224,71,0.30)",sx+T-1,sy,1,T);
   }else{
    sprT(ctx,h%17===0?K_CF_S[1]:K_CF_S[0],sx,sy,P.slate);
    fr(ctx,"rgba(14,26,64,0.26)",sx,sy,T,T);
   }
  }else if(gold){
   sprT(ctx,h%9===0?K_CF_W[2]:(h%5===0?K_CF_W[1]:K_CF_W[0]),sx,sy,"#2c2b52");
   fr(ctx,"rgba(20,24,60,0.24)",sx,sy,T,T);fr(ctx,"rgba(253,224,71,0.06)",sx,sy,T,1);
  }else{
   sprT(ctx,h%13===0?K_STAR_V[h&3]:(h%9===0?K_CF_S[2]:(h%6===0?K_CF_S[1]:K_CF_S[0])),sx,sy,P.slate);
   fr(ctx,"rgba(14,26,64,0.28)",sx,sy,T,T);
  }
  if(s&&aWall(s,r-1,c)){fr(ctx,"rgba(6,12,28,0.32)",sx,sy,T,5);fr(ctx,"rgba(6,12,28,0.14)",sx,sy+5,T,4);}
  if(h%27===0){const tw=osc(t,1.8,r*1.1+c*0.7);if(tw>0.46)star4(ctx,sx+9+(h%14),sy+9+((h>>4)%14),1.4+tw,`rgba(${gold?"253,230,138":"186,230,253"},${(0.20+0.26*tw).toFixed(2)})`);}
  return true;
 }

 /* 2. CHEMINS & ESCALIERS (9-slice propres, zéro damier cloud_b/marble_v) */
 function drawAstralStair(ctx,sx,sy,r,c,box,gold,t){
  const colK=box.x0===box.x1?"c":c===box.x0?"l":c===box.x1?"r":"c";
  const rowK=box.y0===box.y1?"":r===box.y0?"t":r===box.y1?"b":"";
  const k="s8.dstair_"+(gold?"w":"v")+"_"+rowK+colK;
  if(!sprT(ctx,k,sx,sy,gold?P.pathGold:P.path)){
   spr(ctx,gold?"s8.stair_w_full":"s8.stair_s_full",sx,sy,T,T);
  }
  fr(ctx,gold?"rgba(253,224,71,0.08)":"rgba(125,211,252,0.10)",sx,sy,T,T);
  if(r===box.y0)fr(ctx,`rgba(${gold?P.goldRgb:P.cyanRgb},${(0.42+0.16*osc(t,2,c)).toFixed(2)})`,sx,sy,T,2);
  if(c===box.x0)fr(ctx,"rgba(10,16,42,0.28)",sx,sy,2,T);
  if(c===box.x1)fr(ctx,"rgba(10,16,42,0.28)",sx+T-2,sy,2,T);
  return true;
 }
 function drawAstralPath(ctx,sx,sy,r,c,nb,th,s,t){
  const lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c),ob=lm&&lm.observatoryBuilding;
  const gold=Boolean(ob&&inBox({x0:ob.parvisX0,y0:ob.parvisY0,x1:ob.parvisX1,y1:ob.parvisY1},c,r,0));
  if(st)return drawAstralStair(ctx,sx,sy,r,c,st,gold,t);
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1),h=tileHash(r,c,211);
  const edge=!n||!sv||!w||!e;
  const isParvis=th==="sanctuaire_parvis",isCol=th==="sanctuaire_colonnes";
  if(gold){
   if(isCol){
    sprT(ctx,edge?p9Key("s8.cfloor_s_",n,sv,w,e):K_CF_S[0],sx,sy,P.path);
    fr(ctx,"rgba(18,32,72,0.22)",sx,sy,T,T);
    // Tapis royal bleu brodé d'or (9-slice exact : bl / b / br au bas !)
    if(c>=11&&c<=13&&r>=12&&r<=15){
     const rk=(r===15?(c===11?"bl":c===13?"br":"b"):(c===11?"l":c===13?"r":"m"));
     spr(ctx,"s8.rug_blue_"+rk,sx,sy,T,T);
    }
   }else{
    sprT(ctx,edge?p9Key("s8.cfloor_w_",n,sv,w,e):K_CF_W[0],sx,sy,P.pathGold);
    fr(ctx,"rgba(22,26,56,0.22)",sx,sy,T,T);
   }
  }else if(isCol&&isColPortalDais(r,c)){
   const nD=isColPortalDais(r-1,c),sD=isColPortalDais(r+1,c),wD=isColPortalDais(r,c-1),eD=isColPortalDais(r,c+1);
   sprT(ctx,K_STAR_V[0],sx,sy,"#1c1b42");
   fr(ctx,"rgba(18,16,56,0.22)",sx,sy,T,T);
   if(!nD){fr(ctx,"rgba(125,211,252,0.68)",sx,sy,T,2);fr(ctx,"rgba(253,224,71,0.36)",sx,sy+2,T,1);}
   if(!sD){fr(ctx,"rgba(125,211,252,0.56)",sx,sy+T-2,T,2);fr(ctx,"rgba(253,224,71,0.28)",sx,sy+T-3,T,1);}
   if(!wD){fr(ctx,"rgba(125,211,252,0.62)",sx,sy,2,T);fr(ctx,"rgba(253,224,71,0.30)",sx+2,sy,1,T);}
   if(!eD){fr(ctx,"rgba(125,211,252,0.62)",sx+T-2,sy,2,T);fr(ctx,"rgba(253,224,71,0.30)",sx+T-3,sy,1,T);}
   return true;
  }else if(isCol&&((c===20&&r>=3&&r<=36)||(r===20&&c>=9&&c<=36))){
   const ax=(c===20&&!(r===20&&c>=9&&c<=36))?r:c;
   sprT(ctx,(ax%4===0)?K_CREST_S[1]:((ax%4===2)?K_CF_S[2]:K_CF_S[0]),sx,sy,P.path);
   fr(ctx,"rgba(14,32,74,0.20)",sx,sy,T,T);
  }else if(isParvis&&((c===20&&r>=4&&r<=34)||(r===20&&c>=24&&c<=36))){
   const ax=(c===20&&!(r===20&&c>=24&&c<=36))?r:c;
   sprT(ctx,(ax%4===0)?K_CREST_S[1]:((ax%4===2)?K_CF_S[2]:K_CF_S[0]),sx,sy,P.path);
   fr(ctx,"rgba(14,32,74,0.20)",sx,sy,T,T);
  }else if(isParvis&&((c===19||c===21)&&r>=4&&r<=34)){
   sprT(ctx,edge?p9Key("s8.cfloor_s_",n,sv,w,e):K_CF_S[0],sx,sy,P.path);
   fr(ctx,"rgba(16,34,76,0.22)",sx,sy,T,T);
  }else{
   sprT(ctx,edge?p9Key("s8.cfloor_s_",n,sv,w,e):(isCol?K_CF_S[0]:(h%13===0?K_CF_S[2]:(h%7===0?K_CF_S[1]:K_CF_S[0]))),sx,sy,P.path);
   fr(ctx,"rgba(16,34,76,0.22)",sx,sy,T,T);
  }
  const trim=gold?"rgba(253,224,71,0.48)":"rgba(125,211,252,0.46)",hi=gold?"rgba(255,246,196,0.52)":"rgba(224,242,254,0.46)";
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv){fr(ctx,trim,sx,sy+T-2,T,2);}
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e){fr(ctx,trim,sx+T-2,sy,2,T);}
  if(!isCol&&h%13===0)el(ctx,`rgba(${gold?P.goldRgb:"186,232,255"},${(0.22+0.12*osc(t,2,r+c)).toFixed(2)})`,sx+16,sy+16,2.2,2.2);
  void nb;return true;
 }

 /* 3. PONTS DE CRISTAL (vraies dalles cfloor_s/cf_s + balustrades UNIQUEMENT sur vide/eau) */
 function drawAstralBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const nVoid=!nB&&!nW,sVoid=!sB&&!sW,wVoid=!wB&&!wW,eVoid=!eB&&!eW;
  const h=tileHash(r,c,307);
  // Deck continu en vraies dalles argent-bleu (jamais fc_s_cbridge ni cbridge_s écrasé)
  sprT(ctx,(nVoid||sVoid||wVoid||eVoid)?p9Key("s8.cfloor_s_",!nVoid,!sVoid,!wVoid,!eVoid):(h%5===0?K_CF_S[2]:K_CF_S[0]),sx,sy,"#243d6b");
  fr(ctx,"rgba(16,34,76,0.22)",sx,sy,T,T);
  // Ruban lumineux azur discret le long de l'axe de traversée
  const gl=`rgba(125,211,252,${(0.18+0.09*osc(t,2.2,r*0.5+c*0.5)).toFixed(2)})`;
  const isHoriz=(nVoid||sVoid)&&!(wVoid||eVoid);
  if(isHoriz){
   fr(ctx,gl,sx,sy+10,T,12);
   fr(ctx,"rgba(224,242,254,0.24)",sx,sy+15,T,2);
  }else if(wVoid||eVoid){
   fr(ctx,gl,sx+10,sy,12,T);
   fr(ctx,"rgba(224,242,254,0.24)",sx+15,sy,2,T);
  }else{
   fr(ctx,gl,sx+2,sy+2,T-4,T-4);
  }
  // Liseré cristallin sur les côtés + balustrades UNIQUEMENT face au vide/eau
  if(nVoid){
   fr(ctx,"rgba(125,211,252,0.68)",sx,sy,T,2);
   if(!sprClean(ctx,"s8.rail_vh",sx,sy-3,T,11))fr(ctx,P.cyan,sx,sy,T,3);
  }
  if(sVoid){
   // Arche/corniche sombre sous le bord Sud pour ancrer visuellement le pont sur l'abîme
   fr(ctx,"rgba(8,14,34,0.58)",sx,sy+T-2,T,4);
   fr(ctx,"rgba(125,211,252,0.55)",sx,sy+T-3,T,1);
   if(!sprClean(ctx,"s8.rail_vh",sx,sy+T-11,T,11))fr(ctx,P.cyan,sx,sy+T-3,T,3);
  }
  if(wVoid){
   fr(ctx,"rgba(125,211,252,0.62)",sx,sy,2,T);
   if(!sprClean(ctx,"s8.rail_vv",sx-1,sy,10,T))fr(ctx,P.cyan,sx,sy,3,T);
  }
  if(eVoid){
   fr(ctx,"rgba(125,211,252,0.62)",sx+T-2,sy,2,T);
   if(!sprClean(ctx,"s8.rail_vv",sx+T-10,sy,10,T))fr(ctx,P.cyan,sx+T-3,sy,3,T);
  }
  return true;
 }

 /* 4. MURS EN VRAIES TUILES */
 function drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
  if(s&&astralBorderExit(s,r,c))return true;
  if(th==="sanctuaire_colonnes"&&s&&s.landmarks&&inBox(s.landmarks.observatoryBuilding,c,r,0))return drawObsTile(ctx,sx,sy,r,c,t,s.landmarks.observatoryBuilding);
  if(s){nW=aWall(s,r-1,c);sW=aWall(s,r+1,c);wW=aWall(s,r,c-1);eW=aWall(s,r,c+1);}
  const h=tileHash(r,c,521);
  if(sW){
   sprT(ctx,h%7===0?K_STAR_V[h&3]:"s8.fc_s_roof_c",sx,sy,P.slate);fr(ctx,"rgba(14,24,58,0.38)",sx,sy,T,T);
   if(th==="sanctuaire_parvis"&&h%11===0)sprClean(ctx,K_FLW_B[h%K_FLW_B.length],sx+8,sy+8,16,16);
  }else{
   sprT(ctx,K_WALL_F[c%3],sx,sy,P.slate);spr(ctx,K_WALL_B[c%3],sx,sy+16,T,16);
   fr(ctx,"rgba(12,20,48,0.30)",sx,sy,T,T);fr(ctx,P.gold,sx,sy+1,T,2);
   if(c%5===2)sprClean(ctx,K_NICHE_V[h%3],sx+8,sy+10,16,18);
   else if(c%6===3)sprClean(ctx,K_CREST_S[(r+c)%5],sx+8,sy+12,16,16);
  }
  if(!nW)fr(ctx,P.cyan,sx,sy,T,2);
  if(!wW)fr(ctx,"rgba(12,18,42,0.55)",sx,sy,2,T);
  if(!eW)fr(ctx,"rgba(12,18,42,0.55)",sx+T-2,sy,2,T);
  return true;
 }

 /* 5. TEMPLE DE L'OBSERVATOIRE EXT. Z1 (CACHE 7×7 = 224×224, VRAIES TUILES, SYMÉTRIE PARFAITE) */
 let _obsCv=null;
 function getObsCanvas(b){
  if(!b||typeof document==="undefined")return null;
  const w=(b.x1-b.x0+1)*T,h=(b.y1-b.y0+1)*T;
  const rdy=(ready("s8.fc_s_tower")?1:0)|(ready("s8.pav_blue")?2:0)|(ready("s8.cdoor_s_o")?4:0)|(ready("s8.fc_s_wall_f0")?8:0)|(ready("s8.cwall_s")?16:0);
  const sig=`v83d,${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
  if(_obsCv&&_obsCv.sig===sig)return _obsCv.cv;
  const cv=document.createElement("canvas");cv.width=w;cv.height=h;
  const o=cv.getContext("2d");if(!o)return null;o.imageSmoothingEnabled=false;
  const cx=w>>1;
  // Mur central continu en pierre argent-bleu + remplissage anti-fentes derrière la toiture
  fr(o,"#293f6e",24,78,w-48,26);
  for(let ty=88;ty<h;ty+=T)for(let tx=0;tx<w;tx+=T){
   const ci=((tx/T)|0)%3;
   if(!spr(o,ty>=h-T?K_WALL_B[ci]:K_WALL_F[ci],tx,ty,T,T))fr(o,"#1e315c",tx,ty,T,T);
  }
  fr(o,"rgba(16,32,68,0.22)",0,88,w,h-88);
  // Corniche dorée continue reliant les tours et le pavillon
  fr(o,"#283d6e",0,84,w,10);fr(o,P.gold,6,92,w-12,3);fr(o,"#fff4c4",8,92,w-16,1);
  // Deux tours cylindriques parfaitement symétriques ancrées sur le parvis
  sprClean(o,"s8.fc_s_tower",0,62,56,162);sprClean(o,"s8.fc_s_tower",w-56,62,56,162);
  // Voûte et toiture céleste bleue s'appuyant exactement sur la corniche (zéro fente)
  if(!sprClean(o,"s8.pav_blue",cx-96,18,192,86))fr(o,"#1c386e",16,20,w-32,82);
  sprClean(o,"s8.pav_blue_sm",cx-42,2,84,64);
  fr(o,"rgba(14,28,68,0.12)",16,16,w-32,86);
  // Bandeau maçonné propre masquant les creux sous les avancées de toit
  fr(o,"#30487a",52,96,w-104,14);
  // Corniche d'avant-toit dorée + rosace lumineuse centrale
  fr(o,P.gold,22,94,w-44,3);fr(o,"#fff6c8",24,94,w-48,1);
  sprClean(o,"s8.rose_win",cx-18,48,36,36);
  // Pilastres symétriques encadrant le portique (en-tête noir de 7px recadré proprement !)
  if(!drawTall(o,"s8.fc_s_cpillar_v",52,102,18,122,0,7,16,41))sprClean(o,"s8.fc_s_cpillar_v",52,102,18,122);
  if(!drawTall(o,"s8.fc_s_cpillar_v",w-70,102,18,122,0,7,16,41))sprClean(o,"s8.fc_s_cpillar_v",w-70,102,18,122);
  // Vitraux bleus lumineux symétriques (win_r1 des deux côtés !)
  sprClean(o,"s8.win_r1",17,124,22,42);
  sprClean(o,"s8.win_r1",w-39,124,22,42);
  // Grand portique central OUVERT et rayonnant menant à l'Observatoire Z10
  const pX0=(b.doorX0-b.x0)*T,pW=(b.doorX1-b.doorX0+1)*T,pCx=pX0+pW*0.5;
  // Fronton sculpté doré du portique
  fr(o,"#1f3362",pX0-4,132,pW+8,h-132);
  for(let tx=pX0;tx<pX0+pW;tx+=T)spr(o,K_WALL_F[((tx/T)|0)%3],tx,134,Math.min(T,pX0+pW-tx),22);
  fr(o,"rgba(24,42,84,0.34)",pX0-2,134,pW+4,24);
  fr(o,P.gold,pX0-4,132,pW+8,3);fr(o,"#fff4c4",pX0-2,132,pW+4,1);
  fr(o,P.gold,pX0-2,155,pW+4,2);
  // Arche de pierre argent-bleu OUVERTE avec halo lumineux intérieur chaleureux
  const dg=o.createLinearGradient(pCx,156,pCx,h);
  dg.addColorStop(0,"#fef3c7");dg.addColorStop(0.35,"#7dd3fc");dg.addColorStop(0.75,"#2563eb");dg.addColorStop(1,"#0c1a40");
  o.fillStyle=dg;o.fillRect(pX0+12,157,pW-24,h-157);
  sprClean(o,"s8.cdoor_s_o",pX0+4,h-66,pW-8,66);
  // Seuil en pierre dorée au bas de l'ouverture
  fr(o,P.gold,pX0+6,h-4,pW-12,4);fr(o,"#fff6c8",pX0+10,h-4,pW-20,1);
  // Blason sculpté encadré d'or au fronton au-dessus de la porte
  fr(o,P.gold,pCx-13,103,26,26);fr(o,"#243966",pCx-11,105,22,22);
  sprClean(o,"s8.crest_s_0",pCx-11,105,22,22);
  fr(o,"rgba(253,224,71,0.52)",6,h-3,44,3);fr(o,"rgba(253,224,71,0.52)",w-50,h-3,44,3);
  return(_obsCv={sig,cv}).cv;
 }
 function drawObsTile(ctx,sx,sy,r,c,t,b){
  const cv=getObsCanvas(b);if(!cv)return false;
  ctx.imageSmoothingEnabled=false;ctx.drawImage(cv,(c-b.x0)*T,(r-b.y0)*T,T,T,Math.round(sx),Math.round(sy),T,T);
  // Halo chaleureux rayonnant depuis la porte ouverte
  if(r===b.y1&&c>=b.doorX0&&c<=b.doorX1){
   const p=osc(t,2.4,0.3);
   if(c===((b.doorX0+b.doorX1)>>1))drawGlow(ctx,sx+16,sy+18,46,"253,224,132",0.26+0.09*p);
  }
  // Orbe astrolabe dorée animée au sommet du clocher
  if(r===b.y0&&c===((b.x0+b.x1)>>1)){
   const p=osc(t,2.2,0.4),ang=(t||0)*0.85,cx=sx+16,cy=sy+8;
   ctx.save();ctx.strokeStyle=`rgba(255,232,148,${(0.58+0.30*p).toFixed(2)})`;ctx.lineWidth=1.3;
   ctx.beginPath();ctx.ellipse(cx,cy,11,3.8,ang,0,6.2832);ctx.stroke();
   ctx.beginPath();ctx.ellipse(cx,cy,11,3.8,-ang*0.7,0,6.2832);ctx.stroke();
   star4(ctx,cx,cy,3.8+p*1.4,"#fffbe0");ctx.restore();
  }
  return true;
 }
 function drawObsDoorRelief(ctx,sx,sy,r,c,t,s){
  const b=s&&s.landmarks&&s.landmarks.observatoryBuilding;
  if(!b||r!==b.doorY||c<b.doorX0||c>b.doorX1)return false;
  const mid=(b.doorX0+b.doorX1)>>1,p=osc(t,2.6,c*0.4);
  if(c===mid){
   drawGlow(ctx,sx+16,sy+6,40,"255,228,142",0.34+0.12*p);
   drawChevron(ctx,sx,sy+2,"N",t,"255,248,214",0.2);
  }
  return true;
 }

 /* 6. FONTAINE CÉLESTE, PNJ & PASSAGES */
 function drawAstralFountain(ctx,sx,sy,t){
  const p=osc(t,2.2,0);
  drawRuneCircle(ctx,sx+16,sy+16,44,P.cyanRgb,P.goldRgb,t,0.6);
  drawShadow(ctx,sx+16,sy+24,24,13,0.34);
  // Vasque octogonale pleine résolution 64×64 parfaitement centrée
  if(!sprClean(ctx,"s8.fnt_lg",sx-16,sy-16,64,64)){el(ctx,"#243b70",sx+16,sy+17,16,11);el(ctx,P.cyan,sx+16,sy+17,11,8);}
  // Jet d'eau cristallin animé + scintillements
  sprClean(ctx,"s8.fnt_jet",sx+2,sy-18-Math.round(p*1.5),28,38);
  const rx=24+Math.sin(t*2.8)*2.5;
  ctx.save();ctx.strokeStyle=`rgba(186,238,255,${(0.28+0.18*p).toFixed(2)})`;ctx.lineWidth=1.2;
  ctx.beginPath();ctx.ellipse(sx+16,sy+14,rx,rx*0.48,0,0,6.2832);ctx.stroke();ctx.restore();
  drawGlow(ctx,sx+16,sy+12,48,P.cyanRgb,0.28+0.10*p);
  if(p>0.55)star4(ctx,sx+16,sy-16,2.8,"#e0f8ff");
  return true;
 }
 function drawAstralNpc(ctx,sx,sy,np,t){
  if(!np)return false;
  const MR=window.MapRenderer,TA=window.TileAtlas,cid=SANCT_CHAR_IDS[np.role]||"npc_tower",dir=np.dir||"right";
  const p=osc(t,2.3,np.x*1.7+np.y*0.9);
  if(MR&&typeof MR.drawNpc==="function"){
   const k=(TA&&typeof TA.getCharKey==="function")?TA.getCharKey(cid,dir,1):("char."+cid+"."+dir+".1");
   MR.drawNpc(ctx,sx+16,sy+16,np,{coordMode:"center",tilePx:T,atlasKey:k,t:t||0,idleBob:true});
  }else{drawShadow(ctx,sx+16,sy+27,9,3.8,0.32);fr(ctx,"#2f68ba",sx+10,sy+10,12,16);fr(ctx,"#f2d5be",sx+11,sy+2,10,8);}
  drawGlow(ctx,sx+16,sy+14,18+p*4,np.role==="herald"?P.goldRgb:P.cyanRgb,0.16+0.06*p);return true;
 }
 function drawChevron(ctx,sx,sy,dir,t,rgb,ph){
  const p=osc(t,3.4,ph||0),mv=Math.sin((t||0)*3.8+(ph||0))*1.3;
  ctx.save();ctx.strokeStyle=`rgba(${rgb||"255,244,196"},${(0.75+0.25*p).toFixed(2)})`;
  ctx.lineWidth=2.2;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();
  if(dir==="N"){ctx.moveTo(sx+10,sy+20+mv);ctx.lineTo(sx+16,sy+13+mv);ctx.lineTo(sx+22,sy+20+mv);}
  else if(dir==="S"){ctx.moveTo(sx+10,sy+12-mv);ctx.lineTo(sx+16,sy+19-mv);ctx.lineTo(sx+22,sy+12-mv);}
  else if(dir==="W"){ctx.moveTo(sx+20+mv,sy+10);ctx.lineTo(sx+13+mv,sy+16);ctx.lineTo(sx+20+mv,sy+22);}
  else{ctx.moveTo(sx+12-mv,sy+10);ctx.lineTo(sx+19-mv,sy+16);ctx.lineTo(sx+12-mv,sy+22);}
  ctx.stroke();ctx.restore();
 }
 function drawAstralPassage(ctx,sx,sy,r,c,t,s,ex){
  const p=osc(t,3,r*0.7+c*0.9),psg=ex&&ex.psgInfo,kd=(psg&&psg.kind)||(ex&&ex.pKind)||"";
  const arr=Boolean(psg&&psg.id&&(psg.id.endsWith("_1")||!/_\d+$/.test(psg.id)));
  if(kd==="astral_portal"){
   if(arr){
    const cx=sx+16,cy=sy+16,f=Math.floor((t||0)*4)&3;
    drawGlow(ctx,cx,cy,62,"56,189,248",0.40+0.14*p);
    drawGlow(ctx,cx,cy,32,"196,181,253",0.36+0.12*p);
    drawRuneCircle(ctx,cx,cy,42,P.cyanRgb,P.goldRgb,(t||0)*1.3,r+c);
    drawRuneCircle(ctx,cx,cy,26,P.goldRgb,P.cyanRgb,-(t||0)*1.9,r+c+1);
    sprClean(ctx,"s8.pad_v_"+f,sx-4,sy-4,T+8,T+8);
    // Vortex astral pur et lumineux (sans porte sombre devant !)
    el(ctx,`rgba(56,189,248,${(0.45+0.18*p).toFixed(2)})`,cx,cy,17,17);
    el(ctx,`rgba(196,181,253,${(0.55+0.20*p).toFixed(2)})`,cx,cy,12,12);
    el(ctx,`rgba(255,252,235,${(0.80+0.18*p).toFixed(2)})`,cx,cy,6.5,6.5);
    sprClean(ctx,"s8.orb_vb_"+f,sx+4,sy+2,24,24);
    for(let i=0;i<6;i++){const a=(t||0)*2.1+i*1.0472;star4(ctx,cx+Math.cos(a)*28,cy+Math.sin(a)*22,2.6,i&1?"#fde68a":"#bae6fd");}
   }
   return true;
  }
  const sz=(s&&s.mapSize)||40;
  drawGlow(ctx,sx+16,sy+16,arr?16:10,(kd==="door_in"||kd==="door_exit")?"255,232,148":P.cyanRgb,arr?0.24+0.08*p:0.08);
  if(arr)drawChevron(ctx,sx,sy,r<=2?"N":r>=sz-3?"S":c<=2?"W":c>=sz-3?"E":(kd==="door_in"?"N":"S"),t,"255,248,214",r+c);
  return true;
 }

 /* 7. DÉCORS EN VRAIES TUILES */
 function drawAstralTree(ctx,sx,sy,r,c,t,it,th){
  const h=tileHash(r,c,701),kd=(it&&it.kind)||"dojo_blue",isG=kd==="golden",isM=kd==="mushroom"||kd==="purple";
  const sw=Math.sin((t||0)*1.1+c*0.8+r*0.4)*0.6;
  drawShadow(ctx,sx+16,sy+27,17,7,0.36);
  drawGlow(ctx,sx+16,sy-2,isG?28:34,isM?P.violetRgb:isG?P.goldRgb:"56,189,248",0.20+0.07*osc(t,1.7,h));
  let ok=!isG&&!isM&&spr(ctx,K_DOJO_T[h&1],sx-6+sw*0.4,sy-30,44,62);
  if(!ok){
   const ls=isM?K_BT_PURP:(isG?K_WT_AMB:(h%4===0?K_WT_BLUE:K_BT_BLUE)),k=ls[h%ls.length];
   if(drawTall(ctx,k,sx-8+sw*0.5,sy+12,48,16,0,48,48,16)){drawTall(ctx,k,sx-8+sw*0.5,sy-31,48,45,0,0,48,45);ok=true;}
  }
  if(!ok)sprClean(ctx,"s8.bmush_md_0",sx+4,sy-10,24,38);
  if(osc(t,2.1+(h%3)*0.4,h&31)>0.44)star4(ctx,sx+6+(h%20)+sw,sy-16+((h>>3)%16),2.0,isG?"#fef08a":"#bae6fd");
  void th;
 }
 function drawAstralPillar(ctx,sx,sy,r,c,t,it,th){
  const g=Boolean(it&&it.style==="gold"),p=osc(t,1.5,c+r);
  drawShadow(ctx,sx+16,sy+27,12,5,0.36);
  if(!g&&spr(ctx,"village.sanc_pillar_tall",sx+7,sy-24,18,52)){
   drawGlow(ctx,sx+16,sy-2,20,P.cyanRgb,0.16+0.07*p);void th;return;
  }
  sprClean(ctx,g?"s8.plinth_r":"s8.plinth_v",sx+5,sy+13,22,16);
  if(!sprClean(ctx,g?"s8.fc_w_cpillar_v":"s8.fc_s_cpillar_v",sx+7,sy-24,18,46))sprClean(ctx,g?"s8.d_pillar_w":"s8.d_pillar_v",sx+6,sy-20,20,44);
  drawGlow(ctx,sx+16,sy-10,18,g?P.goldRgb:P.cyanRgb,0.15+0.06*p);void th;
 }
 function drawAstralObelisk(ctx,sx,sy,r,c,t,it,th){
  const h=tileHash(r,c,613),g=Boolean(it&&it.style==="gold"),p=osc(t,2.0,c*0.7+r);
  drawShadow(ctx,sx+16,sy+28,13,5.5,0.36);
  sprClean(ctx,g?"s8.plinth_r":"s8.plinth_v",sx+5,sy+12,22,18);
  sprClean(ctx,(g?K_STELE_W:K_STELE_V)[h%3],sx+4,sy-12,24,40);
  drawGlow(ctx,sx+16,sy-6,22,g?P.goldRgb:P.cyanRgb,0.20+0.08*p);if(p>0.70)star4(ctx,sx+16,sy-12,2.6,"#fffbe0");void th;
 }
 function drawAstralStatue(ctx,sx,sy,r,c,t,it,th){
  const g=Boolean(it&&it.kind==="solar"),p=osc(t,1.7,c*0.6+r);
  drawShadow(ctx,sx+16,sy+28,13,5.5,0.36);
  sprClean(ctx,g?"s8.d_ped_w":"s8.d_ped_v",sx+5,sy+8,22,22);sprClean(ctx,g?"s8.d_angel_w":"s8.d_angel_v",sx+4,sy-22,24,46);
  ctx.save();ctx.strokeStyle=`rgba(${g?"255,224,132":"176,226,255"},${(0.42+0.28*p).toFixed(2)})`;
  ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(sx+16,sy-16,7.5,2.6,0,0,6.2832);ctx.stroke();ctx.restore();
  drawGlow(ctx,sx+16,sy-12,20,g?P.goldRgb:P.cyanRgb,0.16+0.08*p);void th;
 }
 function drawAstralCrystal(ctx,sx,sy,r,c,t,it,th){
  const h=tileHash(r,c,787),p=osc(t,2.3+(h%3)*0.3,h&31),bob=Math.sin((t||0)*2.5+h)*2.0,f=Math.floor((t||0)*4+(h&3))&3;
  drawShadow(ctx,sx+16,sy+26,11,4.8,0.32);
  sprClean(ctx,K_CRYST[(h+Math.floor((t||0)*3))&7],sx+4,sy-10,24,38);
  sprClean(ctx,"s8.orb_rb_"+f,sx+8,sy-10+bob,16,16);
  drawGlow(ctx,sx+16,sy+8+bob*0.4,24,P.cyanRgb,0.22+0.10*p);if(p>0.65)star4(ctx,sx+16,sy-2+bob,2.4,"#fff");void it;void th;
 }
 function drawAstralBrazier(ctx,sx,sy,r,c,t,it,th){
  const h=tileHash(r,c,811),f4=Math.floor((t||0)*6+h)&3,f8=Math.floor((t||0)*6+h)&7,w=Boolean(it&&it.style==="warm");
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.36);
  if(!w&&spr(ctx,K_DOJO_BRZ[Math.floor((t||0)*5+h)&1],sx+4,sy-14,24,44)){drawGlow(ctx,sx+16,sy+2,32,"56,189,248",0.30+0.10*osc(t,5.0,h));return;}
  if(!sprClean(ctx,(w?K_CBRAZ_W:K_CBRAZ_S)[f8],sx+4,sy-12,24,42)){
   sprClean(ctx,(w?"s8.braz_ro_":"s8.braz_vb_")+f4,sx+6,sy+8,20,20);sprClean(ctx,(w?"s8.flm_ro_":"s8.flm_vg_")+f4,sx+8,sy-4,16,16);
  }
  drawGlow(ctx,sx+16,sy+2,30,w?"255,208,108":"56,189,248",0.26+0.10*osc(t,5.2,h));void th;
 }
 function drawAstralLantern(ctx,sx,sy,r,c,t,it,th){
  const h=tileHash(r,c,829),f4=Math.floor((t||0)*4+h)&3,isR=(c&1)===1;
  if(th==="sanctuaire_colonnes"){
   // Lampadaire céleste sur socle de pierre et mât doré (zéro applique murale flottante !)
   drawShadow(ctx,sx+16,sy+27,10,4.2,0.34);
   fr(ctx,"#1f2f54",sx+10,sy+23,12,5);
   fr(ctx,"#3a5486",sx+11,sy+22,10,2);
   fr(ctx,P.gold,sx+10,sy+23,12,1);
   fr(ctx,"#8a6822",sx+14.5,sy-8,3,31);
   fr(ctx,P.gold,sx+14.5,sy-8,1.2,31);
   fr(ctx,"#a87e28",sx+11,sy-9,10,2.5);
   drawGlow(ctx,sx+16,sy-12,26,P.cyanRgb,0.32+0.10*osc(t,2.8,h));
   el(ctx,"#38bdf8",sx+16,sy-12,4.4,5.2);
   el(ctx,"#e0f8ff",sx+16,sy-12,2.4,3.0);
   fr(ctx,P.gold,sx+13,sy-17,6,2);
   void f4;void it;return;
  }
  drawShadow(ctx,sx+16,sy+27,9,4,0.32);
  sprClean(ctx,isR?"s8.lantern_r":"s8.lantern_l",sx+2,sy-6,28,32);
  const lx=sx+(isR?10:19),ly=sy+11;
  drawGlow(ctx,lx,ly,22,P.cyanRgb,0.28+0.09*osc(t,3.1,h));
  el(ctx,`rgba(224,248,255,${(0.55+0.25*osc(t,4.2,h)).toFixed(2)})`,lx,ly,2.4,2.8);
  void f4;void it;void th;
 }
 function drawAstralBanner(ctx,sx,sy,r,c,t,it,th,s){
  const h=tileHash(r,c,853),f5=Math.floor((t||0)*2.4+h)%5,w=Boolean(it&&it.style==="gold");
  const wallMounted=Boolean((it&&it.wallMounted)||(s&&isWall(s,r-1,c)));
  if(wallMounted){
   sprClean(ctx,(w?(h&1?K_BNR_WG:K_BNR_WR):(h&1?K_BNR_SG:K_BNR_SR))[f5],sx+6,sy-6,20,34);
   void th;return;
  }
  // Socle de pierre + mât doré + barre horizontale + orbe sommitale pour bannière au sol (jamais flottante !)
  drawShadow(ctx,sx+16,sy+28,11,4.5,0.34);
  fr(ctx,"#1f2d4f",sx+10,sy+24,12,5);
  fr(ctx,"#384f7d",sx+11,sy+23,10,2);
  fr(ctx,P.gold,sx+10,sy+24,12,1);
  fr(ctx,"#7c5c1e",sx+15,sy-16,2.5,40);
  fr(ctx,P.gold,sx+15,sy-16,1.2,40);
  fr(ctx,"#a17726",sx+6,sy-11,20,3);
  fr(ctx,"#fff2b2",sx+7,sy-11,18,1);
  drawGlow(ctx,sx+16,sy-16,10,w?P.goldRgb:P.cyanRgb,0.28+0.10*osc(t,2.4,h));
  el(ctx,w?"#fef08a":"#bae6fd",sx+16,sy-17,2.6,2.6);
  sprClean(ctx,(w?(h&1?K_BNR_WG:K_BNR_WR):(h&1?K_BNR_SG:K_BNR_SR))[f5],sx+7,sy-9,18,32);
  void th;
 }
 function drawAstralSign(ctx,sx,sy,r,c){drawShadow(ctx,sx+16,sy+27,9,4,0.28);sprClean(ctx,K_SIGN[tileHash(r,c,887)%3],sx+5,sy+2,22,26);}
 function drawAstralFence(ctx,sx,sy,r,c,idx){
  const fs=idx&&idx.fenceSet,v=Boolean(fs&&(fs[c+","+(r-1)]||fs[c+","+(r+1)])&&!(fs[(c-1)+","+r]||fs[(c+1)+","+r]));
  drawShadow(ctx,sx+16,sy+24,12,4,0.20);
  sprClean(ctx,v?"s8.rail_vv":"s8.rail_vh",v?sx+8:sx,v?sy:sy+8,v?16:32,v?32:16);
 }
 function drawAstralProp(ctx,sx,sy,r,c,t,it,th){
  const h=tileHash(r,c,881),kd=(it&&it.kind)||"astral_urn";
  if(kd==="glow_mushroom"){drawShadow(ctx,sx+16,sy+26,12,4.8,0.28);sprClean(ctx,(h&1)?"s8.bmush_md_1":"s8.bmush_md_0",sx+2,sy-1,28,28);drawGlow(ctx,sx+16,sy+14,20,"128,236,255",0.22+0.08*osc(t,2.2,h));return;}
  if(kd==="star_shard"){drawShadow(ctx,sx+16,sy+25,9,4,0.28);sprClean(ctx,K_CRYST[h&7],sx+7,sy+1,18,27);drawGlow(ctx,sx+16,sy+14,18,P.cyanRgb,0.22+0.08*osc(t,2.6,h));return;}
  if(kd==="celestial_sundial"){drawShadow(ctx,sx+16,sy+26,12,5,0.30);sprClean(ctx,"s8.d_altar_v_0",sx+2,sy+2,28,26);drawGlow(ctx,sx+16,sy+12,20,P.goldRgb,0.16+0.06*osc(t,1.8,h));return;}
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);sprClean(ctx,"s8.d_ped_v",sx+7,sy+8,18,20);sprClean(ctx,"s8.orb_rb_"+(Math.floor((t||0)*3+h)&3),sx+10,sy+1,12,12);void th;
 }
 function drawScatter(ctx,sx,sy,r,c,th,idx,t){
  if(idx&&(idx.keepOut[c+","+r]||idx.keepOut[c+","+(r+1)]))return;
  const h=tileHash(r,c,919);
  if(th==="sanctuaire_parvis"){
   if(isParvisTerrace(r,c)){
    if(h%37===0&&osc(t,1.8,h)>0.42)star4(ctx,sx+12+(h%8),sy+12+((h>>2)%8),1.7,"rgba(186,238,255,0.62)");
   }else{
    if(h%17===0)sprClean(ctx,(h%3===0?K_FLW_P:K_FLW_B)[h%4],sx+7,sy+9,16,16);
    else if(h%29===0)sprClean(ctx,K_BMUSH_S[h&3],sx+7,sy+10,16,16);
   }
  }else if(th==="sanctuaire_colonnes"){
   if(isColGarden(r,c)){
    if(h%7===0)sprClean(ctx,(h%3===0?K_FLW_P:K_FLW_B)[h%4],sx+8,sy+8,16,16);
    else if(h%11===0)sprClean(ctx,K_BMUSH_S[h&3],sx+8,sy+9,16,16);
   }else if(h%31===0&&osc(t,1.9,h)>0.46){
    star4(ctx,sx+12+(h%8),sy+12+((h>>2)%8),1.7,"rgba(186,238,255,0.58)");
   }
  }
  else if(h%37===0)spr(ctx,K_CREST_S[h%5],sx+8,sy+8,16,16);
  else if(h%29===0&&osc(t,1.9,h)>0.45)star4(ctx,sx+12+(h%8),sy+12+((h>>2)%8),1.8,"rgba(186,238,255,0.65)");
 }

 /* 8. HAUTES HERBES VIVANTES (douces et ancrées au sol) */
 function drawAstralGrass(ctx,sx,sy,r,c,t,th,ex){
  const pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,dist=Math.hypot(pDx,pDy),push=Math.max(0,1-dist/1.15)*(ex&&ex.mov?5.6:2.2);
  const h=tileHash(r,c,647),wind=Math.sin((t||0)*1.7+c*0.65+r*0.45)*1.5;
  el(ctx,"rgba(8,30,48,0.28)",sx+16,sy+24,11,4.5);
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<5;i++){
   const bx=sx+6+i*4.6+((h+i*7)%3)-1,by=sy+23+((i+h)&1)*2,lean=(i-2)*1.6+wind+(bx>=sx+16+pDx*16?1:-1)*push,th2=5.8+((h+i*3)%4)*1.1;
   ctx.strokeStyle=i%3===0?"#1b6e82":i%3===1?"#5fd3e8":"#c4f1ff";ctx.lineWidth=i===1||i===3?1.8:1.3;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+lean*0.35,by-th2*0.55,bx+lean,by-th2);ctx.stroke();
  }
  ctx.restore();
  if(h%3===0)el(ctx,"rgba(214,248,255,0.72)",sx+11+(h%10),sy+19+((h>>3)%4),1.5,1.5);void th;return true;
 }
 function drawAstralGrassFg(ctx,sx,sy,r,c,t,pDx,pDy,mov){
  const dist=Math.hypot(pDx||0,pDy||0),part=Math.max(0,1-dist/0.92)*(mov?7.0:3.2),wind=Math.sin((t||0)*2.2+c*0.8)*1.3;
  ctx.globalAlpha=0.80;ctx.lineWidth=2;
  for(let i=0;i<4;i++){const bx=sx+6+i*6.5;ctx.strokeStyle=i&1?"#e0f2fe":"#67e8f9";ctx.beginPath();ctx.moveTo(bx,sy+28);ctx.lineTo(bx+wind+(bx<sx+16?-1:1)*part,sy+19-(i&1)*3);ctx.stroke();}
  if(mov&&dist<0.78){const a=Math.max(0,0.72-dist*0.75),ph=(t||0)*5.8+r+c;for(let j=0;j<2;j++)star4(ctx,sx+11+j*10+Math.sin(ph+j*2.1)*5,sy+20-((ph*3+j*7)%14),2.0,`rgba(188,242,255,${a.toFixed(2)})`);}
  ctx.globalAlpha=1;return true;
 }

 /* 9. AMBIANCE BLEU NUIT & OR */
 function drawAtmosphere(rc,th){
  if(!rc||!rc.ctx)return;
  const ch=CUSTOM[th];if(ch&&ch.replaceAtmosphere&&ch.drawAtmosphere){ch.drawAtmosphere(rc,th);return;}
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0,idx=getLmIndex(rc.session,th);
  ctx.save();fr(ctx,"rgba(12,28,68,0.12)",0,0,w,h);drawGlow(ctx,w*0.5,h*0.08,w*0.50,P.cyanRgb,0.08+0.03*osc(t,1.1,0));
  for(let bi=0;bi<3;bi++){
   const x0=((((bi*180+Math.sin(t*0.25+bi*2.1)*24)-cx*0.14)%(w+160)+w+160)%(w+160))-80,rw=44+bi*14,ba=0.09*(0.7+0.3*osc(t,0.85+bi*0.2,bi*1.4));
   const g=ctx.createLinearGradient(x0,0,x0+68,h*0.88);
   g.addColorStop(0,`rgba(156,220,255,${ba.toFixed(3)})`);g.addColorStop(0.55,`rgba(253,238,185,${(ba*0.42).toFixed(3)})`);g.addColorStop(1,"rgba(156,220,255,0)");
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x0+rw,0);ctx.lineTo(x0+rw+84,h);ctx.lineTo(x0+64,h);ctx.closePath();ctx.fill();
  }
  if(idx&&idx.lights.length)for(let i=0;i<idx.lights.length;i++){
   const L=idx.lights[i],lx=L.x*T+16-cx,ly=L.y*T+12-cy;
   if(lx>=-L.rad*1.5&&lx<=w+L.rad*1.5&&ly>=-L.rad*1.5&&ly<=h+L.rad*1.5)drawGlow(ctx,lx,ly,L.rad,L.rgb,L.a*(0.78+0.22*osc(t,L.spd,L.ph)));
  }
  for(let i=0;i<20;i++){
   const sd=(i*1597334677)>>>0,tw=osc(t,1.2+(i%5)*0.32,sd&63);if(tw<0.30)continue;
   const x=(((sd%w)+t*(i&1?3.2:-2.4)-cx*0.25)%w+w)%w,y=((((sd>>>10)%h)+t*(-4.5-(i%3)*1.8)-cy*0.25)%h+h)%h;
   const col=`rgba(186,230,253,${Math.min(0.75,(tw-0.30)*0.90).toFixed(2)})`;
   if(i%7===0&&tw>0.72)star4(ctx,x,y,2.2,col);else fr(ctx,col,x,y,i%4===0?2:1.4,i%4===0?2:1.4);
  }
  for(let i=0;i<5;i++){
   const sd=(i*2654435761)>>>0,bx=(((sd%w)+t*(i&1?7.2:-5.8)+Math.sin(t*1.4+i*1.7)*14-cx*0.45)%w+w)%w;
   const by=((((sd>>>9)%h)+Math.sin(t*1.9+i*2.3)*12+Math.cos(t*0.7+i)*8-cy*0.45)%h+h)%h;
   const fl=Math.abs(Math.sin(t*9+i*2.3)),gold=(i%3===0),ww=1.4+fl*2.4;
   drawGlow(ctx,bx,by,9,gold?P.goldRgb:P.cyanRgb,0.20+0.10*fl);ctx.fillStyle=gold?"#fde68a":P.cyan;
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.5,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.5,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fff",bx-0.6,by-0.8,1.2,1.6);
  }
  if(ch&&ch.drawAtmosphere)ch.drawAtmosphere(rc,th);ctx.restore();
 }

 /* 10. DISPATCH PRINCIPAL */
 const DECAL_MAP={
  trees:a=>drawAstralTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),pillars:a=>drawAstralPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  obelisks:a=>drawAstralObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),statues:a=>drawAstralStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  crystals:a=>drawAstralCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),braziers:a=>drawAstralBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  lanterns:a=>drawAstralLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),banners:a=>drawAstralBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th,a.s),
  signs:a=>drawAstralSign(a.ctx,a.sx,a.sy,a.r,a.c),fences:a=>drawAstralFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx),
  props:a=>drawAstralProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th)
 };
 function drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,ch=CUSTOM[th];
  if(ch&&ch.drawGroundTile&&ch.drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th))return true;
  if(tile===T_WALL&&s){const ex=astralBorderExit(s,r,c);if(ex){drawAstralFloor(ctx,sx,sy,r,c,th,s,t);drawAstralPath(ctx,sx,sy,r,c,null,th,s,t);drawExitEdgeFade(ctx,sx,sy,ex.dir);return true;}}
  if(tile===T_HAZARD){RH.drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  if(tile===T_BRIDGE){drawAstralBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
  drawAstralFloor(ctx,sx,sy,r,c,th,s,t);if(tile!==T_GRASS&&isPathTile(tile))drawAstralPath(ctx,sx,sy,r,c,nb,th,s,t);return true;
 }
 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th),ch=CUSTOM[th];
  if(ch&&ch.drawGroundDecal&&ch.drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th))return true;
  if(tile===T_CAMP){drawShadow(ctx,sx+16,sy+21,17,10.5,0.32);drawRuneCircle(ctx,sx+16,sy+18,22,P.cyanRgb,P.goldRgb,t,c);sprClean(ctx,"s8.pad_v_"+(Math.floor(t*3)&3),sx,sy,T,T);drawGlow(ctx,sx+16,sy+18,32,"255,212,118",0.22+0.06*osc(t,3.8,c));}
  if(lm&&Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){const rc0=lm.runeCircles[i];if(rc0&&rc0.x===c&&rc0.y===r)drawRuneCircle(ctx,sx+16,sy+16,rc0.r||42,rc0.style==="gold"?P.goldRgb:rc0.style==="violet"?P.violetRgb:P.cyanRgb,rc0.style==="gold"?P.cyanRgb:P.goldRgb,t,i*1.3);}
  if(lm&&Array.isArray(lm.npcSpots))for(let i=0;i<lm.npcSpots.length;i++)if(lm.npcSpots[i].x===c&&lm.npcSpots[i].y===r)drawAstralNpc(ctx,sx,sy,lm.npcSpots[i],t);
  const ls=idx&&idx.byKey[c+","+r];
  if(ls)for(let i=0;i<ls.length;i++){const fn=DECAL_MAP[ls[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:ls[i].item,idx,th,s});}
  else if(tile===T_FLOOR)drawScatter(ctx,sx,sy,r,c,th,idx,t);
  return true;
 }
 function drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,ch=CUSTOM[th];
  if(ch&&ch.drawReliefTile&&ch.drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex))return true;
  if(tile===T_GRASS)return drawAstralGrass(ctx,sx,sy,r,c,t,th,ex);
  if(tile===T_FOUNTAIN)return drawAstralFountain(ctx,sx,sy,t);
  if(tile===T_PASSAGE)return(th==="sanctuaire_colonnes"&&drawObsDoorRelief(ctx,sx,sy,r,c,t,s))||drawAstralPassage(ctx,sx,sy,r,c,t,s,ex);
  return false;
 }
 const drawWallTile=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>{const ch=CUSTOM[th];return(ch&&ch.drawWallTile&&ch.drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s))||drawAstralWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s);};
 const drawWallCanopy=(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s)=>{const ch=CUSTOM[th];return(ch&&ch.drawWallCanopy)?ch.drawWallCanopy(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s):true;};

 WE.SANCTUAIRE_ASTRAL={
  VERSION:"V8.0-v81b",ASTRAL_PAL:P,SANCT_CHAR_IDS,ASTRAL_ZONES,handles,registerZone,
  fr,el,star4,inBox,boxAt,sprT,astralBorderExit,drawChevron,drawExitEdgeFade,
  drawAstralFloor,drawAstralPath,drawAstralStair,drawAstralBridge,drawAstralWall,
  drawAstralFountain,drawAstralNpc,drawAstralGrass,drawAstralGrassFg,drawAstralPassage,
  drawAstralTree,drawAstralPillar,drawAstralObelisk,drawAstralStatue,drawAstralCrystal,
  drawAstralBrazier,drawAstralLantern,drawAstralBanner,drawAstralSign,drawAstralFence,drawAstralProp,
  drawGroundTile,drawGroundDecal,drawReliefTile,drawTallGrassForeground:drawAstralGrassFg,
  drawWallTile,drawWallCanopy,drawAtmosphere
 };
})();
