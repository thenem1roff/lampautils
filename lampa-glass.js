/* Lampa Glass 0.8.4 | thenem1roff | standalone, ES5 */
(function (L, win, doc) {
    'use strict';
    if (!L || !L.Listener || win.lampaGlassLoaded) return;
    win.lampaGlassLoaded = true;
    var theme = enabled('glass_theme', true), quality = 'glass_art_size';
    // Budget for 400 tiles and 40 detail images, rounded up to 32 MiB blocks.
    // The last two columns are planning estimates in KiB. Eviction uses actual Blob sizes.
    var profiles = {
        low:      ['w780', 'w780', 'w342', 120, 120],
        medium:   ['w780', 'w1280', 'w500', 120, 500],
        high:     ['w1280', 'original', 'w780', 320, 1500],
        original: ['original', 'original', 'original', 1100, 1800]
    };
    var level = L.Storage.get(quality, 'medium');
    if (!Object.prototype.hasOwnProperty.call(profiles, level)) {
        level = level === 'w300' ? 'low' : 'medium';
        L.Storage.set(quality, level);
    }
    var profile = profiles[level], size = profile[0], sceneSize = profile[1];
    var limitMB = Math.ceil((400*profile[3]+40*profile[4])/32768)*32;
    var limit = limitMB*1048576, epoch = L.Storage.get('glass_art_epoch', '');
    var dbReady, flights = {}, blockedHosts = {}, clearing = false;
    function openCache() {
        if (!dbReady) dbReady = new Promise(function (resolve) {
            var req = win.indexedDB.open('lampa-glass-art',1);
            req.onupgradeneeded = function () {
                var store = req.result.createObjectStore('images');
                store.createIndex('age','time');
            };
            req.onsuccess = function () { resolve(req.result); };
            req.onerror = req.onblocked = function () { resolve(null); };
        }).catch(function () { return null; });
        return dbReady;
    }
    // Serialize the byte counter and FIFO eviction in the same transaction as each write.
    function maintain(db, key, blob) {
        var tx = db.transaction('images','readwrite'), store = tx.objectStore('images');
        store.get('bytes').onsuccess = function (e) {
            var total = e.target.result || 0;
            function trim() {
                if (total <= limit) return store.put(total,'bytes');
                store.index('age').openCursor().onsuccess = function (event) {
                    var cursor = event.target.result;
                    if (!cursor || total <= limit) return store.put(cursor ? total : 0,'bytes');
                    total -= cursor.value.blob.size;
                    cursor.delete();
                    cursor.continue();
                };
            }
            if (!blob) return trim();
            store.get(key).onsuccess = function (event) {
                if (event.target.result) return;
                store.put({time:Date.now(),blob:blob},key);
                total += blob.size;
                trim();
            };
        };
    }
    function changeQuality(value) {
        if (value !== level) clearArt(true);
    }
    function clearArt(changingQuality) {
        if (clearing) return;
        clearing = true;
        function done() {
            L.Storage.set('glass_art_epoch', String(Date.now()));
            try { win.localStorage.removeItem('glass_logo_index'); } catch (ignore) {}
            win.location.reload();
        }
        function failed() {
            clearing = false;
            if (changingQuality === true) L.Storage.set(quality, level);
            if (L.Noty) L.Noty.show('Не удалось очистить кэш постеров');
        }
        if (!win.Promise || !win.indexedDB) return done();
        openCache().then(function (db) {
            if (!db) return done();
            var tx = db.transaction('images','readwrite');
            tx.objectStore('images').clear();
            tx.oncomplete = done;
            tx.onabort = failed;
        }).catch(failed);
    }
    function artSource(url, callback, group) {
        if (!win.Promise || !win.indexedDB || !win.fetch || !win.URL || !URL.createObjectURL) return callback(url);
        var host = (group || '') + url.split('/')[2];
        if (blockedHosts[host]) return callback(url);
        if (!flights[url]) {
            flights[url] = openCache().then(function (db) {
                if (!db) return null;
                return new Promise(function (resolve) {
                    var read = db.transaction('images').objectStore('images').get(url);
                    read.onsuccess = function () { resolve(read.result && read.result.blob); };
                    read.onerror = function () { resolve(null); };
                }).then(function (blob) {
                    if (blob || clearing || blockedHosts[host]) return blob;
                    var controller = win.AbortController && new win.AbortController();
                    var timeout = controller && setTimeout(function () { controller.abort(); },15000);
                    return win.fetch(url,{cache:'no-store',credentials:'omit',signal:controller ? controller.signal : undefined}).then(function (response) {
                        if (response.ok) return response.blob();
                    }).then(function (file) {
                        clearTimeout(timeout);
                        if (!file || !file.size || !/^image\//.test(file.type)) return null;
                        if (!clearing && file.size <= limit) maintain(db,url,file);
                        return file;
                    }).catch(function () { clearTimeout(timeout); blockedHosts[host] = true; });
                });
            }).catch(function () { return null; });
            flights[url].then(function () { delete flights[url]; });
        }
        flights[url].then(function (file) {
            var src = url;
            try { if (file) src = URL.createObjectURL(file); } catch (ignore) {}
            callback(src);
        });
    }
    function release(src) {
        if (src && src.indexOf('blob:') === 0) URL.revokeObjectURL(src);
    }
    function setArt(img,url) {
        img.lgUrl = url;
        artSource(url,function (src) {
            if (img.lgUrl !== url) return release(src);
            function finish() {
                img.removeEventListener('load',finish);
                img.removeEventListener('error',finish);
                release(src);
            }
            img.addEventListener('load',finish);
            img.addEventListener('error',finish);
            img.src = src;
        });
    }
    if (theme && win.Promise && win.indexedDB) openCache().then(function (db) {
        if (db) maintain(db);
    }).catch(function () {});
    var genres = {28:'Боевик',12:'Приключения',16:'Мультфильм',35:'Комедия',80:'Криминал',99:'Документальный',18:'Драма',10751:'Семейный',14:'Фэнтези',36:'История',27:'Ужасы',10402:'Музыка',9648:'Детектив',10749:'Мелодрама',878:'Фантастика',10770:'Телефильм',53:'Триллер',10752:'Военный',37:'Вестерн',10759:'Приключения',10762:'Детский',10763:'Новости',10764:'Реалити',10765:'Фантастика',10766:'Мелодрама',10767:'Ток-шоу',10768:'Военный'};
    var style = doc.createElement('style');
    style.textContent = [
        'body.lg-theme{background:radial-gradient(ellipse at 45% 0%,#343434,transparent 70%) #101010!important}',
        '.lg-theme .background{background:transparent!important}',
        '.lg-scene,.lg-scene>img,.lg-scene:after{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none}',
        '.lg-scene>img{object-fit:cover;opacity:0;transition:opacity .42s ease}.lg-scene>img.shown{opacity:1}',
        '.lg-scene:after{content:"";background:linear-gradient(180deg,rgba(0,0,0,.54),rgba(0,0,0,.33) 32%,rgba(0,0,0,.72)),linear-gradient(90deg,rgba(0,0,0,.35),transparent 65%)}',
        '.lg-scene:empty:after{display:none}.lg-theme .full-start__background.loaded:not(.dim){opacity:.7;filter:brightness(.93)}',
        '.lg-theme .full-start-new__title,.lg-theme .full-start-new__tagline{text-shadow:0 2px 12px #0008}',
        '@media(prefers-reduced-motion:reduce){.lg-scene>img{transition:none}}',
        '.lg-theme .background canvas{display:none!important}',
        '.lg-theme .head__actions,.lg-theme .items-line__more,.lg-theme .full-start__button{background:rgba(39,39,41,.86);box-shadow:inset 0 1px 1px #ffffff42,inset 0 0 0 1px #ffffff19,0 .3em 1em #02081938;border-radius:4em}',
        '.lg-theme .head__actions{padding:0 .55em}.lg-theme .head__action{border-radius:50%}',
        '@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.lg-theme .head__actions{background:rgba(36,36,38,.56);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}}',
        '.lg-theme .items-line.lg-row{padding-bottom:1.55em}',
        '.lg-theme .lg-bar{display:flex;align-items:center;margin-left:auto;border-radius:4em;padding:.22em .55em;background:rgba(24,24,24,.65);box-shadow:inset 0 1px 1px rgba(255,255,255,.22),inset 0 0 0 1px rgba(255,255,255,.1),0 .35em 1.2em rgba(0,0,0,.2)}',
        '.lg-theme .lg-bar .head__actions{padding:0;box-shadow:none;background:none;backdrop-filter:none;-webkit-backdrop-filter:none}',
        '.lg-theme .head__title{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.lg-theme .lg-bar .head__action{margin-left:.32em;transition:background .15s,transform .15s}',
        '.lg-theme .lg-bar .head__markers{margin:0 .7em}.lg-theme .lg-bar .head__time{align-items:center;margin:0 .65em 0 0;padding-left:.9em;border-left:1px solid rgba(255,255,255,.19);font-variant-numeric:tabular-nums}',
        '.lg-theme .head__time-now{font-size:1.65em}.lg-theme .head__time-week{opacity:.72}.lg-theme .head__time-date,.lg-theme .head__time-week{font-size:.77em;line-height:1.12}',
        '.lg-theme.lg-hide-profile .head .open--profile{display:none!important}.lg-clock[data-time]:after{content:attr(data-time);font-size:1.65em}.lg-theme .head__time-now.lg-clock{font-size:1em;margin-right:.82em;line-height:1.5}.lg-clock[data-time]{color:transparent;position:relative;width:7.3em}.lg-clock[data-time]:after{color:white;position:absolute;top:0;left:0;line-height:1}',
        '@media(max-width:767px){.lg-theme .lg-bar{padding:.1em}.lg-theme .lg-bar .head__action{margin-left:0}.lg-theme .lg-bar .head__markers{margin:0 .25em}}',
        '.lg-theme .wrap__left>.scroll,.lg-theme .settings__content,.lg-theme .selectbox__content,.lg-theme .modal__content,.lg-theme .settings-input__content{background:rgba(22,22,22,.75);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 .8em 3em rgba(0,0,0,.32);border-radius:1.5em}',
        '.lg-theme .wrap__left>.scroll{border-radius:0 1.5em 1.5em 0}.lg-theme .settings__content,.lg-theme .selectbox__content{border-radius:1.5em 0 0 1.5em}',
        '.lg-theme .menu__item,.lg-theme .settings-folder,.lg-theme .settings-param,.lg-theme .selectbox-item,.lg-theme .torrent-item,.lg-theme .search__input,.lg-theme .simple-keyboard .hg-button{border-radius:1em;transition:background-color .15s,color .15s}',
        '.lg-theme .menu__item{margin-right:.45em}.lg-theme .settings-folder,.lg-theme .settings-param,.lg-theme .selectbox-item{margin:.23em .75em;padding:1.05em 1.25em;background:rgba(255,255,255,.055)}',
        '.lg-theme .settings-param__descr{opacity:.76;margin-top:.65em}.lg-theme .settings-param__value{color:#dedee1}',
        '.lg-theme .full-start-new__right{min-width:0}.lg-theme .full-start-new__poster,.lg-theme .full-start-new__img{border-radius:1.25em}.lg-theme .full-start-new__poster{box-shadow:0 .8em 2em rgba(0,0,0,.36)}',
        '.lg-theme .full-start-new__buttons .full-start__button{border-radius:3em;transition:background .16s,transform .16s;box-shadow:inset 0 1px 1px rgba(255,255,255,.27),inset 0 0 0 1px rgba(255,255,255,.14),0 .25em .6em rgba(0,0,0,.2)}',
        '.lg-theme .full-start-new__buttons .full-start__button:not(.focus):not(.hover),.lg-theme .full-start__rate,.lg-theme .full-start__pg,.lg-theme .full-start__status{background:rgba(53,53,55,.78);border-radius:2em}',
        '@media(min-width:791px){.lg-theme .full-start-new__title{font-size:3.2em;line-height:1.12;letter-spacing:-.025em}.lg-theme .full-start-new__tagline{font-size:1.42em;opacity:.82}.lg-theme .full-start-new__buttons{flex-wrap:wrap;row-gap:.55em}}',
        '.lg-theme .lg-score.low{color:#ffcb60}.lg-theme .lg-score.poor{color:#ff8885}.lg-theme.lg-mono .lg-score{color:#fff}',
        '@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){',
        'body.lg-theme:not(.light--version) .lg-bar,body.lg-theme:not(.light--version) .wrap__left>.scroll,body.lg-theme:not(.light--version) .settings__content,body.lg-theme:not(.light--version) .selectbox__content,body.lg-theme:not(.light--version) .modal__content,body.lg-theme:not(.light--version) .settings-input__content{background:linear-gradient(135deg,#ffffff1c,transparent 47%,#ffffff0d) rgba(16,16,16,.47)!important;-webkit-backdrop-filter:blur(28px) saturate(135%);backdrop-filter:blur(28px) saturate(135%);box-shadow:inset 0 1px 1px #ffffff57,inset 0 0 0 1px #ffffff21,0 .65em 2em #0004}',
        'body.lg-theme:not(.light--version) .full-start-new__buttons .full-start__button,body.lg-theme .full-start__rate,body.lg-theme .full-start__pg,body.lg-theme .full-start__status{background:linear-gradient(145deg,#ffffff30,#ffffff0a) #1414145c;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:none;box-shadow:inset 0 1px 1px #ffffff59,inset 0 0 0 1px #ffffff26,0 .22em .55em #0003}',
        '}',
        '.lg-theme .card.lg-wide{flex-shrink:0;outline:none!important;transition:transform .19s cubic-bezier(.2,.8,.2,1)}',
        '.lg-theme .mapping--line>.lg-wide,.lg-theme .mapping--line>.card-more--first{width:21em!important}',
        '.lg-theme .mapping--grid>.card.lg-wide.focus,.lg-theme .mapping--grid>.card.lg-wide.hover{transform:scale(1.055)!important}',
        '.lg-theme .mapping--grid>.lg-wide .lg-art{font-size:min(1em,1.05vw)}',
        '@media(max-width:767px){.lg-theme .mapping--grid>.lg-wide .lg-art{font-size:min(1em,2.4vw)}}',
        '.lg-theme .card-more__box{background:rgba(255,255,255,.09);border-radius:1.35em;box-shadow:inset 0 1px 1px #ffffff30}',
        '.lg-theme .card-more__box:after{display:none!important}.lg-theme .card-more.focus .card-more__box,.lg-theme .card-more.hover .card-more__box{transform:scale(1.045);background:#ffffff40}',
        '.lg-theme .mapping--line>.card-more--first{display:block;position:relative;align-self:flex-start}',
        '.lg-theme .mapping--line>.card-more--first:before{content:"";display:block;padding-bottom:56.25%}',
        '.lg-theme .mapping--line>.card-more--first .card-more__box{position:absolute;top:0;left:0;width:100%;height:100%!important;display:flex;align-items:center;justify-content:center;background:linear-gradient(140deg,#ffffff22,#ffffff08) #16161659;box-shadow:inset 0 1px 1px #ffffff59,inset 0 0 0 1px #ffffff21;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}',
        '.lg-theme .mapping--line>.card-more--first .card-more__title{position:static;margin:0;font-size:1.15em;line-height:1.15}',
        '.lg-theme .card-more--first .card-more__title:before{content:"";display:block;width:2.55em;height:2.55em;border-radius:50%;margin:0 auto .55em;background:radial-gradient(circle at 30% 50%,white 6%,transparent 7%),radial-gradient(circle,white 6%,transparent 7%),radial-gradient(circle at 70% 50%,white 6%,transparent 7%),#ffffff24;box-shadow:inset 0 1px 1px #ffffff52}',
        '.lg-theme .mapping--line>.card-more--first.focus .card-more__box,.lg-theme .mapping--line>.card-more--first.hover .card-more__box{background:linear-gradient(145deg,#ffffff59,#ffffff27) #16161659}',
        '.lg-theme .card-more__title{font-weight:600}',
        '@media(max-width:790px){.lg-theme .mapping--line>.lg-wide,.lg-theme .mapping--line>.card-more--first{width:42vw!important}.lg-theme .head__actions{padding:0;background:none;box-shadow:none}}',
        '@media(max-width:500px){.lg-theme .mapping--line>.lg-wide,.lg-theme .mapping--line>.card-more--first{width:69vw!important}}',
        '.lg-theme .card.lg-wide .card__view{border-radius:1.35em!important;position:relative;overflow:hidden;padding-bottom:56.25%!important;height:0;margin:0!important;background:#1a2539;box-shadow:0 .25em .6em rgba(0,0,0,.24)}',
        '.lg-theme .card.lg-wide .card__img{object-fit:cover;border-radius:0!important;width:100%;height:100%}',
        '.lg-theme .card.lg-wide .card__view:after,.lg-theme .card.lg-wide:after,.lg-theme .card.lg-wide .card__type,.lg-theme .card.lg-wide .card__vote,.lg-theme .card.lg-wide .card__age,.lg-theme .card.lg-wide .card__title{display:none!important}',
        '.lg-theme .lg-wide .card__quality{left:auto;right:.9em;bottom:auto;top:3em;font-size:.7em;border-radius:2em;padding:.35em .65em;color:white;background:#101012bf;z-index:2}',
        '.lg-theme .card.lg-wide.focus,.lg-theme .card.lg-wide.hover{z-index:5;transform:scale(1.10)!important}',
        '.lg-theme .lg-wide.focus .card__view,.lg-theme .lg-wide.hover .card__view{box-shadow:0 .45em 1.15em rgba(0,0,0,.65)}',
        // Keep the focus ring inside the rounded image, above the episode overlay.
        '.lg-theme .lg-wide.focus .card__view:before,.lg-theme .lg-wide.hover .card__view:before,.lg-theme .card-more.focus .card-more__box:before,.lg-theme .card-more.hover .card-more__box:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;z-index:20;box-sizing:border-box;border-radius:inherit;border:2px solid white;border-width:clamp(2px,.18em,4px);box-shadow:inset 0 0 0 1px rgba(0,0,0,.48)}',
        '.lg-art{position:absolute;inset:0;top:0;left:0;right:0;bottom:0;z-index:1;pointer-events:none;color:white;background:linear-gradient(0deg,rgba(0,0,0,.92),rgba(0,0,0,.38) 34%,transparent 65%)}',
        '.lg-label,.lg-score{position:absolute;top:.72em;left:.85em;background:rgba(9,12,18,.72);padding:.32em .85em;border-radius:2em;font-size:.73em;line-height:1.12;font-weight:700;box-shadow:inset 0 0 0 1px #ffffff26}',
        '.lg-score{left:auto;right:.85em;padding:.32em .65em;color:#a1e35b}.lg-score.low{color:#ffd86b}',
        '.lg-info{position:absolute;left:5%;right:5%;bottom:8%;text-shadow:0 1px 4px #000}',
        '.lg-name{font-weight:700;font-size:1.02em;line-height:1.13;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-height:2.26em}',
        '.lg-theme.lg-home.lg-large-titles .mapping--line>.lg-wide .lg-name{font-size:1.32em}',
        '.lg-meta{font-size:.75em;margin-top:.32em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.lg-info .lg-logo{display:block;width:auto;height:auto;max-width:79%;max-height:3.3em}',
        '.lg-theme .lg-wide .time-line{z-index:3}',
        'body.lg-theme.lg-no-episodes .lg-wide .card-watched{display:none!important}',
        'body.lg-theme:not(.lg-no-episodes) .lg-wide.focus .card-watched~.lg-art,body.lg-theme:not(.lg-no-episodes) .lg-wide.focus .card-watched~.card__quality{visibility:hidden}',
        'body.lg-theme:not(.lg-no-episodes) .lg-wide.focus .card-watched{display:flex!important;position:absolute;top:0;bottom:0;left:0;right:0;z-index:10;align-items:center;overflow:hidden;border-radius:inherit;background:linear-gradient(120deg,rgba(12,12,14,.91),rgba(22,22,24,.76));-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}',
        'body.lg-theme .lg-wide .card-watched__inner{width:100%;padding:0 6%;box-sizing:border-box;min-width:0;container-type:inline-size}',
        'body.lg-theme .lg-wide .card-watched__body{padding:0;font-size:.81em;font-size:4.6cqw;line-height:1.2}',
        'body.lg-theme .lg-wide .card-watched__item{display:block!important;margin:.42em 0;color:rgba(255,255,255,.77)!important}',
        'body.lg-theme .lg-wide .card-watched__item:first-child{font-weight:600;color:white!important}',
        'body.lg-theme .lg-wide .card-watched__item .time-line{position:relative;left:auto;bottom:auto;margin:.34em 0 .58em;height:.23em;overflow:hidden;border-radius:1em;background:#ffffff42}',
        'body.lg-theme.light--version .lg-wide .card-watched{backdrop-filter:none;-webkit-backdrop-filter:none}',
        '@media(prefers-reduced-motion:reduce){.lg-theme .card.lg-wide{transition:none}}'
    ].join('\n');
    // Keep focus on the original selectors so remote, pointer and touch use the same actions.
    function states(targets, suffixes, declarations) {
        var selectors = [];
        targets.split(' ').forEach(function (name) {
            suffixes.split(',').forEach(function (state) { selectors.push('body.lg-theme .' + name + state); });
        });
        return selectors.join(',') + '{' + declarations + '}';
    }
    var rows = 'settings-folder settings-param selectbox-item torrent-item torrent-file torrent-serial online season-episode full-episode full-person watched-history timetable__item';
    var buttons = 'menu__item simple-button full-start__button head__action items-line__more modal__button navigation-tabs__button search-source search-history-key hg-button reaction-ask__item full-review-add extensions__item extensions__block-add extensions__block-empty';
    var active = '.focus,.hover';
    var lift = 'color:#fff!important;background:linear-gradient(125deg,rgba(255,255,255,.38),rgba(255,255,255,.19)) rgba(35,35,35,.4)!important;box-shadow:inset 0 1px 1px rgba(255,255,255,.4),inset 0 -1px 1px rgba(255,255,255,.16),0 .32em .85em rgba(0,0,0,.24)!important;animation:none!important;outline:none!important;';
    style.textContent += [
        states(rows+' '+buttons,'','transition:transform .18s cubic-bezier(.2,.8,.25,1),box-shadow .16s,background-color .16s,color .16s'),
        states(rows,active,lift+'border-radius:1em;transform:scale(1.008)'),
        states('torrent-serial torrent-file torrent-item',active,'transform:none!important;box-shadow:inset 0 0 0 1px #ffffff59!important;overflow:hidden'),
        states('torrent-serial torrent-file','.focus::after,.hover::after','content:none!important'),
        'body.lg-theme .menu-edit-list__item{border-radius:1em;background:rgba(255,255,255,.065);margin-bottom:.22em;padding:.3em .55em}',
        'body.lg-theme .menu-edit-list__item:has(.focus){background:rgba(255,255,255,.16)}',
        'body.lg-theme .menu-edit-list__title{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        states('menu-edit-list__move menu-edit-list__toggle','','border-radius:50%;background:#ffffff12;margin-left:.28em;transition:background .15s'),
        states('menu-edit-list__move menu-edit-list__toggle',active,'background:#f5f5f7!important;color:#18181a!important;box-shadow:0 .12em .5em #0004'),
        states(buttons,active,lift+'transform:scale(1.045)'),
        states('simple-button modal__button navigation-tabs__button search-source search-history-key menu__item items-line__more','','border-radius:3em!important'),
        states('torrent-serial torrent-file torrent-item online season-episode full-episode watched-history','','border-radius:1em;background:rgba(17,17,19,.57);box-shadow:inset 0 1px 0 rgba(255,255,255,.085)'),
        states('torrent-item season-episode full-episode watched-history extensions__item extensions__block-add extensions__block-empty','.focus::after,.hover::after','content:none!important'),
        'body.lg-theme .online.focus{margin-left:0;margin-right:0;padding:1.2em}',
        'body.lg-theme .menu__item .menu__ico>img,body.lg-theme .settings-folder.focus .settings-folder__icon,body.lg-theme .selectbox-item.focus .selectbox-item__checkbox{filter:none!important;-webkit-filter:none!important}',
        'body.lg-theme .menu__item .menu__ico [stroke]:not([stroke="none"]){stroke:currentColor!important}',
        'body.lg-theme .menu__item .menu__ico [fill]:not([fill="none"]){fill:currentColor!important}',
        'body.lg-theme .menu__item{padding-left:1.2em}.lg-theme .menu__item.focus .menu__text{font-weight:600}',
        'body.lg-theme .settings-param.focus .settings-param__value{color:#fff}.lg-theme .settings-param.focus .settings-param__descr{opacity:.93}',
        'body.lg-theme .selectbox-item.focus::after{border-color:#fff}',
        '.lg-theme .torrent-serial__img,.lg-theme .torrent-serial__episode{border-radius:.9em}.lg-theme .torrent-serial__size,.lg-theme .torrent-file__size,.lg-theme .torrent-item__size{color:white;background:#373739;border-radius:2em;padding:.22em .58em}',
        '.lg-theme .torrent-item .torrent-item__viewed{position:static;display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:1.55em;height:1.55em;padding:.22em;margin-top:.5em;border-radius:50%;background:#ffffffeb;color:#171719;box-shadow:0 .06em .25em #0003}',
        '.lg-theme .torrent-item__viewed svg{width:100%;height:100%}',
        '@supports selector(:has(*)){.lg-theme .torrent-item:has(>.torrent-item__viewed)>.torrent-item__title{padding-left:1.7em}.lg-theme .torrent-item>.torrent-item__viewed{position:absolute;top:1em;left:1em;margin:0}}',
        '.lg-theme .torrent-item__details{color:rgba(240,246,255,.79)}.lg-theme .torrent-item.focus .torrent-item__details{color:#f5faff}',
        '.lg-theme .torrent-item__ffprobe>div,.lg-theme .simple-button--filter>div{border-radius:.65em;background-color:rgba(232,241,255,.14)}',
        '.lg-theme .torrent-item__seeds>span,.lg-theme .torrent-item__grabs>span,.lg-theme .torrent-item__bitrate>span{border-radius:.55em;background:rgba(12,12,14,.38)}',
        '.lg-theme .torrent-serial .time-line,.lg-theme .torrent-file .time-line{border-radius:1em;overflow:hidden}',
        '.lg-theme .full-episode.focus .full-episode__body{background:transparent;color:inherit}',
        '.lg-theme .modal__title,.lg-theme .settings__title,.lg-theme .selectbox__title{font-weight:600;letter-spacing:-.02em}',
        '@media(prefers-reduced-motion:reduce){'+states(rows+' '+buttons,'','transition:none!important')+states(rows+' '+buttons,active,'transform:none!important')+'}'
    ].join('\n');
    // Opt-in player skin. Never replace the timeline, play state, or input handlers.
    // Playback information is independent of the optional control skin.
    style.textContent += 'body.lg-theme .player:not(.iptv) .player-next,body.lg-theme .player:not(.iptv) .player-panel__next-episode-name,body.lg-theme .player:not(.iptv) .value--pieces{display:none!important}' +
        'body.lg-theme .player:not(.iptv) .player-video__overlay,body.lg-theme .player:not(.iptv) .player-info__values .value--size span,body.lg-theme .player:not(.iptv) .lg-cache{background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;padding:0}' +
        'body.lg-theme .player:not(.iptv) .player-info__body,body.lg-theme .player:not(.iptv) .player-info__values,body.lg-theme .player:not(.iptv) .player-panel__line-one{text-shadow:0 1px 3px #000,0 0 6px #0009}' +
        '.lg-cache{font-size:1.3em;white-space:nowrap;font-variant-numeric:tabular-nums}';
    var playerRules = [
        '.player-panel__body{padding:.8em 3.2vw 1.05em;margin:0;background:none;border:0;box-shadow:none}',
        '.player-panel__line-one{font-size:.92em;line-height:1.15;font-weight:600;letter-spacing:.015em;margin-bottom:.48em;font-variant-numeric:tabular-nums;text-shadow:0 1px 5px #000}',
        '.player-panel__timeline{height:.26em;min-height:3px;margin:0 0 .76em;background:rgba(245,248,255,.27);box-shadow:0 1px 4px rgba(0,0,0,.35);transition:box-shadow .15s}',
        '.player-panel__timeline,.player-panel__peding,.player-panel__position{border-radius:1em}',
        '.player-panel__timeline.focus{box-shadow:0 0 0 .09em rgba(255,255,255,.38),0 0 .55em rgba(200,225,255,.38)}',
        '.player-panel__position{background:#fff}.player-panel__peding{background:rgba(255,255,255,.3)}',
        '.player-panel__position>div:after{width:.82em;height:.82em;border-radius:50%;box-shadow:0 .08em .4em rgba(0,0,0,.35)}',
        '.player-panel__time,.player-panel .button .tooltip{border-radius:2em;background:rgba(12,18,28,.88);padding:.38em .8em;white-space:nowrap;font-size:.92em;color:#fff}',
        '.player-panel .button .tooltip{top:auto;bottom:calc(100% + 1.9em)}',
        '.player-panel__right .player-panel__box-buttons:last-child .button:last-child .tooltip{left:auto;right:0;transform:none}',
        '.player-panel__left .button:first-child .tooltip{left:0;transform:none}',
        '.player-panel__line-two{font-size:.96em}.player-panel__left,.player-panel__right{width:44%}.player-panel__center{width:12%}',
        '.player-panel__box-buttons{background:transparent!important;box-shadow:none!important}',
        '.player-panel .button:not(.focus):not(.hover){background:rgba(32,32,34,.5)!important;box-shadow:inset 0 1px 1px #ffffff38,0 .12em .45em #0003}',
        '.player-panel .button+.button{margin-left:.22em}',
        '.player-panel__box-buttons{padding:.12em}.player-panel__box-buttons+.player-panel__box-buttons{margin-left:.4em}',
        '.player-panel .button{width:2.7em;height:2.7em;padding:.64em;border-radius:50%;color:#fff;transition:transform .16s ease-out,box-shadow .16s}',
        '.player-panel .button svg{width:1.32em!important;height:1.32em!important}',
        '.player-panel .player-panel__quality{border-radius:4em;font-size:1em;font-weight:600;letter-spacing:.025em}',
        '.player-panel .player-panel__playpause{font-size:1.18em}',
        '.player-panel .button.focus,.player-panel .button.hover,.player-skip.focus{color:#101626!important;background:linear-gradient(160deg,#fff,#e6e6e8)!important;box-shadow:0 .22em .82em rgba(0,0,0,.4),inset 0 1px 1px #fff;transform:scale(1.09)}',
        '.player-panel__volume-drop{background:rgba(32,32,34,.94);border-radius:2em}',
        '.player-info__body{padding:.95em 3.2vw 1.8em;background:none;text-shadow:0 1px 5px #000}',
        '.player-info__title{font-size:1.55em;line-height:1.2;letter-spacing:-.022em;font-weight:600}',
        '.player-info__values{margin-top:.48em;font-size:.82em;max-width:80%;align-items:center}.player-info__name{font-size:1.05em}',
        '.player-info__time,.player-info__time-end{right:3.2vw;top:1em;font-variant-numeric:tabular-nums}.player-info__time-end{top:2.8em;opacity:.88}',
        '.player-info__time span{font-size:1.36em;font-weight:600}.player-info__time-end span{font-size:.92em}',
        '.player-skip,.player-panel__volume-drop{border-radius:2em}'
    ];
    style.textContent += playerRules.map(function (rule) {
        return rule.replace(/([^{}]+)\{/g,function (_,list) {
            return list.split(',').map(function (selector) { return 'body.lg-player .player:not(.iptv) '+selector; }).join(',')+'{';
        });
    }).join('\n');
    style.textContent += '@media(max-width:800px){body.lg-player .player:not(.iptv) .player-panel__tv-visible{display:none}body.lg-player .player:not(.iptv) .player-panel__mobile-visible{display:flex}body.lg-player .player:not(.iptv) .player-panel__line-two{font-size:1.08em}body.lg-player .player .player-panel__body{padding-bottom:max(.8em,env(safe-area-inset-bottom))}}' +
        '@media(min-width:801px){body.lg-player .player:not(.iptv) .player-panel__line-two{font-size:min(.96em,1.33vw)}}' +
        '@media(prefers-reduced-motion:reduce){body.lg-player .player .player-panel .button{transition:none;transform:none}}';
    // Keep Lampa's native SVG nodes and play/pause state. Replace only the glyphs.
    var glyphs = {
        playlist:'M4 6h16M4 12h10M4 18h10M18 11l4 3-4 3z',
        next:'M5 5l11 7-11 7zM19 5v14',
        flow:'M3 12a9 9 0 0 1 18 0M6 14a6 6 0 0 1 12 0M9 16a3 3 0 0 1 6 0M12 19v.4',
        subs:'M5 4h14q3 0 3 3v9q0 3-3 3h-5l-3 3v-3H5q-3 0-3-3V7q0-3 3-3zM6 10h4m3 0h5M6 14h7m3 0h2',
        tracks:'M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4',
        settings:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
        pip:'M8 18H5q-3 0-3-3V7q0-3 3-3h14q3 0 3 3v2M12 12h10v8H12z',
        volume:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
        fullscreen:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',
        playinfo:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.3',
        'playpause>div:first-child':'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
        'playpause>div:last-child':'M6 4h3v16H6zM15 4h3v16h-3z'
    };
    if (win.CSS && (CSS.supports('mask-image','url(x)') || CSS.supports('-webkit-mask-image','url(x)'))) {
        style.textContent += Object.keys(glyphs).map(function (key) {
            var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="black" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="'+(key.indexOf('playpause')===0?'black':'none')+'"><path d="'+glyphs[key]+'"/></svg>';
            var mask = 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") center/contain no-repeat';
            return 'body.lg-player .player:not(.iptv) .player-panel__'+key+'>svg{background:currentColor;-webkit-mask:'+mask+';mask:'+mask+'}body.lg-player .player:not(.iptv) .player-panel__'+key+'>svg>use{display:none}';
        }).join('');
    }
    if (theme) doc.head.appendChild(style);
    if (theme) doc.body.classList.add('lg-theme');
    style.textContent += '.lg-theme.lg-blur .lg-scene>img{filter:blur(.42vw);transform:scale(1.04)}.lg-theme .full-start-new__poster.card--tv:not(.card--adult)>.card__type{display:none!important}';
    // Skip Lampa's stock card-focus background lookup without changing saved preferences.
    if (theme && L.Utils && typeof L.Utils.cardImgBackground === 'function') {
        L.Utils.cardImgBackground = function () { return ''; };
    }
    function add(parent, cls, text) {
        var node = doc.createElement('div');
        node.className = cls;
        if (text) node.textContent = text;
        parent.appendChild(node);
        return node;
    }
    function image(path, width) {
        var url = L.TMDB.image('t/p/' + width + path);
        return epoch ? url + (url.indexOf('?') < 0 ? '?' : '&') + 'lg=' + epoch : url;
    }
    // Intercept only Lampa's stock detail backdrop, before it requests the fixed w1280 copy.
    if (theme && L.Utils && typeof L.Utils.imgLoad === 'function') {
        var nativeImage = L.Utils.imgLoad;
        L.Utils.imgLoad = function (node, src, loaded, error) {
            var img = node && (node.nodeType ? node : node[0]);
            var match = img && img.classList && img.classList.contains('full-start__background') &&
                typeof src === 'string' && src.match(/\/t\/p\/w1280(\/[\w.-]+)(?:\?|$)/);
            if (!match || !L.TMDB || !L.TMDB.image) return nativeImage.apply(this,arguments);
            var url = image(match[1],sceneSize);
            img.lgUrl = url;
            img.onload = function () { if (loaded) loaded(img); };
            img.onerror = function () { nativeImage(node,src,loaded,error); };
            setArt(img,url);
        };
    }
    // Persist only the logo index. Image bytes share the bounded poster cache.
    var observer, logoTimer, logoSave, logoQueue = [], logoJobs = {}, logoIndex = {};
    var logoImages = {}, recentLogos = [], logoLimit = level === 'low' ? 1 : 3;
    var logoWidth = level === 'high' || level === 'original' ? 'w300' : 'w185';
    function readLogos() {
        try {
            var saved = JSON.parse(win.localStorage.getItem('glass_logo_index'));
            if (saved && saved.epoch === epoch && Array.isArray(saved.rows)) {
                saved.rows.slice(-400).forEach(function (row) {
                    if (row && /^(movie|tv)\/\d+$/.test(row[0]) && row[2] > Date.now()) logoIndex[row[0]] = row;
                });
            }
        } catch (ignore) {}
    }
    function rememberLogo(key, path) {
        delete logoIndex[key];
        logoIndex[key] = [key, path, Date.now() + (path ? 7 : 1)*86400000];
        if (logoSave) return;
        logoSave = setTimeout(function () {
            logoSave = null;
            var keys = Object.keys(logoIndex);
            while (keys.length > 400) delete logoIndex[keys.shift()];
            var rows = keys.map(function (k) { return logoIndex[k]; });
            try {
                if (!clearing) win.localStorage.setItem('glass_logo_index', JSON.stringify({epoch:epoch, rows:rows}));
            } catch (ignore) {}
        }, 350);
    }
    function watchLogo(name) {
        if (!observer || !name.lgKey) return;
        var known = logoIndex[name.lgKey];
        if (known && !known[1] && known[2] > Date.now()) return;
        name.style.visibility = 'hidden';
        observer.observe(name);
    }
    function forgetLogo(name) {
        if (observer) observer.unobserve(name);
        clearTimeout(name.lgWait);
        name.style.visibility = '';
        name.lgVisible = false;
        var index = logoQueue.indexOf(name);
        if (index >= 0) logoQueue.splice(index, 1);
    }
    function placeLogo(name, logo) {
        if (!name.lgVisible || !doc.body.contains(name)) return;
        forgetLogo(name);
        if (!logo) return;
        var copy;
        if (logo.src.indexOf('blob:') === 0) {
            copy = logo.cloneNode(false);
            copy.alt = name.textContent;
        } else {
            copy = doc.createElement('canvas');
            copy.width = logo.naturalWidth;
            copy.height = logo.naturalHeight;
            var ctx = copy.getContext('2d');
            if (!ctx) return;
            ctx.drawImage(logo, 0, 0);
            copy.className = 'lg-logo';
            copy.setAttribute('aria-label', name.textContent);
        }
        copy.lgName = name;
        name.parentNode.replaceChild(copy, name);
    }
    function scheduleLogo() {
        if (!observer || logoTimer || !logoQueue.length) return;
        logoTimer = setTimeout(function () {
            logoTimer = null;
            var slots = logoLimit - Object.keys(logoJobs).length;
            for (var i = 0; slots > 0 && i < logoQueue.length;) {
                var name = logoQueue[i], key = name.lgKey;
                if (!name.lgVisible || !doc.body.contains(name)) { logoQueue.splice(i,1); continue; }
                if (!logoJobs[key]) { slots--; loadLogo(key); }
                if (logoQueue[i] === name) i++;
            }
        }, 16);
    }
    function loadLogo(key) {
        var job = logoJobs[key] = {}, logo, timer;
        function current() { return logoJobs[key] === job; }
        function matches(n) { return n.lgKey === key && n.lgVisible && doc.body.contains(n); }
        function finish(img) {
            if (!current()) return;
            clearTimeout(timer);
            if (logo) logo.onload = logo.onerror = null;
            delete logoJobs[key];
            if (img) {
                logoImages[key] = img;
                recentLogos.push(key);
                if (recentLogos.length > (level === 'low' ? 16 : 40)) {
                    var oldest = recentLogos.shift();
                    release(logoImages[oldest].src);
                    delete logoImages[oldest];
                }
            }
            try { logoQueue.filter(matches).forEach(function (n) { placeLogo(n,img); }); }
            finally { scheduleLogo(); }
        }
        function fail() { finish(null); }
        function show(path) {
            if (!current()) return;
            if (!path || !/^\/[\w.-]+$/.test(path) || !logoQueue.some(matches)) return fail();
            artSource(image(path,logoWidth),function (src) {
                if (!current() || !logoQueue.some(matches)) { release(src); return fail(); }
                logo = new Image();
                logo.className = 'lg-logo';
                logo.decoding = 'async';
                logo.onload = function () {
                    if (!current()) return release(src);
                    finish(logo);
                };
                logo.onerror = function () { release(src); fail(); };
                timer = setTimeout(function () {
                    logo.onload = logo.onerror = null;
                    release(src);
                    logo.removeAttribute('src');
                    fail();
                }, 5500);
                logo.src = src;
            }, 'logo:');
        }
        var known = logoIndex[key];
        if (known && known[2] > Date.now()) return show(known[1]);
        try {
            var xhr = job.xhr = new XMLHttpRequest();
            xhr.open('GET', L.TMDB.api(key + '/images?include_image_language=ru,en&api_key=' + encodeURIComponent(L.TMDB.key())));
            xhr.timeout = 5500;
            xhr.onload = function () {
                if (!current()) return;
                var logos;
                try { logos = JSON.parse(xhr.responseText).logos; } catch (ignore) {}
                if (!Array.isArray(logos)) return fail();
                var first = logos[0];
                for (var i = 0; i < logos.length; i++) {
                    if (logos[i] && logos[i].iso_639_1 === 'ru') { first = logos[i]; break; }
                }
                var path = first && first.file_path || null;
                rememberLogo(key,path);
                show(path);
            };
            xhr.onerror = xhr.onabort = xhr.ontimeout = fail;
            xhr.send();
        } catch (ignore) { fail(); }
    }
    function configureLogos() {
        if (!theme || !win.IntersectionObserver) return;
        var on = enabled('glass_logos',true);
        if (on === !!observer) return;
        if (on) {
            readLogos();
            observer = new win.IntersectionObserver(function (entries, source) {
                if (source !== observer) return;
                entries.forEach(function (entry) {
                    var name = entry.target;
                    name.lgVisible = !!(entry.isIntersecting || entry.intersectionRatio);
                    var index = logoQueue.indexOf(name);
                    if (!name.lgVisible || !doc.body.contains(name)) {
                        clearTimeout(name.lgWait);
                        if (index >= 0) logoQueue.splice(index,1);
                        return;
                    }
                    if (logoImages[name.lgKey]) return placeLogo(name,logoImages[name.lgKey]);
                    if (index >= 0) return;
                    // Keep the poster interactive. Restore the readable title on slow networks.
                    name.lgWait = setTimeout(function () { name.style.visibility = ''; },1400);
                    var card = name.lgCard;
                    if (card.classList.contains('focus') || card.classList.contains('hover')) logoQueue.unshift(name);
                    else logoQueue.push(name);
                });
                scheduleLogo();
            });
            Array.prototype.forEach.call(doc.querySelectorAll('.lg-name'),watchLogo);
        } else {
            observer.disconnect();
            observer = null;
            var previous = logoJobs;
            logoJobs = {};
            Object.keys(previous).forEach(function (key) { if (previous[key].xhr) previous[key].xhr.abort(); });
            logoQueue = [];
            Array.prototype.forEach.call(doc.querySelectorAll('.lg-name'),forgetLogo);
            Array.prototype.forEach.call(doc.querySelectorAll('.lg-logo'),function (img) {
                if (img.lgName) img.parentNode.replaceChild(img.lgName,img);
            });
        }
    }
    configureLogos();
    // Load only the settled selection. Retain the current image until its replacement is decoded.
    var scene, sceneTimer, sceneKey = '', sceneVersion = 0, inFull = false;
    function resetScene() {
        clearTimeout(sceneTimer);
        sceneVersion++;
        sceneKey = '';
        if (scene) scene.textContent = '';
    }
    function selectScene(card) {
        if (observer && logoQueue.length && card) {
            var index = logoQueue.indexOf(card.querySelector('.lg-name'));
            if (index > 0) logoQueue.unshift(logoQueue.splice(index,1)[0]);
        }
        if (inFull || !card || !doc.body.contains(card)) return;
        var data = card.card_data, path = data && data.backdrop_path;
        if (!data || data.adult) return resetScene();
        var img = card.querySelector('.card__img');
        var preview = img && (img.currentSrc || img.getAttribute('src'));
        var url = path && L.TMDB && L.TMDB.image ?
            image(path, sceneSize) : preview;
        if (!url) return resetScene();
        if (sceneKey === url) return;
        clearTimeout(sceneTimer);
        sceneKey = url;
        var revision = ++sceneVersion;
        sceneTimer = setTimeout(function () {
            if (!doc.body.contains(card)) return resetScene();
            var next = new Image();
            next.alt = '';
            next.onload = function () {
                if (revision !== sceneVersion || inFull) return;
                if (!scene || !doc.body.contains(scene)) {
                    var bg = doc.querySelector('.background');
                    if (!bg) return resetScene();
                    scene = doc.createElement('div');
                    scene.className = 'lg-scene';
                    scene.setAttribute('aria-hidden','true');
                    bg.parentNode.insertBefore(scene,bg);
                }
                while (scene.children.length > 1) scene.removeChild(scene.firstChild);
                var old = scene.firstChild;
                scene.appendChild(next);
                (win.requestAnimationFrame || win.setTimeout)(function () {
                    next.classList.add('shown');
                    if (old) setTimeout(function () { if (old.parentNode === scene) scene.removeChild(old); }, 470);
                });
            };
            next.onerror = function () {
                if (revision !== sceneVersion) return;
                if (preview && preview !== url) {
                    next.onerror = resetIfCurrent;
                    next.src = preview;
                } else resetIfCurrent();
            };
            function resetIfCurrent() { if (revision === sceneVersion) resetScene(); }
            artSource(url, function (src) {
                if (revision !== sceneVersion) return release(src);
                function finish() { release(src); }
                next.addEventListener('load',finish);
                next.addEventListener('error',finish);
                next.src = src;
                next.lgUrl = url;
            });
        }, 230);
    }
    function initialScene() {
        var root = doc.querySelector('.activity--active') || doc;
        selectScene(root.querySelector('.lg-wide.focus') || root.querySelector('.lg-wide'));
    }
    L.Listener.follow('activity', function (e) {
        if (!theme || e.type !== 'start') return;
        resetScene();
        inFull = e.component === 'full';
        doc.body.classList.toggle('lg-home', e.component === 'main');
        if (!inFull) initialScene();
    });
    function decorate(item) {
        var card = item && item.render && item.render(true);
        if (!card || !card.classList || !card.classList.contains('card')) return;
        if (card.classList.contains('lg-wide')) {
            var oldArt = card.querySelector('.lg-art');
            if (oldArt && card.card_data && oldArt.lgSource !== ratingSource) score(oldArt, card.card_data);
            return;
        }
        var data = card.card_data, view = card.querySelector('.card__view'), img = card.querySelector('.card__img');
        if (!data || !view || !img || card.classList.contains('card--collection') || view.querySelector('.card__promo') || data.person || data.profile_path || !(data.title || data.name) ||
            !(data.backdrop_path || data.poster_path || data.poster) || (data.media_type && !/^(tv|movie)$/.test(data.media_type))) return;
        var tv = data.media_type === 'tv' || (!data.media_type && !!(data.first_air_date || data.original_name || (data.name && !data.release_date)));
        card.classList.add('lg-wide');
        if (win.$) win.$(card).on('hover:focus hover:hover mouseenter', function () { selectScene(card); });
        if ((data.backdrop_path || data.poster_path) && L.TMDB && L.TMDB.image) {
            var url = image(data.backdrop_path || data.poster_path, data.backdrop_path ? size : profile[2]);
            img.lgUrl = url;
            var base = L.Maker && L.Maker.map && L.Maker.map('Card').Card;
            var index = base && item.components ? item.components.indexOf(base) : -1;
            if (typeof item.getPosterPath === 'function') {
                var fallback = item.getPosterPath, current = url;
                item.getPosterPath = function () { return item.img_errors ? fallback.call(item) : current; };
                // Delay only the native image loader. Other visible events still run immediately.
                if (index >= 0 && base.onVisible) {
                    var loader = Object.create(base), destroyed = false, loading = false;
                    loader.onVisible = function () {
                        if (loading || destroyed) return;
                        loading = true;
                        artSource(url, function (src) {
                            if (destroyed) return release(src);
                            current = src;
                            base.onVisible.call(item);
                            function finish() {
                                img.removeEventListener('load',finish);
                                img.removeEventListener('error',finish);
                                release(src);
                                current = url;
                                loading = false;
                            }
                            img.addEventListener('load',finish);
                            img.addEventListener('error',finish);
                        });
                    };
                    loader.onDestroy = function () {
                        destroyed = true;
                        release(current);
                        base.onDestroy.call(item);
                    };
                    item.components[index] = loader;
                }
            } else card.addEventListener('visible', function () { setArt(img,url); });
            if (img.getAttribute('src')) setArt(img,url);
        }
        var art = add(view, 'lg-art');
        add(art, 'lg-label', tv ? 'СЕРИАЛ' : 'ФИЛЬМ');
        score(art, data);
        var info = add(art, 'lg-info'), name = add(info, 'lg-name', data.title || data.name);
        var year = String(data.release_date || data.first_air_date || data.year || '').match(/^\d{4}/);
        var tags = data.genres && data.genres.length ? data.genres : data.genre_ids;
        var labels = Array.isArray(tags) ? tags.map(function (g) { return g && (g.name || genres[g] || (typeof g === 'string' && !/^\d+$/.test(g) ? g : '')); }).filter(Boolean).slice(0, 2) : [];
        add(info, 'lg-meta', [year && year[0], labels.join(', ')].filter(Boolean).join(' · '));
        if (L.TMDB && L.TMDB.api && L.TMDB.key && /^\d+$/.test(data.id) && (!data.source || data.source === 'tmdb' || data.source === 'cub')) {
            name.lgKey = (tv ? 'tv/' : 'movie/') + data.id;
            name.lgCard = card;
            watchLogo(name);
        }
    }
    // Grids and actor filmographies skip the public line events.
    function bindCards() {
        if (!L.Maker || !L.Maker.get) return;
        var Card = L.Maker.get('Card'), proto = Card && Card.prototype;
        if (!proto || typeof proto.create !== 'function') return;
        var create = proto.create;
        proto.create = function () {
            var result = create.apply(this, arguments);
            if (this.html && this.html.card_data && !this.html.classList.contains('card--wide') && !this.html.classList.contains('card--collection')) {
                decorate(this);
                if (this.use && this.html.classList.contains('lg-wide')) {
                    this.use({onDestroy:function () {
                        var name = this.html.querySelector('.lg-name');
                        if (name) forgetLogo(name);
                    }});
                }
            }
            return result;
        };
    }
    function fill(e) {
        var line = e.line, box = e.body && (e.body.nodeType ? e.body : e.body[0]);
        if (!box || !doc.body.contains(box) || !e.items.length || !e.data || !Array.isArray(e.data.results)) return;
        var first = box.querySelector('.card.lg-wide');
        if (!first || !first.offsetWidth || !box.clientWidth) return;
        var next = first.nextElementSibling;
        var step = next ? Math.abs(next.offsetLeft - first.offsetLeft) : first.offsetWidth;
        if (step < first.offsetWidth * .85) return;
        var count = Math.min(e.data.results.length, Math.ceil(box.clientWidth / step) + 1);
        if (count <= e.items.length) return;
        var before = e.items.length;
        if (line.emit && typeof line.view === 'number' && line.params && line.params.items && line.params.items.mapping === 'line') {
            line.view = Math.max(line.view, count);
            e.data.results.slice(before, count).forEach(function (data) { line.emit('createAndAppend', data); });
        } else if (line.append && !line.emit) {
            e.data.results.slice(0, count).forEach(function (data) { if (!data.ready) line.append(data); });
        }
        if (e.items.length > before && L.Layer && L.Layer.visible) L.Layer.visible(box);
    }
    function schedule(e) {
        if (e.line.lgQueued) return;
        e.line.lgQueued = true;
        (win.requestAnimationFrame || win.setTimeout)(function () {
            e.line.lgQueued = false;
            if (e.line.lgEvent) fill(e);
        });
    }
    L.Listener.follow('line', function (e) {
        if (!theme || !e.line || !e.items || !e.body) return;
        var box = e.body.nodeType ? e.body : e.body[0];
        if (!box) return;
        if (e.type === 'destroy') {
            if (observer) {
                var names = box.querySelectorAll('.lg-name');
                for (var n = 0; n < names.length; n++) forgetLogo(names[n]);
            }
            delete box.lgEvent;
            delete e.line.lgEvent;
        } else if (e.type === 'append') {
            decorate(e.items[e.items.length - 1]);
        } else if (e.type === 'visible' || e.type === 'toggle') {
            e.items.forEach(decorate);
            if (box.querySelector('.lg-wide') && box.parentNode) box.parentNode.classList.add('lg-row');
            box.lgEvent = e.line.lgEvent = e;
            schedule(e);
            if (!sceneKey && doc.body.contains(box)) initialScene();
        }
    });
    var timer;
    win.addEventListener('resize', function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
            var rows = doc.querySelectorAll('.items-line__body');
            for (var i = 0; i < rows.length; i++) if (rows[i].lgEvent) schedule(rows[i].lgEvent);
        }, 160);
    });
    // Proxy actions retain Lampa's own parser, trailer and long-press handlers.
    // The activity starts before Lampa waits for its initial service list.
    // Keep diagnostics local to the current page; never store URLs or profile data.
    function nowMs() {
        return win.performance && win.performance.now ? win.performance.now() : Date.now();
    }
    function startTiming(page) {
        if (!page || !page.use || !enabled('glass_timing')) return;
        var start = nowMs(), last = start, gap = 0, finished = false, timer;
        var panel = add(doc.body, 'lg-timing');
        panel.style.cssText = 'position:fixed;right:3%;bottom:5%;z-index:99999;pointer-events:none;' +
            'color:white;background:rgba(15,15,16,.93);border:1px solid #ffffff48;border-radius:1em;' +
            'padding:.85em 1.15em;font-size:.88em;line-height:1.45;white-space:pre;font-variant-numeric:tabular-nums';
        var lines = {'До запроса':'…'};
        function show() {
            if (!panel.parentNode) return;
            panel.textContent = 'Карточка · мс\n' + Object.keys(lines).map(function (k) {
                return k + '   ' + lines[k];
            }).join('\n');
        }
        function stop() {
            finished = true;
            clearTimeout(timer);
            if (panel.parentNode) panel.parentNode.removeChild(panel);
            delete page.lgTiming;
        }
        function frame() {
            if (finished) return;
            var time = nowMs();
            gap = Math.max(gap, time - last);
            last = time;
            win.requestAnimationFrame(frame);
        }
        if (win.requestAnimationFrame) frame();
        function mark(key, value) {
            lines[key] = typeof value === 'number' ? Math.round(value) : value;
            show();
        }
        function finish(failed) {
            if (finished) return;
            finished = true;
            mark('Пауза между кадрами, макс.',Math.max(gap,nowMs()-last));
            mark(failed ? 'Ошибка через' : 'До показа ≈',nowMs()-start);
            clearTimeout(timer);
            timer = setTimeout(stop,15000);
        }
        page.lgTiming = {
            mark:mark,
            request:function () { mark('До запроса',nowMs()-start); },
            failed:function () { finish(true); },
            built:function (begin) {
                mark('Сборка',nowMs()-begin);
                var bg = page.html && page.html.querySelector && page.html.querySelector('.full-start__background');
                if (bg) {
                    function loaded() {
                        bg.removeEventListener('load',loaded);
                        bg.removeEventListener('error',loaded);
                        mark('Фон от начала',bg.naturalWidth ? nowMs()-start : 'ошибка');
                    }
                    if (bg.complete && bg.naturalWidth) loaded();
                    else {
                        mark('Фон от начала','…');
                        bg.addEventListener('load',loaded);
                        bg.addEventListener('error',loaded);
                    }
                }
                if (!win.requestAnimationFrame) return finish(false);
                win.requestAnimationFrame(function () { win.requestAnimationFrame(function () { finish(false); }); });
            }
        };
        page.use({onPause:stop,onDestroy:stop});
        timer = setTimeout(stop,45000);
        show();
    }
    L.Listener.follow('activity', function (e) {
        if (e.type === 'init' && e.component === 'full' && e.object && e.object.activity) {
            startTiming(e.object.activity.component);
        }
    });
    // Only split native detail pages. Other Api.full consumers still need the complete result.
    function lazyPage(params) {
        var page = params.activity && params.activity.component;
        var tmdb = L.Api.sources && L.Api.sources.tmdb;
        var permit = L.Account && L.Account.Permit;
        return params.component === 'full' && /^(movie|tv)$/.test(params.method) && /^\d+$/.test(params.id) &&
            page && page.use && page.emit && page.props && Array.isArray(page.rows) && page.rows[0] === 'start' &&
            tmdb && tmdb.get && tmdb.filterAdult && L.Utils.dcma && permit && !permit.child && !permit.child_small &&
            (params.source !== 'cub' || (L.Api.sources.cub.list && L.TMDB && L.TMDB.key)) && page;
    }
    function openDetails(page, params, complete, error, simple) {
        var tmdb = L.Api.sources.tmdb, cub = L.Api.sources.cub, config = win.lampa_settings;
        var language = L.Storage.field('tmdb_lang') || 'en', lang = language.split(/[-_]/)[0];
        var path = params.method + '/' + params.id, week = {life:10080};
        var fields = 'content_ratings,release_dates,external_ids,keywords,alternative_titles,images';
        if (!config.disable_features.trailers) fields += ',videos';
        var languages = lang === 'en' ? 'en' : lang + ',en';
        var query = path + '?append_to_response=' + fields + '&include_image_language=' + languages +
            ',null&include_video_language=' + languages;
        var result = {reactions:{result:[]}}, pending = 1, closed = false, started = false, position = 0;
        var timetable = params.method === 'tv' && L.TimeTable, deferredUpdate;
        var timing = page.lgTiming, requested, reactionsAt;
        if (L.Utils.dcma(params.method, params.id)) return error();
        page.use({
            onDestroy:function () { closed = true; },
            onDown:loadRows,
            onScroll:function (offset) {
                position = offset;
                if (offset > 0) loadRows();
            }
        });
        function readyPart() {
            if (--pending || closed) return;
            // The native renderer also asks the timetable for this same season.
            // Defer only this page's update, never the application's scheduled refresh.
            var update = timetable && timetable.update;
            if (update) timetable.update = function (movie) {
                if (movie === result.movie && !page.kinopoisk && !movie.adult) deferredUpdate = update;
                else return update.apply(this, arguments);
            };
            try { complete(result); }
            finally { if (update) timetable.update = update; }
            if (page.active > 0 || position > 0) loadRows();
        }
        function received(movie) {
            if (closed) return;
            if (timing) timing.mark(params.source === 'cub' ? 'Фильм · CUB' : 'Фильм · TMDB',nowMs()-requested);
            if (!movie || movie.status_code || !movie.id) return error();
            movie.source = params.source || 'tmdb';
            if (movie.external_ids) movie.imdb_id = movie.external_ids.imdb_id;
            result.movie = movie;
            result.videos = movie.videos && Array.isArray(movie.videos.results) ? movie.videos : {results:[]};
            if (!(movie.overview || '').trim() && language !== 'en') {
                var english = timing && nowMs();
                function translated() {
                    if (timing) timing.mark('Описание EN',nowMs()-english);
                    readyPart();
                }
                tmdb.get(path, {langs:'en'}, function (en) {
                    if (en.overview) movie.overview = en.overview;
                    translated();
                }, translated, week);
            } else readyPart();
        }
        // Reactions are visible beside the play button only in the standard card.
        if (!simple && !config.disable_features.reactions && L.Storage.field('card_interfice_reactions')) {
            pending++;
            if (timing) { timing.mark('Реакции CUB','…'); reactionsAt = nowMs(); }
            cub.reactionsGet(params, function (data) {
                if (timing) timing.mark('Реакции CUB',nowMs()-reactionsAt);
                result.reactions = data;
                readyPart();
            });
        }
        if (timing) requested = nowMs();
        if (params.source === 'cub') {
            cub.list({url:'3/' + query + '&api_key=' + encodeURIComponent(L.TMDB.key()) +
                '&language=' + encodeURIComponent(language)}, received, error);
        } else tmdb.get(query, params, received, error, week);

        function loadRows() {
            var movie = result.movie;
            if (started || closed || pending || !movie || movie.adult || page.kinopoisk) return;
            started = true;
            var translate = L.Lang.translate;
            function append(type, data) {
                if (closed) return;
                page.rows.push([type, data]);
                // Let the native scroll handler create only the rows in its display window.
                page.emit('scroll', position);
            }
            function cards(key, title, data) {
                if (closed || !data || !Array.isArray(data.results)) return;
                data.results = tmdb.filterAdult(data.results);
                if (!data.results.length) return;
                page.props.set(key, data);
                data.title = translate(title);
                append('cards', data);
            }
            function skip() {}
            if (params.method === 'tv') {
                var seasonPath = path + '/season/' + L.Utils.countSeasons(movie);
                tmdb.get(seasonPath, {}, function (data) {
                    if (closed || !data || !data.episodes) return;
                    if (deferredUpdate) {
                        var get = tmdb.get;
                        tmdb.get = function (url, options, success) {
                            if (url === seasonPath) return success(data);
                            return get.apply(this, arguments);
                        };
                        try { deferredUpdate.call(timetable, movie); }
                        finally { tmdb.get = get; }
                    }
                    page.props.set('episodes', data);
                    var episodes = data.episodes;
                    if (data.seasons_count > 1 && data.episodes_original) {
                        var seasons = L.Utils.splitEpisodesIntoSeasons(data.episodes_original);
                        episodes = seasons[data.seasons_count] || seasons[1] || episodes;
                        data.name = translate('torrent_serial_season') + ' ' + data.seasons_count;
                    }
                    var today = new Date(), aired = [], next;
                    today.setHours(0,0,0,0);
                    episodes.forEach(function (ep) {
                        if (!ep.air_date) return;
                        var date = L.Utils.parseToDate(ep.air_date);
                        if (date <= today) aired.push(ep);
                        else if (!next && date > today) next = ep;
                    });
                    if (next) { next.comeing = true; aired.push(next); }
                    aired.forEach(function (ep) {
                        ep.original_name = movie.original_name || movie.name;
                        if (movie.original_name) ep.card = movie;
                    });
                    if (aired.length) append('episodes', {movie:movie,title:data.name || translate('full_series_release'),results:aired});
                }, skip, {life:4320});
            }
            tmdb.get(path + '/credits', params, function (data) {
                if (closed) return;
                page.props.set('persons', data);
                var directors = (data.crew || []).filter(function (p) { return p.job === 'Director'; });
                if (directors.length) append('persons', {results:directors,title:translate('title_producer')});
                if (data.cast && data.cast.length) append('persons', {results:data.cast,title:translate('title_actors')});
            }, skip, week);
            if (movie.belongs_to_collection) {
                tmdb.get('collection/' + movie.belongs_to_collection.id, {}, function (data) {
                    if (closed || !data.parts) return;
                    data.results = data.parts.slice(0,19).sort(function (a,b) {
                        return (a.release_date || a.first_air_date || '').localeCompare(b.release_date || b.first_air_date || '');
                    });
                    cards('collection','title_collection',data);
                }, skip, week);
            }
            tmdb.get(path + '/recommendations', params, function (data) {
                cards('recomend','title_recomendations',data);
            }, skip, week);
            tmdb.get(path + '/similar', params, function (data) {
                cards('simular','title_similar',data);
            }, skip, week);
            if (simple) return;
            var localized = L.Lang.selected(['ru','uk','be']);
            if (localized && config.account_use) cub.discussGet(params, function (data) {
                if (closed) return;
                page.props.set('discuss',data);
                data.movie = movie;
                data.title = translate('title_comments');
                data.results = data.result || [];
                append('discuss',data);
            }, skip);
            if (params.method === 'movie') cub.metadataGet(params, function (data) {
                if (closed || data.status !== 'completed') return;
                page.props.set('metadata', data);
                append('metadata_chart', {movie:movie,metadata:data});
                if (localized) append('metadata_tags', {movie:movie,metadata:data});
            });
        }
    }
    // Both built-in sources check these flags when dispatching requests.
    // The reaction controls check them again when the detail view is built.
    function bindDetails() {
        var api = L.Api, config = win.lampa_settings;
        if (!api || typeof api.full !== 'function' || !config || !config.disable_features) return;
        var original = api.full;
        function scoped(fn, context, args) {
            var previous = config.disable_features;
            var flags = Object.create(previous);
            flags.reactions = flags.discuss = flags.metadata = true;
            try {
                config.disable_features = flags;
                return fn.apply(context, args);
            } finally {
                config.disable_features = previous;
            }
        }
        api.full = function (params, complete) {
            if (!params || (params.source && params.source !== 'tmdb' && params.source !== 'cub') ||
                typeof complete !== 'function') return original.apply(this, arguments);
            var simple = enabled('glass_simple_details'), page = lazyPage(params);
            var component = params.activity && params.activity.component;
            var timing = component && component.lgTiming;
            if (timing) {
                timing.request();
                var called = nowMs(), callback = complete, fail = arguments[2];
                complete = function () {
                    var begin = nowMs();
                    timing.mark('Все данные первого экрана',begin-called);
                    var value = callback.apply(this, arguments);
                    timing.built(begin);
                    return value;
                };
                arguments[1] = complete;
                if (typeof fail === 'function') arguments[2] = function () {
                    timing.failed();
                    return fail.apply(this, arguments);
                };
            }
            if (page && typeof arguments[2] === 'function') {
                return openDetails(page, params, simple ? function () {
                    return scoped(complete, this, arguments);
                } : complete, arguments[2], simple);
            }
            if (!simple) return original.apply(this, arguments);
            var args = Array.prototype.slice.call(arguments);
            args[1] = function () { return scoped(complete, this, arguments); };
            return scoped(original, this, args);
        };
    }
    L.Listener.follow('full', function (e) {
        if (e.type !== 'complite' || !e.body || !win.$) return;
        var root = win.$(e.body), bar = root.find('.full-start-new__buttons').first();
        if (theme) {
            var movie = e.data && e.data.movie;
            root.find('.full-start-new__poster .card__type,.full-start__poster .card__type').each(function () {
                if (this.textContent.trim() === 'TV') this.style.display = 'none';
            });
            if (movie && !movie.adult && L.TMDB && L.TMDB.image) {
                var bg = root.find('.full-start__background')[0];
                var poster = root.find('.full-start-new__poster .full--poster,.full-start__poster .full--poster')[0];
                if (bg && movie.backdrop_path) {
                    var fullUrl = image(movie.backdrop_path, sceneSize);
                    if (bg.lgUrl !== fullUrl) setArt(bg,fullUrl);
                }
                if (poster && movie.poster_path && win.innerWidth > 480) {
                    var previous = poster.src;
                    poster.onerror = function () { poster.onerror = null; if (previous) poster.src = previous; };
                    setArt(poster,image(movie.poster_path,profile[2]));
                }
            }
        }
        if (!enabled('glass_actions',true)) return;
        var play = bar.find('.button--play').first();
        if (!play.length || play.hasClass('button--kinopoisk') || bar.find('.lg-action,.custom-torrent-btn').length) return;
        var owner = e.link && e.link.items && e.link.items[0];
        var actions = root.find('.buttons--container > .full-start__button').not('.hide');
        var direct = actions.filter('.view--torrent,.view--trailer,.view--online');
        if (!direct.length) return;
        direct.each(function () {
            var origin = win.$(this);
            var btn = win.$('<div class="full-start__button selector lg-action"></div>');
            btn.append(origin.children().clone());
            if (origin.hasClass('view--trailer')) btn.find('span').text('YouTube');
            btn.on('hover:enter hover:long', function (event) { origin.trigger(event.type); });
            btn.on('hover:focus hover:touch', function () { if (owner) owner.last = this; });
            play.before(btn);
        });
        function refresh() {
            var extra = root.find('.buttons--container > .full-start__button').not('.hide').not(direct);
            play.toggleClass('lg-replaced', !extra.length);
        }
        refresh();
        if (owner && owner.use) owner.use({onGroupButtons:refresh});
    });
    if (!theme) {
        style = doc.createElement('style');
        doc.head.appendChild(style);
    }
    style.textContent += '.lg-replaced:not(.button--kinopoisk){display:none!important}';
    var dimension = doc.createElement('style'), secondsTimer, started;
    var ratingSource = L.Storage.get('glass_rating', 'tmdb');
    var scales = {auto:'Авто',s70:'70%',s75:'75%',s80:'80%',s90:'90%',s100:'100%',s110:'110%',s125:'125%',s140:'140%',s150:'150%',s160:'160%'};
    doc.head.appendChild(dimension);
    function enabled(key, initial) { return String(L.Storage.get(key, !!initial)) === 'true'; }
    function resizeGlass() {
        var w = win.innerWidth, h = win.innerHeight, mode = L.Storage.get('glass_scale', 'auto');
        var factor = Object.prototype.hasOwnProperty.call(scales, mode) && mode !== 'auto' ? Number(mode.slice(1))/100 : 1;
        var base = Math.max(10.6, Math.min(w/86, h/59));
        var row = Math.max(12, Math.min(base, h * (w >= 2*h ? .0112 : .0148)));
        var px = Math.max(10, base*factor);
        dimension.textContent = 'body.lg-theme{font-size:'+px+'px!important}' +
            '.lg-theme .items-line.lg-row{font-size:'+Math.max(11,row*factor)+'px}' +
            '.lg-theme .items-line:has(.card-more--first+.lg-wide){padding-bottom:1.55em;font-size:'+Math.max(11,row*factor)+'px}' +
            '.lg-theme .head{font-size:'+Math.min(px,w/(w<768?31:53))+'px}';
    }
    function updateScale() {
        resizeGlass();
        if (L.Layer && L.Layer.update) L.Layer.update();
        var rows = doc.querySelectorAll('.items-line__body');
        for (var i = 0; i < rows.length; i++) if (rows[i].lgEvent) schedule(rows[i].lgEvent);
    }
    function score(art, data) {
        art.lgSource = ratingSource;
        var value = ratingSource === 'kp' ? data.kp_rating :
            ratingSource === 'cub' ? (data.cub_hundred_rating || data.cub_rating) : data.vote_average;
        var vote = Number(value), fallback = !(vote > 0 && vote <= 10);
        if (fallback) vote = Number(data.vote_average);
        var badge = art.querySelector('.lg-score');
        if (!(vote > 0 && vote <= 10)) {
            if (badge) art.removeChild(badge);
            return;
        }
        if (!badge) badge = add(art, 'lg-score');
        badge.className = 'lg-score' + (vote < 5 ? ' poor' : vote < 6.5 ? ' low' : '');
        var label = data.source && data.source !== 'tmdb' ? 'Каталог' : 'TMDB';
        badge.title = fallback || ratingSource === 'tmdb' ? label : ratingSource === 'kp' ? 'Кинопоиск' : 'CUB';
        badge.textContent = (fallback ? label + ' ' : '') + vote.toFixed(1);
    }
    function updateScores() {
        ratingSource = L.Storage.get('glass_rating', 'tmdb');
        var cards = doc.querySelectorAll('.lg-wide');
        for (var i = 0; i < cards.length; i++) {
            var art = cards[i].querySelector('.lg-art');
            if (art && cards[i].card_data) score(art, cards[i].card_data);
        }
    }
    function header() {
        var actions = doc.querySelector('.head .head__actions');
        if (!actions) return;
        var head = actions.parentNode, gear = actions.querySelector('.open--settings'), reload = actions.querySelector('.lg-reload');
        if (gear && reload && gear.nextSibling !== reload.parentNode) actions.insertBefore(reload.parentNode, gear.nextSibling);
        if (theme && !head.classList.contains('lg-bar')) {
            var bar = doc.createElement('div'), markers = head.querySelector('.head__markers'), clock = head.querySelector('.head__time');
            bar.className = 'lg-bar';
            head.insertBefore(bar, actions);
            bar.appendChild(actions);
            if (markers) bar.appendChild(markers);
            if (clock) bar.appendChild(clock);
        }
    }
    function clockMode() {
        clearInterval(secondsTimer);
        var clock = doc.querySelector('.head .head__time-now');
        if (!clock) return;
        var show = enabled('glass_seconds');
        clock.classList.toggle('lg-clock', show);
        if (!show) { clock.removeAttribute('data-time'); return; }
        function tick() {
            var offset = parseInt(String(L.Storage.get('time_offset','n0')).replace('n',''),10) || 0;
            var date = new Date(Date.now() + offset*3600000);
            clock.setAttribute('data-time',[date.getHours(),date.getMinutes(),date.getSeconds()].map(function (v) { return ('0'+v).slice(-2); }).join(':'));
        }
        tick();
        secondsTimer = setInterval(tick,1000);
    }
    var skin = false, watching = false, cacheBadge, cacheSession = null;
    function renderCache() {
        if (!watching || !cacheSession) return;
        var host = doc.querySelector('.player:not(.iptv) .player-info__values');
        if (!host) return;
        cacheBadge = host.querySelector('.lg-cache') || add(host,'lg-cache');
        var label = cacheSession.label || 'Кэш —';
        if (cacheBadge.textContent !== label) cacheBadge.textContent = label;
    }
    function resetCache(hash) {
        if (cacheBadge && cacheBadge.parentNode) cacheBadge.parentNode.removeChild(cacheBadge);
        cacheBadge = null;
        cacheSession = hash ? {hash:hash, updated:0, request:0} : null;
    }
    function cacheStats(event) {
        var c = event && event.cache;
        if (!c || !cacheSession) return;
        var hash = c.Hash || c.hash;
        if (hash && String(hash).toLowerCase() !== String(cacheSession.hash).toLowerCase()) return;
        // TorrServer reports occupied bytes and capacity independently of the read position.
        var filled = c.Filled === undefined ? c.filled : c.Filled;
        var capacity = c.Capacity === undefined ? c.capacity : c.Capacity;
        if (typeof filled !== 'number' || !isFinite(filled) || filled < 0 ||
            typeof capacity !== 'number' || !isFinite(capacity) || capacity <= 0) return;
        var percent = filled >= capacity ? 100 : Math.min(99, Math.round(100 * filled / capacity));
        var total = Math.max(1, Math.round(capacity / 1048576));
        var used = filled >= capacity ? total : Math.min(total - 1, Math.floor(filled / 1048576));
        cacheSession.label = 'Кэш ' + used + '/' + total + ' МБ (' + percent + '%)';
        cacheSession.updated = Date.now();
        renderCache();
    }
    function panelVisible(show) {
        watching = !!show;
        if (!watching || !cacheSession) return;
        renderCache();
        // Refresh an old reading on reveal without polling while the panel is hidden.
        var session = cacheSession, server = L.Torserver, now = Date.now();
        if (!session.hash || !server || !server.cache || now - Math.max(session.updated,session.request) < 4000) return;
        session.request = now;
        server.cache(session.hash,function (cache) {
            if (session === cacheSession && session.request === now && session.updated < now) cacheStats({cache:cache});
        },function () {});
    }
    // Only explicit choices in the built-in player menu become preferences.
    // Electron may list Matroska SubRip tracks without delivering TextTrack cues.
    // Read only indexed UTF-8 blocks from the current TorrServer stream.
    var mkvChoice = function () {};
    function bindMkv() {
        if (!(win.electronAPI || /Electron|Windows NT/i.test(win.navigator.userAgent)) || !win.TextDecoder || !win.fetch || !win.AbortController ||
            !L.PlayerVideo || !L.PlayerVideo.listener || !L.Player || !L.Player.listener) return;
        var state, badge, source, choice, timerId, decoder = new win.TextDecoder('utf-8');
        function number(b, p, n) {
            var v = 0;
            while (n--) v = v * 256 + b[p++];
            return v;
        }
        function width(byte) {
            for (var n = 1, bit = 128; bit; bit >>= 1, n++) if (byte & bit) return n;
            throw Error('Invalid EBML');
        }
        function value(b, p, n) { return number(b,p,n) - Math.pow(128,n); }
        function children(b, parent, id) {
            var found = [], p = parent ? parent[0] : 0, end = Math.min(parent ? parent[1] : b.length,b.length);
            while (p < end) {
                var n = width(b[p]), tag = number(b,p,n);
                p += n;
                if (p >= end) break;
                n = width(b[p]);
                var size = value(b,p,n);
                p += n;
                if (!(size >= 0)) break;
                if (tag === id) found.push([p,p+size]);
                p += size;
            }
            return found;
        }
        function field(b, parent, id) {
            if (!parent) return -1;
            var a = children(b,parent,id)[0];
            return a && a[1] <= b.length ? number(b,a[0],a[1]-a[0]) : -1;
        }
        function read(s, offset, length) {
            var abort = new win.AbortController(), timer = setTimeout(function () { abort.abort(); },6000);
            s.abort = abort;
            return win.fetch(s.url+'&glass_subs=1',{cache:'no-store',headers:{Range:'bytes='+offset+'-'+(offset+length-1)},signal:abort.signal})
                .then(function (r) {
                    if (r.status !== 206 || Number(r.headers.get('content-length')) > length) {
                        abort.abort();
                        throw Error('Range unavailable');
                    }
                    return r.arrayBuffer();
                }).then(function (data) {
                    clearTimeout(timer);
                    if (s !== state) throw Error('Ended');
                    return new Uint8Array(data);
                });
        }
        function index(s, slot) {
            return read(s,0,65536).then(function (b) {
                var seg = children(b,null,0x18538067)[0], seek = children(b,seg,0x114d9b74)[0];
                var tracks = children(b,seg,0x1654ae6b)[0], pos = -1;
                if (!seek || !tracks) return;
                var entry = children(b,tracks,0xae).filter(function (a) { return field(b,a,0x83) === 17; })[slot];
                if (!entry) return;
                var codec = children(b,entry,0x86)[0];
                if (!codec || decoder.decode(b.subarray(codec[0],codec[1])) !== 'S_TEXT/UTF8') return;
                s.id = field(b,entry,0xd7);
                var scale = field(b,children(b,seg,0x1549a966)[0],0x2ad7b1);
                if (scale > 0) s.scale = scale / 1000000;
                children(b,seek,0x4dbb).forEach(function (a) {
                    if (field(b,a,0x53ab) === 0x1c53bb6b) pos = field(b,a,0x53ac);
                });
                if (pos < 0) return;
                return read(s,seg[0]+pos,524288).then(function (c) {
                    var cues = children(c,null,0x1c53bb6b)[0];
                    if (!cues) return;
                    children(c,cues,0xbb).forEach(function (a) {
                        var time = field(c,a,0xb3);
                        children(c,a,0xb7).forEach(function (r) {
                            if (field(c,r,0xf7) !== s.id) return;
                            var cluster = field(c,r,0xf1), rel = field(c,r,0xf0);
                            if (time >= 0 && cluster >= 0 && rel >= 0)
                                s.rows.push({time:time*s.scale,offset:seg[0]+cluster+rel});
                        });
                    });
                });
            });
        }
        function load(s, row) {
            // CueRelativePosition skips the cluster header (4-byte ID + 1..8 size bytes).
            s.busy = true;
            row.attempts = (row.attempts || 0) + 1;
            row.retry = Date.now()+1800;
            read(s,row.offset,4096).then(function (b) {
                for (var p=5;p<=12;p++) {
                    if (b[p] !== 0xa0) continue;
                    var n = width(b[p+1]), start = p+1+n, group = [start,start+value(b,p+1,n)];
                    if (group[1] > b.length) continue;
                    var block = children(b,group,0xa1)[0], duration = field(b,group,0x9b);
                    if (!block || block[1] > group[1] || duration <= 0) continue;
                    n = width(b[block[0]]);
                    if (value(b,block[0],n) !== s.id) continue;
                    row.text = decoder.decode(b.subarray(block[0]+n+3,block[1])).replace(/<[^>]*>|\{\\[^}]*\}/g,'').trim();
                    row.end = row.time + duration*s.scale;
                    break;
                }
            }).then(function () { s.busy = false; },function () { s.busy = false; });
        }
        function reset() {
            if (badge) { badge.remove(); badge = null; }
            if (!state) return;
            if (state.abort) state.abort.abort();
            if (state.node) state.node.remove();
            state = null;
        }
        function tick(e) {
            var video = doc.querySelector('.player:not(.iptv) video') || L.PlayerVideo.video();
            var url = video && (video.currentSrc || video.src), data = source || (L.Player.playdata && L.Player.playdata());
            if (!video) return reset();
            if ((!url || !/\/stream\//i.test(url)) && data && data.torrent_hash) url = data.url;
            var slot = -1, tracks = video.textTracks || [];
            for (var i=0;i<tracks.length;i++) if (tracks[i].mode === 'showing' || tracks[i].selected) { slot=i; break; }
            if (choice) slot = choice.slot;
            if (slot < 0) return reset();
            if ((!url || !/\/stream\/[^?]*\?/i.test(url)) && choice && data && L.Torserver && L.Torserver.url) {
                var file = /[?&]index=(\d+)/.exec(String(data.url || ''));
                var id = file ? Number(file[1]) : data.id;
                if (typeof id === 'number' && id >= 0 && data.torrent_hash)
                    url = L.Torserver.url()+'/stream/video.mkv?link='+encodeURIComponent(data.torrent_hash)+'&index='+id+'&play';
            }
            if (!url || !/\/stream\/[^?]*\?/i.test(url)) return reset();
            if (!choice && video.customSubs && video.customSubs.length) return reset();
            var track = choice ? choice.track : tracks[slot];
            if (!state || state.url !== url || state.track !== track) {
                reset();
                var current = state = {url:url,track:track,rows:[],scale:1,status:'…'};
                index(current,slot).then(function () {
                    current.status = current.rows.length ? 'MKV · '+current.rows.length : 'нет индекса';
                },function () { current.status = 'нет доступа'; });
            }
            if (!badge || !badge.parentNode) {
                var info = doc.querySelector('.player:not(.iptv) .player-info__values');
                if (info) badge = add(info,'lg-sub-info');
            }
            var label = 'CC '+(slot+1)+' · '+state.status;
            if (badge && badge.textContent !== label) badge.textContent = label;
            var s = state, now = (e.current - (Number(L.Storage.get('player_subs_shift_time','0')) || 0))*1000;
            var text = '', next;
            for (i=0;i<s.rows.length;i++) {
                var row = s.rows[i];
                if (row.time > now+9000) break;
                if (row.time <= now && now < row.end && row.text) text = row.text;
                if (!row.end && (!row.attempts || (row.attempts < 2 && Date.now() > row.retry && now >= row.time)) &&
                    row.time >= now-8000 && (!next || row.time <= now)) next = row;
            }
            if (next && !s.busy) load(s,next);
            var nativeText = doc.querySelector('.player .player-video__subtitles-text:not(.lg-mkv-sub)');
            if (nativeText && nativeText.textContent.trim() && nativeText.offsetHeight) text = '';
            var active = s.track.activeCues;
            if (active && active.length && active[0].text) {
                text = String(active[0].text).replace(/<[^>]*>/g,'');
                if (s.track === tracks[slot] && s.track.mode === 'showing' && s.track.selected) s.track.mode = 'hidden';
                s.status = 'TextTrack';
            }
            if (!s.node && text) {
                var box = doc.querySelector('.player:not(.iptv) .player-video__subtitles');
                if (!box) return;
                box.classList.remove('hide');
                s.node = doc.createElement('span');
                s.node.className = 'player-video__subtitles-text lg-mkv-sub';
                s.node.style.whiteSpace = 'pre-line';
                s.node.style.pointerEvents = 'none';
                box.appendChild(s.node);
            }
            if (s.node && s.node.textContent !== text) {
                s.node.textContent = text;
                if (text) s.node.parentNode.classList.remove('hide');
            }
        }
        L.PlayerVideo.listener.follow('timeupdate',tick);
        function stop() {
            clearInterval(timerId);
            source = choice = null;
            reset();
        }
        mkvChoice = function (track, slot) {
            clearInterval(timerId);
            reset();
            choice = null;
            if (!source || !track || slot < 0 || track.url && !track.language) return;
            choice = {track:track,slot:slot};
            timerId = setInterval(function () {
                var video = doc.querySelector('.player:not(.iptv) video');
                if (video && !video.seeking && video.currentTime) tick({current:video.currentTime});
            },300);
        };
        L.Player.listener.follow('start',function (data) {
            stop();
            if (data && data.torrent_hash && !data.iptv) source = data;
        });
        L.Player.listener.follow('destroy',stop);
        if (L.PlayerPanel && L.PlayerPanel.listener) L.PlayerPanel.listener.follow('subsview',function (e) {
            if (!e.status) mkvChoice(null,-1);
        });
    }

    function bindTracks() {
        if (!L.Player || !L.Player.listener || !L.PlayerVideo || !L.PlayerVideo.listener ||
            !L.PlayerPanel || !L.Select || !L.Select.listener || !L.Lang) return;
        var key = 'glass_torrent_tracks', session;
        function history() {
            var rows = L.Storage.get(key, []);
            return Array.isArray(rows) ? rows : [];
        }
        function clean(value) {
            return String(value || '').trim().toLowerCase().replace(/\s+/g,' ').slice(0,120);
        }
        function signature(row) {
            return [clean(row.language),clean(row.label || row.name)].join('|');
        }
        // TorrServer can replace a native track with "RUS · Title" and lang instead of language.
        function subtitleId(id) {
            var parts = id.split('|'), language = parts.shift(), title = parts.join('|');
            var prefix = title.match(/^([a-z]{2,3}) · /);
            if (prefix && (!language || language === prefix[1])) {
                language = prefix[1];
                title = title.slice(prefix[0].length);
            }
            return language + '|' + title;
        }
        function available(rows) {
            return Array.prototype.filter.call(rows || [],function (row) { return row && row.index !== -1; });
        }
        function remember(state, kind, picked, rows) {
            if (state !== session || !enabled('glass_tracks',true) || !picked) return;
            var list = available(rows), index = list.indexOf(picked);
            if (kind === 'subs' && picked.index === -1) state.saved.subs = {off:true};
            else if (index >= 0) state.saved[kind] = {
                id:signature(picked), index:index, layout:list.map(signature).join('\n').slice(0,2048)
            };
            else return;
            state.manual[kind] = rows;
            clearTimeout(state[kind]);
            var entries = history().filter(function (row) { return row && row.hash !== state.saved.hash; });
            entries.unshift(state.saved);
            L.Storage.set(key,entries.slice(0,50));
        }
        L.Select.listener.follow('preshow',function (e) {
            var state = session, menu = e.active;
            if (!menu || !menu.items || typeof menu.onSelect !== 'function') return;
            var kind = menu.title === L.Lang.translate('player_tracks') ? 'audio' :
                menu.title === L.Lang.translate('player_subs') ? 'subs' : '';
            // The subtitle appearance menu has the same translated title but no Off row.
            if (kind === 'subs' && (!menu.items[0] || menu.items[0].index !== -1)) return;
            // HTML TextTrack has no index. Lampa hides the subtitle layer unless index > -1.
            if (kind === 'subs') available(menu.items).forEach(function (row, index) {
                if (row.index == null) try { row.index = index; } catch (ignore) {}
            });
            if (!kind || (!state && kind !== 'subs')) return;
            var original = menu.onSelect;
            menu.onSelect = function (picked) {
                if (kind === 'subs') mkvChoice(picked,available(menu.items).indexOf(picked));
                try { if (state) remember(state,kind,picked,menu.items); } catch (ignore) {}
                return original.apply(this,arguments);
            };
        });
        function restore(kind, rows) {
            var state = session, pref = state && state.saved[kind];
            if (!pref || !rows || !rows.length || !enabled('glass_tracks',true)) return;
            // A late TorrServer list can replace the tracks after a manual selection.
            if (state.manual[kind] && (kind !== 'subs' || state.manual[kind] === rows)) return;
            clearTimeout(state[kind]);
            state[kind] = setTimeout(function () {
                if (state !== session || !enabled('glass_tracks',true)) return;
                var list = available(rows), pick;
                if (!pref.off) {
                    var matches = list.filter(function (row) { return signature(row) === pref.id; });
                    if (!matches.length && kind === 'subs' && pref.id && pref.id !== '|') {
                        var id = subtitleId(pref.id);
                        matches = list.filter(function (row) { return subtitleId(signature(row)) === id; });
                    }
                    if (matches.length === 1 && pref.id !== '|') pick = matches[0];
                    else if (list.map(signature).join('\n') === pref.layout) pick = list[pref.index];
                    if (!pick || pick.onSelect) return;
                    if (pick === state.applied[kind] && (kind !== 'subs' || (pick.selected && pick.mode !== 'disabled'))) return;
                }
                try {
                    state.applied[kind] = pick;
                    if (kind === 'audio') {
                        if (pick.enabled || pick.selected) return;
                        list.forEach(function (row) {
                            if (row !== pick) { row.enabled = false; row.selected = false; }
                        });
                        pick.enabled = true;
                        pick.selected = true;
                    } else {
                        list.forEach(function (row) {
                            if (row !== pick) { row.mode = 'disabled'; row.selected = false; }
                        });
                        if (pick) { pick.mode = 'showing'; pick.selected = true; }
                        if (rows[0].index === -1) rows[0].selected = !pick;
                        mkvChoice(pick,list.indexOf(pick));
                        L.PlayerPanel.listener.send('subsview',{status:!!pick});
                    }
                } catch (ignore) { /* A native backend can expose read-only tracks. */ }
            },100);
        }
        L.Player.listener.follow('start',function (data) {
            session = null;
            var hash = clean(data && data.torrent_hash);
            if (!hash || data.iptv || !enabled('glass_tracks',true)) return;
            var saved = history().filter(function (row) { return row && row.hash === hash; })[0];
            session = {saved:saved || {hash:hash},manual:{},applied:{}};
        });
        L.Player.listener.follow('destroy',function () { session = null; });
        // The panel also receives the combined list for TorrServer external audio.
        function panelList(method,kind) {
            var native = L.PlayerPanel[method];
            if (typeof native !== 'function') return;
            L.PlayerPanel[method] = function (list) {
                var result = native.apply(this,arguments);
                restore(kind,list);
                return result;
            };
        }
        panelList('setTracks','audio');
        panelList('setSubs','subs');
        L.PlayerVideo.listener.follow('subs',function (e) { restore('subs',e.subs); });
        L.PlayerVideo.listener.follow('webos_subs',function (e) { restore('subs',e.subs); });
        L.PlayerVideo.listener.follow('webos_tracks',function (e) { restore('audio',e.tracks); });
    }
    function bindPlayer() {
        function listen(source, event, fn) {
            if (source && source.listener && source.listener.follow) source.listener.follow(event,fn);
        }
        listen(L.Player,'start',function (data) {
            resetCache(data && !data.iptv && data.torrent_hash);
            if (watching) panelVisible(true);
        });
        listen(L.PlayerPanel,'visible',function (e) { if (watching !== !!e.status) panelVisible(e.status); });
        listen(L.PlayerInfo,'stat',cacheStats);
        listen(L.Player,'destroy',function () { watching = false; resetCache(null); });
    }
    function flags() {
        if (!theme) return;
        doc.body.classList.toggle('lg-no-episodes',!enabled('glass_episodes',true));
        doc.body.classList.toggle('lg-large-titles',enabled('glass_large_titles'));
        doc.body.classList.toggle('lg-blur',enabled('glass_blur',true));
        var next = enabled('glass_player');
        if (next !== skin) {
            skin = next;
            doc.body.classList.toggle('lg-player', skin);
        }
        doc.body.classList.toggle('lg-hide-profile', !enabled('glass_profile'));
        doc.body.classList.toggle('lg-mono', L.Storage.get('glass_colors','color') === 'mono');
    }
    function settings() {
        var api = L.SettingsApi, section = 'lampa_glass';
        if (!api || !api.addComponent || !api.addParam) return;
        api.addComponent({component:section,name:'Lampa Glass',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="15" rx="4"/><path d="M8 22h8M6 9h6M6 13h3"/></svg>'});
        function option(key, name, values, initial, change, hint) {
            api.addParam({component:section,param:{name:key,type:values?'select':'trigger',values:values,default:initial},
                field:{name:name,description:hint || ''},onChange:change});
        }
        function restart() { win.setTimeout(function () { win.location.reload(); },150); }
        option('glass_theme','Включить тему Lampa Glass',null,true,restart,'Выключите, чтобы вернуть стандартное оформление. После изменения Lampa перезапустится.');
        option('glass_scale','Масштаб интерфейса',scales,'auto',updateScale,'Меняет размер карточек, меню и текста. 100% соответствует автоматическому масштабу.');
        option('glass_reload','Кнопка перезагрузки Lampa',null,true,restart,'Добавляет в верхнюю панель круглую стрелку для перезапуска приложения. Изменение перезапустит Lampa.');
        option('glass_profile','Значок профиля CUB',null,false,flags,'Показывает кнопку входа в профиль CUB на верхней панели.');
        option('glass_seconds','Секунды на часах',null,false,clockMode,'Добавляет секунды к текущему времени на верхней панели.');

        option(quality,'Качество постеров и фона',{low:'Низкое',medium:'Среднее',high:'Высокое',original:'Оригинал'},'medium',changeQuality,'Ниже качество — меньше нагрузка на устройство. При смене качества Glass очистит кэш изображений и перезапустит Lampa.');
        api.addParam({component:section,param:{name:'glass_clear_art',type:'button'},field:{name:'Очистить кэш постеров и фонов',description:'Удаляет сохранённые изображения Glass и перезапускает Lampa. При просмотре каталога изображения загрузятся заново. Лимит кэша — '+limitMB+' МБ.'},onChange:clearArt});
        option('glass_blur','Размывать фон на главной',null,true,flags,'Смягчает изображение выбранного фильма за рядами карточек, чтобы текст было легче читать.');
        option('glass_logos','Логотипы вместо названий',null,true,configureLogos,'Показывает на карточке название в стиле постера. Если логотипа нет или опция выключена, остаётся обычный текст.');
        option('glass_large_titles','Крупные названия на главной',null,false,flags,'Увеличивает текст названий на карточках примерно на 30%. Размер логотипов не меняется.');
        option('glass_rating','Источник рейтинга',{tmdb:'TMDB',kp:'Кинопоиск',cub:'CUB'},'tmdb',updateScores,'Выберите, чью оценку показывать на карточках. Если её нет, Glass покажет доступную оценку с названием источника.');
        option('glass_colors','Цвет рейтинга',{color:'По оценке',mono:'Одноцветный'},'color',flags,'Выделяет оценки разными цветами в зависимости от рейтинга или показывает их одним цветом.');
        option('glass_episodes','Серии на карточке сериала',null,true,flags,'При выборе сериала в ряду «Продолжить просмотр» показывает ближайшие серии и прогресс просмотра.');

        option('glass_actions','Кнопки просмотра в карточке фильма',null,true,restart,'Выносит доступные варианты просмотра и трейлер на отдельные кнопки. После изменения Lampa перезапустится.');
        option('glass_simple_details','Упрощённая карточка фильма',null,false,null,'При открытии фильма или сериала из TMDB или CUB пропускает загрузку реакций, комментариев, настроений и дополнительных данных CUB.');
        option('glass_player','Панель плеера в стиле tvOS',null,false,flags,'Делает панель управления встроенного плеера компактнее и меняет значки кнопок.');
        option('glass_tracks','Запоминать озвучку и субтитры',null,true,null,'Встроенный плеер запоминает выбранные дорожки и отключение субтитров для следующих серий и повторного просмотра той же раздачи.');

        option('glass_timing','Диагностика открытия карточки',null,false,null,'Нужна только для отладки интерфейса. При открытии карточки на 15 секунд показывает время загрузки данных и отрисовки в миллисекундах.');
    }
    if (theme) {
        resizeGlass();
        flags();
        win.addEventListener('resize',resizeGlass);
    }
    function ready() {
        if (started) return;
        started = true;
        if (enabled('glass_reload', true) && L.Head && L.Head.addIcon && !doc.querySelector('.lg-reload')) {
            L.Head.addIcon('<svg class="lg-reload" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5v6h-6M20 11a8 8 0 1 0-2 6"/></svg>', function () { win.location.reload(); });
            var icon = doc.querySelector('.lg-reload');
            if (icon) icon.parentNode.setAttribute('title', 'Перезагрузить Lampa');
        }
        header();
        settings();
        bindDetails();
        bindTracks();
        bindMkv();
        if (!theme) return;
        bindCards();
        var active = L.Activity && L.Activity.active && L.Activity.active();
        if (active) doc.body.classList.toggle('lg-home', active.component === 'main');
        initialScene();
        bindPlayer();
        if (doc.querySelector('.player:not(.iptv) .player-panel.panel--visible')) panelVisible(true);
        clockMode();
        updateScale();
    }
    if (win.appready) ready();
    else L.Listener.follow('app', function (e) { if (e.type === 'ready') ready(); });
})(window.Lampa, window, document);
