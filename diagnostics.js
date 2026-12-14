/* LampaUtils — Диагностика 2.0.0. Manual diagnostic runner. */
(function (L, win, doc) {
  'use strict';
  if (!L || !L.SettingsApi || win.__lampautilsDiagnostics) return;
  win.__lampautilsDiagnostics = true;
  var VERSION = '2.0.0';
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

  function manualCopy(text) {
    if (!L.Modal || !L.Modal.open || !win.$) {
      notify('Буфер обмена недоступен на этом устройстве');
      return;
    }
    try {
      var area = doc.createElement('textarea');
      area.readOnly = true;
      area.value = text;
      area.style.cssText = 'width:100%;height:45vh;color:inherit;background:transparent;user-select:text;-webkit-user-select:text;';
      area.addEventListener('focus', function() { area.select(); });
      var body = win.$('<div></div>').append(area);
      function close() {
        L.Modal.close();
        if (L.Controller && L.Controller.toggle) L.Controller.toggle('settings_component');
      }
      L.Modal.open({title:'Отчёт — скопируйте вручную',html:body,size:'large',
        buttons:[{name:'Закрыть',onSelect:close}],onBack:close});
      area.focus();
      area.select();
    } catch (e) { notify('Не удалось открыть отчёт для ручного копирования'); }
  }

  function copyReport() {
    if (running) return notify('Диагностика ещё выполняется');
    if (!report) return notify('Сначала нажмите «Собрать отчёт»');
    var text = report;
    function fallback() {
      var area, previous = doc.activeElement, ok = false;
      try {
        area = doc.createElement('textarea');
        area.value = text;
        area.readOnly = true;
        area.style.cssText = 'position:fixed;left:0;top:0;opacity:0;width:1px;height:1px;';
        doc.body.appendChild(area);
        area.select();
        area.setSelectionRange(0, text.length);
        ok = !!(doc.execCommand && doc.execCommand('copy'));
      } catch (e) {}
      finally {
        if (area && area.parentNode) area.parentNode.removeChild(area);
        try { if (previous && previous.focus) previous.focus(); } catch (e) {}
      }
      if (ok) notify('Отчёт скопирован');
      else manualCopy(text);
    }
    try {
      var clipboard = win.navigator && win.navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === 'function') {
        clipboard.writeText(text).then(function() { notify('Отчёт скопирован'); }, fallback);
      } else fallback();
    } catch (e) { fallback(); }
  }

  // Register exactly two actions; do not run the task at installation/startup.
  L.SettingsApi.addComponent({component:component,name:'Диагностика',
    icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>'});
  L.SettingsApi.addParam({component:component,param:{type:'button',name:'diagnostics_capture'},
    field:{name:'Собрать отчёт',description:TASK.title+' · '+TASK.id+' · v'+VERSION},onChange:collectReport});
  L.SettingsApi.addParam({component:component,param:{type:'button',name:'diagnostics_copy'},
    field:{name:'Скопировать отчёт',description:'Скопировать последний результат без повторного запуска'},onChange:copyReport});
})(window.Lampa, window, document);
