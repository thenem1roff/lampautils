const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','diagnostics.js'),'utf8');
const task=new Function(source.slice(source.indexOf('  var TASK = {'),source.indexOf('  // END DIAGNOSTIC TASK'))+';return TASK;')();
function fixture(opts={}){
 const row=(id,classes=['selector'],label=id,attrs={})=>({classList:{contains:k=>classes.includes(k)},
  getAttribute:k=>k==='data-action'?id:attrs[k]||null,hasAttribute:k=>Object.hasOwn(attrs,k),
  querySelector:()=>({textContent:label})});
 const native=opts.native||[row('relise',['selector','hidden'],'Релизы'),row('filter',[]),row('catalog'),row('anime')];
 const dock=opts.dock||[row('catalog'),row('anime')];
 const root=rows=>({nodeType:1,querySelectorAll:()=>rows});
 const Lampa={Storage:{get:k=>k==='menu_hide'?(opts.hidden===undefined?['Релизы','PRIVATE']:opts.hidden):'ru',set:()=>{throw Error('write');}},
  Platform:{get:()=> 'apple_tv',version:()=> '3.5.3'},Lang:{selected:()=>true,translate:k=>k},
  Component:opts.noRegistry?undefined:{get:k=>k==='relise'?function(){}:undefined},
  Menu:{render:()=>opts.detached?[root(native)]:null}};
 const document={body:{classList:{contains:()=>true}},querySelectorAll:s=>s==='.menu'?(opts.detached||opts.noMenu?[]:[root(native)]):opts.noDock?[]:[root(dock)]};
 const window={lampa_settings:{feed:false,disable_features:{filter:true,secret:'PRIVATE'}},getComputedStyle:()=>({display:'none'})};
 const result=task.run({Lampa,document,window});
 return {result,item:k=>result.items.find(x=>x.action===k),row};
}
test('distinguish hidden, absent, missing selector and present despite theme CSS',()=>{
 const f=fixture();
 assert.equal(f.item('relise').status,'hidden_native');assert.equal(f.item('relise').saved_hidden,true);
 assert.equal(f.item('relise').component_registered,true);
 assert.equal(f.item('feed').status,'absent_native');assert.equal(f.item('feed').component_registered,false);
 assert.equal(f.item('filter').status,'not_selectable_native');
 assert.equal(f.item('catalog').status,'present_both');assert.equal(f.item('catalog').native[0].display_none,true);
 assert.equal(f.result.config_flags.feed,false);assert.equal(f.result.config_flags.disable_filter,true);
 assert.doesNotMatch(JSON.stringify(f.result),/PRIVATE/);
});
test('native-only row, unknown registry and stored list',()=>{
 const base=fixture();const f=fixture({native:[base.row('releases'),base.row('feed',['selector'],'Лента')],dock:[],hidden:'["Лента"]',noRegistry:true});
 assert.equal(f.item('relise').status,'missing_from_theme');
 assert.equal(f.item('feed').saved_hidden,true);assert.equal(f.item('feed').component_registered,null);
});
test('do not interpret missing menu or missing dock as removed rows',()=>{
 assert.equal(fixture({noMenu:true}).item('relise').status,'native_menu_unavailable');
 assert.equal(fixture({noDock:true}).item('catalog').status,'theme_menu_unavailable');
 assert.equal(fixture({detached:true}).item('relise').status,'hidden_native');
 assert.equal(fixture({hidden:'bad JSON'}).item('relise').saved_hidden,null);
});
