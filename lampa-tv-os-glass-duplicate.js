/* TV OS duplicate, first clean-room preview. Factories and styles are inserted by build.py. */
(function (win, doc) {
  'use strict';
  var VERSION = '0.10.5 (бета)';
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

  /* Source credit: official TMDB blue_short unchanged, https://www.themoviedb.org/about/logos-attribution , attribution requirements https://developer.themoviedb.org/docs/faq */
/* Alternative preserves TMDB mark and IMDb text; KP is plain source abbreviation, no image asset. */
var TVOS_RATING_DATA_IMAGES = {
  tmdb: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB2aWV3Qm94PSIwIDAgMjczLjQyIDM1LjUyIj48ZGVmcz48c3R5bGU+LmNscy0xe2ZpbGw6dXJsKCNsaW5lYXItZ3JhZGllbnQpO308L3N0eWxlPjxsaW5lYXJHcmFkaWVudCBpZD0ibGluZWFyLWdyYWRpZW50IiB5MT0iMTcuNzYiIHgyPSIyNzMuNDIiIHkyPSIxNy43NiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzkwY2VhMSIvPjxzdG9wIG9mZnNldD0iMC41NiIgc3RvcC1jb2xvcj0iIzNjYmVjOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwYjNlNSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjx0aXRsZT5Bc3NldCAzPC90aXRsZT48ZyBpZD0iTGF5ZXJfMiIgZGF0YS1uYW1lPSJMYXllciAyIj48ZyBpZD0iTGF5ZXJfMS0yIiBkYXRhLW5hbWU9IkxheWVyIDEiPjxwYXRoIGNsYXNzPSJjbHMtMSIgZD0iTTE5MS44NSwzNS4zN2g2My45QTE3LjY3LDE3LjY3LDAsMCwwLDI3My40MiwxNy43aDBBMTcuNjcsMTcuNjcsMCwwLDAsMjU1Ljc1LDBoLTYzLjlBMTcuNjcsMTcuNjcsMCwwLDAsMTc0LjE4LDE3LjdoMEExNy42NywxNy42NywwLDAsMCwxOTEuODUsMzUuMzdaTTEwLjEsMzUuNDJoNy44VjYuOTJIMjhWMEgwdjYuOUgxMC4xWm0yOC4xLDBINDZWOC4yNWguMUw1NS4wNSwzNS40aDZMNzAuMyw4LjI1aC4xVjM1LjRoNy44VjBINjYuNDVsLTguMiwyMy4xaC0uMUw1MCwwSDM4LjJaTTg5LjE0LjEyaDExLjdhMzMuNTYsMzMuNTYsMCwwLDEsOC4wOCwxLDE4LjUyLDE4LjUyLDAsMCwxLDYuNjcsMy4wOCwxNS4wOSwxNS4wOSwwLDAsMSw0LjUzLDUuNTIsMTguNSwxOC41LDAsMCwxLDEuNjcsOC4yNSwxNi45MSwxNi45MSwwLDAsMS0xLjYyLDcuNTgsMTYuMywxNi4zLDAsMCwxLTQuMzgsNS41LDE5LjI0LDE5LjI0LDAsMCwxLTYuMzUsMy4zNywyNC41MywyNC41MywwLDAsMS03LjU1LDEuMTVIODkuMTRabTcuOCwyOC4yaDRhMjEuNjYsMjEuNjYsMCwwLDAsNS0uNTVBMTAuNTgsMTAuNTgsMCwwLDAsMTEwLDI2YTguNzMsOC43MywwLDAsMCwyLjY4LTMuMzUsMTEuOSwxMS45LDAsMCwwLDEtNS4wOCw5Ljg3LDkuODcsMCwwLDAtMS00LjUyLDkuMTcsOS4xNywwLDAsMC0yLjYzLTMuMThBMTEuNjEsMTEuNjEsMCwwLDAsMTA2LjIyLDhhMTcuMDYsMTcuMDYsMCwwLDAtNC42OC0uNjNoLTQuNlpNMTMzLjA5LjEyaDEzLjJhMzIuODcsMzIuODcsMCwwLDEsNC42My4zMywxMi42NiwxMi42NiwwLDAsMSw0LjE3LDEuMyw3Ljk0LDcuOTQsMCwwLDEsMywyLjcyLDguMzQsOC4zNCwwLDAsMSwxLjE1LDQuNjUsNy40OCw3LjQ4LDAsMCwxLTEuNjcsNSw5LjEzLDkuMTMsMCwwLDEtNC40MywyLjgyVjE3YTEwLjI4LDEwLjI4LDAsMCwxLDMuMTgsMSw4LjUxLDguNTEsMCwwLDEsMi40NSwxLjg1LDcuNzksNy43OSwwLDAsMSwxLjU3LDIuNjIsOS4xNiw5LjE2LDAsMCwxLC41NSwzLjIsOC41Miw4LjUyLDAsMCwxLTEuMiw0LjY4LDkuMzIsOS4zMiwwLDAsMS0zLjEsM0ExMy4zOCwxMy4zOCwwLDAsMSwxNTIuMzIsMzVhMjIuNSwyMi41LDAsMCwxLTQuNzMuNWgtMTQuNVptNy44LDE0LjE1aDUuNjVhNy42NSw3LjY1LDAsMCwwLDEuNzgtLjIsNC43OCw0Ljc4LDAsMCwwLDEuNTctLjY1LDMuNDMsMy40MywwLDAsMCwxLjEzLTEuMiwzLjYzLDMuNjMsMCwwLDAsLjQyLTEuOEEzLjMsMy4zLDAsMCwwLDE1MSw4LjZhMy40MiwzLjQyLDAsMCwwLTEuMjMtMS4xM0E2LjA3LDYuMDcsMCwwLDAsMTQ4LDYuOWE5LjksOS45LDAsMCwwLTEuODUtLjE4aC01LjNabTAsMTQuNjVoN2E4LjI3LDguMjcsMCwwLDAsMS44My0uMiw0LjY3LDQuNjcsMCwwLDAsMS42Ny0uNywzLjkzLDMuOTMsMCwwLDAsMS4yMy0xLjMsMy44LDMuOCwwLDAsMCwuNDctMS45NSwzLjE2LDMuMTYsMCwwLDAtLjYyLTIsNCw0LDAsMCwwLTEuNTgtMS4xOCw4LjIzLDguMjMsMCwwLDAtMi0uNTUsMTUuMTIsMTUuMTIsMCwwLDAtMi4wNS0uMTVoLTUuOVoiLz48L2c+PC9nPjwvc3ZnPg=='
};
function createTVOSRatingMark(owner, source, shortLabel) {
  var key=String(source || '').toLowerCase();
  var info;
  if(key==='tmdb') info={id:'tmdb',label:'TMDB',title:'The Movie Database (TMDB)'};
  else if(key==='imdb') info={id:'imdb',label:'IMDb',title:'IMDb'};
  else if(key==='kp'||key==='кп'||key==='kinopoisk'||key==='кинопоиск') info={id:'kp',label:'КП',title:'Кинопоиск'};
  else info={id:'other',label:String(shortLabel||source||''),title:String(shortLabel||source||'')};
  var mark=owner.createElement('span');
  mark.className='tvd-rating-mark tvd-rating-'+info.id;
  mark.title=info.title;
  mark.setAttribute('role','img');
  mark.setAttribute('aria-label',info.title);
  var src=TVOS_RATING_DATA_IMAGES[info.id];
  if(!src) { mark.textContent=info.label;return mark; }
  var image=owner.createElement('img');
  image.className='tvd-rating-image';
  image.alt=info.label;
  image.setAttribute('aria-hidden','true');
  image.setAttribute('draggable','false');
  image.onerror=function() {
    if(image.parentNode===mark) {
      image.onerror=null;
      mark.className+=' tvd-rating-fallback';
      mark.textContent=info.label;
    }
  };
  mark.appendChild(image);
  image.src=src;
  return mark;
}

/* Only enrich missing IMDb/KP values for the active selection through the
   already installed native CUB catalogue search. No catalogue mutation. */
function createTVOSRatingEnrichment(ctx) {
  var L=ctx.Lampa, win=ctx.win, enabled=false, listening=false, generation=0;
  var pending=null, interest=null, timer=null, memo=Object.create(null), order=[];
  var TTL=600000, NEGATIVE=120000, LIMIT=80, DEBOUNCE=400, WATCHDOG=35000;
  function value(v){
    if(typeof v!=='number' && typeof v!=='string')return '';
    var s=String(v).trim().replace(',','.');
    if(!/^\d{1,2}(?:\.\d+)?$/.test(s))return '';
    var n=Number(s);return n>0&&n<=10?n.toFixed(1):'';
  }
  function typeOf(c){
    if(!c||typeof c!=='object')return '';
    var t=c.media_type||c.method||c.type;
    if(t==='movie'||t==='tv')return t;
    if(t==='person'||t==='collection'||c.known_for_department)return '';
    var tv=!!(c.first_air_date||c.original_name||c.name||c.number_of_seasons),
        movie=!!(c.release_date||c.original_title||c.title);
    return tv===movie?'':tv?'tv':'movie';
  }
  function allowed(i){
    if(!enabled || !i)return false;
    try{
      var cfg=win.lampa_settings||{}, permit=L.Account&&L.Account.Permit;
      if(cfg.demo||cfg.white_use||cfg.read_only||cfg.iptv||cfg.disable_features&&cfg.disable_features.cub || permit&&permit.child)return false;
      if(i.restricted)return false;
      if(L.Utils&&typeof L.Utils.dcma==='function'&&L.Utils.dcma(i.type,i.id))return false;
      return !!(L.Api&&L.Api.sources&&L.Api.sources.cub&&typeof L.Api.sources.cub.list==='function');
    }catch(ignore){return false;}
  }
  function describe(c,source,kind){
    if(!c)return null;
    source=c.source||source;
    if(source!=='cub'&&source!=='tmdb')return null;
    var type=typeOf(c), id=String(c.tmdb_id||c.id||'');
    if(!type || kind&&type!==kind || !/^[1-9]\d{0,11}$/.test(id))return null;
    if(c.tmdb_id&&source==='tmdb'&&String(c.id)!==id)return null;
    var restricted=!!(c.adult||c.softcore||c.blocked||c.lgbt);
    try{var t=L.Api&&L.Api.sources&&L.Api.sources.tmdb;if(t&&typeof t.isAdult==='function'&&t.isAdult(c))restricted=true;}catch(ignore){restricted=true;}
    var candidates=type==='tv'?[c.name,c.original_name,c.title]:[c.title,c.original_title,c.name], q='';
    for(var n=0;n<candidates.length&&!q;n++)if(typeof candidates[n]==='string'){
      var text=candidates[n].trim();if(text&&text.length<=256)q=text;
    }
    return {type:type,id:id,key:type+'/'+id,source:source,restricted:restricted,query:q};
  }
  function validReply(i,reply,provider){
    if(!i||!reply||typeof reply!=='object'||reply.status_code||reply.blocked||reply.adult||reply.softcore||reply.lgbt)return false;
    if(reply.source&&reply.source!==provider)return false;
    if(String(reply.id||'')!==i.id||reply.tmdb_id&&String(reply.tmdb_id)!==i.id||typeOf(reply)!==i.type)return false;
    try{var t=L.Api&&L.Api.sources&&L.Api.sources.tmdb;if(t&&t.isAdult&&t.isAdult(reply))return false;}catch(ignore){return false;}
    return true;
  }
  function cache(i){
    var r=allowed(i)&&memo[i.key], now=Date.now();
    return r&&r.until>now?{imdb:r.imdb,kp:r.kp,negativeUntil:r.negativeUntil}:null;
  }
  function save(i,reply,provider,searched){
    if(!allowed(i)||!validReply(i,reply,provider))return false;
    var previous=cache(i), now=Date.now(), imdb=value(reply.imdb_rating), kp=value(reply.kp_rating);
    if(!imdb&&!kp&&!searched)return false;
    if(!memo[i.key]){
      if(order.length>=LIMIT)delete memo[order.shift()];
      order.push(i.key);
    }
    // Preserve known confirmed values if a later partial answer doesn't
    // include them. A present validated CUB value may refresh the cache.
    var mergedImdb=imdb||previous&&previous.imdb||'', mergedKp=kp||previous&&previous.kp||'';
    memo[i.key]={imdb:mergedImdb,kp:mergedKp,until:now+(mergedImdb||mergedKp?TTL:NEGATIVE),
      negativeUntil:searched?now+NEGATIVE:previous&&previous.negativeUntil||0};
    return true;
  }
  function absent(i){
    if(!allowed(i))return;
    if(!memo[i.key]){
      if(order.length>=LIMIT)delete memo[order.shift()];
      order.push(i.key);
    }
    var now=Date.now(), old=cache(i);
    memo[i.key]={imdb:old&&old.imdb||'',kp:old&&old.kp||'',until:old?now+TTL:now+NEGATIVE,negativeUntil:now+NEGATIVE};
  }
  function needs(w){
    if(!w||w.defer||!allowed(w.info)||!w.info.query)return false;
    var active=ctx.active&&ctx.active();
    if(active && (w.owner==='home'&&!(active.component==='main'||typeof tvosFeedPage==='function'&&tvosFeedPage(active))||w.owner==='detail'&&active.component!=='full'))return false;
    var r=cache(w.info), missing=!(value(w.native.imdb)||r&&r.imdb)||!(value(w.native.kp)||r&&r.kp);
    return missing && !(r&&r.negativeUntil>Date.now());
  }
  function clearTimer(){if(timer!==null){win.clearTimeout(timer);timer=null;}}
  function dispatch(w){
    if(!w||interest!==w||!allowed(w.info))return;
    try{w.callback(cache(w.info));}catch(ignore){}
  }
  function enqueue(){
    clearTimer();
    if(pending||!needs(interest))return;
    var w=interest, delay=Math.max(0,w.since+DEBOUNCE-Date.now());
    timer=win.setTimeout(function(){timer=null;if(interest===w&&needs(w)&&!pending)request(w);},delay);
  }
  function request(w){
    var i=w.info, stamp=generation, job={info:i,generation:stamp,watch:null};
    pending=job;
    function done(reply){
      if(pending!==job)return;
      pending=null;win.clearTimeout(job.watch);
      if(stamp===generation&&allowed(i)){
        var matched=null, rows=reply&&Array.isArray(reply.results)&&!reply.status_code?reply.results:[];
        for(var n=0;n<rows.length;n++){
          if(!validReply(i,rows[n],'cub'))continue;
          if(matched){matched=null;break;} // Ambiguous identity: no overlay.
          matched=rows[n];
        }
        if(!save(i,matched,'cub',true))absent(i);
        if(interest&&interest.info.key===i.key)dispatch(interest);
      }
      enqueue();
    }
    job.watch=win.setTimeout(function(){done(null);},WATCHDOG);
    try{
      // /3/... may redirect to standard TMDB and return no IMDb/KP.
      // Lampa's own catalogue search provides these fields on matching rows.
      // Request only the known media type, never three-tab discovery, and never
      // switch the active source or cancel Lampa's shared native request queue.
      L.Api.sources.cub.list({url:'search/'+i.type,query:encodeURIComponent(i.query)},done,function(){done(null);});
    }catch(ignore){done(null);}
  }
  function want(owner,i,native,callback,defer){
    if(!i||!allowed(i)){
      cancel(owner);return null;
    }
    var same=interest&&interest.owner===owner&&interest.info.key===i.key,
        wasDeferred=same&&interest.defer;
    if(!same){clearTimer();interest={owner:owner,info:i,native:native||{},callback:callback,since:Date.now(),defer:!!defer};}
    else{interest.info=i;interest.native=native||{};interest.callback=callback;interest.defer=!!defer;}
    if(!same||wasDeferred!==interest.defer||timer===null)enqueue();
    return cache(i);
  }
  function cancel(owner){
    if(interest&&interest.owner===owner){interest=null;clearTimer();}
  }
  function reset(){
    generation++;clearTimer();memo=Object.create(null);order=[];
    var w=interest;interest=null;
    if(w)try{w.callback(null);}catch(ignore){}
  }
  function scopeChange(e){
    if(!e||!e.name||/^(account(?:_|$)|parental_control|adult_content_view)/.test(e.name))reset();
  }
  function enable(on){
    if(enabled===!!on)return;
    enabled=!!on;reset();
    var bus=L.Storage&&L.Storage.listener;
    if(bus&&bus.follow&&bus.remove){
      if(enabled&&!listening){bus.follow('change',scopeChange);listening=true;}
      else if(!enabled&&listening){bus.remove('change',scopeChange);listening=false;}
    }
  }
  function observe(i,reply,provider){
    if(provider!=='cub'||!i||!allowed(i))return false;
    // Reuse scores when present; a thin visual detail is not a negative search.
    if(!save(i,reply,provider))return false;
    if(interest&&interest.info.key===i.key){dispatch(interest);enqueue();}
    return true;
  }
  return {enable:enable,describe:describe,validReply:validReply,value:value,want:want,cancel:cancel,observe:observe};
}

/* Home is a presentation of the existing main activity: no replacement router,
   no snapshot of storage, no cloned poster, no catalogue/page requests. */
function createTVOSHome(ctx) {
  var L = ctx.Lampa, doc = ctx.doc, win = ctx.win;
  var host, rail, nav, selected, painted, scene, backdrop, logo, words, date, scores, overview, facts;
  var settle, pending, guard, logoTimer, logoOwner, count = 0, memo = Object.create(null);
  var headerHost, dockHost, clockHost, clockParent, clockNext, dockProfile, profileNext, homeTab, preparedRow, preparing, historyEpoch=0;
  var finger, touchFrame, settlingTouch = false;
  var parked=false, subscriptionsActive=false, lastPick=0, shownSensitive=false;
  var observed = ['hover:focus', 'hover:hover', 'hover:touch', 'focusin'];
  function feedRoute(page){return page&&(page.component==='main'||(ctx.isFeed&&ctx.isFeed(page)));}
  function catalogRoute(page){return ctx.isCatalog&&ctx.isCatalog(page);}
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
  function clearLogoWait(){
    win.clearTimeout(logoTimer);logoTimer=null;
  }
  function showLogo(job,img,ok){
    if(parked||!host||selected!==job||logoOwner!==job||logo!==img||job.logoFailed)return;
    clearLogoWait();
    if(!ok)job.logoFailed=true;
    logo.hidden=!ok;words.hidden=ok;
  }
  function setLogo(url,waiting){
    var job=selected, title=logo.parentNode;
    if(!job)return;
    if(job.logoFailed){logo.hidden=true;words.hidden=false;return;}
    // Abort the display of an earlier image without allowing its queued
    // load/error event to affect the new title. A completed identical URL
    // can be retained; ordinary rapid navigation still defers network art.
    var old=logo.getAttribute('data-tvd-url');
    if(logoOwner!==job||old!==url){
      clearLogoWait();
      if(old!==url||(logoOwner!==job&&!logo.complete)){
        var next=node('img','tvd-home-logo');
        next.alt='';next.hidden=true;next.setAttribute('data-tvd-url',url);
        logo.onload=logo.onerror=null;title.replaceChild(next,logo);logo=next;
      }
      logoOwner=job;
      if(url){
        var img=logo;
        img.onload=function(){showLogo(job,img,!!img.naturalWidth);};
        img.onerror=function(){showLogo(job,img,false);};
        if(img.getAttribute('src')!==url)img.src=url;
      }
    }
    if(!url&&!waiting){showLogo(job,logo,false);return;}
    if(url&&logo.complete&&logo.getAttribute('src')===url){showLogo(job,logo,!!logo.naturalWidth);return;}
    // A known/possibly available logo is the only title we paint until
    // it succeeds or fails. This deadline is per focus, not per request;
    // a late response is cached for the next visit, never replaces text.
    logo.hidden=true;words.hidden=true;
    if(logoTimer!==null&&logoTimer!==undefined)return;
    var currentImage=logo;
    logoTimer=win.setTimeout(function(){showLogo(job,currentImage,false);},Math.max(1,job.logoDeadline-Date.now()));
  }
  function setBackdrop(url,sensitive){
    shownSensitive=!!(url && sensitive);
    if(backdrop.getAttribute('data-tvd-url')===url)return;
    backdrop.hidden=true;backdrop.setAttribute('data-tvd-url',url);
    if(url)backdrop.src=url;else backdrop.removeAttribute('src');
  }
  function ratingNumbers(base,extra){
    var valid=ctx.ratings?ctx.ratings.value:score;
    return {tmdb:score(extra&&extra.tmdb)||score(base.tmdb),
      imdb:valid(base.imdb)||valid(extra&&extra.imdb),kp:valid(base.kp)||valid(extra&&extra.kp)};
  }
  function showScores(v,overlay){
    if(!scores)return;
    var rates=[v.tmdb,v.imdb||overlay&&overlay.imdb||'',v.kp||overlay&&overlay.kp||''];
    for(var i=0;i<rates.length;i++){
      var r=rates[i],chip=scores.children[i];if(chip.hidden===!!r)chip.hidden=!r;text(chip.firstChild,r);
    }
    scores.hidden=!rates[0]&&!rates[1]&&!rates[2];
  }
  function paintScores(base,extra){
    var job=selected, v=ratingNumbers(base,extra), overlay=null;
    if(ctx.ratings&&job){
      job.nativeRatings=v;
      overlay=ctx.ratings.want('home',job.rating,v,function(a){
        var active=ctx.active();
        if(host&&!parked&&selected===job&&active&&(active.component==='main'||typeof tvosFeedPage==='function'&&tvosFeedPage(active)))showScores(job.nativeRatings,a);
      },job.waitRatingVisual);
    }
    showScores(v,overlay);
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
      setLogo('',!!(url||selected.logoPending));
      if(!bg || shownSensitive || backdrop.hidden || !backdrop.complete || !backdrop.naturalWidth)setBackdrop('',false);
    }else{
      setLogo(url,!restrictedArt&&!!(selected&&selected.logoPending));setBackdrop(bg,flagged);
    }
    var cal = /^([1-9]\d{3})(?:-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01]))?$/.exec(y);
    text(date,concat([cal ? cal[1] : '', countriesOf(get('countries'))], ' · '));
    paintScores(base,extra);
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
      if(ctx.ratings&&job.rating){
        var verified=ok&&ctx.ratings.validReply(job.rating,reply,job.source);
        if(data&&!verified){data.imdb=undefined;data.kp=undefined;}
        if(job.source==='cub'){
          if(verified)ctx.ratings.observe(job.rating,reply,'cub');
        }
      }
      if (count >= 40) {memo=Object.create(null);count=0;}
      if (!memo[job.key]) count++;
      memo[job.key] = {data:data,until:Date.now()+(ok ? 600000 : 30000)};
      if (host && selected && selected.key === job.key) {selected.logoPending=false;selected.waitRatingVisual=false;paint(selected.base,data,selected.type);}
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
    if (!el || !host || !host.contains(el) || el === painted) return;
    var info=cardInfo(el);if(!info)return;
    if(ctx.ratings)ctx.ratings.cancel('home');
    var c = info.card, type = kind(c), active = ctx.active() || {}, src = c.source || active.source || '';
    var lang = readLanguage(),id = c.tmdb_id || c.id, key = [src,type,id,lang].join('/');
    painted = el;var activeLine=lineOf(el,active);fitExistingLine(activeLine);prepareVisible(el,active);nearbyProgress(el); win.clearTimeout(settle);
    var now=Date.now(), gap=lastPick ? now-lastPick : -1;
    lastPick=now;
    var job = selected = {source:src,type:type,id:id,lang:lang,key:key,base:slim(c),ready:false,deferArt:false,logoDeadline:now+1100,logoPending:false,logoFailed:false};
    var child=childProfile(), found = child ? null : cached(key);
    job.deferArt=gap>=0 && gap<=245 && !child && !job.base.sensitive && !(found && found.data && found.data.sensitive);
    var canRequest=!(found || child || job.base.sensitive || !type || !/^[1-9]\d*$/.test(String(id)) || (src!=='cub' && src!=='tmdb'));
    // Keep the existing single lightweight detail request, but issue it for
    // the final title only when native input repeats.
    if(job.base.logo && job.base.countries.length && job.base.genres.length && (type==='tv' ? job.base.seasons && job.base.episodes : job.base.runtime))canRequest=false;
    job.logoPending=canRequest;
    job.rating=ctx.ratings&&ctx.ratings.describe(c,src,type);
    // Give existing CUB visual detail a chance to provide scores first.
    // If incomplete, the active card uses one exact-ID catalogue search.
    job.waitRatingVisual=!!(job.rating&&src==='cub'&&canRequest);
    paint(job.base,found && found.data,type);
    if(job.deferArt || canRequest)settle=win.setTimeout(function(){
      if(selected!==job || !host || parked)return;
      if(job.deferArt){
        job.deferArt=false;var current=cached(key);
        paint(job.base,current && current.data,job.type);
      }
      if(canRequest){var hit=cached(key);if(!hit){job.ready=true;request(job);}else if(job.logoPending){job.logoPending=false;job.waitRatingVisual=false;paint(job.base,hit.data,job.type);}}
    },job.deferArt?280:180);
  }
  var timelineIndex=null,indexTimer=null;
  function resetIndex(){if(indexTimer!==null)win.clearTimeout(indexTimer);indexTimer=null;timelineIndex=null;}
  function progressContext(){
    var tl=L.Timeline,u=L.Utils,st=L.Storage;
    if(!tl||!tl.filename||!tl.link||!u||!u.hash||!st||!st.get)return null;
    var file=tl.filename(),map=st.get(file,{});
    if(!map||typeof map!=='object')map={};
    if(timelineIndex&&timelineIndex.file===file&&timelineIndex.map===map)return timelineIndex;
    resetIndex();
    var index=timelineIndex={file:file,map:map,byCard:Object.create(null),ready:false,tl:tl,u:u,st:st},keys=null,pos=0;
    function chunk(){
      indexTimer=null;if(index!==timelineIndex||parked||!host)return;
      if(L.Player&&L.Player.opened&&L.Player.opened()){resetIndex();return;}
      if(!keys)keys=Object.keys(map);
      var end=Math.min(pos+192,keys.length);
      for(;pos<end;pos++){
        var h=keys[pos],r=map[h];if(!r||typeof r!=='object'||typeof r.card!=='string')continue;
        var season=whole(r.season),episode=whole(r.episode);
        if((r.season!=null||r.episode!=null)&&(!season||!episode))continue;
        var prev=index.byCard[r.card],updated=Number(r.updated)||0;
        if(!prev||updated>prev.updated)index.byCard[r.card]={hash:h,updated:updated,ambiguous:false};
        else if(updated===prev.updated&&h!==prev.hash)prev.ambiguous=true;
      }
      if(pos<keys.length){indexTimer=win.setTimeout(chunk,16);return;}
      keys=null;index.ready=true;
      // Linked history from CUB or torrents can be absent in online_watched_last.
      // Refresh only the visible row, after a single index for the profile.
      historyEpoch++;if(painted&&host.contains(painted))nearbyProgress(painted);
    }
    indexTimer=win.setTimeout(chunk,16);return index;
  }
  function progressFor(c,index,exactEpisode) {
    if(!index||!c||!c.id)return null;
    var type=kind(c),u=index.u,tl=index.tl,map=index.map;
    if(type!=='movie'&&type!=='tv')return null;
    var name=type==='tv' ? str(c.original_name)||str(c.original_title) : str(c.original_title);
    if(!name)return null;
    if(L.Favorite&&L.Favorite.check){var marks=L.Favorite.check(c);if(marks&&(marks.viewed||marks.thrown))return null;}
    var isSeries=type==='tv',meta=tl.link(c,isSeries?1:undefined,isSeries?1:undefined);
    if(!meta||!meta.card)return null;
    var season=0,ep=0,road=null,linked=index.byCard[meta.card];
    if(isSeries&&exactEpisode){season=whole(exactEpisode.season_number||exactEpisode.season);ep=whole(exactEpisode.episode_number||exactEpisode.episode);}
    if(!season&&!ep&&index.ready&&linked){
      if(linked.ambiguous)return null;
      road=map[linked.hash];
      if(!road||road.card!==meta.card)return null;
      if(isSeries){season=whole(road.season);ep=whole(road.episode);if(!season||!ep)return null;}
      else if(road.season!=null||road.episode!=null)return null;
    }
    if(!road){
      if(isSeries){
        if(!season||!ep){
          season=whole(c.season_number||c.season);ep=whole(c.episode_number||c.episode);
          if(!season||!ep){var last=index.st.get('online_watched_last',{})||{},r=last[u.hash(name)]||c.original_title&&last[u.hash(c.original_title)];season=whole(r&&r.season);ep=whole(r&&r.episode);}
        }
        if(!season||!ep)return null;
        var prefix=String(season)+(season>10?':':'')+ep;
        road=map[u.hash(prefix+name)]||c.original_title&&map[u.hash(prefix+c.original_title)];
        if(!road){var native=tl.view&&tl.view(u.hash(prefix+name),tl.link(c,season,ep));if(native&&native.card===meta.card&&Number(native.season)===season&&Number(native.episode)===ep)road=native;}
      }else road=map[u.hash(name)];
      if(road&&road.card&&(road.card!==meta.card||isSeries&&(Number(road.season)!==season||Number(road.episode)!==ep)))return null;
    }
    if(!road)return null;
    var pct=Number(typeof road==='number'?road:road.percent),time=Number(road.time),dur=Number(road.duration),label='';
    if(!(pct>0&&pct<100))return null;
    if(isFinite(dur)&&dur>0){if(!(time>0&&time<dur))return null;pct=100*time/dur;}
    if(isSeries)label='Сезон '+season+' · Серия '+ep;
    else if(isFinite(time)&&isFinite(dur)&&time>0&&dur>time){var left=Math.ceil((dur-time)/60),h=Math.floor(left/60),m=left%60;label='Осталось '+concat([h?h+' ч':'',m?m+' мин':''],' ');}
    return {pct:pct,label:label};
  }
  function drawProgress(item,view,result){
    if(!view)return;
    var track=view.querySelector('.tvd-home-progress'),label=view.querySelector('.tvd-home-progress-label');
    if(!result){if(track)track.parentNode.removeChild(track);if(label)label.parentNode.removeChild(label);view.classList.remove('tvd-home-has-caption');return;}
    if(!track){track=node('div','tvd-home-progress',view);track.setAttribute('aria-hidden','true');node('div','tvd-home-progress-bar',track);}
    track.firstChild.style.width=result.pct+'%';
    if(result.label){view.classList.add('tvd-home-has-caption');if(!label)label=node('span','tvd-home-progress-label',view);text(label,result.label);}
    else if(label){view.classList.remove('tvd-home-has-caption');label.parentNode.removeChild(label);}
  }
  function nearbyProgress(el) {
    var pref=L.Storage&&L.Storage.get&&L.Storage.get('appletv_agnative_duplicate_home_poster_progress',true);
    if(pref===false||pref==='off'||pref==='false')return;
    var parent=el.parentNode,items=parent&&parent.children;if(!items)return;
    var index=progressContext();if(!index)return;
    var at=Array.prototype.indexOf.call(items,el),span=Math.ceil(win.innerWidth/(win.innerHeight*.245))+1;
    for(var i=Math.max(0,at-span);i<Math.min(items.length,at+span+1);i++){
      var item=items[i],info=cardInfo(item);
      if(!info||item.__tvdProgressEpoch===historyEpoch)continue;
      item.__tvdProgressEpoch=historyEpoch;
      var view=item.classList.contains('card-episode')?item.querySelector('.full-episode__img'):item.querySelector('.card__view');
      drawProgress(item,view,progressFor(info.card,index,info.episode));
    }
  }
  function releaseProgress() {
    if(!host)return;
    var old=host.querySelectorAll('.tvd-home-progress,.tvd-home-progress-label');
    for(var i=0;i<old.length;i++){var p=old[i].parentNode;if(p){p.classList.remove('tvd-home-has-caption');p.removeChild(old[i]);}}
  }
  function historyChanged(e){
    if(!host||parked||!e||(e.target!=='timeline'&&e.target!=='favorite'))return;
    resetIndex();historyEpoch++;releaseProgress();
    if(painted&&host.contains(painted)&&!(L.Player&&L.Player.opened&&L.Player.opened()))nearbyProgress(painted);
  }
  function cardInfo(el,activity){
    if(!el||!el.classList)return null;
    if(el.card_data)return {card:el.card_data,episode:null};
    if(!el.classList.contains('card-episode'))return null;
    var line=lineOf(el,activity||ctx.active());
    if(!line||!line.items)return null;
    for(var i=0;i<line.items.length;i++){
      var item=line.items[i];if(item&&item.html===el&&item.data&&item.data.card)return {card:item.data.card,episode:item.data};
    }
    return null;
  }
  function lineOf(el,activity){
    var row=el,items=activity&&activity.activity&&activity.activity.component&&activity.activity.component.items;
    while(row&&row!==host&&(!row.classList||!row.classList.contains('items-line')))row=row.parentNode;
    if(!row||row===host||!Array.isArray(items))return null;
    for(var i=0;i<items.length;i++)if(items[i]&&items[i].html===row)return items[i];
    return null;
  }
  var posterOn=false,posterHooks=[],wideFallbacks=[];
  function copyObject(obj){var out={};for(var k in obj)if(Object.prototype.hasOwnProperty.call(obj,k))out[k]=obj[k];return out;}
  function normaliseRows(rows){
    if(!Array.isArray(rows))return rows;
    return rows.map(function(row){
      if(!row||!Array.isArray(row.results))return row;
      var changed=false,results=row.results.map(function(card){
        var style=card&&card.params&&card.params.style;
        if(!style||style.name!=='wide'||(kind(card)!=='movie'&&kind(card)!=='tv'))return card;
        changed=true;
        var c=copyObject(card);c.params=copyObject(card.params);c.params.style=copyObject(style);c.params.style.name='default';
        if(!c.poster_path&&!c.poster&&!c.img&&c.cover)c.poster=c.cover;
        return c;
      });
      if(!changed)return row;var r=copyObject(row);r.results=results;return r;
    });
  }
  function styledMain(params){return posterOn&&feedRoute(params)&&win.innerWidth>=768&&win.innerWidth>win.innerHeight;}
  function posterStyle(on){
    on=!!on;if(on===posterOn)return;posterOn=on;
    if(!on){while(posterHooks.length){var h=posterHooks.pop();if(h[0][h[1]]===h[3])h[0][h[1]]=h[2];}return;}
    function wrap(o,n,make){if(!o||typeof o[n]!=='function')return;var old=o[n],next=make(old);o[n]=next;posterHooks.push([o,n,old,next]);}
    function receiver(params,fn){return function(rows){var args=Array.prototype.slice.call(arguments);if(styledMain(params))args[0]=normaliseRows(rows);return fn.apply(this,args);};}
    function feedReceiver(native){return function(params,done,fail){
      if(!styledMain(params)||typeof done!=='function')return native.apply(this,arguments);
      var args=Array.prototype.slice.call(arguments);args[1]=receiver(params,done);
      var more=native.apply(this,args);
      return typeof more==='function'?function(ok,no){var a=Array.prototype.slice.call(arguments);if(typeof ok==='function')a[0]=receiver(params,ok);return more.apply(this,a);}:more;
    };}
    wrap(L.Api,'main',feedReceiver);wrap(L.Api,'category',feedReceiver);
    wrap(L.ContentRows,'attach',function(native){return function(params,callback){
      if(!styledMain(params)||typeof callback!=='function')return native.apply(this,arguments);
      var a=Array.prototype.slice.call(arguments);a[1]=receiver(params,callback);return native.apply(this,a);
    };});
  }
  function fitExistingLine(line){
    if(!line||!line.items)return;
    // Hot-enable/resize may encounter already-created native wide cards.
    // Replace only their actual image with the source's named portrait and
    // CSS hides their own promo. No clone, no new view or click handler.
    for(var i=0;i<line.items.length;i++){
      var item=line.items[i],el=item&&item.html,c=item&&item.data;
      if(!el||!el.classList.contains('card--wide')||!c||!c.poster_path||(kind(c)!=='movie'&&kind(c)!=='tv'))continue;
      var image=el.querySelector('.card__img'),url=mediaUrl(c.poster_path,'w300');
      if(!image||!url||!image.getAttribute('src')||image.getAttribute('src')===url)continue;
      if(!item.__tvdPortrait){item.__tvdPortrait=true;wideFallbacks.push({item:item,image:image,old:image.getAttribute('src'),url:url});}
      image.src=url;
    }
  }
  function clearWideFallbacks(){while(wideFallbacks.length){var w=wideFallbacks.pop();delete w.item.__tvdPortrait;if(w.image.getAttribute('src')===w.url)w.image.setAttribute('src',w.old);}}
  function prepareVisible(el, activity) {
    var row=el.parentNode, items=activity.activity && activity.activity.component && activity.activity.component.items;
    while(row && row!==host && !row.classList.contains('items-line'))row=row.parentNode;
    if(!row || row===host || row===preparedRow || preparing || !Array.isArray(items))return;
    preparedRow=row;
    var need=Math.ceil(win.innerWidth*.98/(win.innerHeight*(el.classList.contains('card-episode') ? .543 : .245)));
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
    if(!c || !a || !feedRoute(a) || !a.activity || parked || !host || !rail || !rail.contains(el) ||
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
    if(mouseDrag&&mouseDrag.active||selectingDrag)return;
    var el = e.target;
    while (el && el !== host && !el.card_data && !(el.classList&&el.classList.contains('card-episode'))) el=el.parentNode;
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
    // The top button is app reload, not Activity.replace/refresh; no storage or cache reset.
    if(action==='reload'){win.location.reload();return;}
    if(nativeButton && L.Utils && L.Utils.trigger) L.Utils.trigger(nativeButton,'hover:enter');
    else if(nativeButton && ctx.$) ctx.$(nativeButton).trigger('hover:enter');
  }
  function mountDock(head){
    if(!head)return;
    var group=head.querySelector('.head__actions');
    if(!group || group===dockHost)return;
    clearDock();
    // Use the native action group itself as the common surface. Its buttons
    // retain their actual handlers, unread badges, guest/child checks and
    // identities, including any late native desktop exit. No polling.
    dockHost=group;
    clockHost=head.querySelector('.head__time');
    if(dockHost){
      dockHost.classList.add('tvd-head-dock');dockHost.classList.add(ctx.material || 'tvd-material');
      if(clockHost && clockHost.parentNode!==dockHost){
        clockParent=clockHost.parentNode;clockNext=clockHost.nextSibling;dockHost.appendChild(clockHost);
        dockProfile=dockHost.querySelector('.open--profile');
        if(dockProfile && dockProfile.parentNode===dockHost){
          profileNext=dockProfile.nextSibling;if(profileNext===clockHost)profileNext=null;dockHost.insertBefore(dockProfile,clockHost);
        }
      }
    }
  }
  function catalogDock(activity){
    if(!activity || win.innerWidth<768 || win.innerWidth<=win.innerHeight ||
       !/^(?:category|category_full|favorite|collection|collections|releases|timetable)$/.test(activity.component)){clearDock();return;}
    // Only decorate the stock group on other catalog pages. Never replace
    // their back/search/settings controls, title, controller or menu.
    mountDock(doc.querySelector('.head__body'));
  }
  function currentTab(activity){
    if(activity.component==='main')return 'main';
    if(activity.component==='category'){if(String(activity.genres)==='16')return 'cartoon';if(activity.url==='movie'||activity.url==='tv')return activity.url;}
    return '';
  }
  function markTab(activity){var tabs=nav.querySelectorAll('.tvd-home-tab'),key=currentTab(activity);for(var i=0;i<tabs.length;i++){if(tabs[i].getAttribute('data-tvd-action')===key)tabs[i].setAttribute('aria-current','page');else tabs[i].removeAttribute('aria-current');}}
  function header(activity) {
    if (!activity || (!feedRoute(activity) && !catalogRoute(activity) && activity.component!=='full' && activity.component!=='torrents') || win.innerWidth<768 || win.innerWidth<=win.innerHeight){clearHeader();return;}
    var head=doc.querySelector('.head__body');
    if(!head) return;
    if(nav && head.contains(nav)){markTab(activity);return;}
    nav=node('div','tvd-home-nav '+(ctx.material || 'tvd-material'));nav.setAttribute('role','navigation');
    var tabs=[['tv','Сериалы'],['cartoon','Мультфильмы'],['movie','Фильмы'],['main','Главная']];
    for(var i=0;i<tabs.length;i++){
      var el=node('div','selector tvd-home-tab',nav);el.setAttribute('data-tvd-action',tabs[i][0]);
      el.setAttribute('role','button');el.tabIndex=0;text(el,tabs[i][1]);if(i===3)homeTab=el;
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
    markTab(activity);headerHost=head;head.classList.add('tvd-home-head');
    nav.addEventListener('hover:enter',navAction,true);
    head.insertBefore(nav,head.querySelector('.head__actions'));
    // Lampa owns pointer -> hover:enter translation for .selector peers in head.
    mountDock(head);
  }
  function install(root, scroll) {
    host=root;rail=scroll;historyEpoch++;host.classList.add('tvd-home-stage');rail.classList.add('tvd-home-shelf');
    scene=node('div','tvd-home-scene');scene.setAttribute('aria-hidden','true');
    backdrop=node('img','tvd-home-backdrop',scene);backdrop.alt='';backdrop.hidden=true;

    var body=node('section','tvd-home-info',scene),title=node('div','tvd-home-title',body);
    logo=node('img','tvd-home-logo',title);logo.alt='';logo.hidden=true;words=node('span','tvd-home-title-text',title);words.hidden=true;

    date=node('div','tvd-home-date',body);scores=node('div','tvd-home-ratings',body);
    var ratingNames=['TMDB','IMDb','КП'];
    for(var i=0;i<ratingNames.length;i++){
      var chip=node('span','tvd-home-rate',scores);node('b','tvd-home-number',chip);
      var small=node('small','tvd-home-source',chip);
      if(typeof createTVOSRatingMark==='function')small.appendChild(createTVOSRatingMark(doc,ratingNames[i]));
      else{small.classList.add('tvd-home-source-plain');text(small,ratingNames[i]);}
    }
    overview=node('div','tvd-home-overview',body);facts=node('div','tvd-home-facts',body);
    host.insertBefore(scene,rail);
    sizeScene();
    attachImages();bindHome();
  }
  function attachImages(){
    if(!logo || !backdrop)return;
    backdrop.onload=function(){if(!parked && this.getAttribute('src')===this.getAttribute('data-tvd-url'))this.hidden=false;};
    backdrop.onerror=function(){if(!parked)this.hidden=true;};
    if(backdrop.getAttribute('src') && backdrop.complete)backdrop.hidden=!backdrop.naturalWidth;

  }
  function detachImages(){
    clearLogoWait();logoOwner=null;if(logo)logo.onload=logo.onerror=null;
    if(backdrop)backdrop.onload=backdrop.onerror=null;
  }
  function bindHome(){
    if(subscriptionsActive)return;
    subscriptionsActive=true;
    if(L.Storage && L.Storage.listener && L.Storage.listener.follow && L.Storage.listener.remove)L.Storage.listener.follow('change',settingsChange);
    rail.addEventListener('mousedown',mouseStart,true);rail.addEventListener('mouseenter',dragHover,true);rail.addEventListener('mouseleave',dragHover,true);
    rail.addEventListener('dragstart',dragNative,true);rail.addEventListener('selectstart',dragNative,true);rail.addEventListener('hover:long',dragLong,true);
    rail.addEventListener('touchstart',touchStart,false);rail.addEventListener('touchend',touchEnd,false);
    rail.addEventListener('touchcancel',touchCancel,false);rail.addEventListener('scroll',scrollSettled,true);
    for(var i=0;i<observed.length;i++)host.addEventListener(observed[i],focus,true);
    if(L.Listener&&L.Listener.follow&&L.Listener.remove)L.Listener.follow('state:changed',historyChanged);
  }
  function unbindHome(){
    if(!subscriptionsActive)return;
    subscriptionsActive=false;
    if(L.Storage && L.Storage.listener && L.Storage.listener.remove)L.Storage.listener.remove('change',settingsChange);
    if(host)for(var i=0;i<observed.length;i++)host.removeEventListener(observed[i],focus,true);
    if(L.Listener&&L.Listener.remove)L.Listener.remove('state:changed',historyChanged);
    if(rail){
      rail.removeEventListener('mousedown',mouseStart,true);rail.removeEventListener('mouseenter',dragHover,true);rail.removeEventListener('mouseleave',dragHover,true);
      rail.removeEventListener('dragstart',dragNative,true);rail.removeEventListener('selectstart',dragNative,true);rail.removeEventListener('hover:long',dragLong,true);
      rail.removeEventListener('touchstart',touchStart,false);rail.removeEventListener('touchend',touchEnd,false);
      rail.removeEventListener('touchcancel',touchCancel,false);rail.removeEventListener('scroll',scrollSettled,true);
    }
  }
  // Mouse dragging uses the row's own finite native Scroll. No duplicate
  // catalogue, no extra page fetching and no updates to off-screen rows.
  var mouseDrag=null,dragClickTimer=null,dragClickOwner=null,selectingDrag=false;
  function dragCard(el){
    while(el && el!==rail){
      if(el.classList&&(el.classList.contains('card')||el.classList.contains('card-episode')||el.classList.contains('card-more')))return el;
      el=el.parentNode;
    }
    return null;
  }
  function dragNative(e){if(mouseDrag&&mouseDrag.row.contains(e.target))e.preventDefault();}
  function dragLong(e){if(mouseDrag&&mouseDrag.active&&mouseDrag.row.contains(e.target)){e.stopPropagation();e.preventDefault();}}
  function mouseStart(e){
    clearDragClick();if(mouseDrag)cancelMouse();
    if(parked||!rail||e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
    var el=dragCard(e.target),active=ctx.active(),line=el&&lineOf(el,active);
    var sc=line&&line.scroll,inner=sc&&typeof sc.render==='function'&&sc.render(true);
    if(!line||!line.html||!inner||!line.html.contains(inner)||!rail.contains(inner)||
       !sc||typeof sc.shift!=='function'||typeof sc.vieport!=='function')return;
    var slot=rail.getBoundingClientRect(),rowBox=line.html.getBoundingClientRect();
    if(Math.min(slot.bottom,rowBox.bottom)-Math.max(slot.top,rowBox.top)<Math.min(slot.height,rowBox.height)*.7)return;
    mouseDrag={line:line,row:line.html,inner:inner,track:inner.querySelector('.scroll__body'),scroll:sc,page:active,x:e.clientX,y:e.clientY,last:e.clientX,latest:e.clientX,active:false,ticket:null,reveal:0};
    win.addEventListener('mousemove',mouseMove,true);win.addEventListener('mouseup',mouseEnd,true);
    win.addEventListener('blur',mouseAbort,true);win.addEventListener('keydown',mouseAbort,true);
  }
  function pressMoved(e){
    var g=mouseDrag;if(!g || g.page!==ctx.active()||parked||typeof e.clientX!=='number'||typeof e.clientY!=='number')return false;
    g.latest=e.clientX;
    if(!g.active){
      var dx=Math.abs(g.latest-g.x),dy=Math.abs(e.clientY-g.y);
      if(dy>10&&dy>dx){cancelMouse();return false;}
      if(dx<8||dx<dy*1.15)return false;
      g.active=true;g.row.classList.add('tvd-mouse-drag');
      win.clearTimeout(settle);if(selected)selected.ready=false;
    }
    return true;
  }
  function scheduleDrag(g){
    if(g.ticket!==null)return;
    var raf=win.requestAnimationFrame||function(fn){return win.setTimeout(fn,16);};
    g.ticket=raf.call(win,function(){g.ticket=null;if(mouseDrag===g&&g.active)dragFrame(g);});
  }
  function mouseMove(e){
    if(!mouseDrag)return;
    if(typeof e.buttons==='number'&&!(e.buttons&1)){mouseEnd(e);return;}
    if(pressMoved(e)){e.preventDefault();scheduleDrag(mouseDrag);}
  }
  function dragHover(e){
    if(!mouseDrag||!mouseDrag.row.contains(e.target))return;
    // mouseenter is delivered before mousemove on a crossed card.
    if(pressMoved(e)){e.stopPropagation();scheduleDrag(mouseDrag);}
  }
  function dragFrame(g){
    if(!g||!host||parked||g.page!==ctx.active()||!rail.contains(g.inner))return;
    var delta=g.last-g.latest;if(Math.abs(delta)<.5)return;
    var view=g.scroll.vieport(),position=Math.abs(view.position||0),line=g.line;
    // Reveal more of *this* native page only as its existing track approaches
    // the edge. The native line still owns the More item and all card events.
    if(delta>0&&line.items&&line.data&&Array.isArray(line.data.results)&&
       typeof line.emit==='function'&&whole(line.view)&&line.items.length<line.data.results.length&&
       position+delta+view.content*1.15>=Math.max(view.body,g.track&&g.track.scrollWidth||0)){
      var previous=line.view;
      try{line.view=Math.max(previous,Math.min(line.data.results.length,line.items.length+Math.max(3,previous))-1);line.emit('scroll',position);}
      finally{line.view=previous;}
    }
    g.last=g.latest;g.scroll.shift(delta);
    g.reveal+=Math.abs(delta);
    if(g.reveal>=48){g.reveal=0;if(L.Layer&&typeof L.Layer.visible==='function')L.Layer.visible(g.inner);}
  }
  function clearDragClick(){
    win.clearTimeout(dragClickTimer);dragClickTimer=null;dragClickOwner=null;
    win.removeEventListener('click',swallowDragClick,true);win.removeEventListener('mousedown',clearDragClick,true);
  }
  function swallowDragClick(e){
    var scope=dragClickOwner,t=e.target,inside=scope&&t&&(scope.contains(t)||(t.contains&&t.contains(scope)));
    clearDragClick();if(inside){e.preventDefault();e.stopImmediatePropagation();}
  }
  function suppressDragClick(g){
    clearDragClick();dragClickOwner=g.row;win.addEventListener('click',swallowDragClick,true);win.addEventListener('mousedown',clearDragClick,true);
    dragClickTimer=win.setTimeout(clearDragClick,350);
  }
  function cancelMouse(){
    var g=mouseDrag;mouseDrag=null;
    if(!g)return;
    if(g.ticket!==null){var cancel=win.cancelAnimationFrame||win.clearTimeout;cancel.call(win,g.ticket);g.ticket=null;}
    g.row.classList.remove('tvd-mouse-drag');
    win.removeEventListener('mousemove',mouseMove,true);win.removeEventListener('mouseup',mouseEnd,true);
    win.removeEventListener('blur',mouseAbort,true);win.removeEventListener('keydown',mouseAbort,true);
  }
  function visibleDragCard(g){
    var box=g.inner.getBoundingClientRect(),cards=g.row.querySelectorAll('.card,.card-episode'),best=null;
    for(var i=0;i<cards.length;i++){
      var el=cards[i],b=el.getBoundingClientRect();
      if(!b.width||!cardInfo(el)||Math.min(box.right,b.right)-Math.max(box.left,b.left)<b.width*.55)continue;
      best=el;break;
    }
    return best;
  }
  function finishDrag(g){
    if(!host||parked||g.page!==ctx.active()||!rail.contains(g.inner))return;
    if(L.Layer&&typeof L.Layer.visible==='function')L.Layer.visible(g.inner);
    var target=visibleDragCard(g),controller=L.Controller,old=g.scroll.update;
    if(!target||!controller||typeof controller.focus!=='function')return;
    // The chosen visible poster must also be the native line's keyboard
    // target. Suppress only that row's synchronous recentring during the
    // normal focus sequence; never overwrite Navigator or scroll internals.
    var hold=function(){};
    if(typeof old==='function')g.scroll.update=hold;
    try{
      selectingDrag=true;
      if(L.Utils&&typeof L.Utils.trigger==='function')L.Utils.trigger(target,'hover:touch');
      if(controller.own&&!controller.own(g.line)&&g.line.toggle)g.line.toggle();
      var focused=rail.querySelectorAll('.card.focus,.card-episode.focus,.card-more.focus');
      for(var i=0;i<focused.length;i++)if(focused[i]!==target)focused[i].classList.remove('focus');
      selectingDrag=false;painted=null;controller.focus(target);
      if(win.Navigator&&typeof win.Navigator.focused==='function')win.Navigator.focused(target);
      target.classList.add('focus');
      if(painted!==target)pick(target);
    }finally{selectingDrag=false;if(g.scroll.update===hold)g.scroll.update=old;}
  }
  function mouseEnd(e){
    var g=mouseDrag;if(!g)return;
    if(g.active&&e&&typeof e.clientX==='number')g.latest=e.clientX;
    if(g.active)dragFrame(g);
    cancelMouse();
    if(g.active){suppressDragClick(g);finishDrag(g);}
  }
  function mouseAbort(){
    var g=mouseDrag;if(!g)return;
    cancelMouse();if(g.active){suppressDragClick(g);finishDrag(g);}
  }
  // Lampa does not focus a new card after momentum scrolling on touch devices.
  // Read just the card at the first visible slot when the gesture has settled.
  // Do not suppress a gesture, synthesize a click or scroll/focus the user back.
  function touchStart(ev) {
    var p=ev.touches&&ev.touches[0];win.clearTimeout(touchFrame);settlingTouch=false;
    finger=p&&ev.touches.length===1 ? [p.clientX,p.clientY] : null;
  }
  function settingsChange(e){
    if(e&&e.name==='online_watched_last'){historyChanged({target:'timeline'});return;}
    if(e&&e.name==='account')historyChanged({target:'timeline'});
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
      while(el && el!==rail && !el.card_data && !(el.classList&&el.classList.contains('card-episode')))el=el.parentNode;
      if(el && cardInfo(el) && rail.contains(el))pick(el);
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
  function clearDock(){
    if(dockHost){
      if(dockProfile && dockProfile.parentNode===dockHost)
        dockHost.insertBefore(dockProfile,profileNext && profileNext.parentNode===dockHost ? profileNext : null);
      dockProfile=profileNext=null;
      dockHost.classList.remove('tvd-head-dock');dockHost.classList.remove(ctx.material || 'tvd-material');
      if(clockHost && clockParent && clockHost.parentNode===dockHost)
        clockParent.insertBefore(clockHost,clockNext && clockNext.parentNode===clockParent ? clockNext : null);
    }
    dockHost=clockHost=clockParent=clockNext=null;
  }
  function clearHeader() {
    clearDock();
    if(headerHost)headerHost.classList.remove('tvd-home-head');headerHost=null;
    if(nav){nav.removeEventListener('hover:enter',navAction,true);if(nav.parentNode)nav.parentNode.removeChild(nav);}
    nav=homeTab=null;
  }
  function cancelWork(){
    if(ctx.ratings)ctx.ratings.cancel('home');
    cancelFocusCall();guardedSurface=false;
    win.clearTimeout(settle);win.clearTimeout(guard);clearLogoWait();
    pending=null;selected=null;lastPick=0;touchCancel();cancelMouse();clearDragClick();resetIndex();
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
    releaseProgress();clearWideFallbacks();preparedRow=null;
    if(preserveHeader===true){memo=Object.create(null);count=0;}else clearHeader();
    shownSensitive=false;scene=host=rail=backdrop=logo=words=date=scores=overview=facts=null;
  }
  function alignNativeRow(row){
    var target=row && row.html || row;
    if(!rail || !target || !target.classList || !target.classList.contains('items-line') ||
       !rail.contains(target) || !rail.Scroll || typeof rail.Scroll.immediate!=='function')return;
    // Once restored, row height is different from the temporary native
    // geometry used while the same slide was detached. Re-anchor the actual
    // native selected row after the CSS is installed, not the cached pixel
    // distance calculated for its old height. Keep the inner scroll/focus.
    var box=rail.querySelector('.scroll__body');
    // Visual geometry can still be animating from the archived position;
    // compare the native target offset with the row's stable body-relative
    // coordinate, so even a visually aligned in-flight frame is repaired.
    var expected=box&&target.getBoundingClientRect().top-box.getBoundingClientRect().top;
    var nativePosition=typeof rail.Scroll.position==='function'&&rail.Scroll.position();
    if(typeof expected==='number'&&typeof nativePosition==='number'&&Math.abs(expected+nativePosition)>1){
      rail.Scroll.immediate(target,false);
      if(L.Layer && typeof L.Layer.visible==='function')L.Layer.visible(rail);
    }
  }
  function update(activity,root,reason,e) {
    if(!activity || !feedRoute(activity) || !root || win.innerWidth<768 || win.innerWidth<=win.innerHeight){if(host||nav)destroy();return;}
    var outer=root.querySelector('.scroll.scroll--over') || root.querySelector('.scroll:not(.scroll--horizontal)');
    var match=outer && outer.querySelector('.items-line .card,.items-line .card-episode');
    if(!outer||!match) return; // Empty, loading and third-party layouts stay native.
    var returnCard=null,restoreRow=false;
    if(host!==outer.parentNode || rail!==outer){destroy();install(outer.parentNode,outer);restoreRow=true;}
    else if(parked){returnCard=painted && outer.contains(painted) ? painted : null;resume();restoreRow=true;}
    if(reason==='resize'){cancelMouse();sizeScene();}
    if(mouseDrag&&mouseDrag.active)return;
    header(activity);
    var ctrl=L.Controller&&L.Controller.enabled&&L.Controller.enabled(),link=ctrl&&ctrl.controller&&ctrl.controller.link;
    var row=link&&link.html&&outer.contains(link.html)?link:null, candidate=null;
    var main=activity.activity&&activity.activity.component;
    if(!row&&main&&main.items&&main.items[main.active]&&main.items[main.active].html&&outer.contains(main.items[main.active].html))row=main.items[main.active];
    if(restoreRow||reason==='resize')alignNativeRow(row);
    if(row){
      fitExistingLine(row);
      candidate=row.html.querySelector('.card.focus,.card-episode.focus');
      if(!candidate&&row.last&&outer.contains(row.last)&&cardInfo(row.last))candidate=row.last;
      if(!candidate&&(!painted||!row.html.contains(painted)))candidate=row.html.querySelector('.card,.card-episode');
    }
    if(candidate&&cardInfo(candidate)){if(candidate!==painted)pick(candidate);else nearbyProgress(candidate);}
    else if(!painted||!host.contains(painted))pick(outer.querySelector('.card.focus,.card-episode.focus')||returnCard||match);
  }
  return {update:update,destroy:destroy,park:park,posterStyle:posterStyle,mountHeader:header,catalogDock:catalogDock,clearHeader:clearHeader};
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
    // Native mobile bottom bar overlays the activity on some tablet aspect
    // ratios; reserve only the overlap beyond our existing bottom padding.
    if (containing && doc.body.classList.contains('touch-device')) {
      var navigation = doc.querySelector('.navigation-bar');
      if (navigation && navigation.offsetWidth > win.innerWidth*.5 && navigation.offsetHeight > 0 && navigation.offsetHeight < win.innerHeight*.5) {
        var navRect = navigation.getBoundingClientRect();
        var overlap = containing.getBoundingClientRect().bottom - navRect.top;
        offset += Math.max(0,Math.ceil(overlap - win.innerHeight*.045 + 8));
      }
    }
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
  function decorateRatingMarks(s) {
    if (typeof createTVOSRatingMark !== 'function') return;
    var types=[['tmdb','TMDB'],['imdb','IMDb'],['kp','КП']];
    s.ratingMarks=[];
    for (var i=0;i<types.length;i++) {
      var type=types[i],label=s.hero.querySelector('.rate--'+type[0]+' > div + div');
      if (!label || !label.parentNode) continue;
      var mark=createTVOSRatingMark(doc,type[1],label.textContent);
      if (!mark) continue;
      label.parentNode.insertBefore(mark,label.nextSibling);
      toggle(label,'tvd-rating-label-hidden',true);
      s.ratingMarks.push({label:label,mark:mark});
    }
  }
  function clearExtraRatings(s){
    if(!s||!s.extraRatings)return;
    drop(s.extraRatings.imdb);drop(s.extraRatings.kp);
    s.extraRatings=null;
  }
  function extraRatings(s,overlay){
    if(current!==s||!s.hero||!ctx.ratings||!ctx.active()||ctx.active()!==s.activity)return;
    s.extraRatings=s.extraRatings||{};
    var list=[['imdb','IMDb','imdb_rating'],['kp','КП','kp_rating']];
    for(var i=0;i<list.length;i++){
      var d=list[i], key=d[0], saved=s.extraRatings[key], host=s.hero.querySelector('.rate--'+key);
      var val=!ctx.ratings.value(s.movie[d[2]])&&overlay&&overlay[key];
      // The native chips and their data remain untouched, including hidden
      // placeholders. Insert/remove only our locally labelled missing rating.
      if(!val||!host||!host.parentNode||!host.classList.contains('hide')){
        if(saved)drop(saved);delete s.extraRatings[key];continue;
      }
      if(!saved){
        saved=element('div','full-start__rate tvd-enriched-rate');
        var n=element('div','tvd-enriched-number',val);saved.appendChild(n);
        saved.appendChild(createTVOSRatingMark(doc,d[1]));
        host.parentNode.insertBefore(saved,host.nextSibling);s.extraRatings[key]=saved;
      }else if(saved.firstChild.textContent!==val)saved.firstChild.textContent=val;
    }
    tinyState(s);
  }
  function hydrateRatings(s,e){
    if(!ctx.ratings)return;
    var data=s.movie, activity=s.activity, src=data.source||activity.source,
        identity=ctx.ratings.describe(data,src,activity.method);
    s.ratingIdentity=identity;
    // Only actual native full completion from the CUB provider may seed.
    if(identity && src==='cub' && activity.source==='cub' && e && e.type==='complite' && e.data && e.data.movie===data)
      ctx.ratings.observe(identity,data,'cub');
    var own={imdb:data.imdb_rating,kp:data.kp_rating};
    var overlay=ctx.ratings.want('detail',identity,own,function(v){extraRatings(s,v);},false);
    extraRatings(s,overlay);
  }
  function restoreRatingMarks(s) {
    if (!s.ratingMarks) return;
    for (var i=0;i<s.ratingMarks.length;i++) {
      var pair=s.ratingMarks[i];
      var img=pair.mark.querySelector('img');if(img) img.onerror=null;
      drop(pair.mark);toggle(pair.label,'tvd-rating-label-hidden',false);
    }
    s.ratingMarks=null;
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
  function actionAvailable(n, play) {
    return n && n !== play && n.classList.contains('selector') && !n.classList.contains('hide') &&
      !n.classList.contains('tvd-source-replaced') && !n.classList.contains('tvd-suppressed-action') && !n.hidden && n.style.display !== 'none';
  }
  function firstAction(s, play, preferred) {
    if (actionAvailable(preferred,play) && preferred.parentNode === s.bar) return preferred;
    for (var i = 0; i < s.bar.children.length; i++) {
      var action = s.bar.children[i];
      if (actionAvailable(action,play)) return action;
    }
    return null;
  }
  function releaseReaction(s) {
    if (!s.reaction) return;
    toggle(s.reaction,'tvd-suppressed-action',false);
    if (s.reactionSelector) toggle(s.reaction,'selector',true);
    s.reaction = null; s.reactionSelector = false;
  }
  function hideReaction(s) {
    var reaction = s.bar.querySelector('.button--reaction');
    if (s.reaction && s.reaction !== reaction) releaseReaction(s);
    if (!reaction) return;
    if (!s.reaction) { s.reaction = reaction; s.reactionSelector = reaction.classList.contains('selector'); }
    if (reaction.classList.contains('selector')) s.reactionSelector = true;
    toggle(reaction,'tvd-suppressed-action',true);toggle(reaction,'selector',false);
    var alternative = firstAction(s,reaction,null);
    if (s.item && s.item.last === reaction) s.item.last = alternative;
    if (reaction.classList.contains('focus')) toggle(reaction,'focus',false);
  }
  function releaseWatch(s) {
    if (!s.watch) return;
    toggle(s.watch,'tvd-source-replaced',false);
    if (s.watchSelector) toggle(s.watch,'selector',true);
    s.watch = null; s.watchSelector = false; s.watchMenu = false;
  }
  function restoreExternalWatch(s) {
    var play=s.externalWatch;
    if (!play) return;
    toggle(play,'tvd-source-fallback',false);toggle(s.bar,'tvd-empty-capsule',false);
    var before=s.externalNext;
    s.bar.insertBefore(play,before && before.parentNode === s.bar ? before : s.bar.firstChild);
    s.externalWatch=null;s.externalNext=null;
  }
  function externalWatch(s,play,alternative) {
    releaseWatch(s);
    // If a third-party plugin has actually removed the native ellipsis,
    // the same native element remains available outside our action capsule.
    // No clone, no new control, no source loss and no empty glass surface.
    if (s.externalWatch !== play) {
      restoreExternalWatch(s);s.externalWatch=play;s.externalNext=play.nextSibling;
      s.right.appendChild(play);toggle(play,'tvd-source-fallback',true);
    }
    toggle(s.bar,'tvd-empty-capsule',!alternative);
    if (s.item && (!s.item.last || !s.hero.contains(s.item.last))) s.item.last=alternative || play;
  }
  function removeShortcut(s,id,fallback) {
    var button = s.shortcuts[id];
    if (!button) return;
    if (s.item && s.item.last === button) s.item.last = fallback;
    $(button).off('.tvd');drop(button);delete s.shortcuts[id];
  }
  function refreshSources(s) {
    hideReaction(s);
    var bar = s.bar, play = bar.querySelector('.button--play') || s.externalWatch, list = s.hero.querySelector('.buttons--container');
    if (!play || !list || (win.lampa_settings && win.lampa_settings.read_only) || play.classList.contains('button--kinopoisk')) {
      restoreExternalWatch(s);releaseWatch(s);
      removeShortcut(s,'torrent',play);removeShortcut(s,'trailer',play);
      return;
    }
    var count = 0, direct = 0, first = null;
    var priority = bar.querySelector('.button--priority');
    var keep = {}, preferred = L.Storage && L.Storage.get ? L.Storage.get('full_btn_priority','') : '';
    for (var i = 0; i < list.children.length; i++) {
      var real = list.children[i];
      if (!real.classList.contains('full-start__button') || real.classList.contains('hide') || real.classList.contains('shots-view-button')) continue;
      count++;
      var id = real.classList.contains('view--torrent') ? 'torrent' : real.classList.contains('view--trailer') ? 'trailer' : '';
      if (!id || keep[id]) continue;
      direct++; keep[id] = true;
      // If the user pinned this source, use the native priority button (including its long-press action).
      if (preferred && priority && L.Utils && L.Utils.hash &&
        String(L.Utils.hash($(real).clone().removeClass('focus').prop('outerHTML'))) === String(preferred)) {
        removeShortcut(s,id,priority);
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
        bar.insertBefore(button,next.parentNode === bar ? next.nextSibling : bar.firstChild); s.shortcuts[id] = button;
      }
      button.tvdSource = real;
      if (!first) first = button;
    }
    if (!keep.torrent) removeShortcut(s,'torrent',first || play);
    if (!keep.trailer) removeShortcut(s,'trailer',first || play);
    // The native Watch aggregates any third-party source and Android's add-source
    // action. Offer that same native command via the existing ellipsis menu if
    // needed; never create another button or drop a source from its native list.
    var android = L.Platform && L.Platform.is && L.Platform.is('android') && win.lampa_settings && win.lampa_settings.plugins_use;
    var needsMenu = count > direct || (!!count && android);
    var options = bar.querySelector('.button--options');
    var alternative = firstAction(s,play,first);
    var hidden = play.classList.contains('hide') || !!alternative && (!needsMenu || s.menuSupported && actionAvailable(options,play));
    if (s.watch && s.watch !== play) releaseWatch(s);
    if (!hidden) { externalWatch(s,play,alternative);return; }
    restoreExternalWatch(s);toggle(bar,'tvd-empty-capsule',!alternative);
    if (!s.watch) { s.watch = play;s.watchSelector = play.classList.contains('selector'); }
    s.watchMenu = !!needsMenu;
    if (play.classList.contains('selector')) s.watchSelector = true;
    var hadFocus = play.classList.contains('focus');
    toggle(play,'tvd-source-replaced',true);toggle(play,'selector',false);
    if (s.item && (s.item.last === play || !s.item.last || !s.hero.contains(s.item.last))) s.item.last = alternative || (s.more && !s.more.classList.contains('hide') ? s.more : null);
    if (hadFocus && s.item && alternative) {
      toggle(play,'focus',false);
      // Normal native toggle reconstructs its collection right after groupButtons.
      // A late standalone groupButtons can also arrive from a source plug-in.
      var ctrl = L.Controller && L.Controller.enabled && L.Controller.enabled();
      if (ctrl && ctrl.controller && ctrl.controller.link === s.item && L.Controller.collectionSet && L.Controller.collectionFocus) {
        L.Controller.collectionSet(s.item.html);L.Controller.collectionFocus(alternative,s.item.html);
      }
    }
  }
  // Hide only the explicitly named native Full sections. Their descriptors,
  // loaded item instances, callbacks and movie metadata stay in native Lampa.
  function hiddenSection(name) { return name === 'description' || name === 'discuss' || name === 'metadata_chart' || name === 'metadata_tags'; }
  function rowName(row) { return Array.isArray(row) ? row[0] : row; }
  function rowNode(item) { return item && item.render && item.render(true); }
  function markSection(s,item,name) {
    if (!s.rowsModule || !hiddenSection(name)) return;
    var node = rowNode(item);
    if (!node || !node.classList || node.classList.contains('tvd-suppressed-row')) return;
    toggle(node,'tvd-suppressed-row',true);s.hiddenRows.push(node);
  }
  function rowSuppressed(item) {
    var node = rowNode(item);
    return !!(node && node.classList && node.classList.contains('tvd-suppressed-row'));
  }
  function moveRows(s,direction) {
    var full = s.full, original = Math.max(0,Number(full.active)||0), i = original+direction;
    var builds = 0;
    while (true) {
      while (i >= 0 && i < full.items.length && rowSuppressed(full.items[i])) i += direction;
      if (i < 0) { full.active=0; L.Controller.toggle('head');return; }
      if (i < full.items.length) { full.active=i; full.items[i].toggle();return; }
      // On TV the native Full lazily builds a few rows. If the last
      // materialized row was hidden, ask its original scroll handler for
      // the next bounded native portion; never remove a row from items/rows.
      if (direction > 0 && builds < 3 && full.rows && full.items.length < full.rows.length && full.emit) {
        var before = full.items.length;
        full.active = Math.max(original,before-1);builds++;
        try { full.emit('scroll',original > 0 ? 1 : 0); }
        finally { full.active=original; }
        if (full.items.length > before) continue;
      }
      full.active=original;
      if (full.items[original] && !rowSuppressed(full.items[original])) full.items[original].toggle();
      return;
    }
  }
  function attachSections(s,full) {
    if (!full || !full.use || !full.unuse || !Array.isArray(full.items) || !Array.isArray(full.rows)) return;
    // Do not steal a third-party controller's existing only-event handler.
    var modules = full.components || [];
    for (var k = 0; k < modules.length; k++) if (modules[k].onlyDown || modules[k].onlyUp) return;
    s.full=full;s.hiddenRows=[];
    s.rowsModule={onlyDown:function(){moveRows(s,1);},onlyUp:function(){moveRows(s,-1);}};
    full.use(s.rowsModule);
    for (var i = 0; i < full.items.length; i++) markSection(s,full.items[i],rowName(full.rows[i]));
  }
  function restoreSections(s) {
    if (s.full && s.rowsModule) s.full.unuse(s.rowsModule);
    if (s.hiddenRows) for (var i = 0; i < s.hiddenRows.length; i++) toggle(s.hiddenRows[i],'tvd-suppressed-row',false);
    s.full=null;s.rowsModule=null;s.hiddenRows=null;
  }
  function nativeSourcesMenu(s,e) {
    if (olderOrGone(s) || !s.watchMenu || !s.watch || !e || e.type !== 'options' || e.link !== s.item ||
      !Array.isArray(e.options) || ctx.active() !== s.activity) return;
    for (var i = 0; i < e.options.length; i++) if (e.options[i] && e.options[i].tvdSources) return;
    e.options.push({tvdSources:true,title:locale() === 'ru' ? 'Источники' : 'Sources',onSelect:function () {
      if (olderOrGone(s) || ctx.active() !== s.activity) return;
      L.Controller.toggle('content');
      if (current === s && s.watchMenu && s.watch) $(s.watch).trigger('hover:enter');
    }});
  }
  function useItem(s,item) {
    if (!item || s.item === item || !item.use || !item.unuse) return;
    if (s.item && s.module) s.item.unuse(s.module);
    s.item = item;
    s.module = {onGroupButtons:function () { if (current === s) refreshSources(s); },
      onDestroy:function () { if (current === s) destroy(); }};
    item.use(s.module);refreshSources(s);
  }
  // Lampa keeps the old activity in the DOM while it fades out. This marker
  // belongs to the existing native slide, not a second render. CSS masks
  // the outgoing slide only once it is inactive; the active loader and
  // permission/error screens are never hidden.
  function slideOf(n) {
    while (n && n !== doc.body) {
      if (n.classList && n.classList.contains('activity')) return n;
      n=n.parentElement;
    }
    return null;
  }
  function destroy() {
    if(ctx.ratings)ctx.ratings.cancel('detail');
    var s = current; if (!s) return;
    clearExtraRatings(s);
    current = null;
    if (scheduled) { caf.call(win,scheduled); scheduled = 0; }
    if (s.item && s.module) s.item.unuse(s.module);
    if (s.logo) { s.logo.onload = s.logo.onerror = null; drop(s.logo); }
    if (s.bg) { s.bg.removeEventListener('error',s.fail,false);s.bg.removeEventListener('load',s.loaded,false); }
    if (s.more) { $(s.more).off('.tvd');drop(s.more); }
    drop(s.summary);drop(s.optionsCaption);
    restoreExternalWatch(s);toggle(s.bar,'tvd-empty-capsule',false);toggle(s.bar,'tvd-pointer-actions',false);
    var play = s.bar.querySelector('.button--play');
    if (s.optionsListener && L.Listener && L.Listener.remove) L.Listener.remove('full',s.optionsListener);
    restoreSections(s);releaseReaction(s);releaseWatch(s);removeShortcut(s,'torrent',play);removeShortcut(s,'trailer',play);
    if (s.slide && s.slide.classList.contains('activity--active')) toggle(s.slide,'tvd-detail-slide',false);
    toggle(s.hero,'tvd-feature',false);toggle(s.hero,'tvd-has-logo',false);toggle(s.hero,'tvd-no-landscape',false);
    toggle(s.hero,'tvd-real-reactions',false);toggle(s.backdropHost,'tvd-feature-backdrop',false);toggle(s.bg,'tvd-feature-art',false);toggle(s.bar,ctx.material,false);
    s.right.style.fontSize = s.initialFont;s.hero.style.minHeight = s.initialMin;
    if (s.item && s.item.last === s.more) s.item.last = play;
    restoreRatingMarks(s);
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
    // Native Full removes its background IMG when the source has no landscape.
    // Completion, not successful image transport, authorizes this layout.
    var right = hero.querySelector('.full-start-new__right'), bar = hero.querySelector('.full-start-new__buttons');
    if (!right || !bar) return;
    destroy();
    var s = current = {activity:activity,movie:data,owner:hero,hero:hero,bg:bg,backdropHost:bg ? bg.parentElement : null,right:right,bar:bar,shortcuts:{},h:0,
      initialFont:right.style.fontSize,initialMin:hero.style.minHeight,text:typeof data.overview === 'string' ? data.overview : '',
      tv:!!(L.Platform && L.Platform.is && (L.Platform.is('tizen') || L.Platform.is('webos') || L.Platform.is('orsay') || L.Platform.is('android') && L.Platform.screen && L.Platform.screen('tv')))};
    // Native completion is not emitted for restricted cards. Only a previously eligible
    // retained native root may be decorated again on Back or orientation change.
    hero.tvdApprovedFull = true;
    s.slide=slideOf(hero);toggle(s.slide,'tvd-detail-slide',true);
    setStyle(s.right,'fontSize',unitFor(s)+'px');
    toggle(s.backdropHost,'tvd-feature-backdrop',true);toggle(hero,'tvd-feature',true);toggle(bg,'tvd-feature-art',true);toggle(bar,ctx.material,true);
    // Only the native mouse mode transfers focus on enter/leave. A single
    // inline caption may expand here without skipping an adjacent action.
    toggle(bar,'tvd-pointer-actions',!!(L.Storage && L.Storage.field && L.Storage.field('navigation_type') === 'mouse' &&
      !(L.Utils && L.Utils.isTouchDevice && L.Utils.isTouchDevice())));
    var options = bar.querySelector('.button--options');
    if (bar.classList.contains('tvd-pointer-actions') && options && !options.querySelector('span')) {
      s.optionsCaption=element('span','tvd-options-caption',L.Lang && L.Lang.translate ? L.Lang.translate('more') : locale() === 'ru' ? 'Ещё' : 'More');
      options.appendChild(s.optionsCaption);
    }
    toggle(hero,'tvd-real-reactions',false);
    s.kp = hero.querySelector('.rate--kp > div:last-child');
    if (s.kp && s.kp.textContent === 'KP' && locale() === 'ru') {s.oldKP='KP';s.kp.textContent='КП';} else s.kp=null;
    decorateRatingMarks(s);
    hydrateRatings(s,e);
    // Failed or missing artwork must not tear down actions or restore the
    // classic card on top of a movie that is already safe to show. Use only
    // the existing native poster, and a quiet gradient if it too is absent.
    s.fail = function () { if (current === s) toggle(hero,'tvd-no-landscape',true); };
    // Lampa's own imgLoad swaps a failed URL to img_broken.svg. Its
    // successful load must not promote the placeholder to a real backdrop.
    function isPlaceholder(){return /(?:^|\/)img_broken\.svg(?:[?#]|$)/i.test(bg.getAttribute('src') || '');}
    s.loaded = function () { if (current === s) toggle(hero,'tvd-no-landscape',isPlaceholder()); };
    if (bg) {
      bg.addEventListener('error',s.fail,false);bg.addEventListener('load',s.loaded,false);
      if (isPlaceholder() || bg.complete && bg.getAttribute('src') && !bg.naturalWidth) s.fail();
    } else s.fail();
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
    s.menuSupported=!!(L.Listener && L.Listener.follow && L.Listener.remove);
    if (s.menuSupported) {
      s.optionsListener=function(e) {
        if (current !== s || !e) return;
        if (e.type === 'build' && e.link === s.full) markSection(s,e.item,e.name);
        else nativeSourcesMenu(s,e);
      };
      L.Listener.follow('full',s.optionsListener);
    }
    attachSections(s,e && e.type === 'complite' && e.link || activity.activity && activity.activity.component);
    useItem(s,authorizedItem);
    s.resize=function(){ if (!permitted(s.movie)) { destroy();return; } tinyState(s,true); };
    // Full completion precedes native loader(false). Size an attached hero
    // within this same turn: an rAF-only height can expose the short native
    // layout for one frame when the activity/loading animation starts.
    if (s.slide && s.slide.clientHeight) {
      s.h=geometry(s);
      if (s.h) setStyle(s.hero,'minHeight',s.h+'px');
    }
    win.addEventListener('resize',s.resize,false);tinyState(s);
  }
  return {update:update,destroy:destroy};
}

/* Back belongs to the existing native menu controller. The app's default
   'back' leaves the activity/opens exit; this floating drawer should close
   first. Keep the change local to the one controller while the drawer owns
   input, and release it on disable/leave. */
function createTVOSMenus(ctx){
  var L=ctx.Lampa, doc=ctx.doc, win=ctx.win, patched=null, before=null, wrapper=null, subscribed=false, selecting=false;
  function restore(){
    if(patched && patched.back===wrapper) patched.back=before;
    patched=null;before=null;wrapper=null;
  }
  function toggle(e){
    if(!L.Controller || !L.Controller.enabled) return;
    var state=L.Controller.enabled(), body=doc.body;
    if(!state || state.name!=='menu' || !body || !body.classList.contains('menu--open') ||
        !body.classList.contains('tvd-theme') || !state.controller || body.classList.contains('menu--always') || body.classList.contains('light--version') || win.innerWidth<768 || win.innerWidth<win.innerHeight){
      restore();return;
    }
    var controller=state.controller;
    if(patched!==controller){
      restore();patched=controller;before=controller.back;
      var nativeBack=before;
      wrapper=function(){
        // Leave native edit/modal/foreign controller behaviour intact.
        var here=L.Controller.enabled();
        if(here && here.controller===controller && body.classList.contains('tvd-theme') &&
            body.classList.contains('menu--open') && !doc.querySelector('.wrap__left .menu.editable')){
          return L.Controller.toggle('content');
        }
        if(typeof nativeBack==='function')return nativeBack.apply(this,arguments);
      };
      if(typeof before==='function')controller.back=wrapper;
    }
    // A selected top shortcut also exists in the native list. It is not
    // drawn twice while that header is present. If native remembered its
    // now hidden node, keep the focus on an actual displayed menu item.
    var menu=doc.querySelector('.wrap__left .menu');
    if(!menu || !body.classList.contains('tvd-header') || menu.classList.contains('editable') || !ctx.$ || !L.Controller.collectionFocus)return;
    var focus=menu.querySelector('.menu__item.focus');
    if(focus && focus.getClientRects().length)return;
    var choices=menu.querySelectorAll('.menu__item.selector');
    for(var i=0;i<choices.length;i++){
      if(choices[i].getClientRects().length){
        L.Controller.collectionFocus(ctx.$(choices[i]),ctx.$(menu));break;
      }
    }
  }
  function preshow(e){
    var b=doc.body,c=L.Controller && L.Controller.enabled && L.Controller.enabled();
    if(!b || !b.classList || !c)return;
    var chain=c.name==='select' && b.classList.contains('tvd-select-on-settings') && b.classList.contains('selectbox--open');
    var parent=c.name==='settings' || c.name==='settings_component';
    // Native Select reuses one DOM node for its stack. Recompute the flag
    // on every *new* show. It has no styling effect without selectbox--open.
    if((chain || parent) && !(e && e.active && e.active.fullsize) &&
       !doc.querySelector('.modal,.player,.settings-input:not(.hide):not(.hidden)')){
      b.classList.add('tvd-select-on-settings');
    }else b.classList.remove('tvd-select-on-settings');
  }
  // Settings.main() is a persistent native tree which may already have been
  // built when the extension loads. Restore only these two navigation rows.
  // Never turn on the parser, change a server URL or flip the global provider
  // switch (it also changes the torrent button on every film).
  var checkedTree=null, changedRows=[], settingsListening=false;
  function checkFolders(e){
    if(e && e.name!=='main')return;
    var cfg=win.lampa_settings, S=L.Settings, main=S && S.main && S.main();
    if(!cfg || cfg.iptv || cfg.demo || cfg.white_use || cfg.read_only || cfg.plugins_use===false ||
       !main || !main.render || !main.update || !L.Template || !L.Template.get || !ctx.$)return;
    // Do not expose native routes explicitly gated by the host/store, parental
    // policy or a restricted distribution. Only fix hiding in the presentation.
    if(cfg.torrents_use===false || (L.Account && L.Account.Permit && L.Account.Permit.child) ||
       (L.Storage && L.Storage.field && L.Storage.field('parental_control')))return;
    var tree=e && e.body || main.render(), root=tree && tree[0];
    if(!root || root===checkedTree)return;
    var slots=tree.find('.settings-folder[data-component]'), parent=slots.length && slots.first().parent();
    if(!parent || !parent.length)return; // tree not populated yet
    checkedTree=root;
    var template=null, inserted=false;
    ['parser','server'].forEach(function(id){
      var sel='.settings-folder[data-component="'+id+'"]', row=parent.children(sel).first();
      if(row.length){
        // Inline display:none / common hide classes are presentation-only. Do
        // not touch inert/ARIA-disabled folders, or restrictions on ancestors.
        var el=row[0];
        if(el.hasAttribute('disabled') || el.getAttribute('aria-disabled')==='true' ||
           row.hasClass('disabled') || el.hasAttribute('inert'))return;
        if(!row.hasClass('hide') && !row.hasClass('hidden') && !el.hidden && el.style.display!=='none')return;
        changedRows.push({el:el,hide:row.hasClass('hide'),hiddenClass:row.hasClass('hidden'),hidden:el.hidden,display:el.style.display});
        row.removeClass('hide hidden');el.hidden=false;if(el.style.display==='none')el.style.display='';
      }else{
        if(!template)template=L.Template.get('settings_main');
        row=template && template.find(sel).first();if(!row || !row.length)return;
        // Put it back in the same native order, using the existing handlers.
        var after=parent.children('.settings-folder[data-component="'+(id==='parser'?'player':'parser')+'"]').first();
        if(after.length)after.after(row);else parent.append(row);
        changedRows.push({el:row[0],inserted:true});inserted=true;
      }
    });
    if(inserted)main.update();
  }
  function releaseFolders(){
    while(changedRows.length){
      var item=changedRows.pop(), el=item.el;
      if(item.inserted){ctx.$(el).remove();continue;}
      if(item.hide)el.classList.add('hide');if(item.hiddenClass)el.classList.add('hidden');
      if(item.hidden)el.hidden=true;if(!el.style.display && item.display)el.style.display=item.display;
    }
    checkedTree=null;
  }
  function start(){
    var settings=L.Settings && L.Settings.listener;
    if(!settingsListening && settings && settings.follow && settings.remove){
      settings.follow('open',checkFolders);settingsListening=true;checkFolders();
    }
    var c=L.Controller&&L.Controller.listener;
    if(!subscribed&&c&&c.follow&&c.remove){c.follow('toggle',toggle);subscribed=true;toggle();}
    var sl=L.Select && L.Select.listener;
    if(!selecting && sl && sl.follow && sl.remove){sl.follow('preshow',preshow);selecting=true;}
  }
  function destroy(){
    var settings=L.Settings && L.Settings.listener;
    if(settingsListening && settings && settings.remove)settings.remove('open',checkFolders);
    settingsListening=false;releaseFolders();
    var c=L.Controller&&L.Controller.listener;
    if(subscribed&&c&&c.remove)c.remove('toggle',toggle);
    subscribed=false;restore();
    var sl=L.Select && L.Select.listener;
    if(selecting && sl && sl.remove)sl.remove('preshow',preshow);
    selecting=false;if(doc.body && doc.body.classList.remove)doc.body.classList.remove('tvd-select-on-settings');
  }
  return {start:start,destroy:destroy};
}

/* Lampa's own CUB Shots add-on. Suppress only the documented feature, never
   content by its title. Native prefs, bookmarks and histories remain intact. */
function createTVOSShorts(ctx) {
  var L=ctx.Lampa,win=ctx.win,doc=ctx.doc,on=false,ownedGuard=false,wasStarted=false,hadGuard=false,oldGuard;
  var hooks=[],subs=[],marked=[],menuObserver=null,menuNode=null,repairTimer=null,refreshed=null;
  var exact='.shots-view-button,.shots-player-button,.shots-player-segments,.full-episode__shot-icon,.settings [data-component="shots"],.settings-param[data-name="shots_in_card"],.settings-param[data-name="shots_in_player"],.settings-param[data-name="content_rows_shots_main"],.menu-edit-list__item[data-row="shots_main"],.menu__item[data-action="shots"],.head__action[data-action="shots"]';
  function dom(value){return value&&value.jquery?value[0]:value;}
  function isShotRoute(x){return x==='shots_list'||x==='shots_card'||x==='shots_channel';}
  function shotRow(x){
    if(!x)return false;
    if(x.row_name==='shots_main'||x.row_name==='shots')return true;
    if(!L.Lang||typeof L.Lang.translate!=='function'||!x.params||!x.params.emit||typeof x.params.emit.onMore!=='function')return false;
    // The native add-on's unnamed bookmark lines have exact type + translated
    // label plus its onMore callback. An unrelated movie called Shots is safe.
    var key=x.type==='favorite'?'shots_title_favorite':x.type==='created'?'shots_title_created':'';
    return !!(key&&x.title===L.Lang.translate(key));
  }
  function filter(rows){return Array.isArray(rows)?rows.filter(function(row){return !shotRow(row);}):rows;}
  function wrap(obj,name,fn){
    if(!obj||typeof obj[name]!=='function')return;
    var native=obj[name],wrapper=fn(native);
    obj[name]=wrapper;hooks.push([obj,name,native,wrapper]);
  }
  function follow(listener,name,fn){
    if(listener&&listener.follow&&listener.remove){listener.follow(name,fn);subs.push([listener,name,fn]);}
  }
  function mute(node){
    if(!node||node.nodeType!==1||node.classList.contains('tvd-shots-muted'))return;
    var selectors=[],list=node.querySelectorAll('.selector');
    if(node.classList.contains('selector'))selectors.push(node);
    for(var i=0;i<list.length;i++)selectors.push(list[i]);
    for(i=0;i<selectors.length;i++)selectors[i].classList.remove('selector');
    var watch=node.classList.contains('shots-view-button')&&!node.classList.contains('hide');
    if(watch)node.classList.add('hide'); // native source grouping checks .hide
    node.classList.add('tvd-shots-muted');
    marked.push({node:node,selectors:selectors,watch:watch});
  }
  function restore(record){
    if(!record.node.classList.contains('tvd-shots-muted'))return;
    record.node.classList.remove('tvd-shots-muted');
    if(record.watch)record.node.classList.remove('hide');
    for(var i=0;i<record.selectors.length;i++)record.selectors[i].classList.add('selector');
  }
  function rootOf(page){return page&&page.activity&&page.activity.render?dom(page.activity.render(true)):null;}
  function prune(){
    if(!doc.body||!marked.length)return;
    var pages=L.Activity&&L.Activity.all?L.Activity.all():[], roots=[];
    for(var i=0;i<pages.length;i++){var r=rootOf(pages[i]);if(r)roots.push(r);}
    marked=marked.filter(function(m){
      if(doc.body.contains(m.node)||roots.some(function(r){return r.contains(m.node);}))return true;
      restore(m);return false;
    });
  }
  function icon(el){
    var href=el.getAttribute('href')||el.getAttribute('xlink:href')||el.getAttributeNS&&el.getAttributeNS('http://www.w3.org/1999/xlink','href');
    return href==='#sprite-shots';
  }
  function scan(root){
    root=dom(root);if(!on||!root||!root.querySelectorAll)return;
    if(root.nodeType===1&&root.matches&&root.matches(exact))mute(root);
    var nodes=root.querySelectorAll(exact);
    for(var i=0;i<nodes.length;i++)mute(nodes[i]);
    var uses=root.querySelectorAll('.menu__item use,.menu-edit-list__item use,.head__action use');
    for(i=0;i<uses.length;i++){
      if(!icon(uses[i]))continue;
      var parent=uses[i].parentNode;
      while(parent&&parent!==doc&&parent.classList&&!parent.classList.contains('menu__item')&&!parent.classList.contains('menu-edit-list__item')&&!parent.classList.contains('head__action'))parent=parent.parentNode;
      if(parent&&parent.classList)mute(parent);
    }
  }
  function menu(){
    if(!on||!doc.body)return;
    var target=doc.querySelector('.menu');
    if(!target)return;
    scan(target);
    // Only the native menu subtree receives dynamic extension buttons. No
    // body observer, timers or per-poster scanning; this exists in fallback only.
    if(!wasStarted||menuNode===target||typeof win.MutationObserver!=='function')return;
    if(menuObserver)menuObserver.disconnect();
    menuNode=target;
    menuObserver=new win.MutationObserver(function(records){
      if(!on)return;
      for(var i=0;i<records.length;i++)for(var j=0;j<records[i].addedNodes.length;j++)scan(records[i].addedNodes[j]);
    });
    menuObserver.observe(target,{childList:true,subtree:true});
  }
  function repair(){
    repairTimer=null;if(!on)return;
    var p=ctx.active(),a=L.Activity;
    if(!p||!a)return;
    if(isShotRoute(p.component)){
      if(a.all&&a.all().length>1&&a.backward)a.backward();
      else if(a.replace)a.replace({component:'main',url:'',title:L.Lang&&L.Lang.translate?L.Lang.translate('menu_main'):'Главная',source:L.Storage&&L.Storage.field?L.Storage.field('source'):''});
      return;
    }
    if(p.component!=='main'&&p.component!=='bookmarks')return;
    var mode=L.Controller&&L.Controller.enabled&&L.Controller.enabled(), name=mode&&mode.name;
    if(name&&name!=='content'&&name!=='items_line'&&name!=='head')return;
    var ac=p.activity,items=ac&&ac.component&&ac.component.items;
    if(ac&&ac!==refreshed&&Array.isArray(items)&&items.some(function(line){return line&&shotRow(line.data);})&&typeof ac.refresh==='function'){
      // An already-built native row (unusual hot-enable order) cannot simply
      // be display:none: it would leave an empty stop in vertical navigation.
      // Rebuild this affected page once through its existing native lifecycle.
      refreshed=ac;ac.refresh();
    }
  }
  function queueRepair(){if(on&&repairTimer===null)repairTimer=win.setTimeout(repair,0);}
  function activity(e){
    if(!on||!e)return;
    if(e.type==='start'||e.type==='archive'){prune();menu();scan(rootOf(ctx.active()));queueRepair();}
    else if(e.type==='destroy'){prune();}
  }
  function line(e){if(on&&e&&(e.type==='create'||e.type==='visible')&&shotRow(e.data))queueRepair();}
  function full(e){if(on&&e&&e.type==='complite')scan(rootOf(ctx.active()));}
  function ready(e){if(on&&e&&e.type==='ready'){if(doc.body)doc.body.classList.add('tvd-no-shots');menu();scan(doc);queueRepair();}}
  function start(){
    if(doc.body)doc.body.classList.add('tvd-no-shots');
    if(on){if(wasStarted)menu();return;}
    on=true;wasStarted=!!win.plugin_shots_ready;
    hadGuard=('plugin_shots_ready' in win);oldGuard=win.plugin_shots_ready;
    // Verified official source: this sole property only gates Shots.init.
    // If blocked before it starts a restart is needed to load it after turning
    // the theme off; never invoke or download the add-on ourselves.
    if(!wasStarted){
      win.plugin_shots_ready=true;ownedGuard=true;
      // Normal startup: the exact native add-on guard prevents its listeners,
      // UI and requests from being installed. No global method wrappers,
      // catalog work or observers are needed when it hasn't initialized.
      // Runtime applyPrefs applies the class once at its own app:ready.
      return;
    }
    // A previously loaded deep link should not even construct a Shots page.
    // These are the only three native component IDs registered by the add-on;
    // regular navigation and every unrelated argument remain untouched.
    ['push','replace'].forEach(function(method){
      wrap(L.Activity,method,function(native){return function(page){
        if(on&&page&&isShotRoute(page.component))return;
        return native.apply(this,arguments);
      };});
    });
    wrap(L.Storage,'field',function(native){return function(name){
      if(on&&(name==='shots_in_card'||name==='shots_in_player'))return false;
      return native.apply(this,arguments);
    };});
    wrap(L.Storage,'get',function(native){return function(name){
      if(on&&name==='content_rows_shots_main')return false;
      return native.apply(this,arguments);
    };});
    wrap(L.ContentRows,'call',function(native){return function(screen,params,rows){
      var ret=native.apply(this,arguments);
      if(on&&Array.isArray(rows)&&(screen==='main'||screen==='bookmarks'))for(var i=rows.length-1;i>=0;i--)if(shotRow(rows[i]))rows.splice(i,1);
      return ret;
    };});
    wrap(L.ContentRows,'attach',function(native){return function(params,view){
      if(!on||typeof view!=='function')return native.apply(this,arguments);
      return native.call(this,params,function(rows,after){
        var clean=on?filter(rows):rows;
        if(!Array.isArray(clean)||clean.length)return view.apply(this,[clean,after]);
      });
    };});
    follow(L.Listener,'app',ready);
    // The fallback for an initialized instance is scoped to real lifecycle
    // events. In the normal early-guard case none of its UI can be created.
    follow(L.Listener,'activity',activity);follow(L.Listener,'line',line);follow(L.Listener,'full',full);
    follow(L.Listener,'menu',menu);
    follow(L.Settings&&L.Settings.listener,'open',function(e){prune();scan(e&&e.body);});
    follow(L.Settings&&L.Settings.listener,'close',queueRepair);
    follow(L.Modal&&L.Modal.listener,'preshow',function(e){prune();scan(e&&e.active&&e.active.html);});
    follow(L.Modal&&L.Modal.listener,'fullshow',function(e){scan(e&&e.html);});
    follow(L.Modal&&L.Modal.listener,'close',prune);
    follow(L.Player&&L.Player.listener,'ready',function(){scan(L.PlayerPanel&&L.PlayerPanel.render?L.PlayerPanel.render():doc);});
    menu();scan(doc);queueRepair();
  }
  function destroy(){
    on=false;refreshed=null;
    if(repairTimer!==null){win.clearTimeout(repairTimer);repairTimer=null;}
    if(menuObserver)menuObserver.disconnect();menuObserver=menuNode=null;
    while(subs.length){var s=subs.pop();s[0].remove(s[1],s[2]);}
    while(hooks.length){var h=hooks.pop();if(h[0][h[1]]===h[3])h[0][h[1]]=h[2];}
    while(marked.length)restore(marked.pop());
    if(doc.body)doc.body.classList.remove('tvd-no-shots');
    if(ownedGuard&&win.plugin_shots_ready===true){if(hadGuard)win.plugin_shots_ready=oldGuard;else delete win.plugin_shots_ready;}
    ownedGuard=false;wasStarted=false;hadGuard=false;oldGuard=undefined;
  }
  return {start:start,destroy:destroy};
}

/* Native controller and Other -> Main source preference. No additional
   preference key, no guessing provider-specific IDs, no profile/account writes. */
function createTVOSNavigation(ctx){
  var L=ctx.Lampa,doc=ctx.doc,win=ctx.win,active=false,previous='',wanted='',pending=[],timer=null,priorSource='';
  var backOwner=null,backOriginal=null,backWrapper=null,backPage=null,menuIntent=null,topPages=[],pointerBack=null;
  function menuAction(e){
    if(!e||e.type!=='action')return;
    var r={main:'main',movie:'category',tv:'category',anime:'category',cartoon:'category',catalog:'category|category_full',favorite:'bookmarks',history:'favorite|watch_history',subscribes:'subscribes',timetable:'timetable|timetable_lately',feed:'feed',relise:'relise|releases',myperson:'myperson'};
    menuIntent=r[e.action]?r[e.action].split('|'):null;
  }
  function pointerClick(e){
    var n=e&&e.target;while(n&&n!==doc){if(n.classList&&n.classList.contains('head__backward')){pointerBack=e;var token=e;win.setTimeout(function(){if(pointerBack===token)pointerBack=null;},0);return;}n=n.parentNode;}pointerBack=null;
  }
  function restoreBack(){
    if(backOwner&&backOwner.back===backWrapper)backOwner.back=backOriginal;
    backOwner=backOriginal=backWrapper=backPage=null;
  }
  function backEligible(page){
    var b=doc.body;
    if(!active||!page||!b||!b.classList||!b.classList.contains('tvd-theme')||
       (win.innerWidth&&win.innerWidth<768)||(win.innerHeight&&win.innerWidth<=win.innerHeight)||
       b.classList.contains('settings--open')||b.classList.contains('selectbox--open')||b.classList.contains('menu--open')||
       doc.querySelector('.modal,.player,.search,.youtube-player'))return false;
    var all=L.Activity&&L.Activity.all?L.Activity.all():[page];
    return typeof tvosTopCatalogBack==='function'?tvosTopCatalogBack(page,all,topPages.indexOf(page)>=0):page.component==='main';
  }
  function bindBack(name,page){
    var st=L.Controller&&L.Controller.enabled&&L.Controller.enabled(),c=st&&st.controller;
    if(!/^(?:items_line|content)$/.test(name)||!c||typeof c.back!=='function'||!backEligible(page)){restoreBack();return;}
    if(c===backOwner&&page===backPage&&c.back===backWrapper)return;
    restoreBack();backOwner=c;backPage=page;backOriginal=c.back;
    var original=backOriginal;
    backWrapper=function(){
      var now=L.Controller.enabled();
      if(pointerBack){pointerBack=null;return original.apply(this,arguments);}
      if(now&&now.controller===c&&ctx.active()===page&&backEligible(page))return L.Controller.toggle('head');
      return original.apply(this,arguments);
    };
    c.back=backWrapper;
  }
  function provider(s){return s==='tmdb'||s==='cub';}
  function source(){return L.Storage && (L.Storage.field?L.Storage.field('source'):L.Storage.get('source','tmdb'));}
  function child(){return L.Account && L.Account.Permit && L.Account.Permit.child;}
  function ctrl(){var c=L.Controller && L.Controller.enabled && L.Controller.enabled();return c&&c.name||'';}
  function cancel(){
    if(timer!==null){win.clearTimeout(timer);timer=null;}
    pending=[];wanted='';
  }
  function candidates(page){
    if(!page || !provider(page.source))return false;
    if(page.component==='main')return !page.card&&!page.id&&(!page.url||page.url==='main');
    // These are the stock TMDB/CUB category entry points (movie, tv,
    // cartoons). Concrete genres/categories/list IDs belong to the
    // original provider; leave them, movie details and history alone.
    return page.component==='category' && !page.id && !page.card &&
      (page.url==='movie'||page.url==='tv') &&
      (!page.genres || (page.url==='movie'&&String(page.genres)==='16'));
  }
  function canApply(){
    if(!active || child() || !wanted || source()!==wanted)return false;
    var b=doc.body;
    if(b && b.classList && (b.classList.contains('settings--open')||b.classList.contains('selectbox--open')))return false;
    if(doc.querySelector('.modal,.player,.search,.youtube-player'))return false;
    return /^(head|content|items_line)$/.test(ctrl());
  }
  function refresh(){
    timer=null;
    if(!canApply())return;
    if(!L.Activity || typeof L.Activity.replace!=='function')return;
    var page=ctx.active(),i=pending.indexOf(page);
    if(i<0)return;
    pending.splice(i,1);
    if(!candidates(page)||page.source===wanted)return;
    var next={source:wanted,page:1};
    if(typeof page.title==='string')next.title=page.title.replace(/ - (?:TMDB|CUB)$/i,' - '+wanted.toUpperCase());
    // Native replacement retains the preceding activity stack. Source is
    // already persisted by the native Settings control itself.
    L.Activity.replace(next);
  }
  function schedule(){
    if(timer!==null || !pending.length || !canApply() || pending.indexOf(ctx.active())<0)return;
    timer=win.setTimeout(refresh,0);
  }
  function storage(e){
    if(!e)return;
    if(e.name==='account'||e.name==='parental_control_personal'){cancel();priorSource=source();return;}
    if(e.name!=='source')return;
    var old=priorSource;priorSource=source();
    if(!provider(e.value)||e.value!==priorSource||child()){cancel();return;}
    if(old===priorSource)return;
    // Ignore native empty-state switches, profile initialisation and external
    // storage migrations. Only the actual Other -> Main source setting opts
    // into rebuilding already visited stock catalog routes.
    if(!doc.querySelector('.settings .settings-param[data-name="source"]') ||
       !/^(?:select|settings_component)$/.test(ctrl())){cancel();return;}
    cancel();wanted=priorSource;
    var pages=L.Activity && L.Activity.all?L.Activity.all():[ctx.active()];
    for(var i=0;i<pages.length;i++)if(candidates(pages[i])&&pages[i].source!==wanted)pending.push(pages[i]);
    schedule();
  }
  function toggle(e){
    var name=e&&e.name||ctrl(),old=previous;previous=name;
    if(menuIntent&&!/^(?:menu|select|modal|keybord|keyboard)$/.test(name))menuIntent=null;
    // Native Head has already installed its collection. Keep its own
    // geometry navigation for all subsequent horizontal moves.
    var page=ctx.active();bindBack(name,page);
    if(name==='head' && /^(?:items_line|content)$/.test(old) && page&&(page.component==='main'||ctx.isFeed&&ctx.isFeed(page)||ctx.isCatalog&&ctx.isCatalog(page)) &&
       L.Controller.collectionFocus){
      var tab=doc.querySelector('.head .tvd-home-tab[aria-current="page"]')||doc.querySelector('.head .tvd-home-tab[data-tvd-action="main"]'),head=doc.querySelector('.head');
      if(tab && head) L.Controller.collectionFocus(tab,head,true);
    }
    schedule();
  }
  function activity(e){
    if(!active||!e)return;
    if(e.type==='init'){
      if(menuIntent&&e.object&&menuIntent.indexOf(e.object.component)>=0&&topPages.indexOf(e.object)<0)topPages.push(e.object);
      menuIntent=null;return;
    }
    if(e.type==='destroy'){
      var t=topPages.indexOf(e.object);if(t>=0)topPages.splice(t,1);
      var i=pending.indexOf(e.object);
      if(i>=0)pending.splice(i,1);
      if(backPage===e.object)restoreBack();
    }else if(e.type==='start'||e.type==='archive'){bindBack(ctrl(),ctx.active());schedule();}
  }
  function listen(a,fn,event){if(a&&a.follow&&a.remove)a.follow(event,fn);}
  function start(){
    if(active)return;active=true;previous=ctrl();priorSource=source();
    listen(L.Controller && L.Controller.listener,toggle,'toggle');
    listen(L.Storage && L.Storage.listener,storage,'change');
    listen(L.Listener,menuAction,'menu');
    if(doc.addEventListener)doc.addEventListener('click',pointerClick,true);
    bindBack(previous,ctx.active());
  }
  function destroy(){
    if(!active)return;active=false;cancel();restoreBack();previous='';menuIntent=null;topPages=[];pointerBack=null;
    var c=L.Controller&&L.Controller.listener,s=L.Storage&&L.Storage.listener;
    if(c&&c.remove)c.remove('toggle',toggle);if(s&&s.remove)s.remove('change',storage);if(L.Listener&&L.Listener.remove)L.Listener.remove('menu',menuAction);if(doc.removeEventListener)doc.removeEventListener('click',pointerClick,true);
  }
  return {start:start,destroy:destroy,activity:activity};
}

// Native player features from the maintained Glass 0.8.68 player, not the catalogue/theme.
function createTVOSPlayerCore(ctx, Lampa, pluginEnabled, reportGlassIssue) {
  'use strict';
  var window=ctx.win, document=ctx.doc, $=ctx.$, BODY_CLASS='tvd-theme';
  var contentScaleIds=['player','torrents','episodes'], contentScalePrefix='appletv_agnative_duplicate_scale_';
  var contentScaleStyleId='tvd-player-scales', seasonCollapseKey='appletv_agnative_duplicate_season_collapse';
  function qsa(sel){return Array.prototype.slice.call(document.querySelectorAll(sel));}
  function getUiLang(){return Lampa.Storage && Lampa.Storage.get('language','ru') || 'ru';}
    // BEGIN PLAYER GLASS
    // Reuse native player nodes, controller, visibility and events.
    // Match the native-relative Glass sizes below. Only non-default controls get
    // an override: no root zoom, no extra style at 100%, no per-card listeners or background work.
    function contentScaleOptions(){
      var opts={};
      for(var n=80;n<=140;n+=10)opts[n]=n+'%';
      return opts;
    }
    function contentScaleValue(value){
      var n=Number(value);
      return String(n)===String(value) && n>=80 && n<=140 && n%10===0?n:100;
    }
    function contentScaleRules(id,value){
      var n=contentScaleValue(value);
      if(n===100 || contentScaleIds.indexOf(id)===-1)return '';
      // The base stylesheet may be inserted into body after this head stylesheet.
      var player=id==='player', root='html body.'+BODY_CLASS+' ';
      var nodes=player?'.player-panel,.player-info,.player-footer,.player-skip,.player-video__paused,.player-video__loader,.playback-info':(id==='episodes'?'.torrent-files':'.torrent-list');
      var sel=nodes.split(',').map(function(x){return root+(player?'.player.tvd-native-player ':'')+x;}).join(',');
      // Emit literal vh/vw/px values. A pre-clamp WebView uses the first declaration.
      function size(base,unit){return Math.round(base*n*100)/10000+unit;}
      function bounded(lo,h,w,hi){return 'clamp('+size(lo,'px')+',min('+size(h,'vh')+','+size(w,'vw')+'),'+size(hi,'px')+')';}
      function rule(fallback,modern){return sel+'{font-size:'+fallback+' !important;'+(modern?'font-size:'+modern+' !important;':'')+'}';}
      function media(query,css){return '@media ('+query+'){'+css+'}';}
      var base=player?bounded(12,1.7,1.1,38):bounded(14,1.55,1.35,22);
      return player?rule(size(1.7,'vh'),base)+media('max-height:705px',rule(size(12,'px')))+
        media('min-height:2236px',rule(size(38,'px'),base))+
        media('orientation:portrait',rule(size(14,'px'),'clamp('+size(14,'px')+','+size(1.7,'vw')+','+size(22,'px')+')')):
        rule(size(1.55,'vh'),base)+media('max-height:900px',rule(size(14,'px'),base))+
        media('min-height:1450px',rule(size(22,'px'),base));
    }
    // On a live list, preserve an already visible focused row without synthesising
    // input. Do not pull a touch-scrolled list back to an old, offscreen focus.
    function contentScaleAnchor(id){
      if(id!=='torrents' && id!=='episodes')return null;
      var ctl=Lampa.Controller && Lampa.Controller.enabled && Lampa.Controller.enabled();
      if(!ctl || ctl.name!==(id==='episodes'?'modal':'content'))return null;
      var row=document.querySelector(id==='episodes'?'.modal .torrent-files .selector.focus':'.activity--active .torrent-list .selector.focus');
      var pane=row && row.closest && row.closest('.scroll');
      if(!pane || !pane.Scroll || typeof pane.Scroll.update!=='function')return null;
      function visible(){
        var r=row.getBoundingClientRect(),v=pane.getBoundingClientRect();
        return r.height>0 && r.bottom>Math.max(0,v.top) && r.top<Math.min(window.innerHeight,v.bottom);
      }
      return visible()?function(){if(!visible())pane.Scroll.update(row,true);}:null;
    }
    function syncContentScales(enabled,changed){
      var css=enabled?contentScaleIds.map(function(id){return contentScaleRules(id,Lampa.Storage.get(contentScalePrefix+id,'100'));}).join(''):'';
      var node=document.getElementById(contentScaleStyleId);
      if(node?node.textContent===css:!css)return;
      var anchor=enabled && contentScaleAnchor(changed);
      if(!css){if(node && node.parentNode)node.parentNode.removeChild(node);}
      else{
        if(!node){node=document.createElement('style');node.id=contentScaleStyleId;document.head.appendChild(node);}
        node.textContent=css;
      }
      if(anchor)anchor();
    }

    function playerGlassCSS(){
      var root='body.'+BODY_CLASS;
      var p=root+' .player';
      var rules=[];
      function add(selectors,decl){
        rules.push(selectors.split(',').map(function(sel){return p+' '+sel.trim();}).join(',')+'{'+decl+'}');
      }
      var glass='background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.045)) rgba(18,20,26,.49) !important; border:1px solid rgba(255,255,255,.23); box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(255,255,255,.055);';
      var pillGlass='background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.035)) rgba(14,16,22,.58) !important; border:1px solid rgba(255,255,255,.15); box-shadow:inset 0 1px 0 rgba(255,255,255,.12);';
      // Size player chrome independently of Lampa's catalogue font scale.
      // Set font sizes on native UI containers, not the player or video root:
      // subtitles and native video sizing must retain their own settings.
      var chrome='.player-panel,.player-info,.player-footer,.player-skip,.player-video__paused,.player-video__loader,.playback-info';
      add(chrome,'font-size:1.7vh !important; font-size:clamp(12px,min(1.7vh,1.1vw),38px) !important;');
      // Equivalent minimum/maximum for TV WebViews without CSS clamp/min.
      rules.push('@media (max-height: 705px){');
      add(chrome,'font-size:12px !important;');
      rules.push('}');
      rules.push('@media (min-height: 2236px){');
      add(chrome,'font-size:38px !important; font-size:clamp(12px,min(1.7vh,1.1vw),38px) !important;');
      rules.push('}');
      rules.push('@media (orientation: portrait){');
      add(chrome,'font-size:14px !important; font-size:clamp(14px,1.7vw,22px) !important;');
      rules.push('}');
      add('.player-video__overlay','background:transparent !important; background-image:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      add('.player-panel__body','padding:1.1em 3.2vw 1.4em !important; padding:1.1em min(3.2vw,4.2em) 1.4em !important;');
      add('.player-panel__apex','transform:translateY(-1.25em);');
      add('.player-panel__apex .player-next','display:none !important;');
      add('.player-panel.glass-player-torrent .player-panel__quality,.player-panel.glass-player-torrent .glass-player-quality-group,.player-panel__playlist-buttons.glass-player-next-empty','display:none !important;');
      add('.player-panel.glass-player-time-row .player-panel__line-one','align-items:center; margin-bottom:1em !important;');
      add('.player-panel.glass-player-time-row .player-panel__timeline','flex:1 1 0; min-width:0; margin:0 !important;');
      add('.player-panel.glass-player-time-row .player-panel__timenow','margin-right:.65em; flex:0 0 auto;');
      add('.player-panel.glass-player-time-row .player-panel__timeend','margin-left:.65em; flex:0 1 auto; min-width:0; text-align:right;');
      add('.player-panel.glass-player-time-row .player-panel__timenow,.player-panel.glass-player-time-row .player-panel__timeend','font-size:.87em; white-space:nowrap;');
      add('.player-panel__line-two','position:relative; z-index:3;');
      add('.player-panel__line-one','margin-bottom:.55em !important; font-weight:600; font-variant-numeric:tabular-nums; color:#fff;');
      add('.player-panel__timenow,.player-panel__timeend',pillGlass+' border-radius:999px; padding:.28em .65em; line-height:1.2;');
      add('.player-panel__timeline','height:.42em !important; border-radius:999px !important; background:rgba(255,255,255,.25) !important; box-shadow:inset 0 0 0 1px rgba(255,255,255,.15); margin-bottom:.8em !important;');
      add('.player-panel__peding','background:rgba(205,211,224,.53) !important;');
      add('.player-panel__position','background:#fff !important;');
      add('.player-panel__timeline.focus','outline:2px solid rgba(255,255,255,.88); outline-offset:3px; box-shadow:none !important;');
      add('.player-panel__position > div:after','width:.86em; height:.86em; font-size:1em;');
      add('.player-panel__time',pillGlass+' border-radius:999px !important; font-weight:600; font-variant-numeric:tabular-nums;');
      add('.player-panel__box-buttons',glass+' border-radius:999px !important; padding:.12em; position:relative;');
      add('.player-panel__box-buttons:hover,.player-panel__box-buttons:focus-within','z-index:5;');
      add('.player-panel__box-buttons + .player-panel__box-buttons','margin-left:.32em !important;');
      add('.player-panel .button','box-sizing:border-box; width:2.55em; height:2.55em; padding:.56em; border:1px solid transparent; border-radius:999px !important; color:#fff; transition:background .16s ease,color .16s ease,border-color .16s ease;');
      add('.player-panel .button svg','width:1.3em !important; height:1.3em !important;');
      var buttonFocus='background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,.15)) !important; border-color:rgba(255,255,255,.66) !important; color:#fff !important; outline:none; box-shadow:inset 0 1px 0 rgba(255,255,255,.22) !important;';
      add('.player-panel .button.focus,.player-panel .button.hover',buttonFocus);
      add('.player-panel .button:focus-visible',buttonFocus);
      add('.player-panel__playpause.button',glass+' font-size:1.3em !important; width:3em; height:3em;');
      add('.player-panel__playpause.button.focus,.player-panel__playpause.button.hover',buttonFocus);
      add('.player-panel__quality.button','font-weight:600; min-width:3em; padding:0 .72em !important;');
      add('.player-panel .button .tooltip',pillGlass+' top:auto !important; bottom:calc(100% + .55em); border-radius:999px; padding:.35em .65em; color:#fff !important; font-size:.78em; z-index:2;');
      add('.player-panel__volume-drop',glass+' border-radius:999px !important; padding:.3em; z-index:3;');
      add('.player-panel__volume-range','accent-color:#fff;');
      // Native hover reveals the slider (8em plus padding); tooltip is above it.
      add('.player-panel__volume:hover > .tooltip','bottom:calc(100% + 12.5em) !important; opacity:1;');
      add('.player-panel__volume:hover','z-index:6;');
      add('.player-panel__filename','font-weight:600;');
      add('.player-info__title','font-size:2.15em !important; line-height:1.2 !important; font-weight:700; letter-spacing:-.025em; color:#fff; text-shadow:0 1px 5px rgba(0,0,0,.8),0 2px 12px rgba(0,0,0,.58);');
      add('.player-info__values','font-variant-numeric:tabular-nums; line-height:1.45; color:#fff; margin-top:.85em;');
      add('.player-info__values > div:not(.value--pieces)',pillGlass+' border-radius:999px; padding:.2em .55em; margin-bottom:.25em;');
      add('.player-info__values .value--size span','background:transparent !important; padding:0 !important;');
      add('.player-info__time','top:1.65em;');
      add('.player-info__time-end','top:4.45em;');
      add('.player-info__time span,.player-info__time-end span',pillGlass+' border-radius:999px; padding:.22em .55em; font-variant-numeric:tabular-nums;');
      add('.player-info__values .value--pieces:not([data-glass-cache])','display:none !important;');
      add('.player-info__values .value--pieces > span','display:none !important;');
      add('.player-info__values .value--pieces[data-glass-cache]',pillGlass+' border-radius:999px; padding:.2em .6em; margin-bottom:.25em; color:#fff; white-space:nowrap;');
      add('.player-info__values .value--pieces[data-glass-cache]::before','content:attr(data-glass-cache); font-size:1.3em; font-weight:600; font-variant-numeric:tabular-nums;');
      add('.player-skip',glass+' border-radius:999px !important;');
      add('.player-video__paused,.player-video__loader','background-color:rgba(22,24,30,.49) !important; border:1px solid rgba(255,255,255,.23); box-shadow:inset 0 1px 0 rgba(255,255,255,.22);');
      add('.player-skip.focus,.player-skip.hover',buttonFocus);
      add('.player-next__thumbnail,.player-footer-card__poster img','border-radius:1em !important;');
      add('.player-footer',glass+' border-radius:1.4em 1.4em 0 0 !important; background-color:rgba(18,20,26,.83) !important;');
      add('.playback-info','background:linear-gradient(180deg,rgba(32,34,41,.93),rgba(12,14,20,.97)) !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      // Keep native controls and the two play/pause state wrappers. Icons are
      // local masks on their SVGs; unsupported engines retain native artwork.
      var icons={
        'playpause > div:first-child svg':'<path d="M7 4.5a1 1 0 0 1 1.5-.85l13 7.5a1 1 0 0 1 0 1.7l-13 7.5A1 1 0 0 1 7 19.5Z" fill="white" stroke="none"/>',
        'playpause > div:last-child svg':'<rect x="6" y="4" width="4.5" height="16" rx="1.4" fill="white" stroke="none"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.4" fill="white" stroke="none"/>',
        'playlist > svg':'<path d="M4 5h16M4 12h10M4 19h8"/><path d="m16 15 5 3-5 3Z" fill="white" stroke="none"/>',
        'next > svg':'<path d="m5 5 11 7-11 7Z" fill="white" stroke="none"/><path d="M19 5v14"/>',
        'prev > svg':'<path d="m19 5-11 7 11 7Z" fill="white" stroke="none"/><path d="M5 5v14"/>',
        'rprev > svg':'<path d="m11 5-8 7 8 7m9-14-8 7 8 7"/>',
        'rnext > svg':'<path d="m4 5 8 7-8 7m9-14 8 7-8 7"/>',
        'flow > svg':'<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',
        'subs > svg':'<rect x="3" y="4" width="18" height="14" rx="3"/><path d="m8 18 2 3 3-3M7 11h4m2 0h4m-10 3h7"/>',
        'tracks > svg':'<path d="M3 12v-2m4 6V8m5 11V5m5 11V8m4 6v-4"/>',
        'playinfo > svg':'<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".9" fill="white" stroke="none"/>',
        'settings > svg':'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="white"/><circle cx="15" cy="12" r="2" fill="white"/><circle cx="10" cy="18" r="2" fill="white"/>',
        'pip > svg':'<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="12" width="6" height="4" rx=".7" fill="white" stroke="none"/>',
        'volume > svg':'<path d="M4 9h4l5-4v14l-5-4H4Z" fill="white" stroke="none"/><path d="M16 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/>',
        'fullscreen > svg':'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
        'mobile-more > svg':'<circle cx="5" cy="12" r="1.7" fill="white" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="white" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="white" stroke="none"/>'
      };
      rules.push('@supports ((-webkit-mask-image: none) or (mask-image: none)){');
      Object.keys(icons).forEach(function(key){
        var selector='.player-panel__'+key;
        var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
        var mask='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
        add(selector,'background-color:currentColor !important; -webkit-mask:'+mask+' center / contain no-repeat; mask:'+mask+' center / contain no-repeat;');
        add(selector+' > *','opacity:0 !important;');
      });
      rules.push('}');
      // Preserve the native mobile/TV visibility classes and flex ordering.
      rules.push('@media (min-width: 791px) and (orientation: landscape){');
      add('.player-panel__left,.player-panel__right','flex:1 1 0; width:auto; min-width:0;');
      add('.player-panel__center','flex:0 0 auto; width:auto; margin:0 .65em;');
      add('.player-panel__right.player-panel__tv-visible','flex-wrap:wrap;');
      rules.push('}');
      rules.push('@media (max-width: 790px), (orientation: portrait){');
      add('.player-panel__body','padding:.85em 3vw 1em !important;');
      add('.player-panel .button','width:2.35em; height:2.35em;');
      add('.player-panel__playpause.button','width:2.7em; height:2.7em;');
      add('.player-panel .button .tooltip','font-size:.72em;');
      add('.player-panel__volume:hover > .tooltip','bottom:calc(100% + 14em) !important;');
      add('.player-panel.glass-player-time-row .player-panel__timeend','max-width:38%; white-space:normal; line-height:1.15;');
      rules.push('}');
      // One transport capsule on the left; native play/pause lives inside it.
      add('.glass-player-transport','display:flex; align-items:center; flex:0 0 auto;');
      add('.glass-player-transport .button','flex-shrink:0;');
      add('.glass-player-transport .player-panel__playpause.button','font-size:1em !important; width:3.05em; height:3.05em; margin:0 .12em;');
      add('.glass-player-transport .glass-player-seek svg','width:1.55em !important; height:1.55em !important; overflow:visible;');
      add('.glass-player-transport .glass-player-disabled','opacity:.32; cursor:default;');
      add('.player-panel.glass-player-transport-ready .player-panel__center,.player-panel.glass-player-transport-ready .player-panel__left .player-panel__next','display:none !important;');
      add('.player-panel.glass-player-transport-ready .player-panel__left','width:auto; flex:0 0 auto; min-width:0;');
      add('.player-panel.glass-player-transport-ready .player-panel__right','width:auto; flex:1 1 auto; min-width:0; margin-left:.6em;');
      add('.player-panel.glass-player-transport-ready .player-panel__line-two','flex-wrap:wrap; justify-content:space-between;');
      add('.player-panel.panel--norewind .glass-player-seek,.player-panel.panel--norewind .glass-player-restart','display:none !important;');
      // Keep comfortable tap targets in the native mobile layout only.
      rules.push(root+'.true--mobile .player .player-panel .button:not(.player-panel__quality){min-width:44px;min-height:44px;}');
      rules.push(root+'.true--mobile .player .player-info__title{font-size:1.8em !important;}');
      var hud='.player-panel.glass-player-hud';
      function h(sel,decl){add(sel.split(',').map(function(s){return hud+' '+s.trim();}).join(','),decl);}
      h('.player-panel__body','display:flex; flex-direction:column; padding:.75em 3.2vw 1em !important; padding:.75em 3.2vw calc(1em + env(safe-area-inset-bottom, 0px)) !important; background:linear-gradient(0deg,rgba(0,0,0,.40),rgba(0,0,0,.12) 65%,transparent);');
      h('.player-panel__apex','order:0; transform:none;');
      h('.glass-player-heading','order:1; max-width:88%; pointer-events:none; margin:0 0 .65em; color:#fff; text-shadow:0 1px 5px rgba(0,0,0,.8);');
      h('.glass-player-heading-meta','font-size:.98em; line-height:1.35; font-weight:600; margin-bottom:.2em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;');
      h('.glass-player-heading-title','font-size:2.25em; font-weight:700; line-height:1.12; letter-spacing:-.025em; overflow:hidden; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2;');
      h('.player-panel__line-two','order:2; justify-content:space-between; margin:0 0 .85em !important; min-width:0;');
      h('.player-panel__left,.player-panel__right','width:auto; min-width:0;');
      h('.player-panel__right','justify-content:flex-end; flex-wrap:wrap;');
      h('.player-panel__box-buttons','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      h('.player-panel__box-buttons + .player-panel__box-buttons','margin-left:0 !important;');
      h('.player-panel__box-buttons .button','margin:0 .28em;');
      h('.player-panel__left .button:first-child','margin-left:0;');
      h('.player-panel__right .player-panel__box-buttons:last-child .button:last-child','margin-right:0;');
      var circle='background:rgba(255,255,255,.15) !important; border:1px solid rgba(255,255,255,.29) !important; box-shadow:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important; border-radius:50% !important; width:2.75em; height:2.75em; padding:.65em; font-size:1em !important; color:white !important;';
      h('.button,.player-panel__playpause.button,.glass-player-transport .player-panel__playpause.button',circle);
      h('.button.focus,.button.hover,.player-panel__playpause.button.focus','background:rgba(255,255,255,.96) !important; border-color:#fff !important; color:#17191d !important; outline:none;');
      h('.button:focus-visible','background:rgba(255,255,255,.96) !important; border-color:#fff !important; color:#17191d !important; outline:none;');
      h('.button svg','width:1.25em !important; height:1.25em !important;');
      h('.player-panel__quality.button','width:auto !important; border-radius:999px !important; padding:0 .7em !important;');
      h('.player-panel__line-one','order:3; flex-wrap:wrap; position:relative; align-items:center; margin:0 !important;');
      h('.player-panel__line-one .player-panel__timeline','order:-1; flex:0 0 100%; width:100%; min-width:0; height:.34em !important; margin:0 0 .55em !important; background:rgba(255,255,255,.24) !important; box-shadow:inset 0 0 0 1px rgba(255,255,255,.3) !important;');
      h('.player-panel__position > div:after','display:block; width:2px; height:.66em; border-radius:1px;');
      h('.player-panel__timeline.focus .player-panel__position > div:after','width:.65em; height:.65em; border-radius:50%;');
      h('.player-panel__timenow,.player-panel__timeend','background:transparent !important; border:0 !important; box-shadow:none !important; border-radius:0; padding:0; font-size:.86em; line-height:1.3; color:#fff; font-weight:600; text-shadow:0 1px 4px rgba(0,0,0,.9);');
      h('.player-panel__line-one .player-panel__timenow','flex:0 0 100%; text-align:center; margin:0;');
      h('.player-panel__line-one .player-panel__timeend','position:absolute; bottom:0; right:0; max-width:43%; margin:0; text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;');
      h('.glass-player-details','order:4; display:flex; align-items:center;');
      h('.glass-player-details .glass-player-details-button:not(.hide)','width:auto !important; height:auto; min-height:1.8em; padding:.36em .9em !important; margin:.6em 0 0; border-radius:999px !important; font-size:.86em !important; background:rgba(255,255,255,.18) !important;');
      h('.glass-player-details .glass-player-details-button.focus,.glass-player-details .glass-player-details-button.hover','background:#fff !important; color:#17191d !important;');
      h('.glass-player-details-button > svg,.glass-player-details-button > .tooltip','display:none !important;');
      h('.glass-player-details-button::after','content:attr(data-glass-details-label); white-space:nowrap;');
      var info=p+'.glass-player-hud-root .player-info';
      function i(sel,decl){rules.push(info+' '+sel+'{'+decl+'}');}
      i('.player-info__body','display:flex; flex-direction:column; align-items:flex-end; padding:1.6em 3.2vw !important; color:#fff; text-shadow:0 1px 5px rgba(0,0,0,.9);');
      i('.player-info__title','display:none !important;');
      i('.player-info__line','order:2; display:block;');
      i('.player-info__time','position:absolute; top:1.35em; left:3.2vw; right:auto; margin:0; padding:0;');
      i('.player-info__time span','background:transparent !important; border:0 !important; box-shadow:none !important; border-radius:0; padding:0; font-size:1.9em; font-weight:700;');
      i('.player-info__time-end','position:static; text-align:right;');
      i('.player-info__time-end span','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0; font-size:.72em;');
      i('.player-info__values','order:1; max-width:68%; justify-content:flex-end; margin:0; line-height:1.45; font-size:.78em;');
      i('.player-info__values > div','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; margin:0 0 0 .65em;');
      i('.player-info__values > div > span','font-size:1em;');
      i('.player-info__values .value--name','max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;');
      i('.player-info__values .value--pieces[data-glass-cache]','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; margin:0 0 0 .65em;');
      i('.player-info__values .value--pieces[data-glass-cache]::before','font-size:1em;');
      i('.player-info__error','order:3; max-width:68%; text-align:right;');
      rules.push(root+'.mouse--controll '+info.slice(root.length+1)+' .player-info__time,'+root+'.true--mobile '+info.slice(root.length+1)+' .player-info__time{left:4.7em;}');
      rules.push(root+'.true--mobile '+p.slice(root.length+1)+' '+hud+' .glass-player-details{display:none !important;}');
      rules.push('@media (max-width: 790px), (orientation: portrait){');
      h('.glass-player-heading','max-width:100%;');
      h('.glass-player-heading-title','font-size:1.65em;');
      h('.glass-player-heading-meta','font-size:.88em;');
      h('.button,.player-panel__playpause.button,.glass-player-transport .player-panel__playpause.button','width:2.35em; height:2.35em;');
      h('.player-panel__line-one .player-panel__timenow','flex:0 0 auto; text-align:left;');
      h('.player-panel__line-one .player-panel__timeend','position:static; margin-left:auto; max-width:70%;');
      i('.player-info__time span','font-size:1.5em;');
      i('.player-info__values','max-width:52%;');
      rules.push('}');
      rules.push(root+' .media-loading--standalone .glass-preload-skip{box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center; min-height:44px; margin:1.15em auto 0; padding:.62em 1.65em; border:1px solid rgba(255,255,255,.32); border-radius:999px; background:rgba(255,255,255,.14); color:#fff; font-size:1.05em; font-weight:600; line-height:1.2; text-align:center; cursor:pointer; outline:none;}');
      rules.push(root+' .media-loading--standalone .glass-preload-skip.focus,'+root+' .media-loading--standalone .glass-preload-skip:hover,'+root+' .media-loading--standalone .glass-preload-skip:focus-visible{background:#fff; border-color:#fff; color:#17191d;}');
      rules.push('@media (max-height:480px){'+root+' .media-loading--standalone .glass-preload-skip{margin-top:.65em;padding:.45em 1.25em;}}');
      return rules.join('\n');
    }


    // Move only existing native nodes. The original controller references and
    // click/touch handlers remain intact; restore their positions on disable.
    var playerLayout=null, playerLayoutBound=false;

    // Exact 15-second seek, independent of the native accelerating rewind
    // preference. Setting currentTime preserves pause/play state and native
    // timeupdate drives the original timeline and subtitle synchronization.
    function playerTransportAction(action,video,playlist){
      if(action==='next'){
        if(playlist&&playlist.canNext&&playlist.next&&playlist.canNext())playlist.next();
        return;
      }
      if(!video||typeof video.currentTime!=='number'||!isFinite(video.currentTime)||
        typeof video.duration!=='number'||!isFinite(video.duration)||video.duration<=0)return;
      if(action==='previous'&&video.currentTime<=3&&playlist&&playlist.prev&&playlist.position){
        if(playlist.active)playlist.active();
        if(playlist.position()>0){playlist.prev();return;}
      }
      var target=action==='previous'?0:video.currentTime+(action==='back15'?-15:15);
      if(action!=='previous'&&action!=='back15'&&action!=='forward15')return;
      try{video.currentTime=Math.max(0,Math.min(video.duration,target));}catch(e){}
    }
    function syncPlayerTransport(){
      var l=playerLayout;
      if(!l||!l.transportNext)return;
      var available=false;
      try{available=!!Lampa.PlayerPlaylist.canNext();}catch(e){}
      l.transportNext.classList.toggle('glass-player-disabled',!available);
      l.transportNext.classList.toggle('selector',available);
      l.transportNext.setAttribute('aria-disabled',available?'false':'true');
    }
    function installPlayerTransport(l,data){
      if(l.transport||data.iptv||data.iptv_player||!l.playlist||!Lampa.PlayerVideo||
        typeof Lampa.PlayerVideo.video!=='function'||!Lampa.PlayerPlaylist||
        typeof Lampa.PlayerPlaylist.canNext!=='function'||typeof Lampa.PlayerPlaylist.next!=='function'||
        typeof Lampa.PlayerPlaylist.prev!=='function'||typeof Lampa.PlayerPlaylist.position!=='function'||
        typeof $!=='function')return;
      var panel=l.panel,left=panel.querySelector('.player-panel__left');
      var play=panel.querySelector('.player-panel__playpause');
      if(!left||!play||!play.parentNode||!panel.ownerDocument)return;
      var doc=panel.ownerDocument,group=doc.createElement('div');
      group.className='player-panel__box-buttons glass-player-transport';
      var iconPrev='<path d="M5 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="m19 5-11 7 11 7Z" fill="currentColor"/>';
      var iconNext='<path d="M19 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="m5 5 11 7-11 7Z" fill="currentColor"/>';
      function seekIcon(back){
        return '<path d="'+(back?'M5 8a9 9 0 1 1-1 9M5 3v5h5':'M19 8a9 9 0 1 0 1 9M19 3v5h-5')+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="16" text-anchor="middle" font-family="Arial,sans-serif" font-size="8.5" font-weight="700" fill="currentColor">15</text>';
      }
      function make(action,label,svg,extra){
        var b=doc.createElement('div'),tip=doc.createElement('div');
        b.className='button selector glass-player-'+action+' '+extra;
        b.setAttribute('aria-label',label);
        b.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>';
        tip.className='tooltip';tip.textContent=label;b.appendChild(tip);
        $(b).on('hover:enter.glassPlayerTransport',function(){
          if(!pluginEnabled()||playerLayout!==l||b.classList.contains('glass-player-disabled'))return;
          if((action==='previous'||action==='back15'||action==='forward15')&&panel.classList.contains('panel--norewind'))return;
          try{playerTransportAction(action,Lampa.PlayerVideo.video(),Lampa.PlayerPlaylist);}catch(e){reportGlassIssue('playerTransportAction',e);}
        });
        group.appendChild(b);
        return b;
      }
      l.transport=group;l.playpause=play;l.playpauseParent=play.parentNode;l.playpauseNext=play.nextSibling;
      make('previous','В начало / предыдущая серия',iconPrev,'glass-player-restart');
      make('back15','Назад 15 сек',seekIcon(true),'glass-player-seek');
      group.appendChild(play);
      make('forward15','Вперёд 15 сек',seekIcon(false),'glass-player-seek');
      l.transportNext=make('next','Следующая серия',iconNext,'');
      left.insertBefore(group,left.firstChild);
      panel.classList.add('glass-player-transport-ready');
      syncPlayerTransport();
    }

    // Use existing playdata, not a second API request or a fabricated episode.
    function playerHudText(data,fallback){
      data=data||{};
      var card=data.card||{},series=String(card.name||data.first_title||'').trim();
      var title=String(card.title||card.name||data.first_title||fallback||data.title||'').trim();
      var ep=Number(data.episode),season=Number(data.season),episodeTitle=String(data.fname||data.title||'').trim();
      if(ep>0&&ep%1===0&&series){
        var prefix=String(ep);
        if(episodeTitle.indexOf(prefix+' / ')===0)episodeTitle=episodeTitle.slice(prefix.length+3);
        var code=(data.season!==null&&data.season!==undefined&&data.season!==''&&season>=0&&season%1===0?'S'+(season<10?'0':'')+season+' ':'')+'E'+(ep<10?'0':'')+ep;
        return {meta:series+'  |  '+code,title:episodeTitle&&episodeTitle!==series?episodeTitle:series};
      }
      return {meta:'',title:title||episodeTitle};
    }
    var playerDetailsControllerBound=false;
    function playerDetailsAvailable(){
      return !!(Lampa.PlayerFooter&&typeof Lampa.PlayerFooter.available==='function'&&Lampa.PlayerFooter.available()>0);
    }
    // Visual navigation follows the HUD: controls -> timeline -> details.
    // Keep the native rewind controller (left/right) and native player actions.
    function playerNavVisible(node){
      return !!(node&&node.classList&&!node.classList.contains('hide')&&
        node.classList.contains('selector')&&node.offsetParent!==null);
    }
    function playerNavTimeline(l){
      var node=l.panel.querySelector('.player-panel__timeline');
      return !l.panel.classList.contains('panel--norewind')&&playerNavVisible(node)?node:null;
    }
    function playerNavDetails(l){
      return playerDetailsAvailable()&&playerNavVisible(l.hudDetailsButton)?l.hudDetailsButton:null;
    }
    function playerNavCurrent(l){
      var focused=typeof Navigator!=='undefined'&&typeof Navigator.getFocusedElement==='function'?
        Navigator.getFocusedElement():null;
      return focused||l.panel.querySelector('.focus')||l.navFocused||null;
    }
    function playerNavFocus(l,row){
      var ctrl=Lampa.Controller,container,target;
      if(row==='timeline'){
        target=playerNavTimeline(l);container=l.panel.querySelector('.player-panel__line-one');
      }else if(row==='details'){
        target=playerNavDetails(l);container=l.hudDetails;
      }else{
        container=l.panel.querySelector('.player-panel__line-two');
        target=l.navLastButton;
        if(!playerNavVisible(target)||!container||!container.contains(target))
          target=l.panel.querySelector('.player-panel__playpause');
        if(!playerNavVisible(target)&&container&&container.querySelectorAll)
          target=Array.prototype.find.call(container.querySelectorAll('.selector'),playerNavVisible);
      }
      if(!target||!container)return false;
      ctrl.collectionSet(container,false,true);
      ctrl.collectionFocus(target,container,true);
      l.navRow=row;l.navFocused=target;
      return true;
    }
    function restorePlayerDetailsDown(l){
      if(!l)return;
      (l.navPatches||[]).forEach(function(p){
        if(p.controller[p.key]!==p.installed)return;
        if(p.own)p.controller[p.key]=p.previous;
        else delete p.controller[p.key];
      });
      l.navPatches=[];l.navControllers={};l.navRow=null;l.navFocused=null;
      l.navLastButton=null;l.navPending=null;
    }
    function playerNavRememberButton(l){
      var container=l.panel.querySelector('.player-panel__line-two'),node=playerNavCurrent(l);
      if(container&&node&&container.contains(node)&&playerNavVisible(node))l.navLastButton=node;
    }
    function playerNavSwitch(l,row){
      l.navPending=row;
      Lampa.Controller.toggle(row==='timeline'?'player_rewind':'player_panel');
      // toggle events are synchronous. Never carry a stale intent into a modal.
      l.navPending=null;
    }
    function playerNavHide(l){
      var skip=l.hudRoot.querySelector('.player-skip');
      // Preserve the native intro/outro action above the transport if active.
      if(playerNavVisible(skip)&&!skip.classList.contains('player-skip--preview')){
        Lampa.Controller.toggle('player_skip');return;
      }
      l.navLastButton=null;l.navRow=null;l.navFocused=null;
      if(Lampa.PlayerPanel&&typeof Lampa.PlayerPanel.toPlayer==='function')Lampa.PlayerPanel.toPlayer();
      else Lampa.Controller.toggle('player');
    }
    function syncPlayerDetailsDown(l,entered){
      var ctrl=Lampa.Controller;
      if(!l||!l.hudRoot||!ctrl||typeof ctrl.enabled!=='function'||
        typeof ctrl.collectionSet!=='function'||typeof ctrl.collectionFocus!=='function'||
        typeof ctrl.toggle!=='function')return;
      var active=ctrl.enabled(),name=active.name,c=active.controller;
      if((name!=='player_panel'&&name!=='player_rewind')||!c)return;
      if(!l.navControllers)l.navControllers={};
      if(!l.navPatches)l.navPatches=[];
      var fresh=l.navControllers[name]!==c;
      if(fresh){
        // Native show() re-registers controllers on each play item.
        l.navPatches=l.navPatches.filter(function(p){
          if(p.name!==name)return true;
          if(p.controller[p.key]===p.installed){
            if(p.own)p.controller[p.key]=p.previous;
            else delete p.controller[p.key];
          }
          return false;
        });
        l.navControllers[name]=c;
        function patch(key,action){
          var previous=c[key],installed=function(){
            if(!pluginEnabled()||playerLayout!==l||!l.hudRoot){
              if(typeof previous==='function')return previous.apply(this,arguments);
              return;
            }
            return action.apply(this,arguments);
          };
          l.navPatches.push({name:name,controller:c,key:key,previous:previous,own:Object.prototype.hasOwnProperty.call(c,key),installed:installed});
          c[key]=installed;
        }
        if(name==='player_panel'){
          patch('up',function(){
            if(l.navRow==='details'){
              if(playerNavTimeline(l))playerNavSwitch(l,'timeline');
              else playerNavFocus(l,'buttons');
            }else playerNavHide(l);
          });
          patch('down',function(){
            if(l.navRow==='details')return;
            playerNavRememberButton(l);
            if(playerNavTimeline(l))playerNavSwitch(l,'timeline');
            else if(playerNavDetails(l))playerNavFocus(l,'details');
          });
          ['left','right'].forEach(function(key){
            var original=c[key];
            patch(key,function(){
              if(l.navRow==='details')return;
              playerNavRememberButton(l);
              // Refresh only on a key press: tracks/next can become available.
              playerNavFocus(l,'buttons');
              if(typeof original==='function')original.apply(this,arguments);
              playerNavRememberButton(l);
            });
          });
        }else{
          patch('up',function(){playerNavSwitch(l,'buttons');});
          patch('down',function(){if(playerNavDetails(l))playerNavSwitch(l,'details');});
        }
      }
      if(entered||fresh){
        var row=name==='player_rewind'?'timeline':(l.navPending==='details'?'details':'buttons');
        if(name==='player_panel'&&!l.navPending)l.navLastButton=null;
        if(!playerNavFocus(l,row)&&name==='player_panel')playerNavFocus(l,'buttons');
      }
    }
    function bindPlayerDetailsController(){
      if(playerDetailsControllerBound||!Lampa.Controller||!Lampa.Controller.listener||
        typeof Lampa.Controller.listener.follow!=='function')return;
      playerDetailsControllerBound=true;
      Lampa.Controller.listener.follow('toggle',function(e){
        if(!e||!pluginEnabled()||!playerLayout)return;
        if(e.name==='player_panel'||e.name==='player_rewind'){
          try{syncPlayerDetailsDown(playerLayout,true);}catch(err){}
        }else if(e.name==='player'){
          playerLayout.navLastButton=null;playerLayout.navRow=null;playerLayout.navFocused=null;
        }
      });
    }
    function installPlayerDetails(l,body,doc){
      if(l.hudDetailsButton||!Lampa.PlayerFooter||typeof Lampa.PlayerFooter.available!=='function'||
        !Lampa.Controller||typeof Lampa.Controller.toggle!=='function'||typeof $!=='function')return;
      if(!playerDetailsAvailable())return;
      var slot=doc.createElement('div'),detail=doc.createElement('div');
      var lang=getUiLang(),label=lang==='ru'?'Сведения':lang==='uk'?'Відомості':lang==='be'?'Звесткі':'Details';
      slot.className='glass-player-details';
      detail.className='button selector glass-player-details-button';
      detail.setAttribute('data-glass-details-label',label);
      detail.setAttribute('aria-label',label);
      detail.setAttribute('role','button');
      $(detail).on('hover:enter.glassPlayerDetails',function(){
        if(pluginEnabled()&&playerLayout===l&&playerDetailsAvailable())Lampa.Controller.toggle('player_footer');
      });
      slot.appendChild(detail);body.appendChild(slot);
      l.hudDetails=slot;l.hudDetailsButton=detail;
    }

    function restorePlayerHud(l){
      if(!l||!l.hudRoot)return;
      function put(node,parent,anchor){if(node&&parent)parent.insertBefore(node,anchor&&anchor.parentNode===parent?anchor:null);}
      restorePlayerDetailsDown(l);
      if(l.hudDetailsButton&&typeof $==='function')$(l.hudDetailsButton).off('.glassPlayerDetails');
      var resolution=l.hudRoot.querySelector('.value--size');
      if(resolution)resolution.removeAttribute('data-glass-resolution-label');
      put(l.hudSubs,l.hudSubsParent,l.hudSubsNext);
      put(l.hudPlaylist,l.hudPlaylistParent,l.hudPlaylistNext);
      [l.hudHeading,l.hudDetails].forEach(function(node){if(node&&node.parentNode)node.parentNode.removeChild(node);});
      l.panel.classList.remove('glass-player-hud');
      l.hudRoot.classList.remove('glass-player-hud-root');
      l.hudRoot=l.hudHeading=l.hudMeta=l.hudTitle=l.hudDetails=l.hudDetailsButton=l.hudSubs=l.hudPlaylist=null;
    }
    function syncPlayerHud(l,root,data){
      if(!l||!root||!data||data.iptv||data.iptv_player||data.tv||!l.panel.classList.contains('glass-player-time-row')){
        restorePlayerHud(l);return;
      }
      var panel=l.panel,doc=panel.ownerDocument,body=panel.querySelector('.player-panel__body');
      var title=root.querySelector('.player-info__title'),controls=panel.querySelector('.player-panel__line-two');
      if(!doc||!body||!title||!controls||!root.querySelector('.player-info__time'))return;
      var text=playerHudText(data,title.textContent);
      if(!text.title){restorePlayerHud(l);return;}
      if(!l.hudRoot){
        l.hudRoot=root;
        var heading=doc.createElement('div'),meta=doc.createElement('div'),name=doc.createElement('div');
        heading.className='glass-player-heading';meta.className='glass-player-heading-meta';name.className='glass-player-heading-title';
        heading.appendChild(meta);heading.appendChild(name);
        body.insertBefore(heading,body.firstChild);
        l.hudHeading=heading;l.hudMeta=meta;l.hudTitle=name;
        var tracks=panel.querySelector('.player-panel__tracks'),subs=panel.querySelector('.player-panel__subs');
        if(l.playlist&&tracks&&l.playlist.parentNode===tracks.parentNode){
          l.hudPlaylist=l.playlist;l.hudPlaylistParent=l.playlist.parentNode;l.hudPlaylistNext=l.playlist.nextSibling;
          tracks.parentNode.insertBefore(l.playlist,tracks);
        }
        if(subs&&tracks&&subs.parentNode===tracks.parentNode){
          l.hudSubs=subs;l.hudSubsParent=subs.parentNode;l.hudSubsNext=subs.nextSibling;
          tracks.parentNode.insertBefore(subs,tracks.nextSibling);
        }
        root.classList.add('glass-player-hud-root');panel.classList.add('glass-player-hud');
      }
      installPlayerDetails(l,body,doc);
      syncPlayerDetailsDown(l,false);
      var resolution=root.querySelector('.value--size');
      if(resolution)resolution.setAttribute('data-glass-resolution-label',getUiLang()==='ru'?'Разр. ':'Res. ');
      if(l.hudMeta.textContent!==text.meta)l.hudMeta.textContent=text.meta;
      l.hudMeta.classList.toggle('hide',!text.meta);
      if(l.hudTitle.textContent!==text.title)l.hudTitle.textContent=text.title;
    }

    // Desktop physical input only. Give Lampa first chance to reveal its HUD;
    // use its own state machine (including the hide timer), never toggle DOM classes.
    function attachDesktopPlayerInput(root,L,w,d,live){
      if(!root || !root.addEventListener || !w || !w.addEventListener || !d || !L.PlayerPanel ||
        !L.PlayerVideo || typeof L.PlayerVideo.playpause!=='function')return;
      var desktop=!!w.electronAPI || /(?:Windows NT|Macintosh|X11|Linux x86_64)/i.test(w.navigator && w.navigator.userAgent || '');
      if(!desktop || L.Platform && L.Platform.tv && L.Platform.tv() ||
          !w.electronAPI && /Macintosh/i.test(w.navigator.userAgent) && w.navigator.maxTouchPoints>1)return;
      var pane=root.querySelector('.player-panel'),frame=null,disposed=false,held=false;
      if(!pane)return;
      function active(){
        if(disposed || !live() || !d.body.contains(root) || !L.Controller || !L.Controller.enabled)return '';
        if(d.body.classList.contains('selectbox--open') || d.body.classList.contains('keyboard-input--visible'))return '';
        var c=L.Controller.enabled(),n=c && c.name;
        return n==='player' || n==='player_panel' || n==='player_rewind' ? n : '';
      }
      function editable(node){
        return !!(node && (node.isContentEditable || node.closest &&
          node.closest('input,textarea,select,button,a[href],[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="dialog"]')));
      }
      function visible(){return pane.classList.contains('panel--visible') && root.classList.contains('player--panel-visible');}
      function show(){if(L.PlayerPanel.mousemove)L.PlayerPanel.mousemove();}
      function motion(e){
        // Lampa disables pointer events after a key press. The first mousemove
        // then targets HTML, not .player, even after its hit testing is restored.
        if(visible() || e.pointerType && e.pointerType!=='mouse' ||
           e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents || active()!=='player')return;
        if(!root.contains(e.target)){
          if(e.target!==d.documentElement && e.target!==d.body)return;
          var b=root.getBoundingClientRect();
          if(!(e.clientX>=b.left && e.clientX<b.right && e.clientY>=b.top && e.clientY<b.bottom))return;
        }
        show();
      }
      function key(e){
        var name=e.key,space=e.code==='Space'||name===' '||name==='Spacebar'||(!name && e.keyCode===32);
        if(!space && name!=='ArrowUp' && name!=='ArrowDown')return;
        if(e.defaultPrevented || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
          editable(e.target) || editable(d.activeElement))return;
        var controller=active();
        if(!controller)return;
        if(space){
          // Capture before the native document keydown, which also handles 32.
          e.preventDefault();e.stopImmediatePropagation();
          if(!held && !e.repeat){held=true;L.PlayerVideo.playpause();}
        }else if(controller==='player' && !visible() && frame===null && w.requestAnimationFrame){
          // Let native arrows select the correct row first. If they did
          // nothing, recover visibility only for this still-active player.
          frame=w.requestAnimationFrame(function(){
            frame=null;
            if(active()==='player' && !visible()){
              if(typeof L.PlayerPanel.toggle==='function')L.PlayerPanel.toggle();
              if(!visible())show();
            }
          });
        }
      }
      function up(e){if(e.code==='Space'||e.key===' '||e.key==='Spacebar'||e.keyCode===32)held=false;}
      function blur(){held=false;}
      w.addEventListener('mousemove',motion);
      w.addEventListener('keydown',key,true);w.addEventListener('keyup',up,true);w.addEventListener('blur',blur);
      return function(){
        disposed=true;if(frame!==null && w.cancelAnimationFrame)w.cancelAnimationFrame(frame);
        w.removeEventListener('mousemove',motion);
        w.removeEventListener('keydown',key,true);w.removeEventListener('keyup',up,true);w.removeEventListener('blur',blur);
      };
    }

    function restorePlayerLayout(){
      var l=playerLayout;
      if(!l)return;
      playerLayout=null;
      if(l.styleRoot && l.styleRoot.classList)l.styleRoot.classList.remove('tvd-native-player');
      if(l.detachPhysicalInput)l.detachPhysicalInput();
      restorePlayerHud(l);
      function put(node,parent,anchor){
        if(node&&parent)parent.insertBefore(node,anchor&&anchor.parentNode===parent?anchor:null);
      }
      if(l.transport){
        if(l.playpause)put(l.playpause,l.playpauseParent,l.playpauseNext);
        if(l.transport.parentNode)$(l.transport).remove();
        l.panel.classList.remove('glass-player-transport-ready');
      }
      if(l.playlist){
        put(l.playlist,l.playlistParent,l.playlistNext);
        l.playlist.classList.toggle('hide',l.playlistHidden);
        l.playlistParent.classList.remove('glass-player-next-empty');
      }
      if(l.timeline)put(l.timeline,l.timelineParent,l.timelineNext);
      if(l.qualityGroup)l.qualityGroup.classList.remove('glass-player-quality-group');
      l.panel.classList.remove('glass-player-torrent');
      l.panel.classList.remove('glass-player-time-row');
    }
    function syncPlayerPlaylistVisibility(){
      var l=playerLayout;
      if(!l||!l.playlist)return;
      var parent=l.playlistParent;
      l.playlist.classList.toggle('hide',l.playlistHidden||parent.classList.contains('hide'));
      var any=Array.prototype.some.call(parent.children,function(child){return !child.classList.contains('hide');});
      parent.classList.toggle('glass-player-next-empty',!any||!!l.transport);
      syncPlayerTransport();
    }
    function syncPlayerLayout(data){
      if(!pluginEnabled()||!data||data.iptv||data.iptv_player||data.tv){restorePlayerLayout();return;}
      var render=Lampa.Player.render(), root=render&&render[0];
      var panel=root&&root.querySelector('.player-panel');
      if(!panel)return;
      if(playerLayout&&playerLayout.panel!==panel)restorePlayerLayout();
      if(!playerLayout){
        var l={panel:panel,styleRoot:root};
        if(root.classList)root.classList.add('tvd-native-player');
        playerLayout=l;
        var line=panel.querySelector('.player-panel__line-one');
        var timeline=panel.querySelector('.player-panel__timeline');
        var end=line&&line.querySelector('.player-panel__timeend');
        if(line&&timeline&&end&&timeline.parentNode!==line){
          l.timeline=timeline;l.timelineParent=timeline.parentNode;l.timelineNext=timeline.nextSibling;
          line.insertBefore(timeline,end);
          panel.classList.add('glass-player-time-row');
        }
        var quality=panel.querySelector('.player-panel__quality');
        if(quality&&quality.parentNode&&quality.parentNode.children.length===1&&quality.parentNode.classList.contains('player-panel__box-buttons')){
          l.qualityGroup=quality.parentNode;
          l.qualityGroup.classList.add('glass-player-quality-group');
        }
        var playlist=panel.querySelector('.player-panel__playlist');
        var tracks=panel.querySelector('.player-panel__tracks');
        // If a legacy build does not expose playlist events, keep its original
        // placement rather than desynchronising its native availability.
        if(playlist&&tracks&&playlist.parentNode&&tracks.parentNode&&
           playlist.parentNode!==tracks.parentNode&&Lampa.PlayerPlaylist&&
           Lampa.PlayerPlaylist.listener&&Lampa.PlayerPlaylist.listener.follow){
          l.playlist=playlist;l.playlistParent=playlist.parentNode;l.playlistNext=playlist.nextSibling;
          l.playlistHidden=playlist.classList.contains('hide');
          tracks.parentNode.insertBefore(playlist,tracks.nextSibling);
        }
      }
      panel.classList.toggle('glass-player-torrent',!!data.torrent_hash);
      installPlayerTransport(playerLayout,data);
      syncPlayerPlaylistVisibility();
      syncPlayerHud(playerLayout,root,data);
      if(!data.iptv && !data.iptv_player && !data.tv && !playerLayout.detachPhysicalInput && typeof window!=='undefined' && typeof document!=='undefined'){
        var owner=playerLayout;
        owner.detachPhysicalInput=attachDesktopPlayerInput(root,Lampa,window,document,function(){return pluginEnabled() && playerLayout===owner;});
      }else if((data.iptv || data.iptv_player || data.tv) && playerLayout.detachPhysicalInput){
        playerLayout.detachPhysicalInput();playerLayout.detachPhysicalInput=null;
      }
    }
    function recoverPlayerLayout(error) {
      reportGlassIssue('syncPlayerLayout',error);
      try { restorePlayerLayout(); } catch(err) { reportGlassIssue('restorePlayerLayout',err); }
    }

    function bindPlayerLayout(){
      if(!Lampa.Player||!Lampa.Player.listener||!Lampa.Player.render||!Lampa.Player.playdata)return;
      bindPlayerDetailsController();
      if(!playerLayoutBound){
        playerLayoutBound=true;
        var sync=function(data){
          try { syncPlayerLayout(data); }
          catch(e) { recoverPlayerLayout(e); }
        };
        Lampa.Player.listener.follow('start',sync);
        Lampa.Player.listener.follow('ready',sync);
        Lampa.Player.listener.follow('destroy',function(){try{restorePlayerLayout();}catch(e){reportGlassIssue('restorePlayerLayout',e);}});
        if(Lampa.PlayerPlaylist&&Lampa.PlayerPlaylist.listener&&Lampa.PlayerPlaylist.listener.follow){
          Lampa.PlayerPlaylist.listener.follow('set',function(){if(pluginEnabled())try{syncPlayerPlaylistVisibility();}catch(e){reportGlassIssue('syncPlayerPlaylistVisibility',e);}});
        }
      }
      try{syncPlayerLayout(Lampa.Player.playdata());}catch(e){recoverPlayerLayout(e);}
    }

    // Remember explicit audio choices only inside the same torrent and backend.
    // Native track setters are used; no polling, probing or transport requests.
    var PLAYER_AUDIO_REMEMBER_KEY = 'appletv_agnative_duplicate_player_audio_remember';
    var PLAYER_AUDIO_PREFS_KEY = 'appletv_agnative_duplicate_player_audio_prefs_v1';
    var playerAudioBound = false, playerAudioState = null;

    function playerAudioEnabled(){
      var value=Lampa.Storage.get(PLAYER_AUDIO_REMEMBER_KEY,true);
      return value!==false&&value!=='false'&&value!=='off'&&value!==0&&value!=='0';
    }
    function playerAudioScope(data){
      if(!data||data.iptv||data.iptv_player||data.tv||data.voiceovers&&data.voiceovers.length)return null;
      var hash=String(data.torrent_hash||'').trim().toLowerCase();
      if(!/^[a-f0-9]{40}$|^[a-f0-9]{64}$/.test(hash))return null;
      return {hash:hash,mode:String(data.url||'').indexOf('/gst/')>=0?'gst':'direct'};
    }
    function playerAudioText(value){
      if(typeof value!=='string'&&typeof value!=='number')return '';
      return String(value).trim().toLowerCase().replace(/\s+/g,' ').slice(0,180);
    }
    function playerAudioIdentity(track){
      if(!track||track.onSelect||track.src||track.playing!==undefined)return null;
      var name=playerAudioText(track.name),label=playerAudioText(track.label);
      if(name==='[ext]'||label.indexOf('[ext]')===0)return null;
      var lang=playerAudioText(track.language||track.lang).replace(/_/g,'-');
      var aliases={rus:'ru',eng:'en',ukr:'uk',bel:'be',deu:'de',ger:'de',fra:'fr',fre:'fr',spa:'es',jpn:'ja'};
      lang=aliases[lang]||lang;
      if(/^(und|unknown|неизвестно|undefined|0)$/.test(lang))lang='';
      // Generic names and numerical IDs are not evidence of the same dub.
      if(/^(?:(?:audio|track|аудио|дорожка)\s*#?\d*|\d+|unknown|неизвестно|original|оригинал)$/.test(name))name='';
      if(/^(?:(?:audio|track|аудио|дорожка)\s*#?\d*|\d+|unknown|неизвестно)$/.test(label))label='';
      if(!lang&&!label&&!name)return null;
      var extra=track.extra||{};
      return {lang:lang,label:label,name:name,codec:playerAudioText(extra.fourCC),channels:playerAudioText(extra.channels)};
    }
    function playerAudioMatch(tracks,identity){
      if(!identity||!Array.isArray(tracks))return null;
      var matches=[],languageCount=0;
      tracks.forEach(function(track){
        var id=playerAudioIdentity(track);
        if(!id)return;
        if(identity.lang&&id.lang===identity.lang)languageCount++;
        if(id.lang===identity.lang&&id.label===identity.label&&id.name===identity.name&&
           id.codec===identity.codec&&id.channels===identity.channels)matches.push(track);
      });
      // An unlabeled language alone is useful only if unambiguous in the
      // complete list. Never use the numeric index, even within one torrent.
      if(!identity.label&&!identity.name&&languageCount!==1)return null;
      return matches.length===1?matches[0]:null;
    }
    function playerAudioPrefs(){
      var items=Lampa.Storage.get(PLAYER_AUDIO_PREFS_KEY,[]);
      return Array.isArray(items)?items.filter(function(item){
        return item&&typeof item.hash==='string'&&item.identity&&(item.mode==='direct'||item.mode==='gst');
      }).slice(-100):[];
    }
    function playerAudioRead(scope){
      var items=playerAudioPrefs();
      for(var i=items.length-1;i>=0;i--)
        if(items[i].hash===scope.hash&&items[i].mode===scope.mode)return items[i].identity;
      return null;
    }
    function playerAudioSave(scope,identity){
      var items=playerAudioPrefs(),next=items.filter(function(item){return item.hash!==scope.hash||item.mode!==scope.mode;});
      if(identity)next.push({hash:scope.hash,mode:scope.mode,identity:identity});
      next=next.slice(-100);
      if(JSON.stringify(items)!==JSON.stringify(next))Lampa.Storage.set(PLAYER_AUDIO_PREFS_KEY,next);
    }
    function currentPlayerAudioState(data){
      if(!playerAudioState||playerAudioState.data!==data)playerAudioState={data:data,tracks:null,done:false};
      return playerAudioState;
    }
    function restorePlayerAudio(tracks){
      if(!pluginEnabled()||!Array.isArray(tracks)||!tracks.length)return;
      var data=Lampa.Player.playdata(),scope=playerAudioScope(data);
      if(!scope)return;
      var state=currentPlayerAudioState(data);
      state.tracks=tracks;
      if(!playerAudioEnabled()||state.done)return;
      var identity=playerAudioRead(scope),target=playerAudioMatch(tracks,identity);
      if(!target)return;
      // Guard against reentrant setTracks during a native GST switch.
      state.done=true;
      if(target.enabled===true||(target.enabled===undefined&&target.selected===true))return;
      try{
        target.enabled=true;
        tracks.forEach(function(track){
          if(track!==target){track.enabled=false;track.selected=false;}
        });
        target.selected=true;
      }catch(e){}
    }
    // Separate records keep old audio choices intact. Never persist URLs,
    // menu positions, track numbers, subtitle text or session references.
    var subtitlePrefsKey='appletv_agnative_duplicate_player_subtitle_prefs_v1',subtitleSession=null;
    function subtitleScope(data){
      if(!data || data.iptv || data.iptv_player || data.tv)return '';
      var hash=String(data.torrent_hash||'').trim().toLowerCase();
      return /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(hash)?hash:'';
    }
    function subtitleIdentity(t){
      if(!t || t.index===-1 || t.onSelect)return null;
      var lang=playerAudioText(t.language||t.lang).replace(/_/g,'-');
      var aliases={rus:'ru',eng:'en',ukr:'uk',bel:'be',deu:'de',ger:'de',fra:'fr',fre:'fr',spa:'es',jpn:'ja'};
      if(Object.prototype.hasOwnProperty.call(aliases,lang))lang=aliases[lang];
      if(!/^[a-z]{2,3}(-[a-z0-9]+)*$/.test(lang)||lang==='und')lang='';
      var label=playerAudioText(t.label);
      if(/[:][/][/]|[?]|^((mkv|track|subtitles?|дорожка|субтитры) *#? *)?\d+$/.test(label))label='';
      if(!lang&&!label)return null;
      var codec=playerAudioText(t._glassCodec || (t.ass?'ass':'')).replace(/^s_text\//,'');
      return {lang:lang,label:label,codec:codec};
    }
    function subtitleMatch(list,id){
      if(!id || id.off)return null;
      var matches=list.filter(function(t){
        var a=subtitleIdentity(t);
        return a && a.lang===id.lang && a.label===id.label && (!id.codec || !a.codec || a.codec===id.codec);
      });
      return matches.length===1?matches[0]:null;
    }
    function subtitlePrefs(){
      var a=Lampa.Storage.get(subtitlePrefsKey,[]);
      return Array.isArray(a)?a.filter(function(x){return x && x.choice && typeof x.hash==='string';}).slice(-100):[];
    }
    function rememberSubtitle(menu,data){
      var state=subtitleSession,select=menu.onSelect;
      if(!state || state.data!==data || !playerAudioEnabled() || menu.__glassRememberSub ||
         typeof select!=='function' || !menu.items.some(function(t){return t && t.index!==-1 && state.items.indexOf(t)>=0;}))return;
      menu.__glassRememberSub=true;
      menu.onSelect=function(t){
        var result=select.apply(this,arguments);
        if(!t || !pluginEnabled() || state!==subtitleSession || Lampa.Player.playdata()!==data ||
           !playerAudioEnabled() || menu.items.indexOf(t)<0)return result;
        try{
          var choice=t.index===-1?{off:true}:subtitleIdentity(t);
          if(t.index!==-1 && subtitleMatch(state.items,choice)!==t)choice=null;
          var old=subtitlePrefs(),next=old.filter(function(x){return x.hash!==state.hash;});
          if(choice)next.push({hash:state.hash,choice:choice});
          next=next.slice(-100);
          if(JSON.stringify(old)!==JSON.stringify(next))Lampa.Storage.set(subtitlePrefsKey,next);
        }catch(e){}
        return result;
      };
    }
    function restoreSubtitle(items){
      if(!pluginEnabled() || !Array.isArray(items))return;
      var data=Lampa.Player.playdata(),hash=subtitleScope(data);
      if(!hash || !items.length){subtitleSession=null;return;}
      if(subtitleSession && subtitleSession.data===data && subtitleSession.items===items)return;
      subtitleSession={data:data,hash:hash,items:items};
      if(!playerAudioEnabled())return;
      var prefs=subtitlePrefs(),choice;
      for(var i=prefs.length-1;i>=0;i--)if(prefs[i].hash===hash){choice=prefs[i].choice;break;}
      if(!choice)return;
      var target=subtitleMatch(items,choice);
      if(!choice.off && !target)return;
      items.forEach(function(t){
        if(t && t!==target && !t.onSelect){t.mode='disabled';t.selected=t.index===-1 && !!choice.off;}
      });
      if(target){target.selected=true;target.mode='showing';}
      if(Lampa.PlayerPanel.listener && Lampa.PlayerPanel.listener.send)
        Lampa.PlayerPanel.listener.send('subsview',{status:!!target});
      if(target && target._glassMkv && typeof integratedMkvSubtitles!=='undefined' && integratedMkvSubtitles)
        integratedMkvSubtitles.restore(target);
    }
    function playerAudioLabels(){
      var lang=getUiLang();
      return lang==='ru'?['Запоминать озвучку и субтитры','Только для этой раздачи']:
        lang==='uk'?['Запам’ятовувати озвучення й субтитри','Лише для цієї роздачі']:
        lang==='be'?['Запамінаць агучванне і субцітры','Толькі для гэтай раздачы']:
        ['Remember audio and subtitles','For the same torrent only'];
    }
    function playerAudioSelectMenu(menu){
      if(!pluginEnabled()||!menu||!Array.isArray(menu.items)||!Lampa.Lang||typeof Lampa.Lang.translate!=='function')return;
      var data=Lampa.Player.playdata();
      if(!data||data.iptv||data.iptv_player||data.tv)return;
      var lang=Lampa.Lang;
      if(menu.title===lang.translate('player_subs'))return rememberSubtitle(menu,data);
      if(menu.title===lang.translate('title_settings')&&['size','speed','share','subs'].every(function(method){
        return menu.items.some(function(item){return item&&item.method===method;});
      })){
        if(menu.items.some(function(item){return item&&item.method==='glass_remember_audio';}))return;
        var labels=playerAudioLabels();
        menu.items.push({method:'glass_remember_audio',title:labels[0],subtitle:labels[1],
          checkbox:true,checked:playerAudioEnabled(),onCheck:function(item){
            if(!pluginEnabled()||Lampa.Player.playdata()!==data)return;
            Lampa.Storage.set(PLAYER_AUDIO_REMEMBER_KEY,!!item.checked);
            // Do not change audio while the user is in the settings menu.
            currentPlayerAudioState(data).done=true;
          }});
        return;
      }
      var scope=playerAudioScope(data),state=playerAudioState;
      if(!scope||!playerAudioEnabled()||!state||state.data!==data||state.tracks!==menu.items||
         menu.title!==lang.translate('player_tracks')||typeof menu.onSelect!=='function'||menu.__glassRememberAudio)return;
      menu.__glassRememberAudio=true;
      var nativeSelect=menu.onSelect;
      menu.onSelect=function(track){
        var result=nativeSelect.apply(this,arguments);
        if(!pluginEnabled()||!playerAudioEnabled()||Lampa.Player.playdata()!==data||playerAudioState!==state)return result;
        try{
          if(menu.items.indexOf(track)<0)return result;
          state.done=true;
          var id=playerAudioIdentity(track);
          // A manual ambiguous/external choice invalidates the old preference
          // instead of silently restoring a different dub next time.
          playerAudioSave(scope,playerAudioMatch(menu.items,id)===track?id:null);
        }catch(e){}
        return result;
      };
    }
    function bindPlayerAudioMemory(){
      if(playerAudioBound||!Lampa.Player||typeof Lampa.Player.playdata!=='function'||!Lampa.Player.listener||
         !Lampa.PlayerPanel||typeof Lampa.PlayerPanel.setTracks!=='function'||
         !Lampa.Select||!Lampa.Select.listener||typeof Lampa.Select.listener.follow!=='function')return;
      var panel=Lampa.PlayerPanel,nativeSet=panel.setTracks;
      panel.setTracks=function(tracks){
        var result=nativeSet.apply(this,arguments);
        try{restorePlayerAudio(tracks);}catch(e){reportGlassIssue('restorePlayerAudio',e);}
        return result;
      };
      playerAudioBound=true;
      if(Lampa.PlayerVideo && Lampa.PlayerVideo.listener && Lampa.PlayerVideo.listener.follow)
        Lampa.PlayerVideo.listener.follow('subs',function(e){
          try{
            if(typeof integratedMkvSubtitles!=='undefined' && integratedMkvSubtitles && integratedMkvSubtitles.ownsMenu() && e && e.subs &&
               !e.subs.some(function(t){return t && t._glassMkv;}))return;
            restoreSubtitle(e && e.subs);
          }catch(err){}
        });
      Lampa.Player.listener.follow('start',function(){playerAudioState=null;subtitleSession=null;});
      Lampa.Player.listener.follow('destroy',function(){playerAudioState=null;subtitleSession=null;});
      Lampa.Select.listener.follow('preshow',function(e){try{playerAudioSelectMenu(e&&e.active);}catch(err){}});
    }

    // Reuse the native /cache and /gst/.../heartbeat responses. No polling,
    // extra requests, changes to TorrServer or interception of native callbacks.
    function formatPlayerCache(data){
      if(!data||typeof data.Filled!=='number'||typeof data.Capacity!=='number'||
        !isFinite(data.Filled)||!isFinite(data.Capacity)||data.Filled<0||data.Capacity<=0)return '';
      var mib=1024*1024;
      return Math.round(data.Filled/mib)+'/'+Math.round(data.Capacity/mib)+' МБ ('+Math.round(data.Filled/data.Capacity*100)+'%)';
    }
    function playerTorrentStat(data,ru){
      var t=data&&(data.Torrent||data);
      if(!t||typeof t!=='object')return null;
      function count(v){return typeof v==='number'&&isFinite(v)&&v>=0?String(Math.floor(v)):'—';}
      function number(v){return String(Math.round(v*100)/100);}
      var speed=t.download_speed,rate=typeof speed==='number'&&isFinite(speed)&&speed>=0?
        number(speed*8/1000000)+(ru?' Мбит/с (':' Mbps (')+number(speed/1000000)+(ru?' МБ/с)':' MB/s)'):'';
      var hasPeers=['active_peers','total_peers','connected_seeders'].some(function(k){return typeof t[k]==='number'&&isFinite(t[k])&&t[k]>=0;});
      var status=typeof t.stat_string==='string'&&t.stat_string.trim()?t.stat_string.trim().slice(0,60):'';
      return {label:(status|| (ru?'Статус торрента':'Torrent status'))+' | '+(ru?'Пиры·Сиды ':'Peers·Seeds '),
        peers:hasPeers?count(t.active_peers)+' / '+count(t.total_peers)+' · '+count(t.connected_seeders):'',speed:rate};
    }
    function compactPlayerCache(value,ru){
      if(!value)return '';
      var m=value.match(/^(\d+)\/\d+ МБ \((\d+)%\)$/);
      return m?(ru?'| Кэш ':'| Cache ')+m[1]+(ru?' МБ (':' MB (')+m[2]+'%)':'';
    }
    function bindPlayerCache(){
      if(playerCacheBound||!Lampa.Player||!Lampa.Player.listener||!Lampa.Player.render||
        !Lampa.Player.playdata||!Lampa.Torserver||!Lampa.Torserver.url||!Lampa.Listener||typeof WeakMap==='undefined')return;
      playerCacheBound=true;
      var pending=new WeakMap(), generation=0, seq=0, latest=0,latestStat=0;
      function russian(){return typeof getUiLang!=='function'||getUiLang()==='ru';}
      function attr(selector,key,value){
        try{var render=Lampa.Player.render(),node=render&&render.find&&render.find(selector)[0];if(!node)return;
          if(value){if(node.getAttribute(key)!==value)node.setAttribute(key,value);}else node.removeAttribute(key);
        }catch(e){}
      }
      function writeStat(data){
        var stat=playerTorrentStat(data,russian());
        attr('.player-info__values .value--stat','data-glass-peers',stat&&stat.peers);
        attr('.player-info__values .value--stat','data-glass-peers-label',stat&&stat.peers&&stat.label);
        attr('.player-info__values .value--speed','data-glass-speed',stat&&stat.speed&&('| '+stat.speed));
      }
      function write(value){
        try{
          var render=Lampa.Player.render();
          var node=render&&render.find&&render.find('.player-info__values .value--pieces')[0];
          if(!node)return;
          if(value){if(node.getAttribute('data-glass-cache')!==value)node.setAttribute('data-glass-cache',value);}
          else node.removeAttribute('data-glass-cache');
          attr('.player-info__values .value--pieces','data-glass-cache-compact',compactPlayerCache(value,russian()));
        }catch(e){}
      }
      function reset(){generation++;latest=0;latestStat=0;write('');writeStat(null);}
      Lampa.Player.listener.follow('start',reset);
      Lampa.Player.listener.follow('destroy',reset);
      Lampa.Listener.follow('request_before',function(e){
        if(!pluginEnabled()||!e||!e.params)return;
        try{
          var work=Lampa.Player.playdata(), params=e.params, hash=work&&work.torrent_hash;
          if(!hash||typeof params.url!=='string')return;
          hash=String(hash).toLowerCase();
          var base=String(Lampa.Torserver.url()).replace(/\/+$/,'');
          if(!base)return;
          var match=false,kind='cache';
          if(params.url===base+'/cache'){
            var post=typeof params.post_data==='string'?JSON.parse(params.post_data):params.post_data;
            match=post&&post.action==='get'&&String(post.hash||'').toLowerCase()===hash;
          }else if(params.url.indexOf(base+'/gst/')===0){
            match=params.url.slice(base.length+5).toLowerCase()===hash+'/heartbeat';kind='both';
          }else if(typeof work.url==='string'&&work.url.indexOf(base+'/stream/')===0){
            var statUrl=work.url.replace(/&(preload|play)(?=&|$)/,'&stat');
            match=statUrl!==work.url&&params.url===statUrl;kind='stat';
          }
          if(match)pending.set(params,{work:work,hash:hash,generation:generation,seq:++seq,kind:kind});
        }catch(err){}
      });
      function finish(e,failed){
        if(!e||!e.params)return;
        var request=pending.get(e.params);
        if(!request)return;
        pending.delete(e.params);
        if(!pluginEnabled()||request.generation!==generation||Lampa.Player.playdata()!==request.work)return;
        var data=e.data,t=data&&(data.Torrent||data);
        if((data&&data.Hash&&String(data.Hash).toLowerCase()!==request.hash)||(t&&t.Hash&&String(t.Hash).toLowerCase()!==request.hash))return;
        if(request.kind!=='stat'&&request.seq>=latest){latest=request.seq;write(failed?'':formatPlayerCache(data));}
        if(request.kind!=='cache'&&request.seq>=latestStat){latestStat=request.seq;writeStat(failed?null:data);}
      }
      Lampa.Listener.follow('request_secuses',function(e){try{finish(e,false);}catch(err){}});
      Lampa.Listener.follow('request_error',function(e){try{finish(e,true);}catch(err){}});
    }
    var playerCacheBound=false;
    // BEGIN PRELOAD SKIP
    // Native Torrent.preload keeps its continuation private. The verified
    // native completion handler already proceeds when preload size is absent.
    // Invoke that local continuation only on an explicit skip; do not modify
    // responses, fake progress, issue another request or recreate Player.play.
    var torrentPreloadSkipBound=false,torrentPreloadSkip=null;

    function torrentPreloadUrl(options){
      var data=options&&options.media;
      if(!data||!data.torrent_hash||typeof data.url!=='string'||!Lampa.Torserver||typeof Lampa.Torserver.url!=='function')return '';
      var base=String(Lampa.Torserver.url()||'').replace(/\/+$/,'');
      var url=data.url,query=url.indexOf('?');
      if(!base||url.indexOf(base+'/stream/')!==0||query<0)return '';
      var fields=url.slice(query+1).split('&'),link='',index='';
      fields.forEach(function(field){
        if(field.indexOf('link=')===0)link=field.slice(5);
        if(field.indexOf('index=')===0)index=field.slice(6);
      });
      if(fields.indexOf('preload')<0||fields.indexOf('play')>=0||fields.indexOf('stat')>=0||!/^\d+$/.test(index))return '';
      try{if(decodeURIComponent(link).toLowerCase()!==String(data.torrent_hash).toLowerCase())return '';}catch(e){return '';}
      return url;
    }

    function stopPreloadSkipCapture(state){
      if(state&&state.capture){
        try{Lampa.Listener.remove('request_before',state.capture);}catch(e){}
        state.capture=null;
      }
    }

    function clearTorrentPreloadSkip(resetFocus){
      var state=torrentPreloadSkip;
      if(!state)return;
      torrentPreloadSkip=null;
      stopPreloadSkipCapture(state);
      if(state.controller&&state.patches){
        state.patches.forEach(function(p){
          if(state.controller[p.key]!==p.installed)return;
          if(p.own)state.controller[p.key]=p.previous;
          else delete state.controller[p.key];
        });
      }
      if(state.button&&state.button.parentNode)state.button.parentNode.removeChild(state.button);
      if(state.buttonRow&&state.buttonRow.parentNode)state.buttonRow.parentNode.removeChild(state.buttonRow);
      state.finish=null;state.request=null;
      if(resetFocus&&state.controller){
        try{
          var active=Lampa.Controller.enabled();
          if(active.name==='loading'&&active.controller===state.controller)Lampa.Controller.clear();
        }catch(e){}
      }
    }

    function skipTorrentPreload(state){
      if(torrentPreloadSkip!==state||state.claimed||!state.finish||!pluginEnabled())return;
      var active=Lampa.Controller.enabled();
      if(active.name!=='loading'||active.controller!==state.controller||!state.button||
        !state.button.parentNode||!state.layer.parentNode)return;
      state.claimed=true;
      var finish=state.finish,request=state.request;
      try{
        // No preload_size is the native "no wait" branch. Only this private
        // request callback receives the control signal; server metrics stay real.
        finish.call(request,{});
      }catch(e){}
      if(torrentPreloadSkip===state){
        // Unsupported/new native implementation: leave its original loading
        // controller and cancel path intact rather than launching a second player.
        clearTorrentPreloadSkip(true);
        try{if(Lampa.Noty&&Lampa.Noty.show)Lampa.Noty.show(getUiLang()==='ru'?'Не удалось пропустить предзагрузку':'Unable to skip preloading');}catch(e){}
      }
    }

    function mountTorrentPreloadSkip(state){
      if(torrentPreloadSkip!==state||!pluginEnabled()||!state.finish||!state.layer.parentNode)return false;
      var ctrl=Lampa.Controller,active=ctrl.enabled();
      if(active.name!=='loading'||!active.controller||typeof active.controller.back!=='function')return false;
      var content=state.layer.querySelector('.media-loading__content');
      if(!content)return false;
      var button=document.createElement('div'),lang=getUiLang();
      var label=lang==='ru'?'Пропустить':lang==='uk'?'Пропустити':lang==='be'?'Прапусціць':'Skip';
      button.className='selector glass-preload-skip';
      button.setAttribute('role','button');button.setAttribute('aria-label',label);
      button.textContent=label;
      state.button=button;state.controller=active.controller;state.patches=[];
      function patch(key,fn){
        var c=state.controller;
        state.patches.push({key:key,own:Object.prototype.hasOwnProperty.call(c,key),previous:c[key],installed:fn});
        c[key]=fn;
      }
      function focus(){
        if(torrentPreloadSkip!==state)return;
        ctrl.collectionSet(state.layer);
        ctrl.collectionFocus(button,state.layer);
      }
      var skip=function(){skipTorrentPreload(state);};
      // Native Loading cancels on directional keys. With one actionable
      // button, directions keep focus, OK starts playback, Back still cancels.
      patch('toggle',focus);
      patch('enter',skip);
      ['up','down','left','right'].forEach(function(key){patch(key,focus);});
      $(button).on('hover:enter.glassPreloadSkip',skip);
      $(button).on('click.glassPreloadSkip',function(e){
        // The entire native loading layer is a cancel target on click.
        e.stopPropagation();
        skip();
      });
      var status=state.layer.querySelector('.media-loading__status');
      if(status){
        // Dedicated last row, not an incidental wrap of the status values.
        var row=document.createElement('div');
        row.className='glass-preload-skip-row';
        state.buttonRow=row;
        row.appendChild(button);
        status.appendChild(row);
      }else content.appendChild(button);
      focus();
      return true;
    }

    function bindTorrentPreloadSkip(){
      if(torrentPreloadSkipBound||!Lampa.Loading||typeof Lampa.Loading.start!=='function'||
        typeof Lampa.Loading.stop!=='function'||!Lampa.Listener||typeof Lampa.Listener.follow!=='function'||
        typeof Lampa.Listener.remove!=='function'||!Lampa.Controller||typeof Lampa.Controller.enabled!=='function'||
        typeof Lampa.Controller.collectionSet!=='function'||typeof Lampa.Controller.collectionFocus!=='function'||
        typeof Lampa.Controller.clear!=='function'||typeof $!=='function')return;
      var loading=Lampa.Loading,nativeStart=loading.start,nativeStop=loading.stop;
      loading.start=function(cancel,text,options){
        clearTorrentPreloadSkip(true);
        var result=nativeStart.apply(this,arguments);
        if(!pluginEnabled())return result;
        try{
          var url=torrentPreloadUrl(options),active=Lampa.Controller.enabled();
          if(!url||active.name!=='loading'||!document.body)return result;
          var layer=document.body.querySelector('.media-loading--standalone');
          if(!layer||!layer.querySelector('.media-loading__content'))return result;
          var state={url:url,layer:layer,claimed:false};
          torrentPreloadSkip=state;
          state.capture=function(e){
            if(torrentPreloadSkip!==state)return;
            var params=e&&e.params;
            if(!params||params.url!==state.url||params.post_data||typeof params.complite!=='function')return;
            stopPreloadSkipCapture(state);
            state.finish=params.complite;state.request=params;
            try{if(!mountTorrentPreloadSkip(state))clearTorrentPreloadSkip(true);}
            catch(err){clearTorrentPreloadSkip(true);}
          };
          // Only during this loading session, until its first matching native
          // /stream?...&preload request. No permanent network listener.
          Lampa.Listener.follow('request_before',state.capture);
        }catch(e){clearTorrentPreloadSkip(true);}
        return result;
      };
      loading.stop=function(){
        clearTorrentPreloadSkip(false);
        return nativeStop.apply(this,arguments);
      };
      torrentPreloadSkipBound=true;
    }
    // END PRELOAD SKIP

    // BEGIN MKV SUBTITLE FALLBACK
    // Opt-in MKV source for the native Lampa subtitle button.
    function createMkvSubtitleFallback(L, win, doc, enabled) {
      if(!L || win.lampaMkvSubtitles || !win.TextDecoder || !win.fetch || !win.AbortController || !win.URL ||
         !L.PlayerVideo || typeof L.PlayerVideo.video!=='function' || !L.PlayerVideo.listener ||
         !L.Player || !L.Player.listener || !L.Select || !L.Select.listener || !L.Lang || !L.Storage) return null;
      var key='glass_duplicate_mkv_subtitles',player=L.Player.listener;
      if(typeof player.send!=='function' || typeof L.Player.playdata!=='function' ||
         typeof L.Storage.set!=='function' || typeof L.Storage.get!=='function')return null;
      var messages={
        ru:['Искать субтитры в MKV через Glass','Для всех раздач MKV вместо штатного поиска. Язык выбирается кнопкой «Субтитры».','В файле не найдены текстовые субтитры','Не удалось прочитать субтитры MKV. Повторите поиск переключателем в меню плеера.','Штатный поиск запустится при следующем открытии видео','Выберите доступные штатные субтитры кнопкой «Субтитры»'],
        uk:['Шукати субтитри в MKV через Glass','Для всіх MKV замість штатного пошуку. Мову можна вибрати кнопкою «Субтитри».','У файлі не знайдено текстових субтитрів','Не вдалося прочитати субтитри MKV. Повторіть пошук перемикачем у меню плеєра.','Штатний пошук запуститься під час наступного відкриття відео','Виберіть доступні штатні субтитри кнопкою «Субтитри»'],
        be:['Шукаць субцітры ў MKV праз Glass','Для ўсіх MKV замест штатнага пошуку. Мову выбірайце кнопкай «Субцітры».','Тэкставыя субцітры не знойдзены','Не ўдалося прачытаць субцітры MKV. Паўтарыце пошук пераключальнікам у меню плэера.','Штатны пошук запусціцца пры наступным адкрыцці відэа','Выберыце даступныя штатныя субцітры кнопкай «Субтытры»'],
        en:['Find MKV subtitles with Glass','Replace the default search for all MKV torrents. Choose a language with the Subtitles button.','No indexed text subtitles found','Could not read MKV subtitles. Retry using the switch in the player menu.','Default search resumes next time you open a video','Choose an available native track using the Subtitles button']
      };
      function label(i){
        var lang=typeof getUiLang==='function'?getUiLang():L.Storage.get('language','ru');
        return (messages[lang]||messages.en)[i];
      }
      function notify(i){if(L.Noty && L.Noty.show)L.Noty.show(label(i));}
      function preferred(){
        var v=L.Storage.get(key,false);
        return v===true || v==='true' || v===1 || v==='1';
      }
      var decoder=new win.TextDecoder('utf-8'), active=null, publishing=false, serial=0, recovery=null, lastAuto=null;
      var events=L.PlayerVideo.listener;
      if(!events.follow || !events.send || !L.Player.listener.follow || !L.Select.listener.follow)return null;

      function vint(b,p,id){
        if(p<0 || p>=b.length || !b[p])return null;
        var n=1,bit=128;
        while(!(b[p]&bit)){bit>>=1;n++;}
        if(n>(id?4:8) || p+n>b.length)return null;
        var v=id?b[p]:b[p]&(bit-1), unknown=!id && v===bit-1;
        for(var i=1;i<n;i++){v=v*256+b[p+i];unknown=unknown && b[p+i]===255;}
        if(!unknown && (!isFinite(v) || v>9007199254740991))return null;
        return {value:unknown?Infinity:v,width:n};
      }
      function elements(b,parent,tag){
        var out=[],p=parent?parent[0]:0,end=Math.min(parent?parent[1]:b.length,b.length);
        while(p<end){
          var id=vint(b,p,true),size=id && vint(b,p+id.width,false);
          if(!id || !size)break;
          var start=p+id.width+size.width,finish=start+size.value;
          if(finish>9007199254740991 && finish!==Infinity || parent && finish>parent[1])break;
          if(id.value===tag)out.push([start,finish]);
          if(finish>end || finish<=p)break;
          p=finish;
        }
        return out;
      }
      function field(b,parent,tag){
        var a=parent && elements(b,parent,tag)[0];
        if(!a || a[1]>b.length || a[1]-a[0]>8)return -1;
        var v=0;
        for(var p=a[0];p<a[1];p++)v=v*256+b[p];
        return v<=9007199254740991?v:-1;
      }
      function trackText(b,parent,tag){
        var a=parent && elements(b,parent,tag)[0];
        return a && a[1]<=b.length && a[1]-a[0]<=4096?decoder.decode(b.subarray(a[0],a[1])).replace(/[<>\x00-\x1f]/g,'').trim().slice(0,100):'';
      }
      function header(b){
        // Require an actual Matroska EBML container before any tail request.
        if(!elements(b,null,0x1a45dfa3).length)return null;
        var seg=elements(b,null,0x18538067)[0];
        if(!seg)return null;
        var seek=elements(b,seg,0x114d9b74)[0],tracks=elements(b,seg,0x1654ae6b)[0],pos=-1;
        if(!seek || !tracks || tracks[1]>b.length)return null;
        var list=[],byId=Object.create(null),slot=0;
        elements(b,tracks,0xae).forEach(function(entry){
          if(field(b,entry,0x83)!==17)return;
          var codec=trackText(b,entry,0x86),index=slot++,id=field(b,entry,0xd7);
          if(id<=0 || !/^(S_TEXT\/UTF8|S_TEXT\/ASS|S_TEXT\/SSA)$/.test(codec))return;
          list.push(byId[id]={index:index,id:id,codec:codec,language:trackText(b,entry,0x22b59d)||trackText(b,entry,0x22b59c),
            label:trackText(b,entry,0x536e)||'MKV '+(index+1),rows:[],_glassMkv:true});
        });
        if(!list.length)return null;
        elements(b,seek,0x4dbb).forEach(function(a){if(field(b,a,0x53ab)===0x1c53bb6b)pos=field(b,a,0x53ac);});
        if(pos<0 || seg[0]+pos>=seg[1])return null;
        var scale=field(b,elements(b,seg,0x1549a966)[0],0x2ad7b1);
        return {base:seg[0],end:seg[1],offset:seg[0]+pos,scale:scale>0?scale/1000000:1,list:list,byId:byId};
      }
      function parseCues(b,h){
        var cues=elements(b,null,0x1c53bb6b)[0],count=0;
        if(!cues || cues[1]>b.length)return [];
        elements(b,cues,0xbb).forEach(function(a){
          var time=field(b,a,0xb3);
          if(time<0)return;
          elements(b,a,0xb7).forEach(function(r){
            var track=h.byId[field(b,r,0xf7)];
            if(!track || count>=40000)return;
            var cluster=field(b,r,0xf1),rel=field(b,r,0xf0),duration=field(b,r,0xb2),offset=h.base+cluster+rel;
            if(cluster<0 || rel<0 || offset>=h.end || offset>9007199254740980)return;
            count++;
            var ms=duration>0?duration*h.scale:0;
            track.lookback=Math.max(track.lookback||60000,ms);
            track.rows.push({time:time*h.scale,offset:offset,duration:ms});
          });
        });
        if(count>=40000)return [];
        return h.list.filter(function(t){t.rows.sort(function(a,b){return a.time-b.time;});return t.rows.length;});
      }
      function parseBlock(b,row,track,scale){
        // CueRelativePosition is relative to the cluster payload, so the
        // range begins just before the BlockGroup (cluster ID + size = 5..12).
        for(var p=5;p<=12 && p<b.length;p++){
          if(b[p]!==0xa0 && b[p]!==0xa3)continue;
          var size=vint(b,p+1,false);
          if(!size)continue;
          var start=p+1+size.width,end=start+size.value;
          if(end>b.length)continue;
          var group=[start,end],block=b[p]===0xa3?group:elements(b,group,0xa1)[0];
          var ticks=b[p]===0xa0?field(b,group,0x9b):-1,duration=ticks>0?ticks*scale:row.duration;
          if(!block || block[1]>end || !(duration>0))continue;
          var id=vint(b,block[0],false),payload=id && block[0]+id.width+3;
          if(!id || id.value!==track.id || payload>block[1] || b[payload-1]&6)continue;
          var raw=decoder.decode(b.subarray(payload,block[1]));
          if(track.codec!=='S_TEXT/UTF8'){
            var i=0,from=0;
            while(i<8 && from>=0){from=raw.indexOf(',',from);if(from<0)break;from++;i++;}
            if(i!==8)continue;
            raw=raw.slice(from).replace(/\\[Nn]/g,'\n').replace(/\\h/g,' ');
          }
          return {text:raw.replace(/<[^>]*>|\{\\[^}]*\}/g,'').replace(/\x00/g,'').trim(),end:row.time+duration};
        }
        return null;
      }
      function nativeList(video){
        var real=[];
        [video.customSubs,video.webos_subs,video.textTracks].forEach(function(list,i){
          if(real.length || !list)return;
          Array.prototype.forEach.call(list,function(t){
            if(t && !t._glassMkv && t.index!==-1 && (i!==2 || !t.kind || t.kind==='subtitles' || t.kind==='captions'))real.push(t);
          });
        });
        return real;
      }
      function streamUrl(video,data){
        if(!data || !data.torrent_hash || data.iptv || data.iptv_player || data.tv)return '';
        try{
          var actual=new win.URL(video.currentSrc || video.src), original=new win.URL(data.url);
          if(!/^https?:$/.test(actual.protocol) || actual.origin!==original.origin || actual.pathname!==original.pathname ||
             !/\/stream\/[^/]+\.mkv$/i.test(actual.pathname) || actual.searchParams.get('link')!==original.searchParams.get('link') ||
             String(actual.searchParams.get('link')||'').toLowerCase()!==String(data.torrent_hash).toLowerCase() ||
             !/^\d+$/.test(actual.searchParams.get('index')||'') || actual.searchParams.get('index')!==original.searchParams.get('index'))return '';
          actual.hash='';
          return actual.href+'&glass_subs=1';
        }catch(e){return '';}
      }
      function valid(s){
        return !!(s && active===s && enabled() && L.PlayerVideo.video()===s.video && doc.body.contains(s.video) && streamUrl(s.video,s.data)===s.url);
      }
      function stopRead(s){
        if(s.request){
          if(s.request.row){s.request.row.attempts=Math.max(0,s.request.row.attempts-1);s.request.row.retry=0;}
          clearTimeout(s.request.timer);s.request.abort.abort();s.request=null;
        }
      }
      function read(s,offset,length){
        if(!valid(s) || s.request)return Promise.reject(Error('Inactive MKV'));
        var abort=new win.AbortController(),request={abort:abort};
        s.request=request;
        request.timer=setTimeout(function(){abort.abort();},s.published?6000:15000);
        function done(){
          clearTimeout(request.timer);
          if(s.request===request)s.request=null;
        }
        return Promise.resolve().then(function(){
          if(!valid(s) || s.request!==request)throw Error('Inactive MKV');
          return win.fetch(s.url,{cache:'no-store',redirect:'error',headers:{Range:'bytes='+offset+'-'+(offset+length-1)},signal:abort.signal});
        }).then(function(r){
          var len=Number(r.headers.get('content-length')),range=r.headers.get('content-range');
          var m=range && /^bytes (\d+)-(\d+)\/(?:\d+|\*)$/i.exec(range);
          if(r.status!==206 || len>length || !m && !(len>0) || range && (!m || +m[1]!==offset || +m[2]<offset || +m[2]-offset+1>length)){
            abort.abort();throw Error('Range unavailable');
          }
          return r.arrayBuffer().then(function(bytes){if(m && bytes.byteLength!==+m[2]-offset+1)throw Error('Range length');return bytes;});
        }).then(function(bytes){
          if(!valid(s) || s.request!==request || bytes.byteLength>length)throw Error('Inactive MKV');
          done();return new Uint8Array(bytes);
        },function(err){done();throw err;}).catch(function(err){done();throw err;});
      }
      function clearChoice(s){
        stopRead(s);
        if(s.selected){
          s.video.removeEventListener('timeupdate',s.tick);
          s.video.removeEventListener('seeking',s.seek);
          s.video.removeEventListener('seeked',s.tick);
        }
        s.selected=null;
        if(s.node){s.node.remove();s.node=null;}
      }
      function publish(list){
        publishing=true;
        try{events.send('subs',{subs:list.slice()});}finally{publishing=false;}
      }
      function stop(restore){
        if(recovery){var net=recovery;recovery=null;try{net.clear();}catch(e){}}
        var s=active;
        if(!s)return;
        active=null;
        clearChoice(s);
        if(restore && s.published && L.PlayerVideo.video()===s.video && doc.body.contains(s.video)){
          publish(s.previous || nativeList(s.video));
        }
      }
      function stale(s){
        if(valid(s))return false;
        if(active===s)stop(false);
        return true;
      }
      function manualRowRetry(row,track){return row.readFailed && row.epoch!==(track.epoch||0);}
      function loadRow(s,row,track){
        if(manualRowRetry(row,track))row.attempts=0;
        row.epoch=track.epoch||0;row.readFailed=false;
        row.attempts=(row.attempts||0)+1;
        row.retry=Date.now()+1800;
        var request=read(s,row.offset,8192);
        if(s.request)s.request.row=row;
        request.then(function(b){
          if(!valid(s) || s.selected!==track)return;
          var item=parseBlock(b,row,track,s.scale);
          if(item){row.text=item.text;row.end=item.end;row.loaded=true;track.lookback=Math.max(track.lookback||60000,item.end-row.time);}
          tick(s);
        },function(err){
          if(valid(s) && s.selected===track && !/^(?:Range unavailable|Range length|Inactive MKV)$/.test(err && err.message))
            row.readFailed=true;
        });
      }
      function tick(s){
        if(!s.selected || stale(s))return;
        if(s.video.seeking)return;
        var track=s.selected,rows=track.rows,now=(s.video.currentTime-(Number(L.Storage.get('player_subs_shift_time','0'))||0))*1000;
        if(!isFinite(now))return;
        var text=[],next=null,lo=0,hi=rows.length;
        // Look back for overlapping lines, then prefetch only the next few
        // seconds. One small range at a time, no interval or full-file scan.
        while(lo<hi){var mid=(lo+hi)>>1;if(rows[mid].time<now-(track.lookback||60000))lo=mid+1;else hi=mid;}
        for(var i=lo;i<rows.length && rows[i].time<=now+9000;i++){
          var row=rows[i],potentialEnd=row.loaded?row.end:row.duration?row.time+row.duration:row.time+60000;
          if(row.time<=now && now<row.end && row.text)text.push(row.text);
          if(!row.loaded && potentialEnd>now && (!row.attempts || row.attempts<2 && Date.now()>row.retry || manualRowRetry(row,track)) &&
             (row.time>=now-8000 || row.duration && now<potentialEnd) && (!next || row.time<=now))next=row;
        }
        if(next && !s.request)loadRow(s,next,track);
        var value=text.join('\n');
        if(!s.node && value){
          var box=s.root.querySelector('.player-video__subtitles');
          if(!box)return;
          s.node=doc.createElement('span');
          s.node.className='player-video__subtitles-text lg-mkv-sub';
          s.node.style.whiteSpace='pre-line';
          s.node.style.pointerEvents='none';
          box.appendChild(s.node);
        }
        if(s.node){
          s.node.textContent=value;
          s.node.style.display=value?'':'none';
          if(value)s.node.parentNode.classList.remove('hide');
        }
      }
      function choose(s,item,manualRetry){
        if(stale(s))return;
        clearChoice(s);
        var track=s.list.find(function(t){return item && item._glassMkv && item._glassSession===s.id && t.index===item.index;});
        if(!track)return;
        if(manualRetry)track.epoch=(track.epoch||0)+1;
        nativeList(s.video).forEach(function(t){if(t.mode==='showing' || t.selected){t.mode='disabled';t.selected=false;}});
        s.selected=track;
        s.tick=function(){tick(s);};
        s.seek=function(){stopRead(s);if(s.node){s.node.textContent='';s.node.style.display='none';}};
        s.video.addEventListener('timeupdate',s.tick);
        s.video.addEventListener('seeking',s.seek);
        s.video.addEventListener('seeked',s.tick);
        tick(s);
      }
      // Lampa does not expose a subtitle-only ready event. Recover once through
      // TorrServer's native list and Player.subtitles without replaying ready,
      // changing the saved source, accepting arbitrary track URLs, or restarting video.
      function recoverNative(s,reason){
        if(s.manual || !L.Reguest || !L.Torserver || !L.Torserver.url ||
           !L.Player.subtitles || L.Storage.get('subtitles_source','torserver')==='legacy' ||
           nativeList(s.video).length || s.previous && s.previous.length)return false;
        var net,endpoint;
        try{
          var stream=new win.URL(s.url),base=new win.URL(L.Torserver.url()),prefix=base.pathname.replace(/\/+$/,'');
          if(base.origin!==stream.origin || stream.pathname.indexOf(prefix+'/stream/')!==0 ||
             !/^[a-f\d]{40}(?:[a-f\d]{24})?$/i.test(s.data.torrent_hash))return false;
          endpoint=base.origin+prefix+'/subs/'+s.data.torrent_hash+'/'+stream.searchParams.get('index');
          net=new L.Reguest();
          if(!net.timeout || !net.silent || !net.clear)return false;
          recovery=net;
          function finish(rows){
            if(recovery!==net)return;
            recovery=null;
            if(!enabled() || L.Player.playdata()!==s.data || L.PlayerVideo.video()!==s.video ||
               !doc.body.contains(s.video) || streamUrl(s.video,s.data)!==s.url || nativeList(s.video).length)return;
            var tracks=[];
            if(Array.isArray(rows))rows.slice(0,256).forEach(function(r){
              if(!r || !/^\d{1,8}$/.test(String(r.index)))return;
              var format=String(r.format||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12),ass=format==='ass'||format==='ssa';
              var lang=String(r.lang||'').replace(/[^a-zA-Z0-9-]/g,'').slice(0,16);
              var name=String(r.title||r.name||lang||('Track '+r.index)).replace(/[<>&\x00-\x1f]/g,'').slice(0,100);
              var src=endpoint+'?track='+r.index+'&format=';
              tracks.push({label:name,lang:lang,format:format,ass:ass,hash:s.data.torrent_hash,track:Number(r.index),
                url:src+(ass?'original':'vtt'),vtt:src+'vtt'});
            });
            if(!tracks.length)return notify(reason);
            try{L.Player.subtitles(tracks);notify(5);}catch(e){notify(reason);}
          }
          net.timeout(10000);net.silent(endpoint,finish,function(){finish(null);},false,{dataType:'json'});
          return true;
        }catch(e){if(recovery===net)recovery=null;return false;}
      }
      function fail(s,reason){
        if(active!==s)return;
        var current=valid(s);
        stop(true);
        if(current && !recoverNative(s,reason))notify(reason);
      }
      function discover(s){
        read(s,0,65536).then(function(b){
          if(stale(s))return;
          var h=header(b);
          if(!h)return fail(s,2);
          return read(s,h.offset,1048576).then(function(c){
            if(stale(s))return;
            s.scale=h.scale;
            s.list=parseCues(c,h);
            if(!s.list.length)return fail(s,2);
            s.items=s.list.map(function(t){return {index:t.index,language:t.language,label:t.label,_glassCodec:t.codec,_glassMkv:true,_glassSession:s.id};});
            s.published=true;
            publish(s.items);
            if(valid(s) && s.button.classList.contains('hide'))fail(s,3);
          });
        }).catch(function(){fail(s,3);});
      }
      function candidate(data){
        if(!enabled() || !data || L.Player.playdata()!==data)return null;
        var video=L.PlayerVideo.video();
        if(!video || video.tagName!=='VIDEO' || !video.closest || !doc.body.contains(video))return null;
        var root=video.closest('.player:not(.iptv)'),button=root && root.querySelector('.player-panel__subs');
        var url=streamUrl(video,data);
        if(!url || !button)return null;
        return {data:data,video:video,root:root,url:url,button:button,list:[],scale:1};
      }
      function begin(s,manual){
        if(!s || !preferred() || active && valid(active) && active.data===s.data)return;
        if(!manual){
          if(lastAuto && lastAuto.data===s.data && lastAuto.video===s.video && lastAuto.url===s.url)return;
          lastAuto={data:s.data,video:s.video,url:s.url};
        }
        stop(false);
        s.id=++serial;
        s.manual=manual;
        active=s;
        discover(s);
      }
      // Lampa 3.5.3 reads subtitles_source synchronously inside its ready
      // callback. Scope the legacy answer to that dispatch only. Never write
      // the user's native setting or block audio, metadata or other requests.
      var send=player.send;
      player.send=function(type,data){
        var s=null;
        if(type==='ready'){
          try{if(enabled() && preferred())s=candidate(data);}catch(e){}
        }
        if(!s)return send.apply(this,arguments);
        var get=L.Storage.get;
        function scopedGet(name){
          if(name==='subtitles_source' && L.Player.playdata()===data)return 'legacy';
          return get.apply(this,arguments);
        }
        try{L.Storage.get=scopedGet;}catch(e){return send.apply(this,arguments);}
        try{
          return send.apply(this,arguments);
        }finally{
          if(L.Storage.get===scopedGet)L.Storage.get=get;
          try{if(L.Player.playdata()===data && L.PlayerVideo.video()===s.video && enabled())begin(s,false);}catch(e){stop(false);}
        }
      };
      function addAction(menu){
        if(!enabled() || !menu || !Array.isArray(menu.items) || menu.title!==L.Lang.translate('title_settings') ||
           typeof L.Player.playdata!=='function' || menu.items.some(function(i){return i && i.method==='glass_mkv_search';}))return;
        var pos=-1;
        menu.items.forEach(function(i,n){if(i && i.method==='subs')pos=n;});
        if(pos<0 || !menu.items.some(function(i){return i && i.method==='speed';}))return;
        var data=L.Player.playdata();
        if(!data || !data.torrent_hash || data.iptv || data.iptv_player || data.tv)return;
        menu.items.splice(pos+1,0,{method:'glass_mkv_search',title:label(0),subtitle:label(1),
          checkbox:true,checked:preferred(),onCheck:function(item){
            if(!enabled() || L.Player.playdata()!==data)return;
            L.Storage.set(key,!!item.checked);
            if(item.checked)begin(candidate(data),true);
            else{
              var hadSession=!!active;
              stop(true);
              if(hadSession)notify(4);
            }
          }});
      }
      function resetPlayback(){lastAuto=null;stop(false);}
      player.follow('start',resetPlayback);
      player.follow('destroy',resetPlayback);
      events.follow('destroy',resetPlayback);
      events.follow('subs',function(e){
        if(publishing || !active || !e || !e.subs || stale(active))return;
        if(Array.prototype.some.call(e.subs,function(t){return t && t._glassMkv;}))return;
        // A request already in flight when the switch was enabled may
        // finish later. Keep its tracks for switching back.
        active.previous=Array.prototype.slice.call(e.subs);
        if(active.published)publish(active.items);
      });
      L.Select.listener.follow('preshow',function(e){
        addAction(e && e.active);
        var menu=e && e.active,s=active;
        if(!s || !s.published || !menu || menu.title!==L.Lang.translate('player_subs') || !menu.items ||
           !menu.items.some(function(t){return t._glassMkv && t._glassSession===s.id;}) || typeof menu.onSelect!=='function' || menu.__glassMkvSelection===s.id)return;
        var original=menu.onSelect;menu.__glassMkvSelection=s.id;
        menu.onSelect=function(item){
          if(active!==s || stale(s))return;
          var result=original.apply(this,arguments);
          if(active===s)choose(s,item,true);
          return result;
        };
      });
      if(L.PlayerPanel && L.PlayerPanel.listener)L.PlayerPanel.listener.follow('subsview',function(e){if(active && e && !e.status && active.selected)clearChoice(active);});
      win.lampaMkvSubtitles=true;
      return {stop:function(){lastAuto=null;stop(true);},ownsMenu:function(){return !!(active && active.published);},
        restore:function(item){
          if(active && active.published && item._glassSession===active.id && (!active.selected || active.selected.index!==item.index))
            choose(active,item);
        }};
    }
    // END MKV SUBTITLE FALLBACK

    var integratedMkvSubtitles=null;
    function bindPlayerMkvFallback(){
      if(integratedMkvSubtitles || !pluginEnabled())return;
      try{integratedMkvSubtitles=createMkvSubtitleFallback(Lampa,window,document,pluginEnabled);}
      catch(e){reportGlassIssue('bindPlayerMkvFallback',e);}
    }


    // Native TorrServer file modal. Preserve file nodes, their handlers and playlist.
    var seasonGroupsBound=false, seasonRows=typeof WeakMap==='function'?new WeakMap():null;
    function optionalGlassFlag(key){
      try{
        var value=Lampa.Storage && Lampa.Storage.get(key,false);
        return value===true || value==='true' || value==='on';
      }catch(e){return false;}
    }
    function seasonNumber(label){
      var match=String(label||'').trim().match(/(?:^|[\s._/-])(?:s(?:eason)?|сезон)[\s._-]*(\d{1,3})(?=$|[\s._/-])/i);
      return match ? Number(match[1]) : null;
    }
    function seasonListGroups(list){
      var groups=[], current=null;
      Array.prototype.slice.call(list.children).forEach(function(node){
        if(node.classList.contains('torrnet-folder-name') || node.classList.contains('torrent-folder-name')){
          current={header:node,rows:[],season:seasonNumber(node.textContent)};
          groups.push(current);
        }else if(node.classList.contains('torrent-serial') || node.classList.contains('torrent-file')){
          if(!current){current={header:null,rows:[],season:null};groups.push(current);}
          current.rows.push(node);
        }else current=null;
      });
      var result=[];
      groups.forEach(function(group){
        if(!group.rows.length)return;
        // A named folder can be a season or merely a directory. Only use
        // recognized season labels or a consistent native parsed season.
        var parsed=group.rows.map(function(row){return seasonRows && seasonRows.get(row);});
        if(group.header){
          if(group.season===null && parsed.every(function(v){return v && v.season===parsed[0].season;})) group.season=parsed[0].season;
          if(group.season!==null){
            if(parsed.every(function(v){return !v || v.season===group.season;})) result.push(group);
            return;
          }
        }
        // Unlabelled or generic folders: generate season headings only when
        // the native file parser identified every episode in the group.
        if(parsed.every(function(v){return !!v;})){
          var part=null;
          group.rows.forEach(function(row,i){
            if(!part || part.season!==parsed[i].season){part={header:null,rows:[],season:parsed[i].season};result.push(part);}
            part.rows.push(row);
          });
        }
      });
      var distinct={};
      result.forEach(function(g){distinct[g.season]=true;});
      return Object.keys(distinct).length>1 ? result : [];
    }
    function refreshSeasonNavigation(list,target){
      var m=Lampa.Modal, c=Lampa.Controller;
      if(!m || !m.render || !m.scroll || !c || !c.enabled || c.enabled().name!=='modal')return;
      var modal=m.render(), root=modal && (modal.nodeType===1?modal:modal[0]);
      if(!root || !root.contains(list))return;
      var scroll=m.scroll(), area=scroll && scroll.render(true);
      if(!area)return;
      c.collectionSet(area);
      c.collectionFocus(target||false,area);
      if(Lampa.Layer && Lampa.Layer.visible)Lampa.Layer.visible(area);
    }
    function prepareSeasonList(list){
      if(!list || !list.classList || !list.classList.contains('torrent-files') || list.__glassSeasonCleanup)return null;
      var groups=seasonListGroups(list);
      if(!groups.length)return null;
      var current=groups[0], lastViewed=null;
      groups.forEach(function(group){
        group.rows.forEach(function(row){
          var v=seasonRows && seasonRows.get(row);
          if(v && v.viewed){current=group;lastViewed=row;}
        });
      });
      function apply(group,collapsed){
        group.collapsed=collapsed;
        group.header.setAttribute('aria-expanded',String(!collapsed));
        group.rows.forEach(function(row,i){
          row.classList.toggle('glass-season-hidden',collapsed);
          if(group.selectors[i])row.classList.toggle('selector',!collapsed);
          if(collapsed)row.classList.remove('focus','hover');
        });
      }
      groups.forEach(function(group){
        if(!group.header){
          group.header=document.createElement('div');
          group.header.className='torrnet-folder-name';
          group.header.textContent='S'+(group.season<10?'0':'')+group.season;
          list.insertBefore(group.header,group.rows[0]);
          group.created=true;
        }
        var header=group.header;
        group.originalSelector=header.classList.contains('selector');
        group.originalExpanded=header.getAttribute('aria-expanded');
        group.originalRole=header.getAttribute('role');
        group.selectors=group.rows.map(function(row){return row.classList.contains('selector');});
        header.classList.add('selector','glass-season-toggle');
        header.setAttribute('aria-expanded','true');
        header.setAttribute('role','button');
        group.toggle=function(){
          if(!pluginEnabled() || !optionalGlassFlag(seasonCollapseKey))return;
          apply(group,!group.collapsed);
          refreshSeasonNavigation(list,header);
        };
        // Lampa dispatches hover:enter for mouse, touch and remote.
        $(header).on('hover:enter.glassSeason',group.toggle);
      });
      list.__glassSeasonCleanup=function(){
        groups.forEach(function(g){
          apply(g,false);
          $(g.header).off('hover:enter.glassSeason',g.toggle);
          if(g.created)g.header.remove();
          else{
            g.header.classList.remove('glass-season-toggle');
            g.header.classList.toggle('selector',g.originalSelector);
            if(g.originalRole===null)g.header.removeAttribute('role');
            else g.header.setAttribute('role',g.originalRole);
            if(g.originalExpanded===null)g.header.removeAttribute('aria-expanded');
            else g.header.setAttribute('aria-expanded',g.originalExpanded);
          }
        });
        delete list.__glassSeasonCleanup;
      };
      return function(){
        if(!list.__glassSeasonCleanup || !document.body.contains(list) || !pluginEnabled() || !optionalGlassFlag(seasonCollapseKey))return;
        // The native observer must first bind click handlers for every file,
        // and native list() must be able to restore its last-viewed target.
        var focus=list.querySelector('.selector.focus');
        if(focus && !focus.classList.contains('glass-season-toggle')){
          groups.forEach(function(g){if(g.rows.indexOf(focus)>=0)current=g;});
        }else if(lastViewed)focus=lastViewed;
        groups.forEach(function(g){apply(g,g.season!==current.season);});
        refreshSeasonNavigation(list,focus && !focus.classList.contains('glass-season-hidden')?focus:lastViewed||current.header);
      };
    }
    function restoreSeasonLists(){
      qsa('.torrent-files').forEach(function(list){
        if(!list.__glassSeasonCleanup)return;
        var focus=list.querySelector('.selector.focus');
        list.__glassSeasonCleanup();
        refreshSeasonNavigation(list,focus && list.contains(focus) && focus.classList.contains('selector')?focus:null);
      });
    }
    function bindSeasonGroups(){
      if(seasonGroupsBound || !Lampa.Modal || typeof Lampa.Modal.update!=='function' || !Lampa.Listener || typeof Lampa.Listener.follow!=='function' || typeof $!=='function' || !Lampa.Controller || !Lampa.Controller.collectionSet || !Lampa.Controller.collectionFocus)return;
      seasonGroupsBound=true;
      Lampa.Listener.follow('torrent_file',function(e){
        if(!pluginEnabled() || !optionalGlassFlag(seasonCollapseKey) || e.type!=='render')return;
        var item=e.item && (e.item.nodeType===1?e.item:e.item[0]), file=e.element, movie=e.params && e.params.movie;
        if(!item || !file || !movie || !(movie.name || movie.media_type==='tv') || file.season===null || file.season===undefined || file.season==='' || !Number(file.episode))return;
        var season=Number(file.season);
        if(seasonRows && season>=0 && season%1===0)seasonRows.set(item,{season:season,viewed:!!(file.timeline && file.timeline.percent>0)});
      });
      var native=Lampa.Modal.update;
      Lampa.Modal.update=function(html){
        var finish, list=html && (html.nodeType===1?html:html[0]);
        if(pluginEnabled() && optionalGlassFlag(seasonCollapseKey)){
          try{finish=prepareSeasonList(list);}catch(err){reportGlassIssue('prepareSeasonList',err);}
        }
        var result=native.apply(this,arguments);
        if(finish)Promise.resolve().then(function(){try{finish();}catch(err){reportGlassIssue('seasonNavigation',err);}});
        return result;
      };
    }

    // BEGIN UNIFIED CONTROLS
    function unifiedControlsCSS(){
      var root='body.'+BODY_CLASS,rules=[];
      function add(s,d){rules.push(s.split(',').map(function(x){return root+' '+x.trim();}).join(',')+'{'+d+'}');}
      var surface='background:rgba(22,24,30,.28) !important; border:1px solid rgba(255,255,255,.10) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; border-radius:999px !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;';
      var button='background:transparent !important; border:1px solid transparent !important; box-shadow:none !important; color:rgba(255,255,255,.92) !important; border-radius:999px !important; transform:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;';
      var focus='background:rgba(255,255,255,.14) !important; border-color:transparent !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; color:#fff !important; outline:none !important; transform:none !important;';
      function controls(sel){add(sel,button);add(sel.split(',').map(function(x){return x+'.focus,'+x+'.hover';}).join(','),focus);add(sel.split(',').map(function(x){return x+':focus-visible';}).join(','),focus);}
      // Height-based sizing, independent of catalogue typography.
      add('.torrent-files .glass-season-hidden','display:none !important;');
      add('.torrent-files .glass-season-toggle','cursor:pointer; padding:.65em .8em; border-radius:.6em;');
      add('.torrent-files .glass-season-toggle.focus,.torrent-files .glass-season-toggle.hover','background:rgba(255,255,255,.14);');
      rules.push(root+' .glass-season-toggle:before{content:"▾";display:inline-block;width:1.4em;}');
      rules.push(root+' .glass-season-toggle[aria-expanded="false"]:before{content:"▸";}');
      var lists='.explorer__files,.torrent-files,.torrent-list';
      add(lists,'font-size:1.55vh !important; font-size:clamp(14px,min(1.55vh,1.35vw),22px) !important;');
      rules.push('@media (max-height:900px){');add(lists,'font-size:14px !important; font-size:clamp(14px,min(1.55vh,1.35vw),22px) !important;');rules.push('}');
      rules.push('@media (min-height:1450px){');add(lists,'font-size:22px !important; font-size:clamp(14px,min(1.55vh,1.35vw),22px) !important;');rules.push('}');
      add('.explorer__files','max-width:86vw !important; padding:0 1.2em !important; box-sizing:border-box;');
      add('.explorer__files-head','padding:2.5em 0 .65em !important; padding:clamp(1.8em,5vh,3em) 0 .65em !important;');
      add('.explorer__files-head .torrent-filter','width:max-content; max-width:100%; margin:0 auto !important; padding:.22em .32em !important; gap:.14em !important; '+surface);
      controls('.explorer__files .torrent-filter .simple-button,.explorer__files .torrent-filter .simple-button.agnative-explorer-back');
      add('.explorer__files .torrent-filter .simple-button','font-size:.92em !important; padding:.52em .85em !important; min-height:2.4em;');
      add('.explorer__files .torrent-filter .simple-button.agnative-explorer-back','padding:.45em !important;');
      add('.torrent-item__ffprobe > div','font-size:.92em !important; padding:.3em .42em; margin:.24em .32em 0 0; border-radius:.45em; background:rgba(255,255,255,.09);');
      add('.torrent-item__ffprobe > div.m-general','font-size:1.06em !important; padding:0;');
      add('.torrent-item__ffprobe > div.m-general > div:nth-child(1),.torrent-item__ffprobe > div.m-general > div:nth-child(2)','padding:.48em .65em;');
      add('.torrent-item.selector,.torrent-serial.selector,.torrent-file.selector','background:rgba(22,24,30,.28) !important; border:1px solid rgba(255,255,255,.10) !important; border-radius:.85em !important; box-shadow:none !important; transform:none !important;');
      var rows='.torrent-item.selector.focus,.torrent-item.selector.hover,.torrent-serial.selector.focus,.torrent-serial.selector.hover,.torrent-file.selector.focus,.torrent-file.selector.hover';
      var rowFocus='background:rgba(255,255,255,.14) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; transform:none !important; border-radius:.85em !important; border-color:rgba(255,255,255,.10) !important;';
      add(rows,rowFocus);
      add('.torrent-files .torrent-serial__img','width:10em; height:5.7em; object-fit:cover; border-radius:.7em;');
      add('.torrent-files .torrent-serial__content','padding:.55em .85em;');
      add('.torrent-files .torrent-serial__title','font-size:1.35em !important; font-weight:600;');
      add('.torrent-files .torrent-serial__line','font-size:.92em !important; margin-top:.3em;');
      add('.torrent-files .torrent-serial__size,.torrent-files .torrent-serial__exe','font-size:1.04em !important;');
      add('.torrent-files .torrent-serial__episode','font-size:1.05em !important;');
      add('.torrent-files .torrent-file + .torrent-serial,.torrent-files .torrent-serial + .torrent-file,.torrent-files .torrent-serial + .torrent-serial,.torrent-files .torrent-file + .torrent-file','margin-top:.4em !important;');
      var p='.player .player-panel.glass-player-hud ';
      add(p+'.player-panel__left,'+p+'.player-panel__right',surface+' padding:.22em .32em; flex:0 1 auto; width:auto; min-width:0; gap:.10em;');
      add(p+'.player-panel__left','flex-shrink:0;');
      add(p+'.player-panel__right','margin-left:auto;');
      add(p+'.player-panel__box-buttons','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important;');
      controls(p+'.button,'+p+'.player-panel__playpause.button,'+p+'.glass-player-transport .player-panel__playpause.button');
      add(p+'.player-panel__box-buttons .button','margin:0 .06em;');
      add(p+'.button,'+p+'.glass-player-transport .player-panel__playpause.button','width:2.55em; height:2.55em; padding:.56em;');
      add(p+'.player-panel__quality.button','width:auto !important;');
      add(p+'.glass-player-details','display:flex; width:max-content; max-width:100%; margin-top:.55em; padding:.14em .22em; '+surface);
      add(p+'.glass-player-details .glass-player-details-button:not(.hide)','margin:0; min-height:2em; height:auto; width:auto !important; padding:.42em .88em !important; background:transparent !important;');
      add(p+'.glass-player-details .glass-player-details-button.focus,'+p+'.glass-player-details .glass-player-details-button.hover',focus);
      add(p+'.glass-player-details .glass-player-details-button:focus-visible',focus);
      add('.player.glass-player-hud-root .player-footer',surface+' border-radius:1.35em 1.35em 0 0 !important; background:rgba(22,24,30,.90) !important;');
      add('.player.glass-player-hud-root .player-footer-card__text','width:100%; max-width:100%; -webkit-line-clamp:5; line-clamp:5;');
      var loadingStatus='.media-loading--standalone .media-loading__status';
      add(loadingStatus,surface+' left:0; right:0; margin:0 auto; width:-webkit-max-content; width:max-content; transform:none; flex-wrap:wrap; gap:.2em; overflow:visible;');
      // Keep the separator between the two native groups. Overflow still
      // lets Lampa switch to its stacked layout when the groups do not fit.
      add(loadingStatus+':not(.media-loading__status--tworow)','display:grid; grid-template-columns:max-content auto max-content;');
      controls('.media-loading--standalone .glass-preload-skip');
      add('.media-loading--standalone .media-loading__status > .glass-preload-skip-row','display:flex; flex:0 0 100%; width:100%; min-width:0; justify-content:center; align-items:center; box-sizing:border-box; margin-top:.22em; grid-column:1 / -1;');
      add('.media-loading--standalone .media-loading__status--tworow > .glass-preload-skip-row','flex:0 0 auto;');
      add('.media-loading--standalone .glass-preload-skip','min-height:2.2em; margin:0; padding:.44em 1.15em; font-size:.94em; flex:0 0 auto;');
      add('.media-loading--standalone .media-loading__content > .glass-preload-skip','margin:1em auto 0;');
      var info='.player.glass-player-hud-root .player-info ';
      add(info+'.player-info__values','max-width:75%; justify-content:flex-end; align-items:center; flex-wrap:wrap; font-size:.88em; column-gap:.45em; row-gap:.2em;');
      add(info+'.player-info__values > div','margin:0 !important;');
      add(info+'.value--name','display:none !important;');
      add(info+'.value--stat','order:1; white-space:normal; overflow-wrap:break-word; max-width:100%;');
      add(info+'.value--stat[data-glass-peers] > span,'+info+'.value--speed[data-glass-speed] > span','display:none !important;');
      add(info+'.value--stat[data-glass-peers]::before','content:attr(data-glass-peers-label); font-weight:700;');
      add(info+'.value--stat[data-glass-peers]::after','content:attr(data-glass-peers);');
      add(info+'.value--speed','order:2; white-space:nowrap;');
      add(info+'.value--speed[data-glass-speed]::after','content:attr(data-glass-speed);');
      add(info+'.value--pieces[data-glass-cache]','order:3; white-space:nowrap;');
      add(info+'.player-info__values .value--pieces[data-glass-cache-compact]::before','content:attr(data-glass-cache-compact); font-weight:600;');
      add(info+'.value--size','order:4; flex:0 0 100%; text-align:right;');
      add(info+'.value--size::before','content:attr(data-glass-resolution-label);');
      add(info+'.player-info__time-end span','font-size:.88em;');
      rules.push('@media (max-width:790px), (orientation:portrait){');
      add('.explorer__files','max-width:100% !important;');
      add('.torrent-files .torrent-serial__img','width:7.8em; height:4.5em;');
      add(p+'.player-panel__right','flex:0 1 auto;');
      add(info+'.player-info__values','max-width:66%; font-size:.78em;');
      rules.push('}');
      rules.push(root+'.true--mobile '+p+'.glass-player-details{display:flex !important;}');
      rules.push(root+'.true--mobile '+p+'.glass-player-details-button{min-height:44px !important;}');
      return rules.join('\n');
    }
    // END UNIFIED CONTROLS

    // END PLAYER GLASS

  function detach(){
    restorePlayerLayout();
    if(integratedMkvSubtitles)integratedMkvSubtitles.stop();
    restoreSeasonLists(); clearTorrentPreloadSkip(true); syncContentScales(false);
    playerAudioState=null; subtitleSession=null;
    var render=Lampa.Player&&Lampa.Player.render&&Lampa.Player.render();
    if(render&&render.find) {
      render.find('.value--pieces').removeAttr('data-glass-cache data-glass-cache-compact');
      render.find('.value--stat').removeAttr('data-glass-peers data-glass-peers-label');
      render.find('.value--speed').removeAttr('data-glass-speed');
    }
  }
  return {
    attach:function(){
      bindPlayerLayout();bindPlayerAudioMemory();bindPlayerCache();bindPlayerMkvFallback();bindTorrentPreloadSkip();
      if(optionalGlassFlag(seasonCollapseKey))bindSeasonGroups();
      syncContentScales(true);
    },
    css:function(){
      // Only the root returned by Lampa.Player.render() gets the player skin.
      return (playerGlassCSS()+'\n'+unifiedControlsCSS()).replace(/ \.player(?=[ .{:\[])/g,' .player.tvd-native-player');
    },
    scales:function(id){syncContentScales(true,id);},
    seasons:function(){if(optionalGlassFlag(seasonCollapseKey))bindSeasonGroups();else restoreSeasonLists();},
    ownsMKV:function(){return !!integratedMkvSubtitles;},
    detach:detach
  };
}

// One reversible attachment to the native Lampa player. Never touches external players.
function createTVOSPlayer(ctx, issue) {
  'use strict';
  var owner=null, style=null;
  var prefix='appletv_agnative_duplicate_', names={player:'Масштаб плеера',torrents:'Масштаб списка торрентов',episodes:'Масштаб списка серий'};
  function release(session){
    if(!session || !session.live)return;
    session.live=false;
    try{if(session.core)session.core.detach();}catch(e){issue('player.detach',e);}
    for(var i=session.events.length-1;i>=0;i--){
      var a=session.events[i];try{a.bus.remove(a.type,a.fn);}catch(e){issue('player.listener',e);}
    }
    for(var j=session.patches.length-1;j>=0;j--){
      var p=session.patches[j];if(p.obj[p.name]===p.installed)p.obj[p.name]=p.original;
    }
    if(session.core && session.core.ownsMKV() && ctx.win.lampaMkvSubtitles===true)delete ctx.win.lampaMkvSubtitles;
    session.events.length=session.patches.length=0;
    if(style && style.parentNode)style.parentNode.removeChild(style);
    style=null;
  }
  function session(){
    var s={live:true,events:[],patches:[],core:null}, L=Object.create(ctx.Lampa);
    // Writes are forwarded only for these explicit extension points. If a
    // different plugin subsequently installed its own wrapper, leave it alone.
    function forward(a,native,k){
      if(typeof native[k]!=='function')return;
      Object.defineProperty(a,k,{get:function(){return native[k];},set:function(fn){
        var old=native[k];
        native[k]=fn;
        s.patches.push({obj:native,name:k,original:old,installed:fn});
      }});
    }
    function listen(bus){
      if(!bus || typeof bus.follow!=='function' || typeof bus.remove!=='function')return null;
      var out=Object.create(bus);
      out.follow=function(name,fn){bus.follow(name,fn);s.events.push({bus:bus,type:name,fn:fn});};
      out.remove=function(name,fn){
        bus.remove(name,fn);
        for(var i=s.events.length-1;i>=0;i--){var a=s.events[i];if(a.bus===bus && a.type===name && a.fn===fn)s.events.splice(i,1);}
      };
      forward(out,bus,'send');return out;
    }
    L.Listener=listen(ctx.Lampa.Listener);
    ['Player','PlayerVideo','PlayerPanel','PlayerPlaylist','Controller','Select','Modal','Loading'].forEach(function(key){
      var native=ctx.Lampa[key];if(!native)return;
      var a=Object.create(native);L[key]=a;
      if(native.listener)a.listener=listen(native.listener);
      var hooks={PlayerPanel:['setTracks'],Modal:['update'],Loading:['start','stop']};
      (hooks[key]||[]).forEach(function(k){forward(a,native,k);});
    });
    try {
      s.core=createTVOSPlayerCore(ctx,L,function(){return s.live;},issue);
      if(!style){style=ctx.doc.createElement('style');style.id='tvd-native-player-style';style.textContent=s.core.css();(ctx.doc.head||ctx.doc.body).appendChild(style);}
      s.core.attach();return s;
    } catch(e){release(s);throw e;}
  }
  return {
    start:function(){if(!owner){try{owner=session();}catch(e){issue('player.start',e);}}},
    destroy:function(){release(owner);owner=null;},
    settings:function(row){
      var opts={};for(var n=80;n<=140;n+=10)opts[n]=n+'%';
      Object.keys(names).forEach(function(id){
        row(prefix+'scale_'+id,'select',names[id],'',opts,'100',function(){if(owner)owner.core.scales(id);});
      });
      row(prefix+'season_collapse','select','Сворачивать сезоны','Для раздач, в которых несколько сезонов.',{on:'Да',off:'Нет'},'off',
        function(){if(owner)owner.core.seasons();});
    }
  };
}

/* Explicitly supported native catalog routes. The main and category movie/TV
   feeds share a single-row presentation; heterogeneous native folders,
   schedules, grids and social lists keep their native layout and actions. */
function tvosFeedPage(page){
  if(!page)return false;
  if(page.component==='main')return true;
  return page.component==='category' && /^(?:cub|tmdb)$/.test(page.source||'') &&
    /^(?:movie|tv|anime)$/.test(page.url||'');
}
function tvosCatalogPage(page){
  return !!page && !tvosFeedPage(page) &&
    /^(?:category|category_full|favorite|watch_history|bookmarks|relise|releases|subscribes|timetable|timetable_lately|feed|myperson|collection|collections)$/.test(page.component||'');
}
function tvosTopCatalogBack(page,all,explicitMenu){
  if(!page)return false;
  if(page.component==='main')return true;
  if(explicitMenu&&(tvosFeedPage(page)||tvosCatalogPage(page)))return true;
  // Never consume a native Back from More, an actor, a movie, a filter
  // result, or a favorite folder opened inside Bookmarks.
  if(page.component==='category_full'||page.component==='collection'||page.component==='collections')return false;
  var prev=all&&all.length>1?all[all.length-2]:null;
  if(prev && /^(?:full|actor|company|episodes|torrents|mytorrents|recomend|ai_recommendations|ai_facts|friend)$/.test(prev.component||''))return false;
  if(page.component==='favorite')return page.type==='history'&&(!prev||prev.component!=='bookmarks');
  return tvosFeedPage(page)||/^(?:watch_history|bookmarks|relise|releases|subscribes|timetable|timetable_lately|feed|myperson)$/.test(page.component||'');
}
function createTVOSCatalogShell(ctx){
  var root=null;
  function destroy(){if(root&&root.classList)root.classList.remove('tvd-catalog-skin');root=null;}
  function update(page,node){
    if(!tvosCatalogPage(page)||!node){destroy();return;}
    if(root!==node){destroy();root=node;}
    if(root.classList)root.classList.add('tvd-catalog-skin');
  }
  return {update:update,destroy:destroy};
}

/* Approved native torrent list skin. No parser hooks, requests, row copies,
   new images, storage changes, focus proxies or independent scroll states. */
function createTVOSTorrents(ctx){
  var doc=ctx.doc, root=null, controller=ctx.Lampa.Controller, listening=false, labelledBack=null;
  // Native Left from the list can enter Explorer's poster controller. Its
  // sole target is intentionally hidden here; continue to its own Left
  // destination instead of leaving the remote focused on an invisible item.
  function onToggle(e){
    if(!root||!e||e.name!=='explorer'||!controller.enabled)return;
    var state=controller.enabled(), c=state&&state.controller, link=c&&c.link;
    var panel=link&&typeof link.render==='function'?link.render(true):null;
    panel=panel&&(panel.nodeType?panel:panel[0]);
    if(state&&state.name==='explorer'&&panel&&root.contains(panel)&&
       panel.querySelector('.explorer__left')&&typeof c.left==='function')c.left();
  }
  function destroy(){
    if(listening)controller.listener.remove('toggle',onToggle);listening=false;
    root=null;
    if(labelledBack&&labelledBack.getAttribute('aria-label')==='Назад к карточке')labelledBack.removeAttribute('aria-label');
    labelledBack=null;
    if(doc.body&&doc.body.classList){doc.body.classList.remove('tvd-torrent-ready');doc.body.classList.remove('tvd-torrent-filter-back');}
  }
  function update(page,node){
    if(!page||page.component!=='torrents'||!node||!node.classList){destroy();return;}
    var explorer=node.classList.contains('explorer')?node:node.querySelector('.explorer');
    if(!explorer || !explorer.querySelector('.explorer__files') || !explorer.querySelector('.explorer__files-head')){
      destroy();return;
    }
    if(root!==node){destroy();root=node;}
    if(!listening&&controller&&controller.listener&&controller.listener.follow&&controller.listener.remove){
      controller.listener.follow('toggle',onToggle);listening=true;
    }
    var back=explorer.querySelector('.explorer__files-head:not(.hide) .filter--back');
    if(back&&!back.getAttribute('aria-label')){back.setAttribute('aria-label','Назад к карточке');labelledBack=back;}
    if(doc.body&&doc.body.classList){
      doc.body.classList.add('tvd-torrent-ready');
      if(back)doc.body.classList.add('tvd-torrent-filter-back');else doc.body.classList.remove('tvd-torrent-filter-back');
    }
  }
  return {update:update,destroy:destroy};
}

  var css = "/* Source marks only. Keep the existing chip geometry and numeric style. */\n.tvd-home-stage .tvd-home-rate .tvd-home-source { opacity:1; }\n.tvd-home-stage .tvd-rating-mark,.tvd-feature .tvd-rating-mark { display:inline-block; white-space:nowrap; line-height:1; }\n.tvd-home-stage .tvd-rating-mark .tvd-rating-image,.tvd-feature .tvd-rating-mark .tvd-rating-image { display:inline-block; vertical-align:-.17em; object-fit:contain; }\n.tvd-home-stage .tvd-rating-tmdb .tvd-rating-image,.tvd-feature .tvd-rating-tmdb .tvd-rating-image { width:4.2em; height:.546em; }\n.tvd-home-stage .tvd-rating-kp .tvd-rating-image,.tvd-feature .tvd-rating-kp .tvd-rating-image { width:1.28em; height:1.28em; }\n.tvd-home-stage .tvd-rating-imdb,.tvd-feature .tvd-rating-imdb { color:#f1d582; }\n.tvd-home-stage .tvd-rating-kp,.tvd-feature .tvd-rating-kp { color:#ffb278; }\n\n/* The native vertical Scroll retains its offset, active row and history;\n   it now has room for exactly one complete row. No poster clones. */\n.activity .tvd-home-stage{position:relative;height:100%;isolation:isolate;}\n.activity .tvd-home-stage>.tvd-home-scene{position:absolute;left:0;right:0;top:-15vh;bottom:0;overflow:hidden;pointer-events:none;color:#fff;background:#10131a;z-index:0;}\n.tvd-home-stage .tvd-home-backdrop{width:100%;height:100%;display:block;object-fit:cover;object-position:center 25%;}\n.tvd-home-stage .tvd-home-scene:after{content:\"\";position:absolute;left:0;right:0;top:0;bottom:0;background:linear-gradient(90deg,rgba(0,0,0,.91),rgba(0,0,0,.54) 36%,transparent 73%),linear-gradient(to top,#08090c 3%,rgba(8,9,12,.82) 37%,transparent 65%);}\n.tvd-home-stage .tvd-home-info{position:absolute;z-index:1;left:2vw;bottom:45.1vh;width:45vw;color:#fff;font-size:2.08vh;line-height:1.3;text-shadow:0 1px 5px #111;}\n.tvd-home-stage .tvd-home-title{font-size:4.7vh;line-height:1.08;font-weight:700;max-height:15vh;overflow:hidden;}\n.tvd-home-stage .tvd-home-logo{display:block;max-height:15vh;max-width:85%;object-fit:contain;object-position:left bottom;}\n.tvd-home-stage .tvd-home-scene [hidden],.tvd-home-stage .tvd-home-info div:empty,.tvd-home-stage .tvd-home-rate:empty{display:none!important;}\n.tvd-home-stage .tvd-home-date,.tvd-home-stage .tvd-home-ratings,.tvd-home-stage .tvd-home-overview,.tvd-home-stage .tvd-home-facts{margin-top:.62em;}\n.tvd-home-stage .tvd-home-overview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;max-height:3.9em;overflow:hidden;}\n.tvd-home-stage .tvd-home-facts,.tvd-home-stage .tvd-home-date{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n.tvd-home-stage .tvd-home-rate{display:inline-block;margin-right:.55em;padding:.35em .72em;line-height:1.22;background:rgba(22,24,30,.6);border:1px solid rgba(255,255,255,.18);border-radius:1.5em;font-weight:600;}\n.tvd-home-stage .tvd-home-shelf{position:absolute!important;z-index:1;bottom:0;left:0;width:100%;height:44.8vh!important;padding:0!important;scroll-snap-type:y mandatory;}\n.tvd-home-stage .tvd-home-shelf>.scroll__content,.tvd-home-stage .tvd-home-shelf>.scroll__content>.scroll__body{padding:0!important;margin:0!important;}\n.tvd-home-stage .tvd-home-shelf,.tvd-home-stage .tvd-home-shelf .scroll{mask-image:none!important;-webkit-mask-image:none!important;}\n.tvd-home-stage .tvd-home-shelf .items-line{height:44.8vh;min-height:44.8vh;padding:0!important;margin:0!important;scroll-snap-align:start;}\n.tvd-home-stage .tvd-home-shelf .items-line__head{margin:0!important;padding:0 2vw!important;height:7vh;align-items:center;}\n.tvd-home-stage .tvd-home-shelf .items-line__title{font-size:2.85vh;line-height:1.15;font-weight:700;}\n.tvd-home-stage .tvd-home-shelf .items-line__more{display:none;}\n.tvd-home-stage .tvd-home-shelf .items-line__body .scroll__content{padding:0 2vw!important;overflow:visible;}\n.tvd-home-stage .tvd-home-shelf .items-line__body .scroll__body{padding:0!important;display:flex;flex-wrap:nowrap;}\n.tvd-home-stage .tvd-home-shelf .items-line .card,.tvd-home-stage .tvd-home-shelf .items-line .card-more{box-sizing:border-box;width:23.2vh!important;flex:0 0 23.2vh!important;padding:0!important;margin:0 2.0vh 0 0!important;transform:none!important;}\n.tvd-home-stage .tvd-home-shelf .card .card__view,.tvd-home-stage .tvd-home-shelf .card-more .card-more__box{height:34.8vh!important;padding:0!important;border-radius:1.1vh;overflow:hidden;}\n.tvd-home-stage .tvd-home-shelf .card .card__img{border-radius:0;}\n.tvd-home-stage .tvd-home-shelf .card .card__view:before,.tvd-home-stage .tvd-home-shelf .card .card__view:after,.tvd-home-stage .tvd-home-shelf .card__title,.tvd-home-stage .tvd-home-shelf .card__age,.tvd-home-stage .tvd-home-shelf .card__type,.tvd-home-stage .tvd-home-shelf .card__vote,.tvd-home-stage .tvd-home-shelf .card__quality,.tvd-home-stage .tvd-home-shelf .card__textbox{display:none!important;}\n.head .head__body.tvd-home-head{position:relative;height:7.6vh;min-height:3.3em;padding:.4em 1.3vw;}\n.head__body.tvd-home-head .head__title,.head__body.tvd-home-head .head__markers,.head__body.tvd-home-head .head__logo-icon{display:none;}\n.tvd-home-head .tvd-home-nav{position:absolute;left:45%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;white-space:nowrap;min-height:5.7vh;padding:.14em .45em;border-radius:2.2em;border:1px solid rgba(255,255,255,.16);background:rgba(24,27,34,.72);font-size:1.8vh;line-height:1.2;color:#fff;}\n.tvd-home-head .tvd-home-tab,.tvd-home-head .tvd-home-command{display:flex;align-items:center;justify-content:center;cursor:pointer;font-weight:700;border-radius:2em;height:3.9vh;}\n.tvd-home-head .tvd-home-tab{padding:0 .98em;}\n.tvd-home-head .tvd-home-command{width:2.25em;}\n.tvd-home-head .tvd-home-command svg{width:1.12em;height:1.12em;display:block;}\n/* Only one right-hand material. Native controls are never cloned or rebound. */\n.head__body .head__actions.tvd-head-dock{display:flex;align-items:center;order:4;margin:0 0 0 auto;padding:.14em .45em;box-sizing:border-box;min-height:5.7vh;border-radius:2.2em;font-size:1.8vh;}\n.head__body .tvd-head-dock>.head__action{width:3.9vh;height:3.9vh;min-width:0;margin:0 .06em;box-sizing:border-box;padding:.39em;color:#fff;border-radius:2em;}\n.head__body .tvd-head-dock>.head__action:not(.focus):not(.hover){background:transparent!important;}\n.head__body .tvd-head-dock>.head__action{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}\n.head__body .tvd-head-dock>.head__action svg{width:1.12em!important;height:1.12em!important;}\n.head__body .tvd-head-dock>.open--profile{order:9;margin:0 .1em;overflow:hidden;}\n.head__body .tvd-head-dock>.open--profile>img,.head__body .tvd-head-dock>.open--profile>svg{width:1.42em!important;height:1.42em!important;object-fit:cover;border-radius:100%;}\n.head__body .tvd-head-dock>.head__time{order:10;display:flex;align-items:center;margin:0;padding:0 .3em;min-height:0;border:0;border-radius:0;background:transparent!important;box-shadow:none;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;}\n.head__body .tvd-head-dock>.head__time .head__time-now{margin:0;font-size:1.04em;font-weight:700;}\n.head__body .tvd-head-dock>.head__time>div:not(:first-child){display:none;}\n.head__body.tvd-home-head .head__backward,.head__body.tvd-home-head .head__menu-icon{display:none;}\n@media (max-aspect-ratio:3/2){.tvd-home-stage .tvd-home-info{width:60vw;}.tvd-home-head .tvd-home-tab{padding:0 .55em;}}\n.activity .tvd-home-stage>.tvd-home-shelf .card{height:34.8vh!important;}\n.tvd-home-stage .tvd-home-rate .tvd-home-source{margin-left:.5em;font-weight:600;font-size:.78em;}\n.tvd-home-stage .tvd-home-source-plain{opacity:.76;}\n/* Keep the stock actions in place. The main four shortcuts have native\n   equivalents outside the themed views; unrelated third-party icons survive. */\n.head__body.tvd-home-head .head__actions>.open--search,\n.head__body.tvd-home-head .head__actions>.open--settings,\nbody.tvd-theme .head .head__actions>.new-year__button,\n.head__body.tvd-home-head .head__actions>.full--screen{display:none;}\n.tvd-home-head .tvd-home-nav{padding-left:.75em;padding-right:.75em;}\n\n.head .head__body.tvd-home-head .head__menu-icon,\n.head .head__body.tvd-home-head .head__backward{display:none!important;}\n\n.tvd-home-stage .tvd-home-progress{position:absolute;z-index:4;bottom:3%;left:5%;width:90%;height:4px;overflow:hidden;border-radius:4px;background:rgba(0,0,0,.7);pointer-events:none;}\n.tvd-home-stage .tvd-home-progress-bar{height:100%;background:#fff;}\n.tvd-home-stage .tvd-home-progress-label{display:none;position:absolute;z-index:4;left:6%;right:5%;bottom:7%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff;font-size:.81em;line-height:1.2;text-shadow:1px 0 #111,-1px 0 #111,0 1px #111,0 -1px #111;pointer-events:none;}\n.tvd-home-stage .card.focus .tvd-home-progress-label,.tvd-home-stage .card.hover .tvd-home-progress-label{display:block;}\n@media (hover:hover){.tvd-home-stage .card:hover .tvd-home-progress-label{display:block;}}\n.tvd-home-stage .tvd-home-has-caption .card-watched{background:transparent;}\n.tvd-home-stage .tvd-home-has-caption .card-watched__item:first-child{display:none;}\n.head__body.tvd-home-head .head__actions>.open--broadcast{display:none!important;}\n\n/* The native activity owns the archived slide; leave no unstyled added item\n   visible during its transition into another screen. */\nbody:not(.tvd-home) .tvd-home-scene, body:not(.tvd-home) .tvd-home-progress,\nbody:not(.tvd-home) .tvd-home-progress-label,\nbody .tvd-home-scene.tvd-home-parked{display:none!important;}\n\n/* Each native row owns a hard clip. Episode footers/promos from other row\n   variants must not extend into the current row or hero, even on old WebKit. */\n.tvd-home-stage .tvd-home-shelf{overflow:hidden!important;}\n.tvd-home-stage .tvd-home-shelf .items-line{position:relative;overflow:hidden!important;box-sizing:border-box;}\n.tvd-home-stage .tvd-home-shelf .card{position:relative;}\n.tvd-home-stage .tvd-home-shelf .card--wide .card__promo{display:none!important;}\n.tvd-home-stage .tvd-home-shelf .card .card__subscribe{position:absolute!important;left:5%;right:5%;bottom:11%;max-width:90%;margin:0!important;overflow:hidden;white-space:nowrap;z-index:5;pointer-events:none;}\n.tvd-home-stage .tvd-home-shelf .card .card__subscribe-voice{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n/* Native timetable episode thumbnails retain their landscape shape, their\n   episode details and click action. The redundant mini poster footer is hidden. */\n.tvd-home-stage .tvd-home-shelf .card-episode{width:53vh!important;max-width:45vw;flex:0 0 53vh;margin:0 3.25vh 0 0!important;position:relative;transform:none!important;}\n.tvd-home-stage .tvd-home-shelf .card-episode__footer{display:none!important;}\n.tvd-home-stage .tvd-home-shelf .card-episode__body{margin:0!important;position:relative;}\n.tvd-home-stage .tvd-home-shelf .card-episode .full-episode{position:relative;display:block;margin:0;overflow:hidden;border-radius:1.1vh;height:29.8vh;}\n.tvd-home-stage .tvd-home-shelf .card-episode .full-episode__img{position:absolute!important;left:0;right:0;top:0;bottom:0;width:100%!important;height:100%!important;padding:0!important;overflow:hidden;border-radius:1.1vh;}\n.tvd-home-stage .tvd-home-shelf .card-episode .full-episode__img img{width:100%;height:100%;object-fit:cover;}\n.tvd-home-stage .tvd-home-shelf .card-episode .full-episode__body{position:absolute!important;left:1em;right:1em;bottom:1em;z-index:3;max-height:55%;overflow:hidden;margin:0!important;text-shadow:0 1px 3px #000;pointer-events:none;}\n.tvd-home-stage .tvd-home-has-caption .card-watched .time-line{display:none!important;}\n.tvd-home-stage .card-episode.focus .tvd-home-progress-label,.tvd-home-stage .card-episode.hover .tvd-home-progress-label{display:block;}\n\n/* One short lift into a persistent zoom. Only artwork is transformed; native\n   hitboxes, rows, scroll coordinates and progress data do not move. These\n   are the film/episode templates in activities and search, not player UI. */\n@-webkit-keyframes tvd-poster-lift {\n  from { -webkit-transform:translateY(0) scale(1); }\n  38% { -webkit-transform:translateY(-.9em) scale(1.045); }\n  to { -webkit-transform:translateY(0) scale(1.10); }\n}\n@keyframes tvd-poster-lift {\n  from { transform:translateY(0) scale(1); }\n  38% { transform:translateY(-.9em) scale(1.045); }\n  to { transform:translateY(0) scale(1.10); }\n}\nbody.tvd-theme .activity--active .card > .card__view,\nbody.tvd-theme .activity--active .card-more > .card-more__box,\nbody.tvd-theme .activity--active .card-episode .full-episode,\nbody.tvd-theme .search .card > .card__view,\nbody.tvd-theme .search .card-more > .card-more__box {\n  transition:transform .16s ease-out;\n}\nbody.tvd-theme .activity--active .card.focus > .card__view,\nbody.tvd-theme .activity--active .card.hover > .card__view,\nbody.tvd-theme .activity--active .card-more.focus > .card-more__box,\nbody.tvd-theme .activity--active .card-more.hover > .card-more__box,\nbody.tvd-theme .activity--active .card-episode.focus .full-episode,\nbody.tvd-theme .activity--active .card-episode.hover .full-episode,\nbody.tvd-theme .search .card.focus > .card__view,\nbody.tvd-theme .search .card.hover > .card__view,\nbody.tvd-theme .search .card-more.focus > .card-more__box,\nbody.tvd-theme .search .card-more.hover > .card-more__box {\n  transform:translateY(0) scale(1.10);\n  -webkit-animation:tvd-poster-lift .30s ease-out !important;\n  animation:tvd-poster-lift .30s ease-out !important;\n}\nbody.tvd-theme .activity--active .card.focus > .card__view:after,\nbody.tvd-theme .activity--active .card.hover > .card__view:after,\nbody.tvd-theme .activity--active .card-more.focus > .card-more__box:after,\nbody.tvd-theme .activity--active .card-more.hover > .card-more__box:after,\nbody.tvd-theme .activity--active .card-episode.focus .full-episode:after,\nbody.tvd-theme .activity--active .card-episode.hover .full-episode:after,\nbody.tvd-theme .search .card.focus > .card__view:after,\nbody.tvd-theme .search .card.hover > .card__view:after,\nbody.tvd-theme .search .card-more.focus > .card-more__box:after,\nbody.tvd-theme .search .card-more.hover > .card-more__box:after { content:none; }\nbody.tvd-theme.no--animation .activity--active .selector > .card__view,\nbody.tvd-theme.no--animation .activity--active .selector > .card-more__box,\nbody.tvd-theme.no--animation .activity--active .card-episode .full-episode,\nbody.tvd-theme.no--animation .search .selector > .card__view,\nbody.tvd-theme.no--animation .search .selector > .card-more__box { -webkit-animation:none!important;animation:none!important;transition:none; }\n@media(prefers-reduced-motion:reduce) {\n  body.tvd-theme .activity--active .selector.selector > .card__view,\n  body.tvd-theme .activity--active .selector.selector > .card-more__box,\n  body.tvd-theme .activity--active .card-episode.selector .full-episode,\n  body.tvd-theme .search .selector.selector > .card__view,\n  body.tvd-theme .search .selector.selector > .card-more__box { -webkit-animation:none!important;animation:none!important;transition:none; }\n}\n/* The row remains clipped. Reserve a small gutter *inside* the horizontal\n   viewport so keyboard and touch both show the top edge of the focused art. */\n.tvd-home-stage .items-line__body .scroll--horizontal { margin-top:-1.4vh;padding-top:2.5vh;padding-bottom:1.4vh; }\n\n/* Never start a native image drag or select text while pulling a native row. */\n.tvd-home-stage .items-line.tvd-mouse-drag,.tvd-home-stage .items-line.tvd-mouse-drag *{cursor:grabbing!important;-webkit-user-select:none;user-select:none;}\n\n/* Only the current native Full activity. No app-wide native template overrides. */\ndiv.activity.activity--active .tvd-feature-art {\n  top:auto; bottom:0; left:0; width:100%; max-width:none; height:100vh;\n  object-fit:cover; object-position:50% 45%;\n  -webkit-mask-image:none; mask-image:none;\n}\ndiv.activity.activity--active .tvd-feature-art.loaded { opacity:1; }\ndiv.activity.activity--active .tvd-feature-art[src$=\"img_broken.svg\"] { visibility:hidden; }\ndiv.activity.activity--active .tvd-feature-art.dim { opacity:.22; }\ndiv.activity--active .tvd-feature {\n  box-sizing:border-box; position:relative; padding:0 2.8vw 4.5vh;\n  display:flex; flex-direction:column; justify-content:flex-end; overflow:visible;\n}\ndiv.activity.activity--active .tvd-feature-backdrop:before {\n  content:\"\"; position:absolute; bottom:0; left:0; right:0; height:100vh; z-index:-1; pointer-events:none;\n  background:linear-gradient(0deg,rgba(0,0,0,.86),rgba(0,0,0,0) 57%),linear-gradient(90deg,rgba(0,0,0,.93),rgba(0,0,0,.5) 40%,transparent 83%);\n}\ndiv.activity.activity--active .tvd-feature-art { z-index:-2; }\ndiv.activity--active .tvd-feature .full-start-new__body { width:100%; position:relative; }\ndiv.activity--active .tvd-feature .full-start-new__left { display:none; }\n/* An already authorized native Full with no working landscape keeps the\n * same hierarchy. The actual native poster is decoration on the right, not\n * a second fetch or stretched portrait. With no poster only the gradient remains. */\ndiv.activity--active .tvd-feature.tvd-no-landscape {\n  background:linear-gradient(180deg,transparent 0%,rgba(16,19,25,.75) 25%,rgba(16,19,25,.93) 85%,transparent 100%);\n}\nbody:not(.card--no-cover):not(.no--poster) div.activity--active .tvd-feature.tvd-no-landscape .full-start-new__left {\n  display:block;position:absolute;right:5.8vw;bottom:1.6vh;pointer-events:none;\n  width:21vw;max-width:37vh;margin:0;\n}\ndiv.activity--active .tvd-feature.tvd-no-landscape .full-start-new__poster {background:transparent;}\ndiv.activity--active .tvd-feature.tvd-no-landscape img.full--poster[src$=\"img_broken.svg\"] {visibility:hidden;}\ndiv.activity--active .tvd-feature .full-start-new__right {\n  flex:0 1 48.4%; max-width:48em; min-width:0; margin:0; padding:0; background:none;\n  display:flex; flex-direction:column; align-items:flex-start; text-align:left; overflow:visible;\n}\ndiv.activity--active .tvd-feature .full-start-new__title {\n  order:0; font-size:2.9em; line-height:1.1; max-width:100%;\n  margin:0 0 .25em; color:white; text-shadow:0 2px 9px #202020;\n  display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden;\n}\ndiv.activity--active .tvd-feature .tvd-feature-logo { display:none; }\ndiv.activity--active .tvd-has-logo .full-start-new__title { display:none; }\ndiv.activity--active .tvd-has-logo .tvd-feature-logo {\n  display:block; order:0; width:82%; max-height:13.8vh; margin-bottom:.7em;\n  object-fit:contain; object-position:left bottom;\n}\ndiv.activity--active .tvd-feature .full-start-new__head {\n  order:1; color:rgba(255,255,255,.82); font-size:1.05em; line-height:1.35; margin:0 0 .3em;\n}\ndiv.activity--active .tvd-feature .full-start-new__rate-line { order:2; margin:0 0 .55em; flex-wrap:wrap; }\ndiv.activity--active .tvd-feature .full-start__rate,\ndiv.activity--active .tvd-feature .full-start__pg,\ndiv.activity--active .tvd-feature .full-start__status {\n  color:white; background:rgba(22,24,30,.6); border:1px solid rgba(255,255,255,.22);\n  border-radius:1em; margin-right:.4em; padding:.24em .55em;\n}\ndiv.activity--active .tvd-feature .full-start__rate { display:inline-flex; align-items:center; font-size:1em; padding:.3em .65em; min-height:2.1em; }\ndiv.activity--active .tvd-feature .full-start__rate > div:first-child { width:auto; height:auto; background:transparent; }\ndiv.activity--active .tvd-feature .full-start-new__rate-line > * { margin-right:.45em!important; }\ndiv.activity--active .tvd-feature .full-start-new__details > * { margin:.22em; }\ndiv.activity--active .tvd-feature .full-start-new__details > :first-child { margin-left:0; }\ndiv.activity--active .tvd-feature .full-start__rate > div:first-child { font-size:1em; line-height:1.15; font-weight:900; }\ndiv.activity--active .tvd-feature .full-start__rate > div + div,\ndiv.activity--active .tvd-feature .full-start__rate > .tvd-rating-mark { line-height:1; font-size:.7em; margin-left:.3em; }\ndiv.activity--active .tvd-feature .full-start__rate > .tvd-rating-label-hidden { display:none !important; }\ndiv.activity--active .tvd-feature .full-start-new__tagline { display:none; }\ndiv.activity--active .tvd-feature .tvd-overview {\n  order:3; font-size:1.04em; line-height:1.45; color:rgba(255,255,255,.86); margin:0 0 .35em;\n  display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:5; overflow:hidden;\n}\ndiv.activity--active .tvd-feature .tvd-more {\n  order:4; margin:0 0 .5em; padding:.25em .6em; color:white; font-size:.86em; border-radius:1em; cursor:pointer;\n}\ndiv.activity--active .tvd-feature .tvd-more.focus,\ndiv.activity--active .tvd-feature .tvd-more.hover { background:rgba(255,255,255,.16); box-shadow:inset 0 1px 0 rgba(255,255,255,.12); }\ndiv.activity--active .tvd-feature .full-start-new__details { order:5; font-size:1.05em; line-height:1.3; margin:0 0 .65em; color:rgba(255,255,255,.9); }\ndiv.activity--active .tvd-feature .full-start-new__reactions { display:none; }\ndiv.activity--active .tvd-suppressed-row { display:none !important; }\ndiv.activity--active .tvd-feature .full-start-new__buttons {\n  order:7; box-sizing:border-box; display:inline-flex; flex-wrap:wrap; align-items:center; max-width:100%;\n  margin:0; padding:.24em .34em; border:1px solid rgba(255,255,255,.13); border-radius:1.8em;\n  color:white; background:rgba(22,24,30,.68);\n}\ndiv.activity--active .tvd-feature .tvd-empty-capsule { display:none !important; }\ndiv.activity--active .tvd-feature .tvd-source-fallback { order:8; align-self:flex-start; margin:.4em 0 0; }\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button {\n  font-size:1em; line-height:1.2; min-width:3.05em; min-height:2.8em; margin:0 .06em; padding:.55em .75em; max-width:100%;\n  display:inline-flex; justify-content:center; box-sizing:border-box; border:1px solid transparent; border-radius:1.5em;\n  box-shadow:none; background:transparent; color:white;\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button > svg { width:1.35em; height:1.35em; }\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button.focus,\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button.hover {\n  background:rgba(255,255,255,.16); border-color:rgba(255,255,255,.19); box-shadow:inset 0 1px 0 rgba(255,255,255,.12); color:white;\n}\n/* Only the selected action expands. Each selected width is identical,\n * independent of language: moving towards the right uses the space just\n * released by the previous selection, so the newly entered icon never\n * jumps from underneath the pointer. No reserved slots or pointer trapping. */\ndiv.activity--active .tvd-feature .full-start-new__buttons.tvd-pointer-actions > .full-start__button {\n  position:relative;z-index:0;width:3.05em;min-width:3.05em;max-width:100%;\n  margin-left:0;margin-right:0;padding-left:.54em;padding-right:.54em;border-radius:0;\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons.tvd-pointer-actions > .full-start__button > svg + span {\n  display:none;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none;\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons.tvd-pointer-actions > .full-start__button.focus,\ndiv.activity--active .tvd-feature .full-start-new__buttons.tvd-pointer-actions > .full-start__button.hover {\n  width:8.7em;background:transparent;border-color:transparent;box-shadow:none;\n}\n/* The pill is rounded; the button underneath deliberately is not. Thus there\n * are no dead pixels between the controls, including at the curved ends. */\ndiv.activity--active .tvd-feature .tvd-pointer-actions > .full-start__button.focus:before,\ndiv.activity--active .tvd-feature .tvd-pointer-actions > .full-start__button.hover:before {\n  content:\"\";position:absolute;top:-1px;bottom:-1px;left:-1px;right:-1px;z-index:-1;pointer-events:none;\n  box-sizing:border-box;border:1px solid rgba(255,255,255,.19);border-radius:1.5em;\n  background:rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.12);\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons.tvd-pointer-actions > .full-start__button.focus > svg + span,\ndiv.activity--active .tvd-feature .full-start-new__buttons.tvd-pointer-actions > .full-start__button.hover > svg + span {display:block;}\n/* Keep the native feedback on the glyph, not the hit target or its caption. */\nbody.advanced--animation div.activity--active .tvd-feature .tvd-pointer-actions > .full-start__button.animate-trigger-enter,\ndiv.activity--active .tvd-feature .tvd-pointer-actions > .full-start__button.focus:not(.animate-trigger-enter),\ndiv.activity--active .tvd-feature .tvd-pointer-actions > .full-start__button.hover:not(.animate-trigger-enter) {\n  -webkit-animation-name:none; animation-name:none;\n}\n@media (prefers-reduced-motion:no-preference) {\n  body.advanced--animation:not(.no--animation) .tvd-feature .tvd-pointer-actions > .full-start__button.focus > svg,\n  body.advanced--animation:not(.no--animation) .tvd-feature .tvd-pointer-actions > .full-start__button.hover > svg {\n    -webkit-animation:animation-button-focus .2s; animation:animation-button-focus .2s;\n  }\n  body.advanced--animation:not(.no--animation) .tvd-feature .tvd-pointer-actions > .full-start__button.animate-trigger-enter > svg {\n    -webkit-animation:animation-trigger-enter .2s forwards; animation:animation-trigger-enter .2s forwards;\n  }\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons:not(.tvd-pointer-actions) > .full-start__button:not(.focus):not(.hover) > svg + span,\ndiv.activity--active .tvd-feature .full-start-new__buttons > .tvd-source-replaced,\ndiv.activity--active .tvd-feature .full-start-new__buttons > .tvd-suppressed-action { display:none; }\nbody.tvd-glass .activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { background-color:rgba(22,24,30,.28); }\n@media (min-aspect-ratio:205/100) { div.activity--active .tvd-feature .full-start-new__right { flex-basis:42%; } }\n@media (max-aspect-ratio:16/10) { div.activity--active .tvd-feature .full-start-new__right { flex-basis:62%; } }\n\n/* No flashes of the restored native layout during the old slide's exit.\n * Only actual, previously themed Full slides are marked. The active native\n * loader/fallback continue to render; no global delayed visibility gate. */\nbody.tvd-theme .activity.tvd-detail-slide:not(.activity--active) {visibility:hidden;}\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-person.focus,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-person.hover,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .tvd-source-fallback.focus,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .tvd-source-fallback.hover {\n  background:rgba(255,255,255,.16); color:#fff; box-shadow:inset 0 1px 0 rgba(255,255,255,.12);\n}\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode.focus::after,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode.hover::after {display:none;}\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode {\n  -webkit-transition:-webkit-transform .18s ease-out; transition:transform .18s ease-out;\n}\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode.focus,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode.hover {\n  z-index:1; -webkit-transform:translateY(-.18em) scale(1.07); transform:translateY(-.18em) scale(1.07);\n}\nbody.tvd-theme.no--animation .activity.tvd-detail-slide.activity--active .full-episode {transition:none;-webkit-transition:none;}\n@media (prefers-reduced-motion:reduce) {\n  body.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode {transition:none;-webkit-transition:none;}\n  body.tvd-theme .activity.tvd-detail-slide.activity--active .full-person .full-person__photo {animation:none!important;-webkit-animation:none!important;}\n}\n\n/* Both islands and film actions use a single local surface; children do not filter. */\n.head .tvd-material, .tvd-feature .tvd-material {\n  background:rgba(35,38,45,.84); border:1px solid rgba(255,255,255,.16);\n  color:#fff; border-radius:1.55em;\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.10), 0 4px 12px rgba(0,0,0,.12);\n}\n@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){\nbody.tvd-glass .head .tvd-material,\nbody.tvd-glass:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material {\n  background:rgba(22,24,30,.28);\n  -webkit-backdrop-filter:blur(18px) saturate(140%); backdrop-filter:blur(18px) saturate(140%);\n}\n}\n\n/* Native Lampa drawers, not proxy menus. Their controllers, list order,\n   scrolling, parental checks, editor and click-to-close stay native. */\nbody.tvd-theme .settings__layer,body.tvd-theme .selectbox__layer{\n  background:rgba(0,0,0,.24);-webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n}\nbody.tvd-theme .settings__content,body.tvd-theme .selectbox__content{\n  box-sizing:border-box;background:rgba(25,28,34,.93)!important;border:1px solid rgba(255,255,255,.12);\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 12px 30px rgba(0,0,0,.24);\n  border-radius:1.35em;color:white;overflow:hidden;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n}\nbody.tvd-theme .settings__head{padding:1.75em 2em 2.35em;}\nbody.tvd-theme .selectbox__head{padding:.12em .2em .6em;}\nbody.tvd-theme .settings__title{margin:0;text-align:left;font-size:2.2em;font-weight:300;color:#fff;}\nbody.tvd-theme .selectbox__title{\n  margin:0;text-align:center;font-size:1.12em;font-weight:700;line-height:1.45;color:#fff;\n}\nbody.tvd-theme .settings__body,body.tvd-theme .selectbox__body{\n  min-height:0;flex:1 1 auto;padding:.28em .1em;box-sizing:border-box;overflow:hidden;\n}\nbody.tvd-theme .settings__body>.scroll,body.tvd-theme .selectbox__body>.scroll{min-height:0;height:100%!important;max-height:100%!important;}\nbody.tvd-theme .settings__body .scroll__content{padding:1.9em 0 .18em;}\nbody.tvd-theme .selectbox__body .scroll__content{padding:2.05em 0 .18em;}\nbody.tvd-theme .settings__body .settings-folder,\nbody.tvd-theme .settings__body .settings-param,\nbody.tvd-theme .selectbox__body .selectbox-item{\n  border-radius:1em;padding:.75em 1em;margin:0 0 .30em;color:rgba(255,255,255,.94);\n  background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.065);\n  box-sizing:border-box;box-shadow:none;will-change:auto;\n}\n/* Stock Select positions its marker for a much taller row. Anchor to the\n   actual row center, including wrapped titles and locked CUB status rows.\n   Keep the native check state, touch target and premium click handler. */\nbody.tvd-theme .selectbox__body .selectbox-item--checkbox,\nbody.tvd-theme .selectbox__body .selectbox-item.selected:not(.nomark),\nbody.tvd-theme .selectbox__body .selectbox-item.picked{padding-right:3.75em;}\nbody.tvd-theme .selectbox__body .selectbox-item>.selectbox-item__checkbox,\nbody.tvd-theme .selectbox__body .selectbox-item>.selectbox-item__lock{\n  top:50%;right:1.15em;bottom:auto;margin-top:0;\n  -webkit-transform:translateY(-50%);transform:translateY(-50%);\n}\nbody.tvd-theme .selectbox__body .selectbox-item>.selectbox-item__lock{\n  width:1.4em;height:1.4em;line-height:0;\n}\nbody.tvd-theme .selectbox__body .selectbox-item>.selectbox-item__lock>svg{\n  display:block;width:100%!important;height:100%!important;\n}\n@supports selector(:has(> i)){\n  body.tvd-theme .selectbox__body .selectbox-item:has(>.selectbox-item__lock){padding-right:3.75em;}\n}\nbody.tvd-theme .selectbox__body .selectbox-item.selected{border-color:rgba(255,255,255,.29);background:rgba(255,255,255,.10)!important;}\nbody.tvd-theme .selectbox__body .selectbox-item.selected:after{border-color:#fff;}\nbody.tvd-theme .settings__body .settings-folder__name,\nbody.tvd-theme .settings__body .settings-param__name,\nbody.tvd-theme .selectbox__body .selectbox-item__title{font-size:1em;font-weight:600;line-height:1.25;color:inherit;}\nbody.tvd-theme .settings__body .settings-folder__descr,\nbody.tvd-theme .settings__body .settings-param__descr,\nbody.tvd-theme .settings__body .settings-param__value,\nbody.tvd-theme .selectbox__body .selectbox-item__subtitle{font-size:.84em;color:rgba(255,255,255,.7);line-height:1.35;}\nbody.tvd-theme .settings__body .settings-folder__icon{width:1.65em;height:1.65em;margin-right:.85em;color:inherit;filter:none;}\nbody.tvd-theme .settings__body .settings-param-title{color:rgba(255,255,255,.55);font-size:.84em;}\nbody.tvd-theme .menu__item{padding:.45em .88em;border-radius:20em;min-height:2.35em;box-sizing:border-box;}\nbody.tvd-theme .menu__item .menu__ico{margin-right:.55em;width:1.22em;height:1.22em;}\nbody.tvd-theme .menu__item .menu__ico>svg{width:1.22em;height:1.22em;}\nbody.tvd-theme .menu__item .menu__text{font-size:1.2em;font-weight:300;line-height:1.15;}\nbody.tvd-theme .menu__item.focus .menu__ico>img,\nbody.tvd-theme .menu__item.hover .menu__ico>img,\nbody.tvd-theme .menu__item.traverse .menu__ico>img{filter:none;-webkit-filter:none;}\nbody.tvd-theme .menu__item.focus .menu__ico [stroke],\nbody.tvd-theme .menu__item.hover .menu__ico [stroke],\nbody.tvd-theme .menu__item.traverse .menu__ico [stroke]{stroke:#fff;}\nbody.tvd-theme .menu__list{padding:.12em;margin:0;}\nbody.tvd-theme .menu__split{width:auto;margin:.27em .55em;border-width:1px;}\n@media (min-width:768px) and (orientation:landscape){\n  body.tvd-theme:not(.menu--always):not(.light--version) .wrap__left{\n    position:fixed;top:50%;left:1em;right:auto;bottom:auto;margin:0;padding:.32em;\n    width:10.8em;max-width:28vw;height:auto!important;max-height:63vh;overflow:hidden;\n    box-sizing:border-box;z-index:15;opacity:0;pointer-events:none;\n    border-radius:1.35em;background:rgba(25,28,34,.93);border:1px solid rgba(255,255,255,.12);\n    box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 12px 30px rgba(0,0,0,.24);\n    font-size:2.5vh;transform:translate(-120%,-50%);transition:transform .24s ease,opacity .18s ease;will-change:auto;\n    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n  }\n  body.tvd-theme.menu--open:not(.menu--always):not(.light--version) .wrap__left{\n    opacity:1;pointer-events:auto;transform:translate(0,-50%);\n  }\n  body.tvd-theme.menu--open:not(.menu--always):not(.light--version) .wrap__content{transform:none;}\n  body.tvd-theme:not(.menu--always):not(.light--version) .wrap__left>.scroll{\n    -webkit-mask-image:none;mask-image:none;\n    max-height:calc(63vh - .7em);height:auto!important;\n  }\n  body.tvd-theme:not(.menu--always):not(.light--version) .wrap__left>.scroll>.scroll__content{\n    padding:0;max-height:calc(63vh - .7em);-webkit-mask-image:none;mask-image:none;\n  }\n  body.tvd-theme .settings,body.tvd-theme .selectbox{font-size:2.2vh;}\n  body.tvd-theme .settings .settings__content,body.tvd-theme .selectbox .selectbox__content{\n    top:5vh;bottom:5vh;left:auto;right:1em;width:32em;max-width:42vw;\n    height:auto!important;min-height:0;max-height:none;margin:0;padding:1em .95em .8em;\n    opacity:0;visibility:hidden;transform:translateX(112%);transition:transform .25s ease,opacity .2s ease,visibility 0s linear .25s;will-change:auto;\n    display:flex;flex-direction:column;\n  }\n  body.tvd-theme.settings--open .settings .settings__content,\n  body.tvd-theme.selectbox--open .selectbox .selectbox__content{\n    opacity:1;visibility:visible;transform:translateX(0);transition-delay:0s;\n  }\n  body.tvd-theme .settings.animate .settings__content,\n  body.tvd-theme .selectbox.animate .selectbox__content,\n  body.tvd-theme .settings.animate-down .settings__content,\n  body.tvd-theme .selectbox.animate-down .selectbox__content{\n    animation:none!important;-webkit-animation:none!important;\n  }\n}\n@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){\n  /* Exactly one active drawer surface; native full-screen scrims stay flat. */\n  body.tvd-glass.settings--open:not(.selectbox--open) .settings__content,\n  body.tvd-glass.selectbox--open .selectbox__content{\n    background:rgba(22,24,30,.42)!important;\n    -webkit-backdrop-filter:blur(22px) saturate(140%)!important;\n    backdrop-filter:blur(22px) saturate(140%)!important;\n  }\n  @media (min-width:768px) and (orientation:landscape){\n    body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open) .wrap__left{\n      background:rgba(22,24,30,.42);\n      -webkit-backdrop-filter:blur(22px) saturate(140%)!important;\n      backdrop-filter:blur(22px) saturate(140%)!important;\n    }\n  }\n  /* The top bar stays glass; stop filtering the covered film action strip. */\n  body.tvd-glass.settings--open .tvd-feature .tvd-material,body.tvd-glass.selectbox--open .tvd-feature .tvd-material{\n    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n  }\n}\n\nbody.tvd-theme.tvd-header .wrap__left .menu:not(.editable) .menu__item[data-action=\"main\"],\nbody.tvd-theme.tvd-header .wrap__left .menu:not(.editable) .menu__item[data-action=\"movie\"],\nbody.tvd-theme.tvd-header .wrap__left .menu:not(.editable) .menu__item[data-action=\"tv\"],\nbody.tvd-theme.tvd-header .wrap__left .menu:not(.editable) .menu__item[data-action=\"cartoon\"]{display:none!important;}\nbody.tvd-theme .menu__item.focus .menu__ico path[fill]:not([fill=\"none\"]),\nbody.tvd-theme .menu__item.hover .menu__ico path[fill]:not([fill=\"none\"]),\nbody.tvd-theme .menu__item.traverse .menu__ico path[fill]:not([fill=\"none\"]){fill:currentColor!important;}\n\n@media (max-width:767px),(orientation:portrait){\n  body.tvd-theme .settings__head{padding:.75em 1em .45em;}\n  body.tvd-theme .settings__title{font-size:1.75em;}\n  body.tvd-theme .settings__body .scroll__content,\n  body.tvd-theme .selectbox__body .scroll__content{padding:.4em 0;}\n}\n\n/* One focus colour for buttons, never a filter on the individual control. */\nbody.tvd-theme .head .head__action.focus,body.tvd-theme .head .head__action.hover,\nbody.tvd-theme .head .tvd-home-nav .selector.focus,body.tvd-theme .head .tvd-home-nav .selector.hover,\nbody.tvd-theme .menu__item.focus,body.tvd-theme .menu__item.hover,body.tvd-theme .menu__item.traverse,\nbody.tvd-theme .settings__body .selector.focus,body.tvd-theme .settings__body .selector.hover,\nbody.tvd-theme .selectbox__body .selectbox-item.focus,body.tvd-theme .selectbox__body .selectbox-item.hover,\nbody.tvd-theme .player-panel .button.selector.focus,body.tvd-theme .player-panel .button.selector.hover,\nbody.tvd-theme .simple-keyboard .hg-button.focus,body.tvd-theme .simple-keyboard .hg-button.hover,\nbody.tvd-theme .simple-keyboard .hg-button.hg-activeButton,\nbody.tvd-theme .modal .simple-button.focus,body.tvd-theme .modal .simple-button.hover,\nbody.tvd-theme .search .search-history-key.focus,body.tvd-theme .search .search-history-key.hover,\nbody.tvd-theme .search .search-source.focus,body.tvd-theme .search .search-source.hover,\nbody.tvd-theme .modal .modal__button.focus,body.tvd-theme .modal .modal__button.hover,\nbody.tvd-theme .navigation-tabs__button.focus,body.tvd-theme .navigation-tabs__button.hover{\n  background:rgba(255,255,255,.16)!important;color:#fff!important;border-color:rgba(255,255,255,.19);\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.16);outline:none;\n}\nbody.tvd-theme .settings__body .settings-folder.focus .settings-folder__icon,\nbody.tvd-theme .selectbox__body .selectbox-item.focus .selectbox-item__checkbox{filter:none;-webkit-filter:none;}\n/* If Settings remains mounted underneath a Select, its lettering and old\n   scrim must not be sampled into the new surface (including flat mode).\n   Small/portrait sheets can have different heights: do not leave a second\n   panel below them. Native hit testing / Back stay with the foreground. */\nbody.tvd-theme.selectbox--open .settings .settings__content{visibility:hidden!important;opacity:0!important;transition:none!important;}\nbody.tvd-theme.selectbox--open .settings .settings__layer{background:transparent;}\n@media (min-width:768px) and (orientation:landscape){\n  /* For a direct same-size Settings -> Select, the stationary lower sheet\n     owns the original material; only the new sheet's content slides. */\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .settings .settings__content{\n    visibility:visible!important;opacity:1!important;transition:none!important;transform:none!important;pointer-events:none;\n  }\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .settings__content>*{visibility:hidden!important;}\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .settings__layer{display:block;background:rgba(0,0,0,.24);}\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .selectbox__layer{background:transparent;}\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .selectbox .selectbox__content{\n    background:transparent!important;box-shadow:none!important;border-color:transparent;\n    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n  }\n  body.tvd-glass.tvd-select-on-settings.selectbox--open .settings .settings__content{\n    background:rgba(22,24,30,.42)!important;-webkit-backdrop-filter:blur(22px) saturate(140%)!important;backdrop-filter:blur(22px) saturate(140%)!important;\n  }\n}\n\n/* The host reserves 1.65em, but stock external icons request 2em. Size both\n   images and inline SVG to their actual slot, including on old TV engines. */\nbody.tvd-theme .settings__body .settings-folder__icon{align-items:center;justify-content:center;flex:0 0 1.65em;}\nbody.tvd-theme .settings__body .settings-folder__icon>img,\nbody.tvd-theme .settings__body .settings-folder__icon>svg{\n  display:block;width:100%;height:100%;min-width:0;max-width:100%;max-height:100%;object-fit:contain;flex:0 0 auto;\n}\n\n/* Native dialogs (= notification inbox, CUB, confirmations), toast, bell\n   and input share the drawer material. Scrims, individual rows and the\n   full-screen keyboard/modal NEVER allocate a full-screen blur surface. */\nbody.tvd-theme .modal,body.tvd-theme .settings-input,body.tvd-theme .noty,\nbody.tvd-theme .modal.modal--full>.modal__content{\n  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n}\nbody.tvd-theme .modal{background-color:rgba(0,0,0,.32);}\nbody.tvd-theme .settings-input--free{background:rgba(0,0,0,.32)!important;}\nbody.tvd-theme .modal:not(.modal--full)>.modal__content,\nbody.tvd-theme .settings-input>.settings-input__content,\nbody.tvd-theme .bell .bell__item,\nbody.tvd-theme .noty,\nbody.tvd-theme .loading-layer__box,body.tvd-theme .media-loading__status{\n  color:#fff;background:rgba(25,28,34,.93)!important;border:1px solid rgba(255,255,255,.12);\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 8px 24px rgba(0,0,0,.22);\n  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n}\nbody.tvd-theme .modal:not(.modal--full)>.modal__content,body.tvd-theme .bell .bell__item,\nbody.tvd-theme .loading-layer__box,body.tvd-theme .media-loading__status{border-radius:1em;}\nbody.tvd-theme .noty{left:.75em;right:.75em;bottom:.6em;margin:auto;max-width:42em;border-radius:1em;}\nbody.tvd-theme .noty:not(.noty--visible){visibility:hidden;}\nbody.tvd-theme .noty__body{padding:.85em 1.2em;}\nbody.tvd-theme .noty--style--error{border-color:rgba(255,121,121,.7);}\nbody.tvd-theme .noty--style--success{border-color:rgba(101,234,167,.62);}\nbody.tvd-theme .modal .modal__button,body.tvd-theme .modal .simple-button,\nbody.tvd-theme .modal .navigation-tabs__button,body.tvd-theme .modal .notice.selector{\n  border-radius:.8em;color:#fff;background:rgba(255,255,255,.05);\n}\nbody.tvd-theme .modal .navigation-tabs__button.active{background:rgba(255,255,255,.11);}\nbody.tvd-theme .modal .selector.focus,body.tvd-theme .modal .selector.hover{\n  color:#fff!important;background:rgba(255,255,255,.16)!important;\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.16);outline:none;\n}\nbody.tvd-theme .modal.modal--full>.modal__content{background:#262829!important;}\n@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){\n  body.tvd-glass[data-tvd-saturation=\"100\"]{--tvd-popup-filter:blur(22px);}\n  body.tvd-glass[data-tvd-saturation=\"110\"]{--tvd-popup-filter:blur(22px) saturate(110%);}\n  body.tvd-glass[data-tvd-saturation=\"120\"]{--tvd-popup-filter:blur(22px) saturate(120%);}\n  body.tvd-glass[data-tvd-saturation=\"130\"]{--tvd-popup-filter:blur(22px) saturate(130%);}\n  body.tvd-glass .modal:not(.modal--full):not(.hide)>.modal__content,\n  body.tvd-glass .bell.show .bell__item.show,body.tvd-glass .noty.noty--visible,\n  body.tvd-glass .loading-layer__box,body.tvd-glass .media-loading__status{\n    background:rgba(22,24,30,.50)!important;\n    -webkit-backdrop-filter:blur(22px) saturate(140%)!important;backdrop-filter:blur(22px) saturate(140%)!important;\n    -webkit-backdrop-filter:var(--tvd-popup-filter,blur(22px) saturate(140%))!important;backdrop-filter:var(--tvd-popup-filter,blur(22px) saturate(140%))!important;\n  }\n  @media(min-width:768px){\n    body.tvd-glass .settings-input>.settings-input__content{\n      background:rgba(22,24,30,.50)!important;\n      -webkit-backdrop-filter:blur(22px) saturate(140%)!important;backdrop-filter:blur(22px) saturate(140%)!important;\n      -webkit-backdrop-filter:var(--tvd-popup-filter,blur(22px) saturate(140%))!important;backdrop-filter:var(--tvd-popup-filter,blur(22px) saturate(140%))!important;\n    }\n  }\n}\n\n/* Exact CUB Shots UI; never suppress unrelated movies/videos by name. */\nbody.tvd-no-shots .tvd-shots-muted,\nbody.tvd-no-shots .shots-view-button,\nbody.tvd-no-shots .shots-player-button,\nbody.tvd-no-shots .shots-player-segments,\nbody.tvd-no-shots .full-episode__shot-icon,\nbody.tvd-no-shots .settings [data-component=\"shots\"],\nbody.tvd-no-shots .settings-param[data-name=\"shots_in_card\"],\nbody.tvd-no-shots .settings-param[data-name=\"shots_in_player\"],\nbody.tvd-no-shots .settings-param[data-name=\"content_rows_shots_main\"],\nbody.tvd-no-shots .menu-edit-list__item[data-row=\"shots_main\"],\nbody.tvd-no-shots .menu__item[data-action=\"shots\"],\nbody.tvd-no-shots .head__action[data-action=\"shots\"]{display:none!important;}\n\n/* A native grid, bookmark folder, calendar or feed remains itself. Apply\n   only the common visual presentation, not a second feed or scroll layout. */\nbody.tvd-catalog .activity--active.tvd-catalog-skin{\n  background-color:rgba(8,9,12,.18);\n}\nbody.tvd-theme .activity--active.tvd-catalog-skin .items-line__title{\n  font-size:2.4vh;font-weight:700;color:#fff;\n}\nbody.tvd-theme .activity--active.tvd-catalog-skin .card__view,\nbody.tvd-theme .activity--active.tvd-catalog-skin .card-more__box{\n  border-radius:1.1vh;\n}\nbody.tvd-theme .activity--active.tvd-catalog-skin .card__img{\n  border-radius:inherit;\n}\nbody.tvd-theme .activity--active.tvd-catalog-skin .card__title{\n  font-weight:600;line-height:1.24;color:rgba(255,255,255,.94);\n}\nbody.tvd-theme .activity--active.tvd-catalog-skin .card__age{\n  color:rgba(255,255,255,.64);\n}\nbody.tvd-theme .activity--active.tvd-catalog-skin .card__vote{\n  font-weight:700;color:white;border-radius:1em;background:rgba(22,24,30,.70);border:1px solid rgba(255,255,255,.18);\n}\nbody.tvd-theme .activity--active.tvd-catalog-skin .bookmarks-folder__layer{\n  background:rgba(35,38,45,.84);border:1px solid rgba(255,255,255,.16);border-radius:1.1em;\n}\nbody.tvd-theme .activity--active.tvd-catalog-skin .category-full__more.focus,\nbody.tvd-theme .activity--active.tvd-catalog-skin .category-full__more.hover,\nbody.tvd-theme .activity--active.tvd-catalog-skin .items-line__more.focus,\nbody.tvd-theme .activity--active.tvd-catalog-skin .items-line__more.hover{\n  background:rgba(255,255,255,.16)!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16);border-radius:1em;\n}\n/* Keep the actual desktop Back button on non-root sections and retain\n   important native title/extra controls. Central shortcuts are unchanged. */\nbody.tvd-catalog.mouse--controll:not(.true--mobile) .head .tvd-home-head .head__backward,\nbody.tvd-feed-category.mouse--controll:not(.true--mobile) .head .tvd-home-head .head__backward{\n  display:flex!important;position:absolute;left:.8vw;top:50%;transform:translateY(-50%);z-index:2;pointer-events:auto;\n}\nbody.tvd-catalog .head .tvd-home-head .head__title,\nbody.tvd-feed-category .head .tvd-home-head .head__title{\n  display:block;position:absolute;left:4.7vw;max-width:15vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;\n  font-size:1.65vh;font-weight:600;color:rgba(255,255,255,.9);\n}\nbody.tvd-catalog .head .tvd-head-dock .watch-history__filter{\n  width:auto;min-width:3.9vh;padding:0 .65em;white-space:nowrap;border-radius:1.4em;font-size:.94em;\n}\n@media (max-aspect-ratio:3/2){\n  body.tvd-catalog .head .tvd-home-head .head__title,\n  body.tvd-feed-category .head .tvd-home-head .head__title{max-width:10vw;font-size:1.45vh;left:4.2vw;}\n}\n@media (max-width:767px),(orientation:portrait){\n  body.tvd-catalog .head .tvd-home-head .head__title,\n  body.tvd-feed-category .head .tvd-home-head .head__title{max-width:none;position:static;}\n}\n\n/* Match the basis: one centred native list under the shared navigation.\n   The native Back, search, sort, filter, pager, scroll and file modal keep\n   their existing nodes/handlers. No tinted full-screen layer under the bar. */\n/* Keep the genuine desktop Back as fallback when a provider has not\n   supplied a visible native back-to-card control in the filter toolbar. */\n@media(min-width:768px) and (orientation:landscape){\n  body.tvd-torrents.mouse--controll:not(.true--mobile) .head .tvd-home-head .head__backward{\n    display:flex!important;position:absolute;left:.8vw;top:50%;transform:translateY(-50%);z-index:2;\n  }\n  body.tvd-torrents.tvd-torrent-filter-back.mouse--controll:not(.true--mobile) .head .tvd-home-head .head__backward{display:none!important;}\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .explorer__left{display:none!important;}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .explorer__files{\n  width:100%;max-width:86vw!important;margin:0 auto;padding:0 1.2em!important;box-sizing:border-box;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .explorer__files-head{padding:2.5em 0 .65em!important;padding:clamp(1.8em,5vh,3em) 0 .65em!important;margin-bottom:.25em;}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .explorer__files .torrent-filter{\n  margin:0 auto!important;max-width:100%;\n  border-color:rgba(255,255,255,.12)!important;box-shadow:none!important;\n  background:rgba(22,24,30,.28)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .explorer__files .torrent-filter .simple-button{\n  background:rgba(255,255,255,.05)!important;border-color:rgba(255,255,255,.065)!important;color:#fff!important;\n  border-radius:2em!important;margin:.08em .14em;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-filter .filter--back{display:inline-flex!important;align-items:center;justify-content:center;min-width:2.55em;}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-filter .filter--back>svg{display:none;}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-filter .filter--back:before{\n  content:'';display:block;width:.58em;height:.58em;border-left:.15em solid;border-bottom:.15em solid;transform:rotate(45deg);\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .explorer__files .torrent-filter .simple-button.focus,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .explorer__files .torrent-filter .simple-button.hover{\n  background:rgba(255,255,255,.16)!important;border-color:rgba(255,255,255,.19)!important;\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.16)!important;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-list{padding:.85em 1.5em .3em!important;}\n/* Right-aligned stats are existing descendants positioned out of the\n   details line. No row DOM mutation, even when native inserts new results. */\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item.selector{\n  position:relative;min-height:6.25em;padding:.68em 12.35em .65em .88em;overflow:visible;\n  border-radius:.8em!important;background:rgba(22,24,30,.38)!important;\n  border:1px solid rgba(255,255,255,.09)!important;\n  box-shadow:none!important;transform:none!important;\n  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item+.torrent-item{margin-top:.38em;}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item.focus,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item.hover,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .watched-history.focus,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .watched-history.hover{\n  background:rgba(255,255,255,.16)!important;border-color:rgba(255,255,255,.19)!important;\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.16)!important;outline:none;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item.focus:after,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item.focus:before,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item.hover:after,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item.hover:before,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .watched-history.focus:after,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .watched-history.focus:before{display:none!important;}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__title{\n  font-size:1.25em;color:#fff;font-weight:600;line-height:1.3;\n  word-break:normal;word-wrap:break-word;overflow-wrap:break-word;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__ffprobe{font-size:1em;padding-top:.12em;line-height:1.2;}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__ffprobe>div{\n  background:rgba(255,255,255,.09)!important;color:rgba(255,255,255,.94);\n  font-weight:600;border:1px solid rgba(255,255,255,.07);border-radius:.32em;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__ffprobe>div.m-resolution{\n  color:#d8f6ea;background:rgba(132,211,183,.12)!important;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__details{\n  position:static;margin-top:.18em;font-size:.93em;font-weight:500;line-height:1.3;color:rgba(255,255,255,.72);\n  -webkit-flex-wrap:wrap;flex-wrap:wrap;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__details:after{\n  content:'';position:absolute;top:.8em;bottom:.8em;right:12.35em;width:1px;background:rgba(255,255,255,.07);pointer-events:none;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__details>*{margin:.16em .5em .05em 0!important;}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__tracker{\n  -webkit-flex:0 1 auto;flex:0 1 auto;max-width:100%;padding-right:.4em;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__bitrate>span,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__grabs>span,\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__seeds>span{\n  background:transparent!important;color:rgba(255,255,255,.93);padding:0;min-width:0;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__size{\n  position:absolute;right:.62em;top:.82em;text-align:right;\n  padding:0;background:transparent!important;color:#fff;font-size:1.56em;font-weight:700;white-space:nowrap;margin:0!important;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__seeds{\n  position:absolute;right:1em;top:3.5em;margin:0!important;white-space:nowrap;\n  font-size:1em;color:rgba(255,255,255,.72);padding:0;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__seeds>span{color:#b6eccf;font-weight:700;}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .watched-history{\n  border-radius:.7em;color:rgba(255,255,255,.88);padding:.5em .9em!important;border:1px solid rgba(255,255,255,.07);\n  background:rgba(255,255,255,.045)!important;\n}\nbody.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__viewed{\n  background:rgba(255,255,255,.19);color:#fff;border:1px solid rgba(255,255,255,.21);\n}\n/* At narrow widths (including portrait/touch) maintain all fields. The\n   native parser may add unknown/localized badges, so put stats back inline. */\n@media(max-width:900px),(orientation:portrait){\n  body.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .explorer__files{width:100%;max-width:100%!important;padding:0 .35em!important;}\n  body.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item.selector{padding-right:.88em;min-height:0;}\n  body.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__size,\n  body.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__seeds{\n    position:static;max-width:none;white-space:normal;\n  }\n  body.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__size{font-size:1.21em;margin-left:auto!important;}\n  body.tvd-theme.tvd-torrents.tvd-torrent-ready .activity--active .torrent-item__details:after{display:none;}\n}\n/* Preserve the previously ported Season grouping and native file selectors.\n   Only align their visible material/focus and labels with the torrent list. */\nbody.tvd-theme .modal .torrent-files .torrent-serial.selector,\nbody.tvd-theme .modal .torrent-files .torrent-file.selector{\n  border-radius:.8em!important;background:rgba(255,255,255,.05)!important;\n  border-color:rgba(255,255,255,.09)!important;\n  -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n}\nbody.tvd-theme .modal .torrent-files .torrent-serial.selector.focus,\nbody.tvd-theme .modal .torrent-files .torrent-serial.selector.hover,\nbody.tvd-theme .modal .torrent-files .torrent-file.selector.focus,\nbody.tvd-theme .modal .torrent-files .torrent-file.selector.hover,\nbody.tvd-theme .modal .torrent-files .glass-season-toggle.focus,\nbody.tvd-theme .modal .torrent-files .glass-season-toggle.hover{\n  background:rgba(255,255,255,.16)!important;border-color:rgba(255,255,255,.19)!important;\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.16)!important;\n}\nbody.tvd-theme .modal .torrent-files .torrent-serial.selector.focus:after,\nbody.tvd-theme .modal .torrent-files .torrent-serial.selector.focus:before,\nbody.tvd-theme .modal .torrent-files .torrent-file.selector.focus:after,\nbody.tvd-theme .modal .torrent-files .torrent-file.selector.focus:before{display:none!important;}\n\nbody.tvd-glass[data-tvd-saturation=\"100\"] .head .tvd-material,body.tvd-glass[data-tvd-saturation=\"100\"]:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { -webkit-backdrop-filter:blur(18px); backdrop-filter:blur(18px); }\n\nbody.tvd-glass.settings--open:not(.selectbox--open)[data-tvd-saturation=\"100\"] .settings__content { -webkit-backdrop-filter:blur(22px)!important; backdrop-filter:blur(22px)!important; }\nbody.tvd-glass.selectbox--open[data-tvd-saturation=\"100\"] .selectbox__content { -webkit-backdrop-filter:blur(22px)!important; backdrop-filter:blur(22px)!important; }\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.tvd-select-on-settings.selectbox--open[data-tvd-saturation=\"100\"] .settings .settings__content { -webkit-backdrop-filter:blur(22px)!important; backdrop-filter:blur(22px)!important; }}\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open)[data-tvd-saturation=\"100\"] .wrap__left { -webkit-backdrop-filter:blur(22px)!important; backdrop-filter:blur(22px)!important; }}\nbody.tvd-glass[data-tvd-saturation=\"110\"] .head .tvd-material,body.tvd-glass[data-tvd-saturation=\"110\"]:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { -webkit-backdrop-filter:blur(18px) saturate(110%); backdrop-filter:blur(18px) saturate(110%); }\n\nbody.tvd-glass.settings--open:not(.selectbox--open)[data-tvd-saturation=\"110\"] .settings__content { -webkit-backdrop-filter:blur(22px) saturate(110%)!important; backdrop-filter:blur(22px) saturate(110%)!important; }\nbody.tvd-glass.selectbox--open[data-tvd-saturation=\"110\"] .selectbox__content { -webkit-backdrop-filter:blur(22px) saturate(110%)!important; backdrop-filter:blur(22px) saturate(110%)!important; }\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.tvd-select-on-settings.selectbox--open[data-tvd-saturation=\"110\"] .settings .settings__content { -webkit-backdrop-filter:blur(22px) saturate(110%)!important; backdrop-filter:blur(22px) saturate(110%)!important; }}\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open)[data-tvd-saturation=\"110\"] .wrap__left { -webkit-backdrop-filter:blur(22px) saturate(110%)!important; backdrop-filter:blur(22px) saturate(110%)!important; }}\nbody.tvd-glass[data-tvd-saturation=\"120\"] .head .tvd-material,body.tvd-glass[data-tvd-saturation=\"120\"]:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { -webkit-backdrop-filter:blur(18px) saturate(120%); backdrop-filter:blur(18px) saturate(120%); }\n\nbody.tvd-glass.settings--open:not(.selectbox--open)[data-tvd-saturation=\"120\"] .settings__content { -webkit-backdrop-filter:blur(22px) saturate(120%)!important; backdrop-filter:blur(22px) saturate(120%)!important; }\nbody.tvd-glass.selectbox--open[data-tvd-saturation=\"120\"] .selectbox__content { -webkit-backdrop-filter:blur(22px) saturate(120%)!important; backdrop-filter:blur(22px) saturate(120%)!important; }\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.tvd-select-on-settings.selectbox--open[data-tvd-saturation=\"120\"] .settings .settings__content { -webkit-backdrop-filter:blur(22px) saturate(120%)!important; backdrop-filter:blur(22px) saturate(120%)!important; }}\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open)[data-tvd-saturation=\"120\"] .wrap__left { -webkit-backdrop-filter:blur(22px) saturate(120%)!important; backdrop-filter:blur(22px) saturate(120%)!important; }}\nbody.tvd-glass[data-tvd-saturation=\"130\"] .head .tvd-material,body.tvd-glass[data-tvd-saturation=\"130\"]:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { -webkit-backdrop-filter:blur(18px) saturate(130%); backdrop-filter:blur(18px) saturate(130%); }\n\nbody.tvd-glass.settings--open:not(.selectbox--open)[data-tvd-saturation=\"130\"] .settings__content { -webkit-backdrop-filter:blur(22px) saturate(130%)!important; backdrop-filter:blur(22px) saturate(130%)!important; }\nbody.tvd-glass.selectbox--open[data-tvd-saturation=\"130\"] .selectbox__content { -webkit-backdrop-filter:blur(22px) saturate(130%)!important; backdrop-filter:blur(22px) saturate(130%)!important; }\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.tvd-select-on-settings.selectbox--open[data-tvd-saturation=\"130\"] .settings .settings__content { -webkit-backdrop-filter:blur(22px) saturate(130%)!important; backdrop-filter:blur(22px) saturate(130%)!important; }}\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open)[data-tvd-saturation=\"130\"] .wrap__left { -webkit-backdrop-filter:blur(22px) saturate(130%)!important; backdrop-filter:blur(22px) saturate(130%)!important; }}";
  var body, style, menus, shorts, navigation, player, ready = false, on = false, modes = {}, current = null, currentMode = '';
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
  function isFeed(page){return page && (page.component==='main'||(typeof tvosFeedPage==='function'&&tvosFeedPage(page)));}
  function isCatalog(page){return typeof tvosCatalogPage==='function'&&tvosCatalogPage(page);}
  ctx.isFeed=isFeed;ctx.isCatalog=isCatalog;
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
    if (isFeed(page)) return 'home';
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
      if(isFeed(page)&&slide&&typeof slide.loader==='function'){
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
  function applyPrefs() {
    if (!ready) return;
    on = pref(enabledKey,legacyOn) === 'on';
    var live = on && capable() && pref(materialKey,initialMaterial) === 'glass';
    toggle(body,scope,on); toggle(body,'tvd-theme',on); toggle(body,'tvd-glass',live);
    var sat = String(pref(legacy+'panel_saturation','140'));
    if (!/^(100|110|120|130|140)$/.test(sat)) sat = '140';
    if (live) body.setAttribute('data-tvd-saturation',sat);
    else body.removeAttribute('data-tvd-saturation');
    if (ctx.ratings) ctx.ratings.enable(on);
    if (player) { if (on) player.start(); else player.destroy(); }
    if (menus) { if (on) menus.start(); else menus.destroy(); }
    if (shorts) { if (on) shorts.start(); else shorts.destroy(); }
    if (navigation) { if (on) navigation.start(); else navigation.destroy(); }
    if (modes.home&&modes.home.posterStyle) modes.home.posterStyle(on);
    if (!on) { clearProvisionalHeader(); cleanPage(); forgetParked(); if(modes.home.clearHeader)modes.home.clearHeader(); pendingInit = null; lastFull = null; lastFailure = null; }
    else {var page=active();if(!page)prepareInitialHeader();update(page,'route');}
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
    row(enabledKey,'select','Оформление','Главная, карточка и панели меню.',{on:'Включено',off:'Выключено'},legacyOn,applyPrefs);
    if (capable()) row(materialKey,'select','Панели','Размытие применяется только внутри видимой панели.',{flat:'Матовое',glass:'Размытие'},initialMaterial,applyPrefs);
    if(player)player.settings(row);
    // Reserved row identifier is how Diagnostics detects a compatible settings folder.
    row('agnative_open_service','static','О сборке',(capable() ? 'Каталоги вне главной используют оформление Lampa.' : 'На этом устройстве панели без живого размытия, с контрастной подложкой.')+' This product uses the TMDB API but is not endorsed or certified by TMDB.');
    if (typeof win.__lampautilsLinkGlassDiagnostics === 'function') win.__lampautilsLinkGlassDiagnostics();
  }
  function start() {
    if (ready || !doc.body) return;
    body = doc.body;
    if(typeof createTVOSRatingEnrichment==='function')ctx.ratings=createTVOSRatingEnrichment(ctx);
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
