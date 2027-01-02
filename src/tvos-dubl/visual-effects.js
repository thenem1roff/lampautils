/* Independent visual preferences for the two device profiles.
   Only local presentation is affected; native Activity, player, Scroll,
   input, history, account and application-wide animation prefs stay intact. */
function createTVOSVisualEffects(ctx){
  'use strict';
  var L=ctx.Lampa,doc=ctx.doc,win=ctx.win,root='appletv_agnative_duplicate_visual_';
  var profiles=['standard','weak'],parent='tvd_weak_profile';
  var definitions=[
    ['material','Стекло панелей и меню','Матовая поверхность или живое размытие в видимых панелях.'],
    ['card_motion','Переходы карточек','Плавное выделение карточек. При выключении сохраняется статический фокус.'],
    ['ui_motion','Переходы меню и списков','Плавное появление окон и движение служебных списков.'],
    ['focus_zoom','Увеличение при выборе','Увеличение выбранной карточки. При выключении остаётся заметный матовый акцент.']
  ];
  var classes={card_motion:'tvd-card-motion-off',ui_motion:'tvd-ui-motion-off',focus_zoom:'tvd-focus-zoom-off'};
  function read(k,d){try{return L.Storage&&L.Storage.get?L.Storage.get(k,d):d;}catch(e){return d;}}
  function current(){
    var p=ctx.performance&&typeof ctx.performance.name==='function'?ctx.performance.name():read('appletv_agnative_duplicate_performance_profile','standard');
    return p==='weak'?'weak':'standard';
  }
  function key(id,profile){return root+(profile==='weak'?'weak':'standard')+'_'+id;}
  function capable(){
    return !!(win.CSS&&typeof win.CSS.supports==='function'&&
      (win.CSS.supports('backdrop-filter','blur(1px)')||win.CSS.supports('-webkit-backdrop-filter','blur(1px)')));
  }
  function oldMaterial(fallback){
    var d=fallback==='glass'?'glass':'flat',old=read('tvos_clean_material',d);
    return old==='glass'||old==='flat'?old:d;
  }
  function value(id,profile,fallback){
    if(id==='material'){
      var defaultMaterial=oldMaterial(fallback),saved=read(key(id,profile||current()),defaultMaterial);
      return saved==='glass'||saved==='flat'?saved:defaultMaterial;
    }
    var v=read(key(id,profile||current()),'on');
    return v===false||v==='false'||v==='off'||v===0||v==='0'?'off':'on';
  }
  function material(fallback){return capable()?value('material',current(),fallback):'flat';}
  function apply(on){
    var b=doc.body;if(!b||!b.classList)return;
    for(var id in classes)if(Object.prototype.hasOwnProperty.call(classes,id)){
      var cls=classes[id],off=!!on&&value(id,current())==='off';
      if(off&&!b.classList.contains(cls))b.classList.add(cls);
      else if(!off&&b.classList.contains(cls))b.classList.remove(cls);
    }
  }
  function settings(api,refresh,fallback){
    if(!api||typeof api.addParam!=='function')return;
    profiles.forEach(function(profile){
      definitions.forEach(function(def){
        var id=def[0];if(id==='material'&&!capable())return;
        var opt=id==='material'?{flat:'Матовое',glass:'Размытие'}:{on:'Включено',off:'Выключено'};
        var paramKey=key(id,profile);
        api.addParam({component:'agnative',
          param:{name:paramKey,type:'select',values:opt,default:value(id,profile,fallback)},
          field:{name:def[1],description:def[2]},
          onRender:function(row){
            // Native Params.update handles profile visibility, scroll and
            // selection. Initial state is correct even before its first pass.
            row.attr('data-parent',parent).attr('data-visible-value',profile);
            row.toggleClass('hide',current()!==profile);
          },
          onChange:function(){if(current()===profile&&typeof refresh==='function')refresh();}
        });
      });
    });
  }
  return {apply:apply,destroy:function(){apply(false);},material:material,settings:settings,value:value,key:key};
}
