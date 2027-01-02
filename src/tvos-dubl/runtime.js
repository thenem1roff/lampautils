/* TV OS duplicate, first clean-room preview. Factories and styles are inserted by build.py. */
(function (win, doc) {
  'use strict';
  var VERSION = '0.10.7 (бета)';
  var OWNER = '__LAMPAGLASS_TEST_TOPNAV__';
  var L = win.Lampa, enabledKey = 'tvos_clean_enabled', materialKey = 'tvos_clean_material';
  var legacy = 'appletv_agnative_duplicate_', scope = 'appletv-agnative-topnav';
  if (!L || !L.Listener || win[OWNER] || win.lampaGlassLoaded) return;

  // Only yield to a *known active* copy of this repository's stable theme.
  // Never read a profile token or mutate either native extension list.
  function stableUrl(entry) {
    var url = typeof entry === 'string' ? entry : entry && (entry.url || entry.link);
    if (typeof url !== 'string') return false;
    url = url.trim().replace(/^https?:\/\//i,'').replace(/[?#].*$/,'').replace(/\/+$/,'');
    var parts = url.toLowerCase().split('/'), name = parts.pop();
    if (name !== 'lampa-tv-os-glass.js' && name !== 'lampa-glass.js') return false;
    if (parts[0] === 'thenem1roff.github.io') return parts.length === 2 && parts[1] === 'lampautils';
    return (parts[0] === 'raw.githubusercontent.com' || parts[0] === 'github.com') &&
      parts[1] === 'thenem1roff' && parts[2] === 'lampautils' && parts.length >= 4;
  }
  function stableOwnsSession() {
    var sourceKnown = false, plugins = L.Plugins || {};
    function enabledIn(entries, enqueued) {
      if (!Array.isArray(entries)) return false;
      sourceKnown = true;
      for (var i = 0; i < entries.length; i++) {
        var item = entries[i];
        if ((enqueued || typeof item === 'string' || (item && item.status)) && stableUrl(item)) return true;
      }
      return false;
    }
    try {
      if (plugins.awaits && enabledIn(plugins.awaits(),true)) return true;
      if (plugins.loaded && enabledIn(plugins.loaded(),true)) return true;
      if (plugins.get && enabledIn(plugins.get(),false)) return true;
      if (L.Storage && L.Storage.get) {
        if (enabledIn(L.Storage.get('plugins',[]),false)) return true;
        var permit = L.Account && L.Account.Permit;
        if (!(permit && ('access' in permit) && !permit.access) &&
            enabledIn(L.Storage.get('account_plugins',[]),false)) return true;
      }
    } catch (ignore) { return true; }
    return !sourceKnown;
  }
  if (stableOwnsSession()) return;
  win[OWNER] = true;
  win.__LAMPAGLASS_ACTIVE_CHANNEL__ = 'duplicate';
  win.__LAMPAGLASS_ACTIVE_VERSION__ = VERSION;

  /*@MODULES@*/
  var css = /*@STYLE@*/'';
  var body, style, menus, shorts, navigation, player, ready = false, on = false, modes = {}, current = null, currentMode = '';
  var pendingInit = null, lastFull = null, lastFailure = null, subscriptions = [];
  function pref(k, d) { try { return L.Storage.get(k,d); } catch (ignored) { return d; } }
  function active() { return L.Activity && L.Activity.active ? L.Activity.active() : null; }
  function unwrap(node) { return node && node.nodeType === 1 ? node : node && node[0] && node[0].nodeType === 1 ? node[0] : null; }
  function rootOf(page) {
    return page && page.activity && typeof page.activity.render === 'function' ? unwrap(page.activity.render(true)) : null;
  }
  var progressKey=legacy+'home_poster_progress', dragKey=legacy+'home_mouse_drag', progressState=null;
  function preferenceOn(key){var v=pref(key,true);return v!==false&&v!=='false'&&v!=='off';}
  function progressEnabled(){return preferenceOn(progressKey);}
  function mouseDragEnabled(){return preferenceOn(dragKey);}
  var ctx = {win:win, doc:doc, Lampa:L, $:win.jQuery || win.$, active:active, material:'tvd-material',progressEnabled:progressEnabled,mouseDragEnabled:mouseDragEnabled};
  function issue(site, error) {
    // Fault isolation: leave the rest of the app and native navigation running.
    if (win.console && typeof win.console.warn === 'function') win.console.warn('[ТВ ОС дубль] ' + site + ': ' + (error && error.name || 'Error'));
    try {
      if (typeof win.__lampautilsGlassIssue === 'function') win.__lampautilsGlassIssue(site,error,VERSION,function(){return {};});
    } catch (ignored) {}
  }
  function toggle(node, cls, yes) {
    if (!node || !node.classList) return;
    if (yes) { if (!node.classList.contains(cls)) node.classList.add(cls); }
    else if (node.classList.contains(cls)) node.classList.remove(cls);
  }
  // Only keep the native slide Lampa itself has archived on its direct way
  // from home to a full card. It has no running callbacks while parked.
  // Never retain an arbitrary stack of trailing activities.
  var parkedHome = null, watchingParked = false;
  function parkedPref(e) {
    if (!e || !/^(?:account|source|language|tmdb_lang|background|adult_content_view|light_version|appletv_agnative_duplicate_.+)$/.test(e.name)) return;
    forgetParked();
  }
  function watchParked(enable) {
    var l = L.Storage && L.Storage.listener;
    if (enable === watchingParked || !l || !l.follow || !l.remove) return;
    if (enable) l.follow('change',parkedPref); else l.remove('change',parkedPref);
    watchingParked=enable;
  }
  function forgetParked() {
    if (!parkedHome) return;
    parkedHome=null; watchParked(false);
    try { modes.home.destroy(true); } catch(err) { issue('unpark',err); }
  }
  function isFeed(page){return page && (page.component==='main'||(typeof tvosFeedPage==='function'&&tvosFeedPage(page)));}
  function isCatalog(page){return typeof tvosCatalogPage==='function'&&tvosCatalogPage(page);}
  function gridSurface(page){
    if(L.Account&&L.Account.Permit&&L.Account.Permit.child)return null;
    return grid?grid.surface(page):null;
  }
  ctx.gridSurface=gridSurface;ctx.isFeed=function(page){return isFeed(page)||!!gridSurface(page);};ctx.isCatalog=isCatalog;
  var grid=typeof createTVOSGrid==='function'?createTVOSGrid(ctx,function(page){if(on&&page===active())update(page,'grid:mixed');}):null;
  ctx.grid=grid;
  function cleanPage(keepHome) {
    var mode = currentMode, previous = current;
    currentMode = ''; current = null;
    if (!mode) return;
    if (mode === 'home') cancelLine();
    try {
      if (mode === 'home' && keepHome && modes.home.park && modes.home.park()) { parkedHome=previous; watchParked(true); }
      else modes[mode].destroy();
    } catch (err) { issue('destroy',err); }
    if(grid)grid.clear();
    toggle(body,'tvd-grid-active',false);
    if (modes.home && modes.home.clearHeader) modes.home.clearHeader();
    toggle(body,'tvd-header',false);
    toggle(body,'tvd-'+mode,false);
    toggle(body,'tvd-feed-category',false);
  }
  var provisionalHeader=false;
  function homeGeometry(){return win.innerWidth>=768&&win.innerWidth>win.innerHeight;}
  // Render.app creates the real native header before Activity.last runs.
  // Anticipate only a supported native start route; no welcome manipulation.
  function initialHeaderPage(){
    if(!on||!homeGeometry()||active()||!L.Storage||!L.Storage.field)return null;
    if(win.lampa_settings&&win.lampa_settings.iptv)return null;
    function known(p){return p&&(isFeed(p)||(modes.catalog&&isCatalog(p)))?p:null;}
    if(win.start_deep_link)return known(win.start_deep_link);
    var startFrom=L.Storage.field('start_page');
    if(typeof startFrom!=='string')return null;
    if(startFrom==='last'){
      var last=pref('activity',false);
      if(last&&typeof last==='object')return known(last);
      if(last&&last!=='false')return null;
    }
    var parts=startFrom.split('@'),name=parts[0];
    if(name==='mytorrents')return null;
    if(name==='favorite')return known({component:parts[1]==='bookmarks'?'bookmarks':'favorite',type:parts[1]});
    return {component:'main'};
  }
  function prepareInitialHeader(){
    var page=initialHeaderPage();
    if(!page||!modes.home.mountHeader||!doc.querySelector||!doc.querySelector('.head .head__body'))return;
    provisionalHeader=true;
    toggle(body,'tvd-header',true);
    modes.home.mountHeader(page);
  }
  function clearProvisionalHeader(){
    if(!provisionalHeader)return;
    provisionalHeader=false;
    if(modes.home.clearHeader)modes.home.clearHeader();
    toggle(body,'tvd-header',false);
  }
  function which(page) {
    if(!on||!page)return '';
    if(page.component==='torrents'&&modes.torrents)return 'torrents';
    if(!homeGeometry())return '';
    if (isFeed(page)||gridSurface(page)) return 'home';
    if (page.component === 'full') return 'detail';
    if (isCatalog(page)&&modes.catalog) return 'catalog';
    return '';
  }
  function update(page,reason,e) {
    var mode = which(page);
    if(provisionalHeader){
      if(page&&(mode==='home'||mode==='catalog'))provisionalHeader=false;
      else if(page||!on||!homeGeometry())clearProvisionalHeader();
      else return;
    }
    if (current !== page || mode !== currentMode) {
      if (parkedHome && ((mode === 'detail' && currentMode === 'detail' && current !== page) || (mode !== 'detail' && (mode !== 'home' || parkedHome !== page)))) forgetParked();
      cleanPage(mode==='detail');
      if (!mode) { if(on && modes.home.catalogDock) modes.home.catalogDock(page); return; }
      if (mode === 'home' && parkedHome === page) { parkedHome=null; watchParked(false); }
      if (lastFailure === page) return;
      current = page; currentMode = mode; toggle(body,'tvd-'+mode,true);
      toggle(body,'tvd-feed-category',mode==='home'&&page.component==='category');
    }
    if (!mode || !currentMode) return;
    try {
      var root = rootOf(page);
      var gridPane=mode==='home'&&gridSurface(page);
      toggle(body,'tvd-grid-active',!!gridPane);
      if(grid&&gridPane)grid.watch(page,gridPane);
      modes[mode].update(page,root,reason,e || {});
      // Only replace the visible native header when an eligible screen has
      // actually mounted. Restricted or unknown layouts keep the native head.
      if (modes.home.mountHeader && root) {
        var mounted = mode==='torrents' ? homeGeometry() && body.classList.contains('tvd-torrent-ready') :
          mode==='catalog' ? root : root.querySelector(mode === 'detail' ? '.tvd-feature' : '.tvd-home-stage');
        var boot=mode==='home'&&reason!=='home:ready'&&root.classList&&root.classList.contains('activity--load');
        toggle(body,'tvd-header',!!mounted||boot);
        if (mounted||boot) modes.home.mountHeader(page);
        else if (modes.home.clearHeader) modes.home.clearHeader();
      }
    } catch (err) {
      lastFailure = page; cleanPage(); issue('update',err);
    }
  }
  function matchFull(page,e) {
    if (!page || page.component !== 'full') return false;
    if (e.link) return page.activity && e.link === page.activity.component;
    if (e.object) return e.object === page;
    var el = unwrap(e.body), root = rootOf(page);
    return !!(el && root && root.contains(el));
  }
  function activity(e) {
    if (!e || !on) return;
    if(navigation) navigation.activity(e);
    if (e.type === 'init') {
      pendingInit = e.component === 'full' ? e.object : null; lastFull = null;
      if(pendingInit&&modes.detail.guardPending){try{modes.detail.guardPending(pendingInit);}catch(err){issue('full-pending',err);}}
      var page=e.object,slide=page&&page.activity;
      if((isFeed(page)||(typeof tvosGridCandidate==='function'&&tvosGridCandidate(page)))&&slide&&typeof slide.loader==='function'){
        var original=slide.loader;
        slide.loader=function readyMain(status){
          if(status===false){
            if(slide.loader===readyMain)slide.loader=original;
            if(page===active()&&which(page)==='home')update(page,'home:ready');
          }
          return original.apply(this,arguments);
        };
      }
    } else if (e.type === 'start' || e.type === 'archive') {
      var page = active() || e.object;
      if (lastFailure !== page) lastFailure = null;
      update(page,'activity:'+e.type,e);
      if (lastFull && matchFull(page,lastFull)) {
        var packet = lastFull; lastFull = null; update(page,'full:'+packet.type,packet);
      }
      pendingInit = null; lastFull = null;
    } else if (e.type === 'destroy') {
      if (e.object === parkedHome) forgetParked();
      if (e.object === pendingInit) { pendingInit = null; lastFull = null; }
      if (e.object === current) cleanPage();
    }
  }
  function full(e) {
    // During a full build Lampa reports each intermediate section. The
    // visual native full is intentionally allowed only by its completion.
    if(!on||!e)return;
    if(e.type==='start'){var p=e.object||active();try{if(p&&p.component==='full'&&modes.detail.prepareFull)modes.detail.prepareFull(e,p,rootOf(p));}catch(err){if(modes.detail.cancelTransfer)modes.detail.cancelTransfer();issue('full-prepare',err);}return;}
    if(e.type!=='complite')return;
    var page = active();
    if (matchFull(page,e)) update(page,'full:'+e.type,e);
    // A cached native response can finish synchronously, before Activity.start.
    // Keep at most one event; never apply it to a different full screen.
    else if (e.type === 'complite' && pendingInit && matchFull(pendingInit,e)) lastFull = e;
  }
  // A native main page may finish its HTTP request after Activity.start.
  // 'line:append' is per poster: coalesce the entire native burst into one
  // frame, and drop work if Back/resize selected a different slide meantime.
  var lineTicket = null;
  function line(e) {
    if (!on || currentMode !== 'home' || !e ||
        (e.type !== 'visible' && e.type !== 'toggle' && e.type !== 'append') || lineTicket !== null) return;
    var page = current, packet = e;
    var later = win.requestAnimationFrame || function(fn) { return win.setTimeout(fn,16); };
    lineTicket = later.call(win,function(){
      lineTicket = null;
      if (page === current && currentMode === 'home' && page === active()) update(page,'line:'+packet.type,packet);
    });
  }
  function cancelLine() {
    if (lineTicket !== null) {
      var cancel = win.cancelAnimationFrame || win.clearTimeout;
      if (cancel) cancel.call(win,lineTicket);
      lineTicket = null;
    }
  }
  function add(name, fn) { L.Listener.follow(name,fn); subscriptions.push([name,fn]); }
  var legacyOn = pref(legacy+'topnav_enabled','on') !== 'off' ? 'on' : 'off';
  var startupLoad = !win.appready;
  var initialMaterial = 'flat';
  // The documented CUB Shots add-on checks its own guard before startup.
  // Normal early loading needs no native callback hooks at all.
  if(typeof createTVOSShorts==='function'){
    shorts=createTVOSShorts(ctx);
    if(pref(enabledKey,legacyOn)==='on')shorts.start();
  }
  function capable() {
    return !!(win.CSS && typeof win.CSS.supports === 'function' &&
      (win.CSS.supports('backdrop-filter','blur(1px)') || win.CSS.supports('-webkit-backdrop-filter','blur(1px)')));
  }
  function syncPosterProgress(){
    var show=on&&progressEnabled();
    toggle(body,'tvd-no-poster-progress',on&&!show);
    if(progressState===show)return;progressState=show;
    if(on&&modes.home&&modes.home.refreshProgress)modes.home.refreshProgress();
    if(on&&ctx.captions&&ctx.captions.refresh)ctx.captions.refresh();
  }
  function applyVisualPrefs() {
    if(!body)return;
    var material=ctx.effects?ctx.effects.material(initialMaterial):pref(materialKey,initialMaterial);
    var live=on&&capable()&&material==='glass';
    toggle(body,'tvd-glass',live);
    if(ctx.effects)ctx.effects.apply(on);
    var sat=String(pref(legacy+'panel_saturation','140'));
    if(!/^(100|110|120|130|140)$/.test(sat))sat='140';
    if(live)body.setAttribute('data-tvd-saturation',sat);else body.removeAttribute('data-tvd-saturation');
  }
  function applyPrefs() {
    if (!ready) return;
    on = pref(enabledKey,legacyOn) === 'on';
    if(!on&&ctx.effects&&ctx.effects.stopNotice)ctx.effects.stopNotice();
    if(on&&ctx.performance&&ctx.performance.ensureDefault)ctx.performance.ensureDefault();
    toggle(body,scope,on);toggle(body,'tvd-theme',on);applyVisualPrefs();syncPosterProgress();
    if(ctx.homeScales)ctx.homeScales.apply(on);
    if (ctx.ratings) ctx.ratings.enable(on);
    if (ctx.captions) { if(on)ctx.captions.start();else ctx.captions.destroy(); }
    if(ctx.homePaging&&!on)ctx.homePaging.enable(false);
    if (player) { if (on) player.start(); else player.destroy(); }
    if (menus) { if (on) menus.start(); else menus.destroy(); }
    if (shorts) { if (on) shorts.start(); else shorts.destroy(); }
    if (navigation) { if (on) navigation.start(); else navigation.destroy(); }
    if (modes.home&&modes.home.posterStyle) modes.home.posterStyle(on);
    if (!on) { clearProvisionalHeader(); cleanPage(); forgetParked(); if(modes.home.clearHeader)modes.home.clearHeader(); pendingInit = null; lastFull = null; lastFailure = null; }
    else {var page=active();if(!page)prepareInitialHeader();update(page,'route');if(ctx.homePaging)ctx.homePaging.enable(true);}
  }
  var settingsCleanup=null;
  function arrangeSettings() {
    var api=L.SettingsApi, S=L.Settings;
    if(!api||!api.addComponent||!api.addParam)return;
    var main='agnative', appearance='agnative_appearance', performance='agnative_performance';
    // Native custom components can use their own Template and params without
    // registering separate folders in the global Settings.main() list.
    var submenus=!!(S&&typeof S.create==='function'&&L.Template&&typeof L.Template.add==='function');
    if(submenus){
      L.Template.add('settings_'+appearance,'<div></div>');
      L.Template.add('settings_'+performance,'<div></div>');
    }
    api.addComponent({component:main,after:'interface',name:'ТВ ОС дубль',
      icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="4" width="20" height="14" rx="3"/><path d="M8 21h8"/></svg>'});
    var group=main;
    function row(name,type,label,description,options,def,change) {
      var param={name:name,type:type};if(options)param.values=options;if(typeof def!=='undefined')param.default=def;
      api.addParam({component:group,param:param,field:{name:label,description:description},onChange:change});
    }
    function root(index){S.create(main,{last_index:index});}
    function enterChild(name,index,focus) {
      S.create(name,{last_index:focus||0,onBack:function(){root(index);}});
    }
    // Leave the native component using its own Back, with synchronous
    // re-entry into the selected child. This releases its native Scroll
    // and callbacks rather than stacking detached settings components.
    function leaveCurrent(){
      var current=L.Controller&&L.Controller.enabled&&L.Controller.enabled();
      if(current&&current.name==='settings_component'&&current.controller&&typeof current.controller.back==='function')current.controller.back();
    }
    function openChild(name,index){leaveCurrent();enterChild(name,index);}
    function scopedApi(component){return {addParam:function(p){p.component=component;api.addParam(p);}};}
    // Existing diagnostics uses this stable marker to find our settings.
    // The marker is present on the real version/About row in the root.
    if(submenus)row('agnative_open_service','static','ТВ ОС дубль','Версия '+VERSION);
    else row('agnative_about_info','static','ТВ ОС дубль','Версия '+VERSION);
    row(enabledKey,'select','Включение плагина','',{on:'Включено',off:'Выключено'},legacyOn,applyPrefs);
    if(submenus){
      row('agnative_open_appearance','button','Оформление','',null,undefined,function(){openChild(appearance,2);});
      row('agnative_open_performance','button','Производительность','',null,undefined,function(){openChild(performance,3);});
      group=appearance;
      row('agnative_cards_title','title','Карточки и навигация');
    }
    var displayScales={};for(var scale=80;scale<=140;scale+=10)displayScales[scale]=scale+'%';
    function refreshDisplayScales(){
      if(ctx.homeScales)ctx.homeScales.apply();
      else if(on&&typeof ctx.refreshInfoLayout==='function')ctx.refreshInfoLayout();
    }
    row(legacy+'scale_header','select','Масштаб верхней панели','',displayScales,'100',refreshDisplayScales);
    row(legacy+'scale_home_cards','select','Масштаб карточек на главной','',displayScales,'100',refreshDisplayScales);
    row(legacy+'scale_info','select','Масштаб блока информации','Одинаковый на главной и в полной карточке.',displayScales,'100',function(){if(on&&typeof ctx.refreshInfoLayout==='function')ctx.refreshInfoLayout();});
    row(progressKey,'trigger','Прогресс на постерах','Показывать подтверждённый прогресс просмотра на карточках фильмов и сериалов.',null,'true',syncPosterProgress);
    row(dragKey,'trigger','Перелистывание мышью','Зажмите левую кнопку мыши и тяните ряд постеров.',null,'true',function(){if(modes.home&&modes.home.refreshMouseDrag)modes.home.refreshMouseDrag();});
    if(player){
      row('agnative_player_title','title',submenus?'Плеер':'Плеер и списки');
      var lists=false;
      player.settings(function(name){
        if(submenus&&!lists&&(name===legacy+'scale_torrents'||name===legacy+'scale_episodes'||name===legacy+'season_collapse')){
          lists=true;row('agnative_lists_title','title','Списки торрентов и файлов');
        }
        row.apply(null,arguments);
      });
    }
    var description=(capable()?'Каталоги фильмов и сериалов оформляются единой темой. Специализированные списки остаются штатными.':'На этом устройстве панели без живого размытия, с контрастной подложкой.')+' This product uses the TMDB API but is not endorsed or certified by TMDB.';
    if(submenus){
      row('agnative_other_title','title','Дополнительно');
      row('agnative_about_info','static','О сборке',description);
      group=performance;
    }else row('agnative_performance_title','title','Производительность');
    if(!ctx.effects&&capable())row(materialKey,'select','Панели','Размытие применяется только внутри видимой панели.',{flat:'Матовое',glass:'Размытие'},initialMaterial,applyVisualPrefs);
    if(ctx.performance)ctx.performance.settings(scopedApi(group),applyVisualPrefs);
    if(ctx.effects)ctx.effects.settings(scopedApi(group),applyVisualPrefs,initialMaterial);
    if(!submenus)row('agnative_open_service','static','О сборке',description);
    // Diagnostics is an optional separate plugin. Keep its discovery marker
    // and place the supplied button at the end of Additional, without making
    // a fifth row in the root or changing its own native component.
    function adoptDiagnostics(e){
      if(!submenus||!api.getParam)return;
      var params=api.getParam(main)||[], dest=api.getParam(appearance)||[];
      for(var i=0;i<params.length;i++){
        var entry=params[i];
        if(!entry||!entry.param||entry.param.name!=='agnative_open_diagnostics')continue;
        params.splice(i,1);
        if(!dest.some(function(p){return p.param&&p.param.name==='agnative_open_diagnostics';})){
          api.addParam({component:appearance,param:entry.param,field:entry.field,onChange:function(){
            var rows=doc.querySelectorAll('.settings__body .selector'),last=0;
            for(var k=0;k<rows.length;k++)if(rows[k].getAttribute('data-name')==='agnative_open_diagnostics'){last=k;break;}
            // Back from the diagnostics returns to our appearance page,
            // not the app's general settings. Release both temporary pages.
            leaveCurrent();leaveCurrent();
            S.create('lampautils_diagnostics',{onBack:function(){enterChild(appearance,2,last);}});
          }});
        }
        if(e&&e.name===main&&e.body&&e.body.find)e.body.find('[data-name="agnative_open_diagnostics"]').remove();
        break;
      }
    }
    function settingsOpen(e){
      if(!e)return;
      // Some native Lampa refreshes create a component without its params.
      // The public event exposes that same params object before activation.
      if(e.name===appearance||e.name===performance){
        if(e.params&&!e.params.onBack)e.params.onBack=function(){root(e.name===appearance?2:3);};
      }
      adoptDiagnostics(e);
    }
    if(typeof win.__lampautilsLinkGlassDiagnostics==='function')win.__lampautilsLinkGlassDiagnostics();
    if(submenus&&S.listener&&S.listener.follow&&S.listener.remove){
      S.listener.follow('open',settingsOpen);
      settingsCleanup=function(){S.listener.remove('open',settingsOpen);};
      adoptDiagnostics();
    }
  }
  function start() {
    if (ready || !doc.body) return;
    body = doc.body;
    if(typeof createTVOSPerformance==='function'){ctx.performance=createTVOSPerformance(ctx);ctx.weakProfile=ctx.performance.weak;}
    if(typeof createTVOSVisualEffects==='function'){
      ctx.effects=createTVOSVisualEffects(ctx);
      if(ctx.effects.prepareNotice)ctx.effects.prepareNotice(startupLoad,pref(enabledKey,legacyOn)==='on');
    }
    if(typeof createTVOSRatingEnrichment==='function')ctx.ratings=createTVOSRatingEnrichment(ctx);
    if(typeof createTVOSHomeHistory==='function')ctx.homeHistory=createTVOSHomeHistory(ctx);
    if(typeof createTVOSHomePaging==='function')ctx.homePaging=createTVOSHomePaging(ctx);
    if(typeof createTVOSCardCaptions==='function')ctx.captions=createTVOSCardCaptions(ctx);
    if(typeof createTVOSHomeScales==='function')ctx.homeScales=createTVOSHomeScales(ctx);
    modes.home = createTVOSHome(ctx); modes.detail = createTVOSDetail(ctx);
    if (typeof createTVOSTorrents==='function') modes.torrents=createTVOSTorrents(ctx);
    if (typeof createTVOSCatalogShell==='function') modes.catalog=createTVOSCatalogShell(ctx);
    if (typeof createTVOSPlayer === 'function') player = createTVOSPlayer(ctx,issue);
    if (typeof createTVOSMenus === 'function') menus = createTVOSMenus(ctx);
    if (typeof createTVOSNavigation === 'function') navigation = createTVOSNavigation(ctx);
    style = doc.createElement('style'); style.id='tvd-stage-one'; style.textContent=css; (doc.head || body).appendChild(style);
    ready = true; arrangeSettings();
    add('activity',activity); add('full',full); add('line',line);
    // Native resize_end is debounced 100 ms. When the desktop becomes
    // eligible for the themed main screen, do the one route transition on
    // resize_start before paint. Ordinary resizes keep the native debounce.
    add('resize_start',function(){
      if(!on)return;
      var page=active();
      if(!page){if(homeGeometry())prepareInitialHeader();else clearProvisionalHeader();return;}
      if((isFeed(page)||isCatalog(page))&&which(page)!==currentMode){forgetParked();update(page,'resize');}
    });
    add('resize_end',function(){ forgetParked(); if (on) update(active(),'resize'); });
    applyPrefs();
    if(ctx.effects&&ctx.effects.scheduleNotice)ctx.effects.scheduleNotice(applyVisualPrefs);
  }
  function app(e) { if (e && e.type === 'ready') start(); }
  if (win.appready) start(); else add('app',app);
  // One owner for the window lifetime. Native Back changes activities, not the plugin.
  win.addEventListener('unload',function(){
    if(settingsCleanup)settingsCleanup();
    if(ctx.homeScales)ctx.homeScales.destroy();
    if(ctx.ratings)ctx.ratings.enable(false);
    if(ctx.captions)ctx.captions.destroy();
    if(ctx.effects)ctx.effects.destroy();
    if(ctx.homePaging){if(ctx.homePaging.dispose)ctx.homePaging.dispose();else ctx.homePaging.enable(false);}
    if (player) player.destroy();
    if (menus) menus.destroy();
    if (shorts) shorts.destroy();
    if (navigation) navigation.destroy();
    if (modes.home&&modes.home.posterStyle) modes.home.posterStyle(false);
    cleanPage(); forgetParked(); lastFailure = null; lastFull = null;
    while (subscriptions.length) {
      var s = subscriptions.pop();
      if (L.Listener.remove) L.Listener.remove(s[0],s[1]);
    }
  },false);
})(window, document);
