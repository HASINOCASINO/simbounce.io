// =====================================================================
//  CHARACTER DATABASE  -  this is the ONLY file you need to edit to add a
//  character or change a character's stats.
// =====================================================================
//
//  HOW TO ADD A CHARACTER
//  ----------------------
//  Copy any entry in CHARACTERS below, give it a new unique `id`, and change
//  the numbers. Everything you leave out falls back to DEFAULTS (right below).
//
//  HOW TO CHANGE STATS
//  -------------------
//  Just edit the number. A few examples:
//      hp: 150                          -> more health
//      cooldown: 1                      -> attack every 1 second
//      speed: 1.5                       -> moves 50% faster
//      attack: { damage: 9 }            -> hits harder
//
//  CHARACTER FIELDS
//  ----------------
//      id, name, pack ('BASIC' | 'MINECRAFT' | 'PVZ' | 'UNDERTALE'), rarity
//      color        ball colour            icon     emoji fallback (menus)
//      description  text shown in the roster
//      hp           default 100  (Legendary: 120)
//      cooldown     seconds between main attacks. default 2
//      speed        movement multiplier. default 1
//      size         ball size multiplier. default 1
//      knockbackResist   1 = normal, 0.5 = takes half knockback
//      elements     'all' | 'none' | ['THUNDER'] | { except: ['FIRE'] }
//                   (Legendaries default to 'none', everyone else to 'all')
//      affinity     an element the character always has ('FIRE', 'ICE' ...)
//      sprites      { weapon: 'sprite_key', projectile: 'sprite_key', icon: 'sprite_key' }
//                   (keys come from src/data/sprites.js - weapon is the item
//                    held by the ball, icon is shown in the menus / HUD)
//      attack       the main attack - see ATTACK TYPES below
//      charge       (inside attack) { time: 1, mode: 'hold' | 'auto' }
//                   hold = release after `time` to fire, auto = fires by itself
//      aiRange      (inside attack) how close an enemy must be before the CPU
//                   uses the attack (default 260)
//
//  ATTACK TYPES  (attack: { type: '...', ...params })
//  --------------------------------------------------
//   punch       { damage, range, knockback }            short melee hit
//   swing       { damage, range, arc, knockback, hitsBalls }   melee arc
//   projectile  { damage, speed, count, spread, radial, sprite, size, radius,
//                 pierce, range, lifetime, knockback, explode:{radius},
//                 cloud:{radius,seconds,damagePerTick,color}, returns, spin,
//                 onHit: ['pin' | 'burn' | 'poison' | 'chill' | 'stun' | 'sleep'] }
//   shockwave   { damage, radius, selfDamage }          instant area blast
//   dash        { damage, speed, duration, knockback }  charge into the enemy
//   mine        { damage, stunSeconds, sprite }         plants a mine
//   slam        { damage, radius, delay, offset, atTarget, scatter, count }
//   zap         { damage, chainDamage, chainRadius }    instant lightning
//   summon      { kind: 'zombie' | 'egg' | 'block', ... }
//   proximity   { damage, range }                       auto bite when close
//   crops       { damage, healAmount, enrageSeconds, enrageSpeed, enrageCooldown }
//   spin        { minDamage, maxDamage, maxHits, maxSeconds }  (Cricket Bat)
//   laser       { damage, beamWidth, color }            straight piercing energy/sonic laser
//
//   (attack modifiers)
//   timedDash   { mult: 1.5 }                           double-click timing multiplies damage
//   layEgg      { maxEggs: 6 }                          lays growing eggs alongside punch
//   fuseSec     1.0                                     fuse delay before explosion
//
//  SECONDARY ABILITY (secondary key: KeyE / Numpad1 / ShiftLeft)
//  -------------------------------------------------------------
//   secondaryAbility { type: 'laser'|'shockwave'|'sonic_boom'|'nitro',
//                      damage, cooldown, radius, aiRange, sound: 'roar' }
//
//  EXTRA (optional) CHARACTER BEHAVIOURS
//  -------------------------------------
//   parries         true -> swing/spin attacks reflect enemy projectiles back
//   busySlow        0.05 -> movement speed multiplier while charging or spinning
//   untargetable    true -> CPUs will never target this unit (e.g. baby chicks)
//   visual          'racer_car' | 'moon_aura' | 'mallet' -> custom visual rendering
//   pinSprite       'spear' -> projectile sprite attached to pinned target
//   galactaChance   0.02 -> chance on any attack to trigger Galacta Blazing starfall
//   spawn           { sprite, everySec, max, damage, hitSound } scatters bouncy balls
//   onTakeDamage    { type:'shockwave', damage, radius, cooldown }
//   lowHp           { below: 0.1, attack: { ... } }       attack swaps when HP is low
//   summonAtHp      { hp, id, count }                     summons when HP drops
//   damageTrigger   { every, cloneHp, damageMult }        clones per X damage
//   fireTiles       { everySec: [min, max], damage, seconds }
//   contactBurn     true -> sets enemies on fire when bumping into them
//   plantFood       { durationSec, cooldownOverride, damageMult, pierce,
//                     consume, summon }   (PVZ plants only)
//   elementBoost    { FIRE: { damageMult: 1.2 }, THUNDER: { pierce: true } }
//   elementSynergy  { THUNDER: { extraDamage: 8 } }
// =====================================================================

// ---------------------------------------------------------------------
//  FILE LAYOUT
//  src/data/characters/define.js      DEFAULTS + define() helper (don't edit)
//  src/data/characters/<pack>.js      the characters of each pack - edit these!
//  src/data/characters/minions.js     summoned units (not playable)
//  src/data/characters.js             this file: docs + the combined roster
// ---------------------------------------------------------------------
import { DEFAULTS, define, canEquipElement } from './characters/define.js';
import { BASIC_CHARACTERS } from './characters/basic.js';
import { MINECRAFT_CHARACTERS } from './characters/minecraft.js';
import { PVZ_CHARACTERS } from './characters/pvz.js';
import { UNDERTALE_CHARACTERS } from './characters/undertale.js';
import { DELTARUNE_CHARACTERS } from './characters/deltarune.js';
import { POKEMON_CHARACTERS } from './characters/pokemon.js';
import { MARIO_CHARACTERS } from './characters/mario.js';
import { MINIONS } from './characters/minions.js';

export { DEFAULTS, canEquipElement, MINIONS };

// ---------------------------------------------------------------------
//  PLAYABLE CHARACTERS (pack order = shop / roster order)
//  To add a new pack: create src/data/characters/<pack>.js and spread it here.
// ---------------------------------------------------------------------
export const CHARACTERS = [
  ...BASIC_CHARACTERS,
  ...MINECRAFT_CHARACTERS,
  ...PVZ_CHARACTERS,
  ...UNDERTALE_CHARACTERS,
  ...DELTARUNE_CHARACTERS,
  ...POKEMON_CHARACTERS,
  ...MARIO_CHARACTERS,
  define({
    id: 'the_entity',
    name: 'The Entity',
    pack: 'ENTITY',
    rarity: 'Legendary',
    secretOnly: true,
    visual: 'entity_boss',
    color: '#f43f5e',
    ballColor: '#a855f7',
    icon: '👁️',
    hp: 10000,
    size: 1.5,
    speed: 0.9,
    cooldown: 3.8,
    knockbackResist: 0.35,
    description: 'Secret Omnipotent Fighter (10,000 HP)! Unleashes EVERY character\'s attack in the game at once!',
    attack: {
      type: 'entity_omni',
      damage: 5,
      omniDamageScale: 0.35,
      aiRange: Infinity
    },
    spawn: { sprite: 'baseball', everySec: 5, max: 3, damage: 4 },
    fireTiles: { everySec: [2, 4], damage: 2, seconds: 5 }
  }),
  define({
    id: 'sticky',
    name: 'Sticky',
    pack: 'SECRET',
    rarity: 'Epic',
    secretOnly: true,
    sprites: { body: 'sticky' },
    visual: 'sticky',
    color: '#4338ca',
    ballColor: '#312e81',
    icon: '🥋',
    hp: 110,
    size: 1.0,
    speed: 1.15,
    cooldown: 1.1,
    knockbackResist: 0.9,
    description: 'Secret stickman brawler from Henry Fallon! Unleashes rapid combo punches and flying dropkicks!',
    attack: {
      type: 'melee_slash',
      damage: 8,
      range: 48,
      arc: Math.PI * 0.9
    },
    secondaryAbility: {
      type: 'stick_dropkick',
      damage: 14,
      cooldown: 5.5
    }
  }),
  define({
    id: 'sticky_jr',
    name: 'Sticky Jr.',
    pack: 'SECRET',
    rarity: 'Rare',
    secretOnly: true,
    sprites: { body: 'sticky_jr' },
    visual: 'sticky_jr',
    color: '#06b6d4',
    ballColor: '#0891b2',
    icon: '🥊',
    hp: 85,
    size: 0.85,
    speed: 1.3,
    cooldown: 0.85,
    knockbackResist: 1.1,
    description: 'Small, agile stick fighter! Bounces rapidly around opponents with dizzying speed!',
    attack: {
      type: 'melee_slash',
      damage: 5,
      range: 38,
      arc: Math.PI * 1.1
    },
    secondaryAbility: {
      type: 'stick_flip',
      damage: 8,
      cooldown: 4.5
    }
  })
];

export function getCharacterById(id) {
  return CHARACTERS.find(c => c.id === id) || MINIONS[id] || null;
}

export function getCharactersByPack(packId) {
  return CHARACTERS.filter(c => c.pack === packId);
}

// Helper to easily edit/tweak character stats programmatically or from developer console
export function updateCharacterStats(id, newStats) {
  const char = getCharacterById(id);
  if (!char) return null;
  Object.assign(char, newStats);
  if (newStats.hp) char.baseHp = newStats.hp;
  if (newStats.cooldown) char.cooldownSec = newStats.cooldown;
  if (newStats.attack && newStats.attack.damage) char.attackDmg = newStats.attack.damage;
  return char;
}

// Helper to easily register a new character
export function addCharacter(config) {
  const def = define(config);
  const existingIdx = CHARACTERS.findIndex(c => c.id === def.id);
  if (existingIdx >= 0) {
    CHARACTERS[existingIdx] = def;
  } else {
    CHARACTERS.push(def);
  }
  return def;
}
