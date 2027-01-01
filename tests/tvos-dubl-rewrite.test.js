const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
const digest=text=>crypto.createHash('sha256').update(text,'utf8').digest('hex');

test('stable 0.8.68 production file is still exactly the protected backup',()=>{
  assert.equal(digest(read('lampa-tv-os-glass.js')),
    '2abadec00f0e289038ebb183e14c72603982c268acea511bcec4446123c77eb5');
});

test('the published duplicate is deterministically built from the current source modules',()=>{
  const build=path.join(root,'src/tvos-dubl/build.py');
  const generated='src/tvos-dubl/lampa-tv-os-glass-duplicate.js';
  const published=read('lampa-tv-os-glass-duplicate.js');
  const produce=()=>{
    execFileSync('python3',[build],{cwd:root});
    const bytes=fs.readFileSync(path.join(root,generated));
    assert.ok(!bytes.includes(13),'generated output must have canonical LF endings');
    return bytes.toString('utf8');
  };
  const first=produce();
  assert.equal(first,published,'root distribution must be rebuilt from source');
  assert.equal(produce(),first,'two builds must be identical');
});

test('both actual distribution scripts coexist without acquiring two owners in either order',()=>{
  const vm=require('node:vm');
  const stable=read('lampa-tv-os-glass.js'),duplicate=read('lampa-tv-os-glass-duplicate.js');
  const base='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass';
  const mainUrl=base+'.js',duplicateUrl=base+'-duplicate.js';
  function load(urls,scripts){
    const events=[];
    const Lampa={
      Storage:{get:(key,fallback)=>fallback},
      Plugins:{get:()=>urls.map(url=>({url,status:1})),awaits:()=>urls},
      Listener:{follow:(name,fn)=>events.push(name)}
    };
    const window={Lampa,appready:false,addEventListener(){}};
    for(const script of scripts)vm.runInNewContext(script,{window,Lampa,document:{},console});
    assert.equal(window.__LAMPAGLASS_TEST_TOPNAV__,true);
    assert.deepEqual(events,['app']); // a single deferred startup registration
    return window;
  }
  for(const order of [[stable,duplicate],[duplicate,stable]]){
    const w=load([mainUrl,duplicateUrl],order);
    assert.equal(w.__LAMPAGLASS_ACTIVE_CHANNEL__,undefined); // protected stable owns
  }
  const w=load([duplicateUrl],[duplicate,stable,duplicate]);
  assert.equal(w.__LAMPAGLASS_ACTIVE_CHANNEL__,'duplicate');
  assert.match(w.__LAMPAGLASS_ACTIVE_VERSION__,/^\d+\.\d+\.\d+ \(бета\)$/);
});
