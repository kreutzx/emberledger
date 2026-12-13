// Emberledger event deck: 12 choice events trading HP, gold and deck
// shape for relics, rare cards and upgrades. Plus map node metadata.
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
    choices: [{ label: 'Stand in it — gain a relic, lose 12 HP', fx: { relic: 1, selfHp: 12 } }, { label: 'Shelter — heal 6', fx: { heal: 6 } }, { label: 'Leave', fx: {} }] },
  { id: 'mirror', icon: '🪞', name: 'Mirror of Ledgers', text: 'Your reflection holds a deck you almost built.',
    choices: [{ label: 'Trade — remove a card, add a rare card', fx: { remove: 1, rareCard: 1 } }, { label: 'Study yourself — upgrade a card', fx: { upgrade: 1 } }, { label: 'Leave', fx: {} }] },
  { id: 'well', icon: '🕳️', name: 'Wishing Well of Ash', text: 'Coins glint far below, among old wishes.',
    choices: [{ label: 'Throw 40 gold — gain a relic', fx: { gold: -40, relic: 1 } }, { label: 'Climb down — gain 80 gold, lose 9 HP', fx: { gold: 80, selfHp: 9 } }, { label: 'Leave', fx: {} }] },
  { id: 'choir', icon: '🎶', name: 'Choir of Accountants', text: 'They harmonise in columns. The song is almost kind.',
    choices: [{ label: 'Sing along — heal 16, gain a potion', fx: { heal: 16, potion: 1 } }, { label: 'Request a verse — add a card', fx: { card: 1 } }, { label: 'Leave', fx: {} }] },
  { id: 'vaultdoor', icon: '🚪', name: 'The Sealed Vault Door', text: 'Something knocks from inside, politely, three times.',
    choices: [{ label: 'Force it — gain a relic, lose 14 HP', fx: { relic: 1, selfHp: 14 } }, { label: 'Knock back — gain 55 gold', fx: { gold: 55 } }, { label: 'Leave', fx: {} }] },
];
export const NODE_META = {
  combat: { icon: '⚔️', label: 'Combat' }, elite: { icon: '👹', label: 'Elite' },
  rest: { icon: '🔥', label: 'Rest' }, shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '❓', label: 'Event' }, treasure: { icon: '💎', label: 'Treasure' },
  boss: { icon: '👁️', label: 'Boss' },
};
