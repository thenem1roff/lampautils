/* Native touch navigation: CSS regression checks, not a device rendering test. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const block=source.slice(source.indexOf('// Compact native touch navigation:'),source.indexOf("        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR",source.indexOf('// Compact native touch navigation:')));
function rule(selector){
    const line=block.split('\n').find(l=>l.includes("' ."+selector+" {"));
    assert.ok(line,selector);
    return line.slice(line.indexOf('{')+1,line.lastIndexOf('}'));
}
test('bottom touch bar is compact, horizontally centered and safe-area aware',()=>{
    const outer=rule('navigation-bar'),inner=rule('navigation-bar__body');
    assert.match(outer,/left:50%/);assert.match(outer,/right:auto/);assert.match(outer,/top:auto/);
    assert.match(outer,/width:17em/);assert.match(outer,/max-width:calc\(100vw - 2em\)/);
    assert.match(outer,/env\(safe-area-inset-bottom, 0px\)/);
    assert.match(inner,/flex-direction:row/);
    assert.doesNotMatch(outer,/\bdisplay:/);
    assert.doesNotMatch(outer,/\bz-index:/);
});
test('glass properties match the existing top navigation treatment',()=>{
    const top=source.split('\n').find(l=>l.includes("' .agnative-topnav-shell__inner {"));
    const inner=rule('navigation-bar__body');
    for(const prop of ['background','border','border-radius','box-shadow','backdrop-filter','-webkit-backdrop-filter']){
        const m=top.match(new RegExp('(?:[;{ ]+)'+prop+':([^;]+);'));
        assert.ok(m,prop);assert.ok(inner.includes(prop+':'+m[1]+' !important;'),prop);
    }
});
test('tap targets remain accessible and touch feedback uses the existing style',()=>{
    const item=rule('navigation-bar__item');
    assert.match(item,/min-width:44px/);assert.match(item,/min-height:44px/);
    assert.match(item,/flex:1 1 0/);
    assert.match(block,/navigation-bar__item:active/);
    assert.match(block,/background:rgba\(255,255,255,.14\)/);
});
test('only short landscape viewports use the side layout',()=>{
    assert.match(block,/@media \(orientation: landscape\) and \(max-height: 500px\)/);
    const before=block.split('@media')[0];
    assert.doesNotMatch(before,/orientation--landscape/);
    assert.match(block,/orientation--landscape .navigation-bar__body \{ width:auto !important; flex-direction:column/);
    assert.match(block,/env\(safe-area-inset-right, 0px\)/);
});
test('low and ultra use top bar colors without additional blur',()=>{
    assert.match(source,/\[.*?PERF_ATTR.*?="low"\].*?\.navigation-bar__body \{ background: rgba\(22,24,30,.86\)/);
    assert.match(source,/\[.*?PERF_ATTR.*?="ultra"\].*?\.navigation-bar__body \{ background: rgba\(22,24,30,.96\) !important; box-shadow: none/);
    assert.match(source,/\[.*?PERF_ATTR.*?="low"\].*?\.navigation-bar__body,[\s\S]*?backdrop-filter: none !important; -webkit-backdrop-filter: none !important;/);
    assert.match(source,/data-glass-opt-panel-blur="ultra"[^\n]*\.navigation-bar__body[^\n]*backdrop-filter:none !important/);
    assert.match(source,/data-glass-opt-badge-blur="ultra"[^\n]*\.card-episode \.full-episode__num[^\n]*backdrop-filter:none !important/);
});
