  var TASK = {
    id: 'glass-card-failure-3',
    title: 'Карточки, которые не открываются',
    timeoutMs: 115000,
    run: function (ctx) {
      var w=ctx.window,d=ctx.document,L=ctx.Lampa, bus=L.Listener;
      if(!w.Promise||!bus||typeof bus.follow!=='function'||typeof bus.remove!=='function')
        return {reason:'required_event_api_unavailable'};
      var clock=w.performance&&typeof w.performance.now==='function'?function(){return w.performance.now();}:function(){return Date.now();};
      var t0=clock(), cards=[], active=null, refs=[], subscriptions=[], stopped=false, timer, tickTimer;
      var result={protocol:3,window_ms:105000,viewport:[w.innerWidth||0,w.innerHeight||0],
        theme:!!(d.body&&d.body.classList.contains('appletv-agnative-topnav')),
        profile:d.body&&d.body.getAttribute('data-agnative-perf'),
        api_hook:false,proxy_tmdb:null,cards:cards,network_columns:['kind','start_ms','end_ms','status','http','timeout_ms','host','error_kind','response_host'],
        note:'Times relative to card activity init; network starts may include unrelated concurrent work. Only DNS hostnames for recognized card requests; no full URLs, titles, IDs, response bodies or credentials. Host means requested destination, not VPN route or DNS answer. DOM ready is a visibility proxy, not actual GPU paint.'};
      try{
        var proxy=L.Storage&&L.Storage.field&&L.Storage.field('proxy_tmdb');
        if(proxy===true||proxy==='true'||proxy===1)result.proxy_tmdb=true;
        else if(proxy===false||proxy==='false'||proxy===0)result.proxy_tmdb=false;
      }catch(e){}
      function host(url){
        // Extract authority only; never record userinfo, path, port or query.
        if(typeof url!=='string')return null;
        var match=/^(?:https?:)?\/\/([^/?#\\\s]+)/i.exec(url);
        if(!match)return null;
        var name=match[1].split('@').pop().replace(/:\d+$/,'').replace(/\.$/,'').toLowerCase();
        if(name.length>253||!name.includes('.')||!/[a-z]/.test(name)||
           !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(name)||
           /\.(?:local|lan|internal|home|localhost|test|invalid)$/.test(name))return null;
        return name;
      }
      function relevant(kind){return /^(?:tmdb_|cub_)/.test(kind)||kind==='kinopoisk';}
      function ms(t){return Math.max(0,Math.round(t));}
      function elapsed(c){return ms(clock()-c._start);}
      function mark(c,key){if(c&&c.marks[key]===undefined)c.marks[key]=elapsed(c);}
      function listen(name,fn){bus.follow(name,fn);subscriptions.push([name,fn]);}
      function classify(url){
        if(typeof url!=='string')return 'other';
        // Never store or report the full URL, query values or path IDs.
        var path=url.split(/[?#]/)[0].toLowerCase();
        if(/\/api\/ai\/video-view\/[^/]+\/metadata(?:\/|$)/.test(path))return 'cub_metadata';
        if(/\/api\/reactions\/get\//.test(path))return 'cub_reactions';
        if(/\/api\/discuss\/get\//.test(path))return 'cub_discuss';
        if(/\/(?:movie|tv)\/\d+\/(?:credits|recommendations|similar|videos|images)(?:\/|$)/.test(path))
          return 'tmdb_'+path.match(/\/(?:movie|tv)\/\d+\/(credits|recommendations|similar|videos|images)/)[1];
        if(/\/tv\/\d+\/season\/\d+/.test(path))return 'tmdb_season';
        if(/\/collection\/\d+/.test(path))return 'tmdb_collection';
        if(/\/(?:movie|tv)\/\d+(?:\/|$)/.test(path))return /[?&]append_to_response=/.test(url)?'tmdb_details':'tmdb_detail_or_fallback';
        if(/\/t\/p\/(?:w\d+|original)\//.test(path))return 'tmdb_image';
        if(/\/api\/.*(?:kinopoisk|kp_list)/.test(path))return 'kinopoisk';
        if(/\/api\//.test(path))return 'other_api';
        return 'other';
      }
      function close(c,reason){
        if(!c||c.closed)return;
        c.closed=reason;c.end_ms=elapsed(c);
        c.pending_requests=c.network.filter(function(row){return row[2]===null;}).length;
      }
      function imageState(c,root){
        var art=root.querySelector('.glass-cinema-art')||root.__glassCinemaArt;
        var logo=root.querySelector('.glass-cinema-logo');
        if(art){mark(c,'backdrop_attached');if(art.complete&&art.naturalWidth>0)mark(c,'backdrop_ready');}
        if(logo){mark(c,'logo_node');if(logo.complete&&logo.naturalWidth>0)mark(c,'logo_ready');}
        if(root.classList.contains('glass-cinematic'))mark(c,'cinema_layout');
        if(root.classList.contains('glass-cinema-has-logo'))mark(c,'logo_applied');
      }
      function sample(c){
        if(!c||c.closed)return;
        try{
          var a=c._object&&c._object.activity, raw=a&&a.render&&a.render(true);
          var slide=raw&&(raw.nodeType===1?raw:raw[0]);
          if(!slide||!slide.classList)return;
          var loading=slide.classList.contains('activity--load'), visible=slide.classList.contains('activity--active');
          if(loading)mark(c,'loader_seen');
          if(visible)mark(c,'activity_visible');
          var root=slide.querySelector('.full-start-new');
          if(root){mark(c,'card_dom');imageState(c,root);}
          var empty=slide.querySelector('.empty');
          c.last_screen={active:visible,loading:loading,card:!!root,empty:!!empty};
          if(empty&&!root&&visible&&!loading){mark(c,'empty_screen');}
          if(c.marks.empty_screen!==undefined&&elapsed(c)-c.marks.empty_screen>=2000){close(c,'empty');return;}
          if(visible&&!loading&&root){
            mark(c,'card_visible');
            if(c.marks.card_visible!==undefined&&elapsed(c)-c.marks.card_visible>=2000)close(c,'visible');
          }
        }catch(e){}
      }
      function newCard(obj){
        if(!obj||cards.length>=8)return;
        if(active&&!active.closed){sample(active);close(active,'next_card');}
        var m=obj.method==='tv'?'tv':obj.method==='movie'?'movie':'unknown';
        var id=Number(obj.id),key=m!=='unknown'&&isFinite(id)&&id>0?m+'/'+id:null;
        var repeat=key?refs.filter(function(r){return r.key===key;}).length:0;
        var c={number:cards.length+1,type:m,repeat:repeat,marks:{init:0},network:[],max_tick_gap_ms:0,dropped_requests:0};
        Object.defineProperty(c,'_object',{value:obj});Object.defineProperty(c,'_start',{value:clock()});
        cards.push(c);refs.push({key:key,card:c});active=c;
      }
      function find(obj){for(var i=refs.length-1;i>=0;i--)if(refs[i].card._object===obj)return refs[i].card;return null;}
      function activity(e){
        if(stopped||!e||e.component!=='full')return;
        if(e.type==='init'){newCard(e.object);return;}
        var c=find(e.object);if(!c||c.closed)return;
        if(e.type==='create')mark(c,'activity_create');
        if(e.type==='start')mark(c,'activity_start');
        if(e.type==='destroy'){sample(c);close(c,'back');}
      }
      function full(e){
        if(stopped||!e)return;
        var c=find(e.object);if(!c||c.closed)return;
        if(e.type==='start'){mark(c,'full_start');c.supplied_logos=!!(e.data&&e.data.movie&&e.data.movie.images&&e.data.movie.images.logos&&e.data.movie.images.logos.length);}
        if(e.type==='complite')mark(c,'full_complete');
        if(e.type==='error')mark(c,'full_error');
        sample(c);
      }
      var pending=[];
      function requestStart(e){
        var c=active,p=e&&e.params;
        if(stopped||!c||c.closed||!p)return;
        if(c.network.length>=32){c.dropped_requests++;return;}
        var kind=classify(p.url);
        var row=[kind,elapsed(c),null,'pending',null,typeof p.timeout==='number'&&isFinite(p.timeout)?p.timeout:null,relevant(kind)?host(p.url):null,null,null];
        c.network.push(row);pending.push({params:p,card:c,row:row});
      }
      function requestEnd(e,ok){
        var p=e&&e.params;if(!p)return;
        for(var i=pending.length-1;i>=0;i--){
          var item=pending[i];if(item.params!==p)continue;
          pending.splice(i,1);
          item.row[2]=elapsed(item.card);item.row[3]=ok?'ok':'error';
          var status=e.error&&e.error.status;
          item.row[4]=typeof status==='number'&&isFinite(status)?status:null;
          if(!ok){
            var reason=e.exception;
            item.row[7]=/^(?:timeout|abort|error|parsererror)$/.test(reason||'')?reason:null;
            if(relevant(item.row[0]))item.row[8]=host(e.error&&e.error.responseURL);
          }
          if(item.card.closed)item.card.pending_requests=item.card.network.filter(function(row){return row[2]===null;}).length;
          break;
        }
      }
      var api=L.Api,original=api&&api.full,wrapped=null;
      function cleanup(){
        if(stopped)return;stopped=true;
        w.clearTimeout(timer);w.clearTimeout(tickTimer);
        subscriptions.forEach(function(s){try{bus.remove(s[0],s[1]);}catch(e){}});
        if(wrapped&&api.full===wrapped)api.full=original;
        pending.length=0;refs.length=0;
      }
      ctx.onCleanup(cleanup);
      listen('activity',activity);listen('full',full);
      listen('request_before',requestStart);
      listen('request_secuses',function(e){requestEnd(e,true);});
      listen('request_error',function(e){requestEnd(e,false);});
      if(typeof original==='function'){
        wrapped=function(params,success,error){
          var c=find(params);if(c)mark(c,'api_start');
          var args=Array.prototype.slice.call(arguments);
          function errorType(err){
            var n=err&&err.name;
            return /^(Error|TypeError|RangeError|ReferenceError|SyntaxError|URIError|DOMException)$/.test(n||'')?n:'other';
          }
          function invoke(fn,that,values,phase){
            try{return fn.apply(that,values);}
            catch(err){if(c&&!stopped)c.exception={phase:phase,type:errorType(err)};throw err;}
          }
          if(c&&typeof success==='function')args[1]=function(data){
            mark(c,'api_complete');
            if(!stopped)c.api_result={movie:!!(data&&data.movie),persons:!!(data&&data.persons),episodes:!!(data&&data.episodes)};
            return invoke(success,this,arguments,'success_callback');
          };
          if(c&&typeof error==='function')args[2]=function(status){
            mark(c,'api_error');
            if(!stopped)c.api_error_status={empty:!!(status&&status.empty),blocked:!!(status&&status.blocked),http:status&&typeof status.status==='number'?status.status:null};
            return invoke(error,this,arguments,'error_callback');
          };
          return invoke(original,this,args,'api_call');
        };
        try{api.full=wrapped;result.api_hook=api.full===wrapped;}catch(e){}
      }
      return new w.Promise(function(resolve){
        var last=clock();
        function finish(reason){
          if(stopped)return;
          if(active&&!active.closed){sample(active);close(active,'test_end');}
          result.reason=reason;result.duration_ms=ms(clock()-t0);
          result.completed=cards.filter(function(c){return c.marks.card_visible!==undefined;}).length;
          var hosts=Object.create(null);
          cards.forEach(function(c){c.network.forEach(function(row){
            var h=row[6];if(!h)return;
            var stat=hosts[h]||(hosts[h]={ok:0,error:0,pending:0,max_ms:0});
            stat[row[3]]++;
            if(row[2]!==null)stat.max_ms=Math.max(stat.max_ms,row[2]-row[1]);
          });});
          result.hosts=hosts;
          cleanup();resolve(result);
        }
        function tick(){
          if(stopped||ctx.isCancelled())return;
          var n=clock(),gap=ms(n-last);last=n;
          if(active&&!active.closed){active.max_tick_gap_ms=Math.max(active.max_tick_gap_ms,gap);sample(active);}
          if(cards.length>=8&&active&&active.closed){finish('eight_cards');return;}
          tickTimer=w.setTimeout(tick,100);
        }
        timer=w.setTimeout(function(){finish('time_limit');},105000);
        tickTimer=w.setTimeout(tick,100);
      });
    }
  };
  // END DIAGNOSTIC TASK
