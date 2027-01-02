/* Home is a presentation of the existing main activity: no replacement router,
   no snapshot of storage, no cloned poster, no catalogue/page requests. */
function createTVOSHome(ctx) {
  var L = ctx.Lampa, doc = ctx.doc, win = ctx.win;
  var host, rail, nav, selected, painted, scene, backdrop, logo, words, date, scores, overview, facts;
  var settle, pending=[], deadline, aheadTimer, working, ahead=[], prepared=[], displayed, count = 0, memo = Object.create(null);
  var PREVIEW_WAIT=10000, PREFETCH_IDLE=500, scope=0;
  var headerHost, dockHost, clockHost, clockParent, clockNext, dockProfile, profileNext, homeTab, preparedRow, preparing, historyEpoch=0;
  var finger, touchFrame, settlingTouch = false, touchInterrupted=false, touchBegin=0, touchSample=null, touchStable=0, touchAnchor=null, touchAnchorChecks=0, touchFocus=null;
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
    return {sensitive:restricted(c),blocked:!!c.blocked,title:str(c.title) || str(c.name) || str(c.original_title) || str(c.original_name),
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
  function ratingNumbers(base,extra){
    var valid=ctx.ratings?ctx.ratings.value:score;
    return {tmdb:score(extra&&extra.tmdb)||score(base.tmdb),
      imdb:valid(base.imdb)||valid(extra&&extra.imdb),kp:valid(base.kp)||valid(extra&&extra.kp)};
  }
  function showScores(v,overlay,target){
    target=target||scores;if(!target)return;
    var rates=[v.tmdb,v.imdb||overlay&&overlay.imdb||'',v.kp||overlay&&overlay.kp||''];
    for(var i=0;i<rates.length;i++){
      var r=rates[i],chip=target.children[i];if(chip.hidden===!!r)chip.hidden=!r;text(chip.firstChild,r);
    }
    target.hidden=!rates[0]&&!rates[1]&&!rates[2];
  }
  // Home and Full share precisely the same non-interactive info structure.
  // Native Full controls, source selectors and data never become our DOM.
  function makeInfo(parent){
    var body=node('section','tvd-home-info',parent),title=node('div','tvd-home-title',body);
    var mark=node('img','tvd-home-logo',title);mark.alt='';mark.hidden=true;
    var words=node('span','tvd-home-title-text',title);words.hidden=true;
    var date=node('div','tvd-home-date',body),rates=node('div','tvd-home-ratings',body);
    var ratingNames=['TMDB','IMDb','КП'];
    for(var i=0;i<ratingNames.length;i++){
      var chip=node('span','tvd-home-rate',rates);node('b','tvd-home-number',chip);
      var small=node('small','tvd-home-source',chip);
      if(typeof createTVOSRatingMark==='function')small.appendChild(createTVOSRatingMark(doc,ratingNames[i]));
      else{small.classList.add('tvd-home-source-plain');text(small,ratingNames[i]);}
    }
    return {root:body,title:title,logo:mark,words:words,date:date,scores:rates,overview:node('div','tvd-home-overview',body),facts:node('div','tvd-home-facts',body)};
  }
  function infoDock(){
    var n=Number(L.Storage&&L.Storage.get?L.Storage.get('appletv_agnative_duplicate_scale_home_cards','100'):'100');
    if([80,90,100,110,120,130,140].indexOf(n)<0)n=100;
    return 7.3+37.8*n/100; // same native poster shelf + .3vh as home-scales.js
  }
  function scaleInfo(info){
    if(!info)return;
    var n=Number(L.Storage&&L.Storage.get?L.Storage.get('appletv_agnative_duplicate_scale_info','100'):'100');
    if([80,90,100,110,120,130,140].indexOf(n)<0)n=100;
    var font=(2.08*n/100).toFixed(3)+'vh';if(info.style.fontSize!==font)info.style.fontSize=font;
    var head=doc.querySelector('.head'),bottom=info.getBoundingClientRect().bottom,top=head?Math.max(head.getBoundingClientRect().bottom,head.offsetHeight||0):0;
    // Native opening transitions can temporarily move the head or hero. The
    // available viewport must also honour their final layout offsets.
    var dock=info.classList.contains('tvd-detail-info')?win.innerHeight*infoDock()/100:parseFloat(win.getComputedStyle(info).bottom);
    if(isFinite(dock))bottom=Math.min(bottom,win.innerHeight-dock);
    var available=Math.floor(bottom-top-6);
    if(!(available>0&&bottom<=win.innerHeight+2))return;
    var title=info.querySelector('.tvd-home-title'),logo=info.querySelector('.tvd-home-logo'),overview=info.querySelector('.tvd-home-overview');
    if(!title||!logo||!overview)return;
    // At very large independent scales reduce the image and number of
    // summary lines before allowing the required metadata to overlap.
    // Font sizes, layout width and the seven user choices remain unchanged.
    info.style.maxHeight='';logo.style.maxHeight='';overview.style.webkitLineClamp='';
    title.style.maxHeight='';overview.style.maxHeight='';
    var excess=info.offsetHeight-available;
    if(excess>0){
      if(!logo.hidden&&logo.offsetHeight){
        var min=Math.min(logo.offsetHeight,Math.round(win.innerHeight*.045));
        var h=Math.max(min,logo.offsetHeight-excess);if(h<logo.offsetHeight)logo.style.maxHeight=h+'px';
      }
      excess=info.offsetHeight-available;
      if(excess>0&&overview.offsetHeight){
        var line=parseFloat(win.getComputedStyle(overview).lineHeight)||win.innerHeight*.027;
        var count=Math.max(1,Math.min(3,Math.floor((overview.offsetHeight-excess)/line)));
        overview.style.webkitLineClamp=String(count);overview.style.maxHeight=(count*line)+'px';
      }
      excess=info.offsetHeight-available;
      if(excess>0)title.style.maxHeight=Math.max(parseFloat(win.getComputedStyle(title).lineHeight)||12,title.offsetHeight-excess)+'px';
    }
    info.style.maxHeight=available+'px';
  }
  function setInfo(info,snap,overlay){
    text(info.words,snap.title);info.words.hidden=!info.logo.hidden;
    text(info.date,snap.date);showScores(snap.ratings,overlay,info.scores);text(info.overview,snap.overview);text(info.facts,snap.facts);
  }
  function fullSnapshot(movie,page,prepare){
    var native=slim(movie),base=prepare?prepare.base:native;
    return snapshot({base:base,data:native,type:kind(movie)||page.method,source:movie.source||page.source,blocked:!!movie.blocked});
  }
  function preview(page,movie){
    // For a direct entry, pending focus, previously parked unrelated view,
    // a switched provider/profile/language, or a restricted title, borrow nothing.
    var j=displayed,m=movie||page&&page.card;
    if(!j||!page||page.component!=='full'||!m||!j.committed||j.timedOut||!currentScope(j)||childProfile()||
       j.base.sensitive||j.snapshot.sensitive||j.blocked||restricted(m)||m.blocked||m.lgbt||!host||!scene||
       String(m.tmdb_id||m.id||page.id)!==String(j.id)||(kind(m)||page.method)!==j.type||
       (m.source||page.source)!==j.source||page.source&&page.source!==j.source||
       ((str(m.title)||str(m.name)||str(m.original_title)||str(m.original_name))!==j.snapshot.title&&(str(m.title)||str(m.name)||str(m.original_title)||str(m.original_name))!==j.base.title)||
       !painted||painted!==j.el||scene.getAttribute('data-tvd-state')!=='ready')return null;
    return {job:j,back:readyImage(j.backArt,j.snapshot.bg)===backdrop&&!backdrop.hidden?backdrop:null,
      logo:readyImage(j.logoArt,j.snapshot.logo)===logo&&!logo.hidden?logo:null,scope:previewScope()};
  }
  function restoreBorrowed(){
    if(!scene)return;
    if(backdrop&&backdrop.parentNode!==scene){
      backdrop.className='tvd-home-backdrop';backdrop.hidden=false;scene.insertBefore(backdrop,scene.firstChild);
    }
    var title=scene.querySelector('.tvd-home-title');
    if(logo&&title&&logo.parentNode!==title){
      logo.className='tvd-home-logo';logo.hidden=false;title.insertBefore(logo,title.firstChild);
    }
  }
  ctx.sharedHero={make:makeInfo,scale:scaleInfo,set:setInfo,fromFull:fullSnapshot,preview:preview,dock:infoDock};
  ctx.refreshInfoLayout=function(){var info=doc.querySelector('.activity--active .tvd-home-info');if(info)scaleInfo(info);if(ctx.refreshDetailInfo)ctx.refreshDetailInfo();};
  function snapshot(job) {
    var base=job.base,extra=job.data,type=job.type,blockedExtra=extra&&extra.blocked;
    if(blockedExtra)extra=null;
    function get(k) { var a = extra && extra[k]; return Array.isArray(a) ? a.length ? a : base[k] : a || base[k]; }
    var child=childProfile(), flagged=base.sensitive || extra && extra.sensitive;
    var blocked=flagged && (child || !(L.Storage && L.Storage.field && L.Storage.field('adult_content_view')));
    var restrictedArt=blocked || job.blocked || blockedExtra || child && job.source!=='cub';
    var title=get('title'),url=restrictedArt?'':get('logo'),bg=restrictedArt?'':backdropFor({backdrop_path:get('backdropPath')}),y=get('when');
    var cal=/^([1-9]\d{3})(?:-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01]))?$/.exec(y);
    var genres=get('genres');
    if(!genres.length&&get('genre_ids').length&&(type==='movie'||type==='tv')){
      var tmdb=L.Api&&L.Api.sources&&L.Api.sources.tmdb;
      if(tmdb&&tmdb.getGenresNameFromIds)genres=tmdb.getGenresNameFromIds(type,get('genre_ids'))||[];
    }
    // Same native rule for every named genre and every numeric genre ID.
    // Do not lowercase, translate, reorder or otherwise rewrite source text.
    var tags=genres.map(function(g){return L.Utils&&L.Utils.capitalizeFirstLetter?L.Utils.capitalizeFirstLetter(g):g.charAt(0).toUpperCase()+g.slice(1);}).join(', ');
    var runtime=get('runtime'),length=type==='tv'?concat([phrase(get('seasons'),['сезон','сезона','сезонов']),phrase(get('episodes'),['серия','серии','серий'])],' · '):
      type==='movie'&&runtime?two(Math.floor(runtime/60))+':'+two(runtime%60):'';
    return {title:title,logo:url,bg:bg,sensitive:flagged,date:concat([cal?cal[1]:'',countriesOf(get('countries'))],' · '),
      overview:get('overview'),facts:concat([length,tags],' | '),ratings:ratingNumbers(base,extra)};
  }
  function clearAhead(){win.clearTimeout(aheadTimer);aheadTimer=null;ahead=[];}
  function activePreview(){return host&&!parked&&feedRoute(ctx.active());}
  function previewScope(){
    var st=L.Storage,field=function(k){return st&&st.field&&st.field(k);};
    return [childProfile(),field('adult_content_view'),field('background'),field('light_version'),readLanguage(),imageSize()].join('|');
  }
  function canPrefetch(){
    if(!activePreview()||mouseDrag&&mouseDrag.active||finger||settlingTouch)return false;
    var c=L.Controller&&L.Controller.enabled&&L.Controller.enabled(),b=doc.body.classList;
    return !(c&&c.name!=='items_line'&&c.name!=='content')&&!b.contains('settings--open')&&!b.contains('menu--open')&&!b.contains('selectbox--open')&&!b.contains('player--viewing');
  }
  function loading(){
    scene.setAttribute('data-tvd-state','loading');logo.hidden=true;words.hidden=true;backdrop.hidden=true;
    // Keep only the decoded image already owned by this scene, never paint it
    // under a different selection. No intermediate text or score writes.
  }
  function artRequest(job,field,url,old){
    var previous=job[field];if(previous&&previous.url===url)return previous;
    if(previous)releaseArt(previous);
    var a=job[field]={url:url,ready:!url,img:null};
    if(!url)return a;
    if(old&&old.getAttribute('data-tvd-url')===url&&old.complete&&old.naturalWidth){a.ready=true;a.img=old;return a;}
    var img=node('img',field==='logoArt'?'tvd-home-logo':'tvd-home-backdrop');
    img.alt='';img.hidden=true;img.setAttribute('data-tvd-url',url);a.img=img;
    function done(ok){
      img.onload=img.onerror=null;a.ready=true;
      if(!ok)a.img=null;
      if(working===job)advance(job);
    }
    img.onload=function(){done(!!img.naturalWidth);};img.onerror=function(){done(false);};
    img.src=url;
    if(img.complete){img.onload=img.onerror=null;a.ready=true;if(!img.naturalWidth)a.img=null;}
    return a;
  }
  function releaseArt(a){
    if(!a||!a.img||a.img===logo||a.img===backdrop)return;
    a.img.onload=a.img.onerror=null;
    // Decoded speculative images can simply be released. Cancel only an
    // unfinished private IMG; never cancel a native/shared request queue.
    if(!a.ready)a.img.removeAttribute('src');
    a.img=null;
  }
  function releasePreview(job){
    if(!job)return;releaseArt(job.logoArt);releaseArt(job.backArt);
  }
  function clearPrepared(keep){
    var next=[];
    for(var i=0;i<prepared.length;i++){
      var p=prepared[i];
      if(keep&&keep.indexOf(p.key)>=0&&p.until>Date.now())next.push(p);else releasePreview(p);
    }
    prepared=next;
  }
  function readyImage(a,url){return a&&a.url===url&&a.ready&&a.img&&a.img.complete&&a.img.naturalWidth?a.img:null;}
  function applyImage(old,img){
    if(!img){
      if(old.getAttribute('src')){
        var empty=node('img',old.className);empty.alt='';empty.hidden=true;
        old.parentNode.replaceChild(empty,old);old.hidden=true;return empty;
      }
      old.hidden=true;return old;
    }
    img.onload=img.onerror=null;
    if(old!==img){old.parentNode.replaceChild(img,old);old.hidden=true;}
    img.hidden=false;return img;
  }
  function paintOnce(job){
    if(!activePreview()||selected!==job||job.committed)return;
    // One JavaScript turn publishes the entire immutable visual snapshot,
    // including the actual already-loaded IMG nodes (no image-src flash).
    var snap=job.snapshot;
    logo=applyImage(logo,readyImage(job.logoArt,snap.logo));
    backdrop=applyImage(backdrop,readyImage(job.backArt,snap.bg));
    shownSensitive=!!(snap.sensitive&&!backdrop.hidden);
    text(words,snap.title);words.hidden=!logo.hidden;
    text(date,snap.date);showScores(snap.ratings,job.overlay);text(overview,snap.overview);text(facts,snap.facts);
    scene.setAttribute('data-tvd-state','ready');job.committed=true;scaleInfo(scene.querySelector('.tvd-home-info'));
    // Keep only the previous completed neighbor, which already owns its
    // decoded imagery. Turning back does not pay another cold-load delay.
    var old=displayed;displayed=job;
    if(old&&old!==job&&!old.timedOut&&currentScope(old)&&!old.base.sensitive&&old.el&&old.el.parentNode===job.el.parentNode){
      old.committed=false;old.until=Date.now()+60000;prepared.push(old);
      while(prepared.length>2)releasePreview(prepared.shift());
    }
    scheduleAhead(job);
  }
  function currentScope(job){return job&&job.scope===scope&&job.permission===previewScope();}
  function stopWorking(){
    win.clearTimeout(deadline);deadline=null;
    if(ctx.ratings){ctx.ratings.cancel('home');ctx.ratings.cancel('home-prefetch');}
    var job=working;working=null;if(job&&!job.committed)releasePreview(job);
  }
  function finish(job,timedOut){
    if(working!==job)return;
    working=null;win.clearTimeout(deadline);deadline=null;job.timedOut=!!timedOut;
    if(ctx.ratings){job.overlay=ctx.ratings.peek(job.rating);ctx.ratings.cancel('home');ctx.ratings.cancel('home-prefetch');}
    job.snapshot=snapshot(job);
    if(timedOut){
      // A detached load which finishes after the deadline must never reveal
      // itself on a restored scene or replace the chosen text fallback.
      if(job.logoArt&&!job.logoArt.ready){releaseArt(job.logoArt);job.logoArt=null;}
      if(job.backArt&&!job.backArt.ready){releaseArt(job.backArt);job.backArt=null;}
    }
    // A failed/timeout preparation is never promoted into the speculative
    // ready cache. Its metadata and verified ratings remain independently
    // reusable; use the known text / neutral backdrop exactly once.
    if(selected===job)paintOnce(job);
    else if(!timedOut&&activePreview()&&currentScope(job)){
      job.until=Date.now()+60000;prepared.push(job);
      while(prepared.length>2)releasePreview(prepared.shift());
      scheduleAhead(selected,true);
    }else releasePreview(job);
  }
  function cached(k){return Object.prototype.hasOwnProperty.call(memo,k)&&memo[k]&&memo[k].until>Date.now()?memo[k]:null;}
  function cachedFor(job){return childProfile()||job.blocked||job.base.sensitive?null:cached(job.key);}
  function mayRequest(job){
    // Native list/get do not expose per-call cancellation. A single obsolete
    // request may drain while the selected card owns the foreground slot.
    // Speculation never overlaps any pending visual request; cap both at 2.
    if(pending.length>=(job===selected?2:1))return false;
    for(var i=0;i<pending.length;i++)if(pending[i].key===job.key&&pending[i].scope===job.scope)return false;
    return true;
  }
  function startVisual(job){
    if(!mayRequest(job)||working!==job||!currentScope(job))return;
    // A native request may outlive its activity. Keep only the identity and
    // scope in the in-flight slot, not the DOM card or detached image nodes.
    visualRequest({key:job.key,type:job.type,id:job.id,source:job.source,lang:job.lang,scope:job.scope,permission:job.permission,rating:job.rating});
  }
  function visualRequest(req){
    var providers=L.Api&&L.Api.sources,api=providers&&providers[req.source],path=req.type+'/'+req.id+'?append_to_response=images&include_image_language='+encodeURIComponent(req.lang.slice(0,2))+',null';
    pending.push(req);
    function done(reply){
      var at=pending.indexOf(req);if(at<0)return;
      pending.splice(at,1);win.clearTimeout(req.guard);
      if(currentScope(req)){
        var ok=reply&&String(reply.id)===String(req.id)&&!reply.status_code&&kind(reply)===req.type&&(!reply.source||reply.source===req.source)&&(!reply.tmdb_id||String(reply.tmdb_id)===String(req.id));
        var data=ok?slim(reply):null;
        var verified=ctx.ratings&&req.rating&&ok&&ctx.ratings.validReply(req.rating,reply,req.source);
        if(data&&ctx.ratings&&req.rating&&!verified){data.imdb=undefined;data.kp=undefined;}
        if(count>=40){memo=Object.create(null);count=0;}
        if(!memo[req.key])count++;
        memo[req.key]={data:data,until:Date.now()+(ok?600000:30000)};
        // Record completion before observe() can synchronously re-enter the
        // rating callback and advance this same preview.
        if(req.source==='cub'&&verified)ctx.ratings.observe(req.rating,reply,'cub');
      }
      if(working)advance(working);
    }
    req.guard=win.setTimeout(function(){done(null);},35000);
    try{
      if(req.source==='cub'&&api&&api.list&&L.TMDB&&L.TMDB.key)api.list({url:'3/'+path+'&language='+encodeURIComponent(req.lang)+'&api_key='+encodeURIComponent(L.TMDB.key())},done,function(){done(null);});
      else if(req.source==='tmdb'&&api&&api.get)api.get(path,{langs:req.lang},done,function(){done(null);});
      else done(null);
    }catch(ignore){done(null);}
  }
  function advance(job){
    if(working!==job||!activePreview()||!currentScope(job))return;
    if(job!==selected&&!canPrefetch()){stopWorking();return;}
    if(job.advancing)return;
    job.advancing=true;
    if(!job.visualReady){
      var hit=cachedFor(job);
      if(hit||!job.canRequest){job.data=hit&&hit.data;job.visualReady=true;}
      else if(mayRequest(job)){
        startVisual(job);
        // Some native providers answer synchronously from their own memory.
        hit=cachedFor(job);if(hit){job.data=hit.data;job.visualReady=true;}
      }
    }
    var v=ratingNumbers(job.base,job.data),ready=true;
    if(ctx.ratings&&job.rating){
      ready=ctx.ratings.ready(job.rating,v);
      job.overlay=ctx.ratings.peek(job.rating);
      if(!ready){
        // One interest only (selected item or the sole speculative item).
        // Native search debounces and coalesces with any previous in-flight request.
        ctx.ratings.want(job===selected?'home':'home-prefetch',job.rating,v,function(){advance(job);},false);
      }else{ctx.ratings.cancel('home');ctx.ratings.cancel('home-prefetch');}
    }
    // Known source artwork can load privately in parallel with both APIs.
    // The enriched response may change its URL; the old detached attempt is
    // cancelled/released, and no image becomes visible before the commit.
    job.snapshot=snapshot(job);
    var l=artRequest(job,'logoArt',job.snapshot.logo,logo),b=artRequest(job,'backArt',job.snapshot.bg,backdrop);
    if(job.visualReady&&ready&&l.ready&&b.ready){job.advancing=false;finish(job,false);return;}
    job.advancing=false;
  }
  function startPreview(job){
    if(!activePreview()||!currentScope(job))return;
    stopWorking();working=job;
    deadline=win.setTimeout(function(){finish(job,true);},PREVIEW_WAIT);
    advance(job);
  }
  function newJob(el){
    var info=cardInfo(el);if(!info)return null;
    var c=info.card,type=kind(c),active=ctx.active()||{},src=c.source||active.source||'',lang=readLanguage(),id=c.tmdb_id||c.id;
    var job={source:src,type:type,id:id,lang:lang,key:[src,type,id,lang].join('/'),base:slim(c),scope:scope,permission:previewScope(),el:el,blocked:!!c.blocked};
    var child=childProfile();
    job.canRequest=!(child||job.base.sensitive||c.blocked||!type||!/^[1-9]\d*$/.test(String(id))||(src!=='cub'&&src!=='tmdb'));
    if(job.base.logo&&job.base.countries.length&&job.base.genres.length&&(type==='tv'?job.base.seasons&&job.base.episodes:job.base.runtime))job.canRequest=false;
    job.rating=ctx.ratings&&ctx.ratings.describe(c,src,type);
    return job;
  }
  function neighborJobs(job,direction){
    if(!job||childProfile()||job.base.sensitive||job.blocked||!job.el||!job.el.parentNode)return [];
    var items=job.el.parentNode.children,at=Array.prototype.indexOf.call(items,job.el),out=[],keys=[job.key],steps=direction<0?[-1,1,-2,2]:[1,-1,2,-2];
    var weak=ctx.weakProfile?ctx.weakProfile():L.Platform&&L.Platform.is&&(L.Platform.is('tizen')||L.Platform.is('webos')||L.Platform.is('orsay')||L.Platform.is('android')&&L.Platform.screen&&L.Platform.screen('tv'));
    var limit=weak?1:2;
    for(var i=0;i<steps.length&&out.length<limit;i++){
      var el=items[at+steps[i]],next=el&&newJob(el);
      if(next&&!next.base.sensitive&&!next.blocked&&!(next.rating&&next.rating.restricted)&&next.type&&/^[1-9]\d*$/.test(String(next.id))&&next.source===job.source&&keys.indexOf(next.key)<0){
        keys.push(next.key);out.push(next);
      }
    }
    return out;
  }
  function scheduleAhead(job,continuing){
    if(!canPrefetch()||selected!==job||!job.committed)return;
    win.clearTimeout(aheadTimer);
    if(!continuing){
      ahead=neighborJobs(job,job.direction);clearPrepared(ahead.map(function(x){return x.key;}));
    }
    aheadTimer=win.setTimeout(function(){
      if(!canPrefetch()||selected!==job||working)return;
      while(ahead.length){
        var next=ahead.shift(),found=false;
        for(var i=0;i<prepared.length;i++)if(prepared[i].key===next.key&&prepared[i].until>Date.now())found=true;
        if(!found){startPreview(next);break;}
      }
    },continuing?0:PREFETCH_IDLE);
  }
  function pick(el) {
    if(finger||settlingTouch||!el||!host||!host.contains(el)||el===painted)return;
    var job=newJob(el);if(!job)return;
    var prev=painted;
    job.direction=prev&&prev.parentNode===el.parentNode&&Array.prototype.indexOf.call(el.parentNode.children,prev)>Array.prototype.indexOf.call(el.parentNode.children,el)?-1:1;
    painted=el;var active=ctx.active()||{},activeLine=lineOf(el,active);fitExistingLine(activeLine);prepareVisible(el,active);nearbyProgress(el);
    win.clearTimeout(settle);clearAhead();
    var now=Date.now(),gap=lastPick?now-lastPick:-1;lastPick=now;
    // A prefetched identical item is promoted, not downloaded twice.
    if(working&&working.key===job.key&&currentScope(working)&&!job.blocked&&!job.base.sensitive&&!childProfile()){
      selected=working;selected.el=el;selected.direction=job.direction;loading();
      win.clearTimeout(deadline);var promoted=selected;deadline=win.setTimeout(function(){finish(promoted,true);},PREVIEW_WAIT);advance(promoted);return;
    }
    stopWorking();selected=job;
    for(var i=0;i<prepared.length;i++)if(prepared[i].key===job.key&&prepared[i].until>now&&currentScope(prepared[i])&&!job.blocked&&!job.base.sensitive&&!childProfile()){
      selected=prepared.splice(i,1)[0];selected.el=el;selected.direction=job.direction;paintOnce(selected);return;
    }
    // Returning from native Full keeps the correct existing decoded scene;
    // reuse only the exact same display identity and settings scope.
    if(displayed&&displayed.key===job.key&&currentScope(displayed)&&displayed.committed&&!displayed.timedOut&&displayed.base.sensitive===job.base.sensitive&&!job.blocked){
      selected=displayed;selected.el=el;selected.direction=job.direction;scene.setAttribute('data-tvd-state','ready');
      logo.hidden=!readyImage(displayed.logoArt,displayed.snapshot.logo);backdrop.hidden=!readyImage(displayed.backArt,displayed.snapshot.bg);words.hidden=!logo.hidden;
      scheduleAhead(selected);return;
    }
    loading();
    if(childProfile()||job.base.sensitive||job.blocked){startPreview(job);return;}
    settle=win.setTimeout(function(){if(selected===job&&activePreview())startPreview(job);},gap>=0&&gap<=245?280:180);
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
    if(!result){if(track)track.parentNode.removeChild(track);if(label)label.parentNode.removeChild(label);view.classList.remove('tvd-home-has-caption');view.classList.remove('tvd-home-has-progress');return;}
    if(!track){track=node('div','tvd-home-progress',view);track.setAttribute('aria-hidden','true');node('div','tvd-home-progress-bar',track);}
    view.classList.add('tvd-home-has-progress');
    track.firstChild.style.width=result.pct+'%';
    if(result.label){view.classList.add('tvd-home-has-caption');if(!label)label=node('span','tvd-home-progress-label',view);text(label,result.label);}
    else if(label){view.classList.remove('tvd-home-has-caption');label.parentNode.removeChild(label);}
  }
  function posterScale(){return ctx.homeScales?ctx.homeScales.posterScale():1;}
  function nearbyProgress(el) {
    var pref=L.Storage&&L.Storage.get&&L.Storage.get('appletv_agnative_duplicate_home_poster_progress',true);
    if(ctx.progressEnabled?!ctx.progressEnabled():pref===false||pref==='off'||pref==='false')return;
    var parent=el.parentNode,items=parent&&parent.children;if(!items)return;
    var index=progressContext();if(!index)return;
    var at=Array.prototype.indexOf.call(items,el),span=Math.ceil(win.innerWidth/(win.innerHeight*.245*posterScale()))+1;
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
    for(var i=0;i<old.length;i++){var p=old[i].parentNode;if(p){p.classList.remove('tvd-home-has-caption');p.classList.remove('tvd-home-has-progress');p.removeChild(old[i]);}}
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
    on=!!on;if(on===posterOn)return;posterOn=on;if(ctx.homeHistory)ctx.homeHistory.enable(on);
    if(!on){while(posterHooks.length){var h=posterHooks.pop();if(h[0][h[1]]===h[3])h[0][h[1]]=h[2];}return;}
    function wrap(o,n,make){if(!o||typeof o[n]!=='function')return;var old=o[n],next=make(old);o[n]=next;posterHooks.push([o,n,old,next]);}
    function receiver(params,fn){return function(rows){var args=Array.prototype.slice.call(arguments);if(styledMain(params)){args[0]=normaliseRows(ctx.homeHistory?ctx.homeHistory.rows(rows,params):rows);if(ctx.homePaging&&ctx.homePaging.limitRows)args[0]=ctx.homePaging.limitRows(args[0],params);}return fn.apply(this,args);};}
    function feedReceiver(native){return function(params,done,fail){
      if(!styledMain(params)||typeof done!=='function')return native.apply(this,arguments);
      var args=Array.prototype.slice.call(arguments);args[1]=receiver(params,done);
      var more=native.apply(this,args);
      return typeof more==='function'?function(ok,no){var a=Array.prototype.slice.call(arguments);if(typeof ok==='function')a[0]=receiver(params,ok);return more.apply(this,a);}:more;
    };}
    wrap(L.ContentRows,'call',function(native){return function(screen,params,parts){var result=native.apply(this,arguments);if(ctx.homeHistory)ctx.homeHistory.calls(screen,params,parts);return result;};});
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
    var need=Math.ceil(win.innerWidth*.98/(win.innerHeight*(el.classList.contains('card-episode') ? .543 : .245)*posterScale()));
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
       !backdrop || (!(scene.getAttribute&&scene.getAttribute('data-tvd-state')==='loading') &&
       (backdrop.hidden || !backdrop.complete || !backdrop.naturalWidth)) || !el.card_data ||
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
    if(el && el!==host){
      if(finger||settlingTouch){if(finger)touchFocus=el;return;}
      if(e.type==='hover:focus')holdCoveredBackground(el);pick(el);if(e.type==='hover:focus'&&ctx.grid)ctx.grid.prefetch(el);
    }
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
    if(ctx.homeScales)ctx.homeScales.fitHeader();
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
    if(ctx.homeScales)ctx.homeScales.fitHeader();
    if(ctx.refreshInfoLayout)ctx.refreshInfoLayout();
  }
  function install(root, scroll) {
    host=root;rail=scroll;historyEpoch++;host.classList.add('tvd-home-stage');rail.classList.add('tvd-home-shelf');
    scene=node('div','tvd-home-scene');scene.setAttribute('aria-hidden','true');
    backdrop=node('img','tvd-home-backdrop',scene);backdrop.alt='';backdrop.hidden=true;

    var fields=makeInfo(scene);
    var waiting=node('span','tvd-home-wait',scene);text(waiting,'Загрузка…');
    logo=fields.logo;words=fields.words;date=fields.date;scores=fields.scores;overview=fields.overview;facts=fields.facts;
    host.insertBefore(scene,rail);
    sizeScene();
    bindHome();
  }
  function bindHome(){
    if(subscriptionsActive)return;
    subscriptionsActive=true;
    if(L.Storage && L.Storage.listener && L.Storage.listener.follow && L.Storage.listener.remove)L.Storage.listener.follow('change',settingsChange);
    rail.addEventListener('mousedown',mouseStart,true);rail.addEventListener('mouseenter',dragHover,true);rail.addEventListener('mouseleave',dragHover,true);
    rail.addEventListener('dragstart',dragNative,true);rail.addEventListener('selectstart',dragNative,true);rail.addEventListener('hover:long',dragLong,true);
    host.addEventListener('touchstart',touchStart,true);host.addEventListener('touchmove',touchMotion,true);host.addEventListener('touchend',touchEnd,true);
    host.addEventListener('touchcancel',touchCancelled,true);rail.addEventListener('scroll',scrollSettled,true);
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
      if(host){host.removeEventListener('touchstart',touchStart,true);host.removeEventListener('touchmove',touchMotion,true);host.removeEventListener('touchend',touchEnd,true);host.removeEventListener('touchcancel',touchCancelled,true);}
      rail.removeEventListener('scroll',scrollSettled,true);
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
  function mouseDragEnabled(){
    if(ctx.mouseDragEnabled)return ctx.mouseDragEnabled();
    var v=L.Storage&&L.Storage.get?L.Storage.get('appletv_agnative_duplicate_home_mouse_drag',true):true;
    return v!==false&&v!=='false'&&v!=='off';
  }
  function refreshMouseDrag(){if(!mouseDragEnabled()&&mouseDrag)mouseAbort();}
  function mouseStart(e){
    clearDragClick();if(mouseDrag)cancelMouse();
    if(parked||!rail||!mouseDragEnabled()||e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
    var el=dragCard(e.target),active=ctx.active(),line=el&&lineOf(el,active);
    if(!line&&el&&ctx.gridSurface){var grid=ctx.gridSurface(active);if(grid&&grid.body.contains(el))line=grid.component;}
    var sc=line&&line.scroll,inner=sc&&typeof sc.render==='function'&&sc.render(true);
    if(!line||!line.html||!inner||!line.html.contains(inner)||!rail.contains(inner)||
       !sc||typeof sc.shift!=='function'||typeof sc.vieport!=='function')return;
    var slot=rail.getBoundingClientRect(),rowBox=line.html.getBoundingClientRect();
    if(Math.min(slot.bottom,rowBox.bottom)-Math.max(slot.top,rowBox.top)<Math.min(slot.height,rowBox.height)*.7)return;
    clearAhead();if(working&&working!==selected)stopWorking();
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
      win.clearTimeout(settle);clearAhead();stopWorking();if(scene)loading();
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
    if(g.reveal>=48){g.reveal=0;if(L.Layer&&typeof L.Layer.visible==='function')L.Layer.visible(g.inner);if(ctx.grid){var card=visibleDragCard(g);if(card)ctx.grid.prefetch(card);}}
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
      if(controller.own&&!controller.own(g.line)){if(g.line.toggle)g.line.toggle();else if(g.line.start)g.line.start();}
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
    if(g.active){suppressDragClick(g);finishDrag(g);}else if(selected&&selected.committed)scheduleAhead(selected);
  }
  function mouseAbort(){
    var g=mouseDrag;if(!g)return;
    cancelMouse();if(g.active){suppressDragClick(g);finishDrag(g);}
  }
  // Lampa does not focus a new card after momentum scrolling on touch devices.
  // Read just the card at the first visible slot when the gesture has settled.
  // Do not suppress a gesture, synthesize a click or scroll/focus the user back.
  function touchStart(ev) {
    if(!rail||!rail.contains(ev.target))return;
    touchFocus=null;var p=ev.touches&&ev.touches[0],wasMoving=settlingTouch||touchInterrupted;
    win.clearTimeout(touchFrame);touchFrame=null;settlingTouch=false;touchSample=null;touchStable=0;touchAnchor=null;touchAnchorChecks=0;
    finger=p&&ev.touches.length===1 ? [p.clientX,p.clientY] : null;touchInterrupted=wasMoving;clearAhead();if(working&&working!==selected)stopWorking();
  }
  function touchMotion(ev){
    if(!finger||!rail||!rail.contains(ev.target)||!ev.touches||ev.touches.length!==1)return;
    var p=ev.touches[0];if(Math.max(Math.abs(p.clientX-finger[0]),Math.abs(p.clientY-finger[1]))>10)interruptTouch();
  }
  function settingsChange(e){
    if(e&&e.name==='appletv_agnative_duplicate_home_mouse_drag'){refreshMouseDrag();return;}
    if(e&&e.name==='appletv_agnative_duplicate_performance_profile'){
      clearAhead();clearPrepared();if(working&&working!==selected)stopWorking();
      if(selected&&selected.committed&&activePreview())scheduleAhead(selected);return;
    }
    if(e&&e.name==='online_watched_last'){historyChanged({target:'timeline'});return;}
    if(e&&e.name==='account')historyChanged({target:'timeline'});
    if(!painted || !host || !e || (!/^(background|adult_content_view|account(?:_|$).*|parental_control|tmdb_lang|source|appletv_agnative_duplicate_(?:perf_mode|focus_bg_quality))$/.test(e.name)))return;
    scope++;displayed=null;clearPrepared();clearAhead();stopWorking();if(backdrop){backdrop.hidden=true;backdrop.removeAttribute('src');backdrop.removeAttribute('data-tvd-url');}if(logo){logo.hidden=true;logo.removeAttribute('src');logo.removeAttribute('data-tvd-url');}
    if(/^(account(?:_|$)|parental_control|tmdb_lang|source)/.test(e.name)||childProfile()){memo=Object.create(null);count=0;}
    lastPick=0;var el=painted;painted=null;pick(el);
  }
  function interruptTouch(){
    if(touchInterrupted)return;touchInterrupted=true;win.clearTimeout(settle);clearAhead();stopWorking();if(scene)loading();
  }
  function touchGrid(){var g=ctx.gridSurface&&ctx.gridSurface(ctx.active());return g&&g.rail===rail?g:null;}
  function sampleTouch(){
    if(!rail)return null;
    // On the native TV transform branch there is no DOM scroll event
    // during momentum. Sample only this gesture's motion, not its cards.
    var grid=touchGrid(),box=grid?grid.body:rail.querySelector('.scroll__body');
    if(!box)return null;
    var b=box.getBoundingClientRect(),line=!grid&&painted&&lineOf(painted,ctx.active());
    var inner=line&&line.scroll&&line.scroll.render&&line.scroll.render(true),track=inner&&inner.querySelector('.scroll__body');
    return [b.left,b.top,rail.scrollLeft||0,rail.scrollTop||0,track?track.getBoundingClientRect().left:0,inner&&inner.scrollLeft||0];
  }
  function sameMotion(a,b){
    if(!a||!b)return false;
    for(var i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>1.5)return false;
    return true;
  }
  function touchTarget(grid){
    if(grid){
      // A fixed point can fall in a gutter, or on a cached off-screen card.
      // Select the first actually visible native poster, once after settling.
      return visibleDragCard({inner:rail,row:grid.body});
    }
    var r=rail.getBoundingClientRect(),x=r.left+win.innerWidth*.02+win.innerHeight*.116*posterScale(),y=r.top+r.height*.54;
    var el=doc.elementFromPoint&&doc.elementFromPoint(x,y);
    while(el&&el!==rail&&!el.card_data&&!(el.classList&&el.classList.contains('card-episode')))el=el.parentNode;
    if(el&&rail.contains(el)&&cardInfo(el))return el;
    // The usual first slot has a poster; in a gutter, inspect only the
    // current visible native row. Never scan hidden rows on every motion.
    var rows=rail.querySelectorAll('.items-line'),best=null,coverage=0;
    for(var i=0;i<rows.length;i++){
      var b=rows[i].getBoundingClientRect(),overlap=Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top);
      if(overlap>coverage){coverage=overlap;best=rows[i];}
    }
    return best?visibleDragCard({inner:rail,row:best}):null;
  }
  function touchSettledCheck(){
    touchFrame=null;
    if(!settlingTouch||finger||!activePreview()){settlingTouch=false;return;}
    var sample=sampleTouch();
    touchStable=sameMotion(sample,touchSample)?touchStable+1:0;touchSample=sample;
    if(touchStable<2&&Date.now()-touchBegin<2500){
      touchFrame=win.setTimeout(touchSettledCheck,125);return;
    }
    var grid=touchGrid(),target=touchTarget(grid),ctl=L.Controller&&L.Controller.enabled&&L.Controller.enabled();
    function visible(el){
      if(!el||!rail.contains(el))return false;
      var r=el.getBoundingClientRect(),b=rail.getBoundingClientRect();
      return r.width>0&&Math.min(r.right,b.right)-Math.max(r.left,b.left)>=r.width*.55;
    }
    // PageView may restore a detached bucket and the browser may then adjust
    // its actual scrollLeft on the next frame. First let native record the
    // visible anchor; do not reveal its hero until the geometry is stable
    // again. The native action callback remains untouched.
    if(grid&&ctx.grid&&(!ctl||ctl.name==='content'||ctl.name==='items_line')){
      if(visible(touchAnchor))target=touchAnchor;
      else if(target&&target!==touchAnchor){
        selectingDrag=true;
        try{ctx.grid.settleTouch(target);}finally{selectingDrag=false;}
        touchAnchor=target;touchAnchorChecks++;
        if(touchAnchorChecks<3&&Date.now()-touchBegin<2500){
          touchSample=sampleTouch();touchStable=0;win.clearTimeout(touchFrame);
          touchFrame=win.setTimeout(touchSettledCheck,125);return;
        }
      }
    }
    settlingTouch=false;touchSample=null;touchAnchor=null;touchAnchorChecks=0;
    if(!target&&painted&&rail.contains(painted)&&cardInfo(painted))target=painted;
    if(target&&cardInfo(target)&&rail.contains(target)){
      if(touchInterrupted)painted=null;touchInterrupted=false;pick(target);
    }else touchInterrupted=false;
  }
  function scrollSettled() {
    if(finger){interruptTouch();return;}
    if(!settlingTouch)return;
    win.clearTimeout(touchFrame);touchStable=0;touchSample=sampleTouch();
    touchFrame=win.setTimeout(touchSettledCheck,125);
  }
  function touchEnd(ev){
    if(!rail||!rail.contains(ev.target))return;
    var p=ev.changedTouches&&ev.changedTouches[0];
    var moved=finger&&p&&Math.max(Math.abs(p.clientX-finger[0]),Math.abs(p.clientY-finger[1]))>10;
    var tapTarget=touchFocus;finger=null;touchFocus=null;
    if(moved||touchInterrupted){interruptTouch();settlingTouch=true;touchBegin=Date.now();scrollSettled();}
    else if(tapTarget&&rail.contains(tapTarget)&&cardInfo(tapTarget))pick(tapTarget);
    else if(selected&&selected.committed)scheduleAhead(selected);
  }
  function touchCancelled(e){if(!rail||!rail.contains(e.target))return;var need=touchInterrupted;touchCancel();if(need&&painted&&activePreview()){var el=painted;painted=null;pick(el);}}
  function touchCancel(){finger=null;settlingTouch=false;touchInterrupted=false;touchSample=null;touchStable=0;touchAnchor=null;touchAnchorChecks=0;touchFocus=null;win.clearTimeout(touchFrame);touchFrame=null;}
  function sizeScene() {
    var top=Math.round(host.getBoundingClientRect().top);
    scene.style.top = -top + 'px';scaleInfo(scene.querySelector('.tvd-home-info'));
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
    if(ctx.ratings){ctx.ratings.cancel('home');ctx.ratings.cancel('home-prefetch');}
    cancelFocusCall();guardedSurface=false;
    win.clearTimeout(settle);clearAhead();stopWorking();clearPrepared();
    selected=null;lastPick=0;touchCancel();cancelMouse();clearDragClick();resetIndex();
  }
  function park(){
    if(parked)return true;
    if(!host || !scene || !rail || !host.contains(scene))return false;
    cancelWork();unbindHome();clearHeader();
    parked=true;scene.classList.add('tvd-home-parked');
    return true;
  }
  function resume(){
    if(!parked)return;
    /* The native slide has preserved its own position. Refresh local timecodes
       and preferences (a movie may have played meanwhile), not the document. */
    restoreBorrowed();releaseProgress();historyEpoch++;painted=null;preparedRow=null;
    parked=false;scene.classList.remove('tvd-home-parked');sizeScene();
    bindHome();
  }
  function destroy(preserveHeader) {
    cancelWork();unbindHome();painted=null;parked=false;displayed=null;
    if(host)host.classList.remove('tvd-home-stage');
    if(rail)rail.classList.remove('tvd-home-shelf');
    if(scene && scene.parentNode)scene.parentNode.removeChild(scene);
    releaseProgress();clearWideFallbacks();preparedRow=null;
    scope++;if(preserveHeader===true){memo=Object.create(null);count=0;}else clearHeader();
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
    var grid=ctx.gridSurface&&ctx.gridSurface(activity);
    if(!activity || (!grid&&!feedRoute(activity)) || !root || win.innerWidth<768 || win.innerWidth<=win.innerHeight){if(host||nav)destroy();return;}
    var outer=grid?grid.rail:(root.querySelector('.scroll.scroll--over') || root.querySelector('.scroll:not(.scroll--horizontal)'));
    var match=grid?grid.body.querySelector('.card'):outer && outer.querySelector('.items-line .card,.items-line .card-episode');
    if(!outer||!match) return; // Empty, loading and third-party layouts stay native.
    var returnCard=null,restoreRow=false;
    if(host!==outer.parentNode || rail!==outer){destroy();install(outer.parentNode,outer);restoreRow=true;}
    else if(parked){returnCard=painted && outer.contains(painted) ? painted : null;resume();restoreRow=true;}
    if(reason==='resize'){cancelMouse();sizeScene();if(ctx.homeScales)ctx.homeScales.fitHeader();}
    if(mouseDrag&&mouseDrag.active||finger||settlingTouch)return;
    header(activity);
    if(grid){
      grid.body.classList.add('tvd-home-grid');
      var chosen=grid.component.last;
      if(!chosen||!grid.body.contains(chosen)||!cardInfo(chosen))chosen=grid.body.querySelector('.card.focus')||returnCard||match;
      if((restoreRow||reason==='resize')&&ctx.grid){ctx.grid.align(chosen);if(L.Layer&&L.Layer.visible)L.Layer.visible(outer);}
      if(chosen!==painted)pick(chosen);else nearbyProgress(chosen);
      return;
    }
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
  // A setting is changed while native Settings has the cursor. Realign the
  // same remembered row and card without transferring focus out of Settings.
  ctx.refreshPosterScale=function(){
    if(!rail||!host||parked)return;
    var page=ctx.active(),grid=ctx.gridSurface&&ctx.gridSurface(page),main=page&&page.activity&&page.activity.component;
    if(grid){
      var item=grid.component.last||grid.body.querySelector('.card.focus');
      if(item&&ctx.grid)ctx.grid.align(item);
    }else if(main&&main.items){
      var line=main.items[main.active];
      if(line&&line.html&&rail.contains(line.html)){
        alignNativeRow(line);
        var item=line.last||line.html.querySelector('.card.focus,.card-episode.focus,.card-more.focus');
        if(item&&line.html.contains(item)&&line.scroll&&typeof line.scroll.immediate==='function')line.scroll.immediate(item,true);
        preparedRow=null;
        if(item&&cardInfo(item)){prepareVisible(item,page);nearbyProgress(item);}
      }
    }
    if(L.Layer&&typeof L.Layer.visible==='function')L.Layer.visible(rail);
  };
  return {update:update,destroy:destroy,park:park,posterStyle:posterStyle,mountHeader:header,catalogDock:catalogDock,clearHeader:clearHeader,refreshProgress:function(){historyChanged({target:'timeline'});},refreshMouseDrag:refreshMouseDrag};
}
