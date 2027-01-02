/* Approved native torrent list skin. No parser hooks, requests, row copies,
   new images, storage changes, focus proxies or independent scroll states. */
function createTVOSTorrents(ctx){
  var doc=ctx.doc, root=null, controller=ctx.Lampa.Controller, listening=false, labelledBack=null;
  var modalEvents=ctx.Lampa.Modal&&ctx.Lampa.Modal.listener, watchingFiles=false;
  // Native Torrent opens a loading dialog, then replaces its HTML with
  // .torrent-files. A second modal can temporarily cover it. Only an actual
  // native file tree (also if covered) suppresses the noninteractive page.
  // Never rebuild the results or move the selected row / its Scroll.
  function syncFiles(){
    if(!root||!doc.body||!doc.body.classList||!doc.querySelector)return;
    var active=!!doc.querySelector('.modal .torrent-files');
    if(active)doc.body.classList.add('tvd-torrent-files-open');
    else doc.body.classList.remove('tvd-torrent-files-open');
  }
  function fileEvents(start){
    if(watchingFiles===start || !modalEvents || !modalEvents.follow || !modalEvents.remove)return;
    var fn=start?'follow':'remove';
    ['fullshow','update','close'].forEach(function(n){modalEvents[fn](n,syncFiles);});watchingFiles=start;
  }
  // Native Left from the list can enter Explorer's poster controller. Its
  // sole target is intentionally hidden here; continue to its own Left
  // destination instead of leaving the remote focused on an invisible item.
  function onToggle(e){
    if(!root||!e||e.name!=='explorer'||!controller.enabled)return;
    var state=controller.enabled(), c=state&&state.controller, link=c&&c.link;
    var panel=link&&typeof link.render==='function'?link.render(true):null;
    panel=panel&&(panel.nodeType?panel:panel[0]);
    if(state&&state.name==='explorer'&&panel&&root.contains(panel)&&
       panel.querySelector('.explorer__left')&&typeof c.left==='function')c.left();
  }
  function destroy(){
    if(listening)controller.listener.remove('toggle',onToggle);listening=false;
    fileEvents(false);root=null;
    if(labelledBack&&labelledBack.getAttribute('aria-label')==='Назад к карточке')labelledBack.removeAttribute('aria-label');
    labelledBack=null;
    if(doc.body&&doc.body.classList){doc.body.classList.remove('tvd-torrent-files-open');doc.body.classList.remove('tvd-torrent-ready');doc.body.classList.remove('tvd-torrent-filter-back');}
  }
  function update(page,node){
    if(!page||page.component!=='torrents'||!node||!node.classList){destroy();return;}
    var explorer=node.classList.contains('explorer')?node:node.querySelector('.explorer');
    if(!explorer || !explorer.querySelector('.explorer__files') || !explorer.querySelector('.explorer__files-head')){
      destroy();return;
    }
    if(root!==node){destroy();root=node;fileEvents(true);syncFiles();}
    if(!listening&&controller&&controller.listener&&controller.listener.follow&&controller.listener.remove){
      controller.listener.follow('toggle',onToggle);listening=true;
    }
    var back=explorer.querySelector('.explorer__files-head:not(.hide) .filter--back');
    if(back&&!back.getAttribute('aria-label')){back.setAttribute('aria-label','Назад к карточке');labelledBack=back;}
    if(doc.body&&doc.body.classList){
      doc.body.classList.add('tvd-torrent-ready');
      if(back)doc.body.classList.add('tvd-torrent-filter-back');else doc.body.classList.remove('tvd-torrent-filter-back');
    }
  }
  return {update:update,destroy:destroy};
}
