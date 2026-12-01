// =====================================================================
//  POKEMON PACK - characters
//  Edit or add characters for this pack here. Field and attack-type
//  documentation lives at the top of src/data/characters.js.
// =====================================================================
import { define } from './define.js';

export const POKEMON_CHARACTERS = [
  define({
    id: 'pikachu', name: 'Pikachu', pack: 'POKEMON', rarity: 'Rare',
    color: '#facc15', icon: '⚡', hp: 90, speed: 1.25, cooldown: 4,
    description: 'Hurls a glowing Electro Ball every 4s (6 damage).',
    elements: 'none', affinity: 'THUNDER',
    attack: { type: 'projectile', damage: 6, speed: 420, size: 30, radius: 12, color: '#facc15', aiRange: Infinity },
    lowHp: { below: 0.35, attack: { type: 'dash', damage: 12, speed: 720, duration: 0.4, knockback: 360, aiRange: 280 } }
  }),
  define({
    id: 'charizard', name: 'Charizard', pack: 'POKEMON', rarity: 'Legendary',
    color: '#f97316', icon: '🔥', hp: 135, cooldown: 2.5,
    description: 'Legendary Flame Dragon! Fires 3 burning fireballs & ignites floor tiles.',
    elements: 'none', affinity: 'FIRE',
    sprites: { icon: 'asgore_fireball', projectile: 'asgore_fireball' },
    attack: { type: 'projectile', damage: 6, speed: 440, count: 3, spread: 0.3, size: 32, radius: 11, sprite: 'asgore_fireball', onHit: ['burn'] },
    fireTiles: { everySec: [2, 5], damage: 3, seconds: 6 },
    lowHp: { below: 0.3, attack: { type: 'swing', damage: 15, range: 85, arc: Math.PI * 1.8, knockback: 380 } }
  }),
  define({
    id: 'mewtwo', name: 'Mewtwo', pack: 'POKEMON', rarity: 'Legendary',
    color: '#c084fc', icon: '🔮', hp: 140, cooldown: 2.2,
    description: 'Legendary Genetic Pokémon! Fires Psystrike beams (8 damage) and erupts into a 6-orb psychic storm when low HP!',
    attack: { type: 'zap', damage: 8, chainDamage: 4, chainRadius: 200, aiRange: Infinity, color: '#c084fc', beamWidth: 7 },
    lowHp: { below: 0.25, attack: { type: 'projectile', damage: 18, speed: 560, count: 6, radial: true, size: 36, radius: 14, color: '#a855f7', knockback: 350 } }
  }),
  define({
    id: 'snorlax', name: 'Snorlax', pack: 'POKEMON', rarity: 'Legendary',
    color: '#334155', icon: '💤', hp: 160, cooldown: 4,
    description: 'Legendary Sleeping Giant! Heavy Body Slam shockwaves deal 12 damage & stun for 2 seconds. Passively regenerates HP.',
    knockbackResist: 0.5,
    attack: { type: 'slam', damage: 12, radius: 140, delay: 0.8, atTarget: true, stunSeconds: 2, color: '#475569', aiRange: Infinity },
    regen: { hpPerTick: 1 }
  }),
  define({
    id: 'rayquaza', name: 'Rayquaza', pack: 'POKEMON', rarity: 'Legendary',
    color: '#10b981', icon: '🐉', hp: 145, cooldown: 5,
    description: 'Legendary Sky High Pokémon! Fires a visible purple lightning bolt from itself that zaps the opponent (5s cooldown).',
    attack: { type: 'zap', damage: 14, chainDamage: 0, chainRadius: 0, color: '#a855f7', beamWidth: 8, aiRange: Infinity },
    lowHp: { below: 0.3, attack: { type: 'projectile', damage: 0, speed: 450, size: 36, radius: 14, color: '#a855f7', cloud: { radius: 80, seconds: 8, damagePerTick: 1, color: '#a855f7' } } }
  }),
  define({
    id: 'gyarados', name: 'Gyarados', pack: 'POKEMON', rarity: 'Legendary',
    color: '#0284c7', icon: '🌊', hp: 140, cooldown: 3,
    description: 'Legendary Atrocious Pokémon! Floods arena with water & fires 3 Dragon Rage blasts.',
    elements: 'none', affinity: 'WATER',
    attack: { type: 'projectile', damage: 8, speed: 440, count: 3, spread: 0.25, size: 30, radius: 10, sprite: 'asgore_fireball', color: '#38bdf8' }
  }),
  define({
    id: 'garchomp', name: 'Garchomp', pack: 'POKEMON', rarity: 'Legendary',
    color: '#1e3a8a', icon: '🦈', hp: 140, cooldown: 2,
    description: 'Legendary Mach Dragon! Visible Dragon Claw slashing arc (9 damage) and random fire patches.',
    attack: { type: 'swing', damage: 9, range: 75, arc: Math.PI * 1.2, knockback: 320, color: '#3b82f6' },
    fireTiles: { everySec: [2, 6], damage: 2, seconds: 5 }
  }),
  define({
    id: 'blastoise', name: 'Blastoise', pack: 'POKEMON', rarity: 'Epic',
    color: '#2563eb', icon: '🐢', hp: 110, cooldown: 3,
    description: 'Fires Hydro Cannon water blasts with 500 knockback.',
    elements: 'none', affinity: 'WATER',
    attack: { type: 'projectile', damage: 8, speed: 520, size: 34, radius: 12, color: '#38bdf8', knockback: 500 }
  }),
  define({
    id: 'venusaur', name: 'Venusaur', pack: 'POKEMON', rarity: 'Epic',
    color: '#059669', icon: '🌺', hp: 110, cooldown: 3.5,
    description: 'Charges Solar Beam then fires a laser blast.',
    attack: { type: 'projectile', damage: 12, speed: 650, size: 38, radius: 15, color: '#4ade80', charge: { time: 1.2, mode: 'auto' }, knockback: 280 }
  }),
  define({
    id: 'gengar', name: 'Gengar', pack: 'POKEMON', rarity: 'Epic',
    color: '#7e22ce', icon: '👻', hp: 95, cooldown: 3.5,
    description: 'Shoots Shadow Balls that poison and put targets to sleep (3.5s cooldown).',
    elements: 'none', affinity: 'POISON',
    sprites: { icon: 'hypno_spiral', projectile: 'hypno_spiral' },
    attack: { type: 'projectile', damage: 6, speed: 380, size: 32, radius: 11, sprite: 'hypno_spiral', spin: 8, onHit: ['poison', 'sleep'] }
  }),
  define({
    id: 'lucario', name: 'Lucario', pack: 'POKEMON', rarity: 'Epic',
    color: '#0284c7', icon: '🐺', hp: 100, cooldown: 2,
    description: 'Fires Aura Sphere projectiles (7 damage).',
    attack: { type: 'projectile', damage: 7, speed: 500, size: 28, radius: 9, color: '#38bdf8' },
    lowHp: { below: 0.4, attack: { type: 'dash', damage: 10, speed: 700, duration: 0.35, knockback: 320, aiRange: 260 } }
  }),
  define({
    id: 'greninja', name: 'Greninja', pack: 'POKEMON', rarity: 'Epic',
    color: '#1d4ed8', icon: '🐸', hp: 95, speed: 1.2, cooldown: 2,
    description: 'Throws 5 Water Shurikens in a radial burst (5 damage each, WATER affinity). Any shuriken that misses becomes a 1 HP shadow clone!',
    elements: 'none', affinity: 'WATER',
    sprites: { icon: 'shuriken', projectile: 'shuriken' },
    attack: { type: 'projectile', damage: 5, speed: 420, count: 5, radial: true, size: 26, radius: 8, sprite: 'shuriken', spin: 12, cloneOnMiss: true }
  }),
  define({
    id: 'gardevoir', name: 'Gardevoir', pack: 'POKEMON', rarity: 'Epic',
    color: '#ec4899', icon: '👁️', hp: 95, cooldown: 2.2,
    description: 'Fires Moonblast psychic beams (8 damage) that chain to nearby targets (160 range).',
    attack: { type: 'zap', damage: 8, chainDamage: 4, chainRadius: 160, aiRange: Infinity, color: '#ec4899', beamWidth: 6 }
  }),
  define({
    id: 'arcanine', name: 'Arcanine', pack: 'POKEMON', rarity: 'Rare',
    color: '#ea580c', icon: '🐕', hp: 105, speed: 1.2, cooldown: 2.5,
    description: 'Extreme Speed fire dash (9 damage). Ignites enemies on contact!',
    elements: 'none', affinity: 'FIRE',
    contactBurn: true,
    attack: { type: 'dash', damage: 9, speed: 680, duration: 0.4, knockback: 320, aiRange: 260 }
  }),
  define({
    id: 'eevee', name: 'Eevee', pack: 'POKEMON', rarity: 'Common',
    color: '#d97706', icon: '🦊', hp: 80, speed: 1.1, cooldown: 1.5,
    description: 'Throws Swift star projectiles (3 damage). Gains 2x attack rate below 50% HP!',
    attack: { type: 'projectile', damage: 3, speed: 450, count: 3, spread: 0.2, size: 20, radius: 7, color: '#fde047' },
    lowHp: { below: 0.5, attack: { type: 'projectile', damage: 5, speed: 520, count: 4, spread: 0.25, size: 22, radius: 8, color: '#fde047' } }
  }),
  define({
    id: 'jigglypuff', name: 'Jigglypuff', pack: 'POKEMON', rarity: 'Common',
    color: '#f472b6', icon: '🎤', hp: 85, cooldown: 4.5,
    description: 'Sings a lullaby that puts surrounding enemies to sleep for 15 seconds (wakes upon taking damage)!',
    attack: { type: 'projectile', damage: 3, speed: 320, count: 4, radial: true, size: 26, radius: 10, color: '#f472b6', onHit: ['sleep'] }
  }),
  define({
    id: 'magikarp', name: 'Magikarp', pack: 'POKEMON', rarity: 'Rare',
    color: '#ef4444', icon: '🐟', hp: 30, speed: 1.3, cooldown: 2,
    description: 'Splashes around (WATER affinity, Rare rarity). Grows into Gyarados at 140 HP!',
    elements: 'none', affinity: 'WATER',
    attack: { type: 'punch', damage: 1, range: 20, knockback: 50 },
    grow: { hpPerTick: 1, matureHp: 140, becomes: 'gyarados' }
  }),
];
