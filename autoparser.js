/* AutoParser 1.3.4 | thenem1roff/lampautils */
(function () {
    'use strict';
    var L = window.Lampa;
    if (!L || window.lampautils_autoparser) return;
    var catalog = ['jac.red', 'jacred.su', 'jr.maxvol.pro', 'jacred.stream',
        'ru.jacred.stream', 'jac.black', 'ru.jac.black', 'lampa.app'];
    var key = 'lampautils_autoparser_v1';
    var order, active, manual, mode, enabled, current, running, redraw, started;
    var failures = {}, samples = {}, pendingSearches = [], sampledAt = 0;
    var searchHook, compatible, metadata = {};
    var cooldown = 600000;

    function apiKey(host) {
        return host === 'jacred.stream' || host === 'ru.jacred.stream' ? 'pp' : '';
    }
    function notify(s) { L.Noty.show('Автопарсер · ' + s); }
    function save() {
        L.Storage.set(key, {order:order.slice(), active:active, manual:manual, mode:mode, enabled:enabled});
    }
    function load() {
        var cfg = L.Storage.get(key, '{}') || {};
        var saved = Array.isArray(cfg.order) ? cfg.order : [];
        order = saved.concat(catalog).filter(function (h,i,a) {
            return catalog.indexOf(h) >= 0 && a.indexOf(h) === i;
        });
        var host = String(L.Storage.field('jackett_url') || '').toLowerCase()
            .replace(/^https?:\/\//,'').replace(/\/+$/,'');
        manual = order.indexOf(cfg.manual) >= 0 ? cfg.manual : order.indexOf(host) >= 0 ? host : order[0];
        mode = cfg.mode === 'manual' ? 'manual' : 'order';
        active = order.indexOf(cfg.active) >= 0 ? cfg.active : mode === 'manual' ? manual : null;
        // Never silently replace a private server, personal key or multi-source setup.
        enabled = typeof cfg.enabled === 'boolean' ? cfg.enabled :
            (!host || host === order[0]) && !L.Storage.field('jackett_key') &&
            (L.Storage.field('parser_use_link') || 'one') === 'one';
    }
    function enableParserOnInstall() {
        var marker = 'lampautils_autoparser_native_enabled_v1';
        if (L.Storage.get(marker,false) === true || L.Storage.get(marker,false) === 'true') return;
        if (!L.Storage.field('parser_use')) L.Storage.set('parser_use','true');
        L.Storage.set(marker,true);
    }
    function jackettMode() {
        return L.Storage.field('parser_use') && L.Storage.field('parser_torrent_type') === 'jackett';
    }
    function sequence() {
        var i = order.indexOf(active);
        return i > 0 ? order.slice(i).concat(order.slice(0,i)) : order.slice();
    }
    function candidates() {
        if (mode === 'manual') return [manual];
        var now = Date.now();
        var list = sequence();
        var ready = list.filter(function (h) { return !(failures[h] > now); });
        return ready.length ? ready : list;
    }
    // Real searches and the offline self-test use the same sequential dispatcher.
    function dispatch(list, request, valid, failed, success, error) {
        var index = 0;
        function attempt() {
            var h = list[index++], settled = false;
            function finish(data, message) {
                if (settled || !valid()) return;
                settled = true;
                if (data && Array.isArray(data.Results)) {
                    success(data, h, index);
                    return;
                }
                failed(h);
                if (index < list.length) attempt();
                else error(list.length === 1 ? (message || h + ' не ответил') :
                    'Нет ответа от доступных парсеров. Проверьте список в AutoParser.');
            }
            try {
                request(h, function (data) { finish(data); }, function (msg) { finish(null,msg); });
            } catch (e) {
                if (settled) throw e;
                settled = true;
                error('AutoParser: несовместимая версия Jackett в Lampa');
            }
        }
        attempt();
    }
    // jackett() uses Lampa's shared transport. Invalidate only searches we own;
    // clear() belongs to the host and may also cancel unrelated native requests.
    function cancelSearches(report) {
        var cancelled = pendingSearches.splice(0);
        if (report) cancelled.forEach(function (cancel) {
            try { cancel(); } catch (e) { /* One closed view must not block the rest. */ }
        });
    }
    function install(parser) {
        var original = parser.get, clear = parser.clear;
        parser.clear = function () {
            cancelSearches(false);
            return clear.apply(this, arguments);
        };
        searchHook = function (params, success, error) {
            if (!enabled || !jackettMode() || !params || typeof success !== 'function' ||
                typeof error !== 'function') return original.apply(this, arguments);
            if (running) running.stop();
            function cancel() { error('Автопарсер выключен.'); }
            function settle() {
                var i = pendingSearches.indexOf(cancel);
                if (i < 0) return false;
                pendingSearches.splice(i,1);
                return true;
            }
            pendingSearches.push(cancel);
            dispatch(candidates(), function (h, done, fail) {
                parser.jackett(params, 'https://' + h, apiKey(h), 0, done, fail);
            }, function () { return pendingSearches.indexOf(cancel) >= 0; },
            function (h) { failures[h] = Date.now() + cooldown; },
            function (data,h,index) {
                if (!settle()) return;
                delete failures[h];
                if (mode === 'order' && (index > 1 || (current && current !== h))) {
                    notify('Переключено на ' + h);
                }
                current = h;
                success(data);
            }, function (msg) { if (settle()) error(msg); });
        };
        parser.get = searchHook;
    }

    var backups = [
        ['Миссия невыполнима 2', 'Mission: Impossible II', 2000],
        ['Гарри Поттер и Кубок огня', 'Harry Potter and the Goblet of Fire', 2005],
        ['История игрушек 3', 'Toy Story 3', 2010],
        ['Звёздные войны: Пробуждение силы', 'Star Wars: The Force Awakens', 2015],
        ['Довод', 'Tenet', 2020]
    ];
    var cursor = Math.floor(Date.now() / 86400000) % backups.length;

    // Use only the already loaded public popular movies row, never searches or history.
    function popularMovie() {
        try {
            var page = L.Activity.active();
            if (!page || page.component !== 'main') return;
            var rows = page.activity.component.items;
            var popular = L.Lang.translate('title_popular_movie');
            if (!popular || !Array.isArray(rows)) return;
            var cutoff = Date.now() - 365 * 86400000;
            for (var i = 0; i < rows.length; i++) {
                var row = rows[i] && rows[i].data;
                if (!row || row.title !== popular || !Array.isArray(row.results)) continue;
                for (var j = 0; j < Math.min(row.results.length,30); j++) {
                    var m = row.results[j];
                    if (!m || m.first_air_date || (m.media_type && m.media_type !== 'movie') ||
                        !(m.vote_count >= 5000) || !(Date.parse(m.release_date) < cutoff) ||
                        typeof m.title !== 'string' || !m.title || m.title.length > 120 ||
                        typeof m.original_title !== 'string' || m.original_title.length > 120 ||
                        m.original_language === 'ja') continue;
                    return [m.title,m.original_title,parseInt(m.release_date,10)];
                }
            }
        } catch (e) { /* Older builds can omit the public row. */ }
    }
    function filmPair() {
        var primary = popularMovie() || backups[cursor];
        if (primary[2] === backups[cursor][2]) cursor = (cursor+1) % backups.length;
        var fallback = backups[cursor];
        cursor = (cursor+1) % backups.length;
        return [primary,fallback];
    }
    function summarize(rows) {
        var voice = false, peers = false;
        function countable(x) {
            return (typeof x === 'number' || (typeof x === 'string' && /^\d+$/.test(x))) &&
                isFinite(x) && Number(x) >= 0;
        }
        for (var i = 0; i < Math.min(20,rows.length); i++) {
            var r = rows[i] || {};
            if (!peers) peers = countable(r.Seeders) && countable(r.Peers);
            if (!voice) {
                var names = r.info && r.info.voices;
                voice = Array.isArray(names) && names.some(function (v) {
                    return typeof v === 'string' && /\S/.test(v);
                });
                if (!voice && Array.isArray(r.ffprobe)) voice = r.ffprobe.some(function (t) {
                    var tags = t && t.tags;
                    return tags && t.codec_type === 'audio' && /^(rus|ru)$/i.test(tags.language) &&
                        /\S/.test(tags.title || tags.handler_name || '');
                });
            }
            if (voice && peers) return 'Полная информация';
        }
        if (!rows.length) return 'Не определено';
        if (peers) return 'Озвучки не найдены';
        if (voice) return 'Нет статистики раздачи';
        return 'Базовая информация';
    }
    function diagnose() {
        if (running) return;
        var queue = sequence(), done = 0, net = new L.Reguest(), timer, films = filmPair();
        var job = {stop:function () {
            if (running !== job) return;
            running = null;
            clearTimeout(timer);
            net.clear();
            redraw();
        }};
        running = job;
        samples = {};
        metadata = {};
        sampledAt = 0;
        function probe(h, attempt, firstMs) {
            var film = films[attempt], start = Date.now(), settled = false;
            function finish(data) {
                if (running !== job || settled) return;
                settled = true;
                var ms = Math.max(1, Date.now() - start);
                clearTimeout(timer);
                net.clear();
                var ok = data && Array.isArray(data.Results);
                if (ok && !attempt && !data.Results.length) {
                    probe(h,1,ms);
                    return;
                }
                samples[h] = firstMs || (ok ? ms : null);
                if (samples[h]) {
                    done++;
                    metadata[h] = ok ? summarize(data.Results) : 'Не определено';
                    delete failures[h];
                }
                next();
            }
            timer = setTimeout(function () { finish(null); }, 6500);
            try {
                var query = encodeURIComponent(film[0]);
                net.timeout(6000);
                net.native('https://' + h + '/api/v2.0/indexers/all/results?apikey=' + apiKey(h) +
                    '&Query=' + query + '&title=' + query + '&title_original=' + encodeURIComponent(film[1]) +
                    '&year=' + film[2] + '&is_serial=1&Category[]=2000',
                    finish, function () { finish(null); });
            } catch (e) { finish(null); }
        }
        function next() {
            if (running !== job) return;
            redraw();
            if (!queue.length) {
                sampledAt = Date.now();
                job.stop();
                notify('Ответили ' + done + ' из ' + order.length + '. Результаты в списке парсеров.');
                return;
            }
            probe(queue.shift(),0,0);
        }
        next();
    }
    function ping(h) {
        if (running && !Object.prototype.hasOwnProperty.call(samples,h)) return 'Ожидает проверки';
        if (samples[h] === null) return 'Нет ответа';
        return samples[h] ? samples[h] + ' мс' : 'Не проверен';
    }
    function sort() {
        if (running) return notify('Дождитесь окончания проверки');
        if (!sampledAt || Date.now() - sampledAt > 600000) return notify('Сначала проверьте парсеры');
        if (!order.some(function (h) { return samples[h]; })) return notify('Нет доступных парсеров');
        var before = order.slice();
        order.sort(function (a,b) {
            return (samples[a] || Infinity) - (samples[b] || Infinity) ||
                before.indexOf(a) - before.indexOf(b);
        });
        save();
        redraw();
        showList();
    }
    function back() { L.Controller.toggle('settings_component'); }
    function activate(h) {
        active = manual = h;
        enabled = true;
        delete failures[h];
        save();
        redraw();
        back();
        notify('Активный парсер · ' + h);
    }
    function showList(edit,focus) {
        var top = candidates()[0];
        L.Select.show({
            title:edit ? 'Изменить порядок · Выберите парсер' : 'Парсеры · Выбор — сделать активным',
            items:order.map(function (h,i) {
                var details = [ping(h)];
                if (metadata[h]) details.push(metadata[h]);
                var badge = h === top ? ' · Активный' : '';
                if (mode === 'order' && failures[h] > Date.now() && h !== top) badge = ' · Пауза';
                return {title:(i+1) + '. ' + h + badge, subtitle:details.join(' · '),
                    host:h, selected:h === (focus || top)};
            }),
            onBack:back,
            onSelect:function (item) {
                if (edit) move(item.host);
                else activate(item.host);
            }
        });
    }
    function move(h) {
        var from = order.indexOf(h);
        var items = order.map(function (other,i) {
            var hint = i === from ? 'Текущее место' :
                (i < from ? 'Перед ' : 'После ') + other;
            return {title:(i+1) + '. ' + hint, to:i, selected:i === from};
        });
        L.Select.show({
            title:h + ' · ОК — поставить сюда',
            items:items,
            onBack:function () { showList(true,h); },
            onSelect:function (item) {
                if (item.to !== from) {
                    order.splice(from,1);
                    order.splice(item.to,0,h);
                    save();
                    redraw();
                }
                showList(true,h);
            }
        });
    }
    function storageCheck() {
        var k = key + '_test_' + Date.now();
        try {
            var store = window.localStorage;
            if (!store) return 'Нет доступа к локальному хранилищу';
            if (store.getItem(k) !== null) return 'Не удалось проверить';
            store.setItem(k,'1');
            var ok;
            try { ok = store.getItem(k) === '1'; }
            finally { store.removeItem(k); }
            return ok && store.getItem(k) === null ? 'Запись и чтение работают' : 'Ошибка записи или чтения';
        } catch (e) { return 'Нет доступа к локальному хранилищу'; }
    }
    function testSwitch() {
        var list = sequence().slice(0,2), seen = [], passed = false;
        dispatch(list,function (h,done,fail) {
            seen.push(h);
            if (h === list[0]) fail();
            else done({Results:[]});
        },function () { return true; },function () {},function (data,h) {
            passed = seen.length === 2 && h === list[1];
        },function () {});
        device(passed ? 'Успешно · ' + seen.join(' → ') : 'Не удалось переключиться');
    }
    function device(result) {
        function safe(v) { return String(v || 'Не определено').replace(/[<>&]/g,'').slice(0,48); }
        var platform;
        try { platform = L.Platform && L.Platform.get && L.Platform.get(); } catch (e) {}
        var linked = compatible && L.Parser.get === searchHook;
        var network = running ? 'Идёт проверка' : sampledAt ?
            'Ответили ' + order.filter(function (h) {return samples[h];}).length + ' из ' + order.length :
            'Запустите «Проверить доступность и пинг»';
        var rows = [
            {title:'Тест переключения',subtitle:result || 'Имитация ошибки первого парсера без сети и изменения настроек.',test:true},
            {title:'Платформа · ' + safe(platform),subtitle:'Lampa ' + safe(L.Manifest && L.Manifest.app_version) + ' · Автопарсер 1.3.4'},
            {title:'Подключение к поиску',subtitle:!compatible ? 'Нет совместимого API Jackett' :
                !linked ? 'Обработчик поиска изменён' : !enabled ? 'Автопарсер выключен' :
                !jackettMode() ? 'Включите парсер и выберите Jackett' : 'Подключено · ' + (mode === 'order' ? 'По порядку' : 'Вручную')},
            {title:'Следующий для поиска',subtitle:linked && enabled && jackettMode() ? candidates()[0] : 'Штатный поиск Lampa'},
            {title:'Последний успешный ответ',subtitle:current || 'Пока нет успешных ответов'},
            {title:'Локальное хранилище',subtitle:storageCheck()},
            {title:'Проверка сети',subtitle:network},
            {title:'Вернуться',exit:true}
        ];
        rows.forEach(function (r) { r.noenter = !r.test && !r.exit; });
        L.Select.show({title:'Диагностика устройства',items:rows,onBack:back,
            onSelect:function (item) { if (item.test) testSwitch(); else back(); }});
    }
    function chooseMode() {
        L.Select.show({
            title:'Режим поиска',
            items:[
                {title:'По порядку', subtitle:'При ошибке перейти к следующему парсеру в списке.',
                    selected:mode === 'order', value:'order'},
                {title:'Вручную', subtitle:'Выбрать один парсер без автопереключения.',
                    selected:mode === 'manual', value:'manual'}
            ],
            onBack:back,
            onSelect:function (item) {
                if (item.value === 'manual') {
                    L.Select.show({title:'Выберите парсер',items:order.map(function (h) {
                        return {title:h,subtitle:ping(h),selected:h === manual};
                    }),onBack:chooseMode,onSelect:function (choice) {
                        mode = 'manual';
                        activate(choice.title);
                    }});
                } else {
                    mode = 'order';
                    enabled = true;
                    save();
                    redraw();
                    back();
                }
            }
        });
    }
    function settings() {
        var api = L.SettingsApi, views = {};
        function button(id, title, description, click) {
            api.addParam({component:'autoparser',param:{name:'autoparser_' + id,type:'button'},
                field:{name:title,description:description()},onChange:click,
                onRender:function (item) {
                    views[id] = function () { item.find('.settings-param__descr').text(description()); };
                    views[id]();
                }});
        }
        redraw = function () { Object.keys(views).forEach(function (id) { views[id](); }); };
        // Use the existing parser section; keep the private settings template for the submenu.
        if(L.Settings && typeof L.Settings.create==='function' && L.Settings.listener &&
           typeof L.Settings.listener.follow==='function' && L.Template && typeof L.Template.add==='function'){
            L.Template.add('settings_autoparser','<div></div>');
            api.addParam({component:'parser',param:{name:'autoparser_open',type:'button'},
                field:{name:'Автопарсер',description:'Автоматическое переключение и порядок парсеров Jackett.'},
                onChange:function(){L.Settings.create('autoparser',{onBack:function(){L.Settings.create('parser');}});}});
            L.Settings.listener.follow('open',function(e){
                if(!e||e.name!=='parser'||!e.body||typeof e.body.find!=='function')return;
                var row=e.body.find('[data-name="autoparser_open"]'), target=e.body.find('[data-name="parser_torrent_type"]');
                if(row.length&&target.length){
                    // Outside the conditional parser group, so settings remain accessible when disabled.
                    var parent=target.parent();
                    if(parent.is('[data-parent="parser"]'))parent.before(row);
                    else target.before(row);
                }
            });
        }else{
        api.addComponent({component:'autoparser',name:'Автопарсер',after:'parser',
            icon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h17l-4-4m4 4-4 4M21 17H4l4 4m-4-4 4-4"/></svg>'});
        }
        function deviceButton() {
            button('device','Диагностика устройства',function () {
                return 'Автопарсер 1.3.4 · Версия Lampa, подключение, хранилище и тест переключения.';
            },function () { device(); });
        }
        if (!compatible) return deviceButton();
        button('enabled','Использовать Автопарсер',function () {
            if (!jackettMode()) return 'В настройках Lampa включите парсер и выберите Jackett.';
            return enabled ? 'Включено · Для поиска из карточки используются адреса Автопарсера.' :
                'Выключено · Используются обычные настройки Lampa.';
        },function () {
            if (!jackettMode()) return notify('Включите Jackett в настройках парсера Lampa');
            enabled = !enabled;
            if (!enabled) cancelSearches(true);
            save();
            redraw();
        });
        button('mode','Режим поиска',function () {
            return mode === 'manual' ? 'Вручную · Только ' + manual :
                'По порядку · Начинать с ' + candidates()[0] + ', при ошибке перейти к следующему.';
        },chooseMode);
        button('list','Список парсеров',function () {
            return 'Выбор — сделать парсер активным. Режим поиска и порядок списка сохранятся.';
        },function () { showList(); });
        button('check','Проверить доступность и пинг',function () {
            var n = Object.keys(samples).length;
            if (running) return 'Проверено ' + n + ' из ' + order.length + '. Нажмите ещё раз для отмены.';
            if (sampledAt) return 'Ответили ' + order.filter(function (h) {return samples[h];}).length +
                ' из ' + order.length + '. Время ответа API указано в списке.';
            return 'Проверить время ответа, получение озвучки, сиды/пиры из торрента.';
        },function () {
            if (running) running.stop();
            else diagnose();
        });
        button('sort','Отсортировать по пингу',function () {
            return 'Быстрые парсеры окажутся сверху, недоступные — в конце. Порядок сохранится.';
        },sort);
        button('edit','Изменить порядок вручную',function () {
            return 'Выберите парсер, затем новое место. ОК — переместить, Назад — отменить.';
        },function () { showList(true); });
        deviceButton();
    }
    function init() {
        if (started) return;
        started = true;
        var parser = L.Parser;
        if (!L.SettingsApi || !L.Storage || !L.Select) {
            if (L.Noty) notify('Эта версия Lampa не поддерживается');
            return;
        }
        compatible = !!parser && typeof parser.get === 'function' && typeof parser.clear === 'function' &&
            typeof parser.jackett === 'function' && typeof L.Reguest === 'function';
        if (compatible) enableParserOnInstall();
        load();
        settings();
        if (compatible) install(parser);
    }
    window.lampautils_autoparser = true;
    if (window.appready) init();
    else L.Listener.follow('app',function (e) { if (e.type === 'ready') init(); });
})();
