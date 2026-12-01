// =====================================================================
//  BASIC PACK - characters
//  Edit or add characters for this pack here. Field and attack-type
//  documentation lives at the top of src/data/characters.js.
// =====================================================================
import { define } from './define.js';

export const BASIC_CHARACTERS = [
  define({
    id: 'brawler', name: 'Brawler', pack: 'BASIC', rarity: 'Common',
    color: '#3b82f6', icon: '🤛',
    description: 'Attacks by punching with the action button (1s cooldown). Player moves at normal speed; enemy Brawlers are slower.',
    cooldown: 1,
    speed: 1,
    enemySpeed: 0.85,
    attack: { type: 'punch', damage: 3, range: 38, knockback: 250 }
  }),
  define({
    id: 'baseball_bat', name: 'Baseball Bat', pack: 'BASIC', rarity: 'Rare',
    parries: true,            // swing reflects incoming projectiles
    color: '#eab308', icon: '🏏',
    description: 'Hold to charge a heavy swing & parry incoming projectiles. Strikes baseballs across the arena!',
    sprites: { weapon: 'baseball_bat' },
    attack: { type: 'swing', damage: 7, range: 70, arc: Math.PI * 0.9, knockback: 350,
              hitsBalls: true, parry: true, charge: { time: 1, mode: 'hold' } },
    spawn: { sprite: 'baseball', everySec: 6, max: 3, damage: 5 }
  }),
  define({
    id: 'spear', name: 'Spear', pack: 'BASIC', rarity: 'Common',
    pinSprite: 'spear',         // sprite shown on pinned enemies (default 'trident')
    color: '#06b6d4', icon: '🗡️',
    description: 'Throws a spear that pins the enemy in place on contact for 1.5 seconds.',
    sprites: { weapon: 'spear', projectile: 'spear' },
    hideWeaponOnCooldown: true,
    attack: { type: 'projectile', damage: 4, speed: 520, size: 50, radius: 9,
              sprite: 'spear', onHit: ['pin'], pin: { seconds: 1.5, speed: 0 } }
  }),
  define({
    id: 'sniper', name: 'Sniper', pack: 'BASIC', rarity: 'Epic',
    color: '#6366f1', icon: '🎯',
    description: 'Fires high-velocity sniper rounds with a long cooldown between shots.',
    cooldown: 4,
    sprites: { weapon: 'gun', projectile: 'bullet' },
    attack: { type: 'projectile', damage: 11, speed: 1000, size: 24, radius: 6, sprite: 'bullet', knockback: 220 }
  }),
  define({
    id: 'tank', name: 'Tank', pack: 'BASIC', rarity: 'Legendary',
    color: '#475569', icon: '🛡️',
    description: 'Fires heavy explosive cannon shells. Starts with 120 HP.',
    sprites: { icon: 'tank_shell' },
    attack: { type: 'projectile', damage: 10, speed: 520, size: 34, radius: 9,
              sprite: 'tank_shell', explode: { radius: 55 }, knockback: 300 }
  }),
  define({
    id: 'army_commander', name: 'Army Commander', pack: 'BASIC', rarity: 'Legendary',
    color: '#15803d', icon: '🎖️', cooldown: 5,
    description: 'Lunges in with a spear every 5s. Every 5 damage dealt/taken summons a 1 HP soldier clone.',
    sprites: { weapon: 'lunging_spear' },
    attack: { type: 'dash', damage: 7, speed: 520, duration: 0.22, knockback: 260, aiRange: 220 },
    damageTrigger: { every: 5, cloneHp: 1, damageMult: 0.1 }
  }),
  define({
    id: 'landmine', name: 'Landmine', pack: 'BASIC', rarity: 'Legendary',
    color: '#dc2626', icon: '💣',
    description: 'Plants high-damage landmines every 5s that stun enemies for 3s. Landmines are visible on ground.',
    cooldown: 5,
    sprites: { icon: 'landmine' },
    attack: { type: 'mine', damage: 12, stunSeconds: 3, sprite: 'landmine', max: 4, aiRange: Infinity }
  }),
  define({
    id: 'football_star', name: 'Football Star', pack: 'BASIC', rarity: 'Common',
    color: '#b45309', icon: '🏈',
    description: 'Charges at the opponent every 5s. Knocks footballs around the arena like a pinball!',
    cooldown: 5,
    sprites: { icon: 'football' },
    attack: { type: 'dash', damage: 5, speed: 560, duration: 0.45, knockback: 320, hitsBalls: true, aiRange: 320 },
    spawn: { sprite: 'football', everySec: 6, max: 3, damage: 5, hitSound: 'whistle' }
  }),
  define({
    id: 'shuriken', name: 'Shuriken', pack: 'BASIC', rarity: 'Epic',
    color: '#64748b', icon: '🥷',
    description: 'Throws 5 shurikens all around itself (5 damage each).',
    sprites: { weapon: 'shuriken', projectile: 'shuriken' },
    attack: { type: 'projectile', damage: 5, speed: 380, count: 5, radial: true,
              size: 26, radius: 8, sprite: 'shuriken', spin: 14 }
  }),
  define({
    id: 'snowball', name: 'Snowball', pack: 'BASIC', rarity: 'Epic',
    color: '#bae6fd', icon: '❄️',
    description: 'Throws snowballs in all directions (4s cooldown). Chills target (1 pt light blue, 2 pts blue, 3 pts frozen solid).',
    cooldown: 4,
    elements: 'none', affinity: 'ICE',
    sprites: { weapon: 'snowball', projectile: 'snowball' },
    attack: { type: 'projectile', damage: 3, speed: 360, count: 5, radial: true,
              size: 22, radius: 8, sprite: 'snowball' }
  }),
  define({
    id: 'farmer', name: 'Farmer', pack: 'BASIC', rarity: 'Rare',
    color: '#84cc16', icon: '🌾',
    description: 'Plants crops. Stepping on a crop enrages Farmer for 10s: must punch opponent to deal damage!',
    cooldown: 5,
    sprites: { weapon: 'hoe', icon: 'crop_grown' },
    attack: { type: 'crops_punch', damage: 6, healAmount: 15, enrageSeconds: 10, enrageSpeed: 2,
              enrageCooldown: 2, maxCrops: 6, aiRange: Infinity }
  }),
  define({
    id: 'boomerang', name: 'Boomerang', pack: 'BASIC', rarity: 'Rare',
    color: '#f97316', icon: '🪃',
    description: 'Throws a boomerang every 2s. Press action button right when catching it (0.2s margin) to re-fire instantly!',
    cooldown: 2,
    sprites: { weapon: 'boomerang', projectile: 'boomerang' },
    hideWeaponOnCooldown: true,
    attack: { type: 'projectile', damage: 5, speed: 420, size: 32, radius: 12, sprite: 'boomerang',
              returns: true, range: 280, spin: 12, manualCombo: true }
  }),
  define({
    id: 'racer', name: 'Racer', pack: 'BASIC', rarity: 'Legendary',
    visual: 'racer_car',        // special renderer: rides on top of a race car
    color: '#ef4444', icon: '🏎️',
    description: 'Rides on top of its race car! Revs up and dashes every 2.5s + Turbo Nitrous Boost secondary ability.',
    cooldown: 2.5,
    sprites: { weapon: 'race_car', icon: 'race_car' },
    attack: { type: 'dash', damage: 10, speed: 720, duration: 0.6, knockback: 420,
              charge: { time: 1.5, mode: 'auto' }, aiRange: Infinity }
  }),
  define({
    id: 'bomber', name: 'Bomber', pack: 'BASIC', rarity: 'Epic',
    color: '#f43f5e', icon: '💣',
    description: 'Throws TNT every 4s that blows up on impact and ignites enemies.',
    cooldown: 4,
    elements: 'none', affinity: 'FIRE',
    sprites: { weapon: 'tnt', projectile: 'tnt' },
    hideWeaponOnCooldown: true,
    attack: { type: 'projectile', damage: 5, speed: 380, size: 34, radius: 10,
              sprite: 'tnt', explode: { radius: 50 }, knockback: 260 }
  }),
  define({
    id: 'cricket_bat', name: 'Cricket Bat', pack: 'BASIC', rarity: 'Epic',
    parries: true,            // swing/spin reflects incoming projectiles
    busySlow: 0.05,           // speed multiplier while spinning (95% slower)
    color: '#10b981', icon: '🏏',
    description: 'Spins bat with visible weapon and parries projectiles. Movement slows up to 95% while spinning.',
    cooldown: 5,
    sprites: { weapon: 'baseball_bat', icon: 'cricket_ball' },
    attack: { type: 'spin', minDamage: 1, maxDamage: 10, maxHits: 3, maxSeconds: 10,
              range: 66, spinUpSeconds: 3, parry: true, slowdown: 0.95, aiRange: 200 },
    spawn: { sprite: 'cricket_ball', everySec: 6, max: 3, damage: 5 }
  }),
];
