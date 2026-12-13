/* TMDB Auto Proxy v2.0.0 — LampaUtils, thenem1roff.
 * Controller for CUB TMDB Proxy (or its built-in Lampa equivalent).
 * Never replace Lampa.TMDB.image/api or maintain an independent mirror list.
 */
(function () {
    'use strict';
    if (!window.Lampa || window.__lampautils_tmdb_auto_proxy__) return;
    var L = window.Lampa, KEY = 'lampautils_tmdb_auto_proxy_enabled';
    var COMPONENT = 'lampautils_tmdb_auto_proxy', FLAG = 'proxy_tmdb';
    var OWNER = 'lampautils_tmdb_auto_proxy_owner_v2';
    var THRESHOLD = 5, WINDOW_MS = 12000, MAX_PENDING = 24, COOLDOWN = 30000;
    var RECOVERY_MS = 180000;
    var failures = [], pending = [], owned = false, paths = [], suspended = false;
    var probing = false, generation = 0, nextProbe = 0, expiry, recovery, writing = false, installed = false;
    function enabled() {
        var v = L.Storage.get(KEY, 'on');
        return v !== 'off' && v !== false && v !== 'false';
    }
    function proxyOn() {
        var v = L.Storage.field(FLAG);
        return v === true || v === 'true' || v === 'on' || v === 1;
    }
    function validPath(path) {
        return typeof path === 'string' && /^t\/p\/(?:w\d+|original)\/[A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(path);
    }
    function directPath(url) {
        var m = /^https?:\/\/image\.tmdb\.org\/(t\/p\/(?:w\d+|original))\/+([A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp))(?:[?#].*)?$/i.exec(String(url || ''));
        return m ? {path:m[1]+'/'+m[2],file:m[2]} : null;
    }
    function host(url) {
        var m = /^https?:\/\/([^\/?#]+)\//i.exec(String(url || ''));
        return m ? m[1].toLowerCase() : '';
    }
    function cubRoute(url, api) {
        var h = host(url), domain = L.Manifest && L.Manifest.cub_domain;
        // Match the routes from CUB's published plugin source, not a generic user proxy.
        if (api) return !!domain && h === 'apitmdb.' + String(domain).toLowerCase();
        return h === 'imagetmdb.com' || /^(?:nl|de|pl)\.imagetmdb\.com$/.test(h) ||
            (!!domain && h === 'imagetmdb.' + String(domain).toLowerCase()) ||
            (h === 'lampa.byskaz.ru' && /^https?:\/\/lampa\.byskaz\.ru\/tmdb\/img\//i.test(url));
    }
    function addNonce(url) {
        return url + (url.indexOf('?') < 0 ? '?' : '&') + '_lampautils_check=' + Date.now();
    }
    function getRoutes(useProxy, sample) {
        if (!sample || sample.length !== 2 || !sample.every(validPath)) return null;
        var before = proxyOn(), changed = before !== useProxy;
        // CUB reads Storage.field synchronously when generating URLs. Temporarily
        // change only this flag without broadcasting; restore before ANY network I/O.
        try {
            if (changed) L.Storage.set(FLAG, useProxy, true);
            var urls = sample.map(function (p) { return L.TMDB.image(p); });
            var api = L.TMDB.api('configuration?api_key=' + encodeURIComponent(L.TMDB.key()));
            var valid = useProxy ? urls.every(function (u) { return cubRoute(u, false); }) && cubRoute(api, true) :
                urls.every(function (u) { return !!directPath(u); }) && host(api) === 'api.themoviedb.org';
            return valid ? {images:urls,api:api} : null;
        } catch (e) { return null; }
        finally { if (changed) L.Storage.set(FLAG, before, true); }
    }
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
    function notify(message) {
        try { if (L.Noty && L.Noty.show) L.Noty.show(message); } catch (e) {}
    }
    function probeImage(url, done) {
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
        img.src = addNonce(url);
    }
    function probeApi(url, done) {
        var req, finished = false, timer;
        function finish(ok) {
            if (finished) return;
            finished = true; clearTimeout(timer);
            try { if (req && req.clear) req.clear(); } catch (e) {}
            done(ok);
        }
        try {
            req = new L.Reguest();
            if (req.timeout) req.timeout(5000);
            timer = setTimeout(function () { finish(false); }, 5500);
            req.native(addNonce(url), function (data) {
                try { if (typeof data === 'string') data = JSON.parse(data); } catch (e) { return finish(false); }
                finish(!!(data && data.images && Array.isArray(data.images.poster_sizes)));
            }, function () { finish(false); });
        } catch (e) { finish(false); }
    }
    function checkRoutes(routes, valid, done) {
        if (!routes || !valid()) return done(false);
        probeImage(routes.images[0], function (ok) {
            if (!ok || !valid()) return done(false);
            probeImage(routes.images[1], function (ok2) {
                if (!ok2 || !valid()) return done(false);
                probeApi(routes.api, function (ok3) { done(ok3 && valid()); });
            });
        });
    }
    function writeFlag(value) {
        writing = true;
        try { L.Storage.set(FLAG, value); } finally { writing = false; }
    }
    function forget() {
        owned = false; paths = [];
        clearTimeout(recovery);
        L.Storage.set(OWNER, {}, true);
    }
    function cancel() {
        generation++;
        clearTimeout(expiry); clearTimeout(recovery);
        failures = []; pending = []; probing = false; nextProbe = 0;
    }
    function scheduleRecovery() {
        clearTimeout(recovery);
        if (!owned || !enabled() || suspended) return;
        recovery = setTimeout(checkRecovery, RECOVERY_MS);
    }
    function checkRecovery() {
        if (!owned || !enabled() || suspended) return;
        if (!proxyOn()) { forget(); return; }
        if (document.hidden || probing) return scheduleRecovery();
        var token = generation, image = L.TMDB.image, api = L.TMDB.api;
        probing = true;
        function valid() { return token === generation && owned && enabled() && !suspended &&
            proxyOn() && image === L.TMDB.image && api === L.TMDB.api; }
        checkRoutes(getRoutes(false, paths), valid, function (ok) {
            if (token !== generation) return;
            probing = false;
            if (ok && valid()) {
                forget();
                writeFlag(false);
                nextProbe = Date.now() + COOLDOWN;
                notify('TMDB: прямое подключение восстановлено');
            } else scheduleRecovery();
        });
    }
    function retryRows(rows, token) {
        var index = 0;
        function batch() {
            if (token !== generation || !owned || !proxyOn() || !enabled()) return;
            var count = 0;
            while (index < rows.length && count < 2) {
                var row = rows[index++];
                if (!validRow(row)) continue;
                try {
                    var url = L.TMDB.image(row.path);
                    if (!cubRoute(url, false)) continue;
                    count++;
                    row.el.src = url;
                } catch (e) {}
            }
            if (index < rows.length) setTimeout(batch, 350);
        }
        batch();
    }
    function activate(sample) {
        if (probing || sample.length < THRESHOLD || Date.now() < nextProbe || proxyOn()) return;
        var token = generation, image = L.TMDB.image, api = L.TMDB.api;
        var pair = sample.slice(0, 2);
        // Verify that direct and CUB routes both exist. Unknown/custom proxies
        // are not modified; absence of CUB is a safe no-op.
        if (!getRoutes(false, pair)) { nextProbe = Date.now() + COOLDOWN; return; }
        var routes = getRoutes(true, pair);
        if (!routes) { nextProbe = Date.now() + COOLDOWN; return; }
        probing = true;
        function valid() { return token === generation && enabled() && !suspended && !proxyOn() &&
            image === L.TMDB.image && api === L.TMDB.api; }
        checkRoutes(routes, valid, function (ok) {
            if (token !== generation) return;
            probing = false;
            nextProbe = Date.now() + COOLDOWN;
            var rows = pending.slice();
            failures = []; pending = [];
            if (!ok || !valid()) return;
            owned = true; paths = pair;
            L.Storage.set(OWNER, {paths:paths}, true);
            writeFlag(true);
            retryRows(rows, token);
            scheduleRecovery();
            notify('TMDB: включён прокси CUB, повторная загрузка постеров');
        });
    }
    function onError(event) {
        if (!enabled() || suspended || proxyOn()) return;
        var el = event.target, card = cardOf(el);
        if (!card || !document.documentElement.contains(el)) return;
        var url = el.src || el.currentSrc || '', parsed = directPath(url);
        if (!parsed) return;
        var now = Date.now();
        pending = pending.filter(function (row) { return now - row.time < 45000 && row.el !== el; });
        pending.push({el:el,card:card,data:card.card_data,art:card.getAttribute('data-glass-art-path'),url:url,path:parsed.path,time:now});
        if (pending.length > MAX_PENDING) pending.shift();
        clearTimeout(expiry);
        expiry = setTimeout(function () { pending = []; failures = []; }, 45000);
        failures = failures.filter(function (row) { return now-row.time < WINDOW_MS && row.file !== parsed.file; });
        failures.push({file:parsed.file,path:parsed.path,time:now});
        if (failures.length > 40) failures.shift();
        activate(failures.map(function (row) { return row.path; }));
    }
    function changeMode() {
        cancel(); suspended = false;
        if (!enabled() && owned) { var wasOn = proxyOn(); forget(); if (wasOn) writeFlag(false); }
        else if (owned) scheduleRecovery();
    }
    function init() {
        if (installed || !L.Storage || !L.Storage.field || !L.Storage.set || !L.Storage.get ||
            !L.TMDB || typeof L.TMDB.image !== 'function' || typeof L.TMDB.api !== 'function' ||
            typeof L.TMDB.key !== 'function' || typeof L.Reguest !== 'function' || !document.addEventListener) return;
        installed = true;
        // Resume ONLY proxy state previously enabled by this controller.
        var saved = L.Storage.get(OWNER, {});
        if (proxyOn() && saved && Array.isArray(saved.paths) && saved.paths.length === 2 && saved.paths.every(validPath)) {
            owned = true; paths = saved.paths;
            if (enabled()) scheduleRecovery();
            else { forget(); writeFlag(false); }
        } else if (saved && saved.paths) forget();
        document.addEventListener('error',onError,true);
        if (L.Storage.listener && L.Storage.listener.follow) {
            L.Storage.listener.follow('change',function (e) {
                if (!e || writing) return;
                if (e.name === KEY) changeMode();
                else if (e.name === FLAG || e.name === 'tmdb_proxy_image' || e.name === 'tmdb_proxy_api') {
                    // External/user changes have priority for this session.
                    cancel(); forget(); suspended = true;
                }
            });
        }
        if (L.SettingsApi && L.SettingsApi.addComponent && L.SettingsApi.addParam) {
            L.SettingsApi.addComponent({component:COMPONENT,name:'TMDB Auto Proxy',after:'tmdb',icon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>'});
            L.SettingsApi.addParam({component:COMPONENT,param:{name:KEY,type:'select',values:{on:'Включить',off:'Выключить'},default:'on'},field:{name:'Автоматическое управление прокси CUB',description:'После 5 разных ошибок за 12 секунд проверяет 2 постера и API через CUB. При успехе включает штатный прокси; каждые 3 минуты проверяет восстановление прямого доступа.'},onChange:changeMode});
        }
    }
    window.__lampautils_tmdb_auto_proxy__ = true;
    if (window.appready) init();
    else if (L.Listener && L.Listener.follow) L.Listener.follow('app',function (e) { if (e.type === 'ready') init(); });
})();
