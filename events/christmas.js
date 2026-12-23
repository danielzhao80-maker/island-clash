// 🎄 CHRISTMAS (1 Dec – 7 Jan) — everything about this event in Island Clash lives in this file.
// Loaded before the game (see index.html); the functions here run later and use the game's own helpers (S, th, evCur…).
(window.IC_EVENT_FILES = window.IC_EVENT_FILES || {}).christmas = {
  id: "christmas", name: "Christmas", emoji: "🎄", cur: "presents", curEmoji: "🎁", curName: "Presents", theme: "snowy", fall: ["❄️", "❄️", "❄️", "⛄"],
               on: (d) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7), boss: "🎅 Santa's Frost Fortress", tower: "xmastree", pets: ["snowman", "reindeer", "elf"],
  dates: "1 Dec – 7 Jan",
  btn: "linear-gradient(180deg,#ff6b6b,#c0392b)", shadow: "0 4px 0 #7b1d14", boat: "🎅",
  raid: "🎅 THE GRINCH'S BOATS! Raiders are after your presents!",
  spell: "blizzard", troops: ["santa", "snowgolem"],
  badges: [[3, "🎄 Santa's Helper"], [10, "🎅 Christmas Hero"]],   // 🏅 for beating the boss island 3 and 10 times
  petCost: { snowman: 40, reindeer: 30, elf: 25 }, troopCost: { santa: 15, snowgolem: 12 },   // (troops: for 5)
  TOWERS: {
    xmastree: { name: "Christmas Tree Tower", emoji: "🎄", hp: 420, event: "christmas", base: { gold: 1500, stone: 900 }, def: { range: 5, dmg: 22, rate: 35, chain: 3, slow: true, col: "#e74c3c" }, desc: "🎄 Christmas — shoots ornaments that bounce to 3 more troops and SLOW them." },
  },
  TROOPS: {   // bought in the event shop, 5 at a time — they can't be trained with gold
    santa:     { name: "Santa",          emoji: "🎅", cost: 0, house: 4, hp: 300, dmg: 18, range: 2.6, speed: 1.1, rate: 40, unlock: 1, heal: 0.08, event: "christmas", desc: "🎄 Christmas — throws presents, and every throw HEALS your troops around him." },
    snowgolem: { name: "Snow Golem",     emoji: "⛄", cost: 0, house: 4, hp: 650, dmg: 14, range: 0.8, speed: 0.8, rate: 40, unlock: 1, targets: "def", event: "christmas", desc: "🎄 Christmas — a huge snowy tank that goes for the defences." },
  },
  PETS: {
    snowman:  { name: "Snowman",         emoji: "☃️", hp: 450, dmg: 18, range: 2.5, speed: 0.9, rate: 40, sight: 5.5, ring: "#dfe6e9", slow: 0.5, event: "christmas", desc: "🎄 Christmas — throws snowballs from range that SLOW troops." },
    reindeer: { name: "Reindeer",        emoji: "🦌", hp: 350, dmg: 22, range: 0.8, speed: 2.4, rate: 35, sight: 5.5, ring: "#a0522d", charge: 3, event: "christmas", desc: "🎄 Christmas — super fast, with a 3× antler CHARGE." },
    elf:      { name: "Elf",             emoji: "🧝", hp: 180, dmg: 12, range: 2.8, speed: 2.0, rate: 20, sight: 6,   ring: "#27ae60", event: "christmas", desc: "🎄 Christmas — a quick little archer that shoots very fast." },
  },
  SPELLS: {   // in battle, only while the event is on
    blizzard:    { name: "Blizzard",     emoji: "❄️", event: "christmas", radius: 3.5, color: "#dff9fb", desc: "🎄 Christmas — a huge snowstorm: defences and animals in a big area freeze for 7 s." },
  },
  cast(bt, x, y, a, pow, inR) {
    const f = Math.round(420 * pow);
    for (const b of bt.blds) if (b.hp > 0 && B[b.type].def && inR(b)) b.frozenUntil = bt.frame + f;
    for (const m of bt.mobs || []) if (m.hp > 0 && inR(m)) m.frozenUntil = bt.frame + f;
  },
  THEMES: {
    snowy:  { name: "Snowy",  emoji: "🎄", grass: ["#eef4fa", "#ffffff"], beach: "#d7e7f5", sea: ["#4b7bab", "#16314f"], deco: "🎄" },
  },
  CODES: { JINGLE: { event: "christmas", presents: 20, gold: 2000 }, SNOWBALL: { event: "christmas", presents: 30 } },
  dailyName: "📅 Advent Calendar", dailyBtn: "📅 Open today's door", dailyAgain: "door",
  daily(d) {   // once a day
    const dec = d.getMonth() === 11, n = d.getDate();
    if (dec && n === 25) { S.presents = evCur(this) + 100; S.army.snowgolem = (S.army.snowgolem || 0) + 3; return "🎅 MERRY CHRISTMAS! 🎁 +100 presents and 3 ⛄ Snow Golems!"; }
    if (dec && n <= 24) { S.presents = evCur(this) + 5 + n; return `📅 Door ${n}: 🎁 +${5 + n} presents`; }
    S.presents = evCur(this) + 10; return "📅 🎁 +10 presents";
  },
};
