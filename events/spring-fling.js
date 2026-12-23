// 🌸 SPRING FLING (20 Mar – 30 Apr) — everything about this event in Island Clash lives in this file.
// Loaded before the game (see index.html); the functions here run later and use the game's own helpers (S, th, evCur…).
// What all three seasons share (the door, the boss prize, the 🥕 shop) is in index.html under "THE THREE SEASONS".
(window.IC_EVENT_FILES = window.IC_EVENT_FILES || {}).spring = {
  id: "spring", name: "Spring Fling", emoji: "🌸", cur: "petals", curEmoji: "🌸", curName: "Petals", theme: "blossom", fall: ["🌸", "🌼", "🦋", "🌸"],
  on: (d) => (d.getMonth() === 2 && d.getDate() >= 20) || d.getMonth() === 3, boss: "🐰 Blossom's Bunny Island", tower: "tulip", pets: ["hedgehog", "ladybug", "chick"],
  dates: "20 Mar – 30 Apr",
  season: true, bossMob: "blossom", jr: "blossomjr", doorGlow: "#9be36b",
  btn: "linear-gradient(180deg,#ffa6d5,#5fbf5a)", shadow: "0 4px 0 #2f7a35", boat: "🐰",
  raid: "🥚 THE EGG THIEVES' BOATS! Raiders are after your petals!",
  spell: "flowerstorm", troops: ["bunnyhopper", "gardener"],
  badges: [[3, "🐰 Bunny Buster"], [10, "🌸 King of Spring"]],   // 🏅 for beating the boss island 3 and 10 times
  petCost: { hedgehog: 40, ladybug: 30, chick: 25 }, troopCost: { bunnyhopper: 12, gardener: 15 },   // (troops: for 5)
  TOWERS: {
    tulip: { name: "Tulip Tower", emoji: "🌷", hp: 420, event: "spring", base: { gold: 1500, stone: 900 }, def: { range: 5, dmg: 20, rate: 42, splash: 1.5, slow: true, poison: 14, col: "#ff9ecb" }, desc: "🌸 Spring Fling — puffs clouds of pollen: everyone in the cloud sneezes (SLOWED) and is POISONED." },
  },
  TROOPS: {   // bought in the event shop, 5 at a time — they can't be trained with gold
    bunnyhopper: { name: "Bunny Hopper", emoji: "🐇", cost: 0, house: 2, hp: 130, dmg: 24, range: 0.7, speed: 2.4, rate: 22, unlock: 1, event: "spring", desc: "🌸 Spring Fling — the fastest troop of all: over the bridge before the towers wake up." },
    gardener:    { name: "Gardener",     emoji: "👩‍🌾", cost: 0, house: 4, hp: 260, dmg: 20, range: 2.6, speed: 1.2, rate: 38, unlock: 1, heal: 0.08, event: "spring", desc: "🌸 Spring Fling — throws seeds from range, and every throw HEALS your troops around her." },
  },
  PETS: {
    hedgehog:  { name: "Hedgehog",   emoji: "🦔", hp: 480, dmg: 18, range: 0.7, speed: 1.4, rate: 36, sight: 5,   ring: "#a0522d", charge: 3, event: "spring", desc: "🌸 Spring Fling — rolls up into a spiky ball: a 3× first hit." },
    ladybug:   { name: "Ladybug",    emoji: "🐞", hp: 240, dmg: 14, range: 2.6, speed: 2.0, rate: 26, sight: 5.5, ring: "#e84118", poison: 18, event: "spring", desc: "🌸 Spring Fling — zips about and spits POISON from range." },
    chick:     { name: "Chick",      emoji: "🐥", hp: 170, dmg: 9,  range: 0.6, speed: 2.4, rate: 12, sight: 5.5, ring: "#ffe066", event: "spring", desc: "🌸 Spring Fling — tiny, quick, and never stops pecking." },
    blossomjr: { name: "Blossom Jr", emoji: "🐰", hp: 750, dmg: 28, range: 2.4, speed: 2.0, rate: 34, sight: 6,   ring: "#ff9ecb", charge: 2, stun: 30, event: "spring", desc: "🌸 Spring Fling — RARE: throws carrots that knock troops out for a moment." },
    blossom:   { name: "Blossom the Bunny", emoji: "🐰", hp: 900, dmg: 26, range: 1.4, speed: 1.5, rate: 48, sight: 6, ring: "#ff9ecb", big: true, bossMob: true, charge: 2, splash: 1.3, stun: 30, event: "spring", desc: "🌸 Spring Fling — the BOSS: she hops onto whole groups of troops and squashes them flat." },
  },
  SPELLS: {   // in battle, only while the event is on
    flowerstorm: { name: "Flower Storm", emoji: "🌸", event: "spring", radius: 3.0, color: "#ff9ecb", desc: "🌸 Spring Fling — flowers grow everywhere: your troops there heal 50% and run 40% faster for 6 s, and the defences there stop shooting for 3 s." },
  },
  cast(bt, x, y, a, pow, inR) {
    const f = Math.round(180 * pow);
    for (const b of bt.blds) if (b.hp > 0 && B[b.type].def && inR(b)) b.frozenUntil = bt.frame + f;
    for (const tr of bt.troops) if (tr.hp > 0 && inR(tr)) { tr.hp = Math.min(tr.maxHp, tr.hp + tr.maxHp * 0.5 * pow); tr.rageUntil = Math.max(tr.rageUntil || 0, bt.frame + 2 * f); }
    for (let i = 0; i < 8; i++) bt.shots.push({ x: x + (Math.random() - 0.5) * 4, y: y - 5, tx: x + (Math.random() - 0.5) * a.radius, ty: y + (Math.random() - 0.5) * a.radius, t: 18, col: i % 2 ? "#ff9ecb" : "#ffe066" });
  },
  THEMES: {
    blossom: { name: "Blossom", emoji: "🌸", grass: ["#a8e6a1", "#bdf0b0"], beach: "#ffe3f1", sea: ["#8fd8f5", "#3a7ca5"], deco: "🌷" },
  },
  CODES: { HOPHOP: { event: "spring", petals: 20, gold: 2000 }, EGGHUNT: { event: "spring", petals: 30 } },
  dailyName: "🥚 Egg Hunt", dailyBtn: "🥚 Look for today's egg", dailyAgain: "egg",
  daily(d) {   // once a day — and the last day of the hunt is the big one
    if (d.getMonth() === 3 && d.getDate() === 30) { S.petals = evCur(this) + 100; S.army.gardener = (S.army.gardener || 0) + 3; return "🥚 THE GOLDEN EGG! 🌸 +100 petals and 3 👩‍🌾 Gardeners!"; }
    const n = 8 + Math.floor(Math.random() * 13); S.petals = evCur(this) + n; return `🥚 You found an egg! 🌸 +${n} petals`;
  },
};
