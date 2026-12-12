/* AutoParser 1.2.0 | thenem1roff/lampautils */
(function () {
    'use strict';
    var L = window.Lampa;
    if (!L || window.lampautils_autoparser) return;
    var catalog = ['jac.red', 'jacred.su', 'jr.maxvol.pro', 'jacred.stream',
        'ru.jacred.stream', 'jac.black', 'ru.jac.black', 'lampa.app'];
    var key = 'lampautils_autoparser_v1';
    var order, active, manual, mode, enabled, current, running, redraw, started;
    var failures = {}, samples = {}, generation = 0, sampledAt = 0;
    var searchHook, compatible, metadata = {};
    var cooldown = 600000;

    function apiKey(host) {
        return host === 'jacred.stream' || host === 'ru.jacred.stream' ? 'pp' : '';
    }
    function notify(s) { L.Noty.show('AutoParser · ' + s); }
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
    function install(parser) {
        var original = parser.get, clear = parser.clear;
        parser.clear = function () {
            generation++;
            return clear.apply(this, arguments);
        };
        searchHook = function (params, success, error) {
            if (!enabled || !jackettMode() || !params || typeof success !== 'function' ||
                typeof error !== 'function') return original.apply(this, arguments);
            if (running) running.stop();
            var token = generation;
            dispatch(candidates(), function (h, done, fail) {
                parser.jackett(params, 'https://' + h, apiKey(h), 0, done, fail);
            }, function () { return token === generation; },
            function (h) { failures[h] = Date.now() + cooldown; },
            function (data,h,index) {
                delete failures[h];
                if (mode === 'order' && (index > 1 || (current && current !== h))) {
                    notify('Переключено на ' + h);
                }
                current = h;
                success(data);
            }, error);
        };
        parser.get = searchHook;
    }

    // Inspect at most 20 results, and keep only counters. Never called by searchHook.
    function summarize(rows) {
        var n = Math.min(20,rows.length), voice = 0, peers = 0, rate = 0;
        function countable(x) {
            return (typeof x === 'number' || (typeof x === 'string' && /^\d+$/.test(x))) &&
                isFinite(x) && Number(x) >= 0;
        }
        for (var i = 0; i < n; i++) {
            var r = rows[i] || {}, tracks = Array.isArray(r.ffprobe) ? r.ffprobe : [];
            var names = r.info && r.info.voices;
            var named = Array.isArray(names) && names.some(function (v) {
                return typeof v === 'string' && /\S/.test(v);
            });
            var bitrate = false;
            for (var j = 0; j < tracks.length; j++) {
                var t = tracks[j] || {}, tags = t.tags || {};
                if (t.codec_type === 'audio' && /^(rus|ru)$/i.test(tags.language) &&
                    /\S/.test(tags.title || tags.handler_name || '')) named = true;
                if (t.codec_type === 'video' && t.codec_name !== 'mjpeg' &&
                    (Number(t.bit_rate) > 0 || Number(tags.BPS) > 0)) bitrate = true;
            }
            if (named) voice++;
            if (countable(r.Seeders) && countable(r.Peers)) peers++;
            if (bitrate) rate++;
        }
        if (!n) return 'Пустая выдача · данные не проверены';
        return 'Озвучки ' + voice + '/' + n + ' · Раздают/качают ' + peers + '/' + n +
            ' · Битрейт ' + rate + '/' + n;
    }
    // Only a user action starts probes. A valid empty Results array is enough.
    function diagnose() {
        if (running) return;
        var queue = sequence(), done = 0, net = new L.Reguest(), timer;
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
        function next() {
            if (running !== job) return;
            redraw();
            if (!queue.length) {
                sampledAt = Date.now();
                job.stop();
                notify('Ответили ' + done + ' из ' + order.length + '. Результаты в списке парсеров.');
                return;
            }
            var h = queue.shift(), start = Date.now(), settled = false;
            function finish(data) {
                if (running !== job || settled) return;
                settled = true;
                clearTimeout(timer);
                net.clear();
                var ok = data && Array.isArray(data.Results);
                samples[h] = ok ? Math.max(1, Date.now() - start) : null;
                if (ok) { done++; metadata[h] = summarize(data.Results); delete failures[h]; }
                next();
            }
            var query = encodeURIComponent('Клаус');
            timer = setTimeout(function () { finish(null); }, 6500);
            try {
                net.timeout(6000);
                net.native('https://' + h + '/api/v2.0/indexers/all/results?apikey=' + apiKey(h) +
                    '&Query=' + query + '&title=' + query + '&title_original=Klaus&year=2019&is_serial=1&Category[]=2000',
                    finish, function () { finish(null); });
            } catch (e) { finish(null); }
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
            title:edit ? 'Изменить порядок · Выберите парсер' : 'Парсеры · ОК — сделать активным',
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
            {title:'Платформа · ' + safe(platform),subtitle:'Lampa ' + safe(L.Manifest && L.Manifest.app_version) + ' · AutoParser 1.2.0'},
            {title:'Подключение к поиску',subtitle:!compatible ? 'Нет совместимого API Jackett' :
                !linked ? 'Обработчик поиска изменён' : !enabled ? 'AutoParser выключен' :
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
        api.addComponent({component:'autoparser',name:'AutoParser',
            icon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h17l-4-4m4 4-4 4M21 17H4l4 4m-4-4 4-4"/></svg>'});
        function deviceButton() {
            button('device','Диагностика устройства',function () {
                return 'AutoParser 1.2.0 · Версия Lampa, подключение, хранилище и тест переключения.';
            },function () { device(); });
        }
        if (!compatible) return deviceButton();
        button('enabled','Использовать AutoParser',function () {
            if (!jackettMode()) return 'В настройках Lampa включите парсер и выберите Jackett.';
            return enabled ? 'Включено · Для поиска из карточки используются адреса AutoParser.' :
                'Выключено · Используются обычные настройки Lampa.';
        },function () {
            if (!jackettMode()) return notify('Включите Jackett в настройках парсера Lampa');
            enabled = !enabled;
            save();
            redraw();
        });
        button('mode','Режим поиска',function () {
            return mode === 'manual' ? 'Вручную · Только ' + manual :
                'По порядку · Начинать с ' + candidates()[0] + ', при ошибке перейти к следующему.';
        },chooseMode);
        button('list','Список парсеров',function () {
            return 'ОК — сделать парсер активным. Режим поиска и порядок списка сохранятся.';
        },function () { showList(); });
        button('check','Проверить доступность и пинг',function () {
            var n = Object.keys(samples).length;
            if (running) return 'Проверено ' + n + ' из ' + order.length + '. Нажмите ещё раз для отмены.';
            if (sampledAt) return 'Ответили ' + order.filter(function (h) {return samples[h];}).length +
                ' из ' + order.length + '. Время ответа API указано в списке.';
            return 'Поиск «Клаус» (2019). В списке появятся время ответа и данные первых 20 раздач.';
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
        load();
        settings();
        if (compatible) install(parser);
    }
    window.lampautils_autoparser = true;
    if (window.appready) init();
    else L.Listener.follow('app',function (e) { if (e.type === 'ready') init(); });
})();
