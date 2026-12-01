/* SimBounce Game Data, Progress & Inventory Manager */

const CHARACTER_REGISTRY = {
    'spear': {
        id: 'spear',
        name: 'Spear',
        avatar: '🗡️',
        pack: 'Basic',
        rarity: 'Common',
        baseDamage: 3,
        attackDesc: 'Throws a spear at the enemy pinning them to the wall',
        attackInterval: 1.8
    },
    'baseball_bat': {
        id: 'baseball_bat',
        name: 'Baseball Bat',
        avatar: '🏏',
        pack: 'Basic',
        rarity: 'Rare',
        baseDamage: 7,
        attackDesc: 'Charges bat & swings! Spawns ricocheting baseballs on battlefield',
        attackInterval: 2.2
    },
    'sniper': {
        id: 'sniper',
        name: 'Sniper',
        avatar: '🎯',
        pack: 'Basic',
        rarity: 'Epic',
        baseDamage: 11,
        attackDesc: 'Shoots high-damage sniper bullets with long cooldown between shots',
        attackInterval: 3.5
    },
    'tank': {
        id: 'tank',
        name: 'Tank',
        avatar: '💣',
        pack: 'Basic',
        rarity: 'Epic',
baseDamage: 10,
        attackDesc: 'Fires heavy explosive shells dealing 10 damage per shell',
        attackInterval: 2.8
    }
};

const ELEMENT_REGISTRY = {
    'fire': {
        id: 'fire',
        name: 'Fire',
        icon: '🔥',
        price: 20,
        desc: 'Deals 1 damage per tick every time user uses main attack for 7 ticks.',
        color: '#FF5252'
    },
    'wind': {
        id: 'wind',
        name: 'Wind',
        icon: '💨',
        price: 15,
        desc: 'Increases knockback for main attacks. (Cheaper)',
        color: '#B2FF59'
    },
    'water': {
        id: 'water',
        name: 'Water',
        icon: '🌊',
        price: 35,
        desc: 'Fills battlefield +5% per main attack. At 100%, enemy takes 3 drowning damage per tick. (Costs extra)',
        color: '#00E5FF'
    },
    'thunder': {
        id: 'thunder',
        name: 'Thunder',
        icon: '⚡',
        price: 35,
        desc: 'Enemy is stunned for 5 ticks taking 1 damage per tick on main attack hit. (Costs extra)',
        color: '#FFEE58'
    },
    'magic': {
        id: 'magic',
        name: 'Magic',
        icon: '✨',
        price: 75,
        desc: 'For every 20 damage dealt or taken, summons a 10 HP clone. (Very expensive)',
        color: '#E040FB'
    },
    'oozing': {
        id: 'oozing',
        name: 'Oozing',
        icon: '🧪',
        price: 70,
        desc: 'When user dies, splits into 4 clones with 15 HP each. (Very expensive)',
        color: '#76FF03'
    },
    'piercing': {
        id: 'piercing',
        name: 'Piercing',
        icon: '🗡️',
        price: 15,
        desc: 'Deals 10% more damage with main attacks. (Cheaper)',
        color: '#FFAB00'
    },
    'poison': {
        id: 'poison',
        name: 'Poison',
        icon: '☣️',
        price: 20,
        desc: 'Deals 1 damage per tick for 7 ticks on main attack (Green toxic visuals).',
        color: '#69F0AE'
    }
};

const CPU_PRESETS = {
    'spear_novice': {
        name: 'Spear Novice',
        character: 'spear',
        element: 'none',
        reward: 15
    },
    'slugger_bat': {
        name: 'Slugger Bat',
        character: 'baseball_bat',
        element: 'wind',
        reward: 30
    },
    'sniper_elite': {
        name: 'Sharpshooter Sniper',
        character: 'sniper',
        element: 'thunder',
        reward: 50
    },
    'tank_boss': {
        name: 'Heavy Tank Boss',
        character: 'tank',
        element: 'fire',
        reward: 100
    },
    'ultimate_squad': {
        name: 'CPU All-Stars Legion',
        isSquad: true,
        members: [
            { character: 'spear', element: 'thunder' },
            { character: 'baseball_bat', element: 'wind' },
            { character: 'sniper', element: 'piercing' },
            { character: 'tank', element: 'fire' }
        ],
        reward: 250
    }
};

class GameState {
    constructor() {
        this.loadState();
    }

    loadState() {
        const saved = localStorage.getItem('simbounce_save_v1');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.coins = data.coins !== undefined ? data.coins : 100;
                this.unlockedCharacters = data.unlockedCharacters || ['spear'];
                this.unlockedElements = data.unlockedElements || [];
                this.activeCharacter = data.activeCharacter || 'spear';
                this.activeElement = data.activeElement || 'none';
                return;
            } catch (e) {
                console.error("Failed to parse save data", e);
            }
        }

        // Default initial state
        this.coins = 100;
        this.unlockedCharacters = ['spear'];
        this.unlockedElements = [];
        this.activeCharacter = 'spear';
        this.activeElement = 'none';
        this.saveState();
    }

    saveState() {
        const data = {
            coins: this.coins,
            unlockedCharacters: this.unlockedCharacters,
            unlockedElements: this.unlockedElements,
            activeCharacter: this.activeCharacter,
            activeElement: this.activeElement
        };
        localStorage.setItem('simbounce_save_v1', JSON.stringify(data));
    }

    addCoins(amount) {
        this.coins += amount;
        this.saveState();
        sounds.playCoin();
        return this.coins;
    }

    spendCoins(amount) {
        if (this.coins >= amount) {
            this.coins -= amount;
            this.saveState();
            return true;
        }
        return false;
    }

    unlockCharacter(charId) {
        if (!this.unlockedCharacters.includes(charId)) {
            this.unlockedCharacters.push(charId);
            this.saveState();
        }
    }

    unlockElement(elemId) {
        if (!this.unlockedElements.includes(elemId)) {
            this.unlockedElements.push(elemId);
            this.saveState();
        }
    }

    setActiveCharacter(charId) {
        if (this.unlockedCharacters.includes(charId)) {
            this.activeCharacter = charId;
            this.saveState();
        }
    }

    setActiveElement(elemId) {
        if (elemId === 'none' || this.unlockedElements.includes(elemId)) {
            this.activeElement = elemId;
            this.saveState();
        }
    }

    rollPackDrop(packId) {
        if (packId !== 'basic') return null;

        // Basic Pack Drop Probabilities
        const rand = Math.random() * 100;
        if (rand < 50) return 'spear';          // Common 50%
        if (rand < 80) return 'baseball_bat';   // Rare 30%
        if (rand < 95) return 'sniper';         // Epic 15%
        return 'tank';                          // Epic 5%
    }
}

const gameStore = new GameState();
