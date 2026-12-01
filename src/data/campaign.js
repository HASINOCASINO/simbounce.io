// Single Player CPU Campaign Data & Dimensional World Portals

import { CHARACTERS } from './characters.js';

export const WORLDS = [
  {
    id: 'BASIC',
    name: 'WORLD 1: BASIC ARENA',
    color: '#3b82f6',
    bgGradient: 'radial-gradient(circle at 50% 40%, #1e3a8a 0%, #0f172a 80%)',
    gridPattern: 'linear-gradient(rgba(59, 130, 246, 0.2) 2px, transparent 2px), linear-gradient(90deg, rgba(59, 130, 246, 0.2) 2px, transparent 2px)',
    icon: '🏆',
    portalName: 'Dimensional Warp Portal 🌀',
    themeDescription: 'Neon Cyber Brawler Arena'
  },
  {
    id: 'MINECRAFT',
    name: 'WORLD 2: MINECRAFT REALM',
    color: '#10b981',
    bgGradient: 'radial-gradient(circle at 50% 40%, #065f46 0%, #022c22 80%)',
    gridPattern: 'linear-gradient(rgba(16, 185, 129, 0.2) 2px, transparent 2px), linear-gradient(90deg, rgba(16, 185, 129, 0.2) 2px, transparent 2px)',
    icon: '⛏️',
    portalName: 'Nether Portal 🌀',
    themeDescription: 'Blocky Pixel Overworld & Nether'
  },
  {
    id: 'PVZ',
    name: 'WORLD 3: PVZ GARDEN',
    color: '#84cc16',
    bgGradient: 'radial-gradient(circle at 50% 40%, #3f6212 0%, #1a2e05 80%)',
    gridPattern: 'linear-gradient(rgba(132, 204, 22, 0.2) 2px, transparent 2px), linear-gradient(90deg, rgba(132, 204, 22, 0.2) 2px, transparent 2px)',
    icon: '🌻',
    portalName: 'Zen Garden Portal 🌀',
    themeDescription: 'Sunlit Botanical Lawn'
  },
  {
    id: 'UNDERTALE',
    name: 'WORLD 4: UNDERTALE CAVERNS',
    color: '#a855f7',
    bgGradient: 'radial-gradient(circle at 50% 40%, #581c87 0%, #1e1b4b 80%)',
    gridPattern: 'linear-gradient(rgba(168, 85, 247, 0.2) 2px, transparent 2px), linear-gradient(90deg, rgba(168, 85, 247, 0.2) 2px, transparent 2px)',
    icon: '💀',
    portalName: 'Underworld Portal 🌀',
    themeDescription: 'Underground Caverns & Judgment Hall'
  },
  {
    id: 'POKEMON',
    name: 'WORLD 5: POKÉMON REGION',
    color: '#ef4444',
    bgGradient: 'radial-gradient(circle at 50% 40%, #991b1b 0%, #450a0a 80%)',
    gridPattern: 'linear-gradient(rgba(239, 68, 68, 0.2) 2px, transparent 2px), linear-gradient(90deg, rgba(239, 68, 68, 0.2) 2px, transparent 2px)',
    icon: '🔴',
    portalName: 'Ultra Warp Portal 🌀',
    themeDescription: 'Pokéball Stadium & Volcano'
  },
  {
    id: 'MARIO',
    name: 'WORLD 6: MARIO KINGDOM',
    color: '#dc2626',
    bgGradient: 'radial-gradient(circle at 50% 40%, #991b1b 0%, #1e1b4b 80%)',
    gridPattern: 'linear-gradient(rgba(220, 38, 38, 0.2) 2px, transparent 2px), linear-gradient(90deg, rgba(220, 38, 38, 0.2) 2px, transparent 2px)',
    icon: '🍄',
    portalName: 'Warp Pipe Portal 🌀',
    themeDescription: 'Mushroom Kingdom Hills & Castles'
  },
  {
    id: 'DELTARUNE',
    name: 'WORLD 7: DELTARUNE DARK WORLD',
    color: '#ec4899',
    bgGradient: 'radial-gradient(circle at 50% 40%, #701a75 0%, #0f172a 80%)',
    gridPattern: 'linear-gradient(rgba(236, 72, 153, 0.22) 2px, transparent 2px), linear-gradient(90deg, rgba(56, 189, 248, 0.22) 2px, transparent 2px)',
    icon: '♠️',
    portalName: 'Dark Fountain Portal 🌀',
    themeDescription: 'Card Kingdom & Cyber City Neon Fountain'
  },
  {
    id: 'ENTITY',
    name: 'THE ENTITY',
    color: '#f43f5e',
    bgGradient: 'radial-gradient(circle at 50% 50%, #4c0519 0%, #1e1b4b 50%, #020617 95%)',
    gridPattern: 'linear-gradient(rgba(244, 63, 94, 0.24) 2px, transparent 2px), linear-gradient(90deg, rgba(168, 85, 247, 0.24) 2px, transparent 2px)',
    icon: '👁️',
    portalName: 'The Singularity 👁️',
    themeDescription: 'Omnipotent Final Boss — 10,000 HP Roster Gauntlet',
    isEntityWorld: true
  }
];

export function generateCampaignLevels() {
  const levels = [];
  let globalLvl = 1;

  // Responsive percentage coordinates (x, y) & 800x360 SVG coordinates (px, py)
  const nodePositions = [
    { x: 12, y: 65, px: 96,  py: 234 }, // Stage 1
    { x: 28, y: 35, px: 224, py: 126 }, // Stage 2
    { x: 44, y: 65, px: 352, py: 234 }, // Stage 3
    { x: 60, y: 35, px: 480, py: 126 }, // Horde Stage
    { x: 76, y: 65, px: 608, py: 234 }, // World Boss
    { x: 90, y: 48, px: 720, py: 172 }  // Warp Portal 🌀
  ];

  WORLDS.forEach((world, wIdx) => {
    if (world.id === 'ENTITY') {
      levels.push({
        level: globalLvl++,
        worldId: world.id,
        stageInWorld: 1,
        title: 'FINAL BOSS 👁️: THE ENTITY (10,000 HP)',
        isHorde: false,
        isBoss: true,
        isEntityRaid: true,
        isPortal: false,
        enemies: ['the_entity'],
        rewardCoins: 15000,
        description: 'THE OMNIPOTENT FINAL BOSS (10,000 HP)! Uses EVERY character\'s attack at once! When your fighter falls, choose another unlocked character to continue the fight! Defeat The Entity for 15,000 Coins!',
        pos: { x: 50, y: 50, px: 400, py: 180 }
      });
      return;
    }

    const worldChars = CHARACTERS.filter(c => c.pack === world.id);
    const legendaries = worldChars.filter(c => c.rarity === 'Legendary');
    const bossChar = legendaries.length > 0 ? legendaries[0] : (worldChars[worldChars.length - 1] || CHARACTERS[0]);

    // Stage 1
    const c1 = worldChars[0] || CHARACTERS[0];
    levels.push({
      level: globalLvl++,
      worldId: world.id,
      stageInWorld: 1,
      title: `STAGE 1: vs ${c1.name}`,
      isHorde: false,
      isBoss: false,
      isPortal: false,
      enemies: [c1.id],
      rewardCoins: 70 + globalLvl * 10,
      description: `Battle against ${c1.name} (${c1.rarity}) in ${world.name}!`,
      pos: nodePositions[0]
    });

    // Stage 2
    const c2 = worldChars[1] || c1;
    levels.push({
      level: globalLvl++,
      worldId: world.id,
      stageInWorld: 2,
      title: `STAGE 2: vs ${c2.name}`,
      isHorde: false,
      isBoss: false,
      isPortal: false,
      enemies: [c2.id],
      rewardCoins: 90 + globalLvl * 10,
      description: `Defeat ${c2.name} (${c2.rarity}) in ${world.name}!`,
      pos: nodePositions[1]
    });

    // Stage 3
    const c3 = worldChars[2] || c2;
    levels.push({
      level: globalLvl++,
      worldId: world.id,
      stageInWorld: 3,
      title: `STAGE 3: vs ${c3.name}`,
      isHorde: false,
      isBoss: false,
      isPortal: false,
      enemies: [c3.id],
      rewardCoins: 110 + globalLvl * 10,
      description: `Overcome ${c3.name} (${c3.rarity}) in ${world.name}!`,
      pos: nodePositions[2]
    });

    // Stage 4: Horde
    const hordeEnemies = [c1.id, c2.id, c3.id];
    levels.push({
      level: globalLvl++,
      worldId: world.id,
      stageInWorld: 4,
      title: `STAGE 4: ${world.name} SWARM HORDE!`,
      isHorde: true,
      isBoss: false,
      isPortal: false,
      enemies: hordeEnemies,
      rewardCoins: 180 + globalLvl * 15,
      description: `Survive a chaotic wave of 3 bouncing CPUs in ${world.name}!`,
      pos: nodePositions[3]
    });

    // Stage 5: World Boss
    levels.push({
      level: globalLvl++,
      worldId: world.id,
      stageInWorld: 5,
      title: `BOSS 👑: ${bossChar.name.toUpperCase()}`,
      isHorde: false,
      isBoss: true,
      isPortal: false,
      enemies: [bossChar.id],
      rewardCoins: 300 + globalLvl * 20,
      description: `Conquer World Boss ${bossChar.name} (${bossChar.rarity} - ${bossChar.hp} HP)!`,
      pos: nodePositions[4]
    });

    // Stage 6: Warp Portal Node
    const nextWorld = WORLDS[wIdx + 1];
    levels.push({
      level: globalLvl++,
      worldId: world.id,
      stageInWorld: 6,
      title: `WARP PORTAL 🌀 -> ${nextWorld ? nextWorld.name : 'VICTORY REALM'}`,
      isHorde: false,
      isBoss: false,
      isPortal: true,
      nextWorldId: nextWorld ? nextWorld.id : null,
      enemies: [bossChar.id],
      rewardCoins: 250,
      description: `Warp Portal to ${nextWorld ? nextWorld.name : 'the Ultimate Championship'}!`,
      pos: nodePositions[5]
    });
  });

  return levels;
}

