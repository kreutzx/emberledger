// Emberledger content: 48 cards, 18 relics, 8 potions, 17 enemies, 8 events.
// Card fx keys: dmg hits block draw energy vuln weak ember str dex heal gold
// thorns regen exhaust aoe selfHp maxHp. "up" overrides fx when upgraded.
const C = (id, name, cost, type, rarity, icon, fx, text, up = {}) =>
  ({ id, name, cost, type, rarity, icon, fx, text, up });
export const CARDS = [
  C('strike', 'Ember Strike', 1, 'attack', 'starter', '🗡️', { dmg: 6 }, 'Deal 6 damage.', { dmg: 9 }),
  C('guard', 'Ledger Guard', 1, 'skill', 'starter', '🛡️', { block: 5 }, 'Gain 5 Block.', { block: 8 }),
  C('kindle', 'Kindle', 1, 'skill', 'starter', '🔥', { ember: 3 }, 'Apply 3 Ember. Ember burns at turn end.', { ember: 5 }),
  C('slash', 'Cinder Slash', 1, 'attack', 'common', '⚔️', { dmg: 8 }, 'Deal 8 damage.', { dmg: 11 }),
  C('jab', 'Quick Jab', 0, 'attack', 'common', '👊', { dmg: 4 }, 'Deal 4 damage.', { dmg: 6 }),
  C('twin', 'Twin Sparks', 1, 'attack', 'common', '✨', { dmg: 4, hits: 2 }, 'Deal 4 damage twice.', { dmg: 6, hits: 2 }),
  C('brace', 'Brace', 1, 'skill', 'common', '🧱', { block: 8 }, 'Gain 8 Block.', { block: 11 }),
  C('study', 'Study the Ledger', 1, 'skill', 'common', '📖', { draw: 2 }, 'Draw 2 cards.', { draw: 3 }),
  C('trip', 'Tripwire', 1, 'attack', 'common', '🪤', { dmg: 5, weak: 1 }, 'Deal 5. Apply 1 Weak.', { dmg: 7, weak: 2 }),
  C('expose', 'Expose', 1, 'skill', 'common', '🎯', { vuln: 2 }, 'Apply 2 Vulnerable.', { vuln: 3 }),
  C('shove', 'Shove', 1, 'attack', 'common', '💨', { dmg: 7, block: 4 }, 'Deal 7. Gain 4 Block.', { dmg: 10, block: 6 }),
  C('embertoss', 'Ember Toss', 1, 'attack', 'common', '☄️', { dmg: 5, ember: 2 }, 'Deal 5. Apply 2 Ember.', { dmg: 7, ember: 3 }),
  C('bandage', 'Field Bandage', 1, 'skill', 'common', '🩹', { heal: 4, exhaust: 1 }, 'Heal 4. Exhaust.', { heal: 7, exhaust: 1 }),
  C('coin', 'Coin Trick', 0, 'skill', 'common', '🪙', { gold: 6, exhaust: 1 }, 'Gain 6 gold. Exhaust.', { gold: 10, exhaust: 1 }),
  C('sweep', 'Ash Sweep', 1, 'attack', 'common', '🧹', { dmg: 5, aoe: 1 }, 'Deal 5 damage to ALL enemies.', { dmg: 8, aoe: 1 }),
  C('focus', 'Focus', 0, 'skill', 'common', '🧘', { energy: 1, exhaust: 1 }, 'Gain 1 Energy. Exhaust.', { energy: 2, exhaust: 1 }),
  C('heavy', 'Heavy Ledger', 2, 'attack', 'uncommon', '📕', { dmg: 14 }, 'Deal 14 damage.', { dmg: 19 }),
  C('flurry', 'Flurry of Pages', 1, 'attack', 'uncommon', '📄', { dmg: 3, hits: 3 }, 'Deal 3 damage 3 times.', { dmg: 4, hits: 3 }),
  C('wall', 'Iron Wall', 2, 'skill', 'uncommon', '🏰', { block: 14 }, 'Gain 14 Block.', { block: 18 }),
  C('rage', 'Smouldering Rage', 1, 'power', 'uncommon', '😤', { str: 2 }, 'Gain 2 Strength.', { str: 3 }),
  C('footwork', 'Footwork', 1, 'power', 'uncommon', '👟', { dex: 2 }, 'Gain 2 Dexterity.', { dex: 3 }),
  C('ignite', 'Ignite', 1, 'skill', 'uncommon', '🧨', { ember: 6 }, 'Apply 6 Ember.', { ember: 9 }),
  C('drain', 'Drain Ink', 1, 'attack', 'uncommon', '🖋️', { dmg: 7, heal: 3 }, 'Deal 7. Heal 3.', { dmg: 10, heal: 4 }),
  C('uppercut', 'Uppercut', 2, 'attack', 'uncommon', '🥊', { dmg: 12, weak: 1, vuln: 1 }, 'Deal 12. 1 Weak, 1 Vulnerable.', { dmg: 16, weak: 2, vuln: 2 }),
  C('secondwind', 'Second Wind', 1, 'skill', 'uncommon', '🌬️', { block: 6, draw: 1 }, 'Gain 6 Block. Draw 1.', { block: 9, draw: 2 }),
  C('thorns', 'Thorn Binding', 1, 'power', 'uncommon', '🌵', { thorns: 3 }, 'Gain 3 Thorns.', { thorns: 5 }),
  C('regen', 'Slow Mending', 1, 'power', 'uncommon', '🌿', { regen: 2 }, 'Heal 2 each turn.', { regen: 3 }),
  C('reckless', 'Reckless Charge', 1, 'attack', 'uncommon', '🐂', { dmg: 12, selfHp: 3 }, 'Deal 12. Lose 3 HP.', { dmg: 17, selfHp: 3 }),
  C('fireball', 'Ledger Fireball', 2, 'attack', 'uncommon', '🔮', { dmg: 9, aoe: 1, ember: 2 }, 'Deal 9 to ALL. Apply 2 Ember to all.', { dmg: 12, aoe: 1, ember: 3 }),
  C('adrenaline', 'Adrenaline', 0, 'skill', 'uncommon', '⚡', { energy: 1, draw: 1, exhaust: 1 }, 'Gain 1 Energy. Draw 1. Exhaust.', { energy: 1, draw: 2, exhaust: 1 }),
  C('doom', 'Doom Page', 2, 'skill', 'uncommon', '📜', { ember: 4, vuln: 2 }, 'Apply 4 Ember and 2 Vulnerable.', { ember: 6, vuln: 3 }),
  C('execute', 'Final Entry', 2, 'attack', 'rare', '⚖️', { dmg: 20 }, 'Deal 20 damage.', { dmg: 28 }),
  C('meteor', 'Meteor Ink', 3, 'attack', 'rare', '🌠', { dmg: 16, aoe: 1 }, 'Deal 16 damage to ALL enemies.', { dmg: 22, aoe: 1 }),
  C('phoenix', 'Phoenix Clause', 2, 'power', 'rare', '🦅', { regen: 3, str: 1 }, 'Gain 3 Regen and 1 Strength.', { regen: 4, str: 2 }),
  C('vault', 'Vault of Ash', 1, 'skill', 'rare', '🏦', { block: 10, gold: 12 }, 'Gain 10 Block and 12 gold.', { block: 14, gold: 18 }),
  C('bloodpact', 'Blood Pact', 0, 'skill', 'rare', '🩸', { draw: 3, selfHp: 4 }, 'Draw 3 cards. Lose 4 HP.', { draw: 4, selfHp: 4 }),
  C('cataclysm', 'Cataclysm', 3, 'attack', 'rare', '🌋', { dmg: 24, ember: 4 }, 'Deal 24. Apply 4 Ember.', { dmg: 32, ember: 6 }),
  C('aegis', 'Aegis of Hours', 2, 'skill', 'rare', '⏳', { block: 20 }, 'Gain 20 Block.', { block: 26 }),
  C('blitz', 'Blitz', 1, 'attack', 'rare', '🏹', { dmg: 2, hits: 5 }, 'Deal 2 damage 5 times.', { dmg: 3, hits: 5 }),
  C('heart', 'Second Heart', 2, 'skill', 'rare', '❤️', { maxHp: 5, heal: 5, exhaust: 1 }, 'Gain 5 Max HP. Heal 5. Exhaust.', { maxHp: 8, heal: 8, exhaust: 1 }),
  C('overclock', 'Overclock', 1, 'power', 'rare', '⏰', { energy: 1, draw: 1 }, 'Gain 1 Energy now. Draw 1. (Power: +1 Energy each turn.)', { energy: 1, draw: 2 }),
  C('mirror', 'Mirror Guard', 1, 'skill', 'uncommon', '🪞', { block: 7, thorns: 2 }, 'Gain 7 Block. Gain 2 Thorns.', { block: 10, thorns: 3 }),
  C('snipe', 'Snipe', 1, 'attack', 'uncommon', '🔭', { dmg: 10 }, 'Deal 10 damage.', { dmg: 14 }),
  C('sap', 'Sap Strength', 1, 'skill', 'common', '🍂', { weak: 2 }, 'Apply 2 Weak.', { weak: 3 }),
  C('rally', 'Rally', 1, 'skill', 'common', '📣', { str: 1, block: 4 }, 'Gain 1 Strength. Gain 4 Block.', { str: 2, block: 6 }),
  C('gambit', 'Gambit', 1, 'attack', 'uncommon', '🎲', { dmg: 9, draw: 1 }, 'Deal 9. Draw 1.', { dmg: 12, draw: 1 }),
  C('pyre', 'Pyre', 2, 'attack', 'rare', '♨️', { dmg: 8, ember: 8 }, 'Deal 8. Apply 8 Ember.', { dmg: 11, ember: 11 }),
  C('ward', 'Ward Circle', 1, 'skill', 'common', '🔵', { block: 6, vuln: 1 }, 'Gain 6 Block. Apply 1 Vulnerable.', { block: 9, vuln: 1 }),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'kindle', 'study'];

const R = (id, name, icon, text) => ({ id, name, icon, text });
export const RELICS = [
  R('coalheart', 'Coal Heart', '🖤', 'Start each combat with 1 Strength.'),
  R('ironboots', 'Iron Boots', '🥾', 'Start each combat with 8 Block.'),
  R('lantern', 'Ledger Lantern', '🏮', 'Draw 1 extra card on turn 1.'),
  R('coinpurse', 'Fat Coin Purse', '👛', 'Gain 25% more gold.'),
  R('emberjar', 'Ember Jar', '🫙', 'Ember burns for +2 damage.'),
  R('bloodvial', 'Blood Vial', '🧪', 'Heal 2 HP after each combat.'),
  R('whetstone', 'Whetstone', '🪨', 'Your first Attack each combat deals +4.'),
  R('turtle', 'Turtle Shell', '🐢', 'Gain 3 Block at end of your turn.'),
  R('phoenixfeather', 'Phoenix Feather', '🪶', 'Once per run, revive at 30% HP.'),
  R('goldenquill', 'Golden Quill', '✒️', 'Card rewards offer 4 choices.'),
  R('spikecollar', 'Spike Collar', '⛓️', 'Start each combat with 2 Thorns.'),
  R('hourglass', 'Cracked Hourglass', '⌛', 'Every 3rd turn, gain 1 Energy.'),
  R('merchantseal', 'Merchant Seal', '🔖', 'Shop prices 20% lower.'),
  R('vampirefang', 'Vampire Fang', '🦷', 'Every 5th Attack heals 2 HP.'),
  R('stormcell', 'Storm Cell', '🔋', 'Start each combat with +1 Energy.'),
  R('mapfragment', 'Map Fragment', '🗺️', 'Elites drop an extra potion.'),
  R('anchor', 'Rusty Anchor', '⚓', '+10 Max HP.'),
  R('crownash', 'Crown of Ash', '👑', 'Emberchain ignites every 2nd card instead of 3rd.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

const P = (id, name, icon, text) => ({ id, name, icon, text });
export const POTIONS = [
  P('heal', 'Healing Draught', '🍷', 'Heal 12 HP.'),
  P('fire', 'Fire Flask', '🍾', 'Deal 12 damage to an enemy.'),
  P('block', 'Stone Skin', '🗿', 'Gain 12 Block.'),
  P('energy', 'Energy Tonic', '🥤', 'Gain 2 Energy.'),
  P('strength', 'Giant Strength', '💪', 'Gain 2 Strength this combat.'),
  P('ember', 'Ember Oil', '🛢️', 'Apply 6 Ember to an enemy.'),
  P('draw', 'Swift Ink', '🖌️', 'Draw 3 cards.'),
  P('regen', 'Regen Elixir', '🧉', 'Gain 3 Regen this combat.'),
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

const E = (id, name, icon, hp, tier, pattern, flavor) => ({ id, name, icon, hp, tier, pattern, flavor });
const atk = (v, hits = 1) => ({ kind: 'atk', v, hits });
const blk = (v) => ({ kind: 'block', v });
const buff = (v) => ({ kind: 'buff', v });
const debuff = (v) => ({ kind: 'debuff', v });
export const ENEMIES = [
  E('rat', 'Ledger Rat', '🐀', 28, 'normal', [atk(6), atk(8), blk(6)], 'It gnaws unpaid pages.'),
  E('slime', 'Ink Slime', '🫧', 34, 'normal', [atk(7), debuff(1), atk(9)], 'It stains everything it touches.'),
  E('cultist', 'Ash Cultist', '🧙', 36, 'normal', [buff(2), atk(8), atk(10)], 'It chants your name backwards.'),
  E('bat', 'Cave Bat', '🦇', 24, 'normal', [atk(4, 2), atk(7), atk(4, 2)], 'Fast, loud, hungry.'),
  E('skeleton', 'Page Skeleton', '💀', 40, 'normal', [atk(9), blk(8), atk(11)], 'Bound in someone else\u2019s story.'),
  E('spider', 'Vault Spider', '🕷️', 32, 'normal', [atk(8), debuff(1), atk(6, 2)], 'It counts your coins with eight eyes.'),
  E('golem', 'Clay Golem', '🗽', 58, 'normal', [atk(12), blk(12), atk(14)], 'Slow as interest.'),
  E('wraith', 'Debt Wraith', '👻', 44, 'normal', [atk(10), debuff(2), atk(13)], 'It collects what is owed.'),
  E('imp', 'Ember Imp', '👺', 30, 'normal', [atk(6), atk(6), buff(3), atk(12)], 'It laughs at fire.'),
  E('knight', 'Rust Knight', '♞', 66, 'normal', [blk(10), atk(13), atk(8, 2)], 'Its oath outlived its king.'),
  E('gremlin', 'Gremlin Teller', '👹', 38, 'elite', [atk(9), atk(7, 2), buff(2), atk(14)], 'Elite. It audits with claws.'),
  E('minotaur', 'Vault Minotaur', '🐂', 92, 'elite', [atk(16), blk(14), atk(10, 2), buff(3)], 'Elite. The maze was built around it.'),
  E('lich', 'Archivist Lich', '🧟', 84, 'elite', [debuff(2), atk(14), blk(16), atk(18)], 'Elite. It remembers every run.'),
  E('boss', 'The Final Auditor', '👁️', 165, 'boss', [atk(14), debuff(2), atk(9, 2), blk(20), buff(3), atk(22)], 'Boss. It has read your whole ledger.'),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

export const EVENTS = [
  { id: 'shrine', icon: '⛩️', name: 'Shrine of Small Fires', text: 'A shrine of banked coals. Offerings smoke sweetly.',
    choices: [{ label: 'Pray — heal 14 HP', fx: { heal: 14 } }, { label: 'Steal the coals — gain a relic, lose 8 HP', fx: { relic: 1, selfHp: 8 } }, { label: 'Leave', fx: {} }] },
  { id: 'merchant', icon: '🧳', name: 'Wandering Merchant', text: '“Cards for coin, coin for cards. Fair is fair.”',
    choices: [{ label: 'Buy a random card — 45 gold', fx: { gold: -45, card: 1 } }, { label: 'Sell a memory — gain 60 gold, lose 6 Max HP', fx: { gold: 60, maxHp: -6 } }, { label: 'Leave', fx: {} }] },
  { id: 'fountain', icon: '⛲', name: 'Ink Fountain', text: 'The fountain runs black, then gold, then black again.',
    choices: [{ label: 'Drink — gain 6 Max HP', fx: { maxHp: 6, heal: 6 } }, { label: 'Bottle it — gain 2 potions', fx: { potion: 2 } }, { label: 'Leave', fx: {} }] },
  { id: 'forge', icon: '⚒️', name: 'Abandoned Forge', text: 'The bellows still breathe. Tools lie ready.',
    choices: [{ label: 'Upgrade a random card', fx: { upgrade: 1 } }, { label: 'Forge armor — gain 10 Max HP, lose 10 HP', fx: { maxHp: 10, selfHp: 10 } }, { label: 'Leave', fx: {} }] },
  { id: 'gambler', icon: '🎰', name: 'The Gambler', text: '“Double or nothing, friend. The ledger loves a risk.”',
    choices: [{ label: 'Gamble 50 gold — 50% to gain 130', fx: { gamble: 50 } }, { label: 'Walk away', fx: {} }] },
  { id: 'library', icon: '📚', name: 'Sunken Library', text: 'Waterlogged tomes whisper card names.',
    choices: [{ label: 'Study — add a rare card', fx: { rareCard: 1 } }, { label: 'Rest among shelves — heal 10', fx: { heal: 10 } }, { label: 'Leave', fx: {} }] },
  { id: 'altar', icon: '🕯️', name: 'Altar of Ash', text: 'Ash here remembers every card ever burned.',
    choices: [{ label: 'Sacrifice — remove a random card, gain 40 gold', fx: { remove: 1, gold: 40 } }, { label: 'Kneel — heal 18 HP', fx: { heal: 18 } }, { label: 'Leave', fx: {} }] },
  { id: 'storm', icon: '⛈️', name: 'Ember Storm', text: 'Sparks rain upward. The air tastes of copper.',
    choices: [{ label: 'Stand in it — gain a relic, lose 12 HP', fx: { relic: 1, selfHp: 12 } }, { label: 'Shelter — gain 8 Block next combat, heal 6', fx: { heal: 6 } }, { label: 'Leave', fx: {} }] },
];
export const NODE_META = {
  combat: { icon: '⚔️', label: 'Combat' }, elite: { icon: '👹', label: 'Elite' },
  rest: { icon: '🔥', label: 'Rest' }, shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '❓', label: 'Event' }, treasure: { icon: '💎', label: 'Treasure' },
  boss: { icon: '👁️', label: 'Boss' },
};
