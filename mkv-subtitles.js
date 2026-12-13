/* Lampa MKV Subtitles 1.0.0 */
(function (L, win, doc) {
    'use strict';
    if (!L || win.lampaMkvSubtitles) return;
    function ready() {
        if (win.lampaMkvSubtitles) return;
        if (!L.Select || !L.Select.listener || !L.Lang) return;
        win.lampaMkvSubtitles = true;
        bindMkv();
    }
    function bindMkv() {
        if (!(win.electronAPI || /Electron|Windows NT/i.test(win.navigator.userAgent)) || !win.TextDecoder || !win.fetch || !win.AbortController ||
            !L.PlayerVideo || !L.PlayerVideo.listener || !L.Player || !L.Player.listener) return;
        var state, source, choice, timerId, probe, decoder = new win.TextDecoder('utf-8');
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
                    if (s !== state && s !== probe) throw Error('Ended');
                    return new Uint8Array(data);
                });
        }
        function trackText(b, entry, tag) {
            var part = children(b,entry,tag)[0];
            if (!part || part[1] > b.length) return '';
            return decoder.decode(b.subarray(part[0],part[1])).replace(/[<>\x00-\x1f]/g,'').trim().slice(0,100);
        }
        function index(s, slot) {
            return read(s,0,65536).then(function (b) {
                var seg = children(b,null,0x18538067)[0], seek = children(b,seg,0x114d9b74)[0];
                var tracks = children(b,seg,0x1654ae6b)[0], pos = -1;
                if (!seek || !tracks) return;
                var byId = {};
                children(b,tracks,0xae).filter(function (a) { return field(b,a,0x83) === 17; }).forEach(function (entry,i) {
                    if (slot !== undefined && slot !== i || trackText(b,entry,0x86) !== 'S_TEXT/UTF8') return;
                    var id = field(b,entry,0xd7);
                    if (id <= 0) return;
                    if (slot !== undefined) byId[id] = s.rows;
                    else {
                        var track = {index:i,language:trackText(b,entry,0x22b59c),label:trackText(b,entry,0x536e) || 'MKV '+(i+1),lgRows:[]};
                        s.list.push(track);
                        byId[id] = track.lgRows;
                    }
                });
                if (!Object.keys(byId).length) return;
                if (slot !== undefined) s.id = Number(Object.keys(byId)[0]);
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
                            var id = field(c,r,0xf7), rows = byId[id];
                            if (!rows) return;
                            var cluster = field(c,r,0xf1), rel = field(c,r,0xf0);
                            if (time >= 0 && cluster >= 0 && rel >= 0)
                                rows.push({time:time*s.scale,offset:seg[0]+cluster+rel,id:id});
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
            if (!state) return;
            if (state.abort) state.abort.abort();
            if (state.node) state.node.remove();
            state = null;
        }
        // Lampa hides its selector when neither Chromium nor /subs returned tracks.
        function missing(video) {
            var button = doc.querySelector('.player:not(.iptv) .player-panel__subs');
            return button && button.classList.contains('hide') && !(video.customSubs && video.customSubs.length);
        }
        function discover(video,url) {
            if (!source || probe || !missing(video) || !/\/stream\/[^?]*\?/i.test(url)) return;
            var job = probe = {url:url,list:[],scale:1};
            job.timer = setTimeout(function () {
                if (job !== probe || !missing(video)) return;
                var native = Array.prototype.filter.call(video.textTracks || [],function (t) {
                    return t.kind === 'subtitles' || t.kind === 'captions';
                });
                if (native.length) return L.PlayerVideo.listener.send('subs',{subs:native});
                index(job).then(function () {
                    if (job !== probe || !missing(video)) return;
                    var list = job.list.filter(function (t) { return t.lgRows.length; });
                    if (list.length) L.PlayerVideo.listener.send('subs',{subs:list});
                }).catch(function () {});
            },2500);
        }
        function tick(e) {
            var video = doc.querySelector('.player:not(.iptv) video') || L.PlayerVideo.video();
            var url = video && (video.currentSrc || video.src), data = source || (L.Player.playdata && L.Player.playdata());
            if (!video) return reset();
            if ((!url || !/\/stream\//i.test(url)) && data && data.torrent_hash) url = data.url;
            var i, slot = choice ? choice.index : -1;
            if (slot < 0) {
                discover(video,url);
                return reset();
            }
            if (!url || !/\/stream\/[^?]*\?/i.test(url)) return reset();
            var track = choice;
            if (!state || state.url !== url || state.track !== track) {
                reset();
                var current = state = {url:url,track:track,rows:[],scale:1,status:'…'};
                if (track.lgRows && probe && probe.url === url) {
                    current.rows = track.lgRows;
                    current.id = current.rows[0].id;
                    current.scale = probe.scale;
                    current.status = 'MKV · '+current.rows.length;
                } else index(current,slot).then(function () {
                    current.status = current.rows.length ? 'MKV · '+current.rows.length : 'нет индекса';
                },function () { current.status = 'нет доступа'; });
            }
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
            if (probe) {
                clearTimeout(probe.timer);
                if (probe.abort) probe.abort.abort();
                probe = null;
            }
            clearInterval(timerId);
            source = choice = null;
            reset();
        }
        function selectTrack(track) {
            clearInterval(timerId);
            reset();
            choice = source && track && track.lgRows ? track : null;
            if (!choice) return;
            timerId = setInterval(function () {
                var video = doc.querySelector('.player:not(.iptv) video');
                if (video && !video.seeking && video.currentTime) tick({current:video.currentTime});
            },300);
        }
        L.Select.listener.follow('preshow',function (e) {
            var menu = e.active;
            if (!menu || menu.title !== L.Lang.translate('player_subs') ||
                !menu.items || !menu.items.some(function (track) { return track.lgRows; })) return;
            var original = menu.onSelect;
            menu.onSelect = function (track) {
                original.apply(this,arguments);
                selectTrack(track);
            };
        });
        L.Player.listener.follow('start',function (data) {
            stop();
            if (data && data.torrent_hash && !data.iptv) source = data;
        });
        L.Player.listener.follow('destroy',stop);
        L.PlayerVideo.listener.follow('subs',function (e) {
            if (choice && e.subs && e.subs.length && e.subs.indexOf(choice) < 0) selectTrack(null);
        });
        if (L.PlayerPanel && L.PlayerPanel.listener) L.PlayerPanel.listener.follow('subsview',function (e) {
            if (!e.status) selectTrack(null);
        });
    }

    if (win.appready) ready();
    else L.Listener.follow('app',function (e) { if (e.type === 'ready') ready(); });
})(window.Lampa, window, document);
