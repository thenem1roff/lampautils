// Native player features from the maintained Glass 0.8.68 player, not the catalogue/theme.
function createTVOSPlayerCore(ctx, Lampa, pluginEnabled, reportGlassIssue) {
  'use strict';
  var window=ctx.win, document=ctx.doc, $=ctx.$, BODY_CLASS='tvd-theme';
  var contentScaleIds=['player','torrents','episodes'], contentScalePrefix='appletv_agnative_duplicate_scale_';
  var contentScaleStyleId='tvd-player-scales', seasonCollapseKey='appletv_agnative_duplicate_season_collapse';
  function qsa(sel){return Array.prototype.slice.call(document.querySelectorAll(sel));}
  function getUiLang(){return Lampa.Storage && Lampa.Storage.get('language','ru') || 'ru';}
    // BEGIN PLAYER GLASS
    // Reuse native player nodes, controller, visibility and events.
    // Match the native-relative Glass sizes below. For lists the new 100% is the
    // previous 80%; preserve stored percentages, not the previous physical size.
    // Only the two list containers and independent player controls scale.
    function contentScaleOptions(){
      var opts={};
      for(var n=80;n<=140;n+=10)opts[n]=n+'%';
      return opts;
    }
    function contentScaleValue(value){
      var n=Number(value);
      return String(n)===String(value) && n>=80 && n<=140 && n%10===0?n:100;
    }
    function contentScaleRules(id,value){
      var n=contentScaleValue(value);
      if(contentScaleIds.indexOf(id)===-1 || (id==='player' && n===100))return '';
      if(id!=='player')n=n*8/10;
      // The base stylesheet may be inserted into body after this head stylesheet.
      var player=id==='player', root='html body.'+BODY_CLASS+' ';
      var nodes=player?'.player-panel,.player-info,.player-footer,.player-skip,.player-video__paused,.player-video__loader,.playback-info':(id==='episodes'?'.torrent-files':'.torrent-list');
      var sel=nodes.split(',').map(function(x){return root+(player?'.player.tvd-native-player ':'')+x;}).join(',');
      // Emit literal vh/vw/px values. A pre-clamp WebView uses the first declaration.
      function size(base,unit){return Math.round(base*n*100)/10000+unit;}
      function bounded(lo,h,w,hi){return 'clamp('+size(lo,'px')+',min('+size(h,'vh')+','+size(w,'vw')+'),'+size(hi,'px')+')';}
      function rule(fallback,modern){return sel+'{font-size:'+fallback+' !important;'+(modern?'font-size:'+modern+' !important;':'')+'}';}
      function media(query,css){return '@media ('+query+'){'+css+'}';}
      var base=player?bounded(12,1.7,1.1,38):bounded(14,1.55,1.35,22);
      return player?rule(size(1.7,'vh'),base)+media('max-height:705px',rule(size(12,'px')))+
        media('min-height:2236px',rule(size(38,'px'),base))+
        media('orientation:portrait',rule(size(14,'px'),'clamp('+size(14,'px')+','+size(1.7,'vw')+','+size(22,'px')+')')):
        rule(size(1.55,'vh'),base)+media('max-height:900px',rule(size(14,'px'),base))+
        media('min-height:1450px',rule(size(22,'px'),base));
    }
    // On a live list, preserve an already visible focused row without synthesising
    // input. Do not pull a touch-scrolled list back to an old, offscreen focus.
    function contentScaleAnchor(id){
      if(id!=='torrents' && id!=='episodes')return null;
      var ctl=Lampa.Controller && Lampa.Controller.enabled && Lampa.Controller.enabled();
      if(!ctl || ctl.name!==(id==='episodes'?'modal':'content'))return null;
      var row=document.querySelector(id==='episodes'?'.modal .torrent-files .selector.focus':'.activity--active .torrent-list .selector.focus');
      var pane=row && row.closest && row.closest('.scroll');
      if(!pane || !pane.Scroll || typeof pane.Scroll.update!=='function')return null;
      function visible(){
        var r=row.getBoundingClientRect(),v=pane.getBoundingClientRect();
        return r.height>0 && r.bottom>Math.max(0,v.top) && r.top<Math.min(window.innerHeight,v.bottom);
      }
      return visible()?function(){if(!visible())pane.Scroll.update(row,true);}:null;
    }
    function syncContentScales(enabled,changed){
      var css=enabled?contentScaleIds.map(function(id){return contentScaleRules(id,Lampa.Storage.get(contentScalePrefix+id,'100'));}).join(''):'';
      var node=document.getElementById(contentScaleStyleId);
      if(node?node.textContent===css:!css)return;
      var anchor=enabled && contentScaleAnchor(changed);
      if(!css){if(node && node.parentNode)node.parentNode.removeChild(node);}
      else{
        if(!node){node=document.createElement('style');node.id=contentScaleStyleId;document.head.appendChild(node);}
        node.textContent=css;
      }
      if(anchor)anchor();
    }

    function playerGlassCSS(){
      var root='body.'+BODY_CLASS;
      var p=root+' .player';
      var rules=[];
      function add(selectors,decl){
        rules.push(selectors.split(',').map(function(sel){return p+' '+sel.trim();}).join(',')+'{'+decl+'}');
      }
      var glass='background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.045)) rgba(18,20,26,.49) !important; border:1px solid rgba(255,255,255,.23); box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(255,255,255,.055);';
      var pillGlass='background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.035)) rgba(14,16,22,.58) !important; border:1px solid rgba(255,255,255,.15); box-shadow:inset 0 1px 0 rgba(255,255,255,.12);';
      // Size player chrome independently of Lampa's catalogue font scale.
      // Set font sizes on native UI containers, not the player or video root:
      // subtitles and native video sizing must retain their own settings.
      var chrome='.player-panel,.player-info,.player-footer,.player-skip,.player-video__paused,.player-video__loader,.playback-info';
      add(chrome,'font-size:1.7vh !important; font-size:clamp(12px,min(1.7vh,1.1vw),38px) !important;');
      // Equivalent minimum/maximum for TV WebViews without CSS clamp/min.
      rules.push('@media (max-height: 705px){');
      add(chrome,'font-size:12px !important;');
      rules.push('}');
      rules.push('@media (min-height: 2236px){');
      add(chrome,'font-size:38px !important; font-size:clamp(12px,min(1.7vh,1.1vw),38px) !important;');
      rules.push('}');
      rules.push('@media (orientation: portrait){');
      add(chrome,'font-size:14px !important; font-size:clamp(14px,1.7vw,22px) !important;');
      rules.push('}');
      add('.player-video__overlay','background:transparent !important; background-image:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      add('.player-panel__body','padding:1.1em 3.2vw 1.4em !important; padding:1.1em min(3.2vw,4.2em) 1.4em !important;');
      add('.player-panel__apex','transform:translateY(-1.25em);');
      add('.player-panel__apex .player-next','display:none !important;');
      add('.player-panel.glass-player-torrent .player-panel__quality,.player-panel.glass-player-torrent .glass-player-quality-group,.player-panel__playlist-buttons.glass-player-next-empty','display:none !important;');
      add('.player-panel.glass-player-time-row .player-panel__line-one','align-items:center; margin-bottom:1em !important;');
      add('.player-panel.glass-player-time-row .player-panel__timeline','flex:1 1 0; min-width:0; margin:0 !important;');
      add('.player-panel.glass-player-time-row .player-panel__timenow','margin-right:.65em; flex:0 0 auto;');
      add('.player-panel.glass-player-time-row .player-panel__timeend','margin-left:.65em; flex:0 1 auto; min-width:0; text-align:right;');
      add('.player-panel.glass-player-time-row .player-panel__timenow,.player-panel.glass-player-time-row .player-panel__timeend','font-size:.87em; white-space:nowrap;');
      add('.player-panel__line-two','position:relative; z-index:3;');
      add('.player-panel__line-one','margin-bottom:.55em !important; font-weight:600; font-variant-numeric:tabular-nums; color:#fff;');
      add('.player-panel__timenow,.player-panel__timeend',pillGlass+' border-radius:999px; padding:.28em .65em; line-height:1.2;');
      add('.player-panel__timeline','height:.42em !important; border-radius:999px !important; background:rgba(255,255,255,.25) !important; box-shadow:inset 0 0 0 1px rgba(255,255,255,.15); margin-bottom:.8em !important;');
      add('.player-panel__peding','background:rgba(205,211,224,.53) !important;');
      add('.player-panel__position','background:#fff !important;');
      add('.player-panel__timeline.focus','outline:2px solid rgba(255,255,255,.88); outline-offset:3px; box-shadow:none !important;');
      add('.player-panel__position > div:after','width:.86em; height:.86em; font-size:1em;');
      add('.player-panel__time',pillGlass+' border-radius:999px !important; font-weight:600; font-variant-numeric:tabular-nums;');
      add('.player-panel__box-buttons',glass+' border-radius:999px !important; padding:.12em; position:relative;');
      add('.player-panel__box-buttons:hover,.player-panel__box-buttons:focus-within','z-index:5;');
      add('.player-panel__box-buttons + .player-panel__box-buttons','margin-left:.32em !important;');
      add('.player-panel .button','box-sizing:border-box; width:2.55em; height:2.55em; padding:.56em; border:1px solid transparent; border-radius:999px !important; color:#fff; transition:background .16s ease,color .16s ease,border-color .16s ease;');
      add('.player-panel .button svg','width:1.3em !important; height:1.3em !important;');
      var buttonFocus='background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,.15)) !important; border-color:rgba(255,255,255,.66) !important; color:#fff !important; outline:none; box-shadow:inset 0 1px 0 rgba(255,255,255,.22) !important;';
      add('.player-panel .button.focus,.player-panel .button.hover',buttonFocus);
      add('.player-panel .button:focus-visible',buttonFocus);
      add('.player-panel__playpause.button',glass+' font-size:1.3em !important; width:3em; height:3em;');
      add('.player-panel__playpause.button.focus,.player-panel__playpause.button.hover',buttonFocus);
      add('.player-panel__quality.button','font-weight:600; min-width:3em; padding:0 .72em !important;');
      add('.player-panel .button .tooltip',pillGlass+' top:auto !important; bottom:calc(100% + .55em); border-radius:999px; padding:.35em .65em; color:#fff !important; font-size:.78em; z-index:2;');
      add('.player-panel__volume-drop',glass+' border-radius:999px !important; padding:.3em; z-index:3;');
      add('.player-panel__volume-range','accent-color:#fff;');
      // Native hover reveals the slider (8em plus padding); tooltip is above it.
      add('.player-panel__volume:hover > .tooltip','bottom:calc(100% + 12.5em) !important; opacity:1;');
      add('.player-panel__volume:hover','z-index:6;');
      add('.player-panel__filename','font-weight:600;');
      add('.player-info__title','font-size:2.15em !important; line-height:1.2 !important; font-weight:700; letter-spacing:-.025em; color:#fff; text-shadow:0 1px 5px rgba(0,0,0,.8),0 2px 12px rgba(0,0,0,.58);');
      add('.player-info__values','font-variant-numeric:tabular-nums; line-height:1.45; color:#fff; margin-top:.85em;');
      add('.player-info__values > div:not(.value--pieces)',pillGlass+' border-radius:999px; padding:.2em .55em; margin-bottom:.25em;');
      add('.player-info__values .value--size span','background:transparent !important; padding:0 !important;');
      add('.player-info__time','top:1.65em;');
      add('.player-info__time-end','top:4.45em;');
      add('.player-info__time span,.player-info__time-end span',pillGlass+' border-radius:999px; padding:.22em .55em; font-variant-numeric:tabular-nums;');
      add('.player-info__values .value--pieces:not([data-glass-cache])','display:none !important;');
      add('.player-info__values .value--pieces > span','display:none !important;');
      add('.player-info__values .value--pieces[data-glass-cache]',pillGlass+' border-radius:999px; padding:.2em .6em; margin-bottom:.25em; color:#fff; white-space:nowrap;');
      add('.player-info__values .value--pieces[data-glass-cache]::before','content:attr(data-glass-cache); font-size:1.3em; font-weight:600; font-variant-numeric:tabular-nums;');
      add('.player-skip',glass+' border-radius:999px !important;');
      add('.player-video__paused,.player-video__loader','background-color:rgba(22,24,30,.49) !important; border:1px solid rgba(255,255,255,.23); box-shadow:inset 0 1px 0 rgba(255,255,255,.22);');
      add('.player-skip.focus,.player-skip.hover',buttonFocus);
      add('.player-next__thumbnail,.player-footer-card__poster img','border-radius:1em !important;');
      add('.player-footer',glass+' border-radius:1.4em 1.4em 0 0 !important; background-color:rgba(18,20,26,.83) !important;');
      add('.playback-info','background:linear-gradient(180deg,rgba(32,34,41,.93),rgba(12,14,20,.97)) !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      // Keep native controls and the two play/pause state wrappers. Icons are
      // local masks on their SVGs; unsupported engines retain native artwork.
      var icons={
        'playpause > div:first-child svg':'<path d="M7 4.5a1 1 0 0 1 1.5-.85l13 7.5a1 1 0 0 1 0 1.7l-13 7.5A1 1 0 0 1 7 19.5Z" fill="white" stroke="none"/>',
        'playpause > div:last-child svg':'<rect x="6" y="4" width="4.5" height="16" rx="1.4" fill="white" stroke="none"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.4" fill="white" stroke="none"/>',
        'playlist > svg':'<path d="M4 5h16M4 12h10M4 19h8"/><path d="m16 15 5 3-5 3Z" fill="white" stroke="none"/>',
        'next > svg':'<path d="m5 5 11 7-11 7Z" fill="white" stroke="none"/><path d="M19 5v14"/>',
        'prev > svg':'<path d="m19 5-11 7 11 7Z" fill="white" stroke="none"/><path d="M5 5v14"/>',
        'rprev > svg':'<path d="m11 5-8 7 8 7m9-14-8 7 8 7"/>',
        'rnext > svg':'<path d="m4 5 8 7-8 7m9-14 8 7-8 7"/>',
        'flow > svg':'<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',
        'subs > svg':'<rect x="3" y="4" width="18" height="14" rx="3"/><path d="m8 18 2 3 3-3M7 11h4m2 0h4m-10 3h7"/>',
        'tracks > svg':'<path d="M3 12v-2m4 6V8m5 11V5m5 11V8m4 6v-4"/>',
        'playinfo > svg':'<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".9" fill="white" stroke="none"/>',
        'settings > svg':'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="white"/><circle cx="15" cy="12" r="2" fill="white"/><circle cx="10" cy="18" r="2" fill="white"/>',
        'pip > svg':'<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="12" width="6" height="4" rx=".7" fill="white" stroke="none"/>',
        'volume > svg':'<path d="M4 9h4l5-4v14l-5-4H4Z" fill="white" stroke="none"/><path d="M16 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/>',
        'fullscreen > svg':'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
        'mobile-more > svg':'<circle cx="5" cy="12" r="1.7" fill="white" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="white" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="white" stroke="none"/>'
      };
      rules.push('@supports ((-webkit-mask-image: none) or (mask-image: none)){');
      Object.keys(icons).forEach(function(key){
        var selector='.player-panel__'+key;
        var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
        var mask='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
        add(selector,'background-color:currentColor !important; -webkit-mask:'+mask+' center / contain no-repeat; mask:'+mask+' center / contain no-repeat;');
        add(selector+' > *','opacity:0 !important;');
      });
      rules.push('}');
      // Preserve the native mobile/TV visibility classes and flex ordering.
      rules.push('@media (min-width: 791px) and (orientation: landscape){');
      add('.player-panel__left,.player-panel__right','flex:1 1 0; width:auto; min-width:0;');
      add('.player-panel__center','flex:0 0 auto; width:auto; margin:0 .65em;');
      add('.player-panel__right.player-panel__tv-visible','flex-wrap:wrap;');
      rules.push('}');
      rules.push('@media (max-width: 790px), (orientation: portrait){');
      add('.player-panel__body','padding:.85em 3vw 1em !important;');
      add('.player-panel .button','width:2.35em; height:2.35em;');
      add('.player-panel__playpause.button','width:2.7em; height:2.7em;');
      add('.player-panel .button .tooltip','font-size:.72em;');
      add('.player-panel__volume:hover > .tooltip','bottom:calc(100% + 14em) !important;');
      add('.player-panel.glass-player-time-row .player-panel__timeend','max-width:38%; white-space:normal; line-height:1.15;');
      rules.push('}');
      // One transport capsule on the left; native play/pause lives inside it.
      add('.glass-player-transport','display:flex; align-items:center; flex:0 0 auto;');
      add('.glass-player-transport .button','flex-shrink:0;');
      add('.glass-player-transport .player-panel__playpause.button','font-size:1em !important; width:3.05em; height:3.05em; margin:0 .12em;');
      add('.glass-player-transport .glass-player-seek svg','width:1.55em !important; height:1.55em !important; overflow:visible;');
      add('.glass-player-transport .glass-player-disabled','opacity:.32; cursor:default;');
      add('.player-panel.glass-player-transport-ready .player-panel__center,.player-panel.glass-player-transport-ready .player-panel__left .player-panel__next','display:none !important;');
      add('.player-panel.glass-player-transport-ready .player-panel__left','width:auto; flex:0 0 auto; min-width:0;');
      add('.player-panel.glass-player-transport-ready .player-panel__right','width:auto; flex:1 1 auto; min-width:0; margin-left:.6em;');
      add('.player-panel.glass-player-transport-ready .player-panel__line-two','flex-wrap:wrap; justify-content:space-between;');
      add('.player-panel.panel--norewind .glass-player-seek,.player-panel.panel--norewind .glass-player-restart','display:none !important;');
      // Keep comfortable tap targets in the native mobile layout only.
      rules.push(root+'.true--mobile .player .player-panel .button:not(.player-panel__quality){min-width:44px;min-height:44px;}');
      rules.push(root+'.true--mobile .player .player-info__title{font-size:1.8em !important;}');
      var hud='.player-panel.glass-player-hud';
      function h(sel,decl){add(sel.split(',').map(function(s){return hud+' '+s.trim();}).join(','),decl);}
      h('.player-panel__body','display:flex; flex-direction:column; padding:.75em 3.2vw 1em !important; padding:.75em 3.2vw calc(1em + env(safe-area-inset-bottom, 0px)) !important; background:linear-gradient(0deg,rgba(0,0,0,.40),rgba(0,0,0,.12) 65%,transparent);');
      h('.player-panel__apex','order:0; transform:none;');
      h('.glass-player-heading','order:1; max-width:88%; pointer-events:none; margin:0 0 .65em; color:#fff; text-shadow:0 1px 5px rgba(0,0,0,.8);');
      h('.glass-player-heading-meta','font-size:.98em; line-height:1.35; font-weight:600; margin-bottom:.2em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;');
      h('.glass-player-heading-title','font-size:2.25em; font-weight:700; line-height:1.12; letter-spacing:-.025em; overflow:hidden; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2;');
      h('.player-panel__line-two','order:2; justify-content:space-between; margin:0 0 .85em !important; min-width:0;');
      h('.player-panel__left,.player-panel__right','width:auto; min-width:0;');
      h('.player-panel__right','justify-content:flex-end; flex-wrap:wrap;');
      h('.player-panel__box-buttons','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      h('.player-panel__box-buttons + .player-panel__box-buttons','margin-left:0 !important;');
      h('.player-panel__box-buttons .button','margin:0 .28em;');
      h('.player-panel__left .button:first-child','margin-left:0;');
      h('.player-panel__right .player-panel__box-buttons:last-child .button:last-child','margin-right:0;');
      var circle='background:rgba(255,255,255,.15) !important; border:1px solid rgba(255,255,255,.29) !important; box-shadow:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important; border-radius:50% !important; width:2.75em; height:2.75em; padding:.65em; font-size:1em !important; color:white !important;';
      h('.button,.player-panel__playpause.button,.glass-player-transport .player-panel__playpause.button',circle);
      h('.button.focus,.button.hover,.player-panel__playpause.button.focus','background:rgba(255,255,255,.96) !important; border-color:#fff !important; color:#17191d !important; outline:none;');
      h('.button:focus-visible','background:rgba(255,255,255,.96) !important; border-color:#fff !important; color:#17191d !important; outline:none;');
      h('.button svg','width:1.25em !important; height:1.25em !important;');
      h('.player-panel__quality.button','width:auto !important; border-radius:999px !important; padding:0 .7em !important;');
      h('.player-panel__line-one','order:3; flex-wrap:wrap; position:relative; align-items:center; margin:0 !important;');
      h('.player-panel__line-one .player-panel__timeline','order:-1; flex:0 0 100%; width:100%; min-width:0; height:.34em !important; margin:0 0 .55em !important; background:rgba(255,255,255,.24) !important; box-shadow:inset 0 0 0 1px rgba(255,255,255,.3) !important;');
      h('.player-panel__position > div:after','display:block; width:2px; height:.66em; border-radius:1px;');
      h('.player-panel__timeline.focus .player-panel__position > div:after','width:.65em; height:.65em; border-radius:50%;');
      h('.player-panel__timenow,.player-panel__timeend','background:transparent !important; border:0 !important; box-shadow:none !important; border-radius:0; padding:0; font-size:.86em; line-height:1.3; color:#fff; font-weight:600; text-shadow:0 1px 4px rgba(0,0,0,.9);');
      h('.player-panel__line-one .player-panel__timenow','flex:0 0 100%; text-align:center; margin:0;');
      h('.player-panel__line-one .player-panel__timeend','position:absolute; bottom:0; right:0; max-width:43%; margin:0; text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;');
      h('.glass-player-details','order:4; display:flex; align-items:center;');
      h('.glass-player-details .glass-player-details-button:not(.hide)','width:auto !important; height:auto; min-height:1.8em; padding:.36em .9em !important; margin:.6em 0 0; border-radius:999px !important; font-size:.86em !important; background:rgba(255,255,255,.18) !important;');
      h('.glass-player-details .glass-player-details-button.focus,.glass-player-details .glass-player-details-button.hover','background:#fff !important; color:#17191d !important;');
      h('.glass-player-details-button > svg,.glass-player-details-button > .tooltip','display:none !important;');
      h('.glass-player-details-button::after','content:attr(data-glass-details-label); white-space:nowrap;');
      var info=p+'.glass-player-hud-root .player-info';
      function i(sel,decl){rules.push(info+' '+sel+'{'+decl+'}');}
      i('.player-info__body','display:flex; flex-direction:column; align-items:flex-end; padding:1.6em 3.2vw !important; color:#fff; text-shadow:0 1px 5px rgba(0,0,0,.9);');
      i('.player-info__title','display:none !important;');
      i('.player-info__line','order:2; display:block;');
      i('.player-info__time','position:absolute; top:1.35em; left:3.2vw; right:auto; margin:0; padding:0;');
      i('.player-info__time span','background:transparent !important; border:0 !important; box-shadow:none !important; border-radius:0; padding:0; font-size:1.9em; font-weight:700;');
      i('.player-info__time-end','position:static; text-align:right;');
      i('.player-info__time-end span','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0; font-size:.72em;');
      i('.player-info__values','order:1; max-width:68%; justify-content:flex-end; margin:0; line-height:1.45; font-size:.78em;');
      i('.player-info__values > div','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; margin:0 0 0 .65em;');
      i('.player-info__values > div > span','font-size:1em;');
      i('.player-info__values .value--name','max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;');
      i('.player-info__values .value--pieces[data-glass-cache]','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; margin:0 0 0 .65em;');
      i('.player-info__values .value--pieces[data-glass-cache]::before','font-size:1em;');
      i('.player-info__error','order:3; max-width:68%; text-align:right;');
      rules.push(root+'.mouse--controll '+info.slice(root.length+1)+' .player-info__time,'+root+'.true--mobile '+info.slice(root.length+1)+' .player-info__time{left:4.7em;}');
      rules.push(root+'.true--mobile '+p.slice(root.length+1)+' '+hud+' .glass-player-details{display:none !important;}');
      rules.push('@media (max-width: 790px), (orientation: portrait){');
      h('.glass-player-heading','max-width:100%;');
      h('.glass-player-heading-title','font-size:1.65em;');
      h('.glass-player-heading-meta','font-size:.88em;');
      h('.button,.player-panel__playpause.button,.glass-player-transport .player-panel__playpause.button','width:2.35em; height:2.35em;');
      h('.player-panel__line-one .player-panel__timenow','flex:0 0 auto; text-align:left;');
      h('.player-panel__line-one .player-panel__timeend','position:static; margin-left:auto; max-width:70%;');
      i('.player-info__time span','font-size:1.5em;');
      i('.player-info__values','max-width:52%;');
      rules.push('}');
      rules.push(root+' .media-loading--standalone .glass-preload-skip{box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center; min-height:44px; margin:1.15em auto 0; padding:.62em 1.65em; border:1px solid rgba(255,255,255,.32); border-radius:999px; background:rgba(255,255,255,.14); color:#fff; font-size:1.05em; font-weight:600; line-height:1.2; text-align:center; cursor:pointer; outline:none;}');
      rules.push(root+' .media-loading--standalone .glass-preload-skip.focus,'+root+' .media-loading--standalone .glass-preload-skip:hover,'+root+' .media-loading--standalone .glass-preload-skip:focus-visible{background:#fff; border-color:#fff; color:#17191d;}');
      rules.push('@media (max-height:480px){'+root+' .media-loading--standalone .glass-preload-skip{margin-top:.65em;padding:.45em 1.25em;}}');
      return rules.join('\n');
    }


    // Move only existing native nodes. The original controller references and
    // click/touch handlers remain intact; restore their positions on disable.
    var playerLayout=null, playerLayoutBound=false, playerSkin=true;
    var inputRoot=null, detachInput=null;
    // Space/desktop HUD recovery is a playback fix, not part of the skin.
    // One attachment per real active player, unchanged by a skin switch.
    function syncDesktopInput(root){
      if(root===inputRoot)return;
      if(detachInput)detachInput();
      inputRoot=root;detachInput=null;
      if(root && typeof window!=='undefined' && typeof document!=='undefined')
        detachInput=attachDesktopPlayerInput(root,Lampa,window,document,function(){return pluginEnabled()&&inputRoot===root;});
    }

    // Exact 15-second seek, independent of the native accelerating rewind
    // preference. Setting currentTime preserves pause/play state and native
    // timeupdate drives the original timeline and subtitle synchronization.
    function playerTransportAction(action,video,playlist){
      if(action==='next'){
        if(playlist&&playlist.canNext&&playlist.next&&playlist.canNext())playlist.next();
        return;
      }
      if(!video||typeof video.currentTime!=='number'||!isFinite(video.currentTime)||
        typeof video.duration!=='number'||!isFinite(video.duration)||video.duration<=0)return;
      if(action==='previous'&&video.currentTime<=3&&playlist&&playlist.prev&&playlist.position){
        if(playlist.active)playlist.active();
        if(playlist.position()>0){playlist.prev();return;}
      }
      var target=action==='previous'?0:video.currentTime+(action==='back15'?-15:15);
      if(action!=='previous'&&action!=='back15'&&action!=='forward15')return;
      try{video.currentTime=Math.max(0,Math.min(video.duration,target));}catch(e){}
    }
    function syncPlayerTransport(){
      var l=playerLayout;
      if(!l||!l.transportNext)return;
      var available=false;
      try{available=!!Lampa.PlayerPlaylist.canNext();}catch(e){}
      l.transportNext.classList.toggle('glass-player-disabled',!available);
      l.transportNext.classList.toggle('selector',available);
      l.transportNext.setAttribute('aria-disabled',available?'false':'true');
    }
    function installPlayerTransport(l,data){
      if(l.transport||data.iptv||data.iptv_player||!l.playlist||!Lampa.PlayerVideo||
        typeof Lampa.PlayerVideo.video!=='function'||!Lampa.PlayerPlaylist||
        typeof Lampa.PlayerPlaylist.canNext!=='function'||typeof Lampa.PlayerPlaylist.next!=='function'||
        typeof Lampa.PlayerPlaylist.prev!=='function'||typeof Lampa.PlayerPlaylist.position!=='function'||
        typeof $!=='function')return;
      var panel=l.panel,left=panel.querySelector('.player-panel__left');
      var play=panel.querySelector('.player-panel__playpause');
      if(!left||!play||!play.parentNode||!panel.ownerDocument)return;
      var doc=panel.ownerDocument,group=doc.createElement('div');
      group.className='player-panel__box-buttons glass-player-transport';
      var iconPrev='<path d="M5 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="m19 5-11 7 11 7Z" fill="currentColor"/>';
      var iconNext='<path d="M19 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="m5 5 11 7-11 7Z" fill="currentColor"/>';
      function seekIcon(back){
        return '<path d="'+(back?'M5 8a9 9 0 1 1-1 9M5 3v5h5':'M19 8a9 9 0 1 0 1 9M19 3v5h-5')+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="16" text-anchor="middle" font-family="Arial,sans-serif" font-size="8.5" font-weight="700" fill="currentColor">15</text>';
      }
      function make(action,label,svg,extra){
        var b=doc.createElement('div'),tip=doc.createElement('div');
        b.className='button selector glass-player-'+action+' '+extra;
        b.setAttribute('aria-label',label);
        b.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>';
        tip.className='tooltip';tip.textContent=label;b.appendChild(tip);
        $(b).on('hover:enter.glassPlayerTransport',function(){
          if(!pluginEnabled()||playerLayout!==l||b.classList.contains('glass-player-disabled'))return;
          if((action==='previous'||action==='back15'||action==='forward15')&&panel.classList.contains('panel--norewind'))return;
          try{playerTransportAction(action,Lampa.PlayerVideo.video(),Lampa.PlayerPlaylist);}catch(e){reportGlassIssue('playerTransportAction',e);}
        });
        group.appendChild(b);
        return b;
      }
      l.transport=group;l.playpause=play;l.playpauseParent=play.parentNode;l.playpauseNext=play.nextSibling;
      make('previous','В начало / предыдущая серия',iconPrev,'glass-player-restart');
      make('back15','Назад 15 сек',seekIcon(true),'glass-player-seek');
      group.appendChild(play);
      make('forward15','Вперёд 15 сек',seekIcon(false),'glass-player-seek');
      l.transportNext=make('next','Следующая серия',iconNext,'');
      left.insertBefore(group,left.firstChild);
      panel.classList.add('glass-player-transport-ready');
      syncPlayerTransport();
    }

    // Use existing playdata, not a second API request or a fabricated episode.
    function playerHudText(data,fallback){
      data=data||{};
      var card=data.card||{},series=String(card.name||data.first_title||'').trim();
      var title=String(card.title||card.name||data.first_title||fallback||data.title||'').trim();
      var ep=Number(data.episode),season=Number(data.season),episodeTitle=String(data.fname||data.title||'').trim();
      if(ep>0&&ep%1===0&&series){
        var prefix=String(ep);
        if(episodeTitle.indexOf(prefix+' / ')===0)episodeTitle=episodeTitle.slice(prefix.length+3);
        var code=(data.season!==null&&data.season!==undefined&&data.season!==''&&season>=0&&season%1===0?'S'+(season<10?'0':'')+season+' ':'')+'E'+(ep<10?'0':'')+ep;
        return {meta:series+'  |  '+code,title:episodeTitle&&episodeTitle!==series?episodeTitle:series};
      }
      return {meta:'',title:title||episodeTitle};
    }
    var playerDetailsControllerBound=false;
    function playerDetailsAvailable(){
      return !!(Lampa.PlayerFooter&&typeof Lampa.PlayerFooter.available==='function'&&Lampa.PlayerFooter.available()>0);
    }
    // Visual navigation follows the HUD: controls -> timeline -> details.
    // Keep the native rewind controller (left/right) and native player actions.
    function playerNavVisible(node){
      return !!(node&&node.classList&&!node.classList.contains('hide')&&
        node.classList.contains('selector')&&node.offsetParent!==null);
    }
    function playerNavTimeline(l){
      var node=l.panel.querySelector('.player-panel__timeline');
      return !l.panel.classList.contains('panel--norewind')&&playerNavVisible(node)?node:null;
    }
    function playerNavDetails(l){
      return playerDetailsAvailable()&&playerNavVisible(l.hudDetailsButton)?l.hudDetailsButton:null;
    }
    function playerNavCurrent(l){
      var focused=typeof Navigator!=='undefined'&&typeof Navigator.getFocusedElement==='function'?
        Navigator.getFocusedElement():null;
      return focused||l.panel.querySelector('.focus')||l.navFocused||null;
    }
    function playerNavFocus(l,row){
      var ctrl=Lampa.Controller,container,target;
      if(row==='timeline'){
        target=playerNavTimeline(l);container=l.panel.querySelector('.player-panel__line-one');
      }else if(row==='details'){
        target=playerNavDetails(l);container=l.hudDetails;
      }else{
        container=l.panel.querySelector('.player-panel__line-two');
        target=l.navLastButton;
        if(!playerNavVisible(target)||!container||!container.contains(target))
          target=l.panel.querySelector('.player-panel__playpause');
        if(!playerNavVisible(target)&&container&&container.querySelectorAll)
          target=Array.prototype.find.call(container.querySelectorAll('.selector'),playerNavVisible);
      }
      if(!target||!container)return false;
      ctrl.collectionSet(container,false,true);
      ctrl.collectionFocus(target,container,true);
      l.navRow=row;l.navFocused=target;
      return true;
    }
    function restorePlayerDetailsDown(l){
      if(!l)return;
      (l.navPatches||[]).forEach(function(p){
        if(p.controller[p.key]!==p.installed)return;
        if(p.own)p.controller[p.key]=p.previous;
        else delete p.controller[p.key];
      });
      l.navPatches=[];l.navControllers={};l.navRow=null;l.navFocused=null;
      l.navLastButton=null;l.navPending=null;
    }
    function playerNavRememberButton(l){
      var container=l.panel.querySelector('.player-panel__line-two'),node=playerNavCurrent(l);
      if(container&&node&&container.contains(node)&&playerNavVisible(node))l.navLastButton=node;
    }
    function playerNavSwitch(l,row){
      l.navPending=row;
      Lampa.Controller.toggle(row==='timeline'?'player_rewind':'player_panel');
      // toggle events are synchronous. Never carry a stale intent into a modal.
      l.navPending=null;
    }
    function playerNavHide(l){
      var skip=l.hudRoot.querySelector('.player-skip');
      // Preserve the native intro/outro action above the transport if active.
      if(playerNavVisible(skip)&&!skip.classList.contains('player-skip--preview')){
        Lampa.Controller.toggle('player_skip');return;
      }
      l.navLastButton=null;l.navRow=null;l.navFocused=null;
      if(Lampa.PlayerPanel&&typeof Lampa.PlayerPanel.toPlayer==='function')Lampa.PlayerPanel.toPlayer();
      else Lampa.Controller.toggle('player');
    }
    function syncPlayerDetailsDown(l,entered){
      var ctrl=Lampa.Controller;
      if(!l||!l.hudRoot||!ctrl||typeof ctrl.enabled!=='function'||
        typeof ctrl.collectionSet!=='function'||typeof ctrl.collectionFocus!=='function'||
        typeof ctrl.toggle!=='function')return;
      var active=ctrl.enabled(),name=active.name,c=active.controller;
      if((name!=='player_panel'&&name!=='player_rewind')||!c)return;
      if(!l.navControllers)l.navControllers={};
      if(!l.navPatches)l.navPatches=[];
      var fresh=l.navControllers[name]!==c;
      if(fresh){
        // Native show() re-registers controllers on each play item.
        l.navPatches=l.navPatches.filter(function(p){
          if(p.name!==name)return true;
          if(p.controller[p.key]===p.installed){
            if(p.own)p.controller[p.key]=p.previous;
            else delete p.controller[p.key];
          }
          return false;
        });
        l.navControllers[name]=c;
        function patch(key,action){
          var previous=c[key],installed=function(){
            if(!pluginEnabled()||playerLayout!==l||!l.hudRoot){
              if(typeof previous==='function')return previous.apply(this,arguments);
              return;
            }
            return action.apply(this,arguments);
          };
          l.navPatches.push({name:name,controller:c,key:key,previous:previous,own:Object.prototype.hasOwnProperty.call(c,key),installed:installed});
          c[key]=installed;
        }
        if(name==='player_panel'){
          patch('up',function(){
            if(l.navRow==='details'){
              if(playerNavTimeline(l))playerNavSwitch(l,'timeline');
              else playerNavFocus(l,'buttons');
            }else playerNavHide(l);
          });
          patch('down',function(){
            if(l.navRow==='details')return;
            playerNavRememberButton(l);
            if(playerNavTimeline(l))playerNavSwitch(l,'timeline');
            else if(playerNavDetails(l))playerNavFocus(l,'details');
          });
          ['left','right'].forEach(function(key){
            var original=c[key];
            patch(key,function(){
              if(l.navRow==='details')return;
              playerNavRememberButton(l);
              // Refresh only on a key press: tracks/next can become available.
              playerNavFocus(l,'buttons');
              if(typeof original==='function')original.apply(this,arguments);
              playerNavRememberButton(l);
            });
          });
        }else{
          patch('up',function(){playerNavSwitch(l,'buttons');});
          patch('down',function(){if(playerNavDetails(l))playerNavSwitch(l,'details');});
        }
      }
      if(entered||fresh){
        var row=name==='player_rewind'?'timeline':(l.navPending==='details'?'details':'buttons');
        if(name==='player_panel'&&!l.navPending)l.navLastButton=null;
        if(!playerNavFocus(l,row)&&name==='player_panel')playerNavFocus(l,'buttons');
      }
    }
    function bindPlayerDetailsController(){
      if(playerDetailsControllerBound||!Lampa.Controller||!Lampa.Controller.listener||
        typeof Lampa.Controller.listener.follow!=='function')return;
      playerDetailsControllerBound=true;
      Lampa.Controller.listener.follow('toggle',function(e){
        if(!e||!pluginEnabled()||!playerLayout)return;
        if(e.name==='player_panel'||e.name==='player_rewind'){
          try{syncPlayerDetailsDown(playerLayout,true);}catch(err){}
        }else if(e.name==='player'){
          playerLayout.navLastButton=null;playerLayout.navRow=null;playerLayout.navFocused=null;
        }
      });
    }
    function installPlayerDetails(l,body,doc){
      if(l.hudDetailsButton||!Lampa.PlayerFooter||typeof Lampa.PlayerFooter.available!=='function'||
        !Lampa.Controller||typeof Lampa.Controller.toggle!=='function'||typeof $!=='function')return;
      if(!playerDetailsAvailable())return;
      var slot=doc.createElement('div'),detail=doc.createElement('div');
      var lang=getUiLang(),label=lang==='ru'?'Сведения':lang==='uk'?'Відомості':lang==='be'?'Звесткі':'Details';
      slot.className='glass-player-details';
      detail.className='button selector glass-player-details-button';
      detail.setAttribute('data-glass-details-label',label);
      detail.setAttribute('aria-label',label);
      detail.setAttribute('role','button');
      $(detail).on('hover:enter.glassPlayerDetails',function(){
        if(pluginEnabled()&&playerLayout===l&&playerDetailsAvailable())Lampa.Controller.toggle('player_footer');
      });
      slot.appendChild(detail);body.appendChild(slot);
      l.hudDetails=slot;l.hudDetailsButton=detail;
    }

    function restorePlayerHud(l){
      if(!l||!l.hudRoot)return;
      function put(node,parent,anchor){if(node&&parent)parent.insertBefore(node,anchor&&anchor.parentNode===parent?anchor:null);}
      restorePlayerDetailsDown(l);
      if(l.hudDetailsButton&&typeof $==='function')$(l.hudDetailsButton).off('.glassPlayerDetails');
      var resolution=l.hudRoot.querySelector('.value--size');
      if(resolution)resolution.removeAttribute('data-glass-resolution-label');
      put(l.hudSubs,l.hudSubsParent,l.hudSubsNext);
      put(l.hudPlaylist,l.hudPlaylistParent,l.hudPlaylistNext);
      [l.hudHeading,l.hudDetails].forEach(function(node){if(node&&node.parentNode)node.parentNode.removeChild(node);});
      l.panel.classList.remove('glass-player-hud');
      l.hudRoot.classList.remove('glass-player-hud-root');
      l.hudRoot=l.hudHeading=l.hudMeta=l.hudTitle=l.hudDetails=l.hudDetailsButton=l.hudSubs=l.hudPlaylist=null;
    }
    function syncPlayerHud(l,root,data){
      if(!l||!root||!data||data.iptv||data.iptv_player||data.tv||!l.panel.classList.contains('glass-player-time-row')){
        restorePlayerHud(l);return;
      }
      var panel=l.panel,doc=panel.ownerDocument,body=panel.querySelector('.player-panel__body');
      var title=root.querySelector('.player-info__title'),controls=panel.querySelector('.player-panel__line-two');
      if(!doc||!body||!title||!controls||!root.querySelector('.player-info__time'))return;
      var text=playerHudText(data,title.textContent);
      if(!text.title){restorePlayerHud(l);return;}
      if(!l.hudRoot){
        l.hudRoot=root;
        var heading=doc.createElement('div'),meta=doc.createElement('div'),name=doc.createElement('div');
        heading.className='glass-player-heading';meta.className='glass-player-heading-meta';name.className='glass-player-heading-title';
        heading.appendChild(meta);heading.appendChild(name);
        body.insertBefore(heading,body.firstChild);
        l.hudHeading=heading;l.hudMeta=meta;l.hudTitle=name;
        var tracks=panel.querySelector('.player-panel__tracks'),subs=panel.querySelector('.player-panel__subs');
        if(l.playlist&&tracks&&l.playlist.parentNode===tracks.parentNode){
          l.hudPlaylist=l.playlist;l.hudPlaylistParent=l.playlist.parentNode;l.hudPlaylistNext=l.playlist.nextSibling;
          tracks.parentNode.insertBefore(l.playlist,tracks);
        }
        if(subs&&tracks&&subs.parentNode===tracks.parentNode){
          l.hudSubs=subs;l.hudSubsParent=subs.parentNode;l.hudSubsNext=subs.nextSibling;
          tracks.parentNode.insertBefore(subs,tracks.nextSibling);
        }
        root.classList.add('glass-player-hud-root');panel.classList.add('glass-player-hud');
      }
      installPlayerDetails(l,body,doc);
      syncPlayerDetailsDown(l,false);
      var resolution=root.querySelector('.value--size');
      if(resolution)resolution.setAttribute('data-glass-resolution-label',getUiLang()==='ru'?'Разр. ':'Res. ');
      if(l.hudMeta.textContent!==text.meta)l.hudMeta.textContent=text.meta;
      l.hudMeta.classList.toggle('hide',!text.meta);
      if(l.hudTitle.textContent!==text.title)l.hudTitle.textContent=text.title;
    }

    // Desktop physical input only. Give Lampa first chance to reveal its HUD;
    // use its own state machine (including the hide timer), never toggle DOM classes.
    function attachDesktopPlayerInput(root,L,w,d,live){
      if(!root || !root.addEventListener || !w || !w.addEventListener || !d || !L.PlayerPanel ||
        !L.PlayerVideo || typeof L.PlayerVideo.playpause!=='function')return;
      var desktop=!!w.electronAPI || /(?:Windows NT|Macintosh|X11|Linux x86_64)/i.test(w.navigator && w.navigator.userAgent || '');
      if(!desktop || L.Platform && L.Platform.tv && L.Platform.tv() ||
          !w.electronAPI && /Macintosh/i.test(w.navigator.userAgent) && w.navigator.maxTouchPoints>1)return;
      var pane=root.querySelector('.player-panel'),frame=null,disposed=false,held=false;
      if(!pane)return;
      function active(){
        if(disposed || !live() || !d.body.contains(root) || !L.Controller || !L.Controller.enabled)return '';
        if(d.body.classList.contains('selectbox--open') || d.body.classList.contains('keyboard-input--visible'))return '';
        var c=L.Controller.enabled(),n=c && c.name;
        return n==='player' || n==='player_panel' || n==='player_rewind' ? n : '';
      }
      function editable(node){
        return !!(node && (node.isContentEditable || node.closest &&
          node.closest('input,textarea,select,button,a[href],[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="dialog"]')));
      }
      function visible(){return pane.classList.contains('panel--visible') && root.classList.contains('player--panel-visible');}
      function show(){if(L.PlayerPanel.mousemove)L.PlayerPanel.mousemove();}
      function motion(e){
        // Lampa disables pointer events after a key press. The first mousemove
        // then targets HTML, not .player, even after its hit testing is restored.
        if(visible() || e.pointerType && e.pointerType!=='mouse' ||
           e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents || active()!=='player')return;
        if(!root.contains(e.target)){
          if(e.target!==d.documentElement && e.target!==d.body)return;
          var b=root.getBoundingClientRect();
          if(!(e.clientX>=b.left && e.clientX<b.right && e.clientY>=b.top && e.clientY<b.bottom))return;
        }
        show();
      }
      function key(e){
        var name=e.key,space=e.code==='Space'||name===' '||name==='Spacebar'||(!name && e.keyCode===32);
        if(!space && name!=='ArrowUp' && name!=='ArrowDown')return;
        if(e.defaultPrevented || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
          editable(e.target) || editable(d.activeElement))return;
        var controller=active();
        if(!controller)return;
        if(space){
          // Capture before the native document keydown, which also handles 32.
          e.preventDefault();e.stopImmediatePropagation();
          if(!held && !e.repeat){held=true;L.PlayerVideo.playpause();}
        }else if(controller==='player' && !visible() && frame===null && w.requestAnimationFrame){
          // Let native arrows select the correct row first. If they did
          // nothing, recover visibility only for this still-active player.
          frame=w.requestAnimationFrame(function(){
            frame=null;
            if(active()==='player' && !visible()){
              if(typeof L.PlayerPanel.toggle==='function')L.PlayerPanel.toggle();
              if(!visible())show();
            }
          });
        }
      }
      function up(e){if(e.code==='Space'||e.key===' '||e.key==='Spacebar'||e.keyCode===32)held=false;}
      function blur(){held=false;}
      w.addEventListener('mousemove',motion);
      w.addEventListener('keydown',key,true);w.addEventListener('keyup',up,true);w.addEventListener('blur',blur);
      return function(){
        disposed=true;if(frame!==null && w.cancelAnimationFrame)w.cancelAnimationFrame(frame);
        w.removeEventListener('mousemove',motion);
        w.removeEventListener('keydown',key,true);w.removeEventListener('keyup',up,true);w.removeEventListener('blur',blur);
      };
    }

    function restorePlayerLayout(){
      var l=playerLayout;
      if(!l)return;
      playerLayout=null;
      if(l.styleRoot && l.styleRoot.classList)l.styleRoot.classList.remove('tvd-native-player');
      restorePlayerHud(l);
      function put(node,parent,anchor){
        if(node&&parent)parent.insertBefore(node,anchor&&anchor.parentNode===parent?anchor:null);
      }
      if(l.transport){
        if(l.playpause)put(l.playpause,l.playpauseParent,l.playpauseNext);
        if(l.transport.parentNode)$(l.transport).remove();
        l.panel.classList.remove('glass-player-transport-ready');
      }
      if(l.playlist){
        put(l.playlist,l.playlistParent,l.playlistNext);
        l.playlist.classList.toggle('hide',l.playlistHidden);
        l.playlistParent.classList.remove('glass-player-next-empty');
      }
      if(l.timeline)put(l.timeline,l.timelineParent,l.timelineNext);
      if(l.qualityGroup)l.qualityGroup.classList.remove('glass-player-quality-group');
      l.panel.classList.remove('glass-player-torrent');
      l.panel.classList.remove('glass-player-time-row');
    }
    function syncPlayerPlaylistVisibility(){
      var l=playerLayout;
      if(!l||!l.playlist)return;
      var parent=l.playlistParent;
      l.playlist.classList.toggle('hide',l.playlistHidden||parent.classList.contains('hide'));
      var any=Array.prototype.some.call(parent.children,function(child){return !child.classList.contains('hide');});
      parent.classList.toggle('glass-player-next-empty',!any||!!l.transport);
      syncPlayerTransport();
    }
    function syncPlayerLayout(data){
      if(!pluginEnabled()||!data||data.iptv||data.iptv_player||data.tv){syncDesktopInput(null);restorePlayerLayout();return;}
      var render=Lampa.Player.render(), root=render&&render[0];
      var panel=root&&root.querySelector('.player-panel');
      if(!panel){syncDesktopInput(null);restorePlayerLayout();return;}
      syncDesktopInput(root);
      if(!playerSkin){restorePlayerLayout();return;}
      if(playerLayout&&playerLayout.panel!==panel)restorePlayerLayout();
      if(!playerLayout){
        var l={panel:panel,styleRoot:root};
        if(root.classList)root.classList.add('tvd-native-player');
        playerLayout=l;
        var line=panel.querySelector('.player-panel__line-one');
        var timeline=panel.querySelector('.player-panel__timeline');
        var end=line&&line.querySelector('.player-panel__timeend');
        if(line&&timeline&&end&&timeline.parentNode!==line){
          l.timeline=timeline;l.timelineParent=timeline.parentNode;l.timelineNext=timeline.nextSibling;
          line.insertBefore(timeline,end);
          panel.classList.add('glass-player-time-row');
        }
        var quality=panel.querySelector('.player-panel__quality');
        if(quality&&quality.parentNode&&quality.parentNode.children.length===1&&quality.parentNode.classList.contains('player-panel__box-buttons')){
          l.qualityGroup=quality.parentNode;
          l.qualityGroup.classList.add('glass-player-quality-group');
        }
        var playlist=panel.querySelector('.player-panel__playlist');
        var tracks=panel.querySelector('.player-panel__tracks');
        // If a legacy build does not expose playlist events, keep its original
        // placement rather than desynchronising its native availability.
        if(playlist&&tracks&&playlist.parentNode&&tracks.parentNode&&
           playlist.parentNode!==tracks.parentNode&&Lampa.PlayerPlaylist&&
           Lampa.PlayerPlaylist.listener&&Lampa.PlayerPlaylist.listener.follow){
          l.playlist=playlist;l.playlistParent=playlist.parentNode;l.playlistNext=playlist.nextSibling;
          l.playlistHidden=playlist.classList.contains('hide');
          tracks.parentNode.insertBefore(playlist,tracks.nextSibling);
        }
      }
      panel.classList.toggle('glass-player-torrent',!!data.torrent_hash);
      installPlayerTransport(playerLayout,data);
      syncPlayerPlaylistVisibility();
      syncPlayerHud(playerLayout,root,data);

    }
    function recoverPlayerLayout(error) {
      reportGlassIssue('syncPlayerLayout',error);
      try { restorePlayerLayout(); } catch(err) { reportGlassIssue('restorePlayerLayout',err); }
    }

    function bindPlayerLayout(){
      if(!Lampa.Player||!Lampa.Player.listener||!Lampa.Player.render||!Lampa.Player.playdata)return;
      bindPlayerDetailsController();
      if(!playerLayoutBound){
        playerLayoutBound=true;
        var sync=function(data){
          try { syncPlayerLayout(data); }
          catch(e) { recoverPlayerLayout(e); }
        };
        Lampa.Player.listener.follow('start',sync);
        Lampa.Player.listener.follow('ready',sync);
        Lampa.Player.listener.follow('destroy',function(){try{syncDesktopInput(null);restorePlayerLayout();}catch(e){reportGlassIssue('restorePlayerLayout',e);}});
        if(Lampa.PlayerPlaylist&&Lampa.PlayerPlaylist.listener&&Lampa.PlayerPlaylist.listener.follow){
          Lampa.PlayerPlaylist.listener.follow('set',function(){if(pluginEnabled())try{syncPlayerPlaylistVisibility();}catch(e){reportGlassIssue('syncPlayerPlaylistVisibility',e);}});
        }
      }
      try{syncPlayerLayout(Lampa.Player.playdata());}catch(e){recoverPlayerLayout(e);}
    }

    // Remember explicit audio choices only inside the same torrent and backend.
    // Native track setters are used; no polling, probing or transport requests.
    var PLAYER_AUDIO_REMEMBER_KEY = 'appletv_agnative_duplicate_player_audio_remember';
    var PLAYER_AUDIO_PREFS_KEY = 'appletv_agnative_duplicate_player_audio_prefs_v1';
    var playerAudioBound = false, playerAudioState = null;

    function playerAudioEnabled(){
      var value=Lampa.Storage.get(PLAYER_AUDIO_REMEMBER_KEY,true);
      return value!==false&&value!=='false'&&value!=='off'&&value!==0&&value!=='0';
    }
    function playerAudioScope(data){
      if(!data||data.iptv||data.iptv_player||data.tv||data.voiceovers&&data.voiceovers.length)return null;
      var hash=String(data.torrent_hash||'').trim().toLowerCase();
      if(!/^[a-f0-9]{40}$|^[a-f0-9]{64}$/.test(hash))return null;
      return {hash:hash,mode:String(data.url||'').indexOf('/gst/')>=0?'gst':'direct'};
    }
    function playerAudioText(value){
      if(typeof value!=='string'&&typeof value!=='number')return '';
      return String(value).trim().toLowerCase().replace(/\s+/g,' ').slice(0,180);
    }
    function playerAudioIdentity(track){
      if(!track||track.onSelect||track.src||track.playing!==undefined)return null;
      var name=playerAudioText(track.name),label=playerAudioText(track.label);
      if(name==='[ext]'||label.indexOf('[ext]')===0)return null;
      var lang=playerAudioText(track.language||track.lang).replace(/_/g,'-');
      var aliases={rus:'ru',eng:'en',ukr:'uk',bel:'be',deu:'de',ger:'de',fra:'fr',fre:'fr',spa:'es',jpn:'ja'};
      lang=aliases[lang]||lang;
      if(/^(und|unknown|неизвестно|undefined|0)$/.test(lang))lang='';
      // Generic names and numerical IDs are not evidence of the same dub.
      if(/^(?:(?:audio|track|аудио|дорожка)\s*#?\d*|\d+|unknown|неизвестно|original|оригинал)$/.test(name))name='';
      if(/^(?:(?:audio|track|аудио|дорожка)\s*#?\d*|\d+|unknown|неизвестно)$/.test(label))label='';
      if(!lang&&!label&&!name)return null;
      var extra=track.extra||{};
      return {lang:lang,label:label,name:name,codec:playerAudioText(extra.fourCC),channels:playerAudioText(extra.channels)};
    }
    function playerAudioMatch(tracks,identity){
      if(!identity||!Array.isArray(tracks))return null;
      var matches=[],languageCount=0;
      tracks.forEach(function(track){
        var id=playerAudioIdentity(track);
        if(!id)return;
        if(identity.lang&&id.lang===identity.lang)languageCount++;
        if(id.lang===identity.lang&&id.label===identity.label&&id.name===identity.name&&
           id.codec===identity.codec&&id.channels===identity.channels)matches.push(track);
      });
      // An unlabeled language alone is useful only if unambiguous in the
      // complete list. Never use the numeric index, even within one torrent.
      if(!identity.label&&!identity.name&&languageCount!==1)return null;
      return matches.length===1?matches[0]:null;
    }
    function playerAudioPrefs(){
      var items=Lampa.Storage.get(PLAYER_AUDIO_PREFS_KEY,[]);
      return Array.isArray(items)?items.filter(function(item){
        return item&&typeof item.hash==='string'&&item.identity&&(item.mode==='direct'||item.mode==='gst');
      }).slice(-100):[];
    }
    function playerAudioRead(scope){
      var items=playerAudioPrefs();
      for(var i=items.length-1;i>=0;i--)
        if(items[i].hash===scope.hash&&items[i].mode===scope.mode)return items[i].identity;
      return null;
    }
    function playerAudioSave(scope,identity){
      var items=playerAudioPrefs(),next=items.filter(function(item){return item.hash!==scope.hash||item.mode!==scope.mode;});
      if(identity)next.push({hash:scope.hash,mode:scope.mode,identity:identity});
      next=next.slice(-100);
      if(JSON.stringify(items)!==JSON.stringify(next))Lampa.Storage.set(PLAYER_AUDIO_PREFS_KEY,next);
    }
    function currentPlayerAudioState(data){
      if(!playerAudioState||playerAudioState.data!==data)playerAudioState={data:data,tracks:null,done:false};
      return playerAudioState;
    }
    function restorePlayerAudio(tracks){
      if(!pluginEnabled()||!Array.isArray(tracks)||!tracks.length)return;
      var data=Lampa.Player.playdata(),scope=playerAudioScope(data);
      if(!scope)return;
      var state=currentPlayerAudioState(data);
      state.tracks=tracks;
      if(!playerAudioEnabled()||state.done)return;
      var identity=playerAudioRead(scope),target=playerAudioMatch(tracks,identity);
      if(!target)return;
      // Guard against reentrant setTracks during a native GST switch.
      state.done=true;
      if(target.enabled===true||(target.enabled===undefined&&target.selected===true))return;
      try{
        target.enabled=true;
        tracks.forEach(function(track){
          if(track!==target){track.enabled=false;track.selected=false;}
        });
        target.selected=true;
      }catch(e){}
    }
    // Separate records keep old audio choices intact. Never persist URLs,
    // menu positions, track numbers, subtitle text or session references.
    var subtitlePrefsKey='appletv_agnative_duplicate_player_subtitle_prefs_v1',subtitleSession=null;
    function subtitleScope(data){
      if(!data || data.iptv || data.iptv_player || data.tv)return '';
      var hash=String(data.torrent_hash||'').trim().toLowerCase();
      return /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(hash)?hash:'';
    }
    function subtitleIdentity(t){
      if(!t || t.index===-1 || t.onSelect)return null;
      var lang=playerAudioText(t.language||t.lang).replace(/_/g,'-');
      var aliases={rus:'ru',eng:'en',ukr:'uk',bel:'be',deu:'de',ger:'de',fra:'fr',fre:'fr',spa:'es',jpn:'ja'};
      if(Object.prototype.hasOwnProperty.call(aliases,lang))lang=aliases[lang];
      if(!/^[a-z]{2,3}(-[a-z0-9]+)*$/.test(lang)||lang==='und')lang='';
      var label=playerAudioText(t.label);
      if(/[:][/][/]|[?]|^((mkv|track|subtitles?|дорожка|субтитры) *#? *)?\d+$/.test(label))label='';
      if(!lang&&!label)return null;
      var codec=playerAudioText(t._glassCodec || (t.ass?'ass':'')).replace(/^s_text\//,'');
      return {lang:lang,label:label,codec:codec};
    }
    function subtitleMatch(list,id){
      if(!id || id.off)return null;
      var matches=list.filter(function(t){
        var a=subtitleIdentity(t);
        return a && a.lang===id.lang && a.label===id.label && (!id.codec || !a.codec || a.codec===id.codec);
      });
      return matches.length===1?matches[0]:null;
    }
    function subtitlePrefs(){
      var a=Lampa.Storage.get(subtitlePrefsKey,[]);
      return Array.isArray(a)?a.filter(function(x){return x && x.choice && typeof x.hash==='string';}).slice(-100):[];
    }
    function rememberSubtitle(menu,data){
      var state=subtitleSession,select=menu.onSelect;
      if(!state || state.data!==data || !playerAudioEnabled() || menu.__glassRememberSub ||
         typeof select!=='function' || !menu.items.some(function(t){return t && t.index!==-1 && state.items.indexOf(t)>=0;}))return;
      menu.__glassRememberSub=true;
      menu.onSelect=function(t){
        var result=select.apply(this,arguments);
        if(!t || !pluginEnabled() || state!==subtitleSession || Lampa.Player.playdata()!==data ||
           !playerAudioEnabled() || menu.items.indexOf(t)<0)return result;
        try{
          var choice=t.index===-1?{off:true}:subtitleIdentity(t);
          if(t.index!==-1 && subtitleMatch(state.items,choice)!==t)choice=null;
          var old=subtitlePrefs(),next=old.filter(function(x){return x.hash!==state.hash;});
          if(choice)next.push({hash:state.hash,choice:choice});
          next=next.slice(-100);
          if(JSON.stringify(old)!==JSON.stringify(next))Lampa.Storage.set(subtitlePrefsKey,next);
        }catch(e){}
        return result;
      };
    }
    function restoreSubtitle(items){
      if(!pluginEnabled() || !Array.isArray(items))return;
      var data=Lampa.Player.playdata(),hash=subtitleScope(data);
      if(!hash || !items.length){subtitleSession=null;return;}
      if(subtitleSession && subtitleSession.data===data && subtitleSession.items===items)return;
      subtitleSession={data:data,hash:hash,items:items};
      if(!playerAudioEnabled())return;
      var prefs=subtitlePrefs(),choice;
      for(var i=prefs.length-1;i>=0;i--)if(prefs[i].hash===hash){choice=prefs[i].choice;break;}
      if(!choice)return;
      var target=subtitleMatch(items,choice);
      if(!choice.off && !target)return;
      items.forEach(function(t){
        if(t && t!==target && !t.onSelect){t.mode='disabled';t.selected=t.index===-1 && !!choice.off;}
      });
      if(target){target.selected=true;target.mode='showing';}
      if(Lampa.PlayerPanel.listener && Lampa.PlayerPanel.listener.send)
        Lampa.PlayerPanel.listener.send('subsview',{status:!!target});
      if(target && target._glassMkv && typeof integratedMkvSubtitles!=='undefined' && integratedMkvSubtitles)
        integratedMkvSubtitles.restore(target);
    }
    function playerAudioLabels(){
      var lang=getUiLang();
      return lang==='ru'?['Запоминать озвучку и субтитры','Только для этой раздачи']:
        lang==='uk'?['Запам’ятовувати озвучення й субтитри','Лише для цієї роздачі']:
        lang==='be'?['Запамінаць агучванне і субцітры','Толькі для гэтай раздачы']:
        ['Remember audio and subtitles','For the same torrent only'];
    }
    function playerAudioSelectMenu(menu){
      if(!pluginEnabled()||!menu||!Array.isArray(menu.items)||!Lampa.Lang||typeof Lampa.Lang.translate!=='function')return;
      var data=Lampa.Player.playdata();
      if(!data||data.iptv||data.iptv_player||data.tv)return;
      var lang=Lampa.Lang;
      if(menu.title===lang.translate('player_subs'))return rememberSubtitle(menu,data);
      if(menu.title===lang.translate('title_settings')&&['size','speed','share','subs'].every(function(method){
        return menu.items.some(function(item){return item&&item.method===method;});
      })){
        if(menu.items.some(function(item){return item&&item.method==='glass_remember_audio';}))return;
        var labels=playerAudioLabels();
        menu.items.push({method:'glass_remember_audio',title:labels[0],subtitle:labels[1],
          checkbox:true,checked:playerAudioEnabled(),onCheck:function(item){
            if(!pluginEnabled()||Lampa.Player.playdata()!==data)return;
            Lampa.Storage.set(PLAYER_AUDIO_REMEMBER_KEY,!!item.checked);
            // Do not change audio while the user is in the settings menu.
            currentPlayerAudioState(data).done=true;
          }});
        return;
      }
      var scope=playerAudioScope(data),state=playerAudioState;
      if(!scope||!playerAudioEnabled()||!state||state.data!==data||state.tracks!==menu.items||
         menu.title!==lang.translate('player_tracks')||typeof menu.onSelect!=='function'||menu.__glassRememberAudio)return;
      menu.__glassRememberAudio=true;
      var nativeSelect=menu.onSelect;
      menu.onSelect=function(track){
        var result=nativeSelect.apply(this,arguments);
        if(!pluginEnabled()||!playerAudioEnabled()||Lampa.Player.playdata()!==data||playerAudioState!==state)return result;
        try{
          if(menu.items.indexOf(track)<0)return result;
          state.done=true;
          var id=playerAudioIdentity(track);
          // A manual ambiguous/external choice invalidates the old preference
          // instead of silently restoring a different dub next time.
          playerAudioSave(scope,playerAudioMatch(menu.items,id)===track?id:null);
        }catch(e){}
        return result;
      };
    }
    function bindPlayerAudioMemory(){
      if(playerAudioBound||!Lampa.Player||typeof Lampa.Player.playdata!=='function'||!Lampa.Player.listener||
         !Lampa.PlayerPanel||typeof Lampa.PlayerPanel.setTracks!=='function'||
         !Lampa.Select||!Lampa.Select.listener||typeof Lampa.Select.listener.follow!=='function')return;
      var panel=Lampa.PlayerPanel,nativeSet=panel.setTracks;
      panel.setTracks=function(tracks){
        var result=nativeSet.apply(this,arguments);
        try{restorePlayerAudio(tracks);}catch(e){reportGlassIssue('restorePlayerAudio',e);}
        return result;
      };
      playerAudioBound=true;
      if(Lampa.PlayerVideo && Lampa.PlayerVideo.listener && Lampa.PlayerVideo.listener.follow)
        Lampa.PlayerVideo.listener.follow('subs',function(e){
          try{
            if(typeof integratedMkvSubtitles!=='undefined' && integratedMkvSubtitles && integratedMkvSubtitles.ownsMenu() && e && e.subs &&
               !e.subs.some(function(t){return t && t._glassMkv;}))return;
            restoreSubtitle(e && e.subs);
          }catch(err){}
        });
      Lampa.Player.listener.follow('start',function(){playerAudioState=null;subtitleSession=null;});
      Lampa.Player.listener.follow('destroy',function(){playerAudioState=null;subtitleSession=null;});
      Lampa.Select.listener.follow('preshow',function(e){try{playerAudioSelectMenu(e&&e.active);}catch(err){}});
    }

    // Reuse the native /cache and /gst/.../heartbeat responses. No polling,
    // extra requests, changes to TorrServer or interception of native callbacks.
    function formatPlayerCache(data){
      if(!data||typeof data.Filled!=='number'||typeof data.Capacity!=='number'||
        !isFinite(data.Filled)||!isFinite(data.Capacity)||data.Filled<0||data.Capacity<=0)return '';
      var mib=1024*1024;
      return Math.round(data.Filled/mib)+'/'+Math.round(data.Capacity/mib)+' МБ ('+Math.round(data.Filled/data.Capacity*100)+'%)';
    }
    function playerTorrentStat(data,ru){
      var t=data&&(data.Torrent||data);
      if(!t||typeof t!=='object')return null;
      function count(v){return typeof v==='number'&&isFinite(v)&&v>=0?String(Math.floor(v)):'—';}
      function number(v){return String(Math.round(v*100)/100);}
      var speed=t.download_speed,rate=typeof speed==='number'&&isFinite(speed)&&speed>=0?
        number(speed*8/1000000)+(ru?' Мбит/с (':' Mbps (')+number(speed/1000000)+(ru?' МБ/с)':' MB/s)'):'';
      var hasPeers=['active_peers','total_peers','connected_seeders'].some(function(k){return typeof t[k]==='number'&&isFinite(t[k])&&t[k]>=0;});
      var status=typeof t.stat_string==='string'&&t.stat_string.trim()?t.stat_string.trim().slice(0,60):'';
      return {label:(status|| (ru?'Статус торрента':'Torrent status'))+' | '+(ru?'Пиры·Сиды ':'Peers·Seeds '),
        peers:hasPeers?count(t.active_peers)+' / '+count(t.total_peers)+' · '+count(t.connected_seeders):'',speed:rate};
    }
    function compactPlayerCache(value,ru){
      if(!value)return '';
      var m=value.match(/^(\d+)\/\d+ МБ \((\d+)%\)$/);
      return m?(ru?'| Кэш ':'| Cache ')+m[1]+(ru?' МБ (':' MB (')+m[2]+'%)':'';
    }
    function bindPlayerCache(){
      if(playerCacheBound||!Lampa.Player||!Lampa.Player.listener||!Lampa.Player.render||
        !Lampa.Player.playdata||!Lampa.Torserver||!Lampa.Torserver.url||!Lampa.Listener||typeof WeakMap==='undefined')return;
      playerCacheBound=true;
      var pending=new WeakMap(), generation=0, seq=0, latest=0,latestStat=0;
      function russian(){return typeof getUiLang!=='function'||getUiLang()==='ru';}
      function attr(selector,key,value){
        try{var render=Lampa.Player.render(),node=render&&render.find&&render.find(selector)[0];if(!node)return;
          if(value){if(node.getAttribute(key)!==value)node.setAttribute(key,value);}else node.removeAttribute(key);
        }catch(e){}
      }
      function writeStat(data){
        var stat=playerTorrentStat(data,russian());
        attr('.player-info__values .value--stat','data-glass-peers',stat&&stat.peers);
        attr('.player-info__values .value--stat','data-glass-peers-label',stat&&stat.peers&&stat.label);
        attr('.player-info__values .value--speed','data-glass-speed',stat&&stat.speed&&('| '+stat.speed));
      }
      function write(value){
        try{
          var render=Lampa.Player.render();
          var node=render&&render.find&&render.find('.player-info__values .value--pieces')[0];
          if(!node)return;
          if(value){if(node.getAttribute('data-glass-cache')!==value)node.setAttribute('data-glass-cache',value);}
          else node.removeAttribute('data-glass-cache');
          attr('.player-info__values .value--pieces','data-glass-cache-compact',compactPlayerCache(value,russian()));
        }catch(e){}
      }
      function reset(){generation++;latest=0;latestStat=0;write('');writeStat(null);}
      Lampa.Player.listener.follow('start',reset);
      Lampa.Player.listener.follow('destroy',reset);
      Lampa.Listener.follow('request_before',function(e){
        if(!pluginEnabled()||!e||!e.params)return;
        try{
          var work=Lampa.Player.playdata(), params=e.params, hash=work&&work.torrent_hash;
          if(!hash||typeof params.url!=='string')return;
          hash=String(hash).toLowerCase();
          var base=String(Lampa.Torserver.url()).replace(/\/+$/,'');
          if(!base)return;
          var match=false,kind='cache';
          if(params.url===base+'/cache'){
            var post=typeof params.post_data==='string'?JSON.parse(params.post_data):params.post_data;
            match=post&&post.action==='get'&&String(post.hash||'').toLowerCase()===hash;
          }else if(params.url.indexOf(base+'/gst/')===0){
            match=params.url.slice(base.length+5).toLowerCase()===hash+'/heartbeat';kind='both';
          }else if(typeof work.url==='string'&&work.url.indexOf(base+'/stream/')===0){
            var statUrl=work.url.replace(/&(preload|play)(?=&|$)/,'&stat');
            match=statUrl!==work.url&&params.url===statUrl;kind='stat';
          }
          if(match)pending.set(params,{work:work,hash:hash,generation:generation,seq:++seq,kind:kind});
        }catch(err){}
      });
      function finish(e,failed){
        if(!e||!e.params)return;
        var request=pending.get(e.params);
        if(!request)return;
        pending.delete(e.params);
        if(!pluginEnabled()||request.generation!==generation||Lampa.Player.playdata()!==request.work)return;
        var data=e.data,t=data&&(data.Torrent||data);
        if((data&&data.Hash&&String(data.Hash).toLowerCase()!==request.hash)||(t&&t.Hash&&String(t.Hash).toLowerCase()!==request.hash))return;
        if(request.kind!=='stat'&&request.seq>=latest){latest=request.seq;write(failed?'':formatPlayerCache(data));}
        if(request.kind!=='cache'&&request.seq>=latestStat){latestStat=request.seq;writeStat(failed?null:data);}
      }
      Lampa.Listener.follow('request_secuses',function(e){try{finish(e,false);}catch(err){}});
      Lampa.Listener.follow('request_error',function(e){try{finish(e,true);}catch(err){}});
    }
    var playerCacheBound=false;
    // BEGIN PRELOAD SKIP
    // Native Torrent.preload keeps its continuation private. The verified
    // native completion handler already proceeds when preload size is absent.
    // Invoke that local continuation only on an explicit skip; do not modify
    // responses, fake progress, issue another request or recreate Player.play.
    var torrentPreloadSkipBound=false,torrentPreloadSkip=null;

    function torrentPreloadUrl(options){
      var data=options&&options.media;
      if(!data||!data.torrent_hash||typeof data.url!=='string'||!Lampa.Torserver||typeof Lampa.Torserver.url!=='function')return '';
      var base=String(Lampa.Torserver.url()||'').replace(/\/+$/,'');
      var url=data.url,query=url.indexOf('?');
      if(!base||url.indexOf(base+'/stream/')!==0||query<0)return '';
      var fields=url.slice(query+1).split('&'),link='',index='';
      fields.forEach(function(field){
        if(field.indexOf('link=')===0)link=field.slice(5);
        if(field.indexOf('index=')===0)index=field.slice(6);
      });
      if(fields.indexOf('preload')<0||fields.indexOf('play')>=0||fields.indexOf('stat')>=0||!/^\d+$/.test(index))return '';
      try{if(decodeURIComponent(link).toLowerCase()!==String(data.torrent_hash).toLowerCase())return '';}catch(e){return '';}
      return url;
    }

    function stopPreloadSkipCapture(state){
      if(state&&state.capture){
        try{Lampa.Listener.remove('request_before',state.capture);}catch(e){}
        state.capture=null;
      }
    }

    function clearTorrentPreloadSkip(resetFocus){
      var state=torrentPreloadSkip;
      if(!state)return;
      torrentPreloadSkip=null;
      stopPreloadSkipCapture(state);
      if(state.controller&&state.patches){
        state.patches.forEach(function(p){
          if(state.controller[p.key]!==p.installed)return;
          if(p.own)state.controller[p.key]=p.previous;
          else delete state.controller[p.key];
        });
      }
      if(state.button&&state.button.parentNode)state.button.parentNode.removeChild(state.button);
      if(state.buttonRow&&state.buttonRow.parentNode)state.buttonRow.parentNode.removeChild(state.buttonRow);
      state.finish=null;state.request=null;
      if(resetFocus&&state.controller){
        try{
          var active=Lampa.Controller.enabled();
          if(active.name==='loading'&&active.controller===state.controller)Lampa.Controller.clear();
        }catch(e){}
      }
    }

    function skipTorrentPreload(state){
      if(torrentPreloadSkip!==state||state.claimed||!state.finish||!pluginEnabled())return;
      var active=Lampa.Controller.enabled();
      if(active.name!=='loading'||active.controller!==state.controller||!state.button||
        !state.button.parentNode||!state.layer.parentNode)return;
      state.claimed=true;
      var finish=state.finish,request=state.request;
      try{
        // No preload_size is the native "no wait" branch. Only this private
        // request callback receives the control signal; server metrics stay real.
        finish.call(request,{});
      }catch(e){}
      if(torrentPreloadSkip===state){
        // Unsupported/new native implementation: leave its original loading
        // controller and cancel path intact rather than launching a second player.
        clearTorrentPreloadSkip(true);
        try{if(Lampa.Noty&&Lampa.Noty.show)Lampa.Noty.show(getUiLang()==='ru'?'Не удалось пропустить предзагрузку':'Unable to skip preloading');}catch(e){}
      }
    }

    function mountTorrentPreloadSkip(state){
      if(torrentPreloadSkip!==state||!pluginEnabled()||!state.finish||!state.layer.parentNode)return false;
      var ctrl=Lampa.Controller,active=ctrl.enabled();
      if(active.name!=='loading'||!active.controller||typeof active.controller.back!=='function')return false;
      var content=state.layer.querySelector('.media-loading__content');
      if(!content)return false;
      var button=document.createElement('div'),lang=getUiLang();
      var label=lang==='ru'?'Пропустить':lang==='uk'?'Пропустити':lang==='be'?'Прапусціць':'Skip';
      button.className='selector glass-preload-skip';
      button.setAttribute('role','button');button.setAttribute('aria-label',label);
      button.textContent=label;
      state.button=button;state.controller=active.controller;state.patches=[];
      function patch(key,fn){
        var c=state.controller;
        state.patches.push({key:key,own:Object.prototype.hasOwnProperty.call(c,key),previous:c[key],installed:fn});
        c[key]=fn;
      }
      function focus(){
        if(torrentPreloadSkip!==state)return;
        ctrl.collectionSet(state.layer);
        ctrl.collectionFocus(button,state.layer);
      }
      var skip=function(){skipTorrentPreload(state);};
      // Native Loading cancels on directional keys. With one actionable
      // button, directions keep focus, OK starts playback, Back still cancels.
      patch('toggle',focus);
      patch('enter',skip);
      ['up','down','left','right'].forEach(function(key){patch(key,focus);});
      $(button).on('hover:enter.glassPreloadSkip',skip);
      $(button).on('click.glassPreloadSkip',function(e){
        // The entire native loading layer is a cancel target on click.
        e.stopPropagation();
        skip();
      });
      var status=state.layer.querySelector('.media-loading__status');
      if(status){
        // Dedicated last row, not an incidental wrap of the status values.
        var row=document.createElement('div');
        row.className='glass-preload-skip-row';
        state.buttonRow=row;
        row.appendChild(button);
        status.appendChild(row);
      }else content.appendChild(button);
      focus();
      return true;
    }

    function bindTorrentPreloadSkip(){
      if(torrentPreloadSkipBound||!Lampa.Loading||typeof Lampa.Loading.start!=='function'||
        typeof Lampa.Loading.stop!=='function'||!Lampa.Listener||typeof Lampa.Listener.follow!=='function'||
        typeof Lampa.Listener.remove!=='function'||!Lampa.Controller||typeof Lampa.Controller.enabled!=='function'||
        typeof Lampa.Controller.collectionSet!=='function'||typeof Lampa.Controller.collectionFocus!=='function'||
        typeof Lampa.Controller.clear!=='function'||typeof $!=='function')return;
      var loading=Lampa.Loading,nativeStart=loading.start,nativeStop=loading.stop;
      loading.start=function(cancel,text,options){
        clearTorrentPreloadSkip(true);
        var result=nativeStart.apply(this,arguments);
        if(!pluginEnabled())return result;
        try{
          var url=torrentPreloadUrl(options),active=Lampa.Controller.enabled();
          if(!url||active.name!=='loading'||!document.body)return result;
          var layer=document.body.querySelector('.media-loading--standalone');
          if(!layer||!layer.querySelector('.media-loading__content'))return result;
          var state={url:url,layer:layer,claimed:false};
          torrentPreloadSkip=state;
          state.capture=function(e){
            if(torrentPreloadSkip!==state)return;
            var params=e&&e.params;
            if(!params||params.url!==state.url||params.post_data||typeof params.complite!=='function')return;
            stopPreloadSkipCapture(state);
            state.finish=params.complite;state.request=params;
            try{if(!mountTorrentPreloadSkip(state))clearTorrentPreloadSkip(true);}
            catch(err){clearTorrentPreloadSkip(true);}
          };
          // Only during this loading session, until its first matching native
          // /stream?...&preload request. No permanent network listener.
          Lampa.Listener.follow('request_before',state.capture);
        }catch(e){clearTorrentPreloadSkip(true);}
        return result;
      };
      loading.stop=function(){
        clearTorrentPreloadSkip(false);
        return nativeStop.apply(this,arguments);
      };
      torrentPreloadSkipBound=true;
    }
    // END PRELOAD SKIP

    // BEGIN MKV SUBTITLE FALLBACK
    // Opt-in MKV source for the native Lampa subtitle button.
    function createMkvSubtitleFallback(L, win, doc, enabled) {
      if(!L || win.lampaMkvSubtitles || !win.TextDecoder || !win.fetch || !win.AbortController || !win.URL ||
         !L.PlayerVideo || typeof L.PlayerVideo.video!=='function' || !L.PlayerVideo.listener ||
         !L.Player || !L.Player.listener || !L.Select || !L.Select.listener || !L.Lang || !L.Storage) return null;
      var key='glass_duplicate_mkv_subtitles',player=L.Player.listener;
      if(typeof player.send!=='function' || typeof L.Player.playdata!=='function' ||
         typeof L.Storage.set!=='function' || typeof L.Storage.get!=='function')return null;
      var messages={
        ru:['Искать субтитры в MKV через Glass','Для всех раздач MKV вместо штатного поиска. Язык выбирается кнопкой «Субтитры».','В файле не найдены текстовые субтитры','Не удалось прочитать субтитры MKV. Повторите поиск переключателем в меню плеера.','Штатный поиск запустится при следующем открытии видео','Выберите доступные штатные субтитры кнопкой «Субтитры»'],
        uk:['Шукати субтитри в MKV через Glass','Для всіх MKV замість штатного пошуку. Мову можна вибрати кнопкою «Субтитри».','У файлі не знайдено текстових субтитрів','Не вдалося прочитати субтитри MKV. Повторіть пошук перемикачем у меню плеєра.','Штатний пошук запуститься під час наступного відкриття відео','Виберіть доступні штатні субтитри кнопкою «Субтитри»'],
        be:['Шукаць субцітры ў MKV праз Glass','Для ўсіх MKV замест штатнага пошуку. Мову выбірайце кнопкай «Субцітры».','Тэкставыя субцітры не знойдзены','Не ўдалося прачытаць субцітры MKV. Паўтарыце пошук пераключальнікам у меню плэера.','Штатны пошук запусціцца пры наступным адкрыцці відэа','Выберыце даступныя штатныя субцітры кнопкай «Субтытры»'],
        en:['Find MKV subtitles with Glass','Replace the default search for all MKV torrents. Choose a language with the Subtitles button.','No indexed text subtitles found','Could not read MKV subtitles. Retry using the switch in the player menu.','Default search resumes next time you open a video','Choose an available native track using the Subtitles button']
      };
      function label(i){
        var lang=typeof getUiLang==='function'?getUiLang():L.Storage.get('language','ru');
        return (messages[lang]||messages.en)[i];
      }
      function notify(i){if(L.Noty && L.Noty.show)L.Noty.show(label(i));}
      function preferred(){
        var v=L.Storage.get(key,false);
        return v===true || v==='true' || v===1 || v==='1';
      }
      var decoder=new win.TextDecoder('utf-8'), active=null, publishing=false, serial=0, recovery=null, lastAuto=null;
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
        request.timer=setTimeout(function(){abort.abort();},s.published?6000:15000);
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
      function stop(restore){
        if(recovery){var net=recovery;recovery=null;try{net.clear();}catch(e){}}
        var s=active;
        if(!s)return;
        active=null;
        clearChoice(s);
        if(restore && s.published && L.PlayerVideo.video()===s.video && doc.body.contains(s.video)){
          publish(s.previous || nativeList(s.video));
        }
      }
      function stale(s){
        if(valid(s))return false;
        if(active===s)stop(false);
        return true;
      }
      function manualRowRetry(row,track){return row.readFailed && row.epoch!==(track.epoch||0);}
      function loadRow(s,row,track){
        if(manualRowRetry(row,track))row.attempts=0;
        row.epoch=track.epoch||0;row.readFailed=false;
        row.attempts=(row.attempts||0)+1;
        row.retry=Date.now()+1800;
        var request=read(s,row.offset,8192);
        if(s.request)s.request.row=row;
        request.then(function(b){
          if(!valid(s) || s.selected!==track)return;
          var item=parseBlock(b,row,track,s.scale);
          if(item){row.text=item.text;row.end=item.end;row.loaded=true;track.lookback=Math.max(track.lookback||60000,item.end-row.time);}
          tick(s);
        },function(err){
          if(valid(s) && s.selected===track && !/^(?:Range unavailable|Range length|Inactive MKV)$/.test(err && err.message))
            row.readFailed=true;
        });
      }
      function tick(s){
        if(!s.selected || stale(s))return;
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
          if(!row.loaded && potentialEnd>now && (!row.attempts || row.attempts<2 && Date.now()>row.retry || manualRowRetry(row,track)) &&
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
      function choose(s,item,manualRetry){
        if(stale(s))return;
        clearChoice(s);
        var track=s.list.find(function(t){return item && item._glassMkv && item._glassSession===s.id && t.index===item.index;});
        if(!track)return;
        if(manualRetry)track.epoch=(track.epoch||0)+1;
        nativeList(s.video).forEach(function(t){if(t.mode==='showing' || t.selected){t.mode='disabled';t.selected=false;}});
        s.selected=track;
        s.tick=function(){tick(s);};
        s.seek=function(){stopRead(s);if(s.node){s.node.textContent='';s.node.style.display='none';}};
        s.video.addEventListener('timeupdate',s.tick);
        s.video.addEventListener('seeking',s.seek);
        s.video.addEventListener('seeked',s.tick);
        tick(s);
      }
      // Lampa does not expose a subtitle-only ready event. Recover once through
      // TorrServer's native list and Player.subtitles without replaying ready,
      // changing the saved source, accepting arbitrary track URLs, or restarting video.
      function recoverNative(s,reason){
        if(s.manual || !L.Reguest || !L.Torserver || !L.Torserver.url ||
           !L.Player.subtitles || L.Storage.get('subtitles_source','torserver')==='legacy' ||
           nativeList(s.video).length || s.previous && s.previous.length)return false;
        var net,endpoint;
        try{
          var stream=new win.URL(s.url),base=new win.URL(L.Torserver.url()),prefix=base.pathname.replace(/\/+$/,'');
          if(base.origin!==stream.origin || stream.pathname.indexOf(prefix+'/stream/')!==0 ||
             !/^[a-f\d]{40}(?:[a-f\d]{24})?$/i.test(s.data.torrent_hash))return false;
          endpoint=base.origin+prefix+'/subs/'+s.data.torrent_hash+'/'+stream.searchParams.get('index');
          net=new L.Reguest();
          if(!net.timeout || !net.silent || !net.clear)return false;
          recovery=net;
          function finish(rows){
            if(recovery!==net)return;
            recovery=null;
            if(!enabled() || L.Player.playdata()!==s.data || L.PlayerVideo.video()!==s.video ||
               !doc.body.contains(s.video) || streamUrl(s.video,s.data)!==s.url || nativeList(s.video).length)return;
            var tracks=[];
            if(Array.isArray(rows))rows.slice(0,256).forEach(function(r){
              if(!r || !/^\d{1,8}$/.test(String(r.index)))return;
              var format=String(r.format||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12),ass=format==='ass'||format==='ssa';
              var lang=String(r.lang||'').replace(/[^a-zA-Z0-9-]/g,'').slice(0,16);
              var name=String(r.title||r.name||lang||('Track '+r.index)).replace(/[<>&\x00-\x1f]/g,'').slice(0,100);
              var src=endpoint+'?track='+r.index+'&format=';
              tracks.push({label:name,lang:lang,format:format,ass:ass,hash:s.data.torrent_hash,track:Number(r.index),
                url:src+(ass?'original':'vtt'),vtt:src+'vtt'});
            });
            if(!tracks.length)return notify(reason);
            try{L.Player.subtitles(tracks);notify(5);}catch(e){notify(reason);}
          }
          net.timeout(10000);net.silent(endpoint,finish,function(){finish(null);},false,{dataType:'json'});
          return true;
        }catch(e){if(recovery===net)recovery=null;return false;}
      }
      function fail(s,reason){
        if(active!==s)return;
        var current=valid(s);
        stop(true);
        if(current && !recoverNative(s,reason))notify(reason);
      }
      function discover(s){
        read(s,0,65536).then(function(b){
          if(stale(s))return;
          var h=header(b);
          if(!h)return fail(s,2);
          return read(s,h.offset,1048576).then(function(c){
            if(stale(s))return;
            s.scale=h.scale;
            s.list=parseCues(c,h);
            if(!s.list.length)return fail(s,2);
            s.items=s.list.map(function(t){return {index:t.index,language:t.language,label:t.label,_glassCodec:t.codec,_glassMkv:true,_glassSession:s.id};});
            s.published=true;
            publish(s.items);
            if(valid(s) && s.button.classList.contains('hide'))fail(s,3);
          });
        }).catch(function(){fail(s,3);});
      }
      function candidate(data){
        if(!enabled() || !data || L.Player.playdata()!==data)return null;
        var video=L.PlayerVideo.video();
        if(!video || video.tagName!=='VIDEO' || !video.closest || !doc.body.contains(video))return null;
        var root=video.closest('.player:not(.iptv)'),button=root && root.querySelector('.player-panel__subs');
        var url=streamUrl(video,data);
        if(!url || !button)return null;
        return {data:data,video:video,root:root,url:url,button:button,list:[],scale:1};
      }
      function begin(s,manual){
        if(!s || !preferred() || active && valid(active) && active.data===s.data)return;
        if(!manual){
          if(lastAuto && lastAuto.data===s.data && lastAuto.video===s.video && lastAuto.url===s.url)return;
          lastAuto={data:s.data,video:s.video,url:s.url};
        }
        stop(false);
        s.id=++serial;
        s.manual=manual;
        active=s;
        discover(s);
      }
      // Lampa 3.5.3 reads subtitles_source synchronously inside its ready
      // callback. Scope the legacy answer to that dispatch only. Never write
      // the user's native setting or block audio, metadata or other requests.
      var send=player.send;
      player.send=function(type,data){
        var s=null;
        if(type==='ready'){
          try{if(enabled() && preferred())s=candidate(data);}catch(e){}
        }
        if(!s)return send.apply(this,arguments);
        var get=L.Storage.get;
        function scopedGet(name){
          if(name==='subtitles_source' && L.Player.playdata()===data)return 'legacy';
          return get.apply(this,arguments);
        }
        try{L.Storage.get=scopedGet;}catch(e){return send.apply(this,arguments);}
        try{
          return send.apply(this,arguments);
        }finally{
          if(L.Storage.get===scopedGet)L.Storage.get=get;
          try{if(L.Player.playdata()===data && L.PlayerVideo.video()===s.video && enabled())begin(s,false);}catch(e){stop(false);}
        }
      };
      function addAction(menu){
        if(!enabled() || !menu || !Array.isArray(menu.items) || menu.title!==L.Lang.translate('title_settings') ||
           typeof L.Player.playdata!=='function' || menu.items.some(function(i){return i && i.method==='glass_mkv_search';}))return;
        var pos=-1;
        menu.items.forEach(function(i,n){if(i && i.method==='subs')pos=n;});
        if(pos<0 || !menu.items.some(function(i){return i && i.method==='speed';}))return;
        var data=L.Player.playdata();
        if(!data || !data.torrent_hash || data.iptv || data.iptv_player || data.tv)return;
        menu.items.splice(pos+1,0,{method:'glass_mkv_search',title:label(0),subtitle:label(1),
          checkbox:true,checked:preferred(),onCheck:function(item){
            if(!enabled() || L.Player.playdata()!==data)return;
            L.Storage.set(key,!!item.checked);
            if(item.checked)begin(candidate(data),true);
            else{
              var hadSession=!!active;
              stop(true);
              if(hadSession)notify(4);
            }
          }});
      }
      function resetPlayback(){lastAuto=null;stop(false);}
      player.follow('start',resetPlayback);
      player.follow('destroy',resetPlayback);
      events.follow('destroy',resetPlayback);
      events.follow('subs',function(e){
        if(publishing || !active || !e || !e.subs || stale(active))return;
        if(Array.prototype.some.call(e.subs,function(t){return t && t._glassMkv;}))return;
        // A request already in flight when the switch was enabled may
        // finish later. Keep its tracks for switching back.
        active.previous=Array.prototype.slice.call(e.subs);
        if(active.published)publish(active.items);
      });
      L.Select.listener.follow('preshow',function(e){
        addAction(e && e.active);
        var menu=e && e.active,s=active;
        if(!s || !s.published || !menu || menu.title!==L.Lang.translate('player_subs') || !menu.items ||
           !menu.items.some(function(t){return t._glassMkv && t._glassSession===s.id;}) || typeof menu.onSelect!=='function' || menu.__glassMkvSelection===s.id)return;
        var original=menu.onSelect;menu.__glassMkvSelection=s.id;
        menu.onSelect=function(item){
          if(active!==s || stale(s))return;
          var result=original.apply(this,arguments);
          if(active===s)choose(s,item,true);
          return result;
        };
      });
      if(L.PlayerPanel && L.PlayerPanel.listener)L.PlayerPanel.listener.follow('subsview',function(e){if(active && e && !e.status && active.selected)clearChoice(active);});
      win.lampaMkvSubtitles=true;
      return {stop:function(){lastAuto=null;stop(true);},ownsMenu:function(){return !!(active && active.published);},
        restore:function(item){
          if(active && active.published && item._glassSession===active.id && (!active.selected || active.selected.index!==item.index))
            choose(active,item);
        }};
    }
    // END MKV SUBTITLE FALLBACK

    var integratedMkvSubtitles=null;
    function bindPlayerMkvFallback(){
      if(integratedMkvSubtitles || !pluginEnabled())return;
      try{integratedMkvSubtitles=createMkvSubtitleFallback(Lampa,window,document,pluginEnabled);}
      catch(e){reportGlassIssue('bindPlayerMkvFallback',e);}
    }


    // Native TorrServer file modal. Preserve file nodes, their handlers and playlist.
    var seasonGroupsBound=false, seasonRows=typeof WeakMap==='function'?new WeakMap():null;
    function optionalGlassFlag(key){
      try{
        var value=Lampa.Storage && Lampa.Storage.get(key,false);
        return value===true || value==='true' || value==='on';
      }catch(e){return false;}
    }
    function seasonNumber(label){
      var match=String(label||'').trim().match(/(?:^|[\s._/-])(?:s(?:eason)?|сезон)[\s._-]*(\d{1,3})(?=$|[\s._/-])/i);
      return match ? Number(match[1]) : null;
    }
    function seasonListGroups(list){
      var groups=[], current=null;
      Array.prototype.slice.call(list.children).forEach(function(node){
        if(node.classList.contains('torrnet-folder-name') || node.classList.contains('torrent-folder-name')){
          current={header:node,rows:[],season:seasonNumber(node.textContent)};
          groups.push(current);
        }else if(node.classList.contains('torrent-serial') || node.classList.contains('torrent-file')){
          if(!current){current={header:null,rows:[],season:null};groups.push(current);}
          current.rows.push(node);
        }else current=null;
      });
      var result=[];
      groups.forEach(function(group){
        if(!group.rows.length)return;
        // A named folder can be a season or merely a directory. Only use
        // recognized season labels or a consistent native parsed season.
        var parsed=group.rows.map(function(row){return seasonRows && seasonRows.get(row);});
        if(group.header){
          if(group.season===null && parsed.every(function(v){return v && v.season===parsed[0].season;})) group.season=parsed[0].season;
          if(group.season!==null){
            if(parsed.every(function(v){return !v || v.season===group.season;})) result.push(group);
            return;
          }
        }
        // Unlabelled or generic folders: generate season headings only when
        // the native file parser identified every episode in the group.
        if(parsed.every(function(v){return !!v;})){
          var part=null;
          group.rows.forEach(function(row,i){
            if(!part || part.season!==parsed[i].season){part={header:null,rows:[],season:parsed[i].season};result.push(part);}
            part.rows.push(row);
          });
        }
      });
      var distinct={};
      result.forEach(function(g){distinct[g.season]=true;});
      return Object.keys(distinct).length>1 ? result : [];
    }
    function refreshSeasonNavigation(list,target){
      var m=Lampa.Modal, c=Lampa.Controller;
      if(!m || !m.render || !m.scroll || !c || !c.enabled || c.enabled().name!=='modal')return;
      var modal=m.render(), root=modal && (modal.nodeType===1?modal:modal[0]);
      if(!root || !root.contains(list))return;
      var scroll=m.scroll(), area=scroll && scroll.render(true);
      if(!area)return;
      c.collectionSet(area);
      c.collectionFocus(target||false,area);
      if(Lampa.Layer && Lampa.Layer.visible)Lampa.Layer.visible(area);
    }
    function prepareSeasonList(list){
      if(!list || !list.classList || !list.classList.contains('torrent-files') || list.__glassSeasonCleanup)return null;
      var groups=seasonListGroups(list);
      if(!groups.length)return null;
      var current=groups[0], lastViewed=null;
      groups.forEach(function(group){
        group.rows.forEach(function(row){
          var v=seasonRows && seasonRows.get(row);
          if(v && v.viewed){current=group;lastViewed=row;}
        });
      });
      function apply(group,collapsed){
        group.collapsed=collapsed;
        group.header.setAttribute('aria-expanded',String(!collapsed));
        group.rows.forEach(function(row,i){
          row.classList.toggle('glass-season-hidden',collapsed);
          if(group.selectors[i])row.classList.toggle('selector',!collapsed);
          if(collapsed)row.classList.remove('focus','hover');
        });
      }
      groups.forEach(function(group){
        if(!group.header){
          group.header=document.createElement('div');
          group.header.className='torrnet-folder-name';
          group.header.textContent='S'+(group.season<10?'0':'')+group.season;
          list.insertBefore(group.header,group.rows[0]);
          group.created=true;
        }
        var header=group.header;
        group.originalSelector=header.classList.contains('selector');
        group.originalExpanded=header.getAttribute('aria-expanded');
        group.originalRole=header.getAttribute('role');
        group.selectors=group.rows.map(function(row){return row.classList.contains('selector');});
        header.classList.add('selector','glass-season-toggle');
        header.setAttribute('aria-expanded','true');
        header.setAttribute('role','button');
        group.toggle=function(){
          if(!pluginEnabled() || !optionalGlassFlag(seasonCollapseKey))return;
          apply(group,!group.collapsed);
          refreshSeasonNavigation(list,header);
        };
        // Lampa dispatches hover:enter for mouse, touch and remote.
        $(header).on('hover:enter.glassSeason',group.toggle);
      });
      list.__glassSeasonCleanup=function(){
        groups.forEach(function(g){
          apply(g,false);
          $(g.header).off('hover:enter.glassSeason',g.toggle);
          if(g.created)g.header.remove();
          else{
            g.header.classList.remove('glass-season-toggle');
            g.header.classList.toggle('selector',g.originalSelector);
            if(g.originalRole===null)g.header.removeAttribute('role');
            else g.header.setAttribute('role',g.originalRole);
            if(g.originalExpanded===null)g.header.removeAttribute('aria-expanded');
            else g.header.setAttribute('aria-expanded',g.originalExpanded);
          }
        });
        delete list.__glassSeasonCleanup;
      };
      return function(){
        if(!list.__glassSeasonCleanup || !document.body.contains(list) || !pluginEnabled() || !optionalGlassFlag(seasonCollapseKey))return;
        // The native observer must first bind click handlers for every file,
        // and native list() must be able to restore its last-viewed target.
        var focus=list.querySelector('.selector.focus');
        if(focus && !focus.classList.contains('glass-season-toggle')){
          groups.forEach(function(g){if(g.rows.indexOf(focus)>=0)current=g;});
        }else if(lastViewed)focus=lastViewed;
        groups.forEach(function(g){apply(g,g.season!==current.season);});
        refreshSeasonNavigation(list,focus && !focus.classList.contains('glass-season-hidden')?focus:lastViewed||current.header);
      };
    }
    function restoreSeasonLists(){
      qsa('.torrent-files').forEach(function(list){
        if(!list.__glassSeasonCleanup)return;
        var focus=list.querySelector('.selector.focus');
        list.__glassSeasonCleanup();
        refreshSeasonNavigation(list,focus && list.contains(focus) && focus.classList.contains('selector')?focus:null);
      });
    }
    function bindSeasonGroups(){
      if(seasonGroupsBound || !Lampa.Modal || typeof Lampa.Modal.update!=='function' || !Lampa.Listener || typeof Lampa.Listener.follow!=='function' || typeof $!=='function' || !Lampa.Controller || !Lampa.Controller.collectionSet || !Lampa.Controller.collectionFocus)return;
      seasonGroupsBound=true;
      Lampa.Listener.follow('torrent_file',function(e){
        if(!pluginEnabled() || !optionalGlassFlag(seasonCollapseKey) || e.type!=='render')return;
        var item=e.item && (e.item.nodeType===1?e.item:e.item[0]), file=e.element, movie=e.params && e.params.movie;
        if(!item || !file || !movie || !(movie.name || movie.media_type==='tv') || file.season===null || file.season===undefined || file.season==='' || !Number(file.episode))return;
        var season=Number(file.season);
        if(seasonRows && season>=0 && season%1===0)seasonRows.set(item,{season:season,viewed:!!(file.timeline && file.timeline.percent>0)});
      });
      var native=Lampa.Modal.update;
      Lampa.Modal.update=function(html){
        var finish, list=html && (html.nodeType===1?html:html[0]);
        if(pluginEnabled() && optionalGlassFlag(seasonCollapseKey)){
          try{finish=prepareSeasonList(list);}catch(err){reportGlassIssue('prepareSeasonList',err);}
        }
        var result=native.apply(this,arguments);
        if(finish)Promise.resolve().then(function(){try{finish();}catch(err){reportGlassIssue('seasonNavigation',err);}});
        return result;
      };
    }

    // BEGIN UNIFIED CONTROLS
    function unifiedControlsCSS(){
      var root='body.'+BODY_CLASS,rules=[];
      function add(s,d){rules.push(s.split(',').map(function(x){return root+' '+x.trim();}).join(',')+'{'+d+'}');}
      var surface='background:rgba(22,24,30,.28) !important; border:1px solid rgba(255,255,255,.10) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; border-radius:999px !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;';
      var button='background:transparent !important; border:1px solid transparent !important; box-shadow:none !important; color:rgba(255,255,255,.92) !important; border-radius:999px !important; transform:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;';
      var focus='background:rgba(255,255,255,.14) !important; border-color:transparent !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; color:#fff !important; outline:none !important; transform:none !important;';
      function controls(sel){add(sel,button);add(sel.split(',').map(function(x){return x+'.focus,'+x+'.hover';}).join(','),focus);add(sel.split(',').map(function(x){return x+':focus-visible';}).join(','),focus);}
      // Height-based sizing, independent of catalogue typography.
      add('.torrent-files .glass-season-hidden','display:none !important;');
      add('.torrent-files .glass-season-toggle','cursor:pointer; padding:.65em .8em; border-radius:.6em;');
      add('.torrent-files .glass-season-toggle.focus,.torrent-files .glass-season-toggle.hover','background:rgba(255,255,255,.14);');
      rules.push(root+' .glass-season-toggle:before{content:"▾";display:inline-block;width:1.4em;}');
      rules.push(root+' .glass-season-toggle[aria-expanded="false"]:before{content:"▸";}');
      var lists='.explorer__files,.torrent-files,.torrent-list';
      add(lists,'font-size:1.55vh !important; font-size:clamp(14px,min(1.55vh,1.35vw),22px) !important;');
      rules.push('@media (max-height:900px){');add(lists,'font-size:14px !important; font-size:clamp(14px,min(1.55vh,1.35vw),22px) !important;');rules.push('}');
      rules.push('@media (min-height:1450px){');add(lists,'font-size:22px !important; font-size:clamp(14px,min(1.55vh,1.35vw),22px) !important;');rules.push('}');
      add('.explorer__files','max-width:86vw !important; padding:0 1.2em !important; box-sizing:border-box;');
      add('.explorer__files-head','padding:2.5em 0 .65em !important; padding:clamp(1.8em,5vh,3em) 0 .65em !important;');
      add('.explorer__files-head .torrent-filter','width:max-content; max-width:100%; margin:0 auto !important; padding:.22em .32em !important; gap:.14em !important; '+surface);
      controls('.explorer__files .torrent-filter .simple-button,.explorer__files .torrent-filter .simple-button.agnative-explorer-back');
      add('.explorer__files .torrent-filter .simple-button','font-size:.92em !important; padding:.52em .85em !important; min-height:2.4em;');
      add('.explorer__files .torrent-filter .simple-button.agnative-explorer-back','padding:.45em !important;');
      add('.torrent-item__ffprobe > div','font-size:.92em !important; padding:.3em .42em; margin:.24em .32em 0 0; border-radius:.45em; background:rgba(255,255,255,.09);');
      add('.torrent-item__ffprobe > div.m-general','font-size:1.06em !important; padding:0;');
      add('.torrent-item__ffprobe > div.m-general > div:nth-child(1),.torrent-item__ffprobe > div.m-general > div:nth-child(2)','padding:.48em .65em;');
      add('.torrent-item.selector,.torrent-serial.selector,.torrent-file.selector','background:rgba(22,24,30,.28) !important; border:1px solid rgba(255,255,255,.10) !important; border-radius:.85em !important; box-shadow:none !important; transform:none !important;');
      var rows='.torrent-item.selector.focus,.torrent-item.selector.hover,.torrent-serial.selector.focus,.torrent-serial.selector.hover,.torrent-file.selector.focus,.torrent-file.selector.hover';
      var rowFocus='background:rgba(255,255,255,.14) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; transform:none !important; border-radius:.85em !important; border-color:rgba(255,255,255,.10) !important;';
      add(rows,rowFocus);
      add('.torrent-files .torrent-serial__img','width:10em; height:5.7em; object-fit:cover; border-radius:.7em;');
      add('.torrent-files .torrent-serial__content','padding:.55em .85em;');
      add('.torrent-files .torrent-serial__title','font-size:1.35em !important; font-weight:600;');
      add('.torrent-files .torrent-serial__line','font-size:.92em !important; margin-top:.3em;');
      add('.torrent-files .torrent-serial__size,.torrent-files .torrent-serial__exe','font-size:1.04em !important;');
      add('.torrent-files .torrent-serial__episode','font-size:1.05em !important;');
      add('.torrent-files .torrent-file + .torrent-serial,.torrent-files .torrent-serial + .torrent-file,.torrent-files .torrent-serial + .torrent-serial,.torrent-files .torrent-file + .torrent-file','margin-top:.4em !important;');
      var p='.player .player-panel.glass-player-hud ';
      add(p+'.player-panel__left,'+p+'.player-panel__right',surface+' padding:.22em .32em; flex:0 1 auto; width:auto; min-width:0; gap:.10em;');
      add(p+'.player-panel__left','flex-shrink:0;');
      add(p+'.player-panel__right','margin-left:auto;');
      add(p+'.player-panel__box-buttons','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important;');
      controls(p+'.button,'+p+'.player-panel__playpause.button,'+p+'.glass-player-transport .player-panel__playpause.button');
      add(p+'.player-panel__box-buttons .button','margin:0 .06em;');
      add(p+'.button,'+p+'.glass-player-transport .player-panel__playpause.button','width:2.55em; height:2.55em; padding:.56em;');
      add(p+'.player-panel__quality.button','width:auto !important;');
      add(p+'.glass-player-details','display:flex; width:max-content; max-width:100%; margin-top:.55em; padding:.14em .22em; '+surface);
      add(p+'.glass-player-details .glass-player-details-button:not(.hide)','margin:0; min-height:2em; height:auto; width:auto !important; padding:.42em .88em !important; background:transparent !important;');
      add(p+'.glass-player-details .glass-player-details-button.focus,'+p+'.glass-player-details .glass-player-details-button.hover',focus);
      add(p+'.glass-player-details .glass-player-details-button:focus-visible',focus);
      add('.player.glass-player-hud-root .player-footer',surface+' border-radius:1.35em 1.35em 0 0 !important; background:rgba(22,24,30,.90) !important;');
      add('.player.glass-player-hud-root .player-footer-card__text','width:100%; max-width:100%; -webkit-line-clamp:5; line-clamp:5;');
      var loadingStatus='.media-loading--standalone .media-loading__status';
      add(loadingStatus,surface+' left:0; right:0; margin:0 auto; width:-webkit-max-content; width:max-content; transform:none; flex-wrap:wrap; gap:.2em; overflow:visible;');
      // Keep the separator between the two native groups. Overflow still
      // lets Lampa switch to its stacked layout when the groups do not fit.
      add(loadingStatus+':not(.media-loading__status--tworow)','display:grid; grid-template-columns:max-content auto max-content;');
      controls('.media-loading--standalone .glass-preload-skip');
      add('.media-loading--standalone .media-loading__status > .glass-preload-skip-row','display:flex; flex:0 0 100%; width:100%; min-width:0; justify-content:center; align-items:center; box-sizing:border-box; margin-top:.22em; grid-column:1 / -1;');
      add('.media-loading--standalone .media-loading__status--tworow > .glass-preload-skip-row','flex:0 0 auto;');
      add('.media-loading--standalone .glass-preload-skip','min-height:2.2em; margin:0; padding:.44em 1.15em; font-size:.94em; flex:0 0 auto;');
      add('.media-loading--standalone .media-loading__content > .glass-preload-skip','margin:1em auto 0;');
      var info='.player.glass-player-hud-root .player-info ';
      add(info+'.player-info__values','max-width:75%; justify-content:flex-end; align-items:center; flex-wrap:wrap; font-size:.88em; column-gap:.45em; row-gap:.2em;');
      add(info+'.player-info__values > div','margin:0 !important;');
      add(info+'.value--name','display:none !important;');
      add(info+'.value--stat','order:1; white-space:normal; overflow-wrap:break-word; max-width:100%;');
      add(info+'.value--stat[data-glass-peers] > span,'+info+'.value--speed[data-glass-speed] > span','display:none !important;');
      add(info+'.value--stat[data-glass-peers]::before','content:attr(data-glass-peers-label); font-weight:700;');
      add(info+'.value--stat[data-glass-peers]::after','content:attr(data-glass-peers);');
      add(info+'.value--speed','order:2; white-space:nowrap;');
      add(info+'.value--speed[data-glass-speed]::after','content:attr(data-glass-speed);');
      add(info+'.value--pieces[data-glass-cache]','order:3; white-space:nowrap;');
      add(info+'.player-info__values .value--pieces[data-glass-cache-compact]::before','content:attr(data-glass-cache-compact); font-weight:600;');
      add(info+'.value--size','order:4; flex:0 0 100%; text-align:right;');
      add(info+'.value--size::before','content:attr(data-glass-resolution-label);');
      add(info+'.player-info__time-end span','font-size:.88em;');
      rules.push('@media (max-width:790px), (orientation:portrait){');
      add('.explorer__files','max-width:100% !important;');
      add('.torrent-files .torrent-serial__img','width:7.8em; height:4.5em;');
      add(p+'.player-panel__right','flex:0 1 auto;');
      add(info+'.player-info__values','max-width:66%; font-size:.78em;');
      rules.push('}');
      rules.push(root+'.true--mobile '+p+'.glass-player-details{display:flex !important;}');
      rules.push(root+'.true--mobile '+p+'.glass-player-details-button{min-height:44px !important;}');
      return rules.join('\n');
    }
    // END UNIFIED CONTROLS

    // END PLAYER GLASS

  function setSkin(on){
    on=!!on;if(on===playerSkin)return;playerSkin=on;
    if(!playerLayoutBound)return;
    try{
      var playing=Lampa.Player&&Lampa.Player.playdata&&Lampa.Player.playdata();
      syncPlayerLayout(playing);
      // A focused custom transport button can have disappeared. Ask the
      // currently active native HUD controller to rebuild its own collection;
      // never dismiss a settings menu, start playback or move activity focus.
      var c=Lampa.Controller&&Lampa.Controller.enabled&&Lampa.Controller.enabled();
      if(playing&&c&&(c.name==='player_panel'||c.name==='player_rewind')&&Lampa.Controller.toggle)Lampa.Controller.toggle(c.name);
    }catch(error){recoverPlayerLayout(error);}
  }
  function detach(){
    syncDesktopInput(null);restorePlayerLayout();
    if(integratedMkvSubtitles)integratedMkvSubtitles.stop();
    restoreSeasonLists(); clearTorrentPreloadSkip(true); syncContentScales(false);
    playerAudioState=null; subtitleSession=null;
    var render=Lampa.Player&&Lampa.Player.render&&Lampa.Player.render();
    if(render&&render.find) {
      render.find('.value--pieces').removeAttr('data-glass-cache data-glass-cache-compact');
      render.find('.value--stat').removeAttr('data-glass-peers data-glass-peers-label');
      render.find('.value--speed').removeAttr('data-glass-speed');
    }
  }
  return {
    attach:function(){
      bindPlayerLayout();bindPlayerAudioMemory();bindPlayerCache();bindPlayerMkvFallback();bindTorrentPreloadSkip();
      if(optionalGlassFlag(seasonCollapseKey))bindSeasonGroups();
      syncContentScales(true);
    },
    css:function(){
      // Only the root returned by Lampa.Player.render() gets the player skin.
      return (playerGlassCSS()+'\n'+unifiedControlsCSS()).replace(/ \.player(?=[ .{:\[])/g,' .player.tvd-native-player');
    },
    skin:setSkin,
    scales:function(id){syncContentScales(true,id);},
    seasons:function(){if(optionalGlassFlag(seasonCollapseKey))bindSeasonGroups();else restoreSeasonLists();},
    ownsMKV:function(){return !!integratedMkvSubtitles;},
    detach:detach
  };
}
