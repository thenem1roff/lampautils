/* Temporary card snapshot diagnostic. No reload, network requests or theme changes. */
(function (L, doc) {
  'use strict';
  if (!L || !L.SettingsApi || window.__lampautilsCardSnapshot) return;
  window.__lampautilsCardSnapshot = true;
  function esc(v) {
    return String(v == null || v === '' ? '—' : v).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function cardData(card) {
    try { return card.card_data || (window.$ && ($(card).data('card') || $(card).data('json'))); }
    catch (e) { return null; }
  }
  function section(card) {
    var line = card.closest('.items-line');
    var title = line && line.querySelector('.items-line__title, .items-line__head, .items-line__name');
    return title ? title.textContent.trim() : 'Без названия раздела';
  }
  function capture() {
    var rows = [], root = doc.querySelector('.activity--active') || doc;
    Array.prototype.forEach.call(root.querySelectorAll('.card'), function (card) {
      var d = cardData(card);
      if (!d) return;
      var title = d.title || d.name || d.original_title || d.original_name;
      if (!title) return;
      rows.push({title:title, section:section(card), id:d.id, tmdb:d.tmdb_id || d.tmdbId,
        source:d.source, type:d.media_type || d.method || d.type || (d.name ? 'tv' : 'movie'),
        vote:d.vote_average, backdrop:d.backdrop_path, poster:d.poster_path});
    });
    return rows;
  }
  // Snapshot before registering UI; the current main page may change later.
  var rows = capture();
  var target = rows.filter(function (r) { return /доктор\s*дум|doomsday|мстители|avengers/i.test(r.title); });
  var displayed = target.length ? target : rows.slice(0,100);
  var component = 'lampautils_card_snapshot';
  L.SettingsApi.addComponent({component:component,name:'Диагностика карточек',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>'});
  L.SettingsApi.addParam({component:component,param:{type:'title'},field:{name:'Снимок карточек при загрузке диагностики: '+rows.length+'; показано: '+displayed.length}});
  displayed.forEach(function (r,i) {
    L.SettingsApi.addParam({component:component,param:{name:'snapshot_row_'+i,type:'static'},
      field:{name:esc(r.title)+' · '+esc(r.section),description:'ID: '+esc(r.id)+' | TMDB ID: '+esc(r.tmdb)+' | '+esc(r.source)+' / '+esc(r.type)+' | Рейтинг: '+esc(r.vote)+'<br>Backdrop: '+esc(r.backdrop)+'<br>Poster: '+esc(r.poster)}});
  });
  if (!displayed.length) L.SettingsApi.addParam({component:component,param:{type:'static'},field:{name:'Карточки не найдены в текущем интерфейсе'}});
  if (L.Noty && L.Noty.show) L.Noty.show('Диагностика карточек: сохранено '+rows.length+'; откройте настройки');
})(window.Lampa, document);
