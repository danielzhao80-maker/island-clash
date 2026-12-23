// 🎃 HALLOWEEN (1 Oct – 7 Nov) — everything about this event in Island Clash lives in this file.
// Loaded before the game (see index.html); the functions here run later and use the game's own helpers (S, th, evCur…).
(window.IC_EVENT_FILES = window.IC_EVENT_FILES || {}).halloween = {
  id: "halloween", name: "Halloween", emoji: "🎃", cur: "candy", curEmoji: "🍬", curName: "Candy", theme: "spooky", fall: ["🦇", "🍂", "🦇", "👻"],
               on: (d) => d.getMonth() === 9 || (d.getMonth() === 10 && d.getDate() <= 7), boss: "🎃 Pumpkin King's Haunted Isle", tower: "pumpkin", pets: ["jack", "zombie", "spider"],
  dates: "1 Oct – 7 Nov",
  btn: "linear-gradient(180deg,#ff9f43,#d35400)", shadow: "0 4px 0 #6e2c00", boat: "👻",
  raid: "👻 GHOST SHIPS! Spooky raiders are attacking!",
  spell: "pumpkinbomb", troops: ["witch", "bomber"],
  badges: [[3, "🎃 Pumpkin Smasher"], [10, "👑 Pumpkin King Slayer"]],   // 🏅 for beating the boss island 3 and 10 times
  petCost: { jack: 40, zombie: 30, spider: 25 }, troopCost: { witch: 15, bomber: 12 },   // (troops: for 5)
  TOWERS: {
    pumpkin:  { name: "Pumpkin Cannon",       emoji: "🎃", hp: 420, event: "halloween", base: { gold: 1500, stone: 900 }, def: { range: 4.5, dmg: 30, rate: 55, splash: 1.4, burn: 20, col: "#e67e22" }, desc: "🎃 Halloween — fires flaming pumpkins: big splash that BURNS." },
  },
  TROOPS: {   // bought in the event shop, 5 at a time — they can't be trained with gold
    witch:     { name: "Witch",          emoji: "🧙‍♀️", cost: 0, house: 3, hp: 110, dmg: 26, range: 3,   speed: 1.3, rate: 40, unlock: 1, splash: 1.3, event: "halloween", desc: "🎃 Halloween — hexes whole groups of buildings from range." },
    bomber:    { name: "Pumpkin Bomber", emoji: "🎃", cost: 0, house: 2, hp: 90,  dmg: 160, range: 0.7, speed: 1.8, rate: 20, unlock: 1, targets: "def", boom: 1.8, event: "halloween", desc: "🎃 Halloween — runs at a defence and EXPLODES (big splash, once)." },
  },
  PETS: {
    jack:     { name: "Jack-o'-Lantern", emoji: "🎃", hp: 300, dmg: 20, range: 0.8, speed: 1.4, rate: 40, sight: 5,   ring: "#e67e22", burn: 25, splash: 0.8, event: "halloween", desc: "🎃 Halloween — a fiery pumpkin: BURNS the troops around it." },
    zombie:   { name: "Zombie",          emoji: "🧟", hp: 500, dmg: 16, range: 0.7, speed: 0.9, rate: 45, sight: 4.5, ring: "#6ab04c", poison: 25, event: "halloween", desc: "🎃 Halloween — slow but tough, and its bite POISONS." },
    spider:   { name: "Giant Spider",    emoji: "🕷️", hp: 220, dmg: 14, range: 0.7, speed: 2.2, rate: 25, sight: 5.5, ring: "#2d3436", slow: 0.5, event: "halloween", desc: "🎃 Halloween — fast, and its webs SLOW your troops." },
  },
  SPELLS: {   // in battle, only while the event is on
    pumpkinbomb: { name: "Pumpkin Bomb", emoji: "🎃", event: "halloween", radius: 2.4, color: "#e67e22", desc: "🎃 Halloween — a giant flaming pumpkin that blasts every building in a big area." },
  },
  cast(bt, x, y, a, pow, inR) {
    const dmg = Math.round((350 + 90 * th()) * pow);
    for (const b of bt.blds) if (b.hp > 0 && inR(b)) { b.hp = Math.max(0, b.hp - dmg); if (b.hp <= 0) bt.fx.push({ x: b.x, y: b.y, t: 30, boom: true }); }
    for (const m of bt.mobs || []) if (m.hp > 0 && inR(m)) m.hp -= dmg;
    bt.fx.push({ x, y, t: 30, boom: true });
  },
  THEMES: {
    spooky: { name: "Spooky", emoji: "🎃", grass: ["#3b2a4a", "#463357"], beach: "#2a1f33", sea: ["#3d1f5c", "#0b0614"], deco: "🎃" },
  },
  CODES: { SPOOKY: { event: "halloween", candy: 20, gold: 2000 }, PUMPKIN: { event: "halloween", candy: 30 } },
  dailyName: "🚪 Trick or Treat", dailyBtn: "🚪 Knock on the door", dailyAgain: "trick or treat",
  daily(d) {   // once a day
    if (Math.random() < 0.25) { S.candy = evCur(this) + 3; return "👻 TRICK! BOO! … ok, here's 🍬 3 anyway."; }
    const c = 10 + Math.floor(Math.random() * 16), g = Math.min(1000 + 300 * th(), capOf() - S.gold);
    S.candy = evCur(this) + c; S.gold += Math.max(0, g); return `🍬 TREAT! +${c} candy and 🪙 ${Math.max(0, g).toLocaleString()}`;
  },
};
