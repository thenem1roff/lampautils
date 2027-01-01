/* Fresh installation enables theme; stored explicit off always wins. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
test('new install and settings registration share enabled default',()=>{
  assert.match(source,/name: ENABLE_KEY,\s*type: 'select',\s*values: [^\n]+,\s*default: 'on'/);
  const fn=source.slice(source.indexOf('    function pluginEnabled()'),source.indexOf('    // Native CUB and TMDB full-card sources'));
  for(const [saved,expected] of [[undefined,true],['on',true],['off',false]]){
    const Lampa={Storage:{get:(k,d)=>saved===undefined?d:saved}};
    const enabled=new Function('window','Lampa','ENABLE_KEY',fn+';return pluginEnabled();')({Lampa},Lampa,'enabled');
    assert.equal(enabled,expected);
  }
  assert.match(source,/Lampa\.Storage\.get\(ENABLE_KEY, 'on'\) === 'on'/);
});
