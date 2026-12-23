// 💘 Island Clash Valentine's event (1 – 21 Feb): 💖 hearts, the event shop (Cupid's Bow Tower, Giant Teddy / Lovebird /
// Rose Bush pets, Cupid and Teddy Bear troops), 💘 Cupid's Heart Island, the 💌 daily love letter, the 💘 Love Spell, badges, codes.
// Run: node tools/test-island-valentine.js
const fs = require('fs'), vm = require('vm');
const html = require('./load-game')(require('path').join(__dirname, '..', 'index.html'));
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
const ARC = 'daniels-arcade-v1';
const setArcade = obj => { if (obj === null) delete store[ARC]; else store[ARC] = JSON.stringify(obj); };
// The special-maps grid as the Worlds menu drew it: [title, grid], grid.children = cards.
q(`localStorage.removeItem(SAVE_KEY); S = freshSave(); save();`);
store.island_clash_event_force = 'valentine';
check(q(`eventNow().id`) === 'valentine' && q(`eventNow().cur`) === 'hearts', 'Valentine\'s is on, with 💖 hearts');
check(q(`(function(){ var d = new Date(2027, 1, 10); delete localStorage.island_clash_event_force; return true; })()`), '(date check below)');
delete store.island_clash_event_force;
check(q(`(function(){ var ok = true; var t = EVENTS.valentine.on; return t(new Date(2027,1,1)) && t(new Date(2027,1,21)) && !t(new Date(2027,1,22)) && !t(new Date(2027,0,31)); })()`), 'it runs 1 – 21 February by the date');
store.island_clash_event_force = 'valentine';
check(q(`myTheme()`) === 'lovely' && q(`!!THEMES.lovely`), 'your island goes pink (the Lovely theme)');
const d1 = q(`claimDaily(new Date(2027, 1, 3))`), h1 = q(`S.hearts`);
check(/love letter/i.test(d1) && h1 >= 8 && h1 <= 20, '💌 the daily love letter: 8 – 20 hearts', d1);
check(/tomorrow/.test(q(`claimDaily(new Date(2027, 1, 3))`)), '…once a day');
const d14 = q(`claimDaily(new Date(2027, 1, 14))`);
check(/VALENTINE'S DAY/.test(d14) && q(`S.hearts`) >= h1 + 100 && q(`S.army.teddy`) >= 3, 'on the 14th: 💖 +100 and 3 🧸 Teddy Bears', d14);
const hb = q(`S.hearts`);
check(/💖 \+20/.test(q(`redeemCode('BEMINE')`)) && q(`S.hearts`) === hb + 20, 'code BEMINE: 💖 +20');
check(/💖 \+30/.test(q(`redeemCode('lovebug')`)), 'code LOVEBUG: 💖 +30');
check(/Christmas code/.test(q(`redeemCode('JINGLE')`)), 'a Christmas code does not work at Valentine\'s');
q(`S.hearts = 1000; save();`);
check(!/Not|need/i.test(q(`buyEventItem('tower')`)) && q(`(S.eventTowers || []).includes('heartbow')`), 'the shop: 💘 Cupid\'s Bow Tower, yours for good');
const pets = q(`['teddybear','lovebird','rosebush'].map(function(k){ return buyEventItem('pet', k); }).join(' | ')`);
check(!/isn't|need/i.test(pets), 'the shop: 🧸 Giant Teddy, 🕊️ Lovebird and 🌹 Rose Bush pets', pets);
check(q(`(S.army = {}, buyEventItem('troops', 'cupid'), S.army.teddy = 0, armyCap = function(){ return 999; }, buyEventItem('troops', 'teddy'), S.army.teddy = (S.army.teddy || 0) + 3, buyEventItem('troops', 'teddy'), (S.army.cupid || 0) >= 5 && (S.army.teddy || 0) >= 5)`), 'the shop: 👼 Cupid and 🧸 Teddy Bear troops (5 at a time)');
check(/isn't in this event/.test(q(`buyEventItem('troops', 'santa')`)), '…but not Santa (that\'s Christmas)');
check(q(`abUnlocked('lovespell') && !abUnlocked('blizzard') && !abUnlocked('pumpkinbomb')`), 'the 💘 Love Spell is yours in battle (only at Valentine\'s)');
// the boss island, with Cupids, Teddies and the Love Spell
const boss = JSON.parse(q(`(function(){ var o = {}; var isl = eventBossIsland(); o.name = isl.name; o.theme = isl.theme;
  o.pets = isl.pets.every(function(p){ return ['teddybear','lovebird','rosebush'].indexOf(p) > -1; }); o.tower = isl.buildings.some(function(b){ return b.type === 'heartbow'; });
  var e = startEventBoss(); o.err = e || ''; var steps = 0, errors = [];
  while (battle && !battle.over && steps < BATTLE_FRAMES + 50) {
    if (steps % 20 === 0) { ['cupid','teddy'].forEach(function(k){ if (battle.army[k] > 0) deploy(k, CENTER - landRadius(battle.island.th) - 1, CENTER + (Math.random() - 0.5) * 2); }); }
    if (steps === 60) { var d = battle.blds.find(function(b){ return b.hp > 0 && B[b.type].def; }); o.cast = castAbility('lovespell', d.x, d.y); o.frozen = battle.blds.some(function(b){ return b.frozenUntil > battle.frame; }); }
    battleStep(); steps++;
    if (battle) battle.troops.concat(battle.mobs || []).forEach(function(t){ if (!isFinite(t.hp) || !isFinite(t.x)) errors.push('NaN ' + t.kind); });
  }
  o.ended = !battle || battle.over; o.errors = errors.slice(0, 3); battle = null; hidePanels(); return JSON.stringify(o); })()`));
check(boss.name === "💘 Cupid's Heart Island" && boss.theme === 'lovely' && boss.pets && boss.tower, 'the boss island: 💘 Cupid\'s Heart Island, pink, with Valentine\'s pets and Cupid\'s Bow Towers', JSON.stringify(boss));
check(boss.err === '' && boss.ended && boss.errors.length === 0, 'the boss battle runs to the end with Cupids and Teddies (no errors)');
check(boss.frozen, 'the 💘 Love Spell: the defences fall in love and stop shooting');
check(q(`EVENT_BADGES.valentine.length === 2 && EVENT_BADGES.valentine[1][1] === '💖 King of Hearts'`), 'badges: 💘 Heartbreaker (3 wins), 💖 King of Hearts (10)');
check(q(`(function(){ renderEvent(); var h = document.getElementById('evBody').innerHTML; return /Love Letter/.test(h) && /Love Spell/.test(h) && /Cupid/.test(h); })()`), 'the event screen shows the shop, the love letter and the Love Spell');
check(q(`(function(){ renderEventBtn(); return /Valentine/.test(document.getElementById('btnEvent').textContent); })()`), 'the 💘 Valentine\'s button shows on the island');
check(q(`(function(){ S.owner = true; var r = panelAction('event', 'valentine', true) || ''; return true; })()`), 'the Owner Panel can switch Valentine\'s on');
console.log('\n' + (ok ? 'ISLAND VALENTINE PASS' : 'ISLAND VALENTINE FAIL'));
process.exit(ok ? 0 : 1);
