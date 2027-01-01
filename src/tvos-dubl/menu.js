/* Back belongs to the existing native menu controller. The app's default
   'back' leaves the activity/opens exit; this floating drawer should close
   first. Keep the change local to the one controller while the drawer owns
   input, and release it on disable/leave. */
function createTVOSMenus(ctx){
  var L=ctx.Lampa, doc=ctx.doc, win=ctx.win, patched=null, before=null, wrapper=null, subscribed=false;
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
  function start(){
    var c=L.Controller&&L.Controller.listener;
    if(!subscribed&&c&&c.follow&&c.remove){c.follow('toggle',toggle);subscribed=true;toggle();}
  }
  function destroy(){
    var c=L.Controller&&L.Controller.listener;
    if(subscribed&&c&&c.remove)c.remove('toggle',toggle);
    subscribed=false;restore();
  }
  return {start:start,destroy:destroy};
}
