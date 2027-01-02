/* TV OS duplicate, first clean-room preview. Factories and styles are inserted by build.py. */
(function (win, doc) {
  'use strict';
  var VERSION = '0.10.6 (бета)';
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
    if (!on || !e || e.type !== 'complite') return;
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
  function materialDefault() {
    var mode = pref(legacy+'perf_mode','min');
    if (mode === 'custom') {
      var level = pref(legacy+'graphics_panel_blur','');
      if (level === 'low' || level === 'ultra') return 'flat';
      if (level === 'high') return 'glass';
      mode = pref(legacy+'graphics_base','common');
    }
    return mode === 'common' || mode === 'max' ? 'glass' : 'flat';
  }
  var legacyOn = pref(legacy+'topnav_enabled','on') !== 'off' ? 'on' : 'off';
  var initialMaterial = materialDefault();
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
    if(on&&ctx.performance&&ctx.performance.ensureDefault)ctx.performance.ensureDefault();
    toggle(body,scope,on);toggle(body,'tvd-theme',on);applyVisualPrefs();syncPosterProgress();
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
  function arrangeSettings() {
    var api = L.SettingsApi;
    if (!api || !api.addComponent || !api.addParam) return;
    api.addComponent({component:'agnative',after:'interface',name:'ТВ ОС дубль',
      icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="4" width="20" height="14" rx="3"/><path d="M8 21h8"/></svg>'});
    function row(name,type,label,description,options,def,change) {
      var param={name:name,type:type};if(options)param.values=options;if(typeof def!=='undefined')param.default=def;
      api.addParam({component:'agnative',param:param,field:{name:label,description:description},onChange:change});
    }
    row('agnative_about_info','static','ТВ ОС дубль','Версия '+VERSION);
    row(enabledKey,'select','Оформление','Главная, карточка и панели меню.',{on:'Включено',off:'Выключено'},legacyOn,applyPrefs);
    if(!ctx.effects&&capable())row(materialKey,'select','Панели','Размытие применяется только внутри видимой панели.',{flat:'Матовое',glass:'Размытие'},initialMaterial,applyVisualPrefs);
    row(progressKey,'trigger','Прогресс на постерах','Показывать подтверждённый прогресс просмотра на карточках фильмов и сериалов.',null,'true',syncPosterProgress);
    row(dragKey,'trigger','Перелистывание мышью','Зажмите левую кнопку мыши и тяните ряд постеров.',null,'true',function(){if(modes.home&&modes.home.refreshMouseDrag)modes.home.refreshMouseDrag();});
    if(player){row('agnative_player_title','title','Плеер и списки');player.settings(row);}
    if(ctx.performance||ctx.effects){
      row('agnative_performance_title','title','Производительность');
      if(ctx.performance)ctx.performance.settings(api,applyVisualPrefs);
      if(ctx.effects)ctx.effects.settings(api,applyVisualPrefs,initialMaterial);
    }
    // Reserved row identifier is how Diagnostics detects a compatible settings folder.
    row('agnative_open_service','static','О сборке',(capable() ? 'Каталоги фильмов и сериалов оформляются единой темой. Специализированные списки остаются штатными.' : 'На этом устройстве панели без живого размытия, с контрастной подложкой.')+' This product uses the TMDB API but is not endorsed or certified by TMDB.');
    if (typeof win.__lampautilsLinkGlassDiagnostics === 'function') win.__lampautilsLinkGlassDiagnostics();
  }
  function start() {
    if (ready || !doc.body) return;
    body = doc.body;
    if(typeof createTVOSPerformance==='function'){ctx.performance=createTVOSPerformance(ctx);ctx.weakProfile=ctx.performance.weak;}
    if(typeof createTVOSVisualEffects==='function')ctx.effects=createTVOSVisualEffects(ctx);
    if(typeof createTVOSRatingEnrichment==='function')ctx.ratings=createTVOSRatingEnrichment(ctx);
    if(typeof createTVOSHomeHistory==='function')ctx.homeHistory=createTVOSHomeHistory(ctx);
    if(typeof createTVOSHomePaging==='function')ctx.homePaging=createTVOSHomePaging(ctx);
    if(typeof createTVOSCardCaptions==='function')ctx.captions=createTVOSCardCaptions(ctx);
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
  }
  function app(e) { if (e && e.type === 'ready') start(); }
  if (win.appready) start(); else add('app',app);
  // One owner for the window lifetime. Native Back changes activities, not the plugin.
  win.addEventListener('unload',function(){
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
