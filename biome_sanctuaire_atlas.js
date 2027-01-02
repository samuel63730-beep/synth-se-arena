/**
 * biome_sanctuaire_atlas.js — Atlas dédié Biome 8 Sanctuaire Astral (v78c — B1)
 * 5 PNG-8 dédiés + 5 planches partagées, coordonnées pixel-vérifiées.
 * Enregistre s8.* dans MapEngine.SpriteAtlas + window.SanctuaireAtlas sans gonfler tile_atlas.js.
 */
(function(G){
"use strict";
function atlas(){var m=G.MapEngine&&G.MapEngine.SpriteAtlas;return m||G.SpriteAtlas||null;}
var SHEETS=Object.freeze({
  fdr_enchanted_forest_blue:{url:"assets/tiles/fdr/fdr_enchanted_forest_blue.png",tile:16,cols:32,rows:32},
  fdr_enchanted_grounds_blue:{url:"assets/tiles/fdr/fdr_enchanted_grounds_blue.png",tile:16,cols:24,rows:12},
  fd_dreams:{url:"assets/tiles/fdr/fd_dreams.png",tile:16,cols:33,rows:28},
  fd_animated_dream:{url:"assets/tiles/fdr/fd_animated_dream.png",tile:16,cols:17,rows:19},
  fd_castle_animations:{url:"assets/tiles/fdr/fd_castle_animations.png",tile:16,cols:10,rows:2}
});
var SHARED_SHEETS=Object.freeze(["fdr_castle","fdr_enchanted_forest","fdr_enchanted_grounds","fdr_interior","fdr_water","fd_castle","fdr_caves","fdr_village"]);
var P9=["tl","t","tr","l","c","r","bl","b","br"];
function g(d,o){for(var k in o)d["s8."+k]=[o[k][0]*16,o[k][1]*16,16,16];}
function p(d,o){for(var k in o)d["s8."+k]=o[k];}
function b3(d,n,c,r,sc){for(var i=0;i<9;i++){if(sc&&i===4)continue;d["s8."+n+"_"+P9[i]]=[(c+i%3)*16,(r+(i/3|0))*16,16,16];}}
function rw(d,n,c,r,m,w,h){w=w||16;h=h||16;for(var i=0;i<m;i++)d["s8."+n+"_"+i]=[(c+i)*16,r*16,w,h];}
function pl(d,n,y,f){for(var j=0;j<f;j++)for(var i=0;i<9;i++)d["s8."+n+"_"+P9[i]+"_"+j]=[(j*6+i%3)*16,(y+(i/3|0))*16,16,16];}
function build(){
  var d={fdr_enchanted_forest_blue:{},fdr_enchanted_grounds_blue:{},fd_dreams:{},fd_animated_dream:{},fd_castle_animations:{},
    fdr_castle:{},fdr_enchanted_forest:{},fdr_enchanted_grounds:{},fdr_interior:{},fdr_water:{},
    fd_castle:{},fdr_caves:{},fdr_village:{}};

  // 1. fd_dreams (528x448, 33x28) — sols/murs célestes, escaliers, autels, statues, brasiers, cristaux, portes
  var dr=d.fd_dreams;
  // Sols nuages azur (0..2,1..3) & pêche/or (8..10,1..3), dalles indigo (5..7,1..3) & prune (13..15,1..3)
  b3(dr,"cloud_b",0,1);b3(dr,"cloud_p",8,1);
  b3(dr,"marble_v",5,1);b3(dr,"marble_r",13,1);
  b3(dr,"rim_bv",0,7);b3(dr,"rim_pr",8,7);
  b3(dr,"pit_b",0,10,1);b3(dr,"pit_p",8,10,1);
  b3(dr,"wall_r",0,13,1);b3(dr,"wall_v",8,13,1);
  b3(dr,"dstair_w",16,2);b3(dr,"dstair_v",24,2);
  g(dr,{
    sky_floor_0:[1,2],sky_floor_1:[1,4],sky_floor_2:[2,4],sky_star:[3,1],
    gold_floor_0:[9,2],gold_floor_1:[9,4],gold_floor_2:[10,4],gold_star:[11,1],
    star_r_0:[5,5],star_r_1:[6,5],star_r_2:[7,5],star_r_3:[6,6],
    star_v_0:[13,5],star_v_1:[14,5],star_v_2:[15,5],star_v_3:[14,6],
    ledge_v_0:[1,0],ledge_v_1:[3,0],ledge_v_star:[6,0],
    ledge_r_0:[9,0],ledge_r_1:[11,0],ledge_r_star:[14,0],
    niche_r_0:[5,13],niche_r_1:[6,13],niche_r_2:[7,13],
    niche_v_0:[13,13],niche_v_1:[14,13],niche_v_2:[15,13],
    plinth_r:[17,0],plinth_v:[25,0],grate_r:[16,1],grate_v:[24,1],
    pad_r_0:[2,21],pad_r_1:[3,21],pad_r_2:[4,21],pad_r_3:[5,21],
    pad_v_0:[17,21],pad_v_1:[18,21],pad_v_2:[19,21],pad_v_3:[20,21]
  });
  // Éléments symétriques prune/or (w: col 16..23) & indigo/azur (v: col 24..31, offset +8)
  [["w",16],["v",24]].forEach(function(t){
    var k=t[0],x=t[1],q={};
    q["d_stair_"+k]=[x*16,32,48,48];
    q["d_desk_"+k]=[x*16,80,32,32];
    q["d_pillar_"+k]=[(x+7)*16,32,16,48];
    q["d_stele_"+k+"_0"]=[(x+4)*16,80,16,32];
    q["d_stele_"+k+"_1"]=[(x+5)*16,80,16,32];
    q["d_stele_"+k+"_2"]=[(x+6)*16,80,16,32];
    q["d_angel_"+k]=[(x+7)*16,80,16,32];
    q["d_lectern_"+k]=[x*16,112,16,32];
    q["d_throne_"+k]=[(x+1)*16,112,32,32];
    q["d_altar_"+k+"_0"]=[(x+3)*16,112,32,32];
    q["d_altar_"+k+"_1"]=[(x+5)*16,112,32,32];
    q["d_ped_"+k]=[(x+7)*16,112,16,32];
    q["d_arch_"+k]=[x*16,208,48,48];
    q["d_portal_"+k]=[(x+3)*16,208,48,48];
    q["rail_"+k+"h"]=[(x+6)*16,208,32,16];
    q["rail_"+k+"v"]=[(x+6)*16,224,16,32];
    p(dr,q);
  });
  // Brasiers animés 4 frames (colonnes croix rouge exclues : 1,6,11,16,21,26,31)
  rw(dr,"braz_rg",2,17,4,16,16);rw(dr,"braz_rb",7,17,4,16,16);rw(dr,"braz_ro",12,17,4,16,16);
  rw(dr,"braz_vg",17,17,4,16,16);rw(dr,"braz_vb",22,17,4,16,16);rw(dr,"braz_vo",27,17,4,16,16);
  rw(dr,"flm_rg",2,18,4,16,16);rw(dr,"flm_rb",7,18,4,16,16);rw(dr,"flm_ro",12,18,4,16,16);
  rw(dr,"flm_vg",17,18,4,16,16);rw(dr,"flm_vb",22,18,4,16,16);rw(dr,"flm_vo",27,18,4,16,16);
  // Alcôves runiques animées (4 frames) & cristaux/orbes flottants (row 22)
  rw(dr,"alc_r",2,19,4,16,32);rw(dr,"alc_rb",7,19,4,16,32);rw(dr,"alc_ro",12,19,4,16,32);
  rw(dr,"alc_v",17,19,4,16,32);rw(dr,"alc_vb",22,19,4,16,32);rw(dr,"alc_vo",27,19,4,16,32);
  rw(dr,"orb_rb",7,22,4);rw(dr,"orb_ro",12,22,4);rw(dr,"orb_vb",17,22,4);rw(dr,"orb_vo",22,22,4);
  // Portes doubles sanctuaire (32x24 centrées, zéro croix rouge : 3,16,29 exclus)
  ["c","1","2","o"].forEach(function(st,i){
    var vx=(4+i*3)*16+8,wx=(17+i*3)*16+8;
    dr["s8.dorb_v_"+st]=[vx,376,32,24];dr["s8.ddoor_v_"+st]=[vx,408,32,24];
    dr["s8.ddoor_r_"+st]=[wx,376,32,24];dr["s8.dorb_r_"+st]=[wx,408,32,24];
  });

  // 2. fd_animated_dream (272x304, 17x19) — bassins d'éther étoilé animés (cols 0,4,8,12,16 exclus)
  var ad=d.fd_animated_dream;
  for(var af=0;af<4;af++){
    var ac=(1+af*4)*16;
    ad["s8.ether_swirl_"+af]=[ac,16,48,32];
    ad["s8.ether_orb_"+af]=[ac,48,48,48];
    ad["s8.ether_b_"+af]=[ac,144,48,48];
    ad["s8.ether_p_"+af]=[ac,240,48,48];
    ad["s8.ether_c_"+af]=[ac+16,160,16,16];
    for(var ai=0;ai<9;ai++){
      var ox=(ai%3)*16,oy=(ai/3|0)*16;
      ad["s8.ethb_"+P9[ai]+"_"+af]=[ac+ox,144+oy,16,16];
      ad["s8.ethp_"+P9[ai]+"_"+af]=[ac+ox,240+oy,16,16];
    }
  }

  // 3. fd_castle_animations (160x32, 10x2) — torches/lanternes murales animées (cols 4,9 exclus)
  var ca=d.fd_castle_animations;
  rw(ca,"lantern_vs",0,0,4);rw(ca,"lantern_vt",5,0,4);
  rw(ca,"lantern_ws",0,1,4);rw(ca,"lantern_wt",5,1,4);

  // 4. fdr_enchanted_grounds_blue (384x192, 24x12) — prairies bleutées/dorées, pétales, allées marbre rose/crème
  var egb=d.fdr_enchanted_grounds_blue;
  b3(egb,"egb_gold",0,0);b3(egb,"egb_teal",12,0);
  b3(egb,"egb_slate",0,4);b3(egb,"egb_cyan",6,4);
  b3(egb,"egb_rose",0,8);b3(egb,"egb_cream",12,8);
  g(egb,{
    egb_gold_c:[1,1],egb_gold_s:[7,1],egb_teal_c:[13,1],egb_teal_s:[19,1],
    egb_slate_c:[1,5],egb_slate_s:[7,5],egb_cyan_c:[7,5],
    egb_leaf_g:[13,5],egb_leaf_t:[19,5],
    egb_rose_c:[1,9],egb_rose_s:[7,9],egb_cream_c:[13,9],egb_cream_s:[19,9]
  });

  // 5. fdr_enchanted_forest_blue (512x512, 32x32) — arbres champignons bleus/pourpres, fleurs lumineuses, coffres
  var fb=d.fdr_enchanted_forest_blue;
  for(var mi=0;mi<5;mi++){
    var mc=(16+mi*3)*16;
    fb["s8.bt_blue_"+mi]=[mc,432,48,64];
    fb["s8.bt_purp_"+mi]=[mc,352,48,64];
    fb["s8.bt_red_"+mi]=[mc,272,48,64];
  }
  rw(fb,"flw_b",10,23,6);rw(fb,"flw_p",26,7,6);
  rw(fb,"bmush_s",0,18,4);rw(fb,"pmush_s",16,2,4);
  g(fb,{
    chest_br_c:[10,30],chest_br_o:[10,31],chest_bg_c:[11,30],chest_bg_o:[11,31],
    chest_pg_c:[27,14],chest_pg_o:[27,15]
  });
  p(fb,{
    bmush_md_0:[0,304,32,32],bmush_md_1:[32,304,32,32],
    bmush_t_0:[192,400,32,32],bmush_t_1:[224,400,32,48],
    bmush_tall_a:[192,400,32,32],bmush_tall_b:[224,400,32,48],
    bmush_grp_a:[192,448,32,48],bmush_grp_b:[224,448,32,48],
    pmush_md_0:[256,48,32,32],
    b_house_1:[64,272,96,96],b_house_2:[160,272,96,96],p_house_1:[320,16,96,96]
  });

  // 6. fdr_castle (512x384, 32x24, SHARED) — marbre chaud/doré (w) & azur/argent (s)
  var rc=d.fdr_castle;
  b3(rc,"cfloor_w",0,7);b3(rc,"cfloor_s",16,7);
  b3(rc,"cframe_w",3,7,1);b3(rc,"cframe_s",19,7,1);
  rw(rc,"cf_w",7,0,5);rw(rc,"cf_s",23,0,5);
  rw(rc,"crest_w",10,11,5);rw(rc,"crest_s",26,11,5);
  rw(rc,"crest_w2",10,12,5);rw(rc,"crest_s2",26,12,5);
  rw(rc,"banner_wr",4,12,5,16,32);rw(rc,"banner_wg",4,14,5,16,32);
  rw(rc,"banner_sr",20,12,5,16,32);rw(rc,"banner_sg",20,14,5,16,32);
  rw(rc,"cbraz_w",3,16,8,16,32);rw(rc,"cbraz_s",3,18,8,16,32);
  p(rc,{
    cwall_w:[0,16,48,80],cwall_s:[256,16,48,80],
    cbatt_w:[128,32,48,80],cbatt_s:[384,32,48,80],
    cbridge_w:[64,32,32,64],cbridge_s:[320,32,32,64],
    cpil_wl:[96,48,16,32],cpil_wr:[112,48,16,32],
    cpil_sl:[352,48,16,32],cpil_sr:[368,48,16,32],
    stair_w:[160,208,32,48],stair_w_full:[144,208,64,48],
    stair_s:[416,208,32,48],stair_s_full:[400,208,64,48],
    cdoor_w_c:[192,256,48,32],cdoor_w_h:[240,256,48,32],cdoor_w_o:[288,256,48,32],cdoor_w_a:[336,256,48,32],
    cdoor_s_c:[192,288,48,32],cdoor_s_h:[240,288,48,32],cdoor_s_o:[288,288,48,32],cdoor_s_a:[336,288,48,32],
    cgate_w_c:[112,320,48,32],cgate_w_o:[304,320,48,32],
    cgate_s_c:[112,352,48,32],cgate_s_o:[304,352,48,32]
  });

  // 7. fdr_enchanted_forest (512x512, 32x32, SHARED) — flore enchantée chaude/dorée & ambre
  var ef=d.fdr_enchanted_forest;
  for(var ei=0;ei<3;ei++){
    var ec=(16+ei*3)*16;
    ef["s8.wt_amb_"+ei]=[ec,352,48,64];
    ef["s8.wt_blue_"+ei]=[ec,432,48,64];
  }
  rw(ef,"amush_s",16,2,4);
  p(ef,{amush_md:[256,48,32,32],amb_house:[320,16,96,96]});

  // 8. fdr_enchanted_grounds (384x192, 24x12, SHARED) — herbes dorées/émeraude & allées sable chaud
  var eg=d.fdr_enchanted_grounds;
  b3(eg,"eg_gold",0,0);b3(eg,"eg_emer",12,0);b3(eg,"eg_tan",0,8);b3(eg,"eg_sand",12,8);
  g(eg,{
    eg_gold_c:[1,1],eg_gold_s:[7,1],eg_emer_c:[13,1],eg_emer_s:[19,1],
    eg_leaf_g:[13,5],eg_leaf_e:[19,5],eg_tan_c:[1,9],eg_sand_c:[13,9]
  });

  // 9. fdr_interior (768x512, 48x32, SHARED) — mobilier Observatoire Céleste (Z10)
  var fi=d.fdr_interior;
  b3(fi,"rug_red",0,12);b3(fi,"rug_dark",5,12);b3(fi,"rug_blue",10,12);
  g(fi,{
    obs_wood_0:[1,0],obs_wood_1:[2,0],obs_wood_2:[3,0],
    obs_gold_0:[5,0],obs_gold_1:[6,0],obs_gold_2:[7,0],
    obs_blue_0:[9,0],obs_blue_1:[10,0],obs_blue_2:[11,0],
    obs_chk_d:[12,0],obs_chk_d2:[13,0],obs_chk_b:[14,0],obs_chk_b2:[15,0],
    obs_wall_ct:[0,1],obs_wall_cm:[0,2],obs_wall_cb:[0,3],
    obs_wall_bt:[3,1],obs_wall_bm:[3,2],obs_wall_bb:[3,3],
    obs_wall_rt:[12,1],obs_wall_rm:[12,2],obs_wall_rb:[12,3]
  });
  p(fi,{
    obs_chart_0:[320,136,16,16],obs_chart_1:[384,136,16,16],obs_chart_2:[400,136,16,16],
    obs_stool_0:[256,232,16,16],obs_stool_1:[288,232,16,16],obs_plant_sm:[256,136,16,16],
    rug_red_c:[48,192,32,32],rug_dark_c:[128,192,32,32],rug_blue_c:[208,192,32,32],
    rug_red_m:[16,208,16,16],rug_dark_m:[96,208,16,16],rug_blue_m:[176,208,16,16],
    obs_tbl_wood:[256,16,48,48],obs_tbl_pink:[320,16,48,48],obs_tbl_dark:[384,16,48,48],obs_tbl_gold:[448,16,48,48],
    obs_shelf_1:[272,96,16,24],obs_shelf_2:[288,96,16,24],obs_shelf_w:[416,96,32,24],obs_cab_w:[384,96,32,24],
    obs_win_0:[320,192,16,24],obs_win_1:[336,192,16,24],obs_win_2:[352,192,16,24],
    obs_plant_0:[256,160,16,24],obs_plant_1:[272,160,16,24],
    obs_stool_t:[256,192,16,24],obs_vanity:[384,192,32,24],
    obs_bed_s:[384,160,16,24],obs_bed_d:[400,160,32,24],
    obs_throne_c:[0,368,32,16],obs_throne_g:[64,368,32,16],obs_throne_r:[128,368,32,16],obs_throne_d:[192,368,32,16],
    obs_stair_d:[704,192,32,32],obs_stair_u:[736,192,32,32]
  });

  // 10. fdr_water (384x384, 24x24, SHARED) — bassins étoilés/miroir (colonnes numérotées 1..8 exclues)
  pl(d.fdr_water,"water",0,4);pl(d.fdr_water,"water2",4,4);
  pl(d.fdr_water,"pond_g",8,4);pl(d.fdr_water,"pond_e",16,4);

  // 11. fd_castle (512x256, 32x16, SHARED) — ardoise bleue (s) & pierre dorée (w)
  var fc=d.fd_castle;
  [["s",0],["w",16]].forEach(function(t){
    var k=t[0],x=t[1],o={},q={};
    for(var i=0;i<3;i++){o["fc_"+k+"_wall_f"+i]=[x+2+i,3];o["fc_"+k+"_wall_b"+i]=[x+2+i,4];}
    for(var j=0;j<8;j++)o["fc_"+k+"_cwin_"+j]=[x+(j%2),8+(j/2|0)];
    o["fc_"+k+"_cbridge_l"]=[x+3,13];o["fc_"+k+"_cbridge_d"]=[x+4,13];o["fc_"+k+"_cbridge_r"]=[x+5,13];
    g(fc,o);b3(fc,"fc_"+k+"_roof",x+2,0);b3(fc,"fc_"+k+"_ramp",x+9,2);
    q["fc_"+k+"_tower"]=[(x+9)*16,96,48,80];q["fc_"+k+"_bridge_arch"]=[(x+3)*16,205,48,51];
    q["fc_"+k+"_carch"]=[(x+2)*16,128,48,64];q["fc_"+k+"_cgate_o"]=[(x+9)*16,192,32,64];
    q["fc_"+k+"_cgate_c"]=[(x+13)*16,192,48,64];q["fc_"+k+"_cpillar_v"]=[(x+6)*16,144,16,48];
    q["fc_"+k+"_cstair_v"]=[(x+8)*16,32,16,48];
    p(fc,q);
  });

  // 12. fdr_caves (512x512, 32x32, SHARED) — cristaux runiques, braseros & panneaux bois
  var cv=d.fdr_caves;
  rw(cv,"cryst",24,30,8,16,32);rw(cv,"braz_c",16,26,8,16,32);
  g(cv,{sign_0:[16,0],sign_1:[17,0],sign_2:[18,0]});

  // 13. fdr_village (512x512, 32x32, SHARED) — fontaines, pavillon bleu, vitraux & lanternes
  p(d.fdr_village,{
    fnt_lg:[0,400,64,64],fnt_md:[144,416,48,48],fnt_jet:[64,416,32,48],
    pav_blue:[256,354,160,78],pav_blue_sm:[432,354,64,78],
    win_r0:[464,0,16,32],win_r1:[480,0,16,32],rose_win:[480,8,16,16],
    lantern_l:[192,384,32,32],lantern_r:[224,384,32,32]
  });
  return d;
}

var COORDS=build();
var KEYS=Object.freeze(Object.keys(COORDS).reduce(function(a,s){return a.concat(Object.keys(COORDS[s]));},[]));
if(G.TileAtlas&&G.TileAtlas.FDR_SHEETS&&!Object.isFrozen(G.TileAtlas.FDR_SHEETS)){
  Object.keys(SHEETS).forEach(function(s){if(!G.TileAtlas.FDR_SHEETS[s])G.TileAtlas.FDR_SHEETS[s]=SHEETS[s];});
}
function register(){
  var a=atlas(),n=0;if(!a||typeof a.defineTile!=="function")return 0;
  Object.keys(COORDS).forEach(function(s){var df=COORDS[s];Object.keys(df).forEach(function(k){var c=df[k];if(a.defineTile(k,s,c[0],c[1],c[2],c[3]))n++;});});
  return n;
}
var pend=Object.create(null);
function loadSheet(s){
  var a=atlas();if(!a)return Promise.resolve({ok:false,sheetId:s,image:null});
  if(SHEETS[s]){if(!pend[s])pend[s]=a.loadSheet(s,SHEETS[s].url);return pend[s];}
  if(SHARED_SHEETS.indexOf(s)>=0){
    if(G.TileAtlas&&typeof G.TileAtlas.loadFdrSheet==="function")return G.TileAtlas.loadFdrSheet(s);
    if(!pend[s])pend[s]=a.loadSheet(s,"assets/tiles/fdr/"+s+".png");return pend[s];
  }
  return Promise.resolve({ok:false,sheetId:s,image:null});
}
function loadAll(){return Promise.all(Object.keys(SHEETS).concat(SHARED_SHEETS).map(loadSheet));}
function isReady(){
  var a=atlas();if(!a||typeof a.hasSheet!=="function")return false;
  var ids=Object.keys(SHEETS).concat(SHARED_SHEETS);
  for(var i=0;i<ids.length;i++)if(!a.hasSheet(ids[i]))return false;
  return true;
}
function has(k){var a=atlas();return(a&&typeof a.hasTile==="function")?a.hasTile(k):KEYS.indexOf(k)>=0;}
var MAPPED=register();loadAll();
var api=Object.freeze({VERSION:"V8.0-v81d",TILE:16,SHEETS:SHEETS,SHARED_SHEETS:SHARED_SHEETS,
  COORDS:COORDS,KEYS:KEYS,MAPPED:MAPPED,register:register,loadSheet:loadSheet,loadAll:loadAll,isReady:isReady,has:has});
G.SanctuaireAtlas=api;G._WE=G._WE||{};G._WE.SANCTUAIRE_ATLAS=api;
})(typeof window!=="undefined"?window:this);
