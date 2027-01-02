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
  function materialPreference(k,d){
    // Native get() caches missing defaults. An uncached value() distinguishes
    // an actually saved choice (including the reserve) from that cached default.
    try{
      var storage=L.Storage;
      if(storage&&typeof storage.value==='function')return storage.value(k,d);
    }catch(ignore){}
    return read(k,d);
  }
  function oldMaterial(){
    // New installations and unseen profiles are matte, regardless of desktop,
    // mobile or TV. Preserve the duplicate's older explicitly saved material.
    return materialPreference('tvos_clean_material','flat')==='glass'?'glass':'flat';
  }
  function value(id,profile,fallback){
    if(id==='material'){
      var defaultMaterial=oldMaterial(fallback),saved=materialPreference(key(id,profile||current()),defaultMaterial);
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
  var noticeKey='appletv_agnative_duplicate_material_notice_v1';
  var noticeTimer=null,noticeEligible=false,attempts=0;
  function savedChoice(){
    var fields=['tvos_clean_material',key('material','standard'),key('material','weak')];
    for(var i=0;i<fields.length;i++){
      var v=materialPreference(fields[i],'');
      if(v==='glass'||v==='flat')return true;
    }
    return false;
  }
  function installedBefore(){
    // 0.10.6 writes its own profile on first use, including a default profile.
    // Older builds may have only legacy duplicate keys. Treat any persistently
    // stored duplicate preference as evidence of a prior install. Never infer
    // that a native cached default is a saved preference or consult stable keys.
    if(savedChoice())return true;
    var fields=['tvos_clean_enabled','appletv_agnative_duplicate_performance_profile',
      'appletv_agnative_duplicate_perf_mode','appletv_agnative_duplicate_topnav_enabled',
      'appletv_agnative_duplicate_catalog_source_initialized',
      'appletv_agnative_duplicate_perf_mode_seeded'];
    for(var i=0;i<fields.length;i++)if(materialPreference(fields[i],'')!=='')return true;
    try{
      var store=win.localStorage;
      if(store)for(var j=0;j<store.length;j++){
        var name=store.key(j);
        if(name&&(/^(appletv_agnative_duplicate_|agnative_duplicate_|glass_duplicate_|tvos_clean_)/).test(name)&&name!==noticeKey)return true;
      }
    }catch(ignore){return true;} // inability to inspect previous state: no offer
    return false;
  }
  function persistNotice(state){
    try{
      if(!L.Storage||typeof L.Storage.value!=='function'||typeof L.Storage.set!=='function')return false;
      L.Storage.set(noticeKey,state,true);
      // A failed/quota-delayed persistent write must not produce repeated offers.
      return L.Storage.value(noticeKey,'')===state;
    }catch(ignore){return false;}
  }
  function permitted(){
    var cfg=win.lampa_settings,permit=L.Account&&L.Account.Permit;
    try{
      return !!(cfg&&cfg.plugins_use!==false&&!cfg.iptv&&!(cfg.disable_features&&cfg.disable_features.settings)&&
        !(permit&&(permit.child||(permit.profile&&permit.profile.child)))&&
        !(L.Storage&&L.Storage.field&&L.Storage.field('parental_control')));
    }catch(ignore){return false;}
  }
  function stopNotice(){
    if(noticeTimer!==null){win.clearTimeout(noticeTimer);noticeTimer=null;}
    noticeEligible=false;
  }
  // Snapshot before ensureDefault()/SettingsApi registration writes any new
  // duplicate preferences. A late live install arms the first restart;
  // installer/native startup loading can offer on that very startup.
  function prepareNotice(startup,enabled){
    if(!L.Storage||typeof L.Storage.value!=='function')return;
    var marker=materialPreference(noticeKey,'');
    if(marker==='done')return;
    if(!enabled||!capable()||!permitted()||savedChoice()||(!marker&&installedBefore())){
      persistNotice('done');return;
    }
    if(marker&&marker!=='pending')return;
    if(marker!=='pending'&&!persistNotice('pending'))return;
    noticeEligible=!!startup;
  }
  function scheduleNotice(refresh){
    if(!noticeEligible||noticeTimer!==null)return;
    if(!L.Modal||typeof L.Modal.open!=='function'||typeof L.Modal.opened!=='function'||
       typeof L.Modal.close!=='function'||!ctx.$||!L.Controller||!L.Controller.enabled){stopNotice();return;}
    function visibleOverlay(){
      var nodes=doc.querySelectorAll('.welcome,.activity--active.activity--load,.settings-input,.modal:not(.hide)');
      for(var i=0;i<nodes.length;i++){
        var e=nodes[i],css=win.getComputedStyle(e),rect=e.getBoundingClientRect();
        if(css.display!=='none'&&css.visibility!=='hidden'&&Number(css.opacity)>0&&rect.width>0&&rect.height>0)return true;
      }
      return false;
    }
    function probe(){
      noticeTimer=null;
      if(!noticeEligible)return;
      if(!permitted()||!capable()||!doc.body.classList.contains('tvd-theme')||savedChoice()){
        persistNotice('done');stopNotice();return;
      }
      var controller=L.Controller.enabled(),page=ctx.active&&ctx.active();
      var blocked=!win.appready||!win.show_app||!page||page.component!=='main'||
        !controller||(controller.name!=='content'&&controller.name!=='items_line')||L.Modal.opened()||
        (L.Select&&typeof L.Select.opened==='function'&&L.Select.opened())||
        doc.body.classList.contains('settings--open')||doc.body.classList.contains('selectbox--open')||
        visibleOverlay();
      if(blocked){
        // Bounded startup-only checks. Never steal the controller or leave
        // a running background poll. If not shown, the pending offer can
        // wait for the next safe startup.
        if(++attempts<30)noticeTimer=win.setTimeout(probe,400);
        else stopNotice();
        return;
      }
      // Consume before opening; Back, close-all, dismissal, or app shutdown
      // retain matte and cannot duplicate the warning on another launch.
      stopNotice();
      if(!persistNotice('done'))return;
      var profile=current(),previous=controller.name,closed=false;
      function choose(enable){
        if(closed)return;closed=true;
        if(enable&&permitted()&&capable()&&doc.body.classList.contains('tvd-theme')&&profile===current()&&!savedChoice()){
          L.Storage.set(key('material',profile),'glass');
          if(typeof refresh==='function')refresh();
        }
        // Native 3.5.3/3.5.8 Modal.close unregisters the window but can
        // leave its controller selected when no window remains underneath.
        L.Modal.close();
        if(!L.Modal.opened()&&L.Controller.enabled().name==='modal')L.Controller.toggle(previous);
      }
      var content=ctx.$('<div></div>');
      content.append(ctx.$('<p></p>').text('Размытие не подходит для слабых телевизоров и ТВ-приставок. Включение может значительно снизить производительность и плавность интерфейса.'));
      content.append(ctx.$('<p></p>').text('Вернуться к матовому можно: Настройки → ТВ ОС дубль → Производительность → Стекло панелей и меню.'));
      try{
        L.Modal.open({title:'Размытие интерфейса',html:content,size:'medium',align:'center',
          buttons:[{name:'Оставить матовое',onSelect:function(){choose(false);}},
                   {name:'Включить размытие',onSelect:function(){choose(true);}}],
          onBack:function(){choose(false);}});
      }catch(ignore){}
    }
    noticeTimer=win.setTimeout(probe,800);
  }
  return {apply:apply,destroy:function(){stopNotice();apply(false);},material:material,settings:settings,value:value,key:key,
    prepareNotice:prepareNotice,scheduleNotice:scheduleNotice,stopNotice:stopNotice};
}
