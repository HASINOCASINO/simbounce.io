// =====================================================================
//  GAME ENGINE
//  All character numbers (hp, damage, cooldowns, speeds...) live in
//  src/data/characters.js - this file only contains the *behaviour* of
//  each attack type, so you should rarely need to edit it to tweak stats.
// =====================================================================

import { PhysicsEngine } from './Physics.js';
import { ELEMENTS, getEffectiveElement } from '../data/elements.js';
import { CHARACTERS, getCharacterById } from '../data/characters.js';
import { AudioService } from '../services/Audio.js';
import { StorageService } from '../services/Storage.js';
import { getMatchupEasterEgg } from '../data/matchupEasterEggs.js';

const BASE_RADIUS = 22;
const BASE_SPEED = 80;
const MAX_MINIONS = 24;
const TICK_SEC = 1 / 3; // the game ticks 3 times per second

const P2_ACTION_KEYS = ['ShiftRight', 'Enter', 'Numpad0'];
const P1_SECONDARY_KEYS = ['KeyE', 'KeyF', 'ShiftLeft'];
const P2_SECONDARY_KEYS = ['Numpad1', 'KeyM', 'ControlRight'];
const BLOCKED_KEYS = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyF', 'ShiftLeft'];

const rand = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const distToSegment = (px, py, x1, y1, x2, y2) => {
  const dx = x2 - x1, dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
};
const uid = () => Math.random().toString(36).substring(2, 9);
const has = (e, id) => e.elements.includes(id);
const elemFor = (e, id) => {
  const lvl = (e && e.isPlayer1) ? StorageService.getElementLevel(id) : 1;
  return getEffectiveElement(id, lvl) || ELEMENTS[id];
};

export const BOSS_RUSH_LINEUP = [
  { id: 'ghast', hp: 220, rewardCoins: 300, worldId: 'MINECRAFT', title: 'BOSS RUSH 1/7: GHAST' },
  { id: 'warden', hp: 280, rewardCoins: 450, worldId: 'MINECRAFT', title: 'BOSS RUSH 2/7: WARDEN' },
  { id: 'asgore', hp: 320, rewardCoins: 600, worldId: 'UNDERTALE', title: 'BOSS RUSH 3/7: ASGORE' },
  { id: 'bowser', hp: 360, rewardCoins: 750, worldId: 'MARIO', title: 'BOSS RUSH 4/7: BOWSER' },
  { id: 'spamton_neo', hp: 390, rewardCoins: 850, worldId: 'DELTARUNE', title: 'BOSS RUSH 5/7: SPAMTON NEO' },
  { id: 'rayquaza', hp: 430, rewardCoins: 950, worldId: 'POKEMON', title: 'BOSS RUSH 6/7: RAYQUAZA' },
  { id: 'the_entity', hp: 10000, rewardCoins: 15000, worldId: 'ENTITY', title: 'FINAL BOSS 7/7: THE ENTITY', isEntityRaid: true }
];

export const WORLD_NEUTRAL_NPCS = {
  MINECRAFT: {
    id: 'neutral_golem',
    name: 'Iron Golem',
    icon: '🛡️',
    color: '#cbd5e1',
    ballColor: '#94a3b8',
    hp: 165,
    size: 1.25,
    speed: 0.78,
    cooldown: 2.0,
    giftText: '🌹 POPPY GIFT +4 HP!',
    aggroBark: '❗ IRON GOLEM PROVOKED! 😡',
    attack: { type: 'shockwave', damage: 14, radius: 95, selfDamage: 0, aiRange: 110 }
  },
  UNDERTALE: {
    id: 'neutral_dog',
    name: 'Annoying Dog',
    icon: '🐶',
    color: '#f8fafc',
    ballColor: '#e2e8f0',
    hp: 115,
    size: 0.95,
    speed: 1.15,
    cooldown: 1.6,
    giftText: '🦴 DOG RESIDUE +4 HP!',
    aggroBark: '❗ ANNOYING DOG BARKS ANGRILY! 😡',
    attack: { type: 'projectile', damage: 9, speed: 430, count: 3, spread: 0.35, radius: 9, color: '#38bdf8', aiRange: 300 }
  },
  MARIO: {
    id: 'neutral_shyguy',
    name: 'Shy Guy',
    icon: '🎭',
    color: '#fb7185',
    ballColor: '#f43f5e',
    hp: 120,
    size: 0.95,
    speed: 1.05,
    cooldown: 1.8,
    giftText: '🍄 SUPER MUSHROOM +4 HP!',
    aggroBark: '❗ SHY GUY LOST HIS TEMPER! 😡',
    attack: { type: 'dash', damage: 11, speed: 480, duration: 0.32, knockback: 260, aiRange: 250 }
  },
  DELTARUNE: {
    id: 'neutral_starwalker',
    name: 'Starwalker',
    icon: '⭐',
    color: '#fde047',
    ballColor: '#eab308',
    hp: 130,
    size: 1.05,
    speed: 0.95,
    cooldown: 1.8,
    giftText: '⭐ ORIGINAL STARLIGHT +4 HP!',
    aggroBark: '❗ THIS FIGHTER IS PISSING ME OFF! 😡',
    attack: { type: 'projectile', damage: 10, speed: 460, count: 5, radial: true, radius: 9, color: '#fde047', aiRange: 280 }
  },
  POKEMON: {
    id: 'neutral_snorlax',
    name: 'Wild Snorlax',
    icon: '😴',
    color: '#38bdf8',
    ballColor: '#0284c7',
    hp: 185,
    size: 1.32,
    speed: 0.68,
    cooldown: 2.2,
    giftText: '🍎 LEFTOVERS SNACK +5 HP!',
    aggroBark: '❗ SNORLAX WOKE UP FURIOUS! 😡',
    attack: { type: 'shockwave', damage: 15, radius: 105, selfDamage: 0, aiRange: 115 }
  },
  PVZ: {
    id: 'neutral_dave',
    name: 'Crazy Gnome',
    icon: '🧙',
    color: '#a3e635',
    ballColor: '#65a30d',
    hp: 120,
    size: 1.0,
    speed: 0.96,
    cooldown: 1.7,
    giftText: '🌮 MAGIC TACO +4 HP!',
    aggroBark: '❗ WABBY WABBO! GNOME ENRAGED! 😡',
    attack: { type: 'projectile', damage: 8, speed: 420, count: 3, spread: 0.32, radius: 9, color: '#fde047', aiRange: 290 }
  },
  BASIC: {
    id: 'neutral_ref',
    name: 'Referee Bot',
    icon: '🤖',
    color: '#38bdf8',
    ballColor: '#475569',
    hp: 125,
    size: 1.0,
    speed: 0.92,
    cooldown: 1.8,
    giftText: '⚡ FAIR PLAY +4 HP!',
    aggroBark: '❗ FOUL DETECTED! PENALTY MODE! 😡',
    attack: { type: 'zap', damage: 10, chainDamage: 5, chainRadius: 120, aiRange: 240 }
  }
};

export class GameEngine {
  constructor(renderer, onGameOver) {
    this.renderer = renderer;
    this.onGameOver = onGameOver;

    this.isRunning = false;
    this.isPaused = false;
    this.mode = 'CPU'; // 'CPU', 'P2', 'COOP', 'SANDBOX', 'BOSS_RUSH', 'ENDLESS', 'TOURNAMENT'

    this.bounds = { minX: 40, minY: 40, maxX: 760, maxY: 560 };

    this.players = [];
    this.minions = [];
    this.projectiles = [];
    this.objects = [];   // balls, mines, crops, eggs, blocks
    this.fireTiles = [];
    this.clouds = [];
    this.slams = [];
    this.rings = [];     // visual shockwave rings
    this.beams = [];     // visual lightning beams
    this.hazards = [];   // arena bumpers, lava vents, ice zones, world-only hazards
    this.powerups = [];  // arena supply crates (medkit, overdrive, aegis, chrono)
    this.powerupSpawnTimer = 6.5;
    this.neutralSpawnTimer = 4.5;
    this.neutralSpawned = false;
    this.sandboxDummyFight = false;
    this.mutators = { crates: true, turbo: false, pinball: false, lava_floor: false };
    this.waterLevel = 0;
    this.waterTeam = null; // the team that filled the arena (the OTHER team drowns)

    this.time = 0;
    this.keys = {};
    this.mouse = { x: 0, y: 0, active: false };
    this.touchMove = { x: 0, y: 0, active: false };
    this.touchActionDown = false;
    this.tickTimer = 0;
    this.worldId = 'BASIC';
    this.introTimer = 0;
    this.koTimer = 0;
    this.pendingWinner = null;
    this.hitstopTimer = 0;
    this.heartbeatTimer = 0;
    this.entityDamageDealt = 0;
    this.isEntityMatch = false;
    this.awaitingRelay = false;
    this.onPlayerFallenInRaid = null;
    this.onWaveUpdate = null;
    this.entityDeathCutscene = null;
    this.activeMatchupEasterEgg = null;
    this.easterEggBannerTimer = 0;
    this.lastEasterEggBark = 0;
    this._lastMatchupClash = 0;
    this.audio = AudioService;

    this.bossRushQueue = null;
    this.bossRushIndex = 0;
    this.bossRushStage = 0;
    this.bossesDefeated = 0;
    this.bossRushCoinsEarned = 0;
    this.endlessWave = 0;
    this.endlessWavesCleared = 0;
    this.endlessCoinsEarned = 0;

    this.bindInputs();
  }

  // -------------------------------------------------------------------
  //  Touch Controls API
  // -------------------------------------------------------------------
  setTouchMove(dx, dy, active = true) {
    this.touchMove = { x: dx, y: dy, active };
    if (active) this.mouse.active = false;
  }

  setTouchAction(down) {
    this.touchActionDown = !!down;
    const p1 = this.players.find(p => p.isPlayer1 && !p.isCpu && p.isAlive);
    if (!p1) return;
    if (down) {
      this.pressAction(p1);
    } else {
      this.releaseAction(p1);
    }
  }

  triggerTouchSecondary() {
    const p1 = this.players.find(p => p.isPlayer1 && !p.isCpu && p.isAlive);
    if (p1) this.pressSecondaryAction(p1);
  }

  triggerTouchUltimate() {
    const p1 = this.players.find(p => p.isPlayer1 && !p.isCpu && p.isAlive);
    if (p1) this.triggerUltimate(p1);
  }

  // -------------------------------------------------------------------
  //  Input
  // -------------------------------------------------------------------
  bindInputs() {
    const isTyping = (e) => {
      const t = e.target;
      return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    };

    this.keyDownHandler = (e) => {
      if (isTyping(e)) return;
      if (this.isRunning && (BLOCKED_KEYS.includes(e.code) || e.code === 'KeyQ')) e.preventDefault(); // no page scrolling

      this.keys[e.code] = true;
      const kb = StorageService.getKeybinds();
      const p1 = this.players.find(p => p.isPlayer1 && !p.isCpu && !p.isCoopP2);
      const p2 = this.humanP2();

      if (e.code === kb.p1.action || e.code === 'Space') {
        if (p1) this.pressAction(p1);
      }
      if (e.code === kb.p1.secondary || P1_SECONDARY_KEYS.includes(e.code)) {
        if (p1) this.pressSecondaryAction(p1);
      }
      if (e.code === 'KeyQ') {
        if (p1) this.triggerUltimate(p1);
      }
      if (e.code === kb.p2.action || P2_ACTION_KEYS.includes(e.code)) {
        if (p2) this.pressAction(p2);
      }
      if (e.code === kb.p2.secondary || P2_SECONDARY_KEYS.includes(e.code)) {
        if (p2) this.pressSecondaryAction(p2);
      }
      if (e.code === 'Slash' || e.code === 'Numpad2') {
        if (p2) this.triggerUltimate(p2);
      }
    };

    this.keyUpHandler = (e) => {
      if (isTyping(e)) return;
      if (this.isRunning && BLOCKED_KEYS.includes(e.code)) e.preventDefault();

      this.keys[e.code] = false;
      const kb = StorageService.getKeybinds();
      const p1 = this.players.find(p => p.isPlayer1 && !p.isCpu && !p.isCoopP2);
      const p2 = this.humanP2();
      if (e.code === kb.p1.action || e.code === 'Space') {
        if (p1) this.releaseAction(p1);
      }
      if (e.code === kb.p2.action || P2_ACTION_KEYS.includes(e.code)) {
        if (p2) this.releaseAction(p2);
      }
    };

    window.addEventListener('keydown', this.keyDownHandler);
    window.addEventListener('keyup', this.keyUpHandler);

    // Mouse aim (solo play): P1 points toward the cursor
    this.mouseMoveHandler = (e) => {
      if (this.touchMove && this.touchMove.active) return;
      const c = this.renderer.canvas;
      const r = c.getBoundingClientRect();
      if (!r.width || !r.height) return;
      this.mouse.x = (e.clientX - r.left) * (c.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (c.height / r.height);
      this.mouse.active = true;
    };
    window.addEventListener('mousemove', this.mouseMoveHandler);
  }

  destroy() {
    this.stop();
    window.removeEventListener('keydown', this.keyDownHandler);
    window.removeEventListener('keyup', this.keyUpHandler);
    window.removeEventListener('mousemove', this.mouseMoveHandler);
  }

  humanP2() {
    return this.players.find(p => (!p.isPlayer1 || p.isCoopP2) && !p.isCpu) || null;
  }

  // -------------------------------------------------------------------
  //  Arena Hazards (World-Specific Pinball Layouts + World-Only Hazards)
  // -------------------------------------------------------------------
  initArenaHazards(worldId) {
    this.hazards = [];
    this.neutralSpawnTimer = 4.5;
    this.neutralSpawned = false;

    if (worldId === 'BASIC') {
      // BASIC: Vertical Twin Pinball Bumpers + Cyber Tesla Coil Pylons (World-Only)
      this.hazards.push(
        { type: 'bumper', x: 400, y: 155, r: 22, flash: 0, color: '#00f0ff' },
        { type: 'bumper', x: 400, y: 445, r: 22, flash: 0, color: '#f43f5e' },
        { type: 'tesla_pylon', x: 255, y: 300, partnerX: 545, partnerY: 300, r: 18, timer: 3.8, charge: 0 },
        { type: 'tesla_node', x: 545, y: 300, r: 18 }
      );
    } else if (worldId === 'MINECRAFT') {
      // MINECRAFT: Pinball bumpers removed! Replaced by Redstone TNT Dispensers & Slippery Packed Ice Patch (World-Only)
      this.hazards.push(
        { type: 'ice_zone', x: 400, y: 300, r: 68 },
        { type: 'redstone_tnt', x: 265, y: 185, r: 24, timer: 3.2 },
        { type: 'redstone_tnt', x: 535, y: 415, r: 24, timer: 5.5 }
      );
    } else if (worldId === 'PVZ') {
      // PVZ: 4 Outer Lawn-Lane Pinball Bumpers + 2 Sunlit Healing/Tangling Bloom Patches (World-Only)
      this.hazards.push(
        { type: 'bumper', x: 215, y: 145, r: 20, flash: 0, color: '#84cc16' },
        { type: 'bumper', x: 585, y: 145, r: 20, flash: 0, color: '#84cc16' },
        { type: 'bumper', x: 215, y: 455, r: 20, flash: 0, color: '#84cc16' },
        { type: 'bumper', x: 585, y: 455, r: 20, flash: 0, color: '#84cc16' },
        { type: 'sun_bloom', x: 325, y: 300, r: 44, timer: 2.8, active: false, pulse: 0 },
        { type: 'sun_bloom', x: 475, y: 300, r: 44, timer: 4.8, active: false, pulse: 0 }
      );
    } else if (worldId === 'UNDERTALE') {
      // UNDERTALE: Pinball bumpers removed! Replaced by Judgment Hall Cyan/Orange Soul Lasers + Underworld Magma Vent (World-Only)
      this.hazards.push(
        { type: 'soul_laser', x: 400, y: 300, timer: 3.0, state: 'idle', warnTimer: 0, fireTimer: 0, laserColor: 'CYAN', yPos: 240 },
        { type: 'lava', x: 400, y: 300, r: 34, timer: 2.4, active: false, pulse: 0 }
      );
    } else if (worldId === 'POKEMON') {
      // POKEMON: 3 Asymmetric Wing Pinball Bumpers + Alternating Ice/Whirlpool Stadium Core (World-Only)
      this.hazards.push(
        { type: 'bumper', x: 235, y: 300, r: 21, flash: 0, color: '#ef4444' },
        { type: 'bumper', x: 555, y: 175, r: 21, flash: 0, color: '#38bdf8' },
        { type: 'bumper', x: 555, y: 425, r: 21, flash: 0, color: '#38bdf8' },
        { type: 'stadium_vortex', x: 400, y: 300, r: 80, timer: 5.0, mode: 'ice', spin: 0 }
      );
    } else if (worldId === 'MARIO') {
      // MARIO: 2 Diagonal Musical Note-Block Bumpers + Magma Vents + Falling Thwomp Trap (World-Only)
      this.hazards.push(
        { type: 'bumper', x: 265, y: 165, r: 23, flash: 0, color: '#fde047', noteBlock: true },
        { type: 'bumper', x: 535, y: 435, r: 23, flash: 0, color: '#fde047', noteBlock: true },
        { type: 'lava', x: 525, y: 175, r: 32, timer: 1.8, active: false, pulse: 0 },
        { type: 'lava', x: 275, y: 425, r: 32, timer: 3.6, active: false, pulse: 0 },
        { type: 'thwomp_trap', x: 400, y: 300, r: 42, timer: 3.5, state: 'idle', shadowT: 0 }
      );
    } else if (worldId === 'DELTARUNE') {
      // DELTARUNE: 3 Cyber-Triangle Bumpers + Dark Fountain Pipis Spawner (World-Only)
      this.hazards.push(
        { type: 'bumper', x: 400, y: 265, r: 21, flash: 0, color: '#ec4899' },
        { type: 'bumper', x: 275, y: 155, r: 20, flash: 0, color: '#38bdf8' },
        { type: 'bumper', x: 525, y: 155, r: 20, flash: 0, color: '#38bdf8' },
        { type: 'dark_fountain', x: 400, y: 445, r: 36, timer: 3.4, pulse: 0 }
      );
    } else if (worldId === 'ENTITY') {
      // ENTITY: 4 Wide Corner Void Bumpers + Central Singularity Gravity Well + Magma Rifts
      this.hazards.push(
        { type: 'bumper', x: 220, y: 145, r: 22, flash: 0, color: '#a855f7' },
        { type: 'bumper', x: 580, y: 145, r: 22, flash: 0, color: '#f43f5e' },
        { type: 'bumper', x: 220, y: 455, r: 22, flash: 0, color: '#f43f5e' },
        { type: 'bumper', x: 580, y: 455, r: 22, flash: 0, color: '#a855f7' },
        { type: 'singularity_well', x: 400, y: 300, r: 85, timer: 4.2, spin: 0 },
        { type: 'lava', x: 400, y: 165, r: 30, timer: 2.0, active: false, pulse: 0 },
        { type: 'lava', x: 400, y: 435, r: 30, timer: 4.0, active: false, pulse: 0 }
      );
    }

    if (this.mutators && this.mutators.pinball) {
      this.hazards.push(
        { type: 'bumper', x: 310, y: 220, r: 20, flash: 0, color: '#00f0ff' },
        { type: 'bumper', x: 490, y: 220, r: 20, flash: 0, color: '#00f0ff' },
        { type: 'bumper', x: 310, y: 380, r: 20, flash: 0, color: '#f43f5e' },
        { type: 'bumper', x: 490, y: 380, r: 20, flash: 0, color: '#f43f5e' }
      );
    }

    if (this.mutators && this.mutators.lava_floor) {
      this.hazards.push(
        { type: 'lava', x: 235, y: 300, r: 34, timer: 1.2, active: false, pulse: 0 },
        { type: 'lava', x: 565, y: 300, r: 34, timer: 2.6, active: false, pulse: 0 }
      );
    }
  }

  spawnPowerup() {
    if (!this.mutators || this.mutators.crates === false) return;
    if (this.powerups.length >= 2) return;
    const types = [
      { kind: 'medkit', icon: '💚', color: '#22c55e', label: 'MEDKIT ORB' },
      { kind: 'overdrive', icon: '🔥', color: '#f97316', label: 'OVERDRIVE CORE' },
      { kind: 'aegis', icon: '🛡️', color: '#38bdf8', label: 'AEGIS SHIELD' },
      { kind: 'chrono', icon: '💣', color: '#a855f7', label: 'CHRONO BOMB' },
      { kind: 'overleveler', sprite: 'overleveler', icon: '🔺', color: '#ef4444', label: 'OVERLEVELER' }
    ];
    const pick = types[Math.floor(Math.random() * types.length)];
    const x = rand(this.bounds.minX + 65, this.bounds.maxX - 65);
    const y = rand(this.bounds.minY + 65, this.bounds.maxY - 65);
    this.powerups.push({
      ...pick,
      x,
      y,
      r: 18,
      life: 14,
      bob: Math.random() * Math.PI * 2
    });
    this.rings.push({ x, y, r: 6, max: 40, life: 0.3, maxLife: 0.3, color: pick.color });
  }

  updatePowerups(dt) {
    if (!this.mutators || this.mutators.crates === false) return;
    this.powerupSpawnTimer -= dt;
    if (this.powerupSpawnTimer <= 0) {
      this.spawnPowerup();
      this.powerupSpawnTimer = rand(8.0, 11.5);
    }

    const collectors = this.players.filter(p => p.isAlive && !p.isCpu);
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i];
      pu.life -= dt;
      pu.bob += dt * 4;
      if (pu.life <= 0) {
        this.powerups.splice(i, 1);
        continue;
      }

      let pickedBy = null;
      for (const p of collectors) {
        if (Math.hypot(p.x - pu.x, p.y - pu.y) < p.radius + pu.r) {
          pickedBy = p;
          break;
        }
      }

      if (pickedBy) {
        StorageService.recordCombatStats({ powerups: 1 });
        this.rings.push({ x: pu.x, y: pu.y, r: 8, max: 58, life: 0.32, maxLife: 0.32, color: pu.color });
        AudioService.playPowerup();

        if (pu.kind === 'medkit') {
          const heal = Math.max(1, Math.round(pickedBy.maxHp * 0.15));
          pickedBy.hp = Math.min(pickedBy.maxHp, pickedBy.hp + heal);
          this.renderer.addFloatingText(`+${heal} HP (MEDKIT 15%) 💚`, pickedBy.x, pickedBy.y - 34, '#4ade80');
        } else if (pu.kind === 'overdrive') {
          pickedBy.overdriveTimer = 5.0;
          this.renderer.addFloatingText('OVERDRIVE! (+35% DMG / +10% TAKEN) 🔥', pickedBy.x, pickedBy.y - 34, '#f97316');
        } else if (pu.kind === 'aegis') {
          pickedBy.shieldHp = Math.min(30, (pickedBy.shieldHp || 0) + 10);
          this.renderer.addFloatingText('+10 AEGIS SHIELD! 🛡️', pickedBy.x, pickedBy.y - 34, '#38bdf8');
        } else if (pu.kind === 'chrono') {
          this.renderer.addFloatingText('CHRONO FREEZE! (2s) ❄️💣', pickedBy.x, pickedBy.y - 34, '#c084fc');
          AudioService.playFreeze();
          this.renderer.shake(8, 0.22);
          this.enemiesOf(pickedBy).forEach(en => {
            en.isFrozen = true;
            en.freezeTimerSec = Math.max(en.freezeTimerSec || 0, 2.0);
            en.freezeMult = 1.25;
            this.interrupt(en);
          });
        } else if (pu.kind === 'overleveler') {
          pickedBy.overlevelTimer = 8.0;
          pickedBy.isAwakened = true;
          this.renderer.addFloatingText('🔺 OVERLEVELED! (8s AWAKENING) 🔺', pickedBy.x, pickedBy.y - 34, '#ef4444');
          this.renderer.shake(7, 0.22);
          AudioService.playVictory();
        }

        this.powerups.splice(i, 1);
      }

    }
  }

  spawnWorldNeutral() {
    if (this.neutralSpawned || this.isEntityMatch) return;
    const npcDef = WORLD_NEUTRAL_NPCS[this.worldId];
    if (!npcDef) return;
    this.neutralSpawned = true;

    const sx = 400 + rand(-45, 45);
    const sy = 105;
    const npc = this.createEntity({
      ...npcDef,
      elements: 'none',
      knockbackResist: 0.75
    }, {
      isPlayer1: false,
      isCpu: true,
      x: sx,
      y: sy,
      hp: npcDef.hp,
      noElements: true
    });
    npc.isNeutral = true;
    npc.neutralState = 'peaceful'; // 'peaceful' until attacked by P1 or P2/CPU!
    npc.carriesTeam = false;
    npc.wanderTimer = 0.5;
    npc.wanderDir = { x: rand(-1, 1), y: 1 };
    npc.giftTimer = 5.5;
    this.minions.push(npc);

    this.rings.push({ x: sx, y: sy, r: 12, max: 85, life: 0.45, maxLife: 0.45, color: '#4ade80' });
    this.renderer.addFloatingText(`${npcDef.icon} ${npcDef.name.toUpperCase()} ENTERED (PEACEFUL)!`, sx, sy + 28, '#4ade80');
  }

  updateHazards(dt) {
    // Spawn World's Neutral Character during the fight (peaceful unless attacked)
    if (!this.neutralSpawned && !this.isEntityMatch) {
      this.neutralSpawnTimer -= dt;
      if (this.neutralSpawnTimer <= 0) {
        this.spawnWorldNeutral();
      }
    }

    if (!this.hazards || !this.hazards.length) return;
    const ents = this.allEntities().filter(e => e.isAlive);

    this.hazards.forEach(h => {
      if (h.type === 'bumper') {
        if (h.flash > 0) h.flash = Math.max(0, h.flash - dt);
        ents.forEach(e => {
          const dx = e.x - h.x;
          const dy = e.y - h.y;
          const d = Math.hypot(dx, dy);
          const minDist = e.radius + h.r;
          if (d < minDist && d > 0.001) {
            const nx = dx / d;
            const ny = dy / d;
            e.x = h.x + nx * (minDist + 2);
            e.y = h.y + ny * (minDist + 2);
            const bounceForce = h.noteBlock ? 430 : 380;
            e.vx = nx * bounceForce;
            e.vy = ny * bounceForce;
            e.knockT = 0.26;
            h.flash = 0.25;
            this.rings.push({ x: h.x, y: h.y, r: h.r, max: h.r + (h.noteBlock ? 48 : 38), life: 0.22, maxLife: 0.22, color: h.color || '#00f0ff' });
            if (h.noteBlock) {
              this.renderer.addFloatingText('♪ BOING! ♪', h.x, h.y - 26, '#fde047');
            }
            AudioService.playBumper();
            if (e.def.onWallBounce) this.runTrigger(e, e.def.onWallBounce);
          }
        });
      } else if (h.type === 'lava') {
        h.pulse = (h.pulse || 0) + dt * 4;
        h.timer -= dt;
        if (h.timer <= 0) {
          h.active = !h.active;
          h.timer = h.active ? 2.2 : 2.8;
          if (h.active) {
            this.rings.push({ x: h.x, y: h.y, r: 10, max: h.r + 18, life: 0.3, maxLife: 0.3, color: '#ff4400' });
          }
        }
        if (h.active) {
          ents.forEach(e => {
            if ((e.lavaCd || 0) > 0) e.lavaCd -= dt;
            if ((e.lavaCd || 0) <= 0 && Math.hypot(e.x - h.x, e.y - h.y) < h.r + e.radius * 0.5) {
              this.addDot(e, 'FIRE', ELEMENTS.FIRE);
              this.damage(e, 2, null, { color: '#ff4400' });
              e.lavaCd = 0.85;
            }
          });
        }
      } else if (h.type === 'ice_zone') {
        ents.forEach(e => {
          if (Math.hypot(e.x - h.x, e.y - h.y) < h.r) {
            e.vx *= 1.032;
            e.vy *= 1.032;
          }
        });
      } else if (h.type === 'tesla_pylon') {
        // BASIC World-Only: Cyber Tesla Arc between pylons
        h.timer -= dt;
        h.charge = h.timer < 1.0 ? (1.0 - h.timer) : 0;
        if (h.timer <= 0) {
          h.timer = 4.5;
          h.charge = 0;
          this.beams.push({ x1: h.x, y1: h.y, x2: h.partnerX, y2: h.partnerY, life: 0.32, color: '#00f0ff', width: 6 });
          this.rings.push({ x: h.x, y: h.y, r: 10, max: 55, life: 0.25, maxLife: 0.25, color: '#00f0ff' });
          this.rings.push({ x: h.partnerX, y: h.partnerY, r: 10, max: 55, life: 0.25, maxLife: 0.25, color: '#00f0ff' });
          AudioService.playStun();
          ents.forEach(e => {
            if (e.isNeutral && e.neutralState === 'peaceful') return;
            const dLine = distToSegment(e.x, e.y, h.x, h.y, h.partnerX, h.partnerY);
            if (dLine < e.radius + 14) {
              this.damage(e, 6, null, { color: '#00f0ff' });
              this.stun(e, 2, 0);
              this.renderer.addFloatingText('⚡ TESLA ZAP! ⚡', e.x, e.y - 30, '#00f0ff');
            }
          });
        }
      } else if (h.type === 'redstone_tnt') {
        // MINECRAFT World-Only: Redstone Dispenser drops lit TNT blocks
        if (!h.tntFuse) {
          h.timer -= dt;
          if (h.timer <= 0) {
            h.tntFuse = 2.0;
            h.tntX = h.x + rand(-25, 25);
            h.tntY = h.y + rand(-25, 25);
            this.renderer.addFloatingText('🧨 TNT LIT!', h.tntX, h.tntY - 22, '#ef4444');
          }
        } else {
          h.tntFuse -= dt;
          if (h.tntFuse <= 0) {
            h.tntFuse = 0;
            h.timer = 5.2;
            const tx = h.tntX, ty = h.tntY;
            this.rings.push({ x: tx, y: ty, r: 10, max: 95, life: 0.35, maxLife: 0.35, color: '#ef4444' });
            this.renderer.shake(9, 0.22);
            AudioService.playExplosion();
            ents.forEach(e => {
              if (e.isNeutral && e.neutralState === 'peaceful') return;
              if (Math.hypot(e.x - tx, e.y - ty) < 90 + e.radius) {
                this.damage(e, 9, null, { color: '#ef4444', fromX: tx, fromY: ty });
                PhysicsEngine.applyKnockback(e, tx, ty, 280);
              }
            });
          }
        }
      } else if (h.type === 'sun_bloom') {
        // PVZ World-Only: Solar Bloom Patch heals inside & slows/entangles outside
        h.pulse = (h.pulse || 0) + dt * 3;
        h.timer -= dt;
        h.active = h.timer < 1.2 || h.timer > 3.5;
        if (h.timer <= 0) {
          h.timer = 4.6;
          this.rings.push({ x: h.x, y: h.y, r: 10, max: h.r + 25, life: 0.35, maxLife: 0.35, color: '#fde047' });
          ents.forEach(e => {
            if (e.isNeutral) return;
            const d = Math.hypot(e.x - h.x, e.y - h.y);
            if (d <= h.r + e.radius * 0.4) {
              e.hp = Math.min(e.maxHp, e.hp + 4);
              this.renderer.addFloatingText('🌻 SUN BLOOM +4 HP!', e.x, e.y - 30, '#fde047');
            }
          });
        }
      } else if (h.type === 'soul_laser') {
        // UNDERTALE World-Only: Cyan (Hold Still!) / Orange (Keep Moving!) Soul Laser
        if (h.state === 'idle') {
          h.timer -= dt;
          if (h.timer <= 0) {
            h.state = 'warn';
            h.warnTimer = 1.15;
            h.laserColor = Math.random() < 0.5 ? 'CYAN' : 'ORANGE';
            h.yPos = rand(this.bounds.minY + 95, this.bounds.maxY - 95);
            const colHex = h.laserColor === 'CYAN' ? '#38bdf8' : '#fb923c';
            const hint = h.laserColor === 'CYAN' ? '💙 BLUE LASER: STAND STILL!' : '🧡 ORANGE LASER: KEEP MOVING!';
            this.renderer.addFloatingText(hint, 400, h.yPos - 22, colHex);
          }
        } else if (h.state === 'warn') {
          h.warnTimer -= dt;
          if (h.warnTimer <= 0) {
            h.state = 'idle';
            h.timer = 4.8;
            const colHex = h.laserColor === 'CYAN' ? '#38bdf8' : '#fb923c';
            this.beams.push({ x1: this.bounds.minX, y1: h.yPos, x2: this.bounds.maxX, y2: h.yPos, life: 0.32, color: colHex, width: 16 });
            AudioService.playLaser();
            ents.forEach(e => {
              if (e.isNeutral && e.neutralState === 'peaceful') return;
              if (Math.abs(e.y - h.yPos) < e.radius + 14) {
                const speed = Math.hypot(e.vx, e.vy) + Math.hypot(e.moveInput?.x || 0, e.moveInput?.y || 0) * 50;
                const isMoving = speed > 35;
                if ((h.laserColor === 'CYAN' && isMoving) || (h.laserColor === 'ORANGE' && !isMoving)) {
                  this.damage(e, 8, null, { color: colHex });
                } else {
                  this.renderer.addFloatingText('✨ DODGED SOUL BEAM!', e.x, e.y - 28, colHex);
                }
              }
            });
          }
        }
      } else if (h.type === 'stadium_vortex') {
        // POKEMON World-Only: Cycles between Ice Court and Whirlpool Vortex
        h.spin = (h.spin || 0) + dt * 2.5;
        h.timer -= dt;
        if (h.timer <= 0) {
          h.mode = h.mode === 'ice' ? 'whirlpool' : 'ice';
          h.timer = 5.5;
          this.renderer.addFloatingText(
            h.mode === 'ice' ? '❄️ STADIUM SHIFT: ICE COURT!' : '🌀 STADIUM SHIFT: WHIRLPOOL!',
            h.x, h.y - 36,
            h.mode === 'ice' ? '#38bdf8' : '#0284c7'
          );
        }
        ents.forEach(e => {
          const dx = h.x - e.x;
          const dy = h.y - e.y;
          const d = Math.hypot(dx, dy);
          if (d < h.r && d > 1) {
            if (h.mode === 'ice') {
              e.vx *= 1.034;
              e.vy *= 1.034;
            } else {
              e.vx += (dx / d) * 145 * dt;
              e.vy += (dy / d) * 145 * dt;
            }
          }
        });
      } else if (h.type === 'thwomp_trap') {
        // MARIO World-Only: Falling Thwomp Shadow Slam
        if (h.state === 'idle') {
          h.timer -= dt;
          if (h.timer <= 0) {
            h.state = 'shadow';
            h.shadowT = 1.25;
            const target = this.players.find(p => p.isAlive) || { x: 400, y: 300 };
            h.x = Math.min(this.bounds.maxX - 70, Math.max(this.bounds.minX + 70, target.x + rand(-40, 40)));
            h.y = Math.min(this.bounds.maxY - 70, Math.max(this.bounds.minY + 70, target.y + rand(-40, 40)));
            this.renderer.addFloatingText('🪨 THWOMP INCOMING!', h.x, h.y - 32, '#f59e0b');
          }
        } else if (h.state === 'shadow') {
          h.shadowT -= dt;
          if (h.shadowT <= 0) {
            h.state = 'idle';
            h.timer = 5.0;
            this.rings.push({ x: h.x, y: h.y, r: 12, max: h.r + 45, life: 0.35, maxLife: 0.35, color: '#f59e0b' });
            this.renderer.shake(11, 0.25);
            AudioService.playExplosion();
            ents.forEach(e => {
              if (e.isNeutral && e.neutralState === 'peaceful') return;
              if (Math.hypot(e.x - h.x, e.y - h.y) < h.r + e.radius) {
                this.damage(e, 11, null, { color: '#f59e0b', fromX: h.x, fromY: h.y });
                PhysicsEngine.applyKnockback(e, h.x, h.y, 310);
              }
            });
          }
        }
      } else if (h.type === 'dark_fountain') {
        // DELTARUNE World-Only: Dark Fountain Geyser pulses & launches Pipis orbs
        h.pulse = (h.pulse || 0) + dt * 3.5;
        h.timer -= dt;
        if (h.timer <= 0) {
          h.timer = 4.8;
          this.rings.push({ x: h.x, y: h.y, r: 10, max: 85, life: 0.35, maxLife: 0.35, color: '#ec4899' });
          this.renderer.addFloatingText('🔵 FOUNTAIN PIPIS! 🔵', h.x, h.y - 34, '#38bdf8');
          ents.forEach(e => {
            if (e.isNeutral && e.neutralState === 'peaceful') return;
            if (Math.hypot(e.x - h.x, e.y - h.y) < h.r + e.radius + 25) {
              this.damage(e, 6, null, { color: '#38bdf8', fromX: h.x, fromY: h.y });
              PhysicsEngine.applyKnockback(e, h.x, h.y, 240);
            }
          });
        }
      } else if (h.type === 'singularity_well') {
        // ENTITY World-Only: Gravitational Singularity Pull + Void Shockwave
        h.spin = (h.spin || 0) + dt * 4;
        h.timer -= dt;
        ents.forEach(e => {
          if (e.id === 'the_entity') return;
          const dx = h.x - e.x;
          const dy = h.y - e.y;
          const d = Math.hypot(dx, dy);
          if (d < h.r * 1.6 && d > 8) {
            e.vx += (dx / d) * 120 * dt;
            e.vy += (dy / d) * 120 * dt;
          }
        });
        if (h.timer <= 0) {
          h.timer = 4.6;
          this.rings.push({ x: h.x, y: h.y, r: 10, max: h.r + 35, life: 0.35, maxLife: 0.35, color: '#f43f5e' });
          ents.forEach(e => {
            if (e.id === 'the_entity') return;
            if (Math.hypot(e.x - h.x, e.y - h.y) < h.r + e.radius * 0.5) {
              this.damage(e, 5, null, { color: '#f43f5e', fromX: h.x, fromY: h.y });
            }
          });
        }
      }
    });
  }

  getMatchBgmTrack() {
    const hasBoss = this.players && this.players.some(p => !p.isPlayer1 && p.isBoss);
    if (hasBoss && (this.worldId === 'BASIC' || this.mode === 'TOURNAMENT' || (this.mode === 'BOSS_RUSH' && this.bossRushIndex === 0))) {
      return 'BOSS';
    }
    return this.worldId || 'BASIC';
  }

  // -------------------------------------------------------------------
  //  Match setup
  // -------------------------------------------------------------------
  start(mode, p1Config, p2Configs, worldId = 'BASIC', mutators = {}) {
    this.mode = mode;
    this.worldId = worldId || 'BASIC';
    this.mutators = {
      crates: mutators.crates !== false && mutators.powerups !== false,
      turbo: !!mutators.turbo,
      pinball: !!mutators.pinball,
      lava_floor: !!(mutators.lava_floor || mutators.lava)
    };
    this.isRunning = true;
    this.isPaused = false;
    this.waterLevel = 0;
    this.waterTeam = null;
    this.time = 0;
    this.introTimer = 0.9;
    this.koTimer = 0;
    this.pendingWinner = null;
    this.hitstopTimer = 0;
    this.heartbeatTimer = 0;
    this.entityDamageDealt = 0;
    this.isEntityMatch = false;
    this.awaitingRelay = false;
    this.entityDeathCutscene = null;
    this.touchMove = { x: 0, y: 0, active: false };
    this.touchActionDown = false;
    this.projectiles = [];
    this.objects = [];
    this.minions = [];
    this.fireTiles = [];
    this.clouds = [];
    this.slams = [];
    this.rings = [];
    this.beams = [];
    this.powerups = [];
    this.powerupSpawnTimer = 6.5;

    const p1Def = getCharacterById(p1Config.id) || getCharacterById('brawler');
    const p1 = this.createEntity(p1Def, {
      isPlayer1: true,
      isCpu: false,
      x: 180,
      y: mode === 'COOP' ? 230 : 300,
      elementId: p1Config.element,
      boost: p1Config.boost
    });
    this.players = [p1];

    if (mode === 'COOP' && p1Config.coopPartner) {
      const partnerCfg = p1Config.coopPartner;
      const partnerDef = getCharacterById(partnerCfg.id) || getCharacterById('spear') || CHARACTERS[0];
      const p2Ally = this.createEntity(partnerDef, {
        isPlayer1: true,
        isCpu: false,
        x: 180,
        y: 370,
        elementId: partnerCfg.element,
        boost: partnerCfg.boost
      });
      p2Ally.isCoopP2 = true;
      p2Ally.hasMoved = false;
      p2Ally.damageTaken = 0;
      p2Ally.vx = 0;
      p2Ally.vy = 0;
      p2Ally.name = `${partnerDef.name} (P2)`;
      this.players.push(p2Ally);
    }

    if (mode === 'BOSS_RUSH') {
      this.bossRushQueue = BOSS_RUSH_LINEUP.map(b => ({ ...b }));
      this.bossRushIndex = 0;
      this.bossRushStage = 0;
      this.bossesDefeated = 0;
      this.bossRushCoinsEarned = 0;
      this.endlessWave = 0;
      this.endlessWavesCleared = 0;
      this.endlessCoinsEarned = 0;
      this.spawnBossRushStage(0, false);
    } else if (mode === 'ENDLESS') {
      this.bossRushQueue = null;
      this.bossRushIndex = 0;
      this.bossRushStage = 0;
      this.bossesDefeated = 0;
      this.bossRushCoinsEarned = 0;
      this.endlessWave = 1;
      this.endlessWavesCleared = 0;
      this.endlessCoinsEarned = 0;
      this.initArenaHazards(this.worldId);
      this.spawnEndlessWave(1, false);
    } else if (mode === 'SANDBOX') {
      this.bossRushQueue = null;
      this.bossRushIndex = 0;
      this.bossRushStage = 0;
      this.bossesDefeated = 0;
      this.bossRushCoinsEarned = 0;
      this.endlessWave = 0;
      this.endlessWavesCleared = 0;
      this.endlessCoinsEarned = 0;
      this.initArenaHazards(this.worldId);
      p1.ultMeter = 100;
      const dummyCfg = (p2Configs && p2Configs[0]) || { id: 'brawler' };
      const dummyDef = getCharacterById(dummyCfg.id) || getCharacterById('brawler');
      const dummy = this.createEntity(dummyDef, {
        isPlayer1: false,
        isCpu: true,
        isBoss: false,
        x: 580,
        y: 300,
        hp: 500
      });
      dummy.isSandboxDummy = true;
      dummy.name = `🎯 ${dummyDef.name} (DUMMY)`;
      this.players.push(dummy);
    } else {
      this.bossRushQueue = null;
      this.bossRushIndex = 0;
      this.bossRushStage = 0;
      this.bossesDefeated = 0;
      this.bossRushCoinsEarned = 0;
      this.endlessWave = 0;
      this.endlessWavesCleared = 0;
      this.endlessCoinsEarned = 0;
      this.initArenaHazards(this.worldId);

      p2Configs.forEach((cfg, idx) => {
        const def = getCharacterById(cfg.id) || getCharacterById('brawler');
        const isCpu = mode !== 'P2' || !!cfg.isCpu;
        if (cfg.isEntityRaid || def.id === 'the_entity') {
          this.isEntityMatch = true;
        }
        const e = this.createEntity(def, {
          isPlayer1: false,
          isCpu,
          isBoss: !!(cfg.isBoss || cfg.isEntityRaid),
          bossTitle: cfg.bossTitle || (cfg.isBoss ? `WORLD BOSS: ${def.name}` : undefined),
          x: 620 - (idx % 3) * 60,
          y: 120 + idx * 90 > 500 ? 120 + (idx % 5) * 80 : 120 + idx * 90,
          elementId: cfg.element,
          hp: cfg.hpOverride || undefined,
          boost: cfg.boost
        });
        this.players.push(e);
      });
    }

    const p1Ent = this.players.find(p => p.isPlayer1);
    const p2Ent = this.players.find(p => !p.isPlayer1);
    if (p1Ent && p2Ent) {
      this.activeMatchupEasterEgg = getMatchupEasterEgg(p1Ent.id, p2Ent.id);
      if (this.activeMatchupEasterEgg) {
        this.easterEggBannerTimer = 5.0;
        this.lastEasterEggBark = 0;
        this._lastMatchupClash = 0;
        this.initMatchupCombat(p1Ent, p2Ent);
      } else {
        this.easterEggBannerTimer = 0;
      }
    } else {
      this.activeMatchupEasterEgg = null;
      this.easterEggBannerTimer = 0;
    }

    AudioService.playFight();
    AudioService.startBGM(this.getMatchBgmTrack());

    if (this.players.some(p => p.isBoss)) {
      setTimeout(() => AudioService.playRoar(), 200);
    }

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  spawnBossRushStage(index, announce = true) {
    const stage = this.bossRushQueue && this.bossRushQueue[index];
    if (!stage) return;
    this.worldId = stage.worldId || 'BASIC';
    this.isEntityMatch = !!stage.isEntityRaid;
    this.initArenaHazards(this.worldId);

    // Remove dead enemies, enemy minions, and enemy projectiles
    this.players = this.players.filter(p => p.isPlayer1);
    this.minions = this.minions.filter(m => m.isPlayer1);
    this.projectiles = this.projectiles.filter(pr => pr.owner.isPlayer1);
    this.slams = [];
    this.fireTiles = [];
    this.clouds = [];

    const def = getCharacterById(stage.id) || getCharacterById('brawler');
    const boss = this.createEntity(def, {
      isPlayer1: false,
      isCpu: true,
      isBoss: true,
      bossTitle: stage.title,
      x: 600,
      y: 300,
      hp: stage.hp
    });
    this.players.push(boss);

    const p1Ent = this.players.find(p => p.isPlayer1);
    if (p1Ent && boss) {
      this.activeMatchupEasterEgg = getMatchupEasterEgg(p1Ent.id, boss.id);
      if (this.activeMatchupEasterEgg) {
        this.easterEggBannerTimer = 5.0;
        this.lastEasterEggBark = 0;
        this._lastMatchupClash = 0;
        this.initMatchupCombat(p1Ent, boss);
      }
    }

    if (announce) {
      AudioService.startBGM(this.getMatchBgmTrack());
      AudioService.playWaveClear();
      setTimeout(() => AudioService.playRoar(), 220);
      this.rings.push({ x: 600, y: 300, r: 24, max: 180, life: 0.45, maxLife: 0.45, color: '#f43f5e' });
      this.renderer.addFloatingText(`⚔️ ${stage.title} ⚔️`, 400, 140, '#fde047');
      this.renderer.shake(10, 0.3);
    }
    if (this.onWaveUpdate) {
      this.onWaveUpdate({ mode: 'BOSS_RUSH', stage: index + 1, total: this.bossRushQueue.length, title: def.name.toUpperCase(), boss: stage, def });
    }
  }

  spawnEndlessWave(waveNum, announce = true) {
    const worldPool = ['BASIC', 'MINECRAFT', 'PVZ', 'UNDERTALE', 'DELTARUNE', 'POKEMON', 'MARIO'];
    if (waveNum > 1 && waveNum % 2 === 1) {
      this.worldId = worldPool[(waveNum - 1) % worldPool.length];
      this.initArenaHazards(this.worldId);
    }

    this.players = this.players.filter(p => p.isPlayer1);
    this.minions = this.minions.filter(m => m.isPlayer1 || m.isNeutral);
    this.projectiles = this.projectiles.filter(pr => pr.owner.isPlayer1);

    const eligibleChars = CHARACTERS.filter(c => !c.secretOnly && c.id !== 'the_entity');
    const isBossWave = waveNum % 5 === 0;
    const count = isBossWave ? 1 : Math.min(4, 1 + Math.floor((waveNum + 1) / 2));
    const baseHp = isBossWave ? (140 + waveNum * 18) : (42 + waveNum * 10);

    for (let i = 0; i < count; i++) {
      const pick = eligibleChars[Math.floor(Math.random() * eligibleChars.length)] || CHARACTERS[0];
      const e = this.createEntity(pick, {
        isPlayer1: false,
        isCpu: true,
        isBoss: isBossWave,
        bossTitle: isBossWave ? `WAVE ${waveNum} BOSS: ${pick.name.toUpperCase()}` : undefined,
        x: 610 - (i % 2) * 70,
        y: 160 + i * 95,
        hp: baseHp
      });
      this.players.push(e);
    }

    if (announce) {
      AudioService.startBGM(this.getMatchBgmTrack());
      AudioService.playWaveClear();
      if (isBossWave) setTimeout(() => AudioService.playRoar(), 180);
      this.rings.push({ x: 580, y: 300, r: 20, max: 160, life: 0.4, maxLife: 0.4, color: '#eab308' });
      this.renderer.addFloatingText(`🔥 WAVE ${waveNum}${isBossWave ? ' (BOSS WAVE!)' : ''} 🔥`, 400, 140, '#fde047');
    }
    if (this.onWaveUpdate) {
      this.onWaveUpdate({ mode: 'ENDLESS', wave: waveNum, cleared: this.endlessWavesCleared, isBossWave });
    }
  }

  spawnReplacementPlayer(p1Config) {
    const p1Def = getCharacterById(p1Config.id) || getCharacterById('brawler');
    const boss = this.players.find(p => !p.isPlayer1 && p.isAlive);
    const spawnX = (boss && boss.x < 400) ? 620 : 180;
    const spawnY = 300;

    const newP1 = this.createEntity(p1Def, {
      isPlayer1: true,
      isCpu: false,
      x: spawnX,
      y: spawnY,
      elementId: p1Config.element,
      boost: p1Config.boost
    });

    // Clear old P1 minions/clones and replace P1 in players array
    this.minions = this.minions.filter(m => !m.isPlayer1);
    const p1Idx = this.players.findIndex(p => p.isPlayer1);
    if (p1Idx >= 0) {
      this.players[p1Idx] = newP1;
    } else {
      this.players.unshift(newP1);
    }

    // Clear enemy projectiles right on top of the spawn point
    this.projectiles = this.projectiles.filter(pr => pr.owner.isPlayer1 || Math.hypot(pr.x - spawnX, pr.y - spawnY) > 120);

    this.rings.push({ x: spawnX, y: spawnY, r: newP1.radius, max: 140, life: 0.4, maxLife: 0.4, color: '#00ff66' });
    this.renderer.addFloatingText(`⚡ ${newP1.name.toUpperCase()} ENTERS! ⚡`, spawnX, spawnY - 38, '#00ff66');
    this.renderer.shake(8, 0.25);
    AudioService.playFight();

    this.keys = {};
    this.awaitingRelay = false;
    this.isPaused = false;
    this.lastTime = performance.now();
  }

  stop() {
    this.isRunning = false;
  }

  createEntity(def, o) {
    const size = def.size || 1;
    const maxHp = o.hp || (def.grow ? def.grow.matureHp : def.hp);
    const startHp = o.hp || def.hp;
    const elements = o.noElements ? [] : [...new Set([def.affinity, o.elementId].filter(Boolean))];
    const powerBoost = o.boost || {
      dupes: 0,
      damageBoost: 0,
      speedBoost: 0,
      cooldownBoost: 0,
      damageMult: 1,
      speedMult: 1,
      cooldownMult: 1
    };

    const isEnemy = !o.isPlayer1 && (o.isCpu || o.isBoss);
    let charSpeed = def.speed || 1;
    if (def.id === 'brawler') {
      charSpeed = isEnemy ? (def.enemySpeed ?? 0.85) : 1;
    } else if (isEnemy && def.enemySpeed !== undefined) {
      charSpeed = def.enemySpeed;
    }

    const pinballMult = (this.mutators && this.mutators.pinball) ? 1.45 : 1;

    const e = {
      def,
      id: def.id,
      instanceId: uid(),
      name: def.name,
      color: def.color,
      ballColor: def.ballColor,
      icon: def.icon,

      isPlayer1: o.isPlayer1,
      isCpu: o.isCpu,
      isBoss: !!o.isBoss,
      damageTaken: 0,
      bossTitle: o.bossTitle || (o.isBoss ? `WORLD BOSS: ${def.name}` : undefined),
      isAlive: true,
      isClone: !!o.isClone,
      carriesTeam: !!o.carriesTeam,
      cloneDamageMult: o.damageMult || 1,
      powerBoost,
      isAwakened: !!(powerBoost && powerBoost.isAwakened),
      awakenedCount: 0,
      shieldHp: 0,
      ultMeter: 0,
      maxUlt: 100,
      bossPhase2: false,
      overdriveTimer: 0,
      overlevelTimer: 0,
      hitFlash: 0,

      x: o.x,
      y: o.y,
      vx: (Math.random() - 0.5) * 60,
      vy: (Math.random() - 0.5) * 60,
      radius: Math.round(BASE_RADIUS * size),
      mass: size,
      moveSpeed: BASE_SPEED * charSpeed * (powerBoost.speedMult || 1) * pinballMult,
      maxSpeed: 200 * charSpeed * (powerBoost.speedMult || 1) * pinballMult,
      speedMult: 1,
      knockbackResist: def.knockbackResist ?? 1,
      knockT: 0,
      moveInput: { x: 0, y: 0 },
      rotation: o.isPlayer1 ? 0 : Math.PI,

      hp: startHp,
      maxHp: o.hp ? o.hp : maxHp,
      elements,

      cooldown: def.cooldown * (powerBoost.cooldownMult || 1),
      cooldownTotal: def.cooldown * (powerBoost.cooldownMult || 1),
      cooldownTimer: 0,
      secondaryCd: 0,
      nitroTimer: 0,
      lastActionPressTime: -999,
      maceTimed: false,
      creeperFuse: 0,
      swing: null,
      charging: null,
      isCharging: false,
      chargeProgress: 0,
      dash: null,
      spin: null,

      isStunned: false, stunTicks: 0, stunDmg: 0,
      isFrozen: false, freezeTimerSec: 0,
      isAsleep: false, sleepDamage: 0, wakeDamage: 10, sleepTimer: 0,
      isPinned: false, pin: null, pinImmune: 0,
      chillCounters: 0, chillSlow: 0,
      dotEffects: [],

      magicCounter: 0,
      trigCounter: 0,
      triggerCd: 0,
      contactCd: 0,
      pf: { active: 0, since: 0 },
      enrage: null,
      flags: {},
      spawnTimer: rand(2, 5),
      fireTimer: rand(1, 5),
      isPlant: !!def.plantFood,
      trail: []
    };

    if (def.grow) e.maxHp = def.grow.matureHp;

    // Reward perks & cosmetics apply to the human Player 1 fighter only
    if (o.isPlayer1 && !o.isCpu && !o.isClone && !o.isBoss) {
      const vit = StorageService.getPerks().vitality || 0;
      if (vit > 0) {
        const mult = 1 + vit / 100;
        e.maxHp = Math.round(e.maxHp * mult);
        e.hp = Math.round(e.hp * mult);
      }
      e.trailStyle = StorageService.getEquippedTrailId();
    }
    return e;
  }

  allEntities() {
    return this.minions.length ? [...this.players, ...this.minions] : this.players;
  }

  enemiesOf(e) {
    return this.allEntities().filter(o => {
      if (!o.isAlive || o === e || o.def.untargetable) return false;
      // Peaceful neutral NPCs can be hit by human players (or stray non-CPU attacks) to provoke them,
      // while CPU fighters don't accidentally aggro them unless provoked
      if (o.isNeutral && o.neutralState === 'peaceful') {
        return !e.isCpu;
      }
      return o.isPlayer1 !== e.isPlayer1;
    });
  }

  nearestEnemy(e) {
    if (e.isNeutral && e.neutralState === 'peaceful') return null;
    if (e.isNeutral && e.neutralState === 'aggro' && e.aggroTarget && e.aggroTarget.isAlive) {
      return e.aggroTarget;
    }
    let best = null;
    let bestD = Infinity;
    for (const o of this.allEntities()) {
      if (!o.isAlive || o === e || o.isPlayer1 === e.isPlayer1 || o.def.untargetable) continue;
      if (o.isNeutral && o.neutralState === 'peaceful') continue;
      const d = dist(e, o);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best;
  }

  nearestMainEnemy(e) {
    if (e.isNeutral && e.neutralState === 'peaceful') return null;
    if (e.isNeutral && e.neutralState === 'aggro' && e.aggroTarget && e.aggroTarget.isAlive) {
      return e.aggroTarget;
    }
    let best = null;
    let bestD = Infinity;
    for (const o of this.players) {
      if (!o.isAlive || o === e || o.isPlayer1 === e.isPlayer1 || o.def.untargetable) continue;
      if (o.isNeutral && o.neutralState === 'peaceful') continue;
      const d = dist(e, o);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best || this.nearestEnemy(e);
  }

  canAct(e) {
    return e.isAlive && !e.isStunned && !e.isFrozen && !e.isPinned && !e.isAsleep;
  }

  // -------------------------------------------------------------------
  //  Main loop
  // -------------------------------------------------------------------
  loop(currentTime) {
    if (!this.isRunning) return;

    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    if (!this.isPaused) {
      this.update(dt);
      this.renderer.render(this, this.bounds);
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    if (this.entityDeathCutscene) {
      this.updateEntityDeathCutscene(dt);
      this.updateEffects(dt);
      this.renderer.updateParticles(dt);
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.renderer.updateParticles(dt);
      return;
    }

    if (this.introTimer > 0) {
      this.introTimer -= dt;
      this.updateFacing();
      this.renderer.updateParticles(dt);
      return;
    }

    if (this.koTimer > 0) {
      this.koTimer -= dt;
      dt *= 0.22; // dramatic slow-mo freeze during KNOCKOUT banner
      if (this.koTimer <= 0 && this.pendingWinner) {
        this.isRunning = false;
        const winner = this.pendingWinner;
        this.pendingWinner = null;
        if (this.onGameOver) this.onGameOver(winner);
        return;
      }
    }

    this.time += dt;
    if (this.easterEggBannerTimer > 0) {
      this.easterEggBannerTimer = Math.max(0, this.easterEggBannerTimer - dt);
    }

    // Low-HP Heartbeat pulse for Player 1
    const humanP1 = this.players.find(p => p.isPlayer1 && !p.isCoopP2 && p.isAlive);
    if (humanP1 && humanP1.hp / humanP1.maxHp <= 0.3 && !this.pendingWinner) {
      this.heartbeatTimer -= dt;
      if (this.heartbeatTimer <= 0) {
        AudioService.playHeartbeat();
        this.heartbeatTimer = 0.95;
      }
    }

    this.tickTimer += dt;
    while (this.tickTimer >= TICK_SEC) {
      this.tickTimer -= TICK_SEC;
      this.onEngineTick();
    }

    this.processInputs();
    this.updateAI(dt);
    this.updateTimers(dt);
    this.updateMatchupCombat(dt);
    this.updateFacing();
    this.updateProximityAttacks();
    this.updateDashes(dt);
    this.updateSpins(dt);
    this.updatePins(dt);

    const ents = this.allEntities();
    ents.forEach(ent => {
      if (ent.isAlive) {
        PhysicsEngine.updateBallPosition(ent, this.bounds, dt);
        if (!ent.trail) ent.trail = [];
        ent.trail.push({
          x: ent.x,
          y: ent.y,
          r: ent.radius,
          dash: !!(ent.dash || ent.nitroTimer > 0),
          overdrive: (ent.overdriveTimer || 0) > 0,
          awakened: !!ent.isAwakened
        });
        if (ent.trail.length > 9) ent.trail.shift();
      }
    });

    this.collideWithBlocks();

    const alive = ents.filter(e => e.isAlive);
    for (let i = 0; i < alive.length; i++) {
      for (let j = i + 1; j < alive.length; j++) {
        const a = alive[i];
        const b = alive[j];
        if (a.isPlayer1 !== b.isPlayer1 || (a.isNeutral && a.neutralState === 'peaceful') || (b.isNeutral && b.neutralState === 'peaceful')) {
          PhysicsEngine.checkBallCollision(a, b, (pA, pB) => this.onCollisionHit(pA, pB));
        }
      }
    }

    this.updateProjectiles(dt);
    this.updateObjects(dt);
    this.updateFireTiles(dt);
    this.updateHazards(dt);
    this.updatePowerups(dt);
    this.updateSlams(dt);
    this.updateEffects(dt);

    this.minions = this.minions.filter(m => m.isAlive);
    this.renderer.updateParticles(dt);
    this.checkMatchStatus();
  }

  // -------------------------------------------------------------------
  //  Input / AI (Keyboard, Touch, & Native HTML5 Gamepad API)
  // -------------------------------------------------------------------
  readGamepad(padIndex) {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return null;
    const pads = navigator.getGamepads();
    const gp = pads && pads[padIndex];
    if (!gp || !gp.connected) return null;
    const deadzone = 0.22;
    let gx = gp.axes && Math.abs(gp.axes[0]) > deadzone ? gp.axes[0] : 0;
    let gy = gp.axes && Math.abs(gp.axes[1]) > deadzone ? gp.axes[1] : 0;
    if (gp.buttons) {
      if (gp.buttons[12]?.pressed) gy = -1;
      if (gp.buttons[13]?.pressed) gy = 1;
      if (gp.buttons[14]?.pressed) gx = -1;
      if (gp.buttons[15]?.pressed) gx = 1;
    }
    return {
      mx: gx,
      my: gy,
      attack: !!(gp.buttons && (gp.buttons[0]?.pressed || gp.buttons[5]?.pressed || gp.buttons[7]?.pressed)),
      secondary: !!(gp.buttons && (gp.buttons[1]?.pressed || gp.buttons[2]?.pressed || gp.buttons[4]?.pressed)),
      ultimate: !!(gp.buttons && (gp.buttons[3]?.pressed || gp.buttons[6]?.pressed))
    };
  }

  processInputs() {
    const p2Human = this.humanP2();
    const kb = StorageService.getKeybinds();
    const gp1 = this.readGamepad(0);
    const gp2 = this.readGamepad(1);

    const p1 = this.players.find(p => p.isPlayer1 && !p.isCpu && !p.isCoopP2);
    if (p1 && p1.isAlive) {
      let mx = 0, my = 0;
      if (this.canAct(p1)) {
        if (this.keys[kb.p1.up] || this.keys['KeyW'] || (!p2Human && this.keys['ArrowUp'])) my -= 1;
        if (this.keys[kb.p1.down] || this.keys['KeyS'] || (!p2Human && this.keys['ArrowDown'])) my += 1;
        if (this.keys[kb.p1.left] || this.keys['KeyA'] || (!p2Human && this.keys['ArrowLeft'])) mx -= 1;
        if (this.keys[kb.p1.right] || this.keys['KeyD'] || (!p2Human && this.keys['ArrowRight'])) mx += 1;
        if (mx === 0 && my === 0 && this.touchMove && this.touchMove.active) {
          mx = this.touchMove.x;
          my = this.touchMove.y;
        }
        if (mx === 0 && my === 0 && gp1) {
          mx = gp1.mx;
          my = gp1.my;
        }
      }
      p1.moveInput = { x: mx, y: my };
      if (this.keys[kb.p1.action] || this.keys['Space'] || this.touchActionDown || (gp1 && gp1.attack)) {
        this.pressAction(p1);
      }
      if (gp1 && gp1.secondary) this.pressSecondaryAction(p1);
      if (gp1 && gp1.ultimate) this.triggerUltimate(p1);
    }

    if (p2Human && p2Human.isAlive) {
      let mx = 0, my = 0;
      if (this.canAct(p2Human)) {
        if (this.keys[kb.p2.up] || this.keys['ArrowUp']) my -= 1;
        if (this.keys[kb.p2.down] || this.keys['ArrowDown']) my += 1;
        if (this.keys[kb.p2.left] || this.keys['ArrowLeft']) mx -= 1;
        if (this.keys[kb.p2.right] || this.keys['ArrowRight']) mx += 1;
        if (mx === 0 && my === 0 && gp2) {
          mx = gp2.mx;
          my = gp2.my;
        }
      }
      if (mx !== 0 || my !== 0) {
        p2Human.hasMoved = true;
      }
      p2Human.moveInput = { x: mx, y: my };
      if (this.keys[kb.p2.action] || P2_ACTION_KEYS.some(k => this.keys[k]) || (gp2 && gp2.attack)) {
        this.pressAction(p2Human);
      }
      if (gp2 && gp2.secondary) this.pressSecondaryAction(p2Human);
      if (gp2 && gp2.ultimate) this.triggerUltimate(p2Human);
    }
  }

  updateAI(dt = 0.016) {
    this.allEntities().forEach(e => {
      if (!e.isCpu || !e.isAlive) return;
      if (!this.canAct(e)) { e.moveInput = { x: 0, y: 0 }; return; }

      // Sandbox Training Dummy: stands still & regenerates HP unless Dummy AI toggle is active
      if (e.isSandboxDummy && !this.sandboxDummyFight) {
        e.moveInput = { x: 0, y: 0 };
        if (e.hp < e.maxHp) {
          e.hp = Math.min(e.maxHp, e.hp + dt * 25);
        }
        return;
      }

      // Peaceful Neutral NPC: strolls around the arena and periodically gifts nearby peaceful players!
      if (e.isNeutral && e.neutralState === 'peaceful') {
        e.wanderTimer = (e.wanderTimer || 0) - dt;
        if (e.wanderTimer <= 0) {
          e.wanderTimer = rand(1.6, 3.2);
          const ang = rand(0, Math.PI * 2);
          e.wanderDir = { x: Math.cos(ang) * 0.55, y: Math.sin(ang) * 0.55 };
        }
        // Keep away from edges
        if (e.x < this.bounds.minX + 80) e.wanderDir.x = Math.abs(e.wanderDir.x);
        if (e.x > this.bounds.maxX - 80) e.wanderDir.x = -Math.abs(e.wanderDir.x);
        if (e.y < this.bounds.minY + 80) e.wanderDir.y = Math.abs(e.wanderDir.y);
        if (e.y > this.bounds.maxY - 80) e.wanderDir.y = -Math.abs(e.wanderDir.y);
        e.moveInput = e.wanderDir || { x: 0, y: 0 };

        e.giftTimer = (e.giftTimer || 5.5) - dt;
        if (e.giftTimer <= 0) {
          e.giftTimer = 6.5;
          const friend = this.players.find(p => p.isAlive && dist(p, e) < 110);
          if (friend && friend.hp < friend.maxHp) {
            friend.hp = Math.min(friend.maxHp, friend.hp + 4);
            this.rings.push({ x: e.x, y: e.y, r: 8, max: 65, life: 0.3, maxLife: 0.3, color: '#4ade80' });
            this.renderer.addFloatingText(e.def.giftText || '💚 PEACEFUL GIFT +4 HP!', friend.x, friend.y - 32, '#4ade80');
          }
        }
        return;
      }

      const target = this.nearestEnemy(e);
      if (!target) { e.moveInput = { x: 0, y: 0 }; return; }

      const dx = target.x - e.x;
      const dy = target.y - e.y;
      const d = Math.hypot(dx, dy);

      // Stand still while winding up a charge, otherwise chase the enemy
      e.moveInput = (e.charging || e.dash) ? { x: 0, y: 0 } : { x: dx, y: dy };

      const atk = this.currentAttack(e);
      if (atk && atk.type !== 'proximity' && e.cooldownTimer <= 0 && !e.charging && !e.spin && !e.dash) {
        const range = atk.aiRange ?? 260;
        if (d <= range) this.pressAction(e);
      }

      // CPUs use a secondary ability only if it opts in with an aiRange
      const sec = e.def.secondaryAbility;
      if (sec && sec.aiRange !== undefined && (e.secondaryCd || 0) <= 0 && !e.charging && !e.spin && !e.dash && d <= sec.aiRange) {
        this.pressSecondaryAction(e);
      }
    });
  }

  // Solo play: the human P1 aims at the mouse. 2P and CPUs aim at the nearest enemy.
  usesMouse(p) {
    return (this.mode === 'CPU' || this.mode === 'COOP' || this.mode === 'SANDBOX' || this.mode === 'BOSS_RUSH' || this.mode === 'ENDLESS' || this.mode === 'TOURNAMENT') && p.isPlayer1 && !p.isCoopP2 && !p.isCpu && this.mouse.active && !(this.touchMove && this.touchMove.active);
  }

  updateFacing() {
    this.allEntities().forEach(e => {
      if (!e.isAlive || e.dash) return;
      if (e.isNeutral && e.neutralState === 'peaceful') {
        if (e.vx || e.vy) e.rotation = Math.atan2(e.vy, e.vx);
        return;
      }
      if (this.usesMouse(e)) {
        e.rotation = Math.atan2(this.mouse.y - e.y, this.mouse.x - e.x);
        return;
      }
      const t = this.nearestEnemy(e);
      if (t) e.rotation = Math.atan2(t.y - e.y, t.x - e.x);
    });
  }

  // -------------------------------------------------------------------
  //  Timers / statuses (per frame)
  // -------------------------------------------------------------------
  updateTimers(dt) {
    this.allEntities().forEach(e => {
      if (!e.isAlive) return;

      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.overdriveTimer > 0) e.overdriveTimer = Math.max(0, e.overdriveTimer - dt);
      if (e.overlevelTimer > 0) {
        e.overlevelTimer = Math.max(0, e.overlevelTimer - dt);
        if (e.overlevelTimer <= 0 && (!e.powerBoost || !e.powerBoost.isAwakened)) {
          e.isAwakened = false;
        }
      }

      const overdriveRate = e.overdriveTimer > 0 ? 2.0 : 1;
      const phase2Rate = e.bossPhase2 ? 1.35 : 1;
      const sandboxRate = (this.mode === 'SANDBOX' && e.isPlayer1) ? 2.5 : 1;
      const turboRate = (this.mutators && this.mutators.turbo) ? 2.5 : 1;
      const rate = (1 / (1 + (e.chillSlow || 0))) * (e.enrage ? e.enrage.cooldownRate : 1) * overdriveRate * phase2Rate * sandboxRate * turboRate;
      if (e.cooldownTimer > 0) e.cooldownTimer = Math.max(0, e.cooldownTimer - dt * rate);
      if (e.secondaryCd > 0) e.secondaryCd = Math.max(0, e.secondaryCd - dt * overdriveRate * phase2Rate * sandboxRate * turboRate);
      if (e.triggerCd > 0) e.triggerCd -= dt;
      if (e.contactCd > 0) e.contactCd -= dt;
      if (e.pinImmune > 0) e.pinImmune -= dt;

      // Slowdown while charging / spinning (def.busySlow, e.g. Drowned & Cricket Bat)
      if (e.def.busySlow !== undefined && (e.isCharging || e.spin)) {
        e.speedMult = e.def.busySlow;
      } else if (!e.enrage && !(e.nitroTimer > 0)) {
        e.speedMult = 1;
      }

      if (e.nitroTimer > 0) {
        e.nitroTimer -= dt;
        if (e.nitroTimer <= 0) e.speedMult = 1;
      }

      // Creeper fuse delay & red ring warning
      if (e.creeperFuse > 0) {
        e.creeperFuse -= dt;
        if (e.creeperFuse <= 0) {
          this.doShockwave(e, e.def.attack, true);
        }
      }

      if (e.isFrozen) {
        e.freezeTimerSec -= dt;
        if (e.freezeTimerSec <= 0) {
          e.isFrozen = false;
          e.chillCounters = 0;
          e.chillSlow = 0;
        }
      }

      if (e.isAsleep) {
        e.sleepTimer -= dt;
        if (e.sleepTimer <= 0) this.wake(e);
      }

      if (e.enrage) {
        e.enrage.t -= dt;
        e.speedMult = e.enrage.speed;
        if (e.enrage.t <= 0) { e.enrage = null; e.speedMult = 1; }
      }

      if (e.pf.active > 0) e.pf.active -= dt;
      else e.pf.since += dt;

      if (e.swing) {
        e.swing.t += dt;
        if (e.swing.t >= e.swing.dur) e.swing = null;
      }

      // Charging
      if (e.charging) {
        if (!this.canAct(e)) {
          e.charging = null;
        } else {
          const c = e.charging;
          c.t += dt;
          if (c.t >= c.need && c.mode === 'auto') {
            e.charging = null;
            this.fireAttack(e, c.attack);
          }
        }
      }
      e.isCharging = !!e.charging;
      e.chargeProgress = e.charging ? Math.min(1, e.charging.t / Math.max(0.001, e.charging.need)) : 0;

      // Ball spawners (Baseball Bat, Football Star, Cricket Bat)
      if (!e.isClone && e.def.spawn) {
        e.spawnTimer -= dt;
        if (e.spawnTimer <= 0) {
          this.spawnBall(e);
          e.spawnTimer = e.def.spawn.everySec * rand(0.7, 1.3);
        }
      }

      // Random fire on the arena floor (Flint & Steel)
      if (!e.isClone && e.def.fireTiles) {
        e.fireTimer -= dt;
        if (e.fireTimer <= 0) {
          const ft = e.def.fireTiles;
          this.fireTiles.push({
            x: rand(this.bounds.minX + 40, this.bounds.maxX - 40),
            y: rand(this.bounds.minY + 40, this.bounds.maxY - 40),
            radius: 26,
            lifeSec: ft.seconds,
            damage: ft.damage,
            owner: e
          });
          e.fireTimer = rand(ft.everySec[0], ft.everySec[1]);
        }
      }
    });
  }

  // 3 Hz engine tick: damage over time, stuns, drowning, clouds, growth, plant food
  onEngineTick() {
    this.allEntities().forEach(e => {
      if (!e.isAlive) return;

      for (let i = e.dotEffects.length - 1; i >= 0; i--) {
        const dot = e.dotEffects[i];
        this.damage(e, dot.damage, null, { color: dot.color });
        dot.ticksRemaining--;
        if (dot.ticksRemaining <= 0) e.dotEffects.splice(i, 1);
        if (!e.isAlive) return;
      }

      if (e.isStunned) {
        if (e.stunDmg > 0) this.damage(e, e.stunDmg, null, { color: '#ffea00' });
        e.stunTicks--;
        if (e.stunTicks <= 0) e.isStunned = false;
        if (!e.isAlive) return;
      }

      // Drowning only hurts the team that did NOT fill the arena
      if (this.waterLevel >= 100 && this.waterTeam !== null && e.isPlayer1 !== this.waterTeam) {
        const waterCaster = this.players.find(p => p.isPlayer1 === this.waterTeam);
        const waterEl = elemFor(waterCaster, 'WATER');
        this.damage(e, waterEl.drownDmgPerTick, null, { color: '#0088ff' });
        if (!e.isAlive) return;
      }

      // Passive HP regen (e.g. Snorlax)
      if (e.def.regen && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + (e.def.regen.hpPerTick || 1));
      }

      // Chicks / Magikarp grow
      if (e.def.grow) {
        e.hp = Math.min(e.def.grow.matureHp, e.hp + e.def.grow.hpPerTick);
        if (e.def.grow.becomes && e.hp >= e.def.grow.matureHp) this.transform(e, e.def.grow.becomes);
      }

      // Plant Food: randomly, at most once every 10 seconds
      const pf = e.def.plantFood;
      if (pf && !e.isClone && e.pf.active <= 0 && e.pf.since >= 10 && Math.random() < 0.12) {
        this.triggerPlantFood(e, pf);
      }
    });

    // Lingering clouds (Ender Dragon)
    this.clouds.forEach(c => {
      this.enemiesOf(c.owner).forEach(e => {
        if (dist(e, c) < c.r + e.radius * 0.5) this.damage(e, c.damagePerTick, c.owner, { color: c.color });
      });
    });
  }

  triggerPlantFood(e, pf) {
    e.pf.active = pf.durationSec;
    e.pf.since = 0;
    this.renderer.addFloatingText('PLANT FOOD!', e.x, e.y - 34, '#22c55e');
    for (let i = 0; i < 10; i++) this.renderer.addParticle(e.x, e.y, '#4ade80', 4);
    AudioService.playPackOpen();
    if (pf.cooldownOverride != null) e.cooldownTimer = Math.min(e.cooldownTimer, pf.cooldownOverride);
    if (pf.summon) {
      const def = getCharacterById(pf.summon);
      if (def) this.spawnMinion(def, e, e.x + 40, e.y);
    }
  }

  // -------------------------------------------------------------------
  //  Attack flow
  // -------------------------------------------------------------------
  currentAttack(e) {
    const lh = e.def.lowHp;
    if (lh && e.hp / e.maxHp < lh.below) return lh.attack;
    return e.def.attack;
  }

  pressAction(p) {
    p.lastActionPressTime = this.time;

    // Mace timing check while dashing
    if (p.dash && p.def.attack && p.def.attack.timedDash) {
      const target = this.nearestEnemy(p);
      if (target && dist(p, target) < 100) {
        p.maceTimed = true;
        this.renderer.addFloatingText('TIMED SMASH! 🔨', p.x, p.y - 30, '#fde047');
      }
      return;
    }

    const a = this.currentAttack(p);
    if (!a || a.type === 'proximity') return;
    if (!this.canAct(p) || p.cooldownTimer > 0 || p.charging || p.spin || p.dash) return;

    if (a.fuseSec) {
      this.beginAttack(p, a);
      p.creeperFuse = a.fuseSec;
      this.renderer.addFloatingText('FUSE LIT! 💣', p.x, p.y - 34, '#ef4444');
      return;
    }

    if (a.charge) {
      const pf = p.def.plantFood;
      if (pf && pf.instantCharge && p.pf.active > 0) {
        this.fireAttack(p, a);
        return;
      }
      p.charging = {
        t: 0,
        need: a.charge.time,
        mode: p.isCpu ? 'auto' : (a.charge.mode || 'hold'),
        attack: a
      };
      AudioService.playCharge();
      return;
    }

    if (a.type === 'spin') {
      this.startSpin(p, a);
      return;
    }
    this.fireAttack(p, a);
  }

  pressSecondaryAction(p) {
    if (!p.isAlive || !this.canAct(p) || (p.secondaryCd || 0) > 0) return;
    const sec = p.def.secondaryAbility;
    if (!sec) return;

    if (!p.isCpu) {
      StorageService.recordCombatStats({ secondaries: 1 });
    }

    const cdMult = p.powerBoost?.cooldownMult || 1;
    p.secondaryCd = (sec.cooldown || 5) * cdMult;
    if (sec.type === 'laser') {
      // doLaser plays its own sound
    } else if (sec.sound === 'roar') {
      AudioService.playRoar();
    } else {
      AudioService.playExplosion();
    }

    if (sec.type === 'laser') {
      this.doLaser(p, sec);
    } else if (sec.type === 'shockwave') {
      this.doShockwave(p, { damage: sec.damage, radius: sec.radius, knockback: 300, color: sec.color || p.color }, false);
      if (sec.stunSeconds) {
        this.enemiesOf(p).forEach(e => {
          if (dist(p, e) < sec.radius + e.radius) this.stun(e, Math.round(sec.stunSeconds * 3));
        });
      }
    } else if (sec.type === 'sonic_boom') {
      const target = this.nearestEnemy(p);
      const angle = target ? Math.atan2(target.y - p.y, target.x - p.x) : p.rotation;
      this.spawnProjectile(p, { damage: sec.damage, speed: 500, size: 28, radius: 10, sprite: 'sonic_boom', knockback: 250 }, angle, this.outgoing(p, sec.damage), true);
      this.renderer.addFloatingText('SONIC BOOM! 💥', p.x, p.y - 34, '#c084fc');
    } else if (sec.type === 'nitro') {
      p.speedMult = 2.5;
      p.nitroTimer = 2.0;
      this.renderer.addFloatingText('TURBO NITRO! 🏎️💨', p.x, p.y - 34, '#ef4444');
      this.startDash(p, { duration: 0.5, speed: 700, damage: 12, knockback: 350 });
    } else if (sec.type === 'stick_dropkick') {
      const target = this.nearestEnemy(p);
      const angle = target ? Math.atan2(target.y - p.y, target.x - p.x) : p.rotation;
      p.rotation = angle;
      this.startDash(p, { duration: 0.45, speed: 650, damage: sec.damage || 14, knockback: 380 });
      this.renderer.addFloatingText('STICK DROPKICK! 🥋⚡', p.x, p.y - 34, '#4338ca');
      this.rings.push({ x: p.x, y: p.y, r: 8, max: 60, life: 0.35, maxLife: 0.35, color: '#4338ca' });
    } else if (sec.type === 'stick_flip') {
      const target = this.nearestEnemy(p);
      const angle = target ? Math.atan2(target.y - p.y, target.x - p.x) : p.rotation;
      p.rotation = angle;
      this.startDash(p, { duration: 0.35, speed: 550, damage: sec.damage || 8, knockback: 300 });
      this.projectiles.forEach(pr => {
        if (pr.owner !== p && dist(pr, p) < 110) {
          pr.vx = -pr.vx * 1.35;
          pr.vy = -pr.vy * 1.35;
          pr.owner = p;
          pr.hit.clear();
          p.ultMeter = Math.min(100, (p.ultMeter || 0) + 20);
          if (!p.isCpu) StorageService.recordCombatStats({ parries: 1 });
        }
      });
      this.renderer.addFloatingText('SPARRING FLIP! 🥊✨', p.x, p.y - 34, '#06b6d4');
      this.rings.push({ x: p.x, y: p.y, r: 8, max: 50, life: 0.3, maxLife: 0.3, color: '#06b6d4' });
    }
  }

  triggerUltimate(p) {
    if (!p || !p.isAlive || !this.canAct(p)) return;
    if ((p.ultMeter || 0) < 100 && this.mode !== 'SANDBOX') return;
    p.ultMeter = this.mode === 'SANDBOX' ? 100 : 0;

    // Heal 15% Max HP + grant +12 Shield + 4s Overdrive
    const heal = Math.max(8, Math.round(p.maxHp * 0.15));
    p.hp = Math.min(p.maxHp, p.hp + heal);
    p.shieldHp = Math.min(35, (p.shieldHp || 0) + 12);
    p.overdriveTimer = Math.max(p.overdriveTimer || 0, 4.0);

    AudioService.playAwakenedSurge();
    AudioService.playExplosion();
    this.renderer.shake(14, 0.35);
    this.rings.push({ x: p.x, y: p.y, r: p.radius, max: 185, life: 0.42, maxLife: 0.42, color: '#fde047' });
    this.rings.push({ x: p.x, y: p.y, r: p.radius * 0.6, max: 135, life: 0.32, maxLife: 0.32, color: p.color || '#f43f5e' });
    this.renderer.addFloatingText(`💥 ULTIMATE BURST! (+${heal} HP) 💥`, p.x, p.y - 42, '#fde047');

    // Heavy AoE Shockwave
    this.doShockwave(p, { damage: 22, radius: 155, selfDamage: 0, color: '#fde047' }, false);

    // 8-way Radial Starburst
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI * 2) / 8;
      this.spawnProjectile(p, {
        damage: 9,
        speed: 500,
        size: 18,
        radius: 8,
        sprite: 'star',
        color: p.color || '#fde047',
        knockback: 220
      }, ang, this.outgoing(p, 9, true), false);
    }
  }

  releaseAction(p) {
    if (p.charging && p.charging.mode === 'hold') {
      const c = p.charging;
      p.charging = null;
      if (c.t >= c.need) this.fireAttack(p, c.attack);
    }
    if (p.spin) this.endSpin(p);
  }

  // Starts the cooldown and applies "on use" element effects
  beginAttack(p, a) {
    const cdMult = p.powerBoost?.cooldownMult || 1;
    let cd = (a.cooldown ?? p.def.cooldown) * cdMult;
    const pf = p.def.plantFood;
    if (pf && p.pf.active > 0 && pf.cooldownOverride != null) cd = pf.cooldownOverride * cdMult;
    p.cooldownTotal = cd;
    p.cooldownTimer = cd;

    if (has(p, 'WATER') && this.waterLevel < 100) {
      const waterEl = elemFor(p, 'WATER');
      this.waterLevel = Math.min(100, this.waterLevel + waterEl.waterFillPerAttack);
      if (this.waterLevel >= 100) {
        this.waterTeam = p.isPlayer1;
        this.renderer.addFloatingText('FLOODED!', p.x, p.y - 40, '#33aaff');
      }
    }
  }

  // Damage after element / plant food / clone / duplicate boost modifiers
  outgoing(p, base, main = true) {
    let d = base;
    if (main) {
      if (has(p, 'PIERCING')) d *= elemFor(p, 'PIERCING').dmgMultiplier;
      p.elements.forEach(el => {
        const boost = p.def.elementBoost && p.def.elementBoost[el];
        if (boost && boost.damageMult) d *= boost.damageMult;
      });
      const pf = p.def.plantFood;
      if (pf && p.pf.active > 0 && pf.damageMult) d *= pf.damageMult;
    }
    const overdriveMult = (p.overdriveTimer || 0) > 0 ? 1.35 : 1;
    return d * (p.cloneDamageMult || 1) * (p.powerBoost?.damageMult || 1) * overdriveMult;
  }

  fireAttack(p, a) {
    if (!this.canAct(p)) return;
    this.beginAttack(p, a);
    if (p.id === 'jigglypuff') {
      AudioService.playLullaby();
    } else if (a.type === 'punch' || a.type === 'swing') {
      AudioService.playSlash();
    } else {
      AudioService.playShoot();
    }

    switch (a.type) {
      case 'punch':       this.doPunch(p, a); break;
      case 'swing':       this.doSwing(p, a); break;
      case 'projectile':  this.doProjectile(p, a); break;
      case 'shockwave':   this.doShockwave(p, a, true); break;
      case 'dash':        this.startDash(p, a); break;
      case 'mine':        this.doMine(p, a); break;
      case 'slam':        this.doSlam(p, a); break;
      case 'zap':         this.doZap(p, a); break;
      case 'laser':       this.doLaser(p, a); break;
      case 'summon':      this.doSummon(p, a); break;
      case 'crops':       this.doPlantCrop(p, a); break;
      case 'crops_punch': this.doPunch(p, a); this.doPlantCrop(p, a); break;
      case 'asriel_multi': this.doAsrielMulti(p, a); break;
      case 'entity_omni': this.doEntityOmni(p, a); break;
      default: break;
    }

    // Awakened Mastery Passive: Every 2nd attack unleashes an Awakened Starburst & heals 2 HP
    if (p.isAwakened && !p.isClone) {
      p.awakenedCount = (p.awakenedCount || 0) + 1;
      if (p.awakenedCount % 2 === 0) {
        p.hp = Math.min(p.maxHp, p.hp + 2);
        AudioService.playAwakenedSurge();
        this.rings.push({ x: p.x, y: p.y, r: p.radius, max: p.radius + 75, life: 0.3, maxLife: 0.3, color: '#fde047' });
        this.renderer.addFloatingText('🌟 AWAKENED SURGE!', p.x, p.y - 36, '#fde047');
        const target = this.nearestMainEnemy(p);
        const baseAng = target ? Math.atan2(target.y - p.y, target.x - p.x) : p.rotation;
        for (let k = -1; k <= 1; k += 2) {
          this.spawnProjectile(p, {
            damage: 6,
            speed: 520,
            size: 16,
            radius: 7,
            sprite: 'star',
            color: '#fde047',
            knockback: 120
          }, baseAng + k * 0.25, this.outgoing(p, 6, false), false);
        }
      }
    }

    // Asriel: 2% chance on ANY attack to call down Galacta Blazing
    if (p.def.galactaChance && Math.random() < p.def.galactaChance) this.galactaBlazing(p);

    // Plant food that only lasts for one shot (Citron's plasma ball)
    const pf = p.def.plantFood;
    if (pf && pf.consume && p.pf.active > 0) p.pf.active = 0;
  }

  // --- punch -----------------------------------------------------------
  doPunch(p, a) {
    const reach = p.radius + a.range * 0.5;
    const px = p.x + Math.cos(p.rotation) * reach;
    const py = p.y + Math.sin(p.rotation) * reach;
    p.swing = { kind: 'punch', t: 0, dur: 0.2, range: p.radius + a.range };
    this.renderer.addParticle(px, py, '#ffffff', 10, 0, 0, 0.15);

    const dmg = this.outgoing(p, a.damage);
    this.enemiesOf(p).forEach(e => {
      if (Math.hypot(e.x - px, e.y - py) < e.radius + a.range * 0.6) {
        this.hit(p, e, dmg, { knockback: a.knockback, color: '#93c5fd' });
        AudioService.playHit();
      }
    });

    if (a.layEgg) {
      this.doSummon(p, { kind: 'egg', maxEggs: a.layEgg.maxEggs || 6 });
    }
  }

  // --- swing -----------------------------------------------------------
  doSwing(p, a) {
    const arc = a.arc ?? Math.PI * 0.9;
    p.swing = { kind: 'swing', t: 0, dur: 0.28, arc, range: p.radius + a.range };

    const dmg = this.outgoing(p, a.damage);
    this.enemiesOf(p).forEach(e => {
      const d = dist(p, e);
      if (d > p.radius + a.range + e.radius) return;
      const ang = Math.atan2(e.y - p.y, e.x - p.x);
      let diff = Math.abs(ang - p.rotation);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff <= arc / 2 || d < p.radius + e.radius + 8) {
        this.hit(p, e, dmg, { knockback: a.knockback });
        AudioService.playHit();
      }
    });

    if (a.hitsBalls) this.batBalls(p, a.range + p.radius, Math.cos(p.rotation), Math.sin(p.rotation));
  }

  batBalls(p, reach, dx, dy) {
    let launched = 0;
    this.objects.forEach(o => {
      if (o.type === 'ball' && dist(p, o) < reach + o.radius) {
        this.launchBall(o, dx, dy, p);
        launched++;
      }
    });
    return launched;
  }

  // --- projectile -----------------------------------------------------
  doProjectile(p, a) {
    const n = a.count || 1;
    const pf = p.def.plantFood;
    const pfActive = pf && p.pf.active > 0;

    let pierce = !!a.pierce || !!(pfActive && pf.pierce);
    p.elements.forEach(el => {
      const boost = p.def.elementBoost && p.def.elementBoost[el];
      if (boost && boost.pierce) pierce = true;
    });

    const damage = this.outgoing(p, a.damage);

    for (let i = 0; i < n; i++) {
      const angle = a.radial
        ? p.rotation + (i * Math.PI * 2) / n
        : p.rotation + (i - (n - 1) / 2) * (a.spread ?? 0.15);
      this.spawnProjectile(p, a, angle, damage, pierce);
    }
  }

  spawnProjectile(p, a, angle, damage, pierce, speedMult = 1, startX = null, startY = null) {
    const speed = (a.speed || 450) * speedMult;
    this.projectiles.push({
      x: startX ?? p.x + Math.cos(angle) * (p.radius + 4),
      y: startY ?? p.y + Math.sin(angle) * (p.radius + 4),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      speed,
      angle,
      damage,
      owner: p,
      def: a,
      sprite: a.sprite || null,
      size: a.size || 16,
      radius: a.radius || 7,
      color: a.color || p.color,
      tint: a.tint || null,
      pierce,
      onHit: a.onHit || [],
      explode: a.explode || null,
      cloud: a.cloud || null,
      knockback: a.knockback ?? 150,
      life: a.lifetime ?? Infinity,
      hit: new Set(),
      returns: !!a.returns,
      range: a.range || 300,
      phase: 'out',
      travelled: 0,
      spin: a.spin || 0,
      spinAngle: 0,
      combo: a.combo ? (p._combo || 0) : 0,
      trail: []
    });
  }

  updateProjectiles(dt) {
    const b = this.bounds;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];

      // Parry check (Baseball Bat & Cricket Bat)
      for (const e of this.allEntities()) {
        if (!e.isAlive || e.isPlayer1 === pr.owner.isPlayer1) continue;
        if (!e.def.parries) continue;
        if (e.swing || e.spin) {
          const parryRange = e.radius + (e.swing?.range || e.spin?.range || 35);
          if (dist(pr, e) < parryRange) {
            pr.vx = -pr.vx * 1.35;
            pr.vy = -pr.vy * 1.35;
            pr.owner = e;
            pr.hit.clear();
            if (!e.isCpu) {
              StorageService.recordCombatStats({ parries: 1 });
            }
            this.renderer.addFloatingText('PARRY! 🛡️', e.x, e.y - 32, '#22c55e');
            AudioService.playBatHit();
            break;
          }
        }
      }

      // Boomerang: fly out, then come back to the thrower
      if (pr.returns) {
        if (pr.phase === 'out' && pr.travelled >= pr.range) {
          pr.phase = 'back';
          pr.hit.clear();
        }
        if (pr.phase === 'back') {
          const o = pr.owner;
          const dx = o.x - pr.x;
          const dy = o.y - pr.y;
          const d = Math.hypot(dx, dy) || 1;
          pr.vx = (dx / d) * pr.speed;
          pr.vy = (dy / d) * pr.speed;
          if (d < o.radius + pr.radius + 18) {
            this.projectiles.splice(i, 1);
            if ((this.time - (o.lastActionPressTime || 0)) < 0.25 || (o.isCpu && Math.random() < 0.6)) {
              const target = this.nearestEnemy(o);
              const angle = target ? Math.atan2(target.y - o.y, target.x - o.x) : o.rotation;
              this.spawnProjectile(o, pr.def, angle, pr.damage * 1.25, false, 1.35);
              this.renderer.addFloatingText('PERFECT CATCH! ⚡', o.x, o.y - 36, '#fb923c');
              AudioService.playShoot();
            } else {
              o._combo = 0;
            }
            continue;
          }
        }
      }

      if (!pr.trail) pr.trail = [];
      pr.trail.push({ x: pr.x, y: pr.y });
      if (pr.trail.length > 7) pr.trail.shift();

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.travelled += pr.speed * dt;
      pr.spinAngle += pr.spin * dt;
      pr.life -= dt;

      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Arena boundaries
      if (pr.x < b.minX || pr.x > b.maxX || pr.y < b.minY || pr.y > b.maxY) {
        pr.x = Math.min(b.maxX, Math.max(b.minX, pr.x));
        pr.y = Math.min(b.maxY, Math.max(b.minY, pr.y));
        if (pr.returns && pr.phase === 'out') {
          pr.phase = 'back';
          pr.hit.clear();
          continue;
        }
        this.projectileEnd(pr);
        this.projectiles.splice(i, 1);
        continue;
      }

      // Builder blocks
      let blocked = false;
      for (const o of this.objects) {
        if (o.type === 'block' && o.team !== pr.owner.isPlayer1 && dist(pr, o) < o.r + pr.radius) {
          o.hp -= Math.max(1, pr.damage);
          this.renderer.addParticle(pr.x, pr.y, '#d97706', 4);
          if (!pr.pierce) { this.projectileEnd(pr); blocked = true; }
          break;
        }
      }
      if (blocked) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Enemies
      for (const e of this.enemiesOf(pr.owner)) {
        if (pr.hit.has(e)) continue;
        if (dist(pr, e) < e.radius + pr.radius) {
          pr.hit.add(e);
          this.projectileImpact(pr, e);
          if (!pr.pierce && !pr.returns) {
            this.projectiles.splice(i, 1);
          }
          break;
        }
      }
    }
  }

  projectileImpact(pr, e) {
    const owner = pr.owner;
    if (pr.explode) {
      this.explodeAt(pr.x, pr.y, pr.explode.radius, pr.damage, owner, pr.knockback);
    } else {
      if (pr.damage > 0) {
        this.hit(owner, e, pr.damage, { knockback: pr.knockback, fromX: pr.x - pr.vx * 0.05, fromY: pr.y - pr.vy * 0.05, color: pr.color });
        AudioService.playHit();
      }
    }
    pr.onHit.forEach(name => this.applyOnHit(name, e, pr));
    if (pr.cloud) this.spawnCloud(pr.x, pr.y, owner, pr.cloud);
  }

  // Called when a projectile expires against boundaries or blocks
  projectileEnd(pr) {
    // Greninja: a shuriken that missed everything becomes a 1 HP clone (except for The Entity)
    if (pr.def.cloneOnMiss && pr.hit.size === 0 && !pr.owner.isClone && !pr.owner.isInfiniteBoss && pr.owner.isAlive) {
      const c = this.spawnClone(pr.owner, { hp: 1, damageMult: 0.3, carries: false });
      if (c) {
        c.x = pr.x; c.y = pr.y;
        this.renderer.addFloatingText('CLONE!', c.x, c.y - 20, '#38bdf8');
      }
    }
    if (pr.explode) this.explodeAt(pr.x, pr.y, pr.explode.radius, pr.damage, pr.owner, pr.knockback);
    if (pr.cloud) this.spawnCloud(pr.x, pr.y, pr.owner, pr.cloud);
  }

  boomerangReturned(pr) {
    const owner = pr.owner;
    const combo = pr.def.combo;
    if (!combo || !owner.isAlive) { owner._combo = 0; return; }
    const n = owner._combo || 0;
    const chance = Math.max(0, combo.chance - combo.chanceDrop * n);
    if (Math.random() < chance) {
      owner._combo = n + 1;
      const target = this.nearestEnemy(owner);
      const angle = target ? Math.atan2(target.y - owner.y, target.x - owner.x) : owner.rotation;
      const speedMult = Math.pow(1 + combo.speedBoost, owner._combo);
      this.spawnProjectile(owner, pr.def, angle, pr.damage, false, speedMult);
      this.renderer.addFloatingText(`COMBO x${owner._combo + 1}`, owner.x, owner.y - 36, '#fb923c');
    } else {
      owner._combo = 0; // boost and chance penalty reset when the combo ends
    }
  }

  applyOnHit(name, e, pr) {
    if (!e.isAlive) return;
    switch (name) {
      case 'pin':    this.pin(e, pr); break;
      case 'burn':   this.addDot(e, 'FIRE', ELEMENTS.FIRE); break;
      case 'poison': this.addDot(e, 'POISON', ELEMENTS.POISON); break;
      case 'chill':  this.chill(e); break;
      case 'stun':   this.stun(e, 5, 0); break;
      case 'sleep':  this.sleep(e, pr.def.wakeDamage ?? 10); break;
      default: break;
    }
  }

  // --- shockwave --------------------------------------------------------
  doShockwave(p, a, main) {
    this.rings.push({ x: p.x, y: p.y, r: p.radius, max: a.radius, life: 0.35, maxLife: 0.35, color: a.color || p.color });
    AudioService.playExplosion();
    this.renderer.shake(8, 0.22);

    const dmg = this.outgoing(p, a.damage, main);
    this.enemiesOf(p).forEach(e => {
      if (dist(p, e) < a.radius + e.radius) {
        this.hit(p, e, dmg, { main, knockback: a.knockback ?? 200, color: a.color });
      }
    });
    if (a.selfDamage) this.damage(p, a.selfDamage, null, { color: '#dc2626' });
  }

  explodeAt(x, y, radius, damage, owner, knockback = 250) {
    this.rings.push({ x, y, r: 6, max: radius, life: 0.3, maxLife: 0.3, color: '#fb923c' });
    for (let i = 0; i < 12; i++) this.renderer.addParticle(x, y, '#fb923c', 4);
    AudioService.playExplosion();
    this.enemiesOf(owner).forEach(e => {
      if (Math.hypot(e.x - x, e.y - y) < radius + e.radius * 0.5) {
        this.hit(owner, e, damage, { knockback, fromX: x, fromY: y, color: '#fb923c' });
      }
    });
  }

  spawnCloud(x, y, owner, c) {
    this.clouds.push({ x, y, r: c.radius, life: c.seconds, maxLife: c.seconds, damagePerTick: c.damagePerTick, color: c.color || '#a855f7', owner });
  }

  // --- dash -------------------------------------------------------------
  startDash(p, a) {
    const t = this.nearestEnemy(p);
    const ang = (this.usesMouse(p) || !t) ? p.rotation : Math.atan2(t.y - p.y, t.x - p.x);
    p.rotation = ang;
    p.maceTimed = p.isCpu ? Math.random() < 0.7 : false;
    p.dash = {
      t: a.duration || 0.4,
      dx: Math.cos(ang),
      dy: Math.sin(ang),
      speed: a.speed || 500,
      damage: this.outgoing(p, a.damage),
      knockback: a.knockback ?? 250,
      hitsBalls: !!a.hitsBalls
    };
    p.vx = p.dash.dx * p.dash.speed;
    p.vy = p.dash.dy * p.dash.speed;
  }

  endDash(p) {
    if (!p.dash) return;
    p.dash = null;
    p.maceTimed = false;
    p.vx *= 0.35;
    p.vy *= 0.35;
  }

  updateDashes(dt) {
    this.allEntities().forEach(p => {
      if (!p.dash || !p.isAlive) return;
      const d = p.dash;
      d.t -= dt;
      p.vx = d.dx * d.speed;
      p.vy = d.dy * d.speed;

      // Hit an enemy
      for (const e of this.enemiesOf(p)) {
        if (dist(p, e) < p.radius + e.radius + 4) {
          let damage = d.damage;
          let label = 'CRASH!';
          let color = '#fca5a5';
          if (p.def.attack && p.def.attack.timedDash) {
            if (p.maceTimed) {
              damage = d.damage * (p.def.attack.timedDash.mult || 1.5);
              label = 'MACE SMASH! 🔨';
              color = '#fde047';
            } else {
              damage = 0;
              label = 'MISSED TIMING! (0 DMG)';
              color = '#94a3b8';
            }
          }
          this.hit(p, e, damage, { knockback: d.knockback, color });
          AudioService.playHit();
          this.renderer.addFloatingText(label, e.x, e.y - 28, color);
          this.endDash(p);
          return;
        }
      }
      // Smash a ball (Football Star)
      if (d.hitsBalls) {
        this.objects.forEach(o => {
          if (o.type === 'ball' && !(o.launched && o.launchedBy === p) && dist(p, o) < p.radius + o.radius + 4) this.launchBall(o, d.dx, d.dy, p);
        });
      }
      if (p.x - p.radius <= this.bounds.minX || p.x + p.radius >= this.bounds.maxX ||
          p.y - p.radius <= this.bounds.minY || p.y + p.radius >= this.bounds.maxY) {
        this.endDash(p);
        AudioService.playBounce();
      }
      if (d.t <= 0) this.endDash(p);
    });
  }

  runTrigger(e, spec) {
    if (e.triggerCd > 0 || !e.isAlive) return;
    e.triggerCd = spec.cooldown ?? 0.4;
    if (spec.type === 'shockwave') this.doShockwave(e, spec, false);
  }

  // --- spin (Cricket Bat) ----------------------------------------------
  startSpin(p, a) {
    this.beginAttack(p, a);
    p.cooldownTimer = 0; // the cooldown only starts when the spin ends
    p.spin = { t: 0, hits: 0, angle: p.rotation, a, cd: new Map() };
    AudioService.playSlash();
  }

  endSpin(p) {
    if (!p.spin) return;
    const a = p.spin.a;
    p.spin = null;
    const cdMult = p.powerBoost?.cooldownMult || 1;
    p.cooldownTotal = (a.cooldown ?? p.def.cooldown) * cdMult;
    p.cooldownTimer = p.cooldownTotal;
  }

  updateSpins(dt) {
    this.allEntities().forEach(p => {
      if (!p.spin || !p.isAlive) return;
      if (!this.canAct(p)) { this.endSpin(p); return; }

      const s = p.spin;
      const a = s.a;
      s.t += dt;
      const factor = Math.min(1, s.t / (a.spinUpSeconds || 3));
      const angVel = 4 + factor * 18;
      s.angle += angVel * dt;
      s.factor = factor;

      const reach = p.radius + a.range * 0.8;
      const tx = p.x + Math.cos(s.angle) * reach;
      const ty = p.y + Math.sin(s.angle) * reach;
      s.tx = tx; s.ty = ty;

      for (const [k, v] of s.cd) s.cd.set(k, v - dt);

      this.enemiesOf(p).forEach(e => {
        if ((s.cd.get(e) || 0) > 0) return;
        if (Math.hypot(e.x - tx, e.y - ty) < e.radius + 14) {
          const dmg = this.outgoing(p, a.minDamage + (a.maxDamage - a.minDamage) * factor);
          this.hit(p, e, dmg, { knockback: 200 + factor * 250, fromX: p.x, fromY: p.y });
          s.cd.set(e, 0.4);
          s.hits++;
          AudioService.playHit();
        }
      });

      this.objects.forEach(o => {
        if (o.type === 'ball' && Math.hypot(o.x - tx, o.y - ty) < o.radius + 14 && !o.launched) {
          this.launchBall(o, Math.cos(s.angle + Math.PI / 2), Math.sin(s.angle + Math.PI / 2), p);
          s.hits++;
        }
      });

      if (s.hits >= a.maxHits || s.t >= a.maxSeconds) this.endSpin(p);
    });
  }

  // --- mine -------------------------------------------------------------
  doMine(p, a) {
    const mine = {
      type: 'mine', x: p.x, y: p.y, owner: p, sprite: a.sprite,
      damage: this.outgoing(p, a.damage), stunSeconds: a.stunSeconds || 3, armT: 0.6, r: 14
    };
    const mine_list = this.objects.filter(o => o.type === 'mine' && o.owner === p);
    if (a.max && mine_list.length >= a.max) {
      this.objects.splice(this.objects.indexOf(mine_list[0]), 1);
    }
    this.objects.push(mine);
  }

  // --- slam -------------------------------------------------------------
  doSlam(p, a) {
    const count = a.count || 1;
    const target = this.nearestEnemy(p);
    for (let i = 0; i < count; i++) {
      let x, y;
      if (a.atTarget) {
        if (!target) return;
        x = target.x + rand(-1, 1) * (a.scatter || 0);
        y = target.y + rand(-1, 1) * (a.scatter || 0);
      } else {
        const reach = p.radius + (a.offset || 40);
        x = p.x + Math.cos(p.rotation) * reach;
        y = p.y + Math.sin(p.rotation) * reach;
      }
      x = Math.min(this.bounds.maxX - 10, Math.max(this.bounds.minX + 10, x));
      y = Math.min(this.bounds.maxY - 10, Math.max(this.bounds.minY + 10, y));
      this.slams.push({
        x, y, r: a.radius, t: 0, delay: a.delay || 0.8,
        damage: this.outgoing(p, a.damage), owner: p, color: a.color || '#ef4444', knockback: a.knockback ?? 260,
        stunSeconds: a.stunSeconds || 0
      });
    }
  }

  updateSlams(dt) {
    for (let i = this.slams.length - 1; i >= 0; i--) {
      const s = this.slams[i];
      s.t += dt;
      if (s.t < s.delay) continue;

      this.rings.push({ x: s.x, y: s.y, r: 8, max: s.r, life: 0.3, maxLife: 0.3, color: s.color });
      if (s.isLightningBolt) {
        this.beams.push({ x1: s.x, y1: this.bounds.minY, x2: s.x, y2: s.y, life: 0.35, color: s.color || '#fef08a', width: 6 });
        AudioService.playStun();
        this.renderer.shake(6, 0.18);
      } else {
        AudioService.playSlam();
        this.renderer.shake(8, 0.22);
      }
      this.enemiesOf(s.owner).forEach(e => {
        if (Math.hypot(e.x - s.x, e.y - s.y) < s.r + e.radius * 0.5) {
          this.hit(s.owner, e, s.damage, { knockback: s.knockback, fromX: s.x, fromY: s.y, color: s.color });
          if (s.stunSeconds) this.stun(e, Math.round(s.stunSeconds * 3));
        }
      });
      this.slams.splice(i, 1);
    }
  }

  // --- zap (Lightning Reed / Mewtwo / Gardevoir) ------------------------
  doZap(p, a) {
    const target = this.nearestEnemy(p);
    if (!target) return;
    const zc = a.color || '#fde047';
    this.beams.push({ x1: p.x, y1: p.y, x2: target.x, y2: target.y, life: 0.3, color: zc, width: a.beamWidth || 4 });
    this.hit(p, target, this.outgoing(p, a.damage), { knockback: 60, color: zc });
    if (p.id === 'mewtwo' || p.id === 'gardevoir') {
      AudioService.playPsychic();
    } else {
      AudioService.playLaser();
    }

    this.enemiesOf(p).forEach(e => {
      if (e !== target && dist(e, target) < (a.chainRadius || 150)) {
        this.beams.push({ x1: target.x, y1: target.y, x2: e.x, y2: e.y, life: 0.3, color: zc, width: 3 });
        this.hit(p, e, this.outgoing(p, a.chainDamage ?? 2, false), { main: false, color: '#fef08a' });
      }
    });
  }

  // --- laser (Warden Sonic Boom) ----------------------------------------
  doLaser(p, a) {
    const target = this.nearestEnemy(p);
    if (!target) return;
    const ang = Math.atan2(target.y - p.y, target.x - p.x);
    p.rotation = ang;
    const len = Math.max(dist(p, target) + 120, 600);
    const x2 = p.x + Math.cos(ang) * len;
    const y2 = p.y + Math.sin(ang) * len;
    const color = a.color || '#00e5ff';

    this.beams.push({
      x1: p.x, y1: p.y,
      x2, y2,
      life: 0.45,
      color,
      width: a.beamWidth || 12,
      straight: true
    });

    const dmg = this.outgoing(p, a.damage);
    this.enemiesOf(p).forEach(e => {
      const d = distToSegment(e.x, e.y, p.x, p.y, x2, y2);
      if (d < e.radius + (a.beamWidth || 12) * 1.5) {
        this.hit(p, e, dmg, { knockback: a.knockback ?? 250, color });
      }
    });

    AudioService.playLaser();
    this.renderer.shake(10, 0.3);
  }

  // --- proximity (Dog, Cat, Electric Currant) ----------------------------
  updateProximityAttacks() {
    this.allEntities().forEach(p => {
      if (!p.isAlive || p.cooldownTimer > 0 || !this.canAct(p)) return;
      const a = this.currentAttack(p);
      if (!a || a.type !== 'proximity') return;

      for (const e of this.enemiesOf(p)) {
        if (dist(p, e) - p.radius - e.radius < a.range) {
          this.beginAttack(p, a);
          p.swing = { kind: a.beam ? 'zap' : 'bite', t: 0, dur: 0.2, range: p.radius + a.range };
          if (a.beam) this.beams.push({ x1: p.x, y1: p.y, x2: e.x, y2: e.y, life: 0.15, color: a.color || '#fde047' });
          this.hit(p, e, this.outgoing(p, a.damage), { knockback: 90, color: '#fca5a5' });
          this.renderer.addFloatingText(a.verb || 'HIT', e.x, e.y - 30, '#fca5a5');
          AudioService.playHit();
          break;
        }
      }
    });
  }

  // --- summon -----------------------------------------------------------
  doSummon(p, a) {
    if (a.kind === 'zombie') {
      const mine = this.minions.filter(m => m.ownerId === p.instanceId && m.isAlive).length;
      if (mine >= (a.maxMinions || 6)) return;
      const id = a.pool[Math.floor(Math.random() * a.pool.length)];
      this.spawnMinion(getCharacterById(id), p, p.x + Math.cos(p.rotation) * 36, p.y + Math.sin(p.rotation) * 36);
    } else if (a.kind === 'egg') {
      const eggs = this.objects.filter(o => o.type === 'egg' && o.owner === p).length;
      if (eggs >= (a.maxEggs || 8)) return;
      this.objects.push({ type: 'egg', x: p.x, y: p.y, owner: p, team: p.isPlayer1, t: 0, stage: 0, r: 12 });
    } else if (a.kind === 'block') {
      this.placeBlock(p, a);
    }
  }

  spawnMinion(def, owner, x, y, extra = {}) {
    if (!def || this.minions.length >= MAX_MINIONS) return null;
    const m = this.createEntity(def, {
      isPlayer1: owner.isPlayer1,
      isCpu: true,
      x: Math.min(this.bounds.maxX - 20, Math.max(this.bounds.minX + 20, x)),
      y: Math.min(this.bounds.maxY - 20, Math.max(this.bounds.minY + 20, y)),
      noElements: true,
      ...extra
    });
    m.ownerId = owner.instanceId;
    this.minions.push(m);
    this.renderer.addFloatingText(m.name, m.x, m.y - 24, m.color);
    return m;
  }

  spawnClone(owner, { hp, damageMult = 1, carries = false }) {
    if (this.minions.length >= MAX_MINIONS) return null;
    const c = this.spawnMinion(owner.def, owner, owner.x + rand(-40, 40), owner.y + rand(-40, 40), {
      hp, isClone: true, carriesTeam: carries, damageMult, boost: owner.powerBoost
    });
    if (c) {
      c.radius = Math.max(12, Math.round(owner.radius * 0.75));
      c.maxHp = hp;
      c.hp = hp;
    }
    return c;
  }

  placeBlock(p, a) {
    const reach = p.radius + 26;
    const x = Math.min(this.bounds.maxX - 20, Math.max(this.bounds.minX + 20, p.x + Math.cos(p.rotation) * reach));
    const y = Math.min(this.bounds.maxY - 20, Math.max(this.bounds.minY + 20, p.y + Math.sin(p.rotation) * reach));
    const hp = Math.floor(rand(a.blockHpMin ?? 2, (a.blockHpMax ?? 6) + 1));
    const mine = this.objects.filter(o => o.type === 'block' && o.owner === p);
    if (a.maxBlocks && mine.length >= a.maxBlocks) this.objects.splice(this.objects.indexOf(mine[0]), 1);
    this.objects.push({
      type: 'block', x, y, r: 15, hp, maxHp: hp, owner: p, team: p.isPlayer1,
      suffocateDamage: a.suffocateDamage ?? 3, suffocateSeconds: a.suffocateSeconds ?? 2
    });
  }

  collideWithBlocks() {
    const blocks = this.objects.filter(o => o.type === 'block');
    if (!blocks.length) return;
    this.allEntities().forEach(e => {
      if (!e.isAlive || e.isPinned) return;
      blocks.forEach(b => {
        if (b.hp <= 0) return;
        const dx = e.x - b.x;
        const dy = e.y - b.y;
        const d = Math.hypot(dx, dy) || 1;
        const min = e.radius + b.r;
        if (d >= min) return;
        const nx = dx / d;
        const ny = dy / d;
        const speed = Math.hypot(e.vx, e.vy);
        e.x = b.x + nx * min;
        e.y = b.y + ny * min;

        if (speed > 240 && e.isPlayer1 !== b.team && !e.isStunned) {
          // Slammed into a block at high speed: stuck inside, suffocating
          this.stun(e, Math.round(b.suffocateSeconds * 3), b.suffocateDamage);
          this.renderer.addFloatingText('STUCK!', e.x, e.y - 30, '#d97706');
          e.vx = 0; e.vy = 0;
          b.hp = 0;
        } else {
          const dot = e.vx * nx + e.vy * ny;
          if (dot < 0) { e.vx -= 1.6 * dot * nx; e.vy -= 1.6 * dot * ny; }
        }
      });
    });
  }

  // --- crops (Farmer) -----------------------------------------------------
  doPlantCrop(p, a) {
    const mine = this.objects.filter(o => o.type === 'crop' && o.owner === p);
    if (a.maxCrops && mine.length >= a.maxCrops) this.objects.splice(this.objects.indexOf(mine[0]), 1);
    this.objects.push({
      type: 'crop', x: p.x, y: p.y, owner: p, stage: 0, armed: false, r: 14,
      damage: this.outgoing(p, a.damage), healAmount: a.healAmount ?? 15,
      enrage: { t: a.enrageSeconds ?? 1, speed: a.enrageSpeed ?? 2, cooldownRate: a.enrageCooldown ?? 2 }
    });
  }

  // Galacta Blazing: a rain of starfall slams on the main opponent
  galactaBlazing(p) {
    const target = this.nearestMainEnemy(p);
    if (!target) return;
    AudioService.playLightningTelegraph();
    this.renderer.addFloatingText('GALACTA BLAZING! ⭐', p.x, p.y - 52, '#f43f5e');
    this.renderer.shake(12, 0.35);
    const dmg = this.outgoing(p, 7);
    for (let k = 0; k < 5; k++) {
      this.slams.push({
        x: target.x + rand(-60, 60),
        y: target.y + rand(-60, 60),
        r: 50, t: 0, delay: 0.4 + k * 0.12,
        damage: dmg, owner: p, color: '#f43f5e', knockback: 220
      });
    }
  }

  // --- Asriel Multi-Attack Cycle ------------------------------------------
  doAsrielMulti(p, a) {
    p.asrielPhase = ((p.asrielPhase || 0) + 1) % 3;
    if (p.asrielPhase === 0) {
      this.renderer.addFloatingText('STAR BLASTER! ✨', p.x, p.y - 34, '#f43f5e');
      this.doProjectile(p, {
        damage: 6, speed: 480, count: 5, radial: true, size: 30, radius: 10,
        sprite: 'asgore_fireball', knockback: 200
      });
    } else if (p.asrielPhase === 1) {
      AudioService.playLightningTelegraph();
      this.renderer.addFloatingText('SHOCKER BREAKER! ⚡', p.x, p.y - 34, '#fde047');
      const target = this.nearestMainEnemy(p);
      if (target) {
        const dmg = this.outgoing(p, 12);
        for (let i = 0; i < 3; i++) {
          const bx = Math.min(this.bounds.maxX - 24, Math.max(this.bounds.minX + 24, target.x + (i - 1) * 55));
          const by = Math.min(this.bounds.maxY - 24, Math.max(this.bounds.minY + 24, target.y + rand(-18, 18)));
          this.slams.push({
            x: bx,
            y: by,
            r: 28,
            t: 0,
            delay: 0.55 + i * 0.12,
            damage: dmg,
            owner: p,
            color: '#fef08a',
            knockback: 120,
            isLightningBolt: true
          });
        }
      }
    } else {
      this.renderer.addFloatingText('CHAOS SABERS! ⚔️', p.x, p.y - 34, '#a855f7');
      this.doSwing(p, { damage: 9, range: 75, arc: Math.PI * 1.5, knockback: 320 });
    }
  }

  // --- The Entity: Omniverse Attack (Every character's attack at once!) ---
  doDirectionalZap(p, a, angle) {
    const len = 520;
    const x2 = Math.min(this.bounds.maxX, Math.max(this.bounds.minX, p.x + Math.cos(angle) * len));
    const y2 = Math.min(this.bounds.maxY, Math.max(this.bounds.minY, p.y + Math.sin(angle) * len));
    const zc = a.color || '#fde047';
    const bw = a.beamWidth || 4;
    this.beams.push({ x1: p.x, y1: p.y, x2, y2, life: 0.32, color: zc, width: bw });

    const dmg = this.outgoing(p, a.damage || 4);
    this.enemiesOf(p).forEach(e => {
      const d = distToSegment(e.x, e.y, p.x, p.y, x2, y2);
      if (d < e.radius + bw * 2) {
        this.hit(p, e, dmg, { knockback: 80, color: zc });
      }
    });
  }

  doEntityOmni(p, a) {
    this.renderer.addFloatingText('👁️ ALL ATTACKS UNLEASHED! 👁️', p.x, p.y - 46, '#f43f5e');
    this.renderer.shake(12, 0.35);
    AudioService.playRoar();
    AudioService.playLaser();

    const baseRot = p.rotation;
    const totalChars = CHARACTERS.length || 1;
    const prevDamageMult = p.cloneDamageMult || 1;
    p.cloneDamageMult = prevDamageMult * (a.omniDamageScale ?? 0.35);

    let dashAtk = null;

    CHARACTERS.forEach((charDef, idx) => {
      const charAtk = charDef.attack;
      if (!charAtk || charAtk.type === 'entity_omni') return;

      // Distribute attack angles across 360 degrees so every character's signature attack is visible at once
      const angle = baseRot + (idx / totalChars) * Math.PI * 2;
      p.rotation = angle;

      switch (charAtk.type) {
        case 'punch':
          this.doPunch(p, charAtk);
          break;
        case 'swing':
          this.doSwing(p, charAtk);
          break;
        case 'projectile': {
          // Filter out hard lockouts (sleep/pin) during the 45-character volley so the player can keep moving and fighting
          const safeOnHit = (charAtk.onHit || []).filter(ef => ef !== 'sleep' && ef !== 'pin');
          this.doProjectile(p, {
            ...charAtk,
            count: 1,
            radial: false,
            onHit: safeOnHit,
            color: charAtk.color || charDef.color
          });
          break;
        }
        case 'shockwave':
          this.doShockwave(p, { ...charAtk, selfDamage: 0, color: charAtk.color || charDef.color }, false);
          break;
        case 'mine':
          this.doMine(p, { ...charAtk, stunSeconds: 0.6, max: 3 });
          break;
        case 'slam':
          this.doSlam(p, {
            ...charAtk,
            count: 1,
            atTarget: true,
            scatter: 150,
            radius: Math.min(charAtk.radius || 65, 65),
            stunSeconds: 0,
            color: charAtk.color || charDef.color
          });
          break;
        case 'zap':
          this.doDirectionalZap(p, { ...charAtk, color: charAtk.color || charDef.color }, angle);
          break;
        case 'laser':
          this.doLaser(p, charAtk);
          break;
        case 'summon':
          this.doSummon(p, charAtk);
          break;
        case 'crops':
        case 'crops_punch':
          this.doPlantCrop(p, charAtk);
          break;
        case 'asriel_multi':
          this.doAsrielMulti(p, charAtk);
          break;
        case 'dash':
          if (!dashAtk) dashAtk = charAtk;
          break;
        case 'spin':
          this.batBalls(p, (charAtk.range || 66) + p.radius, Math.cos(baseRot), Math.sin(baseRot));
          break;
        default:
          break;
      }

      // Also include Warden's secondary Sonic Boom laser
      if (charDef.secondaryAbility && charDef.secondaryAbility.type === 'laser') {
        this.doDirectionalZap(p, {
          damage: 12,
          color: charDef.secondaryAbility.color || '#00e5ff',
          beamWidth: 10
        }, baseRot + Math.PI * 0.25);
      }
    });

    p.rotation = baseRot;
    if (dashAtk) {
      this.startDash(p, {
        ...dashAtk,
        damage: 8,
        speed: 480,
        duration: 0.32,
        hitsBalls: true,
        timedDash: null
      });
    }

    p.cloneDamageMult = prevDamageMult;
  }

  // -------------------------------------------------------------------
  //  Arena objects (balls, mines, crops, eggs, blocks)
  // -------------------------------------------------------------------
  spawnBall(owner) {
    const sp = owner.def.spawn;
    const count = this.objects.filter(o => o.type === 'ball' && o.owner === owner).length;
    if (count >= sp.max) return;
    this.objects.push({
      type: 'ball', sprite: sp.sprite, hitSound: sp.hitSound, owner,
      x: rand(this.bounds.minX + 60, this.bounds.maxX - 60),
      y: rand(this.bounds.minY + 60, this.bounds.maxY - 60),
      vx: 0, vy: 0, radius: 12, damage: this.outgoing(owner, sp.damage, false), launched: false, launchedBy: null, hitCd: new Map(), angle: 0
    });
  }

  launchBall(ball, dx, dy, by) {
    const n = Math.hypot(dx, dy) || 1;
    ball.vx = (dx / n) * 650;
    ball.vy = (dy / n) * 650;
    ball.launched = true;
    ball.launchedBy = by;
    if (ball.hitSound === 'whistle') {
      AudioService.playWhistle();
    } else {
      AudioService.playBatHit();
    }
    this.renderer.addParticle(ball.x, ball.y, '#ffffff', 5);
  }

  updateObjects(dt) {
    const b = this.bounds;
    for (let i = this.objects.length - 1; i >= 0; i--) {
      const o = this.objects[i];
      let remove = false;

      switch (o.type) {
        case 'ball': {
          if (o.launched) {
            o.x += o.vx * dt;
            o.y += o.vy * dt;
            o.angle += (Math.hypot(o.vx, o.vy) / 40) * dt;

            // Bounce continuously off arena boundaries without loss of momentum
            if (o.x - o.radius < b.minX) { o.x = b.minX + o.radius; o.vx = Math.abs(o.vx); }
            if (o.x + o.radius > b.maxX) { o.x = b.maxX - o.radius; o.vx = -Math.abs(o.vx); }
            if (o.y - o.radius < b.minY) { o.y = b.minY + o.radius; o.vy = Math.abs(o.vy); }
            if (o.y + o.radius > b.maxY) { o.y = b.maxY - o.radius; o.vy = -Math.abs(o.vy); }

            for (const [k, v] of o.hitCd) o.hitCd.set(k, v - dt);
            if (o.launchedBy) {
              for (const e of this.enemiesOf(o.launchedBy)) {
                if (dist(o, e) < o.radius + e.radius) {
                  this.hit(o.launchedBy, e, o.damage, { main: false, knockback: 220, fromX: o.x, fromY: o.y });
                  AudioService.playHit();
                  remove = true;
                  break;
                }
              }
            }
          } else {
            // Unlaunched stationary ball: disappears if touched by an enemy (not owner)
            for (const e of this.allEntities()) {
              if (e.isAlive && (!o.owner || e.isPlayer1 !== o.owner.isPlayer1) && dist(o, e) < o.radius + e.radius) {
                remove = true;
                this.renderer.addParticle(o.x, o.y, '#ffffff', 4);
                break;
              }
            }
          }
          break;
        }

        case 'mine': {
          o.armT -= dt;
          if (o.armT > 0) break;
          for (const e of this.enemiesOf(o.owner)) {
            if (dist(o, e) < e.radius + o.r) {
              this.rings.push({ x: o.x, y: o.y, r: 8, max: 60, life: 0.3, maxLife: 0.3, color: '#ef4444' });
              AudioService.playExplosion();
              this.hit(o.owner, e, o.damage, { knockback: 220, fromX: o.x, fromY: o.y, color: '#ef4444' });
              this.stun(e, Math.round(o.stunSeconds * 3), 0);
              remove = true;
              break;
            }
          }
          break;
        }

        case 'crop': {
          const owner = o.owner;
          // The farmer waters it and eats it (after walking away from it once)
          if (owner.isAlive) {
            const d = dist(owner, o);
            if (!o.armed) {
              if (d > owner.radius + o.r + 8) o.armed = true;
            } else if (d < owner.radius + o.r) {
              if (o.stage === 0) {
                o.stage = 1;
                o.armed = false;
                this.renderer.addFloatingText('GROWN!', o.x, o.y - 24, '#84cc16');
                for (let k = 0; k < 6; k++) this.renderer.addParticle(o.x, o.y, '#84cc16', 3);
              } else {
                owner.hp = Math.min(owner.maxHp, owner.hp + o.healAmount);
                this.renderer.addFloatingText(`+${o.healAmount} HP`, owner.x, owner.y - 28, '#4ade80');
                AudioService.playCoin();
                remove = true;
                break;
              }
            }
          }
          // An enemy walks over it: they get hurt and the farmer goes mad
          for (const e of this.enemiesOf(owner)) {
            if (dist(o, e) < e.radius + o.r) {
              this.hit(owner, e, o.damage, { knockback: 120, fromX: o.x, fromY: o.y, color: '#a3e635' });
              AudioService.playHit();
              if (owner.isAlive) {
                owner.enrage = { ...o.enrage };
                this.renderer.addFloatingText('ANGRY!', owner.x, owner.y - 40, '#ef4444');
              }
              remove = true;
              break;
            }
          }
          break;
        }

        case 'egg': {
          o.t += dt;
          o.stage = o.t < 0.4 ? 0 : o.t < 0.8 ? 1 : 2;
          if (o.t >= 1.2) {
            const chick = getCharacterById('chick');
            const owner = o.owner;
            if (owner && owner.isAlive) this.spawnMinion(chick, owner, o.x, o.y);
            remove = true;
          }
          break;
        }

        case 'block': {
          if (o.hp <= 0) {
            this.renderer.addParticle(o.x, o.y, '#d97706', 5);
            remove = true;
          }
          break;
        }

        default: break;
      }

      if (remove) this.objects.splice(i, 1);
    }
  }

  updateFireTiles(dt) {
    for (let i = this.fireTiles.length - 1; i >= 0; i--) {
      const ft = this.fireTiles[i];
      ft.lifeSec -= dt;
      let used = false;
      for (const e of this.enemiesOf(ft.owner)) {
        if (dist(e, ft) < ft.radius + e.radius) {
          this.damage(e, ft.damage, ft.owner, { color: '#ff4400' });
          this.addDot(e, 'FIRE', ELEMENTS.FIRE);
          used = true;
          break;
        }
      }
      if (used || ft.lifeSec <= 0) this.fireTiles.splice(i, 1);
    }
  }

  updateEffects(dt) {
    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].life -= dt;
      if (this.rings[i].life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      this.clouds[i].life -= dt;
      if (this.clouds[i].life <= 0) this.clouds.splice(i, 1);
    }
  }

  // -------------------------------------------------------------------
  //  Pinning (Spear, Drowned)
  // -------------------------------------------------------------------
  pin(e, pr) {
    if (e.isPinned || e.pinImmune > 0) return;
    const sp = (pr.def && pr.def.pin) || {};
    this.interrupt(e);
    e.isPinned = true;
    e.vx = 0;
    e.vy = 0;
    const angle = (pr.vx || pr.vy) ? Math.atan2(pr.vy, pr.vx) : 0;
    e.pin = {
      state: 'stuck',
      seconds: sp.seconds ?? 1.5,
      timer: sp.seconds ?? 1.5,
      sprite: pr.sprite || ((pr.owner && pr.owner.def && pr.owner.def.pinSprite) || 'trident'),
      size: pr.size || 48,
      angle: angle
    };
    this.renderer.addFloatingText('PINNED!', e.x, e.y - 34, '#38bdf8');
    AudioService.playHit();
    for (let i = 0; i < 8; i++) this.renderer.addParticle(e.x, e.y, '#38bdf8', 3);
  }

  updatePins(dt) {
    this.allEntities().forEach(e => {
      if (!e.isPinned || !e.pin || !e.isAlive) return;
      const p = e.pin;
      e.vx = 0;
      e.vy = 0;
      p.timer -= dt;
      if (p.timer <= 0) {
        e.isPinned = false;
        e.pin = null;
        e.pinImmune = 1.0;
      }
    });
  }

  // -------------------------------------------------------------------
  //  Status effects
  // -------------------------------------------------------------------
  interrupt(e) {
    e.charging = null;
    e.isCharging = false;
    if (e.dash) this.endDash(e);
    if (e.spin) this.endSpin(e);
  }

  addDot(target, key, el) {
    if (!target.isAlive) return;
    if (this.mode === 'SANDBOX' && target.isPlayer1) return;
    const existing = target.dotEffects.find(d => d.key === key);
    if (existing) {
      existing.ticksRemaining = el.dotTicks;
    } else {
      if (key === 'FIRE') AudioService.playIgnite();
      target.dotEffects.push({ key, damage: el.dotDamage, ticksRemaining: el.dotTicks, color: el.particleColor });
    }
  }

  stun(e, ticks, dmgPerTick = 0) {
    if (!e.isAlive) return;
    if (this.mode === 'SANDBOX' && e.isPlayer1) return;
    e.isStunned = true;
    e.stunTicks = Math.max(e.stunTicks, ticks);
    e.stunDmg = dmgPerTick;
    this.interrupt(e);
    AudioService.playStun();
  }

  chill(e, source = null) {
    if (!e.isAlive || e.isFrozen) return;
    if (this.mode === 'SANDBOX' && e.isPlayer1) return;
    const ice = elemFor(source, 'ICE');
    e.chillCounters = Math.min(ice.maxChill, e.chillCounters + 1);
    e.chillSlow = e.chillCounters * ice.slowPerChill;
    if (e.chillCounters >= ice.maxChill) {
      e.isFrozen = true;
      e.freezeTimerSec = ice.freezeDurationSec;
      e.freezeMult = ice.freezeDmgMultiplier;
      this.interrupt(e);
      AudioService.playFreeze();
      this.renderer.shake(6, 0.2);
      this.renderer.addFloatingText('FROZEN!', e.x, e.y - 34, '#88e0ff');
    }
  }

  sleep(e, wakeDamage) {
    if (!e.isAlive || e.isAsleep) return;
    if (this.mode === 'SANDBOX' && e.isPlayer1) return;
    e.isAsleep = true;
    e.sleepDamage = 0;
    e.wakeDamage = wakeDamage;
    e.sleepTimer = 15;
    this.interrupt(e);
    AudioService.playLullaby();
    this.renderer.addFloatingText('ZZZ...', e.x, e.y - 34, '#c084fc');
  }

  wake(e) {
    e.isAsleep = false;
    e.sleepDamage = 0;
    this.renderer.addFloatingText('AWAKE!', e.x, e.y - 34, '#ffffff');
  }

  transform(e, defId) {
    const def = getCharacterById(defId);
    if (!def) return;
    const pb = e.powerBoost || { speedMult: 1, cooldownMult: 1 };
    e.def = def;
    e.id = def.id;
    e.name = def.name;
    e.color = def.color;
    e.ballColor = def.ballColor;
    e.icon = def.icon;
    e.cooldown = def.cooldown * (pb.cooldownMult || 1);
    e.cooldownTotal = e.cooldown;
    e.radius = Math.round(BASE_RADIUS * (def.size || 1));
    e.maxHp = def.hp;
    e.hp = def.hp;
    const isEnemy = !e.isPlayer1 && (e.isCpu || e.isBoss);
    let charSpeed = def.speed || 1;
    if (def.id === 'brawler') {
      charSpeed = isEnemy ? (def.enemySpeed ?? 0.85) : 1;
    } else if (isEnemy && def.enemySpeed !== undefined) {
      charSpeed = def.enemySpeed;
    }
    e.moveSpeed = BASE_SPEED * charSpeed * (pb.speedMult || 1);
    e.maxSpeed = 200 * charSpeed * (pb.speedMult || 1);
    this.renderer.addFloatingText('GROWN UP!', e.x, e.y - 30, '#fde047');
  }

  // -------------------------------------------------------------------
  //  Damage
  // -------------------------------------------------------------------
  hit(attacker, target, amount, o = {}) {
    const main = o.main !== false;
    const fromX = o.fromX ?? attacker.x;
    const fromY = o.fromY ?? attacker.y;
    const dealt = this.damage(target, amount, attacker, { main, color: o.color, fromX, fromY });
    if (o.knockback && target.isAlive && dealt > 0) {
      let force = o.knockback * ((this.mutators && this.mutators.pinball) ? 1.5 : 1);
      if (main && has(attacker, 'WIND')) force *= elemFor(attacker, 'WIND').knockbackMultiplier;
      PhysicsEngine.applyKnockback(target, fromX, fromY, force);
    }
    return dealt;
  }

  damage(target, amount, source = null, opts = {}) {
    if (!target.isAlive || amount <= 0) return 0;
    // No damage to Player 1 in Dojo (SANDBOX mode)
    if (this.mode === 'SANDBOX' && target.isPlayer1) return 0;

    // Sans evasion passive: 25% chance to dodge direct attacks when able to act
    if (opts.main !== false && target.def.dodgeChance && !target.isStunned && !target.isFrozen && !target.isAsleep) {
      if (Math.random() < target.def.dodgeChance) {
        AudioService.playDodge();
        this.renderer.addFloatingText('MISS! 💨', target.x, target.y - 24, '#38bdf8');
        for (let i = 0; i < 6; i++) this.renderer.addParticle(target.x, target.y, '#38bdf8', 3);
        return 0;
      }
    }

    let dmg = amount;
    if (target.isFrozen) dmg *= (target.freezeMult || ELEMENTS.ICE.freezeDmgMultiplier);
    if ((target.overdriveTimer || 0) > 0) dmg *= 1.10; // Overdrive increases damage taken by +10%

    // Aegis Shield absorbs up to 10 incoming damage
    if ((target.shieldHp || 0) > 0) {
      const absorbed = Math.min(target.shieldHp, dmg);
      target.shieldHp -= absorbed;
      dmg -= absorbed;
      AudioService.playShieldHit();
      this.renderer.addFloatingText(`SHIELD -${Math.ceil(absorbed)} 🛡️`, target.x, target.y - 28, '#38bdf8');
      if (dmg <= 0.01) return 0;
    }

    const actualDealt = Math.min(target.hp, dmg);
    target.hp -= dmg;

    // VAMPIRISM Element: Lifesteal HP on main attacks
    if (opts.main && source && source !== target && source.isAlive && actualDealt > 0 && has(source, 'VAMPIRISM')) {
      const vamp = elemFor(source, 'VAMPIRISM');
      const ratio = vamp.lifestealRatio || 0.25;
      const minHeal = vamp.minHeal || 1;
      const rawHeal = Math.max(minHeal, Math.round(actualDealt * ratio));
      const missingHp = Math.max(0, source.maxHp - source.hp);
      const actualHeal = Math.min(missingHp, rawHeal);
      if (actualHeal > 0) {
        source.hp += actualHeal;
        this.renderer.addFloatingText(`+${actualHeal} 🧛`, source.x + rand(-8, 8), source.y - 28, '#dc2626');
        for (let i = 0; i < 4; i++) this.renderer.addParticle(source.x, source.y, '#dc2626', 2.5);
      }
      // Level III Ascended Vampirism: Overheal converts into Blood Shield (up to 25 Shield)
      if (vamp.overhealShield && rawHeal > actualHeal) {
        const overflow = rawHeal - actualHeal;
        const beforeShield = source.shieldHp || 0;
        const maxShield = vamp.maxOverhealShield || 25;
        if (beforeShield < maxShield) {
          source.shieldHp = Math.min(maxShield, beforeShield + overflow);
          const gainedShield = Math.round(source.shieldHp - beforeShield);
          if (gainedShield > 0) {
            this.renderer.addFloatingText(`+${gainedShield} BLOOD SHIELD 🧛`, source.x, source.y - 40, '#f43f5e');
          }
        }
      }
    }

    // Provoke Peaceful Neutral NPC if attacked!
    if (target.isNeutral && target.neutralState === 'peaceful' && source) {
      target.neutralState = 'aggro';
      target.aggroTarget = source;
      target.isPlayer1 = !source.isPlayer1;
      target.shieldHp = Math.min(30, (target.shieldHp || 0) + 15);
      target.moveSpeed *= 1.25;
      target.maxSpeed *= 1.25;
      AudioService.playRoar();
      this.rings.push({ x: target.x, y: target.y, r: target.radius, max: 110, life: 0.38, maxLife: 0.38, color: '#ef4444' });
      this.renderer.addFloatingText(target.def.aggroBark || `❗ ${target.name.toUpperCase()} PROVOKED! 😡`, target.x, target.y - 38, '#ef4444');
      this.renderer.shake(8, 0.2);
    }

    // Build Ultimate / Overdrive Meter on damage dealt & taken
    if (source && source !== target && !source.isNeutral) {
      source.ultMeter = Math.min(100, (source.ultMeter || 0) + actualDealt * 1.45);
    }
    if (!target.isNeutral) {
      target.ultMeter = Math.min(100, (target.ultMeter || 0) + actualDealt * 0.9);
    }

    if (source && !source.isCpu && source.isPlayer1 !== target.isPlayer1 && actualDealt > 0) {
      StorageService.recordCombatStats({ damage: actualDealt });
    }
    target.damageTaken = (target.damageTaken || 0) + actualDealt;
    if (!target.isPlayer1 && (target.id === 'the_entity' || this.isEntityMatch)) {
      this.entityDamageDealt = (this.entityDamageDealt || 0) + actualDealt;
    }
    target.hitFlash = 0.12;
    this.renderer.addFloatingText(`-${Math.ceil(dmg)}`, target.x + rand(-8, 8), target.y - 15, opts.color || '#ffffff');

    // Directional hit-spark streaks on impact
    if (source || dmg >= 8) {
      this.renderer.addHitSparks(
        target.x,
        target.y,
        opts.fromX ?? source?.x,
        opts.fromY ?? source?.y,
        opts.color || target.color || '#ffffff',
        dmg >= 14 ? 14 : 7
      );
    }

    // Micro hitstop freeze-frame (~60ms) + screen punch on heavy or lethal blows
    if ((opts.main && dmg >= 14) || target.hp <= 0) {
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.06);
      this.renderer.shake(9, 0.2);
      if (target.hp > 0) AudioService.playCrit();
    }

    if (target.isAsleep) {
      target.sleepDamage += dmg;
      if (target.sleepDamage >= target.wakeDamage) this.wake(target);
    }

    if (source && source !== target) this.damageCounters(source, dmg);
    this.damageCounters(target, dmg);

    if (target.hp > 0 && target.def.onTakeDamage && !target.isClone) {
      this.runTrigger(target, target.def.onTakeDamage);
    }

    // Stage-Specific Boss Phase 2 Enrage at <= 50% HP
    if (target.isBoss && !target.bossPhase2 && target.id !== 'the_entity' && target.hp > 0 && target.hp <= target.maxHp * 0.5) {
      target.bossPhase2 = true;
      target.shieldHp = Math.min(35, (target.shieldHp || 0) + 15);
      target.moveSpeed *= 1.22;
      target.maxSpeed *= 1.22;
      AudioService.playRoar();
      this.renderer.shake(12, 0.35);
      this.rings.push({ x: target.x, y: target.y, r: target.radius, max: 165, life: 0.45, maxLife: 0.45, color: '#ef4444' });
      this.renderer.addFloatingText(`🔥 PHASE 2: ${target.name.toUpperCase()} ENRAGED! 🔥`, target.x, target.y - 42, '#fde047');
      this.doShockwave(target, { damage: 10, radius: 120, selfDamage: 0, color: '#ef4444' }, false);
    }

    const sah = target.def.summonAtHp;
    if (sah && !target.isClone && !target.flags.summonedAtHp && target.hp > 0 && target.hp < sah.hp) {
      target.flags.summonedAtHp = true;
      for (let i = 0; i < sah.count; i++) {
        this.spawnMinion(getCharacterById(sah.id), target, target.x + rand(-40, 40), target.y + rand(-40, 40));
      }
    }

    if (target.hp <= 0) {
      if (target.isSandboxDummy) {
        target.hp = target.maxHp;
        StorageService.recordCombatStats({ knockouts: 1 });
        this.rings.push({ x: target.x, y: target.y, r: 10, max: 90, life: 0.3, maxLife: 0.3, color: '#22c55e' });
        this.renderer.addFloatingText('🎯 DUMMY RESET (500 HP)!', target.x, target.y - 36, '#22c55e');
        return dmg;
      }
      this.kill(target);
      return dmg;
    }

    if (opts.main && source) this.applyMainEffects(source, target);
    return dmg;
  }

  // Magic element + damage-triggered clones (Army Commander)
  damageCounters(e, dmg) {
    if (!e.isAlive || e.isClone) return;

    if (has(e, 'MAGIC')) {
      const magicEl = elemFor(e, 'MAGIC');
      e.magicCounter += dmg;
      const th = magicEl.dmgThreshold;
      while (e.magicCounter >= th) {
        e.magicCounter -= th;
        const c = this.spawnClone(e, { hp: magicEl.cloneHp, carries: true });
        if (c) this.renderer.addFloatingText('MAGIC CLONE!', c.x, c.y - 20, '#d000ff');
      }
    }

    const dt = e.def.damageTrigger;
    if (dt) {
      e.trigCounter += dmg;
      while (e.trigCounter >= dt.every) {
        e.trigCounter -= dt.every;
        this.spawnClone(e, { hp: dt.cloneHp, damageMult: dt.damageMult, carries: false });
      }
    }
  }

  applyMainEffects(source, target) {
    const hadPriorStatus = (target.dotEffects && target.dotEffects.length > 0) || target.isFrozen || (target.chillCounters || 0) > 0 || target.isStunned;
    let triggeredReaction = false;

    source.elements.forEach(id => {
      const el = elemFor(source, id);
      if (!el || !target.isAlive) return;
      if (id === 'FIRE' || id === 'POISON' || id === 'KARMA') {
        if (hadPriorStatus) triggeredReaction = true;
        this.addDot(target, id, el);
      } else if (id === 'THUNDER') {
        if (hadPriorStatus) triggeredReaction = true;
        this.stun(target, el.stunTicks, el.stunDmgPerTick);
      } else if (id === 'ICE') {
        if (hadPriorStatus) triggeredReaction = true;
        this.chill(target, source);
      } else if (id === 'VAMPIRISM') {
        if (hadPriorStatus) triggeredReaction = true;
      }

      const syn = source.def.elementSynergy && source.def.elementSynergy[id];
      if (syn && syn.extraDamage && target.isAlive) {
        triggeredReaction = true;
        this.renderer.addFloatingText('LIGHTNING!', target.x, target.y - 44, '#ffea00');
        this.beams.push({ x1: target.x, y1: this.bounds.minY, x2: target.x, y2: target.y, life: 0.3, color: '#fef08a' });
        this.damage(target, syn.extraDamage, source, { color: '#ffea00' });
      }
    });

    if (triggeredReaction && !source.isCpu) {
      StorageService.recordCombatStats({ reactions: 1 });
    }
  }

  kill(e) {
    e.hp = 0;
    e.isAlive = false;
    e.dash = null;
    e.spin = null;
    e.charging = null;
    if (!e.isPlayer1 && !e.isClone) {
      StorageService.recordCombatStats({ knockouts: 1, bosses: e.isBoss ? 1 : 0 });
    }
    if (this.mode === 'COOP' && e.isCoopP2 && !e.hasMoved && (e.damageTaken || 0) > 0) {
      StorageService.unlockSecretCheater();
      this.renderer.addFloatingText('🤥 YOU CHEATER! (P2 TANKED)', e.x, e.y - 36, '#f43f5e');
    }
    for (let i = 0; i < 10; i++) this.renderer.addParticle(e.x, e.y, e.color, 5);

    if (has(e, 'OOZING') && !e.isClone) {
      const oozEl = elemFor(e, 'OOZING');
      for (let i = 0; i < oozEl.cloneCount; i++) {
        this.spawnClone(e, { hp: oozEl.cloneHp, carries: true });
      }
    }
  }

  onCollisionHit(a, b) {
    // There is no contact damage: balls just bounce off each other.
    AudioService.playBounce();
    if (a.def.contactBurn && a.contactCd <= 0) { this.addDot(b, 'FIRE', elemFor(a, 'FIRE')); a.contactCd = 0.8; }
    if (b.def.contactBurn && b.contactCd <= 0) { this.addDot(a, 'FIRE', elemFor(b, 'FIRE')); b.contactCd = 0.8; }

    if (this.activeMatchupEasterEgg && a.isPlayer1 !== b.isPlayer1) {
      const now = this.time || (performance.now() * 0.001);
      const eff = this.activeMatchupEasterEgg.combatEffect;

      // Trigger unique combat clash interaction
      if (eff && typeof eff.onClash === 'function') {
        if (!this._lastMatchupClash || now - this._lastMatchupClash > 0.35) {
          this._lastMatchupClash = now;
          try {
            eff.onClash(this, a, b);
          } catch (err) {
            console.error('Matchup clash error:', err);
          }
        }
      }

      // Floating clash text barks
      if (!this.lastEasterEggBark || now - this.lastEasterEggBark > 2.8) {
        this.lastEasterEggBark = now;
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        const bark = this.activeMatchupEasterEgg.clashBark;
        const color = this.activeMatchupEasterEgg.color || '#fde047';
        this.renderer.addFloatingText(bark, midX, midY - 32, color);
        this.rings.push({ x: midX, y: midY, r: 10, max: 75, life: 0.35, maxLife: 0.35, color });
      }
    }
  }

  initMatchupCombat(p1, p2) {
    if (!this.activeMatchupEasterEgg || !this.activeMatchupEasterEgg.combatEffect) return;
    const eff = this.activeMatchupEasterEgg.combatEffect;
    if (typeof eff.init === 'function') {
      try {
        eff.init(this, p1, p2);
      } catch (err) {
        console.error('Matchup combat init error:', err);
      }
    }
  }

  updateMatchupCombat(dt) {
    if (!this.activeMatchupEasterEgg || !this.activeMatchupEasterEgg.combatEffect) return;
    const eff = this.activeMatchupEasterEgg.combatEffect;
    if (typeof eff.onTick === 'function') {
      const p1 = this.players.find(p => p.isPlayer1 && p.isAlive);
      const p2 = this.players.find(p => !p.isPlayer1 && p.isAlive);
      if (p1 && p2) {
        try {
          eff.onTick(this, dt, p1, p2);
        } catch (err) {
          console.error('Matchup combat tick error:', err);
        }
      }
    }
  }

  // -------------------------------------------------------------------
  //  Match result & Entity Cinematic Cutscene
  // -------------------------------------------------------------------
  teamAlive(isPlayer1) {
    return this.allEntities().some(e =>
      !e.isNeutral && e.isPlayer1 === isPlayer1 && e.isAlive && ((!e.ownerId && !e.isClone) || e.carriesTeam)
    );
  }

  startEntityDeathCutscene() {
    const boss = this.players.find(p => !p.isPlayer1) || { x: 400, y: 300, radius: 33 };
    this.projectiles = [];
    this.minions = [];
    this.slams = [];
    this.fireTiles = [];
    this.clouds = [];
    this.objects = [];
    this.entityDeathCutscene = {
      t: 0,
      duration: 4.8,
      x: boss.x,
      y: boss.y,
      radius: boss.radius || 33,
      pulseTimer: 0,
      detonated: false
    };
    this.renderer.shake(16, 2.2);
    AudioService.playRoar();
    AudioService.playExplosion();
  }

  updateEntityDeathCutscene(dt) {
    const c = this.entityDeathCutscene;
    if (!c) return;
    c.t += dt;
    c.pulseTimer -= dt;

    if (c.t < 2.2) {
      // Phase 1: Violent Singularity Overload & Crackling Reality Rifts
      if (c.pulseTimer <= 0) {
        c.pulseTimer = 0.16;
        const colors = ['#f43f5e', '#a855f7', '#fde047', '#00f0ff', '#ffffff'];
        const col = colors[Math.floor(Math.random() * colors.length)];
        const ox = c.x + rand(-18, 18);
        const oy = c.y + rand(-18, 18);

        this.rings.push({ x: ox, y: oy, r: 8, max: 110 + c.t * 45, life: 0.35, maxLife: 0.35, color: col });

        // Wild lightning arcs tearing across the arena from The Entity
        for (let i = 0; i < 2; i++) {
          const ang = Math.random() * Math.PI * 2;
          const len = rand(120, 340);
          this.beams.push({
            x1: c.x,
            y1: c.y,
            x2: Math.min(this.bounds.maxX, Math.max(this.bounds.minX, c.x + Math.cos(ang) * len)),
            y2: Math.min(this.bounds.maxY, Math.max(this.bounds.minY, c.y + Math.sin(ang) * len)),
            life: 0.22,
            color: col,
            width: 5
          });
        }

        this.renderer.addHitSparks(ox, oy, c.x, c.y, col, 14);
        this.renderer.shake(14 + c.t * 5, 0.2);
        AudioService.playExplosion();
      }
    } else if (!c.detonated) {
      // Phase 2: Cataclysmic Supernova Detonation!
      c.detonated = true;
      c.pulseTimer = 0.22;
      this.renderer.shake(30, 1.5);
      AudioService.playKnockout();
      AudioService.playExplosion();
      AudioService.playRoar();

      const ringColors = ['#ffffff', '#fde047', '#f43f5e', '#a855f7', '#00f0ff'];
      ringColors.forEach((col, idx) => {
        this.rings.push({
          x: c.x,
          y: c.y,
          r: 10 + idx * 14,
          max: 520 + idx * 60,
          life: 0.85,
          maxLife: 0.85,
          color: col
        });
      });

      // Massive 150-particle omnidirectional explosion burst
      for (let i = 0; i < 150; i++) {
        const ang = (i / 150) * Math.PI * 2 + rand(-0.05, 0.05);
        const spd = rand(80, 520);
        const col = ringColors[i % ringColors.length];
        this.renderer.addParticle(
          c.x,
          c.y,
          col,
          rand(3, 8),
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          rand(0.7, 1.8),
          i % 2 === 0
        );
      }
      this.renderer.addFloatingText('💥 THE ENTITY OBLITERATED! 💥', c.x, c.y - 30, '#fde047');
    } else {
      // Phase 3: Victory Firework Aftershocks
      if (c.pulseTimer <= 0 && c.t < c.duration - 0.4) {
        c.pulseTimer = 0.28;
        const fx = rand(this.bounds.minX + 80, this.bounds.maxX - 80);
        const fy = rand(this.bounds.minY + 80, this.bounds.maxY - 80);
        const colors = ['#fde047', '#22c55e', '#00f0ff', '#f43f5e', '#c084fc'];
        const col = colors[Math.floor(Math.random() * colors.length)];
        this.rings.push({ x: fx, y: fy, r: 6, max: 95, life: 0.35, maxLife: 0.35, color: col });
        this.renderer.addHitSparks(fx, fy, fx + 1, fy + 1, col, 16);
        AudioService.playCoin();
      }
    }

    if (c.t >= c.duration) {
      this.entityDeathCutscene = null;
      this.isRunning = false;
      if (this.onGameOver) this.onGameOver('P1');
    }
  }

  checkMatchStatus() {
    if (this.pendingWinner || this.entityDeathCutscene || this.awaitingRelay) return;
    const p1Alive = this.teamAlive(true);
    const p2Alive = this.teamAlive(false);

    // Boss Rush progression: advance to next boss when current boss falls
    if (!p2Alive && p1Alive && this.mode === 'BOSS_RUSH' && this.bossRushQueue) {
      this.bossesDefeated = this.bossRushIndex + 1;
      this.bossRushStage = this.bossesDefeated;
      this.bossRushCoinsEarned = this.bossesDefeated * 60 + (this.bossesDefeated >= this.bossRushQueue.length ? 200 : 0);
      if (this.bossRushIndex + 1 < this.bossRushQueue.length) {
        const p1 = this.players.find(p => p.isPlayer1 && p.isAlive);
        if (p1) {
          p1.hp = Math.min(p1.maxHp, p1.hp + 25);
          this.renderer.addFloatingText('+25 HP RECOVERY!', p1.x, p1.y - 38, '#22c55e');
        }
        this.bossRushIndex++;
        this.spawnBossRushStage(this.bossRushIndex, true);
        return;
      }
    }

    // Endless Survival progression: spawn next wave when current wave is cleared
    if (!p2Alive && p1Alive && this.mode === 'ENDLESS') {
      this.endlessWavesCleared = this.endlessWave;
      this.endlessCoinsEarned = this.endlessWavesCleared * 25;
      const p1 = this.players.find(p => p.isPlayer1 && p.isAlive);
      if (p1) {
        p1.hp = Math.min(p1.maxHp, p1.hp + 15);
        this.renderer.addFloatingText('+15 HP WAVE BONUS!', p1.x, p1.y - 38, '#22c55e');
      }
      this.endlessWave++;
      this.spawnEndlessWave(this.endlessWave, true);
      return;
    }

    if (!p2Alive && this.isEntityMatch) {
      if (this.mode === 'COOP') {
        const p2Coop = this.players.find(p => p.isCoopP2);
        if (p2Coop && !p2Coop.hasMoved && (p2Coop.damageTaken || 0) > 0) {
          StorageService.unlockSecretCheater();
        }
      }
      this.startEntityDeathCutscene();
      return;
    }

    if (!p1Alive && p2Alive && this.isEntityMatch && this.onPlayerFallenInRaid) {
      const boss = this.players.find(p => !p.isPlayer1);
      const bossHp = boss ? Math.max(1, Math.ceil(boss.hp)) : 0;
      this.awaitingRelay = true;
      this.isPaused = true;
      this.keys = {};
      const canContinue = this.onPlayerFallenInRaid(bossHp);
      if (canContinue) {
        return;
      }
      this.awaitingRelay = false;
      this.isPaused = false;
    }

    if (!p1Alive || !p2Alive) {
      if (this.mode === 'COOP') {
        const p2Coop = this.players.find(p => p.isCoopP2);
        if (p2Coop && !p2Coop.hasMoved && (p2Coop.damageTaken || 0) > 0) {
          StorageService.unlockSecretCheater();
        }
      }
      this.pendingWinner = p1Alive ? 'P1' : 'P2/CPU';
      this.koTimer = 0.85;
      this.renderer.shake(14, 0.45);
      AudioService.playKnockout();
    }
  }
}
