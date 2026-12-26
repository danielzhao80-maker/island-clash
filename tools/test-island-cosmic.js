// 🌠 Island Clash: the 5 Cosmic Warrior challenges (🛒 Shop), the badge and the troop armour.
// Run: node tools/test-island-cosmic.js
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
q(`localStorage.removeItem(SAVE_KEY); S = freshSave(); save(); S.nextRaidAt = Date.now() + 9e6;
window.ArcadeShop = (function(){ var s = { owned: [], on: null }; return { load: () => s, update: f => { f(s); }, earnHero: id => { if (s.owned.includes(id)) return false; s.owned.push(id); s.on = id; return true; }, heroSkin: () => s.on }; })();
S.buildings.find(b => b.type === 'townhall').lvl = 4; S.rank = 4;
// play challenge i to exactly this many stars, then end it the way the game does
function go(i, stars, change) { S.army = { warrior: 20 }; var e = startCosmic(i); if (e) return e;
  battle.blds.forEach(b => { if (stars === 3 || (stars === 1 && b.type !== 'townhall')) b.hp = 0; }); if (change) change(battle);
  var got = starsOf(battle); if (got !== stars) return 'stars ' + got; endBattle(); battle = null; return cosmicDone(); }`);
check(q(`COSMIC.length`) === 5 && q(`cosmicDone()`) === 0, '5 challenges, none done');
check(/🔒/.test(q(`startCosmic(1)`)) && !q(`battle`), 'number 2 is locked until number 1 is won');
check(q(`[0,1,2,3,4].every(i => { var l = cosmicIsland(i); return l.theme === 'cosmic' && l.buildings.length > 0; }) && !THEME_ORDER.includes('cosmic')`), 'they are space islands, and ordinary raids never are');
check(q(`go(0, 0)`) === 0, 'losing does not count'); check(q(`go(0, 1)`) === 1, 'winning opens the next one');
check(q(`go(1, 1)`) === 1 && q(`go(1, 3)`) === 2, 'Twin Moons needs 2 stars');
check(q(`go(2, 1, b => { b.frame = b.starAt = 26 * 120; })`) === 2 && q(`go(2, 1, b => { b.frame = b.starAt = 24 * 120; })`) === 3, 'Comet Rush needs a star within 25 seconds');
check(q(`go(3, 1, b => { b.sent = 16; })`) === 3 && q(`go(3, 1, b => { b.sent = 15; })`) === 4, 'Tiny Squad allows 15 troops');
check(!q(`cosmicArmorOn()`), 'no armour before all 5');
check(q(`go(4, 3)`) === 5 && q(`ArcadeShop.load().owned.join()`) === 'ic-cosmic,hero-cosmic' && q(`cosmicArmorOn()`), 'all 5: the badge and the armour');
check(q(`(function(){ doRebirth(true); return cosmicDone(); })()`) === 5 && q(`(function(){ doReset(true); return cosmicDone(); })()`) === 5, 'a rebirth or reset keeps them');
check(q(`(function(){ S.army = { warrior: 3 }; startCosmic(0); battle.troops.push({ kind: 'warrior', x: 2, y: 2, hp: 9, maxHp: 9, dmg: 1, cd: 0, stage: 0 }); drawCosmicArmor(50, 50, 1); battle = null; return true; })()`), 'the armour draws');
// 🔱 Ocean Guardian: the second skin (shop, or dropped by the Star King and the event boss island)
q(`ArcadeShop.drops = 0; ArcadeShop.bossDrop = id => { ArcadeShop.drops++; return 'DROP ' + id; }; ArcadeShop.load().on = 'hero-ocean';`);
check(q(`troopArmor() === drawOceanArmor`) && q(`(function(){ ArcadeShop.load().on = 'hero-cosmic'; return troopArmor() === drawCosmicArmor; })()`) && q(`(function(){ ArcadeShop.load().on = null; return troopArmor() === null; })()`), 'the troops wear the skin that is on');
check(q(`(function(){ for (var t = 0; t < 5; t += 0.3) drawOceanArmor(50, 50, t); return true; })()`), 'the ocean armour draws');
q(`S.cosmic = 5`); q(`go(0, 1)`); check(q(`ArcadeShop.drops`) === 0, 'the other challenges drop nothing');
q(`go(4, 0)`); check(q(`ArcadeShop.drops`) === 0, 'losing to the Star King drops nothing');
q(`go(4, 3)`); check(q(`ArcadeShop.drops`) === 1, 'beating the Star King does, even the second time');
q(`EVENTS.christmas && localStorage.setItem('island_clash_event_force', 'christmas')`);
check(q(`(function(){ S.army = { warrior: 20 }; var e = startEventBoss(); if (e) return e; battle.blds.forEach(b => { b.hp = 0; }); endBattle(); battle = null; return ArcadeShop.drops; })()`) === 2, 'and so does the event boss island');
console.log('\n' + (ok ? 'ISLAND COSMIC PASS' : 'ISLAND COSMIC FAIL'));
process.exit(ok ? 0 : 1);
