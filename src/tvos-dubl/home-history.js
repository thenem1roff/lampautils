/* One native History shelf, only on Main. Personal history is not copied into
   preferences, cached outside the native row, or sourced from Continue. */
function createTVOSHomeHistory(ctx){
  'use strict';
  var L=ctx.Lampa,w=ctx.win,d=ctx.doc,enabled=false,epoch=0,timer=null,lastMotion=0,touching=false,moreIntent=null,morePages=[];
  var OWN='tvd_history',STATE='__tvdHistory106';
  function main(p){return p&&p.component==='main'&&p.activity&&p.activity.component;}
  function route(p){
    var cfg=w.lampa_settings||{},permit=L.Account&&L.Account.Permit;
    if(!enabled||!p||p.component!=='main'||(p.source!=='cub'&&p.source!=='tmdb')||
      w.innerWidth<768||w.innerWidth<=w.innerHeight||cfg.demo||cfg.white_use||cfg.read_only||cfg.iptv||
      permit&&(permit.child||permit.child_small))return null;
    // The menu asks ParentalControl.personal('bookmarks'). A background
    // shelf must not silently bypass a personal PIN or prompt for it.
    var pc=L.ParentalControl,personal=L.Storage.get('parental_control_personal',[]);
    if(pc&&pc.enabled&&pc.enabled()&&(!personal||typeof personal.indexOf!=='function'||personal.indexOf('bookmarks')>=0))return null;
    var r=L.Favorite&&L.Favorite.historyActivity&&L.Favorite.historyActivity();
    if(!r)return null;
    if(r.component==='watch_history')return permit&&permit.sync&&permit.access&&L.Account.Api&&typeof L.Account.Api.watchHistory==='function'?r:null;
    return r.component==='favorite'&&r.type==='history'&&!(permit&&permit.sync)&&L.Api&&typeof L.Api.favorite==='function'?r:null;
  }
  function title(r){return L.Lang&&L.Lang.translate?L.Lang.translate('menu_history'):r.title;}
  function own(row){return !!(row&&row.row_name===OWN);}
  function history(row){
    return !!(row&&(/^(?:tvd_history|history|watch_history|history_watch|favorite_history)$/.test(row.row_name||'')||
      row.component==='watch_history'||row.component==='favorite'&&row.type==='history'));
  }
  function pages(){
    var a=L.Activity&&L.Activity.all&&L.Activity.all();
    return Array.isArray(a)?a:[ctx.active()];
  }
  function state(p){
    var c=main(p);if(!c)return null;
    if(!c[STATE]||c[STATE].epoch!==epoch)c[STATE]={epoch:epoch,dirty:true,pending:false,sig:null};
    return c[STATE];
  }
  function cap(){var n=ctx.performance&&ctx.performance.rowLimit&&ctx.performance.rowLimit();return n===16?16:20;}
  function id(c){return c?String(c.source||'')+':'+(c.name||c.original_name||c.first_air_date?'tv':'movie')+':'+c.id:'';}
  function signature(data){
    if(!data||!data.results||!data.results.length)return '';
    return [data.total_pages,cap()].concat(data.results.map(function(c){
      var h=c.watch_history||{},last=h.last||{};
      return [id(c),h.id,h.watched_at,h.season,h.episode,h.views,last.season,last.episode,c.title||c.name,c.poster_path].join('|');
    })).join(';');
  }
  function valid(p,s){return !!(route(p)&&main(p)&&main(p)[STATE]===s&&s.epoch===epoch);}
  function load(p,s,when){
    if(s.pending||!valid(p,s))return false;
    var r=route(p);s.pending=true;s.dirty=false;
    var ended=false,timeout=w.setTimeout(function(){finish(null);},10000);
    function finish(data){
      if(ended)return;ended=true;w.clearTimeout(timeout);s.pending=false;
      if(valid(p,s))when(data,r);
    }
    function local(){try{L.Api.favorite({type:'history',page:1},finish,function(){finish(null);});}catch(ignore){finish(null);}}
    if(r.component==='watch_history'){
      try{
        L.Account.Api.watchHistory({page:1,group:'card'},finish,function(e){
          // Same legacy fallback as the native History screen, never a 403
          // bypass and never a callback from a different account epoch.
          if(ended)return;if(!valid(p,s)||e&&e.decode_code==403)finish(null);else local();
        });
      }catch(ignore){finish(null);}
    }else local();
    return true;
  }
  function row(p,s,data,r){
    if(!data||!Array.isArray(data.results)||!data.results.length)return null;
    var n=cap(),res=data.results.slice(0,n).map(function(c){
      return L.Arrays&&L.Arrays.clone?L.Arrays.clone(c):JSON.parse(JSON.stringify(c));
    });
    function more(){
      if(!valid(p,s)||ctx.active()!==p)return;
      var actual=route(p);if(!actual)return;
      var intent={component:actual.component,origin:p};moreIntent=intent;
      try{
        if(L.Router&&L.Router.call)L.Router.call(actual.component,actual);
        else if(L.Activity&&L.Activity.push)L.Activity.push({component:actual.component,title:actual.title,type:actual.type,url:'',page:1});
      }finally{if(moreIntent===intent)moreIntent=null;}
    }
    // More's native UI requires total_pages>1. A truncated 16-slot first
    // page still has More because the complete *real* first page is available
    // in native History. This display flag is not an API pagination plan.
    var total=Number(data.total_pages)||1;
    return {results:res,title:title(r),row_name:OWN,page:1,total_pages:data.results.length>n?Math.max(2,total):total,
      __tvdHistoryEpoch:epoch,params:{emit:{onlyMore:more}}};
  }
  function indexOfHistory(items,nativeOnly){
    for(var i=0;i<items.length;i++)if(history(items[i].data||items[i])&&(!nativeOnly||!own(items[i].data||items[i])))return i;
    return -1;
  }
  function indexAfterContinue(items){
    for(var i=0;i<items.length;i++)if((items[i].data||items[i]).row_name==='continue_watch')return i+1;
    return Math.min(1,items.length);
  }
  // The host's own main parts loader produces the local row in place, with
  // an ordinary native Line/Card. Cloud History is inserted after build:
  // a slow or unavailable account server never delays the catalogue.
  function calls(screen,p,parts){
    if(screen!=='main'||!route(p)||!Array.isArray(parts)||indexOfHistory(parts,false)>=0)return;
    var s=state(p);
    if(!s||route(p).component!=='favorite')return;
    var loader=function(done){
      if(!valid(p,s)||!load(p,s,function(data,r){s.sig=signature(data);done(row(p,s,data,r)||undefined);})){done();}
    };
    loader.row_name=OWN;loader.row_title=title(route(p));
    parts.splice(indexAfterContinue(parts),0,loader);
  }
  // At the last native receiver, reject an obsolete personal row and avoid
  // a duplicate if a provider/extension has supplied the genuine row.
  function rows(list,p){
    if(!Array.isArray(list)||!main(p))return list;
    var ok=route(p),native=indexOfHistory(list,true)>=0||indexOfHistory(main(p).items||[],true)>=0;
    if(ok){var s=state(p);if(native)s.dirty=true;if(list.some(function(r){return r&&r.row_name==='continue_watch';}))s.order=true;schedule();}
    return list.filter(function(r){return !own(r)||ok&&!native&&r.__tvdHistoryEpoch===epoch;});
  }
  function node(line){return line&&line.render&&line.render(true);}
  function activeCtl(c,line){
    var ctl=L.Controller&&L.Controller.enabled&&L.Controller.enabled();
    return !!(ctl&&(ctl.name==='items_line'||ctl.name==='content')&&
      (L.Controller.own&&L.Controller.own(line)||ctl.controller&&ctl.controller.link===c));
  }
  function visibleAnchor(c){
    var pane=c.scroll&&c.scroll.render&&c.scroll.render(true);
    if(!pane)return null;
    var box=pane.getBoundingClientRect(),best=null,width=0;
    for(var i=0;i<c.items.length;i++){
      var el=node(c.items[i]);if(!el)continue;
      var r=el.getBoundingClientRect(),shown=Math.min(r.bottom,box.bottom)-Math.max(r.top,box.top);
      if(shown>width){width=shown;best={line:c.items[i],el:el,y:r.top};}
    }
    return best;
  }
  function settle(c,target,selected,focus,anchor){
    if(!target||!c.items.length)return;
    c.active=c.items.indexOf(target);
    if(c.active<0)return;
    if(selected&&target.data&&target.data.results){
      var n=-1;for(var i=0;i<target.data.results.length;i++)if(id(target.data.results[i])===selected){n=i;break;}
      if(n>=0){
        target.active=n;
        if(!target.items[n]&&target.emit)target.emit('scroll',0);
        if(target.items[n]&&target.items[n].html){target.last=target.items[n].html;target.scroll.update(target.last,true);}
      }
    }
    if(focus&&target.toggle)target.toggle();
    else if(anchor&&d.body.contains(anchor.el)&&c.scroll&&c.scroll.shift){
      var delta=anchor.el.getBoundingClientRect().top-anchor.y;
      if(Math.abs(delta)>.5)c.scroll.shift(delta);
    }
  }
  function replace(p,next,force){
    var c=main(p),items=c&&c.items;if(!Array.isArray(items))return;
    if(next&&indexOfHistory(items,true)>=0)return;
    var i=-1;for(var k=0;k<items.length;k++)if(own(items[k].data)){i=k;break;}
    var old=i>=0?items[i]:null,selected=items[c.active],focus=old&&ctx.active()===p&&activeCtl(c,old);
    var oldId=old===selected&&old.last&&old.last.card_data?id(old.last.card_data):'';
    var anchor=ctx.active()===p?visibleAnchor(c):null;
    if(old){items.splice(i,1);old.destroy();}
    var add=null;
    if(next){
      var at=indexAfterContinue(items),len=items.length;
      // Use native insertion to install all callbacks and native scroll;
      // only reposition the one new row in the same native collection.
      if(c.emit)c.emit('insertLines',[next],[]);
      if(items.length>len){
        add=items.pop();
        var before=items[at],ref=node(before),el=node(add);
        items.splice(at,0,add);
        if(ref&&el&&ref.parentNode)ref.parentNode.insertBefore(el,ref);
      }
    }
    var target=selected===old?add||items[Math.max(0,Math.min(i,items.length-1))]:selected||add;
    if(!target)return;
    c.active=items.indexOf(target);
    if(ctx.active()===p&&(old||add))settle(c,target,target===add?oldId:'',focus,anchor);
  }
  function clean(p){
    var c=main(p);if(!c)return;
    if(c[STATE]){c[STATE].result=null;c[STATE].sig=null;c[STATE].dirty=true;}
    // Native Main may have an as yet unmounted queue of parts.
    if(Array.isArray(c.loaded))for(var j=0;j<c.loaded.length;j++)if(Array.isArray(c.loaded[j]))c.loaded[j]=c.loaded[j].filter(function(r){return !own(r);});
    if(Array.isArray(c.items)&&c.items.some(function(i){return own(i.data);}))replace(p,null,true);
  }
  function safe(){
    if(touching||Date.now()-lastMotion<220||L.Player&&L.Player.opened&&L.Player.opened())return false;
    var ctl=L.Controller&&L.Controller.enabled&&L.Controller.enabled(),b=d.body&&d.body.classList;
    return !!(ctl&&/^(?:content|items_line|head)$/.test(ctl.name)&&b&&!b.contains('settings--open')&&!b.contains('menu--open')&&!b.contains('selectbox--open'));
  }
  function reorder(p){
    var c=main(p),items=c.items,from=-1,to=-1;
    for(var i=0;i<items.length;i++){
      if(own(items[i].data))from=i;
      if(items[i].data&&items[i].data.row_name==='continue_watch')to=i;
    }
    if(from<0||to<0||from===to+1)return;
    var selected=items[c.active],anchor=visibleAnchor(c),line=items[from],el=node(line);
    items.splice(from,1);if(from<to)to--;
    to++;var ref=node(items[to]);items.splice(to,0,line);
    if(el&&el.parentNode)el.parentNode.insertBefore(el,ref||null);
    if(selected)c.active=items.indexOf(selected);
    if(anchor&&d.body.contains(anchor.el)&&c.scroll&&c.scroll.shift){
      var delta=anchor.el.getBoundingClientRect().top-anchor.y;
      if(Math.abs(delta)>.5)c.scroll.shift(delta);
    }
  }
  function refresh(){
    timer=null;
    var p=ctx.active(),c=main(p),s=state(p);
    if(ctx.homePaging&&ctx.homePaging.rebuilding&&ctx.homePaging.rebuilding(p))return;
    if(!s||!Array.isArray(c.items)||!c.items.length||!route(p)||s.pending||(!s.dirty&&!s.result&&!s.order))return;
    if(!safe()){if(!touching&&Date.now()-lastMotion<220)schedule(230);return;}
    if(s.order){s.order=false;reorder(p);}
    if(indexOfHistory(c.items,true)>=0){clean(p);s.result=null;s.dirty=false;return;}
    function commit(data,r){
      var sig=signature(data);
      if(sig!==s.sig){s.sig=sig;replace(p,row(p,s,data,r),false);}
    }
    if(s.result){var ready=s.result;s.result=null;if(!s.dirty)commit(ready[0],ready[1]);}
    if(!s.dirty)return;
    load(p,s,function(data,r){
      if(ctx.active()!==p){s.dirty=true;return;}
      if(s.dirty){schedule();return;}
      if(!safe()){s.result=[data,r];schedule(230);return;}
      commit(data,r);
      if(s.dirty||s.order)schedule();
    });
  }
  function schedule(delay){if(timer===null)timer=w.setTimeout(refresh,delay||0);}
  function dirty(e){
    if(!e||!enabled)return;
    if(e.target!=='favorite'&&e.target!=='timeline')return;
    if(e.target==='favorite'&&e.type&&e.type!=='history')return;
    pages().forEach(function(p){var c=main(p);if(c)state(p).dirty=true;});
    if(main(ctx.active())&&!(L.Player&&L.Player.opened&&L.Player.opened()))schedule();
  }
  function returned(e){
    if(!enabled||!e)return;
    if(e.type==='init'&&moreIntent&&e.object&&e.object.component===moreIntent.component&&ctx.active()===moreIntent.origin){
      morePages.push(e.object);moreIntent=null;
    }else if(e.type==='destroy'){
      var at=morePages.indexOf(e.object);if(at>=0)morePages.splice(at,1);
    }
    if((e.type==='start'||e.type==='archive')&&main(ctx.active()))schedule();
  }
  function motion(e){
    if(e.type==='touchend'||e.type==='touchcancel')touching=false;
    if(!main(ctx.active()))return;
    if(e.type==='touchstart')touching=true;
    lastMotion=Date.now();
    var s=state(ctx.active());if(s&&(s.dirty||s.result||s.order))schedule(230);
  }
  function toggled(){var p=ctx.active(),s=state(p);if(s&&(s.dirty||s.result||s.order))schedule();}
  function line(e){
    if(!e||e.type!=='toggle')return;
    var p=ctx.active(),s=state(p);if(s&&(s.dirty||s.result||s.order))schedule();
  }
  function close(){dirty({target:'timeline'});}
  function scoped(e){
    if(!e||!e.name||!/^(?:account(?:$|_)|source$|language$|parental_control|adult_content_view$|lgbt_content_block$)/.test(e.name))return;
    // Invalidate before any network callback can paint; also clear parked
    // screens so a Back transition cannot flash another person's records.
    epoch++;pages().forEach(clean);
    // Native account/profile events reload their own history first; do not
    // start a request using an incompletely switched profile.
    if(!/^account/.test(e.name))schedule();
  }
  function enable(on){
    if(!!on===enabled)return;enabled=!!on;
    if(!enabled){epoch++;touching=false;moreIntent=null;morePages.length=0;if(timer!==null){w.clearTimeout(timer);timer=null;}pages().forEach(clean);}
    var action=enabled?'follow':'remove',storage=L.Storage&&L.Storage.listener,player=L.Player&&L.Player.listener,controller=L.Controller&&L.Controller.listener;
    if(L.Listener&&L.Listener[action]){
      L.Listener[action]('state:changed',dirty);L.Listener[action]('activity',returned);L.Listener[action]('line',line);
    }
    if(storage&&storage[action])storage[action]('change',scoped);
    if(player&&player[action])player[action]('close',close);
    if(controller&&controller[action])controller[action]('toggle',toggled);
    ['keydown','touchstart','touchend','touchcancel','wheel'].forEach(function(type){d[enabled?'addEventListener':'removeEventListener'](type,motion,true);});
    if(enabled)schedule();
  }
  return {calls:calls,rows:rows,enable:enable,isMore:function(p){return morePages.indexOf(p)>=0;}};
}
