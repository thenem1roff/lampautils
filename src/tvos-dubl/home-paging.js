/* Paginate only the active native home/category line. Native Card, focus,
   Scroll, More, filters and account handling remain in their own components. */
function tvosHomePageMedia(c){
  if(!c||typeof c!=='object'||c.known_for_department||c.card)return '';
  var t=c.media_type||c.method||c.type;
  if(t && t!=='movie' && t!=='tv')return '';
  if(!t)t=c.original_name||c.first_air_date||c.number_of_seasons?'tv':c.original_title||c.title||c.release_date?'movie':'';
  if(t!=='movie'&&t!=='tv')return '';
  var id=String(c.id||'');
  if(!/^[1-9]\d{0,11}$/.test(id)||c.tmdb_id!=null&&String(c.tmdb_id)!==id)return '';
  if(c.source&&c.source!=='cub'&&c.source!=='tmdb')return '';
  return t+'/'+id;
}
function tvosHomePageInteger(v){
  var n=Number(v);return n>=1&&n<=100000&&n===Math.floor(n)?n:0;
}
function tvosHomePageCopy(o){
  var copy={};for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))copy[k]=o[k];return copy;
}
function tvosHomePagePlan(row,activity){
  if(!row||!Array.isArray(row.results)||!row.results.length)return null;
  var first=tvosHomePageInteger(row.page),last=tvosHomePageInteger(row.total_pages);
  if(!first||!last||last<=first)return null;
  for(var i=0;i<row.results.length;i++)if(!tvosHomePageMedia(row.results[i]))return null;
  if(row.row_name==='recomend_watch'&&row.params&&row.params.emit&&typeof row.params.emit.onlyMore==='function'){
    var media=activity.component==='main'?'movie':activity.url;
    return media==='movie'||media==='tv'?{local:media,first:first,last:last}:null;
  }
  // Do not infer a provider from a global preference, a row title, or a
  // foreign plugin URL. Permit exactly the media collection routes exposed
  // by native TMDB/CUB feeds and their More callbacks.
  var url=row.url,source=row.source;
  if(typeof url!=='string'||url.length>1024||/[#\r\n]/.test(url)||/(?:\?|&)page=/.test(url))return null;
  if(source==='tmdb'){
    if(!/^(?:(?:movie|tv)\/(?:now_playing|popular|top_rated|upcoming|on_the_air|airing_today)|trending\/(?:movie|tv)\/(?:day|week)|discover\/(?:movie|tv))(?:\?|$)/.test(url))return null;
    last=Math.min(last,500);
  }else if(source==='cub'){
    if(!/^(?:\?(?:cat|sort|genre)=|top\/(?:fire|hundred)\/(?:movie|tv)(?:\?|$)|collections\/[1-9]\d*(?:\?|$))/.test(url))return null;
  }else return null;
  var params={source:source,url:url,genres:(activity.component==='category'?activity.genres:row.genres)||'',keywords:row.keywords||'',companies:row.companies||'',query:row.query||'',filter:row.filter||''};
  return {source:source,params:params,first:first,last:last};
}
function createTVOSHomePaging(ctx){
  var L=ctx.Lampa,win=ctx.win,doc=ctx.doc,enabled=false,epoch=0,serial=0,flights=[];
  var current=null, wake=null, work=null,hiddenMore=[];
  var DEBOUNCE=90,RETRY=2500,WATCHDOG=126000;
  var LINE='__tvdHomePage106', BUDGET='__tvdHomePageBudget106', BUILT='__tvdHomeLimitBuilt106', ORIGINAL='__tvdHomeUntrimmed106';
  var observedCap=0, reloadTimer=null, reloadPage=null, routeWatching=false, toggleWatching=false;
  function selectedCap(){
    var n=ctx.performance&&ctx.performance.rowLimit&&ctx.performance.rowLimit();
    return n===16||n===32||n===48||n===64?n:0;
  }
  function allowedFeed(a){
    var cfg=win.lampa_settings||{},permit=L.Account&&L.Account.Permit;
    if(cfg.demo||cfg.white_use||cfg.read_only||cfg.iptv||cfg.disable_features&&cfg.disable_features.cub||permit&&(permit.child||permit.child_small))return false;
    return !!(a&&(a.source==='cub'||a.source==='tmdb')&&(a.component==='main'||a.component==='category'&&ctx.isFeed&&ctx.isFeed(a)));
  }
  function activity(){
    if(!enabled)return null;
    var a=ctx.active&&ctx.active();
    if(!allowedFeed(a)||!a.activity||!a.activity.component)return null;
    var budget=a.activity.component[BUDGET];
    return budget&&budget.epoch!==epoch?null:a;
  }
  function realMore(row,a){
    if(!tvosHomePagePlan(row,a))return false;
    var params=row.params||{},mask=params.module;
    if(params.emit&&typeof params.emit.onlyMore==='function'&&row.row_name!=='recomend_watch')return false;
    if(mask===undefined)return true; // stock Line default includes More
    try{
      var helper=L.Maker&&L.Maker.module&&L.Maker.module('Line');
      return !!(helper&&helper.has&&helper.has(mask,'More')&&!helper.has(mask,'MoreFirst'));
    }catch(ignore){return false;}
  }
  function limitRows(rows,a){
    if(!Array.isArray(rows)||!allowedFeed(a))return rows;
    var cap=selectedCap(),comp=a.activity&&a.activity.component;
    if(comp&&comp[BUILT]===undefined)comp[BUILT]=cap;
    if(!cap)return rows;
    return rows.map(function(row){
      if(!row||!Array.isArray(row.results)||row.results.length<=cap||!realMore(row,a))return row;
      var copy=tvosHomePageCopy(row);
      // Do not mutate the native provider's array or route metadata. More
      // still opens that same native first page, including omitted titles.
      // No simulated extra page or unreachably truncated finite row.
      try{Object.defineProperty(copy,ORIGINAL,{value:row.results,configurable:true});}catch(ignore){return row;}
      copy.results=row.results.slice(0,cap);
      return copy;
    });
  }
  function lineDebt(a,line){
    // A pre-plugin native continuation can deliver a later over-cap line
    // even when an earlier short line already stamped the selected limit.
    var cap=selectedCap(),comp=a&&a.activity&&a.activity.component,row=line&&line.data;
    if(enabled&&cap&&comp&&row&&Array.isArray(row.results)&&row.results.length>cap&&realMore(row,a)){
      comp[BUILT]=0;return true;
    }
    return false;
  }
  function nativePages(){
    var all=L.Activity&&typeof L.Activity.all==='function'&&L.Activity.all();
    return Array.isArray(all)?all:[ctx.active&&ctx.active()];
  }
  function needsRebuild(a){
    if(!allowedFeed(a)||!a.activity||!a.activity.component)return false;
    var comp=a.activity.component,desired=enabled?selectedCap():0;
    if(comp[BUILT]!==undefined)return comp[BUILT]!==desired;
    // Hot-load can encounter a row whose native first page was already
    // created before the early wrapper. If its More route is valid, rebuild
    // once rather than deleting reachable Card instances under the cursor.
    if(!desired||!Array.isArray(comp.items))return false;
    for(var i=0;i<comp.items.length;i++){
      var row=comp.items[i]&&comp.items[i].data;
      if(row&&row.results&&row.results.length>desired&&realMore(row,a)){comp[BUILT]=0;return true;}
    }
    return false;
  }
  function owed(){
    if(!L.Activity||typeof L.Activity.replace!=='function')return false;
    var pages=nativePages();
    for(var i=0;i<pages.length;i++)if(needsRebuild(pages[i]))return true;
    return false;
  }
  function refreshWatch(){
    var pending=owed(),listener=L.Listener,controller=L.Controller&&L.Controller.listener;
    var routeOn=enabled||pending;
    if(listener&&listener.follow&&listener.remove&&routeWatching!==routeOn){
      listener[routeOn?'follow':'remove']('activity',route);routeWatching=routeOn;
    }
    if(controller&&controller.follow&&controller.remove&&toggleWatching!==pending){
      controller[pending?'follow':'remove']('toggle',maybeRebuild);toggleWatching=pending;
    }
  }
  function rebuildAllowed(a){
    if(!needsRebuild(a)||!doc.body||!doc.body.classList)return false;
    var b=doc.body.classList,ctrl=L.Controller&&L.Controller.enabled&&L.Controller.enabled();
    if(enabled&&(!(win.innerWidth>=768&&win.innerWidth>win.innerHeight)||!b.contains('tvd-theme')))return false;
    if(b.contains('settings--open')||b.contains('selectbox--open')||b.contains('menu--open')||b.contains('player--viewing'))return false;
    if(doc.querySelector&&doc.querySelector('.modal,.player,.search,.youtube-player'))return false;
    return !!(ctrl&&/^(?:head|content|items_line)$/.test(ctrl.name));
  }
  function maybeRebuild(){
    if(!L.Activity||typeof L.Activity.replace!=='function')return false;
    var a=ctx.active&&ctx.active();
    if(reloadTimer!==null&&reloadPage!==a){win.clearTimeout(reloadTimer);reloadTimer=null;reloadPage=null;}
    if(!needsRebuild(a))return false;
    // Cold native rows may arrive only AFTER the initial enable()/route
    // check. Discover the debt now and watch the actual controller exit.
    if(!toggleWatching)refreshWatch();
    if(!rebuildAllowed(a))return false;
    if(reloadTimer!==null)return reloadPage===a;
    // Settings close and source-change rebuilds may both occur synchronously.
    // Revalidate the exact active page on the next task, once; no polling.
    reloadPage=a;
    reloadTimer=win.setTimeout(function(){
      reloadTimer=null;reloadPage=null;
      if(ctx.active()===a&&rebuildAllowed(a)){
        stopTracking();
        // Native replace preserves the prior activity stack and route's own
        // source/filter; the new first page includes the original records.
        try{L.Activity.replace({page:1});}catch(ignore){}
      }
      refreshWatch();
    },0);
    return true;
  }
  function rebuilding(a){
    // History may be the first consumer to notice freshly arrived, untrimmed
    // native rows. Never defer its work merely because a rebuild is eligible;
    // ensure the exact active route has actually scheduled it.
    return a===ctx.active()&&maybeRebuild();
  }
  function preferenceChanged(){
    var next=selectedCap();
    if(next===observedCap)return;
    observedCap=next;
    var pages=nativePages();
    for(var i=0;i<pages.length;i++){
      var c=pages[i]&&pages[i].activity&&pages[i].activity.component,rows=c&&c.items;
      if(!Array.isArray(rows))continue;
      if(c[BUILT]===undefined&&rows.some(function(line){return !!(line&&line[LINE]);}))c[BUILT]=0;
      for(var j=0;j<rows.length;j++)if(rows[j][LINE])clearBuffer(rows[j][LINE]);
    }
    clearMore();epoch++;stopTracking();refreshWatch();maybeRebuild();
  }
  function owner(){
    var c=L.Controller&&L.Controller.enabled&&L.Controller.enabled();
    return c&&c.controller&&c.controller.link;
  }
  function rendered(line){
    if(!line.items||!Array.isArray(line.items)||!line.data||!Array.isArray(line.data.results))return -1;
    var n=line.items.length;
    if(line.more){if(line.items[n-1]!==line.more)return -1;n--;}
    return n;
  }
  function under(el,cls){
    while(el){if(el.classList&&el.classList.contains(cls))return el;el=el.parentNode;}
    return null;
  }
  function isVisible(a,line){
    if(activity()!==a||!line||!line.html||!doc.body.contains(line.html))return false;
    var shelf=under(line.html,'tvd-home-shelf');if(!shelf)return false;
    var list=a.activity.component.items;
    if(!Array.isArray(list)||list.indexOf(line)<0)return false;
    var ctrl=L.Controller&&L.Controller.enabled&&L.Controller.enabled();
    if(ctrl&&ctrl.name!=='items_line'&&ctrl.name!=='content')return false;
    var link=owner();
    if(link&&link!==a.activity.component&&list.indexOf(link)>=0&&link!==line)return false;
    var r=line.html.getBoundingClientRect(),s=shelf.getBoundingClientRect();
    return r.height>0&&s.height>0&&Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>=Math.min(s.height,r.height)*.68;
  }
  function chosen(a,target){
    var main=a&&a.activity.component,items=main&&main.items;
    if(!Array.isArray(items))return null;
    var row=target&&under(target,'items-line');
    if(row){for(var i=0;i<items.length;i++)if(items[i].html===row)return items[i];return null;}
    var o=owner();return o&&items.indexOf(o)>=0?o:items[main.active];
  }
  function physicalTV(){
    try{return !!(L.Platform&&typeof L.Platform.tv==='function'&&L.Platform.tv());}catch(ignore){return false;}
  }
  function weak(tv){
    var nav=win.navigator||{},mem=Number(nav.deviceMemory),cores=Number(nav.hardwareConcurrency);
    return mem>0&&mem<=2||cores>0&&cores<=4||tv&&!(mem>0||cores>0);
  }
  function transformTouch(line){
    if(!line.tv)return false;
    var nav=win.navigator||{},points=nav.maxTouchPoints,old=nav.msMaxTouchPoints;
    if(Number(points)>0&&Number(points)!==256||Number(old)>0&&Number(old)!==256)return true;
    return points==null&&old==null&&'ontouchstart' in win;
  }
  function limits(line){
    // line.tv chooses the native transform Scroll even on Electron/PC.
    // Keyboard and LMB use update()/shift(), which honor real content size;
    // only its actual touchscreen path has a 30000px travel ceiling.
    // Keep explicit Weak limits and safeguards for constrained clients.
    var tv=physicalTV(),limited=weak(tv),choice=selectedCap(),per=choice|| (limited?(tv?64:100):(tv?240:320)),all=choice?Math.max(choice*2,64):(limited?120:640);
    if(transformTouch(line)&&line.items&&line.items[0]&&line.items[0].html){
      var e=line.items[0].html,r=e.getBoundingClientRect(),next=line.items[1]&&line.items[1].html;
      var stride=next?Math.abs(next.getBoundingClientRect().left-r.left):r.width*1.1;
      if(stride>=60)per=Math.min(per,Math.max(30,Math.floor(28000/stride)));
    }
    return {row:per,all:all};
  }
  function syncMore(a,line,s){
    var el=line.more&&line.more.html;
    if(!el||a.component!=='main')return;
    var canLoad=s.plan.local?L.Recomends&&typeof L.Recomends.get==='function':L.Api&&typeof L.Api.list==='function';
    var hide=!!canLoad&&!s.stop&&capacity(line,s)>0;
    // Let a native More that already owns focus hand off to the first
    // appended card before removing it from the visible row.
    if(hide&&line.last===el&&el.classList.contains('focus'))return;
    el.classList.toggle('tvd-home-more-paging',hide);
    var i=hiddenMore.indexOf(el);
    if(hide&&i<0)hiddenMore.push(el);
    else if(!hide&&i>=0)hiddenMore.splice(i,1);
  }
  function clearMore(line){
    var el=line&&line.more&&line.more.html;
    if(line&&!el)return;
    for(var i=hiddenMore.length-1;i>=0;i--){
      if(el&&hiddenMore[i]!==el)continue;
      hiddenMore[i].classList.remove('tvd-home-more-paging');
      hiddenMore.splice(i,1);
    }
  }
  function state(a,line){
    if(lineDebt(a,line)||needsRebuild(a)){maybeRebuild();return null;}
    var previous=line[LINE];
    if(previous)return previous.epoch===epoch&&!previous.destroyed?previous:null;
    var plan=tvosHomePagePlan(line.data,a);
    if(!plan||!realMore(line.data,a)||rendered(line)<0||typeof line.emit!=='function'||!line.scroll||typeof line.scroll.body!=='function'||typeof line.scroll.vieport!=='function')return null;
    if(a.activity.component[BUILT]===undefined)a.activity.component[BUILT]=selectedCap();
    var b=a.activity.component[BUDGET]||{used:0,waiting:0,epoch:epoch};
    a.activity.component[BUDGET]=b;
    var limitsFor=limits(line);
    if(a.component==='main'&&!selectedCap()&&!weak(physicalTV())){
      if(!transformTouch(line))limitsFor.row=Infinity;
      limitsFor.all=Infinity;
    }
    var s={epoch:epoch,serial:++serial,plan:plan,page:plan.first,last:plan.last,seen:Object.create(null),queue:[],extra:0,budget:b,max:limitsFor.row,all:limitsFor.all,retryAt:0,stop:false,copy:false};
    for(var i=0;i<line.data.results.length;i++)s.seen[tvosHomePageMedia(line.data.results[i])]=true;
    line[LINE]=s;return s;
  }
  function capacity(line,s){return Math.max(0,Math.min(s.max-line.data.results.length,s.all-s.budget.used));}
  function reserveCapacity(line,s){return Math.max(0,Math.min(capacity(line,s)-s.queue.length,s.all-s.budget.used-s.budget.waiting));}
  function clearBuffer(s){s.budget.waiting=Math.max(0,s.budget.waiting-s.queue.length);s.queue.length=0;}
  function near(line,threshold){
    var n=rendered(line);if(n<1)return false;
    var v=line.scroll.vieport(),body=line.scroll.body(true),last=line.items[n-1]&&line.items[n-1].html;
    if(!body||!last||!v||!v.content)return false;
    var w=last.getBoundingClientRect().width||0,extent=Math.max(v.body||0,body.scrollWidth||0);
    var physical=extent-Math.abs(v.position||0)-v.content<=Math.max(v.content*.50,w*threshold);
    // For mouse/touch the physical visible edge is the authoritative one.
    // A native TV controller can focus a not-yet-scrolled next tile while
    // its transform is animating; the real ordinal is a useful second cue.
    var selected=L.Controller&&L.Controller.own&&L.Controller.own(line)&&line.last&&line.last.classList.contains('focus');
    return physical||selected&&line.active>=n-threshold;
  }
  function clearWake(){if(wake!==null){win.clearTimeout(wake);wake=null;}}
  function cancelFrame(){if(work!==null){(win.cancelAnimationFrame||win.clearTimeout).call(win,work);work=null;}}
  function stopTracking(){
    clearWake();cancelFrame();
    if(current&&current.line.scroll.onScroll===current.scrollWrap)current.line.scroll.onScroll=current.nativeScroll;
    current=null;
  }
  function frame(fn){return (win.requestAnimationFrame||function(f){return win.setTimeout(f,16);}).call(win,fn);}
  function schedule(line,a){
    if(!line||!a||!isVisible(a,line))return;
    var paging=state(a,line);
    if(paging)syncMore(a,line,paging);
    if(!current||current.line!==line||current.a!==a){
      stopTracking();
      var old=line.scroll&&line.scroll.onScroll;
      if(typeof old!=='function')return;
      var entry={a:a,line:line,nativeScroll:old,busy:false};
      entry.scrollWrap=function(){var r=old.apply(this,arguments);if(current===entry&&!entry.busy)schedule(line,a);return r;};
      line.scroll.onScroll=entry.scrollWrap;current=entry;
    }
    if(current.busy||wake!==null||work!==null)return;
    var capture=current;
    wake=win.setTimeout(function(){wake=null;if(current===capture&&isVisible(a,line))advance(capture);},DEBOUNCE);
  }
  function normalize(card){
    // The host creates/owns all actual Card components. Use the same poster
    // normalization as the duplicate's initial native wide rows.
    var s=card.params&&card.params.style,c=tvosHomePageCopy(card);
    if(card.params){c.params=tvosHomePageCopy(card.params);if(s)c.params.style=tvosHomePageCopy(s);}
    if(s&&s.name==='wide'){
      c.params.style.name='default';
      if(!c.poster_path&&!c.poster&&!c.img&&c.cover)c.poster=c.cover;
    }
    return c;
  }
  function append(entry,s){
    var line=entry.line,a=entry.a;
    if(current!==entry||!isVisible(a,line))return;
    var n=rendered(line);if(n<0)return;
    // Never append a provider page past unmaterialized native cards.
    var body=line.scroll.body(true),more=line.more,moreEl=more&&more.html,
        focusedMore=!!(moreEl&&line.last===moreEl&&moreEl.classList.contains('focus')&&L.Controller&&L.Controller.own&&L.Controller.own(line));
    var newFirst=null,done=0,oldLen=line.data.results.length;
    entry.busy=true;
    try{
      while(done<3){
        n=rendered(line);if(n<0)break;
        var added=n>=line.data.results.length;
        if(added&&(!s.queue.length||!capacity(line,s)))break;
        var data=added?normalize(s.queue.shift()):line.data.results[n];
        if(added)s.budget.waiting=Math.max(0,s.budget.waiting-1);
        if(added){
          if(!s.copy){var clone=tvosHomePageCopy(line.data);clone.results=line.data.results.slice();line.data=clone;s.copy=true;}
          line.data.results.push(data);
        }
        // Native append inserts the card after any existing More; move the
        // new native instance before More, not the previously focused film.
        var before=line.items.length;
        line.emit('createAndAppend',data);
        if(line.items.length!==before+1){
          if(added)line.data.results.pop();
          s.stop=true;clearBuffer(s);break;
        }
        var card=line.items[line.items.length-1],el=card&&card.html;
        if(more&&card!==more&&moreEl&&el&&moreEl.parentNode===body&&el.parentNode===body){
          body.insertBefore(el,moreEl);
          line.items.pop();line.items.splice(line.items.length-1,0,card);
        }
        if(!newFirst)newFirst=el;
        if(added){s.extra++;s.budget.used++;}
        done++;
      }
      if(done&&L.Layer&&typeof L.Layer.visible==='function')L.Layer.visible(line.scroll.render(true));
      // If the user already reached the native More card, its old
      // physical slot is now the next film. Move focus only in this case.
      if(more&&line.last===moreEl)line.active=line.items.indexOf(more);
      if(focusedMore&&newFirst&&line.last===moreEl&&isVisible(a,line)&&L.Controller.own(line)){
        if(typeof L.Controller.collectionFocus==='function')L.Controller.collectionFocus(newFirst,line.scroll.render(true));
      }
    }finally{entry.busy=false;}
    if(!done&&s.queue.length&&line.data.results.length!==oldLen){s.stop=true;clearBuffer(s);}
    syncMore(a,line,s);
    return done;
  }
  function materialize(entry,s){
    if(work!==null||current!==entry||!isVisible(entry.a,entry.line))return;
    work=frame(function(){
      work=null;if(current!==entry||!isVisible(entry.a,entry.line))return;
      var count=append(entry,s);
      // Keep only the next visible buffer materialized. Rest of the page
      // stays as lightweight records until the user nears the edge again.
      // No new request is launched by this page completion, nor by an
      // offscreen row returning a response.
      if(count&&s.queue.length&&capacity(entry.line,s)&&near(entry.line,4))materialize(entry,s);
    });
  }
  function queueResults(line,s,rows){
    var cap=reserveCapacity(line,s),added=0;
    for(var i=0;i<rows.length&&added<cap;i++){
      var k=tvosHomePageMedia(rows[i]);if(!k||s.seen[k])continue;
      s.seen[k]=true;s.queue.push(rows[i]);s.budget.waiting++;added++;
    }
  }
  function local(entry,s){
    if(!L.Recomends||typeof L.Recomends.get!=='function'){s.stop=true;return;}
    try{
      // First native row is a shuffled sample, not the first twenty in the
      // deterministic recommendation page API. Walk its existing result list
      // and take only unseen titles, otherwise known cards would duplicate.
      var rows=L.Recomends.get(s.plan.local),own=[],seen=Object.create(null);
      if(!Array.isArray(rows)){s.stop=true;return;}
      for(var i=0;i<rows.length&&own.length<20;i++){var k=tvosHomePageMedia(rows[i]);if(k&&!s.seen[k]&&!seen[k]&&k.indexOf(s.plan.local+'/')===0){seen[k]=true;own.push(rows[i]);}}
      queueResults(entry.line,s,own);
      if(!own.length)s.stop=true;
      else materialize(entry,s);
    }catch(ignore){s.retryAt=Date.now()+RETRY;}
  }
  function request(entry,s){
    if(flights.length>=2||!L.Api||typeof L.Api.list!=='function')return;
    // A previous active row may still drain. Native Api.list has no safe
    // individual abort and its shared clear would disrupt the host. A new
    // actual row receives one foreground slot; no speculation or same-row
    // overlapping pages. Matching line remains coalesced even on return.
    for(var i=0;i<flights.length;i++)if(flights[i].serial===s.serial)return;
    var params=tvosHomePageCopy(s.plan.params),want=s.page+1;
    params.page=want;
    launch({serial:s.serial,watch:null,stamp:epoch},params,want);
  }
  function launch(token,params,want){
    // A draining native callback retains just its numeric row identity and
    // request parameters. It never keeps an archived Activity/DOM/Card tree
    // alive while the service retries its mirrors.
    flights.push(token);
    function done(reply){
      var at=flights.indexOf(token);if(at<0)return;
      flights.splice(at,1);win.clearTimeout(token.watch);
      var a=activity(),line=null,s=null;
      if(a&&epoch===token.stamp){
        var items=a.activity.component.items;
        if(Array.isArray(items))for(var i=0;i<items.length;i++){
          var st=items[i][LINE];
          if(st&&st.serial===token.serial&&!st.destroyed){line=items[i];s=st;break;}
        }
      }
      if(s){
        var actual=tvosHomePageInteger(reply&&reply.page),total=tvosHomePageInteger(reply&&reply.total_pages);
        if(!reply||reply.status_code||reply.source&&reply.source!==s.plan.source||!Array.isArray(reply.results)||!actual||actual<want||actual>params.page||!total||actual>total){
          s.retryAt=Date.now()+RETRY;
        }else{
          s.page=actual;s.last=Math.min(total,s.plan.source==='tmdb'?500:100000);
          queueResults(line,s,reply.results);
          if(!s.queue.length)s.retryAt=Date.now()+RETRY;
          if(current&&current.line===line&&isVisible(a,line)&&s.queue.length)materialize(current,s);
        }
      }
      // A different row may have reached its edge while this was pending.
      // Reconsider just that row, never cascade through the completed row.
      if(current&&current.a===activity()&&(!current.line[LINE]||current.line[LINE].serial!==token.serial))schedule(current.line,current.a);
    }
    token.watch=win.setTimeout(function(){done(null);},WATCHDOG);
    try{L.Api.list(params,done,function(){done(null);});}catch(ignore){done(null);}
  }
  function advance(entry){
    var a=entry.a,line=entry.line,s=state(a,line);
    if(!s)return;
    syncMore(a,line,s);
    if(!near(line,a.component==='main'?12:4))return;
    var n=rendered(line);
    if(n>=0&&n<line.data.results.length){materialize(entry,s);return;}
    if(s.queue.length){materialize(entry,s);return;}
    if(s.stop||!reserveCapacity(line,s)||s.retryAt>Date.now())return;
    if(s.plan.local){local(entry,s);return;}
    if(s.page<s.last)request(entry,s);
  }
  function rightBoundary(){
    var a=activity(),line=a&&chosen(a,null),s=line&&line[LINE];
    if(!line||!s||s.epoch!==epoch||s.destroyed||!isVisible(a,line)||!L.Controller||!L.Controller.own||!L.Controller.own(line))return;
    var n=rendered(line);
    if(n<1||line.active<n-1&&(!line.more||line.last!==line.more.html))return;
    // Native right at the final More sentinel has no hover:focus or scroll.
    // A genuine new Right may retry after cooldown, without moving or
    // cancelling native focus. While a request drains, do not arm timers.
    if(s.retryAt>Date.now()||!near(line,4))return;
    if(n>=line.data.results.length&&!s.queue.length){
      if(s.stop||!reserveCapacity(line,s)||!s.plan.local&&s.page>=s.last)return;
      for(var i=0;i<flights.length;i++)if(flights[i].serial===s.serial)return;
    }
    schedule(line,a);
  }
  function rawRight(e){
    if(!e||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    var key=e.key,code=e.keyCode||e.which;
    if(key==='ArrowRight'||key==='Right'||code===39||code===5)rightBoundary();
  }
  function input(e){
    var a=activity(),line=a&&chosen(a,e&&e.target);
    if(!line&&a&&e&&e.type==='mouseup')line=chosen(a,null);
    // Native Line's wheel may also have no scroll event at More.
    if(e&&(e.type==='wheel'||e.type==='mousewheel')&&!(e.deltaX>0||e.deltaY>0||e.wheelDelta<0))return;
    if(line)schedule(line,a);
    if(enabled||toggleWatching)maybeRebuild();
  }
  function event(e){
    if(!e)return;
    if(e.type==='destroy'){
      clearMore(e.line);
      var s=e.line&&e.line[LINE];if(s){s.destroyed=true;clearBuffer(s);s.budget.used=Math.max(0,s.budget.used-s.extra);s.extra=0;}
      if(current&&current.line===e.line)stopTracking();
      return;
    }
    if(e.type!=='toggle'&&e.type!=='visible')return;
    var a=activity(),comp=a&&a.activity.component;
    if(comp&&Array.isArray(comp.items)&&comp.items.indexOf(e.line)>=0&&lineDebt(a,e.line)){maybeRebuild();return;}
    if(a&&e.line===chosen(a,null)){if(!maybeRebuild())schedule(e.line,a);}
  }
  function route(){
    var a=activity();
    if(!a||current&&current.a!==a)stopTracking();
    if(toggleWatching)refreshWatch();
    if(enabled||toggleWatching)maybeRebuild();
  }
  function scope(e){
    var keys=ctx.performance&&ctx.performance.keys;
    if(e&&keys&&(e.name===keys.profile||e.name===keys.cap)){preferenceChanged();return;}
    if(!e||!e.name||/^(account(?:$|_(?:user|profile|token|permit|subscription)$)|source$|language$|tmdb_lang$|adult_content_view$|parental_control|lgbt_content_block$)/.test(e.name)){
      var a=activity(),rows=a&&a.activity.component.items;
      if(Array.isArray(rows))for(var i=0;i<rows.length;i++)if(rows[i][LINE])clearBuffer(rows[i][LINE]);
      clearMore();epoch++;stopTracking();
    }
  }
  var events=['hover:focus','hover:touch','scroll','touchend','mouseup','wheel','mousewheel'];
  function enable(on){
    if(enabled===!!on)return;
    enabled=!!on;observedCap=selectedCap();if(!enabled){clearMore();epoch++;stopTracking();}
    var listener=L.Listener,storage=L.Storage&&L.Storage.listener,keypad=L.Keypad&&L.Keypad.listener;
    // Use the host's throttled right notification (also Samsung remote
    // keycode 5); only fall back to raw DOM keyboard event on older hosts.
    if(keypad&&keypad.follow&&keypad.remove)keypad[enabled?'follow':'remove']('right',rightBoundary);
    else doc[enabled?'addEventListener':'removeEventListener']('keydown',rawRight,true);
    if(listener&&listener.follow&&listener.remove){
      listener[enabled?'follow':'remove']('line',event);
    }
    if(storage&&storage.follow&&storage.remove)storage[enabled?'follow':'remove']('change',scope);
    for(var i=0;i<events.length;i++)doc[enabled?'addEventListener':'removeEventListener'](events[i],input,true);
    refreshWatch();maybeRebuild();
    if(enabled){var a=activity();if(a&&!needsRebuild(a))schedule(chosen(a,null),a);}
  }
  function dispose(){
    if(reloadTimer!==null){win.clearTimeout(reloadTimer);reloadTimer=null;}
    enable(false);
    if(reloadTimer!==null){win.clearTimeout(reloadTimer);reloadTimer=null;}
    var listener=L.Listener,controller=L.Controller&&L.Controller.listener;
    if(routeWatching&&listener&&listener.remove)listener.remove('activity',route);
    if(toggleWatching&&controller&&controller.remove)controller.remove('toggle',maybeRebuild);
    routeWatching=toggleWatching=false;
  }
  return {enable:enable,dispose:dispose,limitRows:limitRows,rebuilding:rebuilding};
}
