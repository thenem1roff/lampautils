/* Lampa's own CUB Shots add-on. Suppress only the documented feature, never
   content by its title. Native prefs, bookmarks and histories remain intact. */
function createTVOSShorts(ctx) {
  var L=ctx.Lampa,win=ctx.win,doc=ctx.doc,on=false,ownedGuard=false,wasStarted=false,hadGuard=false,oldGuard;
  var hooks=[],subs=[],marked=[],menuObserver=null,menuNode=null,repairTimer=null,refreshed=null;
  var exact='.shots-view-button,.shots-player-button,.shots-player-segments,.full-episode__shot-icon,.settings [data-component="shots"],.settings-param[data-name="shots_in_card"],.settings-param[data-name="shots_in_player"],.settings-param[data-name="content_rows_shots_main"],.menu-edit-list__item[data-row="shots_main"],.menu__item[data-action="shots"],.head__action[data-action="shots"]';
  function dom(value){return value&&value.jquery?value[0]:value;}
  function isShotRoute(x){return x==='shots_list'||x==='shots_card'||x==='shots_channel';}
  function shotRow(x){
    if(!x)return false;
    if(x.row_name==='shots_main'||x.row_name==='shots')return true;
    if(!L.Lang||typeof L.Lang.translate!=='function'||!x.params||!x.params.emit||typeof x.params.emit.onMore!=='function')return false;
    // The native add-on's unnamed bookmark lines have exact type + translated
    // label plus its onMore callback. An unrelated movie called Shots is safe.
    var key=x.type==='favorite'?'shots_title_favorite':x.type==='created'?'shots_title_created':'';
    return !!(key&&x.title===L.Lang.translate(key));
  }
  function filter(rows){return Array.isArray(rows)?rows.filter(function(row){return !shotRow(row);}):rows;}
  function wrap(obj,name,fn){
    if(!obj||typeof obj[name]!=='function')return;
    var native=obj[name],wrapper=fn(native);
    obj[name]=wrapper;hooks.push([obj,name,native,wrapper]);
  }
  function follow(listener,name,fn){
    if(listener&&listener.follow&&listener.remove){listener.follow(name,fn);subs.push([listener,name,fn]);}
  }
  function mute(node){
    if(!node||node.nodeType!==1||node.classList.contains('tvd-shots-muted'))return;
    var selectors=[],list=node.querySelectorAll('.selector');
    if(node.classList.contains('selector'))selectors.push(node);
    for(var i=0;i<list.length;i++)selectors.push(list[i]);
    for(i=0;i<selectors.length;i++)selectors[i].classList.remove('selector');
    var watch=node.classList.contains('shots-view-button')&&!node.classList.contains('hide');
    if(watch)node.classList.add('hide'); // native source grouping checks .hide
    node.classList.add('tvd-shots-muted');
    marked.push({node:node,selectors:selectors,watch:watch});
  }
  function restore(record){
    if(!record.node.classList.contains('tvd-shots-muted'))return;
    record.node.classList.remove('tvd-shots-muted');
    if(record.watch)record.node.classList.remove('hide');
    for(var i=0;i<record.selectors.length;i++)record.selectors[i].classList.add('selector');
  }
  function rootOf(page){return page&&page.activity&&page.activity.render?dom(page.activity.render(true)):null;}
  function prune(){
    if(!doc.body||!marked.length)return;
    var pages=L.Activity&&L.Activity.all?L.Activity.all():[], roots=[];
    for(var i=0;i<pages.length;i++){var r=rootOf(pages[i]);if(r)roots.push(r);}
    marked=marked.filter(function(m){
      if(doc.body.contains(m.node)||roots.some(function(r){return r.contains(m.node);}))return true;
      restore(m);return false;
    });
  }
  function icon(el){
    var href=el.getAttribute('href')||el.getAttribute('xlink:href')||el.getAttributeNS&&el.getAttributeNS('http://www.w3.org/1999/xlink','href');
    return href==='#sprite-shots';
  }
  function scan(root){
    root=dom(root);if(!on||!root||!root.querySelectorAll)return;
    if(root.nodeType===1&&root.matches&&root.matches(exact))mute(root);
    var nodes=root.querySelectorAll(exact);
    for(var i=0;i<nodes.length;i++)mute(nodes[i]);
    var uses=root.querySelectorAll('.menu__item use,.menu-edit-list__item use,.head__action use');
    for(i=0;i<uses.length;i++){
      if(!icon(uses[i]))continue;
      var parent=uses[i].parentNode;
      while(parent&&parent!==doc&&parent.classList&&!parent.classList.contains('menu__item')&&!parent.classList.contains('menu-edit-list__item')&&!parent.classList.contains('head__action'))parent=parent.parentNode;
      if(parent&&parent.classList)mute(parent);
    }
  }
  function menu(){
    if(!on||!doc.body)return;
    var target=doc.querySelector('.menu');
    if(!target)return;
    scan(target);
    // Only the native menu subtree receives dynamic extension buttons. No
    // body observer, timers or per-poster scanning; this exists in fallback only.
    if(!wasStarted||menuNode===target||typeof win.MutationObserver!=='function')return;
    if(menuObserver)menuObserver.disconnect();
    menuNode=target;
    menuObserver=new win.MutationObserver(function(records){
      if(!on)return;
      for(var i=0;i<records.length;i++)for(var j=0;j<records[i].addedNodes.length;j++)scan(records[i].addedNodes[j]);
    });
    menuObserver.observe(target,{childList:true,subtree:true});
  }
  function repair(){
    repairTimer=null;if(!on)return;
    var p=ctx.active(),a=L.Activity;
    if(!p||!a)return;
    if(isShotRoute(p.component)){
      if(a.all&&a.all().length>1&&a.backward)a.backward();
      else if(a.replace)a.replace({component:'main',url:'',title:L.Lang&&L.Lang.translate?L.Lang.translate('menu_main'):'Главная',source:L.Storage&&L.Storage.field?L.Storage.field('source'):''});
      return;
    }
    if(p.component!=='main'&&p.component!=='bookmarks')return;
    var mode=L.Controller&&L.Controller.enabled&&L.Controller.enabled(), name=mode&&mode.name;
    if(name&&name!=='content'&&name!=='items_line'&&name!=='head')return;
    var ac=p.activity,items=ac&&ac.component&&ac.component.items;
    if(ac&&ac!==refreshed&&Array.isArray(items)&&items.some(function(line){return line&&shotRow(line.data);})&&typeof ac.refresh==='function'){
      // An already-built native row (unusual hot-enable order) cannot simply
      // be display:none: it would leave an empty stop in vertical navigation.
      // Rebuild this affected page once through its existing native lifecycle.
      refreshed=ac;ac.refresh();
    }
  }
  function queueRepair(){if(on&&repairTimer===null)repairTimer=win.setTimeout(repair,0);}
  function activity(e){
    if(!on||!e)return;
    if(e.type==='start'||e.type==='archive'){prune();menu();scan(rootOf(ctx.active()));queueRepair();}
    else if(e.type==='destroy'){prune();}
  }
  function line(e){if(on&&e&&(e.type==='create'||e.type==='visible')&&shotRow(e.data))queueRepair();}
  function full(e){if(on&&e&&e.type==='complite')scan(rootOf(ctx.active()));}
  function ready(e){if(on&&e&&e.type==='ready'){if(doc.body)doc.body.classList.add('tvd-no-shots');menu();scan(doc);queueRepair();}}
  function start(){
    if(doc.body)doc.body.classList.add('tvd-no-shots');
    if(on){if(wasStarted)menu();return;}
    on=true;wasStarted=!!win.plugin_shots_ready;
    hadGuard=('plugin_shots_ready' in win);oldGuard=win.plugin_shots_ready;
    // Verified official source: this sole property only gates Shots.init.
    // If blocked before it starts a restart is needed to load it after turning
    // the theme off; never invoke or download the add-on ourselves.
    if(!wasStarted){
      win.plugin_shots_ready=true;ownedGuard=true;
      // Normal startup: the exact native add-on guard prevents its listeners,
      // UI and requests from being installed. No global method wrappers,
      // catalog work or observers are needed when it hasn't initialized.
      // Runtime applyPrefs applies the class once at its own app:ready.
      return;
    }
    // A previously loaded deep link should not even construct a Shots page.
    // These are the only three native component IDs registered by the add-on;
    // regular navigation and every unrelated argument remain untouched.
    ['push','replace'].forEach(function(method){
      wrap(L.Activity,method,function(native){return function(page){
        if(on&&page&&isShotRoute(page.component))return;
        return native.apply(this,arguments);
      };});
    });
    wrap(L.Storage,'field',function(native){return function(name){
      if(on&&(name==='shots_in_card'||name==='shots_in_player'))return false;
      return native.apply(this,arguments);
    };});
    wrap(L.Storage,'get',function(native){return function(name){
      if(on&&name==='content_rows_shots_main')return false;
      return native.apply(this,arguments);
    };});
    wrap(L.ContentRows,'call',function(native){return function(screen,params,rows){
      var ret=native.apply(this,arguments);
      if(on&&Array.isArray(rows)&&(screen==='main'||screen==='bookmarks'))for(var i=rows.length-1;i>=0;i--)if(shotRow(rows[i]))rows.splice(i,1);
      return ret;
    };});
    wrap(L.ContentRows,'attach',function(native){return function(params,view){
      if(!on||typeof view!=='function')return native.apply(this,arguments);
      return native.call(this,params,function(rows,after){
        var clean=on?filter(rows):rows;
        if(!Array.isArray(clean)||clean.length)return view.apply(this,[clean,after]);
      });
    };});
    follow(L.Listener,'app',ready);
    // The fallback for an initialized instance is scoped to real lifecycle
    // events. In the normal early-guard case none of its UI can be created.
    follow(L.Listener,'activity',activity);follow(L.Listener,'line',line);follow(L.Listener,'full',full);
    follow(L.Listener,'menu',menu);
    follow(L.Settings&&L.Settings.listener,'open',function(e){prune();scan(e&&e.body);});
    follow(L.Settings&&L.Settings.listener,'close',queueRepair);
    follow(L.Modal&&L.Modal.listener,'preshow',function(e){prune();scan(e&&e.active&&e.active.html);});
    follow(L.Modal&&L.Modal.listener,'fullshow',function(e){scan(e&&e.html);});
    follow(L.Modal&&L.Modal.listener,'close',prune);
    follow(L.Player&&L.Player.listener,'ready',function(){scan(L.PlayerPanel&&L.PlayerPanel.render?L.PlayerPanel.render():doc);});
    menu();scan(doc);queueRepair();
  }
  function destroy(){
    on=false;refreshed=null;
    if(repairTimer!==null){win.clearTimeout(repairTimer);repairTimer=null;}
    if(menuObserver)menuObserver.disconnect();menuObserver=menuNode=null;
    while(subs.length){var s=subs.pop();s[0].remove(s[1],s[2]);}
    while(hooks.length){var h=hooks.pop();if(h[0][h[1]]===h[3])h[0][h[1]]=h[2];}
    while(marked.length)restore(marked.pop());
    if(doc.body)doc.body.classList.remove('tvd-no-shots');
    if(ownedGuard&&win.plugin_shots_ready===true){if(hadGuard)win.plugin_shots_ready=oldGuard;else delete win.plugin_shots_ready;}
    ownedGuard=false;wasStarted=false;hadGuard=false;oldGuard=undefined;
  }
  return {start:start,destroy:destroy};
}
