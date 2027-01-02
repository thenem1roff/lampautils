/* TV OS duplicate, first clean-room preview. Factories and styles are inserted by build.py. */
(function (win, doc) {
  'use strict';
  var VERSION = '0.10.2 (бета)';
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

/* Home is a presentation of the existing main activity: no replacement router,
   no snapshot of storage, no cloned poster, no catalogue/page requests. */
function createTVOSHome(ctx) {
  var L = ctx.Lampa, doc = ctx.doc, win = ctx.win;
  var host, rail, nav, selected, painted, scene, backdrop, logo, words, date, scores, overview, facts;
  var settle, pending, guard, count = 0, memo = Object.create(null);
  var headerHost, dockHost, clockHost, clockParent, clockNext, homeTab, preparedRow, preparing, historyEpoch=0;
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
    var cal = /^([1-9]\d{3})(?:-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01]))?$/.exec(y);
    text(date,concat([cal ? cal[1] : '', countriesOf(get('countries'))], ' · '));
    var ratingData = [['TMDB',get('tmdb')],['IMDb',get('imdb')],['КП',get('kp')]];
    for (var i=0;i<ratingData.length;i++){
      var r = score(ratingData[i][1]); var chip=scores.children[i];if(chip.hidden===!!r)chip.hidden=!r;text(chip.firstChild,r);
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
    if (!el || !host || !host.contains(el) || el === painted) return;
    var info=cardInfo(el);if(!info)return;
    var c = info.card, type = kind(c), active = ctx.active() || {}, src = c.source || active.source || '';
    var lang = readLanguage(),id = c.tmdb_id || c.id, key = [src,type,id,lang].join('/');
    painted = el;var activeLine=lineOf(el,active);fitExistingLine(activeLine);prepareVisible(el,active);nearbyProgress(el); win.clearTimeout(settle);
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
  function styledMain(params){return posterOn&&params&&params.component==='main'&&win.innerWidth>=768&&win.innerWidth>win.innerHeight;}
  function posterStyle(on){
    on=!!on;if(on===posterOn)return;posterOn=on;
    if(!on){while(posterHooks.length){var h=posterHooks.pop();if(h[0][h[1]]===h[3])h[0][h[1]]=h[2];}return;}
    function wrap(o,n,make){if(!o||typeof o[n]!=='function')return;var old=o[n],next=make(old);o[n]=next;posterHooks.push([o,n,old,next]);}
    function receiver(params,fn){return function(rows){var args=Array.prototype.slice.call(arguments);if(styledMain(params))args[0]=normaliseRows(rows);return fn.apply(this,args);};}
    wrap(L.Api,'main',function(native){return function(params,done,fail){
      if(!styledMain(params)||typeof done!=='function')return native.apply(this,arguments);
      var args=Array.prototype.slice.call(arguments);args[1]=receiver(params,done);
      var more=native.apply(this,args);
      return typeof more==='function'?function(ok,no){var a=Array.prototype.slice.call(arguments);if(typeof ok==='function')a[0]=receiver(params,ok);return more.apply(this,a);}:more;
    };});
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
    if(action==='reload'){if(L.Activity && L.Activity.replace){var a=ctx.active();if(a && a.activity && typeof a.activity.refresh==='function')a.activity.refresh();else if(a){var next={};for(var k in a)if(Object.prototype.hasOwnProperty.call(a,k)&&k!=='activity')next[k]=a[k];L.Activity.replace(next);}}return;}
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
    mountDock(head);
  }
  function install(root, scroll) {
    host=root;rail=scroll;historyEpoch++;host.classList.add('tvd-home-stage');rail.classList.add('tvd-home-shelf');
    scene=node('div','tvd-home-scene');scene.setAttribute('aria-hidden','true');
    backdrop=node('img','tvd-home-backdrop',scene);backdrop.alt='';backdrop.hidden=true;

    var body=node('section','tvd-home-info',scene),title=node('div','tvd-home-title',body);
    logo=node('img','tvd-home-logo',title);logo.alt='';logo.hidden=true;words=node('span','tvd-home-title-text',title);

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
    if(L.Listener&&L.Listener.follow&&L.Listener.remove)L.Listener.follow('state:changed',historyChanged);
  }
  function unbindHome(){
    if(!subscriptionsActive)return;
    subscriptionsActive=false;
    if(L.Storage && L.Storage.listener && L.Storage.listener.remove)L.Storage.listener.remove('change',settingsChange);
    if(host)for(var i=0;i<observed.length;i++)host.removeEventListener(observed[i],focus,true);
    if(L.Listener&&L.Listener.remove)L.Listener.remove('state:changed',historyChanged);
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
    cancelFocusCall();guardedSurface=false;
    win.clearTimeout(settle);win.clearTimeout(guard);
    pending=null;selected=null;lastPick=0;touchCancel();resetIndex();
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
  function update(activity,root,reason,e) {
    if(!activity || activity.component!=='main' || !root || win.innerWidth<768 || win.innerWidth<=win.innerHeight){if(host||nav)destroy();return;}
    var outer=root.querySelector('.scroll.scroll--over') || root.querySelector('.scroll:not(.scroll--horizontal)');
    var match=outer && outer.querySelector('.items-line .card,.items-line .card-episode');
    if(!outer||!match) return; // Empty, loading and third-party layouts stay native.
    var returnCard=null;
    if(host!==outer.parentNode || rail!==outer){destroy();install(outer.parentNode,outer);}
    else if(parked){returnCard=painted && outer.contains(painted) ? painted : null;resume();}
    if(reason==='resize')sizeScene();
    header(activity);
    var ctrl=L.Controller&&L.Controller.enabled&&L.Controller.enabled(),link=ctrl&&ctrl.controller&&ctrl.controller.link;
    var row=link&&link.html&&outer.contains(link.html)?link:null, candidate=null;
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
    var s = current; if (!s) return;
    current = null;
    if (scheduled) { caf.call(win,scheduled); scheduled = 0; }
    if (s.item && s.module) s.item.unuse(s.module);
    if (s.logo) { s.logo.onload = s.logo.onerror = null; drop(s.logo); }
    if (s.bg) s.bg.removeEventListener('error',s.fail,false);
    if (s.more) { $(s.more).off('.tvd');drop(s.more); }
    drop(s.summary);
    restoreExternalWatch(s);toggle(s.bar,'tvd-empty-capsule',false);
    var play = s.bar.querySelector('.button--play');
    if (s.optionsListener && L.Listener && L.Listener.remove) L.Listener.remove('full',s.optionsListener);
    restoreSections(s);releaseReaction(s);releaseWatch(s);removeShortcut(s,'torrent',play);removeShortcut(s,'trailer',play);
    if (s.slide && s.slide.classList.contains('activity--active')) toggle(s.slide,'tvd-detail-slide',false);
    toggle(s.hero,'tvd-feature',false);toggle(s.hero,'tvd-has-logo',false);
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
    s.slide=slideOf(hero);toggle(s.slide,'tvd-detail-slide',true);
    setStyle(s.right,'fontSize',unitFor(s)+'px');
    toggle(bg.parentElement,'tvd-feature-backdrop',true);toggle(hero,'tvd-feature',true);toggle(bg,'tvd-feature-art',true);toggle(bar,ctx.material,true);
    toggle(hero,'tvd-real-reactions',false);
    s.kp = hero.querySelector('.rate--kp > div:last-child');
    if (s.kp && s.kp.textContent === 'KP' && locale() === 'ru') {s.oldKP='KP';s.kp.textContent='КП';} else s.kp=null;
    decorateRatingMarks(s);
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
  function start(){
    var c=L.Controller&&L.Controller.listener;
    if(!subscribed&&c&&c.follow&&c.remove){c.follow('toggle',toggle);subscribed=true;toggle();}
    var sl=L.Select && L.Select.listener;
    if(!selecting && sl && sl.follow && sl.remove){sl.follow('preshow',preshow);selecting=true;}
  }
  function destroy(){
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

  var css = "/* Source marks only. Keep the existing chip geometry and numeric style. */\n.tvd-home-stage .tvd-home-rate .tvd-home-source { opacity:1; }\n.tvd-home-stage .tvd-rating-mark,.tvd-feature .tvd-rating-mark { display:inline-block; white-space:nowrap; line-height:1; }\n.tvd-home-stage .tvd-rating-mark .tvd-rating-image,.tvd-feature .tvd-rating-mark .tvd-rating-image { display:inline-block; vertical-align:-.17em; object-fit:contain; }\n.tvd-home-stage .tvd-rating-tmdb .tvd-rating-image,.tvd-feature .tvd-rating-tmdb .tvd-rating-image { width:4.2em; height:.546em; }\n.tvd-home-stage .tvd-rating-kp .tvd-rating-image,.tvd-feature .tvd-rating-kp .tvd-rating-image { width:1.28em; height:1.28em; }\n.tvd-home-stage .tvd-rating-imdb,.tvd-feature .tvd-rating-imdb { color:#f1d582; }\n.tvd-home-stage .tvd-rating-kp,.tvd-feature .tvd-rating-kp { color:#ffb278; }\n\n/* The native vertical Scroll retains its offset, active row and history;\n   it now has room for exactly one complete row. No poster clones. */\n.activity .tvd-home-stage{position:relative;height:100%;isolation:isolate;}\n.activity .tvd-home-stage>.tvd-home-scene{position:absolute;left:0;right:0;top:-15vh;bottom:0;overflow:hidden;pointer-events:none;color:#fff;background:#10131a;z-index:0;}\n.tvd-home-stage .tvd-home-backdrop{width:100%;height:100%;display:block;object-fit:cover;object-position:center 25%;}\n.tvd-home-stage .tvd-home-scene:after{content:\"\";position:absolute;left:0;right:0;top:0;bottom:0;background:linear-gradient(90deg,rgba(0,0,0,.91),rgba(0,0,0,.54) 36%,transparent 73%),linear-gradient(to top,#08090c 3%,rgba(8,9,12,.82) 37%,transparent 65%);}\n.tvd-home-stage .tvd-home-info{position:absolute;z-index:1;left:2vw;bottom:43.7vh;width:45vw;color:#fff;font-size:2.08vh;line-height:1.3;text-shadow:0 1px 5px #111;}\n.tvd-home-stage .tvd-home-title{font-size:4.7vh;line-height:1.08;font-weight:700;max-height:15vh;overflow:hidden;}\n.tvd-home-stage .tvd-home-logo{display:block;max-height:15vh;max-width:85%;object-fit:contain;object-position:left bottom;}\n.tvd-home-stage .tvd-home-scene [hidden],.tvd-home-stage .tvd-home-info div:empty,.tvd-home-stage .tvd-home-rate:empty{display:none!important;}\n.tvd-home-stage .tvd-home-date,.tvd-home-stage .tvd-home-ratings,.tvd-home-stage .tvd-home-overview,.tvd-home-stage .tvd-home-facts{margin-top:.62em;}\n.tvd-home-stage .tvd-home-overview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;max-height:3.9em;overflow:hidden;}\n.tvd-home-stage .tvd-home-facts,.tvd-home-stage .tvd-home-date{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n.tvd-home-stage .tvd-home-rate{display:inline-block;margin-right:.55em;padding:.35em .72em;line-height:1.22;background:rgba(22,24,30,.6);border:1px solid rgba(255,255,255,.18);border-radius:1.5em;font-weight:600;}\n.tvd-home-stage .tvd-home-shelf{position:absolute!important;z-index:1;bottom:0;left:0;width:100%;height:43.4vh!important;padding:0!important;scroll-snap-type:y mandatory;}\n.tvd-home-stage .tvd-home-shelf>.scroll__content,.tvd-home-stage .tvd-home-shelf>.scroll__content>.scroll__body{padding:0!important;margin:0!important;}\n.tvd-home-stage .tvd-home-shelf,.tvd-home-stage .tvd-home-shelf .scroll{mask-image:none!important;-webkit-mask-image:none!important;}\n.tvd-home-stage .tvd-home-shelf .items-line{height:43.4vh;min-height:43.4vh;padding:0!important;margin:0!important;scroll-snap-align:start;}\n.tvd-home-stage .tvd-home-shelf .items-line__head{margin:0!important;padding:0 2vw!important;height:7vh;align-items:center;}\n.tvd-home-stage .tvd-home-shelf .items-line__title{font-size:2.85vh;line-height:1.15;font-weight:700;}\n.tvd-home-stage .tvd-home-shelf .items-line__more{display:none;}\n.tvd-home-stage .tvd-home-shelf .items-line__body .scroll__content{padding:0 2vw!important;overflow:visible;}\n.tvd-home-stage .tvd-home-shelf .items-line__body .scroll__body{padding:0!important;display:flex;flex-wrap:nowrap;}\n.tvd-home-stage .tvd-home-shelf .items-line .card,.tvd-home-stage .tvd-home-shelf .items-line .card-more{box-sizing:border-box;width:23.2vh!important;flex:0 0 23.2vh!important;padding:0!important;margin:0 1.3vh 0 0!important;transform:none!important;}\n.tvd-home-stage .tvd-home-shelf .card .card__view,.tvd-home-stage .tvd-home-shelf .card-more .card-more__box{height:34.8vh!important;padding:0!important;border-radius:1.1vh;overflow:hidden;}\n.tvd-home-stage .tvd-home-shelf .card .card__img{border-radius:0;}\n.tvd-home-stage .tvd-home-shelf .card .card__view:before,.tvd-home-stage .tvd-home-shelf .card .card__view:after,.tvd-home-stage .tvd-home-shelf .card__title,.tvd-home-stage .tvd-home-shelf .card__age,.tvd-home-stage .tvd-home-shelf .card__type,.tvd-home-stage .tvd-home-shelf .card__vote,.tvd-home-stage .tvd-home-shelf .card__quality,.tvd-home-stage .tvd-home-shelf .card__textbox{display:none!important;}\n.head .head__body.tvd-home-head{position:relative;height:7.6vh;min-height:3.3em;padding:.4em 1.3vw;}\n.head__body.tvd-home-head .head__title,.head__body.tvd-home-head .head__markers,.head__body.tvd-home-head .head__logo-icon{display:none;}\n.tvd-home-head .tvd-home-nav{position:absolute;left:45%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;white-space:nowrap;min-height:5.7vh;padding:.14em .45em;border-radius:2.2em;border:1px solid rgba(255,255,255,.16);background:rgba(24,27,34,.72);font-size:1.8vh;line-height:1.2;color:#fff;}\n.tvd-home-head .tvd-home-tab,.tvd-home-head .tvd-home-command{display:flex;align-items:center;justify-content:center;cursor:pointer;font-weight:700;border-radius:2em;height:3.9vh;}\n.tvd-home-head .tvd-home-tab{padding:0 .98em;}\n.tvd-home-head .tvd-home-command{width:2.25em;}\n.tvd-home-head .tvd-home-command svg{width:1.12em;height:1.12em;display:block;}\n/* Only one right-hand material. Native controls are never cloned or rebound. */\n.head__body .head__actions.tvd-head-dock{display:flex;align-items:center;order:4;margin:0 0 0 auto;padding:.14em .45em;box-sizing:border-box;min-height:5.7vh;border-radius:2.2em;font-size:1.8vh;}\n.head__body .tvd-head-dock>.head__action{width:3.9vh;height:3.9vh;min-width:0;margin:0 .06em;box-sizing:border-box;padding:.39em;color:#fff;border-radius:2em;}\n.head__body .tvd-head-dock>.head__action:not(.focus):not(.hover){background:transparent!important;}\n.head__body .tvd-head-dock>.head__action{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}\n.head__body .tvd-head-dock>.head__action svg{width:1.12em!important;height:1.12em!important;}\n.head__body .tvd-head-dock>.open--profile{order:10;margin:0 .1em;overflow:hidden;}\n.head__body .tvd-head-dock>.open--profile>img,.head__body .tvd-head-dock>.open--profile>svg{width:1.42em!important;height:1.42em!important;object-fit:cover;border-radius:100%;}\n.head__body .tvd-head-dock>.head__time{order:9;display:flex;align-items:center;margin:0;padding:0 .3em;min-height:0;border:0;border-radius:0;background:transparent!important;box-shadow:none;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;}\n.head__body .tvd-head-dock>.head__time .head__time-now{margin:0;font-size:1.04em;font-weight:700;}\n.head__body .tvd-head-dock>.head__time>div:not(:first-child){display:none;}\n.head__body.tvd-home-head .head__backward,.head__body.tvd-home-head .head__menu-icon{display:none;}\n@media (max-aspect-ratio:3/2){.tvd-home-stage .tvd-home-info{width:60vw;}.tvd-home-head .tvd-home-tab{padding:0 .55em;}}\n.activity .tvd-home-stage>.tvd-home-shelf .card{height:34.8vh!important;}\n.tvd-home-stage .tvd-home-rate .tvd-home-source{margin-left:.5em;font-weight:600;font-size:.78em;}\n.tvd-home-stage .tvd-home-source-plain{opacity:.76;}\n/* Keep the stock actions in place. The main four shortcuts have native\n   equivalents outside the themed views; unrelated third-party icons survive. */\n.head__body.tvd-home-head .head__actions>.open--search,\n.head__body.tvd-home-head .head__actions>.open--settings,\nbody.tvd-theme .head .head__actions>.new-year__button,\n.head__body.tvd-home-head .head__actions>.full--screen{display:none;}\n.tvd-home-head .tvd-home-nav{padding-left:.75em;padding-right:.75em;}\n\n.head .head__body.tvd-home-head .head__menu-icon,\n.head .head__body.tvd-home-head .head__backward{display:none!important;}\n\n.tvd-home-stage .tvd-home-progress{position:absolute;z-index:4;bottom:3%;left:5%;width:90%;height:4px;overflow:hidden;border-radius:4px;background:rgba(0,0,0,.7);pointer-events:none;}\n.tvd-home-stage .tvd-home-progress-bar{height:100%;background:#fff;}\n.tvd-home-stage .tvd-home-progress-label{display:none;position:absolute;z-index:4;left:6%;right:5%;bottom:7%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff;font-size:.81em;line-height:1.2;text-shadow:1px 0 #111,-1px 0 #111,0 1px #111,0 -1px #111;pointer-events:none;}\n.tvd-home-stage .card.focus .tvd-home-progress-label,.tvd-home-stage .card.hover .tvd-home-progress-label{display:block;}\n@media (hover:hover){.tvd-home-stage .card:hover .tvd-home-progress-label{display:block;}}\n.tvd-home-stage .tvd-home-has-caption .card-watched{background:transparent;}\n.tvd-home-stage .tvd-home-has-caption .card-watched__item:first-child{display:none;}\n.head__body.tvd-home-head .head__actions>.open--broadcast{display:none!important;}\n\n/* The native activity owns the archived slide; leave no unstyled added item\n   visible during its transition into another screen. */\nbody:not(.tvd-home) .tvd-home-scene, body:not(.tvd-home) .tvd-home-progress,\nbody:not(.tvd-home) .tvd-home-progress-label,\nbody .tvd-home-scene.tvd-home-parked{display:none!important;}\n\n/* Each native row owns a hard clip. Episode footers/promos from other row\n   variants must not extend into the current row or hero, even on old WebKit. */\n.tvd-home-stage .tvd-home-shelf{overflow:hidden!important;}\n.tvd-home-stage .tvd-home-shelf .items-line{position:relative;overflow:hidden!important;box-sizing:border-box;}\n.tvd-home-stage .tvd-home-shelf .card{position:relative;}\n.tvd-home-stage .tvd-home-shelf .card--wide .card__promo{display:none!important;}\n.tvd-home-stage .tvd-home-shelf .card .card__subscribe{position:absolute!important;left:5%;right:5%;bottom:11%;max-width:90%;margin:0!important;overflow:hidden;white-space:nowrap;z-index:5;pointer-events:none;}\n.tvd-home-stage .tvd-home-shelf .card .card__subscribe-voice{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n/* Native timetable episode thumbnails retain their landscape shape, their\n   episode details and click action. The redundant mini poster footer is hidden. */\n.tvd-home-stage .tvd-home-shelf .card-episode{width:53vh!important;max-width:45vw;flex:0 0 53vh;margin:0 2.2vh 0 0!important;position:relative;transform:none!important;}\n.tvd-home-stage .tvd-home-shelf .card-episode__footer{display:none!important;}\n.tvd-home-stage .tvd-home-shelf .card-episode__body{margin:0!important;position:relative;}\n.tvd-home-stage .tvd-home-shelf .card-episode .full-episode{position:relative;display:block;margin:0;overflow:hidden;border-radius:1.1vh;height:29.8vh;}\n.tvd-home-stage .tvd-home-shelf .card-episode .full-episode__img{position:absolute!important;left:0;right:0;top:0;bottom:0;width:100%!important;height:100%!important;padding:0!important;overflow:hidden;border-radius:1.1vh;}\n.tvd-home-stage .tvd-home-shelf .card-episode .full-episode__img img{width:100%;height:100%;object-fit:cover;}\n.tvd-home-stage .tvd-home-shelf .card-episode .full-episode__body{position:absolute!important;left:1em;right:1em;bottom:1em;z-index:3;max-height:55%;overflow:hidden;margin:0!important;text-shadow:0 1px 3px #000;pointer-events:none;}\n.tvd-home-stage .tvd-home-has-caption .card-watched .time-line{display:none!important;}\n.tvd-home-stage .card-episode.focus .tvd-home-progress-label,.tvd-home-stage .card-episode.hover .tvd-home-progress-label{display:block;}\n\n/* One short lift into a persistent zoom. Only artwork is transformed; native\n   hitboxes, rows, scroll coordinates and progress data do not move. These\n   are the film/episode templates in activities and search, not player UI. */\n@keyframes tvd-poster-lift {\n  from { transform:translateY(0) scale(1); }\n  40% { transform:translateY(-.46em) scale(1.035); }\n  to { transform:translateY(-.18em) scale(1.07); }\n}\nbody.tvd-theme .activity--active .card > .card__view,\nbody.tvd-theme .activity--active .card-more > .card-more__box,\nbody.tvd-theme .activity--active .card-episode .full-episode,\nbody.tvd-theme .search .card > .card__view,\nbody.tvd-theme .search .card-more > .card-more__box {\n  transition:transform .16s ease-out;\n}\nbody.tvd-theme .activity--active .card.focus > .card__view,\nbody.tvd-theme .activity--active .card.hover > .card__view,\nbody.tvd-theme .activity--active .card-more.focus > .card-more__box,\nbody.tvd-theme .activity--active .card-more.hover > .card-more__box,\nbody.tvd-theme .activity--active .card-episode.focus .full-episode,\nbody.tvd-theme .activity--active .card-episode.hover .full-episode,\nbody.tvd-theme .search .card.focus > .card__view,\nbody.tvd-theme .search .card.hover > .card__view,\nbody.tvd-theme .search .card-more.focus > .card-more__box,\nbody.tvd-theme .search .card-more.hover > .card-more__box {\n  transform:translateY(-.18em) scale(1.07);\n  animation:tvd-poster-lift .20s ease-out !important;\n}\nbody.tvd-theme .activity--active .card.focus > .card__view:after,\nbody.tvd-theme .activity--active .card.hover > .card__view:after,\nbody.tvd-theme .activity--active .card-more.focus > .card-more__box:after,\nbody.tvd-theme .activity--active .card-more.hover > .card-more__box:after,\nbody.tvd-theme .activity--active .card-episode.focus .full-episode:after,\nbody.tvd-theme .activity--active .card-episode.hover .full-episode:after,\nbody.tvd-theme .search .card.focus > .card__view:after,\nbody.tvd-theme .search .card.hover > .card__view:after,\nbody.tvd-theme .search .card-more.focus > .card-more__box:after,\nbody.tvd-theme .search .card-more.hover > .card-more__box:after { content:none; }\nbody.tvd-theme.no--animation .activity--active .selector > .card__view,\nbody.tvd-theme.no--animation .activity--active .selector > .card-more__box,\nbody.tvd-theme.no--animation .activity--active .card-episode .full-episode,\nbody.tvd-theme.no--animation .search .selector > .card__view,\nbody.tvd-theme.no--animation .search .selector > .card-more__box { animation:none!important;transition:none; }\n@media(prefers-reduced-motion:reduce) {\n  body.tvd-theme .activity--active .selector.selector > .card__view,\n  body.tvd-theme .activity--active .selector.selector > .card-more__box,\n  body.tvd-theme .activity--active .card-episode.selector .full-episode,\n  body.tvd-theme .search .selector.selector > .card__view,\n  body.tvd-theme .search .selector.selector > .card-more__box { animation:none!important;transition:none; }\n}\n/* The row remains clipped. Reserve a small gutter *inside* the horizontal\n   viewport so keyboard and touch both show the top edge of the focused art. */\n.tvd-home-stage .items-line__body .scroll--horizontal { margin-top:-2vh;padding-top:2vh;padding-bottom:1.4vh; }\n\n/* Only the current native Full activity. No app-wide native template overrides. */\ndiv.activity.activity--active .tvd-feature-art {\n  top:auto; bottom:0; left:0; width:100%; max-width:none; height:100vh;\n  object-fit:cover; object-position:50% 45%;\n  -webkit-mask-image:none; mask-image:none;\n}\ndiv.activity.activity--active .tvd-feature-art.loaded { opacity:1; }\ndiv.activity.activity--active .tvd-feature-art.dim { opacity:.22; }\ndiv.activity--active .tvd-feature {\n  box-sizing:border-box; position:relative; padding:0 2.8vw 4.5vh;\n  display:flex; flex-direction:column; justify-content:flex-end; overflow:visible;\n}\ndiv.activity.activity--active .tvd-feature-backdrop:before {\n  content:\"\"; position:absolute; bottom:0; left:0; right:0; height:100vh; z-index:-1; pointer-events:none;\n  background:linear-gradient(0deg,rgba(0,0,0,.86),rgba(0,0,0,0) 57%),linear-gradient(90deg,rgba(0,0,0,.93),rgba(0,0,0,.5) 40%,transparent 83%);\n}\ndiv.activity.activity--active .tvd-feature-art { z-index:-2; }\ndiv.activity--active .tvd-feature .full-start-new__body { width:100%; position:relative; }\ndiv.activity--active .tvd-feature .full-start-new__left { display:none; }\ndiv.activity--active .tvd-feature .full-start-new__right {\n  flex:0 1 48.4%; max-width:48em; min-width:0; margin:0; padding:0; background:none;\n  display:flex; flex-direction:column; align-items:flex-start; text-align:left; overflow:visible;\n}\ndiv.activity--active .tvd-feature .full-start-new__title {\n  order:0; font-size:2.9em; line-height:1.1; max-width:100%;\n  margin:0 0 .25em; color:white; text-shadow:0 2px 9px #202020;\n  display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden;\n}\ndiv.activity--active .tvd-feature .tvd-feature-logo { display:none; }\ndiv.activity--active .tvd-has-logo .full-start-new__title { display:none; }\ndiv.activity--active .tvd-has-logo .tvd-feature-logo {\n  display:block; order:0; width:82%; max-height:13.8vh; margin-bottom:.7em;\n  object-fit:contain; object-position:left bottom;\n}\ndiv.activity--active .tvd-feature .full-start-new__head {\n  order:1; color:rgba(255,255,255,.82); font-size:1.05em; line-height:1.35; margin:0 0 .3em;\n}\ndiv.activity--active .tvd-feature .full-start-new__rate-line { order:2; margin:0 0 .55em; flex-wrap:wrap; }\ndiv.activity--active .tvd-feature .full-start__rate,\ndiv.activity--active .tvd-feature .full-start__pg,\ndiv.activity--active .tvd-feature .full-start__status {\n  color:white; background:rgba(22,24,30,.6); border:1px solid rgba(255,255,255,.22);\n  border-radius:1em; margin-right:.4em; padding:.24em .55em;\n}\ndiv.activity--active .tvd-feature .full-start__rate { display:inline-flex; align-items:center; font-size:1em; padding:.3em .65em; min-height:2.1em; }\ndiv.activity--active .tvd-feature .full-start__rate > div:first-child { width:auto; height:auto; background:transparent; }\ndiv.activity--active .tvd-feature .full-start-new__rate-line > * { margin-right:.45em!important; }\ndiv.activity--active .tvd-feature .full-start-new__details > * { margin:.22em; }\ndiv.activity--active .tvd-feature .full-start-new__details > :first-child { margin-left:0; }\ndiv.activity--active .tvd-feature .full-start__rate > div:first-child { font-size:1em; line-height:1.15; font-weight:900; }\ndiv.activity--active .tvd-feature .full-start__rate > div + div,\ndiv.activity--active .tvd-feature .full-start__rate > .tvd-rating-mark { line-height:1; font-size:.7em; margin-left:.3em; }\ndiv.activity--active .tvd-feature .full-start__rate > .tvd-rating-label-hidden { display:none !important; }\ndiv.activity--active .tvd-feature .full-start-new__tagline { display:none; }\ndiv.activity--active .tvd-feature .tvd-overview {\n  order:3; font-size:1.04em; line-height:1.45; color:rgba(255,255,255,.86); margin:0 0 .35em;\n  display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:5; overflow:hidden;\n}\ndiv.activity--active .tvd-feature .tvd-more {\n  order:4; margin:0 0 .5em; padding:.25em .6em; color:white; font-size:.86em; border-radius:1em; cursor:pointer;\n}\ndiv.activity--active .tvd-feature .tvd-more.focus,\ndiv.activity--active .tvd-feature .tvd-more.hover { background:rgba(255,255,255,.16); box-shadow:inset 0 1px 0 rgba(255,255,255,.12); }\ndiv.activity--active .tvd-feature .full-start-new__details { order:5; font-size:1.05em; line-height:1.3; margin:0 0 .65em; color:rgba(255,255,255,.9); }\ndiv.activity--active .tvd-feature .full-start-new__reactions { display:none; }\ndiv.activity--active .tvd-suppressed-row { display:none !important; }\ndiv.activity--active .tvd-feature .full-start-new__buttons {\n  order:7; box-sizing:border-box; display:inline-flex; flex-wrap:wrap; align-items:center; max-width:100%;\n  margin:0; padding:.24em .34em; border:1px solid rgba(255,255,255,.13); border-radius:1.8em;\n  color:white; background:rgba(22,24,30,.68);\n}\ndiv.activity--active .tvd-feature .tvd-empty-capsule { display:none !important; }\ndiv.activity--active .tvd-feature .tvd-source-fallback { order:8; align-self:flex-start; margin:.4em 0 0; }\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button {\n  font-size:1em; line-height:1.2; min-width:3.05em; min-height:2.8em; margin:0 .06em; padding:.55em .75em; max-width:100%;\n  display:inline-flex; justify-content:center; box-sizing:border-box; border:1px solid transparent; border-radius:1.5em;\n  box-shadow:none; background:transparent; color:white;\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button > svg { width:1.35em; height:1.35em; }\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button.focus,\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button.hover {\n  background:rgba(255,255,255,.16); border-color:rgba(255,255,255,.19); box-shadow:inset 0 1px 0 rgba(255,255,255,.12); color:white;\n}\ndiv.activity--active .tvd-feature .full-start-new__buttons > .full-start__button:not(.focus):not(.hover) > svg + span,\ndiv.activity--active .tvd-feature .full-start-new__buttons > .tvd-source-replaced,\ndiv.activity--active .tvd-feature .full-start-new__buttons > .tvd-suppressed-action { display:none; }\nbody.tvd-glass .activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { background-color:rgba(22,24,30,.28); }\n@media (min-aspect-ratio:205/100) { div.activity--active .tvd-feature .full-start-new__right { flex-basis:42%; } }\n@media (max-aspect-ratio:16/10) { div.activity--active .tvd-feature .full-start-new__right { flex-basis:62%; } }\n\n/* No flashes of the restored native layout during the old slide's exit.\n * Only actual, previously themed Full slides are marked. The active native\n * loader/fallback continue to render; no global delayed visibility gate. */\nbody.tvd-theme .activity.tvd-detail-slide:not(.activity--active) {visibility:hidden;}\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-person.focus,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-person.hover,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .tvd-source-fallback.focus,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .tvd-source-fallback.hover {\n  background:rgba(255,255,255,.16); color:#fff; box-shadow:inset 0 1px 0 rgba(255,255,255,.12);\n}\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode.focus::after,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode.hover::after {display:none;}\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode {\n  -webkit-transition:-webkit-transform .18s ease-out; transition:transform .18s ease-out;\n}\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode.focus,\nbody.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode.hover {\n  z-index:1; -webkit-transform:translateY(-.18em) scale(1.07); transform:translateY(-.18em) scale(1.07);\n}\nbody.tvd-theme.no--animation .activity.tvd-detail-slide.activity--active .full-episode {transition:none;-webkit-transition:none;}\n@media (prefers-reduced-motion:reduce) {\n  body.tvd-theme .activity.tvd-detail-slide.activity--active .full-episode {transition:none;-webkit-transition:none;}\n  body.tvd-theme .activity.tvd-detail-slide.activity--active .full-person .full-person__photo {animation:none!important;-webkit-animation:none!important;}\n}\n\n/* Both islands and film actions use a single local surface; children do not filter. */\n.head .tvd-material, .tvd-feature .tvd-material {\n  background:rgba(35,38,45,.84); border:1px solid rgba(255,255,255,.16);\n  color:#fff; border-radius:1.55em;\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.10), 0 4px 12px rgba(0,0,0,.12);\n}\n@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){\nbody.tvd-glass .head .tvd-material,\nbody.tvd-glass:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material {\n  background:rgba(22,24,30,.28);\n  -webkit-backdrop-filter:blur(18px) saturate(140%); backdrop-filter:blur(18px) saturate(140%);\n}\n}\n\n/* Native Lampa drawers, not proxy menus. Their controllers, list order,\n   scrolling, parental checks, editor and click-to-close stay native. */\nbody.tvd-theme .settings__layer,body.tvd-theme .selectbox__layer{\n  background:rgba(0,0,0,.24);-webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n}\nbody.tvd-theme .settings__content,body.tvd-theme .selectbox__content{\n  box-sizing:border-box;background:rgba(25,28,34,.93)!important;border:1px solid rgba(255,255,255,.12);\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 12px 30px rgba(0,0,0,.24);\n  border-radius:1.35em;color:white;overflow:hidden;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n}\nbody.tvd-theme .settings__head{padding:1.75em 2em 2.35em;}\nbody.tvd-theme .selectbox__head{padding:.12em .2em .6em;}\nbody.tvd-theme .settings__title{margin:0;text-align:left;font-size:2.2em;font-weight:300;color:#fff;}\nbody.tvd-theme .selectbox__title{\n  margin:0;text-align:center;font-size:1.12em;font-weight:700;line-height:1.45;color:#fff;\n}\nbody.tvd-theme .settings__body,body.tvd-theme .selectbox__body{\n  min-height:0;flex:1 1 auto;padding:.28em .1em;box-sizing:border-box;overflow:hidden;\n}\nbody.tvd-theme .settings__body>.scroll,body.tvd-theme .selectbox__body>.scroll{min-height:0;height:100%!important;max-height:100%!important;}\nbody.tvd-theme .settings__body .scroll__content{padding:1.9em 0 .18em;}\nbody.tvd-theme .selectbox__body .scroll__content{padding:2.05em 0 .18em;}\nbody.tvd-theme .settings__body .settings-folder,\nbody.tvd-theme .settings__body .settings-param,\nbody.tvd-theme .selectbox__body .selectbox-item{\n  border-radius:1em;padding:.75em 1em;margin:0 0 .30em;color:rgba(255,255,255,.94);\n  background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.065);\n  box-sizing:border-box;box-shadow:none;will-change:auto;\n}\nbody.tvd-theme .selectbox__body .selectbox-item.selected{border-color:rgba(255,255,255,.29);background:rgba(255,255,255,.10)!important;}\nbody.tvd-theme .selectbox__body .selectbox-item.selected:after{border-color:#fff;}\nbody.tvd-theme .settings__body .settings-folder__name,\nbody.tvd-theme .settings__body .settings-param__name,\nbody.tvd-theme .selectbox__body .selectbox-item__title{font-size:1em;font-weight:600;line-height:1.25;color:inherit;}\nbody.tvd-theme .settings__body .settings-folder__descr,\nbody.tvd-theme .settings__body .settings-param__descr,\nbody.tvd-theme .settings__body .settings-param__value,\nbody.tvd-theme .selectbox__body .selectbox-item__subtitle{font-size:.84em;color:rgba(255,255,255,.7);line-height:1.35;}\nbody.tvd-theme .settings__body .settings-folder__icon{width:1.65em;height:1.65em;margin-right:.85em;color:inherit;filter:none;}\nbody.tvd-theme .settings__body .settings-param-title{color:rgba(255,255,255,.55);font-size:.84em;}\nbody.tvd-theme .menu__item{padding:.45em .88em;border-radius:20em;min-height:2.35em;box-sizing:border-box;}\nbody.tvd-theme .menu__item .menu__ico{margin-right:.55em;width:1.22em;height:1.22em;}\nbody.tvd-theme .menu__item .menu__ico>svg{width:1.22em;height:1.22em;}\nbody.tvd-theme .menu__item .menu__text{font-size:1.2em;font-weight:300;line-height:1.15;}\nbody.tvd-theme .menu__item.focus .menu__ico>img,\nbody.tvd-theme .menu__item.hover .menu__ico>img,\nbody.tvd-theme .menu__item.traverse .menu__ico>img{filter:none;-webkit-filter:none;}\nbody.tvd-theme .menu__item.focus .menu__ico [stroke],\nbody.tvd-theme .menu__item.hover .menu__ico [stroke],\nbody.tvd-theme .menu__item.traverse .menu__ico [stroke]{stroke:#fff;}\nbody.tvd-theme .menu__list{padding:.12em;margin:0;}\nbody.tvd-theme .menu__split{width:auto;margin:.27em .55em;border-width:1px;}\n@media (min-width:768px) and (orientation:landscape){\n  body.tvd-theme:not(.menu--always):not(.light--version) .wrap__left{\n    position:fixed;top:50%;left:1em;right:auto;bottom:auto;margin:0;padding:.32em;\n    width:10.8em;max-width:28vw;height:auto!important;max-height:63vh;overflow:hidden;\n    box-sizing:border-box;z-index:15;opacity:0;pointer-events:none;\n    border-radius:1.35em;background:rgba(25,28,34,.93);border:1px solid rgba(255,255,255,.12);\n    box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 12px 30px rgba(0,0,0,.24);\n    font-size:2.5vh;transform:translate(-120%,-50%);transition:transform .24s ease,opacity .18s ease;will-change:auto;\n    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n  }\n  body.tvd-theme.menu--open:not(.menu--always):not(.light--version) .wrap__left{\n    opacity:1;pointer-events:auto;transform:translate(0,-50%);\n  }\n  body.tvd-theme.menu--open:not(.menu--always):not(.light--version) .wrap__content{transform:none;}\n  body.tvd-theme:not(.menu--always):not(.light--version) .wrap__left>.scroll{\n    -webkit-mask-image:none;mask-image:none;\n    max-height:calc(63vh - .7em);height:auto!important;\n  }\n  body.tvd-theme:not(.menu--always):not(.light--version) .wrap__left>.scroll>.scroll__content{\n    padding:0;max-height:calc(63vh - .7em);-webkit-mask-image:none;mask-image:none;\n  }\n  body.tvd-theme .settings,body.tvd-theme .selectbox{font-size:2.2vh;}\n  body.tvd-theme .settings .settings__content,body.tvd-theme .selectbox .selectbox__content{\n    top:5vh;bottom:5vh;left:auto;right:1em;width:32em;max-width:42vw;\n    height:auto!important;min-height:0;max-height:none;margin:0;padding:1em .95em .8em;\n    opacity:0;visibility:hidden;transform:translateX(112%);transition:transform .25s ease,opacity .2s ease,visibility 0s linear .25s;will-change:auto;\n    display:flex;flex-direction:column;\n  }\n  body.tvd-theme.settings--open .settings .settings__content,\n  body.tvd-theme.selectbox--open .selectbox .selectbox__content{\n    opacity:1;visibility:visible;transform:translateX(0);transition-delay:0s;\n  }\n  body.tvd-theme .settings.animate .settings__content,\n  body.tvd-theme .selectbox.animate .selectbox__content,\n  body.tvd-theme .settings.animate-down .settings__content,\n  body.tvd-theme .selectbox.animate-down .selectbox__content{\n    animation:none!important;-webkit-animation:none!important;\n  }\n}\n@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){\n  /* Exactly one active drawer surface; native full-screen scrims stay flat. */\n  body.tvd-glass.settings--open:not(.selectbox--open) .settings__content,\n  body.tvd-glass.selectbox--open .selectbox__content{\n    background:rgba(22,24,30,.42)!important;\n    -webkit-backdrop-filter:blur(22px) saturate(140%)!important;\n    backdrop-filter:blur(22px) saturate(140%)!important;\n  }\n  @media (min-width:768px) and (orientation:landscape){\n    body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open) .wrap__left{\n      background:rgba(22,24,30,.42);\n      -webkit-backdrop-filter:blur(22px) saturate(140%)!important;\n      backdrop-filter:blur(22px) saturate(140%)!important;\n    }\n  }\n  /* The top bar stays glass; stop filtering the covered film action strip. */\n  body.tvd-glass.settings--open .tvd-feature .tvd-material,body.tvd-glass.selectbox--open .tvd-feature .tvd-material{\n    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n  }\n}\n\nbody.tvd-theme.tvd-header .wrap__left .menu:not(.editable) .menu__item[data-action=\"main\"],\nbody.tvd-theme.tvd-header .wrap__left .menu:not(.editable) .menu__item[data-action=\"movie\"],\nbody.tvd-theme.tvd-header .wrap__left .menu:not(.editable) .menu__item[data-action=\"tv\"],\nbody.tvd-theme.tvd-header .wrap__left .menu:not(.editable) .menu__item[data-action=\"cartoon\"]{display:none!important;}\nbody.tvd-theme .menu__item.focus .menu__ico path[fill]:not([fill=\"none\"]),\nbody.tvd-theme .menu__item.hover .menu__ico path[fill]:not([fill=\"none\"]),\nbody.tvd-theme .menu__item.traverse .menu__ico path[fill]:not([fill=\"none\"]){fill:currentColor!important;}\n\n@media (max-width:767px),(orientation:portrait){\n  body.tvd-theme .settings__head{padding:.75em 1em .45em;}\n  body.tvd-theme .settings__title{font-size:1.75em;}\n  body.tvd-theme .settings__body .scroll__content,\n  body.tvd-theme .selectbox__body .scroll__content{padding:.4em 0;}\n}\n\n/* One focus colour for buttons, never a filter on the individual control. */\nbody.tvd-theme .head .head__action.focus,body.tvd-theme .head .head__action.hover,\nbody.tvd-theme .head .tvd-home-nav .selector.focus,body.tvd-theme .head .tvd-home-nav .selector.hover,\nbody.tvd-theme .menu__item.focus,body.tvd-theme .menu__item.hover,body.tvd-theme .menu__item.traverse,\nbody.tvd-theme .settings__body .selector.focus,body.tvd-theme .settings__body .selector.hover,\nbody.tvd-theme .selectbox__body .selectbox-item.focus,body.tvd-theme .selectbox__body .selectbox-item.hover,\nbody.tvd-theme .player-panel .button.selector.focus,body.tvd-theme .player-panel .button.selector.hover,\nbody.tvd-theme .simple-keyboard .hg-button.focus,body.tvd-theme .simple-keyboard .hg-button.hover,\nbody.tvd-theme .simple-keyboard .hg-button.hg-activeButton,\nbody.tvd-theme .modal .simple-button.focus,body.tvd-theme .modal .simple-button.hover,\nbody.tvd-theme .search .search-history-key.focus,body.tvd-theme .search .search-history-key.hover,\nbody.tvd-theme .search .search-source.focus,body.tvd-theme .search .search-source.hover,\nbody.tvd-theme .modal .modal__button.focus,body.tvd-theme .modal .modal__button.hover,\nbody.tvd-theme .navigation-tabs__button.focus,body.tvd-theme .navigation-tabs__button.hover{\n  background:rgba(255,255,255,.16)!important;color:#fff!important;border-color:rgba(255,255,255,.19);\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.16);outline:none;\n}\nbody.tvd-theme .settings__body .settings-folder.focus .settings-folder__icon,\nbody.tvd-theme .selectbox__body .selectbox-item.focus .selectbox-item__checkbox{filter:none;-webkit-filter:none;}\n/* If Settings remains mounted underneath a Select, its lettering and old\n   scrim must not be sampled into the new surface (including flat mode).\n   Small/portrait sheets can have different heights: do not leave a second\n   panel below them. Native hit testing / Back stay with the foreground. */\nbody.tvd-theme.selectbox--open .settings .settings__content{visibility:hidden!important;opacity:0!important;transition:none!important;}\nbody.tvd-theme.selectbox--open .settings .settings__layer{background:transparent;}\n@media (min-width:768px) and (orientation:landscape){\n  /* For a direct same-size Settings -> Select, the stationary lower sheet\n     owns the original material; only the new sheet's content slides. */\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .settings .settings__content{\n    visibility:visible!important;opacity:1!important;transition:none!important;transform:none!important;pointer-events:none;\n  }\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .settings__content>*{visibility:hidden!important;}\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .settings__layer{display:block;background:rgba(0,0,0,.24);}\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .selectbox__layer{background:transparent;}\n  body.tvd-theme.tvd-select-on-settings.selectbox--open .selectbox .selectbox__content{\n    background:transparent!important;box-shadow:none!important;border-color:transparent;\n    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;\n  }\n  body.tvd-glass.tvd-select-on-settings.selectbox--open .settings .settings__content{\n    background:rgba(22,24,30,.42)!important;-webkit-backdrop-filter:blur(22px) saturate(140%)!important;backdrop-filter:blur(22px) saturate(140%)!important;\n  }\n}\n\n/* Exact CUB Shots UI; never suppress unrelated movies/videos by name. */\nbody.tvd-no-shots .tvd-shots-muted,\nbody.tvd-no-shots .shots-view-button,\nbody.tvd-no-shots .shots-player-button,\nbody.tvd-no-shots .shots-player-segments,\nbody.tvd-no-shots .full-episode__shot-icon,\nbody.tvd-no-shots .settings [data-component=\"shots\"],\nbody.tvd-no-shots .settings-param[data-name=\"shots_in_card\"],\nbody.tvd-no-shots .settings-param[data-name=\"shots_in_player\"],\nbody.tvd-no-shots .settings-param[data-name=\"content_rows_shots_main\"],\nbody.tvd-no-shots .menu-edit-list__item[data-row=\"shots_main\"],\nbody.tvd-no-shots .menu__item[data-action=\"shots\"],\nbody.tvd-no-shots .head__action[data-action=\"shots\"]{display:none!important;}\n\nbody.tvd-glass[data-tvd-saturation=\"100\"] .head .tvd-material,body.tvd-glass[data-tvd-saturation=\"100\"]:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { -webkit-backdrop-filter:blur(18px); backdrop-filter:blur(18px); }\n\nbody.tvd-glass.settings--open:not(.selectbox--open)[data-tvd-saturation=\"100\"] .settings__content { -webkit-backdrop-filter:blur(22px)!important; backdrop-filter:blur(22px)!important; }\nbody.tvd-glass.selectbox--open[data-tvd-saturation=\"100\"] .selectbox__content { -webkit-backdrop-filter:blur(22px)!important; backdrop-filter:blur(22px)!important; }\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.tvd-select-on-settings.selectbox--open[data-tvd-saturation=\"100\"] .settings .settings__content { -webkit-backdrop-filter:blur(22px)!important; backdrop-filter:blur(22px)!important; }}\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open)[data-tvd-saturation=\"100\"] .wrap__left { -webkit-backdrop-filter:blur(22px)!important; backdrop-filter:blur(22px)!important; }}\nbody.tvd-glass[data-tvd-saturation=\"110\"] .head .tvd-material,body.tvd-glass[data-tvd-saturation=\"110\"]:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { -webkit-backdrop-filter:blur(18px) saturate(110%); backdrop-filter:blur(18px) saturate(110%); }\n\nbody.tvd-glass.settings--open:not(.selectbox--open)[data-tvd-saturation=\"110\"] .settings__content { -webkit-backdrop-filter:blur(22px) saturate(110%)!important; backdrop-filter:blur(22px) saturate(110%)!important; }\nbody.tvd-glass.selectbox--open[data-tvd-saturation=\"110\"] .selectbox__content { -webkit-backdrop-filter:blur(22px) saturate(110%)!important; backdrop-filter:blur(22px) saturate(110%)!important; }\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.tvd-select-on-settings.selectbox--open[data-tvd-saturation=\"110\"] .settings .settings__content { -webkit-backdrop-filter:blur(22px) saturate(110%)!important; backdrop-filter:blur(22px) saturate(110%)!important; }}\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open)[data-tvd-saturation=\"110\"] .wrap__left { -webkit-backdrop-filter:blur(22px) saturate(110%)!important; backdrop-filter:blur(22px) saturate(110%)!important; }}\nbody.tvd-glass[data-tvd-saturation=\"120\"] .head .tvd-material,body.tvd-glass[data-tvd-saturation=\"120\"]:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { -webkit-backdrop-filter:blur(18px) saturate(120%); backdrop-filter:blur(18px) saturate(120%); }\n\nbody.tvd-glass.settings--open:not(.selectbox--open)[data-tvd-saturation=\"120\"] .settings__content { -webkit-backdrop-filter:blur(22px) saturate(120%)!important; backdrop-filter:blur(22px) saturate(120%)!important; }\nbody.tvd-glass.selectbox--open[data-tvd-saturation=\"120\"] .selectbox__content { -webkit-backdrop-filter:blur(22px) saturate(120%)!important; backdrop-filter:blur(22px) saturate(120%)!important; }\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.tvd-select-on-settings.selectbox--open[data-tvd-saturation=\"120\"] .settings .settings__content { -webkit-backdrop-filter:blur(22px) saturate(120%)!important; backdrop-filter:blur(22px) saturate(120%)!important; }}\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open)[data-tvd-saturation=\"120\"] .wrap__left { -webkit-backdrop-filter:blur(22px) saturate(120%)!important; backdrop-filter:blur(22px) saturate(120%)!important; }}\nbody.tvd-glass[data-tvd-saturation=\"130\"] .head .tvd-material,body.tvd-glass[data-tvd-saturation=\"130\"]:not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material { -webkit-backdrop-filter:blur(18px) saturate(130%); backdrop-filter:blur(18px) saturate(130%); }\n\nbody.tvd-glass.settings--open:not(.selectbox--open)[data-tvd-saturation=\"130\"] .settings__content { -webkit-backdrop-filter:blur(22px) saturate(130%)!important; backdrop-filter:blur(22px) saturate(130%)!important; }\nbody.tvd-glass.selectbox--open[data-tvd-saturation=\"130\"] .selectbox__content { -webkit-backdrop-filter:blur(22px) saturate(130%)!important; backdrop-filter:blur(22px) saturate(130%)!important; }\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.tvd-select-on-settings.selectbox--open[data-tvd-saturation=\"130\"] .settings .settings__content { -webkit-backdrop-filter:blur(22px) saturate(130%)!important; backdrop-filter:blur(22px) saturate(130%)!important; }}\n@media (min-width:768px) and (orientation:landscape){body.tvd-glass.menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open)[data-tvd-saturation=\"130\"] .wrap__left { -webkit-backdrop-filter:blur(22px) saturate(130%)!important; backdrop-filter:blur(22px) saturate(130%)!important; }}";
  var body, style, menus, shorts, ready = false, on = false, modes = {}, current = null, currentMode = '';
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
      if (!mode) { if(on && modes.home.catalogDock) modes.home.catalogDock(page); return; }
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
    if (menus) { if (on) menus.start(); else menus.destroy(); }
    if (shorts) { if (on) shorts.start(); else shorts.destroy(); }
    if (modes.home&&modes.home.posterStyle) modes.home.posterStyle(on);
    if (!on) { cleanPage(); forgetParked(); if(modes.home.clearHeader)modes.home.clearHeader(); pendingInit = null; lastFull = null; lastFailure = null; }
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
    row(enabledKey,'select','Оформление','Главная, карточка и панели меню.',{on:'Включено',off:'Выключено'},legacyOn,applyPrefs);
    if (capable()) row(materialKey,'select','Панели','Размытие применяется только внутри видимой панели.',{flat:'Матовое',glass:'Размытие'},initialMaterial,applyPrefs);
    // Reserved row identifier is how Diagnostics detects a compatible settings folder.
    row('agnative_open_service','static','О сборке',(capable() ? 'Каталоги вне главной и плеер используют оформление Lampa.' : 'На этом устройстве панели без живого размытия, с контрастной подложкой.')+' This product uses the TMDB API but is not endorsed or certified by TMDB.');
    if (typeof win.__lampautilsLinkGlassDiagnostics === 'function') win.__lampautilsLinkGlassDiagnostics();
  }
  function start() {
    if (ready || !doc.body) return;
    body = doc.body;
    modes.home = createTVOSHome(ctx); modes.detail = createTVOSDetail(ctx);
    if (typeof createTVOSMenus === 'function') menus = createTVOSMenus(ctx);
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
    if (menus) menus.destroy();
    if (shorts) shorts.destroy();
    if (modes.home&&modes.home.posterStyle) modes.home.posterStyle(false);
    cleanPage(); forgetParked(); lastFailure = null; lastFull = null;
    while (subscriptions.length) {
      var s = subscriptions.pop();
      if (L.Listener.remove) L.Listener.remove(s[0],s[1]);
    }
  },false);
})(window, document);
