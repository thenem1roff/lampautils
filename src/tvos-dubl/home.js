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
          else ctx.ratings.failure(job.rating);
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
    // Reuse the native CUB visual-detail response (including a negative
    // answer) rather than issue two requests to the same endpoint.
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
    if (!activity || (!feedRoute(activity) && !catalogRoute(activity) && activity.component!=='full') || win.innerWidth<768 || win.innerWidth<=win.innerHeight){clearHeader();return;}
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
