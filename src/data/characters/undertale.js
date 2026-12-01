// =====================================================================
//  UNDERTALE PACK - characters
//  Edit or add characters for this pack here. Field and attack-type
//  documentation lives at the top of src/data/characters.js.
// =====================================================================
import { define } from './define.js';

export const UNDERTALE_CHARACTERS = [
  define({
    id: 'frisk', name: 'Frisk', pack: 'UNDERTALE', rarity: 'Common',
    color: '#ef4444', icon: '❤️', hp: 95, speed: 1.15, cooldown: 1.6,
    description: 'Filled with DETERMINATION! Slashes with Worn Dagger (5 dmg), regenerates 1 HP/tick, and unleashes Determined Slashes (9 dmg) below 40% HP!',
    attack: { type: 'swing', damage: 5, range: 62, arc: Math.PI * 1.1, knockback: 200, color: '#ef4444' },
    regen: { hpPerTick: 1 },
    lowHp: { below: 0.4, attack: { type: 'swing', damage: 9, range: 74, arc: Math.PI * 1.45, knockback: 300, color: '#fde047' } }
  }),
  define({
    id: 'papyrus', name: 'Papyrus', pack: 'UNDERTALE', rarity: 'Rare',
    color: '#38bdf8', icon: '🦴', hp: 105, speed: 1.05, cooldown: 2.0,
    description: 'NYEH HEH HEH! Hurls spinning Blue Bone boomerangs (5 damage) that return to him and chill enemies with ICE affinity!',
    elements: 'none', affinity: 'ICE',
    attack: {
      type: 'projectile', damage: 5, speed: 450, size: 28, radius: 10, color: '#38bdf8', spin: 12,
      boomerang: { range: 260, returnSpeed: 500 }
    }
  }),
  define({
    id: 'mettaton', name: 'Mettaton EX', pack: 'UNDERTALE', rarity: 'Rare',
    color: '#ec4899', icon: '🤖', hp: 100, speed: 1.15, cooldown: 2.2,
    description: 'Glamour Star! Fires Disco Laser Zaps (6 damage + 3 chain damage) and triggers a pink stage shockwave on wall bounce!',
    attack: { type: 'zap', damage: 6, chainDamage: 3, chainRadius: 165, color: '#f472b6', beamWidth: 5, aiRange: Infinity },
    onWallBounce: { type: 'shockwave', damage: 3, radius: 130, cooldown: 0.5, color: '#ec4899' }
  }),
  define({
    id: 'undyne', name: 'Undyne the Undying', pack: 'UNDERTALE', rarity: 'Epic',
    color: '#06b6d4', icon: '🔱', hp: 120, speed: 1.1, cooldown: 1.8,
    description: 'Heroine of the Underground! Hurls piercing Justice Spears (7 damage). Below 35% HP, enters Undying Spear Barrage (3 piercing spears)!',
    sprites: { icon: 'undyne_ground_spear', weapon: 'undyne_ground_spear', projectile: 'undyne_ground_spear' },
    attack: { type: 'projectile', damage: 7, speed: 540, size: 34, radius: 10, sprite: 'undyne_ground_spear', pierce: true, knockback: 220 },
    lowHp: {
      below: 0.35,
      attack: { type: 'projectile', damage: 8, speed: 600, count: 3, spread: 0.24, size: 36, radius: 11, sprite: 'undyne_ground_spear', pierce: true, knockback: 260 }
    }
  }),
  define({
    id: 'asgore', name: 'Asgore Dreemurr', pack: 'UNDERTALE', rarity: 'Legendary',
    color: '#dc2626', icon: '👑', hp: 145, speed: 1.0, cooldown: 2.6,
    description: 'Legendary King of Monsters! Launches a 5-fireball ring spread that burns enemies, ignites floor tiles, and swings a giant Crimson Trident below 35% HP!',
    elements: 'none', affinity: 'FIRE',
    sprites: { icon: 'asgore_fireball', weapon: 'trident', projectile: 'asgore_fireball' },
    attack: { type: 'projectile', damage: 6, speed: 430, count: 5, spread: 0.35, size: 30, radius: 11, sprite: 'asgore_fireball', onHit: ['burn'] },
    fireTiles: { everySec: [2, 5], damage: 3, seconds: 6 },
    lowHp: { below: 0.35, attack: { type: 'swing', damage: 14, range: 85, arc: Math.PI * 1.6, knockback: 360, color: '#ef4444' } }
  }),
  define({
    id: 'sans', name: 'Sans', pack: 'UNDERTALE', rarity: 'Legendary',
    color: '#60a5fa', icon: '💀', hp: 85, speed: 1.3, cooldown: 2.0,
    dodgeChance: 0.25,
    description: 'Legendary Judge! Fires Gaster Blaster beams (9 dmg + KARMA retribution DoT) and has a 25% chance to dodge incoming attacks ("MISS!")!',
    elements: 'none', affinity: 'KARMA',
    attack: { type: 'zap', damage: 9, chainDamage: 4, chainRadius: 180, color: '#e0f2fe', beamWidth: 8, aiRange: Infinity },
    lowHp: { below: 0.4, attack: { type: 'zap', damage: 13, chainDamage: 6, chainRadius: 220, color: '#38bdf8', beamWidth: 10, aiRange: Infinity } }
  }),
  define({
    id: 'asriel', name: 'Asriel Dreemurr', pack: 'UNDERTALE', rarity: 'Legendary',
    galactaChance: 0.02,       // chance on ANY attack to call down Galacta Blazing
    color: '#f43f5e', icon: '🐐', hp: 150, cooldown: 2.5,
    description: 'God of Hyperdeath! Cycles through Star Blaster, Shocker Breaker (3 dodgeable 12-dmg top bolts on main opponent), and Chaos Sabers. 2% chance for Galacta Blazing!',
    sprites: { icon: 'asgore_giga_fireball', weapon: 'asgore_giga_fireball', projectile: 'asgore_fireball' },
    attack: { type: 'asriel_multi', damage: 12, aiRange: Infinity },
    lowHp: { below: 0.25, attack: { type: 'projectile', damage: 15, speed: 600, count: 7, radial: true, size: 36, radius: 14, sprite: 'asgore_giga_fireball', knockback: 350 } }
  }),
];
