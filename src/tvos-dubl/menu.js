/* Back belongs to the existing native menu controller. The app's default
   'back' leaves the activity/opens exit; this floating drawer should close
   first. Keep the change local to the one controller while the drawer owns
   input, and release it on disable/leave. */
function createTVOSMenus(ctx){
  var L=ctx.Lampa, doc=ctx.doc, win=ctx.win, patched=null, before=null, wrapper=null, subscribed=false, selecting=false;
  function restore(){
    if(patched && patched.back===wrapper) patched.back=before;
    patched=null;before=null;wrapper=null;
  }
  function toggle(e){
    if(!L.Controller || !L.Controller.enabled) return;
    var state=L.Controller.enabled(), body=doc.body;
    if(!state || state.name!=='menu' || !body || !body.classList.contains('menu--open') ||
        !body.classList.contains('tvd-theme') || !state.controller || body.classList.contains('menu--always') || body.classList.contains('light--version') || win.innerWidth<768 || win.innerWidth<win.innerHeight){
      restore();return;
    }
    var controller=state.controller;
    if(patched!==controller){
      restore();patched=controller;before=controller.back;
      var nativeBack=before;
      wrapper=function(){
        // Leave native edit/modal/foreign controller behaviour intact.
        var here=L.Controller.enabled();
        if(here && here.controller===controller && body.classList.contains('tvd-theme') &&
            body.classList.contains('menu--open') && !doc.querySelector('.wrap__left .menu.editable')){
          return L.Controller.toggle('content');
        }
        if(typeof nativeBack==='function')return nativeBack.apply(this,arguments);
      };
      if(typeof before==='function')controller.back=wrapper;
    }
    // A selected top shortcut also exists in the native list. It is not
    // drawn twice while that header is present. If native remembered its
    // now hidden node, keep the focus on an actual displayed menu item.
    var menu=doc.querySelector('.wrap__left .menu');
    if(!menu || !body.classList.contains('tvd-header') || menu.classList.contains('editable') || !ctx.$ || !L.Controller.collectionFocus)return;
    var focus=menu.querySelector('.menu__item.focus');
    if(focus && focus.getClientRects().length)return;
    var choices=menu.querySelectorAll('.menu__item.selector');
    for(var i=0;i<choices.length;i++){
      if(choices[i].getClientRects().length){
        L.Controller.collectionFocus(ctx.$(choices[i]),ctx.$(menu));break;
      }
    }
  }
  function preshow(e){
    var b=doc.body,c=L.Controller && L.Controller.enabled && L.Controller.enabled();
    if(!b || !b.classList || !c)return;
    var chain=c.name==='select' && b.classList.contains('tvd-select-on-settings') && b.classList.contains('selectbox--open');
    var parent=c.name==='settings' || c.name==='settings_component';
    // Native Select reuses one DOM node for its stack. Recompute the flag
    // on every *new* show. It has no styling effect without selectbox--open.
    if((chain || parent) && !(e && e.active && e.active.fullsize) &&
       !doc.querySelector('.modal,.player,.settings-input:not(.hide):not(.hidden)')){
      b.classList.add('tvd-select-on-settings');
    }else b.classList.remove('tvd-select-on-settings');
  }
  // Settings.main() is a persistent native tree which may already have been
  // built when the extension loads. Restore only these two navigation rows.
  // Never turn on the parser, change a server URL or flip the global provider
  // switch (it also changes the torrent button on every film).
  var checkedTree=null, changedRows=[], settingsListening=false;
  function checkFolders(e){
    if(e && e.name!=='main')return;
    var cfg=win.lampa_settings, S=L.Settings, main=S && S.main && S.main();
    if(!cfg || cfg.iptv || cfg.demo || cfg.white_use || cfg.read_only || cfg.plugins_use===false ||
       !main || !main.render || !main.update || !L.Template || !L.Template.get || !ctx.$)return;
    // Do not expose native routes explicitly gated by the host/store, parental
    // policy or a restricted distribution. Only fix hiding in the presentation.
    if(cfg.torrents_use===false || (L.Account && L.Account.Permit && L.Account.Permit.child) ||
       (L.Storage && L.Storage.field && L.Storage.field('parental_control')))return;
    var tree=e && e.body || main.render(), root=tree && tree[0];
    if(!root || root===checkedTree)return;
    var slots=tree.find('.settings-folder[data-component]'), parent=slots.length && slots.first().parent();
    if(!parent || !parent.length)return; // tree not populated yet
    checkedTree=root;
    var template=null, inserted=false;
    ['parser','server'].forEach(function(id){
      var sel='.settings-folder[data-component="'+id+'"]', row=parent.children(sel).first();
      if(row.length){
        // Inline display:none / common hide classes are presentation-only. Do
        // not touch inert/ARIA-disabled folders, or restrictions on ancestors.
        var el=row[0];
        if(el.hasAttribute('disabled') || el.getAttribute('aria-disabled')==='true' ||
           row.hasClass('disabled') || el.hasAttribute('inert'))return;
        if(!row.hasClass('hide') && !row.hasClass('hidden') && !el.hidden && el.style.display!=='none')return;
        changedRows.push({el:el,hide:row.hasClass('hide'),hiddenClass:row.hasClass('hidden'),hidden:el.hidden,display:el.style.display});
        row.removeClass('hide hidden');el.hidden=false;if(el.style.display==='none')el.style.display='';
      }else{
        if(!template)template=L.Template.get('settings_main');
        row=template && template.find(sel).first();if(!row || !row.length)return;
        // Put it back in the same native order, using the existing handlers.
        var after=parent.children('.settings-folder[data-component="'+(id==='parser'?'player':'parser')+'"]').first();
        if(after.length)after.after(row);else parent.append(row);
        changedRows.push({el:row[0],inserted:true});inserted=true;
      }
    });
    if(inserted)main.update();
  }
  function releaseFolders(){
    while(changedRows.length){
      var item=changedRows.pop(), el=item.el;
      if(item.inserted){ctx.$(el).remove();continue;}
      if(item.hide)el.classList.add('hide');if(item.hiddenClass)el.classList.add('hidden');
      if(item.hidden)el.hidden=true;if(!el.style.display && item.display)el.style.display=item.display;
    }
    checkedTree=null;
  }
  function start(){
    var settings=L.Settings && L.Settings.listener;
    if(!settingsListening && settings && settings.follow && settings.remove){
      settings.follow('open',checkFolders);settingsListening=true;checkFolders();
    }
    var c=L.Controller&&L.Controller.listener;
    if(!subscribed&&c&&c.follow&&c.remove){c.follow('toggle',toggle);subscribed=true;toggle();}
    var sl=L.Select && L.Select.listener;
    if(!selecting && sl && sl.follow && sl.remove){sl.follow('preshow',preshow);selecting=true;}
  }
  function destroy(){
    var settings=L.Settings && L.Settings.listener;
    if(settingsListening && settings && settings.remove)settings.remove('open',checkFolders);
    settingsListening=false;releaseFolders();
    var c=L.Controller&&L.Controller.listener;
    if(subscribed&&c&&c.remove)c.remove('toggle',toggle);
    subscribed=false;restore();
    var sl=L.Select && L.Select.listener;
    if(selecting && sl && sl.remove)sl.remove('preshow',preshow);
    selecting=false;if(doc.body && doc.body.classList.remove)doc.body.classList.remove('tvd-select-on-settings');
  }
  return {start:start,destroy:destroy};
}
