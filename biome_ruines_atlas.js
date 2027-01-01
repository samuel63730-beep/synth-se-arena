/**
 * biome_ruines_atlas.js — Atlas dédié Biome 7 Ruines (v79z — Grand Arc Étape 0 Cité Solaire)
 * 8 PNG-8 dédiés + 9 planches partagées, coordonnées pixel-vérifiées.
 * Enregistre r7.* dans MapEngine.SpriteAtlas + window.RuinesAtlas sans gonfler tile_atlas.js.
 */
(function(G){
"use strict";
function atlas(){var m=G.MapEngine&&G.MapEngine.SpriteAtlas;return m||G.SpriteAtlas||null;}
var SHEETS=Object.freeze({
  fdr_dungeon_animations:{url:"assets/tiles/fdr/fdr_dungeon_animations.png",tile:16,cols:18,rows:13},
  fd_dungeon:{url:"assets/tiles/fdr/fd_dungeon.png",tile:16,cols:32,rows:41},
  fd_dungeon_doors:{url:"assets/tiles/fdr/fd_dungeon_doors.png",tile:16,cols:25,rows:11},
  fd_castle:{url:"assets/tiles/fdr/fd_castle.png",tile:16,cols:32,rows:16},
  fdr_city:{url:"assets/tiles/fdr/fdr_city.png",tile:16,cols:32,rows:48},
  fd_animated_water_city:{url:"assets/tiles/fdr/fd_animated_water_city.png",tile:16,cols:15,rows:23},
  fd_animated_water:{url:"assets/tiles/fdr/fd_animated_water.png",tile:16,cols:15,rows:23},
  fdr_laboratory:{url:"assets/tiles/fdr/fdr_laboratory.png",tile:16,cols:32,rows:49}
});
var SHARED_SHEETS=Object.freeze(["fdr_dungeon","fdr_castle","fdr_caves","fdr_interior","fdr_water","fdr_grasslands","fdr_ground","fdr_village","fdr_blacksmith"]);
var P9=["tl","t","tr","l","c","r","bl","b","br"];
function g(d,o){for(var k in o)d["r7."+k]=[o[k][0]*16,o[k][1]*16,16,16];}
function p(d,o){for(var k in o)d["r7."+k]=o[k];}
function b3(d,n,c,r,sc){for(var i=0;i<9;i++){if(sc&&i===4)continue;d["r7."+n+"_"+P9[i]]=[(c+i%3)*16,(r+(i/3|0))*16,16,16];}}
function rw(d,n,c,r,m,w,h){w=w||16;h=h||16;for(var i=0;i<m;i++)d["r7."+n+"_"+i]=[(c+i)*16,r*16,w,h];}
function pl(d,n,y,f){for(var j=0;j<f;j++)for(var i=0;i<9;i++)d["r7."+n+"_"+P9[i]+"_"+j]=[(j*6+i%3)*16,(y+(i/3|0))*16,16,16];}
function wc(d,n,r0,sc){for(var f=0;f<4;f++)for(var i=0;i<9;i++){if(sc&&i===4)continue;d["r7."+n+"_"+P9[i]+"_"+f]=[(f*4+i%3)*16,(r0+(i/3|0))*16,16,16];}}
function build(){
  var d={fdr_dungeon_animations:{},fd_dungeon:{},fd_dungeon_doors:{},fd_castle:{},
    fdr_city:{},fd_animated_water_city:{},fd_animated_water:{},fdr_laboratory:{},
    fdr_dungeon:{},fdr_castle:{},fdr_caves:{},fdr_interior:{},fdr_water:{},
    fdr_grasslands:{},fdr_ground:{},fdr_village:{},fdr_blacksmith:{}};

  // 1. fdr_dungeon_animations (288x208, 18x13) — cols 8,17 et (4,12),(9,12) exclus
  var da=d.fdr_dungeon_animations;
  rw(da,"ped_l",0,0,4);rw(da,"ped_lb",4,0,4);rw(da,"ped_lr",4,1,4);rw(da,"ped_lg",4,2,4);
  rw(da,"rune_p",0,3,4);rw(da,"rune_pa",4,3,4);
  rw(da,"ped_d",0,4,4);rw(da,"ped_db",4,4,4);rw(da,"ped_dr",4,5,4);rw(da,"ped_dg",4,6,4);
  rw(da,"rune_dp",0,7,4);rw(da,"rune_dpa",4,7,4);
  ["wing","arch","dots","tri"].forEach(function(nm,r){rw(da,"rune_"+nm,9,r,4);rw(da,"rune_"+nm+"_lit",13,r,4);});
  rw(da,"torch_l",0,8,8,16,32);rw(da,"torch_d",9,8,8,16,32);
  rw(da,"brazier_l",0,10,8,16,32);rw(da,"brazier_d",9,10,8,16,32);
  g(da,{spike_l_up0:[0,12],spike_l_up1:[1,12],spike_l_dn0:[2,12],spike_l_dn1:[3,12],
    spike_d_up0:[5,12],spike_d_up1:[6,12],spike_d_dn0:[7,12],spike_d_dn1:[8,12]});

  // 2. fd_dungeon_doors (400x176, 25x11) — offsets 8px vérifiés par bbox
  var dd=d.fd_dungeon_doors;
  [["p",16],["w",48],["b",80],["s",112]].forEach(function(t){
    var k=t[0],y=t[1];
    ["c","1","2","o"].forEach(function(st,i){
      dd["r7.grate_"+k+"_"+st]=[8+i*48,y,32,32];
      dd["r7.ddoor_"+k+"_"+st]=[216+i*48,y,32,32];
    });
  });
  p(dd,{wgrate_c:[104,144,32,32],wgrate_1:[152,144,32,32],wgrate_2:[200,144,32,32],wgrate_o:[248,144,32,32]});

  // 3. fd_castle (512x256, 32x16) — ardoise (s: 0..15) & pierre chaude (w: 16..31)
  var fc=d.fd_castle;
  [["s",0],["w",16]].forEach(function(t){
    var k=t[0],x=t[1],o={};
    o[k+"_cf_0"]=[x+1,1];o[k+"_cf_1"]=[x,2];o[k+"_cf_2"]=[x+1,2];o[k+"_cf_3"]=[x,3];o[k+"_cf_4"]=[x+1,3];
    o[k+"_cf_5"]=[x,4];o[k+"_cf_6"]=[x+1,4];o[k+"_cf_7"]=[x,6];o[k+"_cf_8"]=[x+1,6];o[k+"_cf_9"]=[x,7];
    for(var i=0;i<3;i++){o[k+"_wall_f"+i]=[x+2+i,3];o[k+"_wall_b"+i]=[x+2+i,4];}
    for(var j=0;j<8;j++)o[k+"_cwin_"+j]=[x+(j%2),8+(j/2|0)];
    o[k+"_cbridge_l"]=[x+3,13];o[k+"_cbridge_d"]=[x+4,13];o[k+"_cbridge_r"]=[x+5,13];
    g(fc,o);b3(fc,k+"_ramp",x+9,2);b3(fc,k+"_ramp_rim",x+12,2,1);b3(fc,k+"_roof",x+2,0);
    var q={};
    q[k+"_tower_full"]=[(x+9)*16,96,48,80];q[k+"_tower_rim"]=[(x+12)*16,96,48,80];
    q[k+"_bridge_broken"]=[x*16,205,48,51];q[k+"_bridge_arch"]=[(x+3)*16,205,48,51];
    q[k+"_carch_wall"]=[(x+2)*16,128,48,64];q[k+"_cgate_o"]=[(x+9)*16,192,32,64];
    q[k+"_cgate_h"]=[(x+11)*16,208,32,48];q[k+"_cgate_c"]=[(x+13)*16,192,48,64];
    q[k+"_cstair_v"]=[(x+8)*16,32,16,48];q[k+"_cpillar_v"]=[(x+6)*16,144,16,48];
    p(fc,q);
  });
  fc["r7.cf_dirt"]=[0,16,16,16];
  fc["r7.w_colonnade"]=[336,128,48,64];

  // 4. fd_dungeon (512x656, 32x41) — sols, murs 5 niv., piliers, mécanique, archives
  var fd=d.fd_dungeon;
  rw(fd,"df_b",4,22,7);rw(fd,"df_s",12,22,7);rw(fd,"df_m",23,22,5);rw(fd,"df_w",9,23,5);rw(fd,"df_bs",20,23,5);
  rw(fd,"mech_w",16,30,6);rw(fd,"mech_s",16,31,6);rw(fd,"mech_b",16,32,6);
  rw(fd,"chain",17,25,5);
  g(fd,{df_e_0:[20,22],df_e_1:[21,22],df_e_2:[6,23],df_e_3:[7,23],
    floor_grate_0:[23,32],floor_grate_1:[24,32],floor_grate_2:[26,32],
    floor_grate_3:[27,32],floor_grate_4:[29,32],floor_grate_5:[30,32],
    orb_b:[22,32],orb_r:[25,32],orb_g:[28,32]});
  [["m",0],["w",4],["b",8],["s",12]].forEach(function(t){
    var k=t[0],c=t[1],q={};
    q["pil_"+k+"_1"]=[c*16,472,16,16];q["pil_"+k+"_2"]=[(c+1)*16,464,16,24];
    q["pil_"+k+"_3"]=[(c+2)*16,456,16,32];q["pil_"+k+"_4"]=[(c+3)*16,448,16,40];
    q["pil_"+k+"_sq"]=[(c+1)*16,504,16,24];q["pil_"+k+"_md"]=[(c+2)*16,496,16,32];
    q["pil_"+k+"_5"]=[(c+3)*16,488,16,40];p(fd,q);
  });
  p(fd,{
    dwall_b_narrow:[16,16,16,48],dwall_b_face:[64,64,48,32],dwall_b_top:[64,16,48,48],
    dwall_w_narrow:[272,16,16,48],dwall_w_face:[320,64,48,32],dwall_w_top:[320,16,48,48],
    dwall_m_narrow:[16,112,16,48],dwall_m_face:[64,160,48,32],dwall_m_top:[64,112,48,48],
    dwall_d_narrow:[272,112,16,48],dwall_d_face:[320,160,48,32],dwall_d_top:[320,112,48,48],
    darch_p:[32,304,32,32],darch_w:[144,304,32,32],darch_b:[256,304,32,32],darch_s:[368,304,32,32],
    sw_b:[352,432,16,16],sw_r:[352,448,16,16],sw_g:[352,464,16,16],
    lev_b:[368,448,16,32],lev_r:[384,448,16,32],lev_g:[416,464,16,32],
    arch_shelf_m0:[0,528,32,32],arch_shelf_m1:[32,528,32,32],arch_shelf_m2:[64,528,32,32],
    arch_shelf_o0:[256,528,32,32],arch_shelf_o1:[288,528,32,32],arch_shelf_o2:[320,528,32,32],
    arch_desk_m:[160,528,32,32],arch_desk_o:[416,528,32,32],arch_table_m:[0,608,32,32],arch_table_o:[256,608,32,32]
  });

  // 5. fdr_dungeon (512x512, 32x32, SHARED)
  var rd=d.fdr_dungeon;
  rw(rd,"rd_fp",5,0,5);rw(rd,"rd_fg",11,0,5);rw(rd,"rd_fw",21,0,5);rw(rd,"rd_fd",27,0,5);
  rw(rd,"rd_arr_p",0,1,4);rw(rd,"rd_crest_p",5,1,5);rw(rd,"rd_arr_w",16,1,4);rw(rd,"rd_crest_w",21,1,5);
  rw(rd,"rd_bar_p",3,11,9);rw(rd,"rd_bar_w",19,11,9);
  for(var bi=0;bi<4;bi++){
    rd["r7.banner_r_"+bi]=[(3+bi)*16,201,16,16];rd["r7.banner_g_"+bi]=[(8+bi)*16,201,16,16];
    rd["r7.banner_rt_"+bi]=[(3+bi)*16,233,16,16];rd["r7.banner_gt_"+bi]=[(8+bi)*16,233,16,16];
  }
  rw(rd,"crate_m",0,21,4);rw(rd,"crate_o",0,29,4);
  rw(rd,"torch_rd",16,20,8,16,32);rw(rd,"brazier_rd",16,23,8,16,16);
  g(rd,{rd_fe_0:[1,0],rd_fe_1:[2,0],rd_fe_2:[17,0],rd_fe_3:[18,0],
    chest_r_c:[0,20],chest_r_o:[1,20],chest_i_c:[2,20],chest_i_o:[3,20],
    chair_m:[10,21],chair_o:[10,29],stool_m:[11,21],stool_o:[11,29]});
  p(rd,{banner_rp:[0,233,16,16],banner_gp:[208,233,16,16],
    rd_pil_p_1:[0,176,16,16],rd_pil_p_2:[16,160,16,32],rd_pil_p_3:[32,160,16,32],
    rd_pil_w_1:[256,176,16,16],rd_pil_w_2:[272,160,16,32],rd_pil_w_3:[288,160,16,32],
    rd_door_p_c:[192,16,48,32],rd_door_p_h:[192,48,48,32],rd_door_p_o:[192,112,48,32],
    rd_door_w_c:[448,16,48,32],rd_door_w_h:[448,48,48,32],rd_door_w_o:[448,112,48,32],
    shelf_m_0:[0,256,32,32],shelf_m_1:[32,256,32,32],shelf_o_0:[0,384,32,32],shelf_o_1:[32,384,32,32],
    desk_m:[160,256,32,32],desk_o:[160,384,32,32],table_m:[64,320,32,32],table_o:[64,448,32,32],
    rd_orb_0:[256,288,16,32],rd_orb_b:[272,288,16,32],rd_orb_r:[288,288,16,32],rd_orb_g:[304,288,16,32],
    rd_ban_r0:[48,176,16,32],rd_ban_r1:[64,176,16,32],rd_ban_r2:[80,176,16,32],rd_ban_r3:[96,176,16,32],
    rd_ban_g0:[128,176,16,32],rd_ban_g1:[144,176,16,32],rd_ban_g2:[160,176,16,32],rd_ban_g3:[176,176,16,32]});

  // 6. fdr_castle (512x384, 32x24, SHARED) — cols vérifiés : sols 7..11 et 23..27
  var rc=d.fdr_castle;
  rw(rc,"rc_fw",7,0,5);rw(rc,"rc_fs",23,0,5);
  rw(rc,"crest_w",10,11,5);rw(rc,"crest_s",26,11,5);
  rw(rc,"rc_banner_r",4,12,5,16,32);rw(rc,"rc_banner_g",4,14,5,16,32);
  rw(rc,"rc_sbanner_r",20,12,5,16,32);rw(rc,"rc_sbanner_g",20,14,5,16,32);
  rw(rc,"c_brazier_w",3,16,8,16,32);rw(rc,"c_brazier_s",3,18,8,16,32);
  p(rc,{stair_w:[160,208,32,48],stair_w_full:[144,208,64,48],stair_s:[416,208,32,48],stair_s_full:[400,208,64,48],
    ladder_w:[224,208,16,48],ladder_s:[480,208,16,48],
    w_pil_pair:[96,32,32,48],w_pil_pair2:[224,32,32,48],s_pil_pair:[352,32,32,48],s_pil_pair2:[480,32,32,48],
    w_bwin_0:[0,200,16,16],w_bwin_1:[16,200,16,16],w_bwin_2:[32,200,16,16],w_bwin_3:[48,200,16,16],
    s_bwin_0:[256,200,16,16],s_bwin_1:[272,200,16,16],s_bwin_2:[288,200,16,16],s_bwin_3:[304,200,16,16],
    cdoor_w_c:[192,256,48,32],cdoor_w_h:[240,256,48,32],cdoor_w_o:[288,256,48,32],cdoor_w_a:[336,256,48,32],
    cdoor_s_c:[192,288,48,32],cdoor_s_h:[240,288,48,32],cdoor_s_o:[288,288,48,32],cdoor_s_a:[336,288,48,32],
    cgrate_w_c:[112,320,48,32],cgrate_w_1:[160,320,48,32],cgrate_w_2:[208,320,48,32],cgrate_w_o:[304,320,48,32],
    cgrate_s_c:[112,352,48,32],cgrate_s_1:[160,352,48,32],cgrate_s_2:[208,352,48,32],cgrate_s_o:[304,352,48,32]});

  // 7. fdr_caves (512x512, 32x32, SHARED) — runes 27..30, panneaux 16x16 vérifiés
  var cv=d.fdr_caves;
  rw(cv,"pebble",16,16,6);rw(cv,"rubble",24,16,6);rw(cv,"rock_sm",16,17,4);rw(cv,"rock_md",16,18,4);
  rw(cv,"rune_stone",27,19,4);rw(cv,"rune_glow",24,26,8);
  rw(cv,"crystal",24,30,8,16,32);rw(cv,"brazier_c",16,26,8,16,32);
  g(cv,{sign_0:[16,0],sign_1:[17,0],sign_2:[18,0],sign_dir_l:[16,1],sign_dir_r:[17,1],
    logs:[22,3],mbridge_0:[16,10],mbridge_1:[17,10],mbridge_2:[18,10]});
  p(cv,{boulder_0:[256,304,32,32],boulder_1:[288,304,32,32],boulder_2:[320,304,32,32],boulder_3:[352,304,32,32],
    stala_0:[320,272,16,32],stala_1:[336,272,16,32],cave_arch_0:[0,480,48,32],cave_arch_1:[96,480,32,32]});

  // 8. fdr_interior (768x512, 48x32, SHARED) — Archives & Salle du Trône
  var fi=d.fdr_interior;
  b3(fi,"rug_red",0,12);b3(fi,"rug_dark",5,12);b3(fi,"rug_blue",10,12);
  b3(fi,"int_iwf",10,7,1);
  g(fi,{int_wood_0:[1,0],int_wood_1:[2,0],int_wood_2:[3,0],
    int_stone_g_0:[5,0],int_stone_g_1:[6,0],int_stone_g_2:[7,0],
    int_stone_b_0:[9,0],int_stone_b_1:[10,0],int_stone_b_2:[11,0],
    int_check_0:[12,0],int_check_1:[13,0],int_check_2:[14,0],int_check_3:[15,0],
    int_swall_t:[10,1],int_swall_m:[10,2],int_swall_b:[10,3],
    int_cwall_t:[1,1],int_cwall_m:[1,2],int_cwall_b:[1,3],
    int_rwall_t:[13,1],int_rwall_m:[13,2],int_rwall_b:[13,3],
    int_stool:[16,12],int_pot:[16,8],
    rug_red_m:[1,13],rug_dark_m:[6,13],rug_blue_m:[11,13],
    int_wt_tl:[16,1],int_wt_t:[17,1],int_wt_tr:[18,1],int_wt_bl:[16,3],int_wt_b:[17,3],int_wt_br:[18,3],
    int_dt_tl:[24,1],int_dt_t:[25,1],int_dt_tr:[26,1],int_dt_bl:[24,3],int_dt_b:[25,3],int_dt_br:[26,3],
    int_at_tl:[28,1],int_at_t:[29,1],int_at_tr:[30,1],int_at_bl:[28,3],int_at_b:[29,3],int_at_br:[30,3]});
  p(fi,{rug_red_c:[48,192,32,32],rug_dark_c:[128,192,32,32],rug_blue_c:[208,192,32,32],
    int_table_wood:[256,16,48,48],int_table_dark:[384,16,48,48],int_table_red:[320,16,48,48],
    int_shelf_a:[272,80,32,32],int_shelf_b:[384,80,32,32],int_cabinet:[352,80,32,32],
    int_bed_s:[384,160,16,32],int_bed_d:[400,160,32,32],
    int_door_c:[512,192,32,32],int_door_h:[560,192,32,32],int_door_o:[608,192,32,32],
    int_stairs_d:[704,192,16,32],int_scroll_a:[320,136,16,16],int_scroll_b:[336,136,16,16],
    int_plant_0:[256,144,16,32],int_plant_1:[272,144,16,32],
    int_book_0:[272,96,16,32],int_book_1:[288,96,16,32],int_book_2:[416,96,16,32],
    int_map_a:[320,128,16,16],int_map_b:[336,128,16,16],
    int_win_a:[320,192,16,32],int_win_b:[336,192,16,32],
    int_bench_l:[64,352,16,32],int_bench_r:[80,352,16,32],
    throne_cream:[0,368,32,16],throne_gold:[64,368,32,16],throne_red:[128,368,32,16],throne_dark:[192,368,32,16]});

  // 9. fdr_water (384x384, 24x24, SHARED) — douves sombres cerclées pierre (0 bloc numéroté)
  pl(d.fdr_water,"water",0,4);pl(d.fdr_water,"water2",4,4);

  // 10. fdr_city (512x768, 32x48) — Cité Solaire : dallages calcaire clair, grès doré, terre cuite
  var ct=d.fdr_city;
  b3(ct,"sol_plaza",10,1);b3(ct,"sol_brick",10,5);b3(ct,"sol_light",10,9);b3(ct,"sol_warm",10,13);
  b3(ct,"sol_sand",16,10);b3(ct,"sol_sand2",16,13);
  g(ct,{sol_swatch_g:[2,0],sol_swatch_s:[5,0],sol_swatch_i:[7,0],sol_crate_w0:[26,5],sol_crate_w1:[27,5],sol_crate_s0:[20,5]});
  p(ct,{sol_bench_h:[448,192,32,16],sol_terra_top:[80,256,48,48],sol_terra_wall:[80,304,48,32],
    sol_ivory_arch:[264,256,32,32],sol_ivory_lintel:[264,288,32,32],
    sol_terra_arch:[264,320,32,32],sol_terra_lintel:[264,352,32,32],sol_slate_arch:[264,384,32,32]});

  // 11. fd_animated_water_city (240x368, 15x23) — canaux turquoise & or solaire animés (4 frames)
  var cwc=d.fd_animated_water_city;
  wc(cwc,"cwat_l",2);wc(cwc,"cwat_d",8);wc(cwc,"cwat_g",14);
  for(var cf=0;cf<4;cf++)for(var ci=0;ci<3;ci++)cwc["r7.cwat_l_t"+ci+"_"+cf]=[(cf*4+ci)*16,0,16,16];

  // 12. fd_animated_water (240x368, 15x23) — eau turquoise animée (pure, rives terre & calcaire)
  var tw=d.fd_animated_water;
  wc(tw,"twat_p",3);wc(tw,"twat_e",11);wc(tw,"twat_s",19);wc(tw,"twat_sr",16,1);

  // 13. fdr_laboratory (512x784, 32x49) — horlogerie laiton/or, conduits, bobines, cuves émeraude/turquoise
  var lb=d.fdr_laboratory;
  b3(lb,"clk_bframe",0,20,1);
  g(lb,{clk_fl_0:[1,1],clk_fl_1:[6,1],clk_fl_2:[11,1],clk_chest_0:[12,22],clk_chest_1:[13,22],clk_chest_2:[14,22],clk_crate_0:[7,17],clk_crate_1:[8,17]});
  p(lb,{clk_bar_v:[48,320,16,32],clk_grid:[64,320,32,32],clk_pipe_grid:[256,464,48,48],clk_pipe_box:[304,464,48,48],
    clk_pipe_v:[352,464,16,48],clk_coil_g:[208,384,16,32],clk_coil_r:[192,384,16,32],clk_coil_3:[160,480,32,32],
    clk_eng_a:[384,448,32,48],clk_eng_b:[448,448,32,48],clk_cond_v:[352,400,32,48],clk_vat_e:[448,384,32,48],
    clk_vat_t:[480,384,32,48],clk_cons_0:[256,288,32,16],clk_cons_1:[288,288,32,16]});

  // 14. fdr_grasslands (512x512, 32x32, SHARED) — dalles/arches/monolithes solaires & flore émeraude
  var gr=d.fdr_grasslands;
  rw(gr,"sol_rpil",16,25,3);rw(gr,"sol_braz",16,29,8);
  g(gr,{em_bush_0:[12,0],em_bush_1:[13,0],em_flw_0:[4,1],em_flw_1:[5,1],em_flw_2:[6,1]});
  p(gr,{sol_dais_lg:[256,256,80,80],sol_dais_sm:[336,256,48,48],sol_dais_md:[256,336,32,48],sol_dais_pl:[288,336,32,48],
    sol_rwall_a:[384,256,48,16],sol_rwall_b:[384,272,48,16],sol_arch_l:[400,288,48,48],sol_arch_r:[464,288,48,48],
    sol_mono_0:[256,416,32,32],sol_mono_1:[288,416,32,32],sol_mono_2:[320,416,32,32],sol_mono_3:[352,416,32,32],
    sol_mono_4:[384,416,32,32],sol_mono_5:[416,416,32,32],sol_mono_6:[448,416,32,32],sol_mono_7:[480,416,32,32],
    sol_statue_x:[320,336,32,48],sol_stair_w:[464,0,48,32],
    em_tree_a:[0,256,32,48],em_tree_b:[96,256,32,48]});

  // 15. fdr_ground (384x192, 24x12, SHARED) — pelouse émeraude, lierre & grès ivoire
  var gn=d.fdr_ground;
  g(gn,{em_grass_c:[13,1],em_vine_l:[13,5],em_vine_d:[19,5],sol_gnd_i0:[13,9],sol_gnd_i1:[19,9]});

  // 16. fdr_village (512x512, 32x32, SHARED) — pavés clairs, fontaines, balustrades, pavillons & lanternes
  var vl=d.fdr_village;
  rw(vl,"sol_cobble",0,1,3);b3(vl,"sol_bal",7,13);
  p(vl,{fnt_lg:[0,400,64,64],fnt_md:[144,416,48,48],fnt_sm:[96,416,48,48],fnt_jet:[64,416,32,48],sol_well:[128,128,32,32],
    sol_pav_red:[256,144,160,112],sol_pav_red_sm:[256,34,128,110],sol_pav_blue:[256,354,160,78],sol_pav_blue_sm:[432,354,64,78],sol_pav_stone:[384,274,128,78],sol_pav_side:[432,144,64,112],
    sol_win_0:[400,0,16,32],sol_win_1:[416,0,16,32],sol_win_2:[432,0,16,32],sol_win_3:[448,0,16,32],
    sol_win_r0:[464,0,16,32],sol_win_r1:[480,0,16,32],sol_rose_win:[480,8,16,16],sol_win_t0:[448,64,16,32],sol_win_t1:[464,64,16,32],
    sol_lantern_l:[192,384,32,32],sol_lantern_r:[224,384,32,32],sol_door_st:[16,176,32,24]});

  // 17. fdr_blacksmith (512x256, 32x16, SHARED) — atelier horloger, enclumes, fourneaux & établis
  var bs=d.fdr_blacksmith;
  p(bs,{clk_oct_well:[256,64,64,96],clk_anvil_0:[400,128,32,16],clk_anvil_1:[400,144,32,16],
    clk_furn_0:[480,128,32,32],clk_furn_1:[448,176,32,48],clk_furn_2:[480,176,32,48],
    clk_bench:[432,80,48,32],clk_trough:[480,96,32,16],
    clk_rack_0:[352,48,32,32],clk_rack_1:[384,48,32,32],clk_rack_2:[416,48,32,32],sol_bs_wall:[256,192,48,48]});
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
var api=Object.freeze({VERSION:"V8.0-v80v",TILE:16,SHEETS:SHEETS,SHARED_SHEETS:SHARED_SHEETS,
  COORDS:COORDS,KEYS:KEYS,MAPPED:MAPPED,register:register,loadSheet:loadSheet,loadAll:loadAll,isReady:isReady,has:has});
G.RuinesAtlas=api;G._WE=G._WE||{};G._WE.RUINES_ATLAS=api;
})(typeof window!=="undefined"?window:this);
