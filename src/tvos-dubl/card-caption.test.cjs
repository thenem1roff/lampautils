const fs=require('node:fs'),vm=require('node:vm');
const assert=require('node:assert/strict');const {test}=require('node:test');
const source=fs.readFileSync(__dirname+'/card-caption.js','utf8'),ctx=vm.createContext({});vm.runInContext(source,ctx);const format=ctx.tvosUpcomingCaption;
test('Native episode countdown preserves number and Russian declension',()=>{
 for(const [n,answer] of [[1,'Остался 1 день'],[2,'Осталось 2 дня'],[3,'Осталось 3 дня'],[4,'Осталось 4 дня'],[5,'Осталось 5 дней'],[11,'Осталось 11 дней'],[12,'Осталось 12 дней'],[14,'Осталось 14 дней'],[20,'Осталось 20 дней'],[21,'Остался 21 день'],[22,'Осталось 22 дня'],[25,'Осталось 25 дней'],[101,'Остался 101 день'],[111,'Осталось 111 дней'],[121,'Остался 121 день']])assert.equal(format('3 - Осталось дней: '+n,'Осталось дней'),'Серия 3 · '+answer);
});
test('No unrelated title, foreign locale, invalid or zero count is reformatted',()=>{
 for(const raw of ['3 - Название серии','Осталось дней: 1','0 - Осталось дней: 1','3 - Осталось дней: 0','3 - Осталось дней: -1','3 - Осталось дней: 1.5','3 - Осталось дней: 9999999999999999999','NaN - Осталось дней: 1','3 - Days left: 1'])assert.equal(format(raw,'Осталось дней'),raw);
 assert.equal(format('3 - Осталось дней: 1','Days left'),'3 - Осталось дней: 1');
});
