/* The selected profile is a per-install explicit preference, independent
   from the previous theme's perf_mode and all visual/material preferences. */
var TVOS_PERFORMANCE_PROFILE='appletv_agnative_duplicate_performance_profile';
var TVOS_HOME_CARD_LIMIT='appletv_agnative_duplicate_home_card_limit';
function tvosPhysicalTV(ctx){
  var L=ctx.Lampa,nav=ctx.win.navigator||{};
  try{if(L.Platform&&typeof L.Platform.tv==='function'&&L.Platform.tv())return true;}catch(ignore){}
  return /(?:Tizen|webOS|Web0S|NetCast|SMART[- ]?TV|GoogleTV|Google TV|Android TV|MiBox|MiTV|Apple TV)/i.test(String(nav.userAgent||''));
}
function tvosWeakDevice(ctx){
  var L=ctx.Lampa,nav=ctx.win.navigator||{},ua=String(nav.userAgent||''),v=0;
  try{if(L.Platform&&typeof L.Platform.chromeVersion==='function')v=Number(L.Platform.chromeVersion())||0;}catch(ignore){}
  if(!v){var chrome=/(?:Chrome|Chromium)\/(\d+)/i.exec(ua);if(chrome)v=Number(chrome[1]);}
  var tizen=/Tizen(?:\s+|\/)(\d+)(?:\.\d+)?/i.exec(ua);
  var mem=Number(nav.deviceMemory),cores=Number(nav.hardwareConcurrency);
  if(mem>0&&mem<=2||cores>0&&cores<=4)return true;
  if(!tvosPhysicalTV(ctx))return false;
  // 2017/2019 Samsung families: Chromium 47/63 respectively, and their
  // WebViews may not expose either hardware capability. Do not equate
  // Platform.screen('tv') (also desktop) with an actual TV.
  return !!(v>0&&v<80||tizen&&Number(tizen[1])<=5||!(mem>0||cores>0||v>=80));
}
function tvosHomeLimitValue(raw){return /^(16|32|48|64)$/.test(String(raw))?Number(raw):32;}
function createTVOSPerformance(ctx){
  var L=ctx.Lampa,initial=tvosWeakDevice(ctx)?'weak':'standard';
  function read(k,d){try{return L.Storage&&typeof L.Storage.get==='function'?L.Storage.get(k,d):d;}catch(ignore){return d;}}
  function ensureDefault(){
    // Native get() may cache its returned default. value() is the native
    // uncached localStorage/reserve read, so never overwrite a stored manual
    // choice. Called only while the duplicate is actually enabled.
    var storage=L.Storage,missing='__tvd_missing_profile106__';
    if(!storage||typeof storage.set!=='function')return;
    try{
      var actual=typeof storage.value==='function'?storage.value(TVOS_PERFORMANCE_PROFILE,missing):storage.get(TVOS_PERFORMANCE_PROFILE,missing);
      if(actual===missing)storage.set(TVOS_PERFORMANCE_PROFILE,initial,true);
    }catch(ignore){}
  }
  function profile(){
    var p=read(TVOS_PERFORMANCE_PROFILE,initial);
    return p==='weak'||p==='standard'?p:initial;
  }
  function weak(){return profile()==='weak';}
  function rowLimit(){return weak()?tvosHomeLimitValue(read(TVOS_HOME_CARD_LIMIT,'32')):0;}
  function attrs(item,values){
    if(item&&typeof item.attr==='function')item.attr(values);
  }
  function settings(api,onProfileChange){
    if(!api||typeof api.addParam!=='function')return;
    // Native Params.update handles the parent/child visibility at selection
    // time, before the native settings controller re-collects its selectors.
    api.addParam({component:'agnative',param:{name:TVOS_PERFORMANCE_PROFILE,type:'select',values:{standard:'Стандартный',weak:'Слабый'},default:initial},
      field:{name:'Профиль производительности',description:'Отдельные параметры для каждого профиля.'},
      onRender:function(item){attrs(item,{'data-children':'tvd_weak_profile'});},
      onChange:function(){if(typeof onProfileChange==='function')onProfileChange();}});
    api.addParam({component:'agnative',param:{name:TVOS_HOME_CARD_LIMIT,type:'select',values:{'16':'16','32':'32','48':'48','64':'64'},default:'32'},
      field:{name:'Карточек в строке',description:'Предел на главной для слабого профиля. При достижении — штатная «Ещё». Применяется при выходе из настроек.'},
      onRender:function(item){attrs(item,{'data-parent':'tvd_weak_profile','data-visible-value':'weak'});if(item&&typeof item.toggleClass==='function')item.toggleClass('hide',!weak());}});
  }
  return {weak:weak,name:profile,profile:profile,rowLimit:rowLimit,settings:settings,ensureDefault:ensureDefault,keys:{profile:TVOS_PERFORMANCE_PROFILE,cap:TVOS_HOME_CARD_LIMIT}};
}
