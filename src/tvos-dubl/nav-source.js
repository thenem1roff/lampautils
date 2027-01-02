/* Native controller and Other -> Main source preference. No additional
   preference key, no guessing provider-specific IDs, no profile/account writes. */
function createTVOSNavigation(ctx){
  var L=ctx.Lampa,doc=ctx.doc,win=ctx.win,active=false,previous='',wanted='',pending=[],timer=null,priorSource='';
  var backOwner=null,backOriginal=null,backWrapper=null,backPage=null,menuIntent=null,topPages=[],pointerBack=null;
  function menuAction(e){
    if(!e||e.type!=='action')return;
    var r={main:'main',movie:'category',tv:'category',anime:'category',cartoon:'category',catalog:'category|category_full',favorite:'bookmarks',history:'favorite|watch_history',subscribes:'subscribes',timetable:'timetable|timetable_lately',feed:'feed',relise:'relise|releases',myperson:'myperson'};
    menuIntent=r[e.action]?r[e.action].split('|'):null;
  }
  function pointerClick(e){
    var n=e&&e.target;while(n&&n!==doc){if(n.classList&&n.classList.contains('head__backward')){pointerBack=e;var token=e;win.setTimeout(function(){if(pointerBack===token)pointerBack=null;},0);return;}n=n.parentNode;}pointerBack=null;
  }
  function restoreBack(){
    if(backOwner&&backOwner.back===backWrapper)backOwner.back=backOriginal;
    backOwner=backOriginal=backWrapper=backPage=null;
  }
  function backEligible(page){
    var b=doc.body;
    if(!active||!page||!b||!b.classList||!b.classList.contains('tvd-theme')||
       (win.innerWidth&&win.innerWidth<768)||(win.innerHeight&&win.innerWidth<=win.innerHeight)||
       b.classList.contains('settings--open')||b.classList.contains('selectbox--open')||b.classList.contains('menu--open')||
       doc.querySelector('.modal,.player,.search,.youtube-player'))return false;
    if(ctx.homeHistory&&ctx.homeHistory.isMore&&ctx.homeHistory.isMore(page))return false;
    var all=L.Activity&&L.Activity.all?L.Activity.all():[page];
    return typeof tvosTopCatalogBack==='function'?tvosTopCatalogBack(page,all,topPages.indexOf(page)>=0):page.component==='main';
  }
  function bindBack(name,page){
    var st=L.Controller&&L.Controller.enabled&&L.Controller.enabled(),c=st&&st.controller;
    if(!/^(?:items_line|content)$/.test(name)||!c||typeof c.back!=='function'||!backEligible(page)){restoreBack();return;}
    if(c===backOwner&&page===backPage&&c.back===backWrapper)return;
    restoreBack();backOwner=c;backPage=page;backOriginal=c.back;
    var original=backOriginal;
    backWrapper=function(){
      var now=L.Controller.enabled();
      if(pointerBack){pointerBack=null;return original.apply(this,arguments);}
      if(now&&now.controller===c&&ctx.active()===page&&backEligible(page))return L.Controller.toggle('head');
      return original.apply(this,arguments);
    };
    c.back=backWrapper;
  }
  function provider(s){return s==='tmdb'||s==='cub';}
  function source(){return L.Storage && (L.Storage.field?L.Storage.field('source'):L.Storage.get('source','tmdb'));}
  function child(){return L.Account && L.Account.Permit && L.Account.Permit.child;}
  function ctrl(){var c=L.Controller && L.Controller.enabled && L.Controller.enabled();return c&&c.name||'';}
  function cancel(){
    if(timer!==null){win.clearTimeout(timer);timer=null;}
    pending=[];wanted='';
  }
  function candidates(page){
    if(!page || !provider(page.source))return false;
    if(page.component==='main')return !page.card&&!page.id&&(!page.url||page.url==='main');
    // These are the stock TMDB/CUB category entry points (movie, tv,
    // cartoons). Concrete genres/categories/list IDs belong to the
    // original provider; leave them, movie details and history alone.
    return page.component==='category' && !page.id && !page.card &&
      (page.url==='movie'||page.url==='tv') &&
      (!page.genres || (page.url==='movie'&&String(page.genres)==='16'));
  }
  function canApply(){
    if(!active || child() || !wanted || source()!==wanted)return false;
    var b=doc.body;
    if(b && b.classList && (b.classList.contains('settings--open')||b.classList.contains('selectbox--open')))return false;
    if(doc.querySelector('.modal,.player,.search,.youtube-player'))return false;
    return /^(head|content|items_line)$/.test(ctrl());
  }
  function refresh(){
    timer=null;
    if(!canApply())return;
    if(!L.Activity || typeof L.Activity.replace!=='function')return;
    var page=ctx.active(),i=pending.indexOf(page);
    if(i<0)return;
    pending.splice(i,1);
    if(!candidates(page)||page.source===wanted)return;
    var next={source:wanted,page:1};
    if(typeof page.title==='string')next.title=page.title.replace(/ - (?:TMDB|CUB)$/i,' - '+wanted.toUpperCase());
    // Native replacement retains the preceding activity stack. Source is
    // already persisted by the native Settings control itself.
    L.Activity.replace(next);
  }
  function schedule(){
    if(timer!==null || !pending.length || !canApply() || pending.indexOf(ctx.active())<0)return;
    timer=win.setTimeout(refresh,0);
  }
  function storage(e){
    if(!e)return;
    if(e.name==='account'||e.name==='parental_control_personal'){cancel();priorSource=source();return;}
    if(e.name!=='source')return;
    var old=priorSource;priorSource=source();
    if(!provider(e.value)||e.value!==priorSource||child()){cancel();return;}
    if(old===priorSource)return;
    // Ignore native empty-state switches, profile initialisation and external
    // storage migrations. Only the actual Other -> Main source setting opts
    // into rebuilding already visited stock catalog routes.
    if(!doc.querySelector('.settings .settings-param[data-name="source"]') ||
       !/^(?:select|settings_component)$/.test(ctrl())){cancel();return;}
    cancel();wanted=priorSource;
    var pages=L.Activity && L.Activity.all?L.Activity.all():[ctx.active()];
    for(var i=0;i<pages.length;i++)if(candidates(pages[i])&&pages[i].source!==wanted)pending.push(pages[i]);
    schedule();
  }
  function toggle(e){
    var name=e&&e.name||ctrl(),old=previous;previous=name;
    if(menuIntent&&!/^(?:menu|select|modal|keybord|keyboard)$/.test(name))menuIntent=null;
    // Native Head has already installed its collection. Keep its own
    // geometry navigation for all subsequent horizontal moves.
    var page=ctx.active();bindBack(name,page);
    if(name==='head' && /^(?:items_line|content)$/.test(old) && page&&(page.component==='main'||ctx.isFeed&&ctx.isFeed(page)||ctx.isCatalog&&ctx.isCatalog(page)) &&
       L.Controller.collectionFocus){
      var tab=doc.querySelector('.head .tvd-home-tab[aria-current="page"]')||doc.querySelector('.head .tvd-home-tab[data-tvd-action="main"]'),head=doc.querySelector('.head');
      if(tab && head) L.Controller.collectionFocus(tab,head,true);
    }
    schedule();
  }
  function activity(e){
    if(!active||!e)return;
    if(e.type==='init'){
      if(menuIntent&&e.object&&menuIntent.indexOf(e.object.component)>=0&&topPages.indexOf(e.object)<0)topPages.push(e.object);
      menuIntent=null;return;
    }
    if(e.type==='destroy'){
      var t=topPages.indexOf(e.object);if(t>=0)topPages.splice(t,1);
      var i=pending.indexOf(e.object);
      if(i>=0)pending.splice(i,1);
      if(backPage===e.object)restoreBack();
    }else if(e.type==='start'||e.type==='archive'){bindBack(ctrl(),ctx.active());schedule();}
  }
  function listen(a,fn,event){if(a&&a.follow&&a.remove)a.follow(event,fn);}
  function start(){
    if(active)return;active=true;previous=ctrl();priorSource=source();
    listen(L.Controller && L.Controller.listener,toggle,'toggle');
    listen(L.Storage && L.Storage.listener,storage,'change');
    listen(L.Listener,menuAction,'menu');
    if(doc.addEventListener)doc.addEventListener('click',pointerClick,true);
    bindBack(previous,ctx.active());
  }
  function destroy(){
    if(!active)return;active=false;cancel();restoreBack();previous='';menuIntent=null;topPages=[];pointerBack=null;
    var c=L.Controller&&L.Controller.listener,s=L.Storage&&L.Storage.listener;
    if(c&&c.remove)c.remove('toggle',toggle);if(s&&s.remove)s.remove('change',storage);if(L.Listener&&L.Listener.remove)L.Listener.remove('menu',menuAction);if(doc.removeEventListener)doc.removeEventListener('click',pointerClick,true);
  }
  return {start:start,destroy:destroy,activity:activity};
}
