// ☀️ SUMMER SOLSTICE (20 Jun – 31 Jul) — everything about this event in Island Clash lives in this file.
// Loaded before the game (see index.html); the functions here run later and use the game's own helpers (S, th, evCur…).
// What all three seasons share (the door, the boss prize, the 🍍 shop) is in index.html under "THE THREE SEASONS".
(window.IC_EVENT_FILES = window.IC_EVENT_FILES || {}).summer = {
  id: "summer", name: "Summer Solstice", emoji: "☀️", cur: "shells", curEmoji: "🐚", curName: "Shells", theme: "sunny", fall: ["☀️", "🫧", "🐚", "🫧"],
  on: (d) => (d.getMonth() === 5 && d.getDate() >= 20) || d.getMonth() === 6, boss: "🐲 Sunbeam's Dragon Island", tower: "beachball", pets: ["seal", "seagull", "crab"],
  dates: "20 Jun – 31 Jul",
  season: true, bossMob: "sunbeam", jr: "sunbeamjr", doorGlow: "#ffd23a",
  btn: "linear-gradient(180deg,#ffc93c,#0984e3)", shadow: "0 4px 0 #064a80", boat: "🏖️",
  raid: "🏄 THE SURF PIRATES' BOATS! Raiders are after your shells!",
  spell: "tidalwave", troops: ["surfer", "lifeguard"],
  badges: [[3, "🐲 Dragon Tamer"], [10, "☀️ King of Summer"]],   // 🏅 for beating the boss island 3 and 10 times
  petCost: { seal: 40, seagull: 30, crab: 25 }, troopCost: { surfer: 12, lifeguard: 15 },   // (troops: for 5)
  TOWERS: {
    beachball: { name: "Beach Ball Launcher", emoji: "🏐", hp: 420, event: "summer", base: { gold: 1500, stone: 900 }, def: { range: 5, dmg: 24, rate: 34, chain: 3, push: 0.7, col: "#ffd23a" }, desc: "☀️ Summer Solstice — beach balls that BOUNCE to 3 more troops and knock them back." },
  },
  TROOPS: {   // bought in the event shop, 5 at a time — they can't be trained with gold
    surfer:    { name: "Surfer",    emoji: "🏄", cost: 0, house: 3, hp: 170, dmg: 30, range: 0.8, speed: 2.1, rate: 28, unlock: 1, splash: 1.1, event: "summer", desc: "☀️ Summer Solstice — rides in fast, and the wave hits several buildings at once." },
    lifeguard: { name: "Lifeguard", emoji: "🛟", cost: 0, house: 4, hp: 620, dmg: 14, range: 0.8, speed: 1.0, rate: 40, unlock: 1, targets: "def", heal: 0.05, event: "summer", desc: "☀️ Summer Solstice — a tough tank that goes for the defences and HEALS the troops around it." },
  },
  PETS: {
    seal:      { name: "Seal",       emoji: "🦭", hp: 540, dmg: 18, range: 0.8, speed: 1.1, rate: 40, sight: 5,   ring: "#74b9ff", push: 1.0, event: "summer", desc: "☀️ Summer Solstice — SLAPS troops away with its tail." },
    seagull:   { name: "Seagull",    emoji: "🐦", hp: 180, dmg: 15, range: 0.8, speed: 2.5, rate: 22, sight: 6,   ring: "#dcdde1", flying: true, event: "summer", desc: "☀️ Summer Solstice — FLIES: only archers and mages can hit it." },
    crab:      { name: "Crab",       emoji: "🦀", hp: 320, dmg: 13, range: 0.7, speed: 1.3, rate: 24, sight: 5,   ring: "#e84118", slow: 0.5, event: "summer", desc: "☀️ Summer Solstice — PINCHES: troops it grabs can only limp (SLOWED)." },
    sunbeamjr: { name: "Sunbeam Jr", emoji: "🐲", hp: 720, dmg: 24, range: 2.6, speed: 1.6, rate: 36, sight: 6,   ring: "#ffb52e", burn: 25, splash: 0.9, event: "summer", desc: "☀️ Summer Solstice — RARE: breathes little sunbeams that BURN whole groups." },
    sunbeam:   { name: "Sunbeam the Dragon", emoji: "🐲", hp: 1000, dmg: 24, range: 2.6, speed: 1.2, rate: 50, sight: 6, ring: "#ffb52e", big: true, bossMob: true, burn: 25, splash: 1.3, event: "summer", desc: "☀️ Summer Solstice — the BOSS: breathes a huge beam of sunshine that BURNS whole groups of troops." },
  },
  SPELLS: {   // in battle, only while the event is on
    tidalwave: { name: "Tidal Wave", emoji: "🌊", event: "summer", radius: 2.8, color: "#48dbfb", desc: "☀️ Summer Solstice — a giant wave crashes down: it smashes every building there, and washes the defences and animals out for 3 s." },
  },
  cast(bt, x, y, a, pow, inR) {
    const dmg = Math.round((220 + 60 * th()) * pow), f = Math.round(180 * pow);
    for (const b of bt.blds) if (b.hp > 0 && inR(b)) { b.hp = Math.max(0, b.hp - dmg); if (b.hp <= 0) bt.fx.push({ x: b.x, y: b.y, t: 30, boom: true }); else if (B[b.type].def) b.frozenUntil = bt.frame + f; }
    for (const m of bt.mobs || []) if (m.hp > 0 && inR(m)) { m.hp -= dmg * 0.5; m.frozenUntil = bt.frame + f; }
    for (let i = 0; i < 9; i++) bt.shots.push({ x: x - 4, y: y + (i - 4) * a.radius / 4, tx: x + a.radius, ty: y + (i - 4) * a.radius / 4, t: 18, col: "#48dbfb" });
  },
  THEMES: {
    sunny: { name: "Sunny Beach", emoji: "☀️", grass: ["#ffe08a", "#ffe9a8"], beach: "#fff3c9", sea: ["#2fd3f0", "#0a6ebd"], deco: "⛱️" },
  },
  CODES: { SUNSHINE: { event: "summer", shells: 20, gold: 2000 }, SANDCASTLE: { event: "summer", shells: 30 } },
  dailyName: "🍦 Ice Cream", dailyBtn: "🍦 Get today's ice cream", dailyAgain: "ice cream",
  daily(d) {   // once a day — and the longest day of the year is the big one
    if (d.getMonth() === 5 && d.getDate() === 21) { S.shells = evCur(this) + 100; S.army.lifeguard = (S.army.lifeguard || 0) + 3; return "☀️ THE LONGEST DAY OF THE YEAR! 🐚 +100 shells and 3 🛟 Lifeguards!"; }
    const n = 8 + Math.floor(Math.random() * 13); S.shells = evCur(this) + n; return `🍦 Yum! 🐚 +${n} shells`;
  },
};
