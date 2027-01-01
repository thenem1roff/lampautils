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
  function refreshSources(s) {
    var bar = s.bar, play = bar.querySelector('.button--play'), list = s.hero.querySelector('.buttons--container');
    if (!play || !list || (win.lampa_settings && win.lampa_settings.read_only) || play.classList.contains('button--kinopoisk')) return;
    var count = 0, direct = 0, first = null;
    var priority = bar.querySelector('.button--priority');
    var keep = {}, preferred = L.Storage && L.Storage.get ? L.Storage.get('full_btn_priority','') : '';
    for (var i = 0; i < list.children.length; i++) {
      var real = list.children[i];
      if (!real.classList.contains('full-start__button') || real.classList.contains('hide')) continue;
      count++;
      var id = real.classList.contains('view--torrent') ? 'torrent' : real.classList.contains('view--trailer') ? 'trailer' : '';
      if (!id || keep[id]) continue;
      direct++; keep[id] = true;
      // If the user pinned this source, use the native priority button (including its long-press action).
      if (preferred && priority && L.Utils && L.Utils.hash &&
        String(L.Utils.hash($(real).clone().removeClass('focus').prop('outerHTML'))) === String(preferred)) {
        if (s.shortcuts[id]) {drop(s.shortcuts[id]); delete s.shortcuts[id];}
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
        bar.insertBefore(button,next.nextSibling); s.shortcuts[id] = button;
      }
      button.tvdSource = real;
      if (!first) first = button;
    }
    ['torrent','trailer'].forEach(function (id) {
      var obsolete = s.shortcuts[id];
      if (obsolete && !keep[id]) { if (s.item && s.item.last === obsolete) s.item.last = first || play;
        $(obsolete).off('.tvd');drop(obsolete);delete s.shortcuts[id];}
    });
    // Preserve native Android add-source entry, third-party playback actions and hidden source nodes.
    var android = L.Platform && L.Platform.is && L.Platform.is('android') && win.lampa_settings && win.lampa_settings.plugins_use;
    var redundant = !!count && direct === count && !android;
    toggle(play,'tvd-source-replaced',redundant);
    if (redundant && s.item && (s.item.last === play || !s.item.last)) s.item.last = first;
  }
  function useItem(s,item) {
    if (!item || s.item === item || !item.use || !item.unuse) return;
    if (s.item && s.module) s.item.unuse(s.module);
    s.item = item;
    s.module = {onGroupButtons:function () { if (current === s) refreshSources(s); },
      onDestroy:function () { if (current === s) destroy(); }};
    item.use(s.module);refreshSources(s);
  }
  function destroy() {
    var s = current; if (!s) return;
    current = null;
    if (scheduled) { caf.call(win,scheduled); scheduled = 0; }
    if (s.item && s.module) s.item.unuse(s.module);
    if (s.logo) { s.logo.onload = s.logo.onerror = null; drop(s.logo); }
    if (s.bg) s.bg.removeEventListener('error',s.fail,false);
    if (s.more) { $(s.more).off('.tvd');drop(s.more); }
    drop(s.summary);
    var play = s.bar.querySelector('.button--play');
    ['torrent','trailer'].forEach(function (id) { var b=s.shortcuts[id];if (b) { if (s.item && s.item.last===b) s.item.last=play;$(b).off('.tvd'); drop(b); } });
    toggle(play,'tvd-source-replaced',false);toggle(s.hero,'tvd-feature',false);toggle(s.hero,'tvd-has-logo',false);
    toggle(s.hero,'tvd-real-reactions',false);toggle(s.backdropHost,'tvd-feature-backdrop',false);toggle(s.bg,'tvd-feature-art',false);toggle(s.bar,ctx.material,false);
    s.right.style.fontSize = s.initialFont;s.hero.style.minHeight = s.initialMin;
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
    if (!bg || bg.complete && bg.getAttribute('src') && !bg.naturalWidth) return;
    var right = hero.querySelector('.full-start-new__right'), bar = hero.querySelector('.full-start-new__buttons');
    if (!right || !bar) return;
    destroy();
    var s = current = {activity:activity,movie:data,owner:hero,hero:hero,bg:bg,backdropHost:bg.parentElement,right:right,bar:bar,shortcuts:{},h:0,
      initialFont:right.style.fontSize,initialMin:hero.style.minHeight,text:typeof data.overview === 'string' ? data.overview : '',
      tv:!!(L.Platform && L.Platform.is && (L.Platform.is('tizen') || L.Platform.is('webos') || L.Platform.is('orsay') || L.Platform.is('android') && L.Platform.screen && L.Platform.screen('tv')))};
    // Native completion is not emitted for restricted cards. Only a previously eligible
    // retained native root may be decorated again on Back or orientation change.
    hero.tvdApprovedFull = true;
    setStyle(s.right,'fontSize',unitFor(s)+'px');
    toggle(bg.parentElement,'tvd-feature-backdrop',true);toggle(hero,'tvd-feature',true);toggle(bg,'tvd-feature-art',true);toggle(bar,ctx.material,true);
    toggle(hero,'tvd-real-reactions',!!hero.querySelector('.full-start-new__reactions [class]'));
    s.kp = hero.querySelector('.rate--kp > div:last-child');
    if (s.kp && s.kp.textContent === 'KP' && locale() === 'ru') {s.oldKP='KP';s.kp.textContent='КП';} else s.kp=null;
    s.fail = function () { if (current === s) {hero.tvdApprovedFull=false;destroy();} };
    bg.addEventListener('error',s.fail,false);
    var title = right.querySelector('.full-start-new__title'), url = artwork(data);
    if (title && url) {
      s.logo = element('img','tvd-feature-logo');s.logo.alt = data.title || data.name || '';
      s.logo.onload = function () { if (current === s && s.logo.naturalWidth) {toggle(hero,'tvd-has-logo',true);tinyState(s);} };
      s.logo.onerror = function () { if (current === s) toggle(hero,'tvd-has-logo',false); };
      right.insertBefore(s.logo,title);s.logo.src=url;
    }
    if (s.text) {
      s.summary=element('div','tvd-overview',s.text);right.appendChild(s.summary);
      s.more=element('div','selector tvd-more hide','Полное описание ›');
      right.appendChild(s.more);$(s.more).on('hover:enter.tvd',function(){openDescription(s);}).on('hover:focus.tvd',function(){if(s.item)s.item.last=s.more;});
    }
    useItem(s,authorizedItem);
    s.resize=function(){ if (!permitted(s.movie)) { destroy();return; } tinyState(s,true); };
    win.addEventListener('resize',s.resize,false);tinyState(s);
  }
  return {update:update,destroy:destroy};
}
