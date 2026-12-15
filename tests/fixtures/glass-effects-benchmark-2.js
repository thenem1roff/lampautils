// Archived task: diagnostics 2.0.6; retained for regression tests only.
  var TASK = {
    id: 'glass-effects-benchmark-2',
    title: 'Производительность графики Lampa tv os glass',
    timeoutMs: 115000,
    run: function (ctx) {
      var w = ctx.window, d = ctx.document, L = ctx.Lampa;
      var theme = d.getElementById('appletv-agnative-topnav-style');
      var nav = w.navigator || {}, body = d.body;
      var prefix = 'appletv_agnative_', settings = {};
      var keys = {
        perf_mode:['auto','high','low','ultra'], card_anim:['off','veoveo','appletv'],
        card_anim_orbit:['true','false','on','off'], card_size:['auto','auto2','auto3','auto4','xs','sm','md','lg','xl'],
        card_size_rows:['2','3','4','5'], backdrop:['on','off','true','false'],
        card_image_mode:['poster','backdrop'], poster_quality:['w185','w342','w500','w780','original'],
        focus_bg_quality:['original','medium','low'], hero_enabled:['on','off','true','false'],
        hero_animation:['on','off','true','false'], hero_bg_anim:['off','pan-down','pan-up','zoom-in','zoom-out','drift','breathe'],
        hero_quality:['w780','w1280','original'], hero_trailer:['on','off','true','false'],
        badge:['on','off','true','false'], rating:['on','off','true','false']
      };
      Object.keys(keys).forEach(function (key) {
        try {
          var v = String(L.Storage.get(prefix + key, ''));
          settings[key] = keys[key].indexOf(v) >= 0 ? v : null;
        } catch (e) { settings[key] = null; }
      });
      var css = theme && theme.textContent || '';
      var bodyClass = 'appletv-agnative-topnav', glare = bodyClass + '-glare';
      var screen = {
        viewport:[w.innerWidth || 0,w.innerHeight || 0], dpr:w.devicePixelRatio || 1,
        cores:nav.hardwareConcurrency || null, memory_gb:nav.deviceMemory || null,
        platform:/Tizen|Samsung/i.test(nav.userAgent || '') ? 'Samsung/Tizen' :
          /AppleTV|tvOS/i.test(nav.userAgent || '') ? 'Apple TV' :
          /iPad/i.test(nav.userAgent || '') || (/Mac/i.test(nav.platform || '') && nav.maxTouchPoints > 1) ? 'iPad' : 'other',
        profile:body && body.getAttribute('data-agnative-perf'),
        animation:body && body.getAttribute('data-agnative-card-anim'),
        blur_supported:!!(w.CSS && w.CSS.supports && (w.CSS.supports('backdrop-filter','blur(10px)') || w.CSS.supports('-webkit-backdrop-filter','blur(10px)')))
      };
      var result = {
        protocol:2, environment:screen, settings:settings,
        columns:['phase','fps','p50_ms','p95_ms','max_ms','late_pct','over50_pct','frames'],
        baseline_ms:null, runs:[], fixture_cards:{}, fixture_geometry:{}, fixture_valid:null, effect_checks:{}, live:null,
        note:'rAF cadence, not hardware GPU FPS. Fixture uses installed theme CSS and local synthetic JPEGs; measured geometry and loaded images are checked. Live phase measures current settings only.'
      };
      try {
        var cached = JSON.parse(w.localStorage.getItem('lampaglass_test_perf_benchmark_v1') || 'null');
        if (cached && ['high','low','ultra'].indexOf(cached.level) >= 0) {
          function safeFps(x) { return x && isFinite(x.fps) && x.fps > 0 ? Math.round(x.fps*10)/10 : null; }
          result.previous_auto = {level:cached.level,base:safeFps(cached.baseline),heavy:safeFps(cached.heavy),light:safeFps(cached.light)};
        }
      } catch (e) {}
      if (!body || !css || !body.classList.contains(bodyClass) || !w.requestAnimationFrame || !w.Promise) {
        result.reason = 'theme_disabled_or_frame_api_unavailable';
        return result;
      }
      // Never load URLs from a stylesheet copied into the isolated frame.
      if (/@import\b|url\s*\(/i.test(css)) { result.reason = 'theme_css_contains_external_resource'; return result; }
      function round(x) { return Math.round(x*10)/10; }
      function stats(samples, reference) {
        if (samples.length < 5) return null;
        var sorted = samples.slice().sort(function(a,b){return a-b;});
        var sum=0, late=0, slow=0;
        samples.forEach(function(n){sum+=n;if(n>reference*1.5)late++;if(n>50)slow++;});
        function q(p){return sorted[Math.max(0,Math.ceil(sorted.length*p)-1)];}
        return [round(1000*samples.length/sum),round(q(.5)),round(q(.95)),round(sorted[sorted.length-1]),
          round(late*100/samples.length),round(slow*100/samples.length),samples.length];
      }
      var phases = [
        {id:'idle_start',idle:true},
        {id:'high_off',profile:'high'},
        {id:'high_no_blur',profile:'high',cut:'blur'},
        {id:'high_no_shadows',profile:'high',cut:'shadow'},
        {id:'high_no_clip',profile:'high',cut:'clip'},
        {id:'high_veoveo',profile:'high',anim:'veoveo'},
        {id:'high_appletv',profile:'high',anim:'appletv'},
        {id:'high_appletv_orbit',profile:'high',anim:'appletv',orbit:true},
        {id:'low_off',profile:'low'},
        {id:'low_appletv_orbit',profile:'low',anim:'appletv',orbit:true},
        {id:'ultra_off',profile:'ultra'},
        {id:'high_4_rows',profile:'high',rows:4},
        {id:'bg_780',profile:'high',bg:780},
        {id:'bg_1280',profile:'high',bg:1280},
        {id:'bg_1920',profile:'high',bg:1920},
        {id:'hero_static',profile:'high',hero:'static'},
        {id:'hero_motion',profile:'high',hero:'motion'},
        {id:'high_repeat',profile:'high'},
        {id:'idle_end',idle:true}
      ];
      var iframe, f, fw, root, grid, bgA, bgB, hero, heroImg, label, overrides, cards=[], assets={};
      var raf=null, rafWindow=w, ended=false, phase=0, start=null, previous=null, samples=[], focus=-1, step=-1;
      var liveStarted=null, liveMeasure=null, livePrevious=null, liveSamples=[], liveFocus=null, focusChanges=0, focusChecks=0, lastCheck=-1000, liveActive=false, inputPending=false, inputWindows=0, listening=false;
      var inputEvents=['touchmove','wheel','scroll','keydown','pointerdown','touchstart','mousedown'];
      function dropFrame() {
        if (raf !== null && rafWindow.cancelAnimationFrame) rafWindow.cancelAnimationFrame(raf);
        raf=null;
      }
      function removeFixture() {
        if (iframe && iframe.parentNode) iframe.parentNode.removeChild(iframe);
        iframe=null; f=null; fw=null; root=null; cards=[]; assets={};
      }
      function cleanup() {
        ended=true; dropFrame(); removeFixture();
        d.removeEventListener('visibilitychange', visibility);
        if(listening)inputEvents.forEach(function(n){d.removeEventListener(n,liveInput,true);});
      }
      ctx.onCleanup(cleanup);
      function element(tag,parent,style,cls) {
        var n=f.createElement(tag); if (cls) n.className=cls;
        if(style)n.style.cssText=style; parent.appendChild(n);return n;
      }
      function makeImage(width,variant) {
        var canvas=f.createElement('canvas'), height=Math.round(width*9/16);
        canvas.width=width;canvas.height=height;
        var g=canvas.getContext('2d'); if(!g) throw new Error('CanvasUnavailable');
        var gradient=g.createLinearGradient(0,0,width,height);
        gradient.addColorStop(0,variant?'#243e60':'#673e53');gradient.addColorStop(1,variant?'#954d39':'#183d4b');
        g.fillStyle=gradient;g.fillRect(0,0,width,height);
        for(var i=0;i<64;i++){
          g.fillStyle='rgba('+((i*73+variant*31)%255)+','+((i*41+70)%255)+','+((i*97)%255)+',.23)';
          g.fillRect((i*137%1000)*width/1000,(i*67%1000)*height/1000,width*.21,height*.18);
        }
        var url=canvas.toDataURL('image/jpeg',.78);
        canvas.width=canvas.height=1;
        if(!/^data:image\//.test(url))throw new Error('RasterUnavailable');
        return url;
      }
      function geometry(rows) {
        var width=fw.innerWidth||w.innerWidth||1280, height=fw.innerHeight||w.innerHeight||720;
        var unit=Math.max(10,Math.min(width/84.17,height/47.35))*(rows===4?.8:1);
        var h=Math.max(45,(height*.88-unit*3)/rows-unit*1.65);
        var portrait=screen.viewport[0]<screen.viewport[1] || settings.backdrop!=='on'&&settings.backdrop!=='true';
        var ratio=portrait?1.4:.5625;
        var gridWidth=width*.95, gridHeight=height*.88;
        var cw=Math.max(32,Math.min(h/ratio,(gridWidth-unit*3)/2,width*.42));
        var ch=cw*ratio;
        var cols=Math.max(1,Math.min(16,Math.floor((gridWidth+unit)/(cw+unit))));
        var count=Math.min(48,cols*rows);
        grid.style.fontSize=unit+'px';
        root.setAttribute('data-agnative-backdrop',portrait?'off':'on');
        cards.forEach(function(c,i){
          var st=c.style,v=c.firstChild.style;
          // Installed theme resets .card width/margin with !important.
          // Explicit fixture geometry must win without disabling visual effects.
          st.setProperty('display',i<count?'block':'none','important');
          st.setProperty('position','absolute','important');
          st.setProperty('width',cw+'px','important');
          st.setProperty('height',ch+'px','important');
          st.setProperty('margin','0','important');
          st.setProperty('left',(i%cols)*(cw+unit)+'px','important');
          st.setProperty('top',Math.floor(i/cols)*(ch+unit*1.65)+'px','important');
          v.setProperty('height',ch+'px','important');
          v.setProperty('padding-bottom','0','important');
          v.setProperty('font-size',Math.min(unit,portrait?cw/9.5:cw/23.65)+'px','important');
        });
        expectedGeometry={width:cw,height:ch,cols:cols,gridHeight:gridHeight};
        return count;
      }
      var count=0,expectedGeometry=null,geometryChecked=false;
      function configure(p) {
        root.className=bodyClass+(p.anim==='veoveo'?' '+glare:'');
        root.setAttribute('data-agnative-perf',p.profile||'high');
        root.setAttribute('data-agnative-card-anim',p.anim||'off');
        root.setAttribute('data-agnative-badge','on');
        root.setAttribute('data-agnative-rating','on');
        root.setAttribute('data-agnative-rating-style','color');
        root.setAttribute('data-agnative-flex-gap','yes');
        root.setAttribute('data-agnative-overlay-align','start');
        // ID specificity is required to beat the installed theme's !important rules.
        var all='body#glass-bench *,body#glass-bench *::before,body#glass-bench *::after';
        overrides.textContent=p.cut==='blur'?all+'{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}':
          p.cut==='shadow'?all+'{box-shadow:none!important;text-shadow:none!important}':
          p.cut==='clip'?all+'{clip-path:none!important;-webkit-clip-path:none!important}':'';

        count=geometry(p.rows||3);
        result.fixture_cards[p.rows||3]=count;
        grid.style.visibility=p.idle?'hidden':'visible';
        hero.style.display=p.hero?'block':'none';
        heroImg.style.animation=p.hero==='motion'?'agnative-hero-drift 4s ease-in-out infinite alternate':'none';
        bgA.style.backgroundImage='url("'+assets[p.bg||1920][0]+'")';
        bgB.style.backgroundImage='url("'+assets[p.bg||1920][1]+'")';
        bgB.style.opacity='0';
        cards.forEach(function(c){c.className='card';c.style.removeProperty('--atv-rx');c.style.removeProperty('--atv-ry');c.style.removeProperty('--atv-lx');c.style.removeProperty('--atv-ly');});
        label.textContent='Графика '+(phase+1)+'/'+phases.length+' — '+p.id+' · не нажимайте кнопки';
        start=null;previous=null;samples=[];focus=-1;step=-1;geometryChecked=false;
      }
      function checkGeometry(p) {
        if(p.idle)return true;
        var visible=0,loaded=0,first=null,gridRect=grid.getBoundingClientRect();
        for(var i=0;i<count;i++){
          var view=cards[i].firstChild, rect=view.getBoundingClientRect(), img=view.firstChild;
          var iw=Math.min(rect.right,gridRect.right)-Math.max(rect.left,gridRect.left);
          var ih=Math.min(rect.bottom,gridRect.bottom)-Math.max(rect.top,gridRect.top);
          if(!first)first=[round(rect.width),round(rect.height)];
          if(rect.width>=expectedGeometry.width*.8 && rect.height>=expectedGeometry.height*.8 &&
             iw>=expectedGeometry.width*.7 && ih>=expectedGeometry.height*.7)visible++;
          if(img.complete&&img.naturalWidth>0)loaded++;
        }
        var valid=visible>=Math.ceil(count*.9)&&loaded===count;
        result.fixture_geometry[p.id]={expected:count,visible:visible,loaded:loaded,first_px:first,
          target_px:[round(expectedGeometry.width),round(expectedGeometry.height)],valid:valid};
        if(!valid){result.fixture_valid=false;ctx.log({geometry_failed:p.id,geometry:result.fixture_geometry[p.id]});}
        else if(result.fixture_valid===null)result.fixture_valid=true;
        return valid;
      }
      function checkEffects(p) {
        // Read computed styles once after warm-up, outside measured intervals.
        if(!fw.getComputedStyle || ['high_off','high_no_blur','high_no_shadows','high_no_clip'].indexOf(p.id)<0)return;
        try{
          var v=cards[0].firstChild, badge=v.children[1], a=fw.getComputedStyle(v), b=fw.getComputedStyle(badge);
          var blur=b.getPropertyValue('backdrop-filter')||b.getPropertyValue('-webkit-backdrop-filter')||'unsupported';
          var clip=a.getPropertyValue('clip-path')||a.getPropertyValue('-webkit-clip-path')||'unsupported';
          result.effect_checks[p.id]={blur:blur!=='none'&&blur!=='unsupported',blur_supported:blur!=='unsupported',
            shadow:a.boxShadow!=='none'&&!!a.boxShadow,clip:clip!=='none'&&clip!=='unsupported',clip_supported:clip!=='unsupported'};
        }catch(e){}
      }
      function updateScene(p,elapsed) {
        if(p.idle)return;
        var n=Math.floor(elapsed/420);
        if(n!==step){
          step=n;
          if(focus>=0)cards[focus].className='card';
          focus=(n*3+Math.floor(n/3))%count;
          cards[focus].className='card focus';
          if(p.bg)bgB.style.opacity=n%2?'1':'0';
        }
        if(p.orbit&&focus>=0){
          var angle=elapsed/4200*Math.PI*2, x=Math.cos(angle)*.9,y=Math.sin(angle)*.9,s=cards[focus].style;
          s.setProperty('--atv-rx',(-y*4)+'deg');s.setProperty('--atv-ry',(x*4)+'deg');
          s.setProperty('--atv-lx',(x*.3)+'em');s.setProperty('--atv-ly',(y*.3)+'em');
        }
      }
      var resolveResult;
      function finish(reason) {
        if(ended)return;
        if(reason)result.reason=reason;
        cleanup();resolveResult(result);
      }
      function visibility(){if(d.hidden)finish('hidden_or_app_switched');}
      function schedule(win,fn){rafWindow=win;raf=win.requestAnimationFrame(fn);}
      function liveInput(e){
        if(e.type==='keydown' && [13,32,37,38,39,40].indexOf(e.keyCode)<0)return;
        inputPending=true;
      }
      function catalogVisible(){
        // Touch navigation need not leave a .focus class on a card.
        var list=d.querySelectorAll('.card, .card-episode'), width=w.innerWidth||0,height=w.innerHeight||0;
        for(var i=0;i<Math.min(list.length,100);i++){
          var card=list[i],rect=card.getBoundingClientRect();
          if(rect.width<24||rect.height<24||rect.right<24||rect.bottom<24||rect.left>width-24||rect.top>height-24)continue;
          var x=Math.max(1,Math.min(width-1,(Math.max(0,rect.left)+Math.min(width,rect.right))/2));
          var y=Math.max(1,Math.min(height-1,(Math.max(0,rect.top)+Math.min(height,rect.bottom))/2));
          if(!d.elementFromPoint)return true;
          var hit=d.elementFromPoint(x,y);
          if(hit&&(hit===card||card.contains(hit)))return true;
        }
        return false;
      }
      function liveFrame(ts){
        raf=null;if(ended||ctx.isCancelled())return;
        try{
          if(liveStarted===null)liveStarted=ts;
          var elapsed=ts-liveStarted;
          if(elapsed-lastCheck>=500){
            lastCheck=elapsed;
            var controller='';
            try{controller=L.Controller.enabled().name||'';}catch(e){}
            var blocked=/settings|modal|selectbox/i.test(controller);
            liveActive=!blocked&&catalogVisible();
            var next=liveActive?d.querySelector('.card.focus, .card.hover, .card-episode.focus'):null;
            if(liveActive){
              if(liveMeasure===null)liveMeasure=ts;
              focusChecks++;
              if(inputPending)inputWindows++;
              if(liveFocus&&next&&next!==liveFocus)focusChanges++;
            }
            liveFocus=next;inputPending=false;
          }
          if(liveMeasure!==null&&liveActive&&livePrevious!==null&&ts>livePrevious)liveSamples.push(ts-livePrevious);
          livePrevious=liveMeasure!==null&&liveActive?ts:null;
          if((liveMeasure===null&&elapsed>=15000)||(liveMeasure!==null&&ts-liveMeasure>=16000)){
            var measured=stats(liveSamples,result.baseline_ms||16.7);
            result.live={focus_changes:focusChanges,active_checks:focusChecks,input_windows:inputWindows,
              stats:measured,valid:!!measured&&focusChecks>=20&&(focusChanges>=5||inputWindows>=5),
              reason:liveMeasure===null?'catalog_not_visible':null};
            return finish();
          }
          schedule(w,liveFrame);
        }catch(e){finish('live_phase_failed');}
      }
      function beginLive(){
        removeFixture();
        listening=true;inputEvents.forEach(function(n){d.addEventListener(n,liveInput,true);});
        ctx.log({hint:'В течение 15 секунд выйдите на главную. Затем 16 секунд перемещайтесь по карточкам или прокручивайте каталог; дождитесь завершения.'});
        try{L.Noty.show('Выйдите на главную и 16 секунд перемещайтесь или прокручивайте каталог');}catch(e){}
        schedule(w,liveFrame);
      }
      function frame(ts){
        raf=null;if(ended||ctx.isCancelled())return;
        try{
          var p=phases[phase];
          if(start===null){start=ts;checkEffects(p);}
          var elapsed=ts-start;
          if(elapsed>=400&&!geometryChecked){
            geometryChecked=true;
            if(!checkGeometry(p))return beginLive();
          }
          if(elapsed>=400&&previous!==null&&previous>=start+400&&ts>previous)samples.push(ts-previous);
          previous=ts;
          if(elapsed>=2800){
            if(phase===0&&samples.length>=5){
              var sorted=samples.slice().sort(function(a,b){return a-b;});
              result.baseline_ms=round(sorted[Math.floor(sorted.length/2)]);
            }
            var row=stats(samples,result.baseline_ms||16.7);
            result.runs.push([p.id].concat(row||[null,null,null,null,null,null,0]));
            ctx.log([p.id].concat(row||[null,null,null,null,null,null,0]));
            phase++;
            if(phase===phases.length)return beginLive();
            configure(phases[phase]);
          }else updateScene(p,elapsed);
          schedule(fw,frame);
        }catch(e){finish('fixture_frame_failed');}
      }
      return new w.Promise(function(resolve){
        resolveResult=resolve;
        try{
          iframe=d.createElement('iframe');
          iframe.setAttribute('aria-hidden','true');iframe.setAttribute('tabindex','-1');
          iframe.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;border:0;z-index:2147483647;background:#141923;pointer-events:none;';
          body.appendChild(iframe);
          f=iframe.contentDocument;fw=iframe.contentWindow;
          if(!f||!f.body||!fw||!fw.requestAnimationFrame)return finish('isolated_frame_unavailable');
          root=f.body;
          root.id='glass-bench';
          root.style.cssText='margin:0;overflow:hidden;background:#141923;color:white;font:16px sans-serif;';
          element('style',f.head).textContent='*{box-sizing:border-box}.card{position:relative;display:block;float:left}.card__view{position:relative;width:100%;height:0}.card__img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}.bench-bg{position:absolute;top:0;right:0;bottom:0;left:0;z-index:0;background-size:cover;background-position:center;transition:opacity .25s ease}.bench-grid{position:absolute;z-index:1;left:3%;right:2%;top:9%;bottom:3%;overflow:hidden}.bench-label{position:absolute;bottom:1%;left:0;right:0;text-align:center;font: bold 16px sans-serif;z-index:100;color:white;background:rgba(0,0,0,.7);padding:6px}';
          element('style',f.head).textContent=css;
          overrides=element('style',f.head);
          [780,1280,1920].forEach(function(n){assets[n]=[makeImage(n,0),makeImage(n,1)];});
          bgA=element('div',root,'','bench-bg');bgB=element('div',root,'','bench-bg');
          grid=element('div',root,'','bench-grid');
          for(var i=0;i<48;i++){
            var c=element('div',grid,'','card'),v=element('div',c,'','card__view');
            var im=element('img',v,'','card__img');im.src=assets[780][(i+1)%2];
            element('span',v,'','nfx-card-logo').textContent=i%3?'ФИЛЬМ':'СЕРИАЛ';
            var rating=element('span',v,'','nfx-card-rating');rating.setAttribute('data-score','8');rating.textContent='8.2';
            var overlay=element('div',v,'','nfx-card-overlay');
            element('div',overlay,'','nfx-card-overlay__title').textContent='Кино '+(i+1);
            element('div',overlay,'','nfx-card-overlay__meta').textContent='2026 · Драма';
            cards.push(c);
          }
          hero=element('div',root,'position:absolute;left:3%;right:3%;top:3%;height:43%;overflow:hidden;z-index:20;','agnative-hero');
          heroImg=element('img',hero,'','agnative-hero__bg');heroImg.src=assets[1920][0];
          element('div',hero,'position:absolute;bottom:8%;left:5%;font:bold 2em sans-serif;color:white;z-index:1;').textContent='Hero';
          label=element('div',root,'','bench-label');
          d.addEventListener('visibilitychange',visibility);
          if(d.hidden)return finish('hidden_or_app_switched');
          ctx.log({environment:screen,settings:settings,previous_auto:result.previous_auto||null});
          configure(phases[0]);schedule(fw,frame);
        }catch(e){finish('fixture_setup_failed');}
      });
    }
  };
  // END DIAGNOSTIC TASK
