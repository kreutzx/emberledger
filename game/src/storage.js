// Meta progression in localStorage: lifetime stats, bests, settings.
const KEY = 'emberledger-meta-v1';
const DEFAULTS = {
  runs: 0, wins: 0, bestFloor: 0, bestScore: 0, cardsPlayed: 0, enemiesSlain: 0,
  muted: false, reducedMotion: false, difficulty: 'normal', tutorialSeen: false, history: [],
};
export function loadMeta() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return { ...DEFAULTS }; }
}
export function saveMeta(meta) {
  try { localStorage.setItem(KEY, JSON.stringify(meta)); } catch { /* private mode */ }
}
