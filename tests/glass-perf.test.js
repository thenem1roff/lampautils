/* Glass (test) benchmark: profile selection and timing statistics. */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const pure = source.slice(source.indexOf('    function perfFrameStats('),source.indexOf('    // Render visible'));
const {stats,choose} = new Function(pure+';return {stats:perfFrameStats,choose:chooseMeasuredPerf};')();
const cases = [
  [
    "high",
    {
      "fps": 60,
      "median": 16.7,
      "p90": 17
    },
    {
      "fps": 58,
      "median": 16.7,
      "p90": 20
    },
    {
      "fps": 60,
      "median": 16.7,
      "p90": 17
    },
    true
  ],
  [
    "low",
    {
      "fps": 60,
      "median": 16.7,
      "p90": 17
    },
    {
      "fps": 34,
      "median": 30,
      "p90": 50
    },
    {
      "fps": 53,
      "median": 17,
      "p90": 28
    },
    true
  ],
  [
    "ultra",
    {
      "fps": 60,
      "median": 16.7,
      "p90": 17
    },
    {
      "fps": 20,
      "median": 50,
      "p90": 80
    },
    {
      "fps": 22,
      "median": 45,
      "p90": 80
    },
    true
  ],
  [
    "low",
    {
      "fps": 60,
      "median": 16.7,
      "p90": 17
    },
    {
      "fps": 60,
      "median": 16.7,
      "p90": 17
    },
    {
      "fps": 60,
      "median": 16.7,
      "p90": 17
    },
    false
  ],
  [
    "low",
    {
      "fps": 30,
      "median": 33.3,
      "p90": 34
    },
    {
      "fps": 30,
      "median": 33.3,
      "p90": 34
    },
    {
      "fps": 30,
      "median": 33.3,
      "p90": 34
    },
    true
  ],
  [
    "low",
    {
      "fps": 120,
      "median": 8.3,
      "p90": 9
    },
    {
      "fps": 60,
      "median": 16.7,
      "p90": 45
    },
    {
      "fps": 60,
      "median": 16.7,
      "p90": 17
    },
    true
  ],
  [
    "high",
    {
      "fps": 120,
      "median": 8.3,
      "p90": 9
    },
    {
      "fps": 60,
      "median": 16.7,
      "p90": 17
    },
    {
      "fps": 100,
      "median": 10,
      "p90": 12
    },
    true
  ]
];
cases.forEach(([expected,...args],i)=>test('profile case '+i+' '+expected,()=>assert.equal(choose(...args),expected)));
test('insufficient samples',()=>assert.equal(stats([1,2]),null));
test('60 fps timing',()=>assert.equal(stats(Array(60).fill(1000/60)).fps,60));
