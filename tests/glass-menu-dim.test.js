const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const range=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const pref='appletv_agnative_duplicate_menu_dim',attr='data-glass-menu-dim';
const core=range('    var menuDimKey=', '    var contentScaleIds=');
function fixture(seed,playing=false,enabled=true){
 const saved={[pref]:seed,mode:'max',history:[{id:7}]},attrs={},writes=[],mutations=[];
 const Lampa={Storage:{get:(k,d)=>Object.hasOwn(saved,k)&&saved[k]!==undefined?saved[k]:d,set:(...a)=>writes.push(a)},Player:{opened:()=>playing}};
 const document={body:{getAttribute:k=>attrs[k]??null,setAttribute:(k,v)=>{attrs[k]=v;mutations.push([k,v]);},removeAttribute:k=>{delete attrs[k];mutations.push([k,null]);}}};
 const sync=new Function('Lampa','document','pluginEnabled',core+';return syncMenuDim;')(Lampa,document,()=>enabled);
 return {saved,attrs,writes,mutations,sync,setPlayer:v=>playing=v,setEnabled:v=>enabled=v};
}
test('new preference defaults OFF, valid triggers only and no write on startup',()=>{
 for(const seed of [undefined,false,'false','off',0,'bogus',true,'true','on']){
  const f=fixture(seed);f.sync();
  const enabled=seed===true||seed==='true'||seed==='on';
  assert.equal(f.attrs[attr],enabled?'on':undefined);
  assert.deepEqual(f.writes,[]);assert.equal(f.saved.mode,'max');assert.deepEqual(f.saved.history,[{id:7}]);
  const n=f.mutations.length;f.sync();assert.equal(f.mutations.length,n);
 }
});
test('native player start/ready clears dim, destroy restores saved choice, no profile or storage mutation',()=>{
 const f=fixture(true);f.sync();assert.equal(f.attrs[attr],'on');
 f.sync(true);assert.equal(f.attrs[attr],undefined);f.sync(true);assert.deepEqual(f.mutations,[[attr,'on'],[attr,null]]);
 f.setPlayer(true);f.sync();assert.equal(f.attrs[attr],undefined);
 f.saved[pref]=false;f.sync(false);assert.equal(f.attrs[attr],undefined);f.saved[pref]=true;f.setPlayer(false);f.sync();assert.equal(f.attrs[attr],'on');
 f.setEnabled(false);f.sync();assert.equal(f.attrs[attr],undefined);assert.deepEqual(f.writes,[]);
 assert.match(source,/var sync=function\(data\)\{\s*syncMenuDim\(true\);/);
 assert.match(source,/Lampa\.Player\.listener\.follow\('destroy',function\(\)\{syncMenuDim\(false\)/);
});
test('only independent native Appearance trigger, reset false, startup and storage events synchronize',()=>{
 const registration=range('    function registerSettings(', '    function restoreHiddenSettingsSelectors(');
 assert.match(registration,/component:ADVANCED_COMPONENT,param:\{name:menuDimKey,type:'trigger',default:'false'\}/);
 assert.equal((registration.match(/Затемнение фона/g)||[]).length,1);
 assert.match(registration,/name:'Затемнение фона',description:[^}]+\},\s*onChange:function\(\)\{syncMenuDim\(\);\}/);
 assert.match(range('    function resetSettings(', '    function setTopnavActionState('),/Lampa\.Storage\.set\(menuDimKey,false\);\s*syncMenuDim\(\)/);
 assert.match(range('    function startPlugin(', '    function glassPluginUrl('),/syncPerfMode\(\);\s*syncMenuDim\(\)/);
 assert.match(source,/e\.name === menuDimKey\) \{syncMenuDim\(\);return;\}/);
 assert.doesNotMatch(range('    var GRAPHICS =', '    function detectFlexGapSupport('),/menuDim|data-glass-menu-dim/);
 assert.doesNotMatch(range('  function seedDuplicatePreferences(', '  const ru ='),/menu_dim/);
 assert.match(range('    function removePluginUi(', '    function openSettingsSection('),/document\.body\.removeAttribute\('data-glass-menu-dim'\)/);
});
const block=range('    function menuDimCSS(', '    function injectStyle(');
const css=new Function('BODY_CLASS',block+';return menuDimCSS();')('glass');
const root='body.glass:not(.player--viewing)[data-glass-menu-dim="on"][data-glass-opt-panel-blur]';
const base=root+':not(.settings--open):not(.selectbox--open)';
const tint='background:rgba(0,0,0,.28) !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;';
function decl(sel){return css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\{([^}]*)\\}'))?.[1]}
test('ordinary dim is single native underlying layer and does not change hit targets or add blur',()=>{
 assert.equal(decl(root+'.settings--open .settings__layer'),tint);
 assert.equal(decl(root+'.selectbox--open:not(.settings--open) .selectbox__layer'),tint);
 assert.equal(decl(base+' > .modal:not(.modal--full):not(.hide)'),tint);
 assert.match(decl(base+' > .modal:not(.modal--full):not(.hide) ~ .modal:not(.modal--full):not(.hide)'),/^background:transparent/);
 assert.doesNotMatch(css,/blur\(|saturate\(|filter:\s*blur|\.settings__content|\.selectbox__content|\.settings-input|\.player-panel|requestAnimationFrame|setTimeout/);
 const n=(css.match(/rgba\(0,0,0,\.28\)/g)||[]).length;
 assert.equal(n,4); // Settings, standalone Select, first modal, left.
});
test('left dim uses one painted box behind dock, no pointer area or extra DOM',()=>{
 const d=decl(base+'[data-glass-leftdock-visible="on"]::after');
 assert.match(d,/position:fixed; top:0; right:0; bottom:0; left:0; z-index:24; pointer-events:none;/);
 assert.ok(d.includes(tint));assert.match(css,/:has\(> \.modal:not\(\.hide\)\)::after\{content:none/);
 assert.match(range('    function showLeftdock(', '    function hideLeftdock('),/document\.body\.setAttribute\('data-glass-leftdock-visible','on'\)/);
 assert.equal((range('    function hideLeftdock(', '    function scrollSettingsItemIntoView(').match(/removeAttribute\('data-glass-leftdock-visible'\)/g)||[]).length,2);
 assert.match(source,/\.agnative-leftdock \{[\s\S]{0,400}?z-index: 25 !important/);
 assert.doesNotMatch(block,/appendChild|createElement|addEventListener|MutationObserver/);
 assert.match(range('    function removePluginUi(', '    function openSettingsSection('),/document\.body\.removeAttribute\('data-glass-leftdock-visible'\)/);
});
