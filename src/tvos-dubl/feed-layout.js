/* Native Lampa feed: preserve its events, selectors, data, pagination and own
   scroll. Move existing presentation nodes only; no native API or extra art. */
function createTVOSFeedSkin(ctx) {
  var L=ctx.Lampa, doc=ctx.doc, win=ctx.win, active=null, parked=null, watching=false;
  function themed() { return doc.body && doc.body.classList.contains('tvd-theme') && win.innerWidth>=768 && win.innerWidth>win.innerHeight; }
  function cls(n,name,on) {
    if(n && n.classList.contains(name)!==!!on)n.classList[on?'add':'remove'](name);
  }
  function keep(s) {
    var all=L.Activity && L.Activity.all && L.Activity.all();
    return !!(s && themed() && ctx.active()!==s.page && all && all.indexOf(s.page)>=0);
  }
  function move(r,n,parent,before) {
    if(!n || !n.parentNode || !parent)return;
    r.moves.push({node:n,parent:n.parentNode,next:n.nextSibling,into:parent});
    parent.insertBefore(n,before||null);
  }
  function el(tag,name,text) {
    var n=doc.createElement(tag);n.className=name;
    if(text!==undefined)n.textContent=text;
    return n;
  }
  function formatInfo(r,n) {
    if(!n || typeof createTVOSRatingMark!=='function')return;
    var original=n.textContent, parts=original.split(' / '), known=[], i, m;
    // Native Feed writes its own metadata as literal text. Only wrap the
    // exact published named IMDb/KP tokens; neither round scores nor alter
    // the country/year/unknown metadata. No extra rating lookup in Feed.
    for(i=1;i<parts.length;i++){
      m=/^(IMDB|KP) ([0-9]+(?:[.,][0-9]+)?)$/i.exec(parts[i]);
      if(m)known.push({index:i,source:m[1],value:m[2]});
    }
    if(!known.length)return;
    r.info=n;r.originalInfo=doc.createDocumentFragment();r.infoNodes=[];
    while(n.firstChild)r.originalInfo.appendChild(n.firstChild);
    var k=0, head=el('span','tvd-feed-native-info',parts[0]);
    function append(node){n.appendChild(node);r.infoNodes.push(node);}
    append(head);
    for(i=1;i<parts.length;i++){
      if(k<known.length && known[k].index===i){
        var score=known[k++], chip=el('span','tvd-feed-rate');
        chip.appendChild(el('b','tvd-feed-rate-number',score.value));
        chip.appendChild(createTVOSRatingMark(doc,score.source));append(chip);
      }else append(el('span','tvd-feed-native-info',' / '+parts[i]));
    }
    cls(n,'tvd-feed-ratings',true);
  }
  function syncFocus(r){ cls(r.row,'tvd-feed-selected',r.button.classList.contains('focus')||r.button.classList.contains('hover')); }
  function observe(s,r){
    if(s.observer){s.observer.observe(r.button,{attributes:true,attributeFilter:['class']});syncFocus(r);}
    else cls(r.row,'tvd-feed-selected',false);
  }
  function decorate(s,row){
    if(!row || row.classList.contains('tvd-feed-row'))return;
    var body=row.querySelector('.feed-item__body'), head=row.querySelector('.feed-item__head'), art=row.querySelector('.feed-item__right'),
        buttons=body && body.querySelector('.feed-item__buttons'), button=buttons && buttons.querySelector('.simple-button.selector');
    if(!body || !head || !art || !button)return;
    // Both native templates use one actual Watch button. On episode and
    // trailer records, the native title/info live in the poster minicard.
    var mini=art.querySelector('.feed-item__minicard'), title=mini && mini.querySelector('.feed-item__title'), info=mini && mini.querySelector('.feed-item__info');
    if(mini && (!title || !info))return;
    var r={owner:s,row:row,button:button,moves:[],info:null,infoNodes:null};
    button.tvdFeedRecord=r;s.rows.push(r);
    if(mini){move(r,info,body,body.firstChild);move(r,title,body,body.firstChild);}
    move(r,head,body,body.firstChild);move(r,buttons,row,null);
    formatInfo(r,body.querySelector('.feed-item__info'));
    cls(row,'tvd-feed-row',true);observe(s,r);
  }
  function restore(r){
    if(r.info){
      for(var i=0;i<r.infoNodes.length;i++)if(r.infoNodes[i].parentNode===r.info)r.info.removeChild(r.infoNodes[i]);
      r.info.insertBefore(r.originalInfo,r.info.firstChild);cls(r.info,'tvd-feed-ratings',false);
    }
    // Return the same native nodes to their original parents in reverse
    // order, including all installed native handlers and the real Watch.
    for(var j=r.moves.length-1;j>=0;j--){
      var m=r.moves[j];
      if(m.node.parentNode===m.into && r.row.contains(m.parent))m.parent.insertBefore(m.node,m.next && m.next.parentNode===m.parent?m.next:null);
    }
    if(r.button.tvdFeedRecord===r)delete r.button.tvdFeedRecord;
    cls(r.row,'tvd-feed-selected',false);cls(r.row,'tvd-feed-row',false);
  }
  function applyRows(s){
    if(s!==active)return;
    var feed=s.root.querySelector('.feed');if(!feed)return;
    if(s.feed!==feed){
      for(var i=s.rows.length-1;i>=0;i--)restore(s.rows[i]);s.rows=[];
      if(s.observer)s.observer.disconnect();
      cls(s.feed,'tvd-feed-compact',false);s.feed=feed;
    }
    var rows=feed.querySelectorAll('.feed-item');
    for(var j=0;j<rows.length;j++)decorate(s,rows[j]);
    cls(feed,'tvd-feed-compact',true);
  }
  function stop(s){ if(s && s.observer){s.observer.disconnect();s.observer=null;} }
  function start(s){
    if(!s || s!==active)return;
    if(!s.observer && typeof win.MutationObserver==='function'){
      s.observer=new win.MutationObserver(function(records){
        if(s!==active)return;
        // Observe only the actual native button's class. This tracks removal
        // of focus for TV, mouse or a submenu without scanning the page or
        // relying on :has() (not implemented on old Samsung browsers).
        for(var i=0;i<records.length;i++){
          var r=records[i].target.tvdFeedRecord;if(r && r.owner===s)syncFocus(r);
        }
      });
    }
    applyRows(s);
    for(var k=0;k<s.rows.length;k++)observe(s,s.rows[k]);
  }
  function watchPrefs(){
    var bus=L.Storage && L.Storage.listener, needed=!!(active||parked);
    if(!bus || needed===watching || !bus.follow || !bus.remove)return;
    if(needed)bus.follow('change',prefChanged);else bus.remove('change',prefChanged);
    watching=needed;
  }
  function prefChanged(e){
    if(e && e.name==='tvos_clean_enabled' && L.Storage.get && L.Storage.get('tvos_clean_enabled')==='off'){
      if(active)release(active);if(parked)release(parked);
    }
  }
  function release(s){
    if(!s)return;
    stop(s);
    for(var i=s.rows.length-1;i>=0;i--)restore(s.rows[i]);s.rows=[];
    cls(s.feed,'tvd-feed-compact',false);s.feed=null;
    if(s.native){
      if(s.native.append===s.wrapAppend)s.native.append=s.append;
      if(s.native.start===s.wrapStart)s.native.start=s.start;
      if(s.native.destroy===s.wrapDestroy)s.native.destroy=s.destroy;
    }
    if(active===s)active=null;if(parked===s)parked=null;
    watchPrefs();
  }
  function leave(){
    if(!active)return;
    var s=active;
    if(keep(s)){
      if(parked && parked!==s)release(parked);
      stop(s);active=null;parked=s; // no observer or periodic work on an archived Feed
    }else release(s);
    watchPrefs();
  }
  function resume(s){
    if(active!==s)leave();
    if(parked===s)parked=null;
    active=s;start(s);watchPrefs();
  }
  function setup(page,root){
    var native=page.activity && page.activity.component;
    if(!native || typeof native.append!=='function' || typeof native.start!=='function' || typeof native.destroy!=='function')return null;
    var s={page:page,root:root,native:native,append:native.append,start:native.start,destroy:native.destroy,rows:[],observer:null,feed:null};
    s.wrapAppend=function(){var result=s.append.apply(this,arguments);if(s===active)applyRows(s);return result;};
    s.wrapStart=function(){
      // Back starts a retained native Feed before its activity-start event.
      // Its compact layout must be restored BEFORE native scroll calculates
      // the position of the original last selected Watch button.
      if(themed() && ctx.active()===s.page)resume(s);else if(!themed())release(s);
      return s.start.apply(this,arguments);
    };
    s.wrapDestroy=function(){release(s);return s.destroy.apply(this,arguments);};
    native.append=s.wrapAppend;native.start=s.wrapStart;native.destroy=s.wrapDestroy;
    return s;
  }
  function update(page,root){
    if(!page || page.component!=='feed' || !root || !themed()){leave();return;}
    if(active && active.page===page && active.root===root){applyRows(active);return;}
    leave();
    if(parked && parked.page===page && parked.root===root)resume(parked);
    else{var s=setup(page,root);if(s)resume(s);}
  }
  return {update:update,destroy:leave};
}
