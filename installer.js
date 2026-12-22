/* LampaUtils v1.5.3 — personal plugin installer, thenem1roff */
(function () {
    'use strict';
    if (!window.Lampa || window.lampautils_installer_ready) return;

    var L = window.Lampa;
    var COMPONENT = 'lampautils_installer';
    var CATALOG = [
        {id:'parser', restart:false, name:'Автопарсер', author:'thenem1roff', url:'https://thenem1roff.github.io/lampautils/autoparser.js', info:'При ошибке поиска автоматически переходит к следующему парсеру. Можно менять порядок, проверять пинг или выбрать один парсер вручную.'},
        {id:'glass_test', restart:true, name:'Lampa tvOS Glass', author:'', url:'https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js', info:'Тема оформления Lampa в стиле tvOS.'},
        {id:'diagnostics', restart:false, name:'Диагностика', author:'thenem1roff', url:'https://thenem1roff.github.io/lampautils/diagnostics.js', info:'Ручной сбор диагностических отчётов. Не выполняет проверки при запуске. Не устанавливайте без необходимости.'},
        {id:'ts', restart:false, name:'TorrServer Settings', author:'pavelpikta', url:'https://lampaplugins.github.io/store/pavelpikta/torrserver-settings.js', info:'Позволяет менять настройки TorrServer прямо в Lampa. Дождитесь завершения сохранения перед следующей правкой. Не обновляйте форму до сохранения изменений.'},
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
                if (st.code === 'missing' || st.code === 'disabled') {
                    var adding = st.code === 'missing';
                    if (adding) {
                        // Lampa.add inserts the object before writing storage. Stage it
                        // disabled so a failed insert never appears active or starts loading.
                        st.entry = {url:p.url,status:0,name:p.name,author:p.author};
                        try { L.Plugins.add(st.entry); }
                        catch (e) {
                            result.push({title:p.name,subtitle:'Не удалось сохранить установку; повторите попытку.',noenter:true});
                            return;
                        }
                    }
                    var hadStatus = Object.prototype.hasOwnProperty.call(st.entry,'status'), oldStatus = st.entry.status;
                    st.entry.status = 1;
                    try { L.Plugins.save(); }
                    catch (e) {
                        if (hadStatus) st.entry.status = oldStatus;
                        else delete st.entry.status;
                        result.push({title:p.name,subtitle:'Не удалось сохранить включение; повторите попытку.',noenter:true});
                        return;
                    }
                    try { L.Plugins.push(st.entry); }
                    catch (e) {
                        result.push({title:p.name,subtitle:'Включён в списке, но не загружен. Перезапустите Lampa.',noenter:true});
                        return;
                    }
                    if (p.restart) needsRestart = true;
                    result.push({title:p.name,subtitle:adding?'Добавлен в список; загрузку проверяет Lampa':'Включён в списке; загрузку проверяет Lampa',noenter:true});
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
    function open(id) {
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
            var p = CATALOG.filter(function(x){return x.id===id;})[0];
            if (!p) return;
            var st = status(p,snapshot());
            if (remoteNote) notify(remoteNote);
            if (st.code !== 'missing' && st.code !== 'disabled') { notify(p.name+': '+st.label); return; }
            confirm([p.id],controller,st.code==='disabled'?'Включить плагин':'Установить плагин');
        }
        var api = L.Account && L.Account.Api;
        if (!api || typeof api.plugins !== 'function') { finish([], 'CUB: проверка по локальному списку и кэшу'); return; }
        timer = setTimeout(function(){finish([], 'CUB недоступен: проверка по локальному списку и кэшу');},4500);
        try { api.plugins(function(list){finish(list,Array.isArray(list)?'':'CUB: проверка по локальному списку и кэшу');}); }
        catch(e){finish([], 'CUB недоступен: проверка по локальному списку и кэшу');}
    }
    // Legacy clients without the native extensions catalog keep a single-item fallback.
    var fallbackRegistered = false;
    function fallback() {
        if (fallbackRegistered || !L.SettingsApi || !L.SettingsApi.addComponent || !L.SettingsApi.addParam) return;
        fallbackRegistered = true;
        L.SettingsApi.addComponent({component:COMPONENT,name:'LampaUtils',after:'plugins',icon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h16v15H4zM8 3v4m8-4v4M8 12h8m-4-4v8"/></svg>'});
        CATALOG.forEach(function(p){
            L.SettingsApi.addParam({component:COMPONENT,param:{name:COMPONENT+'_'+p.id,type:'button'},
                field:{name:p.name,description:p.info},onChange:function(){open(p.id);}});
        });
    }
    function addStoreRow(ext, append) {
        if (ext.__lampautilsRow || !Array.isArray(ext.items) || !ext.items.length) return;
        var installed=ext.items[0];
        if (!installed.params || installed.params.type!=='installs') return;
        var current=ext.items[ext.active], before=ext.items.length;
        var data=CATALOG.map(function(p){return {link:p.url,name:p.name,author:p.author,descr:p.info,lampautilsId:p.id};});
        append.call(ext,data,{title:'Плагины LampaUtils',type:'extensions',noedit:true});
        if(ext.items.length!==before+1)throw Error('catalog row unavailable');
        var row=ext.items[ext.items.length-1];
        ext.__lampautilsRow=row;
        // The native add() uses items[0] for the installed row. Keep it first.
        if(ext.items.length>2){
            var first=installed.render(), node=row.render();
            first.parentNode.insertBefore(node,first.nextSibling);
            ext.items.pop();ext.items.splice(1,0,row);
            if(current)ext.active=ext.items.indexOf(current);
        }
        // Keep native cards/focus/scroll, but install via our duplicate-aware single-plugin flow.
        if(typeof row.append==='function'){
            var nativeAppend=row.append;
            row.append=function(data){
                var n=this.items.length;
                nativeAppend.apply(this,arguments);
                var item=this.items[n];
                if(item){
                    item.menu=function(){open(data.lampautilsId);};
                    var html=item.render(), marker=html&&html.querySelector&&html.querySelector('.extensions__item-included');
                    if(marker&&status(CATALOG.filter(function(p){return p.id===data.lampautilsId;})[0],snapshot()).code==='active')marker.classList.remove('hide');
                }
            };
        }
        return row;
    }
    function attachStore(event) {
        var ext=event&&event.extensions;
        if(!ext || !Array.isArray(ext.items) || typeof ext.appendLine!=='function'){fallback();return;}
        if(ext.__lampautilsAttached)return;
        ext.__lampautilsAttached=true;
        var append=ext.appendLine;
        // Depending on Account.Api, the native catalog may already be populated at open.
        if(ext.items.length){
            try{
                var row=addStoreRow(ext,append);
                if(row&&typeof row.visible==='function')row.visible();
                else if(!row)fallback();
            }catch(e){fallback();}
        }else{
            ext.appendLine=function(data,params){
                var result=append.apply(this,arguments);
                if(params&&params.type==='installs'){
                    this.appendLine=append;
                    try{if(!addStoreRow(this,append))fallback();}catch(e){fallback();}
                }
                return result;
            };
        }
    }
    function mountTorrServer() {
        var api=L.SettingsApi, settings=L.Settings, component='dso_torrserver_settings';
        if(!api || typeof api.addParam!=='function' || typeof api.getComponent!=='function' ||
            !settings || typeof settings.create!=='function' || !settings.listener || typeof settings.listener.follow!=='function')return;
        function exists(){return !!api.getComponent(component);}
        var openedFromServer=false, opening=false;
        api.addParam({component:'server',param:{name:'lampautils_torrserver_settings',type:'button'},
            field:{name:'Настройки TorrServer',description:'Кэш, подключения и другие параметры сервера.'},
            onRender:function(item){if(!exists())item.removeClass('selector').addClass('hide');},
            onChange:function(){
                if(!exists()||opening)return;
                opening=true;
                setTimeout(function(){
                    opening=false;
                    if(!exists()||L.Controller.enabled().name!=='settings_component')return;
                    openedFromServer=true;
                    try{settings.create(component);}catch(e){openedFromServer=false;}
                },0);
            }});
        settings.listener.follow('open',function(e){
            if(!e||!e.body||typeof e.body.find!=='function'||!exists())return;
            if(e.name==='main'&&e.body.find('[data-component="server"]').length){
                e.body.find('[data-component="'+component+'"]').remove();
                // Native plugin owns dirty/save/discard; redirect after native exit.
                if(openedFromServer){
                    openedFromServer=false;
                    setTimeout(function(){if(L.Controller.enabled().name==='settings')settings.create('server',{last_index:0});},0);
                }
            }else if(e.name!==component&&e.name!=='server')openedFromServer=false;
            if(e.name==='server'){
                var row=e.body.find('[data-name="lampautils_torrserver_settings"]');
                if(row.length){
                    var first=e.body.find('.settings-param.selector').first();
                    if(first.length&&first[0]!==row[0])first.before(row);
                }
            }
        });
    }
    function init() {
        if(started)return;
        started=true;
        mountTorrServer();
        if(L.Extensions&&L.Extensions.listener&&typeof L.Extensions.listener.follow==='function')
            L.Extensions.listener.follow('open',attachStore);
        else fallback();
    }
    window.lampautils_installer_ready = true;
    if(window.appready) init(); else L.Listener.follow('app',function(e){if(e.type==='ready')init();});
})();
