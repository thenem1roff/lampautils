const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const box=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(__dirname,'ratings.js'),'utf8'),box);
function Element(tag){this.tagName=tag;this.children=[];this.attrs={};this.textContent='';}
Element.prototype.appendChild=function(n){this.children.push(n);n.parentNode=this;};
Element.prototype.setAttribute=function(k,v){this.attrs[k]=v;};
const doc={createElement(tag){return new Element(tag)}};
test('rating source marks contain only approved local TMDB art and readable accessible text',()=>{
 const t=box.createTVOSRatingMark(doc,'TMDB');assert.equal(t.attrs['aria-label'],'The Movie Database (TMDB)');
 const img=t.children[0];assert.match(img.src,/^data:image\/svg\+xml;base64,/);assert.equal(img.attrs['aria-hidden'],'true');
 const bytes=Buffer.from(img.src.split(',')[1],'base64');
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c');
 img.onerror();assert.equal(t.textContent,'TMDB');
 for(const k of ['КП','kp','Кинопоиск','kinopoisk']){const m=box.createTVOSRatingMark(doc,k);assert.equal(m.attrs['aria-label'],'Кинопоиск');assert.equal(m.textContent,'КП');assert.equal(m.children.length,0);}
 const i=box.createTVOSRatingMark(doc,'IMDb');assert.equal(i.textContent,'IMDb');assert.equal(i.children.length,0);
 assert.equal(box.createTVOSRatingMark(doc,'<script>','x').textContent,'x');assert.equal(box.TVOS_RATING_DATA_IMAGES.kp,undefined);
});
