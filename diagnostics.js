/* LampaUtils — Диагностика 2.0.2. Manual diagnostic runner. */
(function (L, win, doc) {
  'use strict';
  if (!L || !L.SettingsApi || win.__lampautilsDiagnostics) return;
  win.__lampautilsDiagnostics = true;
  var VERSION = '2.0.2';
  var component = 'lampautils_diagnostics', running = false, report = null;

  // ================================================================
  // BEGIN DIAGNOSTIC TASK — change only this block for each investigation.
  // run(ctx) returns a JSON-compatible result or a Promise/thenable.
  // ctx.log(value): append intermediate measurements to the report.
  // ctx.onCleanup(fn): release observers, timers, event listeners, etc.
  // ctx.isCancelled(): stop asynchronous work after completion/timeout.
  // Do not collect credentials, account data or full authenticated URLs.
  // ================================================================
  var TASK = {
    id: 'torrserver-preload-1',
    title: 'Проверка ожидания предзагрузки TorrServer',
    timeoutMs: 95000,
    run: function (ctx) {
      var app = ctx.Lampa, w = ctx.window, started = Date.now();
      var requests = [], launches = [], listeners = [], server = {status:'unavailable'};
      var finished = false, finishAt = 0, net;
      function field(key) {
        try {
          var v = app.Storage.field(key);
          return typeof v === 'boolean' || typeof v === 'number' || typeof v === 'string' ? v : null;
        } catch (e) { return null; }
      }
      function safeCall(obj, key) {
        try { return typeof obj[key] === 'function' ? !!obj[key]() : null; } catch (e) { return null; }
      }
      function number(value) {
        return typeof value === 'number' && isFinite(value) && value >= 0 ? value : null;
      }
      var ts = app.Torserver || {}, base;
      try { base = typeof ts.url === 'function' ? new w.URL(ts.url()) : null; } catch (e) {}
      if (base && !/^https?:$/.test(base.protocol)) base = null;
      function streamKind(raw) {
        if (!base) return null;
        try {
          var u = new w.URL(String(raw), w.location.href);
          var prefix = base.pathname.replace(/\/$/, '');
          if (u.origin !== base.origin) return null;
          if (u.pathname.indexOf(prefix + '/gst/') === 0) return 'gst';
          if (u.pathname.indexOf(prefix + '/stream/') !== 0) return null;
          if (u.searchParams.has('preload')) return 'preload';
          if (u.searchParams.has('stat')) return 'stat';
          if (u.searchParams.has('play')) return 'play';
          return 'stream_other';
        } catch (e) { return null; }
      }
      var flags = {wait_preload:field('torrserver_preload'), gstreamer_setting:field('torrserver_gts'),
        gstreamer_active:safeCall(ts,'gstWork'), server_configured:!!base};
      var xhr = w.XMLHttpRequest && w.XMLHttpRequest.prototype;
      var player = app.Player;
      var open = xhr && xhr.open, play = player && player.play;
      function result() {
        return {flags:flags, server_settings:server, observation:{xhr:!!open,player:!!play},
          requests:requests, player_launches:launches};
      }
      // Only observe real requests made by Lampa; no synthetic stream requests.
      if (typeof open === 'function') {
        var wrappedOpen = function (method, url) {
          var out = open.apply(this, arguments);
          try {
            var kind = streamKind(url), target = this;
            if (kind && requests.length < 45 && !ctx.isCancelled() && !finished) {
              var row = {kind:kind, at_ms:Date.now()-started, response:'pending'};
              requests.push(row);
              var end = function () {
                target.removeEventListener('loadend',end);
                if (ctx.isCancelled() || finished) return;
                row.elapsed_ms = Date.now()-started-row.at_ms;
                row.http = number(target.status);
                row.response = 'no_stats';
                if (kind === 'preload' || kind === 'stat') {
                  try {
                    var v = target.responseType === 'json' ? target.response : JSON.parse(target.responseText);
                    if (v && typeof v === 'object') {
                      row.response = 'json';
                      row.preloaded_bytes = number(v.preloaded_bytes);
                      row.preload_size = number(v.preload_size);
                      row.download_speed = number(v.download_speed);
                      row.progress_pct = row.preload_size > 0 && row.preloaded_bytes !== null ?
                        Math.round(1000*row.preloaded_bytes/row.preload_size)/10 : null;
                    }
                  } catch (e) {}
                }
                ctx.log(row);
              };
              target.addEventListener('loadend',end);
              listeners.push([target,end]);
            }
          } catch (e) {}
          return out;
        };
        xhr.open = wrappedOpen;
        ctx.onCleanup(function () {
          if (xhr.open === wrappedOpen) xhr.open = open;
          listeners.forEach(function (item) { item[0].removeEventListener('loadend',item[1]); });
          listeners = [];
        });
      }
      if (typeof play === 'function') {
        var wrappedPlay = function (data) {
          try {
            var kind = streamKind(data && data.url);
            if (kind && !ctx.isCancelled() && !finished && launches.length < 8) {
              var row = {kind:kind,at_ms:Date.now()-started,preload_flag:field('torrserver_preload'),
                gstreamer_active:safeCall(ts,'gstWork')};
              launches.push(row);ctx.log({player:row});
              if (!finishAt) finishAt = Date.now()+5000;
            }
          } catch (e) {}
          return play.apply(this,arguments);
        };
        player.play = wrappedPlay;
        ctx.onCleanup(function () { if (player.play === wrappedPlay) player.play = play; });
      }
      // Read-only settings call via Lampa's own network/auth handling.
      if (base && typeof app.Reguest === 'function') {
        try {
          server = {status:'pending'};
          net = new app.Reguest();
          net.timeout(6000);
          ctx.onCleanup(function () { if (net && net.clear) net.clear(); });
          net.silent(ts.url().replace(/\/$/,'')+'/settings',function (data) {
            if (ctx.isCancelled() || finished) return;
            try { if (typeof data === 'string') data = JSON.parse(data); } catch (e) { data = null; }
            var v = data && (data.BTSets || data.btsets || data);
            server = {status:v && typeof v === 'object' ? 'ok' : 'invalid',
              cache_bytes:number(v && v.CacheSize), preload_percent:number(v && v.PreloadCache),
              read_ahead_percent:number(v && v.ReaderReadAHead)};
            ctx.log({server_settings:server});
          },function () { if (!ctx.isCancelled() && !finished) server = {status:'request_failed'}; },JSON.stringify({action:'get'}));
        } catch (e) { server = {status:'request_failed'}; }
      }
      ctx.log({hint:'Выйдите из настроек и запустите новый торрент в течение 60 секунд.',flags:flags});
      return new Promise(function (resolve) {
        var timer = w.setInterval(function () {
          if (ctx.isCancelled()) return;
          var now = Date.now();
          if ((finishAt && now >= finishAt && server.status !== 'pending') || now-started >= 85000) {
            finished = true;
            w.clearInterval(timer);
            resolve(result());
          }
        },250);
        ctx.onCleanup(function () { finished = true; w.clearInterval(timer); });
      });
    }
  };
  // END DIAGNOSTIC TASK
  // ================================================================

  function notify(message) {
    try { if (L.Noty && L.Noty.show) L.Noty.show(message); } catch (e) {}
  }

  function serializable(value) {
    if (typeof value === 'undefined') return null;
    // Snapshot values now, rather than retaining live DOM or app objects.
    try {
      var text = JSON.stringify(value);
      if (typeof text !== 'string') return null;
      if (text.length > 200000) return {error:'Result exceeds report limit',length:text.length};
      return JSON.parse(text);
    } catch (e) { return {error:'Result is not JSON-compatible'}; }
  }

  function collectReport() {
    if (running) return notify('Диагностика уже выполняется');
    running = true;
    report = null;
    var start = Date.now(), ended = false, timer, logs = [], cleanups = [];
    var timeout = Number(TASK.timeoutMs);
    if (!isFinite(timeout) || timeout <= 0) timeout = 30000;
    timeout = Math.min(timeout, 120000);

    function finish(status, value) {
      if (ended) return;
      ended = true;
      win.clearTimeout(timer);
      var result = serializable(value);
      for (var i = cleanups.length - 1; i >= 0; i--) {
        try { cleanups[i](); } catch (e) { if (logs.length < 50) logs.push('Cleanup failed'); }
      }
      cleanups.length = 0;
      report = JSON.stringify({
        plugin:'LampaUtils — Диагностика', version:VERSION,
        test:TASK.id, title:TASK.title,
        started_at:new Date(start).toISOString(),
        duration_ms:Date.now()-start, status:status,
        log:logs, result:result
      }, null, 2);
      running = false;
      notify(status === 'ok' ? 'Отчёт собран. Нажмите «Скопировать отчёт»' :
        status === 'timeout' ? 'Время диагностики истекло. Можно скопировать частичный отчёт' :
        'Ошибка диагностики. Можно скопировать отчёт');
    }

    var ctx = {
      Lampa:L, window:win, document:doc,
      log:function(value) { if (!ended && logs.length < 50) logs.push(serializable(value)); },
      onCleanup:function(fn) {
        if (typeof fn !== 'function') return;
        if (ended) { try { fn(); } catch (e) {} }
        else cleanups.push(fn);
      },
      isCancelled:function() { return ended; }
    };
    notify('Выполняется: ' + TASK.title);
    timer = win.setTimeout(function() { finish('timeout', {timeout_ms:timeout}); }, timeout);
    function fail(error) {
      // Avoid copying stack traces or request URLs that can contain credentials.
      finish('error', {error: error && typeof error.name === 'string' ? error.name : 'DiagnosticError'});
    }
    try {
      var output = TASK.run(ctx);
      if (output && typeof output.then === 'function') {
        output.then(function(value) { finish('ok', value); }, fail);
      } else finish('ok', output);
    } catch (e) { fail(e); }
  }

  function appleTouchDevice() {
    var nav = win.navigator || {};
    return /iPad|iPhone|iPod/i.test(nav.userAgent || '') ||
      (/Mac/i.test((nav.platform || '') + ' ' + (nav.userAgent || '')) && Number(nav.maxTouchPoints) > 1);
  }

  function selectText(area) {
    try {
      area.focus();
      area.select();
      area.setSelectionRange(0, area.value.length);
      return true;
    } catch (e) { return false; }
  }

  // This fallback must run in the current user gesture, never in a rejected
  // clipboard promise. Visible text is preferable on iPad/WebKit.
  function selectionCopy(text, visibleArea) {
    var area = visibleArea, previous = doc.activeElement, temporary = !area;
    try {
      if (!area) {
        area = doc.createElement('textarea');
        area.value = text;
        area.readOnly = true;
        area.style.cssText = 'position:fixed;left:0;top:0;opacity:.01;width:2px;height:2px;font-size:16px;';
        doc.body.appendChild(area);
      }
      if (!selectText(area)) return false;
      return !!(doc.execCommand && doc.execCommand('copy'));
    } catch (e) { return false; }
    finally {
      if (temporary) {
        if (area && area.parentNode) area.parentNode.removeChild(area);
        try { if (previous && previous.focus) previous.focus(); } catch (e) {}
      }
    }
  }

  function attemptCopy(text, area, preferSelection, failed) {
    if (preferSelection && selectionCopy(text, area)) {
      notify('Команда копирования выполнена');
      return;
    }
    try {
      var clipboard = win.navigator && win.navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === 'function') {
        // Call synchronously from the press/click, before any async work.
        clipboard.writeText(text).then(function () {
          notify('Отчёт скопирован');
        }, function () {
          // A fresh user gesture is required for another attempt on WebKit.
          failed();
        });
        return;
      }
    } catch (e) {}
    if (!preferSelection && selectionCopy(text, area)) notify('Команда копирования выполнена');
    else failed();
  }

  function openReport(text, autoCopy) {
    if (!L.Modal || !L.Modal.open || !win.$) return false;
    try {
      var area = doc.createElement('textarea'), hint = doc.createElement('div');
      var previousController;
      try { previousController = L.Controller && L.Controller.enabled && L.Controller.enabled(); } catch (e) {}
      var returnName = previousController && previousController.name;
      area.readOnly = true;
      area.value = text;
      area.setAttribute('aria-label','Текст диагностического отчёта');
      area.style.cssText = 'display:block;width:100%;height:50vh;max-height:55vh;overflow:auto;white-space:pre-wrap;overflow-wrap:break-word;resize:none;-webkit-overflow-scrolling:touch;box-sizing:border-box;font-size:16px;color:inherit;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.25);padding:.6em;user-select:text!important;-webkit-user-select:text!important;-webkit-touch-callout:default!important;touch-action:auto;pointer-events:auto;';
      // Do not let the parent swipe/scroll handler steal text selection.
      ['touchstart','touchmove','touchend','mousedown','mouseup','wheel'].forEach(function (name) {
        area.addEventListener(name,function (e) { e.stopPropagation(); });
      });
      hint.textContent = 'Прокручивайте текст внутри окна. Для ручного копирования нажмите «Выделить всё» и выберите системное «Копировать».';
      hint.style.cssText = 'margin-bottom:.6em;font-size:.9em;';
      var body = win.$('<div></div>').append(hint).append(area);
      function close() {
        L.Modal.close();
        // Current Lampa restores its previous controller itself. Older builds
        // may need an explicit return to the settings component.
        if (L.Controller && L.Controller.toggle && returnName) {
          var active = L.Controller.enabled && L.Controller.enabled();
          if (!active || active.name !== returnName) L.Controller.toggle(returnName);
        }
      }
      function failed() {
        notify('Автокопирование недоступно. Выделите текст и скопируйте вручную');
      }
      function retry() {
        // The modal button is a new user gesture (native click on touch).
        attemptCopy(text,area,true,failed);
      }
      var buttons = [{name:'Копировать',onSelect:retry},
        {name:'Выделить всё',onSelect:function () { selectText(area); }}];
      // On TVs the remote cannot reliably scroll an ordinary textarea.
      // Provide focusable page controls using the native modal button API.
      var tv = false;
      try { tv = !!(L.Platform && L.Platform.screen && L.Platform.screen('tv')); } catch (e) {}
      if (tv) {
        function page(direction) {
          area.scrollTop = Math.max(0, area.scrollTop + direction * Math.max(40, area.clientHeight * .85));
        }
        buttons.push({name:'Выше',onSelect:function () { page(-1); }},
          {name:'Ниже',onSelect:function () { page(1); }});
      }
      buttons.push({name:'Закрыть',onSelect:close});
      L.Modal.open({title:'Диагностический отчёт',html:body,size:'large',
        buttons:buttons,onBack:close});
      if (autoCopy) attemptCopy(text,area,false,failed);
      return true;
    } catch (e) { return false; }
  }

  function copyReport() {
    if (running) return notify('Диагностика ещё выполняется');
    if (!report) return notify('Сначала нажмите «Собрать отчёт»');
    var text = report;
    // iPad can expose a desktop Safari user agent. Always keep the report
    // visible on Apple touch devices, even if the clipboard API reports success.
    if (appleTouchDevice() && openReport(text,true)) return;
    attemptCopy(text,null,false,function () {
      if (running || report !== text) return;
      if (!openReport(text,false)) notify('Буфер обмена недоступен на этом устройстве');
    });
  }

  function viewReport() {
    if (running) return notify('Диагностика ещё выполняется');
    if (!report) return notify('Сначала нажмите «Собрать отчёт»');
    if (!openReport(report,false)) notify('Не удалось открыть отчёт');
  }

  // Account can be absent, so use the always-present Interface as a native
  // insertion anchor, then move the existing folder before the first folder.
  // The main settings open event precedes Controller.collectionSet.
  function pinDiagnosticsFirst(event) {
    if (!event || event.name !== 'main' || !event.body) return;
    var root = event.body.nodeType === 1 ? event.body : event.body[0];
    if (!root || !root.querySelector) return;
    var item = root.querySelector('.settings-folder[data-component="' + component + '"]');
    var first = root.querySelector('.settings-folder');
    if (item && first && item !== first && item.parentNode && item.parentNode === first.parentNode) {
      item.parentNode.insertBefore(item, first);
    }
  }

  // Register three manual actions; do not run the task at installation/startup.
  L.SettingsApi.addComponent({component:component,name:'Диагностика',before:'interface',
    icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>'});
  if (L.Settings && L.Settings.listener && typeof L.Settings.listener.follow === 'function') {
    L.Settings.listener.follow('open', pinDiagnosticsFirst);
  }
  L.SettingsApi.addParam({component:component,param:{type:'button',name:'diagnostics_capture'},
    field:{name:'Собрать отчёт',description:TASK.title+' · '+TASK.id+' · v'+VERSION},onChange:collectReport});
  L.SettingsApi.addParam({component:component,param:{type:'button',name:'diagnostics_copy'},
    field:{name:'Скопировать отчёт',description:'Скопировать последний результат без повторного запуска'},onChange:copyReport});
  L.SettingsApi.addParam({component:component,param:{type:'button',name:'diagnostics_view'},
    field:{name:'Просмотреть отчёт',description:'Открыть полный текст последнего отчёта с прокруткой'},onChange:viewReport});
})(window.Lampa, window, document);
