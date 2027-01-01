const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const range=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
test('reset through the existing settings callback resets the image limit and MKV option without clearing user data',()=>{
  const db={appletv_agnative_duplicate_cache_size:'unlimited',glass_duplicate_mkv_subtitles:true,appletv_agnative_duplicate_panel_shade:'2',appletv_agnative_duplicate_panel_saturation:'110',appletv_agnative_duplicate_menu_dim:true,history:{id:45},timeline:{watched:98}},pruned=[],stopped=[];
  const constants=['ENABLE_KEY','GLARE_KEY','CARD_ANIM_KEY','CARD_ANIM_ORBIT_KEY','UI_LANG_KEY','FONT_SIZE_KEY','CATEGORY_SIZE_KEY','LEFTDOCK_HIDE_SERVICE_KEY','PLAYER_AUDIO_REMEMBER_KEY','PERF_MODE_KEY','FOCUS_BG_QUALITY_KEY','LOGO_SIZE_KEY','cinemaScaleKey','homeModeKey','defaultHomeMode','homeDragKey','seasonCollapseKey','SETTINGS_COMPONENT'];
  const nops=['tvCatalogSettings','syncHome','setHiddenSettingsSections','applyHiddenSettingsSectionsCSS','restartClock','setStoredTopnavActions','refreshHomePosterProgress','syncMenuDim','syncPanelSaturation','syncGlareClass','syncFontSize','syncCardSize','syncLogoSize','syncCardFlags','syncPerfMode','syncOverlayAlign','syncTopnavSize','resetCardSwitches','schedulePatch','getSettingsSectionDefs'];
  const bindings=constants.map(k=>'var '+k+'='+JSON.stringify(k)+';').join('')+nops.map(k=>'function '+k+'(){return [];}').join('')+
    "var menuDimKey='appletv_agnative_duplicate_menu_dim',panelSaturationKey='appletv_agnative_duplicate_panel_saturation', CACHE_SIZE_KEY='appletv_agnative_duplicate_cache_size', contentScaleIds=[],contentScalePrefix='scale_', GRAPHICS=[],logoCache={},titledBackdropCache={},posterCache={};function graphicsKey(k){return k;}function focusBackgroundProfileQuality(){return 'low';}function resolvePerfLevel(){return 'min';}function t(k){return k;}";
  const Lampa={Storage:{get:(k,d)=>Object.hasOwn(db,k)?db[k]:d,set:(k,v)=>db[k]=v}};
  const reset=new Function('window','Lampa','prune','integratedMkvSubtitles','setTimeout',
    bindings+range('    function getCacheMaxBytes(', '    function focusBackgroundProfileQuality(')+range('    function resetSettings(', '    function setTopnavActionState(')+'return resetSettings;')({Lampa},Lampa,v=>pruned.push(v),{stop:()=>stopped.push(true)},()=>{});
  reset();
  assert.equal(db.appletv_agnative_duplicate_cache_size,'100');
  assert.equal(db.glass_duplicate_mkv_subtitles,false);
  assert.equal(db.appletv_agnative_duplicate_menu_dim,false);
  assert.equal(db.appletv_agnative_duplicate_panel_saturation,'140');
  assert.equal(db.appletv_agnative_duplicate_panel_shade,'2'); // Retired preference is preserved for rollback.
  assert.deepEqual(pruned,[100*1024*1024]);
  assert.equal(stopped.length,1);
  assert.deepEqual(db.history,{id:45});
  assert.deepEqual(db.timeline,{watched:98});
});
