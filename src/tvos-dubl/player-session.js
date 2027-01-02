// One reversible attachment to the native Lampa player. Never touches external players.
function createTVOSPlayer(ctx, issue) {
  'use strict';
  var owner=null, style=null;
  var prefix='appletv_agnative_duplicate_', names={player:'Масштаб плеера',torrents:'Масштаб списка торрентов',episodes:'Масштаб списка файлов'};
  var skinKey=prefix+'player_appearance';
  function skinEnabled(){return ctx.Lampa.Storage.get(skinKey,'on')!=='off';}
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
      s.core.skin(skinEnabled());s.core.attach();return s;
    } catch(e){release(s);throw e;}
  }
  return {
    start:function(){if(!owner){try{owner=session();}catch(e){issue('player.start',e);}}},
    destroy:function(){release(owner);owner=null;},
    settings:function(row){
      row(skinKey,'select','Внешний вид плеера','Меняет оформление и расположение кнопок. Озвучка и субтитры работают в обоих вариантах.',{on:'ТВ ОС',off:'Штатный'},'on',
        function(){if(owner)owner.core.skin(skinEnabled());});
      var opts={};for(var n=80;n<=140;n+=10)opts[n]=n+'%';
      Object.keys(names).forEach(function(id){
        row(prefix+'scale_'+id,'select',names[id],'',opts,'100',function(){if(owner)owner.core.scales(id);});
      });
      row(prefix+'season_collapse','select','Сворачивать сезоны','Для раздач, в которых несколько сезонов.',{on:'Да',off:'Нет'},'off',
        function(){if(owner)owner.core.seasons();});
    }
  };
}
