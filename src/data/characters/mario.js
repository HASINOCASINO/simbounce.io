// =====================================================================
//  MARIO PACK - characters
//  Edit or add characters for this pack here. Field and attack-type
//  documentation lives at the top of src/data/characters.js.
// =====================================================================
import { define } from './define.js';

export const MARIO_CHARACTERS = [
  define({
    id: 'mario', name: 'Mario', pack: 'MARIO', rarity: 'Common',
    color: '#dc2626', icon: '🍄', hp: 100, cooldown: 1.8,
    description: 'Throws Fireballs (4 damage). Super Jump Stamp slam on target!',
    sprites: { icon: 'tnt', projectile: 'tnt' },
    attack: { type: 'projectile', damage: 4, speed: 440, size: 24, radius: 8, color: '#ef4444', onHit: ['burn'] }
  }),
  define({
    id: 'luigi', name: 'Luigi', pack: 'MARIO', rarity: 'Common',
    color: '#16a34a', icon: '🟢', hp: 95, speed: 1.15, cooldown: 1.8,
    description: 'High bouncer! Fires Green Fireballs (4 damage) with extra speed.',
    attack: { type: 'projectile', damage: 4, speed: 480, size: 24, radius: 8, color: '#22c55e' }
  }),
  define({
    id: 'yoshi', name: 'Yoshi', pack: 'MARIO', rarity: 'Rare',
    color: '#84cc16', icon: '🦖', hp: 100, cooldown: 2,
    description: 'Tongue strike at close range + throws Yoshi eggs that burst into stars!',
    sprites: { icon: 'egg', projectile: 'egg' },
    attack: { type: 'projectile', damage: 6, speed: 480, size: 30, radius: 10, sprite: 'egg', explode: { radius: 45 } }
  }),
  define({
    id: 'donkey_kong', name: 'Donkey Kong', pack: 'MARIO', rarity: 'Epic',
    color: '#78350f', icon: '🦍', hp: 120, cooldown: 6,
    description: 'Gorilla Ground Slam (10 damage & 2s stun, 6s cooldown) + 50% knockback resistance!',
    knockbackResist: 0.5,
    attack: { type: 'slam', damage: 10, radius: 130, delay: 0.8, stunSeconds: 2, color: '#78350f', aiRange: 160 }
  }),
  define({
    id: 'bowser', name: 'Bowser', pack: 'MARIO', rarity: 'Legendary',
    color: '#b45309', icon: '🐢', hp: 145, cooldown: 5,
    description: 'Legendary King Koopa! 5s cooldown, Giga Fireball Breath (8 damage, fire tiles), and summons Imps below 50 HP!',
    sprites: { icon: 'asgore_giga_fireball', projectile: 'asgore_giga_fireball' },
    attack: { type: 'projectile', damage: 8, speed: 420, count: 3, spread: 0.3, size: 34, radius: 12, sprite: 'asgore_giga_fireball', onHit: ['burn'] },
    fireTiles: { everySec: [2, 5], damage: 3, seconds: 6 },
    summonAtHp: { hp: 50, id: 'imp', count: 3 }
  }),
];
