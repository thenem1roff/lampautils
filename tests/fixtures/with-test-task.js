// Substitute exactly the active TASK entry; fail loudly if the shell contract changes.
const assert=require('node:assert/strict');
function withTestTask(source){
  const task=/    run: function \(ctx\) \{[\s\S]*?\r?\n    \}\r?\n  \};/g;
  assert.equal(Array.from(source.matchAll(task)).length,1,'expected exactly one diagnostics TASK runner');
  return source.replace(task,'    run: testRun\n  };');
}
module.exports={withTestTask};
