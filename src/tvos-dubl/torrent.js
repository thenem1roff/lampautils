/* Approved native torrent list skin. No parser hooks, requests, row copies,
   new images, storage changes, focus proxies or independent scroll states. */
function createTVOSTorrents(ctx){
  var doc=ctx.doc, win=ctx.win, root=null, head=null, nav=null, dock=null, moved=[], decorated=[];
  function move(el,parent){
    if(!el||!el.parentNode||el.parentNode===parent)return;
    moved.push({node:el,parent:el.parentNode,next:el.nextSibling,owner:parent});
    parent.appendChild(el);
  }
  function mark(el,name){
    if(!el||el.classList.contains(name))return;
    el.classList.add(name);decorated.push({node:el,name:name});
  }
  function clearHeader(){
    // Restore in reverse order so adjacent native siblings retain their
    // positions. Do not steal a node that another component already moved.
    while(moved.length){
      var m=moved.pop();
      if(m.node.parentNode===m.owner){
        m.parent.insertBefore(m.node,m.next&&m.next.parentNode===m.parent?m.next:null);
      }
    }
    while(decorated.length){
      var d=decorated.pop();d.node.classList.remove(d.name);
    }
    if(nav&&nav.parentNode)nav.parentNode.removeChild(nav);
    nav=dock=head=null;
  }
  function header(){
    var eligible=win.innerWidth>=768&&win.innerWidth>=win.innerHeight;
    if(!eligible){clearHeader();return;}
    var h=doc.querySelector('.head .head__body');
    if(!h || h.classList.contains('tvd-home-head')){clearHeader();return;}
    if(head===h&&nav&&nav.parentNode===h&&dock&&dock.parentNode===h)return;
    clearHeader();
    var actions=h.querySelector('.head__actions'),title=h.querySelector('.head__title');
    if(!actions||!title||actions.parentNode!==h||title.parentNode!==h||actions.classList.contains('tvd-head-dock'))return;
    head=h;dock=actions;
    nav=doc.createElement('div');nav.className='tvd-torrent-nav '+(ctx.material||'tvd-material');
    h.insertBefore(nav,title);
    // Native desktop Back and pointer menu icon are the original nodes with
    // original native handlers. Native TV remote access remains via Controller.
    move(h.querySelector('.head__backward'),nav);
    move(h.querySelector('.head__menu-icon'),nav);
    move(title,nav);
    mark(h,'tvd-torrent-head');
    mark(dock,'tvd-head-dock');mark(dock,ctx.material||'tvd-material');
    // Keep profile and clock at the end, preserving the original native
    // action order upon close or theme disable (including third-party icons).
    var clock=h.querySelector('.head__time');
    move(clock,dock);
    var profile=dock.querySelector('.open--profile');
    if(profile&&clock&&clock.parentNode===dock&&profile.parentNode===dock){
      moved.push({node:profile,parent:dock,next:profile.nextSibling,owner:dock});
      dock.insertBefore(profile,clock);
    }
  }
  function destroy(){
    clearHeader();if(root&&root.classList)root.classList.remove('tvd-torrent-slide');root=null;
    if(doc.body&&doc.body.classList)doc.body.classList.remove('tvd-torrent-ready');
  }
  function update(page,node){
    if(!page||page.component!=='torrents'||!node||!node.classList){destroy();return;}
    var explorer=node.classList.contains('explorer')?node:node.querySelector('.explorer');
    if(!explorer || !explorer.querySelector('.explorer__files') || !explorer.querySelector('.explorer__files-head')){
      destroy();return;
    }
    if(root!==node){destroy();root=node;}
    root.classList.add('tvd-torrent-slide');if(doc.body&&doc.body.classList)doc.body.classList.add('tvd-torrent-ready');header();
  }
  return {update:update,destroy:destroy};
}
