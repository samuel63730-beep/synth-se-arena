/* BIOME 8 — SANCTUAIRE ASTRAL : RENDU COMPLET (v79f — Forêt Bleue & Temple Bleu Nuit/Or)
   12 zones Z0..Z11 via clés s8.* (window.SanctuaireAtlas) + arbres/braseros bleus du Dojo (village.*).
   Sols nocturnes féériques, cercles runiques pulsants, portails astraux inter-îles,
   mer de nuages parallaxe, rebords rocheux d'îles flottantes, îlots lointains & cascades lumineuses.
   Hooks WE.SANCTUAIRE_BUILDINGS et WE._sanctuaireRenderHelpers préservés. */
(()=>{
 "use strict";
 const WE=(window._WE=window._WE||{});
 WE.BIOME_RENDERERS=WE.BIOME_RENDERERS||{};
 const d=(v,fb)=>(v!==undefined?v:fb);
 const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
 const T=(window.MapEngine&&window.MapEngine.CONSTANTS&&window.MapEngine.CONSTANTS.TILE_PX)||32,TH=WE._terrainHelpers||{};
 const tileHash=TH.tileHash||((r,c,s)=>{
  let h=((r*374761393)^(c*668265263)^((s||0)*1442695041))>>>0;
  return((h=Math.imul(h ^(h>>>13),1274126177)>>>0)^(h>>>16))>>>0;
 });
 const isPathTile=TH.isPathTile||(t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE);
 const fr=(ctx,col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
 const el=(ctx,col,cx,cy,rx,ry)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(Math.round(cx),Math.round(cy),Math.max(0.5,rx),Math.max(0.5,ry),0,0,6.2832);ctx.fill();};
 const inBox=(b,c,r,p)=>Boolean(b&&c>=b.x0-(p||0)&&c<=b.x1+(p||0)&&r>=b.y0-(p||0)&&r<=b.y1+(p||0));
 const boxAt=(ls,r,c)=>{if(!Array.isArray(ls))return null;for(let i=0;i<ls.length;i++)if(inBox(ls[i],c,r,0))return ls[i];return null;};
 const p9=(n,s,w,e)=>!n&&!w?"tl":!n&&!e?"tr":!s&&!w?"bl":!s&&!e?"br":!n?"t":!s?"b":!w?"l":!e?"r":"c";
 const rim=(ctx,col,x,y,n,s,w,e,k)=>{
  ctx.fillStyle=col;
  const rx=Math.round(x),ry=Math.round(y);
  if(!n)ctx.fillRect(rx,ry,T,k);
  if(!s)ctx.fillRect(rx,ry+T-k,T,k);
  if(!w)ctx.fillRect(rx,ry,k,T);
  if(!e)ctx.fillRect(rx+T-k,ry,k,T);
 };
 const star4=(ctx,cx,cy,rad,col)=>{
  ctx.fillStyle=col;
  ctx.fillRect(Math.round(cx-rad),Math.round(cy-0.6),Math.round(rad*2),1.4);
  ctx.fillRect(Math.round(cx-0.6),Math.round(cy-rad),1.4,Math.round(rad*2));
 };

  /* Clés s8.* vérifiées (sols lisses, zéro damier dur) */
 const F_IVORY=["s8.cf_w_0","s8.cf_w_1","s8.cf_w_2","s8.cf_w_3"];
 const F_AZURE=["s8.cf_s_0","s8.cf_s_1","s8.cf_s_2","s8.cf_s_3"];
 const F_CLOUD_B=["s8.cloud_b_c","s8.sky_floor_0","s8.sky_floor_1","s8.sky_floor_2"];
 const F_CLOUD_P=["s8.cloud_p_c","s8.gold_floor_0","s8.gold_floor_1","s8.gold_floor_2"];
 const F_MARBLE_V=["s8.marble_v_c"],F_MARBLE_R=["s8.marble_r_c"];
 const F_EGB_TEAL=["s8.egb_teal_c"],F_EGB_CYAN=["s8.egb_cyan_c"];
 const F_EGB_GOLD=["s8.egb_gold_c"],F_EGB_CREAM=["s8.egb_cream_c"];
 const F_EG_GOLD=["s8.eg_gold_c"],F_EG_EMER=["s8.eg_emer_c"],F_EG_SAND=["s8.eg_sand_c"];
 const F_OBS_WOOD=["s8.obs_wood_0","s8.obs_wood_1","s8.obs_wood_2"];
 const F_OBS_GOLD=["s8.obs_gold_0","s8.obs_gold_1","s8.obs_gold_2"];
 const F_OBS_BLUE=["s8.obs_blue_0","s8.obs_blue_1","s8.obs_blue_2"];

  /* Clés B3 (arbres bleus du Dojo + champignons lumineux, fleurs, pétales, blasons) */
 const DOJO_TREES=["village.sanc_tree_a","village.sanc_tree_b"];
 const T_BLUE=["s8.bt_blue_0","s8.bt_blue_1","s8.bt_blue_2","s8.bt_blue_3","s8.bt_blue_4"];
 const T_PURP=["s8.bt_purp_0","s8.bt_purp_1","s8.bt_purp_2","s8.bt_purp_3","s8.bt_purp_4"];
 const T_GOLD=["s8.wt_amb_0","s8.wt_amb_1","s8.wt_amb_2","s8.bt_red_0","s8.bt_red_1"];
 const T_WBLUE=["s8.wt_blue_0","s8.wt_blue_1","s8.wt_blue_2"];
 const FLW_B=["s8.flw_b_0","s8.flw_b_1","s8.flw_b_2","s8.flw_b_3","s8.flw_b_4","s8.flw_b_5"];
 const FLW_P=["s8.flw_p_0","s8.flw_p_1","s8.flw_p_2","s8.flw_p_3","s8.flw_p_4","s8.flw_p_5"];
 const MUSH_B=["s8.bmush_s_0","s8.bmush_s_1","s8.bmush_s_2","s8.bmush_s_3"];
 const MUSH_P=["s8.pmush_s_0","s8.pmush_s_1","s8.pmush_s_2","s8.pmush_s_3"];
 const MUSH_A=["s8.amush_s_0","s8.amush_s_1","s8.amush_s_2","s8.amush_s_3"];
 const CREST_W=["s8.crest_w_0","s8.crest_w_1","s8.crest_w_2","s8.crest_w_3","s8.crest_w_4"];
 const CREST_S=["s8.crest_s_0","s8.crest_s_1","s8.crest_s_2","s8.crest_s_3","s8.crest_s_4"];

  /* Palettes de murs nocturnes bleu nuit, turquoise, indigo & or lumineux */
 const WP={
  marble_gold:{top:"#26355a",hi:"#7da4e0",f:"#1b2646",f2:"#121b34",rim:"#0c1226",b:"#070b1a",trim:"#f5d378",glow:"rgba(125,211,252,.32)"},
  marble_azure:{top:"#1f395e",hi:"#84c5f4",f:"#162a4a",f2:"#0f1d36",rim:"#0a1326",b:"#060c1a",trim:"#7dd3fc",glow:"rgba(125,211,252,.36)"},
  terrace_blue:{top:"#1a445c",hi:"#67e8f9",f:"#123246",f2:"#0c2334",rim:"#081724",b:"#050e18",trim:"#7dd3fc",glow:"rgba(56,189,248,.36)"},
  terrace_gold:{top:"#273b58",hi:"#9ed4f5",f:"#1c2c44",f2:"#132034",rim:"#0c1424",b:"#070c18",trim:"#fde047",glow:"rgba(253,224,71,.32)"},
  vault_astral:{top:"#2a2b5c",hi:"#a78bfa",f:"#1d1e44",f2:"#141532",rim:"#0d0e23",b:"#070816",trim:"#c4b5fd",glow:"rgba(167,139,250,.38)"},
  chasm_rim:{top:"#1c2750",hi:"#7dd3fc",f:"#121b3a",f2:"#0c122a",rim:"#070b1c",b:"#040611",trim:"#f5d378",glow:"rgba(125,211,252,.42)"},
  solar_ivory:{top:"#2d335a",hi:"#fde68a",f:"#202548",f2:"#161934",rim:"#0e1124",b:"#080a18",trim:"#fbbf24",glow:"rgba(253,224,71,.42)"},
  interior_obs:{top:"#3c486e",hi:"#7c94c8",f:"#2b3454",f2:"#202742",rim:"#151a2e",b:"#0d1120",trim:"#e4bf68",glow:"rgba(240,206,120,.26)"}
 };

  /* Profils des 12 zones (Z0..Z11) — Mix Forêt Bleue + Temple Céleste */
 const ZONE_PROFILES={
  sanctuaire_parvis:{floor:F_EGB_TEAL,alt:F_AZURE,path:F_CLOUD_B,w:"ether_b",wall:"marble_gold",br:"crystal_b",fc:"#17334b",ac:"#1e4058",pc:"#324d78",wc:"#070f2b",bc:"rgba(125,211,252,.46)",tint:"rgba(14,34,74,.14)",gCol:"#1d6e86",gHi:"#67e8f9",gTip:"#e0f2fe",motes:26,mRgb:"168,232,255",rayRgb:"148,216,255",rayA:0.11,star:0.22,cool:1,forest:1,flies:7},
  sanctuaire_colonnes:{floor:F_AZURE,alt:F_IVORY,path:F_CLOUD_B,w:"ether_b",wall:"marble_azure",br:"crystal_b",fc:"#1c2c4e",ac:"#22355c",pc:"#324d78",wc:"#070f2b",bc:"rgba(125,211,252,.48)",tint:"rgba(16,32,78,.12)",gCol:"#266b8c",gHi:"#7dd3fc",gTip:"#e0f2fe",motes:24,mRgb:"186,230,253",rayRgb:"168,216,255",rayA:0.12,star:0.20,cool:1,temple:1,flies:5},
  sanctuaire_bosquet:{floor:F_EGB_TEAL,alt:F_EGB_CYAN,path:F_CLOUD_B,w:"ether_b",wall:"terrace_blue",br:"crystal_b",fc:"#152e44",ac:"#1a3b52",pc:"#2d4b75",wc:"#070f2b",bc:"rgba(103,232,249,.46)",tint:"rgba(12,42,78,.16)",gCol:"#1b7a94",gHi:"#67e8f9",gTip:"#ecfeff",motes:30,mRgb:"158,238,255",rayRgb:"125,211,252",rayA:0.12,star:0.28,cool:1,lush:1,forest:1,flies:10},
  sanctuaire_degres:{floor:F_CLOUD_B,alt:F_AZURE,path:F_EGB_GOLD,w:"ether_b",wall:"marble_gold",br:"crystal_g",fc:"#1c2c4e",ac:"#233760",pc:"#354f7a",wc:"#070f2b",bc:"rgba(246,216,136,.48)",tint:"rgba(16,30,72,.12)",gCol:"#28728c",gHi:"#7dd3fc",gTip:"#fef08a",motes:24,mRgb:"196,232,255",rayRgb:"186,220,255",rayA:0.12,star:0.20,cool:1,temple:1,flies:6},
  sanctuaire_voutes:{floor:F_MARBLE_V,alt:F_CLOUD_B,path:F_AZURE,w:"ether_p",wall:"vault_astral",br:"crystal_v",fc:"#262854",ac:"#303368",pc:"#3b4272",wc:"#10092e",bc:"rgba(196,181,253,.46)",tint:"rgba(30,18,74,.18)",gCol:"#5b58a8",gHi:"#c4b5fd",gTip:"#f3e8ff",motes:32,mRgb:"210,196,255",rayRgb:"178,164,255",rayA:0.10,star:0.30,abyss:1,cool:1,violet:1,temple:1,flies:4},
  sanctuaire_jardins:{floor:F_EG_EMER,alt:F_EGB_TEAL,path:F_EG_SAND,w:"ether_b",wall:"terrace_gold",br:"crystal_g",fc:"#153b46",ac:"#1c4a52",pc:"#2e4c70",wc:"#070f2b",bc:"rgba(253,224,71,.46)",tint:"rgba(12,40,64,.13)",gCol:"#238682",gHi:"#67e8f9",gTip:"#fef08a",motes:28,mRgb:"196,244,255",rayRgb:"168,228,255",rayA:0.12,star:0.22,cool:1,lush:1,forest:1,flies:9},
  sanctuaire_miroir:{floor:F_AZURE,alt:F_CLOUD_B,path:F_EGB_CREAM,w:"ether_b",wall:"marble_azure",br:"crystal_b",fc:"#192a4c",ac:"#21365e",pc:"#324f7c",wc:"#070f2b",bc:"rgba(164,224,255,.52)",tint:"rgba(14,32,76,.12)",gCol:"#25769c",gHi:"#a5f3fc",gTip:"#ffffff",motes:34,mRgb:"212,244,255",rayRgb:"168,224,255",rayA:0.13,star:0.34,mirror:1,cool:1,temple:1,flies:6},
  sanctuaire_cloitre:{floor:F_CLOUD_P,alt:F_EGB_GOLD,path:F_IVORY,w:"ether_b",wall:"terrace_gold",br:"crystal_g",fc:"#252b52",ac:"#2e3561",pc:"#3b4272",wc:"#070f2b",bc:"rgba(253,224,71,.50)",tint:"rgba(24,26,64,.10)",gCol:"#3b7288",gHi:"#fde68a",gTip:"#fffbeb",motes:24,mRgb:"255,232,162",rayRgb:"255,224,136",rayA:0.12,star:0.26,cool:0,temple:1,flies:5},
  sanctuaire_pont:{floor:F_AZURE,alt:F_MARBLE_V,path:F_CLOUD_P,w:"ether_b",wall:"chasm_rim",br:"crystal_g",fc:"#1c2c4e",ac:"#263864",pc:"#364d80",wc:"#070f2b",bc:"rgba(186,222,255,.54)",tint:"rgba(14,24,68,.15)",gCol:"#4678b2",gHi:"#bae6fd",gTip:"#fef9c3",motes:36,mRgb:"220,238,255",rayRgb:"178,218,255",rayA:0.14,star:0.38,abyss:1,cool:1,temple:1,flies:5},
  sanctuaire_vestibule:{floor:F_IVORY,alt:F_AZURE,path:F_EGB_GOLD,w:"ether_b",wall:"solar_ivory",br:"crystal_g",fc:"#252b52",ac:"#2e3561",pc:"#3b4272",wc:"#070f2b",bc:"rgba(253,224,71,.54)",tint:"rgba(22,20,58,.10)",gCol:"#4c6e98",gHi:"#fde68a",gTip:"#fffbeb",motes:28,mRgb:"255,232,162",rayRgb:"255,226,142",rayA:0.14,star:0.24,cool:0,temple:1,flies:6},
  sanctuaire_observatoire:{floor:F_OBS_WOOD,alt:F_OBS_GOLD,path:F_OBS_BLUE,w:"water",wall:"interior_obs",br:"crystal_g",fc:"#1c2a50",ac:"#243664",pc:"#4f6796",wc:"#16223e",bc:"rgba(245,211,120,.42)",tint:"rgba(255,224,168,.03)",gCol:"#4d7fa0",gHi:"#9ed4f2",gTip:"#ffeaa6",motes:0,mRgb:"255,232,172",rayRgb:"255,220,150",rayA:0,star:0,interior:1,cool:0,flies:0},
  sanctuaire_coeur:{floor:F_MARBLE_R,alt:F_CLOUD_P,path:F_EGB_GOLD,w:"ether_p",wall:"solar_ivory",br:"crystal_g",fc:"#261f54",ac:"#332b6a",pc:"#3b4272",wc:"#10092e",bc:"rgba(253,224,71,.58)",tint:"rgba(24,16,58,.08)",gCol:"#8c78b8",gHi:"#ffd88e",gTip:"#fff7cc",motes:34,mRgb:"255,232,168",rayRgb:"255,218,128",rayA:0.10,star:0.38,abyss:1,arena:1,cool:0,violet:1,flies:6}
 };
 const ZONE_IDS=Object.keys(ZONE_PROFILES);

 let _loaded=false,_theme="sanctuaire_parvis",_sess=null;
 const _dims=Object.create(null),_clean=Object.create(null);
 const _idxCache=typeof WeakMap==="function"?new WeakMap():null;
 const getAtlas=()=>(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
 const getSA=()=>window.SanctuaireAtlas||WE.SANCTUAIRE_ATLAS||null;
 const prof=th=>ZONE_PROFILES[th]||ZONE_PROFILES.sanctuaire_parvis;
 const osc=(t,s,p)=>0.5+0.5*Math.sin((t||0)*s+(p||0));
 function syncDims(){
  const sa=getSA();
  if(!sa||!sa.COORDS)return;
  for(const s in sa.COORDS)for(const k in sa.COORDS[s])_dims[k]=[sa.COORDS[s][k][2],sa.COORDS[s][k][3]];
 }
 function ensureLoaded(s){
  if(s)_sess=s;
  if(_loaded)return;
  syncDims();
  const sa=getSA();
  if(!sa)return;
  _loaded=true;
  if(sa.register)sa.register();
  if(sa.loadAll)sa.loadAll();
  if(window.TileAtlas&&typeof window.TileAtlas.loadSheet==="function")window.TileAtlas.loadSheet("village");
 }
 const ready=k=>{const a=getAtlas();return Boolean(a&&a.isReady&&a.isReady(k||"s8.cf_w_0"));};
 function spr(ctx,k,x,y,w,h){
  const a=getAtlas();
  if(!a||!a.isReady||!a.isReady(k))return false;
  ctx.imageSmoothingEnabled=false;
  return a.drawTile(ctx,k,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
 }
 function sprClean(ctx,k,x,y,w,h){
  const a=getAtlas();
  if(!a||!a.isReady||!a.isReady(k))return false;
  if(!_dims[k])syncDims();
  const dm=_dims[k];
  if(!dm||typeof document==="undefined")return spr(ctx,k,x,y,w,h);
  let e=_clean[k];
  if(!e){
   const c=document.createElement("canvas");
   c.width=dm[0]+2;c.height=dm[1]+2;
   const o=c.getContext("2d");
   if(o){o.imageSmoothingEnabled=false;a.drawTile(o,k,1,1,dm[0],dm[1]);e=_clean[k]={c,w:dm[0],h:dm[1]};}
  }
  if(!e)return spr(ctx,k,x,y,w,h);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(e.c,1,1,e.w,e.h,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  return true;
 }
 function drawGlow(ctx,cx,cy,rad,rgb,a0){
  const a=Number.isFinite(a0)?Math.max(0,Math.min(1,a0)):0.2;
  if(a<=0.01||rad<=1)return;
  ctx.save();
  const g=ctx.createRadialGradient(cx,cy,1,cx,cy,rad);
  g.addColorStop(0,`rgba(${rgb},${a.toFixed(2)})`);
  g.addColorStop(1,`rgba(${rgb},0)`);
  ctx.fillStyle=g;
  ctx.beginPath();ctx.arc(cx,cy,rad,0,6.2832);ctx.fill();
  ctx.restore();
 }
 const drawShadow=(ctx,cx,cy,rx,ry,a)=>el(ctx,`rgba(14,18,40,${(a || 0.28).toFixed(2)})`,cx,cy,rx,ry);

  /* CRITIQUE : resTh retourne TOUJOURS la chaîne themeId, jamais l'objet profil */
 const resTh=(th,s)=>
  (typeof th==="string"&&ZONE_PROFILES[th]?th:null)||
  (s&&typeof s.themeHint==="string"&&ZONE_PROFILES[s.themeHint]?s.themeHint:null)||
  (s&&typeof s.areaId==="string"&&ZONE_PROFILES[s.areaId]?s.areaId:null)||
  (ZONE_PROFILES[_theme]?_theme:"sanctuaire_parvis");
 const setCtx=(th,s)=>{if(typeof th==="string"&&ZONE_PROFILES[th])_theme=th;if(s)_sess=s;};
 const getCell=(s,r,c)=>{const g=s&&s.grid;return(!g||r<0||c<0||r>=g.length||c>=g[r].length)?T_WALL:g[r][c];};
 function isBorderExitOpening(s,r,c){
  if(!s||!s.grid||!Array.isArray(s.passages)||s.themeHint==="sanctuaire_observatoire")return null;
  const rows=s.grid.length,cols=s.grid[0].length,lm=s.landmarks||{};
  const ves=lm.vaultEntries,sg=lm.solarGate;
  for(let i=0;i<s.passages.length;i++){
   const p=s.passages[i],k=p.kind;
   if(k==="vault_entry"||k==="vault_exit"||k==="door_in"||k==="door_exit")continue;
   if(p.id&&p.id.startsWith("s_z6_to_z4_"))continue;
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
  const g=dir==="N"?ctx.createLinearGradient(sx,sy,sx,sy+16)
   :dir==="S"?ctx.createLinearGradient(sx,sy+T,sx,sy+T-16)
   :dir==="W"?ctx.createLinearGradient(sx,sy,sx+16,sy)
   :ctx.createLinearGradient(sx+T,sy,sx+T-16,sy);
  g.addColorStop(0,"rgba(28,34,72,0.36)");g.addColorStop(1,"rgba(28,34,72,0)");
  ctx.fillStyle=g;
  if(dir==="N")ctx.fillRect(sx,sy,T,16);
  else if(dir==="S")ctx.fillRect(sx,sy+T-16,T,16);
  else if(dir==="W")ctx.fillRect(sx,sy,16,T);
  else ctx.fillRect(sx+T-16,sy,16,T);
 }
 const isWall=(s,r,c)=>getCell(s,r,c)===T_WALL&&!isBorderExitOpening(s,r,c);
 const isWater=(s,r,c)=>{const g=s&&s.grid;if(g&&(r<0||c<0||r>=g.length||c>=g[0].length)){const rr=Math.max(0,Math.min(g.length-1,r)),cc=Math.max(0,Math.min(g[0].length-1,c));return g[rr][cc]===T_HAZARD||g[rr][cc]===T_BRIDGE;}const t=getCell(s,r,c);return t===T_HAZARD||t===T_BRIDGE;};
 const isPath=(s,r,c)=>{
  const g=s&&s.grid;
  if(g&&(r<0||c<0||r>=g.length||c>=g[0].length))return Boolean(isBorderExitOpening(s,Math.max(0,Math.min(g.length-1,r)),Math.max(0,Math.min(g[0].length-1,c))));
  return isPathTile(getCell(s,r,c))||Boolean(isBorderExitOpening(s,r,c));
 };
 const isWalk=(s,r,c)=>{const t=getCell(s,r,c);return t!==T_WALL&&t!==T_HAZARD;};
 const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
 const pickF=(l,r,c,sa)=>!l||!l.length?"s8.cf_w_0":l.length===1?l[0]:(tileHash(r,c,sa+17)% 10<7)?l[0]:l[tileHash(r>>1,c>>1,sa)% l.length];

  /* INDEX MÉMOÏSÉ DES LANDMARKS, LUMIÈRES, BARRIÈRES & ZONES LIBRES (keepOut) */
 const LM_ARRAYS=[
  "trees","bushes","flowers","obelisks","pillars","statues",
  "towers","crystals","braziers","lanterns","banners","signs","props","fences"
 ];
 function getLmIndex(s,th){
  const lm=s&&s.landmarks;
  if(!lm)return null;
  if(_idxCache&&_idxCache.has(lm))return _idxCache.get(lm);
  const id=resTh(th,s),P=prof(id);
  const byKey=Object.create(null),fenceSet=Object.create(null),keepOut=Object.create(null);
  const lights=[];
  const mark=(x,y,rad)=>{
   if(!Number.isFinite(x)||!Number.isFinite(y))return;
   const k0=rad||0;
   for(let dy=-k0;dy<=k0;dy++)for(let dx=-k0;dx<=k0;dx++)keepOut[(x+dx)+","+(y+dy)]=1;
  };
  const markBox=(b,pad)=>{
   if(!b||!Number.isFinite(b.x0))return;
   const k=pad||0;
   for(let y=b.y0-k;y<=b.y1+k;y++)for(let x=b.x0-k;x<=b.x1+k;x++)keepOut[x+","+y]=1;
  };
  const push=(x,y,type,item)=>{
   if(!Number.isFinite(x)||!Number.isFinite(y))return;
   const k=x+","+y;
   (byKey[k]=byKey[k]||[]).push({type,item});
   keepOut[k]=1;
  };
  const addLight=(x,y,rad,rgb,a,spd,ph,kind)=>{
   if(Number.isFinite(x)&&Number.isFinite(y))lights.push({x,y,rad,rgb,a,spd,ph,kind});
  };

  for(let ti=0;ti<LM_ARRAYS.length;ti++){
   const tp=LM_ARRAYS[ti],arr=lm[tp];
   if(!Array.isArray(arr))continue;
   for(let i=0;i<arr.length;i++){
    const it=arr[i];
    if(!it||!Number.isFinite(it.x)||!Number.isFinite(it.y))continue;
    push(it.x,it.y,tp,it);
    if(tp==="fences")fenceSet[it.x+","+it.y]=1;
    else if(tp==="braziers"){
     const rgb=P.violet?"192,156,255":P.cool?"56,189,248":"255,204,104";
     addLight(it.x,it.y,P.interior?62:(P.cool?68:64),rgb,P.interior?0.26:(P.cool?0.32:P.violet?0.30:0.28),4.6,it.x*0.7+it.y,"brazier");
    }else if(tp==="lanterns"){
     addLight(it.x,it.y,P.interior?52:48,P.cool?"125,211,252":"255,222,138",P.interior?0.24:0.22,2.8,i*1.1,"lantern");
    }else if(tp==="crystals"){
     addLight(it.x,it.y,56,P.violet?"196,156,255":P.cool?"96,216,255":"255,222,126",0.28,2.3,it.x+it.y*0.5,"crystal");
    }else if(tp==="obelisks"){
     addLight(it.x,it.y,44,P.cool?"125,211,252":"255,222,132",0.18,1.9,i*1.7,"obelisk");
    }else if(tp==="statues"){
     addLight(it.x,it.y,42,P.cool?"168,218,255":"255,232,162",0.15,1.6,i*0.9,"statue");
    }else if(tp==="trees"){
     mark(it.x,it.y,1);
     if(i%2===0){
      const isBlue=(it.kind==="dojo_blue"||it.kind==="azure"||it.kind==="blue"||(!it.kind&&P.cool));
      addLight(it.x,it.y,44,isBlue?"56,189,248":"253,224,71",0.14,1.8,i*0.9,"tree");
     }
    }
   }
  }

    // Zones interdites au scatter (passages, embouchures de ponts, escaliers, autels, portes, PNJ, coffres)
  if(Array.isArray(s.passages))for(let i=0;i<s.passages.length;i++){
   const pg=s.passages[i];
   mark(pg.x,pg.y,2);
   if(pg.kind==="astral_portal"&&(!pg.id||pg.id.endsWith("_1")||!/_\d+$/.test(pg.id))){
    addLight(pg.x,pg.y,64,"96,210,255",0.30,2.4,i*1.1,"portal");
   }
  }
  if(Array.isArray(lm.runeCircles))for(let i=0;i<lm.runeCircles.length;i++){
   const rc=lm.runeCircles[i];
   if(rc&&Number.isFinite(rc.x)&&Number.isFinite(rc.y)){
    addLight(rc.x,rc.y,70,rc.style==="gold"?"253,224,71":rc.style==="violet"?"192,156,255":"56,189,248",0.22,2.0,i*0.8,"rune");
   }
  }
  if(Array.isArray(lm.bridges))for(let i=0;i<lm.bridges.length;i++)markBox(lm.bridges[i],1);
  if(Array.isArray(lm.stairs))for(let i=0;i<lm.stairs.length;i++)markBox(lm.stairs[i],1);
  if(Array.isArray(lm.carpets))for(let i=0;i<lm.carpets.length;i++)markBox(lm.carpets[i],0);
  if(Array.isArray(lm.bookshelves))for(let i=0;i<lm.bookshelves.length;i++)markBox(lm.bookshelves[i],1);
  if(Array.isArray(lm.tables))for(let i=0;i<lm.tables.length;i++)markBox(lm.tables[i],1);
  if(Array.isArray(lm.chestSpots))for(let i=0;i<lm.chestSpots.length;i++)mark(lm.chestSpots[i].x,lm.chestSpots[i].y,1);
  if(Array.isArray(s.chests))for(let i=0;i<s.chests.length;i++)mark(s.chests[i].x,s.chests[i].y,1);
  if(Array.isArray(s.poiSpots))for(let i=0;i<s.poiSpots.length;i++)mark(s.poiSpots[i].x,s.poiSpots[i].y,1);
  if(Array.isArray(lm.npcSpots))for(let i=0;i<lm.npcSpots.length;i++)mark(lm.npcSpots[i].x,lm.npcSpots[i].y,1);
  if(Array.isArray(lm.vaultEntries))for(let i=0;i<lm.vaultEntries.length;i++){
   const v=lm.vaultEntries[i];mark(v.x,v.y,1);
   addLight(v.x,v.y,44,"168,204,255",0.22,2.2,i,"vault");
  }
  if(s.campSpot)mark(s.campSpot.x,s.campSpot.y,1);
  if(lm.campSpot)mark(lm.campSpot.x,lm.campSpot.y,1);
  if(lm.fountain){mark(lm.fountain.x,lm.fountain.y,2);addLight(lm.fountain.x,lm.fountain.y,56,"164,224,255",0.18,2.0,0,"fountain");}
  if(lm.centralAltar){mark(lm.centralAltar.x,lm.centralAltar.y,2);addLight(lm.centralAltar.x,lm.centralAltar.y,66,"182,226,255",0.24,2.0,0.4,"altar");}
  if(lm.astralSphere){markBox(lm.astralSphere,1);mark(lm.astralSphere.x,lm.astralSphere.y,1);addLight(lm.astralSphere.x+0.5,lm.astralSphere.y+0.5,86,"204,226,255",0.24,1.8,0.2,"sphere");}
  if(lm.observatoryBuilding){
   const ob=lm.observatoryBuilding;
   markBox(ob,0);
   if(Number.isFinite(ob.parvisX0))markBox({x0:ob.parvisX0,y0:ob.parvisY0,x1:ob.parvisX1,y1:ob.parvisY1},0);
  }
  if(lm.solarGate){
   const sg=lm.solarGate;
   markBox({x0:sg.x0-1,y0:sg.y,x1:sg.x1+1,y1:sg.y+3},0);
   addLight(sg.cx||Math.round((sg.x0+sg.x1)*0.5),sg.y+1,78,"255,218,116",0.26,2.2,0.8,"gate");
  }
  const al=lm.bossAltar||lm.altarSpot;
  if(al&&Number.isFinite(al.x)){
   mark(al.x,al.y,3);
   addLight(al.x,al.y,id==="sanctuaire_coeur"?116:76,"255,216,122",id==="sanctuaire_coeur"?0.30:0.20,2.1,0.5,"boss");
  }

  const idx={byKey,fenceSet,keepOut,lights};
  if(_idxCache)_idxCache.set(lm,idx);
  return idx;
 }

  /* 1. Sols nocturnes Forêt Bleue (façon Dojo) & Temple Céleste bleu nuit/or */
 function drawSanctuaireFloor(ctx,sx,sy,r,c,th,s,t){
  const id=resTh(th,s),h=tileHash(r,c,311);
  if(id==="sanctuaire_observatoire")return false;
  if(id==="sanctuaire_coeur")return false;
  const alt=((Math.sin(r*0.38+c*0.26)+Math.cos(r*0.21-c*0.35))>0.68);
  const wv=((r*7+c*13)&3);
  if(id==="sanctuaire_bosquet"||id==="sanctuaire_parvis"||id==="sanctuaire_jardins"){
   const isJ=id==="sanctuaire_jardins",isP=id==="sanctuaire_parvis";
   const b=isJ?(alt?"#1c4a52":"#153b46"):(alt?"#1a3b52":"#152e44");
   const hi=isJ?"rgba(253,224,71,.07)":"rgba(56,189,248,.11)";
   const sh="rgba(5,14,28,.22)";
   fr(ctx,b,sx,sy,T,T);
   if(wv===0)fr(ctx,hi,sx+2,sy+2,T-4,T-4);
   else if(wv===2)fr(ctx,sh,sx,sy+T-4,T,4);
   if(isP&&((r+c)&1)===0&&r>=10&&r<=30&&c>=10&&c<=30){
    fr(ctx,"rgba(125,211,252,.07)",sx,sy,T,1);
    fr(ctx,"rgba(5,12,28,.18)",sx,sy+T-1,T,1);
   }
   if(h%13===0)el(ctx,isJ?"rgba(253,224,71,.18)":"rgba(103,232,249,.20)",sx+7+(h%18),sy+7+((h>>4)%16),3.4,2.1);
   if(h%11===0){
    fr(ctx,isJ?"rgba(94,234,212,.22)":"rgba(56,189,248,.22)",sx+5+(h%20),sy+6+((h>>3)%18),2,4);
    fr(ctx,isJ?"rgba(254,240,138,.20)":"rgba(186,230,253,.20)",sx+7+(h%20),sy+8+((h>>3)%18),2,3);
   }
   if(h%29===0){
    const tw=osc(t,1.9+(h%3)*0.3,r+c*2);
    if(tw>0.4)fr(ctx,`rgba(${isJ?"254,240,138":"165,243,252"},${(0.24+0.34*tw).toFixed(2)})`,sx+12+(h%8),sy+12+((h>>2)%8),2,2);
   }
   return true;
  }
  if(id==="sanctuaire_voutes"){
   const b=alt?"#303368":"#262854";
   fr(ctx,b,sx,sy,T,T);
   fr(ctx,"rgba(196,181,253,.14)",sx,sy,T,1);
   fr(ctx,"rgba(8,10,28,.34)",sx,sy+T-1,T,1);
   fr(ctx,"rgba(8,10,28,.22)",sx+((r&1)?15:0),sy,1,T);
   if((r+c)%4===0)fr(ctx,"rgba(167,139,250,.09)",sx+4,sy+4,T-8,T-8);
   if(h%15===0){
    const tw=osc(t,1.7+(h%3)*0.3,r*2+c);
    star4(ctx,sx+10+(h%12),sy+10+((h>>4)%12),1.7+tw*1.2,`rgba(216,198,255,${(0.26+0.32*tw).toFixed(2)})`);
   }
   return true;
  }
  const warm=(id==="sanctuaire_cloitre"||id==="sanctuaire_vestibule");
  const b=warm?(alt?"#2e3561":"#252b52"):(id==="sanctuaire_miroir"?(alt?"#21365e":"#192a4c"):(id==="sanctuaire_pont"?(alt?"#263864":"#1c2c4e"):(alt?"#22355c":"#1c2c4e")));
  const hi=warm?"rgba(253,230,138,.16)":"rgba(148,210,255,.16)";
  const gr="rgba(8,14,32,.36)";
  const gr2=warm?"rgba(253,224,71,.07)":"rgba(96,190,255,.08)";
  fr(ctx,b,sx,sy,T,T);
  fr(ctx,hi,sx,sy,T,1);
  fr(ctx,gr,sx,sy+T-1,T,1);
  fr(ctx,gr,sx+((r&1)?16:0),sy,1,T);
  if(wv===1)fr(ctx,gr2,sx+3,sy+3,T-6,T-6);
  if(id==="sanctuaire_colonnes"&&s&&s.landmarks&&s.landmarks.observatoryBuilding&&inBox(s.landmarks.observatoryBuilding,c,r,0)){
   fr(ctx,"rgba(125,211,252,.14)",sx,sy,T,T);
  }
  if(id==="sanctuaire_miroir"||id==="sanctuaire_pont"){
   fr(ctx,"rgba(125,211,252,.07)",sx,sy,T,T);
   if(h%11===0){
    const tw=osc(t,2.0,r*1.1+c*0.7);
    if(tw>0.30)star4(ctx,sx+8+(h%16),sy+8+((h>>4)%16),1.5+tw*1.1,`rgba(220,244,255,${(0.24+0.36*tw).toFixed(2)})`);
   }
  }else if(h%19===0){
   fr(ctx,warm?"rgba(253,230,138,.24)":"rgba(168,224,255,.22)",sx+10+(h%12),sy+10+((h>>3)%12),2.5,2.5);
  }else if(h%31===0){
   fr(ctx,warm?"rgba(251,191,36,.16)":"rgba(125,211,252,.16)",sx+4,sy+4,T-8,1);
  }
  return true;
 }

  /* 2. Chemins lunaires/or & grands escaliers saphir/indigo */
 function drawStair(ctx,sx,sy,r,c,box,id,t){
  const P=prof(id),lx=c-box.x0,ly=r-box.y0,hR=Math.max(1,box.y1-box.y0+1);
  const gold=(id==="sanctuaire_cloitre"||id==="sanctuaire_vestibule"||id==="sanctuaire_coeur");
  const bc=gold?"#464e82":"#3b598a",hi=gold?"#646da8":"#5a7db0",sh=gold?"#212548":"#1c2d4d",rc=gold?"#f5d378":"#7dd3fc";
  fr(ctx,bc,sx,sy,T,T);
  for(let i=0;i<3;i++){
   const yy=sy+Math.round(i*T/3),hh=Math.round(T/3);
   fr(ctx,(i+ly)&1?hi:bc,sx,yy,T,hh-2);
   fr(ctx,sh,sx,yy+hh-2,T,2);
   fr(ctx,gold?"rgba(253,230,138,.22)":"rgba(186,230,253,.22)",sx+2,yy+1,T-4,1.5);
  }
  if(lx===0){fr(ctx,sh,sx,sy,4,T);fr(ctx,rc,sx+1,sy,2,T);fr(ctx,P.bc,sx+4,sy,1,T);}
  if(lx===box.x1-box.x0){fr(ctx,sh,sx+T-4,sy,4,T);fr(ctx,rc,sx+T-3,sy,2,T);fr(ctx,P.bc,sx+T-5,sy,1,T);}
  if(ly===0)fr(ctx,`rgba(${gold?"253,224,71":"125,211,252"},${(0.38+0.14*osc(t,2,c)).toFixed(2)})`,sx+(lx?0:4),sy,T-(lx===0||lx===box.x1-box.x0?4:0),3);
  if(ly===hR-1)fr(ctx,"rgba(8,14,32,.36)",sx,sy+T-2,T,2);
  return true;
 }
 function drawSanctuairePath(ctx,sx,sy,r,c,nb,th,s,t){
  const id=resTh(th,s),lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
  if(st)return drawStair(ctx,sx,sy,r,c,st,id,t);
  const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
  const gold=(id==="sanctuaire_cloitre"||id==="sanctuaire_vestibule"||id==="sanctuaire_coeur");
  const base=gold?"#3b4272":"#324d78";
  const hi=gold?"#fef08a":"#93c5fd";
  const trim=gold?"rgba(253,224,71,.68)":"rgba(125,211,252,.62)";
  fr(ctx,base,sx,sy,T,T);
  fr(ctx,"rgba(255,255,255,.11)",sx,sy,T,1);
  fr(ctx,"rgba(8,14,32,.24)",sx,sy+T-1,T,1);
  if(((r+c)&1)===0)fr(ctx,gold?"rgba(253,224,71,.07)":"rgba(125,211,252,.07)",sx+3,sy+3,T-6,T-6);
  if(!n){fr(ctx,trim,sx,sy,T,2);fr(ctx,hi,sx,sy+2,T,1);}
  if(!sv){fr(ctx,trim,sx,sy+T-2,T,2);}
  if(!w){fr(ctx,trim,sx,sy,2,T);fr(ctx,hi,sx+2,sy,1,T);}
  if(!e){fr(ctx,trim,sx+T-2,sy,2,T);}
  if(tileHash(r,c,173)%9===0){
   el(ctx,`rgba(${gold?"253,224,71":"148,224,255"},${(0.24+0.12*osc(t,2,r+c)).toFixed(2)})`,sx+16,sy+16,2.8,2.8);
  }
  if(id==="sanctuaire_vestibule"&&lm&&lm.solarGate&&r<=lm.solarGate.y+3&&c>=lm.solarGate.x0&&c<=lm.solarGate.x1){
   fr(ctx,`rgba(253,224,71,${(0.22+0.09*osc(t,2.4,c)).toFixed(2)})`,sx,sy,T,T);
  }
  return true;
 }

  /* 3. Mer de nuages parallaxe, îlots lointains, rebords rocheux & cascades lumineuses (v79f) */
 const VP=256,VS=VP+T,_voidLayers=Object.create(null);
 function mkTiledLayer(fn){
  if(typeof document==="undefined")return null;
  const b=document.createElement("canvas");b.width=VP;b.height=VP;
  const bc=b.getContext("2d");if(!bc)return null;
  const st=cb=>{for(let oy=-VP;oy<=VP;oy+=VP)for(let ox=-VP;ox<=VP;ox+=VP)cb(ox,oy);};
  fn(bc,st);
  const c=document.createElement("canvas");c.width=VS;c.height=VS;
  const cc=c.getContext("2d");if(!cc)return null;
  cc.drawImage(b,0,0);cc.drawImage(b,VP,0);cc.drawImage(b,0,VP);cc.drawImage(b,VP,VP);
  return c;
 }
 function getVoidLayers(kind){
  if(_voidLayers[kind]!==undefined)return _voidLayers[kind];
  if(typeof document==="undefined")return(_voidLayers[kind]=null);
  const p=kind==="ether_p";
  const far=mkTiledLayer((o,st)=>{
   fr(o,p?"#0c0728":"#060e26",0,0,VP,VP);
   const n1=p?"rgba(167,139,250,.11)":"rgba(56,189,248,.10)",n2=p?"rgba(245,211,120,.05)":"rgba(129,140,248,.09)";
   const nebs=[[52,44,96,34,n1],[184,118,104,36,n2],[112,212,92,32,n1],[214,26,74,26,n2]];
   for(let i=0;i<nebs.length;i++){const n=nebs[i];st((ox,oy)=>el(o,n[4],n[0]+ox,n[1]+oy,n[2],n[3]));}
   // Lointain lit continu de nuages bas
   const beds=[[28,92,76,22],[138,84,84,24],[228,108,70,20],[48,196,86,26],[154,216,92,26],[232,198,74,22]];
   for(let i=0;i<beds.length;i++){
    const b=beds[i];
    st((ox,oy)=>el(o,p?"rgba(32,20,86,.62)":"rgba(18,36,84,.62)",b[0]+ox,b[1]+oy+5,b[2],b[3]));
    st((ox,oy)=>el(o,p?"rgba(52,35,126,.50)":"rgba(30,58,122,.50)",b[0]+ox,b[1]+oy,b[2]*0.9,b[3]*0.78));
   }
   for(let i=0;i<44;i++){
    const h=tileHash(i,p?91:43,607),x=h%VP,y=(h>>>8)%VP,m=i%6;
    const col=m===0?"#fde68a":m<3?"#bae6fd":"#fff";
    if(i%6===0)star4(o,x,y,1.5+(i%2)*0.7,col);
    else fr(o,col,x,y,m===1?2:1,m===1?2:1);
   }
   // Petits îlots flottants au loin en contrebas (idée #3)
   const isles=[[54,48,18,12,0],[162,38,14,10,1],[214,124,20,14,0],[82,158,16,11,1],[192,214,15,10,0],[24,226,13,9,1]];
   for(let i=0;i<isles.length;i++){
    const [ix,iy,iw,ih,tp]=isles[i],hw=iw>>1;
    st((ox,oy)=>{
     const cx=ix+ox,cy=iy+oy;
     el(o,p?"rgba(196,181,253,.13)":"rgba(125,211,252,.12)",cx,cy+5,iw*0.85,ih*0.65);
     o.fillStyle=p?"#1d1546":"#132248";
     o.beginPath();o.moveTo(cx-hw,cy);o.lineTo(cx+hw,cy);o.lineTo(cx+hw*0.58,cy+ih*0.58);o.lineTo(cx+1,cy+ih);o.lineTo(cx-hw*0.42,cy+ih*0.7);o.closePath();o.fill();
     o.fillStyle=p?"#2d2268":"#1f3668";
     o.beginPath();o.moveTo(cx-hw,cy);o.lineTo(cx+1,cy);o.lineTo(cx-1,cy+ih*0.85);o.lineTo(cx-hw*0.48,cy+ih*0.55);o.closePath();o.fill();
     fr(o,p?"#120c2e":"#0b1430",cx-1,cy+ih+2,3,2);
     fr(o,p?"#4d3c8c":"#245f7a",cx-hw,cy-2,iw,3);
     fr(o,p?"#fde68a":"#7dd3fc",cx-hw+1,cy-2,iw-2,1);
     if(tp===0){fr(o,p?"#e9d5ff":"#bae6fd",cx-1,cy-5,2,4);fr(o,"#fff",cx-1,cy-5,1,2);}
     else{fr(o,p?"#6f5cb0":"#3f588a",cx-3,cy-6,2,5);fr(o,p?"#6f5cb0":"#3f588a",cx+2,cy-5,2,4);fr(o,p?"#fde68a":"#67e8f9",cx-1,cy-3,2,1);}
    });
   }
  });
  const mid=mkTiledLayer((o,st)=>{
   // Nappes de nuages larges et reliées façon mer de nuages peinte
   const banks=[[34,76,1.05],[124,96,1.18],[226,82,1.0],[66,184,1.22],[176,204,1.15],[12,210,0.95]];
   const puffs=[[-44,4,26,11],[-18,-3,32,14],[10,-6,34,15],[38,2,28,12],[60,7,22,9],[-6,6,30,11]];
   const sh=p?"rgba(22,14,62,.68)":"rgba(12,26,62,.68)";
   const bd=p?"rgba(66,50,136,.56)":"rgba(42,78,142,.58)";
   const hi=p?"rgba(170,152,248,.34)":"rgba(134,198,250,.36)";
   const gd=p?"rgba(253,224,132,.18)":"rgba(248,224,152,.16)";
   for(let i=0;i<banks.length;i++){
    const [bx,by,sc]=banks[i];
    st((ox,oy)=>{for(let j=0;j<puffs.length;j++){const q=puffs[j];el(o,sh,bx+ox+q[0]*sc,by+oy+q[1]*sc+6,q[2]*sc*1.08,q[3]*sc);}});
    st((ox,oy)=>{for(let j=0;j<puffs.length;j++){const q=puffs[j];el(o,bd,bx+ox+q[0]*sc,by+oy+q[1]*sc,q[2]*sc,q[3]*sc*0.9);}});
    st((ox,oy)=>{for(let j=1;j<4;j++){const q=puffs[j];el(o,hi,bx+ox+q[0]*sc,by+oy+q[1]*sc-4,q[2]*sc*0.72,q[3]*sc*0.46);}});
    st((ox,oy)=>{el(o,gd,bx+ox+6*sc,by+oy-10*sc,22*sc,3.5*sc);});
   }
  });
  const near=mkTiledLayer((o,st)=>{
   const wisp=p?"rgba(218,202,255,.11)":"rgba(186,228,255,.11)";
   const ws=[[56,34,46,6],[186,122,52,7],[104,218,48,6]];
   for(let i=0;i<ws.length;i++){
    const w=ws[i];
    st((ox,oy)=>{el(o,wisp,w[0]+ox,w[1]+oy,w[2],w[3]);el(o,wisp,w[0]+ox+18,w[1]+oy-2,w[2]*0.65,w[3]*0.72);el(o,wisp,w[0]+ox-16,w[1]+oy+2,w[2]*0.55,w[3]*0.6);});
   }
  });
  return(_voidLayers[kind]={far,mid,near});
 }
 function isCascadeSource(s,r,c){
  if(!s||!s.grid||getCell(s,r,c)!==T_HAZARD)return false;
  if(isWater(s,r-1,c)||getCell(s,r-1,c)===T_PASSAGE||isBridge(s,r-1,c))return false;
  if(isBridge(s,r,c-1)||isBridge(s,r,c+1))return false;
  if(getCell(s,r+1,c)!==T_HAZARD||getCell(s,r+2,c)!==T_HAZARD)return false;
  return((c%7)===(tileHash(r,0,829)%7))&&(tileHash(r,c,853)%3!==0);
 }
 function drawCascadeSegment(ctx,sx,sy,seg,t,ethP,warm,ph){
  const glowRgb=(ethP||warm)?"224,200,255":"103,232,249";
  const cOut=(ethP||warm)?"#c4b5fd":"#7dd3fc",cMid=(ethP||warm)?"#fde68a":"#bae6fd",cHi="#f0f9ff";
  const sp=((t||0)*46+ph*11)%16;
  if(seg===0){
   el(ctx,`rgba(${glowRgb},.34)`,sx+16,sy+2,9,3.5);
   fr(ctx,cOut,sx+10,sy,12,T);
   fr(ctx,cMid,sx+12,sy,8,T);
   fr(ctx,cHi,sx+15,sy,2,T);
   fr(ctx,"rgba(255,255,255,.78)",sx+11,sy+Math.round(sp),2,6);
   fr(ctx,"rgba(255,255,255,.72)",sx+18,sy+Math.round((sp+8)%16)+10,2,6);
   drawGlow(ctx,sx+16,sy+14,18,glowRgb,0.22);
  }else if(seg===1){
   fr(ctx,cOut,sx+11,sy,10,18);
   fr(ctx,cMid,sx+13,sy,6,16);
   fr(ctx,cHi,sx+15,sy,2,14);
   fr(ctx,"rgba(255,255,255,.66)",sx+12,sy+Math.round(sp*0.7),2,5);
   const p1=Math.sin((t||0)*3.2+ph)*2.5;
   el(ctx,`rgba(${glowRgb},.30)`,sx+16,sy+21,13+Math.abs(p1)*0.6,7);
   el(ctx,"rgba(240,249,255,.48)",sx+12+p1*0.4,sy+20,6,3.5);
   el(ctx,"rgba(240,249,255,.42)",sx+20-p1*0.4,sy+22,6,3.2);
   for(let i=0;i<3;i++){
    const dy=((t||0)*30+i*7+ph)%14;
    fr(ctx,i&1?cHi:cMid,sx+11+i*5,sy+14+Math.round(dy),2,2);
   }
   star4(ctx,sx+16,sy+21,1.6+osc(t,3.4,ph)*1.4,cHi);
  }else{
   el(ctx,`rgba(${glowRgb},.18)`,sx+16,sy+6,11,5);
   for(let i=0;i<2;i++){
    const dy=((t||0)*24+i*9+ph)%14;
    fr(ctx,`rgba(240,249,255,${(0.55-dy/28).toFixed(2)})`,sx+13+i*6,sy+Math.round(dy),2,2);
   }
  }
 }
 function drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc){
  const id=resTh(th,s),P=prof(id),nW=isWater(s,r-1,c),sW=isWater(s,r+1,c),wW=isWater(s,r,c-1),eW=isWater(s,r,c+1);
  const ethP=P.w==="ether_p",warm=(id==="sanctuaire_cloitre"||id==="sanctuaire_vestibule"||id==="sanctuaire_coeur"||id==="sanctuaire_voutes");
  const L=getVoidLayers(ethP?"ether_p":"ether_b"),h=tileHash(r,c,409);
  if(L&&L.far){
   const camX=(rc&&Number.isFinite(rc.camX))?rc.camX:(c*T-sx);
   const camY=(rc&&Number.isFinite(rc.camY))?rc.camY:(r*T-sy);
   const blitL=(img,dp,vx,vy)=>{
    if(!img)return;
    const u=(((Math.round(sx+camX*dp+(t||0)*vx))%VP)+VP)%VP;
    const v=(((Math.round(sy+camY*dp+(t||0)*vy))%VP)+VP)%VP;
    ctx.drawImage(img,u,v,T,T,sx,sy,T,T);
   };
   blitL(L.far,0.24,-3.2,-0.5);
   blitL(L.mid,0.50,-8.5,-1.3);
   blitL(L.near,0.72,-14.5,-2.0);
  }else{
   fr(ctx,ethP?"#10092e":"#070f2b",sx,sy,T,T);
  }
  if(nW&&sW&&wW&&eW&&h%5===0){
   const tw=osc(t,1.9+(h%4)*0.3,h&63);
   if(tw>0.48)star4(ctx,sx+5+(h%22),sy+5+((h>>5)%22),1.5+tw*1.1,`rgba(${h%3===0?"253,230,138":"214,240,255"},${((tw-0.42)*1.5).toFixed(2)})`);
  }
  // Rebords rocheux & cristaux d'îles flottantes plongeant dans les nuages (idée #2)
  const rimHi=warm?"#f5d378":"#7dd3fc";
  const rTop=ethP?"#3c3272":"#2e4678",rMid=ethP?"#2c235a":"#233764",rDk=ethP?"#1e1745":"#17274c",rDeep=ethP?"#120d30":"#0e1936";
  const mist=ethP?"rgba(196,181,253,.24)":"rgba(148,214,255,.22)";
  const vein=ethP?"#c4b5fd":warm?"#fde047":"#67e8f9";
  if(!nW){
   const nL=!isWater(s,r-1,c-1),nR=!isWater(s,r-1,c+1),bh=tileHash(r,c,733);
   const joinR2=sW&&getCell(s,r+1,c)===T_HAZARD&&getCell(s,r-1,c)!==T_BRIDGE&&getCell(s,r,c)===T_HAZARD;
   const bDep=joinR2?T:(20+(bh%7)-(nL?0:4)-(nR?0:4));
   // Masse rocheuse continue sombre + gradins stratifiés asymétriques
   fr(ctx,rDeep,sx,sy+3,T,bDep-3);
   fr(ctx,rDk,sx,sy+3,T,Math.max(8,bDep-8));
   fr(ctx,rTop,sx,sy+3,T,4);
   const segs=3,sw=[11+(bh&3),10+((bh>>2)&3),T];
   let px=sx;
   for(let i=0;i<segs;i++){
    const ch=tileHash(r,c*5+i,733),w=i<2?sw[i]:Math.max(4,sx+T-px);
    const tap=(i===0&&!nL?5:i===2&&!nR?5:0),dep=joinR2?T:Math.max(11,18+(ch%10)-tap);
    fr(ctx,i&1?rMid:rDk,px,sy+5,w,Math.max(5,dep-7));
    fr(ctx,rDeep,px,sy+dep-2,w,joinR2?2:4);
    if(ch%2===0)fr(ctx,"rgba(148,184,235,.14)",px+1,sy+8+(ch%4),w-2,1);
    fr(ctx,"rgba(6,10,24,.42)",px,sy+5,1,dep-3);
    if(ch%5===0){
     const va=(0.55+0.4*osc(t,2.2,ch)).toFixed(2);
     ctx.fillStyle=`rgba(${ethP?"196,181,253":warm?"253,224,71":"103,232,249"},${va})`;
     ctx.fillRect(px+Math.max(1,(w>>1)-1),sy+9+(ch%5),2,5);
    }
    px+=w;
   }
   // Lueur de brume douce continue sous le rebord (ou au raccord rangée 2)
   if(!joinR2)el(ctx,mist,sx+16,sy+bDep+1,20,5);
   fr(ctx,rimHi,sx,sy,T,2);fr(ctx,"#0a1228",sx,sy+2,T,1);
  }else if(sW&&!isWater(s,r-2,c)&&getCell(s,r-1,c)!==T_BRIDGE&&getCell(s,r,c)===T_HAZARD){
   // Pointes rocheuses & cristaux reliés directement sous la rangée 1
   const ch0=tileHash(r-1,c,733),xOff=(ch0%4);
   ctx.fillStyle=rDeep;
   ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+T,sy);ctx.lineTo(sx+26-xOff,sy+5+(ch0%4));ctx.lineTo(sx+16,sy+9+(ch0%6));ctx.lineTo(sx+6+xOff,sy+4+((ch0>>2)%4));ctx.closePath();ctx.fill();
   if(ch0%3===0)fr(ctx,vein,sx+15,sy+1,2,Math.max(3,5+(ch0%4)));
   el(ctx,mist,sx+16,sy+8+(ch0%4),18,4);
  }
  if(!sW){fr(ctx,mist,sx,sy+T-6,T,2);fr(ctx,rDk,sx,sy+T-4,T,3);fr(ctx,rimHi,sx,sy+T-1,T,1);}
  if(!wW){fr(ctx,rimHi,sx,sy,2,T);fr(ctx,rMid,sx+2,sy,3,T);fr(ctx,mist,sx+5,sy,2,T);}
  if(!eW){fr(ctx,mist,sx+T-7,sy,2,T);fr(ctx,rMid,sx+T-5,sy,3,T);fr(ctx,rimHi,sx+T-2,sy,2,T);}
  // Cascades lumineuses rares vers la mer de nuages (idée #5)
  if(getCell(s,r,c)===T_HAZARD){
   if(isCascadeSource(s,r,c))drawCascadeSegment(ctx,sx,sy,0,t,ethP,warm,c*1.7+r*0.9);
   else if(isCascadeSource(s,r-1,c))drawCascadeSegment(ctx,sx,sy,1,t,ethP,warm,c*1.7+(r-1)*0.9);
   else if(isCascadeSource(s,r-2,c))drawCascadeSegment(ctx,sx,sy,2,t,ethP,warm,c*1.7+(r-2)*0.9);
  }
  return true;
 }

  /* 4. Ponts cristallins auto-orientés (0 rambarde en travers sur !nB && !sB) */
 function drawSanctuaireBridge(ctx,sx,sy,r,c,t,nb,th,s,rc){
  const id=resTh(th,s),P=prof(id);
  drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,id,s,rc);
  const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
  const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
  const isH=(!nB&&!sB)?true:(!wB&&!eB)?false:((wB||eB)&&!(nB&&sB));
  const g=P.br==="crystal_g",v=P.br==="crystal_v";
  const dk=g?"#efe3c8":v?"#ccd6f2":"#d8eaf9",da=g?"#dfd0ad":v?"#b6c2e6":"#bed8f2";
  const hi=g?"#fff8e6":"#f2f8ff",rl=g?"#d8b45c":v?"#8fa2dc":"#7cb8e4",ed=g?"#7c6232":v?"#3c4678":"#32587c";
  const glow=`rgba(${g ? "255,228,150" : "180,224,255"},${(0.12 + 0.08 * osc(t, 2.2, r * 0.5 + c * 0.5)).toFixed(2)})`;
  if(isH){
   const tr=!nB&&!nW?4:0,br=!sB&&!sW?4:0,y0=sy+tr,hh=T-tr-br;
   fr(ctx,"rgba(12,18,44,.38)",sx,sy+T-2,T,3);
   for(let i=0;i<4;i++){fr(ctx,i&1?da:dk,sx+i*8,y0,8,hh);fr(ctx,"rgba(255,255,255,.22)",sx+i*8,y0+1,7,1);}
   fr(ctx,glow,sx,y0+Math.round(hh*0.35),T,5);
   if(tr){fr(ctx,ed,sx,sy,T,5);fr(ctx,rl,sx,sy+1,T,3);fr(ctx,hi,sx,sy+1,T,1);}
   if(br){fr(ctx,ed,sx,sy+T-5,T,5);fr(ctx,rl,sx,sy+T-4,T,3);fr(ctx,hi,sx,sy+T-4,T,1);}
   if((tr||br)&&(!wB||!eB)){
    const px=!wB?sx+1:sx+T-5;
    if(tr){fr(ctx,ed,px,sy-1,4,6);fr(ctx,hi,px+1,sy,2,2);}
    if(br){fr(ctx,ed,px,sy+T-6,4,6);fr(ctx,hi,px+1,sy+T-5,2,2);}
   }
  }else{
   const lr=!wB&&!wW?4:0,rr=!eB&&!eW?4:0,x0=sx+lr,ww=T-lr-rr;
   fr(ctx,"rgba(12,18,44,.32)",sx+T-2,sy,3,T);
   for(let i=0;i<4;i++){fr(ctx,i&1?da:dk,x0,sy+i*8,ww,8);fr(ctx,"rgba(255,255,255,.22)",x0+1,sy+i*8,ww-2,1);}
   fr(ctx,glow,x0+Math.round(ww*0.35),sy,5,T);
   if(lr){fr(ctx,ed,sx,sy,5,T);fr(ctx,rl,sx+1,sy,3,T);fr(ctx,hi,sx+1,sy,1,T);}
   if(rr){fr(ctx,ed,sx+T-5,sy,5,T);fr(ctx,rl,sx+T-4,sy,3,T);fr(ctx,hi,sx+T-4,sy,1,T);}
   if((lr||rr)&&(!nB||!sB)){
    const py=!nB?sy+1:sy+T-5;
    if(lr){fr(ctx,ed,sx-1,py,6,4);fr(ctx,hi,sx,py+1,2,2);}
    if(rr){fr(ctx,ed,sx+T-6,py,6,4);fr(ctx,hi,sx+T-5,py+1,2,2);}
   }
  }
  return true;
 }

  /* 5. Murs célestes, alcôves animées, blasons & terrasses fleuries (zéro gris) */
 function drawSanctuaireWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
  if(s&&isBorderExitOpening(s,r,c))return true;
  if(s){nW=isWall(s,r-1,c);sW=isWall(s,r+1,c);wW=isWall(s,r,c-1);eW=isWall(s,r,c+1);}
  const id=resTh(th,s),P=prof(id),W=WP[P.wall]||WP.marble_gold,h=tileHash(r,c,521);
  if(id==="sanctuaire_observatoire"){
   if(!spr(ctx,!sW?"s8.obs_wall_bb":!nW?"s8.obs_wall_bt":"s8.obs_wall_bm",sx,sy,T,T)){
    fr(ctx,W.top,sx,sy,T,T);
    if(!sW){fr(ctx,W.f,sx,sy+12,T,20);fr(ctx,W.b,sx,sy+29,T,3);}
   }
   if(!sW){
    fr(ctx,W.trim,sx,sy+11,T,2);
    if(c % 4===1&&c>=4&&c<=17)sprClean(ctx,"s8.obs_win_1",sx+4,sy+2,24,26);
   }
   if(!nW)fr(ctx,W.hi,sx,sy,T,2);
   if(!wW)fr(ctx,W.rim,sx,sy,2,T);
   if(!eW)fr(ctx,W.rim,sx+T-2,sy,2,T);
   return true;
  }
  const tk=!sW?(P.wall==="terrace_blue"?"s8.ledge_v_0":P.wall==="terrace_gold"?"s8.ledge_r_0":null):null;
  fr(ctx,W.top,sx,sy,T,T);
  if(h % 3===0)fr(ctx,W.glow,sx+2,sy+2,T-4,3);
  if(sW){
   fr(ctx,"rgba(255,255,255,.06)",sx+(h&7),sy+6,12,6);
   fr(ctx,"rgba(18,22,48,.10)",sx,sy+T-2,T,2);
   if(P.lush&&h % 13===0)sprClean(ctx,(P.cool?FLW_B:FLW_P)[h % 6],sx+8,sy+8,16,16);
   else if(P.abyss&&h % 17===0)fr(ctx,`rgba(212,232,255,${(0.24 + 0.14 * osc(t, 1.8, h)).toFixed(2)})`,sx+10+(h % 8),sy+10+((h>>3)% 8),2,2);
  }else{
   if(tk&&spr(ctx,tk,sx,sy,T,14))fr(ctx,W.f,sx,sy+14,T,18);
   else{
    fr(ctx,W.hi,sx,sy,T,3);fr(ctx,W.trim,sx,sy+11,T,3);
    fr(ctx,W.f,sx,sy+14,T,11);fr(ctx,W.f2,sx,sy+25,T,5);fr(ctx,W.b,sx,sy+30,T,2);
   }
   fr(ctx,W.rim,sx+(c&1?15:7),sy+14,1,16);
   fr(ctx,W.rim,sx+(c&1?29:23),sy+14,1,16);
   if((id==="sanctuaire_voutes"||id==="sanctuaire_pont")&&c % 7===3){
    const af=(Math.floor((t||0)*3)+c)&3;
    if(!sprClean(ctx,(P.violet?"s8.alc_vb_":"s8.alc_ro_")+af,sx+8,sy+2,16,30)){
     fr(ctx,W.b,sx+8,sy+15,16,15);
     fr(ctx,"rgba(154,186,255,.32)",sx+10,sy+17,12,11);
    }
   }else if((id==="sanctuaire_parvis"||id==="sanctuaire_vestibule"||id==="sanctuaire_cloitre"||id==="sanctuaire_colonnes")&&c % 6===3){
    const cr=(P.cool?CREST_S:CREST_W)[(r+c)% 5];
    sprClean(ctx,cr,sx+8,sy+13,16,16);
   }else if(id==="sanctuaire_vestibule"&&c % 4===2){
    fr(ctx,W.b,sx+8,sy+15,16,15);
    fr(ctx,"rgba(255,222,126,.34)",sx+10,sy+17,12,11);
   }
   if(id==="sanctuaire_bosquet"||id==="sanctuaire_jardins"){
    fr(ctx,W.hi,sx,sy+10,T,2);
    fr(ctx,id==="sanctuaire_bosquet"?"rgba(116,228,248,.24)":"rgba(248,224,132,.24)",sx+3,sy+15,T-6,3);
    if(h % 5===0)sprClean(ctx,(P.cool?MUSH_B:MUSH_A)[h&3],sx+4+(h % 10),sy-2,16,16);
   }
   fr(ctx,"rgba(12,16,38,.20)",sx,sy+T-1,T,1);
  }
  if(!nW)fr(ctx,W.hi,sx,sy,T,2);
  if(!wW){fr(ctx,W.rim,sx,sy,2,T);fr(ctx,W.hi,sx+2,sy,1,T);}
  if(!eW){fr(ctx,W.rim,sx+T-2,sy,2,T);fr(ctx,W.b,sx+T-1,sy,1,T);}
  return true;
 }

  /* 6. DÉCORS B3 — ARBRES, BUISSONS, FLEURS, OBÉLISQUES, PILIERS, STATUES, TOURS, CRISTAUX, BRASIERS, LANTERNES, BANNIÈRES, PANNEAUX, PROPS */
 function drawTree(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),h=tileHash(r,c,701),kd=(it&&it.kind)||(P.cool?"dojo_blue":"golden");
  const isMush=kd==="mushroom"||kd==="purple";
  const isGold=kd==="golden";
  const isBlue=kd==="dojo_blue"||kd==="azure"||kd==="blue"||(!isGold&&!isMush&&P.cool);
  const sw=Math.sin((t||0)*1.1+c*0.8+r*0.4)*0.7;
  drawShadow(ctx,sx+16,sy+27,17,7,0.38);
  drawGlow(ctx,sx+16,sy-2,isBlue?34:28,isMush?"196,156,255":isBlue?"56,189,248":"255,222,126",(isBlue?0.24:0.22)+0.08*osc(t,1.7,h));
  let drawn=false;
  if(isBlue&&!isMush){
   const dk=DOJO_TREES[h&1];
   if(spr(ctx,dk,sx-6+sw*0.4,sy-30,44,62))drawn=true;
  }
  if(!drawn){
   const list=isMush||P.violet?T_PURP:(isBlue?(h%4===0?T_WBLUE:T_BLUE):T_GOLD);
   const key=list[h%list.length];
   const a=getAtlas();
   if(a&&a.isReady&&a.isReady(key)){
    if(!_clean[key])sprClean(ctx,key,-9999,-9999,1,1);
    const e=_clean[key];
    if(e&&e.w>=48&&e.h>=64){
     ctx.imageSmoothingEnabled=false;
     const dx=Math.round(sx-8+sw*0.5),dy=Math.round(sy-31);
     ctx.drawImage(e.c,1,49,48,16,dx,dy+43,48,16);
     ctx.drawImage(e.c,1,1,48,45,dx,dy,48,45);
     drawn=true;
    }
   }
  }
  if(!drawn){
   fr(ctx,"#3f3548",sx+12,sy+8,8,19);
   el(ctx,isMush?"#6c4eb8":isBlue?"#1e4e7a":"#b88a34",sx+16,sy-2,18,16);
   el(ctx,isMush?"#c4b5fd":isBlue?"#38bdf8":"#fde047",sx+14,sy-6,11,9);
  }
  const tw1=osc(t,2.1+(h%3)*0.4,h&31),tw2=osc(t,2.5+((h>>2)%3)*0.3,(h>>4)&31);
  if(tw1>0.38){
   const col=`rgba(${isMush?"232,212,255":isBlue?"186,238,255":"255,244,178"},${((tw1-0.28)*1.2).toFixed(2)})`;
   star4(ctx,sx+5+(h%20)+sw,sy-18+((h>>3)%18),2.1,col);
  }
  if(tw2>0.52){
   fr(ctx,`rgba(${isBlue?"125,211,252":"254,240,138"},${((tw2-0.4)*1.3).toFixed(2)})`,sx+8+((h>>2)%18)-sw*0.6,sy-8+((h>>5)%16),2,2);
  }
 }
 function drawBush(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),h=tileHash(r,c,733),cool=P.cool||(it&&it.kind==="azure");
  drawShadow(ctx,sx+16,sy+26,11,5,0.28);
  const md=P.violet?"s8.pmush_md_0":cool?"s8.bmush_md_0":"s8.amush_md";
  const sm=(P.violet?MUSH_P:cool?MUSH_B:MUSH_A)[h&3];
  sprClean(ctx,md,sx+6,sy+1,18,28);
  sprClean(ctx,sm,sx+14,sy+12,16,16);
  if(osc(t,2.4,h)>0.5)fr(ctx,cool?"rgba(182,244,255,.8)":"rgba(255,238,162,.8)",sx+11+(h % 10),sy+9,2,2);
 }
 function drawFlower(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),h=tileHash(r,c,757);
  const list=(it&&it.kind==="purple")||P.violet?FLW_P:FLW_B;
  sprClean(ctx,list[h % list.length],sx+7,sy+9,18,18);
  if(osc(t,2.8,h)>0.62)fr(ctx,P.cool?"rgba(208,248,255,.85)":"rgba(255,244,176,.85)",sx+14+(h % 5),sy+12,2,2);
 }
 function drawObelisk(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),p=osc(t,2.0,c*0.7+r),cool=P.cool&&!P.arena;
  const base=cool?"#b8cae4":"#dfd1b6",lit=cool?"#eef6ff":"#fff7e2",sh=cool?"#55688c":"#8f7854";
  const rune=cool?`rgba(148,228,255,${(0.55 + 0.4 * p).toFixed(2)})`:`rgba(255,222,126,${(0.55 + 0.4 * p).toFixed(2)})`;
  drawShadow(ctx,sx+16,sy+27,13,6,0.36);
  if(!sprClean(ctx,cool?"s8.plinth_v":"s8.plinth_r",sx+6,sy+16,20,14)){
   fr(ctx,sh,sx+6,sy+22,20,6);fr(ctx,base,sx+7,sy+21,18,4);
  }
    // Fût d'obélisque biseauté + pyramidion lumineux
  ctx.fillStyle=sh;
  ctx.beginPath();ctx.moveTo(sx+10,sy+22);ctx.lineTo(sx+12,sy-10);ctx.lineTo(sx+20,sy-10);ctx.lineTo(sx+22,sy+22);ctx.closePath();ctx.fill();
  ctx.fillStyle=base;
  ctx.beginPath();ctx.moveTo(sx+11,sy+21);ctx.lineTo(sx+13,sy-9);ctx.lineTo(sx+19,sy-9);ctx.lineTo(sx+21,sy+21);ctx.closePath();ctx.fill();
  fr(ctx,lit,sx+12,sy-8,2,28);
  ctx.fillStyle=cool?"#7cc8f2":"#f2c864";
  ctx.beginPath();ctx.moveTo(sx+12,sy-10);ctx.lineTo(sx+16,sy-20);ctx.lineTo(sx+20,sy-10);ctx.closePath();ctx.fill();
  ctx.fillStyle=lit;
  ctx.beginPath();ctx.moveTo(sx+13,sy-10);ctx.lineTo(sx+16,sy-19);ctx.lineTo(sx+16,sy-10);ctx.closePath();ctx.fill();
    // Runes verticales pulsantes
  fr(ctx,rune,sx+15,sy-4,2,5);
  fr(ctx,rune,sx+15,sy+4,2,3);
  fr(ctx,rune,sx+14,sy+10,4,2);
  fr(ctx,rune,sx+15,sy+14,2,4);
  drawGlow(ctx,sx+16,sy-14,20,cool?"148,224,255":"255,222,126",0.22+0.1*p);
  if(p>0.72)star4(ctx,sx+16,sy-20,3.2,`rgba(255,252,232,${(0.65 * p).toFixed(2)})`);
 }
 function drawPillar(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),cool=P.cool||th==="sanctuaire_colonnes"||th==="sanctuaire_miroir";
  const key=cool?"s8.d_pillar_v":"s8.d_pillar_w";
  drawShadow(ctx,sx+16,sy+27,12,5,0.36);
  const sh=cool?"#4b5f86":"#786042",bd=cool?"#9db4d8":"#d8c6a6",hi=cool?"#e6f2ff":"#fff6e2",tr=cool?"#d8e8fa":"#f2cf74";
  // Socle solide ancré au sol (zéro point flottant dessous)
  fr(ctx,sh,sx+7,sy+23,18,5);fr(ctx,bd,sx+8,sy+21,16,3);fr(ctx,tr,sx+9,sy+20,14,1.5);
  let ok=false;
  const a=getAtlas();
  if(a&&a.isReady&&a.isReady(key)){
   if(!_clean[key])sprClean(ctx,key,-9999,-9999,1,1);
   const e=_clean[key];
   if(e&&e.w>=16&&e.h>=29){
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(e.c,1,1,16,29,Math.round(sx+6),Math.round(sy-17),20,38);
    ok=true;
   }
  }
  if(!ok){
   fr(ctx,sh,sx+9,sy-16,14,37);
   fr(ctx,bd,sx+10,sy-15,12,35);
   fr(ctx,hi,sx+11,sy-14,3,33);
  }
  fr(ctx,tr,sx+7,sy-19,18,3);fr(ctx,hi,sx+8,sy-19,16,1);
  const p=osc(t,1.5,c*0.9+r*0.5);
  fr(ctx,`rgba(${cool?"182,226,255":"255,226,136"},${(0.26+0.14*p).toFixed(2)})`,sx+9,sy-16,14,2);
 }
 function drawStatue(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),kd=(it&&it.kind)||"celestial";
  const cool=kd==="dreamer"||P.violet||th==="sanctuaire_miroir"||th==="sanctuaire_pont";
  const p=osc(t,1.7,c*0.6+r);
  drawShadow(ctx,sx+16,sy+28,13,5.5,0.36);
  if(!sprClean(ctx,cool?"s8.d_ped_v":"s8.d_ped_w",sx+5,sy+8,22,22)){
   fr(ctx,cool?"#5e74a0":"#9e855c",sx+6,sy+18,20,10);
  }
  if(!sprClean(ctx,cool?"s8.d_angel_v":"s8.d_angel_w",sx+4,sy-22,24,46)){
   el(ctx,cool?"#c9dcfa":"#f2e8d2",sx+16,sy+2,8,12);
   el(ctx,cool?"#edf5ff":"#fff8e8",sx+16,sy-10,5,5);
  }
    // Auréole céleste pulsante
  ctx.strokeStyle=cool?`rgba(176,226,255,${(0.45 + 0.3 * p).toFixed(2)})`:`rgba(255,224,132,${(0.48 + 0.3 * p).toFixed(2)})`;
  ctx.lineWidth=1.4;
  ctx.beginPath();ctx.ellipse(sx+16,sy-16,7.5,2.8,0,0,6.2832);ctx.stroke();
  drawGlow(ctx,sx+16,sy-12,20,cool?"172,220,255":"255,228,142",0.16+0.08*p);
 }
 function drawTower(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),cool=P.cool&&!P.arena,p=osc(t,2.0,r+c);
  const body=cool?"#8fa4c6":"#c8b392",hi=cool?"#e2efff":"#fff2d6",sh=cool?"#3e4f72":"#6c563a";
  drawShadow(ctx,sx+16,sy+28,16,7,0.38);
  fr(ctx,sh,sx+3,sy-22,26,50);
  fr(ctx,body,sx+5,sy-20,22,46);
  fr(ctx,hi,sx+6,sy-18,5,42);
  fr(ctx,"#f0ca6e",sx+4,sy-22,24,3);
  fr(ctx,"#f0ca6e",sx+4,sy+14,24,2);
    // Créneaux + fenêtre lumineuse
  for(let i=0;i<3;i++)fr(ctx,i===1?hi:body,sx+4+i*9,sy-28,6,7);
  fr(ctx,sh,sx+12,sy-10,8,14);
  fr(ctx,cool?`rgba(156,226,255,${(0.65 + 0.3 * p).toFixed(2)})`:`rgba(255,224,132,${(0.65 + 0.3 * p).toFixed(2)})`,sx+14,sy-8,4,10);
  drawGlow(ctx,sx+16,sy-3,22,cool?"156,224,255":"255,224,132",0.2+0.08*p);
 }
 function drawCrystal(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),h=tileHash(r,c,787),p=osc(t,2.3+(h % 3)*0.3,h&31);
  const bob=Math.sin((t||0)*2.5+h)*2.2;
  const isV=P.violet,isG=!P.cool&&!isV;
  const colA=isV?"#b08cff":isG?"#f2c85c":"#5cc8f2";
  const colB=isV?"#e8dcff":isG?"#fff0b2":"#ccf4ff";
  const orb=(isV?"s8.orb_vb_":isG?"s8.orb_ro_":"s8.orb_rb_")+(Math.floor((t||0)*4+(h&3))&3);
  drawShadow(ctx,sx+16,sy+26,11,4.8,0.32);
    // Pointes de cristal ancrées au sol
  ctx.fillStyle=colA;
  ctx.beginPath();ctx.moveTo(sx+8,sy+25);ctx.lineTo(sx+5,sy+14);ctx.lineTo(sx+13,sy+22);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(sx+24,sy+25);ctx.lineTo(sx+27,sy+15);ctx.lineTo(sx+19,sy+22);ctx.closePath();ctx.fill();
  ctx.fillStyle=isV?"#7e5cd6":isG?"#c8962e":"#2e8ec2";
  ctx.beginPath();ctx.moveTo(sx+11,sy+26);ctx.lineTo(sx+16,sy+5);ctx.lineTo(sx+21,sy+26);ctx.closePath();ctx.fill();
  ctx.fillStyle=colB;
  ctx.beginPath();ctx.moveTo(sx+13,sy+25);ctx.lineTo(sx+16,sy+6);ctx.lineTo(sx+16,sy+25);ctx.closePath();ctx.fill();
    // Orbe astral flottant au sommet
  sprClean(ctx,orb,sx+8,sy-6+bob,16,16);
  drawGlow(ctx,sx+16,sy+12+bob*0.4,24,isV?"204,168,255":isG?"255,222,126":"136,226,255",0.24+0.1*p);
  if(p>0.65)star4(ctx,sx+16,sy+2+bob,2.5,"rgba(255,255,255,.88)");
 }
 function drawBrazier(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),h=tileHash(r,c,811),f4=(Math.floor((t||0)*6+h)&3);
  const isV=Boolean(P.violet),cool=Boolean(P.cool&&!isV);
  drawShadow(ctx,sx+16,sy+27,11,4.8,0.38);
  let dojoB=false;
  if(cool){
   const bk=((Math.floor((t||0)*5+h)&1)===0)?"village.sanc_brazier_0":"village.sanc_brazier_1";
   dojoB=spr(ctx,bk,sx+4,sy-14,24,44);
  }
  if(!dojoB){
   const pCol=cool?"#5d7ea6":"#8c7040",pHi=cool?"#bae6fd":"#f2cf74",bowl=cool?"#1e3456":"#4a3622";
   fr(ctx,pCol,sx+10,sy+23,12,4);fr(ctx,pHi,sx+11,sy+22,10,2);
   fr(ctx,pCol,sx+14,sy+13,4,10);fr(ctx,pHi,sx+15,sy+13,1.5,9);
   el(ctx,bowl,sx+16,sy+13,9,4.2);
   el(ctx,pHi,sx+16,sy+12,8,2.8);
   el(ctx,isV?"#6c48c8":cool?"#0284c7":"#d87828",sx+16,sy+11,6,2.0);
   const fl=isV?"s8.flm_vb_":cool?"s8.flm_vg_":"s8.flm_ro_";
   if(!sprClean(ctx,fl+f4,sx+8,sy-5,16,18)){
    const sw=Math.sin((t||0)*7+h)*1.2;
    el(ctx,isV?"#c08cff":cool?"#38bdf8":"#ffb048",sx+16+sw,sy+4,4.5,7);
    el(ctx,"#fffbe0",sx+16+sw*0.6,sy+6,2.2,3.8);
   }
  }
  const rgb=isV?"192,156,255":cool?"56,189,248":"255,208,108";
  drawGlow(ctx,sx+16,sy+2,cool?32:28,rgb,(cool?0.34:0.28)+0.10*osc(t,5.2,h));
  const ey=((t||0)*14+h)%18;
  fr(ctx,`rgba(${rgb},${(0.9*(1-ey/18)).toFixed(2)})`,sx+15+Math.sin(t*4+h)*2.5,sy+2-ey,2,2);
 }
 function drawLantern(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),h=tileHash(r,c,829),f4=(Math.floor((t||0)*4+h)&3);
  const cool=P.cool,post=cool?"#5f769e":"#8e7242",hi=cool?"#c8dff8":"#f5d88a";
  const lk=(cool?(h&1?"s8.lantern_vs_":"s8.lantern_vt_"):(h&1?"s8.lantern_ws_":"s8.lantern_wt_"))+f4;
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
    // Poteau & potence dorée/argentée
  fr(ctx,post,sx+14,sy+2,4,25);
  fr(ctx,hi,sx+15,sy+3,1.5,22);
  fr(ctx,post,sx+11,sy+2,11,2.5);
  fr(ctx,hi,sx+10,sy+24,12,3);
  if(!sprClean(ctx,lk,sx+8,sy+2,16,16)){
   fr(ctx,cool?"#a8e6ff":"#ffe28a",sx+12,sy+5,8,9);
  }
  drawGlow(ctx,sx+16,sy+9,24,cool?"164,224,255":"255,222,132",0.22+0.06*osc(t,3.1,h));
 }
 function drawBanner(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),h=tileHash(r,c,853),cool=P.cool||(it&&it.kind==="azure");
  const f=Math.floor((t||0)*2.4+h)% 5;
  const sw=Math.sin((t||0)*2.2+c*0.9+r*0.5)*1.1;
  const bk=(cool?(h&1?"s8.banner_sg_":"s8.banner_sr_"):(h&1?"s8.banner_wg_":"s8.banner_wr_"))+f;
  drawShadow(ctx,sx+16,sy+28,10,4.2,0.28);
    // Mât doré + embout sphérique
  fr(ctx,cool?"#627aa6":"#8c6f3c",sx+15,sy-14,2.5,42);
  fr(ctx,"#f5d67c",sx+7,sy-12,18,2.5);
  el(ctx,"#ffe9a8",sx+16,sy-15,2.5,2.5);
  if(!sprClean(ctx,bk,sx+6+sw*0.5,sy-11,20,36)){
   fr(ctx,cool?"#3a6ea8":"#a83e54",sx+10+sw*0.4,sy-9,12,26);
   fr(ctx,"#f5d67c",sx+14+sw*0.4,sy-4,4,14);
  }
    // Petit reflet animé de lanterne (fd_castle_animations) sur les grandes bannières solaires/royales
  if((th==="sanctuaire_parvis"||th==="sanctuaire_vestibule"||th==="sanctuaire_coeur")&&(h % 2===0)){
   sprClean(ctx,(cool?"s8.lantern_vt_":"s8.lantern_wt_")+(Math.floor((t||0)*4+h)&3),sx+11,sy-19,10,10);
  }
 }
 function drawSign(ctx,sx,sy,r,c,th){
  const P=prof(th),cool=P.cool;
  drawShadow(ctx,sx+16,sy+27,9,4,0.30);
    // Poteau & panneau 16×16 lisible sans texte parasite
  fr(ctx,cool?"#4f6286":"#6c5234",sx+14,sy+14,4,13);
  fr(ctx,cool?"#354463":"#4a3722",sx+6,sy+4,20,16);
  fr(ctx,cool?"#c8d9f0":"#e8d6b4",sx+7,sy+5,18,14);
  fr(ctx,"#f2ce72",sx+7,sy+5,18,1);
  fr(ctx,"#f2ce72",sx+7,sy+18,18,1);
    // Petits symboles directionnels gravés
  fr(ctx,cool?"#4a6088":"#7a5e3c",sx+10,sy+9,12,1.5);
  fr(ctx,cool?"#4a6088":"#7a5e3c",sx+10,sy+13,9,1.5);
  fr(ctx,"#f2ce72",sx+20,sy+12,3,3);
 }
 function drawProp(ctx,sx,sy,r,c,t,it,th){
  const P=prof(th),kd=(it&&it.kind)||"astral_urn",h=tileHash(r,c,881);
  if(kd==="glow_mushroom"){
   drawShadow(ctx,sx+16,sy+26,10,4.2,0.24);
   const list=P.violet?MUSH_P:P.cool?MUSH_B:MUSH_A;
   sprClean(ctx,list[h&3],sx+4,sy+9,16,16);
   sprClean(ctx,list[(h+1)&3],sx+14,sy+11,16,16);
   drawGlow(ctx,sx+16,sy+18,18,P.violet?"202,168,255":P.cool?"128,236,255":"255,228,142",0.20+0.08*osc(t,2.2,h));
   return;
  }
  if(kd==="star_shard"){
   const p=osc(t,2.6,h);
   drawShadow(ctx,sx+16,sy+25,9,4,0.26);
   ctx.fillStyle=P.cool?"#68c8f5":"#f2c862";
   ctx.beginPath();ctx.moveTo(sx+10,sy+22);ctx.lineTo(sx+16,sy+10);ctx.lineTo(sx+22,sy+22);ctx.closePath();ctx.fill();
   ctx.fillStyle="#fffdf0";
   ctx.beginPath();ctx.moveTo(sx+13,sy+21);ctx.lineTo(sx+16,sy+11);ctx.lineTo(sx+16,sy+21);ctx.closePath();ctx.fill();
   drawGlow(ctx,sx+16,sy+17,17,P.cool?"148,230,255":"255,228,136",0.20+0.1*p);
   if(p>0.62)star4(ctx,sx+16,sy+10,2.2,"rgba(255,255,255,.9)");
   return;
  }
  if(kd==="celestial_sundial"){
   drawShadow(ctx,sx+16,sy+26,12,5.2,0.30);
   el(ctx,P.cool?"#a8bedd":"#dfd0b4",sx+16,sy+22,11,5);
   el(ctx,"#f4d274",sx+16,sy+16,9,5.5);
   el(ctx,P.cool?"#2b4e7c":"#5e4a34",sx+16,sy+16,6.5,3.8);
      // Aiguille solaire brillante
   const ang=(t||0)*0.4+h;
   ctx.strokeStyle="#fff4be";ctx.lineWidth=1.6;
   ctx.beginPath();ctx.moveTo(sx+16,sy+16);ctx.lineTo(sx+16+Math.cos(ang)*5.5,sy+16+Math.sin(ang)*3.2);ctx.stroke();
   fr(ctx,"#ffe99a",sx+15,sy+8,2,8);
   return;
  }
    // astral_urn (défaut)
  drawShadow(ctx,sx+16,sy+27,8.5,4,0.30);
  fr(ctx,P.cool?"#5a729e":"#8c7042",sx+12,sy+23,8,4);
  el(ctx,P.cool?"#b8cee8":"#e6d8be",sx+16,sy+16,7.5,8);
  el(ctx,"#f2cf72",sx+16,sy+9,6,2.5);
  el(ctx,P.cool?"#66beeb":"#5a9cd6",sx+16,sy+9,3.8,1.5);
  if(osc(t,2.0,h)>0.58)fr(ctx,"rgba(218,242,255,.78)",sx+15,sy+4-((t*6+h)% 5),2,2);
 }
 function drawFence(ctx,sx,sy,r,c,idx,th){
  const P=prof(th),fs=idx&&idx.fenceSet;
  const n=fs&&fs[c+","+(r-1)],sv=fs&&fs[c+","+(r+1)],w=fs&&fs[(c-1)+","+r],e=fs&&fs[(c+1)+","+r];
  const col=P.cool?"#c6d8f0":"#e8dac0",ed=P.cool?"#4f6690":"#8a7048";
  drawShadow(ctx,sx+16,sy+24,12,4,0.22);
  if(w){fr(ctx,ed,sx,sy+12,16,8);fr(ctx,col,sx,sy+13,16,5);}
  if(e){fr(ctx,ed,sx+16,sy+12,16,8);fr(ctx,col,sx+16,sy+13,16,5);}
  if(n){fr(ctx,ed,sx+12,sy,8,18);fr(ctx,col,sx+13,sy,6,17);}
  if(sv){fr(ctx,ed,sx+12,sy+14,8,18);fr(ctx,col,sx+13,sy+14,6,18);}
  fr(ctx,ed,sx+11,sy+9,10,15);
  fr(ctx,col,sx+12,sy+10,8,12);
  fr(ctx,"#f4d478",sx+12,sy+9,8,2);
 }

  /* Scatter organique discret hors keepOut (fleurs lumineuses, pétales, mini-champignons) */
 function drawScatter(ctx,sx,sy,r,c,th,idx,t){
  const P=prof(th);
  if(P.interior||(idx&&idx.keepOut[c+","+r]))return;
  const h=tileHash(r,c,919);
  if(P.lush){
   if(h % 17===0)sprClean(ctx,(P.cool?FLW_B:FLW_P)[h % 6],sx+6+(h % 6),sy+8+((h>>3)% 6),16,16);
   else if(h % 29===0)sprClean(ctx,(P.cool?MUSH_B:MUSH_A)[h&3],sx+7,sy+10,16,16);
   else if(h % 13===0)spr(ctx,P.cool?"s8.egb_leaf_t":"s8.eg_leaf_g",sx+6,sy+8,18,18);
  }else if(th==="sanctuaire_parvis"||th==="sanctuaire_vestibule"){
   if(h%47===0)spr(ctx,P.cool?"s8.crest_s_0":"s8.crest_w_0",sx+8,sy+8,16,16);
   else if(h%31===0)fr(ctx,`rgba(255,238,168,${(0.22+0.12*osc(t,1.9,h)).toFixed(2)})`,sx+10+(h%10),sy+10+((h>>2)%10),2,2);
  }else if(th==="sanctuaire_coeur"){
   if(h%19===0)star4(ctx,sx+10+(h%12),sy+10+((h>>3)%12),1.7+osc(t,1.9,h)*0.8,`rgba(255,236,162,${(0.28+0.24*osc(t,1.9,h)).toFixed(2)})`);
  }else if(P.violet||P.abyss){
   if(h % 37===0)sprClean(ctx,FLW_P[h % 6],sx+8,sy+9,16,16);
   else if(h % 23===0&&osc(t,2.2,h)>0.52)star4(ctx,sx+12+(h % 10),sy+12+((h>>3)% 10),1.8,"rgba(218,234,255,.55)");
  }else if(h % 31===0){
   sprClean(ctx,FLW_B[h % 6],sx+8,sy+10,16,16);
  }
 }

 const DECAL_FN={
  trees:a=>drawTree(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  bushes:a=>drawBush(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  flowers:a=>drawFlower(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  obelisks:a=>drawObelisk(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  pillars:a=>drawPillar(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  statues:a=>drawStatue(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  towers:a=>drawTower(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  crystals:a=>drawCrystal(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  braziers:a=>drawBrazier(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  lanterns:a=>drawLantern(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  banners:a=>drawBanner(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  signs:a=>drawSign(a.ctx,a.sx,a.sy,a.r,a.c,a.th),
  props:a=>drawProp(a.ctx,a.sx,a.sy,a.r,a.c,a.t,a.it,a.th),
  fences:a=>drawFence(a.ctx,a.sx,a.sy,a.r,a.c,a.idx,a.th)
 };

  /* 7. Relief socle (herbes célestes sans ovale dur, fontaine, autel unique Z11, passages) */
 function drawGrass(ctx,sx,sy,r,c,t,th,ex){
  const P=prof(th),pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0;
  const dist=Math.hypot(pDx,pDy),mov=Boolean(ex&&ex.mov);
  const push=Math.max(0,1-dist/1.15)*(mov?6.0:2.6);
  const h=tileHash(r,c,647),wind=Math.sin((t||0)*1.8+c*0.7+r*0.5)*1.6;
  ctx.save();
  ctx.lineCap="round";
  // Touffes célestes courbées & naturelles (zéro rayures verticales dures ni ovale plat)
  for(let i=0;i<5;i++){
   const bx=sx+6+i*4.8+((h+i*7)%3)-1,by=sy+23+((i+h)&1)*2.5;
   const lean=(i-2)*1.9+wind+(bx>=sx+16+pDx*16?1:-1)*push;
   const tipH=6.5+((h+i*3)%4)*1.3;
   ctx.strokeStyle=i%3===0?P.gCol:i%3===1?P.gHi:P.gTip;
   ctx.lineWidth=i===1||i===3?1.9:1.4;
   ctx.beginPath();ctx.moveTo(bx,by);
   ctx.quadraticCurveTo(bx+lean*0.35,by-tipH*0.55,bx+lean,by-tipH);
   ctx.stroke();
  }
  ctx.restore();
  if(h%4===0){
   el(ctx,P.cool?"rgba(196,244,255,.78)":"rgba(255,238,162,.78)",sx+11+(h%10),sy+19+((h>>3)%4),1.8,1.8);
  }
  return true;
 }
 function drawTallGrassForeground(ctx,sx,sy,r,c,t,pDx,pDy,mov){
  const P=prof(_theme),dist=Math.hypot(pDx||0,pDy||0);
  const part=Math.max(0,1-dist/0.92)*(mov?7.0:3.2),wind=Math.sin((t||0)*2.2+c*0.8)*1.3;
  ctx.globalAlpha=0.80;ctx.lineWidth=2;
  for(let i=0;i<4;i++){
   const bx=sx+6+i*6.5;
   ctx.strokeStyle=i&1?P.gTip:P.gHi;
   ctx.beginPath();ctx.moveTo(bx,sy+28);ctx.lineTo(bx+wind+(bx<sx+16?-1:1)*part,sy+19-(i&1)*3);ctx.stroke();
  }
    // Étincelles / pétales de lumière soulevés au passage du joueur
  if(mov&&dist<0.78){
   const a=Math.max(0,0.72-dist*0.75),ph=(t||0)*5.8+r+c;
   for(let j=0;j<2;j++){
    const px=sx+11+j*10+Math.sin(ph+j*2.1)*5;
    const py=sy+20-((ph*3+j*7)% 14);
    star4(ctx,px,py,2.0,`rgba(${P.cool ? "188,242,255" : "255,240,174"},${a.toFixed(2)})`);
   }
  }
  ctx.globalAlpha=1;
  return true;
 }
 function drawFountain(ctx,sx,sy,t){
  const p=osc(t,2.2,0);
  drawShadow(ctx,sx+16,sy+23,16,10,0.40);
  el(ctx,"#18274d",sx+16,sy+18,15.5,10.5);
  el(ctx,"#f5d378",sx+16,sy+17,14.2,9.2);
  el(ctx,"#243b70",sx+16,sy+17,12.6,8.0);
  el(ctx,"#1d5696",sx+16,sy+17,10.8,6.8);
  el(ctx,`rgba(125,211,252,${(0.52+0.24*p).toFixed(2)})`,sx+16,sy+17,6.5+p*2.5,4+p);
  el(ctx,"rgba(255,244,196,.42)",sx+16,sy+16,3.2+p*1.2,1.8+p*0.6);
  fr(ctx,"#22386c",sx+14,sy+6,4,12);
  fr(ctx,"#f5d378",sx+13,sy+10,6,2);
  el(ctx,"#fde047",sx+16,sy+6,3.4,2.4);
  el(ctx,"#fffbe0",sx+15.4,sy+5.4,1.4,1.0);
  drawGlow(ctx,sx+16,sy+14,32,"125,211,252",0.26+0.08*p);
  return true;
 }
 function drawBossAltar(ctx,sx,sy,t,ex){
  const alive=!ex||ex.bossAlive!==false,p=osc(t,2.4,0.4),f=Math.floor((t||0)*4)&3;
  drawShadow(ctx,sx+16,sy+20,19,13,0.42);
  if(!spr(ctx,"s8.pad_r_"+f,sx-2,sy-2,T+4,T+4))el(ctx,"rgba(255,212,118,.28)",sx+16,sy+17,16,11);
  ctx.strokeStyle=alive?`rgba(255,224,126,${(0.72 + 0.26 * p).toFixed(2)})`:"rgba(182,196,232,.4)";
  ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(sx+16,sy+17,15,10.5,0,0,6.2832);ctx.stroke();
  ctx.strokeStyle=alive?`rgba(176,220,255,${(0.55 + 0.25 * p).toFixed(2)})`:"rgba(150,164,200,.3)";
  ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(sx+16,sy+17,8,5.5,0,0,6.2832);ctx.stroke();
  if(alive){
   sprClean(ctx,"s8.d_altar_w_0",sx,sy-14,32,32);
   sprClean(ctx,"s8.orb_ro_"+f,sx+8,sy-10,16,16);
   drawGlow(ctx,sx+16,sy+10,52,"255,216,120",0.30+0.12*p);
  }
  return true;
 }
 function drawRuneCircle(ctx,cx,cy,rad,rgb,goldRgb,t,ph){
  const p=osc(t,2.0,ph||0),a1=0.28+0.14*p,a2=0.20+0.10*p;
  ctx.save();
  ctx.strokeStyle=`rgba(${rgb},${a1.toFixed(2)})`;ctx.lineWidth=2.0;
  ctx.beginPath();ctx.arc(cx,cy,rad,0,6.2832);ctx.stroke();
  ctx.setLineDash([4,4]);ctx.strokeStyle=`rgba(${goldRgb||"253,224,71"},${a2.toFixed(2)})`;ctx.lineWidth=1.3;
  ctx.beginPath();ctx.arc(cx,cy,rad*0.78,0,6.2832);ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle=`rgba(${rgb},${(a1*0.65).toFixed(2)})`;ctx.lineWidth=1.1;
  ctx.beginPath();ctx.arc(cx,cy,rad*0.44,0,6.2832);ctx.stroke();
  for(let i=0;i<8;i++){
   const ang=i*0.7854+(t||0)*0.12;
   ctx.beginPath();
   ctx.moveTo(cx+Math.cos(ang)*rad*0.44,cy+Math.sin(ang)*rad*0.44);
   ctx.lineTo(cx+Math.cos(ang)*rad,cy+Math.sin(ang)*rad);
   ctx.stroke();
  }
  ctx.fillStyle=`rgba(${rgb},${(0.10+0.08*p).toFixed(2)})`;
  ctx.beginPath();ctx.arc(cx,cy,rad*0.30,0,6.2832);ctx.fill();
  ctx.restore();
 }
 function drawPassageMarker(ctx,sx,sy,r,c,t,s,ex){
  const p=osc(t,3,r*0.7+c*0.9),psg=ex&&ex.psgInfo,kd=(psg&&psg.kind)||(ex&&ex.pKind)||"";
  const arr=Boolean(psg&&psg.id&&(psg.id.endsWith("_1")||!/_\d+$/.test(psg.id)));
  if(kd==="astral_portal"){
   if(arr){
    const cx=sx+16,cy=sy+16;
    drawGlow(ctx,cx,cy,28,"56,189,248",0.32+0.12*p);
    drawRuneCircle(ctx,cx,cy,18,"125,211,252","253,224,71",(t||0)*2.0,r+c);
    ctx.save();
    ctx.strokeStyle=`rgba(196,181,253,${(0.68+0.25*p).toFixed(2)})`;ctx.lineWidth=1.8;
    ctx.beginPath();ctx.arc(cx,cy,11+p*2,0,6.2832);ctx.stroke();
    ctx.fillStyle=`rgba(186,238,255,${(0.35+0.20*p).toFixed(2)})`;
    ctx.beginPath();ctx.arc(cx,cy,6.5,0,6.2832);ctx.fill();
    for(let i=0;i<4;i++){
     const ang=(t||0)*2.4+i*1.5708;
     star4(ctx,cx+Math.cos(ang)*14,cy+Math.sin(ang)*14,2.4,i&1?"rgba(253,230,138,.92)":"rgba(186,238,255,.95)");
    }
    ctx.restore();
   }
   return true;
  }
  const col=kd==="solar_gate"||kd==="boss_gate"?"255,218,116":(kd==="vault_entry"||kd==="astral_vault")?"168,204,255":(kd==="door_in"||kd==="door_exit")?"255,232,148":"125,211,252";
  const gr=ctx.createRadialGradient(sx+16,sy+16,2,sx+16,sy+16,15);
  gr.addColorStop(0,`rgba(${col},${(arr?0.24+0.09*p:0.08).toFixed(2)})`);
  gr.addColorStop(1,`rgba(${col},0)`);
  ctx.fillStyle=gr;ctx.beginPath();ctx.arc(sx+16,sy+16,15,0,6.2832);ctx.fill();
  if(arr){
   const sz=(s&&s.mapSize)||38,oy=Math.sin((t||0)*3.8)*1.5;
   const dir=r<=2?"N":r>=sz-3?"S":c<=2?"W":c>=sz-3?"E":(kd==="door_in"?"N":"S");
   const path=()=>{
    ctx.beginPath();
    if(dir==="N"){ctx.moveTo(sx+10,sy+19+oy);ctx.lineTo(sx+16,sy+12+oy);ctx.lineTo(sx+22,sy+19+oy);}
    else if(dir==="W"){ctx.moveTo(sx+19+oy,sy+10);ctx.lineTo(sx+12+oy,sy+16);ctx.lineTo(sx+19+oy,sy+22);}
    else if(dir==="E"){ctx.moveTo(sx+13-oy,sy+10);ctx.lineTo(sx+20-oy,sy+16);ctx.lineTo(sx+13-oy,sy+22);}
    else{ctx.moveTo(sx+10,sy+13-oy);ctx.lineTo(sx+16,sy+20-oy);ctx.lineTo(sx+22,sy+13-oy);}
   };
   ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
   ctx.strokeStyle="rgba(20,26,64,0.72)";ctx.lineWidth=4.2;path();ctx.stroke();
   ctx.strokeStyle=`rgba(255,248,214,${(0.88+0.12*p).toFixed(2)})`;ctx.lineWidth=2.2;path();ctx.stroke();
   ctx.restore();
  }
  return true;
 }

  /* 8. Décal complet + cercles runiques + hook C1/C2 + ambiance stellaire graduée */
 function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
  const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,idx=getLmIndex(s,th),sb=WE.SANCTUAIRE_BUILDINGS;
  if(tile===T_CAMP){
   drawShadow(ctx,sx+16,sy+21,17,10.5,0.34);
   drawRuneCircle(ctx,sx+16,sy+18,22,"125,211,252","253,224,71",t,c);
   el(ctx,"rgba(30,52,86,.72)",sx+16,sy+20,14.5,9.5);
   ctx.save();ctx.strokeStyle="rgba(253,224,71,.78)";ctx.lineWidth=1.5;ctx.setLineDash([4,3]);
   ctx.beginPath();ctx.ellipse(sx+16,sy+20,14.5,9.5,0,0,6.2832);ctx.stroke();ctx.restore();
   el(ctx,"#94a3b8",sx+4,sy+22,3.2,2.2);el(ctx,"#94a3b8",sx+28,sy+22,3.2,2.2);
   drawGlow(ctx,sx+16,sy+18,34,"255,212,118",0.22+0.07*osc(t,3.8,c));
  }
  if(lm&&lm.fountain&&lm.fountain.x===c&&lm.fountain.y===r){
   drawRuneCircle(ctx,sx+16,sy+16,36,"125,211,252","253,224,71",t,0.6);
  }
  if(lm&&lm.centralAltar&&lm.centralAltar.x===c&&lm.centralAltar.y===r){
   drawRuneCircle(ctx,sx+16,sy+16,44,"56,189,248","253,224,71",t,0.2);
   if(!spr(ctx,"s8.pad_v_"+(Math.floor(t*3)&3),sx-2,sy-2,T+4,T+4))el(ctx,"rgba(125,211,252,.32)",sx+16,sy+16,15,10);
   drawGlow(ctx,sx+16,sy+16,40,"56,189,248",0.28+0.09*osc(t,2,0));
  }
  if(lm&&Array.isArray(lm.runeCircles)){
   for(let i=0;i<lm.runeCircles.length;i++){
    const rc0=lm.runeCircles[i];
    if(rc0&&rc0.x===c&&rc0.y===r){
     const col=rc0.style==="gold"?"253,224,71":rc0.style==="violet"?"196,181,253":"56,189,248";
     drawRuneCircle(ctx,sx+16,sy+16,rc0.r||48,col,rc0.style==="gold"?"125,211,252":"253,224,71",t,i*1.3);
    }
   }
  }
  if(lm&&Array.isArray(lm.vaultEntries)){
   for(let i=0;i<lm.vaultEntries.length;i++){
    if(lm.vaultEntries[i]&&lm.vaultEntries[i].x===c&&lm.vaultEntries[i].y===r)drawGlow(ctx,sx+16,sy+16,32,"168,184,255",0.26+0.08*osc(t,2.4,i));
   }
  }
    // Repères provisoires Z1 / Z10 tant que C1/C2 (WE.SANCTUAIRE_BUILDINGS) n'est pas chargé
  if(!sb&&th==="sanctuaire_colonnes"&&lm&&lm.observatoryBuilding){
   const b=lm.observatoryBuilding;
   if(r===b.doorY-1&&c===Math.round((b.doorX0+b.doorX1)*0.5))drawGlow(ctx,sx+16,sy+16,34,"255,222,126",0.20+0.06*osc(t,2,0));
  }
  if(!sb&&th==="sanctuaire_observatoire"&&lm){
   const sp=lm.astralSphere;
   if(sp&&sp.x===c&&sp.y===r){
    drawShadow(ctx,sx+32,sy+42,22,10,0.34);
    sprClean(ctx,"s8.ether_orb_"+(Math.floor(t*2.5)&3),sx+8,sy-6,48,48);
    drawGlow(ctx,sx+32,sy+18,56,"196,224,255",0.26+0.08*osc(t,1.8,0));
   }
   if(Array.isArray(lm.bookshelves))for(let i=0;i<lm.bookshelves.length;i++){
    const bs=lm.bookshelves[i];
    if(bs.y0===r&&c>=bs.x0&&c<=bs.x1)sprClean(ctx,"s8.obs_shelf_w",sx,sy-6,32,28);
   }
   if(Array.isArray(lm.tables))for(let i=0;i<lm.tables.length;i++){
    const tb=lm.tables[i];
    if(tb.x0===c&&tb.y0===r)sprClean(ctx,tb.style==="lectern"?"s8.d_lectern_w":"s8.obs_tbl_gold",sx,sy-4,32,32);
   }
  }
  const list=idx&&idx.byKey[c+","+r];
  if(list){
   for(let i=0;i<list.length;i++){
    const fn=DECAL_FN[list[i].type];
    if(fn)fn({ctx,sx,sy,r,c,t,it:list[i].item,idx,th});
   }
  }else if(tile===T_FLOOR){
   drawScatter(ctx,sx,sy,r,c,th,idx,t);
  }
  if(sb&&sb.drawGroundDecal)sb.drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th);
 }

 function drawAtmosphere(rc,th){
  if(!rc||!rc.ctx)return;
  const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352;
  const cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0,P=prof(th),s=rc.session,lm=s&&s.landmarks;
  const idx=getLmIndex(s,th);
  ctx.save();
  fr(ctx,P.tint,0,0,w,h);

    // Z10 intérieur : STRICTEMENT 0 effet extérieur (ni rayons, ni ciel, ni poussières d'étoiles, ni papillons)
  if(!P.interior){
   const p=osc(t,1.1,0);
   drawGlow(ctx,w*0.5,h*0.08,w*0.52,P.cool?"125,211,252":"255,226,150",0.09+0.04*p);
   drawGlow(ctx,w*0.18,h*0.85,w*0.38,P.violet?"176,156,255":"96,190,255",0.07+0.03*p);

      // Rayons lumineux obliques bleu lune → or pâle
   if(P.rayA>0){
    for(let bi=0;bi<3;bi++){
     const rx=((bi*180+Math.sin(t*0.25+bi*2.1)*24)-cx*0.14)%(w+160);
     const x0=((rx+w+160)%(w+160))-80,rw=44+bi*14;
     const ba=P.rayA*(0.68+0.32*osc(t,0.85+bi*0.2,bi*1.4));
     const g=ctx.createLinearGradient(x0,0,x0+68,h*0.88);
     g.addColorStop(0,`rgba(${P.rayRgb},${ba.toFixed(3)})`);
     g.addColorStop(0.55,`rgba(253,238,185,${(ba*0.48).toFixed(3)})`);
     g.addColorStop(1,`rgba(${P.rayRgb},0)`);
     ctx.fillStyle=g;
     ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x0+rw,0);ctx.lineTo(x0+rw+84,h);ctx.lineTo(x0+64,h);ctx.closePath();ctx.fill();
    }
   }

      // Aura radieuse céleste en Z11 (Cœur d'Éther)
   if(th==="sanctuaire_coeur"){
    drawGlow(ctx,w*0.5,h*0.24,w*0.46,"255,212,120",0.12+0.05*osc(t,1.4,0));
    const al=lm&&(lm.bossAltar||lm.altarSpot);
    if(al&&Number.isFinite(al.x)){
     const ax=al.x*T+16-cx,ay=al.y*T+10-cy;
     if(ax>-120&&ax<w+120&&ay>-120&&ay<h+120){
      ctx.strokeStyle=`rgba(255,228,142,${(0.22 + 0.14 * osc(t, 2.0, 0)).toFixed(2)})`;
      ctx.lineWidth=1.8;
      ctx.beginPath();ctx.ellipse(ax,ay,48+Math.sin(t*1.6)*4,30+Math.sin(t*1.6)*2,0,0,6.2832);ctx.stroke();
     }
    }
   }

      // Scintillements stellaires spéciaux Z4 (Voûtes), Z6 (Bassin), Z8 (Pont)
   if(th==="sanctuaire_voutes"||th==="sanctuaire_miroir"||th==="sanctuaire_pont"){
    const scN=th==="sanctuaire_pont"?9:7;
    for(let si=0;si<scN;si++){
     const sd=(si*9301+49297)>>>0,tw=osc(t,1.6+(si % 3)*0.5,sd&31);
     if(tw<0.55)continue;
     const sxp=(((sd % w)-cx*0.35)% w+w)% w,syp=((((sd>>>8)% h)-cy*0.35)% h+h)% h;
     star4(ctx,sxp,syp,2.5+(tw-0.55)*4.5,`rgba(${si & 1 ? "214,238,255" : "255,238,176"},${((tw - 0.5) * 1.25).toFixed(2)})`);
    }
   }
  }

    // Halos dynamiques de toutes les sources lumineuses
  if(idx&&idx.lights.length){
   for(let i=0;i<idx.lights.length;i++){
    const L=idx.lights[i],lx=L.x*T+16-cx,ly=L.y*T+12-cy;
    if(lx<-L.rad*1.5||lx>w+L.rad*1.5||ly<-L.rad*1.5||ly>h+L.rad*1.5)continue;
    drawGlow(ctx,lx,ly,L.rad,L.rgb,L.a*(0.78+0.22*osc(t,L.spd,L.ph)));
   }
  }

    // Poussières d'étoiles dérivantes (0 en Z10 intérieur)
  for(let i=0;i<P.motes;i++){
   const sd=(i*1597334677)>>>0,tw=osc(t,1.2+(i % 5)*0.32,sd&63);
   if(tw<0.28)continue;
   const x=(((sd % w)+t*(i&1?3.2:-2.4)-cx*0.25)% w+w)% w;
   const y=((((sd>>>10)% h)+t*(-4.5-(i % 3)*1.8)-cy*0.25)% h+h)% h;
   const col=`rgba(${P.mRgb},${Math.min(0.80, (tw - 0.28) * 0.90).toFixed(2)})`;
   if(i % 7===0&&tw>0.70)star4(ctx,x,y,2.3,col);
   else{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),i % 4===0?2.4:1.5,i % 4===0?2.4:1.5);}
  }

    // Papillons / lucioles bioluminescents (0 en Z10 intérieur)
  const fn=P.flies||0;
  for(let i=0;i<fn;i++){
   const sd=(i*2654435761)>>>0;
   const bx=(((sd%w)+t*(i&1?7.5:-6.2)+Math.sin(t*1.4+i*1.7)*14-cx*0.45)%w+w)%w;
   const by=((((sd>>>9)%h)+Math.sin(t*1.9+i*2.3)*12+Math.cos(t*0.7+i)*8-cy*0.45)%h+h)%h;
   const flap=Math.abs(Math.sin(t*9+i*2.3)),gold=(i%3===0);
   const rgb=gold?"253,230,138":"125,211,252";
   drawGlow(ctx,bx,by,9,rgb,0.22+0.12*flap);
   ctx.fillStyle=gold?"#fde68a":"#7dd3fc";
   const ww=1.4+flap*2.6;
   ctx.beginPath();ctx.ellipse(bx-ww*0.7,by,ww,1.6,-0.25,0,6.2832);ctx.ellipse(bx+ww*0.7,by,ww,1.6,0.25,0,6.2832);ctx.fill();
   fr(ctx,"#fff",bx-0.6,by-0.8,1.2,1.6);
  }

  const sb=WE.SANCTUAIRE_BUILDINGS;
  if(sb&&sb.drawAtmosphere)sb.drawAtmosphere(rc,th);
  ctx.restore();
 }

  /* 9. Enregistrement des 12 zones + proxy sanctuaire + exports */
 function mkRenderer(id){
  const astralOf=th=>{const sa=WE.SANCTUAIRE_ASTRAL;return(sa&&sa.handles&&sa.handles(th))?sa:null;};
  return{
   id,skipWallCastShadow:true,ensureLoaded,
   drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc){
    const s=rc&&rc.session,th=resTh(id,s),t=(rc&&rc.t)||0,sb=WE.SANCTUAIRE_BUILDINGS,sa=astralOf(th);
    setCtx(th,s);
    if(sa&&sa.drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th))return true;
    if(sb&&sb.drawGroundTile&&sb.drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th))return true;
    if(tile===T_WALL){
     const ex=isBorderExitOpening(s,r,c);
     if(ex){
      drawSanctuaireFloor(ctx,sx,sy,r,c,th,s,t);
      drawSanctuairePath(ctx,sx,sy,r,c,null,th,s,t);
      drawExitEdgeFade(ctx,sx,sy,ex.dir);
      return true;
     }
    }
    if(tile===T_HAZARD){drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
    if(tile===T_BRIDGE){drawSanctuaireBridge(ctx,sx,sy,r,c,t,nb,th,s,rc);return true;}
    drawSanctuaireFloor(ctx,sx,sy,r,c,th,s,t);
        // Zéro ovale/rectangle plat sous T_GRASS (leçon Ruines) : les touffes vivantes sont dessinées dans drawGrass
    if(tile!==T_GRASS&&isPathTile(tile))drawSanctuairePath(ctx,sx,sy,r,c,nb,th,s,t);
    return true;
   },
   drawGroundDecal(ctx,sx,sy,r,c,tile,rc){
    const s=rc&&rc.session,th=resTh(id,s),sa=astralOf(th);
    setCtx(th,s);
    if(sa&&sa.drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th))return;
    drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th);
   },
   drawReliefTile(ctx,sx,sy,r,c,tile,rc,ex){
    const s=rc&&rc.session,th=resTh(id,s),t=(rc&&rc.t)||0,sb=WE.SANCTUAIRE_BUILDINGS,sa=astralOf(th);
    setCtx(th,s);
    if(sa&&sa.drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex))return true;
    if(sb&&sb.drawReliefTile&&sb.drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex))return true;
    return tile===T_GRASS?drawGrass(ctx,sx,sy,r,c,t,th,ex)
     :tile===T_FOUNTAIN?drawFountain(ctx,sx,sy,t)
     :tile===T_ALTAR?drawBossAltar(ctx,sx,sy,t,ex)
     :tile===T_PASSAGE?drawPassageMarker(ctx,sx,sy,r,c,t,s,ex):false;
   },
   drawTallGrassForeground(ctx,sx,sy,r,c,t,pDx,pDy,mov){
    const sa=astralOf(_theme);
    return sa&&sa.drawTallGrassForeground?sa.drawTallGrassForeground(ctx,sx,sy,r,c,t,pDx,pDy,mov):drawTallGrassForeground(ctx,sx,sy,r,c,t,pDx,pDy,mov);
   },
   drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW){
    const th=resTh(id,_sess),sb=WE.SANCTUAIRE_BUILDINGS,sa=astralOf(th);setCtx(th,_sess);
    if(sa&&sa.drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,_sess))return true;
    if(sb&&sb.drawWallTile&&sb.drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,_sess))return true;
    return drawSanctuaireWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,_sess);
   },
   drawWallCanopy(ctx,sx,sy,r,c,t,nW,sW,wW,eW){
    const th=resTh(id,_sess),sa=astralOf(th),sb=WE.SANCTUAIRE_BUILDINGS;
    if(sa&&sa.drawWallCanopy)return sa.drawWallCanopy(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,_sess);
    if(sb&&sb.drawWallCanopy)sb.drawWallCanopy(ctx,sx,sy,r,c,t,nW,sW,wW,eW,_theme,_sess);
    return true;
   },
   drawAtmosphere(rc){
    const th=resTh(id,rc&&rc.session),sa=astralOf(th);
    if(sa&&sa.drawAtmosphere){sa.drawAtmosphere(rc,th);return;}
    drawAtmosphere(rc,th);
   }
  };
 }
 ZONE_IDS.forEach(id=>{WE.BIOME_RENDERERS[id]=mkRenderer(id);});
 const R={
  id:"sanctuaire",skipWallCastShadow:true,zones:ZONE_IDS,ensureLoaded,
  resolve:s=>WE.BIOME_RENDERERS[resTh(null,s)]||WE.BIOME_RENDERERS.sanctuaire_parvis
 };
 ["drawGroundTile","drawGroundDecal","drawReliefTile","drawTallGrassForeground","drawWallTile","drawWallCanopy","drawAtmosphere"].forEach(m=>{
  R[m]=function(){
   const s=m==="drawGroundTile"?arguments[7]&&arguments[7].session
    :m==="drawGroundDecal"||m==="drawReliefTile"?arguments[6]&&arguments[6].session
    :m==="drawAtmosphere"?arguments[0]&&arguments[0].session:_sess;
   const fn=R.resolve(s)[m];
   return fn?fn.apply(null,arguments):false;
  };
 });
 WE.BIOME_RENDERERS.sanctuaire=R;
 WE._sanctuaireRenderHelpers={
  VERSION:"V8.0-v79f",ZONE_PROFILES,ZONE_IDS,ensureLoaded,ready,spr,sprClean,tileHash,
  drawGlow,drawShadow,drawRuneCircle,getLmIndex,getCell,isWall,isWater,isPath,isWalk,osc,resTh,
  drawSanctuaireFloor,drawSanctuairePath,drawSanctuaireWater,drawSanctuaireBridge,drawSanctuaireWall,
  drawTree,drawBush,drawFlower,drawObelisk,drawPillar,drawStatue,drawTower,
  drawCrystal,drawBrazier,drawLantern,drawBanner,drawSign,drawProp,drawFence,drawPassageMarker,
  isCascadeSource,getVoidLayers
 };
 syncDims();
})();
