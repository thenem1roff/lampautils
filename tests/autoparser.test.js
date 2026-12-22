const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname,'..','autoparser.js'),'utf8');
const ok = {Results:[]};
function fixture(db={},fields={},modern=false) {
    let now=1000, menu, timer, stock=0, cleared=0;
    const calls=[], checks=[], labels={}, buttons={}, results=[], errors=[], messages=[],params=[],components=[],templates=[],creates=[],hooks={};
    const Parser={
        get(){stock++;}, clear(){cleared++;},
        jackett(params,url,key,rank,done,fail){calls.push({params,url,key,done,fail});}
    };
    const Lampa={
        Parser, Noty:{show:m=>messages.push(m)},
        Controller:{toggle(){}}, Select:{show:m=>menu=m},
        Storage:{get:k=>db[k],set:(k,v)=>db[k]=v,field:k=>({
            parser_torrent_type:'jackett',parser_use:true,jackett_url:'jac.red',...fields,...(Object.hasOwn(db,'parser_use')?{parser_use:db.parser_use===true||db.parser_use==='true'}:{})
        })[k]},
        SettingsApi:{addComponent(p){components.push(p);},addParam(p){params.push(p);
            const name=p.param.name.slice('autoparser_'.length);
            buttons[name]=p.onChange;
            if(p.onRender)p.onRender({find:()=>({text:v=>labels[name]=v})});
        }},
        Reguest:class {timeout(){} clear(){} native(url,done,fail){checks.push({url,done,fail});}}
    };
    if(modern){Lampa.Template={add:(...args)=>templates.push(args)};Lampa.Settings={create:(...args)=>creates.push(args),listener:{follow:(n,fn)=>hooks[n]=fn}};}
    const context=vm.createContext({window:{Lampa,appready:true},Date:{now:()=>now,parse:Date.parse},
        setTimeout:fn=>timer=fn,clearTimeout:()=>timer=null});
    vm.runInContext(source,context);
    return {calls,checks,buttons,labels,results,errors,Parser,db,context,messages,params,components,templates,creates,hooks,
        stock:()=>stock,cleared:()=>cleared,advance:t=>now+=t,timeout:()=>timer(),
        menu:()=>menu,pick:i=>menu.onSelect(menu.items[i]),items:()=>Array.from(menu.items,x=>x.host),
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

test('disabling stops failover and settles once; late replies cannot resume after re-enabling',()=>{
    const f=fixture();f.search();f.calls[0].fail();const last=f.calls[1];
    f.buttons.enabled();
    assert.equal(f.errors.length,1);assert.match(f.errors[0],/выключен/);
    assert.equal(f.cleared(),0);f.search();assert.equal(f.stock(),1);
    f.buttons.enabled();f.search();const fresh=f.calls[2];assert.ok(fresh);
    last.fail();last.done(ok);f.calls[0].done(ok);
    assert.equal(f.calls.length,3);assert.equal(f.results.length,0);assert.equal(f.errors.length,1);
    fresh.done(ok);f.buttons.enabled();
    assert.equal(f.results.length,1);assert.equal(f.errors.length,1);
});
test('disable finishes only live AutoParser searches, without clearing the shared native transport',()=>{
    const f=fixture(),seen=[],fields=f.context.window.Lampa.Storage;
    f.search();f.calls[0].done(ok);
    f.Parser.get({search:'first'},()=>assert.fail(),msg=>{
        seen.push(msg);f.search();throw Error('closed view');
    });
    f.search({search:'second'});
    const originalField=fields.field;fields.field=k=>k==='parser_torrent_type'?'prowlarr':originalField(k);
    f.search();fields.field=originalField;
    f.buttons.enabled();
    assert.equal(f.stock(),2);assert.equal(f.cleared(),0);
    assert.equal(seen.length,1);assert.equal(f.errors.length,1);assert.equal(f.results.length,1);
    for(const c of f.calls){c.done(ok);c.fail();}
    assert.equal(f.calls.length,3);assert.equal(f.results.length,1);assert.equal(f.errors.length,1);
});
test('host clear stays silent and cannot cause an old search to be finished on later disable',()=>{
    const f=fixture();f.search();f.Parser.clear();f.buttons.enabled();f.calls[0].fail();
    assert.equal(f.errors.length+f.results.length,0);assert.equal(f.calls.length,1);assert.equal(f.cleared(),1);
});
test('while explicitly enabled AutoParser overrides edited native Jackett settings without rewriting them',()=>{
    const fields={jackett_url:'jac.red'},f=fixture({lampautils_autoparser_v1:{enabled:true}},fields);
    Object.assign(fields,{jackett_url:'my.example',jackett_key:'private',parser_use_link:'both'});
    f.search();assert.equal(f.calls[0].url,'https://jac.red');assert.equal(f.calls[0].key,'');
    assert.equal(f.stock(),0);f.buttons.enabled();f.search();assert.equal(f.stock(),1);
    assert.equal(f.db.jackett_url,undefined);assert.equal(f.db.jackett_key,undefined);
    assert.equal(f.db.parser_use_link,undefined);
});

test('manual persists and never falls back',()=>{
    const f=fixture();f.buttons.mode();f.pick(1);f.pick(2);
    const g=fixture(f.db);g.search();assert.equal(g.calls[0].url,'https://jr.maxvol.pro');
    g.calls[0].fail();assert.equal(g.calls.length,1);assert.equal(g.errors.length,1);
});
test('move anywhere in two selections, cancel, preserve focus and order on reload',()=>{
    const f=fixture();f.buttons.edit();const list=f.items();
    f.pick(7);f.menu().onBack();assert.deepEqual(f.items(),list);
    f.pick(7);f.pick(0);assert.equal(f.items()[0],'lampa.app');assert.ok(f.menu().items[0].selected);
    f.pick(0);f.pick(7);assert.deepEqual(f.items(),list);
    f.pick(2);f.pick(0);const g=fixture(f.db);g.search();assert.equal(g.calls[0].url,'https://jr.maxvol.pro');
});
test('ping is sequential, separate stable sort puts failed hosts last, preserves manual',()=>{
    const f=fixture();f.buttons.mode();f.pick(1);f.pick(0);f.buttons.check();
    for(let i=0;i<8;i++){
        assert.equal(f.checks.length,i+1);f.advance(i===2?10:50);
        if(!i)f.timeout();else f.checks[i].done({Results:[{}]});
    }
    f.buttons.list();assert.equal(f.items()[0],'jac.red');f.buttons.sort();
    assert.equal(f.items()[0],'jr.maxvol.pro');assert.equal(f.items()[1],'jacred.su');
    assert.equal(f.items()[7],'jac.red');f.search();assert.equal(f.calls[0].url,'https://jac.red');
    f.buttons.mode();f.pick(0);f.search();assert.equal(f.calls[1].url,'https://jac.red');
});
test('cancel diagnostic and ignore late response',()=>{
    const f=fixture();f.buttons.check();f.buttons.check();f.checks[0].done(ok);
    assert.equal(f.checks.length,1);f.buttons.sort();assert.match(f.messages.at(-1),/Сначала/);
});
test('private and non-Jackett settings remain native',()=>{
    for(const fields of [{jackett_url:'private'},{jackett_key:'private'},{parser_use_link:'both'},
        {parser_torrent_type:'prowlarr'},{parser_use:false}]){
        const f=fixture({lampautils_autoparser_native_enabled_v1:true},fields);f.search();assert.equal(f.stock(),1);assert.equal(f.calls.length,0);
    }
});
test('ignores injected domains and repeated initialization',()=>{
    const f=fixture({lampautils_autoparser_v1:{order:['unknown','jac.red','jac.red']}});
    const get=f.Parser.get;vm.runInContext(source,f.context);assert.equal(f.Parser.get,get);
    f.buttons.list();assert.equal(f.items().length,8);assert.equal(f.items()[0],'jac.red');
});

test('short labels, zero counters, audio tags, and early stop',()=>{
    const f=fixture();f.buttons.check();
    const trap=new Proxy({},{get(){throw Error('over limit')}});
    const rows=[{Seeders:0,Peers:0},{ffprobe:[{codec_type:'audio',tags:{language:'rus',title:'MVO'}}]},trap];
    [rows,[{Seeders:'0',Peers:'1'}],[{info:{voices:['Dub']}}],Array(20).fill({}).concat([trap])]
        .forEach((Results,i)=>f.checks[i].done({Results}));
    f.checks[4].fail();f.buttons.list();const items=f.menu().items;
    assert.match(items[0].subtitle,/Полная информация/);
    assert.doesNotMatch(items[0].subtitle,/Битрейт|\d+\/\d+/);
    assert.match(items[1].subtitle,/Озвучки не найдены/);
    assert.match(items[2].subtitle,/Нет статистики раздачи/);
    assert.match(items[3].subtitle,/Базовая информация/);
    assert.match(items[4].subtitle,/Нет ответа/);
    f.buttons.check();assert.equal(f.calls.length,0);
});
test('one retry only on empty; first response defines latency even if retry fails',()=>{
    const f=fixture();f.buttons.check();f.advance(42);f.checks[0].done(ok);
    assert.match(f.checks[0].url,/year=2000/);assert.match(f.checks[1].url,/year=2005/);
    f.advance(1000);f.checks[1].fail();f.checks[2].done(ok);f.checks[3].done(ok);
    f.checks[4].done(ok);f.checks[5].done({Results:[{Seeders:1,Peers:0,info:{voices:['Dub']}}]});
    f.checks[6].fail();
    assert.equal(f.checks.length,8);
    assert.equal(new Set([0,2,4,6].map(i=>f.checks[i].url.split('&Query=')[1])).size,1);
    f.buttons.list();const items=f.menu().items;
    assert.match(items[0].subtitle,/42 мс · Не определено/);
    assert.match(items[1].subtitle,/Не определено/);
    assert.match(items[2].subtitle,/Полная информация/);
    assert.match(items[3].subtitle,/Нет ответа/);
});
test('rotating five films include Tenet and cancel stops retries',()=>{
    const f=fixture(),years=[];
    for(let i=0;i<5;i++){
        f.buttons.check();const c=f.checks[i];years.push(c.url.match(/year=(\d+)/)[1]);
        if(c.url.includes('year=2020'))assert.match(c.url,/Tenet/);
        f.buttons.check();c.done(ok);
    }
    assert.deepEqual(years.sort(),['2000','2005','2010','2015','2020']);
    assert.equal(f.checks.length,5);
});
test('public popular row only, ignores series, new releases and unrelated rows',()=>{
    const f=fixture(),l=f.context.window.Lampa;f.advance(Date.now());
    const movie={title:'Пример',original_title:'Sample',release_date:'2013-01-01',vote_count:10000};
    const items=[{data:{title:'History',results:[{...movie,original_title:'Private'}]}},
        {data:{title:'Popular',results:[{...movie,media_type:'tv',original_title:'TV'},
        {...movie,release_date:'2099-01-01',original_title:'Future'},movie]}}];
    l.Activity={active:()=>({component:'main',activity:{component:{items}}})};
    l.Lang={translate:()=> 'Popular'};f.buttons.check();
    assert.match(f.checks[0].url,/Sample&year=2013/);
    f.checks[0].done(ok);assert.doesNotMatch(f.checks[1].url,/Sample/);
});
test('offline test leaves manual selection, cooldown and local data untouched',()=>{
    const f=fixture(),storage=new Map(),l=f.context.window;
    l.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
    l.Lampa.Platform={get:()=> 'webos'};l.Lampa.Manifest={app_version:'3.5.3'};
    f.buttons.mode();f.pick(1);f.pick(3);const before=JSON.stringify(f.db);
    f.buttons.device();f.pick(0);
    const rows=f.menu().items;assert.match(rows[0].subtitle,/Успешно/);
    assert.match(rows[1].title,/webos/);assert.match(rows[1].subtitle,/3\.5\.3/);
    assert.match(rows[2].subtitle,/Вручную/);assert.equal(rows[3].subtitle,'jacred.stream');
    assert.match(rows[5].subtitle,/работают/);assert.equal(storage.size,0);
    assert.equal(f.calls.length+f.checks.length,0);assert.equal(JSON.stringify(f.db),before);
});
test('diagnostics report inaccessible storage and changed search hook',()=>{
    const f=fixture();f.Parser.get=()=>{};f.buttons.device();
    assert.match(f.menu().items[2].subtitle,/изменён/);assert.match(f.menu().items[5].subtitle,/Нет доступа/);
});
test('manual selection from list and subsequent reorder keep chosen host',()=>{
    const f=fixture();f.buttons.mode();f.pick(1);f.pick(0);
    f.buttons.list();f.pick(2);f.buttons.edit();f.pick(5);f.pick(0);
    f.search();assert.equal(f.calls[0].url,'https://jr.maxvol.pro');
    f.calls[0].fail();assert.equal(f.calls.length,1);assert.equal(f.errors.length,1);
});
test('OK picks a starting point without moving it, wraps and tries each host once',()=>{
    const f=fixture();f.buttons.list();const list=f.items();f.pick(6);
    const g=fixture(f.db);g.buttons.list();assert.deepEqual(g.items(),list);
    assert.ok(g.menu().items[6].selected);assert.match(g.menu().items[6].title,/Активный/);
    g.search();for(let i=0;i<8;i++)g.calls[i].fail();
    assert.deepEqual(g.calls.map(c=>c.url),list.slice(6).concat(list.slice(0,6)).map(h=>'https://'+h));
    assert.equal(g.errors.length,1);
});
test('editor follows sort, does not change active host, next follows edited order',()=>{
    const f=fixture(), keys=Object.keys(f.buttons);
    assert.equal(keys[keys.indexOf('sort')+1],'edit');
    f.buttons.list();f.pick(1);f.buttons.edit();f.pick(7);assert.equal(f.menu().items.length,8);
    f.pick(2);f.search();f.calls[0].fail();f.calls[1].done(ok);
    assert.deepEqual(f.calls.map(c=>c.url),['https://jacred.su','https://lampa.app']);
    f.buttons.list();assert.ok(f.menu().items[2].selected);
    f.pick(1);f.search();assert.equal(f.calls[2].url,'https://jacred.su');
});
test('diagnostic and ping begin at selected host, sort keeps explicit choice',()=>{
    const f=fixture();f.buttons.list();f.pick(7);
    f.buttons.device();f.pick(0);assert.match(f.menu().items[0].subtitle,/lampa.app → jac.red/);
    f.buttons.check();assert.match(f.checks[0].url,/^https:\/\/lampa\.app\//);
    for(let i=0;i<8;i++){f.advance(8-i);f.checks[i].done({Results:[{}]});}
    f.buttons.sort();assert.equal(f.items()[7],'lampa.app');f.search();
    assert.equal(f.calls[0].url,'https://lampa.app');
});

test('Автопарсер uses parser submenu and returns to parser, legacy fallback retained',()=>{
    const f=fixture({}, {},true);
    assert.equal(f.components.length,0);assert.equal(f.templates[0][0],'settings_autoparser');
    const p=f.params.find(p=>p.component==='parser');assert.equal(p.field.name,'Автопарсер');
    p.onChange();assert.equal(f.creates[0][0],'autoparser');f.creates[0][1].onBack();assert.equal(f.creates[1][0],'parser');
    let placed=0;const row={length:1},parent={is:()=>true,before(r){if(r===row)placed++;}};
    const target={length:1,parent:()=>parent};
    f.hooks.open({name:'parser',body:{find:q=>q.includes('autoparser_open')?row:target}});
    assert.equal(placed,1);
    const g=fixture();assert.equal(g.components[0].name,'Автопарсер');assert.equal(g.components[0].after,'parser');
});
test('first activation enables native parser once without changing its type, manual off persists',()=>{
 const f=fixture({}, {parser_use:false,parser_torrent_type:'prowlarr',jackett_key:'private'});
 assert.equal(f.db.parser_use,'true');assert.equal(f.db.lampautils_autoparser_native_enabled_v1,true);
 assert.equal(f.db.parser_torrent_type,undefined);assert.equal(f.db.jackett_key,undefined);
 f.db.parser_use='false';const g=fixture(f.db,{parser_use:false});g.search();assert.equal(g.stock(),1);assert.equal(g.db.parser_use,'false');
 assert.equal(f.calls.length+f.checks.length,0);
 const fresh=fixture();assert.match(fresh.labels.list,/Выбор/);assert.equal(fresh.labels.check,'Проверить время ответа, получение озвучки, сиды/пиры из торрента.');
});
