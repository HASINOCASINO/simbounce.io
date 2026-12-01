// Summoned units (not playable / not in the shop) - spawned by characters.
import { define } from './define.js';

export const MINIONS = {
  zombie_basic: define({
    id: 'zombie_basic', name: 'Basic Zombie', pack: 'PVZ', rarity: 'Common',
    color: '#a3e635', icon: '🧟', hp: 5, size: 0.75, cooldown: 1.5, speed: 0.8,
    attack: { type: 'punch', damage: 3, range: 26, knockback: 120 }
  }),
  zombie_carrot: define({
    id: 'zombie_carrot', name: 'Carrothead Zombie', pack: 'PVZ', rarity: 'Common',
    color: '#fb923c', icon: '🧟', hp: 10, size: 0.75, cooldown: 1.5, speed: 0.8,
    attack: { type: 'punch', damage: 3, range: 26, knockback: 120 }
  }),
  zombie_melon: define({
    id: 'zombie_melon', name: 'Melonhead Zombie', pack: 'PVZ', rarity: 'Common',
    color: '#4ade80', icon: '🧟', hp: 15, size: 0.75, cooldown: 1.5, speed: 0.8,
    attack: { type: 'punch', damage: 3, range: 26, knockback: 120 }
  }),
  zomboid_gargantuar: define({
    id: 'zomboid_gargantuar', name: 'Zomboid Gargantuar', pack: 'PVZ', rarity: 'Common',
    color: '#64748b', icon: '🧟', hp: 25, size: 1.0, cooldown: 2,
    attack: { type: 'slam', damage: 10, radius: 85, delay: 1, offset: 60, aiRange: 130 }
  }),
  imp: define({
    id: 'imp', name: 'Imp', pack: 'PVZ', rarity: 'Common',
    color: '#94a3b8', icon: '👺', hp: 5, size: 0.6, cooldown: 1.5, speed: 1.1,
    attack: { type: 'punch', damage: 2, range: 22, knockback: 100 }
  }),
  chick: define({
    id: 'chick', name: 'Chick', pack: 'MINECRAFT', rarity: 'Common',
    untargetable: true,        // CPUs never pick this as a target
    color: '#fde047', icon: '🐥', hp: 5, size: 0.6, speed: 1.1,
    // gains 1 HP per tick; at matureHp it turns into a fully grown chicken
    grow: { hpPerTick: 1, matureHp: 50, becomes: 'chicken' }
  })
};
