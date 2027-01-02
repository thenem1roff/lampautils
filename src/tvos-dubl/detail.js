/* Decorate the currently open native full card. Lampa still owns media, sources and navigation. */
function createTVOSDetail(ctx) {
  var L = ctx.Lampa, doc = ctx.doc, win = ctx.win, $ = ctx.$;
  var current = null, scheduled = 0;
  var raf = win.requestAnimationFrame || function (fn) { return win.setTimeout(fn, 16); };
  var caf = win.cancelAnimationFrame || win.clearTimeout;
  function drop(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
  function toggle(n, k, v) { if (n && n.classList.contains(k) !== !!v) n.classList[v ? 'add' : 'remove'](k); }
  function element(tag, cls, text) {
    var n = doc.createElement(tag); n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function field(key) { try { return L.Storage.field(key); } catch (ignore) { return null; } }
  function locale() { return L.Storage && L.Storage.get ? L.Storage.get('language','ru') : 'ru'; }
  function permitted(movie) {
    return movie && !movie.adult && !movie.blocked && !movie.lgbt && win.innerWidth > 790 &&
      win.innerWidth > win.innerHeight && field('background') !== false && !field('light_version');
  }
  function nativeItem(activity, e) {
    var link = e && e.link, inst = activity && activity.activity;
    if (e && e.name === 'start' && e.item) return e.item;
    if (link && link.items && link.items.length) return link.items[0];
    if (inst && inst.component && inst.component.items) return inst.component.items[0];
    return null;
  }
  function setStyle(node, key, value) {
    if (node.style[key] !== value) node.style[key] = value;
  }
  function unitFor(s) {
    return Math.max(15,Math.min(28,win.innerHeight * (s.tv ? .025 : .0192)));
  }
  function geometry(s) {
    var shell = s.hero.parentElement;
    if (!shell) return 0;
    // The activity opening animation transforms ancestors. Layout offsets do not.
    var node = shell, offset = 0, containing;
    while (node && node !== doc.body) {
      if (node.classList.contains('activity')) { containing = node; break; }
      node = node.parentElement;
    }
    var usable = containing && containing.clientHeight || win.innerHeight;
    var scrollContent = shell.parentElement;
    offset = scrollContent ? (parseFloat(win.getComputedStyle(scrollContent).paddingTop) || 0) : 0;
    var scroll = scrollContent && scrollContent.parentElement;
    if (scroll) offset += Math.max(0,scroll.offsetTop || 0);
    // Native mobile bottom bar overlays the activity on some tablet aspect
    // ratios; reserve only the overlap beyond our existing bottom padding.
    if (containing && doc.body.classList.contains('touch-device')) {
      var navigation = doc.querySelector('.navigation-bar');
      if (navigation && navigation.offsetWidth > win.innerWidth*.5 && navigation.offsetHeight > 0 && navigation.offsetHeight < win.innerHeight*.5) {
        var navRect = navigation.getBoundingClientRect();
        var overlap = containing.getBoundingClientRect().bottom - navRect.top;
        offset += Math.max(0,Math.ceil(overlap - win.innerHeight*.045 + 8));
      }
    }
    return Math.max(180, Math.round(usable - offset));
  }
  function tinyState(s, resized) {
    if (s !== current) return;
    if (resized) s.h = 0;
    if (scheduled) return;
    scheduled = raf.call(win,function () {
      scheduled = 0;
      if (s !== current || !s.hero.parentElement) return;
      var h=s.h||(s.h=geometry(s));
      if(!h)return;
      setStyle(s.hero,'minHeight',h+'px');setStyle(s.right,'fontSize',unitFor(s)+'px');
      if(s.info){
        setStyle(s.right,'top','calc(100% - '+(ctx.sharedHero.dock()-1.3).toFixed(3)+'vh)');
        ctx.sharedHero.scale(s.info.root);
        // Keep access to the already-existing native full description without
        // allocating an extra summary row in the common info block.
        toggle(s.more,'hide',!(s.summary&&s.summary.scrollHeight>s.summary.clientHeight+1));
      }
    });
  }
  var carry=null, restoreImageLoader=null;
  function clearLoaderHook(){if(restoreImageLoader)restoreImageLoader();}
  function discardCarry(keepNative){
    clearLoaderHook();var c=carry;if(!c)return;carry=null;
    if(c.observer)c.observer.disconnect();win.clearTimeout(c.timer);if(c.releaseBackground)c.releaseBackground();
    if(c.img&&c.placeholder&&c.placeholder.parentNode&&keepNative){
      c.img.className='full-start__background loaded';c.placeholder.parentNode.replaceChild(c.img,c.placeholder);
    }else if(c.img&&c.oldParent&&c.oldParent.parentNode){
      c.img.className='tvd-home-backdrop';c.oldParent.insertBefore(c.img,c.oldParent.firstChild);
    }
    drop(c.layer);toggle(c.root,'tvd-shared-hero-transfer',false);
  }
  function carryHome(activity,root,data){
    if(carry&&carry.activity===activity)return carry;
    if(carry)discardCarry(true);
    var preview=ctx.sharedHero&&ctx.sharedHero.preview(activity,data);
    if(!preview||!preview.back||!root||!root.insertBefore)return null;
    // The very IMG already decoded and displayed for the same title is
    // retained outside Native's loading body. No secondary URL or canvas.
    var layer=element('div','tvd-handoff-layer'),im=preview.back,old=im.parentNode;
    layer.style.top=-(root.getBoundingClientRect().top||0)+'px';layer.appendChild(im);
    root.insertBefore(layer,root.firstChild);root.classList.add('tvd-shared-hero-transfer');
    var c=carry={activity:activity,root:root,layer:layer,img:im,oldParent:old,preview:preview,confirmed:false};
    if(win.MutationObserver){
      c.observer=new win.MutationObserver(function(){
        if(carry===c&&!c.confirmed&&!root.classList.contains('activity--load')&&ctx.active()===activity)discardCarry(false);
      });
      c.observer.observe(root,{attributes:true,attributeFilter:['class']});
    }
    c.timer=win.setTimeout(function(){if(carry===c&&!c.confirmed)discardCarry(false);},10000);
    return c;
  }
  function guardCoveredBackground(c,full){
    // Native Full also asks for a small global blurry copy in onStart.
    // Only the exact stock background-only callback is redundant here.
    var modules=full&&full.components;if(!Array.isArray(modules))return;
    var signature=/^function(?:\s+onStart)?\s*\(\s*\)\s*\{\s*this\.props\.get\(['"]movie['"]\)\s*&&\s*[A-Za-z_$][\w$]*\.immediately\(\s*[A-Za-z_$][\w$]*\.cardImgBackgroundBlur\(\s*this\.props\.get\(['"]movie['"]\)\s*\)\s*\)\s*;?\s*\}$/;
    for(var i=0;i<modules.length;i++){
      var module=modules[i],old=module&&module.onStart;
      if(typeof old!=='function'||!signature.test(Function.prototype.toString.call(old)))continue;
      var replace=function(){if(carry===c&&c.confirmed&&this===full)return;return old.apply(this,arguments);};
      c.releaseBackground=function(){if(module.onStart===replace)module.onStart=old;};
      module.onStart=replace;break;
    }
  }
  // Native Full 3.5.3/3.5.8 has no cancellation check after Api.full.
  // A transport/extension may finish after Back popped the owner, and the
  // stale native completion calls activity.toggle(), stealing Home's focus.
  // At Activity.init wrap only this instance's exact stock onLoadFull call.
  // The externally visible API is restored in the same synchronous call;
  // only its two callbacks retain a reference to their original owner.
  function guardPending(page){
    var slide=page&&page.activity,full=slide&&slide.component,mods=full&&full.components;
    if(!L.Api||typeof L.Api.full!=='function'||!L.Activity||typeof L.Activity.all!=='function'||!Array.isArray(mods))return;
    for(var i=0;i<mods.length;i++){
      var mod=mods[i],nativeLoad=mod&&mod.onLoadFull;
      if(typeof nativeLoad!=='function')continue;
      var source=Function.prototype.toString.call(nativeLoad);
      if(!/^function(?:\s+onLoadFull)?\s*\(\s*\)/.test(source)||!/[\w$]+\.full\(\s*object\s*,\s*function/.test(source)||source.indexOf('.activity.loader(false)')<0||source.indexOf('.activity.toggle()')<0)continue;
      var once=function(){
        // Let subsequent independent extensions take control normally.
        if(mod.onLoadFull===once)mod.onLoadFull=nativeLoad;
        if(this!==full||!doc.body.classList.contains('tvd-theme'))return nativeLoad.apply(this,arguments);
        var original=L.Api.full,invoking=true;
        function alive(){
          if(page.activity!==slide||full.destroyed)return false;
          var all=L.Activity.all();
          // Native synchronous completion is allowed before create() puts
          // this initial owner on the activity stack. Back has started it.
          return !Array.isArray(all)||all.indexOf(page)>=0||invoking&&!slide.is_started;
        }
        function guard(fn){
          if(typeof fn!=='function')return fn;
          return function(){if(alive())return fn.apply(this,arguments);};
        }
        var wrapped=function(owner){
          if(owner!==page)return original.apply(this,arguments);
          var a=Array.prototype.slice.call(arguments);
          if(a.length>1)a[1]=guard(a[1]);if(a.length>2)a[2]=guard(a[2]);
          return original.apply(this,a);
        };
        L.Api.full=wrapped;
        try{return nativeLoad.apply(this,arguments);}finally{invoking=false;if(L.Api.full===wrapped)L.Api.full=original;}
      };
      mod.onLoadFull=once;break;
    }
  }
  function prepareFull(e,activity,root){
    if(!ctx.sharedHero||!e||e.type!=='start'||!e.data||!e.data.movie||!activity)return;
    var movie=e.data.movie,preview=ctx.sharedHero.preview(activity,movie);
    if(!preview||!preview.back||!permitted(movie)){if(carry&&carry.activity===activity)discardCarry(false);return;}
    var c=carryHome(activity,root,movie),host=e.body&&(e.body.nodeType?e.body:e.body[0]);
    if(!c||!host||c.img!==preview.back||!L.Utils||typeof L.Utils.imgLoad!=='function')return;
    if(!movie.backdrop_path&&!movie.background_image){
      // The authorized Full response can omit optional artwork while the same
      // source/ID preview already owns a working landscape. Retain that image.
      c.confirmed=true;if(c.observer)c.observer.disconnect();win.clearTimeout(c.timer);guardCoveredBackground(c,e.link);return;
    }
    clearLoaderHook();var original=L.Utils.imgLoad;
    // Native 3.5.3/3.5.8 sends full:start after permission checks and then
    // synchronously creates its own background placeholder. Intercept only
    // that exact node/owner, once, and restore the original function at once.
    var wrapper=function(image,url,loaded){
      var n=image&&(image.nodeType?image:image[0]);
      if(carry!==c||!n||!n.classList||!n.classList.contains('full-start__background')||!host.contains(n))
        return original.apply(this,arguments);
      restore();c.placeholder=n;c.confirmed=true;
      if(c.observer)c.observer.disconnect();win.clearTimeout(c.timer);
      n.classList.add('loaded');guardCoveredBackground(c,e.link);return undefined;
    };
    function restore(){if(L.Utils.imgLoad===wrapper)L.Utils.imgLoad=original;if(restoreImageLoader===restore)restoreImageLoader=null;}
    restoreImageLoader=restore;L.Utils.imgLoad=wrapper;
    win.setTimeout(function(){restore();if(carry===c&&!c.confirmed)discardCarry(false);},0);
  }
  function extraRatings(s,overlay){
    if(current!==s||!s.info||!ctx.ratings||ctx.active()!==s.activity)return;
    s.overlay=overlay;ctx.sharedHero.set(s.info,s.snapshot,overlay);tinyState(s);
  }
  // The native Full has finished, so we never delay permission checks,
  // native loading/error screens or actions. Only commit the decorative
  // image and noninteractive metadata once, at readiness or one deadline.
  function readyToPaint(s) {
    if (s===current && !s.initializing && !s.committed && s.ratingReady && s.logoReady &&
        s.artReady && (!s.artFailed || s.posterReady)) commit(s);
  }
  function commit(s) {
    if (s!==current || s.committed || ctx.active()!==s.activity) return;
    s.committed=true;win.clearTimeout(s.readyTimer);s.readyTimer=null;
    if (!s.logoReady && s.logo) {
      s.logo.onload=s.logo.onerror=null; // native title is final fallback for this visit
      toggle(s.hero,'tvd-has-logo',false);if(s.info){s.info.logo.hidden=true;s.info.words.hidden=false;}
    }
    if (!s.artReady) {
      s.artFailed=true;toggle(s.hero,'tvd-no-landscape',true);
      toggle(s.bg,'tvd-art-timeout',true);
    }
    if (s.artFailed && !s.posterReady) toggle(s.poster,'tvd-art-timeout',true);
    toggle(s.hero,'tvd-detail-pending',false);
    toggle(s.backdropHost,'tvd-stage-pending',false);
    drop(s.notice);s.notice=null;
    tinyState(s);
  }
  function startCommit(s) {
    s.initializing=false;
    readyToPaint(s);
    if (s.committed) return;
    toggle(s.hero,'tvd-detail-pending',true);
    if(!s.carry)toggle(s.backdropHost,'tvd-stage-pending',true);
    s.notice=element('div','tvd-detail-loading',(L.Lang && L.Lang.translate ? L.Lang.translate('loading') : '…')+'…');
    s.notice.setAttribute('role','status');s.right.appendChild(s.notice);
    s.readyTimer=win.setTimeout(function(){commit(s);},5000);
  }
  function hydrateRatings(s,e){
    if(!ctx.ratings)return;
    var data=s.movie, activity=s.activity, src=data.source||activity.source,
        identity=ctx.ratings.describe(data,src,activity.method);
    s.ratingIdentity=identity;
    // Only actual native full completion from the CUB provider may seed.
    if(identity && src==='cub' && activity.source==='cub' && e && e.type==='complite' && e.data && e.data.movie===data)
      ctx.ratings.observe(identity,data,'cub');
    var own={imdb:data.imdb_rating,kp:data.kp_rating};
    var coordinated=typeof ctx.ratings.ready==='function';
    s.ratingReady=!coordinated || ctx.ratings.ready(identity,own);
    var overlay=ctx.ratings.want('detail',identity,own,function(v){
      if(s!==current)return;
      if(s.committed && coordinated){
        // A scope/account reset may revoke a cached score. Otherwise cache
        // late results for the next visit, without a second visible paint.
        if(v===null)extraRatings(s,null);
        return;
      }
      extraRatings(s,v);
      s.ratingReady=!coordinated || ctx.ratings.ready(identity,own);
      readyToPaint(s);
    },false);
    extraRatings(s,overlay);
  }
  function olderOrGone(s) { return s !== current || !doc.documentElement.contains(s.hero); }
  function openDescription(s) {
    if (olderOrGone(s) || !L.Modal || !L.Modal.open) return;
    var content = element('div','about',s.text), closed = false;
    function close() {
      if (closed) return; closed = true; L.Modal.close();
      if (olderOrGone(s) || !s.owner.contains(s.more) || !doc.body.classList.contains('tvd-detail')) return;
      if (s.item) s.item.last = s.more;
      L.Controller.toggle('content');
    }
    L.Modal.open({title:s.movie.title || s.movie.name || '',html:$(content),size:'large',
      buttons:[{name:'OK',onSelect:close}],onBack:close});
  }
  function actionAvailable(n, play) {
    return n && n !== play && n.classList.contains('selector') && !n.classList.contains('hide') &&
      !n.classList.contains('tvd-source-replaced') && !n.classList.contains('tvd-suppressed-action') && !n.hidden && n.style.display !== 'none';
  }
  function firstAction(s, play, preferred) {
    if (actionAvailable(preferred,play) && preferred.parentNode === s.bar) return preferred;
    for (var i = 0; i < s.bar.children.length; i++) {
      var action = s.bar.children[i];
      if (actionAvailable(action,play)) return action;
    }
    return null;
  }
  function releaseReaction(s) {
    if (!s.reaction) return;
    toggle(s.reaction,'tvd-suppressed-action',false);
    if (s.reactionSelector) toggle(s.reaction,'selector',true);
    s.reaction = null; s.reactionSelector = false;
  }
  function hideReaction(s) {
    var reaction = s.bar.querySelector('.button--reaction');
    if (s.reaction && s.reaction !== reaction) releaseReaction(s);
    if (!reaction) return;
    if (!s.reaction) { s.reaction = reaction; s.reactionSelector = reaction.classList.contains('selector'); }
    if (reaction.classList.contains('selector')) s.reactionSelector = true;
    toggle(reaction,'tvd-suppressed-action',true);toggle(reaction,'selector',false);
    var alternative = firstAction(s,reaction,null);
    if (s.item && s.item.last === reaction) s.item.last = alternative;
    if (reaction.classList.contains('focus')) toggle(reaction,'focus',false);
  }
  function releaseWatch(s) {
    if (!s.watch) return;
    toggle(s.watch,'tvd-source-replaced',false);
    if (s.watchSelector) toggle(s.watch,'selector',true);
    s.watch = null; s.watchSelector = false; s.watchMenu = false;
  }
  function restoreExternalWatch(s) {
    var play=s.externalWatch;
    if (!play) return;
    toggle(play,'tvd-source-fallback',false);toggle(s.bar,'tvd-empty-capsule',false);
    var before=s.externalNext;
    s.bar.insertBefore(play,before && before.parentNode === s.bar ? before : s.bar.firstChild);
    s.externalWatch=null;s.externalNext=null;
  }
  function externalWatch(s,play,alternative) {
    releaseWatch(s);
    // If a third-party plugin has actually removed the native ellipsis,
    // the same native element remains available outside our action capsule.
    // No clone, no new control, no source loss and no empty glass surface.
    if (s.externalWatch !== play) {
      restoreExternalWatch(s);s.externalWatch=play;s.externalNext=play.nextSibling;
      s.right.appendChild(play);toggle(play,'tvd-source-fallback',true);
    }
    toggle(s.bar,'tvd-empty-capsule',!alternative);
    if (s.item && (!s.item.last || !s.hero.contains(s.item.last))) s.item.last=alternative || play;
  }
  function removeShortcut(s,id,fallback) {
    var button = s.shortcuts[id];
    if (!button) return;
    if (s.item && s.item.last === button) s.item.last = fallback;
    $(button).off('.tvd');drop(button);delete s.shortcuts[id];
  }
  function refreshSources(s) {
    hideReaction(s);
    var bar = s.bar, play = bar.querySelector('.button--play') || s.externalWatch, list = s.hero.querySelector('.buttons--container');
    if (!play || !list || (win.lampa_settings && win.lampa_settings.read_only) || play.classList.contains('button--kinopoisk')) {
      restoreExternalWatch(s);releaseWatch(s);
      removeShortcut(s,'torrent',play);removeShortcut(s,'trailer',play);
      return;
    }
    var count = 0, direct = 0, first = null;
    var priority = bar.querySelector('.button--priority');
    var keep = {}, preferred = L.Storage && L.Storage.get ? L.Storage.get('full_btn_priority','') : '';
    for (var i = 0; i < list.children.length; i++) {
      var real = list.children[i];
      if (!real.classList.contains('full-start__button') || real.classList.contains('hide') || real.classList.contains('shots-view-button')) continue;
      count++;
      var id = real.classList.contains('view--torrent') ? 'torrent' : real.classList.contains('view--trailer') ? 'trailer' : '';
      if (!id || keep[id]) continue;
      direct++; keep[id] = true;
      // If the user pinned this source, use the native priority button (including its long-press action).
      if (preferred && priority && L.Utils && L.Utils.hash &&
        String(L.Utils.hash($(real).clone().removeClass('focus').prop('outerHTML'))) === String(preferred)) {
        removeShortcut(s,id,priority);
        if (!first) first = priority;
        continue;
      }
      var button = s.shortcuts[id];
      if (!button) {
        button = element('div','full-start__button selector tvd-source');
        var icon = real.querySelector('svg');
        if (icon) button.appendChild(icon.cloneNode(true));
        var title = id === 'trailer' ? 'YouTube' : (locale() === 'ru' ? 'Торрент' : 'Torrent');
        button.appendChild(element('span','',title));
        button.setAttribute('aria-label',title);
        $(button).on('hover:enter.tvd',function () {
          var source = this.tvdSource;
          if (!olderOrGone(s) && source && list.contains(source) && !source.classList.contains('hide')) $(source).trigger('hover:enter');
        }).on('hover:focus.tvd hover:touch.tvd',function () { if (s.item) s.item.last = this; });
        var next = id === 'trailer' && s.shortcuts.torrent ? s.shortcuts.torrent : play;
        bar.insertBefore(button,next.parentNode === bar ? next.nextSibling : bar.firstChild); s.shortcuts[id] = button;
      }
      button.tvdSource = real;
      if (!first) first = button;
    }
    if (!keep.torrent) removeShortcut(s,'torrent',first || play);
    if (!keep.trailer) removeShortcut(s,'trailer',first || play);
    // The native Watch aggregates any third-party source and Android's add-source
    // action. Offer that same native command via the existing ellipsis menu if
    // needed; never create another button or drop a source from its native list.
    var android = L.Platform && L.Platform.is && L.Platform.is('android') && win.lampa_settings && win.lampa_settings.plugins_use;
    var needsMenu = count > direct || (!!count && android);
    var options = bar.querySelector('.button--options');
    var alternative = firstAction(s,play,first);
    var hidden = play.classList.contains('hide') || !!alternative && (!needsMenu || s.menuSupported && actionAvailable(options,play));
    if (s.watch && s.watch !== play) releaseWatch(s);
    if (!hidden) { externalWatch(s,play,alternative);return; }
    restoreExternalWatch(s);toggle(bar,'tvd-empty-capsule',!alternative);
    if (!s.watch) { s.watch = play;s.watchSelector = play.classList.contains('selector'); }
    s.watchMenu = !!needsMenu;
    if (play.classList.contains('selector')) s.watchSelector = true;
    var hadFocus = play.classList.contains('focus');
    toggle(play,'tvd-source-replaced',true);toggle(play,'selector',false);
    if (s.item && (s.item.last === play || !s.item.last || !s.hero.contains(s.item.last))) s.item.last = alternative || (s.more && !s.more.classList.contains('hide') ? s.more : null);
    if (hadFocus && s.item && alternative) {
      toggle(play,'focus',false);
      // Normal native toggle reconstructs its collection right after groupButtons.
      // A late standalone groupButtons can also arrive from a source plug-in.
      var ctrl = L.Controller && L.Controller.enabled && L.Controller.enabled();
      if (ctrl && ctrl.controller && ctrl.controller.link === s.item && L.Controller.collectionSet && L.Controller.collectionFocus) {
        L.Controller.collectionSet(s.item.html);L.Controller.collectionFocus(alternative,s.item.html);
      }
    }
  }
  // Hide only the explicitly named native Full sections. Their descriptors,
  // loaded item instances, callbacks and movie metadata stay in native Lampa.
  function hiddenSection(name) { return name === 'description' || name === 'discuss' || name === 'metadata_chart' || name === 'metadata_tags'; }
  function rowName(row) { return Array.isArray(row) ? row[0] : row; }
  function rowNode(item) { return item && item.render && item.render(true); }
  function markSection(s,item,name) {
    if (!s.rowsModule || !hiddenSection(name)) return;
    var node = rowNode(item);
    if (!node || !node.classList || node.classList.contains('tvd-suppressed-row')) return;
    toggle(node,'tvd-suppressed-row',true);s.hiddenRows.push(node);
  }
  function rowSuppressed(item) {
    var node = rowNode(item);
    return !!(node && node.classList && node.classList.contains('tvd-suppressed-row'));
  }
  function moveRows(s,direction) {
    var full = s.full, original = Math.max(0,Number(full.active)||0), i = original+direction;
    var builds = 0;
    while (true) {
      while (i >= 0 && i < full.items.length && rowSuppressed(full.items[i])) i += direction;
      if (i < 0) { full.active=0; L.Controller.toggle('head');return; }
      if (i < full.items.length) { full.active=i; full.items[i].toggle();return; }
      // On TV the native Full lazily builds a few rows. If the last
      // materialized row was hidden, ask its original scroll handler for
      // the next bounded native portion; never remove a row from items/rows.
      if (direction > 0 && builds < 3 && full.rows && full.items.length < full.rows.length && full.emit) {
        var before = full.items.length;
        full.active = Math.max(original,before-1);builds++;
        try { full.emit('scroll',original > 0 ? 1 : 0); }
        finally { full.active=original; }
        if (full.items.length > before) continue;
      }
      full.active=original;
      if (full.items[original] && !rowSuppressed(full.items[original])) full.items[original].toggle();
      return;
    }
  }
  function attachSections(s,full) {
    if (!full || !full.use || !full.unuse || !Array.isArray(full.items) || !Array.isArray(full.rows)) return;
    // Do not steal a third-party controller's existing only-event handler.
    var modules = full.components || [];
    for (var k = 0; k < modules.length; k++) if (modules[k].onlyDown || modules[k].onlyUp) return;
    s.full=full;s.hiddenRows=[];
    s.rowsModule={onlyDown:function(){moveRows(s,1);},onlyUp:function(){moveRows(s,-1);}};
    if(s.carry)s.rowsModule.onScroll=function(){if(current===s)toggle(s.carry.layer,'dim',Number(full.active)>0);};
    full.use(s.rowsModule);
    for (var i = 0; i < full.items.length; i++) markSection(s,full.items[i],rowName(full.rows[i]));
  }
  function restoreSections(s) {
    if (s.full && s.rowsModule) s.full.unuse(s.rowsModule);
    if (s.hiddenRows) for (var i = 0; i < s.hiddenRows.length; i++) toggle(s.hiddenRows[i],'tvd-suppressed-row',false);
    s.full=null;s.rowsModule=null;s.hiddenRows=null;
  }
  function nativeSourcesMenu(s,e) {
    if (olderOrGone(s) || !s.watchMenu || !s.watch || !e || e.type !== 'options' || e.link !== s.item ||
      !Array.isArray(e.options) || ctx.active() !== s.activity) return;
    for (var i = 0; i < e.options.length; i++) if (e.options[i] && e.options[i].tvdSources) return;
    e.options.push({tvdSources:true,title:locale() === 'ru' ? 'Источники' : 'Sources',onSelect:function () {
      if (olderOrGone(s) || ctx.active() !== s.activity) return;
      L.Controller.toggle('content');
      if (current === s && s.watchMenu && s.watch) $(s.watch).trigger('hover:enter');
    }});
  }
  function useItem(s,item) {
    if (!item || s.item === item || !item.use || !item.unuse) return;
    if (s.item && s.module) s.item.unuse(s.module);
    s.item = item;
    s.module = {onGroupButtons:function () { if (current === s) refreshSources(s); },
      onDestroy:function () { if (current === s) destroy(); }};
    item.use(s.module);refreshSources(s);
  }
  // Lampa keeps the old activity in the DOM while it fades out. This marker
  // belongs to the existing native slide, not a second render. CSS masks
  // the outgoing slide only once it is inactive; the active loader and
  // permission/error screens are never hidden.
  function slideOf(n) {
    while (n && n !== doc.body) {
      if (n.classList && n.classList.contains('activity')) return n;
      n=n.parentElement;
    }
    return null;
  }
  function destroy(keepCarry) {
    if(!keepCarry&&carry)discardCarry(true);
    if(ctx.ratings)ctx.ratings.cancel('detail');
    var s = current; if (!s) return;
    win.clearTimeout(s.readyTimer);drop(s.notice);
    if(s.poster){s.poster.removeEventListener('load',s.posterSettled,false);s.poster.removeEventListener('error',s.posterSettled,false);}
    toggle(s.poster,'tvd-art-timeout',false);toggle(s.bg,'tvd-art-timeout',false);
    toggle(s.hero,'tvd-detail-pending',false);toggle(s.backdropHost,'tvd-stage-pending',false);
    current = null;
    if (scheduled) { caf.call(win,scheduled); scheduled = 0; }
    if (s.item && s.module) s.item.unuse(s.module);
    if (s.logo) { s.logo.onload = s.logo.onerror = null; drop(s.logo); }
    if (s.bg) { s.bg.removeEventListener('error',s.fail,false);s.bg.removeEventListener('load',s.loaded,false); }
    if (s.more) { $(s.more).off('.tvd');drop(s.more); }
    if(s.info)drop(s.info.root);else drop(s.summary);drop(s.optionsCaption);
    restoreExternalWatch(s);toggle(s.bar,'tvd-empty-capsule',false);toggle(s.bar,'tvd-pointer-actions',false);
    var play = s.bar.querySelector('.button--play');
    if (s.optionsListener && L.Listener && L.Listener.remove) L.Listener.remove('full',s.optionsListener);
    restoreSections(s);releaseReaction(s);releaseWatch(s);removeShortcut(s,'torrent',play);removeShortcut(s,'trailer',play);
    if (s.slide && s.slide.classList.contains('activity--active')) toggle(s.slide,'tvd-detail-slide',false);
    toggle(s.hero,'tvd-feature',false);toggle(s.hero,'tvd-has-logo',false);toggle(s.hero,'tvd-no-landscape',false);
    toggle(s.hero,'tvd-real-reactions',false);toggle(s.backdropHost,'tvd-feature-backdrop',false);toggle(s.bg,'tvd-feature-art',false);toggle(s.bar,ctx.material,false);
    s.right.style.fontSize = s.initialFont;s.right.style.top=s.initialTop;s.hero.style.minHeight = s.initialMin;
    if (s.item && s.item.last === s.more) s.item.last = play;
    if (s.kp) s.kp.textContent = s.oldKP;
    win.removeEventListener('resize',s.resize,false);
  }
  function update(activity,root,reason,e) {
    if (!activity || activity.component !== 'full') { destroy();return; }
    var item = nativeItem(activity,e);
    // Without native full events, e.g. a restricted/Kinopoisk card, do not decorate it on initial load.
    var data = (e && e.data && e.data.movie) || (current && current.activity===activity && current.movie) || (item && item.card) || activity.card;
    if (!permitted(data)) { destroy();return; }
    if(!current&&reason!=='full:complite'&&ctx.sharedHero&&root&&root.classList.contains('activity--load'))carryHome(activity,root,data);
    var host = (e && e.body && e.body[0]) || root;
    var hero = (item && item.html && item.html[0]) || (host && host.querySelector('.full-start-new'));
    if (!hero || !hero.classList || !hero.classList.contains('full-start-new')) return;
    if (reason !== 'full:complite' && !hero.tvdApprovedFull) return;
    if (current && current.hero === hero) {
      if (item) useItem(current,item);
      if (reason === 'resize') tinyState(current,true);
      return;
    }
    var authorizedItem = item;
    if (!authorizedItem) return;
    var bg = host && host.querySelector('.full-start__background');
    if (!bg && root) bg=root.querySelector('.full-start__background');
    // Native Full removes its background IMG when the source has no landscape.
    // Completion, not successful image transport, authorizes this layout.
    var right = hero.querySelector('.full-start-new__right'), bar = hero.querySelector('.full-start-new__buttons');
    if (!right || !bar) return;
    var borrowed=carry&&carry.activity===activity&&carry.confirmed?carry:null;
    if(carry&&!borrowed)discardCarry(false);
    destroy(!!borrowed);
    var prepared=ctx.sharedHero&&ctx.sharedHero.preview(activity,data);
    var s = current = {activity:activity,movie:data,owner:hero,hero:hero,bg:bg,backdropHost:bg ? bg.parentElement : null,right:right,bar:bar,shortcuts:{},h:0,
      initializing:true,committed:false,logoReady:true,ratingReady:true,artReady:false,posterReady:true,artFailed:false,
      carry:borrowed,initialFont:right.style.fontSize,initialTop:right.style.top,initialMin:hero.style.minHeight,text:typeof data.overview === 'string' ? data.overview : '',
      tv:!!(L.Platform && L.Platform.is && (L.Platform.is('tizen') || L.Platform.is('webos') || L.Platform.is('orsay') || L.Platform.is('android') && L.Platform.screen && L.Platform.screen('tv')))};
    // Native completion is not emitted for restricted cards. Only a previously eligible
    // retained native root may be decorated again on Back or orientation change.
    hero.tvdApprovedFull = true;
    s.slide=slideOf(hero);toggle(s.slide,'tvd-detail-slide',true);
    setStyle(s.right,'fontSize',unitFor(s)+'px');
    toggle(s.backdropHost,'tvd-feature-backdrop',!borrowed);toggle(hero,'tvd-feature',true);toggle(bg,'tvd-feature-art',true);toggle(bar,ctx.material,true);
    if(ctx.sharedHero){s.info=ctx.sharedHero.make(right);s.info.root.classList.add('tvd-detail-info');s.snapshot=ctx.sharedHero.fromFull(data,activity,prepared&&prepared.job);s.summary=s.info.overview;ctx.sharedHero.set(s.info,s.snapshot,null);}
    // Only the native mouse mode transfers focus on enter/leave. A single
    // inline caption may expand here without skipping an adjacent action.
    toggle(bar,'tvd-pointer-actions',!!(L.Storage && L.Storage.field && L.Storage.field('navigation_type') === 'mouse' &&
      !(L.Utils && L.Utils.isTouchDevice && L.Utils.isTouchDevice())));
    var options = bar.querySelector('.button--options');
    if (bar.classList.contains('tvd-pointer-actions') && options && !options.querySelector('span')) {
      s.optionsCaption=element('span','tvd-options-caption',L.Lang && L.Lang.translate ? L.Lang.translate('more') : locale() === 'ru' ? 'Ещё' : 'More');
      options.appendChild(s.optionsCaption);
    }
    toggle(hero,'tvd-real-reactions',false);
    s.kp = hero.querySelector('.rate--kp > div:last-child');
    if (s.kp && s.kp.textContent === 'KP' && locale() === 'ru') {s.oldKP='KP';s.kp.textContent='КП';} else s.kp=null;
    hydrateRatings(s,e);
    // Failed or missing artwork must not tear down actions or restore the
    // classic card on top of a movie that is already safe to show. Use only
    // the existing native poster, and a quiet gradient if it too is absent.
    s.poster=hero.querySelector('.full--poster');
    if(s.poster && !doc.body.classList.contains('card--no-cover') && !doc.body.classList.contains('no--poster')){
      s.posterSettled=function(){
        if(s!==current || s.committed)return;
        // Poster has a native fallback URL after error. Wait for that image,
        // not an intermediate failed transport; no extra requests are made.
        if(!s.poster.complete)return;
        s.posterReady=true;readyToPaint(s);
      };
      s.posterReady=!!s.poster.complete;
      s.poster.addEventListener('load',s.posterSettled,false);s.poster.addEventListener('error',s.posterSettled,false);
    }
    s.fail = function () {
      if (current !== s || s.committed) return;
      s.artReady=s.artFailed=true;
      toggle(hero,'tvd-no-landscape',true);readyToPaint(s);
    };
    // Lampa's own imgLoad swaps a failed URL to img_broken.svg. Its
    // successful load must not promote the placeholder to a real backdrop.
    function isPlaceholder(){return /(?:^|\/)img_broken\.svg(?:[?#]|$)/i.test(bg.getAttribute('src') || '');}
    s.loaded = function () {
      if (current !== s || s.committed || s.artFailed) return;
      if(isPlaceholder() || !bg.naturalWidth){s.fail();return;}
      s.artReady=true;readyToPaint(s);
    };
    if(s.carry){s.artReady=true;}else if (bg) {
      bg.addEventListener('error',s.fail,false);bg.addEventListener('load',s.loaded,false);
      if (isPlaceholder() || bg.complete && bg.getAttribute('src') && !bg.naturalWidth) s.fail();
      else if(bg.complete && bg.naturalWidth)s.loaded();
    } else s.fail();
    if(s.info){
      var url=s.snapshot.logo, readyLogo=prepared&&prepared.logo;
      s.logo=s.info.logo;
      if(url&&readyLogo&&readyLogo.getAttribute('data-tvd-url')===url&&readyLogo.complete&&readyLogo.naturalWidth){
        s.info.title.replaceChild(readyLogo,s.logo);s.logo=s.info.logo=readyLogo;readyLogo.hidden=false;s.info.words.hidden=true;
        toggle(hero,'tvd-has-logo',true);
      }else if(url){
        s.logoReady=false;
        function logoDone(ok){
          if(current!==s||s.committed)return;
          s.logoReady=true;s.logo.hidden=!ok;s.info.words.hidden=ok;toggle(hero,'tvd-has-logo',ok);readyToPaint(s);
        }
        s.logo.onload=function(){logoDone(!!s.logo.naturalWidth);};s.logo.onerror=function(){logoDone(false);};s.logo.src=url;
        if(s.logo.complete)logoDone(!!s.logo.naturalWidth);
      }
    }
    if(s.text){
      s.more=element('div','selector tvd-more hide','Полное описание ›');
      right.appendChild(s.more);$(s.more).on('hover:enter.tvd',function(){openDescription(s);}).on('hover:focus.tvd',function(){if(s.item)s.item.last=s.more;});
    }
    s.menuSupported=!!(L.Listener && L.Listener.follow && L.Listener.remove);
    if (s.menuSupported) {
      s.optionsListener=function(e) {
        if (current !== s || !e) return;
        if (e.type === 'build' && e.link === s.full) markSection(s,e.item,e.name);
        else nativeSourcesMenu(s,e);
      };
      L.Listener.follow('full',s.optionsListener);
    }
    attachSections(s,e && e.type === 'complite' && e.link || activity.activity && activity.activity.component);
    useItem(s,authorizedItem);
    s.resize=function(){ if (!permitted(s.movie)) { destroy();return; } tinyState(s,true); };
    // Full completion precedes native loader(false). Size an attached hero
    // within this same turn: an rAF-only height can expose the short native
    // layout for one frame when the activity/loading animation starts.
    if (s.slide && s.slide.clientHeight) {
      s.h=geometry(s);
      if (s.h) setStyle(s.hero,'minHeight',s.h+'px');
    }
    win.addEventListener('resize',s.resize,false);tinyState(s);startCommit(s);
  }
  ctx.refreshDetailInfo=function(){if(current)tinyState(current,true);};
  return {update:update,destroy:destroy,prepareFull:prepareFull,guardPending:guardPending,cancelTransfer:function(){discardCarry(false);}};
}
