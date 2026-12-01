// Evolving Multi-Tier Achievements & Equippable Player Titles for Simbounce.io
import { CHARACTERS } from './characters.js';

export const TIER_RANKS = [
  { rank: 'BRONZE',    label: 'TIER I • BRONZE',    badge: '🥉 TIER I',   color: '#d97706', border: '#b45309', glow: 'rgba(217, 119, 6, 0.35)' },
  { rank: 'SILVER',    label: 'TIER II • SILVER',   badge: '🥈 TIER II',  color: '#94a3b8', border: '#cbd5e1', glow: 'rgba(203, 213, 225, 0.35)' },
  { rank: 'GOLD',      label: 'TIER III • GOLD',    badge: '🥇 TIER III', color: '#facc15', border: '#eab308', glow: 'rgba(250, 204, 21, 0.45)' },
  { rank: 'DIAMOND',   label: 'TIER IV • DIAMOND',  badge: '💎 TIER IV',  color: '#38bdf8', border: '#00f0ff', glow: 'rgba(0, 240, 255, 0.5)' },
  { rank: 'PRISMATIC', label: 'TIER V • PRISMATIC', badge: '🌟 TIER V',   color: '#c084fc', border: '#e879f9', glow: 'rgba(232, 121, 249, 0.55)' },
  { rank: 'MYTHIC',    label: 'TIER VI • MYTHIC',   badge: '👑 TIER VI',  color: '#f43f5e', border: '#fb7185', glow: 'rgba(244, 63, 94, 0.65)' }
];

const deltaruneIds = () => CHARACTERS.filter(c => c.pack === 'DELTARUNE').map(c => c.id);

export const EVOLVING_ACHIEVEMENTS = [
  // 1. Total Victories (6 Tiers)
  {
    chainId: 'warlord',
    chainName: 'Arena Warlord',
    category: 'COMBAT',
    baseIcon: '⚔️',
    getValue: (s) => (s.totalWins || 0) + (s.unlockedEverything ? 150 : 0),
    tiers: [
      { id: 'first_blood', name: 'First Victory',       target: 1,   rewardCoins: 250,  rewardTitle: 'ROOKIE BRAWLER',   icon: '🗡️', description: 'Win your very first battle in any mode!' },
      { id: 'warlord_2',   name: 'Arena Contender',     target: 5,   rewardCoins: 500,  rewardTitle: 'ARENA CONTENDER',  icon: '⚔️', description: 'Win 5 total battles across any mode!' },
      { id: 'warlord_3',   name: 'Seasoned Duelist',    target: 15,  rewardCoins: 1000, rewardTitle: 'SEASONED DUELIST', icon: '🛡️', description: 'Win 15 total battles across any mode!' },
      { id: 'warlord_4',   name: 'Grand Gladiator',     target: 35,  rewardCoins: 2000, rewardTitle: 'GRAND GLADIATOR',  icon: '🦁', description: 'Win 35 total battles across any mode!' },
      { id: 'warlord_5',   name: 'Unstoppable Warlord', target: 75,  rewardCoins: 4000, rewardTitle: 'ARENA WARLORD',    icon: '🔥', description: 'Win 75 total battles across any mode!' },
      { id: 'warlord_6',   name: 'God of Combat',       target: 150, rewardCoins: 8000, rewardTitle: 'GOD OF COMBAT',    icon: '👑', description: 'Win 150 total battles across the Omniverse!' }
    ]
  },

  // 2. Lifetime Damage Dealt (6 Tiers)
  {
    chainId: 'destruction',
    chainName: 'Titan of Destruction',
    category: 'COMBAT',
    baseIcon: '💥',
    getValue: (s) => Math.max(s.totalDamageDealt || 0, s.entityBestDamage || 0),
    tiers: [
      { id: 'dmg_1', name: 'Heavy Hitter',      target: 250,    rewardCoins: 250,  rewardTitle: 'HEAVY HITTER',      icon: '👊', description: 'Deal 250 total damage to enemies!' },
      { id: 'dmg_2', name: 'Bone Crusher',      target: 1500,   rewardCoins: 500,  rewardTitle: 'BONE CRUSHER',      icon: '🔨', description: 'Deal 1,500 total damage to enemies!' },
      { id: 'dmg_3', name: 'Arena Wrecker',     target: 5000,   rewardCoins: 1200, rewardTitle: 'ARENA WRECKER',     icon: '💣', description: 'Deal 5,000 total damage to enemies!' },
      { id: 'dmg_4', name: 'Cataclysm Bringer', target: 15000,  rewardCoins: 2500, rewardTitle: 'CATACLYSM BRINGER', icon: '💥', description: 'Deal 15,000 total damage to enemies!' },
      { id: 'dmg_5', name: 'World Shatterer',   target: 50000,  rewardCoins: 5000, rewardTitle: 'WORLD SHATTERER',   icon: '☄️', description: 'Deal 50,000 total damage to enemies!' },
      { id: 'dmg_6', name: 'Omniverse Ruiner',  target: 150000, rewardCoins: 9500, rewardTitle: 'OMNIVERSE RUINER',  icon: '🌌', description: 'Deal 150,000 total damage across all battles!' }
    ]
  },

  // 3. Lifetime Knockouts (6 Tiers)
  {
    chainId: 'knockouts',
    chainName: 'Knockout Artist',
    category: 'COMBAT',
    baseIcon: '💀',
    getValue: (s) => Math.max(s.totalKnockouts || 0, s.totalWins || 0),
    tiers: [
      { id: 'ko_1', name: 'Ring Bouncer',     target: 3,   rewardCoins: 200,  rewardTitle: 'RING BOUNCER',    icon: '🥊', description: 'Knock out 3 enemies in battle!' },
      { id: 'ko_2', name: 'Crowd Sweeper',    target: 15,  rewardCoins: 450,  rewardTitle: 'CROWD SWEEPER',   icon: '🧹', description: 'Knock out 15 enemies or horde minions!' },
      { id: 'ko_3', name: 'Arena Executioner',target: 45,  rewardCoins: 1000, rewardTitle: 'EXECUTIONER',     icon: '🪓', description: 'Knock out 45 enemies across all modes!' },
      { id: 'ko_4', name: 'Reaper of the Ring',target: 100,rewardCoins: 2200, rewardTitle: 'RING REAPER',     icon: '💀', description: 'Knock out 100 enemies across all modes!' },
      { id: 'ko_5', name: 'Apex Terminator',  target: 250, rewardCoins: 4500, rewardTitle: 'APEX TERMINATOR', icon: '☠️', description: 'Knock out 250 enemies across all modes!' },
      { id: 'ko_6', name: 'Angel of Oblivion',target: 500, rewardCoins: 8500, rewardTitle: 'OBLIVION ANGEL',  icon: '👁️', description: 'Knock out 500 enemies across the Omniverse!' }
    ]
  },

  // 4. Campaign Progression (6 Tiers)
  {
    chainId: 'campaign',
    chainName: 'Dimensional Conqueror',
    category: 'MODES',
    baseIcon: '🗺️',
    getValue: (s) => s.campaignLevel || 0,
    tiers: [
      { id: 'camp_1', name: 'Portal Walker',      target: 6,  rewardCoins: 400,  rewardTitle: 'PORTAL WALKER',      icon: '🌀', description: 'Complete World 1 (Stage 6) in Campaign Mode!' },
      { id: 'camp_2', name: 'Nether Explorer',    target: 12, rewardCoins: 800,  rewardTitle: 'NETHER EXPLORER',    icon: '⛏️', description: 'Complete World 2 (Stage 12) in Campaign Mode!' },
      { id: 'camp_3', name: 'Garden Guardian',    target: 18, rewardCoins: 1200, rewardTitle: 'GARDEN GUARDIAN',    icon: '🌻', description: 'Complete World 3 (Stage 18) in Campaign Mode!' },
      { id: 'camp_4', name: 'Underground Hero',   target: 24, rewardCoins: 1800, rewardTitle: 'UNDERGROUND HERO',   icon: '💀', description: 'Complete World 4 (Stage 24) in Campaign Mode!' },
      { id: 'camp_5', name: 'Kingdom Champion',   target: 36, rewardCoins: 3000, rewardTitle: 'KINGDOM CHAMPION',   icon: '🍄', description: 'Complete World 6 (Stage 36) in Campaign Mode!' },
      { id: 'camp_6', name: 'Dimensional Ruler',  target: 42, rewardCoins: 5500, rewardTitle: 'DIMENSIONAL RULER',  icon: '🌌', description: 'Conquer all 7 Campaign Worlds up to Stage 42!' }
    ]
  },

  // 5. Pack Addict (6 Tiers)
  {
    chainId: 'packs',
    chainName: 'Booster Tycoon',
    category: 'COLLECTION',
    baseIcon: '📦',
    getValue: (s) => s.packsOpened || 0,
    tiers: [
      { id: 'packs_1', name: 'Card Ripper',     target: 3,   rewardCoins: 300,  rewardTitle: 'CARD RIPPER',     icon: '✉️', description: 'Open 3 Booster Packs in the Pack Shop!' },
      { id: 'packs_2', name: 'Pack Opener',     target: 10,  rewardCoins: 600,  rewardTitle: 'PACK ADDICT',     icon: '📦', description: 'Open 10 Booster Packs in the Pack Shop!' },
      { id: 'packs_3', name: 'Booster Tycoon',  target: 25,  rewardCoins: 1250, rewardTitle: 'BOOSTER TYCOON',  icon: '🎁', description: 'Open 25 Booster Packs in the Pack Shop!' },
      { id: 'packs_4', name: 'Gacha High Roller',target: 60, rewardCoins: 2500, rewardTitle: 'HIGH ROLLER',     icon: '🎰', description: 'Open 60 Booster Packs in the Pack Shop!' },
      { id: 'packs_5', name: 'Vault Breaker',   target: 125, rewardCoins: 5000, rewardTitle: 'VAULT BREAKER',   icon: '💎', description: 'Open 125 Booster Packs in the Pack Shop!' },
      { id: 'packs_6', name: 'Omniverse Whale', target: 250, rewardCoins: 9000, rewardTitle: 'OMNIVERSE WHALE', icon: '🐳', description: 'Open 250 Booster Packs in the Pack Shop!' }
    ]
  },

  // 6. Roster Collector (6 Tiers)
  {
    chainId: 'collector',
    chainName: 'Omniverse Collector',
    category: 'COLLECTION',
    baseIcon: '📘',
    getValue: (s) => (s.unlockedCharacters || []).length,
    tiers: [
      { id: 'collector_5',  name: 'Squad Builder',       target: 5,  rewardCoins: 300,  rewardTitle: 'SQUAD BUILDER',        icon: '🤝', description: 'Unlock 5 unique Fighters in your Roster!' },
      { id: 'collector_10', name: 'Pack Opener',         target: 10, rewardCoins: 500,  rewardTitle: 'PACK OPENER',          icon: '📦', description: 'Unlock 10 unique Fighters in your Roster!' },
      { id: 'collector_20', name: 'Bone Collector',      target: 20, rewardCoins: 1000, rewardTitle: 'ROSTER MASTER',        icon: '💀', description: 'Unlock 20 unique Fighters across the Omniverse!' },
      { id: 'collector_40', name: 'Grand Curator',       target: 40, rewardCoins: 2200, rewardTitle: 'GRAND CURATOR',        icon: '🏛️', description: 'Unlock 40 unique Fighters across the Omniverse!' },
      { id: 'collector_60', name: 'Living Encyclopedia', target: 60, rewardCoins: 4500, rewardTitle: 'LIVING ENCYCLOPEDIA',  icon: '📘', description: 'Unlock 60 unique Fighters across the Omniverse!' },
      { id: 'collector_80', name: 'Omniverse Keeper',    target: 80, rewardCoins: 8500, rewardTitle: 'ROSTER COMPLETIONIST', icon: '🌟', description: 'Unlock all 80 playable Fighters across every Pack!' }
    ]
  },

  // 7. Deltarune Dark World Collector (4 Tiers)
  {
    chainId: 'deltarune',
    chainName: 'Dark World Legend',
    category: 'COLLECTION',
    baseIcon: '♠️',
    getValue: (s) => {
      if (s.unlockedEverything) return 10;
      const unlocked = new Set(s.unlockedCharacters || []);
      return deltaruneIds().filter(id => unlocked.has(id)).length;
    },
    tiers: [
      { id: 'delta_1',  name: 'Lightner Initiate',     target: 1,  rewardCoins: 350,  rewardTitle: 'LIGHTNER',         icon: '🗡️', description: 'Unlock your first Fighter from the Deltarune Pack!' },
      { id: 'delta_3',  name: 'Fun Gang Recruit',      target: 3,  rewardCoins: 750,  rewardTitle: 'THE $!$? SQUAD',   icon: '🪓', description: 'Unlock 3 Fighters from the Deltarune Pack!' },
      { id: 'delta_6',  name: 'Cyber World Rebel',     target: 6,  rewardCoins: 1600, rewardTitle: 'CYBER REBEL',      icon: '🍸', description: 'Unlock 6 Fighters from the Deltarune Pack!' },
      { id: 'delta_10', name: '[[BIG SHOT]] of Dark',  target: 10, rewardCoins: 4000, rewardTitle: '[[BIG SHOT]]',     icon: '🕶️', description: 'Unlock all 10 Fighters in the Deltarune Pack!' }
    ]
  },

  // 8. Awakened Mastery (6 Tiers)
  {
    chainId: 'awakened',
    chainName: 'Star Ascendant',
    category: 'COLLECTION',
    baseIcon: '🌟',
    getValue: (s) => {
      const dupes = Object.values(s.characterDuplicates || {});
      const awakenedCount = dupes.filter(d => d >= 5).length + (s.unlockedEverything ? 1 : 0);
      return awakenedCount;
    },
    tiers: [
      { id: 'awakened_1',  name: 'Star Ascension',        target: 1,  rewardCoins: 1000,  rewardTitle: 'STAR ASCENDANT',     icon: '⭐', description: 'Awaken 1 Fighter by reaching 5x Duplicate Boost!' },
      { id: 'awakened_3',  name: 'Prismatic Trio',        target: 3,  rewardCoins: 2000,  rewardTitle: 'PRISMATIC KNIGHT',   icon: '🌟', description: 'Awaken 3 Fighters to 5x Duplicate Mastery!' },
      { id: 'awakened_7',  name: 'Constellation Leader',  target: 7,  rewardCoins: 3500,  rewardTitle: 'STAR COMMANDER',     icon: '✨', description: 'Awaken 7 Fighters to 5x Duplicate Mastery!' },
      { id: 'awakened_15', name: 'Celestial Vanguard',    target: 15, rewardCoins: 6000,  rewardTitle: 'CELESTIAL VANGUARD', icon: '💫', description: 'Awaken 15 Fighters to 5x Duplicate Mastery!' },
      { id: 'awakened_25', name: 'Astral Sovereign',      target: 25, rewardCoins: 9000,  rewardTitle: 'ASTRAL SOVEREIGN',   icon: '☀️', description: 'Awaken 25 Fighters to 5x Duplicate Mastery!' },
      { id: 'awakened_40', name: 'Ascended Pantheon',     target: 40, rewardCoins: 15000, rewardTitle: 'ASCENDED DEITY',     icon: '🌌', description: 'Awaken 40 Fighters to 5x Duplicate Mastery!' }
    ]
  },

  // 9. Duplicate Hoarder (5 Tiers)
  {
    chainId: 'duplicates',
    chainName: 'Power Overclocker',
    category: 'COLLECTION',
    baseIcon: '⚡',
    getValue: (s) => Object.values(s.characterDuplicates || {}).reduce((sum, n) => sum + (n || 0), 0),
    tiers: [
      { id: 'dupes_1', name: 'Double Trouble',   target: 5,   rewardCoins: 350,  rewardTitle: 'LIMIT BREAKER',   icon: '🔋', description: 'Pull 5 total Duplicate Fighter cards!' },
      { id: 'dupes_2', name: 'Power Stacker',    target: 15,  rewardCoins: 750,  rewardTitle: 'POWER STACKER',   icon: '⚡', description: 'Pull 15 total Duplicate Fighter cards!' },
      { id: 'dupes_3', name: 'Overclocker',      target: 40,  rewardCoins: 1500, rewardTitle: 'OVERCLOCKER',     icon: '🚀', description: 'Pull 40 total Duplicate Fighter cards!' },
      { id: 'dupes_4', name: 'Hyper Amplifier',  target: 100, rewardCoins: 3200, rewardTitle: 'HYPER AMPLIFIER', icon: '💎', description: 'Pull 100 total Duplicate Fighter cards!' },
      { id: 'dupes_5', name: 'Infinite Limitless',target: 250,rewardCoins: 7500, rewardTitle: 'THE LIMITLESS',   icon: '♾️', description: 'Pull 250 total Duplicate Fighter cards!' }
    ]
  },

  // 10. Elemental Lab Unlocks (4 Tiers)
  {
    chainId: 'elements',
    chainName: 'Alchemical Scholar',
    category: 'ELEMENTS',
    baseIcon: '🧪',
    getValue: (s) => (s.unlockedElements || []).length,
    tiers: [
      { id: 'elem_1', name: 'Apprentice Chemist', target: 1, rewardCoins: 300,  rewardTitle: 'APPRENTICE CHEMIST', icon: '🧪', description: 'Unlock your first Element in the Elemental Lab!' },
      { id: 'elem_2', name: 'Elemental Adept',    target: 3, rewardCoins: 650,  rewardTitle: 'ELEMENTAL ADEPT',    icon: '⚗️', description: 'Unlock 3 Elements in the Elemental Lab!' },
      { id: 'elem_3', name: 'Master Alchemist',   target: 5, rewardCoins: 1300, rewardTitle: 'MASTER ALCHEMIST',   icon: '🔮', description: 'Unlock 5 Elements in the Elemental Lab!' },
      { id: 'elem_4', name: 'Elemental Archmage', target: 7, rewardCoins: 2800, rewardTitle: 'ELEMENTAL ARCHMAGE', icon: '🌌', description: 'Unlock all 7 Elements in the Elemental Lab!' }
    ]
  },

  // 11. Element Forge Mastery (4 Tiers)
  {
    chainId: 'forger',
    chainName: 'Master Blacksmith',
    category: 'ELEMENTS',
    baseIcon: '⚒️',
    getValue: (s) => Object.values(s.elementLevels || {}).filter(lvl => lvl >= 2).length,
    tiers: [
      { id: 'forger_1', name: 'First Temper',      target: 1, rewardCoins: 500,  rewardTitle: 'IRON FORGER',       icon: '🔨', description: 'Forge 1 Element to Level II in the Element Forge!' },
      { id: 'forger_3', name: 'Master Blacksmith', target: 3, rewardCoins: 1500, rewardTitle: 'MASTER BLACKSMITH', icon: '⚒️', description: 'Forge 3 Elements to Level II in the Element Forge!' },
      { id: 'forger_5', name: 'Grand Artificer',   target: 5, rewardCoins: 2800, rewardTitle: 'GRAND ARTIFICER',   icon: '🔥', description: 'Forge 5 Elements to Level II in the Element Forge!' },
      { id: 'forger_7', name: 'Hephaestus Reborn', target: 7, rewardCoins: 5500, rewardTitle: 'GOD FORGER',        icon: '👑', description: 'Forge all 7 Elements to Level II in the Element Forge!' }
    ]
  },

  // 12. Elemental Synergy Reactions (5 Tiers)
  {
    chainId: 'reactions',
    chainName: 'Elemental Reactor',
    category: 'ELEMENTS',
    baseIcon: '🌋',
    getValue: (s) => s.totalElementalReactions || 0,
    tiers: [
      { id: 'react_1', name: 'Spark Starter',     target: 3,   rewardCoins: 300,  rewardTitle: 'SPARK STARTER',    icon: '⚡', description: 'Trigger 3 Elemental Synergy Reactions in combat!' },
      { id: 'react_2', name: 'Chain Reactor',     target: 12,  rewardCoins: 700,  rewardTitle: 'CHAIN REACTOR',    icon: '💥', description: 'Trigger 12 Elemental Synergy Reactions in combat!' },
      { id: 'react_3', name: 'Thermal Catalyst',  target: 35,  rewardCoins: 1500, rewardTitle: 'THERMAL CATALYST', icon: '🌋', description: 'Trigger 35 Elemental Synergy Reactions in combat!' },
      { id: 'react_4', name: 'Storm Alchemist',   target: 80,  rewardCoins: 3000, rewardTitle: 'STORM ALCHEMIST',  icon: '🌩️', description: 'Trigger 80 Elemental Synergy Reactions in combat!' },
      { id: 'react_5', name: 'Avatar of Synergy', target: 175, rewardCoins: 6500, rewardTitle: 'SYNERGY AVATAR',   icon: '🌈', description: 'Trigger 175 Elemental Synergy Reactions in combat!' }
    ]
  },

  // 13. Parries & Clashes (5 Tiers)
  {
    chainId: 'parries',
    chainName: 'Untouchable Duelist',
    category: 'COMBAT',
    baseIcon: '🛡️',
    getValue: (s) => s.totalParries || 0,
    tiers: [
      { id: 'parry_1', name: 'Quick Reflexes', target: 3,   rewardCoins: 300,  rewardTitle: 'DEFLECTOR',     icon: '🛡️', description: 'Parry or Clash 3 enemy projectiles or strikes!' },
      { id: 'parry_2', name: 'Blade Dancer',   target: 12,  rewardCoins: 700,  rewardTitle: 'BLADE DANCER',  icon: '⚔️', description: 'Parry or Clash 12 enemy projectiles or strikes!' },
      { id: 'parry_3', name: 'Mirror Shield',  target: 30,  rewardCoins: 1500, rewardTitle: 'PARRY GOD',     icon: '🪞', description: 'Parry or Clash 30 enemy projectiles or strikes!' },
      { id: 'parry_4', name: 'Counter Master', target: 75,  rewardCoins: 3200, rewardTitle: 'COUNTER MASTER',icon: '⚡', description: 'Parry or Clash 75 enemy projectiles or strikes!' },
      { id: 'parry_5', name: 'Ultra Instinct', target: 150, rewardCoins: 6500, rewardTitle: 'ULTRA INSTINCT',icon: '✨', description: 'Parry or Clash 150 enemy projectiles or strikes!' }
    ]
  },

  // 14. Power-Up Orbs Collected (5 Tiers)
  {
    chainId: 'powerups',
    chainName: 'Supply Raider',
    category: 'COMBAT',
    baseIcon: '🎁',
    getValue: (s) => s.totalPowerupsCollected || 0,
    tiers: [
      { id: 'orb_1', name: 'Orb Scavenger',     target: 5,   rewardCoins: 250,  rewardTitle: 'ORB SCAVENGER',    icon: '💚', description: 'Collect 5 Arena Power-Up Orbs during matches!' },
      { id: 'orb_2', name: 'Supply Runner',     target: 20,  rewardCoins: 600,  rewardTitle: 'SUPPLY RUNNER',    icon: '🎁', description: 'Collect 20 Arena Power-Up Orbs during matches!' },
      { id: 'orb_3', name: 'Overdrive Junkie',  target: 50,  rewardCoins: 1400, rewardTitle: 'OVERDRIVE JUNKIE', icon: '⚡', description: 'Collect 50 Arena Power-Up Orbs during matches!' },
      { id: 'orb_4', name: 'Aegis Tactician',   target: 120, rewardCoins: 3000, rewardTitle: 'AEGIS TACTICIAN',  icon: '🛡️', description: 'Collect 120 Arena Power-Up Orbs during matches!' },
      { id: 'orb_5', name: 'Master of the Ring',target: 250, rewardCoins: 6000, rewardTitle: 'ARENA CONTROLLER', icon: '🧲', description: 'Collect 250 Arena Power-Up Orbs during matches!' }
    ]
  },

  // 15. Secondary Abilities Used (5 Tiers)
  {
    chainId: 'secondaries',
    chainName: 'Technique Sage',
    category: 'COMBAT',
    baseIcon: '🔮',
    getValue: (s) => s.totalSecondaryUses || 0,
    tiers: [
      { id: 'sec_1', name: 'Skill Caster',        target: 5,   rewardCoins: 250,  rewardTitle: 'SKILL CASTER',        icon: '✨', description: 'Unleash 5 Secondary Abilities [E] in battle!' },
      { id: 'sec_2', name: 'Tactical Specialist', target: 25,  rewardCoins: 600,  rewardTitle: 'TACTICAL SPECIALIST', icon: '🎯', description: 'Unleash 25 Secondary Abilities [E] in battle!' },
      { id: 'sec_3', name: 'Ultimate Unleashed',  target: 75,  rewardCoins: 1400, rewardTitle: 'ULTIMATE MASTER',     icon: '💥', description: 'Unleash 75 Secondary Abilities [E] in battle!' },
      { id: 'sec_4', name: 'Arcane Virtuoso',     target: 175, rewardCoins: 3000, rewardTitle: 'ARCANE VIRTUOSO',     icon: '🔮', description: 'Unleash 175 Secondary Abilities [E] in battle!' },
      { id: 'sec_5', name: 'Grand Technique Sage',target: 350, rewardCoins: 6500, rewardTitle: 'TECHNIQUE SAGE',      icon: '👑', description: 'Unleash 350 Secondary Abilities [E] in battle!' }
    ]
  },

  // 16. Endless Survival Wave Record (6 Tiers)
  {
    chainId: 'endless',
    chainName: 'Endless Gladiator',
    category: 'MODES',
    baseIcon: '🔥',
    getValue: (s) => s.bestEndlessWave || 0,
    tiers: [
      { id: 'endless_3',  name: 'Wave Breaker',       target: 3,  rewardCoins: 500,  rewardTitle: 'WAVE BREAKER',       icon: '🌊', description: 'Reach Wave 3 in Endless Survival Mode!' },
      { id: 'endless_5',  name: 'Arena Gladiator',    target: 5,  rewardCoins: 1000, rewardTitle: 'ARENA GLADIATOR',    icon: '🔥', description: 'Reach Wave 5 in Endless Survival Mode!' },
      { id: 'endless_10', name: 'Immortal Survivor',  target: 10, rewardCoins: 2000, rewardTitle: 'IMMORTAL SURVIVOR',  icon: '🌋', description: 'Reach Wave 10 in Endless Survival Mode!' },
      { id: 'endless_15', name: 'Unbreakable Legend', target: 15, rewardCoins: 3500, rewardTitle: 'UNBREAKABLE LEGEND', icon: '🛡️', description: 'Reach Wave 15 in Endless Survival Mode!' },
      { id: 'endless_25', name: 'Eternal Juggernaut', target: 25, rewardCoins: 6500, rewardTitle: 'ETERNAL JUGGERNAUT', icon: '⚡', description: 'Reach Wave 25 in Endless Survival Mode!' },
      { id: 'endless_40', name: 'God of Survival',    target: 40, rewardCoins: 12000,rewardTitle: 'SURVIVAL DEITY',     icon: '👑', description: 'Reach Wave 40 in Endless Survival Mode!' }
    ]
  },

  // 17. Tournament Championships (5 Tiers)
  {
    chainId: 'tournament',
    chainName: 'Dynasty Champion',
    category: 'MODES',
    baseIcon: '🏆',
    getValue: (s) => s.tournamentWins || 0,
    tiers: [
      { id: 'tournament_champ', name: 'Grand Champion',    target: 1,  rewardCoins: 2000, rewardTitle: 'GRAND CHAMPION',      icon: '🏆', description: 'Win the Grand Finals of an 8-Fighter Tournament!' },
      { id: 'tourney_3',        name: 'Crown Defender',    target: 3,  rewardCoins: 3000, rewardTitle: 'CROWN DEFENDER',      icon: '👑', description: 'Win 3 OOO Tournament Championships!' },
      { id: 'tourney_7',        name: 'Dynasty Ruler',     target: 7,  rewardCoins: 5000, rewardTitle: 'DYNASTY RULER',       icon: '🦁', description: 'Win 7 OOO Tournament Championships!' },
      { id: 'tourney_15',       name: 'Hall of Famer',     target: 15, rewardCoins: 8000, rewardTitle: 'HALL OF FAMER',       icon: '🌟', description: 'Win 15 OOO Tournament Championships!' },
      { id: 'tourney_30',       name: 'Undisputed GOAT',   target: 30, rewardCoins: 15000,rewardTitle: 'THE UNDISPUTED GOAT', icon: '🐐', description: 'Win 30 OOO Tournament Championships!' }
    ]
  },

  // 18. Boss Hunter (5 Tiers)
  {
    chainId: 'boss_hunter',
    chainName: 'Monarch Slayer',
    category: 'MODES',
    baseIcon: '👑',
    getValue: (s) => Math.max(s.bossesDefeatedTotal || 0, (s.bossRushCleared ? 6 : 0) + Math.floor((s.campaignLevel || 0) / 6)),
    tiers: [
      { id: 'boss_1',           name: 'Giant Slayer',       target: 1,  rewardCoins: 400,  rewardTitle: 'GIANT SLAYER',  icon: '🗡️', description: 'Defeat your first World Boss in any mode!' },
      { id: 'boss_5',           name: 'Boss Hunter',        target: 5,  rewardCoins: 1200, rewardTitle: 'BOSS HUNTER',   icon: '🏹', description: 'Defeat 5 World Bosses across Campaign, Boss Rush, or Endless!' },
      { id: 'boss_rush_clear',  name: 'Gauntlet Conqueror', target: 12, rewardCoins: 3500, rewardTitle: 'BOSS SLAYER',   icon: '👑', description: 'Defeat 12 World Bosses across all modes!' },
      { id: 'boss_30',          name: 'Kingslayer',         target: 30, rewardCoins: 6000, rewardTitle: 'KINGSLAYER',    icon: '💀', description: 'Defeat 30 World Bosses across all modes!' },
      { id: 'boss_60',          name: 'Bane of Monarchs',   target: 60, rewardCoins: 11000,rewardTitle: 'MONARCH BANE',  icon: '🔥', description: 'Defeat 60 World Bosses across all modes!' }
    ]
  },

  // 19. The Entity Raid Damage (5 Tiers)
  {
    chainId: 'entity',
    chainName: 'Singularity Raid',
    category: 'MODES',
    baseIcon: '👁️',
    getValue: (s) => Math.min(10000, s.entityBestDamage || 0),
    tiers: [
      { id: 'entity_500',   name: 'Void Challenger',  target: 500,   rewardCoins: 600,  rewardTitle: 'VOID CHALLENGER',    icon: '🌑', description: 'Deal 500+ damage to The Entity in a single run!' },
      { id: 'entity_2500',  name: 'Reality Breaker',  target: 2500,  rewardCoins: 1500, rewardTitle: 'REALITY BREAKER',    icon: '⚡', description: 'Deal 2,500+ damage to The Entity in a single run!' },
      { id: 'entity_5000',  name: 'Singularity Bane', target: 5000,  rewardCoins: 3000, rewardTitle: 'SINGULARITY BANE',   icon: '🌀', description: 'Deal 5,000+ damage (50% HP) to The Entity!' },
      { id: 'entity_7500',  name: 'Cosmic Executioner',target: 7500, rewardCoins: 4500, rewardTitle: 'COSMIC EXECUTIONER', icon: '☄️', description: 'Deal 7,500+ damage (75% HP) to The Entity!' },
      { id: 'entity_slayer',name: 'God Slayer',       target: 10000, rewardCoins: 7500, rewardTitle: 'OMNIVERSE CHAMPION', icon: '👁️', description: 'Obliterate all 10,000 HP of The Entity!' }
    ]
  },

  // 20. Lifetime Coins Earned (6 Tiers)
  {
    chainId: 'tycoon',
    chainName: 'Fortune Emperor',
    category: 'COLLECTION',
    baseIcon: '🪙',
    getValue: (s) => Math.max(s.lifetimeCoinsEarned || 0, s.coins || 0),
    tiers: [
      { id: 'coins_1', name: 'Pocket Change',       target: 1000,   rewardCoins: 300,   rewardTitle: 'COIN COLLECTOR',  icon: '🪙', description: 'Amass 1,000 lifetime Coins!' },
      { id: 'coins_2', name: 'Treasure Hunter',     target: 5000,   rewardCoins: 750,   rewardTitle: 'TREASURE HUNTER', icon: '💰', description: 'Amass 5,000 lifetime Coins!' },
      { id: 'coins_3', name: 'Vault Baron',         target: 20000,  rewardCoins: 1800,  rewardTitle: 'VAULT BARON',     icon: '🏦', description: 'Amass 20,000 lifetime Coins!' },
      { id: 'coins_4', name: 'Golden Emperor',      target: 60000,  rewardCoins: 4000,  rewardTitle: 'GOLDEN EMPEROR',  icon: '👑', description: 'Amass 60,000 lifetime Coins!' },
      { id: 'coins_5', name: 'Diamond Mogul',       target: 150000, rewardCoins: 8000,  rewardTitle: 'DIAMOND MOGUL',   icon: '💎', description: 'Amass 150,000 lifetime Coins!' },
      { id: 'coins_6', name: 'Trillionaire Mindset',target: 500000, rewardCoins: 15000, rewardTitle: 'MINT TYCOON',     icon: '🌟', description: 'Amass 500,000 lifetime Coins!' }
    ]
  },

  // 21. Secret Achievement: You Cheater (Does Not Level Up — Hidden Until Unlocked)
  {
    chainId: 'you_cheater',
    chainName: 'You Cheater',
    category: 'MODES',
    baseIcon: '🤥',
    isSecret: true,
    noLevelUp: true,
    getValue: (s) => (s.secretCheaterUnlocked ? 1 : 0),
    tiers: [
      {
        id: 'you_cheater',
        name: 'You Cheater',
        target: 1,
        rewardCoins: 500,
        rewardTitle: 'CHEATER',
        icon: '🤥',
        description: 'Play a 2P Co-op match where Player 2 never moves and just tanks enemy damage for you!',
        customRewards: [
          { type: 'coins', amount: 500 },
          { type: 'title', title: 'CHEATER' }
        ]
      }
    ]
  }
];

// ---------------------------------------------------------------------------
// Varied Rewards
// Every tier always pays coins, but only about 1 in 3 tiers award a Title. The rest
// award other things: free fighters, element unlocks, awakening duplicates,
// permanent perks, or cosmetic ball trails.
// ---------------------------------------------------------------------------
export const PERK_DEFS = {
  coinBoost: { id: 'coinBoost', icon: '💰', name: 'Coin Magnet',       unit: '% battle coins', amount: 2, cap: 30 },
  vitality:  { id: 'vitality',  icon: '❤️', name: 'Iron Constitution', unit: '% starting HP',  amount: 1, cap: 15 }
};

export const REWARD_TRAILS = [
  { id: 'trail_ember',    name: 'Ember Trail',      icon: '🔥', color: '#f97316', color2: '#fde047' },
  { id: 'trail_frost',    name: 'Frostbite Trail',  icon: '❄️', color: '#38bdf8', color2: '#e0f2fe' },
  { id: 'trail_void',     name: 'Void Trail',       icon: '🌑', color: '#7c3aed', color2: '#0f172a' },
  { id: 'trail_toxic',    name: 'Toxic Trail',      icon: '☣️', color: '#84cc16', color2: '#14532d' },
  { id: 'trail_gold',     name: 'Royal Gold Trail', icon: '👑', color: '#facc15', color2: '#fff7ae' },
  { id: 'trail_sakura',   name: 'Sakura Trail',     icon: '🌸', color: '#f9a8d4', color2: '#fff1f2' },
  { id: 'trail_plasma',   name: 'Plasma Trail',     icon: '⚡', color: '#22d3ee', color2: '#e879f9' },
  { id: 'trail_storm',    name: 'Stormcloud Trail', icon: '⛈️', color: '#64748b', color2: '#fde047' },
  { id: 'trail_blood',    name: 'Crimson Trail',    icon: '🩸', color: '#dc2626', color2: '#450a0a' },
  { id: 'trail_rainbow',  name: 'Rainbow Trail',    icon: '🌈', color: 'rainbow', color2: '#ffffff' }
];

// Two alternating plans so neighbouring chains feel different.
// Plan A (even chains): coins, TITLE, fighter, perk, duplicate, then TITLE + trail
// Plan B (odd chains):  coins, element, TITLE, duplicate, epic fighter, then TITLE + perk
const PLAN_A = [['coins'], ['title'], ['fighter:Rare'], ['perk'], ['dupe'], ['title', 'cosmetic']];
const PLAN_B = [['coins'], ['element'], ['title'], ['dupe'], ['fighter:Epic'], ['title', 'perk']];

function planRewards(chainIdx, idx, total, tier) {
  if (tier.customRewards) return tier.customRewards;
  const plan = chainIdx % 2 === 0 ? PLAN_A : PLAN_B;
  const slots = idx === total - 1 ? plan[plan.length - 1] : plan[Math.min(idx, plan.length - 2)];
  const rewards = [{ type: 'coins', amount: tier.rewardCoins }];
  slots.forEach(slot => {
    const [kind, arg] = slot.split(':');
    if (kind === 'title') {
      rewards.push({ type: 'title', title: tier.rewardTitle });
    } else if (kind === 'fighter') {
      rewards.push({ type: 'fighter', rarity: arg || 'Rare' });
    } else if (kind === 'element') {
      rewards.push({ type: 'element' });
    } else if (kind === 'dupe') {
      rewards.push({ type: 'dupe', amount: 1 });
    } else if (kind === 'perk') {
      const perkId = Math.floor(chainIdx / 2) % 2 === 0 ? 'coinBoost' : 'vitality';
      rewards.push({ type: 'perk', perk: perkId, amount: PERK_DEFS[perkId].amount });
    } else if (kind === 'cosmetic') {
      const trail = REWARD_TRAILS[Math.floor(chainIdx / 2) % REWARD_TRAILS.length];
      rewards.push({ type: 'cosmetic', id: trail.id });
    }
  });
  return rewards;
}

export function getTrailById(id) {
  return REWARD_TRAILS.find(t => t.id === id) || null;
}

// Short human-readable text for one reward, e.g. "🧬 +1 Awakening Duplicate"
export function describeReward(r) {
  switch (r.type) {
    case 'coins':    return `🪙 ${Number(r.amount || 0).toLocaleString()} Coins`;
    case 'title':    return `👑 Title: “${r.title}”`;
    case 'fighter':  return `🎁 Free ${r.rarity} Fighter`;
    case 'element':  return '🧪 Free Element Unlock';
    case 'dupe':     return `🧬 +${r.amount || 1} Awakening Duplicate`;
    case 'perk': {
      const p = PERK_DEFS[r.perk];
      return p ? `${p.icon} Perk: +${r.amount}${p.unit}` : '⭐ Perk';
    }
    case 'cosmetic': {
      const t = getTrailById(r.id);
      return t ? `${t.icon} ${t.name}` : '✨ Cosmetic';
    }
    default: return '🎁 Bonus';
  }
}

// Non-coin rewards only (coins are shown separately in the UI)
export function describeBonusRewards(rewards) {
  return (rewards || []).filter(r => r.type !== 'coins').map(describeReward);
}

// Flatten all tiers into ACHIEVEMENTS so StorageService and notifications check every single tier seamlessly
export const ACHIEVEMENTS = EVOLVING_ACHIEVEMENTS.flatMap((chain, chainIdx) => {
  const totalTiers = chain.tiers.length;
  return chain.tiers.map((tier, idx) => {
    const isSingle = !!chain.noLevelUp || totalTiers === 1;
    const rankMeta = isSingle
      ? { rank: 'SECRET', label: 'SECRET ACHIEVEMENT', badge: '🕵️ SECRET', color: '#f43f5e', border: '#fb7185', glow: 'rgba(244, 63, 94, 0.65)' }
      : TIER_RANKS[Math.min(idx, TIER_RANKS.length - 1)];
    const roman = isSingle ? '' : (['I', 'II', 'III', 'IV', 'V', 'VI'][idx] || String(idx + 1));
    const rewards = tier.customRewards || planRewards(chainIdx, idx, totalTiers, tier);
    const titleReward = rewards.find(r => r.type === 'title');
    return {
      id: tier.id,
      chainId: chain.chainId,
      chainName: chain.chainName,
      category: chain.category,
      isSecret: !!chain.isSecret,
      noLevelUp: isSingle,
      tierIndex: idx,
      tierNumber: idx + 1,
      totalTiers,
      tierRoman: roman,
      tierRank: rankMeta.rank,
      tierLabel: rankMeta.label,
      tierBadge: rankMeta.badge,
      tierColor: rankMeta.color,
      tierBorder: rankMeta.border,
      tierGlow: rankMeta.glow,
      name: isSingle ? tier.name : `${chain.chainName} ${roman}: ${tier.name}`,
      title: isSingle ? tier.name : `${chain.chainName} ${roman}: ${tier.name}`,
      shortName: tier.name,
      description: tier.description,
      icon: tier.icon || chain.baseIcon,
      rewardCoins: tier.rewardCoins,
      rewardTitle: titleReward ? titleReward.title : (tier.rewardTitle || null),
      rewards,
      bonusRewardLabels: describeBonusRewards(rewards),
      titleColor: rankMeta.color,
      target: tier.target,
      getProgress: (state) => {
        const val = Math.max(0, Math.floor(chain.getValue(state) || 0));
        return {
          current: Math.min(tier.target, val),
          rawCurrent: val,
          target: tier.target
        };
      }
    };
  });
});

// Compute the current evolutionary state of a chain for the Trophy Room UI
export function getChainStatus(chain, state) {
  const unlockedSet = new Set((state && state.unlockedAchievements) || []);
  const tiers = ACHIEVEMENTS.filter(a => a.chainId === chain.chainId);
  const completedTiers = tiers.filter(t => unlockedSet.has(t.id));
  const nextTier = tiers.find(t => !unlockedSet.has(t.id)) || null;
  const activeTier = nextTier || tiers[tiers.length - 1];
  const isMaxed = !nextTier;
  const prog = activeTier.getProgress(state || {});
  const pct = Math.max(0, Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100)));

  return {
    chainId: chain.chainId,
    chainName: chain.chainName,
    category: chain.category,
    baseIcon: chain.baseIcon,
    isSecret: !!chain.isSecret,
    noLevelUp: !!chain.noLevelUp || tiers.length === 1,
    tiers,
    completedCount: completedTiers.length,
    totalTiers: tiers.length,
    isMaxed,
    activeTier,
    prog,
    pct,
    unlockedTitles: completedTiers.map(t => t.rewardTitle).filter(Boolean),
    totalCoinsEarned: completedTiers.reduce((sum, t) => sum + (t.rewardCoins || 0), 0)
  };
}
