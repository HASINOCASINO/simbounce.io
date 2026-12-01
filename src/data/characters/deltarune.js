// =====================================================================
//  DELTARUNE PACK - characters (Chapters 1 & 2 Dark World Fighters)
//  Edit or add characters for this pack here. Field and attack-type
//  documentation lives at the top of src/data/characters.js.
// =====================================================================
import { define } from './define.js';

export const DELTARUNE_CHARACTERS = [
  define({
    id: 'lancer', name: 'Lancer', pack: 'DELTARUNE', rarity: 'Common',
    color: '#2563eb', icon: '♠️', hp: 100, speed: 1.12, cooldown: 1.8,
    description: 'Ho ho ho! Dark Jack of Spades! Fires a 3-card Spade Fan (4 dmg each) and rides his flaming Bike Dash [E] (12 dmg)!',
    attack: {
      type: 'projectile', damage: 4, speed: 470, count: 3, spread: 0.26,
      size: 24, radius: 9, color: '#60a5fa', knockback: 180
    },
    secondaryAbility: { type: 'nitro', damage: 12, cooldown: 5.5 }
  }),
  define({
    id: 'rouxls_kaard', name: 'Rouxls Kaard', pack: 'DELTARUNE', rarity: 'Common',
    color: '#4f46e5', icon: '🧩', hp: 98, speed: 1.08, cooldown: 2.0,
    description: 'Duke of Puzzles ("THOU WORMS!")! Plants explosive Rules Card mines (8 dmg + 1.5s stun) and zaps foes on wall bounce!',
    attack: { type: 'mine', damage: 8, stunSeconds: 1.5, sprite: 'landmine' },
    onWallBounce: { type: 'shockwave', damage: 3, radius: 120, cooldown: 0.6, color: '#818cf8' }
  }),
  define({
    id: 'ralsei', name: 'Ralsei', pack: 'DELTARUNE', rarity: 'Rare',
    color: '#10b981', icon: '🧣', hp: 102, speed: 1.1, cooldown: 1.9,
    description: 'Fluffy Prince of the Dark! Whips his Ragger Scarf (5 dmg, lulls enemies to Sleep for +8 wake dmg) and passively heals 1.5 HP/tick via Heal Prayer!',
    regen: { hpPerTick: 1.5 },
    attack: {
      type: 'projectile', damage: 5, speed: 460, size: 26, radius: 10,
      color: '#34d399', onHit: ['sleep'], wakeDamage: 8, knockback: 170
    },
    secondaryAbility: { type: 'shockwave', damage: 6, radius: 135, cooldown: 5.0, color: '#4ade80' }
  }),
  define({
    id: 'kris', name: 'Kris', pack: 'DELTARUNE', rarity: 'Rare',
    color: '#0284c7', icon: '🗡️', hp: 110, speed: 1.15, cooldown: 1.6,
    parries: true,
    description: 'Lightner Leader of the Fun Gang! Parries projectiles with Dark Sword (6 dmg), triggers Courage Shield Pulse [E], and unleashes X-Slash (11 dmg) below 35% HP!',
    attack: { type: 'swing', damage: 6, range: 66, arc: Math.PI * 1.15, knockback: 230, color: '#38bdf8' },
    secondaryAbility: { type: 'shockwave', damage: 7, radius: 130, stunSeconds: 0.8, cooldown: 5.0, color: '#38bdf8' },
    lowHp: {
      below: 0.35,
      attack: { type: 'swing', damage: 11, range: 78, arc: Math.PI * 1.6, knockback: 320, color: '#f43f5e' }
    }
  }),
  define({
    id: 'berdly', name: 'Berdly', pack: 'DELTARUNE', rarity: 'Rare',
    color: '#06b6d4', icon: '🐦', hp: 100, speed: 1.22, cooldown: 1.75,
    description: ' Burghley—er, Smart Boy of the Cyber World! Launches piercing Halbird Gale Waves (6 dmg, WIND affinity) and calls down A+ Tornado Blasts!',
    elements: 'none', affinity: 'WIND',
    attack: {
      type: 'projectile', damage: 6, speed: 540, count: 2, spread: 0.18,
      size: 26, radius: 9, color: '#22d3ee', pierce: true, knockback: 260
    }
  }),
  define({
    id: 'susie', name: 'Susie', pack: 'DELTARUNE', rarity: 'Epic',
    color: '#a855f7', icon: '🪓', hp: 125, speed: 1.08, cooldown: 1.9,
    knockbackResist: 0.7,
    description: 'Mean Girl Powerhouse! Cleaves foes with her heavy Mane Ax (8 dmg, massive knockback) and fires a piercing RUDE BUSTER wave [E] (12 dmg)!',
    attack: { type: 'swing', damage: 8, range: 72, arc: Math.PI * 1.25, knockback: 310, color: '#e879f9' },
    secondaryAbility: { type: 'sonic_boom', damage: 12, cooldown: 4.8 }
  }),
  define({
    id: 'noelle', name: 'Noelle', pack: 'DELTARUNE', rarity: 'Epic',
    color: '#7dd3fc', icon: '❄️', hp: 105, speed: 1.12, cooldown: 2.0,
    description: 'Frostmancer of Hometown! Casts IceShock (7 dmg, chills foes). Below 40% HP, casts SNOWGRAVE—a lethal 5-pillar piercing blizzard (10 dmg each)!',
    elements: 'none', affinity: 'ICE',
    attack: {
      type: 'projectile', damage: 7, speed: 500, count: 2, spread: 0.2,
      size: 26, radius: 10, color: '#bae6fd', onHit: ['chill'], knockback: 200
    },
    lowHp: {
      below: 0.4,
      attack: {
        type: 'projectile', damage: 10, speed: 620, count: 5, spread: 0.22,
        size: 32, radius: 12, color: '#38bdf8', pierce: true, onHit: ['chill', 'stun'], knockback: 300
      }
    }
  }),
  define({
    id: 'queen', name: 'Queen (Q5U4EX7YY2E9N)', pack: 'DELTARUNE', rarity: 'Epic',
    color: '#0891b2', icon: '🍸', hp: 122, speed: 1.06, cooldown: 2.2,
    description: '"Kris Get The Banana!" Hurls explosive Battery Acid Goblets (7 dmg + corrosive acid pool) and fires a Cyber Giga Laser [E] (11 dmg)!',
    attack: {
      type: 'projectile', damage: 7, speed: 460, size: 28, radius: 10, color: '#a3e635',
      explode: { radius: 48 },
      cloud: { radius: 58, seconds: 3.5, damagePerTick: 2, color: '#84cc16' }
    },
    secondaryAbility: { type: 'laser', damage: 11, beamWidth: 14, color: '#a3e635', cooldown: 5.5 }
  }),
  define({
    id: 'jevil', name: 'Jevil', pack: 'DELTARUNE', rarity: 'Legendary',
    color: '#7e22ce', icon: '🃏', hp: 135, speed: 1.28, cooldown: 2.1,
    dodgeChance: 0.18,
    description: 'CHAOS, CHAOS! I CAN DO ANYTHING! Unleashes a 6-way radial ring of spinning Devilsknife Scythes (7 dmg, piercing), dodges 18% of hits, and bursts on taking damage!',
    attack: {
      type: 'projectile', damage: 7, speed: 480, count: 6, radial: true,
      size: 28, radius: 10, color: '#c084fc', spin: 14, pierce: true, knockback: 230
    },
    onTakeDamage: { type: 'shockwave', damage: 5, radius: 130, cooldown: 1.2, color: '#a855f7' },
    lowHp: {
      below: 0.35,
      attack: {
        type: 'projectile', damage: 10, speed: 560, count: 8, radial: true,
        size: 32, radius: 12, color: '#fde047', spin: 18, pierce: true, knockback: 280
      }
    }
  }),
  define({
    id: 'spamton_neo', name: 'Spamton NEO', pack: 'DELTARUNE', rarity: 'Legendary',
    color: '#eab308', icon: '🕶️', hp: 145, speed: 1.15, cooldown: 2.2,
    knockbackResist: 0.6,
    description: 'NOW\'S YOUR CHANCE TO BE A [[BIG SHOT]]! Fires a 3-way explosive Pipis barrage (8 dmg each) and a massive [[BIG SHOT]] Hyper-Beam [E] (15 dmg)!',
    attack: {
      type: 'projectile', damage: 8, speed: 520, count: 3, spread: 0.25,
      size: 28, radius: 11, color: '#38bdf8', explode: { radius: 52 }, knockback: 250
    },
    secondaryAbility: { type: 'laser', damage: 15, beamWidth: 20, color: '#f472b6', cooldown: 5.2 },
    lowHp: {
      below: 0.3,
      attack: {
        type: 'projectile', damage: 11, speed: 580, count: 5, spread: 0.22,
        size: 32, radius: 12, color: '#fde047', explode: { radius: 60 }, knockback: 310
      }
    }
  })
];
