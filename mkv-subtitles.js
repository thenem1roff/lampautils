/* Lampa MKV Subtitles 1.1.0 */
(function (L, win, doc) {
  'use strict';
  if(!L || win.lampaMkvSubtitles)return;
    // BEGIN MKV SUBTITLE FALLBACK
    // Based on Lampa MKV Subtitles 1.0.0. Only use the direct torrent stream
    // when the desktop host has no native subtitle choices.
    function createMkvSubtitleFallback(L, win, doc, enabled) {
      if(!L || win.lampaMkvSubtitles || !win.TextDecoder || !win.fetch || !win.AbortController || !win.URL ||
         !L.PlayerVideo || typeof L.PlayerVideo.video!=='function' || !L.PlayerVideo.listener ||
         !L.Player || !L.Player.listener || !L.Select || !L.Select.listener || !L.Lang || !L.Storage) return null;
      var ua=String(win.navigator && win.navigator.userAgent || '');
      if(!win.electronAPI && !/Electron|Windows NT/i.test(ua))return null;
      if(/SmartTV|Tizen|WebOS|Android|AppleTV|HbbTV|AFT[A-Z]/i.test(ua))return null;
      try{
        if(L.Platform && typeof L.Platform.tv==='function' && L.Platform.tv())return null;
        if(L.Platform && L.Platform.is && ['tizen','webos','orsay','netcast','android','android_tv','ios','tvos','apple_tv'].some(function(p){return L.Platform.is(p);}))return null;
      }catch(e){return null;}
      var decoder=new win.TextDecoder('utf-8'), active=null, source=null, nativeBlockedVideo=null, publishing=false, serial=0;
      var events=L.PlayerVideo.listener;
      if(!events.follow || !events.send || !L.Player.listener.follow || !L.Select.listener.follow)return null;

      function vint(b,p,id){
        if(p<0 || p>=b.length || !b[p])return null;
        var n=1,bit=128;
        while(!(b[p]&bit)){bit>>=1;n++;}
        if(n>(id?4:8) || p+n>b.length)return null;
        var v=id?b[p]:b[p]&(bit-1), unknown=!id && v===bit-1;
        for(var i=1;i<n;i++){v=v*256+b[p+i];unknown=unknown && b[p+i]===255;}
        if(!unknown && (!isFinite(v) || v>9007199254740991))return null;
        return {value:unknown?Infinity:v,width:n};
      }
      function elements(b,parent,tag){
        var out=[],p=parent?parent[0]:0,end=Math.min(parent?parent[1]:b.length,b.length);
        while(p<end){
          var id=vint(b,p,true),size=id && vint(b,p+id.width,false);
          if(!id || !size)break;
          var start=p+id.width+size.width,finish=start+size.value;
          if(finish>9007199254740991 && finish!==Infinity || parent && finish>parent[1])break;
          if(id.value===tag)out.push([start,finish]);
          if(finish>end || finish<=p)break;
          p=finish;
        }
        return out;
      }
      function field(b,parent,tag){
        var a=parent && elements(b,parent,tag)[0];
        if(!a || a[1]>b.length || a[1]-a[0]>8)return -1;
        var v=0;
        for(var p=a[0];p<a[1];p++)v=v*256+b[p];
        return v<=9007199254740991?v:-1;
      }
      function trackText(b,parent,tag){
        var a=parent && elements(b,parent,tag)[0];
        return a && a[1]<=b.length && a[1]-a[0]<=4096?decoder.decode(b.subarray(a[0],a[1])).replace(/[<>\x00-\x1f]/g,'').trim().slice(0,100):'';
      }
      function header(b){
        // Require an actual Matroska EBML container before any tail request.
        if(!elements(b,null,0x1a45dfa3).length)return null;
        var seg=elements(b,null,0x18538067)[0];
        if(!seg)return null;
        var seek=elements(b,seg,0x114d9b74)[0],tracks=elements(b,seg,0x1654ae6b)[0],pos=-1;
        if(!seek || !tracks || tracks[1]>b.length)return null;
        var list=[],byId=Object.create(null),slot=0;
        elements(b,tracks,0xae).forEach(function(entry){
          if(field(b,entry,0x83)!==17)return;
          var codec=trackText(b,entry,0x86),index=slot++,id=field(b,entry,0xd7);
          if(id<=0 || !/^(S_TEXT\/UTF8|S_TEXT\/ASS|S_TEXT\/SSA)$/.test(codec))return;
          list.push(byId[id]={index:index,id:id,codec:codec,language:trackText(b,entry,0x22b59d)||trackText(b,entry,0x22b59c),
            label:trackText(b,entry,0x536e)||'MKV '+(index+1),rows:[],_glassMkv:true});
        });
        if(!list.length)return null;
        elements(b,seek,0x4dbb).forEach(function(a){if(field(b,a,0x53ab)===0x1c53bb6b)pos=field(b,a,0x53ac);});
        if(pos<0 || seg[0]+pos>=seg[1])return null;
        var scale=field(b,elements(b,seg,0x1549a966)[0],0x2ad7b1);
        return {base:seg[0],end:seg[1],offset:seg[0]+pos,scale:scale>0?scale/1000000:1,list:list,byId:byId};
      }
      function parseCues(b,h){
        var cues=elements(b,null,0x1c53bb6b)[0],count=0;
        if(!cues || cues[1]>b.length)return [];
        elements(b,cues,0xbb).forEach(function(a){
          var time=field(b,a,0xb3);
          if(time<0)return;
          elements(b,a,0xb7).forEach(function(r){
            var track=h.byId[field(b,r,0xf7)];
            if(!track || count>=40000)return;
            var cluster=field(b,r,0xf1),rel=field(b,r,0xf0),duration=field(b,r,0xb2),offset=h.base+cluster+rel;
            if(cluster<0 || rel<0 || offset>=h.end || offset>9007199254740980)return;
            count++;
            var ms=duration>0?duration*h.scale:0;
            track.lookback=Math.max(track.lookback||60000,ms);
            track.rows.push({time:time*h.scale,offset:offset,duration:ms});
          });
        });
        if(count>=40000)return [];
        return h.list.filter(function(t){t.rows.sort(function(a,b){return a.time-b.time;});return t.rows.length;});
      }
      function parseBlock(b,row,track,scale){
        // CueRelativePosition is relative to the cluster payload, so the
        // range begins just before the BlockGroup (cluster ID + size = 5..12).
        for(var p=5;p<=12 && p<b.length;p++){
          if(b[p]!==0xa0 && b[p]!==0xa3)continue;
          var size=vint(b,p+1,false);
          if(!size)continue;
          var start=p+1+size.width,end=start+size.value;
          if(end>b.length)continue;
          var group=[start,end],block=b[p]===0xa3?group:elements(b,group,0xa1)[0];
          var ticks=b[p]===0xa0?field(b,group,0x9b):-1,duration=ticks>0?ticks*scale:row.duration;
          if(!block || block[1]>end || !(duration>0))continue;
          var id=vint(b,block[0],false),payload=id && block[0]+id.width+3;
          if(!id || id.value!==track.id || payload>block[1] || b[payload-1]&6)continue;
          var raw=decoder.decode(b.subarray(payload,block[1]));
          if(track.codec!=='S_TEXT/UTF8'){
            var i=0,from=0;
            while(i<8 && from>=0){from=raw.indexOf(',',from);if(from<0)break;from++;i++;}
            if(i!==8)continue;
            raw=raw.slice(from).replace(/\\[Nn]/g,'\n').replace(/\\h/g,' ');
          }
          return {text:raw.replace(/<[^>]*>|\{\\[^}]*\}/g,'').replace(/\x00/g,'').trim(),end:row.time+duration};
        }
        return null;
      }
      function nativeList(video){
        var real=[];
        [video.customSubs,video.webos_subs,video.textTracks].forEach(function(list,i){
          if(real.length || !list)return;
          Array.prototype.forEach.call(list,function(t){
            if(t && !t._glassMkv && t.index!==-1 && (i!==2 || !t.kind || t.kind==='subtitles' || t.kind==='captions'))real.push(t);
          });
        });
        return real;
      }
      function nativeText(s){
        var el=s.root.querySelector('.player-video__subtitles-text:not(.lg-mkv-sub)');
        return !!(el && el.offsetHeight && el.textContent.trim());
      }
      function streamUrl(video,data){
        if(!data || !data.torrent_hash || data.iptv || data.iptv_player || data.tv)return '';
        try{
          var actual=new win.URL(video.currentSrc || video.src), original=new win.URL(data.url);
          if(!/^https?:$/.test(actual.protocol) || actual.origin!==original.origin || actual.pathname!==original.pathname ||
             !/\/stream\/[^/]+\.mkv$/i.test(actual.pathname) || actual.searchParams.get('link')!==original.searchParams.get('link') ||
             String(actual.searchParams.get('link')||'').toLowerCase()!==String(data.torrent_hash).toLowerCase() ||
             !/^\d+$/.test(actual.searchParams.get('index')||'') || actual.searchParams.get('index')!==original.searchParams.get('index'))return '';
          actual.hash='';
          return actual.href+'&glass_subs=1';
        }catch(e){return '';}
      }
      function valid(s){
        return !!(s && active===s && enabled() && L.PlayerVideo.video()===s.video && doc.body.contains(s.video) && streamUrl(s.video,s.data)===s.url);
      }
      function stopRead(s){
        if(s.request){
          if(s.request.row){s.request.row.attempts=Math.max(0,s.request.row.attempts-1);s.request.row.retry=0;}
          clearTimeout(s.request.timer);s.request.abort.abort();s.request=null;
        }
      }
      function read(s,offset,length){
        if(!valid(s) || s.request)return Promise.reject(Error('Inactive MKV'));
        var abort=new win.AbortController(),request={abort:abort};
        s.request=request;
        request.timer=setTimeout(function(){abort.abort();},6000);
        function done(){
          clearTimeout(request.timer);
          if(s.request===request)s.request=null;
        }
        return Promise.resolve().then(function(){
          if(!valid(s) || s.request!==request)throw Error('Inactive MKV');
          return win.fetch(s.url,{cache:'no-store',redirect:'error',headers:{Range:'bytes='+offset+'-'+(offset+length-1)},signal:abort.signal});
        }).then(function(r){
          var len=Number(r.headers.get('content-length')),range=r.headers.get('content-range');
          var m=range && /^bytes (\d+)-(\d+)\/(?:\d+|\*)$/i.exec(range);
          if(r.status!==206 || len>length || !m && !(len>0) || range && (!m || +m[1]!==offset || +m[2]<offset || +m[2]-offset+1>length)){
            abort.abort();throw Error('Range unavailable');
          }
          return r.arrayBuffer().then(function(bytes){if(m && bytes.byteLength!==+m[2]-offset+1)throw Error('Range length');return bytes;});
        }).then(function(bytes){
          if(!valid(s) || s.request!==request || bytes.byteLength>length)throw Error('Inactive MKV');
          done();return new Uint8Array(bytes);
        },function(err){done();throw err;}).catch(function(err){done();throw err;});
      }
      function clearChoice(s){
        stopRead(s);
        if(s.selected){
          s.video.removeEventListener('timeupdate',s.tick);
          s.video.removeEventListener('seeking',s.seek);
          s.video.removeEventListener('seeked',s.tick);
        }
        s.selected=null;
        if(s.node){s.node.remove();s.node=null;}
      }
      function publish(list){
        publishing=true;
        try{events.send('subs',{subs:list.slice()});}finally{publishing=false;}
      }
      function stop(replacement,external){
        var s=active;
        if(!s)return;
        active=null;
        clearTimeout(s.timer);
        clearChoice(s);
        if(s.video.textTracks && s.video.textTracks.removeEventListener)s.video.textTracks.removeEventListener('addtrack',s.nativeChange);
        // Only retract a list we own. A native subs event already replaced it.
        if(s.published && !external)publish(replacement||[]);
      }
      function nativeWins(s,repairMenu){
        if(!valid(s)){
          if(active===s){
            var same=L.PlayerVideo.video()===s.video && doc.body.contains(s.video) && streamUrl(s.video,s.data)===s.url;
            stop(same?nativeList(s.video):null,!same);
          }
          return true;
        }
        var list=nativeList(s.video);
        if(list.length){
          nativeBlockedVideo=s.video;
          if(!s.published && repairMenu && s.button.classList.contains('hide')){
            // Some Chromium builds expose TextTracks after loadeddata.
            // Hand the real objects back to the native menu, no MKV reads.
            stop(null,true);publish(list);
          }else stop(list);
          return true;
        }
        if(nativeText(s) || !s.published && !s.button.classList.contains('hide')){nativeBlockedVideo=s.video;stop(null,true);return true;}
        return false;
      }
      function loadRow(s,row,track){
        row.attempts=(row.attempts||0)+1;
        row.retry=Date.now()+1800;
        var request=read(s,row.offset,8192);
        if(s.request)s.request.row=row;
        request.then(function(b){
          if(!valid(s) || s.selected!==track)return;
          var item=parseBlock(b,row,track,s.scale);
          if(item){row.text=item.text;row.end=item.end;row.loaded=true;track.lookback=Math.max(track.lookback||60000,item.end-row.time);}
          tick(s);
        },function(){});
      }
      function tick(s){
        if(!s.selected || nativeWins(s))return;
        if(s.video.seeking)return;
        var track=s.selected,rows=track.rows,now=(s.video.currentTime-(Number(L.Storage.get('player_subs_shift_time','0'))||0))*1000;
        if(!isFinite(now))return;
        var text=[],next=null,lo=0,hi=rows.length;
        // Look back for overlapping lines, then prefetch only the next few
        // seconds. One small range at a time, no interval or full-file scan.
        while(lo<hi){var mid=(lo+hi)>>1;if(rows[mid].time<now-(track.lookback||60000))lo=mid+1;else hi=mid;}
        for(var i=lo;i<rows.length && rows[i].time<=now+9000;i++){
          var row=rows[i],potentialEnd=row.loaded?row.end:row.duration?row.time+row.duration:row.time+60000;
          if(row.time<=now && now<row.end && row.text)text.push(row.text);
          if(!row.loaded && potentialEnd>now && (!row.attempts || row.attempts<2 && Date.now()>row.retry) &&
             (row.time>=now-8000 || row.duration && now<potentialEnd) && (!next || row.time<=now))next=row;
        }
        if(next && !s.request)loadRow(s,next,track);
        var value=text.join('\n');
        if(!s.node && value){
          var box=s.root.querySelector('.player-video__subtitles');
          if(!box)return;
          s.node=doc.createElement('span');
          s.node.className='player-video__subtitles-text lg-mkv-sub';
          s.node.style.whiteSpace='pre-line';
          s.node.style.pointerEvents='none';
          box.appendChild(s.node);
        }
        if(s.node){
          s.node.textContent=value;
          s.node.style.display=value?'':'none';
          if(value)s.node.parentNode.classList.remove('hide');
        }
      }
      function choose(s,item){
        if(nativeWins(s))return;
        clearChoice(s);
        var track=s.list.find(function(t){return item && item._glassMkv && item._glassSession===s.id && t.index===item.index;});
        if(!track)return;
        s.selected=track;
        s.tick=function(){tick(s);};
        s.seek=function(){stopRead(s);if(s.node){s.node.textContent='';s.node.style.display='none';}};
        s.video.addEventListener('timeupdate',s.tick);
        s.video.addEventListener('seeking',s.seek);
        s.video.addEventListener('seeked',s.tick);
        tick(s);
      }
      function discover(s){
        if(nativeWins(s,true))return;
        read(s,0,65536).then(function(b){
          if(nativeWins(s,true))return;
          var h=header(b);
          if(!h)return;
          return read(s,h.offset,1048576).then(function(c){
            if(nativeWins(s,true))return;
            s.scale=h.scale;
            s.list=parseCues(c,h);
            if(!s.list.length)return;
            s.list.forEach(function(t){t._glassSession=s.id;});
            s.published=true;
            // Keep the index rows private; Select only needs lightweight track descriptors.
            publish(s.list.map(function(t){return {index:t.index,language:t.language,label:t.label,_glassMkv:true,_glassSession:s.id};}));
          });
        }).catch(function(){});
      }
      function schedule(s){
        if(!valid(s) || s.scheduled || s.video.readyState<2)return;
        if(nativeText(s) || !s.button.classList.contains('hide')){nativeBlockedVideo=s.video;stop(null,true);return;}
        s.scheduled=true;
        // Recent Lampa versions allow /subs up to 20 seconds to finish.
        // Never race that request, even if a file has supported embedded text.
        var delay=L.Storage.get('subtitles_source','torserver')==='legacy'?3000:22000;
        s.timer=setTimeout(function(){s.timer=null;s.graceExpired=true;discover(s);},delay);
      }
      function ready(data){
        if(!enabled() || !data || !data.torrent_hash || data.iptv || data.iptv_player || data.tv)return;
        if(data.subtitles && data.subtitles.length)return;
        var video=L.PlayerVideo.video(),root=video && video.closest && video.closest('.player:not(.iptv)');
        if(!root || video.tagName!=='VIDEO' || nativeBlockedVideo===video || !doc.body.contains(video))return;
        var url=streamUrl(video,data),button=root.querySelector('.player-panel__subs');
        if(!url || !button)return;
        if(active && active.video===video && active.url===url)return;
        stop();
        if(!button.classList.contains('hide')){nativeBlockedVideo=video;return;}
        var s=active={id:++serial,data:data,video:video,root:root,url:url,button:button,list:[],scale:1};
        s.nativeChange=function(){if(active===s && (s.published || s.graceExpired || !s.button.classList.contains('hide')))nativeWins(s,true);};
        if(video.textTracks && video.textTracks.addEventListener)video.textTracks.addEventListener('addtrack',s.nativeChange);
        schedule(s);
      }
      L.Player.listener.follow('start',function(data){stop();nativeBlockedVideo=null;source=data;});
      L.Player.listener.follow('ready',function(data){source=data;ready(data);});
      L.Player.listener.follow('destroy',function(){stop();source=null;nativeBlockedVideo=null;});
      events.follow('destroy',function(){stop();nativeBlockedVideo=null;});
      events.follow('loadeddata',function(){
        // loadeddata can precede the native subtitle event in the same stack.
        if(source)ready(source);
        if(active)schedule(active);
      });
      events.follow('subs',function(e){
        if(publishing)return;
        var other=e && e.subs && Array.prototype.some.call(e.subs,function(t){return t && !t._glassMkv && t.index!==-1;});
        if(other && source)nativeBlockedVideo=L.PlayerVideo.video();
        if(active && (other || e && e.subs && active.published))stop(null,true);
      });
      L.Select.listener.follow('preshow',function(e){
        var menu=e && e.active,s=active;
        if(!s || !s.published || !menu || menu.title!==L.Lang.translate('player_subs') || !menu.items ||
           !menu.items.some(function(t){return t._glassMkv && t._glassSession===s.id;}) || typeof menu.onSelect!=='function' || menu.__glassMkvSelection===s.id)return;
        var original=menu.onSelect;menu.__glassMkvSelection=s.id;
        menu.onSelect=function(item){
          if(active!==s || nativeWins(s))return;
          var result=original.apply(this,arguments);
          if(active===s)choose(s,item);
          return result;
        };
      });
      if(L.PlayerPanel && L.PlayerPanel.listener)L.PlayerPanel.listener.follow('subsview',function(e){if(active && e && !e.status && active.selected)clearChoice(active);});
      win.lampaMkvSubtitles=true;
      return {stop:function(){stop(nativeList(active && active.video || {}));source=null;}};
    }
    // END MKV SUBTITLE FALLBACK

  function ready(){createMkvSubtitleFallback(L,win,doc,function(){return true;});}
  if(win.appready)ready();
  else if(L.Listener)L.Listener.follow('app',function(e){if(e.type==='ready')ready();});
})(window.Lampa,window,document);
