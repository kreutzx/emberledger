// Emberledger — a complete roguelike deckbuilder in the browser.
// Named mechanic: EMBERCHAIN — every 3rd card you play in a turn ignites,
// dealing 6 damage to ALL enemies and applying 2 Ember. Build around it.
// Run loop: branching 15-floor map -> combat/elite/rest/shop/event/treasure
// -> card rewards, relics, potions, gold -> boss with phases -> score.
import { CARDS, CARD_BY_ID, STARTER_DECK } from './card-pool.js';
import { RELICS, RELIC_BY_ID, POTIONS, POTION_BY_ID } from './relic-pool.js';
import { ENEMIES, ENEMY_BY_ID } from './enemy-roster.js';
import { EVENTS, NODE_META } from './event-deck.js';
import { fighterArt, merchantArt, arenaBackdrop } from './art.js';
import { makeRng } from './rng.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { loadMeta, saveMeta } from './storage.js';

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
const params = new URLSearchParams(location.search);
let meta = loadMeta();
setMuted(meta.muted);
document.body.classList.toggle('reduced', meta.reducedMotion);

const DIFF = {
  normal: { label: 'Normal', hp: 72, enemyHp: 1, enemyDmg: 0, gold: 99 },
  hard: { label: 'Hard', hp: 64, enemyHp: 1.15, enemyDmg: 1, gold: 79 },
  ember: { label: 'Ember (ascension)', hp: 58, enemyHp: 1.3, enemyDmg: 2, gold: 59 },
};
let G = null; // run state
let screen = 'title';
let modal = null; // 'deck' | 'help' | 'pile'
let selectedCard = null; // hand index awaiting a target
let floaters = []; // {who, text}

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 2400);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cardDef = (inst) => CARD_BY_ID[inst.id];
const cardFx = (inst) => ({ ...cardDef(inst).fx, ...(inst.up ? cardDef(inst).up : {}) });
const cardName = (inst) => cardDef(inst).name + (inst.up ? '+' : '');
const hasRelic = (id) => G && G.relics.includes(id);
function log(msg) { if (G) { G.log.unshift(msg); G.log = G.log.slice(0, 4); } }

/* ---------------- run setup ---------------- */
function newRun(seedText, difficulty) {
  const rng = makeRng(seedText);
  const d = DIFF[difficulty];
  G = {
    seed: seedText, difficulty, rng, floor: 0, nodeId: null,
    hp: d.hp, maxHp: d.hp, gold: d.gold,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['heal'], score: 0, kills: 0, cardsPlayedRun: 0,
    map: buildMap(rng), combat: null, reward: null, shop: null, event: null,
    log: [], reviveUsed: false, removeCost: 75,
  };
  meta.runs += 1; saveMeta(meta);
  screen = 'map';
  log(`A new ledger opens. Seed <b>${esc(seedText)}</b> — climb 15 floors and face the Final Auditor.`);
  render();
}
function buildMap(rng) {
  // 15 floors: floor 0 combat, 14 boss, guaranteed rest/shop/treasure beats,
  // otherwise a weighted mix; each node links to 1-2 nodes on the next floor.
  const floors = [];
  for (let f = 0; f < 15; f++) {
    const count = f === 14 ? 1 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      let type;
      if (f === 14) type = 'boss';
      else if (f === 0) type = 'combat';
      else if (f === 13) type = i === 0 ? 'rest' : rng.pick(['rest', 'shop', 'event']);
      else if (f === 7) type = i === 0 ? 'treasure' : rng.pick(['combat', 'event', 'shop']);
      else if (f === 4 || f === 9) type = i === 0 ? 'shop' : weightedNode(rng, f);
      else type = weightedNode(rng, f);
      row.push({ id: `f${f}n${i}`, floor: f, type, next: [], done: false });
    }
    floors.push(row);
  }
  for (let f = 0; f < 14; f++) {
    for (const node of floors[f]) {
      const targets = floors[f + 1];
      const near = targets.filter((t, i) => Math.abs(i - floors[f].indexOf(node)) <= 1);
      const pool = near.length ? near : targets;
      node.next = [...new Set([rng.pick(pool).id, ...(rng.chance(0.45) ? [rng.pick(pool).id] : [])])];
    }
    // every next-floor node reachable from somewhere
    for (const t of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(t.id))) rng.pick(floors[f]).next.push(t.id);
    }
  }
  return floors;
}
function weightedNode(rng, floor) {
  const r = rng.next();
  if (floor >= 3 && r < 0.16) return 'elite';
  if (r < 0.58) return 'combat';
  if (r < 0.72) return 'event';
  if (r < 0.84) return 'rest';
  if (r < 0.94) return 'shop';
  return 'treasure';
}
const nodeById = (id) => G.map.flat().find((n) => n.id === id);
function availableNodes() {
  if (!G.nodeId) return G.map[0];
  return nodeById(G.nodeId).next.map(nodeById).filter((n) => !n.done);
}

/* ---------------- combat ---------------- */
function pickEnemies(type) {
  const rng = G.rng, f = G.floor;
  if (type === 'boss') return [makeEnemy('boss')];
  if (type === 'elite') return [makeEnemy(rng.pick(ENEMIES.filter((e) => e.tier === 'elite')).id)];
  const pool = ENEMIES.filter((e) => e.tier === 'normal');
  const count = f < 2 ? rng.int(1, 2) : rng.int(2, 3);
  return Array.from({ length: count }, () => makeEnemy(rng.pick(pool).id));
}
function makeEnemy(id) {
  const def = ENEMY_BY_ID[id], d = DIFF[G.difficulty];
  const hp = Math.round(def.hp * d.enemyHp * (1 + G.floor * 0.015));
  return { id, name: def.name, icon: def.icon, flavor: def.flavor, tier: def.tier,
    hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, ember: 0, intentIdx: 0, phase: 1 };
}
function intentOf(e) {
  const def = ENEMY_BY_ID[e.id];
  let it = def.pattern[e.intentIdx % def.pattern.length];
  if (e.tier === 'boss' && e.phase === 2 && it.kind === 'atk') it = { ...it, v: it.v + 4 };
  return it;
}
function intentText(e) {
  const it = intentOf(e);
  if (it.kind === 'atk') return `⚔️ Attack ${it.v + e.str + DIFF[G.difficulty].enemyDmg}${it.hits > 1 ? `×${it.hits}` : ''}`;
  if (it.kind === 'block') return `🛡️ Blocks ${it.v}`;
  if (it.kind === 'buff') return `⬆️ Buffs +${it.v} Str`;
  return `⬇️ Debuffs you`;
}
function startCombat(type) {
  const rng = G.rng;
  G.combat = {
    type, enemies: pickEnemies(type), turn: 0, energy: 3, block: 0,
    drawPile: rng.shuffle(G.deck.map((c) => ({ ...c }))), hand: [], discard: [], exhaust: [],
    str: hasRelic('coalheart') ? 1 : 0, dex: 0, thorns: hasRelic('spikecollar') ? 2 : 0, playedTurn: 0,
    regen: 0, weak: 0, vuln: 0, chain: 0, attacksPlayed: 0, firstAttack: true, over: false,
  };
  if (hasRelic('ironboots')) G.combat.block += 8;
  if (hasRelic('waxseal')) for (const e of G.combat.enemies) e.weak += 1;
  screen = 'combat';
  log(type === 'boss' ? '<b>The Final Auditor</b> opens your ledger to the last page.'
    : type === 'elite' ? 'An <b>elite</b> blocks the way — relic on victory.'
    : 'Enemies approach. Read their <b>intents</b>, then play your hand.');
  startTurn(true);
}
function startTurn(first = false) {
  const c = G.combat;
  c.turn += 1;
  c.energy = 3 + (first && hasRelic('stormcell') ? 1 : 0)
    + (hasRelic('hourglass') && c.turn % 3 === 0 ? 1 : 0) + (c.energyBonus || 0);
  c.chain = 0; c.playedTurn = 0;
  if (!first) c.block = 0;
  if (c.regen) heal(c.regen);
  const drawN = 5 + (first && hasRelic('lantern') ? 1 : 0) + (hasRelic('inkwell') && c.turn % 2 === 0 ? 1 : 0);
  drawCards(drawN);
  sfx.turn();
  render();
}
function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard); c.discard = [];
      log('Discard pile shuffled back into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function heal(n) { G.hp = Math.min(G.maxHp, G.hp + n); }
function damageEnemy(e, raw, ignoreBlock = false) {
  let dmg = raw;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (!ignoreBlock && e.block > 0) {
    const absorbed = Math.min(e.block, dmg);
    e.block -= absorbed; dmg -= absorbed;
  }
  e.hp -= dmg;
  floaters.push({ who: e.name, text: `-${dmg}` });
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; G.kills += 1; meta.enemiesSlain += 1; saveMeta(meta);
    log(`<b>${esc(e.name)}</b> is struck from the ledger.`);
    sfx.hit();
  }
  if (e.tier === 'boss' && e.phase === 1 && e.hp <= e.maxHp / 2 && e.hp > 0) {
    e.phase = 2; e.str += 3; e.block += 15;
    log('👁️ <b>Phase 2:</b> the Auditor tears out a page — +3 Strength, +15 Block, harder intents.');
    toast('Boss phase 2!');
    sfx.ember();
  }
}
function damagePlayer(raw) {
  const c = G.combat;
  let dmg = raw;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const absorbed = Math.min(c.block, dmg);
  c.block -= absorbed; dmg -= absorbed;
  G.hp -= dmg;
  floaters.push({ who: 'you', text: dmg ? `-${dmg}` : 'Blocked' });
  if (dmg > 0) sfx.hurt(); else sfx.block();
  if (G.hp <= 0) {
    if (hasRelic('phoenixfeather') && !G.reviveUsed) {
      G.reviveUsed = true; G.hp = Math.floor(G.maxHp * 0.3);
      log('🪶 The Phoenix Feather burns — you revive at 30% HP!');
      toast('Phoenix Feather revived you!');
    } else { endRun(false); }
  }
}
function needsTarget(inst) {
  const fx = cardFx(inst);
  return (fx.dmg || fx.ember || fx.vuln || fx.weak) && !fx.aoe && G.combat.enemies.filter((e) => !e.dead).length > 1;
}
function playCard(handIdx, targetIdx = null) {
  const c = G.combat;
  const inst = c.hand[handIdx];
  if (!inst || c.over) return;
  const def = cardDef(inst), fx = cardFx(inst);
  if (def.cost > c.energy) { toast('Not enough Energy'); return; }
  const alive = c.enemies.filter((e) => !e.dead);
  let target = targetIdx != null ? c.enemies[targetIdx] : alive[0];
  if (needsTarget(inst) && targetIdx == null) {
    selectedCard = handIdx;
    toast(`Choose a target for ${def.name}`);
    render(); return;
  }
  selectedCard = null;
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  G.cardsPlayedRun += 1; meta.cardsPlayed += 1; saveMeta(meta);
  sfx.card();
  log(`Played <b>${esc(cardName(inst))}</b>${target && (fx.dmg || fx.ember) ? ` on ${esc(target.name)}` : ''}.`);
  // EMBERCHAIN: every 3rd card (2nd with Crown of Ash) ignites all enemies.
  c.chain += 1;
  const comboOn = c.playedTurn >= 2;
  c.playedTurn += 1;
  const chainAt = hasRelic('crownash') ? 2 : 3;
  let ignited = false;
  if (c.chain >= chainAt) {
    c.chain = 0; ignited = true;
    const chainDmg = 6 + (hasRelic('ashlens') ? 4 : 0);
    log(`🔥 <b>EMBERCHAIN ignites!</b> ${chainDmg} damage and 2 Ember to ALL enemies.`);
    floaters.push({ who: 'chain', text: '🔥 EMBERCHAIN!' });
    sfx.ember();
    for (const e of alive) { damageEnemy(e, chainDmg); e.ember += 2; }
  }
  if (ignited && fx.chainDraw) drawCards(fx.chainDraw);
  if (fx.dmg) {
    let bonus = c.str;
    if (def.type === 'attack' && c.firstAttack && hasRelic('whetstone')) bonus += 4;
    if (def.type === 'attack') {
      c.firstAttack = false; c.attacksPlayed += 1;
      if (hasRelic('vampirefang') && c.attacksPlayed % 5 === 0) heal(2);
    }
    const hits = fx.hits || 1;
    const targets = fx.aoe ? c.enemies.filter((e) => !e.dead) : [target];
    for (const t of targets) {
      let per = fx.dmg + bonus + (comboOn && fx.combo ? fx.combo : 0) + (fx.blockDmg ? c.block : 0);
      if (fx.shatter && t.ember > 0) { per += t.ember * fx.shatter; log(`💥 Shatter consumes ${t.ember} Ember on <b>${esc(t.name)}</b>.`); t.ember = 0; }
      for (let h = 0; h < hits; h++) if (!t.dead) damageEnemy(t, per);
    }
    sfx.hit();
  }
  const statusTargets = fx.aoe ? c.enemies.filter((e) => !e.dead) : (target ? [target] : []);
  for (const t of statusTargets) {
    if (fx.ember) t.ember += fx.ember;
    if (fx.vuln) t.vuln += fx.vuln;
    if (fx.weak) t.weak += fx.weak;
  }
  if (fx.block) { c.block += fx.block + c.dex; sfx.block(); }
  if (fx.str) c.str += fx.str;
  if (fx.dex) c.dex += fx.dex;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.regen) c.regen += fx.regen;
  if (fx.heal) heal(fx.heal);
  if (fx.maxHp) { G.maxHp += fx.maxHp; }
  if (fx.gold) { G.gold += fx.gold; sfx.gold(); }
  if (fx.energy) c.energy += fx.energy;
  if (inst.id === 'overclock') c.energyBonus = (c.energyBonus || 0) + 1;
  if (fx.draw) drawCards(fx.draw);
  if (fx.selfHp) damagePlayer(fx.selfHp);
  if (def.type === 'power' || fx.exhaust) c.exhaust.push(inst); else c.discard.push(inst);
  checkCombatEnd();
  render();
}
function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  selectedCard = null;
  const retained = c.hand.filter((inst) => cardFx(inst).retain);
  c.discard.push(...c.hand.filter((inst) => !cardFx(inst).retain)); c.hand = retained;
  if (hasRelic('turtle')) c.block += 3;
  // Ember burns, then enemies act on their intents.
  for (const e of c.enemies) {
    if (e.dead) continue;
    if (e.ember > 0) {
      const burn = e.ember + (hasRelic('emberjar') ? 2 : 0);
      log(`🔥 Ember burns <b>${esc(e.name)}</b> for ${burn}.`);
      damageEnemy(e, burn, true);
      e.ember = Math.max(0, e.ember - 1);
    }
  }
  if (checkCombatEnd()) { render(); return; }
  for (const e of c.enemies) {
    if (e.dead || G.hp <= 0) continue;
    const it = intentOf(e);
    e.block = 0;
    if (it.kind === 'atk') {
      let per = it.v + e.str + DIFF[G.difficulty].enemyDmg;
      if (e.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (it.hits || 1); h++) {
        damagePlayer(per);
        if (c.thorns) damageEnemy(e, c.thorns, true);
      }
      log(`<b>${esc(e.name)}</b> attacks for ${per}${it.hits > 1 ? `×${it.hits}` : ''}.`);
    } else if (it.kind === 'block') { e.block += it.v; log(`<b>${esc(e.name)}</b> gains ${it.v} Block.`); }
    else if (it.kind === 'buff') { e.str += it.v; log(`<b>${esc(e.name)}</b> gains ${it.v} Strength.`); }
    else { c.weak += it.v; c.vuln += 1; log(`<b>${esc(e.name)}</b> weakens you.`); }
    e.intentIdx += 1;
    if (e.vuln > 0) e.vuln -= 1;
    if (e.weak > 0) e.weak -= 1;
  }
  if (c.vuln > 0) c.vuln -= 1;
  if (G.hp <= 0) { render(); return; }
  if (checkCombatEnd()) { render(); return; }
  startTurn();
}
function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return false;
  if (c.enemies.every((e) => e.dead)) {
    c.over = true;
    const type = c.type;
    if (hasRelic('bloodvial')) heal(2);
    if (type === 'boss') { endRun(true); return true; }
    let gold = G.rng.int(14, 26) + G.floor * 2 + (type === 'elite' ? 30 : 0);
    if (hasRelic('coinpurse')) gold = Math.floor(gold * 1.25);
    if (hasRelic('debtbook')) gold += 12;
    G.gold += gold; G.score += 100 + G.floor * 25 + (type === 'elite' ? 150 : 0);
    sfx.gold();
    const choices = cardRewardChoices(hasRelic('goldenquill') ? 4 : 3, type === 'elite');
    G.reward = { gold, choices, relic: type === 'elite' ? randomRelic() : null,
      potion: G.rng.chance(type === 'elite' && hasRelic('mapfragment') ? 1 : 0.4) ? G.rng.pick(POTIONS).id : null };
    screen = 'reward';
    log(`Victory! +${gold} gold. Choose a card for your deck.`);
    return true;
  }
  return false;
}
function cardRewardChoices(n, elite = false) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const out = [];
  while (out.length < n) {
    const r = G.rng.next();
    const rarity = elite ? (r < 0.35 ? 'rare' : 'uncommon')
      : r < 0.08 + G.floor * 0.006 ? 'rare' : r < 0.42 ? 'uncommon' : 'common';
    const cand = G.rng.pick(pool.filter((c) => c.rarity === rarity));
    if (!out.includes(cand.id)) out.push(cand.id);
  }
  return out;
}
function randomRelic() {
  const pool = RELICS.filter((r) => !G.relics.includes(r.id));
  return pool.length ? G.rng.pick(pool).id : null;
}
function gainRelic(id) {
  if (!id) return;
  G.relics.push(id);
  if (id === 'anchor') { G.maxHp += 10; heal(10); }
  if (id === 'glassheart') { G.maxHp += 15; heal(15); }
  if (id === 'brasskey') { G.gold += 90; }
  toast(`Relic: ${RELIC_BY_ID[id].name}`);
  log(`Gained relic <b>${RELIC_BY_ID[id].icon} ${esc(RELIC_BY_ID[id].name)}</b> — ${esc(RELIC_BY_ID[id].text)}`);
}
function usePotion(idx) {
  const id = G.potions[idx];
  if (!id || screen !== 'combat') { if (id) toast('Potions are used in combat'); return; }
  const c = G.combat, alive = c.enemies.filter((e) => !e.dead);
  G.potions.splice(idx, 1);
  sfx.potion();
  if (id === 'heal') heal(12);
  if (id === 'fire' && alive[0]) damageEnemy(alive[0], 12);
  if (id === 'block') c.block += 12;
  if (id === 'energy') c.energy += 2;
  if (id === 'strength') c.str += 2;
  if (id === 'ember' && alive[0]) alive[0].ember += 6;
  if (id === 'draw') drawCards(3);
  if (id === 'regen') c.regen += 3;
  if (id === 'chain') for (const e of alive) damageEnemy(e, 6);
  if (id === 'dex') c.dex += 2;
  log(`Used potion <b>${esc(POTION_BY_ID[id].name)}</b>.`);
  checkCombatEnd();
  render();
}

/* ---------------- nodes ---------------- */
function enterNode(id) {
  const node = nodeById(id);
  if (!availableNodes().includes(node)) return;
  G.nodeId = id; G.floor = node.floor; node.done = true;
  meta.bestFloor = Math.max(meta.bestFloor, node.floor + 1); saveMeta(meta);
  sfx.click();
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'rest') { screen = 'rest'; render(); }
  else if (node.type === 'shop') { openShop(); }
  else if (node.type === 'event') { G.event = G.rng.pick(EVENTS); screen = 'event'; render(); }
  else if (node.type === 'treasure') {
    G.reward = { gold: G.rng.int(30, 60), choices: [], relic: randomRelic(), potion: G.rng.pick(POTIONS).id, treasure: true };
    G.gold += G.reward.gold;
    screen = 'reward'; sfx.gold(); render();
  }
}
function openShop() {
  const disc = hasRelic('merchantseal') ? 0.8 : 1;
  const price = (base) => Math.round(base * disc);
  G.shop = {
    cards: cardRewardChoices(4).map((id, i) => ({ id, sale: i === 1,
      price: price(Math.round({ common: 45, uncommon: 70, rare: 130 }[CARD_BY_ID[id].rarity] * (i === 1 ? 0.7 : 1))), sold: false })),
    relic: randomRelic(), relicPrice: price(150), relicSold: false,
    potions: [G.rng.pick(POTIONS).id, G.rng.pick(POTIONS).id].map((id) => ({ id, price: price(50), sold: false })),
  };
  screen = 'shop';
  render();
}
function applyEventFx(fx) {
  if (fx.heal) heal(fx.heal);
  if (fx.selfHp) G.hp -= fx.selfHp;
  if (fx.maxHp) { G.maxHp += fx.maxHp; if (fx.maxHp > 0) heal(fx.maxHp); G.hp = Math.min(G.hp, G.maxHp); }
  if (fx.gold) G.gold = Math.max(0, G.gold + fx.gold);
  if (fx.relic) gainRelic(randomRelic());
  if (fx.card) G.deck.push({ id: G.rng.pick(cardRewardChoices(3)), up: false });
  if (fx.rareCard) G.deck.push({ id: G.rng.pick(CARDS.filter((c) => c.rarity === 'rare')).id, up: false });
  if (fx.potion) for (let i = 0; i < fx.potion; i++) if (G.potions.length < 3) G.potions.push(G.rng.pick(POTIONS).id);
  if (fx.upgrade) { const c = G.rng.pick(G.deck.filter((x) => !x.up)); if (c) c.up = true; }
  if (fx.remove && G.deck.length > 5) G.deck.splice(G.rng.int(0, G.deck.length - 1), 1);
  if (fx.gamble) {
    if (G.gold >= fx.gamble) { G.gold -= fx.gamble; if (G.rng.chance(0.5)) { G.gold += 130; toast('You win 130 gold!'); } else toast('The gambler smiles. You lose.'); }
    else toast('Not enough gold to gamble');
  }
  if (G.hp <= 0) { endRun(false); return; }
  screen = 'map'; render();
}
function endRun(won) {
  G.score += G.floor * 100 + G.kills * 20 + G.gold + (won ? 1000 : 0);
  if (won) { meta.wins += 1; sfx.win(); } else sfx.lose();
  meta.bestScore = Math.max(meta.bestScore, G.score);
  meta.history = [{ won, floor: G.floor + 1, score: G.score, seed: G.seed, diff: G.difficulty },
    ...(meta.history || [])].slice(0, 5);
  meta.bestFloor = Math.max(meta.bestFloor, G.floor + 1);
  saveMeta(meta);
  screen = won ? 'win' : 'over';
  render();
}
function backToMap() { G.combat = null; G.reward = null; screen = 'map'; render(); }

/* ---------------- rendering ---------------- */
function topbar() {
  if (!G) return '';
  const pct = Math.max(0, Math.min(100, (G.hp / G.maxHp) * 100));
  return `<div class="topbar">
    <div class="brand">🔥 EMBERLEDGER<small>72 CARDS · 24 RELICS · 20 FOES · 15 FLOORS</small></div>
    <div class="stats">
      <span title="Health">❤️ <b>${G.hp}/${G.maxHp}</b> <span class="hpbar"><i style="width:${pct}%"></i></span></span>
      <span title="Gold">🪙 <b>${G.gold}</b></span>
      <span title="Floor">🏯 Floor <b>${G.floor + 1}/15</b></span>
      <span title="Deck size">🂠 Deck <b>${G.deck.length}</b></span>
      <span class="relics">${G.relics.map((id) => `<span title="${esc(RELIC_BY_ID[id].name)}: ${esc(RELIC_BY_ID[id].text)}">${RELIC_BY_ID[id].icon}</span>`).join('') || '<span title="No relics yet">·</span>'}</span>
      <span class="potions">${[0, 1, 2].map((i) => G.potions[i]
        ? `<button data-act="potion" data-i="${i}" title="${esc(POTION_BY_ID[G.potions[i]].name)}: ${esc(POTION_BY_ID[G.potions[i]].text)}">${POTION_BY_ID[G.potions[i]].icon}</button>`
        : `<button disabled title="Empty potion slot">🧴</button>`).join('')}</span>
      <button class="iconbtn" data-act="deck">Deck</button>
      <button class="iconbtn" data-act="help">? Help</button>
      <button class="iconbtn" data-act="mute" aria-label="Toggle sound">${isMuted() ? '🔇' : '🔊'}</button>
    </div></div>`;
}
function fxText(fx) {
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits > 1 ? `×${fx.hits}` : ''}${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.ember) parts.push(`Apply ${fx.ember} Ember.`);
  if (fx.vuln) parts.push(`${fx.vuln} Vulnerable.`);
  if (fx.weak) parts.push(`${fx.weak} Weak.`);
  if (fx.draw) parts.push(`Draw ${fx.draw}.`);
  if (fx.energy) parts.push(`+${fx.energy} Energy.`);
  if (fx.str) parts.push(`+${fx.str} Strength.`);
  if (fx.dex) parts.push(`+${fx.dex} Dexterity.`);
  if (fx.thorns) parts.push(`+${fx.thorns} Thorns.`);
  if (fx.regen) parts.push(`+${fx.regen} Regen.`);
  if (fx.heal) parts.push(`Heal ${fx.heal}.`);
  if (fx.maxHp) parts.push(`+${fx.maxHp} Max HP.`);
  if (fx.gold) parts.push(`+${fx.gold} gold.`);
  if (fx.selfHp) parts.push(`Lose ${fx.selfHp} HP.`);
  if (fx.combo) parts.push(`Combo +${fx.combo}.`);
  if (fx.shatter) parts.push(`Shatter ×${fx.shatter}.`);
  if (fx.retain) parts.push('Retain.');
  if (fx.blockDmg) parts.push('+ your Block.');
  if (fx.chainDraw) parts.push(`Chain: draw ${fx.chainDraw}.`);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
function cardHtml(inst, attrs = '', disabled = false, extraClass = '') {
  const def = cardDef(inst);
  const text = inst.up ? fxText(cardFx(inst)) : def.text;
  return `<button class="card ${def.type} ${extraClass}" ${attrs} ${disabled ? 'disabled' : ''}
    aria-label="${esc(cardName(inst))}, cost ${def.cost}, ${esc(text)}">
    <span class="cost">${def.cost}</span>
    <span class="cart cart-${def.type}"><span class="cicon">${def.icon}</span></span>
    <span class="cname">${esc(cardName(inst))}</span>
    <span class="ctype">${def.type}</span>
    <span class="ctext">${esc(text)}</span>
    <span class="rarity rarity-${def.rarity}">◆ ${def.rarity.toUpperCase()} ◆</span></button>`;
}
function logHtml() {
  return G && G.log.length ? `<div class="log">${G.log.map((l) => `<div>${l}</div>`).join('')}</div>` : '';
}
function renderTitle() {
  return `<div class="hero">
    <h1>🔥 EMBERLEDGER</h1>
    <p class="sub">A roguelike deckbuilder of debt and fire. Climb a branching
    15-floor vault, draft from <b>72 cards</b>, hoard <b>24 relics</b>, and face
    <b>The Final Auditor</b>. Every 3rd card you play triggers
    <b>EMBERCHAIN</b> — 6 damage and 2 Ember to ALL enemies.</p>
    <div class="spec"><span>🂠 72 cards · Combo/Shatter/Retain</span><span>🏺 24 relics</span><span>👹 20 foes · 5 elites</span>
    <span>🗺️ 15-floor branching map</span><span>👹 elites + boss phases</span>
    <span>🛒 shop · 🔥 rest · ❓ events · 💎 treasure</span><span>🧪 10 potions</span><span>❓ 12 events</span></div>
    <div class="row">
      <label>Difficulty <select id="diff">
        ${Object.entries(DIFF).map(([k, v]) => `<option value="${k}" ${meta.difficulty === k ? 'selected' : ''}>${v.label}</option>`).join('')}
      </select></label>
      <label>Seed <input type="text" id="seed" value="${esc(params.get('seed') || 'ember-' + Math.floor(Math.random() * 99999))}" size="14"></label>
      <button class="bigbtn" data-act="start">▶ Start Run</button>
      <button class="ghostbtn" data-act="help">How to play</button>
      <button class="ghostbtn" data-act="codex">📖 Codex</button>
    </div>
    <p class="sub">Lifetime: ${meta.runs} runs · ${meta.wins} wins · best floor ${meta.bestFloor}/15 ·
    best score ${meta.bestScore} · ${meta.enemiesSlain} enemies slain · ${meta.cardsPlayed} cards played</p>
    ${meta.history && meta.history.length ? `<p class="sub">Recent runs: ${meta.history.map((h) => `${h.won ? '🏆' : '☠️'} floor ${h.floor} · ${h.score} pts · seed ${esc(h.seed)}`).join(' &nbsp;|&nbsp; ')}</p>` : ''}
    <p class="sub">Keyboard: <span class="kbd">1</span>–<span class="kbd">9</span> play card ·
    <span class="kbd">E</span> end turn · <span class="kbd">D</span> deck · <span class="kbd">M</span> mute</p>
  </div>`;
}
function renderMap() {
  const avail = new Set(availableNodes().map((n) => n.id));
  // Node coordinates on an 860x520 canvas (all 15 floors in one frame);
  // routes so the road ahead (and the boss at its end) is visible at a glance.
  const pos = new Map();
  G.map.forEach((row, f) => row.forEach((n, i) => {
    const col = row.length === 1 ? 1.5 : (i * 3) / (row.length - 1);
    pos.set(n.id, { x: 150 + col * 190, y: (14 - f) * 33 + 26 });
  }));
  const lines = G.map.flat().flatMap((n) => n.next.map((id) => {
    const a = pos.get(n.id), b = pos.get(id);
    const hot = avail.has(id) && (n.done || !G.nodeId);
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      stroke="${hot ? '#ff8a3c' : n.done ? '#7dd87d' : '#5a4326'}" stroke-width="${hot ? 4 : 2.5}"
      stroke-dasharray="${hot ? 'none' : '6 5'}" opacity="0.85"/>`;
  })).join('');
  const nodes = G.map.flatMap((row, f) => row.map((n) => {
    const m = NODE_META[n.type], p = pos.get(n.id);
    const cls = n.done ? 'done' : avail.has(n.id) ? 'avail' : '';
    const size = n.type === 'boss' ? 52 : 36;
    return `<button class="node ${cls} ${n.type === 'boss' ? 'boss' : ''}" data-act="node" data-id="${n.id}"
      style="position:absolute;left:${p.x - size / 2}px;top:${p.y - size / 2}px"
      ${avail.has(n.id) ? '' : 'disabled'} title="${m.label} — floor ${f + 1}"
      aria-label="${m.label}, floor ${f + 1}${avail.has(n.id) ? ', available' : ''}">${n.done ? '✓' : m.icon}<small>${m.label}</small></button>`;
  })).join('');
  const labels = G.map.map((row, f) =>
    `<div class="floorlabel" style="position:absolute;left:0;top:${(14 - f) * 33 + 16}px;width:86px;text-align:right">FLOOR ${f + 1}</div>`).join('');
  return `${topbar()}
    <h2 style="text-align:center;color:var(--ember2);margin:12px 0 0">🗺️ Choose your road — floor ${G.floor + 1} of 15, boss at the top</h2>
    <p style="text-align:center;color:var(--muted);margin:4px">⚔️ combat · 👹 elite (relic) · 🔥 rest · 🛒 shop · ❓ event · 💎 treasure · 👁️ boss.
    Orange routes lead to glowing reachable nodes. Plan a route: elites pay relics, rests heal or upgrade.</p>
    <div class="mapwrap" style="width:860px;height:520px;max-width:100%">
      <svg width="860" height="520" style="position:absolute;inset:0" aria-hidden="true">${lines}</svg>
      ${labels}${nodes}
    </div>${logHtml()}`;
}
function fighterHtml(e, idx) {
  const pct = Math.max(0, (e.hp / e.maxHp) * 100);
  const it = intentOf(e);
  const fl = floaters.filter((f) => f.who === e.name).map((f) => `<span class="dmgnum">${f.text}</span>`).join('');
  return `<div class="fighter enemy ${selectedCard != null && !e.dead ? 'targetable' : ''}"
    ${selectedCard != null ? `data-act="target" data-i="${idx}" role="button" tabindex="0"` : ''}
    style="${e.dead ? 'opacity:.25;filter:grayscale(1)' : ''}" title="${esc(e.flavor)}">
    ${fl}
    <div><span class="intent ${it.kind === 'buff' ? 'buff' : it.kind === 'block' ? 'block' : ''}"
      title="Intent: what this enemy will do next">${e.dead ? '☠️ Dead' : intentText(e)}</span></div>
    <div class="face">${fighterArt(e.id, e.tier === 'boss' ? 216 : 168)}</div>
    <div class="name">${esc(e.name)}${e.tier === 'boss' ? ` · Phase ${e.phase}` : ''}</div>
    <div class="ehp"><span class="hpbar" style="width:150px"><i style="width:${pct}%"></i></span></div>
    <div>❤️ <b>${Math.max(0, e.hp)}/${e.maxHp}</b>${e.block ? ` · 🛡️ ${e.block}` : ''}</div>
    <div class="statuses">${e.ember ? `<span class="chip ember">🔥 Ember ${e.ember}</span>` : ''}${e.vuln ? `<span class="chip vuln">🎯 Vuln ${e.vuln}</span>` : ''}${e.weak ? `<span class="chip weak">🍂 Weak ${e.weak}</span>` : ''}${e.str ? `<span class="chip str">💪 Str ${e.str}</span>` : ''}</div>
  </div>`;
}
function renderCombat() {
  const c = G.combat;
  const chainAt = hasRelic('crownash') ? 2 : 3;
  const orbs = Array.from({ length: Math.max(3, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? '' : 'off'}">${i < c.energy ? '⚡' : '·'}</span>`).join('');
  const fl = floaters.filter((f) => f.who === 'you').map((f) => `<span class="dmgnum">${f.text}</span>`).join('');
  return `${topbar()}
  <div class="arena">${arenaBackdrop()}
    <div class="fighter">${fl}
      <div><span class="intent block">🛡️ Block ${c.block}</span></div>
      <div class="face">${fighterArt('keeper', 178)}</div>
      <div class="name">You, the Ledger-Keeper</div>
      <div>❤️ <b>${G.hp}/${G.maxHp}</b></div>
      <div class="statuses">${c.str ? `<span class="chip str">💪 Str ${c.str}</span>` : ''}${c.dex ? `<span class="chip">👟 Dex ${c.dex}</span>` : ''}${c.thorns ? `<span class="chip">🌵 Thorns ${c.thorns}</span>` : ''}${c.regen ? `<span class="chip">🌿 Regen ${c.regen}</span>` : ''}${c.weak ? `<span class="chip weak">🍂 Weak ${c.weak}</span>` : ''}</div>
    </div>
    <div class="enemies">${c.enemies.map(fighterHtml).join('')}</div>
  </div>
  <div class="combatbar">
    <span class="energy" title="Energy: spend it to play cards">${orbs} Energy ${c.energy}</span>
    <span class="chain ${c.chain === chainAt - 1 ? 'chain-hot' : ''}" title="Emberchain: every ${chainAt}rd card ignites all enemies">🔥 EMBERCHAIN ${'●'.repeat(c.chain)}${'○'.repeat(Math.max(0, chainAt - c.chain))} (${c.chain}/${chainAt})${c.chain === chainAt - 1 ? ' — NEXT CARD IGNITES!' : ''}</span>
    <span>Turn ${c.turn}</span>
    <button class="pile" data-act="pile" title="Draw pile">🂠 Draw ${c.drawPile.length}</button>
    <button class="pile" data-act="pile" title="Discard pile">♻️ Discard ${c.discard.length}</button>
    <button class="pile" data-act="pile" title="Exhaust pile">🌫️ Exhaust ${c.exhaust.length}</button>
    <button class="endturn" data-act="endturn">End Turn ⏭️ (E)</button>
  </div>
  <div class="hand" role="group" aria-label="Your hand">
    ${c.hand.map((inst, i) => cardHtml(inst,
      `data-act="card" data-i="${i}"`,
      cardDef(inst).cost > c.energy, selectedCard === i ? 'selected' : '')).join('') || '<p style="color:var(--muted)">Hand empty — end your turn.</p>'}
  </div>
  ${selectedCard != null ? '<p style="text-align:center;color:var(--ember2)">🎯 Click an enemy to target it.</p>' : ''}
  ${logHtml()}`;
}
function renderReward() {
  const r = G.reward;
  return `${topbar()}<div class="panel" style="text-align:center">
    <h2>${r.treasure ? '💎 Treasure!' : '🏆 Victory!'}</h2>
    <p style="font-size:19px">+🪙 <b>${r.gold} gold</b>${r.relic ? ` · Relic: <b>${RELIC_BY_ID[r.relic].icon} ${esc(RELIC_BY_ID[r.relic].name)}</b> — ${esc(RELIC_BY_ID[r.relic].text)}` : ''}
    ${r.potion ? ` · Potion: <b>${POTION_BY_ID[r.potion].icon} ${esc(POTION_BY_ID[r.potion].name)}</b>` : ''}</p>
    ${r.choices.length ? '<p>Choose a card to add to your deck (or skip to keep it lean):</p>' : ''}
    <div class="choices">${r.choices.map((id) => cardHtml({ id, up: false }, `data-act="reward-card" data-id="${id}"`)).join('')}</div>
    <button class="ghostbtn" data-act="reward-skip">${r.choices.length ? 'Skip card →' : 'Continue →'}</button>
  </div>${logHtml()}`;
}
function renderShop() {
  const s = G.shop;
  return `${topbar()}<div class="panel" style="max-width:1120px">
    <div class="shophead">${merchantArt(132)}<div>
      <h2>🛒 The Merchant of Ashes <small style="font-size:16px;color:var(--muted)">— you have 🪙 ${G.gold}</small></h2>
      <p class="speech">“Cards, relics, potions — and one <b>SALE</b> card at −30%, keeper. Thin your deck with removal, or fatten it with fire. Choose like the Auditor is watching. He is.”</p>
    </div></div>
    <div class="choices">
      ${s.cards.map((item, i) => `<div>${cardHtml({ id: item.id, up: false }, `data-act="buy-card" data-i="${i}"`, item.sold || G.gold < item.price)}
        <div style="text-align:center;font-size:17px">${item.sold ? 'SOLD' : `${item.sale ? '<span class="sale">SALE −30%</span> ' : ''}🪙 ${item.price}`}</div></div>`).join('')}
    </div>
    <div class="choices">
      ${s.relic ? `<button class="choice" data-act="buy-relic" ${s.relicSold || G.gold < s.relicPrice ? 'disabled' : ''}>
        <span class="big">${RELIC_BY_ID[s.relic].icon}</span><b>${esc(RELIC_BY_ID[s.relic].name)}</b><br>
        ${esc(RELIC_BY_ID[s.relic].text)}<br>${s.relicSold ? 'SOLD' : `🪙 ${s.relicPrice}`}</button>` : ''}
      ${s.potions.map((p, i) => `<button class="choice" data-act="buy-potion" data-i="${i}" ${p.sold || G.gold < p.price || G.potions.length >= 3 ? 'disabled' : ''}>
        <span class="big">${POTION_BY_ID[p.id].icon}</span><b>${esc(POTION_BY_ID[p.id].name)}</b><br>
        ${esc(POTION_BY_ID[p.id].text)}<br>${p.sold ? 'SOLD' : `🪙 ${p.price}`}</button>`).join('')}
      <button class="choice" data-act="remove-card" ${G.gold < G.removeCost || G.deck.length <= 5 ? 'disabled' : ''}>
        <span class="big">✂️</span><b>Card Removal</b><br>Remove a random card from your deck.<br>🪙 ${G.removeCost}</button>
    </div>
    <div class="row"><button class="bigbtn" data-act="leave">Leave shop →</button></div>
  </div>${logHtml()}`;
}
function renderRest() {
  const healAmt = Math.floor(G.maxHp * 0.3);
  const upgradable = G.deck.filter((c) => !c.up);
  return `${topbar()}<div class="panel" style="text-align:center">
    <h2>🔥 Rest Site</h2>
    <p style="font-size:18px">Banked coals, a kettle, quiet. HP ${G.hp}/${G.maxHp}.</p>
    <div class="choices">
      <button class="choice" data-act="rest-heal"><span class="big">🛏️</span><b>Rest</b><br>Heal ${healAmt} HP (30% of max).</button>
      <button class="choice" data-act="rest-upgrade" ${upgradable.length ? '' : 'disabled'}>
        <span class="big">⚒️</span><b>Smith</b><br>Upgrade a card in your deck (${upgradable.length} upgradable).</button>
    </div>
    <div id="upgrade-list"></div>
  </div>${logHtml()}`;
}
function renderEvent() {
  const ev = G.event;
  return `${topbar()}<div class="panel" style="text-align:center">
    <h2>${ev.icon} ${esc(ev.name)}</h2>
    <p style="font-size:19px">${esc(ev.text)}</p>
    <div class="choices">${ev.choices.map((ch, i) =>
      `<button class="choice" data-act="event" data-i="${i}">${esc(ch.label)}</button>`).join('')}</div>
  </div>${logHtml()}`;
}
function renderEnd(won) {
  return `<div class="hero">
    <h1>${won ? '🏆 LEDGER CLOSED' : '☠️ THE LEDGER CLAIMS YOU'}</h1>
    <p class="sub">${won
      ? 'The Final Auditor stamps your page PAID IN FULL. The vault exhales. You walk out rich in ash and story.'
      : `You fell on floor ${G.floor + 1} of 15. The vault keeps your cards. Run it again — the map reshuffles, the debt remains.`}</p>
    <div class="spec"><span>⭐ Score ${G.score}</span><span>🏯 Floor ${G.floor + 1}/15</span>
    <span>☠️ ${G.kills} slain</span><span>🂠 ${G.deck.length} cards</span><span>🏺 ${G.relics.length} relics</span>
    <span>🪙 ${G.gold} gold</span><span>Seed ${esc(G.seed)}</span></div>
    <p class="sub">Lifetime: ${meta.runs} runs · ${meta.wins} wins · best floor ${meta.bestFloor}/15 · best score ${meta.bestScore}</p>
    <div class="row"><button class="bigbtn" data-act="again">▶ New Run</button></div>
  </div>`;
}
function modalHtml() {
  if (!modal) return '';
  let body = '';
  if (modal === 'help') {
    body = `<h2>How to play Emberledger</h2>
    <p><b>Goal:</b> climb the branching 15-floor map and defeat <b>The Final Auditor</b> (boss, floor 15, two phases).</p>
    <p><b>Combat:</b> you have <b>3 Energy</b> ⚡ per turn. Cards cost Energy — click a card (or press
    <span class="kbd">1</span>–<span class="kbd">9</span>); targeted cards then ask you to click an enemy.
    Enemy <b>intents</b> (⚔️ attack, 🛡️ block, ⬆️ buff, ⬇️ debuff) show exactly what they will do — plan around them.
    Block absorbs damage and resets each turn. <b>Vulnerable</b> = +50% damage taken, <b>Weak</b> = −25% damage dealt,
    <b>Ember</b> 🔥 burns at end of turn, <b>Strength</b> adds to every hit.</p>
    <p><b>🔥 EMBERCHAIN (the named mechanic):</b> every 3rd card you play in a turn ignites — 6 damage and
    2 Ember to ALL enemies. Cheap 0-cost cards are chain fuel; the Crown of Ash relic makes it every 2nd card.</p>
    <p><b>Deckbuilding:</b> after combat, draft 1 of 3 cards (72 in the pool, common/uncommon/rare, all upgradable; Combo/Shatter/Retain/Chain keywords).
    Elites and treasure give <b>relics</b> (24, permanent run bonuses). Shops sell cards/relics/potions and card
    removal; rests heal 30% or upgrade a card; events gamble HP for power. Skipping cards keeps your deck lean.</p>
    <p><b>Potions</b> (top bar, 3 slots) are free actions in combat. Seeds make runs reproducible —
    share a seed, race the same vault. Difficulty and meta stats persist between runs.</p>`;
  } else if (modal === 'codex') {
    body = `<h2>📖 Codex — 72 cards · 24 relics · 20 foes</h2>
    <p><b>Keywords:</b> <b>Combo</b> pays off after 2+ cards in a turn · <b>Shatter</b> consumes Ember for burst ·
    <b>Retain</b> stays in hand · <b>Chain</b> rewards the card that ignites EMBERCHAIN.</p>
    <h3>Relics</h3><p>${RELICS.map((r) => `${r.icon} <b>${esc(r.name)}</b>`).join(' · ')}</p>
    <h3>Foes</h3><p>${ENEMIES.map((e) => `${e.icon} <b>${esc(e.name)}</b> (${e.tier}, ${e.hp} HP)`).join(' · ')}</p>
    <h3>Cards</h3><div class="deckgrid">${CARDS.filter((c) => c.rarity === 'rare').map((c) => cardHtml({ id: c.id, up: false }, '', true)).join('')}</div>
    <p>Rare cards shown; ${CARDS.length} in the full pool. Lifetime: ${meta.runs} runs · ${meta.wins} wins · best score ${meta.bestScore}.</p>`;
  } else if (modal === 'deck' && G) {
    const sorted = [...G.deck].sort((a, b) => cardDef(a).cost - cardDef(b).cost || a.id.localeCompare(b.id));
    body = `<h2>🂠 Your deck (${G.deck.length} cards)</h2>
      <div class="deckgrid">${sorted.map((inst) => cardHtml(inst, '', true)).join('')}</div>`;
  } else if (modal === 'pile' && G && G.combat) {
    const c = G.combat;
    body = `<h2>Piles</h2><p>🂠 Draw pile: ${c.drawPile.length} · ♻️ Discard: ${c.discard.length} · 🌫️ Exhaust: ${c.exhaust.length}</p>
      <h3>Discard</h3><div class="deckgrid">${c.discard.map((inst) => cardHtml(inst, '', true)).join('') || '<p>Empty</p>'}</div>`;
  }
  return `<div class="modal" data-act="close-modal"><div class="panel" role="dialog" aria-modal="true">
    ${body}<div class="row" style="margin-top:14px"><button class="bigbtn" data-act="close-modal">Close</button></div></div></div>`;
}
function render() {
  floaters = floaters.slice(-6);
  const views = { title: renderTitle, map: renderMap, combat: renderCombat, reward: renderReward,
    shop: renderShop, rest: renderRest, event: renderEvent, win: () => renderEnd(true), over: () => renderEnd(false) };
  app.innerHTML = (views[screen] || renderTitle)() + modalHtml();
  setTimeout(() => { floaters = []; }, 1100);
}

/* ---------------- input ---------------- */
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'close-modal') { if (ev.target === el || el.tagName === 'BUTTON') { modal = null; render(); } return; }
  if (act === 'start') {
    const diff = document.getElementById('diff').value;
    const seed = document.getElementById('seed').value.trim() || 'ember';
    meta.difficulty = diff; saveMeta(meta);
    sfx.click(); newRun(seed, diff);
  }
  else if (act === 'again') { G = null; screen = 'title'; render(); }
  else if (act === 'help') { modal = 'help'; render(); }
  else if (act === 'codex') { modal = 'codex'; render(); }
  else if (act === 'deck') { modal = 'deck'; render(); }
  else if (act === 'pile') { modal = 'pile'; render(); }
  else if (act === 'mute') { meta.muted = !isMuted(); setMuted(meta.muted); saveMeta(meta); render(); }
  else if (act === 'node') enterNode(el.dataset.id);
  else if (act === 'card') playCard(Number(el.dataset.i));
  else if (act === 'target') { if (selectedCard != null) playCard(selectedCard, Number(el.dataset.i)); }
  else if (act === 'endturn') endTurn();
  else if (act === 'potion') usePotion(Number(el.dataset.i));
  else if (act === 'reward-card') {
    G.deck.push({ id: el.dataset.id, up: false });
    if (G.reward.relic) gainRelic(G.reward.relic);
    if (G.reward.potion && G.potions.length < 3) G.potions.push(G.reward.potion);
    toast(`Added ${CARD_BY_ID[el.dataset.id].name} to deck`);
    backToMap();
  }
  else if (act === 'reward-skip') {
    if (G.reward.relic) gainRelic(G.reward.relic);
    if (G.reward.potion && G.potions.length < 3) G.potions.push(G.reward.potion);
    backToMap();
  }
  else if (act === 'buy-card') {
    const item = G.shop.cards[Number(el.dataset.i)];
    if (!item.sold && G.gold >= item.price) { G.gold -= item.price; item.sold = true; G.deck.push({ id: item.id, up: false }); sfx.gold(); render(); }
  }
  else if (act === 'buy-relic') {
    if (!G.shop.relicSold && G.gold >= G.shop.relicPrice) { G.gold -= G.shop.relicPrice; G.shop.relicSold = true; gainRelic(G.shop.relic); render(); }
  }
  else if (act === 'buy-potion') {
    const p = G.shop.potions[Number(el.dataset.i)];
    if (!p.sold && G.gold >= p.price && G.potions.length < 3) { G.gold -= p.price; p.sold = true; G.potions.push(p.id); sfx.potion(); render(); }
  }
  else if (act === 'remove-card') {
    if (G.gold >= G.removeCost && G.deck.length > 5) {
      G.gold -= G.removeCost; G.removeCost += 25;
      const idx = G.rng.int(0, G.deck.length - 1);
      toast(`Removed ${cardName(G.deck[idx])}`);
      G.deck.splice(idx, 1); render();
    }
  }
  else if (act === 'leave') backToMap();
  else if (act === 'rest-heal') { heal(Math.floor(G.maxHp * 0.3)); toast('Rested and healed'); backToMap(); }
  else if (act === 'rest-upgrade') {
    const list = document.getElementById('upgrade-list');
    list.innerHTML = `<p>Choose a card to upgrade:</p><div class="deckgrid">${
      G.deck.map((inst, i) => inst.up ? '' : cardHtml(inst, `data-act="upgrade" data-i="${i}"`)).join('')}</div>`;
  }
  else if (act === 'upgrade') {
    const inst = G.deck[Number(el.dataset.i)];
    inst.up = true; toast(`Upgraded ${cardName(inst)}`); sfx.gold(); backToMap();
  }
  else if (act === 'event') applyEventFx(G.event.choices[Number(el.dataset.i)].fx);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { modal = null; selectedCard = null; render(); return; }
  if (modal) return;
  const k = ev.key.toLowerCase();
  if (k === 'm') { meta.muted = !isMuted(); setMuted(meta.muted); saveMeta(meta); render(); }
  else if (k === 'd' && G) { modal = 'deck'; render(); }
  else if (screen === 'combat' && k === 'e') endTurn();
  else if (screen === 'combat' && /^[1-9]$/.test(k)) playCard(Number(k) - 1);
  else if (screen === 'title' && ev.key === 'Enter') {
    const b = document.querySelector('[data-act="start"]'); if (b) b.click();
  }
});

/* ---------------- screenshot presets (?shot=...) ---------------- */
function shotPreset(name) {
  newRun(params.get('seed') || 'ember-7', 'normal');
  // A mid-run state so screenshots show a real, dense game.
  G.floor = 6; G.gold = 187; G.hp = 54;
  G.deck.push({ id: 'fireball', up: true }, { id: 'rage', up: false }, { id: 'ignite', up: false },
    { id: 'flurry', up: true }, { id: 'wall', up: false }, { id: 'execute', up: false });
  G.relics = ['coalheart', 'emberjar', 'lantern', 'coinpurse', 'ashlens', 'waxseal'];
  G.potions = ['fire', 'heal', 'energy'];
  G.deck.push({ id: 'shatter', up: false }, { id: 'grandfinale', up: false }, { id: 'heldbreath', up: true });
  if (name === 'map') {
    G.nodeId = G.map[5][0].id;
    G.map.slice(0, 6).forEach((row) => row.forEach((n) => { n.done = true; }));
    screen = 'map'; render(); return;
  }
  if (name === 'shop') { openShop(); return; }
  if (name === 'boss') {
    G.floor = 14; startCombat('boss');
    const c = G.combat, boss = c.enemies[0];
    boss.phase = 2; boss.hp = 96; boss.str = 3; boss.block = 15;
    boss.ember = 8; boss.vuln = 2; c.block = 14; c.str = 2; c.chain = 2; c.turn = 6;
    c.hand = [{ id: 'vaultbreaker', up: false }, { id: 'shatter', up: true }, { id: 'wall', up: false },
      { id: 'grandfinale', up: false }, { id: 'kindling', up: false }];
    floaters = [{ who: boss.name, text: '-18' }];
    log('👁️ <b>Phase 2:</b> the Auditor tears out a page (+3 Str, +15 Block). Shatter his 8 Ember — <b>EMBERCHAIN</b> ignites on your next card.');
    render(); return;
  }
  // default: combat cover — hand, energy, intents, deck all visible
  startCombat('elite');
  const c = G.combat;
  c.enemies = [makeEnemy('minotaur'), makeEnemy('imp'), makeEnemy('bat')];
  c.enemies[0].hp = 68; c.enemies[0].ember = 6; c.enemies[0].vuln = 2;
  c.enemies[1].hp = 21; c.enemies[1].ember = 3; c.enemies[2].weak = 1;
  c.block = 11; c.str = 2; c.chain = 2; c.energy = 3; c.turn = 3;
  c.hand = [{ id: 'fireball', up: true }, { id: 'shatter', up: false }, { id: 'brace', up: true },
    { id: 'kindling', up: false }, { id: 'grandfinale', up: false }];
  floaters = [{ who: c.enemies[0].name, text: '-12' }, { who: c.enemies[1].name, text: '🔥 -6' }];
  log('👹 Elite Vault Minotaur! Read the <b>intents</b>, Shatter his Ember, and your next card ignites <b>EMBERCHAIN</b> on ALL enemies.');
  render();
}
if (params.get('shot')) shotPreset(params.get('shot'));
else render();
// Exposed for automated play-testing.
window.__emberledger = { get state() { return { screen, G, cards: CARDS.length, relics: RELICS.length }; },
  newRun, enterNode, playCard, endTurn, availableNodes: () => availableNodes().map((n) => n.id) };
