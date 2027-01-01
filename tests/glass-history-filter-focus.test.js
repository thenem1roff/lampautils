const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=src.slice(src.indexOf('    function glassConnected('),src.indexOf('    var glassLayoutSupport'))+src.slice(src.indexOf('    function historyFilterBackGuard('),src.indexOf('    function releaseTopnavController('));
function fixture(origin='content'){
 let name=origin,page={component:'watch_history'},enabled=true,stopped=0,id=0;const handlers=new Map(),timers=new Map(),bus=new Map();
 const buttonEvents=new Map(),button={isConnected:true,classList:{contains:k=>k==='watch-history__filter'},addEventListener:(k,fn)=>buttonEvents.set(k,fn),removeEventListener:(k,fn)=>{if(buttonEvents.get(k)===fn)buttonEvents.delete(k)}};
 const doc={addEventListener:(k,fn)=>handlers.set(k,fn),removeEventListener:(k,fn)=>{if(handlers.get(k)===fn)handlers.delete(k)}};
 const ctl={enabled:()=>({name}),listener:{follow:(k,fn)=>bus.set(k,fn),remove:(k,fn)=>{if(bus.get(k)===fn)bus.delete(k)}}};
 const create=new Function('setTimeout','clearTimeout',code+'return historyFilterBackGuard;')(fn=>{timers.set(++id,fn);return id},n=>timers.delete(n));
 const stop=create(doc,ctl,{active:()=>page},()=>enabled);
 const event=(type,props={})=>(type==='mouseenter'?buttonEvents:handlers).get(type)?.({type,target:button,stopImmediatePropagation(){stopped++},...props});
 return {button,event,stop,handlers,buttonEvents,bus,stopped:()=>stopped,route(p){page=p},enabled:v=>enabled=v,toggle(n){name=n;bus.get('toggle')?.()},expire(){for(const fn of [...timers.values()])fn()},open(){event('hover:enter');this.toggle('select');},close(key='Escape'){event('keydown',{key,keyCode:key==='ArrowLeft'?37:27});this.toggle(origin);}};
}
test('keyboard Back after mouse-opened history filter protects only that stationary synthetic mouseenter, both layouts',()=>{
 for(const origin of ['content','items_line']){const f=fixture(origin);assert.equal(f.handlers.size,1);assert.equal(f.buttonEvents.size,0);f.open();assert.equal(f.handlers.size,2);f.event('keydown',{key:'ArrowDown'});f.close(origin==='content'?'Escape':'ArrowLeft');assert.equal(f.handlers.size,4);assert.equal(f.buttonEvents.size,1);f.event('mouseenter');assert.equal(f.stopped(),1);f.expire();assert.equal(f.handlers.size,1);assert.equal(f.buttonEvents.size,0);f.event('mouseenter');assert.equal(f.stopped(),1);f.stop();assert.equal(f.handlers.size,0);assert.equal(f.bus.size,0);}
});
test('intentional pointer movement/click, change of route, disabled theme or another selector never block native mouseenter',()=>{
 for(const kind of ['move','click','route','disabled','other','unarmed','head']){const f=fixture(kind==='head'?'head':'content');f.open();if(kind!=='unarmed')f.close();else f.toggle('content');if(kind==='move')f.event('mousemove',{movementX:3});if(kind==='click')f.event('mousedown');if(kind==='route')f.route({component:'watch_history'});if(kind==='disabled')f.enabled(false);f.event('mouseenter',kind==='other'?{target:{}}:{});assert.equal(f.stopped(),0,kind);f.stop();}
});
