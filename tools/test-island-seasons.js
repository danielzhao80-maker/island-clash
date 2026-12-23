// 🌸 ☀️ 🍂 Island Clash's three seasons (Spring Fling, Summer Solstice, Autumn Harvest): dates, shop, door, boss, prize, 🔄 switch.
// Run: node tools/test-island-seasons.js
const fs = require('fs'), vm = require('vm');
const html = require('./load-game')(require('path').join(__dirname, '..', 'index.html'), true);
const code = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n;\n');

const anyHandler = {
  get(t,k){ if(k===Symbol.toPrimitive) return ()=>0; if(k==='then') return undefined;
            if(k===Symbol.iterator) return function*(){}; if(k==='length') return 0; return mkAny(); },
  set(){return true}, has(){return true}, apply(){return mkAny()}, construct(){return mkAny()},
  deleteProperty(){return true}, ownKeys(){return []},
  getOwnPropertyDescriptor(){return {configurable:true,enumerable:false}} };
function mkAny(){ const f=function(){}; f.nodeType=1; return new Proxy(f, anyHandler); }

// A CHEAP 2d context. The Proxy allocates a new Proxy on every property touch, and draw() makes
// hundreds of context calls per frame — that alone made the draw-heavy raycast mode look like it hung.
function mkCtx() {
  const noop = () => {};
  const c = { canvas: null, globalAlpha: 1, fillStyle: '#000', strokeStyle: '#000', lineWidth: 1,
    font: '', textAlign: '', textBaseline: '', shadowBlur: 0, shadowColor: '', lineCap: '', lineJoin: '',
    globalCompositeOperation: 'source-over', imageSmoothingEnabled: true, filter: 'none' };
  for (const m of ['save','restore','beginPath','closePath','moveTo','lineTo','arc','arcTo','rect',
    'fill','stroke','fillRect','strokeRect','clearRect','fillText','strokeText','translate','rotate',
    'scale','transform','setTransform','resetTransform','clip','drawImage','quadraticCurveTo',
    'bezierCurveTo','ellipse','setLineDash','putImageData','roundRect','createImageData','drawFocusIfNeeded'])
    c[m] = noop;
  c.measureText = () => ({ width: 10 });
  c.createLinearGradient = c.createRadialGradient = () => ({ addColorStop: noop });
  c.createPattern = () => null;
  c.getImageData = () => ({ data: new Uint8Array(4) });
  return c;
}
function mkCanvas(id) {
  const el = { id, width: 900, height: 550, style: {}, dataset: {}, nodeType: 1,
    getContext: () => el.__ctx || (el.__ctx = mkCtx()),
    getBoundingClientRect: () => ({ left:0, top:0, width:900, height:550, right:900, bottom:550 }),
    addEventListener: () => {}, removeEventListener: () => {},
    requestPointerLock: () => {}, appendChild: () => {}, focus: () => {},
    toDataURL: () => 'data:,' };
  return el;
}
// A DOM element that actually REMEMBERS what you set on it, so tests can assert on textContent,
// style.display, value and so on. Unknown properties still fall through to the tolerant proxy, so
// anything the game reaches for that we have not modelled does not explode.
function mkEl(id) {
  const real = {
    id, nodeType: 1, style: {}, dataset: {}, classList: { add(){}, remove(){}, toggle(){}, contains: () => false },
    // Every stub can act as a canvas. The game has canvases all over the place (pet portraits, the
    // map maker, the minimap) and a stub whose .width reads as a proxy silently turns coordinate
    // maths into zero, which looks like a game bug and is not one.
    width: 900, height: 550, getContext() { return this.__ctx || (this.__ctx = mkCtx()); },
    childElementCount: 0, setPointerCapture() {}, releasePointerCapture() {},
    textContent: '', innerHTML: '', innerText: '', value: '', className: '',
    checked: false, disabled: false, children: [], parentNode: null,
    appendChild(c) { real.children.push(c); return c; }, removeChild() {}, remove() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true,
    setAttribute() {}, getAttribute: () => null, removeAttribute() {},
    focus() {}, blur() {}, click() {}, scrollIntoView() {}, insertAdjacentHTML() {},
    querySelector: () => mkAny(), querySelectorAll: () => [], closest: () => null, contains: () => false,
    getBoundingClientRect: () => ({ left:0, top:0, width:900, height:550, right:900, bottom:550 }),
    requestPointerLock() {},
  };
  return new Proxy(real, {
    get(t, k) { return (k in t) ? t[k] : (typeof k === 'symbol' ? undefined : mkAny()); },
    set(t, k, v) { t[k] = v; return true; },
    has() { return true; },
  });
}
const _els = {};
function getEl(id) {
  if (!_els[id]) _els[id] = (id === 'game' || id === 'game3d' || id === 'minimap') ? mkCanvas(id) : mkEl(id);
  return _els[id];
}
const store={};
const sandbox = {
  console,
  document: new Proxy(function(){}, { ...anyHandler, get(t,k){
    if(k==='getElementById') return getEl;
    if(k==='querySelector') return ()=>mkAny();
    if(k==='createElement') return t=>(t==='canvas'?mkCanvas('tmp'):mkEl('new-'+t));   // real-ish elements, so the menu can be inspected
    if(k==='querySelectorAll') return ()=>[];
    if(k==='addEventListener'||k==='removeEventListener') return ()=>{};
    if(k==='hidden') return false;
    if(k==='pointerLockElement') return null;
    return mkAny(); } }),
  localStorage:{ getItem:k=>(k in store?store[k]:null), setItem:(k,v)=>{store[k]=String(v)},
                 removeItem:k=>{delete store[k]}, clear:()=>{} },
  navigator:{ maxTouchPoints:0, userAgent:'node', language:'en' },
  performance:{ now:()=>sandbox.__clock },
  __clock: 0,
  location:{ href:'file:///index.html', protocol:'file:' },
  requestAnimationFrame:()=>1, cancelAnimationFrame:()=>{},
  setTimeout:()=>1, clearTimeout:()=>{}, setInterval:()=>1, clearInterval:()=>{},
  alert:()=>{}, confirm:()=>true, prompt:()=>null,
  THREE:mkAny(), Peer:mkAny(), AudioContext:mkAny(), webkitAudioContext:mkAny(),
  Image:function(){return mkAny()}, Audio:function(){return mkAny()},
  matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),
  MutationObserver:function(){return {observe(){},disconnect(){}}},
  fetch:()=>Promise.resolve(mkAny()),
  addEventListener:()=>{}, removeEventListener:()=>{}, dispatchEvent:()=>true,
  getComputedStyle:()=>mkAny(), innerWidth:1440, innerHeight:900, devicePixelRatio:2,
  Math, JSON, Date, BigInt, Object, Array, String, Number, Boolean, Map, Set, WeakMap, WeakSet,
  Promise, RegExp, Error, TypeError, Symbol, Proxy, Reflect, isNaN, isFinite, parseInt, parseFloat,
  encodeURIComponent, decodeURIComponent, Float32Array, Uint8Array, Int32Array, ArrayBuffer,
};
sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.self = sandbox;
const ctx = vm.createContext(sandbox);

function fail(stage, e) {
  console.log('FAILED during ' + stage);
  console.log('  ' + e.name + ': ' + e.message);
  const m = (e.stack||'').match(/game\.js:(\d+)/);
  if (m) {
    const n = +m[1], src = code.split('\n');
    console.log('  at script line ' + n + ':');
    for (let i=Math.max(0,n-3); i<Math.min(src.length,n+2); i++)
      console.log('   ' + (i+1===n?'>':' ') + ' ' + String(i+1).padStart(6) + '  ' + src[i].slice(0,115));
  }
  process.exit(1);
}
try { vm.runInNewContext(code, ctx, { filename:'game.js', timeout:20000 }); }
catch (e) { fail('LOAD', e); }
console.log('load        : OK');



function q(js){ return vm.runInNewContext(js, ctx, {filename:'game.js', timeout:600000}); }
let ok = true;
function check(pass, label, extra) {
  if (!pass) ok = false;
  console.log('  ' + (pass ? 'PASS' : 'FAIL'), label + (extra ? '  (' + extra + ')' : ''));
}

sandbox.__clock = 5000;   // (the clock the door walk uses)
// ---- each season ----
const Y = new Date().getFullYear();
const SEA = {
  spring:  { theme: 'blossom', cur: 'petals', tower: 'tulip', troops: ['bunnyhopper', 'gardener'], spell: 'flowerstorm', boss: 'blossom', jr: 'blossomjr', key: 'sf', coins: 1000, pct: 10, days: 7, code: 'HOPHOP', big: [3, 30], from: [2, 20], to: [3, 30], before: [2, 19], after: [4, 1], daily: 'Egg Hunt', badge: '🌸 King of Spring' },
  summer:  { theme: 'sunny', cur: 'shells', tower: 'beachball', troops: ['surfer', 'lifeguard'], spell: 'tidalwave', boss: 'sunbeam', jr: 'sunbeamjr', key: 'ss', coins: 1500, pct: 20, days: 14, code: 'SUNSHINE', big: [5, 21], from: [5, 20], to: [6, 31], before: [5, 19], after: [7, 1], daily: 'Ice Cream', badge: '☀️ King of Summer' },
  harvest: { theme: 'autumn', cur: 'acorns', tower: 'corncannon', troops: ['piethrower', 'tractor'], spell: 'harvestmoon', boss: 'harvestwitch', jr: 'harvestjr', key: 'ah', coins: 1200, pct: 15, days: 7, code: 'HOEDOWN', big: [8, 22], from: [8, 22], to: [10, 7], before: [8, 21], after: [10, 8], daily: 'Fresh Pie', badge: '🍂 King of the Harvest' },
};
const J = (js) => JSON.parse(q(`JSON.stringify(${js})`));
const day = (a) => `new Date(2027, ${a[0]}, ${a[1]})`;
check(q('Object.keys(EVENTS).join()') === 'halloween,christmas,valentine,spring,summer,harvest', 'six events, each from its own file in events/');
check(q(`(function(){ var n = 0; ['TOWERS','TROOPS','PETS','SPELLS','THEMES','CODES'].forEach(function (k) { EVENT_IDS.forEach(function (i) { n += Object.keys(EVENT_FILES[i][k]).length; }); n -= Object.keys(evAll(k)).length; }); return n; })()`) === 0, 'no two events use the same id');
for (const [id, X] of Object.entries(SEA)) {
  console.log('--- ' + id);
  for (const k of Object.keys(store)) delete store[k];
  q(`localStorage.removeItem(SAVE_KEY); S = freshSave(); S.townhall; save(); battle = null;`);
  store.monster_attack_event_pick = id;
  check(q(`eventNow(${day(X.from)}).id`) === id && q(`eventNow(${day(X.to)}).id`) === id, 'on from the first day to the last');
  check(q(`(eventNow(${day(X.before)}) || {}).id`) !== id && q(`(eventNow(${day(X.after)}) || {}).id`) !== id, '…and off the day before and the day after');
  store.monster_attack_event_force = id;
  check(q('eventNow().id') === id && q('myTheme()') === X.theme && q(`!!THEMES['${X.theme}']`), 'your island gets its colours');
  const d1 = q(`claimDaily(new Date(2027, ${X.from[0]}, 25))`), h1 = q(`S.${X.cur}`);
  check(h1 >= 8 && h1 <= 20 && /tomorrow/.test(q(`claimDaily(new Date(2027, ${X.from[0]}, 25))`)), 'a present a day: 8 – 20', d1);
  check(/\+100/.test(q(`claimDaily(${day(X.big)})`)) && q(`S.${X.cur}`) === h1 + 100, 'the big day: +100');
  check(/\+20/.test(q(`redeemCode('${X.code}')`)) && /already/.test(q(`redeemCode('${X.code}')`)), 'code ' + X.code + ': +20, once');
  check(/code — come back/.test(q(`redeemCode('BEMINE')`)), "…and Valentine's codes don't work");
  // the shop
  q(`S.${X.cur} = 1000; save();`);
  check(/unlocked/.test(q(`buyEventItem('tower')`)) && q(`limitOf('${X.tower}', th())`) === 2, 'the tower: yours for good, build 2');
  check(q(`eventNow().pets.length`) === 3 && q(`eventNow().pets.every(function (k) { return /joined/.test(buyEventItem('pet', k)); })`), 'the three pets');
  check(/isn't/.test(q(`buyEventItem('pet', '${X.boss}')`)) && /isn't/.test(q(`buyEventItem('pet', '${X.jr}')`)), '…the boss and its little one are not for sale there');
  check(q(`(S.army = {}, armyCap = function () { return 999; }, ${JSON.stringify(X.troops)}.every(function (k) { buyEventItem('troops', k); return S.army[k] === 5; }))`), 'the two troops, 5 at a time');
  check(q(`abUnlocked('${X.spell}') && !abUnlocked('lovespell') && !abUnlocked('blizzard')`), 'its spell is yours in battle');
  // the door
  const t0 = q(`ArcadeShop.SEASONS.${id}.tokens()`), c0 = q(`S.${X.cur}`), dm = q('claimSeasonDoor()');
  check(q(`ArcadeShop.SEASONS.${id}.tokens()`) === t0 + 1 && q(`S.${X.cur}`) >= c0 + 5 && store[`monster_attack_${X.key}_token`] === String(t0 + 1), 'the door on the beach: one special item', dm);
  check(/tomorrow/.test(q('claimSeasonDoor()')) && q(`ArcadeShop.SEASONS.${id}.tokens()`) === t0 + 1, '…once a day');
  check(q(`(function () { var p = seasonSpots().door; delete localStorage['x']; localStorage.removeItem('monster_attack_${X.key}_door_island'); viewNow(); p = seasonSpots().door; doorWalk = 0; var hit = tapSeason(p[0], p[1]); var w = doorWalk !== 0; drawSeasonHome(doorWalk + 2); return hit && w && doorWalk === 0 && !ArcadeShop.SEASONS.${id}.doorOpen('island'); })()`), 'tap it: somebody walks over, and it opens');
  // the boss island
  const b = J(`(function () { var o = {}, isl = eventBossIsland(); o.pets = isl.pets; o.theme = isl.theme; o.tower = isl.buildings.some(function (b) { return b.type === '${X.tower}'; });
    S.army = { ${X.troops[0]}: 40, ${X.troops[1]}: 20 }; o.err = startEventBoss() || ''; o.giant = (battle.mobs || []).some(function (m) { return m.kind === '${X.boss}'; });
    var steps = 0, bad = [];
    while (battle && !battle.over && steps < BATTLE_FRAMES + 50) {
      if (steps % 20 === 0) ${JSON.stringify(X.troops)}.forEach(function (k) { if (battle.army[k] > 0) deploy(k, CENTER - landRadius(battle.island.th) - 1, CENTER + (Math.random() - 0.5) * 2); });
      if (steps === 400) { var d = battle.blds.find(function (b) { return b.hp > 0 && B[b.type].def; }) || battle.blds[0]; var t = battle.troops.find(function (t) { return t.hp > 0; }); if (t) { t.x = d.x; t.y = d.y; t.hp = Math.min(t.hp, t.maxHp * 0.4); } var hp = d.hp, th0 = t ? t.hp : 0;
        o.cast = castAbility('${X.spell}', d.x, d.y); o.did = d.hp < hp || (t && t.hp > th0 && t.rageUntil > battle.frame); }
      battleStep(); steps++;
      if (battle) battle.troops.concat(battle.mobs || []).forEach(function (t) { if (!isFinite(t.hp) || !isFinite(t.x)) bad.push(t.kind); });
    }
    o.ended = !battle || battle.over; o.bad = bad.slice(0, 3); battle = null; hidePanels(); return o; })()`);
  check(b.pets[0] === X.boss && b.theme === X.theme && b.tower && b.giant, 'the boss island: its colours, its towers, and the giant boss walking about');
  check(b.err === '' && b.ended && !b.bad.length, 'the battle runs to the end, no errors');
  check(b.cast && b.did, 'the spell works');
  // the prize
  store.monster_attack_season_boost = ''; q(`S.pets = []; S.gold = 0; capOf = function () { return 1e6; }; ArcadeShop.SEASONS.${id}.addTokens(-1e6);`);
  const p1 = q(`seasonBossPrize(eventNow(), true, function () { return 0.01; })`);
  check(q('S.gold') === X.coins && q(`ArcadeShop.SEASONS.${id}.tokens()`) === 5, `beat the boss: 🪙 +${X.coins} and 5 special items`, p1);
  const bo = JSON.parse(store.monster_attack_season_boost);
  check(bo.pct === X.pct && Math.abs(bo.until - Date.now() - X.days * 864e5) < 60000 && q('boosted(1000)') === 1000 + 10 * X.pct, `…and +${X.pct}% gold for ${X.days} days`);
  check(q(`S.pets.includes('${X.jr}')`), "…and (15%) the boss's little one as a pet");
  check(store[`monster_attack_${X.key}_once_island_${Y}`] === '1' && store['monster_attack_' + X.cur] === '20', '…and 20 for the Monster Attack! pass, once a year');
  check(q(`(seasonBossPrize(eventNow(), false, function () { return 0.99; }), S.gold)`) === X.coins, 'again the same day: only a small prize');
  check(q(`(function () { S.buildings = [{ type: 'goldmine', lvl: 1, x: 5, y: 5 }]; S.gold = 0; var a = (produce(6000), S.gold); localStorage.removeItem('monster_attack_season_boost'); S.gold = 0; produce(6000); return Math.abs(a / S.gold - ${1 + X.pct / 100}) < 0.001; })()`), 'the boost counts for the gold mines');
  check(/found/.test(q(`seasonRaidDrops(3, function () { return 0; })`)) && q(`seasonRaidDrops(3, function () { return 0.999; })`) === '', 'raids: a small chance of a special item or a pet');
  // the special-item shop
  q(`S = freshSave(); capOf = function () { return 1e6; }; S.pets = []; S.army = {}; ArcadeShop.SEASONS.${id}.addTokens(-1e6); ArcadeShop.SEASONS.${id}.addTokens(105);`);
  check(q('SEASON_SHOP.map(function (x, i) { return buySeasonItem(i); }).every(function (m) { return !/need|limit|already/.test(m); })') && q(`ArcadeShop.SEASONS.${id}.tokens()`) === 0, 'spend them: chest 5, troops 15, tower 25, boss pet 60');
  check(q(`S.pets.includes('${X.jr}') && S.eventTowers.includes('${X.tower}') && S.army['${X.troops[0]}'] === 5`) && /already/.test(q('buySeasonItem(3)')) && /need/.test(q('buySeasonItem(0)')), '…you get the things, once, and never for free');
  check(q(`(function () { renderEvent(); renderEventBtn(); var h = document.getElementById('evBody').innerHTML; return h.indexOf(${JSON.stringify(X.daily)}) > -1 && h.indexOf(${JSON.stringify(X.badge)}) > -1 && h.indexOf('undefined') < 0; })()`), 'the event panel draws');
}
console.log('--- October: two events at once');
for (const k of Object.keys(store)) delete store[k];
const oct = 'new Date(2027, 9, 20)';
check(q(`eventNow(${oct}).id`) === 'halloween' && q(`eventsOn(${oct}).length`) === 2, 'Halloween shows first');
check(/Autumn Harvest is on/.test(q(`switchEvent(${oct})`)) && q(`eventNow(${oct}).id`) === 'harvest' && store.monster_attack_event_pick === 'harvest', '🔄 switch to Autumn Harvest');
check(/Halloween is on/.test(q(`switchEvent(${oct})`)) && q(`eventNow(${oct}).id`) === 'halloween', '…and back');
store.island_clash_event_force = 'summer'; check(q(`switchEvent(${oct})`) === '' && q('eventNow().id') === 'summer', "the owner's switch wins");
store.island_clash_event_force = 'off'; check(q('eventNow()') === null && q('claimSeasonDoor()') === '' && q('seasonRaidDrops(3)') === '', 'events off: no door, no drops');
check(q(`(S.owner = true, panelAction('evall', '', true), Object.values(EVENTS).every(function (e) { return S.eventTowers.includes(e.tower); }))`), '👑 owner: all six event towers');
console.log('\n' + (ok ? 'ISLAND SEASONS PASS' : 'ISLAND SEASONS FAIL'));
process.exit(ok ? 0 : 1);
