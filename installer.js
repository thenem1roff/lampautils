/* LampaUtils v1.4.0 — personal plugin installer, thenem1roff */
(function () {
    'use strict';
    if (!window.Lampa || window.lampautils_installer_ready) return;

    var L = window.Lampa;
    var COMPONENT = 'lampautils_installer';
    var CATALOG = [
        {id:'parser', restart:false, name:'AutoParser', author:'thenem1roff', url:'https://thenem1roff.github.io/lampautils/autoparser.js', required:true, info:'При ошибке поиска автоматически переходит к следующему парсеру. Можно менять порядок, проверять пинг или выбрать один парсер вручную.'},
        {id:'glass_test', restart:true, name:'Lampa tv os glass', author:'thenem1roff / Llowmikee et al.', url:'https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js', required:true, info:'Основная тема оформления в стиле tvOS. Форк Llowmikee/AppleTVAGNativeNG.'},
        {id:'tmdb', restart:true, name:'TMDB Proxy', author:'CUB', url:'https://cub.best/plugin/tmdb-proxy', required:true, info:'Оригинальный прокси CUB для TMDB API и изображений; маршрутизацией управляет сам CUB.'},
        {id:'tmdb_auto', restart:true, name:'TMDB Auto Proxy', author:'thenem1roff', url:'https://thenem1roff.github.io/lampautils/tmdb-auto-proxy.js', required:true, info:'Управляет штатным переключателем прокси CUB при массовых ошибках, проверяет постеры и API, повторяет загрузку и возвращается к прямому доступу.'},
        {id:'diagnostics', restart:false, name:'Диагностика', author:'thenem1roff', url:'https://thenem1roff.github.io/lampautils/diagnostics.js', optional:true, info:'Ручной сбор диагностических отчётов. Не выполняет проверки при запуске.'},
        {id:'ts', restart:false, name:'TorrServer Settings', author:'pavelpikta', url:'https://lampaplugins.github.io/store/pavelpikta/torrserver-settings.js', info:'Позволяет менять настройки TorrServer прямо в Lampa. Например, можно задать размер кэша и сохранить изменения на сервере.'},
    ];
    var started = false, busy = false, remote = [], remoteNote = '';

    function notify(message) { L.Noty.show(message); }
    function normalize(value) {
        var url = String(value || '').trim().replace(/^https?:\/\//i,'').replace(/[?#].*$/,'').replace(/\/+$/,'');
        var slash = url.indexOf('/');
        var host = (slash < 0 ? url : url.slice(0,slash)).toLowerCase();
        var path = slash < 0 ? '' : url.slice(slash);
        var raw = /^(?:raw\.githubusercontent\.com|github\.com)$/.test(host) && path.match(/^\/([^/]+)\/([^/]+)\/(?:refs\/heads\/|blob\/|raw\/)?(?:main|master|gh-pages)\/(.+)$/);
        if (raw) { host = raw[1].toLowerCase()+'.github.io'; path = '/'+raw[2]+'/'+raw[3]; }
        var mirrors = ['cub.best','cub.black','cub.watch','cub.red','cub.rip','standby.cub.red','durex.monster','cubnotrip.top','kurwa-bober.ninja','nackhui.com'];
        if (L.Manifest && Array.isArray(L.Manifest.cub_mirrors)) mirrors = mirrors.concat(L.Manifest.cub_mirrors);
        if (mirrors.indexOf(host) >= 0 && /^\/plugin\//.test(path)) host = 'cub.best';
        return host + path;
    }
    function array(value) { return Array.isArray(value) ? value : []; }
    function urlOf(p) { return typeof p === 'string' ? p : p && (p.url || p.link); }
    function active(p) { return typeof p === 'string' || (p && (p.status === true || Number(p.status) === 1)); }
    function match(list, urls) {
        var keys = urls.map(normalize);
        return array(list).filter(function(p){ return keys.indexOf(normalize(urlOf(p))) >= 0; });
    }
    function snapshot() {
        var local = array(L.Plugins.get());
        var cached = L.Storage && L.Storage.get ? array(L.Storage.get('account_plugins', '[]')) : [];
        var queued = typeof L.Plugins.awaits === 'function' ? array(L.Plugins.awaits()) : [];
        var loaded = typeof L.Plugins.loaded === 'function' ? array(L.Plugins.loaded()) : [];
        return {local:local, synced:remote.concat(cached), runtime:queued.concat(loaded)};
    }
    function status(p, s) {
        var urls = [p.url].concat(p.aliases || []);
        var own = match(s.local, urls), sync = match(s.synced, urls), run = match(s.runtime, urls);
        if (own.some(active)) return {code:'active', label:'Уже установлен'};
        if (sync.some(active)) return {code:'active', label:'Установлен через CUB'};
        if (run.length || (p.id === 'glass_test' && window.__LAMPAGLASS_TEST_TOPNAV__ && !own.length && !sync.length)) return {code:'active', label:'Уже загружен / в очереди'};
        if (p.id === 'parser' && window.lampautils_autoparser && !own.length && !sync.length) return {code:'active',label:'Уже загружен'};
        if (sync.length) return {code:'sync_disabled', label:'Отключён в CUB; включается штатно'};
        if (own.length) return {code:'disabled', label:'Установлен, но отключён', entry:own[0]};
        return {code:'missing', label:'Не установлен'};
    }
    function returnTo(controller) { L.Controller.toggle(controller || 'settings_component'); }
    function available() {
        return L.Plugins && ['get','add','save','push'].every(function(key){return typeof L.Plugins[key] === 'function';}) && L.Select && typeof L.Select.show === 'function';
    }
    function apply(ids, controller) {
        var result = [], needsRestart = false, finishing = false;
        CATALOG.forEach(function(p) {
            if (ids.indexOf(p.id) < 0) return;
            var st = status(p,snapshot());
            try {
                if (st.code === 'missing') {
                    L.Plugins.add({url:p.url,status:1,name:p.name,author:p.author});
                    if (p.restart) needsRestart = true;
                    result.push({title:p.name,subtitle:'Добавлен в список; загрузку проверяет Lampa',noenter:true});
                } else if (st.code === 'disabled') {
                    st.entry.status = 1;
                    L.Plugins.save();
                    L.Plugins.push(st.entry);
                    if (p.restart) needsRestart = true;
                    result.push({title:p.name,subtitle:'Включён в списке; загрузку проверяет Lampa',noenter:true});
                } else {
                    result.push({title:p.name,subtitle:'Пропущен: '+st.label,noenter:true});
                }
            } catch (e) {
                console.warn('[LampaUtils]',p.id,e);
                result.push({title:p.name,subtitle:'Ошибка API; проверьте расширения',noenter:true});
            }
        });
        returnTo(controller);
        if (!result.length) { notify('LampaUtils: ничего не выбрано'); return; }
        if (ids.indexOf('parser') >= 0) {
            var s = snapshot();
            var legacy = ['https://lampame.github.io/main/pubtorr.js','https://lampame.github.io/main/pubtorr/pubtorr.js'];
            if (match(s.local.concat(s.synced),legacy).some(active) || match(s.runtime,legacy).length) {
                result.push({title:'Старый переключатель остался в Lampa',subtitle:'Для теста отключите «Переключение парсера» в расширениях и перезапустите Lampa.',noenter:true});
            }
        }
        if (ids.indexOf('glass_test') >= 0) {
            var oldTheme = ['https://thenem1roff.github.io/lampautils/lampa-glass.js'];
            var oldState = snapshot();
            if (match(oldState.local.concat(oldState.synced),oldTheme).some(active) || match(oldState.runtime,oldTheme).length || window.lampaGlassLoaded) {
                result.push({title:'Старый Lampa Glass ещё активен',subtitle:'Отключите старую тему в расширениях перед перезапуском. Установщик её не удаляет.',noenter:true});
            }
        }
        if (ids.indexOf('tmdb_auto') >= 0 || ids.indexOf('tmdb') >= 0) {
            var cub = CATALOG.filter(function(p){return p.id === 'tmdb';})[0];
            var cubState = status(cub,snapshot());
            if (cubState.code === 'disabled' || cubState.code === 'sync_disabled') {
                result.push({title:'TMDB Proxy (CUB) отключён',subtitle:'Включите его в расширениях или используйте встроенный CUB Proxy; автоматический модуль не заменяет маршрутизацию.',noenter:true});
            }
        }
        result.push({title:'Готово',subtitle:needsRestart?'Приложение перезагрузится':'Вернуться назад',done:true});
        L.Select.show({title:'LampaUtils — результат',items:result,onBack:function(){returnTo(controller);},onSelect:function(item){
            if (!item || !item.done || finishing) return;
            finishing = true;
            if (needsRestart) window.location.reload();
            else returnTo(controller);
        }});
    }
    function confirm(ids, controller, title) {
        returnTo(controller);
        if (!ids.length) { notify('LampaUtils: нет подходящих плагинов'); return; }
        var names = CATALOG.filter(function(p){return ids.indexOf(p.id)>=0;}).map(function(p){return p.name;});
        L.Select.show({title:title,items:[{title:'Подтвердить ('+ids.length+')',subtitle:names.join(', '),ok:true},{title:'Отмена'}],onBack:function(){returnTo(controller);},onSelect:function(item){if(item.ok) apply(ids,controller);else returnTo(controller);}});
    }
    function showCatalog(controller) {
        var s = snapshot();
        var items = CATALOG.map(function(p){
            var st = status(p,s);
            var selectable = st.code === 'missing' || st.code === 'disabled';
            return {id:p.id,title:p.name,subtitle:st.label+' · '+p.info,checkbox:selectable,checked:st.code==='missing'&&!p.optional,noenter:!selectable};
        });
        if (remoteNote) items.unshift({title:remoteNote,separator:true});
        items.push({title:'Установить выбранные',install:true});
        L.Select.show({title:'LampaUtils — выбор плагинов',items:items,onBack:function(){returnTo(controller);},onSelect:function(item){
            if(item.install) confirm(items.filter(function(x){return x.checkbox && x.checked;}).map(function(x){return x.id;}),controller,'Установка выбранных');
            else returnTo(controller);
        }});
    }
    function open(mode) {
        if (busy) return;
        if (!available()) { notify('LampaUtils: API расширений не поддерживается этой версией Lampa'); return; }
        var controller = L.Controller.enabled().name;
        var done = false, timer;
        busy = true;
        function finish(list, note) {
            if(done) return;
            done = true; busy = false; clearTimeout(timer);
            remote = array(list); remoteNote = note || '';
            if (L.Controller.enabled().name !== controller) return;
            if (mode === 'choose') { showCatalog(controller); return; }
            var s = snapshot();
            var ids = CATALOG.filter(function(p){return p.required && status(p,s).code === 'missing';}).map(function(p){return p.id;});
            if (remoteNote) notify(remoteNote);
            confirm(ids,controller,'Установить базовые плагины');
        }
        var api = L.Account && L.Account.Api;
        if (!api || typeof api.plugins !== 'function') { finish([], 'CUB: проверка по локальному списку и кэшу'); return; }
        timer = setTimeout(function(){finish([], 'CUB недоступен: проверка по локальному списку и кэшу');},4500);
        try { api.plugins(function(list){finish(list,Array.isArray(list)?'':'CUB: проверка по локальному списку и кэшу');}); }
        catch(e){finish([], 'CUB недоступен: проверка по локальному списку и кэшу');}
    }
    function init() {
        if (started) return;
        if (!L.SettingsApi || !L.SettingsApi.addComponent || !L.SettingsApi.addParam) {console.warn('[LampaUtils] SettingsApi unavailable');return;}
        started = true;
        L.SettingsApi.addComponent({component:COMPONENT,name:'LampaUtils',after:'plugins',icon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h16v15H4zM8 3v4m8-4v4M8 12h8m-4-4v8"/></svg>'});
        function button(key,name,description,mode){
            L.SettingsApi.addParam({component:COMPONENT,param:{name:COMPONENT+'_'+key,type:'button'},field:{name:name,description:description},onChange:function(){open(mode);}});
        }
        button('required','Установить базовые','AutoParser, Lampa tv os glass, TMDB Proxy (CUB) и TMDB Auto Proxy.','required');
        button('choose','Выбрать плагины','Отметьте нужные расширения и нажмите «Установить выбранные».','choose');
    }
    window.lampautils_installer_ready = true;
    if(window.appready) init(); else L.Listener.follow('app',function(e){if(e.type==='ready')init();});
})();

