/* Explicitly supported native catalog routes. The main and category movie/TV
   feeds share a single-row presentation; heterogeneous native folders,
   schedules, grids and social lists keep their native layout and actions. */
/* Pure native media grids share the same Hero and finite vertical rows.
   No card reparenting, fake dataset, parser changes or paging replacement. */
function tvosGridCandidate(page){
  if(!page)return false;
  if(page.component==='category_full')return /^(?:cub|tmdb)$/.test(page.source||'') && !/^search\/person(?:$|[?])/i.test(page.url||'');
  return /^(?:favorite|watch_history|relise|releases|subscribes|recomend|collection|collections)$/.test(page.component||'');
}
function tvosGridMovie(card,node){
  if(!card||!node||!node.classList||!node.classList.contains('card')||!node.querySelector('.card__view')||
     card.gender||card.known_for_department||card.blocked||card.results||!/^\d+$/.test(String(card.tmdb_id||card.id||'')))return false;
  var type=card.media_type||card.method||card.type;
  if(type&&type!=='movie'&&type!=='tv'&&type!=='anime')return false;
  return !!((card.title||card.original_title||card.name||card.original_name)&&
    (type==='movie'||type==='tv'||type==='anime'||card.release_date||card.first_air_date||card.original_name||card.original_title||card.number_of_seasons||card.backdrop_path||(card.title&&card.poster_path)));
}
function tvosGridSurface(page,knownPrefix){
  if(!tvosGridCandidate(page))return null;
  var c=page.activity&&page.activity.component;
  if(!c||!c.params||!c.params.items||c.params.items.mapping!=='grid'||!c.body||!c.body.classList.contains('mapping--grid')||
     !c.html||!c.scroll||typeof c.scroll.render!=='function'||!Array.isArray(c.items)||!c.items.length)return null;
  // Validate actual native instances, including those parked by the native
  // 60-item page cache. Folder/person/foreign controls must never disappear.
  for(var i=knownPrefix||0;i<c.items.length;i++){var item=c.items[i];if(!item||!tvosGridMovie(item.data,item.html))return null;}
  for(var j=0;j<c.body.children.length;j++){
    var el=c.body.children[j];if(el.style.display==='none'&&!el.classList.contains('selector'))continue;
    if(!tvosGridMovie(el.card_data,el))return null;
  }
  var rail=c.scroll.render(true);
  if(!rail||!rail.contains(c.body)||c.html.querySelector('.explorer'))return null;
  return {component:c,body:c.body,rail:rail};
}
function createTVOSGrid(ctx,changed){
  var c=null,page=null,body=null,observer=null,oldEmit=null,wrapper=null,waitUntil=0;
  var scroll=null,rail=null,params=null,wasHorizontal=false,hasHorizontal=false,oldWheel=null,wheel=null,oldUpdate=null,move=null,oldViewport=null,viewport=null,capTouch=null,tvTouch=null;
  var checkedPage=null,checkedCount=-1,checkedSurface=null,anchors=typeof WeakMap==='function'?new WeakMap():null;
  function surface(owner,force){
    var target=owner&&owner.activity&&owner.activity.component,count=target&&target.items&&target.items.length;
    if(!force&&owner===checkedPage&&count===checkedCount)return checkedSurface;
    // The stock grid only appends instances to items; on page cache recycling
    // validate live DOM and new instances, not thousands of old film records.
    var from=checkedSurface&&owner===checkedPage&&checkedSurface.component===target&&count>=checkedCount?checkedCount:0;
    checkedPage=owner;checkedCount=count;checkedSurface=tvosGridSurface(owner,from);
    if(checkedSurface&&(!checkedSurface.component.scroll.params||!checkedSurface.component.scroll.immediate||
       !checkedSurface.component.scroll.shift||!checkedSurface.component.scroll.position))checkedSurface=null;
    return checkedSurface;
  }
  function offset(el){
    if(!el||!body||!body.contains(el)||!rail)return null;
    return el.getBoundingClientRect().left-rail.getBoundingClientRect().left;
  }
  function align(el){
    if(!c||!el||!body.contains(el))return;
    if(!rail.getClientRects().length)return;
    scroll.immediate(el,true);
    var old=anchors&&anchors.get(c);
    if(old&&old.el===el&&old.x>-el.getBoundingClientRect().width&&old.x<rail.clientWidth){
      var x=offset(el);
      if(x!==null&&Math.abs(x-old.x)>1)scroll.shift(x-old.x);
    }
  }
  // Stock TV Scroll.movestart/moveend keep their native lifecycle. Its
  // horizontal move clamps to a hard-coded 30,000 CSS pixels, independent
  // of actual scrollWidth. Only on a longer native track delegate this
  // same per-finger delta to stock Scroll.shift, which clamps to real width.
  function capStart(e){
    capTouch=tvTouch=null;if(!c||!c.screen||!scroll||!rail||!e.touches||e.touches.length!==1)return;
    var t=e.touches[0];tvTouch={id:t.identifier,x:t.clientX,moved:false};
    var track=scroll.body&&scroll.body(true);if(!track||track.scrollWidth<=30000)return;
    capTouch={id:t.identifier,x:t.clientX,cancelled:false};
  }
  function capMove(e){
    if(tvTouch&&e.touches&&e.touches.length===1&&e.touches[0].identifier===tvTouch.id&&
       Math.abs(e.touches[0].clientX-tvTouch.x)>10)tvTouch.moved=true;
    if(!capTouch||!scroll)return;
    // Do not let the subsequent native move reuse its now stale start
    // coordinate, even if a second finger joins mid-gesture.
    e.stopImmediatePropagation();
    if(!e.touches||e.touches.length!==1||e.touches[0].identifier!==capTouch.id){capTouch.cancelled=true;return;}
    if(capTouch.cancelled)return;
    var x=e.touches[0].clientX,delta=capTouch.x-x;
    capTouch.x=x;if(e.cancelable)e.preventDefault();
    if(isFinite(delta)&&delta!==0)scroll.shift(delta);
  }
  function capEnd(e){
    if(tvTouch&&tvTouch.moved&&e&&e.type==='touchend'&&(!e.touches||!e.touches.length)&&c&&body&&rail&&ctx.active()===page){
      // TV has no post-release native momentum. The regular touchend calls
      // PageView immediately, while Home waits for stable gesture geometry.
      // Set the native Items.last/active pair exactly as its own hover:touch
      // handler would, without dispatching events, selecting a cursor or
      // painting intermediate metadata during successive fast gestures.
      var view=rail.getBoundingClientRect(),target=null;
      for(var i=0;i<body.children.length;i++){
        var el=body.children[i];if(!el.card_data)continue;
        var r=el.getBoundingClientRect();
        if(r.width>0&&Math.min(view.right,r.right)-Math.max(view.left,r.left)>=r.width*.55){target=el;break;}
      }
      if(target)for(var j=0;j<c.items.length;j++)if(c.items[j].html===target){c.last=target;c.active=j;break;}
    }
    capTouch=tvTouch=null;
  }
  function clear(){
    if(observer)observer.disconnect();observer=null;
    if(c&&c.emit===wrapper)c.emit=oldEmit;
    if(c&&scroll&&params){
      var selected=c.last, x=offset(selected);
      if(anchors&&x!==null)anchors.set(c,{el:selected,x:x});
      if(body)body.classList.remove('tvd-home-grid');
      if(rail){rail.classList.remove('tvd-grid-scroll');if(!hasHorizontal)rail.classList.remove('scroll--horizontal');}
      if(params.horizontal===true)params.horizontal=wasHorizontal;
      if(scroll.onWheel===wheel)scroll.onWheel=oldWheel;
      if(scroll.update===move)scroll.update=oldUpdate;
      if(scroll.vieport===viewport)scroll.vieport=oldViewport;
      if(rail){rail.removeEventListener('touchstart',capStart,true);rail.removeEventListener('touchmove',capMove,true);
        rail.removeEventListener('touchend',capEnd,true);rail.removeEventListener('touchcancel',capEnd,true);}
      capTouch=tvTouch=null;
      if(scroll.reset)scroll.reset();
      if(selected&&body&&body.contains(selected)&&scroll.immediate)scroll.immediate(selected,false);
    }
    c=page=body=oldEmit=wrapper=scroll=rail=params=oldWheel=wheel=oldUpdate=move=oldViewport=viewport=null;waitUntil=0;
    checkedPage=null;checkedCount=-1;checkedSurface=null;
  }
  function watch(owner,pane){
    if(c===pane.component&&page===owner)return;
    clear();c=pane.component;page=owner;body=pane.body;scroll=c.scroll;rail=pane.rail;
    checkedPage=owner;checkedCount=c.items.length;checkedSurface=pane;
    // Scroll.params returns the exact object native methods close over.
    // Axis-switch that single instance, never replace/recreate card nodes.
    params=scroll.params();wasHorizontal=params.horizontal;hasHorizontal=rail.classList.contains('scroll--horizontal');
    params.horizontal=true;rail.classList.add('scroll--horizontal');rail.classList.add('tvd-grid-scroll');body.classList.add('tvd-home-grid');
    if(scroll.reset)scroll.reset();
    oldWheel=scroll.onWheel;
    wheel=function(step){
      var C=ctx.Lampa.Controller;
      if(ctx.active()!==owner)return;
      if(C.own&&!C.own(c)&&c.start)c.start();
      var st=C.enabled(),controller=st&&st.controller,dir=step>0?'right':'left';
      if(controller&&controller.link===c&&typeof controller[dir]==='function')controller[dir]();
      else if(typeof oldWheel==='function')oldWheel.apply(this,arguments);
    };
    scroll.onWheel=wheel;
    oldUpdate=scroll.update;
    move=function(el,center){
      var node=el&&(el.nodeType?el:el[0]);
      // Same native centering as a catalogue row. At either bound native
      // clamping leaves edge gutters intact so zoom does not crop the poster.
      if(node&&body.contains(node)&&node.classList.contains('card'))center=true;
      return oldUpdate.call(this,el,center);
    };
    if(typeof oldUpdate==='function')scroll.update=move;
    // Stock TV vieport() reports offsetWidth (its vertical-grid assumption).
    // For a nowrap media row this is just the viewport, while scrollWidth
    // is the actual native track. Correct only this instance's dimensions so
    // stock Next does not prefetch every page on every ordinary swipe.
    oldViewport=scroll.vieport;
    if(c.screen&&typeof oldViewport==='function'&&typeof scroll.body==='function'){
      viewport=function(){
        var v=oldViewport.apply(this,arguments),track=scroll.body(true);
        if(track&&v)v.body=Math.max(v.body,track.scrollWidth);
        return v;
      };scroll.vieport=viewport;
      rail.addEventListener('touchstart',capStart,true);rail.addEventListener('touchmove',capMove,true);
      rail.addEventListener('touchend',capEnd,true);rail.addEventListener('touchcancel',capEnd,true);
    }
    if(ctx.win.MutationObserver){
      observer=new ctx.win.MutationObserver(function(){
        if(ctx.active()===owner&&!surface(owner,true))changed(owner);
      });
      observer.observe(body,{childList:true});
    }
    if(typeof c.emit!=='function')return;
    oldEmit=c.emit;
    var native=oldEmit,target=c,info=owner;
    wrapper=function(name,yes,no){
      if(name==='loadNext'){
        if(ctx.active()!==info||Date.now()<waitUntil)return;
        if(target.loaded&&target.loaded.length){native.call(this,'scroll');return;}
      }
      // Right at the loaded edge asks for data; native pager's explicit
      // click passes an event and still opens the native page selector.
      if(name==='right'&&arguments.length===1&&ctx.active()===info&&
         (target.next_wait||target.loaded&&target.loaded.length||Number(info.page)<Number(target.total_pages))){
        if(target.loaded&&target.loaded.length)native.call(this,'scroll');
        else if(!target.next_wait)target.emit('loadNext');
        return;
      }
      if(name==='append'&&target===c){
        var ret=native.apply(this,arguments),bucket=target.pages&&target.pages[Math.ceil(target.added/60)],
          node=yes&&yes.html;
        // A slow response can append into a previously recycled native
        // bucket. Its placeholder already exists; keep the new node there
        // (detached) until stock PageView restores that bucket in order.
        if(bucket&&bucket.removed&&bucket.placeholder&&bucket.items.indexOf(yes)>=0&&node&&
           node.parentNode&&node.parentNode.nodeType===11)node.parentNode.removeChild(node);
        return ret;
      }
      if(name==='pageView'&&target===c){
        // A provider may finish during a swipe. Recycle after the native
        // touchend (see capEnd), never detach the finger's active track.
        if(tvTouch)return;
        var selected=target.last, before=offset(selected);
        var ret=native.apply(this,arguments),after=offset(selected);
        // Native caches three 60-item pages and compensates Y on recycle.
        // On this active horizontal shelf compensate X instead, once.
        if(before!==null&&after!==null&&Math.abs(after-before)>1){
          if(target.screen)scroll.shift(after-before);else rail.scrollLeft+=after-before;
        }
        return ret;
      }
      // Native Next advances page before requesting it. On failure roll back
      // just that page, then retry with a new gesture no sooner than 1.5 s.
      if(name==='next'&&typeof yes==='function'&&typeof no==='function'){
        var requested=Number(info.page),args=Array.prototype.slice.call(arguments),done=false;
        args[1]=function(result){
          if(done)return;done=true;return yes.apply(this,arguments);
        };
        args[2]=function(){
          if(done)return;done=true;
          if(Number(info.page)===requested&&requested>1&&!target.destroyed)info.page=requested-1;
          if(c===target)waitUntil=Date.now()+1500;
          return no.apply(this,arguments);
        };
        return native.apply(this,args);
      }
      return native.apply(this,arguments);
    };
    c.emit=wrapper;
  }
  function prefetch(el){
    if(!c||ctx.active()!==page||!el||!body.contains(el)||Date.now()<waitUntil||c.next_wait||c.loaded&&c.loaded.length||!c.scroll||
       !c.scroll.onEnd||Number(page.page)>=Number(c.total_pages)||Number(page.page)<1)return;
    // Existing native Next splits responses into small batches and keeps one
    // request outstanding. Begin before the user reaches the visible edge.
    if(c.scroll.isEnd&&c.scroll.isEnd(3))c.emit('loadNext');
  }
  function settleTouch(el){
    if(c&&ctx.active()===page&&el&&body.contains(el)&&ctx.Lampa.Utils&&ctx.Lampa.Utils.trigger){
      // A settled horizontal swipe selects the first visible poster using
      // the stock touch event (updates native last/active, never clicks).
      ctx.Lampa.Utils.trigger(el,'hover:touch');
      // Native touchend runs before Home's settled-card callback. Recycle
      // now for its actual selected id, with the same X compensation and
      // original collection; never recenter/re-focus it during the swipe.
      if(typeof c.emit==='function'){c.emit('pageView');c.emit('scroll');}
      prefetch(el);
    }
  }
  return {surface:surface,watch:watch,clear:clear,align:align,prefetch:prefetch,settleTouch:settleTouch};
}
function tvosFeedPage(page){
  if(!page)return false;
  if(page.component==='main')return true;
  return page.component==='category' && /^(?:cub|tmdb)$/.test(page.source||'') &&
    /^(?:movie|tv|anime)$/.test(page.url||'');
}
function tvosCatalogPage(page){
  return !!page && !tvosFeedPage(page) &&
    /^(?:category|category_full|favorite|watch_history|bookmarks|relise|releases|subscribes|timetable|timetable_lately|feed|myperson|collection|collections|recomend)$/.test(page.component||'');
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
  var root=null, feed=typeof createTVOSFeedSkin==='function'?createTVOSFeedSkin(ctx):null;
  function destroy(){if(feed)feed.destroy();if(root&&root.classList)root.classList.remove('tvd-catalog-skin');root=null;}
  function update(page,node){
    if(!tvosCatalogPage(page)||!node){destroy();return;}
    if(root!==node){destroy();root=node;}
    if(root.classList)root.classList.add('tvd-catalog-skin');
    if(feed)feed.update(page,node);
  }
  return {update:update,destroy:destroy};
}
