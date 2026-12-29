/* BIOME 8 — SANCTUAIRE ASTRAL : RENDU SOCLE (v78d — Phase B2)
   12 zones Z0..Z11 via clés s8.* (window.SanctuaireAtlas). Hooks WE.SANCTUAIRE_BUILDINGS prêts pour C1/C2. */
(()=>{
  "use strict";
  const WE=(window._WE=window._WE||{});
  WE.BIOME_RENDERERS=WE.BIOME_RENDERERS||{};
  const d=(v,fb)=>(v!==undefined?v:fb);
  const T_FLOOR=d(WE.T_FLOOR,0),T_PATH=d(WE.T_PATH,1),T_WALL=d(WE.T_WALL,2),T_GRASS=d(WE.T_GRASS,3),T_HAZARD=d(WE.T_HAZARD,4),T_BRIDGE=d(WE.T_BRIDGE,5),T_CAMP=d(WE.T_CAMP,6),T_ALTAR=d(WE.T_ALTAR,7),T_FOUNTAIN=d(WE.T_FOUNTAIN,8),T_PASSAGE=d(WE.T_PASSAGE,9);
  const T=WE.TILE_PX||32,TH=WE._terrainHelpers||{};
  const tileHash=TH.tileHash||((r,c,s)=>{let h=((r*374761393)^(c*668265263)^((s||0)*1442695041))>>>0;return((h=Math.imul(h^(h>>>13),1274126177)>>>0)^(h>>>16))>>>0;});
  const isPathTile=TH.isPathTile||(t=>t===T_PATH||t===T_CAMP||t===T_ALTAR||t===T_BRIDGE||t===T_FOUNTAIN||t===T_PASSAGE);
  const fr=(ctx,col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const el=(ctx,col,cx,cy,rx,ry)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,6.2832);ctx.fill();};
  const inBox=(b,c,r,p)=>Boolean(b&&c>=b.x0-(p||0)&&c<=b.x1+(p||0)&&r>=b.y0-(p||0)&&r<=b.y1+(p||0));
  const boxAt=(ls,r,c)=>{if(!Array.isArray(ls))return null;for(let i=0;i<ls.length;i++)if(inBox(ls[i],c,r,0))return ls[i];return null;};
  const p9=(n,s,w,e)=>!n&&!w?"tl":!n&&!e?"tr":!s&&!w?"bl":!s&&!e?"br":!n?"t":!s?"b":!w?"l":!e?"r":"c";
  const rim=(ctx,col,x,y,n,s,w,e,k)=>{ctx.fillStyle=col;const rx=Math.round(x),ry=Math.round(y);if(!n)ctx.fillRect(rx,ry,T,k);if(!s)ctx.fillRect(rx,ry+T-k,T,k);if(!w)ctx.fillRect(rx,ry,k,T);if(!e)ctx.fillRect(rx+T-k,ry,k,T);};

  /* Clés s8.* vérifiées (sols lisses, zéro damier dur) */
  const F_IVORY=["s8.cf_w_0","s8.cf_w_1","s8.cf_w_2","s8.cf_w_3"],F_AZURE=["s8.cf_s_0","s8.cf_s_1","s8.cf_s_2","s8.cf_s_3"];
  const F_CLOUD_B=["s8.cloud_b_c","s8.sky_floor_0","s8.sky_floor_1","s8.sky_floor_2"],F_CLOUD_P=["s8.cloud_p_c","s8.gold_floor_0","s8.gold_floor_1","s8.gold_floor_2"];
  const F_MARBLE_V=["s8.marble_v_c"],F_MARBLE_R=["s8.marble_r_c"],F_EGB_TEAL=["s8.egb_teal_c"],F_EGB_CYAN=["s8.egb_cyan_c"];
  const F_EGB_GOLD=["s8.egb_gold_c"],F_EGB_CREAM=["s8.egb_cream_c"],F_EG_GOLD=["s8.eg_gold_c"],F_EG_EMER=["s8.eg_emer_c"],F_EG_SAND=["s8.eg_sand_c"];
  const F_OBS_WOOD=["s8.obs_wood_0","s8.obs_wood_1","s8.obs_wood_2"],F_OBS_GOLD=["s8.obs_gold_0","s8.obs_gold_1","s8.obs_gold_2"],F_OBS_BLUE=["s8.obs_blue_0","s8.obs_blue_1","s8.obs_blue_2"];

  /* Palettes de murs célestes (zéro fallback gris) */
  const WP={
    marble_gold:{top:"#dfd3bc",hi:"#fff4dc",f:"#b8a384",f2:"#947e62",rim:"#6e5a44",b:"#4a3c2e",trim:"#f2cf78",glow:"rgba(255,228,150,.32)"},
    marble_azure:{top:"#c9d6e8",hi:"#edf5ff",f:"#899fc0",f2:"#64799b",rim:"#435372",b:"#29344c",trim:"#f0cf7d",glow:"rgba(168,214,255,.32)"},
    terrace_blue:{top:"#3f6f8a",hi:"#7bc2da",f:"#2c526b",f2:"#203c52",rim:"#15283a",b:"#0e1b29",trim:"#a8e6f4",glow:"rgba(130,220,250,.28)"},
    terrace_gold:{top:"#8c7b4a",hi:"#e8d084",f:"#695a32",f2:"#4d4123",rim:"#342b17",b:"#211b0f",trim:"#fae29c",glow:"rgba(250,214,120,.30)"},
    vault_astral:{top:"#4a4f86",hi:"#8f98dc",f:"#353966",f2:"#26294d",rim:"#191b36",b:"#101226",trim:"#b7c8ff",glow:"rgba(168,188,255,.34)"},
    chasm_rim:{top:"#3c4270",hi:"#8594d4",f:"#2a2f56",f2:"#1d2040",rim:"#13152c",b:"#0b0c1e",trim:"#e8cc84",glow:"rgba(176,204,255,.34)"},
    solar_ivory:{top:"#e6d8be",hi:"#fff7e2",f:"#bfa782",f2:"#9a825e",rim:"#6e593d",b:"#463724",trim:"#ffdc78",glow:"rgba(255,224,132,.36)"},
    interior_obs:{top:"#3c486e",hi:"#7c94c8",f:"#2b3454",f2:"#202742",rim:"#151a2e",b:"#0d1120",trim:"#e4bf68",glow:"rgba(240,206,120,.26)"}
  };

  /* Profils des 12 zones (Z0..Z11) */
  const ZONE_PROFILES={
    sanctuaire_parvis:{floor:F_IVORY,alt:F_CLOUD_P,path:F_EGB_CREAM,w:"ether_b",wall:"marble_gold",br:"crystal_g",fc:"#d4c5aa",ac:"#e4d6bb",pc:"#efe4cd",wc:"#1a2c4f",bc:"rgba(242,212,138,.42)",tint:"rgba(255,224,148,.07)",gCol:"#4e879c",gHi:"#a0ddf2",motes:16,mRgb:"255,236,174",star:.08},
    sanctuaire_colonnes:{floor:F_AZURE,alt:F_IVORY,path:F_CLOUD_B,w:"water",wall:"marble_azure",br:"crystal_b",fc:"#bccbe0",ac:"#d2c7b4",pc:"#dce9f8",wc:"#1b3a63",bc:"rgba(196,222,250,.44)",tint:"rgba(156,206,255,.07)",gCol:"#4f8ca6",gHi:"#a6e2f8",motes:18,mRgb:"218,238,255",star:.1},
    sanctuaire_bosquet:{floor:F_EGB_TEAL,alt:F_EGB_CYAN,path:F_EG_GOLD,w:"water2",wall:"terrace_blue",br:"crystal_b",fc:"#2d6b80",ac:"#387f91",pc:"#d9c698",wc:"#133552",bc:"rgba(148,224,242,.38)",tint:"rgba(112,202,240,.08)",gCol:"#2d8ca0",gHi:"#8ae6f4",motes:22,mRgb:"178,240,255",star:.12},
    sanctuaire_degres:{floor:F_CLOUD_P,alt:F_IVORY,path:F_EGB_GOLD,w:"ether_b",wall:"marble_gold",br:"crystal_g",fc:"#d8c4a6",ac:"#e4d6bc",pc:"#ebd59e",wc:"#1c2d54",bc:"rgba(246,216,136,.44)",tint:"rgba(255,218,140,.07)",gCol:"#6b8f52",gHi:"#d6df86",motes:18,mRgb:"255,232,164",star:.1},
    sanctuaire_voutes:{floor:F_MARBLE_V,alt:F_CLOUD_B,path:F_AZURE,w:"ether_p",wall:"vault_astral",br:"crystal_v",fc:"#3e4472",ac:"#58649a",pc:"#a9b9dc",wc:"#1a1c42",bc:"rgba(182,196,255,.40)",tint:"rgba(128,148,255,.11)",gCol:"#5e6eb8",gHi:"#b2c2ff",motes:24,mRgb:"196,212,255",star:.2,abyss:1},
    sanctuaire_jardins:{floor:F_EG_GOLD,alt:F_EG_EMER,path:F_EG_SAND,w:"ether_b",wall:"terrace_gold",br:"crystal_g",fc:"#7b8a42",ac:"#438a6b",pc:"#e6d5a8",wc:"#1a3458",bc:"rgba(238,218,142,.42)",tint:"rgba(255,222,138,.08)",gCol:"#4d9a62",gHi:"#d8e882",motes:22,mRgb:"255,238,162",star:.14},
    sanctuaire_miroir:{floor:F_AZURE,alt:F_CLOUD_B,path:F_EGB_CREAM,w:"ether_b",wall:"marble_azure",br:"crystal_b",fc:"#bfd0e6",ac:"#d2e2f6",pc:"#f0e8d6",wc:"#132245",bc:"rgba(186,222,255,.46)",tint:"rgba(148,198,255,.09)",gCol:"#4d8aa8",gHi:"#b6e8ff",motes:26,mRgb:"218,242,255",star:.22,mirror:1},
    sanctuaire_cloitre:{floor:F_CLOUD_P,alt:F_EGB_GOLD,path:F_IVORY,w:"water",wall:"terrace_gold",br:"crystal_g",fc:"#d8c3a2",ac:"#e4cf8c",pc:"#e6d8bd",wc:"#1e3f68",bc:"rgba(244,214,132,.44)",tint:"rgba(255,214,128,.08)",gCol:"#6d904c",gHi:"#e2df88",motes:20,mRgb:"255,228,150",star:.12},
    sanctuaire_pont:{floor:F_AZURE,alt:F_MARBLE_V,path:F_CLOUD_P,w:"ether_b",wall:"chasm_rim",br:"crystal_g",fc:"#b6c5de",ac:"#6e78ac",pc:"#e8d9bd",wc:"#0f1636",bc:"rgba(196,216,255,.48)",tint:"rgba(138,176,255,.11)",gCol:"#5f83ba",gHi:"#c4dcff",motes:28,mRgb:"224,236,255",star:.28,abyss:1},
    sanctuaire_vestibule:{floor:F_IVORY,alt:F_AZURE,path:F_EGB_GOLD,w:"ether_b",wall:"solar_ivory",br:"crystal_g",fc:"#dcd0b8",ac:"#c6d5e8",pc:"#f2dc9b",wc:"#182c54",bc:"rgba(255,220,126,.48)",tint:"rgba(255,220,142,.09)",gCol:"#648ca4",gHi:"#e6df96",motes:24,mRgb:"255,232,162",star:.16},
    sanctuaire_observatoire:{floor:F_OBS_WOOD,alt:F_OBS_GOLD,path:F_OBS_BLUE,w:"water",wall:"interior_obs",br:"crystal_g",fc:"#7a5d42",ac:"#b89e64",pc:"#4f6796",wc:"#16223e",bc:"rgba(228,194,116,.38)",tint:"rgba(148,184,255,.05)",gCol:"#4d7fa0",gHi:"#9ed4f2",motes:12,mRgb:"255,232,172",star:.06,interior:1},
    sanctuaire_coeur:{floor:F_MARBLE_R,alt:F_CLOUD_P,path:F_EGB_GOLD,w:"ether_p",wall:"solar_ivory",br:"crystal_g",fc:"#7c5c82",ac:"#e4cfac",pc:"#f5d88e",wc:"#121238",bc:"rgba(255,216,120,.54)",tint:"rgba(255,204,132,.11)",gCol:"#8c78b8",gHi:"#ffd88e",motes:32,mRgb:"255,232,168",star:.32,abyss:1,arena:1}
  };
  const ZONE_IDS=Object.keys(ZONE_PROFILES);

  let _loaded=false,_theme="sanctuaire_parvis",_sess=null;
  const _dims=Object.create(null),_clean=Object.create(null);
  const getAtlas=()=>(window.MapEngine&&window.MapEngine.SpriteAtlas)||window.SpriteAtlas||null;
  const getSA=()=>window.SanctuaireAtlas||WE.SANCTUAIRE_ATLAS||null;
  const prof=th=>ZONE_PROFILES[th]||ZONE_PROFILES.sanctuaire_parvis;
  const osc=(t,s,p)=>.5+.5*Math.sin((t||0)*s+(p||0));
  function syncDims(){const sa=getSA();if(!sa||!sa.COORDS)return;for(const s in sa.COORDS)for(const k in sa.COORDS[s])_dims[k]=[sa.COORDS[s][k][2],sa.COORDS[s][k][3]];}
  function ensureLoaded(s){if(s)_sess=s;if(_loaded)return;syncDims();const sa=getSA();if(!sa)return;_loaded=true;if(sa.register)sa.register();if(sa.loadAll)sa.loadAll();}
  const ready=k=>{const a=getAtlas();return Boolean(a&&a.isReady&&a.isReady(k||"s8.cf_w_0"));};
  function spr(ctx,k,x,y,w,h){const a=getAtlas();if(!a||!a.isReady||!a.isReady(k))return false;ctx.imageSmoothingEnabled=false;return a.drawTile(ctx,k,Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function sprClean(ctx,k,x,y,w,h){
    const a=getAtlas();if(!a||!a.isReady||!a.isReady(k))return false;if(!_dims[k])syncDims();
    const dm=_dims[k];if(!dm||typeof document==="undefined")return spr(ctx,k,x,y,w,h);
    let e=_clean[k];
    if(!e){const c=document.createElement("canvas");c.width=dm[0]+2;c.height=dm[1]+2;const o=c.getContext("2d");if(o){o.imageSmoothingEnabled=false;a.drawTile(o,k,1,1,dm[0],dm[1]);e=_clean[k]={c,w:dm[0],h:dm[1]};}}
    if(!e)return spr(ctx,k,x,y,w,h);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(e.c,1,1,e.w,e.h,Math.round(x),Math.round(y),Math.round(w),Math.round(h));return true;
  }
  function drawGlow(ctx,cx,cy,rad,rgb,a0){
    const a=Number.isFinite(a0)?Math.max(0,Math.min(1,a0)):.2;if(a<=.01)return;
    ctx.save();const g=ctx.createRadialGradient(cx,cy,1,cx,cy,rad);
    g.addColorStop(0,`rgba(${rgb},${a.toFixed(2)})`);g.addColorStop(1,`rgba(${rgb},0)`);
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,rad,0,6.2832);ctx.fill();ctx.restore();
  }
  const drawShadow=(ctx,cx,cy,rx,ry,a)=>el(ctx,`rgba(14,18,40,${(a||.28).toFixed(2)})`,cx,cy,rx,ry);

  /* CRITIQUE : resTh retourne TOUJOURS la chaîne themeId, jamais l'objet profil */
  const resTh=(th,s)=>
    (typeof th==="string"&&ZONE_PROFILES[th]?th:null)||
    (s&&typeof s.themeHint==="string"&&ZONE_PROFILES[s.themeHint]?s.themeHint:null)||
    (s&&typeof s.areaId==="string"&&ZONE_PROFILES[s.areaId]?s.areaId:null)||
    (ZONE_PROFILES[_theme]?_theme:"sanctuaire_parvis");
  const setCtx=(th,s)=>{if(typeof th==="string"&&ZONE_PROFILES[th])_theme=th;if(s)_sess=s;};
  const getCell=(s,r,c)=>{const g=s&&s.grid;return(!g||r<0||c<0||r>=g.length||c>=g[r].length)?T_WALL:g[r][c];};
  const isWall=(s,r,c)=>getCell(s,r,c)===T_WALL;
  const isWater=(s,r,c)=>{const t=getCell(s,r,c);return t===T_HAZARD||t===T_BRIDGE;};
  const isPath=(s,r,c)=>isPathTile(getCell(s,r,c));
  const isWalk=(s,r,c)=>{const t=getCell(s,r,c);return t!==T_WALL&&t!==T_HAZARD;};
  const isBridge=(s,r,c)=>getCell(s,r,c)===T_BRIDGE;
  const pickF=(l,r,c,sa)=>!l||!l.length?"s8.cf_w_0":l.length===1?l[0]:(tileHash(r,c,sa+17)%10<7)?l[0]:l[tileHash(r>>1,c>>1,sa)%l.length];

  /* 1. Sols célestes lisses & variés */
  function drawSanctuaireFloor(ctx,sx,sy,r,c,th,s,t){
    const id=resTh(th,s),P=prof(id),lm=s&&s.landmarks,h=tileHash(r,c,311);
    if(id==="sanctuaire_observatoire"){
      const rp=lm&&boxAt(lm.carpets,r,c),sp=lm&&lm.astralSphere,near=sp&&Math.abs(c-sp.x-.5)<3.6&&Math.abs(r-sp.y-.5)<3.6;
      const fk=near?((c+r)&1?"s8.obs_chk_b":"s8.obs_chk_d"):(r<=5||c<=3||c>=18)?pickF(F_OBS_GOLD,r,c,71):pickF(F_OBS_WOOD,r,c,53);
      if(!spr(ctx,fk,sx,sy,T,T))fr(ctx,near?"#3c4b70":P.fc,sx,sy,T,T);
      if(!near&&r>5&&c>3&&c<18)fr(ctx,"rgba(255,226,158,.05)",sx,sy+(h&7)*4,T,1);
      if(rp){
        const n=inBox(rp,c,r-1,0),sv=inBox(rp,c,r+1,0),w=inBox(rp,c-1,r,0),e=inBox(rp,c+1,r,0);
        if(!spr(ctx,"s8.rug_blue_"+p9(n,sv,w,e),sx,sy,T,T))fr(ctx,"#2f5388",sx,sy,T,T);
        rim(ctx,"#e8c468",sx,sy,n,sv,w,e,2);
      }
      return true;
    }
    if(id==="sanctuaire_coeur"){
      const dist=Math.hypot(c-15.5,r-13.5),gold=dist<5.4||(dist>7.8&&dist<9.2);
      if(!spr(ctx,pickF(gold?F_CLOUD_P:F_MARBLE_R,r,c,gold?97:83),sx,sy,T,T))fr(ctx,gold?P.ac:P.fc,sx,sy,T,T);
      if(Math.abs(dist-5.4)<.55||Math.abs(dist-8.5)<.45)fr(ctx,`rgba(255,222,126,${(.22+.08*osc(t,1.8,dist)).toFixed(2)})`,sx,sy,T,T);
      else if(h%23===0)fr(ctx,"rgba(255,232,168,.16)",sx+12,sy+12,6,6);
      return true;
    }
    if(id==="sanctuaire_colonnes"&&lm&&lm.observatoryBuilding&&inBox(lm.observatoryBuilding,c,r,0)){
      if(!spr(ctx,pickF(F_IVORY,r,c,41),sx,sy,T,T))fr(ctx,"#dfd2bc",sx,sy,T,T);
      fr(ctx,"rgba(182,216,255,.10)",sx,sy,T,T);return true;
    }
    const alt=((Math.sin(r*.42+c*.28)+Math.cos(r*.19-c*.37))>.72)||(h%11===0);
    if(!spr(ctx,pickF(alt?P.alt:P.floor,r,c,id==="sanctuaire_bosquet"?29:59),sx,sy,T,T))fr(ctx,alt?P.ac:P.fc,sx,sy,T,T);
    if(id==="sanctuaire_parvis"||id==="sanctuaire_vestibule"||id==="sanctuaire_degres"||id==="sanctuaire_cloitre"){
      if(h%13===0)fr(ctx,"rgba(255,232,168,.11)",sx+4,sy+4,T-8,2);
      if(h%29===0)fr(ctx,"rgba(255,248,224,.12)",sx+14,sy+14,3,3);
    }else if(id==="sanctuaire_miroir"){
      fr(ctx,"rgba(186,226,255,.07)",sx,sy,T,T);
      if(h%17===0)fr(ctx,`rgba(220,242,255,${(.16+.1*osc(t,2,r+c)).toFixed(2)})`,sx+(h&15)+4,sy+((h>>4)&15)+4,2,2);
    }else if((id==="sanctuaire_bosquet"||id==="sanctuaire_jardins")&&h%19===0)spr(ctx,id==="sanctuaire_bosquet"?"s8.egb_leaf_t":"s8.eg_leaf_g",sx+4,sy+4,24,24);
    else if(id==="sanctuaire_voutes"){
      fr(ctx,"rgba(96,112,210,.09)",sx,sy,T,T);
      if(h%23===0)el(ctx,`rgba(196,214,255,${(.18+.1*osc(t,1.7,r*2+c)).toFixed(2)})`,sx+16,sy+16,3,3);
    }else if(id==="sanctuaire_pont"&&h%9===0)fr(ctx,"rgba(255,226,148,.09)",sx,sy+2,T,2);
    return true;
  }

  /* 2. Chemins & grands escaliers 3 cases */
  function drawStair(ctx,sx,sy,r,c,box,id,t){
    const P=prof(id),lx=c-box.x0,ly=r-box.y0,hR=Math.max(1,box.y1-box.y0+1),az=id==="sanctuaire_voutes"||id==="sanctuaire_colonnes"||id==="sanctuaire_miroir";
    const bc=az?"#b7c8e6":"#dfd0b4",hi=az?"#e9f3ff":"#fff5de",sh=az?"#6177a0":"#9c8258",rc=az?"#8aa4d0":"#c8ab72";
    fr(ctx,bc,sx,sy,T,T);
    for(let i=0;i<3;i++){const yy=sy+Math.round(i*T/3),hh=Math.round(T/3);fr(ctx,(i+ly)&1?hi:bc,sx,yy,T,hh-2);fr(ctx,sh,sx,yy+hh-2,T,2);fr(ctx,"rgba(255,244,204,.22)",sx+2,yy+1,T-4,2);}
    if(lx===0){fr(ctx,sh,sx,sy,5,T);fr(ctx,rc,sx+1,sy,3,T);fr(ctx,P.bc,sx+4,sy,1,T);}
    if(lx===box.x1-box.x0){fr(ctx,sh,sx+T-5,sy,5,T);fr(ctx,rc,sx+T-4,sy,3,T);fr(ctx,P.bc,sx+T-5,sy,1,T);}
    if(ly===0)fr(ctx,`rgba(255,232,158,${(.28+.1*osc(t,2,c)).toFixed(2)})`,sx+(lx?0:4),sy,T-(lx===0||lx===box.x1-box.x0?4:0),3);
    if(ly===hR-1)fr(ctx,"rgba(38,44,78,.28)",sx,sy+T-2,T,2);
    return true;
  }
  function drawSanctuairePath(ctx,sx,sy,r,c,nb,th,s,t){
    const id=resTh(th,s),P=prof(id),lm=s&&s.landmarks,st=lm&&boxAt(lm.stairs,r,c);
    if(st)return drawStair(ctx,sx,sy,r,c,st,id,t);
    const n=isPath(s,r-1,c),sv=isPath(s,r+1,c),w=isPath(s,r,c-1),e=isPath(s,r,c+1);
    if(!spr(ctx,pickF(P.path,r,c,id==="sanctuaire_observatoire"?67:101),sx,sy,T,T))fr(ctx,P.pc,sx,sy,T,T);
    rim(ctx,id==="sanctuaire_observatoire"?"rgba(232,196,104,.45)":P.bc,sx,sy,n,sv,w,e,2);
    if(!n&&id!=="sanctuaire_observatoire")fr(ctx,"rgba(255,248,224,.28)",sx+2,sy+2,T-4,1);
    if((id==="sanctuaire_coeur"||id==="sanctuaire_vestibule"||id==="sanctuaire_parvis")&&tileHash(r,c,173)%9===0)fr(ctx,`rgba(255,232,158,${(.18+.08*osc(t,2,r+c)).toFixed(2)})`,sx+12,sy+12,8,8);
    if(id==="sanctuaire_vestibule"&&lm&&lm.solarGate&&r<=lm.solarGate.y+3&&c>=lm.solarGate.x0&&c<=lm.solarGate.x1)fr(ctx,`rgba(255,222,126,${(.24+.1*osc(t,2.4,c)).toFixed(2)})`,sx,sy,T,T);
    return true;
  }

  /* 3. Bassins étoilés & éther animé + berges N/S/O/E */
  function drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s){
    const id=resTh(th,s),P=prof(id),nW=isWater(s,r-1,c),sW=isWater(s,r+1,c),wW=isWater(s,r,c-1),eW=isWater(s,r,c+1);
    const f=(Math.floor((t||0)*3.4)+(r>>1)+(c>>1))&3,eth=P.w==="ether_b"||P.w==="ether_p";
    const key="s8."+(eth?(P.w==="ether_p"?"ethp_":"ethb_"):P.w+"_")+p9(nW,sW,wW,eW)+"_"+f;
    if(!spr(ctx,key,sx,sy,T,T)){fr(ctx,P.wc,sx,sy,T,T);fr(ctx,`rgba(${eth?"148,186,255":"128,208,248"},${(.22+.14*osc(t,2.2,r*.7+c*.9)).toFixed(2)})`,sx+4,sy+10+((f*3)&7),T-8,2);}
    const h=tileHash(r,c,409);
    if(P.star>0&&h%(P.abyss?4:7)===0){const tw=osc(t,1.8+(h%5)*.35,h&63);if(tw>.38)fr(ctx,`rgba(${h&3?"212,234,255":"255,232,164"},${Math.min(.9,(tw-.3)*1.15).toFixed(2)})`,sx+5+(h%20),sy+5+((h>>5)%20),tw>.78?3:2,tw>.78?3:2);}
    if(P.mirror&&(r+c)%5===0)fr(ctx,`rgba(196,228,255,${(.08+.05*osc(t,1.5,c*.5)).toFixed(2)})`,sx,sy+8,T,6);
    const hi=P.abyss?"#b8c8f2":"#f2ebd8",sh=P.abyss?"#2b3268":"#4b6a8e";
    if(!nW){fr(ctx,hi,sx,sy,T,3);fr(ctx,sh,sx,sy+3,T,3);}if(!sW){fr(ctx,sh,sx,sy+T-4,T,4);fr(ctx,hi,sx,sy+T-5,T,1);}
    if(!wW){fr(ctx,hi,sx,sy,3,T);fr(ctx,sh,sx+3,sy,2,T);}if(!eW){fr(ctx,sh,sx+T-3,sy,3,T);fr(ctx,hi,sx+T-4,sy,1,T);}
    return true;
  }

  /* 4. Ponts cristallins auto-orientés (0 rambarde en travers sur !nB && !sB) */
  function drawSanctuaireBridge(ctx,sx,sy,r,c,t,nb,th,s){
    const id=resTh(th,s),P=prof(id);drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,id,s);
    const nB=isBridge(s,r-1,c),sB=isBridge(s,r+1,c),wB=isBridge(s,r,c-1),eB=isBridge(s,r,c+1);
    const nW=isWalk(s,r-1,c),sW=isWalk(s,r+1,c),wW=isWalk(s,r,c-1),eW=isWalk(s,r,c+1);
    const isH=(!nB&&!sB)?true:(!wB&&!eB)?false:((wB||eB)&&!(nB&&sB));
    const g=P.br==="crystal_g",v=P.br==="crystal_v",dk=g?"#efe3c8":v?"#ccd6f2":"#d8eaf9",da=g?"#dfd0ad":v?"#b6c2e6":"#bed8f2",hi=g?"#fff8e6":"#f2f8ff",rl=g?"#d8b45c":v?"#8fa2dc":"#7cb8e4",ed=g?"#7c6232":v?"#3c4678":"#32587c";
    const glow=`rgba(${g?"255,228,150":"180,224,255"},${(.12+.08*osc(t,2.2,r*.5+c*.5)).toFixed(2)})`;
    if(isH){
      const tr=!nB&&!nW?4:0,br=!sB&&!sW?4:0,y0=sy+tr,hh=T-tr-br;
      fr(ctx,"rgba(12,18,44,.38)",sx,sy+T-2,T,3);
      for(let i=0;i<4;i++){fr(ctx,i&1?da:dk,sx+i*8,y0,8,hh);fr(ctx,"rgba(255,255,255,.22)",sx+i*8,y0+1,7,1);}
      fr(ctx,glow,sx,y0+Math.round(hh*.35),T,5);
      if(tr){fr(ctx,ed,sx,sy,T,5);fr(ctx,rl,sx,sy+1,T,3);fr(ctx,hi,sx,sy+1,T,1);}
      if(br){fr(ctx,ed,sx,sy+T-5,T,5);fr(ctx,rl,sx,sy+T-4,T,3);fr(ctx,hi,sx,sy+T-4,T,1);}
      if((tr||br)&&(!wB||!eB)){const px=!wB?sx+1:sx+T-5;if(tr){fr(ctx,ed,px,sy-1,4,6);fr(ctx,hi,px+1,sy,2,2);}if(br){fr(ctx,ed,px,sy+T-6,4,6);fr(ctx,hi,px+1,sy+T-5,2,2);}}
    }else{
      const lr=!wB&&!wW?4:0,rr=!eB&&!eW?4:0,x0=sx+lr,ww=T-lr-rr;
      fr(ctx,"rgba(12,18,44,.32)",sx+T-2,sy,3,T);
      for(let i=0;i<4;i++){fr(ctx,i&1?da:dk,x0,sy+i*8,ww,8);fr(ctx,"rgba(255,255,255,.22)",x0+1,sy+i*8,ww-2,1);}
      fr(ctx,glow,x0+Math.round(ww*.35),sy,5,T);
      if(lr){fr(ctx,ed,sx,sy,5,T);fr(ctx,rl,sx+1,sy,3,T);fr(ctx,hi,sx+1,sy,1,T);}
      if(rr){fr(ctx,ed,sx+T-5,sy,5,T);fr(ctx,rl,sx+T-4,sy,3,T);fr(ctx,hi,sx+T-4,sy,1,T);}
      if((lr||rr)&&(!nB||!sB)){const py=!nB?sy+1:sy+T-5;if(lr){fr(ctx,ed,sx-1,py,6,4);fr(ctx,hi,sx,py+1,2,2);}if(rr){fr(ctx,ed,sx+T-6,py,6,4);fr(ctx,hi,sx+T-5,py+1,2,2);}}
    }
    return true;
  }

  /* 5. Murs célestes, terrasses, voûtes & intérieur Z10 (0 fallback gris) */
  function drawSanctuaireWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,s){
    const id=resTh(th,s),P=prof(id),W=WP[P.wall]||WP.marble_gold,h=tileHash(r,c,521);
    if(id==="sanctuaire_observatoire"){
      if(!spr(ctx,!sW?"s8.obs_wall_bb":!nW?"s8.obs_wall_bt":"s8.obs_wall_bm",sx,sy,T,T)){fr(ctx,W.top,sx,sy,T,T);if(!sW){fr(ctx,W.f,sx,sy+12,T,20);fr(ctx,W.b,sx,sy+29,T,3);}}
      if(!sW){fr(ctx,W.trim,sx,sy+11,T,2);if(c%4===1&&c>=4&&c<=17)sprClean(ctx,"s8.obs_win_1",sx+4,sy+2,24,26);}
      if(!nW)fr(ctx,W.hi,sx,sy,T,2);if(!wW)fr(ctx,W.rim,sx,sy,2,T);if(!eW)fr(ctx,W.rim,sx+T-2,sy,2,T);
      return true;
    }
    const tk=!sW?(P.wall==="terrace_blue"?"s8.ledge_v_0":P.wall==="terrace_gold"?"s8.ledge_r_0":null):null;
    fr(ctx,W.top,sx,sy,T,T);if(h%3===0)fr(ctx,W.glow,sx+2,sy+2,T-4,3);
    if(sW){fr(ctx,"rgba(255,255,255,.06)",sx+(h&7),sy+6,12,6);fr(ctx,"rgba(18,22,48,.10)",sx,sy+T-2,T,2);}
    else{
      if(tk&&spr(ctx,tk,sx,sy,T,14))fr(ctx,W.f,sx,sy+14,T,18);
      else{fr(ctx,W.hi,sx,sy,T,3);fr(ctx,W.trim,sx,sy+11,T,3);fr(ctx,W.f,sx,sy+14,T,11);fr(ctx,W.f2,sx,sy+25,T,5);fr(ctx,W.b,sx,sy+30,T,2);}
      fr(ctx,W.rim,sx+(c&1?15:7),sy+14,1,16);fr(ctx,W.rim,sx+(c&1?29:23),sy+14,1,16);
      if((id==="sanctuaire_voutes"||id==="sanctuaire_vestibule")&&c%4===2){fr(ctx,W.b,sx+8,sy+15,16,15);fr(ctx,id==="sanctuaire_voutes"?"rgba(154,186,255,.32)":"rgba(255,222,126,.34)",sx+10,sy+17,12,11);}
      if(id==="sanctuaire_bosquet"||id==="sanctuaire_jardins"){fr(ctx,W.hi,sx,sy+10,T,2);fr(ctx,id==="sanctuaire_bosquet"?"rgba(116,228,248,.22)":"rgba(248,224,132,.22)",sx+3,sy+15,T-6,3);}
      fr(ctx,"rgba(12,16,38,.20)",sx,sy+T-1,T,1);
    }
    if(!nW)fr(ctx,W.hi,sx,sy,T,2);if(!wW){fr(ctx,W.rim,sx,sy,2,T);fr(ctx,W.hi,sx+2,sy,1,T);}if(!eW){fr(ctx,W.rim,sx+T-2,sy,2,T);fr(ctx,W.b,sx+T-1,sy,1,T);}
    return true;
  }

  /* 6. Relief socle (herbes, fontaine, autel unique Z11, passages) */
  function drawGrass(ctx,sx,sy,r,c,t,th,ex){
    const P=prof(th),pDx=(ex&&ex.pDx)||0,pDy=(ex&&ex.pDy)||0,push=Math.max(0,1-Math.hypot(pDx,pDy)/1.15)*(ex&&ex.mov?6:2.8),h=tileHash(r,c,647),wind=Math.sin((t||0)*1.9+c*.7+r*.5)*1.6;
    for(let i=0;i<5;i++){const bx=sx+5+i*5.5+((h+i*7)%3),by=sy+23+((i+h)&1)*3,sw=wind+(bx>=sx+16+pDx*16?1:-1)*push;ctx.strokeStyle=i&1?P.gCol:P.gHi;ctx.lineWidth=i===2?2.4:1.9;ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+sw*.45,by-5,bx+sw,by-9-(i%3)*2.2);ctx.stroke();}
    if(!(h&1))el(ctx,th==="sanctuaire_bosquet"||th==="sanctuaire_voutes"?"rgba(176,238,255,.78)":"rgba(255,236,158,.78)",sx+9+(h%14)+wind*.5,sy+15+((h>>2)%6),1.8,1.8);
    return true;
  }
  function drawTallGrassForeground(ctx,sx,sy,r,c,t,pDx,pDy,mov){
    const P=prof(_theme),part=Math.max(0,1-Math.hypot(pDx||0,pDy||0)/.92)*(mov?6.5:3),wind=Math.sin((t||0)*2.2+c*.8)*1.2;
    ctx.globalAlpha=.78;ctx.lineWidth=2;
    for(let i=0;i<4;i++){const bx=sx+6+i*6.5;ctx.strokeStyle=i&1?P.gHi:P.gCol;ctx.beginPath();ctx.moveTo(bx,sy+28);ctx.lineTo(bx+wind+(bx<sx+16?-1:1)*part,sy+19-(i&1)*3);ctx.stroke();}
    ctx.globalAlpha=1;return true;
  }
  function drawFountain(ctx,sx,sy,t){
    const p=osc(t,2.2,0);drawShadow(ctx,sx+16,sy+23,16,10,.36);
    el(ctx,"#d8cab0",sx+16,sy+18,15.5,10.5);el(ctx,"#fff5dd",sx+16,sy+17,13.5,8.5);el(ctx,"#2b5e96",sx+16,sy+17,11.2,7);
    el(ctx,`rgba(164,228,255,${(.48+.22*p).toFixed(2)})`,sx+16,sy+17,6.5+p*2.5,4+p);fr(ctx,"#efe3c8",sx+14,sy+6,4,12);el(ctx,"#ffdc78",sx+16,sy+6,3.2,2.2);
    drawGlow(ctx,sx+16,sy+14,30,"164,224,255",.22+.08*p);return true;
  }
  function drawBossAltar(ctx,sx,sy,t,ex){
    const alive=!ex||ex.bossAlive!==false,p=osc(t,2.4,.4),f=Math.floor((t||0)*4)&3;drawShadow(ctx,sx+16,sy+20,19,13,.42);
    if(!spr(ctx,"s8.pad_r_"+f,sx-2,sy-2,T+4,T+4))el(ctx,"rgba(255,212,118,.28)",sx+16,sy+17,16,11);
    ctx.strokeStyle=alive?`rgba(255,224,126,${(.72+.26*p).toFixed(2)})`:"rgba(182,196,232,.4)";ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(sx+16,sy+17,15,10.5,0,0,6.2832);ctx.stroke();
    ctx.strokeStyle=alive?`rgba(176,220,255,${(.55+.25*p).toFixed(2)})`:"rgba(150,164,200,.3)";ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(sx+16,sy+17,8,5.5,0,0,6.2832);ctx.stroke();
    if(alive){sprClean(ctx,"s8.d_altar_w_0",sx,sy-14,32,32);sprClean(ctx,"s8.orb_ro_"+f,sx+8,sy-10,16,16);drawGlow(ctx,sx+16,sy+10,46,"255,216,120",.28+.1*p);}
    return true;
  }
  function drawPassageMarker(ctx,sx,sy,r,c,t,s,ex){
    const p=osc(t,3,r*.7+c*.9),psg=ex&&ex.psgInfo,kd=(psg&&psg.kind)||(ex&&ex.pKind)||"",arr=Boolean(psg&&psg.id&&(psg.id.endsWith("_1")||!/_\d+$/.test(psg.id)));
    const col=kd==="solar_gate"||kd==="boss_gate"?"255,218,116":(kd==="vault_entry"||kd==="astral_vault")?"168,204,255":(kd==="door_in"||kd==="door_exit")?"255,232,148":"212,234,255";
    el(ctx,`rgba(${col},${((arr?.3+.18*p:.14)*.62).toFixed(2)})`,sx+16,sy+16,12.5,8.5);
    if(arr){
      const sz=(s&&s.mapSize)||38,oy=Math.sin((t||0)*3.8)*1.5;ctx.strokeStyle=`rgba(255,248,224,${(.68+.3*p).toFixed(2)})`;ctx.lineWidth=2;ctx.beginPath();
      if(r<=2){ctx.moveTo(sx+10,sy+19+oy);ctx.lineTo(sx+16,sy+12+oy);ctx.lineTo(sx+22,sy+19+oy);}
      else if(c<=2){ctx.moveTo(sx+19+oy,sy+10);ctx.lineTo(sx+12+oy,sy+16);ctx.lineTo(sx+19+oy,sy+22);}
      else if(c>=sz-3){ctx.moveTo(sx+13-oy,sy+10);ctx.lineTo(sx+20-oy,sy+16);ctx.lineTo(sx+13-oy,sy+22);}
      else{ctx.moveTo(sx+10,sy+13-oy);ctx.lineTo(sx+16,sy+20-oy);ctx.lineTo(sx+22,sy+13-oy);}
      ctx.stroke();
    }
    return true;
  }

  /* 7. Décal socle + atmosphère céleste + hook C1/C2 */
  function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th){
    const s=rc&&rc.session,t=(rc&&rc.t)||0,lm=s&&s.landmarks,sb=WE.SANCTUAIRE_BUILDINGS;
    if(tile===T_CAMP){drawShadow(ctx,sx+16,sy+21,16,10,.3);el(ctx,"rgba(232,216,184,.58)",sx+16,sy+20,14,9);ctx.save();ctx.strokeStyle="rgba(255,222,126,.65)";ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.beginPath();ctx.ellipse(sx+16,sy+20,14,9.5,0,0,6.2832);ctx.stroke();ctx.restore();drawGlow(ctx,sx+16,sy+18,28,"255,212,118",.18+.06*osc(t,3.8,c));}
    if(lm&&lm.centralAltar&&lm.centralAltar.x===c&&lm.centralAltar.y===r){if(!spr(ctx,"s8.pad_v_"+(Math.floor(t*3)&3),sx-2,sy-2,T+4,T+4))el(ctx,"rgba(182,224,255,.32)",sx+16,sy+16,15,10);drawGlow(ctx,sx+16,sy+16,30,"182,226,255",.22+.08*osc(t,2,0));}
    if(lm&&Array.isArray(lm.vaultEntries))for(let i=0;i<lm.vaultEntries.length;i++)if(lm.vaultEntries[i]&&lm.vaultEntries[i].x===c&&lm.vaultEntries[i].y===r)drawGlow(ctx,sx+16,sy+16,26,"172,202,255",.22+.08*osc(t,2.4,i));
    if(!sb&&th==="sanctuaire_colonnes"&&lm&&lm.observatoryBuilding){const b=lm.observatoryBuilding;if(r===b.doorY-1&&c===Math.round((b.doorX0+b.doorX1)*.5))drawGlow(ctx,sx+16,sy+16,32,"255,222,126",.18+.06*osc(t,2,0));}
    if(sb&&sb.drawGroundDecal)sb.drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th);
  }
  function drawAtmosphere(rc,th){
    if(!rc||!rc.ctx)return;
    const ctx=rc.ctx,w=rc.viewW||rc.VIEW_W||448,h=rc.viewH||rc.VIEW_H||352,cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0,P=prof(th),s=rc.session,lm=s&&s.landmarks;
    ctx.save();fr(ctx,P.tint,0,0,w,h);
    if(!P.interior){const p=osc(t,1.1,0);drawGlow(ctx,w*.5,h*.08,w*.48,"255,226,150",.06+.03*p);drawGlow(ctx,w*.18,h*.85,w*.36,"148,202,255",.05+.02*p);if(th==="sanctuaire_coeur")drawGlow(ctx,w*.5,h*.25,w*.42,"255,204,112",.08+.04*p);}
    if(lm&&lm.fountain&&Number.isFinite(lm.fountain.x)){const lx=lm.fountain.x*T+16-cx,ly=lm.fountain.y*T+14-cy;if(lx>-80&&lx<w+80&&ly>-80&&ly<h+80)drawGlow(ctx,lx,ly,46,"164,224,255",.14+.05*osc(t,2,0));}
    const al=lm&&(lm.bossAltar||lm.altarSpot);if(al&&Number.isFinite(al.x)){const lx=al.x*T+16-cx,ly=al.y*T+14-cy;if(lx>-110&&lx<w+110&&ly>-110&&ly<h+110)drawGlow(ctx,lx,ly,76,"255,214,118",.18+.08*osc(t,2.2,.5));}
    for(let i=0;i<P.motes;i++){const sd=(i*1597334677)>>>0,tw=osc(t,1.2+(i%5)*.32,sd&63);if(tw<.28)continue;const x=(((sd%w)+t*(i&1?3.2:-2.4)-cx*.25)%w+w)%w,y=((((sd>>>10)%h)+t*(-4.5-(i%3)*1.8)-cy*.25)%h+h)%h;ctx.fillStyle=`rgba(${P.mRgb},${Math.min(.72,(tw-.28)*.85).toFixed(2)})`;ctx.fillRect(Math.round(x),Math.round(y),i%4===0?2.5:1.5,i%4===0?2.5:1.5);}
    const sb=WE.SANCTUAIRE_BUILDINGS;if(sb&&sb.drawAtmosphere)sb.drawAtmosphere(rc,th);ctx.restore();
  }

  /* 8. Enregistrement des 12 zones + proxy sanctuaire + exports */
  function mkRenderer(id){
    return{
      id,skipWallCastShadow:true,ensureLoaded,
      drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc){
        const s=rc&&rc.session,th=resTh(id,s),t=(rc&&rc.t)||0,sb=WE.SANCTUAIRE_BUILDINGS;setCtx(th,s);
        if(sb&&sb.drawGroundTile&&sb.drawGroundTile(ctx,sx,sy,r,c,tile,nb,rc,th))return true;
        if(tile===T_HAZARD){drawSanctuaireWater(ctx,sx,sy,r,c,t,nb,th,s);return true;}
        if(tile===T_BRIDGE){drawSanctuaireBridge(ctx,sx,sy,r,c,t,nb,th,s);return true;}
        drawSanctuaireFloor(ctx,sx,sy,r,c,th,s,t);
        if(tile===T_GRASS){fr(ctx,th==="sanctuaire_bosquet"?"rgba(44,126,148,.34)":th==="sanctuaire_jardins"?"rgba(104,158,76,.34)":"rgba(76,138,162,.28)",sx+4,sy+14,24,12);fr(ctx,"rgba(196,240,255,.16)",sx+8,sy+15,7,5);}
        else if(isPathTile(tile))drawSanctuairePath(ctx,sx,sy,r,c,nb,th,s,t);
        return true;
      },
      drawGroundDecal(ctx,sx,sy,r,c,tile,rc){const s=rc&&rc.session,th=resTh(id,s);setCtx(th,s);drawGroundDecal(ctx,sx,sy,r,c,tile,rc,th);},
      drawReliefTile(ctx,sx,sy,r,c,tile,rc,ex){
        const s=rc&&rc.session,th=resTh(id,s),t=(rc&&rc.t)||0,sb=WE.SANCTUAIRE_BUILDINGS;setCtx(th,s);
        if(sb&&sb.drawReliefTile&&sb.drawReliefTile(ctx,sx,sy,r,c,tile,rc,th,ex))return true;
        return tile===T_GRASS?drawGrass(ctx,sx,sy,r,c,t,th,ex):tile===T_FOUNTAIN?drawFountain(ctx,sx,sy,t):tile===T_ALTAR?drawBossAltar(ctx,sx,sy,t,ex):tile===T_PASSAGE?drawPassageMarker(ctx,sx,sy,r,c,t,s,ex):false;
      },
      drawTallGrassForeground,
      drawWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW){const th=resTh(id,_sess);setCtx(th,_sess);return drawSanctuaireWall(ctx,sx,sy,r,c,t,nW,sW,wW,eW,th,_sess);},
      drawWallCanopy(ctx,sx,sy,r,c,t,nW,sW,wW,eW){const sb=WE.SANCTUAIRE_BUILDINGS;if(sb&&sb.drawWallCanopy)sb.drawWallCanopy(ctx,sx,sy,r,c,t,nW,sW,wW,eW,_theme,_sess);return true;},
      drawAtmosphere(rc){drawAtmosphere(rc,resTh(id,rc&&rc.session));}
    };
  }
  ZONE_IDS.forEach(id=>{WE.BIOME_RENDERERS[id]=mkRenderer(id);});
  const R={id:"sanctuaire",skipWallCastShadow:true,zones:ZONE_IDS,ensureLoaded,resolve:s=>WE.BIOME_RENDERERS[resTh(null,s)]||WE.BIOME_RENDERERS.sanctuaire_parvis};
  ["drawGroundTile","drawGroundDecal","drawReliefTile","drawTallGrassForeground","drawWallTile","drawWallCanopy","drawAtmosphere"].forEach(m=>{
    R[m]=function(){
      const s=m==="drawGroundTile"?arguments[7]&&arguments[7].session:m==="drawGroundDecal"||m==="drawReliefTile"?arguments[6]&&arguments[6].session:m==="drawAtmosphere"?arguments[0]&&arguments[0].session:_sess;
      const fn=R.resolve(s)[m];return fn?fn.apply(null,arguments):false;
    };
  });
  WE.BIOME_RENDERERS.sanctuaire=R;
  WE._sanctuaireRenderHelpers={
    VERSION:"V8.0-v78d",ZONE_PROFILES,ZONE_IDS,ensureLoaded,ready,spr,sprClean,tileHash,drawGlow,drawShadow,
    getCell,isWall,isWater,isPath,isWalk,osc,drawSanctuaireFloor,drawSanctuairePath,drawSanctuaireWater,drawSanctuaireBridge,drawSanctuaireWall,drawPassageMarker
  };
  syncDims();
})();
