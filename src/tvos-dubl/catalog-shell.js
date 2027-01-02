/* Explicitly supported native catalog routes. The main and category movie/TV
   feeds share a single-row presentation; heterogeneous native folders,
   schedules, grids and social lists keep their native layout and actions. */
function tvosFeedPage(page){
  if(!page)return false;
  if(page.component==='main')return true;
  return page.component==='category' && /^(?:cub|tmdb)$/.test(page.source||'') &&
    /^(?:movie|tv|anime)$/.test(page.url||'');
}
function tvosCatalogPage(page){
  return !!page && !tvosFeedPage(page) &&
    /^(?:category|category_full|favorite|watch_history|bookmarks|relise|releases|subscribes|timetable|timetable_lately|feed|myperson|collection|collections)$/.test(page.component||'');
}
function tvosTopCatalogBack(page,all,explicitMenu){
  if(!page)return false;
  if(page.component==='main')return true;
  if(explicitMenu&&(tvosFeedPage(page)||tvosCatalogPage(page)))return true;
  // Never consume a native Back from More, an actor, a movie, a filter
  // result, or a favorite folder opened inside Bookmarks.
  if(page.component==='category_full'||page.component==='collection'||page.component==='collections')return false;
  var prev=all&&all.length>1?all[all.length-2]:null;
  if(prev && /^(?:full|actor|company|episodes|torrents|mytorrents|recomend|ai_recommendations|ai_facts|friend)$/.test(prev.component||''))return false;
  if(page.component==='favorite')return page.type==='history'&&(!prev||prev.component!=='bookmarks');
  return tvosFeedPage(page)||/^(?:watch_history|bookmarks|relise|releases|subscribes|timetable|timetable_lately|feed|myperson)$/.test(page.component||'');
}
function createTVOSCatalogShell(ctx){
  var root=null;
  function destroy(){if(root&&root.classList)root.classList.remove('tvd-catalog-skin');root=null;}
  function update(page,node){
    if(!tvosCatalogPage(page)||!node){destroy();return;}
    if(root!==node){destroy();root=node;}
    if(root.classList)root.classList.add('tvd-catalog-skin');
  }
  return {update:update,destroy:destroy};
}
