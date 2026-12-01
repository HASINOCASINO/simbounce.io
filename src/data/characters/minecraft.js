// =====================================================================
//  MINECRAFT PACK - characters
//  Edit or add characters for this pack here. Field and attack-type
//  documentation lives at the top of src/data/characters.js.
// =====================================================================
import { define } from './define.js';

export const MINECRAFT_CHARACTERS = [
  define({
    id: 'chicken', name: 'Chicken', pack: 'MINECRAFT', rarity: 'Rare',
    color: '#fef08a', icon: '🐔', hp: 50,
    description: 'Punches enemies like Brawler AND lays eggs at the same time! Chicks stay stationary until grown.',
    cooldown: 2,
    sprites: { icon: 'egg' },
    attack: { type: 'punch', damage: 3, range: 38, knockback: 200, layEgg: { maxEggs: 6 }, aiRange: Infinity }
  }),
  define({
    id: 'skeleton', name: 'Skeleton', pack: 'MINECRAFT', rarity: 'Common',
    color: '#e2e8f0', icon: '🏹',
    description: 'Shoots an arrow at the opponent once per second for 3 damage.',
    cooldown: 1,
    sprites: { icon: 'arrow', projectile: 'arrow' },
    attack: { type: 'projectile', damage: 3, speed: 540, size: 34, radius: 7, sprite: 'arrow', knockback: 120 }
  }),
  define({
    id: 'ghast', name: 'Ghast', pack: 'MINECRAFT', rarity: 'Rare',
    color: '#f8fafc', icon: '👻', size: 1.4, speed: 0.85,
    description: 'Slightly slower giant. Shoots fireballs that set the opponent on fire.',
    elements: 'none', affinity: 'FIRE',
    sprites: { icon: 'ghast_fireball', projectile: 'ghast_fireball' },
    attack: { type: 'projectile', damage: 5, speed: 330, size: 38, radius: 12, sprite: 'ghast_fireball' }
  }),
  define({
    id: 'creeper', name: 'Creeper', pack: 'MINECRAFT', rarity: 'Rare',
    color: '#22c55e', icon: '💥',
    description: 'Blows up every 5s with a 1s flashing warning ring for 20 damage (10 self damage).',
    cooldown: 5,
    attack: { type: 'shockwave', damage: 20, radius: 120, selfDamage: 10, fuseSec: 1, aiRange: 110, color: '#22c55e' }
  }),
  define({
    id: 'drowned', name: 'Drowned', pack: 'MINECRAFT', rarity: 'Epic',
    busySlow: 0.05,           // speed multiplier while charging (95% slower)
    color: '#0e7490', icon: '🔱',
    description: 'Charges up a trident (slowed 95%). Releasing action button early cancels charge. 5s cooldown.',
    cooldown: 5,
    elements: ['THUNDER'], affinity: 'WATER',
    sprites: { weapon: 'trident', projectile: 'trident' },
    hideWeaponOnCooldown: true,
    attack: { type: 'projectile', damage: 7, speed: 440, size: 54, radius: 10, sprite: 'trident',
              onHit: ['pin'], pin: { seconds: 1.5, speed: 0 },
              charge: { time: 0.6, mode: 'hold', cancelOnRelease: true, slowdown: 0.95 } },
    elementSynergy: { THUNDER: { extraDamage: 8 } }
  }),
  define({
    id: 'steve', name: 'Steve', pack: 'MINECRAFT', rarity: 'Rare',
    color: '#0284c7', icon: '🗡️',
    description: 'Attacks with his sword in a wide sweeping arc.',
    sprites: { weapon: 'diamond_sword' },
    attack: { type: 'swing', damage: 7, range: 72, arc: Math.PI * 1.25, knockback: 300 }
  }),
  define({
    id: 'flint_and_steel', name: 'Flint & Steel', pack: 'MINECRAFT', rarity: 'Rare',
    color: '#f97316', icon: '🔥', cooldown: 2,
    description: 'Visible 2s cooldown. Ignites opponents on hit and sets random arena spots on fire.',
    sprites: { weapon: 'flint_and_steel' },
    attack: { type: 'punch', damage: 3, range: 40, knockback: 180, onHit: ['burn'] },
    fireTiles: { everySec: [1, 4], damage: 2, seconds: 6 },
    contactBurn: true
  }),
  define({
    id: 'iron_golem', name: 'Iron Golem', pack: 'MINECRAFT', rarity: 'Legendary',
    color: '#94a3b8', icon: '🗿', speed: 1.0,
    description: 'Punches like Brawler with normal speed. Secondary ability: Seismic Ground Slam (heavy AoE knockback & stun).',
    knockbackResist: 0.5,
    cooldown: 1.5,
    attack: { type: 'punch', damage: 6, range: 45, knockback: 300 },
    secondaryAbility: { type: 'shockwave', damage: 8, radius: 180, stunSeconds: 1.5, cooldown: 5 }
  }),
  define({
    id: 'wither', name: 'Wither', pack: 'MINECRAFT', rarity: 'Legendary',
    color: '#1e293b', icon: '☠️', cooldown: 6,
    description: 'Fires 3 poisonous wither skulls (6s cooldown). Action button fires a Sonic Boom blast.',
    sprites: { icon: 'wither_skull', projectile: 'wither_skull' },
    attack: { type: 'projectile', damage: 5, speed: 360, count: 3, spread: 0.3, size: 34, radius: 11,
              sprite: 'wither_skull', onHit: ['poison'] },
    secondaryAbility: { type: 'sonic_boom', damage: 12, cooldown: 3 },
    lowHp: { below: 0.1, attack: { type: 'projectile', damage: 10, speed: 400, count: 3, spread: 0.3,
              size: 38, radius: 12, sprite: 'wither_skull', tint: '#38bdf8', onHit: ['poison'] } }
  }),
  define({
    id: 'warden', name: 'Warden', pack: 'MINECRAFT', rarity: 'Legendary',
    color: '#115e59', icon: '👹', hp: 130, cooldown: 1.5,
    description: 'Legendary Sculk Beast! Heavy sculk punches (9 dmg) plus a Sonic Boom blue laser dealing 45 damage (20s cooldown, secondary key).',
    attack: { type: 'punch', damage: 9, range: 55, knockback: 260 },
    secondaryAbility: { type: 'laser', damage: 45, cooldown: 20, color: '#00e5ff', beamWidth: 12, knockback: 250, aiRange: 700 }
  }),
  define({
    id: 'ender_dragon', name: 'Ender Dragon', pack: 'MINECRAFT', rarity: 'Legendary',
    color: '#7e22ce', icon: '🐉',
    description: 'Fireball explodes on direct hit (5 damage) or bursts into a 5s purple flame cloud. Secondary Dragon Roar!',
    cooldown: 2.5,
    attack: { type: 'projectile', damage: 5, speed: 400, size: 34, radius: 12, color: '#a855f7',
              explodeOnImpact: true, cloud: { radius: 75, seconds: 5, damagePerTick: 1, color: '#a855f7' } },
    secondaryAbility: { type: 'shockwave', damage: 8, radius: 200, cooldown: 4, color: '#a855f7', sound: 'roar' }
  }),
  define({
    id: 'mace', name: 'Mace', pack: 'MINECRAFT', rarity: 'Epic',
    color: '#475569', icon: '🔨',
    description: 'Rushes in! Click action button a 2nd time right before collision for heavy damage (0 damage if untimed).',
    sprites: { weapon: 'baseball_bat' },
    attack: { type: 'dash', damage: 15, speed: 680, duration: 0.5, knockback: 400, aiRange: 380, timedDash: { mult: 1.5 } }
  }),
  define({
    id: 'wind_charge', name: 'Wind Charge', pack: 'MINECRAFT', rarity: 'Rare',
    color: '#38bdf8', icon: '💨',
    description: 'Throws wind charges that launch targets back with massive knockback.',
    elements: 'none', affinity: 'WIND',
    sprites: { weapon: 'wind_charge', projectile: 'wind_charge' },
    hideWeaponOnCooldown: true,
    attack: { type: 'projectile', damage: 2, speed: 480, size: 32, radius: 12, sprite: 'wind_charge', knockback: 650 }
  }),
  define({
    id: 'builder', name: 'Builder', pack: 'MINECRAFT', rarity: 'Common',
    color: '#d97706', icon: '🧱', elements: 'none',
    description: 'Places visible stone blocks. Enemies knocked hard into blocks get stuck and suffocate.',
    cooldown: 1.5,
    attack: { type: 'summon', kind: 'block', blockHpMin: 2, blockHpMax: 6, maxBlocks: 6,
              suffocateDamage: 3, suffocateSeconds: 2, aiRange: 260 }
  }),
  define({
    id: 'blaze', name: 'Blaze', pack: 'MINECRAFT', rarity: 'Epic',
    color: '#f59e0b', icon: '🔥', cooldown: 4.5,
    description: 'Launches 3 fireballs every 4.5s that set enemies on fire and ignite arena tiles.',
    elements: 'none', affinity: 'FIRE',
    sprites: { icon: 'ghast_fireball', projectile: 'ghast_fireball' },
    attack: { type: 'projectile', damage: 5, speed: 420, count: 3, spread: 0.3, size: 28, radius: 9, sprite: 'ghast_fireball', onHit: ['burn'] },
    fireTiles: { everySec: [2, 5], damage: 2, seconds: 6 }
  }),
];
