// Multi-Language Pack Registry — future languages (en, ja, ko) plug in cleanly here
import { zhPack } from './zhPack.js';

const PACKS = new Map([
  ['zh', zhPack],
]);

export function registerLanguagePack(pack) {
  if (!pack || !pack.code) throw new Error('Invalid language pack');
  PACKS.set(pack.code, pack);
}

export function getLanguagePack(code = 'zh') {
  return PACKS.get(code) || zhPack;
}

export function listLanguagePacks() {
  return Array.from(PACKS.values());
}
