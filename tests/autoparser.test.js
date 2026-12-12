const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname,'..','autoparser.js'),'utf8');
const ok = {Results:[]};
function fixture(db={},fields={}) {
    let now=1000, menu, timer, stock=0, cleared=0;
    const calls=[], checks=[], labels={}, buttons={}, results=[], errors=[], messages=[];
    const Parser={
        get(){stock++;}, clear(){cleared++;},
        jackett(params,url,key,rank,done,fail){calls.push({params,url,key,done,fail});}
    };
    const Lampa={
        Parser, Noty:{show:m=>messages.push(m)},
        Controller:{toggle(){}}, Select:{show:m=>menu=m},
        Storage:{get:k=>db[k],set:(k,v)=>db[k]=v,field:k=>({
            parser_torrent_type:'jackett',parser_use:true,jackett_url:'jac.red',...fields
        })[k]},
        SettingsApi:{addComponent(){},addParam(p){
            const name=p.param.name.slice('autoparser_'.length);
            buttons[name]=p.onChange;
            p.onRender({find:()=>({text:v=>labels[name]=v})});
        }},
        Reguest:class {timeout(){} clear(){} native(url,done,fail){checks.push({url,done,fail});}}
    };
    const context=vm.createContext({window:{Lampa,appready:true},Date:{now:()=>now},
        setTimeout:fn=>timer=fn,clearTimeout:()=>timer=null});
    vm.runInContext(source,context);
    return {calls,checks,buttons,labels,results,errors,Parser,db,context,messages,
        stock:()=>stock,cleared:()=>cleared,advance:t=>now+=t,timeout:()=>timer(),
        pick:i=>menu.onSelect(menu.items[i]),items:()=>Array.from(menu.items,x=>x.host),
        search:(p={search:'test'})=>Parser.get(p,x=>results.push(x),e=>errors.push(e))};
}
test('idle is silent, valid empty search is final',()=>{
    const f=fixture();assert.equal(f.calls.length+f.checks.length,0);
    f.search();f.calls[0].done(ok);assert.equal(f.results[0],ok);assert.equal(f.calls.length,1);
});
test('does not inspect any release metadata',()=>{
    const f=fixture();f.search();f.calls[0].done({Results:[new Proxy({},{get(){throw Error('metadata');}})]});
    assert.equal(f.results.length,1);
});
test('errors advance in order, same search object, cooldown expires without a timer',()=>{
    const f=fixture(),p={search:'a',season:2};f.search(p);f.calls[0].fail();
    assert.equal(f.calls[1].url,'https://jacred.su');assert.equal(f.calls[1].params,p);
    f.calls[1].done(ok);f.search();assert.equal(f.calls[2].url,'https://jacred.su');
    f.calls[2].done(ok);f.advance(600001);f.search();assert.equal(f.calls[3].url,'https://jac.red');
});
test('all fail once, no loop, keys scoped to stream',()=>{
    const f=fixture();f.search();
    for(let i=0;i<8;i++){const c=f.calls[i];assert.equal(c.key,c.url.endsWith('.stream')?'pp':'');c.fail();c.fail();}
    assert.equal(f.calls.length,8);assert.equal(new Set(f.calls.map(c=>c.url)).size,8);
    assert.equal(f.errors.length,1);
});
test('cancel prevents retries and late delivery',()=>{
    const f=fixture();f.search();f.Parser.clear();f.calls[0].fail();f.calls[0].done(ok);
    assert.equal(f.calls.length,1);assert.equal(f.results.length+f.errors.length,0);assert.equal(f.cleared(),1);
});
test('manual persists and never falls back',()=>{
    const f=fixture();f.buttons.mode();f.pick(1);f.pick(2);
    const g=fixture(f.db);g.search();assert.equal(g.calls[0].url,'https://jr.maxvol.pro');
    g.calls[0].fail();assert.equal(g.calls.length,1);assert.equal(g.errors.length,1);
});
test('move up, down, first, persist and use new order',()=>{
    const f=fixture();f.buttons.list();f.pick(1);f.pick(1);assert.equal(f.items()[0],'jacred.su');
    f.pick(0);f.pick(1);assert.equal(f.items()[0],'jac.red');
    f.pick(2);f.pick(3);const g=fixture(f.db);g.search();assert.equal(g.calls[0].url,'https://jr.maxvol.pro');
});
test('ping is sequential, separate stable sort puts failed hosts last, preserves manual',()=>{
    const f=fixture();f.buttons.mode();f.pick(1);f.pick(0);f.buttons.check();
    for(let i=0;i<8;i++){
        assert.equal(f.checks.length,i+1);f.advance(i===2?10:50);
        if(!i)f.timeout();else f.checks[i].done(ok);
    }
    f.buttons.list();assert.equal(f.items()[0],'jac.red');f.buttons.sort();
    assert.equal(f.items()[0],'jr.maxvol.pro');assert.equal(f.items()[1],'jacred.su');
    assert.equal(f.items()[7],'jac.red');f.search();assert.equal(f.calls[0].url,'https://jac.red');
    f.buttons.mode();f.pick(0);f.search();assert.equal(f.calls[1].url,'https://jr.maxvol.pro');
});
test('cancel diagnostic and ignore late response',()=>{
    const f=fixture();f.buttons.check();f.buttons.check();f.checks[0].done(ok);
    assert.equal(f.checks.length,1);f.buttons.sort();assert.match(f.messages.at(-1),/Сначала/);
});
test('private and non-Jackett settings remain native',()=>{
    for(const fields of [{jackett_url:'private'},{jackett_key:'private'},{parser_use_link:'both'},
        {parser_torrent_type:'prowlarr'},{parser_use:false}]){
        const f=fixture({},fields);f.search();assert.equal(f.stock(),1);assert.equal(f.calls.length,0);
    }
});
test('ignores injected domains and repeated initialization',()=>{
    const f=fixture({lampautils_autoparser_v1:{order:['unknown','jac.red','jac.red']}});
    const get=f.Parser.get;vm.runInContext(source,f.context);assert.equal(f.Parser.get,get);
    f.buttons.list();assert.equal(f.items().length,8);assert.equal(f.items()[0],'jac.red');
});
