// 💘 VALENTINE'S (1 – 21 Feb) — everything about this event in Island Clash lives in this file.
// Loaded before the game (see index.html); the functions here run later and use the game's own helpers (S, th, evCur…).
(window.IC_EVENT_FILES = window.IC_EVENT_FILES || {}).valentine = {
  id: "valentine", name: "Valentine's", emoji: "💘", cur: "hearts", curEmoji: "💖", curName: "Hearts", theme: "lovely", fall: ["💖", "🌹", "💕", "💘"],
               on: (d) => d.getMonth() === 1 && d.getDate() <= 21, boss: "💘 Cupid's Heart Island", tower: "heartbow", pets: ["teddybear", "lovebird", "rosebush"],
  dates: "1 – 21 Feb",
  btn: "linear-gradient(180deg,#ff8fb8,#e84393)", shadow: "0 4px 0 #8e1f55", boat: "💔",
  raid: "💔 THE HEARTBREAKERS' BOATS! Raiders are after your hearts!",
  spell: "lovespell", troops: ["cupid", "teddy"],
  badges: [[3, "💘 Heartbreaker"], [10, "💖 King of Hearts"]],   // 🏅 for beating the boss island 3 and 10 times
  petCost: { teddybear: 40, lovebird: 30, rosebush: 25 }, troopCost: { cupid: 15, teddy: 12 },   // (troops: for 5)
  TOWERS: {
    heartbow: { name: "Cupid's Bow Tower",    emoji: "💘", hp: 420, event: "valentine", base: { gold: 1500, stone: 900 }, def: { range: 5.5, dmg: 24, rate: 30, multi: 3, slow: true, col: "#ff4d8d" }, desc: "💘 Valentine's — fires love arrows at 3 troops at once, and they go weak at the knees (SLOWED)." },
  },
  TROOPS: {   // bought in the event shop, 5 at a time — they can't be trained with gold
    cupid:     { name: "Cupid",          emoji: "👼", cost: 0, house: 3, hp: 120, dmg: 24, range: 3.2, speed: 1.5, rate: 30, unlock: 1, heal: 0.06, event: "valentine", desc: "💘 Valentine's — flies in firing love arrows from far away, and every arrow HEALS your troops around her." },
    teddy:     { name: "Teddy Bear",     emoji: "🧸", cost: 0, house: 4, hp: 700, dmg: 12, range: 0.8, speed: 0.9, rate: 40, unlock: 1, targets: "def", event: "valentine", desc: "💘 Valentine's — a big cuddly tank that hugs the defences to pieces." },
  },
  PETS: {
    teddybear: { name: "Giant Teddy",   emoji: "🧸", hp: 560, dmg: 16, range: 0.8, speed: 0.9, rate: 40, sight: 5,   ring: "#ff9fc6", slow: 0.5, event: "valentine", desc: "💘 Valentine's — so huggable: troops it hugs are SLOWED." },
    lovebird:  { name: "Lovebird",      emoji: "🕊️", hp: 260, dmg: 20, range: 0.8, speed: 2.5, rate: 30, sight: 6,   ring: "#ff6b9d", charge: 3, event: "valentine", desc: "💘 Valentine's — swoops in super fast with a 3× peck CHARGE." },
    rosebush:  { name: "Rose Bush",     emoji: "🌹", hp: 300, dmg: 12, range: 2.6, speed: 0.8, rate: 30, sight: 5.5, ring: "#e84393", poison: 20, event: "valentine", desc: "💘 Valentine's — shoots thorns from range that POISON troops." },
  },
  SPELLS: {   // in battle, only while the event is on
    lovespell:   { name: "Love Spell",   emoji: "💘", event: "valentine", radius: 3.0, color: "#ff6b9d", desc: "💘 Valentine's — defences and animals in the area fall in love and stop fighting for 6 s, and your troops there heal 30%." },
  },
  cast(bt, x, y, a, pow, inR) {
    const f = Math.round(360 * pow);   // they fall in love: no fighting for a while, and your troops there feel better
    for (const b of bt.blds) if (b.hp > 0 && B[b.type].def && inR(b)) b.frozenUntil = bt.frame + f;
    for (const m of bt.mobs || []) if (m.hp > 0 && inR(m)) m.frozenUntil = bt.frame + f;
    for (const tr of bt.troops) if (tr.hp > 0 && inR(tr)) tr.hp = Math.min(tr.maxHp, tr.hp + tr.maxHp * 0.3 * pow);
    for (let i = 0; i < 6; i++) bt.shots.push({ x: x + (Math.random() - 0.5), y: y - 5, tx: x + (Math.random() - 0.5) * a.radius, ty: y + (Math.random() - 0.5) * a.radius, t: 14, col: "#ff6b9d" });
  },
  THEMES: {
    lovely: { name: "Lovely", emoji: "💘", grass: ["#ffd1e3", "#ffe3ee"], beach: "#ffeef5", sea: ["#ff8fb8", "#7a1f4a"], deco: "🌹" },
  },
  CODES: { BEMINE: { event: "valentine", hearts: 20, gold: 2000 }, LOVEBUG: { event: "valentine", hearts: 30 } },
  dailyName: "💌 Love Letter", dailyBtn: "💌 Open today's love letter", dailyAgain: "love letter",
  daily(d) {   // once a day
    if (d.getMonth() === 1 && d.getDate() === 14) { S.hearts = evCur(this) + 100; S.army.teddy = (S.army.teddy || 0) + 3; return "💘 HAPPY VALENTINE'S DAY! 💖 +100 hearts and 3 🧸 Teddy Bears!"; }
    const h = 8 + Math.floor(Math.random() * 13); S.hearts = evCur(this) + h; return `💌 A love letter! 💖 +${h} hearts`;
  },
};
