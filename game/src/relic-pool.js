// Emberledger relics (24) and potions (10): permanent run bonuses and
// free-action combat consumables, each hooked into the combat engine.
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
  R('ashlens', 'Ash Lens', '🔎', 'EMBERCHAIN deals +4 damage.'),
  R('inkwell', 'Bottomless Inkwell', '🖋️', 'Draw 1 extra card every 2nd turn.'),
  R('brasskey', 'Brass Key', '🗝️', 'Gain 90 gold immediately.'),
  R('waxseal', 'Wax Seal of Dread', '🕯️', 'All enemies start combat with 1 Weak.'),
  R('debtbook', 'Debt Book', '📕', 'Gain 12 gold after every combat.'),
  R('glassheart', 'Glass Heart', '💎', '+15 Max HP. It sings when struck.'),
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
  P('chain', 'Chain Lightning', '🌩️', 'Deal 6 damage to ALL enemies.'),
  P('dex', 'Quicksilver', '🫧', 'Gain 2 Dexterity this combat.'),
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

