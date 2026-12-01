// Shared helpers for character definitions (defaults + define()).

export const DEFAULTS = {
  hp: 100,
  legendaryHp: 120,
  cooldown: 2,          // "All unspecified characters have a 2 sec cooldown for now"
  speed: 1,
  size: 1,
  knockbackResist: 1
};

export const UP_RIGHT = -Math.PI / 4;

// ---------------------------------------------------------------------
//  Normalises a raw entry (fills defaults and adds a few derived fields
//  that the menus use).  You never need to touch this.
// ---------------------------------------------------------------------
export function define(raw) {
  const legendary = raw.rarity === 'Legendary';
  const def = {
    hp: legendary ? DEFAULTS.legendaryHp : DEFAULTS.hp,
    cooldown: DEFAULTS.cooldown,
    speed: DEFAULTS.speed,
    size: DEFAULTS.size,
    knockbackResist: DEFAULTS.knockbackResist,
    elements: legendary ? 'none' : 'all',
    affinity: null,
    attack: null,
    ...raw
  };

  def.sprites = { ...(raw.sprites || {}) };
  def.sprites.icon = def.sprites.icon || def.sprites.weapon || def.sprites.projectile ||
    (def.attack && def.attack.sprite) || null;
  def.ballColor = def.ballColor || def.color;

  // Derived fields used by the menus
  def.baseHp = def.hp;
  def.canEquipElements = def.elements !== 'none';
  def.attackDmg = (def.attack && def.attack.damage) || 0;
  def.cooldownSec = def.cooldown;
  return def;
}

// Can `elementId` be equipped on this character?
export function canEquipElement(char, elementId) {
  const e = char.elements;
  if (e === 'none') return false;
  if (e === 'all') return true;
  if (Array.isArray(e)) return e.includes(elementId);
  if (e && Array.isArray(e.except)) return !e.except.includes(elementId);
  return false;
}
