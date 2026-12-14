/* Decode report photos locally. No upload or network API. */
(function(){
  'use strict';
  var codec=diagnosticQRCodec(), parts={}, id=null,total=0, busy=false, result='';
  function by(n){return document.getElementById(n);}
  function status(s){by('status').textContent=s;}
  function refresh(message){
    var count=Object.keys(parts).length,missing=[];
    for(var i=1;i<=total;i++)if(!parts[i])missing.push(i);
    var text=(message?message+'\n':'')+(total?'Получено '+count+' из '+total+(missing.length?'. Не хватает: '+missing.join(', '):'.'):'Ожидаются части отчёта.');
    result='';by('output').value='';by('save').disabled=by('copy').disabled=true;
    if(total&&count===total){
      try{result=codec.unpack(Object.keys(parts).map(function(k){return parts[k];}));by('output').value=result;
        by('save').disabled=by('copy').disabled=false;text+='\nОтчёт восстановлен. Контрольная сумма совпала.';}
      catch(e){text+='\n'+e.message;}
    }
    status(text);
  }
  function add(text){
    var p=codec.parse(text);
    if(id&&(id!==p.id||total!==p.total))throw Error('Это другой отчёт. Сначала завершите текущий или нажмите «Начать заново».');
    if(parts[p.index]&&codec.parse(parts[p.index]).data!==p.data)throw Error('Конфликт части '+p.index);
    id=p.id;total=p.total;parts[p.index]=String(text).trim();
  }
  function decodePhoto(file){
    return new Promise(function(resolve,reject){
      var img=new Image(), url=URL.createObjectURL(file);
      img.onload=function(){
        try{
          var canvas=document.createElement('canvas'), max=Math.max(img.naturalWidth,img.naturalHeight), code=null;
          var sizes=[Math.min(max,2000),Math.min(max,3200),Math.min(max,4096)];
          for(var i=0;i<sizes.length&&!code;i++){
            if(i&&sizes[i]===sizes[i-1])continue;
            var scale=sizes[i]/max;
            canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
            var g=canvas.getContext('2d');g.drawImage(img,0,0,canvas.width,canvas.height);
            var pixels=g.getImageData(0,0,canvas.width,canvas.height);
            code=jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:'dontInvert'});
          }
          canvas.width=canvas.height=1;
          if(!code)throw Error('QR не распознан. Снимите ближе или обрежьте фото вокруг QR.');
          resolve(code.data);
        }catch(e){reject(e);}finally{URL.revokeObjectURL(url);}
      };
      img.onerror=function(){URL.revokeObjectURL(url);reject(Error('Не удалось открыть фото'));};img.src=url;
    });
  }
  by('photos').addEventListener('change',function(){
    if(busy)return;
    var files=Array.prototype.slice.call(this.files||[]);this.value='';
    if(!files.length)return;
    busy=true;by('photos').disabled=by('reset').disabled=by('add').disabled=true;
    var errors=[],sequence=Promise.resolve();
    files.forEach(function(file,i){
      sequence=sequence.then(function(){status('Читаю фото '+(i+1)+' / '+files.length);
        return new Promise(function(resolve){setTimeout(resolve,30);}).then(function(){return decodePhoto(file);}).then(add).catch(function(e){errors.push('Фото '+(i+1)+': '+e.message);});
      });
    });
    sequence.then(function(){busy=false;by('photos').disabled=by('reset').disabled=by('add').disabled=false;refresh(errors.join('\n'));});
  });
  by('add').addEventListener('click',function(){
    try{var lines=by('payload').value.trim().split(/\s+/);lines.forEach(add);by('payload').value='';refresh();}
    catch(e){refresh(e.message);}
  });
  by('reset').addEventListener('click',function(){parts={};id=null;total=0;by('payload').value='';refresh();});
  by('save').addEventListener('click',function(){
    if(!result)return;var url=URL.createObjectURL(new Blob([result],{type:'application/json'})),a=document.createElement('a');
    a.href=url;a.download='lampa-diagnostics-'+id+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},30000);
  });
  by('copy').addEventListener('click',function(){
    by('output').focus();by('output').select();
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(result).then(function(){status('Отчёт скопирован');},function(){status('Текст выделен. Выберите системное «Копировать».');});}
    else status('Текст выделен. Выберите системное «Копировать».');
  });
})();