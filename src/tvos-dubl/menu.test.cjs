const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'menu.js'),'utf8');
test('floating drawer Back closes only its current controller and restores the native callback',()=>{
 const classes=new Set(['menu--open','tvd-theme','tvd-header']),events=[],listeners=new Map();
 const original=()=>events.push('native-back');let current={name:'menu',controller:{back:original}};
 const L={Controller:{enabled:()=>current,toggle:k=>events.push(k),listener:{follow:(n,f)=>listeners.set(n,f),remove:(n,f)=>{if(listeners.get(n)===f)listeners.delete(n)}}}};
 let editable=false;
 const doc={body:{classList:{contains:k=>classes.has(k)}},querySelector:k=>k.includes('.editable')&&editable?{}:null};
 const win={innerWidth:1280,innerHeight:720};
 const menus=vm.runInNewContext(src+'\ncreateTVOSMenus({Lampa:L,doc,win})',{L,doc,win});
 menus.start();menus.start();assert.equal(listeners.size,1);
 let ctl=current.controller;
 assert.notEqual(ctl.back,original);ctl.back();assert.deepEqual(events,['content']);
 editable=true;ctl.back();assert.deepEqual(events,['content','native-back']);editable=false;
 current={name:'content',controller:{}};listeners.get('toggle')({name:'content'});assert.equal(ctl.back,original);
 current={name:'menu',controller:ctl};classes.add('menu--always');listeners.get('toggle')({name:'menu'});assert.equal(ctl.back,original);
 classes.delete('menu--always');listeners.get('toggle')({name:'menu'});assert.notEqual(ctl.back,original);
 menus.destroy();assert.equal(ctl.back,original);assert.equal(listeners.size,0);
});

test('nested material follows direct native Settings selects only and cleans up on disable',()=>{
 const cls=new Set(['tvd-theme']),events=new Map();let name='settings_component',cover=false;
 const doc={body:{classList:{add:k=>cls.add(k),remove:k=>cls.delete(k),contains:k=>cls.has(k)}},querySelector:()=>cover?{}:null};
 const L={Controller:{enabled:()=>({name})},Select:{listener:{follow:(n,f)=>events.set(n,f),remove:(n,f)=>{if(events.get(n)===f)events.delete(n)}}}};
 const menus=vm.runInNewContext(src+'\ncreateTVOSMenus({Lampa:L,doc,win:{}})',{L,doc});
 menus.start();menus.start();assert.equal(events.size,1);
 const show=(a={})=>events.get('preshow')({active:a});
 show();assert.ok(cls.has('tvd-select-on-settings'));
 name='select';cls.add('selectbox--open');show();assert.ok(cls.has('tvd-select-on-settings'));
 show({fullsize:true});assert.ok(!cls.has('tvd-select-on-settings'));
 name='settings';cover=true;show();assert.ok(!cls.has('tvd-select-on-settings'));
 cover=false;show();name='content';show();assert.ok(!cls.has('tvd-select-on-settings'));
 name='settings';show();menus.destroy();assert.equal(events.size,0);assert.ok(!cls.has('tvd-select-on-settings'));
});
