/* Lampa Glass 0.2.0 | thenem1roff | standalone, ES5 */
(function (L, win, doc) {
    'use strict';
    if (!L || !L.Listener || win.lampaGlassLoaded) return;
    win.lampaGlassLoaded = true;
    var quality = 'glass_art_size', size = L.Storage.get(quality, 'w780') === 'w300' ? 'w300' : 'w780';
    var genres = {28:'Боевик',12:'Приключения',16:'Мультфильм',35:'Комедия',80:'Криминал',99:'Документальный',18:'Драма',10751:'Семейный',14:'Фэнтези',36:'История',27:'Ужасы',10402:'Музыка',9648:'Детектив',10749:'Мелодрама',878:'Фантастика',10770:'Телефильм',53:'Триллер',10752:'Военный',37:'Вестерн',10759:'Приключения',10762:'Детский',10763:'Новости',10764:'Реалити',10765:'Фантастика',10766:'Мелодрама',10767:'Ток-шоу',10768:'Военный'};
    var style = doc.createElement('style');
    style.textContent = [
        'body.lg-theme,body.lg-theme .background{background:radial-gradient(ellipse at 2% 5%,#1d4764 0%,transparent 50%),radial-gradient(ellipse at 93% 25%,#382d61 0%,transparent 55%),linear-gradient(148deg,#10172a,#080e1b 65%,#102637) #090e1e!important}',
        '.lg-theme .background canvas{display:none!important}',
        '.lg-theme .head__actions,.lg-theme .items-line__more,.lg-theme .full-start__button,.lg-theme .player-panel__body{background:rgba(26,33,53,.86);box-shadow:inset 0 1px 1px #ffffff42,inset 0 0 0 1px #ffffff19,0 .3em 1em #02081938;border-radius:4em}',
        '.lg-theme .head__actions{padding:0 .55em}.lg-theme .head__action{border-radius:50%}',
        '.lg-theme .items-line__more.focus,.lg-theme .full-start__button.focus,.lg-theme .head__action.focus{background:#fff;color:#101525}',
        '.lg-theme .player-panel__body{margin:0 1.4em 1em;border-radius:1.75em;background:rgba(12,17,28,.8)}',
        '.lg-theme .player-panel__position,.lg-theme .player-panel__position>div{background:white;border-radius:1em}',
        '.lg-theme .player-panel__timeline,.lg-theme .player-panel__peding{border-radius:1em}',
        '@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.lg-theme .head__actions,.lg-theme .player-panel__body{background:rgba(32,38,56,.56);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}}',
        '.lg-theme .items-line.lg-row{padding-bottom:1.55em}',
        '.lg-theme .lg-bar{display:flex;align-items:center;margin-left:auto;border-radius:4em;padding:.22em .55em;background:rgba(22,31,52,.93);box-shadow:inset 0 1px 1px rgba(255,255,255,.22),inset 0 0 0 1px rgba(255,255,255,.1),0 .35em 1.2em rgba(0,0,0,.2)}',
        '.lg-theme .lg-bar .head__actions{padding:0;box-shadow:none;background:none;backdrop-filter:none;-webkit-backdrop-filter:none}',
        '.lg-theme .head__title{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.lg-theme .lg-bar .head__action{margin-left:.32em;transition:background .15s,transform .15s}',
        '.lg-theme .lg-bar .head__markers{margin:0 .7em}.lg-theme .lg-bar .head__time{align-items:center;margin:0 .65em 0 0;padding-left:.9em;border-left:1px solid rgba(255,255,255,.19);font-variant-numeric:tabular-nums}',
        '.lg-theme .head__time-now{font-size:1.65em}.lg-theme .head__time-week{opacity:.72}.lg-theme .head__time-date,.lg-theme .head__time-week{font-size:.77em;line-height:1.12}',
        '.lg-theme.lg-hide-profile .head .open--profile{display:none!important}.lg-clock[data-time]:after{content:attr(data-time);font-size:1.65em}.lg-theme .head__time-now.lg-clock{font-size:1em;margin-right:.82em;line-height:1.5}.lg-clock[data-time]{color:transparent;position:relative;width:7.3em}.lg-clock[data-time]:after{color:white;position:absolute;top:0;left:0;line-height:1}',
        '@media(max-width:767px){.lg-theme .lg-bar{padding:.1em}.lg-theme .lg-bar .head__action{margin-left:0}.lg-theme .lg-bar .head__markers{margin:0 .25em}}',
        '.lg-theme .wrap__left>.scroll,.lg-theme .settings__content,.lg-theme .selectbox__content,.lg-theme .modal__content,.lg-theme .settings-input__content{background:rgba(18,26,45,.97);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 .8em 3em rgba(0,0,0,.32);border-radius:1.5em}',
        '.lg-theme .wrap__left>.scroll{border-radius:0 1.5em 1.5em 0}.lg-theme .settings__content,.lg-theme .selectbox__content{border-radius:1.5em 0 0 1.5em}',
        '.lg-theme .menu__item,.lg-theme .settings-folder,.lg-theme .settings-param,.lg-theme .selectbox-item,.lg-theme .torrent-item,.lg-theme .search__input,.lg-theme .simple-keyboard .hg-button{border-radius:1em;transition:background-color .15s,color .15s}',
        '.lg-theme .menu__item{margin-right:.45em}.lg-theme .settings-folder,.lg-theme .settings-param,.lg-theme .selectbox-item{margin:.23em .75em;padding:1.05em 1.25em;background:rgba(255,255,255,.055)}',
        '.lg-theme .settings-param__descr{opacity:.76;margin-top:.65em}.lg-theme .settings-param__value{color:#a7d7ff}',
        '.lg-theme .full-start-new__right{min-width:0}.lg-theme .full-start-new__poster,.lg-theme .full-start-new__img{border-radius:1.25em}.lg-theme .full-start-new__poster{box-shadow:0 .8em 2em rgba(0,0,0,.36)}',
        '.lg-theme .full-start-new__buttons .full-start__button{border-radius:3em;transition:background .16s,transform .16s;box-shadow:inset 0 1px 1px rgba(255,255,255,.27),inset 0 0 0 1px rgba(255,255,255,.14),0 .25em .6em rgba(0,0,0,.2)}',
        '.lg-theme .full-start-new__buttons .full-start__button:not(.focus):not(.hover),.lg-theme .full-start__rate,.lg-theme .full-start__pg,.lg-theme .full-start__status{background:rgba(41,52,79,.78);border-radius:2em}',
        '@media(min-width:791px){.lg-theme .full-start-new__title{font-size:3.2em;line-height:1.12;letter-spacing:-.025em}.lg-theme .full-start-new__tagline{font-size:1.42em;opacity:.82}.lg-theme .full-start-new__buttons{flex-wrap:wrap;row-gap:.55em}}',
        '.lg-theme .lg-bar .head__action.focus,.lg-theme .full-start-new__buttons .full-start__button.focus{transform:scale(1.055)}',
        '.lg-theme .settings-folder.focus,.lg-theme .settings-param.focus,.lg-theme .selectbox-item.focus,.lg-theme .menu__item.focus,.lg-theme .full-start__button.focus,.lg-theme .full-start__button.hover,.lg-theme .torrent-item.focus,.lg-theme .simple-keyboard .hg-button.focus{background:#f4f8ff;color:#10182b;box-shadow:0 .3em 1em rgba(0,0,0,.24)}',
        '.lg-theme .settings-param.focus .settings-param__value{color:#275286}.lg-theme .lg-score.low{color:#ffcb60}.lg-theme .lg-score.poor{color:#ff8885}.lg-theme.lg-mono .lg-score{color:#fff}',
        '@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.lg-theme:not(.light--version) .lg-bar,.lg-theme:not(.light--version) .settings__content,.lg-theme:not(.light--version) .selectbox__content{background:rgba(19,27,48,.84);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}}',
        '.lg-theme .card.lg-wide{width:21em!important;flex-shrink:0;outline:none!important;transition:transform .19s cubic-bezier(.2,.8,.2,1)}',
        '@media(max-width:790px){.lg-theme .card.lg-wide{width:42vw!important}.lg-theme .head__actions{padding:0;background:none;box-shadow:none}}',
        '@media(max-width:500px){.lg-theme .card.lg-wide{width:69vw!important}}',
        '.lg-theme .card.lg-wide .card__view{border-radius:1.35em!important;position:relative;overflow:hidden;padding-bottom:56.25%!important;height:0;margin:0!important;background:#1a2539;box-shadow:0 .25em .6em rgba(0,0,0,.24)}',
        '.lg-theme .card.lg-wide .card__img{object-fit:cover;border-radius:0!important;width:100%;height:100%}',
        '.lg-theme .card.lg-wide .card__view:after,.lg-theme .card.lg-wide:after,.lg-theme .card.lg-wide .card__type,.lg-theme .card.lg-wide .card__vote,.lg-theme .card.lg-wide .card__age,.lg-theme .card.lg-wide .card__title,.lg-theme .card.lg-wide .card__quality{display:none!important}',
        '.lg-theme .card.lg-wide.focus,.lg-theme .card.lg-wide.hover{z-index:5;transform:scale(1.075)!important}',
        '.lg-theme .lg-wide.focus .card__view,.lg-theme .lg-wide.hover .card__view{box-shadow:0 .75em 1.5em #0009}',
        '.lg-art{position:absolute;inset:0;top:0;left:0;right:0;bottom:0;z-index:1;pointer-events:none;color:white;background:linear-gradient(0deg,rgba(0,0,0,.92),rgba(0,0,0,.38) 34%,transparent 65%)}',
        '.lg-label,.lg-score{position:absolute;top:.72em;left:.85em;background:rgba(9,12,18,.72);padding:.32em .85em;border-radius:2em;font-size:.73em;line-height:1.12;font-weight:700;box-shadow:inset 0 0 0 1px #ffffff26}',
        '.lg-score{left:auto;right:.85em;padding:.32em .65em;color:#a1e35b}.lg-score.low{color:#ffd86b}',
        '.lg-info{position:absolute;left:5%;right:5%;bottom:8%;text-shadow:0 1px 4px #000}',
        '.lg-name{font-weight:700;font-size:1.02em;line-height:1.13;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-height:2.26em}',
        '.lg-meta{font-size:.75em;margin-top:.32em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.lg-info img.lg-logo{display:block;width:auto;height:auto;max-width:79%;max-height:3.3em;filter:drop-shadow(0 1px 3px #0008)}',
        '.lg-theme .lg-wide .card-watched,.lg-theme .lg-wide .time-line{z-index:3}',
        '@media(prefers-reduced-motion:reduce){.lg-theme .card.lg-wide{transition:none}}'
    ].join('\n');
    doc.head.appendChild(style);
    doc.body.classList.add('lg-theme');
    // Skip Lampa's stock card-focus background lookup without changing saved preferences.
    if (L.Utils && typeof L.Utils.cardImgBackground === 'function') {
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
        return L.TMDB.image('t/p/' + width + path);
    }
    // Only request logos for visible cards, with bounded concurrency and shared results.
    var cache = {}, order = [], pending = {}, queue = [], running = 0;
    function pump() {
        if (running >= 2 || !queue.length) return;
        var key = queue.shift(), nodes = pending[key], xhr = new XMLHttpRequest();
        if (!nodes.some(function (n) { return doc.body.contains(n); })) {
            delete pending[key];
            return pump();
        }
        running++;
        function finish(path) {
            if (!pending[key]) return;
            running--;
            delete pending[key];
            cache[key] = path;
            order.push(key);
            if (order.length > 200) delete cache[order.shift()];
            if (path) nodes.forEach(function (n) { showLogo(n, path); });
            pump();
        }
        try {
            xhr.open('GET', L.TMDB.api(key + '/images?include_image_language=ru,en&api_key=' + encodeURIComponent(L.TMDB.key())));
            xhr.timeout = 5500;
            xhr.onload = function () {
                var logos = [];
                try { logos = JSON.parse(xhr.responseText).logos || []; } catch (ignore) {}
                if (!Array.isArray(logos)) logos = [];
                var first = logos.filter(function (a) { return a && a.iso_639_1 === 'ru'; })[0] || logos[0];
                finish(first && first.file_path);
            };
            xhr.onerror = xhr.onabort = xhr.ontimeout = function () { finish(null); };
            xhr.send();
        } catch (ignore) { finish(null); }
    }
    function showLogo(name, path) {
        if (!doc.body.contains(name) || !/^\/[\w.-]+$/.test(path)) return;
        var logo = new Image();
        logo.className = 'lg-logo';
        logo.alt = name.textContent;
        logo.onload = function () {
            if (name.parentNode) name.parentNode.replaceChild(logo, name);
        };
        logo.src = image(path, 'w300');
    }
    var observer = win.IntersectionObserver && new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting && !entry.intersectionRatio) return;
            var name = entry.target, key = name.lgKey;
            observer.unobserve(name);
            if (!doc.body.contains(name)) return;
            if (key in cache) return showLogo(name, cache[key]);
            if (pending[key]) return pending[key].push(name);
            pending[key] = [name];
            queue.push(key);
            pump();
        });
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
        if (!data || !view || !img || data.person || data.profile_path || !(data.title || data.name) ||
            !(data.backdrop_path || data.poster_path || data.poster) || (data.media_type && !/^(tv|movie)$/.test(data.media_type))) return;
        var tv = data.media_type === 'tv' || (!data.media_type && !!(data.first_air_date || data.original_name || (data.name && !data.release_date)));
        card.classList.add('lg-wide');
        if (data.backdrop_path && L.TMDB && L.TMDB.image) {
            var url = image(data.backdrop_path, size);
            if (typeof item.getPosterPath === 'function') {
                var fallback = item.getPosterPath;
                item.getPosterPath = function () { return item.img_errors ? fallback.call(item) : url; };
                if (img.getAttribute('src')) img.src = url;
            } else {
                card.addEventListener('visible', function () { img.src = url; });
                if (img.getAttribute('src')) img.src = url;
            }
        }
        var art = add(view, 'lg-art');
        add(art, 'lg-label', tv ? 'СЕРИАЛ' : 'ФИЛЬМ');
        score(art, data);
        var info = add(art, 'lg-info'), name = add(info, 'lg-name', data.title || data.name);
        var year = String(data.release_date || data.first_air_date || data.year || '').match(/^\d{4}/);
        var tags = data.genres && data.genres.length ? data.genres : data.genre_ids;
        var labels = Array.isArray(tags) ? tags.map(function (g) { return g && (g.name || genres[g] || (typeof g === 'string' && !/^\d+$/.test(g) ? g : '')); }).filter(Boolean).slice(0, 2) : [];
        add(info, 'lg-meta', [year && year[0], labels.join(', ')].filter(Boolean).join(' · '));
        if (observer && size === 'w780' && L.TMDB && L.TMDB.api && L.TMDB.key && /^\d+$/.test(data.id) && (!data.source || data.source === 'tmdb')) {
            name.lgKey = (tv ? 'tv/' : 'movie/') + data.id;
            observer.observe(name);
        }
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
        if (!e.line || !e.items || !e.body) return;
        var box = e.body.nodeType ? e.body : e.body[0];
        if (!box) return;
        if (e.type === 'destroy') {
            if (observer) {
                var names = box.querySelectorAll('.lg-name');
                for (var n = 0; n < names.length; n++) observer.unobserve(names[n]);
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
    L.Listener.follow('full', function (e) {
        if (e.type !== 'complite' || !e.body || !win.$) return;
        var root = win.$(e.body), bar = root.find('.full-start-new__buttons').first();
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
    style.textContent += '.lg-theme .lg-replaced:not(.button--kinopoisk){display:none!important}';
    var dimension = doc.createElement('style'), secondsTimer, started;
    var ratingSource = L.Storage.get('glass_rating', 'tmdb');
    var scales = {auto:'Авто',s80:'80%',s90:'90%',s100:'100%',s110:'110%',s125:'125%',s140:'140%'};
    doc.head.appendChild(dimension);
    function enabled(key) { return String(L.Storage.get(key, false)) === 'true'; }
    function resizeGlass() {
        var w = win.innerWidth, h = win.innerHeight, mode = L.Storage.get('glass_scale', 'auto');
        var factor = Object.prototype.hasOwnProperty.call(scales, mode) && mode !== 'auto' ? Number(mode.slice(1))/100 : 1;
        var base = Math.max(10.6, Math.min(w/86, h/59));
        var row = Math.max(12, Math.min(base, h * (w >= 2*h ? .0112 : .0148)));
        var px = Math.max(10, base*factor);
        dimension.textContent = 'body.lg-theme{font-size:'+px+'px!important}' +
            '.lg-theme .items-line.lg-row{font-size:'+Math.max(11,row*factor)+'px}' +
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
        if (!head.classList.contains('lg-bar')) {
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
    function flags() {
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
        option('glass_scale','Масштаб интерфейса',scales,'auto',updateScale,'Проценты отсчитываются от автоматического размера.');
        option(quality,'Качество карточек',{w300:'Лёгкое',w780:'Высокое'},'w780',null,'В лёгком режиме вместо логотипов показываются названия. Применяется после перезапуска.');
        option('glass_seconds','Секунды на часах',null,false,clockMode);
        option('glass_profile','Показывать значок профиля CUB',null,false,flags);
        option('glass_colors','Цвет рейтинга',{color:'Цветной',mono:'Монохромный'},'color',flags);
        option('glass_rating','Рейтинг на карточках',{tmdb:'TMDB',kp:'Кинопоиск',cub:'CUB'},'tmdb',updateScores,'Если оценки нет, рядом с запасной оценкой указан её источник.');
    }
    resizeGlass();
    flags();
    win.addEventListener('resize',resizeGlass);
    function ready() {
        if (started) return;
        started = true;
        if (L.Head && L.Head.addIcon && !doc.querySelector('.lg-reload')) {
            L.Head.addIcon('<svg class="lg-reload" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5v6h-6M20 11a8 8 0 1 0-2 6"/></svg>', function () { win.location.reload(); });
            var icon = doc.querySelector('.lg-reload');
            if (icon) icon.parentNode.setAttribute('title', 'Перезагрузить Lampa');
        }
        header();
        clockMode();
        settings();
        updateScale();
    }
    if (win.appready) ready();
    else L.Listener.follow('app', function (e) { if (e.type === 'ready') ready(); });
})(window.Lampa, window, document);
