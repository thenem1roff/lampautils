/* TV OS duplicate, first clean-room preview. Factories and styles are inserted by build.py. */
(function (win, doc) {
  'use strict';
  var VERSION = '0.10.0 (бета)';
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

  /* Home is a presentation of the existing main activity: no replacement router,
   no snapshot of storage, no cloned poster, no catalogue/page requests. */
function createTVOSHome(ctx) {
  var L = ctx.Lampa, doc = ctx.doc, win = ctx.win;
  var host, rail, nav, selected, painted, scene, backdrop, logo, words, date, scores, overview, facts;
  var settle, pending, guard, count = 0, memo = Object.create(null);
  var headerHost, clockHost, homeTab, preparedRow, preparing, historyEpoch=0;
  var finger, touchFrame, settlingTouch = false;
  var parked=false, subscriptionsActive=false, lastPick=0, shownSensitive=false;
  var observed = ['hover:focus', 'hover:hover', 'hover:touch', 'focusin'];
  function node(tag, name, parent) {
    var el = doc.createElement(tag); el.className = name;
    if (parent) parent.appendChild(el);
    return el;
  }
  function text(el, str) { if (el.textContent !== str) el.textContent = str; }
  function str(v) { return typeof v === 'string' ? v.trim() : ''; }
  function whole(v) { var n = Number(v); return n > 0 && n < 100000 && n === Math.floor(n) ? n : 0; }
  function two(v) { return (v < 10 ? '0' : '') + v; }
  function phrase(n, forms) {
    var u = n % 10, t = n % 100;
    return n ? n + ' ' + forms[(t < 11 || t > 14) && u === 1 ? 0 : (t < 11 || t > 14) && u >= 2 && u <= 4 ? 1 : 2] : '';
  }
  function list(v) { return Array.isArray(v) ? v : []; }
  function concat(values, separator) { return values.filter(function(x) { return !!x; }).join(separator); }
  function names(arr) {
    return list(arr).map(function(x) { return str(x && x.name) || str(x); }).filter(Boolean);
  }
  function kind(card) {
    var t = card.media_type || card.method || card.type;
    if (t === 'movie' || t === 'tv') return t;
    if (t === 'person' || t === 'collection' || card.known_for_department) return '';
    return card.first_air_date || card.original_name || card.number_of_seasons ? 'tv' : card.title || card.original_title ? 'movie' : '';
  }
  function readLanguage() {
    var lang = L.Storage && L.Storage.field && str(L.Storage.field('tmdb_lang'));
    return /^[a-z]{2}(?:[-_][a-z]{2})?$/i.test(lang) ? lang : 'ru';
  }
  function imageSize() {
    var api=L.Storage;
    if(!api || !api.get)return 'w1280';
    var p='appletv_agnative_duplicate_', mode=api.get(p+'perf_mode','min');
    if(mode==='max')return 'original';
    if(mode!=='custom')return 'w1280';
    var q=api.get(p+'focus_bg_quality','original');
    return q==='medium' ? 'w1280' : q==='low' ? 'w780' : 'original';
  }
  function backdropFor(c) {
    var enabled=L.Storage && L.Storage.field ? L.Storage.field('background') : true;
    if(enabled===false || enabled==='false' || enabled==='off' || enabled===0)return '';
    return mediaUrl(c.backdrop_path || c.background_image,imageSize());
  }
  function mediaUrl(path, size) {
    if (typeof path !== 'string') return '';
    if (/^https?:\/\//i.test(path)) return path;
    if (/^\/[a-zA-Z0-9_][a-zA-Z0-9._/-]*$/.test(path) && L.Api && L.Api.img) return L.Api.img(path, size) || '';
    return '';
  }
  function logoUrl(c) {
    var language = readLanguage().slice(0, 2).toLowerCase();
    var logos = list(c.images && c.images.logos);
    for (var i = 0; i < logos.length; i++) {
      if (logos[i] && str(logos[i].iso_639_1).toLowerCase() === language && logos[i].file_path)
        return mediaUrl(logos[i].file_path, 'w500');
    }
    return logos.length ? '' : mediaUrl(c.logo_path || c.logo_image, 'w500');
  }
  function childProfile(){return !!(L.Account && L.Account.Permit && L.Account.Permit.child);}
  function restricted(c){
    var api=L.Api && L.Api.sources && L.Api.sources.tmdb;
    return !!(c && ((api && api.isAdult && api.isAdult(c)) || c.adult===true || c.softcore===true));
  }
  function slim(c) {
    return {sensitive:restricted(c),title:str(c.title) || str(c.name) || str(c.original_title) || str(c.original_name),
      backdropPath:str(c.backdrop_path) || str(c.background_image), logo:logoUrl(c), overview:str(c.overview),
      when:str(c.release_date) || str(c.first_air_date), runtime:whole(c.runtime), seasons:whole(c.number_of_seasons),
      episodes:whole(c.number_of_episodes), genres:names(c.genres), genre_ids:list(c.genre_ids), 
      countries:list(c.production_countries).length ? c.production_countries : list(c.origin_country),
      tmdb:c.vote_average, imdb:c.imdb_rating, kp:c.kp_rating};
  }
  function countriesOf(v) {
    return list(v).map(function(c) {
      var code = typeof c === 'string' ? c : str(c && c.iso_3166_1), name = str(c && c.name);
      var tag = /^\w\w$/.test(code) ? 'country_' + code.toLowerCase() : '';
      var tr = tag && L.Lang && L.Lang.translate && L.Lang.translate(tag);
      return tr && tr !== tag ? tr : name || code;
    }).filter(Boolean).join(', ');
  }
  function score(v) {
    if (typeof v !== 'number' && typeof v !== 'string') return '';
    var n = Number(String(v).replace(',', '.'));
    return n > 0 && n <= 10 ? n.toFixed(1) : '';
  }
  function setLogo(url){
    if(logo.getAttribute('data-tvd-url')===url)return;
    logo.hidden=true;words.hidden=false;logo.setAttribute('data-tvd-url',url);
    if(url)logo.src=url;else logo.removeAttribute('src');
  }
  function setBackdrop(url,sensitive){
    shownSensitive=!!(url && sensitive);
    if(backdrop.getAttribute('data-tvd-url')===url)return;
    backdrop.hidden=true;backdrop.setAttribute('data-tvd-url',url);
    if(url)backdrop.src=url;else backdrop.removeAttribute('src');
  }
  function paint(base, extra, type) {
    function get(k) { var a = extra && extra[k]; return Array.isArray(a) ? a.length ? a : base[k] : a || base[k]; }
    var child=childProfile(), flagged=base.sensitive || extra && extra.sensitive;
    var blocked=flagged && (child || !(L.Storage && L.Storage.field && L.Storage.field('adult_content_view')));
    var restrictedArt=blocked || child && (!selected || selected.source!=='cub');
    var title = get('title'), url = restrictedArt ? '' : get('logo'), bg = restrictedArt ? '' : backdropFor({backdrop_path:get('backdropPath')}), y = get('when');
    text(words,title);
    var defer=selected && selected.deferArt && !child && !flagged;
    if(defer){
      // Never display a preceding title's logo. Only retain a completely
      // loaded, allowed backdrop, and only while moving across valid artwork.
      setLogo('');
      if(!bg || shownSensitive || backdrop.hidden || !backdrop.complete || !backdrop.naturalWidth)setBackdrop('',false);
    }else{
      setLogo(url);setBackdrop(bg,flagged);
    }
    var cal = /^(\d{4})-(\d{2})-(\d{2})$/.exec(y);
    text(date,concat([cal ? cal[3]+'.'+cal[2]+'.'+cal[1] : /^\d{4}$/.test(y) ? y : '', countriesOf(get('countries'))], ' · '));
    var ratingData = [['TMDB',get('tmdb')],['IMDb',get('imdb')],['КП',get('kp')]];
    for (var i=0;i<ratingData.length;i++){
      var r = score(ratingData[i][1]); var chip=scores.children[i];chip.hidden=!r;text(chip.firstChild,r);text(chip.lastChild,r ? ratingData[i][0] : '');
    }
    scores.hidden = !score(get('tmdb')) && !score(get('imdb')) && !score(get('kp'));
    text(overview,get('overview'));
    var genres = get('genres');
    if (!genres.length && get('genre_ids').length && (type === 'movie' || type === 'tv')) {
      var tmdb=L.Api && L.Api.sources && L.Api.sources.tmdb;
      if (tmdb && tmdb.getGenresNameFromIds) genres = tmdb.getGenresNameFromIds(type,get('genre_ids')) || [];
    }
    var runtime = get('runtime'), length = type === 'tv' ? concat([phrase(get('seasons'),['сезон','сезона','сезонов']), phrase(get('episodes'),['серия','серии','серий'])], ' · ') :
      type === 'movie' && runtime ? two(Math.floor(runtime/60))+':'+two(runtime%60) : '';
    var tags=genres.join(', '); if(tags) tags=tags.charAt(0).toUpperCase()+tags.slice(1);
    text(facts,concat([length,tags], ' | '));
  }
  function request(job) {
    if (!host || job !== selected || pending) return;
    var providers = L.Api && L.Api.sources, api = providers && providers[job.source];
    if (!api) return;
    var path = job.type + '/' + job.id + '?append_to_response=images&include_image_language='+encodeURIComponent(job.lang.slice(0,2))+',null';
    pending = job;
    function done(reply) {
      if (pending !== job) return;
      pending = null; win.clearTimeout(guard);
      var ok = reply && String(reply.id) === String(job.id) && !reply.status_code;
      var data = ok ? slim(reply) : null;
      if (count >= 40) {memo=Object.create(null);count=0;}
      if (!memo[job.key]) count++;
      memo[job.key] = {data:data,until:Date.now()+(ok ? 600000 : 30000)};
      if (host && selected && selected.key === job.key) paint(selected.base,data,selected.type);
      if (host && selected && selected.key !== job.key && selected.ready && !cached(selected.key)) request(selected);
    }
    guard=win.setTimeout(function(){done(null);},12000);
    try {
      if (job.source==='cub' && api.list && L.TMDB && L.TMDB.key) {
        api.list({url:'3/'+path+'&language='+encodeURIComponent(job.lang)+'&api_key='+encodeURIComponent(L.TMDB.key())},done,function(){done(null);});
      } else if(job.source==='tmdb' && api.get) {
        api.get(path,{langs:job.lang},done,function(){done(null);});
      } else done(null);
    } catch (ignore) {done(null);}
  }
  function cached(k){return Object.prototype.hasOwnProperty.call(memo,k) && memo[k] && memo[k].until>Date.now() ? memo[k] : null;}
  function pick(el) {
    if (!el || !host || !host.contains(el) || !el.card_data || el === painted) return;
    var c = el.card_data, type = kind(c), active = ctx.active() || {}, src = c.source || active.source || '';
    var lang = readLanguage(),id = c.tmdb_id || c.id, key = [src,type,id,lang].join('/');
    painted = el; prepareVisible(el,active); nearbyProgress(el); win.clearTimeout(settle);
    var now=Date.now(), gap=lastPick ? now-lastPick : -1;
    lastPick=now;
    var job = selected = {source:src,type:type,id:id,lang:lang,key:key,base:slim(c),ready:false,deferArt:false};
    var child=childProfile(), found = child ? null : cached(key);
    job.deferArt=gap>=0 && gap<=245 && !child && !job.base.sensitive && !(found && found.data && found.data.sensitive);
    paint(job.base,found && found.data,type);
    var canRequest=!(found || child || job.base.sensitive || !type || !/^[1-9]\d*$/.test(String(id)) || (src!=='cub' && src!=='tmdb'));
    // Keep the existing single lightweight detail request, but issue it for
    // the final title only when native input repeats.
    if(job.base.logo && job.base.countries.length && job.base.genres.length && (type==='tv' ? job.base.seasons && job.base.episodes : job.base.runtime))canRequest=false;
    if(job.deferArt || canRequest)settle=win.setTimeout(function(){
      if(selected!==job || !host || parked)return;
      if(job.deferArt){
        job.deferArt=false;var current=cached(key);
        paint(job.base,current && current.data,job.type);
      }
      if(canRequest && !cached(key)){job.ready=true;request(job);}
    },job.deferArt?280:180);
  }
  function progressFor(c) {
    var tl=L.Timeline,u=L.Utils,st=L.Storage;
    if(!tl || !tl.view || !tl.link || !u || !u.hash || !st || !st.get || !c || !c.id)return null;
    var type=kind(c),name=type==='tv' ? str(c.original_name) || str(c.original_title) : str(c.original_title);
    if(!name || !type)return null;
    var season=0,ep=0,hash,meta;
    if(type==='tv'){
      season=whole(c.season_number || c.season);ep=whole(c.episode_number || c.episode);
      if(!season || !ep){
        // Keyed lookup only. Never enumerate timecodes to guess a series' episode.
        var last=st.get('online_watched_last',{}) || {};
        var record=last[u.hash(name)] || c.original_title && last[u.hash(c.original_title)];
        if(!record || !(season=whole(record.season)) || !(ep=whole(record.episode)))return null;
      }
      hash=u.hash(String(season)+(season>10?':':'')+ep+name);meta=tl.link(c,season,ep);
    }else{hash=u.hash(name);meta=tl.link(c);}
    if(!meta || !meta.card)return null;
    var map=tl.filename && st.get(tl.filename(),{}), exact=map&&map[hash];
    if(exact && exact.card && exact.card!==meta.card)return null;
    var state=tl.view(hash,meta),pct=state && Number(state.percent);
    if(!(pct>0 && pct<100))return null;
    var t=Number(state.time),d=Number(state.duration),label='';
    if(type==='tv')label='Сезон '+season+' · Серия '+ep;
    else if(isFinite(d) && isFinite(t) && t>0 && d>t){
      var left=Math.ceil((d-t)/60),h=Math.floor(left/60),m=left%60;
      label='Осталось '+concat([h ? h+' ч' : '',m ? m+' мин' : ''],' ');
    }
    return {pct:pct,label:label};
  }
  function nearbyProgress(el) {
    var pref=L.Storage && L.Storage.get && L.Storage.get('appletv_agnative_duplicate_home_poster_progress',true);
    if(pref===false || pref==='off' || pref==='false')return;
    var parent=el.parentNode,items=parent && parent.children;if(!items)return;
    var at=Array.prototype.indexOf.call(items,el),span=Math.ceil(win.innerWidth/(win.innerHeight*.245))+1;
    for(var i=Math.max(0,at-span);i<Math.min(items.length,at+span+1);i++){
      var item=items[i],c=item.card_data;
      if(!c || item.__tvdProgressEpoch===historyEpoch)continue;
      item.__tvdProgressEpoch=historyEpoch;
      var result=progressFor(c),view=result&&item.querySelector('.card__view');
      if(!view)continue;
      var track=node('div','tvd-home-progress',view);track.setAttribute('aria-hidden','true');
      var bar=node('div','tvd-home-progress-bar',track);bar.style.width=result.pct+'%';
      if(result.label){view.classList.add('tvd-home-has-caption');text(node('span','tvd-home-progress-label',view),result.label);}
    }
  }
  function releaseProgress() {
    if(!host)return;
    var old=host.querySelectorAll('.tvd-home-progress,.tvd-home-progress-label');
    for(var i=0;i<old.length;i++){var p=old[i].parentNode;if(p){p.classList.remove('tvd-home-has-caption');p.removeChild(old[i]);}}
  }
  function prepareVisible(el, activity) {
    var row=el.parentNode, items=activity.activity && activity.activity.component && activity.activity.component.items;
    while(row && row!==host && !row.classList.contains('items-line'))row=row.parentNode;
    if(!row || row===host || row===preparedRow || preparing || !Array.isArray(items))return;
    preparedRow=row;
    var need=Math.ceil(win.innerWidth*.98/(win.innerHeight*.245));
    for(var i=0;i<items.length;i++){
      var line=items[i];
      if(!line || line.html!==row || !line.tv || !line.items || !line.data || !line.data.results || !line.emit || !whole(line.view))continue;
      if(line.items.length>=Math.min(need,line.data.results.length))break;
      /* Ask the visible native line for the remaining visible posters already
         in its current page. No pagination or fetching source data here. */
      var previous=line.view;preparing=true;
      try{line.view=Math.max(previous,need-1);line.emit('scroll',0);}finally{line.view=previous;preparing=false;}
      break;
    }
  }
  // Standard 3.5.3 attaches one native background-only callback to every main
  // poster. When the theme already has a decoded, opaque full-screen hero,
  // the native canvas would blend beneath it for a second and never be seen.
  // Skip just that exact instance callback for just this dispatch. Other
  // focus handlers, foreign cards, absent art and all other routes are native.
  var restoreFocusCall=null, guardedSurface=false, originalSig=/^function(?:\s+onFocus)?\s*\(\s*\)\s*\{\s*[A-Za-z_$][\w$]*\.change\(\s*[A-Za-z_$][\w$]*\.cardImgBackground\(\s*[A-Za-z_$][\w$]*\s*\)\s*\)\s*;?\s*\}$/;
  function cancelFocusCall(){if(restoreFocusCall)restoreFocusCall();}
  function holdCoveredBackground(el){
    cancelFocusCall();
    var alreadyGuarded=guardedSurface;guardedSurface=false;
    var c=el && el.card_data,a=ctx.active(),ld=L.Storage,who=L.Controller && L.Controller.enabled && L.Controller.enabled();
    if(!c || !a || a.component!=='main' || !a.activity || parked || !host || !rail || !rail.contains(el) ||
       !scene || scene.parentNode!==host || !doc.body.classList.contains('tvd-home') || win.innerWidth<=win.innerHeight ||
       !backdrop || backdrop.hidden || !backdrop.complete || !backdrop.naturalWidth || !el.card_data ||
       !L.Background || typeof L.Background.change!=='function' || childProfile() || restricted(c) || c.blocked ||
       !backdropFor(c) || (who && who.name!=='items_line' && who.name!=='content'))return;
    if(ld && ld.field && ld.field('light_version')) return;
    var acts=a.activity.component && a.activity.component.items,row=el;
    while(row && row!==host && !row.classList.contains('items-line'))row=row.parentNode;
    if(!row || row===host || !Array.isArray(acts))return;
    var card=null, comps=null, i,j,group;
    for(i=0;i<acts.length;i++) if(acts[i] && acts[i].html===row && Array.isArray(acts[i].items)){
      var poster=acts[i].items;
      for(j=0;j<poster.length;j++) if(poster[j] && poster[j].html===el && poster[j].data===c){card=poster[j];break;}
      break;
    }
    if(!card || !Array.isArray(card.components))return;
    comps=card.components;
    for(i=0;i<comps.length;i++){
      group=comps[i];
      if(!group || typeof group.onEnter!=='function' || typeof group.onFocus!=='function')continue;
      var original=group.onFocus;
      if(!originalSig.test(Function.prototype.toString.call(original)))continue;
      var restore=function(){
        if(group.onFocus===once)group.onFocus=original;
        if(restoreFocusCall===restore)restoreFocusCall=null;
      };
      var once=function(target,data){
        restore();
        if(this!==card || target!==el || data!==c || !host || parked || ctx.active()!==a) return original.apply(this,arguments);
        // Retire one previously scheduled native home timer; repeat presses
        // now do nothing on that hidden native surface. No global method patch.
        guardedSurface=true;if(!alreadyGuarded)L.Background.change('');
      };
      group.onFocus=once;
      if(group.onFocus!==once)return;
      restoreFocusCall=restore;
      if(win.Promise && win.Promise.resolve)win.Promise.resolve().then(restore);
      else win.setTimeout(restore,0);
      return;
    }
    guardedSurface=false;
  }
  function focus(e) {
    var el = e.target;
    while (el && el !== host && !el.card_data) el=el.parentNode;
    if(el && el!==host){if(e.type==='hover:focus')holdCoveredBackground(el);pick(el);}
  }
  function navAction(e) {
    var el=e.target;
    while(el && el!==nav && !el.hasAttribute('data-tvd-action')) el=el.parentElement;
    if(!el||el===nav) return;
    var nativeButton=doc.querySelector('.menu .menu__item.selector[data-action="'+el.getAttribute('data-tvd-action')+'"]:not(.hide):not(.hidden)');
    var action=el.getAttribute('data-tvd-action');
    if(action==='search'||action==='settings')nativeButton=doc.querySelector('.head__actions .open--'+action);
    if(action==='menu'){if(L.Controller)L.Controller.toggle('menu');return;}
    if(action==='reload'){if(L.Activity && L.Activity.replace){var a=ctx.active();if(a && a.activity && typeof a.activity.refresh==='function')a.activity.refresh();else if(a){var next={};for(var k in a)if(Object.prototype.hasOwnProperty.call(a,k)&&k!=='activity')next[k]=a[k];L.Activity.replace(next);}}return;}
    if(nativeButton && L.Utils && L.Utils.trigger) L.Utils.trigger(nativeButton,'hover:enter');
    else if(nativeButton && ctx.$) ctx.$(nativeButton).trigger('hover:enter');
  }
  function header(activity) {
    if (!activity || (activity.component!=='main' && activity.component!=='full') || win.innerWidth<768 || win.innerWidth<=win.innerHeight){clearHeader();return;}
    var head=doc.querySelector('.head__body');
    if(!head) return;
    if(nav && head.contains(nav)){if(homeTab){if(activity.component==='main')homeTab.setAttribute('aria-current','page');else homeTab.removeAttribute('aria-current');}return;}
    nav=node('div','tvd-home-nav '+(ctx.material || 'tvd-material'));nav.setAttribute('role','navigation');
    var tabs=[['tv','Сериалы'],['cartoon','Мультфильмы'],['movie','Фильмы'],['main','Главная']];
    for(var i=0;i<tabs.length;i++){
      var el=node('div','selector tvd-home-tab',nav);el.setAttribute('data-tvd-action',tabs[i][0]);
      el.setAttribute('role','button');el.tabIndex=0;text(el,tabs[i][1]);if(i===3){homeTab=el;if(activity.component==='main')el.setAttribute('aria-current','page');}
    }
    var actions=[['search','Поиск','sprite-search'],['menu','Меню','sprite-menu'],['favorite','Избранное','sprite-bookmark'],['settings','Настройки','sprite-settings'],['reload','Обновить','']];
    var glyph={'favorite':'M5 3h10v15l-5-3-5 3z', 'reload':'M15.8 7A6.2 6.2 0 1 0 16 13 M12 7h4V3'};
    for(var j=0;j<actions.length;j++){
      var cmd=node('div','selector tvd-home-command',nav),d=actions[j];
      cmd.setAttribute('data-tvd-action',d[0]);cmd.setAttribute('role','button');cmd.setAttribute('aria-label',d[1]);cmd.title=d[1];cmd.tabIndex=0;
      var svg=doc.createElementNS('http://www.w3.org/2000/svg','svg'), typ=glyph[d[0]]?'path':'use';
      var icon=doc.createElementNS('http://www.w3.org/2000/svg',typ);
      if(typ==='path'){svg.setAttribute('viewBox','0 0 20 20');icon.setAttribute('d',glyph[d[0]]);icon.setAttribute('stroke','currentColor');icon.setAttribute('fill','none');icon.setAttribute('stroke-width','1.75');}
      else icon.setAttributeNS('http://www.w3.org/1999/xlink','href','#'+d[2]);
      svg.appendChild(icon);cmd.appendChild(svg);
    }
    headerHost=head;head.classList.add('tvd-home-head');
    nav.addEventListener('hover:enter',navAction,true);
    head.insertBefore(nav,head.querySelector('.head__actions'));
    // Lampa owns pointer -> hover:enter translation for .selector peers in head.
    clockHost=head.querySelector('.head__time');if(clockHost)clockHost.classList.add(ctx.material || 'tvd-material');
  }
  function install(root, scroll) {
    host=root;rail=scroll;historyEpoch++;host.classList.add('tvd-home-stage');rail.classList.add('tvd-home-shelf');
    scene=node('div','tvd-home-scene');scene.setAttribute('aria-hidden','true');
    backdrop=node('img','tvd-home-backdrop',scene);backdrop.alt='';backdrop.hidden=true;

    var body=node('section','tvd-home-info',scene),title=node('div','tvd-home-title',body);
    logo=node('img','tvd-home-logo',title);logo.alt='';logo.hidden=true;words=node('span','tvd-home-title-text',title);

    date=node('div','tvd-home-date',body);scores=node('div','tvd-home-ratings',body);
    for(var i=0;i<3;i++){var chip=node('span','tvd-home-rate',scores);node('b','tvd-home-number',chip);node('small','tvd-home-source',chip);}
    overview=node('div','tvd-home-overview',body);facts=node('div','tvd-home-facts',body);
    host.insertBefore(scene,rail);
    sizeScene();
    attachImages();bindHome();
  }
  function attachImages(){
    if(!logo || !backdrop)return;
    backdrop.onload=function(){if(!parked && this.getAttribute('src')===this.getAttribute('data-tvd-url'))this.hidden=false;};
    backdrop.onerror=function(){if(!parked)this.hidden=true;};
    logo.onload=function(){if(!parked && this.getAttribute('src')===this.getAttribute('data-tvd-url')){this.hidden=false;words.hidden=true;}};
    logo.onerror=function(){if(!parked){this.hidden=true;words.hidden=false;}};
    if(backdrop.getAttribute('src') && backdrop.complete)backdrop.hidden=!backdrop.naturalWidth;
    if(logo.getAttribute('src') && logo.complete){logo.hidden=!logo.naturalWidth;words.hidden=!!logo.naturalWidth;}
  }
  function detachImages(){
    if(logo)logo.onload=logo.onerror=null;
    if(backdrop)backdrop.onload=backdrop.onerror=null;
  }
  function bindHome(){
    if(subscriptionsActive)return;
    subscriptionsActive=true;
    if(L.Storage && L.Storage.listener && L.Storage.listener.follow && L.Storage.listener.remove)L.Storage.listener.follow('change',settingsChange);
    rail.addEventListener('touchstart',touchStart,false);rail.addEventListener('touchend',touchEnd,false);
    rail.addEventListener('touchcancel',touchCancel,false);rail.addEventListener('scroll',scrollSettled,true);
    for(var i=0;i<observed.length;i++)host.addEventListener(observed[i],focus,true);
  }
  function unbindHome(){
    if(!subscriptionsActive)return;
    subscriptionsActive=false;
    if(L.Storage && L.Storage.listener && L.Storage.listener.remove)L.Storage.listener.remove('change',settingsChange);
    if(host)for(var i=0;i<observed.length;i++)host.removeEventListener(observed[i],focus,true);
    if(rail){
      rail.removeEventListener('touchstart',touchStart,false);rail.removeEventListener('touchend',touchEnd,false);
      rail.removeEventListener('touchcancel',touchCancel,false);rail.removeEventListener('scroll',scrollSettled,true);
    }
  }
  // Lampa does not focus a new card after momentum scrolling on touch devices.
  // Read just the card at the first visible slot when the gesture has settled.
  // Do not suppress a gesture, synthesize a click or scroll/focus the user back.
  function touchStart(ev) {
    var p=ev.touches&&ev.touches[0];win.clearTimeout(touchFrame);settlingTouch=false;
    finger=p&&ev.touches.length===1 ? [p.clientX,p.clientY] : null;
  }
  function settingsChange(e){
    if(!painted || !host || !e || (e.name!=='background' && e.name!=='adult_content_view' && e.name!=='account'))return;
    if(e.name==='account'){memo=Object.create(null);count=0;pending=null;win.clearTimeout(guard);}
    if(childProfile()){pending=null;win.clearTimeout(guard);}
    lastPick=0;var el=painted;painted=null;pick(el);
  }
  function scrollSettled() {
    if(!settlingTouch)return;
    win.clearTimeout(touchFrame);touchFrame=win.setTimeout(function(){
      settlingTouch=false;if(!rail || !doc.elementFromPoint)return;
      var r=rail.getBoundingClientRect(),x=r.left+win.innerWidth*.02+win.innerHeight*.116,y=r.top+r.height*.54;
      var el=doc.elementFromPoint(x,y);
      while(el && el!==rail && !el.card_data)el=el.parentNode;
      if(el && el.card_data && rail.contains(el))pick(el);
    },125);
  }
  function touchEnd(ev){
    var p=ev.changedTouches&&ev.changedTouches[0];
    if(finger && p && Math.max(Math.abs(p.clientX-finger[0]),Math.abs(p.clientY-finger[1]))>10){settlingTouch=true;scrollSettled();}
    finger=null;
  }
  function touchCancel(){finger=null;settlingTouch=false;win.clearTimeout(touchFrame);}
  function sizeScene() {
    var top=Math.round(host.getBoundingClientRect().top);
    scene.style.top = -top + 'px';
  }
  function clearHeader() {
    if(clockHost)clockHost.classList.remove(ctx.material || 'tvd-material');clockHost=null;
    if(headerHost)headerHost.classList.remove('tvd-home-head');headerHost=null;
    if(nav){nav.removeEventListener('hover:enter',navAction,true);if(nav.parentNode)nav.parentNode.removeChild(nav);}
    nav=homeTab=null;
  }
  function cancelWork(){
    cancelFocusCall();guardedSurface=false;
    win.clearTimeout(settle);win.clearTimeout(guard);
    pending=null;selected=null;lastPick=0;touchCancel();
  }
  function park(){
    if(parked)return true;
    if(!host || !scene || !rail || !host.contains(scene))return false;
    cancelWork();unbindHome();detachImages();clearHeader();
    parked=true;scene.classList.add('tvd-home-parked');
    return true;
  }
  function resume(){
    if(!parked)return;
    /* The native slide has preserved its own position. Refresh local timecodes
       and preferences (a movie may have played meanwhile), not the document. */
    releaseProgress();historyEpoch++;painted=null;preparedRow=null;
    parked=false;attachImages();scene.classList.remove('tvd-home-parked');
    bindHome();
  }
  function destroy(preserveHeader) {
    cancelWork();unbindHome();detachImages();painted=null;parked=false;
    if(host)host.classList.remove('tvd-home-stage');
    if(rail)rail.classList.remove('tvd-home-shelf');
    if(scene && scene.parentNode)scene.parentNode.removeChild(scene);
    releaseProgress();preparedRow=null;
    if(preserveHeader===true){memo=Object.create(null);count=0;}else clearHeader();
    shownSensitive=false;scene=host=rail=backdrop=logo=words=date=scores=overview=facts=null;
  }
  function update(activity,root,reason,e) {
    if(!activity || activity.component!=='main' || !root || win.innerWidth<768 || win.innerWidth<=win.innerHeight){if(host||nav)destroy();return;}
    var outer=root.querySelector('.scroll.scroll--over') || root.querySelector('.scroll:not(.scroll--horizontal)');
    var match=outer && outer.querySelector('.items-line .card');
    if(!outer||!match) return; // Empty, loading and third-party layouts stay native.
    var returnCard=null;
    if(host!==outer.parentNode || rail!==outer){destroy();install(outer.parentNode,outer);}
    else if(parked){returnCard=painted && outer.contains(painted) ? painted : null;resume();}
    if(reason==='resize')sizeScene();
    header(activity);
    var target=e && (e.target||e.element);
    if(target && target.jquery)target=target[0];
    if(target && target.nodeType===1 && target.card_data && host.contains(target))pick(target);
    else if(!painted || !host.contains(painted))pick(outer.querySelector('.card.focus') || returnCard || match);
  }
  return {update:update,destroy:destroy,park:park,mountHeader:header,clearHeader:clearHeader};
}

/* Decorate the currently open native full card. Lampa still owns media, sources and navigation. */
function createTVOSDetail(ctx) {
  var L = ctx.Lampa, doc = ctx.doc, win = ctx.win, $ = ctx.$;
  var current = null, scheduled = 0;
  var raf = win.requestAnimationFrame || function (fn) { return win.setTimeout(fn, 16); };
  var caf = win.cancelAnimationFrame || win.clearTimeout;
  function drop(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
  function toggle(n, k, v) { if (n && n.classList.contains(k) !== !!v) n.classList[v ? 'add' : 'remove'](k); }
  function element(tag, cls, text) {
    var n = doc.createElement(tag); n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function field(key) { try { return L.Storage.field(key); } catch (ignore) { return null; } }
  function locale() { return L.Storage && L.Storage.get ? L.Storage.get('language','ru') : 'ru'; }
  function artwork(movie) {
    var imgs = movie.images || {}, list = imgs.logos || [], picked, i;
    var lang = locale();
    for (i = 0; i < list.length; i++) {
      if (!list[i] || !list[i].file_path) continue;
      if (!picked || list[i].iso_639_1 === lang) picked = list[i];
      if (list[i].iso_639_1 === lang) break;
    }
    var path = picked ? picked.file_path : movie.logo_path || movie.title_logo || '';
    if (typeof path !== 'string' || !path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    if (/^\/(?!\/)/.test(path) && L.Api && L.Api.img) return L.Api.img(path, 'w500');
    return '';
  }
  function permitted(movie) {
    return movie && !movie.adult && !movie.blocked && !movie.lgbt && win.innerWidth > 790 &&
      win.innerWidth > win.innerHeight && field('background') !== false && !field('light_version');
  }
  function nativeItem(activity, e) {
    var link = e && e.link, inst = activity && activity.activity;
    if (e && e.name === 'start' && e.item) return e.item;
    if (link && link.items && link.items.length) return link.items[0];
    if (inst && inst.component && inst.component.items) return inst.component.items[0];
    return null;
  }
  function setStyle(node, key, value) {
    if (node.style[key] !== value) node.style[key] = value;
  }
  function unitFor(s) {
    return Math.max(15,Math.min(28,win.innerHeight * (s.tv ? .025 : .0192)));
  }
  function geometry(s) {
    var shell = s.hero.parentElement;
    if (!shell) return 0;
    // The activity opening animation transforms ancestors. Layout offsets do not.
    var node = shell, offset = 0, containing;
    while (node && node !== doc.body) {
      if (node.classList.contains('activity')) { containing = node; break; }
      node = node.parentElement;
    }
    var usable = containing && containing.clientHeight || win.innerHeight;
    var scrollContent = shell.parentElement;
    offset = scrollContent ? (parseFloat(win.getComputedStyle(scrollContent).paddingTop) || 0) : 0;
    var scroll = scrollContent && scrollContent.parentElement;
    if (scroll) offset += Math.max(0,scroll.offsetTop || 0);
    return Math.max(180, Math.round(usable - offset));
  }
  function tinyState(s, resized) {
    if (s !== current) return;
    // All layout requests in this frame use the same mounted hero.
    // A logo load changes text space, not the native scroll viewport.
    if (resized) s.h = 0;
    if (scheduled) return;
    scheduled = raf.call(win,function () {
      scheduled = 0;
      if (s !== current || !s.hero.parentElement) return;
      var h = s.h || (s.h = geometry(s));
      if (!h) return;
      // Font sizing is applied before first insertion. Native touch scrolling can
      // change the available width after setting the minimum height; retain its
      // original measurement order. TV/desktop use hidden-overflow Scroll.
      var min = h + 'px', font = unitFor(s) + 'px';
      var touch = doc.body.classList.contains('touch-device');
      if (touch) setStyle(s.hero,'minHeight',min);
      setStyle(s.right,'fontSize',font);
      if (s.summary) {
        var line = parseFloat(win.getComputedStyle(s.summary).lineHeight) || unitFor(s) * 1.5;
        var visible = s.summary.clientHeight, total = s.summary.scrollHeight;
        var used = s.right.offsetHeight - s.summary.offsetHeight - (s.more && s.more.offsetHeight || 0);
        var can = Math.max(1,Math.min(10,Math.floor((h - h*.1 - used) / line)));
        var previous = Number(s.summary.style.webkitLineClamp) || 5;
        // Most engines expose full text scrollHeight behind a clamp. A WebView
        // that reports only the old visible height needs an exact second read.
        var fallback = previous !== can && total <= visible + 1 && visible >= Math.round(previous*line) - 1;
        var over;
        if (fallback) {
          setStyle(s.summary,'webkitLineClamp',String(can));
          over = s.summary.scrollHeight > s.summary.clientHeight + 1;
        } else {
          over = total > Math.round(can*line) + 1;
        }
        setStyle(s.summary,'webkitLineClamp',String(over && can > 1 ? can - 1 : can));
        toggle(s.more,'hide',!over);
      }
      if (!touch) setStyle(s.hero,'minHeight',min);
    });
  }
  function olderOrGone(s) { return s !== current || !doc.documentElement.contains(s.hero); }
  function openDescription(s) {
    if (olderOrGone(s) || !L.Modal || !L.Modal.open) return;
    var content = element('div','about',s.text), closed = false;
    function close() {
      if (closed) return; closed = true; L.Modal.close();
      if (olderOrGone(s) || !s.owner.contains(s.more) || !doc.body.classList.contains('tvd-detail')) return;
      if (s.item) s.item.last = s.more;
      L.Controller.toggle('content');
    }
    L.Modal.open({title:s.movie.title || s.movie.name || '',html:$(content),size:'large',
      buttons:[{name:'OK',onSelect:close}],onBack:close});
  }
  function refreshSources(s) {
    var bar = s.bar, play = bar.querySelector('.button--play'), list = s.hero.querySelector('.buttons--container');
    if (!play || !list || (win.lampa_settings && win.lampa_settings.read_only) || play.classList.contains('button--kinopoisk')) return;
    var count = 0, direct = 0, first = null;
    var priority = bar.querySelector('.button--priority');
    var keep = {}, preferred = L.Storage && L.Storage.get ? L.Storage.get('full_btn_priority','') : '';
    for (var i = 0; i < list.children.length; i++) {
      var real = list.children[i];
      if (!real.classList.contains('full-start__button') || real.classList.contains('hide')) continue;
      count++;
      var id = real.classList.contains('view--torrent') ? 'torrent' : real.classList.contains('view--trailer') ? 'trailer' : '';
      if (!id || keep[id]) continue;
      direct++; keep[id] = true;
      // If the user pinned this source, use the native priority button (including its long-press action).
      if (preferred && priority && L.Utils && L.Utils.hash &&
        String(L.Utils.hash($(real).clone().removeClass('focus').prop('outerHTML'))) === String(preferred)) {
        if (s.shortcuts[id]) {drop(s.shortcuts[id]); delete s.shortcuts[id];}
        if (!first) first = priority;
        continue;
      }
      var button = s.shortcuts[id];
      if (!button) {
        button = element('div','full-start__button selector tvd-source');
        var icon = real.querySelector('svg');
        if (icon) button.appendChild(icon.cloneNode(true));
        var title = id === 'trailer' ? 'YouTube' : (locale() === 'ru' ? 'Торрент' : 'Torrent');
        button.appendChild(element('span','',title));
        button.setAttribute('aria-label',title);
        $(button).on('hover:enter.tvd',function () {
          var source = this.tvdSource;
          if (!olderOrGone(s) && source && list.contains(source) && !source.classList.contains('hide')) $(source).trigger('hover:enter');
        }).on('hover:focus.tvd hover:touch.tvd',function () { if (s.item) s.item.last = this; });
        var next = id === 'trailer' && s.shortcuts.torrent ? s.shortcuts.torrent : play;
        bar.insertBefore(button,next.nextSibling); s.shortcuts[id] = button;
      }
      button.tvdSource = real;
      if (!first) first = button;
    }
    ['torrent','trailer'].forEach(function (id) {
      var obsolete = s.shortcuts[id];
      if (obsolete && !keep[id]) { if (s.item && s.item.last === obsolete) s.item.last = first || play;
        $(obsolete).off('.tvd');drop(obsolete);delete s.shortcuts[id];}
    });
    // Preserve native Android add-source entry, third-party playback actions and hidden source nodes.
    var android = L.Platform && L.Platform.is && L.Platform.is('android') && win.lampa_settings && win.lampa_settings.plugins_use;
    var redundant = !!count && direct === count && !android;
    toggle(play,'tvd-source-replaced',redundant);
    if (redundant && s.item && (s.item.last === play || !s.item.last)) s.item.last = first;
  }
  function useItem(s,item) {
    if (!item || s.item === item || !item.use || !item.unuse) return;
    if (s.item && s.module) s.item.unuse(s.module);
    s.item = item;
    s.module = {onGroupButtons:function () { if (current === s) refreshSources(s); },
      onDestroy:function () { if (current === s) destroy(); }};
    item.use(s.module);refreshSources(s);
  }
  function destroy() {
    var s = current; if (!s) return;
    current = null;
    if (scheduled) { caf.call(win,scheduled); scheduled = 0; }
    if (s.item && s.module) s.item.unuse(s.module);
    if (s.logo) { s.logo.onload = s.logo.onerror = null; drop(s.logo); }
    if (s.bg) s.bg.removeEventListener('error',s.fail,false);
    if (s.more) { $(s.more).off('.tvd');drop(s.more); }
    drop(s.summary);
    var play = s.bar.querySelector('.button--play');
    ['torrent','trailer'].forEach(function (id) { var b=s.shortcuts[id];if (b) { if (s.item && s.item.last===b) s.item.last=play;$(b).off('.tvd'); drop(b); } });
    toggle(play,'tvd-source-replaced',false);toggle(s.hero,'tvd-feature',false);toggle(s.hero,'tvd-has-logo',false);
    toggle(s.hero,'tvd-real-reactions',false);toggle(s.backdropHost,'tvd-feature-backdrop',false);toggle(s.bg,'tvd-feature-art',false);toggle(s.bar,ctx.material,false);
    s.right.style.fontSize = s.initialFont;s.hero.style.minHeight = s.initialMin;
    if (s.item && s.item.last === s.more) s.item.last = play;
    if (s.kp) s.kp.textContent = s.oldKP;
    win.removeEventListener('resize',s.resize,false);
  }
  function update(activity,root,reason,e) {
    if (!activity || activity.component !== 'full') { destroy();return; }
    var item = nativeItem(activity,e);
    // Without native full events, e.g. a restricted/Kinopoisk card, do not decorate it on initial load.
    var data = (e && e.data && e.data.movie) || (current && current.activity===activity && current.movie) || (item && item.card) || activity.card;
    if (!permitted(data)) { destroy();return; }
    var host = (e && e.body && e.body[0]) || root;
    var hero = (item && item.html && item.html[0]) || (host && host.querySelector('.full-start-new'));
    if (!hero || !hero.classList || !hero.classList.contains('full-start-new')) return;
    if (reason !== 'full:complite' && !hero.tvdApprovedFull) return;
    if (current && current.hero === hero) {
      if (item) useItem(current,item);
      if (reason === 'resize') tinyState(current,true);
      return;
    }
    var authorizedItem = item;
    if (!authorizedItem) return;
    var bg = host && host.querySelector('.full-start__background');
    if (!bg && root) bg=root.querySelector('.full-start__background');
    if (!bg || bg.complete && bg.getAttribute('src') && !bg.naturalWidth) return;
    var right = hero.querySelector('.full-start-new__right'), bar = hero.querySelector('.full-start-new__buttons');
    if (!right || !bar) return;
    destroy();
    var s = current = {activity:activity,movie:data,owner:hero,hero:hero,bg:bg,backdropHost:bg.parentElement,right:right,bar:bar,shortcuts:{},h:0,
      initialFont:right.style.fontSize,initialMin:hero.style.minHeight,text:typeof data.overview === 'string' ? data.overview : '',
      tv:!!(L.Platform && L.Platform.is && (L.Platform.is('tizen') || L.Platform.is('webos') || L.Platform.is('orsay') || L.Platform.is('android') && L.Platform.screen && L.Platform.screen('tv')))};
    // Native completion is not emitted for restricted cards. Only a previously eligible
    // retained native root may be decorated again on Back or orientation change.
    hero.tvdApprovedFull = true;
    setStyle(s.right,'fontSize',unitFor(s)+'px');
    toggle(bg.parentElement,'tvd-feature-backdrop',true);toggle(hero,'tvd-feature',true);toggle(bg,'tvd-feature-art',true);toggle(bar,ctx.material,true);
    toggle(hero,'tvd-real-reactions',!!hero.querySelector('.full-start-new__reactions [class]'));
    s.kp = hero.querySelector('.rate--kp > div:last-child');
    if (s.kp && s.kp.textContent === 'KP' && locale() === 'ru') {s.oldKP='KP';s.kp.textContent='КП';} else s.kp=null;
    s.fail = function () { if (current === s) {hero.tvdApprovedFull=false;destroy();} };
    bg.addEventListener('error',s.fail,false);
    var title = right.querySelector('.full-start-new__title'), url = artwork(data);
    if (title && url) {
      s.logo = element('img','tvd-feature-logo');s.logo.alt = data.title || data.name || '';
      s.logo.onload = function () { if (current === s && s.logo.naturalWidth) {toggle(hero,'tvd-has-logo',true);tinyState(s);} };
      s.logo.onerror = function () { if (current === s) toggle(hero,'tvd-has-logo',false); };
      right.insertBefore(s.logo,title);s.logo.src=url;
    }
    if (s.text) {
      s.summary=element('div','tvd-overview',s.text);right.appendChild(s.summary);
      s.more=element('div','selector tvd-more hide','Полное описание ›');
      right.appendChild(s.more);$(s.more).on('hover:enter.tvd',function(){openDescription(s);}).on('hover:focus.tvd',function(){if(s.item)s.item.last=s.more;});
    }
    useItem(s,authorizedItem);
    s.resize=function(){ if (!permitted(s.movie)) { destroy();return; } tinyState(s,true); };
    win.addEventListener('resize',s.resize,false);tinyState(s);
  }
  return {update:update,destroy:destroy};
}

  var css = "/* The native vertical Scroll retains its offset, active row and history;\n   it now has room for exactly one complete row. No poster clones. */\n.activity .tvd-home-stage{position:relative;height:100%;isolation:isolate;}\n.activity .tvd-home-stage>.tvd-home-scene{position:absolute;left:0;right:0;top:-15vh;bottom:0;overflow:hidden;pointer-events:none;color:#fff;background:#10131a;z-index:0;}\n.tvd-home-stage .tvd-home-backdrop{width:100%;height:100%;display:block;object-fit:cover;object-position:center 25%;}\n.tvd-home-stage .tvd-home-scene:after{content:\"\";position:absolute;left:0;right:0;top:0;bottom:0;background:linear-gradient(90deg,rgba(0,0,0,.91),rgba(0,0,0,.54) 36%,transparent 73%),linear-gradient(to top,#08090c 3%,rgba(8,9,12,.82) 37%,transparent 65%);}\n.tvd-home-stage .tvd-home-info{position:absolute;z-index:1;left:2vw;bottom:43.7vh;width:45vw;color:#fff;font-size:2.08vh;line-height:1.3;text-shadow:0 1px 5px #111;}\n.tvd-home-stage .tvd-home-title{font-size:4.7vh;line-height:1.08;font-weight:700;max-height:15vh;overflow:hidden;}\n.tvd-home-stage .tvd-home-logo{display:block;max-height:15vh;max-width:85%;object-fit:contain;object-position:left bottom;}\n.tvd-home-stage .tvd-home-scene [hidden],.tvd-home-stage .tvd-home-info div:empty,.tvd-home-stage .tvd-home-rate:empty{display:none!important;}\n.tvd-home-stage .tvd-home-date,.tvd-home-stage .tvd-home-ratings,.tvd-home-stage .tvd-home-overview,.tvd-home-stage .tvd-home-facts{margin-top:.62em;}\n.tvd-home-stage .tvd-home-overview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;max-height:3.9em;overflow:hidden;}\n.tvd-home-stage .tvd-home-facts,.tvd-home-stage .tvd-home-date{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n.tvd-home-stage .tvd-home-rate{display:inline-block;margin-right:.55em;padding:.35em .72em;line-height:1.22;background:rgba(22,24,30,.6);border:1px solid rgba(255,255,255,.18);border-radius:1.5em;font-weight:600;}\n.tvd-home-stage .tvd-home-shelf{position:absolute!important;z-index:1;bottom:0;left:0;width:100%;height:43.4vh!important;padding:0!important;scroll-snap-type:y mandatory;}\n.tvd-home-stage .tvd-home-shelf>.scroll__content,.tvd-home-stage .tvd-home-shelf>.scroll__content>.scroll__body{padding:0!important;margin:0!important;}\n.tvd-home-stage .tvd-home-shelf,.tvd-home-stage .tvd-home-shelf .scroll{mask-image:none!important;-webkit-mask-image:none!important;}\n.tvd-home-stage .tvd-home-shelf .items-line{height:43.4vh;min-height:43.4vh;padding:0!important;margin:0!important;scroll-snap-align:start;}\n.tvd-home-stage .tvd-home-shelf .items-line__head{margin:0!important;padding:0 2vw!important;height:7vh;align-items:center;}\n.tvd-home-stage .tvd-home-shelf .items-line__title{font-size:2.85vh;line-height:1.15;font-weight:700;}\n.tvd-home-stage .tvd-home-shelf .items-line__more{display:none;}\n.tvd-home-stage .tvd-home-shelf .items-line__body .scroll__content{padding:0 2vw!important;overflow:visible;}\n.tvd-home-stage .tvd-home-shelf .items-line__body .scroll__body{padding:0!important;display:flex;flex-wrap:nowrap;}\n.tvd-home-stage .tvd-home-shelf .items-line .card,.tvd-home-stage .tvd-home-shelf .items-line .card-more{box-sizing:border-box;width:23.2vh!important;flex:0 0 23.2vh!important;padding:0!important;margin:0 1.3vh 0 0!important;transform:none!important;}\n.tvd-home-stage .tvd-home-shelf .card .card__view,.tvd-home-stage .tvd-home-shelf .card-more .card-more__box{height:34.8vh!important;padding:0!important;border-radius:1.1vh;overflow:hidden;transform:none!important;}\n.tvd-home-stage .tvd-home-shelf .card .card__img{border-radius:0;}\n.tvd-home-stage .tvd-home-shelf .card.focus .card__view,.tvd-home-stage .tvd-home-shelf .card.hover .card__view{box-shadow:0 0 0 .30vh #fff,0 0 1.1vh rgba(255,255,255,.35);}\n.tvd-home-stage .tvd-home-shelf .card .card__view:before,.tvd-home-stage .tvd-home-shelf .card .card__view:after,.tvd-home-stage .tvd-home-shelf .card__title,.tvd-home-stage .tvd-home-shelf .card__age,.tvd-home-stage .tvd-home-shelf .card__type,.tvd-home-stage .tvd-home-shelf .card__vote,.tvd-home-stage .tvd-home-shelf .card__quality,.tvd-home-stage .tvd-home-shelf .card__textbox{display:none!important;}\n.head .head__body.tvd-home-head{position:relative;height:7.6vh;min-height:3.3em;padding:.4em 1.3vw;}\n.head__body.tvd-home-head .head__title,.head__body.tvd-home-head .head__markers,.head__body.tvd-home-head .head__logo-icon{display:none;}\n.tvd-home-head .tvd-home-nav{position:absolute;left:45%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;white-space:nowrap;min-height:5.7vh;padding:.14em .45em;border-radius:2.2em;border:1px solid rgba(255,255,255,.16);background:rgba(24,27,34,.72);font-size:1.8vh;line-height:1.2;color:#fff;}\n.tvd-home-head .tvd-home-tab,.tvd-home-head .tvd-home-command{display:flex;align-items:center;justify-content:center;cursor:pointer;font-weight:700;border-radius:2em;height:3.9vh;}\n.tvd-home-head .tvd-home-tab{padding:0 .98em;}\n.tvd-home-head .tvd-home-command{width:2.25em;}\n.tvd-home-head .tvd-home-command svg{width:1.12em;height:1.12em;display:block;}\n.tvd-home-head .tvd-home-tab.focus,.tvd-home-head .tvd-home-tab.hover,.tvd-home-head .tvd-home-command.focus,.tvd-home-head .tvd-home-command.hover{color:#141820;background:#fff;}\n.head__body.tvd-home-head .head__actions{margin-left:auto;order:4;align-items:center;}\n.head__body.tvd-home-head .head__actions>.open--search,.head__body.tvd-home-head .head__actions>.open--settings{display:none;}\n.head__body.tvd-home-head .head__actions>.head__action{width:2.15em;height:2.15em;margin-left:.35em;}\n.head__body.tvd-home-head .head__actions>.open--profile{order:10;margin:0 0 0 .4em;}\n.head__body.tvd-home-head .head__time{order:3;display:flex;align-items:center;margin:0 0 0 auto;padding:.5em .9em;min-height:5.7vh;background:rgba(22,24,30,.48);border:1px solid rgba(255,255,255,.17);border-radius:2em;}\n.head__body.tvd-home-head .head__time+.head__actions,.head__body.tvd-home-head .head__actions{margin-left:0;}\n.head__body.tvd-home-head .head__time-now{margin:0;font-size:1em;font-weight:700;}\n.head__body.tvd-home-head .head__time>div:not(:first-child){display:none;}\n@media (max-aspect-ratio:3/2){.tvd-home-stage .tvd-home-info{width:60vw;}.tvd-home-head .tvd-home-tab{padding:0 .55em;}}\n\n.tvd-home-stage .tvd-home-rate .tvd-home-source{margin-left:.5em;opacity:.76;font-weight:600;font-size:.78em;}\n.activity .tvd-home-stage>.tvd-home-shelf .card{height:34.8vh!important;}\n.head__body.tvd-home-head .head__backward,.head__body.tvd-home-head .head__menu-icon{display:none;}\n.head__body.tvd-home-head .head__actions{margin-left:auto;}\n.head__body.tvd-home-head .head__actions>.open--profile{margin-left:6em;width:2.75em;height:2.75em;}\n.head__body.tvd-home-head .head__time{position:absolute;right:4.15em;top:50%;transform:translateY(-50%);z-index:1;}\n/* No second filter, even when a native Glass style is enabled. */\n.head__body.tvd-home-head .open--profile{backdrop-filter:none;-webkit-backdrop-filter:none;}\n/* Keep the stock actions in place. The main four shortcuts have native\n   equivalents outside the themed views; unrelated third-party icons survive. */\n.head__body.tvd-home-head .head__actions>.notice--icon,\n.head__body.tvd-home-head .head__actions>.full--screen{display:none;}\n.tvd-home-head .tvd-home-nav{padding-left:.75em;padding-right:.75em;}\n\n.head .head__body.tvd-home-head .head__menu-icon,\n.head .head__body.tvd-home-head .head__backward{display:none!important;}\n\n.tvd-home-stage .tvd-home-progress{position:absolute;z-index:4;bottom:3%;left:5%;width:90%;height:4px;overflow:hidden;border-radius:4px;background:rgba(0,0,0,.7);pointer-events:none;}\n.tvd-home-stage .tvd-home-progress-bar{height:100%;background:#fff;}\n.tvd-home-stage .tvd-home-progress-label{display:none;position:absolute;z-index:4;left:6%;right:5%;bottom:7%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff;font-size:.81em;line-height:1.2;text-shadow:1px 0 #111,-1px 0 #111,0 1px #111,0 -1px #111;pointer-events:none;}\n.tvd-home-stage .card.focus .tvd-home-progress-label,.tvd-home-stage .card.hover .tvd-home-progress-label{display:block;}\n@media (hover:hover){.tvd-home-stage .card:hover .tvd-home-progress-label{display:block;}}\n.tvd-home-stage .tvd-home-has-caption .card-watched{background:transparent;}\n.tvd-home-stage .tvd-home-has-caption .card-watched__item:first-child{display:none;}\n.head__body.tvd-home-head .head__actions>.open--broadcast{display:none!important;}\n\n/* The native activity owns the archived slide; leave no unstyled added item\n   visible during its transition into another screen. */\nbody:not(.tvd-home) .tvd-home-scene, body:not(.tvd-home) .tvd-home-progress,\nbody:not(.tvd-home) .tvd-home-progress-label,\nbody .tvd-home-scene.tvd-home-parked{display:none!important;}\n\n/* Only the current native Full activity. No app-wide native template overrides. */\ndiv.activity.activity--active .tvd-feature-art {\n  top:auto; bottom:0; left:0; width:100%; max-width:none; height:100vh;\n  object-fit:cover; object-position:50% 45%;\n  -webkit-mask-image:none; mask-image:none;\n}\ndiv.activity.activity--active .tvd-feature-art.loaded { opacity:1; }\ndiv.activity.activity--active .tvd-feature-art.dim { opacity:.22; }\ndiv.activity--active .tvd-feature {\n  box-sizing:border-box; position:relative; padding:0 2.8vw 4.5vh;\n  display:flex; flex-direction:column; justify-content:flex-end; overflow:visible;\n}\ndiv.activity.activity--active .tvd-feature-backdrop:before {\n  content:\"\"; position:absolute; bottom:0; left:0; right:0; height:100vh; z-index:-1; pointer-events:none;\n  background:linear-gradient(0deg,rgba(0,0,0,.86),rgba(0,0,0,0) 57%),linear-gradient(90deg,rgba(0,0,0,.93),rgba(0,0,0,.5) 40%,transparent 83%);\n}\ndiv.activity.activity--active .tvd-feature-art { z-index:-2; }\ndiv.activity--active .tvd-feature .full-start-new__body { width:100%; position:relative; }\ndiv.activity--active .tvd-feature .full-start-new__left { display:none; }\ndiv.activity--active .tvd-feature .full-start-new__right {\n  flex:0 1 48.4%; max-width:48em; min-width:0; margin:0; padding:0; background:none;\n  display:flex; flex-direction:column; align-items:flex-start; text-align:left; overflow:visible;\n}\ndiv.activity--active .tvd-feature .full-start-new__title {\n  order:0; font-size:2.9em; line-height:1.1; max-width:100%;\n  margin:0 0 .25em; color:white; text-shadow:0 2px 9px #202020;\n  display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden;\n}\ndiv.activity--active .tvd-feature .tvd-feature-logo { display:none; }\ndiv.activity--active .tvd-has-logo .full-start-new__title { display:none; }\ndiv.activity--active .tvd-has-logo .tvd-feature-logo {\n  display:block; order:0; width:82%; max-height:13.8vh; margin-bottom:.7em;\n  object-fit:contain; object-position:left bottom;\n}\ndiv.activity--active .tvd-feature .full-start-new__head {\n  order:1; color:rgba(255,255,255,.82); font-size:1.05em; line-height:1.35; margin:0 0 .3em;\n}\ndiv.activity--active .tvd-feature .full-start-new__rate-line { order:2; margin:0 0 .55em; flex-wrap:wrap; }\ndiv.activity--active .tvd-feature .full-start__rate,\ndiv.activity--active .tvd-feature .full-start__pg,\ndiv.activity--active .tvd-feature .full-start__status {\n  color:white; background:rgba(22,24,30,.6); border:1px solid rgba(255,255,255,.22);\n  border-radius:1em; margin-right:.4em; padding:.24em .55em;\n}\ndiv.activity--active .tvd-feature .full-start__rate { display:inline-flex; align-items:center; font-size:1em; padding:.3em .65em; min-height:2.1em; }\ndiv.activity--active .tvd-feature .full-start__rate > div:first-child { width:auto; height:auto; background:transparent; }\ndiv.activity--active .tvd-feature .full-start-new__rate-line > * { margin-right:.45em!important; }\ndiv.activity--active .tvd-feature .full-start-new__details > * { margin:.22em; }\ndiv.activity--active .tvd-feature .full-start-new__details > :first-child { margin-left:0; }\ndiv.activity--active .tvd-feature .full-start__rate > div:first-child { font-size:1em; line-height:1.15; }\ndiv.activity--active .tvd-feature .full-start__rate > div + div { line-height:1; font-size:.7em; margin-left:.3em; }\ndiv.activity--active .tvd-feature .full-start-new__tagline { display:none; }\ndiv.activity--active .tvd-feature .tvd-overview {\n  order:3; font-size:1.04em; line-height:1.45; color:rgba(255,255,255,.86); margin:0 0 .35em;\n  display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:5; overflow:hidden;\n}\ndiv.activity--active .tvd-feature .tvd-more {\n  order:4; margin:0 0 .5em; padding:.25em .6em; color:white; font-size:.86em; border-radius:1em; cursor:pointer;\n}\ndiv.activity--active .tvd-feature .tvd-more.focus,\ndiv.activity--active .tvd-feature .tvd-more.hover { background:rgba(255,255,255,.22); }\ndiv.activity--active .tvd-feature .full-start-new__details { order:5; font-size:1.05em; line-height:1.3; margin:0 0 .65em; color:rgba(255,255,255,.9); }\ndiv.activity--active .tvd-feature .full-start-new__reactions { display:none; }\ndiv.activity--active .tvd-real-reactions .full-start-new__reactions { order:6; display:flex; min-height:0; font-size:.8em; margin:0 0 .3em; }\ndiv.activity--active .tvd-feature .full-start-new__buttons {\n  order:7; box-sizing:border-box; display:inline-flex; flex-wrap:wrap; align-items:center; max-width:100%;\n  margin:0; padding:.24em .34em; border:1px solid rgba(255,255,255,.13); border-radius:1.8em;\n  color:white; background:rgba(22,24,30,.68);\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button {\n  font-size:1em; line-height:1.2; min-width:3.05em; min-height:2.8em; margin:0 .06em; padding:.55em .75em; max-width:100%;\n  display:inline-flex; justify-content:center; box-sizing:border-box; border:1px solid transparent; border-radius:1.5em;\n  box-shadow:none; background:transparent; color:white;\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button > svg { width:1.35em; height:1.35em; }\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button.focus,\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button.hover {\n  background:rgba(255,255,255,.14); box-shadow:inset 0 1px 0 rgba(255,255,255,.15); color:white;\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button:not(.focus):not(.hover) > svg + span,\ndiv.activity--active .tvd-feature .full-start-new__buttons > .tvd-source-replaced { display:none; }\nbody.tvd-glass .activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { background-color:rgba(22,24,30,.28); }\n@media (min-aspect-ratio:205/100) { div.activity--active .tvd-feature .full-start-new__right { flex-basis:42%; } }\n@media (max-aspect-ratio:16/10) { div.activity--active .tvd-feature .full-start-new__right { flex-basis:62%; } }\n\n/* Both islands and film actions use a single local surface; children do not filter. */\n.head .tvd-material, .tvd-feature .tvd-material {\n  background:rgba(35,38,45,.84); border:1px solid rgba(255,255,255,.16);\n  color:#fff; border-radius:1.55em;\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.10), 0 4px 12px rgba(0,0,0,.12);\n}\nbody.tvd-glass .tvd-material {\n  background:rgba(22,24,30,.28);\n  -webkit-backdrop-filter:blur(18px) saturate(140%); backdrop-filter:blur(18px) saturate(140%);\n}\n\nbody.tvd-glass[data-tvd-saturation=\"100\"] .tvd-material { -webkit-backdrop-filter:blur(18px); backdrop-filter:blur(18px); }\n\nbody.tvd-glass[data-tvd-saturation=\"110\"] .tvd-material { -webkit-backdrop-filter:blur(18px) saturate(110%); backdrop-filter:blur(18px) saturate(110%); }\n\nbody.tvd-glass[data-tvd-saturation=\"120\"] .tvd-material { -webkit-backdrop-filter:blur(18px) saturate(120%); backdrop-filter:blur(18px) saturate(120%); }\n\nbody.tvd-glass[data-tvd-saturation=\"130\"] .tvd-material { -webkit-backdrop-filter:blur(18px) saturate(130%); backdrop-filter:blur(18px) saturate(130%); }\n";
  var body, style, ready = false, on = false, modes = {}, current = null, currentMode = '';
  var pendingInit = null, lastFull = null, lastFailure = null, subscriptions = [];
  function pref(k, d) { try { return L.Storage.get(k,d); } catch (ignored) { return d; } }
  function active() { return L.Activity && L.Activity.active ? L.Activity.active() : null; }
  function unwrap(node) { return node && node.nodeType === 1 ? node : node && node[0] && node[0].nodeType === 1 ? node[0] : null; }
  function rootOf(page) {
    return page && page.activity && typeof page.activity.render === 'function' ? unwrap(page.activity.render(true)) : null;
  }
  var ctx = {win:win, doc:doc, Lampa:L, $:win.jQuery || win.$, active:active, material:'tvd-material'};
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
  function cleanPage(keepHome) {
    var mode = currentMode, previous = current;
    currentMode = ''; current = null;
    if (!mode) return;
    if (mode === 'home') cancelLine();
    try {
      if (mode === 'home' && keepHome && modes.home.park && modes.home.park()) { parkedHome=previous; watchParked(true); }
      else modes[mode].destroy();
    } catch (err) { issue('destroy',err); }
    if (modes.home && modes.home.clearHeader) modes.home.clearHeader();
    toggle(body,'tvd-header',false);
    toggle(body,'tvd-'+mode,false);
  }
  function which(page) {
    if (!on || !page || win.innerWidth < 768 || win.innerWidth < win.innerHeight) return '';
    if (page.component === 'main') return 'home';
    if (page.component === 'full') return 'detail';
    return '';
  }
  function update(page,reason,e) {
    var mode = which(page);
    if (current !== page || mode !== currentMode) {
      if (parkedHome && ((mode === 'detail' && currentMode === 'detail' && current !== page) || (mode !== 'detail' && (mode !== 'home' || parkedHome !== page)))) forgetParked();
      cleanPage(mode==='detail');
      if (!mode) return;
      if (mode === 'home' && parkedHome === page) { parkedHome=null; watchParked(false); }
      if (lastFailure === page) return;
      current = page; currentMode = mode; toggle(body,'tvd-'+mode,true);
    }
    if (!mode || !currentMode) return;
    try {
      var root = rootOf(page);
      modes[mode].update(page,root,reason,e || {});
      // Only replace the visible native header when an eligible screen has
      // actually mounted. Restricted or unknown layouts keep the native head.
      if (modes.home.mountHeader && root) {
        var mounted = root.querySelector(mode === 'detail' ? '.tvd-feature' : '.tvd-home-stage');
        toggle(body,'tvd-header',!!mounted);
        if (mounted) modes.home.mountHeader(page);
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
    if (e.type === 'init') {
      pendingInit = e.component === 'full' ? e.object : null; lastFull = null;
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
  function capable() {
    return !!(win.CSS && typeof win.CSS.supports === 'function' &&
      (win.CSS.supports('backdrop-filter','blur(1px)') || win.CSS.supports('-webkit-backdrop-filter','blur(1px)')));
  }
  function applyPrefs() {
    if (!ready) return;
    on = pref(enabledKey,legacyOn) === 'on';
    var live = on && capable() && pref(materialKey,initialMaterial) === 'glass';
    toggle(body,scope,on); toggle(body,'tvd-glass',live);
    var sat = String(pref(legacy+'panel_saturation','140'));
    if (!/^(100|110|120|130|140)$/.test(sat)) sat = '140';
    if (live) body.setAttribute('data-tvd-saturation',sat);
    else body.removeAttribute('data-tvd-saturation');
    if (!on) { cleanPage(); forgetParked(); pendingInit = null; lastFull = null; lastFailure = null; }
    else update(active(),'route');
  }
  function arrangeSettings() {
    var api = L.SettingsApi;
    if (!api || !api.addComponent || !api.addParam) return;
    api.addComponent({component:'agnative',after:'interface',name:'ТВ ОС дубль',
      icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="4" width="20" height="14" rx="3"/><path d="M8 21h8"/></svg>'});
    function row(name,type,label,description,options,def,change) {
      var param={name:name,type:type}; if (options) { param.values=options; param.default=def; }
      api.addParam({component:'agnative',param:param,field:{name:label,description:description},onChange:change});
    }
    row('agnative_about_info','static','ТВ ОС дубль','Версия '+VERSION);
    row(enabledKey,'select','Оформление','Главная и карточка фильма или сериала.',{on:'Включено',off:'Выключено'},legacyOn,applyPrefs);
    if (capable()) row(materialKey,'select','Панели','Размытие применяется только внутри видимой панели.',{flat:'Матовое',glass:'Размытие'},initialMaterial,applyPrefs);
    // Reserved row identifier is how Diagnostics detects a compatible settings folder.
    row('agnative_open_service','static','О сборке',capable() ? 'Остальные экраны используют оформление Lampa.' : 'На этом устройстве панели без живого размытия, с контрастной подложкой.');
    if (typeof win.__lampautilsLinkGlassDiagnostics === 'function') win.__lampautilsLinkGlassDiagnostics();
  }
  function start() {
    if (ready || !doc.body) return;
    body = doc.body;
    modes.home = createTVOSHome(ctx); modes.detail = createTVOSDetail(ctx);
    style = doc.createElement('style'); style.id='tvd-stage-one'; style.textContent=css; (doc.head || body).appendChild(style);
    ready = true; arrangeSettings();
    add('activity',activity); add('full',full); add('line',line);
    add('resize_end',function(){ forgetParked(); if (on) update(active(),'resize'); });
    applyPrefs();
  }
  function app(e) { if (e && e.type === 'ready') start(); }
  if (win.appready) start(); else add('app',app);
  // One owner for the window lifetime. Native Back changes activities, not the plugin.
  win.addEventListener('unload',function(){
    cleanPage(); forgetParked(); lastFailure = null; lastFull = null;
    while (subscriptions.length) {
      var s = subscriptions.pop();
      if (L.Listener.remove) L.Listener.remove(s[0],s[1]);
    }
  },false);
})(window, document);
