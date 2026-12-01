// =====================================================================
//  PVZ PACK - characters
//  Edit or add characters for this pack here. Field and attack-type
//  documentation lives at the top of src/data/characters.js.
// =====================================================================
import { define } from './define.js';

export const PVZ_CHARACTERS = [
  define({
    id: 'electric_currant', name: 'Electric Currant', pack: 'PVZ', rarity: 'Rare',
    color: '#eab308', icon: '⚡', speed: 1.0, cooldown: 3,
    description: 'Works like Brawler with THUNDER element punch (3s cooldown, normal speed).',
    elements: 'none', affinity: 'THUNDER',
    attack: { type: 'punch', damage: 5, range: 42, knockback: 220, element: 'THUNDER' }
  }),
  define({
    id: 'peashooter', name: 'Peashooter', pack: 'PVZ', rarity: 'Common',
    color: '#22c55e', icon: '🫛',
    description: 'Fires a pea every 2s. Fire/Ice +20% damage, Thunder makes peas pass through.',
    attack: { type: 'projectile', damage: 2, speed: 520, size: 18, radius: 7, color: '#22c55e' },
    elementBoost: { FIRE: { damageMult: 1.2 }, ICE: { damageMult: 1.2 }, THUNDER: { pierce: true } },
    plantFood: { durationSec: 2, cooldownOverride: 0.15 }
  }),
  define({
    id: 'moon_bean', name: 'Moon Bean', pack: 'PVZ', rarity: 'Rare',
    visual: 'moon_aura',         // special renderer: glowing purple sun aura
    color: '#9333ea', icon: '🟣',
    description: 'Visible explosive purple suns fall on opponent for 3 damage & set on fire.',
    cooldown: 3,
    elements: { except: ['FIRE'] }, affinity: 'FIRE',
    attack: { type: 'slam', damage: 3, radius: 60, delay: 0.8, atTarget: true, scatter: 50, color: '#a855f7', aiRange: Infinity },
    plantFood: { durationSec: 10, cooldownOverride: 0.6 }
  }),
  define({
    id: 'repeater', name: 'Repeater', pack: 'PVZ', rarity: 'Rare',
    color: '#16a34a', icon: '🫛',
    description: 'Fires a pea every 1.5s. Plant Food: no cooldown for 3s.',
    cooldown: 1.5,
    attack: { type: 'projectile', damage: 2, speed: 520, size: 18, radius: 7, color: '#16a34a' },
    plantFood: { durationSec: 3, cooldownOverride: 0.15 }
  }),
  define({
    id: 'gatling_pea', name: 'Gatling Pea', pack: 'PVZ', rarity: 'Epic',
    color: '#15803d', icon: '🫛',
    description: 'Fires a pea every second. Fire element +20% damage.',
    cooldown: 1,
    attack: { type: 'projectile', damage: 2, speed: 540, size: 18, radius: 7, color: '#15803d' },
    elementBoost: { FIRE: { damageMult: 1.2 } },
    plantFood: { durationSec: 4, cooldownOverride: 0.15 }
  }),
  define({
    id: 'threepeater', name: 'Threepeater', pack: 'PVZ', rarity: 'Epic',
    color: '#4ade80', icon: '🌿',
    description: 'Fires three peas at once every 2s.',
    attack: { type: 'projectile', damage: 2, speed: 520, count: 3, spread: 0.28, size: 18, radius: 7, color: '#4ade80' },
    plantFood: { durationSec: 3, cooldownOverride: 0.15 }
  }),
  define({
    id: 'citron', name: 'Citron', pack: 'PVZ', rarity: 'Rare',
    color: '#facc15', icon: '🍊',
    description: 'Charges a blast for 5s then fires it (10 damage).',
    attack: { type: 'projectile', damage: 10, speed: 600, size: 34, radius: 15, color: '#facc15',
              charge: { time: 5, mode: 'auto' }, knockback: 260 },
    plantFood: { durationSec: 12, damageMult: 4, pierce: true, consume: true }
  }),
  define({
    id: 'gloom_shroom', name: 'Gloom Shroom', pack: 'PVZ', rarity: 'Common',
    color: '#a855f7', icon: '🍄', cooldown: 6,
    description: 'Shoots spore burst in all directions (6s cooldown).',
    elements: 'none', affinity: 'POISON',
    sprites: { icon: 'fume_spore', projectile: 'fume_spore' },
    attack: { type: 'projectile', damage: 2, speed: 300, count: 8, radial: true, lifetime: 0.35,
              size: 26, radius: 10, sprite: 'fume_spore', aiRange: 130 },
    plantFood: { durationSec: 10, cooldownOverride: 0.3, damageMult: 1.5 }
  }),
  define({
    id: 'gargantuar', name: 'Gargantuar', pack: 'PVZ', rarity: 'Legendary',
    visual: 'mallet',            // special renderer: holds a giant wooden mallet
    color: '#475569', icon: '🧟',
    description: 'Slams visible wooden mallet down for 10 damage. Summons imps below 40 HP.',
    sprites: { weapon: 'baseball_bat' },
    attack: { type: 'slam', damage: 10, radius: 85, delay: 1, offset: 60, aiRange: 130 },
    summonAtHp: { hp: 40, id: 'imp', count: 2 }
  }),
  define({
    id: 'lightning_reed', name: 'Lightning Reed', pack: 'PVZ', rarity: 'Rare',
    color: '#fef08a', icon: '🌾',
    description: 'Fires visible lightning shocks every 4s (4 damage) and chains to nearby targets.',
    cooldown: 4,
    elements: 'none', affinity: 'THUNDER',
    attack: { type: 'zap', damage: 4, chainDamage: 2, chainRadius: 170, aiRange: Infinity },
    plantFood: { durationSec: 3, cooldownOverride: 1 }
  }),
  define({
    id: 'zoybean', name: 'Zoybean', pack: 'PVZ', rarity: 'Rare',
    color: '#a3e635', icon: '🌱', cooldown: 5,
    description: 'Summons a zombie every 5s (Basic, Carrothead or Melonhead).',
    attack: { type: 'summon', kind: 'zombie', maxMinions: 6, aiRange: Infinity,
              pool: ['zombie_basic', 'zombie_carrot', 'zombie_melon'] },
    plantFood: { durationSec: 0.2, summon: 'zomboid_gargantuar' }
  }),
];
