/* LampaUtils — Диагностика 1.0.1. Local, read-only snapshot and report. */
(function (L, doc) {
  'use strict';
  if (!L || !L.SettingsApi || window.__lampautilsDiagnostics) return;
  window.__lampautilsDiagnostics = true;
  var VERSION = '1.0.1';
  var component = 'lampautils_diagnostics', snapshot = null;
  function esc(v) {
    return String(v == null || v === '' ? '—' : v).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function cardData(card) {
    try { return card.card_data || (window.$ && ($(card).data('card') || $(card).data('json'))); }
    catch (e) { return null; }
  }
  function section(card) {
    var line = card.closest('.items-line');
    var title = line && line.querySelector('.items-line__title, .items-line__name, .items-line__head');
    return title ? title.textContent.trim() : 'Без названия раздела';
  }
  function identity(d) {
    var type = d.media_type || d.method || d.type;
    if (type !== 'movie' && type !== 'tv') {
      if (type === 'person' || type === 'collection') return null;
      type = d.name || d.original_name || d.first_air_date ? 'tv' : 'movie';
    }
    var id = d.tmdb_id || d.tmdbId;
    if (!id && (!d.source || d.source === 'tmdb' || d.source === 'cub')) id = d.id;
    return /^\d+$/.test(String(id || '')) && Number(id) > 0 ? type + '/' + id : null;
  }
  // Keep the original API metadata separate from what was actually rendered.
  // Never include complete image URLs, which may contain account/proxy parameters.
  function renderedPath(card, selector) {
    var el = card.querySelector(selector);
    if (!el) return null;
    var src = el.currentSrc || el.getAttribute('src') || el.style.backgroundImage || '';
    var match = src.match(/\/t\/p\/[^/]+(\/[\w.-]+)/);
    return match ? match[1] : /^blob:/.test(src) ? 'blob (кэш)' : null;
  }
  function capture() {
    var rows = [], root = doc.querySelector('.activity--active') || doc;
    Array.prototype.forEach.call(root.querySelectorAll('.card'), function(card) {
      var d = cardData(card);
      if (!d) return;
      var title = d.title || d.name || d.original_title || d.original_name;
      if (!title) return;
      var overlay = card.querySelector('.nfx-card-overlay');
      var logo = card.querySelector('.nfx-card-overlay__logo, .lg-logo');
      var badgeRating = card.querySelector('.nfx-card-rating');
      rows.push({title:String(title), section:section(card), key:identity(d), id:d.id,
        tmdb_id:d.tmdb_id || d.tmdbId || null, source:d.source || null,
        rating:d.vote_average == null ? null : d.vote_average,
        backdrop:d.backdrop_path || null, poster:d.poster_path || null,
        selected_art:card.getAttribute('data-glass-art-path') || null,
        displayed_rating:badgeRating ? badgeRating.textContent.trim() : null,
        rendered:renderedPath(card,'.card__img'), logo:logo ?
          (logo.tagName === 'CANVAS' || (logo.complete && logo.naturalWidth > 0) ? 'загружен' : 'элемент есть') :
          (overlay && overlay.querySelector('.nfx-card-overlay__title') ? 'текст вместо логотипа' : 'не определено')});
    });
    return rows;
  }
  function analyze(rows) {
    var groups = Object.create(null);
    rows.forEach(function(r) {
      if (r.key) (groups[r.key] || (groups[r.key] = [])).push(r);
    });
    function differs(group, field) {
      return group.some(function(r) { return r[field] !== group[0][field]; });
    }
    return Object.keys(groups).map(function(key) {
      var g = groups[key];
      return {key:key, rows:g, backdrop:differs(g,'backdrop'), poster:differs(g,'poster'), rating:differs(g,'rating')};
    }).filter(function(g) { return g.rows.length > 1; })
      .sort(function(a,b) { return Number(b.backdrop || b.poster) - Number(a.backdrop || a.poster) ||
        Number(b.rating) - Number(a.rating) || b.rows.length - a.rows.length; });
  }
  function makeSnapshot() {
    var rows = capture();
    return {version:VERSION, time:new Date().toISOString(), total:rows.length, groups:analyze(rows), rows:rows};
  }
  function reportText() {
    var conflicts = snapshot.groups.filter(function(g) { return g.backdrop || g.poster || g.rating; });
    var lines = ['LampaUtils — Диагностика '+VERSION, 'Снимок: '+snapshot.time,
      'Карточек: '+snapshot.total+'; повторов: '+snapshot.groups.length+'; конфликтов: '+conflicts.length,
      'Повторяющиеся карточки с разными данными:'];
    conflicts.forEach(function(g) {
      lines.push('',g.key+' | '+g.rows[0].title);
      g.rows.forEach(function(r) { lines.push(JSON.stringify(r)); });
    });
    lines.push('', 'Все карточки (без объединения):');
    snapshot.rows.forEach(function(r) { lines.push(JSON.stringify(r)); });
    return lines.join('\n');
  }
  function notify(message) { if (L.Noty && L.Noty.show) L.Noty.show(message); }
  function copyReport() {
    var text = reportText();
    function fallback() {
      var area = doc.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;left:0;top:0;opacity:0;width:1px;height:1px;';
      doc.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = doc.execCommand('copy'); } catch (e) {}
      area.parentNode.removeChild(area);
      notify(ok ? 'Отчёт скопирован' : 'Не удалось скопировать. Используйте строки отчёта в настройках.');
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function(){notify('Отчёт скопирован');},fallback);
      } else fallback();
    } catch (e) { fallback(); }
  }
  function add(param,field,onChange) {
    L.SettingsApi.addParam({component:component,param:param,field:field,onChange:onChange});
  }
  function refresh() {
    snapshot = makeSnapshot();
    if (L.SettingsApi.removeParams) {
      L.SettingsApi.removeParams(component);
      build();
      if (L.Settings && L.Settings.create) L.Settings.create(component);
    } else notify('Снимок обновлён. Скопируйте отчёт для просмотра новых данных.');
  }
  function build() {
    var groups = snapshot.groups.filter(function(g) { return g.backdrop || g.poster || g.rating; });
    add({type:'button',name:'diagnostics_capture'},{name:'Снять новый отчёт',description:'Проверить карточки текущей страницы без перезагрузки'},refresh);
    add({type:'button',name:'diagnostics_copy'},{name:'Скопировать отчёт',description:'Все карточки и найденные различия. Отправка только вручную.'},copyReport);
    add({type:'title'},{name:'Карточек: '+snapshot.total+' · повторов: '+snapshot.groups.length+' · конфликтов: '+groups.length});
    groups.slice(0,30).forEach(function(g) {
      var fields = [g.backdrop?'фон':'',g.poster?'постер':'',g.rating?'рейтинг':''].filter(Boolean).join(', ');
      add({type:'title'},{name:esc(g.rows[0].title)+' · '+esc(g.key)+' · '+esc(fields)});
      g.rows.forEach(function(r) {
        add({type:'static'},{name:esc(r.section),description:'ID: '+esc(r.id)+' | '+esc(r.source)+' | Рейтинг: '+esc(r.rating)+'<br>Backdrop: '+esc(r.backdrop)+'<br>Poster: '+esc(r.poster)+'<br>Выбрано: '+esc(r.selected_art)+' · Рейтинг на карточке: '+esc(r.displayed_rating)+'<br>Отображается: '+esc(r.rendered)+' · Логотип: '+esc(r.logo)});
      });
    });
    if (!groups.length) add({type:'static'},{name:'Различий у повторяющихся карточек не найдено'});
    add({type:'title'},{name:'Полный отчёт доступен через кнопку копирования'});
  }
  // Capture before touching settings. A cold start may have zero cards;
  // the user can explicitly run the check once the desired page is displayed.
  snapshot = makeSnapshot();
  L.SettingsApi.addComponent({component:component,name:'Диагностика',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>'});
  build();
  notify('Диагностика '+VERSION+': карточек '+snapshot.total);
})(window.Lampa, document);
