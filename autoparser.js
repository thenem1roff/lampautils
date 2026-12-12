/* AutoParser 1.0.0 | thenem1roff/lampautils */
(function () {
    'use strict';
    var L = window.Lampa;
    if (!L || window.lampautils_autoparser) return;
    var catalog = ['jac.red', 'jacred.su', 'jr.maxvol.pro', 'jacred.stream',
        'ru.jacred.stream', 'jac.black', 'ru.jac.black', 'lampa.app'];
    var key = 'lampautils_autoparser_v1';
    var order, manual, mode, enabled, current, running, redraw, started;
    var failures = {}, samples = {}, generation = 0, sampledAt = 0;
    var cooldown = 600000;

    function apiKey(host) {
        return host === 'jacred.stream' || host === 'ru.jacred.stream' ? 'pp' : '';
    }
    function notify(s) { L.Noty.show('AutoParser · ' + s); }
    function save() {
        L.Storage.set(key, {order:order.slice(), manual:manual, mode:mode, enabled:enabled});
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
        // Never silently replace a private server, personal key or multi-source setup.
        enabled = typeof cfg.enabled === 'boolean' ? cfg.enabled :
            (!host || host === order[0]) && !L.Storage.field('jackett_key') &&
            (L.Storage.field('parser_use_link') || 'one') === 'one';
    }
    function jackettMode() {
        return L.Storage.field('parser_use') && L.Storage.field('parser_torrent_type') === 'jackett';
    }
    function candidates() {
        if (mode === 'manual') return [manual];
        var now = Date.now();
        var ready = order.filter(function (h) { return !(failures[h] > now); });
        return ready.length ? ready : order.slice();
    }
    function install(parser) {
        var original = parser.get, clear = parser.clear;
        parser.clear = function () {
            generation++;
            return clear.apply(this, arguments);
        };
        parser.get = function (params, success, error) {
            if (!enabled || !jackettMode() || !params || typeof success !== 'function' ||
                typeof error !== 'function') return original.apply(this, arguments);
            if (running) running.stop();
            var token = generation, list = candidates(), index = 0;
            function attempt() {
                var h = list[index++], settled = false;
                function finish(data, message) {
                    if (settled || token !== generation) return;
                    settled = true;
                    if (data && Array.isArray(data.Results)) {
                        delete failures[h];
                        if (mode === 'order' && (index > 1 || (current && current !== h))) {
                            notify('Переключено на ' + h);
                        }
                        current = h;
                        success(data);
                        return;
                    }
                    failures[h] = Date.now() + cooldown;
                    if (index < list.length) attempt();
                    else error(list.length === 1 ? (message || h + ' не ответил') :
                        'Нет ответа от доступных парсеров. Проверьте список в AutoParser.');
                }
                try {
                    parser.jackett(params, 'https://' + h, apiKey(h), 0,
                        function (data) { finish(data); },
                        function (message) { finish(null, message); });
                } catch (e) {
                    if (settled) throw e;
                    // Incompatible API: don't repeat the same programming error eight times.
                    settled = true;
                    error('AutoParser: несовместимая версия Jackett в Lampa');
                }
            }
            attempt();
        };
    }

    // Only a user action starts probes. A valid empty Results array is enough.
    function diagnose() {
        if (running) return;
        var queue = order.slice(), done = 0, net = new L.Reguest(), timer;
        var job = {stop:function () {
            if (running !== job) return;
            running = null;
            clearTimeout(timer);
            net.clear();
            redraw();
        }};
        running = job;
        samples = {};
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
                if (ok) { done++; delete failures[h]; }
                next();
            }
            net.timeout(4000);
            timer = setTimeout(function () { finish(null); }, 4500);
            net.native('https://' + h + '/api/v2.0/indexers/all/results?apikey=' + apiKey(h) +
                '&Query=lampautilscheck7391', finish, function () { finish(null); });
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
        showList(order[0]);
    }
    function back() { L.Controller.toggle('settings_component'); }
    function showList(focus) {
        var top = candidates()[0];
        L.Select.show({
            title:'AutoParser · ' + (mode === 'manual' ? 'Вручную' : 'По порядку'),
            items:order.map(function (h,i) {
                var details = [ping(h)];
                if (h === top) details.push(mode === 'manual' ? 'Выбран' : 'Первый для поиска');
                if (mode === 'order' && failures[h] > Date.now()) details.push('Временная пауза');
                return {title:(i+1) + '. ' + h, subtitle:details.join(' · '),
                    host:h, selected:h === (focus || top)};
            }),
            onBack:back,
            onSelect:function (item) { actions(item.host); }
        });
    }
    function actions(h) {
        var i = order.indexOf(h);
        var items = [{title:'Выбрать вручную',subtitle:'Искать только через ' + h, manual:true}];
        if (i > 0) items.push({title:'Поднять выше',to:i-1});
        if (i < order.length-1) items.push({title:'Опустить ниже',to:i+1});
        if (i > 1) items.push({title:'Поставить первым',to:0});
        L.Select.show({
            title:h, items:items,
            onBack:function () { showList(h); },
            onSelect:function (item) {
                if (item.manual) {
                    manual = h;
                    mode = 'manual';
                    enabled = true;
                    delete failures[h];
                } else {
                    order.splice(i,1);
                    order.splice(item.to,0,h);
                    delete failures[h];
                }
                save();
                redraw();
                showList(h);
            }
        });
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
                        manual = choice.title;
                        mode = 'manual';
                        enabled = true;
                        save();
                        redraw();
                        back();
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
            return 'Нажмите ОК на парсере, чтобы выбрать его или изменить его место в списке.';
        },function () { showList(); });
        button('check','Проверить доступность и пинг',function () {
            var n = Object.keys(samples).length;
            if (running) return 'Проверено ' + n + ' из ' + order.length + '. Нажмите ещё раз для отмены.';
            if (sampledAt) return 'Ответили ' + order.filter(function (h) {return samples[h];}).length +
                ' из ' + order.length + '. Время ответа API указано в списке.';
            return 'Измерить время ответа каждого парсера без изменения порядка.';
        },function () {
            if (running) running.stop();
            else diagnose();
        });
        button('sort','Отсортировать по пингу',function () {
            return 'Быстрые парсеры окажутся сверху, недоступные — в конце. Порядок сохранится.';
        },sort);
    }
    function init() {
        if (started) return;
        started = true;
        var parser = L.Parser;
        if (!parser || typeof parser.get !== 'function' || typeof parser.clear !== 'function' ||
            typeof parser.jackett !== 'function' || !L.SettingsApi || !L.Reguest) {
            if (L.Noty) notify('Эта версия Lampa не поддерживается');
            return;
        }
        load();
        settings();
        install(parser);
    }
    window.lampautils_autoparser = true;
    if (window.appready) init();
    else L.Listener.follow('app',function (e) { if (e.type === 'ready') init(); });
})();
