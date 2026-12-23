// 🍂 AUTUMN HARVEST (22 Sep – 7 Nov) — everything about this event in Island Clash lives in this file.
// Loaded before the game (see index.html); the functions here run later and use the game's own helpers (S, th, evCur…).
// What all three seasons share (the door, the boss prize, the 🌽 shop) is in index.html under "THE THREE SEASONS".
// From 1 October 🎃 Halloween is on too: Halloween shows first, and the event panel has a 🔄 button to play this one.
(window.IC_EVENT_FILES = window.IC_EVENT_FILES || {}).harvest = {
  id: "harvest", name: "Autumn Harvest", emoji: "🍂", cur: "acorns", curEmoji: "🌰", curName: "Acorns", theme: "autumn", fall: ["🍂", "🍁", "🌰", "🍂"],
  on: (d) => (d.getMonth() === 8 && d.getDate() >= 22) || d.getMonth() === 9 || (d.getMonth() === 10 && d.getDate() <= 7), boss: "🧙‍♀️ Harvest's Witch Island", tower: "corncannon", pets: ["turkey", "crow", "squirrel"],
  dates: "22 Sep – 7 Nov",
  season: true, bossMob: "harvestwitch", jr: "harvestjr", doorGlow: "#ff9f43",
  btn: "linear-gradient(180deg,#e58e26,#8e3b12)", shadow: "0 4px 0 #4f1f07", boat: "🧙‍♀️",
  raid: "🧹 THE BROOM BOATS! Raiders are after your acorns!",
  spell: "harvestmoon", troops: ["piethrower", "tractor"],
  badges: [[3, "🧹 Broom Breaker"], [10, "🍂 King of the Harvest"]],   // 🏅 for beating the boss island 3 and 10 times
  petCost: { turkey: 40, crow: 30, squirrel: 25 }, troopCost: { piethrower: 15, tractor: 12 },   // (troops: for 5)
  TOWERS: {
    corncannon: { name: "Corn Cannon", emoji: "🌽", hp: 420, event: "harvest", base: { gold: 1500, stone: 900 }, def: { range: 5.2, dmg: 13, rate: 16, multi: 3, col: "#f9ca24" }, desc: "🍂 Autumn Harvest — pops corn super fast at 3 troops at once." },
  },
  TROOPS: {   // bought in the event shop, 5 at a time — they can't be trained with gold
    piethrower: { name: "Pie Thrower", emoji: "🥧", cost: 0, house: 3, hp: 120, dmg: 28, range: 3.2, speed: 1.3, rate: 42, unlock: 1, splash: 1.3, event: "harvest", desc: "🍂 Autumn Harvest — throws hot pumpkin pies from far away: a big sticky splash." },
    tractor:    { name: "Tractor",     emoji: "🚜", cost: 0, house: 4, hp: 720, dmg: 22, range: 0.8, speed: 1.0, rate: 44, unlock: 1, targets: "def", event: "harvest", desc: "🍂 Autumn Harvest — a big tank that drives straight over the defences." },
  },
  PETS: {
    turkey:    { name: "Turkey",     emoji: "🦃", hp: 540, dmg: 17, range: 0.8, speed: 1.2, rate: 38, sight: 5,   ring: "#a0522d", stun: 35, event: "harvest", desc: "🍂 Autumn Harvest — GOBBLES so loudly that troops stop and stare (stunned)." },
    crow:      { name: "Crow",       emoji: "🐦‍⬛", hp: 170, dmg: 15, range: 1.0, speed: 2.5, rate: 22, sight: 6.5, ring: "#636e72", flying: true, event: "harvest", desc: "🍂 Autumn Harvest — FLIES: only archers and mages can hit it." },
    squirrel:  { name: "Squirrel",   emoji: "🐿️", hp: 190, dmg: 12, range: 2.8, speed: 2.1, rate: 18, sight: 6,   ring: "#b98a5a", event: "harvest", desc: "🍂 Autumn Harvest — throws acorns from range, very fast." },
    harvestjr: { name: "Harvest Jr", emoji: "🧙‍♀️", hp: 700, dmg: 22, range: 3.0, speed: 1.6, rate: 34, sight: 6,   ring: "#8e44ad", poison: 25, slow: 0.5, event: "harvest", desc: "🍂 Autumn Harvest — RARE: throws potions that POISON and SLOW." },
    harvestwitch: { name: "Harvest the Witch", emoji: "🧙‍♀️", hp: 950, dmg: 24, range: 3.0, speed: 1.3, rate: 46, sight: 6.5, ring: "#8e44ad", big: true, bossMob: true, poison: 25, slow: 0.5, splash: 1.2, event: "harvest", desc: "🍂 Autumn Harvest — the BOSS: throws bubbling potions that POISON and SLOW your troops." },
  },
  SPELLS: {   // in battle, only while the event is on
    harvestmoon: { name: "Harvest Moon", emoji: "🌕", event: "harvest", radius: 3.0, color: "#f9ca24", desc: "🍂 Autumn Harvest — a huge golden moon: your troops there hit 60% harder and run 40% faster for 10 s, and heal 30%." },
  },
  cast(bt, x, y, a, pow, inR) {
    for (const tr of bt.troops) if (tr.hp > 0 && inR(tr)) { tr.hp = Math.min(tr.maxHp, tr.hp + tr.maxHp * 0.3 * pow); tr.rageUntil = Math.max(tr.rageUntil || 0, bt.frame + Math.round(600 * pow)); }
    for (let i = 0; i < 8; i++) bt.shots.push({ x, y: y - 6, tx: x + Math.cos(i * Math.PI / 4) * a.radius * 0.8, ty: y + Math.sin(i * Math.PI / 4) * a.radius * 0.8, t: 20, col: "#f9ca24" });
  },
  THEMES: {
    autumn: { name: "Autumn", emoji: "🍂", grass: ["#c98a3a", "#d79a4a"], beach: "#e8c48a", sea: ["#5b8fb0", "#243b55"], deco: "🍁" },
  },
  CODES: { HOEDOWN: { event: "harvest", acorns: 20, gold: 2000 }, PUMPKINPIE: { event: "harvest", acorns: 30 } },
  dailyName: "🥧 Fresh Pie", dailyBtn: "🥧 Get today's pie", dailyAgain: "pie",
  daily(d) {   // once a day — and the first day of autumn is the big one
    if (d.getMonth() === 8 && d.getDate() === 22) { S.acorns = evCur(this) + 100; S.army.tractor = (S.army.tractor || 0) + 3; return "🍂 THE FIRST DAY OF AUTUMN! 🌰 +100 acorns and 3 🚜 Tractors!"; }
    const n = 8 + Math.floor(Math.random() * 13); S.acorns = evCur(this) + n; return `🥧 Still warm! 🌰 +${n} acorns`;
  },
};
