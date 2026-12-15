  var TASK = {
    id: 'glass-image-route-1',
    title: 'Проверка маршрута постеров Apple TV',
    timeoutMs: 25000,
    run: function(ctx){
      var w=ctx.window,d=ctx.document,L=ctx.Lampa;
      if(!w.Promise||!w.Image||!L.TMDB||typeof L.TMDB.image!=='function')return {reason:'image_api_unavailable'};
      function host(url){
        var m=/^(?:https?:)?\/\/([^/?#\\\s]+)/i.exec(typeof url==='string'?url:'');
        if(!m)return null;
        var h=m[1].split('@').pop().replace(/:\d+$/,'').toLowerCase();
        return h.length<=253&&/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(h)&&!/\.(?:local|lan|internal|home|test|invalid)$/.test(h)?h:null;
      }
      var result={protocol:1,proxy_tmdb:null,dom_hosts:{},blob_count:0,tests:[],sample:'catalog_or_fixed_public_poster',
        note:'Native Image load/error, no CORS fetch; host only. Does not measure IP, DNS, HTTP status or VPN path; browser cache may affect results.'};
      try{var p=L.Storage.field('proxy_tmdb');result.proxy_tmdb=p===true||p==='true'||p===1;}catch(e){}
      var path=null,observed=null;
      try{
        var cards=d.querySelectorAll('.card .card__img');
        for(var i=0;i<Math.min(cards.length,120);i++){
          var node=cards[i],url=node.currentSrc||node.src||'';
          if(!url&&node.style){var bg=/url\(["']?([^"')]+)["']?\)/.exec(node.style.backgroundImage||'');if(bg)url=bg[1];}
          if(/^blob:/.test(url)){result.blob_count++;continue;}
          var h=host(url);
          if(h){
            var row=result.dom_hosts[h]||(result.dom_hosts[h]={loaded:0,broken:0,unknown:0});
            row[node.tagName==='IMG'&&node.complete?(node.naturalWidth>0?'loaded':'broken'):'unknown']++;
          }
          var m=/\/(?:t\/p\/)?(?:w\d+|original)(\/[A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp))(?:[?#]|$)/i.exec(url);
          if(!path&&m&&h){path=m[1];observed=url;}
        }
      }catch(e){}
      // Public TMDB poster of The Shawshank Redemption, used only if no
      // catalog image URL survives in the DOM. Never report the image path.
      if(!path)path='/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg';
      var routes=[];
      function add(label,url){if(host(url))routes.push({label:label,url:url});}
      try{add('current_tmdb',L.TMDB.image('t/p/w342'+path));}catch(e){}
      add('direct_tmdb','https://image.tmdb.org/t/p/w342'+path);
      if(observed&&routes.every(function(r){return r.url!==observed;}))add('actual_catalog',observed);
      var jobs=[],stopped=false;
      ctx.onCleanup(function(){stopped=true;jobs.forEach(function(j){w.clearTimeout(j.timer);j.img.onload=j.img.onerror=null;if(!j.done)try{j.img.removeAttribute('src');}catch(e){}});});
      return new w.Promise(function(resolve){
        var remaining=routes.length;
        if(!remaining){resolve(result);return;}
        routes.forEach(function(route){
          var row={route:route.label,host:host(route.url),status:'pending',ms:null};
          result.tests.push(row);
          var img=new w.Image(),start=Date.now(),job={img:img,done:false,timer:null};jobs.push(job);
          function done(status){
            if(stopped||job.done)return;
            job.done=true;w.clearTimeout(job.timer);img.onload=img.onerror=null;
            row.status=status;row.ms=Date.now()-start;
            if(status==='ok')row.size=[img.naturalWidth,img.naturalHeight];
            if(status==='timeout')try{img.removeAttribute('src');}catch(e){}
            if(--remaining===0)resolve(result);
          }
          img.onload=function(){done(img.naturalWidth>0?'ok':'error');};
          img.onerror=function(){done('error');};
          job.timer=w.setTimeout(function(){done('timeout');},10000);
          try{img.src=route.url;}catch(e){done('error');}
        });
      });
    }
  };
  // END DIAGNOSTIC TASK
