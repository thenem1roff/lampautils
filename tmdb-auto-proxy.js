/* TMDB Auto Proxy v1.0.0 — LampaUtils, thenem1roff. Image-only failover. */
(function () {
    'use strict';
    if (!window.Lampa || window.__lampautils_tmdb_auto_proxy__) return;
    var L = window.Lampa, KEY = 'lampautils_tmdb_auto_proxy_enabled';
    var COMPONENT = 'lampautils_tmdb_auto_proxy';
    var MIRRORS = ['imagetmdb.com','nl.imagetmdb.com','de.imagetmdb.com','pl.imagetmdb.com'];
    var THRESHOLD = 5, WINDOW_MS = 12000, MAX_PENDING = 24, COOLDOWN = 30000;
    var failures = [], pending = [], activeMirror = '', probing = false, nextProbe = 0, generation = 0, expiry;
    var installed = false;
    function enabled() {
        try {
            var v = L.Storage.get(KEY, 'on');
            return v !== 'off' && v !== false && v !== 'false';
        } catch (e) { return false; }
    }
    function parseImage(url) {
        // Only direct TMDB and known public image mirrors; never rewrite a custom proxy.
        var m = /^(https?):\/\/([^\/?#]+)\/t\/p\/(w\d+|original)\/+([A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp|svg))(?:[?#].*)?$/i.exec(String(url || ''));
        if (!m) return null;
        var host = m[2].toLowerCase();
        if (host !== 'image.tmdb.org' && MIRRORS.indexOf(host) < 0) return null;
        return {host:host,path:'t/p/'+m[3]+'/'+m[4],file:m[4]};
    }
    function mirrorUrl(host, path) { return 'https://' + host + '/' + path; }
    function cardOf(el) {
        if (!el || el.tagName !== 'IMG' || !el.matches || !el.closest ||
            !el.matches('.card__img, .card__image')) return null;
        return el.closest('.card');
    }
    function validRow(row) {
        if (!document.documentElement.contains(row.el) || cardOf(row.el) !== row.card ||
            row.card.card_data !== row.data || row.card.getAttribute('data-glass-art-path') !== row.art) return false;
        var src = row.el.src || '';
        // Native error handlers can replace the source with a placeholder.
        return src === row.url || /(?:^|\/)img_broken\.svg(?:[?#].*)?$/.test(src);
    }
    function probe(url, done) {
        var img = new Image(), finished = false, timer;
        function finish(ok) {
            if (finished) return;
            finished = true; clearTimeout(timer);
            img.onload = img.onerror = null;
            if (!ok) try { img.src = ''; } catch (e) {}
            done(ok);
        }
        img.onload = function () { finish(img.naturalWidth > 0 && img.naturalHeight > 0); };
        img.onerror = function () { finish(false); };
        timer = setTimeout(function () { finish(false); }, 4500);
        img.src = url;
    }
    function retryRows(rows, host, token) {
        var index = 0;
        function batch() {
            if (token !== generation || !enabled() || activeMirror !== host) return;
            var count = 0;
            while (index < rows.length && count < 2) {
                var row = rows[index++];
                if (!validRow(row)) continue;
                count++;
                // Keep native load/error handlers. The placeholder is ignored.
                row.el.src = mirrorUrl(host, row.path);
            }
            if (index < rows.length) setTimeout(batch, 350);
        }
        batch();
    }
    function chooseMirror(host, paths) {
        if (probing || paths.length < THRESHOLD || Date.now() < nextProbe) return;
        probing = true;
        var token = generation, candidates = MIRRORS.filter(function (m) { return m !== host; }), i = 0;
        function valid() { return token === generation && enabled(); }
        function finish(mirror) {
            if (token !== generation) return;
            probing = false;
            nextProbe = Date.now() + COOLDOWN;
            var rows = pending.filter(function (row) { return row.host === host; });
            pending = pending.filter(function (row) { return row.host !== host; });
            failures = failures.filter(function (row) { return row.host !== host; });
            if (!mirror || !valid()) return;
            activeMirror = mirror;
            retryRows(rows, mirror, token);
            try { if (L.Noty && L.Noty.show) L.Noty.show('TMDB: переключение постеров на ' + mirror); } catch (e) {}
        }
        function next() {
            if (!valid() || i >= candidates.length) return finish('');
            var candidate = candidates[i++];
            // Two different failed files must actually decode on the candidate.
            probe(mirrorUrl(candidate, paths[0]), function (ok) {
                if (!valid() || !ok) return next();
                probe(mirrorUrl(candidate, paths[1]), function (ok2) {
                    if (!valid() || !ok2) return next();
                    finish(candidate);
                });
            });
        }
        next();
    }
    function onError(event) {
        if (!enabled()) return;
        var el = event.target, card = cardOf(el);
        if (!card || !document.documentElement.contains(el)) return;
        var url = el.src || el.currentSrc || '', parsed = parseImage(url);
        if (!parsed) return;
        var now = Date.now();
        pending = pending.filter(function (row) { return now - row.time < 45000 && row.el !== el; });
        pending.push({el:el,card:card,data:card.card_data,art:card.getAttribute('data-glass-art-path'),url:url,host:parsed.host,path:parsed.path,time:now});
        if (pending.length > MAX_PENDING) pending.shift();
        clearTimeout(expiry);
        expiry = setTimeout(function () { pending = []; failures = []; }, 45000);
        failures = failures.filter(function (row) { return now-row.time < WINDOW_MS && !(row.host === parsed.host && row.file === parsed.file); });
        failures.push({host:parsed.host,file:parsed.file,path:parsed.path,time:now});
        if (failures.length > 40) failures.shift();
        var paths = failures.filter(function (row) { return row.host === parsed.host; }).map(function (row) { return row.path; });
        chooseMirror(parsed.host,paths);
    }
    function reset() {
        generation++;
        clearTimeout(expiry);
        failures = []; pending = []; activeMirror = ''; probing = false; nextProbe = 0;
    }
    function init() {
        if (installed || !L.TMDB || typeof L.TMDB.image !== 'function' || !document.addEventListener) return;
        installed = true;
        var nativeImage = L.TMDB.image;
        L.TMDB.image = function () {
            var url = nativeImage.apply(this, arguments);
            if (!enabled() || !activeMirror) return url;
            var parsed = parseImage(url);
            // Do not forward account query parameters to public mirrors.
            return parsed ? mirrorUrl(activeMirror,parsed.path) : url;
        };
        // Capture runs before the card handler replaces the failing source.
        document.addEventListener('error',onError,true);
        if (L.Storage && L.Storage.listener && L.Storage.listener.follow) {
            L.Storage.listener.follow('change',function (e) {
                if (e && (e.name === KEY || e.name === 'proxy_tmdb' || e.name === 'tmdb_proxy_image')) reset();
            });
        }
        if (L.SettingsApi && L.SettingsApi.addComponent && L.SettingsApi.addParam) {
            L.SettingsApi.addComponent({component:COMPONENT,name:'TMDB Auto Proxy',icon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>'});
            L.SettingsApi.addParam({component:COMPONENT,param:{name:KEY,type:'select',values:{on:'Включить',off:'Выключить'},default:'on'},field:{name:'Автопроксирование постеров',description:'После 5 разных ошибок за 12 секунд проверяет два изображения на зеркале и повторяет загрузку. Настройки API не меняются.'},onChange:reset});
        }
    }
    window.__lampautils_tmdb_auto_proxy__ = true;
    if (window.appready) init();
    else if (L.Listener && L.Listener.follow) L.Listener.follow('app',function (e) { if (e.type === 'ready') init(); });
})();
