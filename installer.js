/* LampaUtils v1.5.5 — personal plugin installer, thenem1roff */
(function () {
    'use strict';
    if (!window.Lampa || window.lampautils_installer_ready) return;

    var L = window.Lampa;
    var COMPONENT = 'lampautils_installer';
    var CATALOG = [
        {id:'parser', restart:false, name:'Автопарсер', author:'thenem1roff', url:'https://thenem1roff.github.io/lampautils/autoparser.js', info:'При ошибке поиска автоматически переходит к следующему парсеру. Можно менять порядок, проверять пинг или выбрать один парсер вручную.'},
        {id:'glass_test', restart:true, name:'Lampa tvOS Glass', author:'', url:'https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js', info:'Тема оформления Lampa в стиле tvOS.'},
        {id:'glass_duplicate', restart:true, name:'ТВ ОС дубль', author:'', url:'https://thenem1roff.github.io/lampautils/lampa-tv-os-glass-duplicate.js', info:'Тестовая версия оформления с независимыми настройками. Перед включением отключите основную тему и перезапустите Lampa.'},
        {id:'diagnostics', restart:false, name:'Диагностика', author:'thenem1roff', url:'https://thenem1roff.github.io/lampautils/diagnostics.js', info:'Ручной сбор диагностических отчётов. Не выполняет проверки при запуске. Не устанавливайте без необходимости.'},
        {id:'ts', restart:false, name:'TorrServer Settings', author:'pavelpikta', url:'https://lampaplugins.github.io/store/pavelpikta/torrserver-settings.js', info:'Позволяет менять настройки TorrServer прямо в Lampa. Дождитесь завершения сохранения перед следующей правкой. Не обновляйте форму до сохранения изменений.'},
    ];
    var started = false, busy = false, remote = [], remoteNote = '', remoteVerified = false;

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
    function isTheme(p) { return p.id === 'glass_test' || p.id === 'glass_duplicate'; }
    function themeChannel(url) {
        var key=normalize(url);
        var page=key.match(/^thenem1roff\.github\.io\/lampautils\/(lampa-tv-os-glass(?:-duplicate)?|lampa-glass)\.js$/i);
        // Recognize a manually pinned release of our same theme too, not unrelated plugins.
        var raw=key.match(/^(?:raw\.githubusercontent\.com|github\.com)\/thenem1roff\/lampautils\/(?:blob\/|raw\/)?(?:(?:refs\/heads\/|refs\/tags\/)?[^/]+)\/(lampa-tv-os-glass(?:-duplicate)?|lampa-glass)\.js$/i);
        var file=(page||raw||[])[1];
        return !file?'':file.toLowerCase()==='lampa-tv-os-glass'?'glass_test':file.toLowerCase()==='lampa-tv-os-glass-duplicate'?'glass_duplicate':'legacy';
    }
    function channelEntries(list, id) { return array(list).filter(function(p){return themeChannel(urlOf(p))===id;}); }
    function startupActive(p){return typeof p==='string'||!!(p&&p.status);}
    function accountAccess() {
        try {
            var account=L.Account, permit=account&&account.Permit;
            if(permit && 'access' in permit)return !!permit.access;
            if(!account || !account.Api || typeof account.Api.plugins!=='function')return false;
        }catch(e){}
        return null;
    }
    function snapshot() {
        var local = array(L.Plugins.get());
        var cached = L.Storage && L.Storage.get ? array(L.Storage.get('account_plugins', '[]')) : [];
        var queued = typeof L.Plugins.awaits === 'function' ? array(L.Plugins.awaits()) : [];
        var loaded = typeof L.Plugins.loaded === 'function' ? array(L.Plugins.loaded()) : [];
        var access=accountAccess();
        return {local:local, synced:remote.concat(cached), themeSynced:access===false?remote:remote.concat(cached), runtime:queued.concat(loaded), access:access};
    }
    function runtimeTheme() {
        if(!window.__LAMPAGLASS_TEST_TOPNAV__)return '';
        return window.__LAMPAGLASS_ACTIVE_CHANNEL__==='duplicate'?'glass_duplicate':'glass_test';
    }
    function themeRival(p) { return p.id==='glass_test'?'glass_duplicate':'glass_test'; }
    function themeConflict(p,s) {
        if(!isTheme(p))return '';
        var other=themeRival(p),name=other==='glass_test'?'Lampa tvOS Glass':'ТВ ОС дубль';
        if(channelEntries(s.local,other).some(startupActive)||channelEntries(s.themeSynced,other).some(startupActive))
            return 'Сначала отключите «'+name+'» в Расширениях (включая CUB) и перезапустите Lampa.';
        if(runtimeTheme()===other||channelEntries(s.runtime,other).length)
            return '«'+name+'» ещё загружена. Перезапустите Lampa перед включением другой темы.';
        // The duplicate's startup guard also refuses the retired predecessor.
        if(p.id==='glass_duplicate'&&(channelEntries(s.local.concat(s.themeSynced),'legacy').some(startupActive)||
            channelEntries(s.runtime,'legacy').length||window.lampaGlassLoaded))
            return 'Сначала отключите старую тему Lampa Glass в Расширениях и перезапустите Lampa.';
        if(s.access!==false&&!remoteVerified)
            return 'Не удалось проверить актуальный список расширений CUB. Тема не включена; повторите попытку.';
        return '';
    }
    function status(p, s) {
        var urls = [p.url].concat(p.aliases || []),theme=isTheme(p);
        var own = theme?channelEntries(s.local,p.id):match(s.local,urls);
        var sync = theme?channelEntries(s.themeSynced,p.id):match(s.synced,urls);
        var run = theme?channelEntries(s.runtime,p.id):match(s.runtime,urls);
        if (own.some(active)) return {code:'active', label:'Уже установлен'};
        if (sync.some(active)) return {code:'active', label:'Установлен через CUB'};
        if (sync.length && theme) return {code:'sync_disabled', label:'Отключён в CUB; включается штатно'};
        // A disabled local theme can be re-enabled via the restart-only flow.
        if (own.length && theme) return {code:'disabled',label:'Установлен, но отключён',entry:own[0]};
        if (run.length || (theme && runtimeTheme()===p.id && !own.length && !sync.length)) return {code:'active', label:'Уже загружен / в очереди'};
        if (p.id === 'parser' && window.lampautils_autoparser && !own.length && !sync.length) return {code:'active',label:'Уже загружен'};
        if (sync.length) return {code:'sync_disabled', label:'Отключён в CUB; включается штатно'};
        if (own.length) return {code:'disabled', label:'Установлен, но отключён', entry:own[0]};
        return {code:'missing', label:'Не установлен'};
    }
    function returnTo(controller) { L.Controller.toggle(controller || 'settings_component'); }
    function available() {
        return L.Plugins && ['get','add','save','push'].every(function(key){return typeof L.Plugins[key] === 'function';}) && L.Select && typeof L.Select.show === 'function';
    }
    var restarting = false;
    function savedPlugin(raw,p){
        try {
            var entries=typeof raw==='string'?JSON.parse(raw):raw;
            if(!Array.isArray(entries))return false;
            if(!isTheme(p))return match(entries,[p.url]).some(active);
            return channelEntries(entries,p.id).some(active)&&!channelEntries(entries,themeRival(p)).some(startupActive)&&
                (p.id!=='glass_duplicate'||!channelEntries(entries,'legacy').some(startupActive));
        } catch(e){return false;}
    }
    function verifyBeforeRestart(p,done) {
        // Storage.get and Plugins.get may return the same in-memory object even after a failed write.
        // On quota errors supported Lampa versions move this key to IndexedDB asynchronously.
        var disk;
        try {disk=window.localStorage.getItem('plugins');if(savedPlugin(disk,p))return done(true);}
        catch(e){return done(false);}
        if(!L.Cache||typeof L.Cache.getData!=='function')return done(false);
        var finished=false,timer=setTimeout(function(){finish(false);},3000);
        function finish(ok){if(!finished){finished=true;clearTimeout(timer);done(ok);}}
        try{
            L.Cache.getData('storage','plugins').then(function(row){
                try{disk=window.localStorage.getItem('plugins');finish(savedPlugin(disk,p)||disk===null&&row&&row.key==='plugins'&&savedPlugin(row.value,p));}
                catch(e){finish(false);}
            },function(){finish(false);});
        }catch(e){finish(false);}
    }
    function installWarning(p,s){
        var old=p.id==='parser'?['https://lampame.github.io/main/pubtorr.js','https://lampame.github.io/main/pubtorr/pubtorr.js']:
            p.id==='glass_test'?['https://thenem1roff.github.io/lampautils/lampa-glass.js']:[];
        if(!old.length||!(match(s.local.concat(s.synced),old).some(active)||match(s.runtime,old).length||
            p.id==='glass_test'&&window.lampaGlassLoaded))return '';
        return p.id==='glass_test'?'Старая тема Lampa Glass активна. Чтобы избежать конфликта, отмените установку и отключите старую тему в расширениях.':
            'Старый переключатель парсера останется активен. Отключите его в расширениях перед проверкой Автопарсера.';
    }
    function apply(p,controller){
        if(restarting||busy)return;
        returnTo(controller);
        if(isTheme(p)&&accountAccess()!==false){
            // Confirmation may have been open a long time. Revalidate remote state.
            busy=true;
            fetchRemote(function(){
                busy=false;
                if(L.Controller.enabled().name===controller)applyChecked(p);
            });
        }else applyChecked(p);
    }
    function applyChecked(p){
        var s=snapshot(),conflict=themeConflict(p,s);
        if(conflict){notify(conflict);return;}
        var st=status(p,s);
        if(st.code!=='missing'&&st.code!=='disabled'){notify(p.name+': '+st.label);return;}
        if(st.code==='missing'){
            st.entry={url:p.url,status:0,name:p.name,author:p.author};
            try{L.Plugins.add(st.entry);}
            catch(e){notify(p.name+': не удалось сохранить установку; повторите попытку.');return;}
        }
        var entry=st.entry,had=Object.prototype.hasOwnProperty.call(entry,'status'),previous=entry.status;
        function rollback(){if(had)entry.status=previous;else delete entry.status;}
        entry.status=1;
        try{L.Plugins.save();}catch(e){rollback();notify(p.name+': не удалось сохранить включение; повторите попытку.');return;}
        if(p.restart){
            restarting=true;
            verifyBeforeRestart(p,function(ok){
                var conflict=themeConflict(p,snapshot());
                if(!ok||conflict){rollback();try{L.Plugins.save();}catch(e){}restarting=false;notify(conflict||p.name+': не удалось подтвердить сохранение. Перезапуск отменён; проверьте свободное место и повторите.');return;}
                // The enabled plugin is loaded at startup, never twice or in the old window.
                try{window.location.reload();}catch(e){restarting=false;notify('Перезапустите Lampa, чтобы применить тему.');}
            });
        }else{
            try{L.Plugins.push(entry);}
            catch(e){notify(p.name+': включён в списке, но не загружен. Перезапустите Lampa.');}
        }
    }
    function confirm(p,controller,title){
        returnTo(controller);
        var used=false,warning=installWarning(p,snapshot());
        var info=[p.name,warning,p.restart?'После подтверждения Lampa автоматически перезапустится.':''].filter(Boolean).join(' ');
        L.Select.show({title:title,items:[{title:'Подтвердить (1)',subtitle:info,ok:true},{title:'Отмена'}],
            onBack:function(){if(!used){used=true;returnTo(controller);}},onSelect:function(item){
                if(used)return;used=true;
                if(item&&item.ok)apply(p,controller);else returnTo(controller);
            }});
    }
    function fetchRemote(complete) {
        var done=false,timer,observer,observed=null;
        var api=L.Account&&L.Account.Api,access=accountAccess(),bus=L.Storage&&L.Storage.listener;
        remoteVerified=false;
        function stop(){
            if(observer&&bus&&typeof bus.remove==='function')try{bus.remove('change',observer);}catch(e){}
            observer=null;
        }
        function finish(list,note){
            if(done)return;
            done=true;clearTimeout(timer);stop();
            remote=array(list);remoteNote=note||'';
            // Lampa 3.5.3 returns cached account_plugins on a broken network too.
            // A successful refresh writes this exact array before invoking callback.
            remoteVerified=accountAccess()===false||
                accountAccess()===access&&Array.isArray(list)&&observed===list;
            complete();
        }
        if(!api||typeof api.plugins!=='function'){finish([],'CUB: проверка по локальному списку и кэшу');return;}
        if(access!==false&&bus&&typeof bus.follow==='function'&&typeof bus.remove==='function'){
            observer=function(e){if(e&&e.name==='account_plugins'&&Array.isArray(e.value))observed=e.value;};
            try{bus.follow('change',observer);}catch(e){observer=null;}
        }
        timer=setTimeout(function(){finish(null,'CUB недоступен: проверка по локальному списку и кэшу');},4500);
        try{api.plugins(function(list){finish(list,Array.isArray(list)?'':'CUB: проверка по локальному списку и кэшу');});}
        catch(e){finish(null,'CUB недоступен: проверка по локальному списку и кэшу');}
    }
    function open(id) {
        if(busy||restarting)return;
        if(!available()){notify('LampaUtils: API расширений не поддерживается этой версией Lampa');return;}
        var controller=L.Controller.enabled().name;
        var p=CATALOG.filter(function(x){return x.id===id;})[0];
        if(!p)return;
        busy=true;
        fetchRemote(function(){
            busy=false;
            if(L.Controller.enabled().name!==controller)return;
            var s=snapshot(),conflict=themeConflict(p,s);
            if(conflict){notify(conflict);return;}
            var st=status(p,s);
            if(remoteNote&&!isTheme(p))notify(remoteNote);
            if(st.code!=='missing'&&st.code!=='disabled'){notify(p.name+': '+st.label);return;}
            confirm(p,controller,st.code==='disabled'?'Включить плагин':'Установить плагин');
        });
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
        try{var root=ext.render&&ext.render(true);if(root)root.__lampautilsAttached=true;}catch(e){}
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
    function refreshOpenCatalog(){
        // open is not replayed. Lampa 3.5 exposes the DOM and active Line, not the existing Main.
        // Only refresh the normal catalog when native URL input just returned to its Add tile.
        // Never close another store, a dialog, or a shelf the user has since navigated to.
        var x=L.Extensions,c=L.Controller;if(!x||!x.render||!x.show||!c||!c.enabled)return;
        var root;try{root=x.render(true);}catch(e){return;}
        if(!root||!root.parentNode||!root.querySelector||!root.querySelector('.extensions__block-add'))return;
        setTimeout(function(){
            try{
                if(!root.parentNode||x.render(true)!==root||root.__lampautilsAttached)return;
                var current=c.enabled()||{},ctl=current.controller,line=ctl&&ctl.link,add=root.querySelector('.extensions__block-add');
                // A custom store with with_installed can have its own Add tile. Only the native
                // catalog creates Store cards or CUB account badges; otherwise wait for next open.
                if(!root.querySelector('.extensions__item--store, .extensions__cub'))return;
                var focus=root.querySelector('.selector.focus');if(focus&&focus!==add)return;
                if(current.name!=='extensions_line'||!line||!line.params||line.params.type!=='installs'||!add||
                   !line.render||!line.render().contains(add)||line.last!==add||typeof ctl.back!=='function')return;
                // The Add tile is first on the installed line; normal reopening lands on that same tile.
                ctl.back();if(!root.parentNode)x.show();
            }catch(e){/* Unsupported client: the normal next open still mounts our row. */}
        },0);
    }
    function init() {
        if(started)return;
        started=true;
        mountTorrServer();
        if(L.Extensions&&L.Extensions.listener&&typeof L.Extensions.listener.follow==='function'){
            L.Extensions.listener.follow('open',attachStore);
            refreshOpenCatalog();
        }else fallback();
    }
    window.lampautils_installer_ready = true;
    if(window.appready) init(); else L.Listener.follow('app',function(e){if(e.type==='ready')init();});
})();
