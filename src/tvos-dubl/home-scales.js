/* Independent geometry for the header and the native home/catalogue shelf.
   Literal vh/em/% output also works on older TV WebViews without var/min/clamp. */
function tvosHomeScaleValue(v){
  return /^(80|90|100|110|120|130|140)$/.test(String(v))?Number(v):100;
}
function createTVOSHomeScales(ctx){
  'use strict';
  var win=ctx.win,doc=ctx.doc,L=ctx.Lampa,headKey='appletv_agnative_duplicate_scale_header',
    cardKey='appletv_agnative_duplicate_scale_home_cards',active=false,header=100,cards=100,
    displayed=100,center=null,style=null,last='';
  function read(k){
    try{return tvosHomeScaleValue(L.Storage.get(k,'100'));}catch(ignore){return 100;}
  }
  function v(n){return Math.round(n*10000)/10000;}
  function rules(h,c,x){
    var r='body.tvd-theme ',head=r+'.head .head__body.tvd-home-head',nav=head+' .tvd-home-nav',
      dock=r+'.head .head__body .tvd-head-dock',stage=r+'.tvd-home-stage',shelf=stage+' .tvd-home-shelf',
      line=shelf+' .items-line',grid=shelf+' .tvd-home-grid',
      css=[],f=h/100,p=c/100;
    function put(s,d){css.push(s+'{'+d+'}');}
    if(h!==100||x!==null){
      if(h!==100){
        put(head,'height:'+v(7.6*f)+'vh;min-height:'+v(3.3*f)+'em;padding-top:'+v(.4*f)+'em;padding-bottom:'+v(.4*f)+'em;');
        put(nav+','+dock,'font-size:'+v(1.8*f)+'vh;min-height:'+v(5.7*f)+'vh;');
        put(nav+' .tvd-home-tab,'+nav+' .tvd-home-command,'+dock+'>.head__action:not(.watch-history__filter)',
          'height:'+v(3.9*f)+'vh;');
        put(dock+'>.head__action:not(.watch-history__filter)','width:'+v(3.9*f)+'vh;');
        put(dock+'>.watch-history__filter','min-width:'+v(3.9*f)+'vh;');
        put(head+' .head__backward','font-size:'+v(h)+'%;');
        put(r+'.head .tvd-head-dock .head__time .head__time-now','font-size:1.04em;');
        var title=['body.tvd-theme.tvd-catalog','body.tvd-theme.tvd-feed-category','body.tvd-theme.tvd-grid-active'].map(function(b){return b+' .head .tvd-home-head .head__title';}).join(',');
        put(title,'font-size:'+v(1.65*f)+'vh;');
        css.push('@media(max-aspect-ratio:3/2){'+title+'{font-size:'+v(1.45*f)+'vh;}}');
      }
      if(x!==null)put(nav,'left:'+v(x)+'px;');
    }
    if(c!==100){
      // A single real row is visible. Scale each slot, gutter, artwork
      // and its reserved vertical space together; the independent hero
      // retains its own text size and starts above the changed shelf.
      var rowheight=v(7+37.8*p),height=v(34.8*p),width=v(23.2*p),gap=v(2*p),round=v(1.1*p);
      put(shelf,'height:'+rowheight+'vh!important;');
      put(line,'height:'+rowheight+'vh;min-height:'+rowheight+'vh;');
      put(stage+' .tvd-home-scene .tvd-home-info,'+stage+' .tvd-home-wait','bottom:'+v(rowheight+.3)+'vh;');
      put(line+' .card,'+line+' .card-more,'+grid+'>.card',
        'width:'+width+'vh!important;-webkit-flex:0 0 '+width+'vh!important;flex:0 0 '+width+'vh!important;margin-right:'+gap+'vh!important;font-size:'+v(c)+'%;height:'+height+'vh!important;');
      put(shelf+' .card .card__view,'+shelf+' .card-more .card-more__box,'+grid+'>.card>.card__view',
        'height:'+height+'vh!important;border-radius:'+round+'vh;');
      put(stage+' .items-line__body .scroll--horizontal','margin-top:-'+v(1.4*p)+'vh;padding-top:'+v(2.5*p)+'vh;padding-bottom:'+v(1.4*p)+'vh;');
      put(shelf+' .card-episode','width:'+v(53*p)+'vh!important;flex:0 0 '+v(53*p)+'vh;margin-right:'+v(3.25*p)+'vh!important;font-size:'+v(c)+'%;');
      put(shelf+' .card-episode .full-episode','height:'+v(29.8*p)+'vh;border-radius:'+round+'vh;');
      put(shelf+' .card-episode .full-episode__img','border-radius:'+round+'vh;');
      css.push('@media(max-aspect-ratio:'+Math.round(5300*p)+'/4500){'+shelf+' .card-episode .full-episode{height:25.301887vw;}}');
      put(shelf+' .tvd-home-progress','height:'+v(4*p)+'px;border-radius:'+v(4*p)+'px;');
    }
    return css.join('\n');
  }
  function write(){
    var next=active?rules(displayed,cards,center):'';
    if(next===last)return;
    last=next;
    if(!next){if(style&&style.parentNode)style.parentNode.removeChild(style);style=null;return;}
    if(!style){style=doc.createElement('style');style.id='tvd-home-scales';(doc.head||doc.body).appendChild(style);}
    style.textContent=next;
  }
  function box(el){return el&&el.getBoundingClientRect&&el.getBoundingClientRect();}
  function fitHeader(){
    if(!active)return;
    var container=doc.querySelector('.head .head__body.tvd-home-head'),n=container&&container.querySelector('.tvd-home-nav'),
      d=container&&container.querySelector('.tvd-head-dock'),prev=displayed,x=center;
    // 100% is exactly the original geometry. A dock without the custom nav
    // remains in the stock flex layout. Only measure actual wide headers.
    displayed=header;center=null;write();
    if(header!==100&&container&&n&&d){
      var parent=box(container),pad=Math.max(4,parent.height*.075),left=parent.left+pad,right=parent.right-pad;
      var elements=container.querySelectorAll('.head__backward,.head__menu-icon,.head__title,.head__logo-icon,.head__navigator');
      for(var i=0;i<elements.length;i++){
        var el=elements[i],rect=box(el);
        if(!d.contains(el)&&rect&&rect.width>0&&rect.height>0&&win.getComputedStyle(el).visibility!=='hidden')left=Math.max(left,rect.right+pad);
      }
      // Reduce only to a fitting scale for compact TV/WebView viewports.
      // Keep native dock contents and their hitboxes; no button is hidden.
      for(var j=0;j<3;j++){
        var navRect=box(n),dockRect=box(d);
        right=dockRect.width>0?dockRect.left-pad:parent.right-pad;
        if(navRect.width<=right-left+1||displayed<=60)break;
        var target=Math.max(60,Math.floor(displayed*Math.max(0,right-left)/Math.max(1,navRect.width)));
        if(target>=displayed)break;
        displayed=target;write();
      }
      var a=box(n),b=box(d);right=b.width>0?b.left-pad:parent.right-pad;
      var normal=parent.left+parent.width*.45;
      var constrained=Math.max(left+a.width*.5,Math.min(normal,right-a.width*.5));
      if(Math.abs(normal-constrained)>1){center=constrained-parent.left;write();}
    }
    if((prev!==displayed||x!==center)&&typeof ctx.refreshInfoLayout==='function')ctx.refreshInfoLayout();
  }
  function apply(on){
    var oldActive=active,oldHeader=header,oldCards=cards;
    if(typeof on==='boolean')active=on;
    header=active?read(headKey):100;cards=active?read(cardKey):100;
    if(active===oldActive&&header===oldHeader&&cards===oldCards)return;
    displayed=header;center=null;write();if(active)fitHeader();
    if(cards!==oldCards&&typeof ctx.refreshPosterScale==='function')ctx.refreshPosterScale();
    if(typeof ctx.refreshInfoLayout==='function')ctx.refreshInfoLayout();
  }
  return {apply:apply,fitHeader:fitHeader,posterScale:function(){return active?cards/100:1;},
    destroy:function(){active=false;header=cards=displayed=100;center=null;write();}};
}
