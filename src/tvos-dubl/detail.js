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
  function artwork(movie) {
    var imgs = movie.images || {}, list = imgs.logos || [], picked, i;
    var lang = locale();
    for (i = 0; i < list.length; i++) {
      if (!list[i] || !list[i].file_path) continue;
      if (!picked || list[i].iso_639_1 === lang) picked = list[i];
      if (list[i].iso_639_1 === lang) break;
    }
    var path = picked ? picked.file_path : movie.logo_path || movie.title_logo || '';
    if (typeof path !== 'string' || !path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    if (/^\/(?!\/)/.test(path) && L.Api && L.Api.img) return L.Api.img(path, 'w500');
    return '';
  }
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
    // All layout requests in this frame use the same mounted hero.
    // A logo load changes text space, not the native scroll viewport.
    if (resized) s.h = 0;
    if (scheduled) return;
    scheduled = raf.call(win,function () {
      scheduled = 0;
      if (s !== current || !s.hero.parentElement) return;
      var h = s.h || (s.h = geometry(s));
      if (!h) return;
      // Font sizing is applied before first insertion. Native touch scrolling can
      // change the available width after setting the minimum height; retain its
      // original measurement order. TV/desktop use hidden-overflow Scroll.
      var min = h + 'px', font = unitFor(s) + 'px';
      var touch = doc.body.classList.contains('touch-device');
      if (touch) setStyle(s.hero,'minHeight',min);
      setStyle(s.right,'fontSize',font);
      if (s.summary) {
        var line = parseFloat(win.getComputedStyle(s.summary).lineHeight) || unitFor(s) * 1.5;
        var visible = s.summary.clientHeight, total = s.summary.scrollHeight;
        var used = s.right.offsetHeight - s.summary.offsetHeight - (s.more && s.more.offsetHeight || 0);
        var can = Math.max(1,Math.min(10,Math.floor((h - h*.1 - used) / line)));
        var previous = Number(s.summary.style.webkitLineClamp) || 5;
        // Most engines expose full text scrollHeight behind a clamp. A WebView
        // that reports only the old visible height needs an exact second read.
        var fallback = previous !== can && total <= visible + 1 && visible >= Math.round(previous*line) - 1;
        var over;
        if (fallback) {
          setStyle(s.summary,'webkitLineClamp',String(can));
          over = s.summary.scrollHeight > s.summary.clientHeight + 1;
        } else {
          over = total > Math.round(can*line) + 1;
        }
        setStyle(s.summary,'webkitLineClamp',String(over && can > 1 ? can - 1 : can));
        toggle(s.more,'hide',!over);
      }
      if (!touch) setStyle(s.hero,'minHeight',min);
    });
  }
  function decorateRatingMarks(s) {
    if (typeof createTVOSRatingMark !== 'function') return;
    var types=[['tmdb','TMDB'],['imdb','IMDb'],['kp','КП']];
    s.ratingMarks=[];
    for (var i=0;i<types.length;i++) {
      var type=types[i],label=s.hero.querySelector('.rate--'+type[0]+' > div + div');
      if (!label || !label.parentNode) continue;
      var mark=createTVOSRatingMark(doc,type[1],label.textContent);
      if (!mark) continue;
      label.parentNode.insertBefore(mark,label.nextSibling);
      toggle(label,'tvd-rating-label-hidden',true);
      s.ratingMarks.push({label:label,mark:mark});
    }
  }
  function clearExtraRatings(s){
    if(!s||!s.extraRatings)return;
    drop(s.extraRatings.imdb);drop(s.extraRatings.kp);
    s.extraRatings=null;
  }
  function extraRatings(s,overlay){
    if(current!==s||!s.hero||!ctx.ratings||!ctx.active()||ctx.active()!==s.activity)return;
    s.extraRatings=s.extraRatings||{};
    var list=[['imdb','IMDb','imdb_rating'],['kp','КП','kp_rating']];
    for(var i=0;i<list.length;i++){
      var d=list[i], key=d[0], saved=s.extraRatings[key], host=s.hero.querySelector('.rate--'+key);
      var val=!ctx.ratings.value(s.movie[d[2]])&&overlay&&overlay[key];
      // The native chips and their data remain untouched, including hidden
      // placeholders. Insert/remove only our locally labelled missing rating.
      if(!val||!host||!host.parentNode||!host.classList.contains('hide')){
        if(saved)drop(saved);delete s.extraRatings[key];continue;
      }
      if(!saved){
        saved=element('div','full-start__rate tvd-enriched-rate');
        var n=element('div','tvd-enriched-number',val);saved.appendChild(n);
        saved.appendChild(createTVOSRatingMark(doc,d[1]));
        host.parentNode.insertBefore(saved,host.nextSibling);s.extraRatings[key]=saved;
      }else if(saved.firstChild.textContent!==val)saved.firstChild.textContent=val;
    }
    tinyState(s);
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
      toggle(s.hero,'tvd-has-logo',false);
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
    toggle(s.backdropHost,'tvd-stage-pending',true);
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
  function restoreRatingMarks(s) {
    if (!s.ratingMarks) return;
    for (var i=0;i<s.ratingMarks.length;i++) {
      var pair=s.ratingMarks[i];
      var img=pair.mark.querySelector('img');if(img) img.onerror=null;
      drop(pair.mark);toggle(pair.label,'tvd-rating-label-hidden',false);
    }
    s.ratingMarks=null;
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
  function destroy() {
    if(ctx.ratings)ctx.ratings.cancel('detail');
    var s = current; if (!s) return;
    clearExtraRatings(s);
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
    drop(s.summary);drop(s.optionsCaption);
    restoreExternalWatch(s);toggle(s.bar,'tvd-empty-capsule',false);toggle(s.bar,'tvd-pointer-actions',false);
    var play = s.bar.querySelector('.button--play');
    if (s.optionsListener && L.Listener && L.Listener.remove) L.Listener.remove('full',s.optionsListener);
    restoreSections(s);releaseReaction(s);releaseWatch(s);removeShortcut(s,'torrent',play);removeShortcut(s,'trailer',play);
    if (s.slide && s.slide.classList.contains('activity--active')) toggle(s.slide,'tvd-detail-slide',false);
    toggle(s.hero,'tvd-feature',false);toggle(s.hero,'tvd-has-logo',false);toggle(s.hero,'tvd-no-landscape',false);
    toggle(s.hero,'tvd-real-reactions',false);toggle(s.backdropHost,'tvd-feature-backdrop',false);toggle(s.bg,'tvd-feature-art',false);toggle(s.bar,ctx.material,false);
    s.right.style.fontSize = s.initialFont;s.hero.style.minHeight = s.initialMin;
    if (s.item && s.item.last === s.more) s.item.last = play;
    restoreRatingMarks(s);
    if (s.kp) s.kp.textContent = s.oldKP;
    win.removeEventListener('resize',s.resize,false);
  }
  function update(activity,root,reason,e) {
    if (!activity || activity.component !== 'full') { destroy();return; }
    var item = nativeItem(activity,e);
    // Without native full events, e.g. a restricted/Kinopoisk card, do not decorate it on initial load.
    var data = (e && e.data && e.data.movie) || (current && current.activity===activity && current.movie) || (item && item.card) || activity.card;
    if (!permitted(data)) { destroy();return; }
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
    destroy();
    var s = current = {activity:activity,movie:data,owner:hero,hero:hero,bg:bg,backdropHost:bg ? bg.parentElement : null,right:right,bar:bar,shortcuts:{},h:0,
      initializing:true,committed:false,logoReady:true,ratingReady:true,artReady:false,posterReady:true,artFailed:false,
      initialFont:right.style.fontSize,initialMin:hero.style.minHeight,text:typeof data.overview === 'string' ? data.overview : '',
      tv:!!(L.Platform && L.Platform.is && (L.Platform.is('tizen') || L.Platform.is('webos') || L.Platform.is('orsay') || L.Platform.is('android') && L.Platform.screen && L.Platform.screen('tv')))};
    // Native completion is not emitted for restricted cards. Only a previously eligible
    // retained native root may be decorated again on Back or orientation change.
    hero.tvdApprovedFull = true;
    s.slide=slideOf(hero);toggle(s.slide,'tvd-detail-slide',true);
    setStyle(s.right,'fontSize',unitFor(s)+'px');
    toggle(s.backdropHost,'tvd-feature-backdrop',true);toggle(hero,'tvd-feature',true);toggle(bg,'tvd-feature-art',true);toggle(bar,ctx.material,true);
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
    decorateRatingMarks(s);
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
    if (bg) {
      bg.addEventListener('error',s.fail,false);bg.addEventListener('load',s.loaded,false);
      if (isPlaceholder() || bg.complete && bg.getAttribute('src') && !bg.naturalWidth) s.fail();
      else if(bg.complete && bg.naturalWidth)s.loaded();
    } else s.fail();
    var title = right.querySelector('.full-start-new__title'), url = artwork(data);
    if (title && url) {
      s.logoReady=false;
      s.logo = element('img','tvd-feature-logo');s.logo.alt = data.title || data.name || '';
      s.logo.onload = function () {
        if (current !== s || s.committed) return;
        s.logoReady=true;toggle(hero,'tvd-has-logo',!!s.logo.naturalWidth);readyToPaint(s);
      };
      s.logo.onerror = function () {
        if (current !== s || s.committed) return;
        s.logoReady=true;toggle(hero,'tvd-has-logo',false);readyToPaint(s);
      };
      right.insertBefore(s.logo,title);s.logo.src=url;
      if(s.logo.complete){if(s.logo.naturalWidth)s.logo.onload();else s.logo.onerror();}
    }
    if (s.text) {
      s.summary=element('div','tvd-overview',s.text);right.appendChild(s.summary);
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
  return {update:update,destroy:destroy};
}
