/* Only enrich missing IMDb/KP values for the active selection through the
   already installed native CUB catalogue search. No catalogue mutation. */
function createTVOSRatingEnrichment(ctx) {
  var L=ctx.Lampa, win=ctx.win, enabled=false, listening=false, generation=0;
  var pending=[], interest=null, timer=null, memo=Object.create(null), order=[];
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
  // Read-only preparation helpers for an atomic selected-card presentation.
  // "Ready" means no extra search is needed now, not that every score exists.
  function ready(i,native){
    if(!allowed(i)||!i.query)return true;
    native=native||{};
    var r=cache(i), missing=!(value(native.imdb)||r&&r.imdb)||!(value(native.kp)||r&&r.kp);
    return !missing || !!(r&&r.negativeUntil>Date.now());
  }
  function needs(w){
    if(!w||w.defer||ready(w.info,w.native))return false;
    var active=ctx.active&&ctx.active();
    if(active && ((w.owner==='home'||w.owner==='home-prefetch')&&!(active.component==='main'||ctx.isFeed&&ctx.isFeed(active)||typeof tvosFeedPage==='function'&&tvosFeedPage(active))||w.owner==='detail'&&active.component!=='full'))return false;
    return true;
  }
  function clearTimer(){if(timer!==null){win.clearTimeout(timer);timer=null;}}
  function dispatch(w){
    if(!w||interest!==w||!allowed(w.info))return;
    try{w.callback(cache(w.info));}catch(ignore){}
  }
  function canStart(w){
    if(!needs(w))return false;
    // The host's CUB.list provides no per-request abort; never clear its
    // shared network queue. A speculative job (or a previous focus draining
    // after cancellation) may occupy just one secondary slot. One real
    // focus can run beside it; another speculative job waits for both.
    for(var n=0;n<pending.length;n++)if(pending[n].generation===generation&&pending[n].info.key===w.info.key)return false;
    return pending.length < (w.owner==='home-prefetch'?1:2);
  }
  function enqueue(){
    clearTimer();
    if(!canStart(interest))return;
    var w=interest, delay=Math.max(0,w.since+DEBOUNCE-Date.now());
    timer=win.setTimeout(function(){timer=null;if(interest===w&&canStart(w))request(w);},delay);
  }
  function request(w){
    var i=w.info, stamp=generation, job={info:i,generation:stamp,watch:null};
    pending.push(job);
    function done(reply){
      var index=pending.indexOf(job);
      if(index===-1)return;
      pending.splice(index,1);win.clearTimeout(job.watch);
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
    if(owner==='home-prefetch'&&interest&&interest.owner!=='home-prefetch')return cache(i);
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
  return {enable:enable,describe:describe,validReply:validReply,value:value,want:want,cancel:cancel,observe:observe,ready:ready,peek:cache};
}
