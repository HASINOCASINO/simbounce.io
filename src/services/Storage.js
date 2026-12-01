import { CHARACTERS } from '../data/characters.js';
import { ELEMENTS } from '../data/elements.js';
import { ACHIEVEMENTS, PERK_DEFS, getTrailById } from '../data/achievements.js';

const STORAGE_KEY = 'simbounce_save_v1';

const BOUNTY_TEMPLATES = [
  { key: 'wins', icon: '🏆', title: 'Arena Gladiator', desc: 'Win 2 Battles in any mode', target: 2, rewardCoins: 250, rewardShards: 1 },
  { key: 'damage', icon: '💥', title: 'Heavy Hitter', desc: 'Deal 350 Damage to enemies', target: 350, rewardCoins: 220, rewardShards: 1 },
  { key: 'knockouts', icon: '💀', title: 'Ring Cleaner', desc: 'Knock out 3 enemy fighters', target: 3, rewardCoins: 240, rewardShards: 1 },
  { key: 'powerups', icon: '📦', title: 'Supply Raider', desc: 'Collect 2 Arena Powerup Crates', target: 2, rewardCoins: 200, rewardShards: 1 },
  { key: 'reactions', icon: '🧪', title: 'Elemental Alchemist', desc: 'Trigger 2 Elemental Reactions', target: 2, rewardCoins: 280, rewardShards: 2 },
  { key: 'secondaries', icon: '⚡', title: 'Signature Specialist', desc: 'Use Secondary Abilities 3 times', target: 3, rewardCoins: 210, rewardShards: 1 },
  { key: 'parries', icon: '🛡️', title: 'Perfect Deflector', desc: 'Parry 2 enemy projectiles', target: 2, rewardCoins: 300, rewardShards: 2 },
  { key: 'bosses', icon: '👑', title: 'Boss Hunter', desc: 'Defeat 1 Boss fighter', target: 1, rewardCoins: 350, rewardShards: 2 }
];

const DEFAULT_SAVE = {
  coins: 300,
  lifetimeCoinsEarned: 300,
  shards: 0,
  unlockedCharacters: ['brawler'],
  characterDuplicates: {}, // { charId: duplicateCount }
  equippedElements: {}, // { charId: elementId }
  unlockedElements: [],
  elementLevels: {}, // { elementId: 2 | 3 }
  campaignLevel: 0,
  campaignSequentialV1: true,
  campaignStars: {}, // { [levelNum]: 1 | 2 | 3 }
  activeBounties: [],
  entityBestDamage: 0,
  bestEndlessWave: 0,
  bossRushCleared: false,
  totalWins: 0,
  tournamentWins: 0,
  packsOpened: 0,
  totalDamageDealt: 0,
  totalKnockouts: 0,
  totalParries: 0,
  totalPowerupsCollected: 0,
  totalElementalReactions: 0,
  totalSecondaryUses: 0,
  bossesDefeatedTotal: 0,
  secretCheaterUnlocked: false,
  unlockedAchievements: [],
  rewardClaims: [], // achievement ids whose bonus rewards were already granted
  ownedCosmetics: [], // unlocked trail ids
  equippedTrail: null,
  perkCoinBoost: 0, // permanent % bonus on battle coins
  perkVitality: 0, // permanent % bonus on starting HP
  equippedTitle: 'Rookie Bouncer',
  bgmMuted: false,
  sfxVolume: 0.85,
  bgmVolume: 0.65
};

export class StorageService {
  static _rollBounty(excludeKeys = []) {
    const pool = BOUNTY_TEMPLATES.filter(b => !excludeKeys.includes(b.key));
    const pick = (pool.length ? pool : BOUNTY_TEMPLATES)[Math.floor(Math.random() * (pool.length || BOUNTY_TEMPLATES.length))];
    return {
      id: `${pick.key}_${Math.random().toString(36).slice(2, 7)}`,
      key: pick.key,
      icon: pick.icon,
      title: pick.title,
      desc: pick.desc,
      target: pick.target,
      progress: 0,
      coins: pick.rewardCoins,
      rewardCoins: pick.rewardCoins,
      shards: pick.rewardShards,
      rewardShards: pick.rewardShards
    };
  }

  static _ensureBounties(list) {
    const arr = Array.isArray(list)
      ? list
          .filter(b => b && b.key && typeof b.target === 'number')
          .map(b => ({
            ...b,
            progress: typeof b.progress === 'number' ? b.progress : 0,
            coins: b.rewardCoins || b.coins || 200,
            rewardCoins: b.rewardCoins || b.coins || 200,
            shards: b.rewardShards ?? b.shards ?? 1,
            rewardShards: b.rewardShards ?? b.shards ?? 1
          }))
      : [];
    while (arr.length < 3) {
      arr.push(this._rollBounty(arr.map(x => x.key)));
    }
    return arr.slice(0, 3);
  }

  static load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initialSave = {
          ...DEFAULT_SAVE,
          characterDuplicates: {},
          equippedElements: {},
          elementLevels: {},
          campaignStars: {},
          activeBounties: this._ensureBounties([]),
          unlockedAchievements: [],
          rewardClaims: [],
          ownedCosmetics: []
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(initialSave));
        } catch (_) {}
        return initialSave;
      }
      const data = JSON.parse(raw);
      let needsSave = false;
      if (!data.campaignSequentialV1) {
        data.campaignLevel = data.unlockedEverything ? 100 : 0;
        data.campaignSequentialV1 = true;
        needsSave = true;
      }
      const hadValidBounties = Array.isArray(data.activeBounties) &&
        data.activeBounties.length === 3 &&
        data.activeBounties.every(b => b && b.key && typeof b.target === 'number' && typeof b.coins === 'number');
      const ensuredBounties = this._ensureBounties(data.activeBounties);
      if (!hadValidBounties) {
        data.activeBounties = ensuredBounties;
        needsSave = true;
      }
      if (needsSave) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (_) {}
      }
      return {
        ...DEFAULT_SAVE,
        ...data,
        lifetimeCoinsEarned: typeof data.lifetimeCoinsEarned === 'number'
          ? Math.max(data.lifetimeCoinsEarned, data.coins || 0)
          : Math.max(300, data.coins || 0),
        shards: typeof data.shards === 'number' ? data.shards : 0,
        campaignLevel: typeof data.campaignLevel === 'number' ? data.campaignLevel : 0,
        campaignSequentialV1: true,
        campaignStars: { ...(data.campaignStars || {}) },
        activeBounties: ensuredBounties,
        entityBestDamage: typeof data.entityBestDamage === 'number' ? data.entityBestDamage : 0,
        bestEndlessWave: typeof data.bestEndlessWave === 'number' ? data.bestEndlessWave : 0,
        totalWins: typeof data.totalWins === 'number' ? data.totalWins : 0,
        tournamentWins: typeof data.tournamentWins === 'number' ? data.tournamentWins : 0,
        packsOpened: typeof data.packsOpened === 'number' ? data.packsOpened : 0,
        totalDamageDealt: typeof data.totalDamageDealt === 'number' ? data.totalDamageDealt : 0,
        totalKnockouts: typeof data.totalKnockouts === 'number' ? data.totalKnockouts : 0,
        totalParries: typeof data.totalParries === 'number' ? data.totalParries : 0,
        totalPowerupsCollected: typeof data.totalPowerupsCollected === 'number' ? data.totalPowerupsCollected : 0,
        totalElementalReactions: typeof data.totalElementalReactions === 'number' ? data.totalElementalReactions : 0,
        totalSecondaryUses: typeof data.totalSecondaryUses === 'number' ? data.totalSecondaryUses : 0,
        bossesDefeatedTotal: typeof data.bossesDefeatedTotal === 'number' ? data.bossesDefeatedTotal : 0,
        sfxVolume: typeof data.sfxVolume === 'number' ? Math.max(0, Math.min(1, data.sfxVolume)) : 0.85,
        bgmVolume: typeof data.bgmVolume === 'number' ? Math.max(0, Math.min(1, data.bgmVolume)) : 0.65,
        bossRushCleared: !!data.bossRushCleared,
        characterDuplicates: { ...(data.characterDuplicates || {}) },
        equippedElements: { ...(data.equippedElements || {}) },
        elementLevels: { ...(data.elementLevels || {}) },
        unlockedAchievements: Array.from(new Set(data.unlockedAchievements || [])),
        rewardClaims: Array.from(new Set(data.rewardClaims || [])),
        ownedCosmetics: Array.from(new Set(data.ownedCosmetics || [])),
        equippedTrail: typeof data.equippedTrail === 'string' ? data.equippedTrail : null,
        perkCoinBoost: typeof data.perkCoinBoost === 'number' ? data.perkCoinBoost : 0,
        perkVitality: typeof data.perkVitality === 'number' ? data.perkVitality : 0,
        unlockedCharacters: Array.from(new Set(['brawler', ...(data.unlockedCharacters || [])]))
      };
    } catch (e) {
      console.warn('Failed to load save data, using defaults:', e);
      return {
        ...DEFAULT_SAVE,
        characterDuplicates: {},
        equippedElements: {},
        elementLevels: {},
        campaignStars: {},
        activeBounties: this._ensureBounties([]),
        unlockedAchievements: [],
        rewardClaims: [],
        ownedCosmetics: []
      };
    }
  }

  static save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save data:', e);
    }
  }

  static getCoins() {
    return this.load().coins;
  }

  static getShards() {
    const save = this.load();
    return save.shards || 0;
  }

  static addShards(amount) {
    const save = this.load();
    save.shards = Math.max(0, (save.shards || 0) + Math.floor(amount || 0));
    this.save(save);
    return save.shards;
  }

  static spendShards(amount) {
    const save = this.load();
    if ((save.shards || 0) < amount) return false;
    save.shards -= amount;
    this.save(save);
    return true;
  }

  static craftFighterWithShards(charId, shardCost = 5, maxPossible = false) {
    const save = this.load();
    const char = CHARACTERS.find(c => c.id === charId);
    if (!char) return { success: false, reason: 'INVALID' };
    if ((save.shards || 0) < shardCost) {
      return { success: false, reason: 'SHARDS' };
    }
    const alreadyUnlocked = charId === 'brawler' || save.unlockedEverything || save.unlockedCharacters.includes(charId);
    if (!save.characterDuplicates) save.characterDuplicates = {};

    if (!maxPossible) {
      save.shards -= shardCost;
      if (alreadyUnlocked) {
        save.characterDuplicates[charId] = (save.characterDuplicates[charId] || 0) + 1;
        if (!save.unlockedCharacters.includes(charId)) save.unlockedCharacters.push(charId);
        this.save(save);
        return { success: true, isDuplicate: true, countAdded: 1, duplicateCount: save.characterDuplicates[charId], boost: this.getCharacterBoost(charId) };
      } else {
        save.unlockedCharacters.push(charId);
        this.save(save);
        return { success: true, isDuplicate: false, countAdded: 1, duplicateCount: 0, boost: this.getCharacterBoost(charId) };
      }
    }

    // Shift+Click: spend max possible shards!
    let dupesAdded = 0;
    let unlockedNow = false;
    if (!alreadyUnlocked) {
      save.shards -= shardCost;
      save.unlockedCharacters.push(charId);
      unlockedNow = true;
    }
    const dupeCost = 4;
    const maxDupes = Math.floor((save.shards || 0) / dupeCost);
    if (maxDupes > 0) {
      save.shards -= maxDupes * dupeCost;
      save.characterDuplicates[charId] = (save.characterDuplicates[charId] || 0) + maxDupes;
      dupesAdded = maxDupes;
    }
    if (!save.unlockedCharacters.includes(charId)) save.unlockedCharacters.push(charId);
    this.save(save);
    return {
      success: true,
      isDuplicate: !unlockedNow || dupesAdded > 0,
      unlockedNow,
      countAdded: dupesAdded,
      duplicateCount: save.characterDuplicates[charId] || 0,
      boost: this.getCharacterBoost(charId)
    };
  }

  // Bonus coins added by the Coin Magnet perk since the last resetBonusCoins() call
  static bonusCoinsThisMatch = 0;

  static resetBonusCoins() {
    this.bonusCoinsThisMatch = 0;
  }

  static addCoins(amount, opts = {}) {
    const save = this.load();
    let total = amount;
    if (amount > 0 && !opts.noBoost && save.perkCoinBoost > 0) {
      const bonus = Math.round(amount * save.perkCoinBoost / 100);
      total += bonus;
      this.bonusCoinsThisMatch += bonus;
    }
    save.coins += total;
    if (total > 0) {
      save.lifetimeCoinsEarned = (save.lifetimeCoinsEarned || 0) + total;
    }
    this.save(save);
    return save.coins;
  }

  static spendCoins(amount) {
    const save = this.load();
    if (save.coins < amount) return false;
    save.coins -= amount;
    this.save(save);
    return true;
  }

  static isCharacterUnlocked(id) {
    if (id === 'brawler') return true;
    const save = this.load();
    if (id === 'the_entity') return save.unlockedCharacters.includes('the_entity');
    if (save.unlockedEverything) return true;
    return save.unlockedCharacters.includes(id);
  }

  static unlockCharacter(id) {
    const save = this.load();
    const alreadyUnlocked = id === 'brawler' || save.unlockedEverything || save.unlockedCharacters.includes(id);
    if (!save.characterDuplicates) save.characterDuplicates = {};
    save.packsOpened = (save.packsOpened || 0) + 1;

    if (alreadyUnlocked) {
      save.characterDuplicates[id] = (save.characterDuplicates[id] || 0) + 1;
      save.shards = (save.shards || 0) + 1;
      if (!save.unlockedCharacters.includes(id)) {
        save.unlockedCharacters.push(id);
      }
      this.save(save);
      return {
        isDuplicate: true,
        duplicateCount: save.characterDuplicates[id],
        shardsEarned: 1,
        boost: this.getCharacterBoost(id)
      };
    } else {
      save.unlockedCharacters.push(id);
      this.save(save);
      return {
        isDuplicate: false,
        duplicateCount: 0,
        boost: this.getCharacterBoost(id)
      };
    }
  }

  static getCharacterDuplicates(charId) {
    const save = this.load();
    return (save.characterDuplicates && save.characterDuplicates[charId]) || 0;
  }

  static getCharacterBoost(charId) {
    const char = CHARACTERS.find(c => c.id === charId);
    const dupes = this.getCharacterDuplicates(charId);
    const isLegendary = char && char.rarity === 'Legendary';
    const ratePerDupe = isLegendary ? 0.25 : 0.05;
    const rawBoost = dupes * ratePerDupe;

    // Damage is uncapped; Speed is capped at +15%; Cooldown reduction is capped at 10%
    const damageFraction = rawBoost;
    const speedFraction = Math.min(0.15, rawBoost);
    const cooldownFraction = Math.min(0.10, rawBoost);
    const isAwakened = dupes >= 5;

    return {
      dupes,
      isAwakened,
      ratePerDupe,
      rawBoost,
      damageBoost: Math.round(damageFraction * 100),
      speedBoost: Math.round(speedFraction * 100),
      cooldownBoost: Math.round(cooldownFraction * 100),
      damageMult: 1 + damageFraction,
      speedMult: 1 + speedFraction,
      cooldownMult: 1 - cooldownFraction
    };
  }

  static isBgmMuted() {
    return !!this.load().bgmMuted;
  }

  static setBgmMuted(muted) {
    const save = this.load();
    save.bgmMuted = !!muted;
    this.save(save);
    return save.bgmMuted;
  }

  static getSfxVolume() {
    const v = this.load().sfxVolume;
    return typeof v === 'number' ? Math.max(0, Math.min(1, v)) : 0.85;
  }

  static setSfxVolume(vol) {
    const save = this.load();
    save.sfxVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    this.save(save);
    return save.sfxVolume;
  }

  static getBgmVolume() {
    const v = this.load().bgmVolume;
    return typeof v === 'number' ? Math.max(0, Math.min(1, v)) : 0.65;
  }

  static setBgmVolume(vol) {
    const save = this.load();
    save.bgmVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    this.save(save);
    return save.bgmVolume;
  }

  static getEquippedElement(charId) {
    return this.load().equippedElements[charId] || null;
  }

  static setEquippedElement(charId, elementId) {
    const save = this.load();
    if (elementId) {
      save.equippedElements[charId] = elementId;
    } else {
      delete save.equippedElements[charId];
    }
    this.save(save);
  }

  static isElementUnlocked(elementId) {
    const save = this.load();
    if (save.unlockedEverything) return true;
    return save.unlockedElements.includes(elementId);
  }

  static unlockElement(elementId) {
    const save = this.load();
    if (!save.unlockedElements.includes(elementId)) {
      save.unlockedElements.push(elementId);
      this.save(save);
    }
  }

  static getElementLevel(elementId) {
    const save = this.load();
    if (save.unlockedEverything) return Math.max((save.elementLevels && save.elementLevels[elementId]) || 1, 3);
    return (save.elementLevels && save.elementLevels[elementId]) || 1;
  }

  static upgradeElement(elementId, cost = 600, shardCost = 0, maxPossible = false) {
    const save = this.load();
    let curLvl = (save.elementLevels && save.elementLevels[elementId]) || 1;
    if (curLvl >= 3) {
      return { success: false, reason: 'MAX_LEVEL' };
    }
    const elem = ELEMENTS[elementId];
    if (!save.elementLevels) save.elementLevels = {};

    const stepUpgrade = () => {
      const nextLvl = curLvl + 1;
      const reqCoins = nextLvl === 3 ? (elem?.ascendCost || cost) : (elem?.forgeCost || cost);
      const reqShards = nextLvl === 3 ? (elem?.ascendShardCost ?? shardCost ?? 3) : 0;
      if (save.coins < reqCoins) return { ok: false, reason: 'COINS' };
      if ((save.shards || 0) < reqShards) return { ok: false, reason: 'SHARDS' };
      save.coins -= reqCoins;
      if (reqShards > 0) save.shards -= reqShards;
      curLvl = nextLvl;
      save.elementLevels[elementId] = curLvl;
      return { ok: true };
    };

    const first = stepUpgrade();
    if (!first.ok) {
      return { success: false, reason: first.reason };
    }
    if (maxPossible && curLvl < 3) {
      stepUpgrade();
    }
    this.save(save);
    return { success: true, level: curLvl };
  }

  static getBounties() {
    const save = this.load();
    return this._ensureBounties(save.activeBounties);
  }

  static _progressBounties(save, delta = {}) {
    save.activeBounties = this._ensureBounties(save.activeBounties);
    save.activeBounties.forEach(b => {
      const inc = delta[b.key] || 0;
      if (inc > 0 && b.progress < b.target) {
        b.progress = Math.min(b.target, b.progress + Math.round(inc));
      }
    });
  }

  static claimBounty(slotIndex) {
    const save = this.load();
    save.activeBounties = this._ensureBounties(save.activeBounties);
    const b = save.activeBounties[slotIndex];
    if (!b || b.progress < b.target) return { success: false };
    const coins = b.rewardCoins || b.coins || 200;
    const shards = b.rewardShards ?? b.shards ?? 1;
    save.coins = (save.coins || 0) + coins;
    save.lifetimeCoinsEarned = (save.lifetimeCoinsEarned || 0) + coins;
    save.shards = (save.shards || 0) + shards;
    const otherKeys = save.activeBounties.filter((_, idx) => idx !== slotIndex).map(x => x.key);
    save.activeBounties[slotIndex] = this._rollBounty([...otherKeys, b.key]);
    this.save(save);
    return { success: true, coins, shards, title: b.title };
  }

  static rerollBounty(slotIndex) {
    const save = this.load();
    save.activeBounties = this._ensureBounties(save.activeBounties);
    const b = save.activeBounties[slotIndex];
    if (!b) return { success: false };
    const otherKeys = save.activeBounties.filter((_, idx) => idx !== slotIndex).map(x => x.key);
    save.activeBounties[slotIndex] = this._rollBounty([...otherKeys, b.key]);
    this.save(save);
    return { success: true };
  }

  static getStageStars(levelNum) {
    const save = this.load();
    if (save.unlockedEverything) return 3;
    return (save.campaignStars && save.campaignStars[levelNum]) || 0;
  }

  static recordStageStars(levelNum, stars) {
    const save = this.load();
    if (!save.campaignStars) save.campaignStars = {};
    const prev = save.campaignStars[levelNum] || 0;
    const next = Math.max(prev, Math.min(3, Math.max(1, Math.floor(stars || 1))));
    const bonusCoins = next > prev ? (next - prev) * 40 : 0;
    const bonusShards = (next === 3 && prev < 3) ? 1 : 0;
    save.campaignStars[levelNum] = next;
    if (bonusCoins > 0) {
      save.coins = (save.coins || 0) + bonusCoins;
      save.lifetimeCoinsEarned = (save.lifetimeCoinsEarned || 0) + bonusCoins;
    }
    if (bonusShards > 0) {
      save.shards = (save.shards || 0) + bonusShards;
    }
    this.save(save);
    return { stars: next, prevStars: prev, bonusCoins, bonusShards };
  }

  static getTotalCampaignStars() {
    const save = this.load();
    if (save.unlockedEverything) return 108;
    return Object.values(save.campaignStars || {}).reduce((sum, s) => sum + (Number(s) || 0), 0);
  }

  static getBestEndlessWave() {
    return this.load().bestEndlessWave || 0;
  }

  static recordEndlessWave(wave) {
    const save = this.load();
    const w = Math.max(0, Math.floor(wave || 0));
    const prev = save.bestEndlessWave || 0;
    const isNewRecord = w > prev;
    if (isNewRecord) {
      save.bestEndlessWave = w;
      this.save(save);
    }
    return { wave: w, bestWave: Math.max(prev, w), isNewRecord };
  }

  static isBossRushCleared() {
    return !!this.load().bossRushCleared;
  }

  static setBossRushCleared() {
    const save = this.load();
    save.bossRushCleared = true;
    this.save(save);
  }

  static recordWin() {
    const save = this.load();
    save.totalWins = (save.totalWins || 0) + 1;
    this._progressBounties(save, { wins: 1 });
    this.save(save);
    return save.totalWins;
  }

  static recordTournamentWin() {
    const save = this.load();
    save.tournamentWins = (save.tournamentWins || 0) + 1;
    save.totalWins = (save.totalWins || 0) + 1;
    this._progressBounties(save, { wins: 1 });
    this.save(save);
    return save.tournamentWins;
  }

  static recordCombatStats(delta = {}) {
    const save = this.load();
    if (delta.damage) save.totalDamageDealt = (save.totalDamageDealt || 0) + Math.max(0, Math.round(delta.damage));
    if (delta.knockouts) save.totalKnockouts = (save.totalKnockouts || 0) + Math.max(0, Math.round(delta.knockouts));
    if (delta.parries) save.totalParries = (save.totalParries || 0) + Math.max(0, Math.round(delta.parries));
    if (delta.powerups) save.totalPowerupsCollected = (save.totalPowerupsCollected || 0) + Math.max(0, Math.round(delta.powerups));
    if (delta.reactions) save.totalElementalReactions = (save.totalElementalReactions || 0) + Math.max(0, Math.round(delta.reactions));
    if (delta.secondaries) save.totalSecondaryUses = (save.totalSecondaryUses || 0) + Math.max(0, Math.round(delta.secondaries));
    if (delta.bosses) save.bossesDefeatedTotal = (save.bossesDefeatedTotal || 0) + Math.max(0, Math.round(delta.bosses));
    this._progressBounties(save, delta);
    this.save(save);
    return save;
  }

  static unlockSecretCheater() {
    const save = this.load();
    if (!save.secretCheaterUnlocked) {
      save.secretCheaterUnlocked = true;
      this.save(save);
    }
    return true;
  }

  static getEquippedTitle() {
    const save = this.load();
    const raw = save.equippedTitle;
    if (!raw || typeof raw !== 'string') return 'Rookie Bouncer';
    const byAchId = ACHIEVEMENTS.find(a => a.id === raw);
    if (byAchId && byAchId.rewardTitle) return byAchId.rewardTitle;
    return raw;
  }

  static setEquippedTitle(titleOrId) {
    const save = this.load();
    const byAchId = ACHIEVEMENTS.find(a => a.id === titleOrId);
    save.equippedTitle = (byAchId && byAchId.rewardTitle) ? byAchId.rewardTitle : (titleOrId || 'Rookie Bouncer');
    this.save(save);
    return save.equippedTitle;
  }

  // --- Reward Helpers ---
  static _pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  static _grantDupe(save, amount) {
    if (!save.characterDuplicates) save.characterDuplicates = {};
    const owned = save.unlockedEverything
      ? CHARACTERS.filter(c => !c.secretOnly).map(c => c.id)
      : save.unlockedCharacters;
    let pool = owned.filter(id => id !== 'brawler' && id !== 'the_entity' && CHARACTERS.some(c => c.id === id));
    if (pool.length === 0) pool = ['brawler'];
    const id = this._pick(pool);
    save.characterDuplicates[id] = (save.characterDuplicates[id] || 0) + amount;
    save.shards = (save.shards || 0) + amount;
    const char = CHARACTERS.find(c => c.id === id);
    return `🧬 +${amount} Duplicate for ${char ? char.name : id} (+${amount} 💎)`;
  }

  // Applies one reward to the (already loaded) save object and returns a short description.
  static _applyReward(save, r) {
    switch (r.type) {
      case 'title':
        return null; // titles are granted by being in the unlocked set; nothing to store
      case 'fighter': {
        const owned = new Set(save.unlockedCharacters);
        const eligible = c => !c.secretOnly && c.id !== 'the_entity' && !owned.has(c.id);
        const order = r.rarity === 'Epic' ? ['Epic', 'Rare', 'Common'] : ['Rare', 'Common', 'Epic'];
        if (!save.unlockedEverything) {
          for (const rarity of order) {
            const pool = CHARACTERS.filter(c => eligible(c) && c.rarity === rarity);
            if (pool.length) {
              const pick = this._pick(pool);
              save.unlockedCharacters.push(pick.id);
              return `🎁 Free Fighter: ${pick.name} (${pick.rarity})`;
            }
          }
        }
        return this._grantDupe(save, 1);
      }
      case 'element': {
        const pool = Object.keys(ELEMENTS).filter(k => !save.unlockedElements.includes(k));
        if (!save.unlockedEverything && pool.length) {
          const id = this._pick(pool);
          save.unlockedElements.push(id);
          const el = ELEMENTS[id];
          return `🧪 Element Unlocked: ${el && el.name ? el.name : id}`;
        }
        save.coins = (save.coins || 0) + 500;
        save.lifetimeCoinsEarned = (save.lifetimeCoinsEarned || 0) + 500;
        return '🧪 All elements owned: +500 🪙 instead';
      }
      case 'dupe':
        return this._grantDupe(save, r.amount || 1);
      case 'perk': {
        const def = PERK_DEFS[r.perk];
        if (!def) return null;
        const key = r.perk === 'coinBoost' ? 'perkCoinBoost' : 'perkVitality';
        save[key] = Math.min(def.cap, (save[key] || 0) + (r.amount || def.amount));
        return `${def.icon} ${def.name}: now +${save[key]}${def.unit}`;
      }
      case 'cosmetic': {
        if (!Array.isArray(save.ownedCosmetics)) save.ownedCosmetics = [];
        const trail = getTrailById(r.id);
        if (!trail) return null;
        if (!save.ownedCosmetics.includes(trail.id)) save.ownedCosmetics.push(trail.id);
        if (!save.equippedTrail) save.equippedTrail = trail.id;
        return `${trail.icon} ${trail.name} unlocked`;
      }
      default:
        return null;
    }
  }

  static checkAndUnlockAchievements() {
    const save = this.load();
    if (!save.unlockedAchievements) save.unlockedAchievements = [];
    if (!Array.isArray(save.rewardClaims)) save.rewardClaims = [];
    const newlyUnlocked = [];
    let dirty = false;

    for (const ach of ACHIEVEMENTS) {
      const alreadyUnlocked = save.unlockedAchievements.includes(ach.id);
      if (alreadyUnlocked) {
        // Retroactive claim: tiers unlocked before the varied-reward system only ever paid coins + title.
        if (save.rewardClaims.includes(ach.id)) continue;
        save.rewardClaims.push(ach.id);
        dirty = true;
        const retro = [];
        for (const r of ach.rewards || []) {
          if (r.type === 'coins') continue;
          const text = this._applyReward(save, r);
          if (text) retro.push(text);
        }
        if (retro.length) newlyUnlocked.push({ ...ach, grantedRewards: retro, retroactive: true });
        continue;
      }

      const prog = ach.getProgress(save);
      if (prog.current >= prog.target) {
        dirty = true;
        save.unlockedAchievements.push(ach.id);
        save.rewardClaims.push(ach.id);
        const coins = ach.rewardCoins || 0;
        save.coins = (save.coins || 0) + coins;
        save.lifetimeCoinsEarned = (save.lifetimeCoinsEarned || 0) + coins;
        if (ach.rewardTitle && (!save.equippedTitle || save.equippedTitle === 'Rookie Bouncer' || ach.id === 'you_cheater')) {
          save.equippedTitle = ach.rewardTitle;
        }
        const granted = [];
        for (const r of ach.rewards || []) {
          if (r.type === 'coins') continue;
          if (r.type === 'title') { granted.push(`👑 Title: "${r.title}"`); continue; }
          const text = this._applyReward(save, r);
          if (text) granted.push(text);
        }
        newlyUnlocked.push({ ...ach, grantedRewards: granted, retroactive: false });
      }
    }

    if (dirty) {
      this.save(save);
    }
    return newlyUnlocked;
  }

  // --- Perks & Cosmetics ---
  static getPerks() {
    const save = this.load();
    return {
      coinBoost: save.perkCoinBoost || 0,
      vitality: save.perkVitality || 0
    };
  }

  static getOwnedTrails() {
    const save = this.load();
    return Array.isArray(save.ownedCosmetics) ? save.ownedCosmetics : [];
  }

  static getEquippedTrailId() {
    const save = this.load();
    const id = save.equippedTrail;
    return id && (save.ownedCosmetics || []).includes(id) ? id : null;
  }

  static setEquippedTrail(id) {
    const save = this.load();
    if (!id) {
      save.equippedTrail = null;
    } else if ((save.ownedCosmetics || []).includes(id)) {
      save.equippedTrail = id;
    }
    this.save(save);
    return save.equippedTrail;
  }

  static getCampaignLevel() {
    const save = this.load();
    if (save.unlockedEverything) return 100;
    return typeof save.campaignLevel === 'number' ? save.campaignLevel : 0;
  }

  static completeCampaignStage(stageLevel) {
    const save = this.load();
    if (save.unlockedEverything) return 100;
    const current = typeof save.campaignLevel === 'number' ? save.campaignLevel : 0;
    // Strictly sequential: a stage only unlocks the next stage if you just beat the current frontier stage (current + 1)
    if (stageLevel === current + 1) {
      save.campaignLevel = stageLevel;
      this.save(save);
    }
    return save.campaignLevel;
  }

  static setCampaignLevel(lvl) {
    return this.completeCampaignStage(lvl);
  }

  static getEntityBestDamage() {
    const best = this.load().entityBestDamage;
    return typeof best === 'number' ? best : 0;
  }

  static recordEntityDamage(damage) {
    const save = this.load();
    const rounded = Math.max(0, Math.floor(damage || 0));
    const prevBest = typeof save.entityBestDamage === 'number' ? save.entityBestDamage : 0;
    const isNewRecord = rounded > prevBest;
    if (isNewRecord) {
      save.entityBestDamage = rounded;
      this.save(save);
    }
    return {
      damage: rounded,
      bestDamage: Math.max(prevBest, rounded),
      isNewRecord
    };
  }

  static unlockEverything() {
    const save = this.load();
    const hadEntity = Array.isArray(save.unlockedCharacters) && save.unlockedCharacters.includes('the_entity');
    save.coins = 999999;
    save.lifetimeCoinsEarned = Math.max(save.lifetimeCoinsEarned || 0, 999999);
    save.shards = 999;
    save.campaignLevel = 100;
    save.unlockedEverything = true;
    save.unlockedCharacters = CHARACTERS.filter(c => !c.secretOnly).map(c => c.id);
    if (hadEntity && !save.unlockedCharacters.includes('the_entity')) {
      save.unlockedCharacters.push('the_entity');
    }
    save.unlockedElements = Object.keys(ELEMENTS);
    save.elementLevels = {};
    Object.keys(ELEMENTS).forEach(k => { save.elementLevels[k] = 3; });
    this.save(save);
    return save;
  }

  static resetProgress() {
    const bgmMuted = this.isBgmMuted();
    const sfxVolume = this.getSfxVolume();
    const bgmVolume = this.getBgmVolume();
    const freshSave = {
      coins: 300,
      lifetimeCoinsEarned: 300,
      shards: 0,
      unlockedCharacters: ['brawler'],
      characterDuplicates: {},
      equippedElements: {},
      unlockedElements: [],
      elementLevels: {},
      campaignLevel: 0,
      campaignSequentialV1: true,
      campaignStars: {},
      activeBounties: this._ensureBounties([]),
      entityBestDamage: 0,
      bestEndlessWave: 0,
      bossRushCleared: false,
      totalWins: 0,
      tournamentWins: 0,
      packsOpened: 0,
      totalDamageDealt: 0,
      totalKnockouts: 0,
      totalParries: 0,
      totalPowerupsCollected: 0,
      totalElementalReactions: 0,
      totalSecondaryUses: 0,
      bossesDefeatedTotal: 0,
      secretCheaterUnlocked: false,
      unlockedAchievements: [],
      rewardClaims: [],
      ownedCosmetics: [],
      equippedTrail: null,
      perkCoinBoost: 0,
      perkVitality: 0,
      equippedTitle: 'Rookie Bouncer',
      unlockedEverything: false,
      bgmMuted,
      sfxVolume,
      bgmVolume,
      keybinds: JSON.parse(JSON.stringify(DEFAULT_KEYBINDS))
    };
    this.save(freshSave);
    return freshSave;
  }

  static getKeybinds() {
    const save = this.load();
    return {
      p1: { ...DEFAULT_KEYBINDS.p1, ...(save.keybinds?.p1 || {}) },
      p2: { ...DEFAULT_KEYBINDS.p2, ...(save.keybinds?.p2 || {}) }
    };
  }

  static saveKeybinds(keybinds) {
    const save = this.load();
    save.keybinds = keybinds;
    this.save(save);
    return this.getKeybinds();
  }

  static resetKeybinds() {
    const save = this.load();
    save.keybinds = JSON.parse(JSON.stringify(DEFAULT_KEYBINDS));
    this.save(save);
    return save.keybinds;
  }
}

export const DEFAULT_KEYBINDS = {
  p1: {
    up: 'KeyW',
    down: 'KeyS',
    left: 'KeyA',
    right: 'KeyD',
    action: 'Space',
    secondary: 'KeyE'
  },
  p2: {
    up: 'ArrowUp',
    down: 'ArrowDown',
    left: 'ArrowLeft',
    right: 'ArrowRight',
    action: 'ShiftRight',
    secondary: 'Numpad1'
  }
};
