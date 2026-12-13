// Emberledger enemy roster: 20 foes — 14 normal, 5 elites, 1 two-phase
// boss. Every enemy telegraphs an intent pattern (attack/block/buff/debuff)
// so the player plans around exact numbers, never guessing.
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
  E('moth', 'Ledger Moth', '🦋', 30, 'normal', [debuff(1), atk(7), atk(5, 2)], 'It eats the fine print first.'),
  E('eel', 'Ink Eel', '🐍', 42, 'normal', [atk(8), atk(11), blk(8)], 'Slippery as a loophole.'),
  E('doll', 'Porcelain Auditor', '🪆', 38, 'normal', [atk(9), debuff(1), atk(6, 2)], 'It smiles at every total.'),
  E('hound', 'Ash Hound', '🐺', 46, 'normal', [atk(11), atk(7, 2), buff(2)], 'It smells unpaid debt.'),
  E('collector', 'The Collector', '🧥', 98, 'elite', [atk(13), debuff(2), atk(9, 2), buff(3)], 'Elite. Every coin, accounted in blood.'),
  E('furnace', 'Furnace Golem', '🔥', 110, 'elite', [blk(16), atk(17), atk(11, 2)], 'Elite. The vault heart, walking.'),
  E('boss', 'The Final Auditor', '👁️', 165, 'boss', [atk(14), debuff(2), atk(9, 2), blk(20), buff(3), atk(22)], 'Boss. It has read your whole ledger.'),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

