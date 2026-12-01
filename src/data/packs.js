// Card Packs for Simbounce / OOO Tournament
export const PACKS = [
  {
    id: 'BASIC',
    name: 'Basic Pack',
    cost: 100,
    color: '#3b82f6',
    accentColor: '#60a5fa',
    bgGradient: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
    icon: '📦',
    description: 'Contains standard weapons, gear, and starting fighters!',
    isComingSoon: false
  },
  {
    id: 'MINECRAFT',
    name: 'Minecraft Pack',
    cost: 200,
    color: '#22c55e',
    accentColor: '#4ade80',
    bgGradient: 'linear-gradient(135deg, #14532d, #22c55e)',
    icon: '⛏️',
    description: 'Blocky legends, mobs, explosive creepers, and powerful bosses!',
    isComingSoon: false
  },
  {
    id: 'PVZ',
    name: 'PVZ Pack',
    cost: 250,
    color: '#eab308',
    accentColor: '#fde047',
    bgGradient: 'linear-gradient(135deg, #713f12, #eab308)',
    icon: '🌻',
    description: 'Powerful botanical warriors with automatic Plant Food bursts!',
    isComingSoon: false
  },
  {
    id: 'UNDERTALE',
    name: 'Undertale Pack',
    cost: 300,
    color: '#a855f7',
    accentColor: '#c084fc',
    bgGradient: 'linear-gradient(135deg, #581c87, #a855f7)',
    icon: '💀',
    description: 'Determined souls and mysterious underworld bosses!',
    isComingSoon: false
  },
  {
    id: 'DELTARUNE',
    name: 'Deltarune Pack',
    cost: 325,
    color: '#ec4899',
    accentColor: '#f472b6',
    bgGradient: 'linear-gradient(135deg, #0f172a, #701a75, #0284c7)',
    icon: '♠️',
    description: 'Dark World Lightners, Cyber World rulers, Jevil\'s Chaos & [[BIG SHOT]] Spamton NEO!',
    isComingSoon: false
  },
  {
    id: 'POKEMON',
    name: 'Pokémon Pack',
    cost: 350,
    color: '#ef4444',
    accentColor: '#f87171',
    bgGradient: 'linear-gradient(135deg, #991b1b, #ef4444)',
    icon: '🔴',
    description: 'Pocket monsters with elemental bursts, lightning zaps, and mega attacks!',
    isComingSoon: false
  },
  {
    id: 'MARIO',
    name: 'Mario Pack',
    cost: 350,
    color: '#dc2626',
    accentColor: '#ef4444',
    bgGradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
    icon: '🍄',
    description: 'Mushroom Kingdom heroes, fireballs, shells, and giant bosses!',
    isComingSoon: false
  }
];

export const RARITIES = {
  Common: { name: 'Common', color: '#94a3b8', weight: 55, border: '#64748b' },
  Rare: { name: 'Rare', color: '#3b82f6', weight: 30, border: '#2563eb' },
  Epic: { name: 'Epic', color: '#a855f7', weight: 12, border: '#7e22ce' },
  Legendary: { name: 'Legendary', color: '#eab308', weight: 3, border: '#ca8a04' }
};
