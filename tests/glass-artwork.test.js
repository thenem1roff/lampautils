const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
test('the obsolete artwork replacement and background queues no longer exist',()=>{
 assert.doesNotMatch(source,/function (switchCardToBackdrop|fetchCleanPoster|fetchTitledBackdrop|setCardImage|getCardArtwork|checkArtworkRecord)\(/);
 assert.doesNotMatch(source,/data-nfx-switched|nfx-card-overlay|data-glass-art-key|data-glass-poster-wait/);
});
test('standard cards keep native artwork and actions and receive only shared progress',()=>{
 const calls=[],errors=[],ep=[];
 const code=source.slice(source.indexOf('    function processCardNode('),source.indexOf('    var kpLabelSelector='));
 const api=new Function('extractCardData','paintStandardPoster','switchEpisodeCardToBackdrop','reportGlassIssue',
 'var activityWork=null,startupMissing=null;'+code+';return processCardNode;')(c=>c.card_data,c=>calls.push(c),c=>ep.push(c),(...a)=>errors.push(a));
 const data=Object.freeze({id:42,title:'Native title',poster_path:'/native.jpg'});
 const click=()=>42,view={src:'/native.jpg'},card={card_data:data,click,classList:{contains:()=>false},closest:()=>null,querySelector:()=>view};
 api(card);assert.deepEqual(calls,[card]);assert.equal(card.card_data,data);assert.equal(card.click,click);assert.equal(view.src,'/native.jpg');
 const cinema={...card,closest:()=>({})};api(cinema);assert.deepEqual(calls,[card]);
 api({...card,classList:{contains:c=>c==='card-episode'}});assert.equal(ep.length,1);
 assert.deepEqual(errors,[]);
});
