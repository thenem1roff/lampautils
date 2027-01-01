const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=source.slice(source.indexOf('    // Remember explicit audio choices'),source.indexOf('    // Reuse the native /cache'));
const H='a'.repeat(40),H2='b'.repeat(40),P='appletv_agnative_duplicate_player_audio_prefs_v1',K='appletv_agnative_duplicate_player_audio_remember';
const track=(label,language='rus',extra={})=>({label,language,extra,enabled:false,selected:false});
function fixture(seed={}){
 const store=Object.assign({},seed),writes=[],listeners={},selects={},calls=[];
 let data={torrent_hash:H,url:'http://local/stream'},enabled=true;
 const Lampa={Storage:{get:(k,d)=>Object.hasOwn(store,k)?store[k]:d,set:(k,v)=>{store[k]=v;writes.push(k);}},
  Player:{playdata:()=>data,listener:{follow:(n,fn)=>listeners[n]=fn}},
  PlayerPanel:{setTracks(list){calls.push('native');return list;}},
  Select:{listener:{follow:(n,fn)=>selects[n]=fn}},
  Lang:{translate:k=>k}};
 const api=new Function('Lampa','pluginEnabled','getUiLang',code+';return {bind:bindPlayerAudioMemory,scope:playerAudioScope,identity:playerAudioIdentity,match:playerAudioMatch,save:playerAudioSave,read:playerAudioRead,enabled:playerAudioEnabled};')(Lampa,()=>enabled,()=> 'ru');
 api.bind();api.bind();
 function start(hash=H,url='http://local/stream',extra={}){listeners.destroy();data=Object.assign({torrent_hash:hash,url},extra);listeners.start();}
 function list(tracks){Lampa.PlayerPanel.setTracks(tracks);return tracks;}
 function menu(items,title='player_tracks'){const active={title,items,onSelect(a){calls.push('select');items.forEach(t=>{t.enabled=false;t.selected=false;});a.enabled=true;a.selected=true;return 'ok';}};selects.preshow({active});return active;}
 function settings(){return menu(['size','speed','share','subs'].map(method=>({method})), 'title_settings');}
 return {store,writes,calls,api,start,list,menu,settings,disable:()=>enabled=false,selects,listeners};
}
test("default on and checkbox only in native player settings",()=>{const f=fixture();assert.equal(f.api.enabled(),true);const m=f.settings();assert.equal(m.items.length,5);const c=m.items[4];assert.equal(c.checked,true);assert.equal(c.title,'Запоминать озвучку и субтитры');f.selects.preshow({active:m});assert.equal(m.items.length,5);c.checked=false;c.onCheck(c);assert.equal(f.api.enabled(),false);assert.equal(f.settings().items[4].checked,false);assert.equal(f.menu([{method:'size'}],'title_settings').items.length,1);});
test("explicit choice persists and follows named dub after track order changes in same torrent",()=>{const f=fixture(),a=track('Дубляж'),b=track('LostFilm');f.list([a,b]);assert.equal(f.menu([a,b]).__glassRememberAudio,undefined);const tracks=[a,b];f.list(tracks);assert.equal(f.menu(tracks).onSelect(b),'ok');assert.equal(f.store[P][0].hash,H);assert.equal(f.store[P][0].identity.label,'lostfilm');f.start();const c=track('LostFilm'),d=track('Дубляж');d.enabled=true;f.list([c,d]);assert.equal(c.enabled,true);assert.equal(d.enabled,false);assert.equal(c.selected,true);assert.equal(f.writes.filter(k=>k===P).length,1);});
test("new torrent, online, disabled mode and custom voiceovers preserve native selection",()=>{const f=fixture(),a=track('A'),b=track('B');const t=[a,b];f.list(t);f.menu(t).onSelect(b);for(const [hash,extra] of [[H2,{}],['',{}],[H,{voiceovers:[{}]}],[H,{iptv:true}]]){f.start(hash,'http://local/stream',extra);const x=track('B');f.list([x]);assert.equal(x.enabled,false);}const check=f.settings();assert.equal(check.items.length,4);f.start();const m=f.settings();m.items[4].checked=false;m.items[4].onCheck(m.items[4]);f.start();const x=track('B');f.list([x]);assert.equal(x.enabled,false);});
test("ambiguous and missing audio never guessed by index; explicit ambiguous choice clears preference",()=>{const f=fixture(),a=track('A'),b=track('B');const t=[a,b];f.list(t);f.menu(t).onSelect(b);f.start();let x=track('B'),y=track('B'),z=track('C');f.list([x,y,z]);assert.equal(x.enabled,false);assert.equal(y.enabled,false);const dup=[x,y];f.list(dup);f.menu(dup).onSelect(y);assert.equal(f.store[P].length,0);f.start();const q=track('C');f.list([q]);assert.equal(q.enabled,false);assert.equal(f.api.match([track('', 'rus'),track('Studio','rus')],f.api.identity(track('','rus'))),null);});
test("backend scoped, external choice not reused, no repeated restore or rewriting native callbacks",()=>{const f=fixture(),a=track('A'),b=track('B');let t=[a,b];f.list(t);f.menu(t).onSelect(b);f.start(H,'http://local/gst/'+H);let g=track('B');f.list([g]);assert.equal(g.enabled,false);f.start();let n=track('B');f.list([n]);assert.equal(n.enabled,true);let n2=track('B');f.list([n2]);assert.equal(n2.enabled,false);let ext=track('[ext] audio');ext.src='http://local/file';t=[n2,ext];f.list(t);f.menu(t).onSelect(ext);assert.equal(f.store[P].length,0);});
test("storage bounded, no URLs, repeated identical choice not written",()=>{const f=fixture();for(let i=0;i<105;i++)f.api.save({hash:i.toString(16).padStart(40,'0'),mode:'direct'},f.api.identity(track('B')));assert.equal(f.store[P].length,100);assert.equal(f.store[P][0].hash,'5'.padStart(40,'0'));const before=f.writes.length;f.api.save({hash:(104).toString(16).padStart(40,'0'),mode:'direct'},f.api.identity(track('B')));assert.equal(f.writes.length,before);assert.equal(JSON.stringify(f.store[P]).includes('http'),false);});
test("stale menus and disabled theme cannot save or restore",()=>{const f=fixture(),a=track('A'),b=track('B'),t=[a,b];f.list(t);const menu=f.menu(t);f.start(H2);menu.onSelect(b);assert.equal(f.store[P],undefined);f.start();f.disable();f.list(t);f.menu(t).onSelect(b);assert.equal(f.store[P],undefined);assert.equal(f.settings().items.length,4);});
test("feature adds no timer, poll or transport call",()=>{assert.equal(/setInterval|setTimeout|Reguest|fetch\(|\.ajax\(/.test(code),false);});

test('enabling in current player settings allows next manual choice without reopening the video',()=>{const f=fixture({[K]:false}),a=track('A'),b=track('B'),t=[a,b];f.list(t);f.menu(t).onSelect(a);assert.equal(f.store[P],undefined);const m=f.settings(),c=m.items[4];c.checked=true;c.onCheck(c);assert.equal(f.api.enabled(),true);assert.equal(b.enabled,false);f.menu(t).onSelect(b);assert.equal(f.store[P][0].identity.label,'b');f.start();const next=track('B');f.list([next]);assert.equal(next.enabled,true);});
