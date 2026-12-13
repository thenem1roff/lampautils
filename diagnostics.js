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
    id: 'embedded-subtitle-pipeline-1',
    title: 'Проверка дорожек субтитров',
    timeoutMs: 48000,
    run: function (ctx) {
      var app = ctx.Lampa, w = ctx.window, d = ctx.document;
      var start = Date.now(), states = [], last = '', probe = null;
      var controller = typeof w.AbortController === 'function' ? new w.AbortController() : null;
      if (controller) ctx.onCleanup(function () { controller.abort(); });
      function snapshot() {
        var video = d.querySelector('.player:not(.iptv) video');
        var button = d.querySelector('.player:not(.iptv) .player-panel__subs');
        if (!video) return null;
        return {
          media_ready: video.readyState,
          media_error: video.error ? video.error.code : null,
          native_text_tracks: video.textTracks ? video.textTracks.length : null,
          lampa_custom_tracks: video.customSubs ? video.customSubs.length : 0,
          button: !button ? 'absent' : button.classList.contains('hide') ? 'hidden' :
            w.getComputedStyle(button).display === 'none' ? 'hidden_by_style' : 'shown'
        };
      }
      function target() {
        var data = app.Player && app.Player.playdata && app.Player.playdata();
        if (!data || !data.torrent_hash || !app.Torserver || typeof app.Torserver.url !== 'function') return null;
        var index = /[?&]index=(\d+)/.exec(String(data.url || ''));
        var file = index ? Number(index[1]) : data.id;
        if (!Number.isInteger(file) || file < 0) return null;
        var hash = String(data.torrent_hash);
        if (!/^[0-9a-f]{40}$/i.test(hash)) return null;
        try {
          var base = new w.URL(app.Torserver.url());
          var stream = new w.URL(data.url);
          if (!/^https?:$/.test(base.protocol) || base.origin !== stream.origin) return null;
          return base.href.replace(/\/$/, '') + '/subs/' + hash + '/' + file;
        } catch (e) { return null; }
      }
      function server(url) {
        if (!url || typeof w.fetch !== 'function') return Promise.resolve({status:'unavailable'});
        return w.fetch(url, {credentials:'omit', cache:'no-store', signal:controller ? controller.signal : undefined})
          .then(function (response) {
            if (!response.ok) return {http:response.status};
            return response.json().then(function (rows) {
              return {http:response.status, tracks:Array.isArray(rows) ? rows.length : null};
            }, function () { return {http:response.status, invalid_response:true}; });
          }, function () { return {status:'request_failed'}; });
      }
      ctx.log({hint:'Откройте воспроизведение во встроенном плеере в течение 35 секунд.'});
      return new Promise(function (resolve) {
        var firstReady = 0, finished = false, response = null;
        function done() {
          if (finished) return;
          finished = true;
          resolve({
            snapshots:states,
            torrserver_subs:response || {status:probe ? 'pending' : 'unavailable'},
            subtitle_source:app.Storage && app.Storage.get('subtitles_source', 'torserver') === 'legacy' ? 'legacy' : 'torserver'
          });
        }
        var timer = w.setInterval(function () {
          var snap = snapshot();
          var now = Date.now();
          if (snap) {
            var key = JSON.stringify(snap);
            if (key !== last && states.length < 20) {
              states.push({at_ms:now-start, state:snap});
              last = key;
            }
            if (snap.media_ready >= 1 && !firstReady) firstReady = now;
            var url = !probe && target();
            if (url) probe = server(url).then(function (result) { response = result; });
            if (firstReady && now-firstReady >= 8000 && (!probe || response || now-firstReady >= 12000)) done();
          }
          if (now-start >= 43000) done();
        }, 400);
        ctx.onCleanup(function () { w.clearInterval(timer); });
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
