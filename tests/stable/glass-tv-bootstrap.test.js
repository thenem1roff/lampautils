const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..','..', 'lampa-tv-os-glass.js'), 'utf8');
const orderedKeys = `STYLE_ID BODY_CLASS CLOCK_ID TMDB_KEY ENABLE_KEY GLARE_KEY
  CARD_ANIM_KEY CARD_ANIM_ATTR CARD_ANIM_ORBIT_KEY TOPNAV_ITEMS_KEY FONT_SIZE_KEY
  UI_LANG_KEY BACKDROP_KEY BADGE_KEY RATING_KEY RATING_STYLE_KEY CATEGORY_SIZE_KEY
  CARD_SIZE_KEY LOGO_SIZE_KEY CACHE_SIZE_KEY POSTER_QUALITY_KEY CLOCK_SECONDS_KEY
  PERF_MODE_KEY FOCUS_BG_QUALITY_KEY FOCUS_BG_PROFILE_KEY SETTINGS_COMPONENT
  TOPNAV_SETTINGS_COMPONENT GLARE_CLASS FONT_SIZE_ATTR BACKDROP_ATTR BADGE_ATTR
  RATING_ATTR RATING_STYLE_ATTR CATEGORY_SIZE_ATTR CARD_SIZE_ATTR LOGO_SIZE_ATTR
  PERF_ATTR FLEX_GAP_ATTR OVERLAY_ALIGN_KEY OVERLAY_ALIGN_ATTR CARD_IMAGE_MODE_KEY
  CARD_IMAGE_MODE_ATTR LOGO_TITLE_KEY TOPNAV_SIZE_KEY TOPNAV_SIZE_ATTR
  LEFTDOCK_HIDE_SERVICE_KEY SETTINGS_HIDE_KEY SETTINGS_HIDE_COMPONENT`.split(/\s+/);

test('Glass startup keeps the identity and read order of all 48 original key bindings', () => {
  const start = '    registerI18nToLampa();';
  const end = '    var scheduled = ';
  const i = source.indexOf(start), j = source.indexOf(end, i);
  assert.ok(i >= 0 && j > i);
  const keys = Object.create(null), values = [], reads = [];
  for (const name of orderedKeys) {
    const value = Symbol(name);
    values.push(value);
    Object.defineProperty(keys, name, {get() {reads.push(name); return value;}});
  }
  const bindings = source.slice(i + start.length, j);
  const result = vm.runInNewContext(bindings + '\n[' + orderedKeys.join(',') + ']', {AGNATIVE_KEYS: keys});
  assert.deepEqual(reads, orderedKeys);
  assert.deepEqual(Array.from(result), values);
});
