const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
test('the native finite row uses stock More, without any Glass network pagination or virtual window',()=>{
 for(const gone of ['homeCarousel','homeRowFeed','cinemaGridFeed','glass-rail-window','data-glass-rail-failure','syncRailBudget','profileBudget'])assert.ok(!source.includes(gone),gone);
 assert.match(source,/lineMap\.More&&line\.has&&line\.has\(lineMap\.More\)/);
 assert.match(source,/function wrapped\(event\)\{\s*if\(event!==\x27more\x27/);
 assert.doesNotMatch(source,/patch\(map\.More|\.more\.destroy\(\)/);
 assert.match(source,/\.card-more \.card-more__box\{height:var\(--poster-h\)/);
});
test('native More marks only the synchronous category_full route; menu and unrelated direct category retain their own paths',()=>{
 const code=source.slice(source.indexOf('    function patchActivityPushForMenu('),source.indexOf('    // A native mouseenter'));
 const pushes=[],Lampa={Activity:{push(p){pushes.push(p)}}};
 let enabled=true,menus=0;
 const api=new Function('window','Lampa','pluginEnabled','leftdockAllowed','triggerLeftdock',
 'var activityPushPatched=false,activityPushOriginal=null,glassMoreDepth=0,glassMoreEvent=null;'+code+
 'return {start:patchActivityPushForMenu,depth:v=>glassMoreDepth=v,event:v=>glassMoreEvent=v}')({Lampa},Lampa,()=>enabled,()=>true,()=>menus++);
 api.start();
 Lampa.Activity.push({component:'category_full',source:'cub',url:'?sort=now_playing'});
 assert.ok(!pushes.at(-1).glassMoreGrid);
 api.depth(1);const p={component:'category_full',source:'tmdb',url:'movie/popular',filter:{x:1},page:2};Lampa.Activity.push(p);
 assert.equal(pushes.at(-1),p);assert.deepEqual(p.glassMoreGrid,{component:'category_full'});assert.deepEqual(p.filter,{x:1});
 Lampa.Activity.push({component:'favorite'});assert.ok(!pushes.at(-1).glassMoreGrid);
 api.depth(0);api.event({eventPhase:2});Lampa.Activity.push({component:'category_full'});assert.ok(pushes.at(-1).glassMoreGrid);
 Lampa.Activity.push({component:'category_full'});assert.ok(!pushes.at(-1).glassMoreGrid);
 api.event({eventPhase:0});Lampa.Activity.push({component:'category_full'});assert.ok(!pushes.at(-1).glassMoreGrid);
 enabled=false;api.event({eventPhase:2});Lampa.Activity.push({component:'category_full'});assert.ok(!pushes.at(-1).glassMoreGrid);
 enabled=true;api.event(null);Lampa.Activity.push({component:'menu'});assert.equal(menus,1);
});
