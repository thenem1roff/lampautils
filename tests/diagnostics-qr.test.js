/* QR protocol, independent pixel decoder, lossless recovery and modal paging. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','diagnostics.js'),'utf8');
const lib=fs.readFileSync(path.join(__dirname,'..','diagnostics-qr-codec.js'),'utf8');
const codec=new Function(lib+';return diagnosticQRCodec();')();
const jsQR=require('../vendor/jsQR.js');
const report=JSON.stringify({title:'Диагностика 🎬',log:Array.from({length:80},(_,i)=>({id:i,caption:'Фильм '+i,metric:Math.sin(i),fps:60,screen:[1920,1080]})),result:{valid:true}},null,2);
test('embedded codec equals independently served decoder codec',()=>{assert.ok(src.includes(lib));});
test('all pages are decoded by jsQR and reconstruct exact JSON, even in reverse order',()=>{
  const parts=codec.pack(report);
  assert.ok(parts.length>1);
  const decoded=parts.map(text=>{
    const q=codec.matrix(text), n=q.getModuleCount(), cell=5,w=(n+8)*cell;
    const pixels=new Uint8ClampedArray(w*w*4);pixels.fill(255);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))
      for(let dy=0;dy<cell;dy++)for(let dx=0;dx<cell;dx++){
        const p=(((y+4)*cell+dy)*w+(x+4)*cell+dx)*4;
        pixels[p]=pixels[p+1]=pixels[p+2]=0;
      }
    const code=jsQR(pixels,w,w,{inversionAttempts:'dontInvert'});
    assert.ok(code);assert.equal(code.data,text);return code.data;
  });
  assert.deepEqual(JSON.parse(codec.unpack(decoded.reverse().concat(decoded[0]))),JSON.parse(report));
});
test('missing, mixed and damaged parts fail; unicode round trips',()=>{
  const p=codec.pack(report);
  assert.throws(()=>codec.unpack(p.slice(1)));
  assert.throws(()=>codec.unpack(p.concat(codec.pack('{"a":1}'))));
  const broken=p.slice();broken[0]=broken[0].replace(/:([A-Za-z0-9+/])/,(_,c)=>':'+(c==='A'?'B':'A'));
  assert.throws(()=>codec.unpack(broken));
  assert.deepEqual(JSON.parse(codec.unpack(codec.pack('{"a":"😀 Привет"}'))),{a:'😀 Привет'});
  assert.throws(()=>codec.pack(JSON.stringify({s:'x'.repeat(2*1024*1024+1)})));
});
test('QR action uses saved report and pages with native modal buttons',()=>{
  const actions=[],modals=[],nodes=[],notes=[];let calls=0;
  const Lampa={SettingsApi:{addComponent(){},addParam:p=>actions.push(p)},Noty:{show:m=>notes.push(m)},Modal:{open:m=>modals.push(m),close(){}},Controller:{enabled:()=>({name:'settings'}),toggle(){}}};
  const window={Lampa,setTimeout:()=>1,clearTimeout(){},$:()=>({append(){return this;}})};
  const document={createElement(tag){const n={tag,style:{},setAttribute(){},getContext(){return {fillRect(){}};}};nodes.push(n);return n;}};
  const code=src.replace(/    run: function \(ctx\) \{[\s\S]*?\n    \}\n  \};/, '    run: testRun\n  };');
  new Function('window','document','testRun',code)(window,document,()=>{calls++;return JSON.parse(report);});
  actions.find(p=>p.param.name==='diagnostics_qr').onChange();assert.equal(modals.length,0);
  actions.find(p=>p.param.name==='diagnostics_capture').onChange();actions.find(p=>p.param.name==='diagnostics_qr').onChange();assert.equal(calls,1);assert.equal(modals.length,1);
  const label=nodes.find(x=>x.tag==='div'),modal=modals[0];
  assert.ok(label.textContent.startsWith('QR 1 /'));
  modal.buttons.find(b=>b.name==='Далее').onSelect();assert.ok(label.textContent.startsWith('QR 2 /'));
  modal.buttons.find(b=>b.name==='Назад').onSelect();assert.ok(label.textContent.startsWith('QR 1 /'));
  assert.equal(calls,1);
});