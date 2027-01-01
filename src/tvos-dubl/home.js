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
