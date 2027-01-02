/* One focused poster's native and TV OS progress text share one small
   material. A native timeline remains a separate bar. Never alter the
   native source data, timetable, watched items or their handlers. */
function tvosUpcomingCaption(raw,daysLabel){
  if(daysLabel!=='Осталось дней' || typeof raw!=='string')return raw;
  var m=/^([0-9]+) - Осталось дней: ([0-9]+)$/.exec(raw);
  if(!m)return raw;
  var ep=Number(m[1]),days=Number(m[2]);
  if(!(ep>0 && days>0 && ep<=9007199254740991 && days<=9007199254740991 && Math.floor(ep)===ep && Math.floor(days)===days))return raw;
  var unit=days%10, dozens=days%100, one=unit===1 && dozens!==11, few=unit>=2 && unit<=4 && !(dozens>=12 && dozens<=14);
  return 'Серия '+m[1]+' · '+(one?'Остался ':'Осталось ')+m[2]+' '+(one?'день':few?'дня':'дней');
}
function createTVOSCardCaptions(ctx){
  var L=ctx.Lampa, doc=ctx.doc, win=ctx.win, current=null, enabled=false;
  var nativeEvents=['hover:focus','hover:hover','hover:touch','focusin'];
  function cls(n,name,on){if(n && n.classList.contains(name)!==!!on)n.classList[on?'add':'remove'](name);}
  function drop(n){if(n && n.parentNode)n.parentNode.removeChild(n);}
  function rootCard(n){
    while(n && n!==doc.body){
      if(n.classList && (n.classList.contains('card')||n.classList.contains('card-episode')))return n;
      n=n.parentElement;
    }
    return null;
  }
  function inScope(card){
    if(!enabled || !card || !doc.body.contains(card) || doc.body.classList.contains('light--version'))return false;
    for(var n=card.parentElement;n && n!==doc.body;n=n.parentElement){
      if(!n.classList)continue;
      if(n.classList.contains('activity'))return n.classList.contains('activity--active');
      if(n.classList.contains('search'))return !n.classList.contains('hide');
    }
    return false;
  }
  function focuses(card){return card.classList.contains('focus')||card.classList.contains('hover');}
  function returnCustom(s){
    if(s.custom && s.custom.parentNode===s.wrap && s.wrap && s.wrap.parentNode===s.view)s.view.appendChild(s.custom);
    s.custom=null;
  }
  function removeWrap(s){
    returnCustom(s);drop(s.wrap);s.wrap=null;s.key='';s.generated=[];cls(s.view,'tvd-card-caption-mounted',false);
  }
  function release(){
    var s=current;if(!s)return;current=null;
    if(s.observer)s.observer.disconnect();removeWrap(s);
  }
  function child(parent,name,value){
    var n=doc.createElement('span');n.className=name;n.textContent=value;parent.appendChild(n);return n;
  }
  function refresh(s,waitingFocus){
    if(current!==s)return;
    if(!inScope(s.card)){release();return;}
    if(!focuses(s.card)){if(!waitingFocus)release();return;}
    var progressOn=!(ctx.progressEnabled && !ctx.progressEnabled());
    var custom=progressOn?s.view.querySelector('.tvd-home-progress-label'):null, lines=[], watched=s.view.querySelector('.card-watched');
    if(custom && !custom.textContent)custom=null;
    if(watched){
      var items=watched.querySelectorAll('.card-watched__item'), label=L.Lang && L.Lang.translate && L.Lang.translate('full_episode_days_left');
      for(var i=0;i<items.length;i++){
        var item=items[i], span=item.querySelector('span'), timeline=item.querySelector('.time-line');
        if(!span || !span.textContent.trim() || timeline && (!progressOn || custom) || item.classList.contains('hide'))continue;
        // Preserve the native wide-card visibility rules; don't expose extra
        // episode items Lampa deliberately hides on these other templates.
        if(win.getComputedStyle(item).display==='none' && !(custom && i===0 && s.view.classList.contains('tvd-home-has-caption')))continue;
        var value=span.textContent, formatted=timeline?value:tvosUpcomingCaption(value,label);
        lines.push({text:formatted, upcoming:formatted!==value});
      }
    }
    if(!custom && !lines.length){removeWrap(s);return;}
    if(!s.wrap){
      s.wrap=doc.createElement('div');s.wrap.className='tvd-card-caption';s.view.appendChild(s.wrap);cls(s.view,'tvd-card-caption-mounted',true);
    }
    var key=JSON.stringify(lines);
    if(key!==s.key){
      for(var j=0;j<s.generated.length;j++)drop(s.generated[j]);s.generated=[];s.key=key;
      for(var k=0;k<lines.length;k++)s.generated.push(child(s.wrap,'tvd-caption-line'+(lines[k].upcoming?' tvd-caption-upcoming':''),lines[k].text));
    }
    if(s.custom!==custom){returnCustom(s);s.custom=custom;}
    if(s.custom && (s.custom.parentNode!==s.wrap || s.wrap.lastChild!==s.custom))s.wrap.appendChild(s.custom);
    cls(s.wrap,'tvd-caption-many',lines.length+(s.custom?1:0)>2);
  }
  function pick(card){
    if(!inScope(card))return;
    if(current && current.card===card){refresh(current,true);return;}
    release();
    var view=card.classList.contains('card-episode')?card.querySelector('.full-episode__img'):card.querySelector('.card__view');
    if(!view)return;
    var s=current={card:card,view:view,wrap:null,custom:null,key:'',generated:[],observer:null};
    // Native Watched adds/replaces its tree after a delayed focus callback.
    // Follow this ONE current poster only, not the catalogue or a timer.
    var parent=card.parentNode;
    s.observer=new win.MutationObserver(function(records){
      if(current!==s)return;
      if(!doc.body.contains(card)){release();return;}
      // A native PageView can recycle a sibling. Only react when our selected
      // poster was affected, not for each new Card appended by pagination.
      for(var i=0;i<records.length;i++)if(records[i].target!==parent){refresh(s,false);return;}
    });
    if(parent)s.observer.observe(parent,{childList:true});
    s.observer.observe(card,{attributes:true,attributeFilter:['class']});
    s.observer.observe(view,{childList:true,subtree:true,characterData:true});
    // Native TV sends hover:focus just before applying its class; the
    // class observation runs before paint and will complete that focus.
    refresh(s,true);
  }
  function focus(e){
    var card=rootCard(e.target);
    if(card && inScope(card)){
      if(e.type==='hover:touch' && !focuses(card) && current && focuses(current.card))return;
      pick(card);
    }else if(current && e.type!=='hover:touch')release();
  }
  function route(e){
    if(e && e.type!=='start' && e.type!=='archive' && e.type!=='destroy')return;
    if(current && (!inScope(current.card)||!focuses(current.card)))release();
    if(!current){
      var card=doc.querySelector('.activity--active .card.focus,.activity--active .card-episode.focus,.search .card.focus');
      if(card)pick(card);
    }
  }
  function start(){
    if(enabled || typeof win.MutationObserver!=='function')return;
    enabled=true;cls(doc.body,'tvd-captions',true);
    for(var i=0;i<nativeEvents.length;i++)doc.addEventListener(nativeEvents[i],focus,true);
    if(L.Listener && L.Listener.follow && L.Listener.remove)L.Listener.follow('activity',route);
    route();
  }
  function destroy(){
    if(!enabled)return;enabled=false;release();cls(doc.body,'tvd-captions',false);
    for(var i=0;i<nativeEvents.length;i++)doc.removeEventListener(nativeEvents[i],focus,true);
    if(L.Listener && L.Listener.follow && L.Listener.remove)L.Listener.remove('activity',route);
  }
  return {start:start,destroy:destroy,refresh:function(){if(current)refresh(current,true);else route();}};
}
