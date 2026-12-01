// Complete UI Screen Manager & Blooket-Style Pack Opening Modal

import { PACKS, RARITIES } from '../data/packs.js';
import { CHARACTERS, getCharacterById, getCharactersByPack } from '../data/characters.js';
import { ELEMENTS } from '../data/elements.js';
import { generateCampaignLevels, WORLDS } from '../data/campaign.js';
import { ACHIEVEMENTS, EVOLVING_ACHIEVEMENTS, getChainStatus, describeReward, REWARD_TRAILS, PERK_DEFS } from '../data/achievements.js';
import { StorageService } from '../services/Storage.js';
import { AudioService } from '../services/Audio.js';
import { getSpriteURL } from '../data/sprites.js';

// Sprite <img> for a character if it has one, otherwise its emoji.
const iconHTML = (c) => {
  const url = c && c.sprites ? getSpriteURL(c.sprites.icon) : null;
  return url ? `<img src="${url}" alt="" style="width:1.3em;height:1.3em;object-fit:contain;image-rendering:pixelated;vertical-align:middle">` : (c ? c.icon : '');
};

const boostBadgeHTML = (charId, compact = false) => {
  const b = StorageService.getCharacterBoost(charId);
  if (!b || b.dupes <= 0) return '';
  if (compact) {
    if (b.isAwakened) {
      return `<div class="elem-badge" style="background:linear-gradient(90deg,#fde047,#f59e0b,#ec4899);color:#0f172a;font-weight:900;margin-top:3px;box-shadow:0 0 8px rgba(250,204,21,0.65);" title="AWAKENED (x${b.dupes} Dupes) | Every 2nd Attack: Starburst + Heal | DMG +${b.damageBoost}% | SPD +${b.speedBoost}% | CD -${b.cooldownBoost}%">🌟 AWAKENED +${b.damageBoost}%</div>`;
    }
    return `<div class="elem-badge" style="background:linear-gradient(90deg,#f59e0b,#d97706);color:#0f172a;font-weight:900;margin-top:3px;" title="Duplicates: ${b.dupes} | DMG +${b.damageBoost}% | SPD +${b.speedBoost}% | CD -${b.cooldownBoost}%">⚡ +${b.damageBoost}% PWR</div>`;
  }
  return `
    <div style="margin-top:0.45rem;padding:0.35rem 0.5rem;border-radius:6px;background:${b.isAwakened ? 'linear-gradient(135deg,rgba(250,204,21,0.25),rgba(236,72,153,0.22))' : 'rgba(245,158,11,0.16)'};border:1px solid ${b.isAwakened ? '#fde047' : '#f59e0b'};color:#fde047;font-size:0.72rem;font-weight:700;line-height:1.35;">
      ${b.isAwakened ? '🌟 AWAKENED MASTERY' : '⚡ DUPE BOOST'} (x${b.dupes}):<br/>
      +${b.damageBoost}% DMG | +${b.speedBoost}% SPD${b.speedBoost >= 15 ? ' (MAX)' : ''} | -${b.cooldownBoost}% CD${b.cooldownBoost >= 10 ? ' (MAX)' : ''}
      ${b.isAwakened ? '<br/><span style="color:#f472b6;">✨ Passive: Every 2nd attack fires Starburst & heals +2 HP!</span>' : `<br/><span style="color:#94a3b8;font-weight:600;">Awakens at 5x Duplicates (${b.dupes}/5)</span>`}
    </div>
  `;
};

export class UIManager {
  constructor(appContainer, gameEngine, onStartMatch) {
    this.app = appContainer;
    this.engine = gameEngine;
    this.onStartMatch = onStartMatch;

    this.currentTab = 'BATTLE';
    this.selectedP1Char = 'brawler';
    this.selectedP2Char = 'spear';
    this.selectedMode = 'CPU';
    this.touchEnabled = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    this.mutators = {
      powerups: true,
      turbo: false,
      pinball: false,
      lava: false
    };
    this.tournament = null;

    const completedLvl = StorageService.getCampaignLevel();
    const activeLvlNum = completedLvl + 1;
    const levels = generateCampaignLevels();
    const curLvlObj = levels.find(l => l.level === activeLvlNum) || levels[0];
    this.selectedWorldId = curLvlObj.worldId;
    this.selectedLevel = curLvlObj.level;

    this.renderLayout();
    this.updateCoinsDisplay();
    this.checkAchievementsAndNotify();
  }

  initTournamentBracket() {
    const pool = CHARACTERS.filter(c => c.id !== 'the_entity' && c.id !== this.selectedP1Char);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const cpuPicks = shuffled.slice(0, 7).map(c => c.id);
    const fighters = [this.selectedP1Char, ...cpuPicks];
    this.tournament = {
      p1Id: this.selectedP1Char,
      round: 0, // 0 = Quarterfinals, 1 = Semifinals, 2 = Grand Finals, 3 = Complete
      fighters,
      qfWinners: [null, null, null, null],
      sfWinners: [null, null],
      champion: null,
      eliminated: false
    };
  }

  checkAchievementsAndNotify() {
    const newlyUnlocked = StorageService.checkAndUnlockAchievements(ACHIEVEMENTS);
    if (!newlyUnlocked || newlyUnlocked.length === 0) return;

    this.updateCoinsDisplay();
    const navTitle = this.app.querySelector('#navbar-player-title');
    if (navTitle) navTitle.textContent = `👑 ${StorageService.getEquippedTitle().toUpperCase()}`;
    AudioService.playVictory();

    const container = this.app.querySelector('#achievement-toast-container');
    if (!container) return;

    newlyUnlocked.slice(0, 4).forEach((ach, idx) => {
      const toast = document.createElement('div');
      toast.className = 'achievement-toast';
      toast.style.animationDelay = `${idx * 0.2}s`;
      const isFinalTier = ach.tierNumber >= ach.totalTiers;
      const coinPart = ach.retroactive ? '' : ` (+${ach.rewardCoins.toLocaleString()} 🪙)`;
      const headerLabel = ach.retroactive
        ? `🎁 BONUS REWARD CLAIMED! ${ach.tierBadge}`
        : (ach.isSecret || ach.noLevelUp
          ? `🕵️ SECRET ACHIEVEMENT UNLOCKED!${coinPart}`
          : (isFinalTier
            ? `👑 MAX EVOLUTION!${coinPart}`
            : `✨ ACHIEVEMENT EVOLVED! ${ach.tierBadge}${coinPart}`));
      const rewardText = (ach.grantedRewards && ach.grantedRewards.length)
        ? ach.grantedRewards.join(' • ')
        : 'Coins only';
      const subLabel = (ach.isSecret || ach.noLevelUp)
        ? `${rewardText} • Secret Discovered!`
        : (isFinalTier
          ? `${rewardText} • Chain Complete!`
          : `${rewardText} • Next: Tier ${ach.tierNumber + 1}`);
      toast.innerHTML = `
        <div class="ach-toast-icon">${ach.icon}</div>
        <div class="ach-toast-body">
          <div class="ach-toast-header">${headerLabel}</div>
          <div class="ach-toast-title">${ach.title}</div>
          <div class="ach-toast-sub">${subLabel}</div>
        </div>
      `;
      container.appendChild(toast);
      setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 450);
      }, 5500 + idx * 400);
    });
  }

  renderLayout() {
    const bgmLabel = AudioService.isBgmMuted() ? '🔇 BGM OFF' : '🔊 BGM ON';
    const equippedTitle = StorageService.getEquippedTitle();
    this.app.innerHTML = `
      <div class="crt-screen">
        <!-- Live Achievement Toast Container -->
        <div id="achievement-toast-container" class="achievement-toast-container"></div>

        <!-- Top Navigation Header -->
        <header class="navbar">
          <div class="brand">
            <span class="logo-icon">🔮</span>
            <span class="brand-text">SIMBOUNCE.IO <small id="navbar-player-title">👑 ${equippedTitle.toUpperCase()}</small></span>
          </div>
          <nav class="nav-tabs">
            <button class="tab-btn active" data-tab="BATTLE">⚔️ BATTLE</button>
            <button class="tab-btn" data-tab="PACKS">📦 PACK SHOP</button>
            <button class="tab-btn" data-tab="ELEMENTS">🧪 ELEMENTS</button>
            <button class="tab-btn" data-tab="ROSTER">📘 ROSTER</button>
            <button class="tab-btn" data-tab="TROPHIES">🏅 TROPHIES</button>
            <button class="tab-btn" data-tab="SETTINGS">⚙️ CONTROLS</button>
            <button class="tab-btn" data-tab="INFO">❓ INFO</button>
          </nav>
          <div class="user-stats" style="display:flex;align-items:center;gap:0.6rem;">
            <button id="btn-toggle-bgm" class="btn-retro" style="padding:0.35rem 0.65rem;font-size:0.7rem;">${bgmLabel}</button>
            <div class="coin-pill" style="border-color:#c084fc;color:#e9d5ff;" title="Duplicate Shards — earned from Duplicate pulls (+1 💎) & Bounties! Used to Ascend Elements to Level III or Craft Fighters!">💎 <span id="shard-count">0</span></div>
            <div class="coin-pill">🪙 <span id="coin-count">0</span></div>
          </div>
        </header>

        <!-- Main Content Area -->
        <main class="main-content" id="screen-container"></main>

        <!-- Game Screen Container (Canvas + HUD) -->
        <div id="game-view" class="game-view hidden">
          <div class="game-hud-header">
            <div class="hud-player p1">
              <span id="p1-icon" class="hud-icon">🤛</span>
              <span id="p1-name" class="hud-name">BRAWLER</span>
            </div>
            <div class="hud-crown">👑</div>
            <div class="hud-player p2">
              <span id="p2-name" class="hud-name">SPEAR</span>
              <span id="p2-icon" class="hud-icon">🗡️</span>
            </div>
          </div>

          <div class="canvas-wrapper" style="position:relative;">
            <canvas id="game-canvas" width="800" height="600"></canvas>
            <!-- Virtual Touch Controls Overlay -->
            <div id="touch-controls-overlay" class="touch-controls-overlay ${this.touchEnabled ? '' : 'hidden'}">
              <div id="touch-joystick-zone" class="touch-joystick-zone">
                <div id="touch-joystick-base" class="touch-joystick-base">
                  <div id="touch-joystick-stick" class="touch-joystick-stick"></div>
                </div>
              </div>
              <div class="touch-action-buttons">
                <button type="button" id="touch-btn-ult" class="touch-btn secondary" style="border-color:#fde047;color:#fde047;">💥 ULT</button>
                <button type="button" id="touch-btn-secondary" class="touch-btn secondary">⚡ ABILITY</button>
                <button type="button" id="touch-btn-attack" class="touch-btn primary">⚔️ ATK</button>
              </div>
            </div>
          </div>

          <div class="game-hud-footer">
            <span id="hud-status">P1: WASD + SPACE + [Q] ULT | P2: ARROWS + SHIFT</span>
            <div style="display:flex;gap:0.6rem;align-items:center;">
              <button id="btn-hud-touch" class="btn-retro" style="padding:0.4rem 0.75rem;font-size:0.72rem;">📱 TOUCH ${this.touchEnabled ? 'ON' : 'OFF'}</button>
              <button id="btn-hud-bgm" class="btn-retro" style="padding:0.4rem 0.75rem;font-size:0.72rem;">${bgmLabel}</button>
              <button id="btn-quit-match" class="btn-retro danger">EXIT MATCH</button>
            </div>
          </div>
        </div>

        <!-- Blooket Pack Opening Modal -->
        <div id="pack-modal" class="modal-overlay hidden">
          <div class="modal-box pack-box" id="pack-modal-box">
            <div id="pack-stage-wobble" class="pack-container">
              <div id="pack-graphic" class="pack-card-graphic">
                <span id="pack-modal-icon">📦</span>
                <h3 id="pack-modal-title">BASIC PACK</h3>
              </div>
            </div>
            <div id="pack-reveal" class="reveal-card hidden">
              <div id="reveal-single-view" style="display:flex;flex-direction:column;align-items:center;gap:0.65rem;width:100%;">
                <div id="reveal-rarity" class="rarity-badge">RARE</div>
                <div id="reveal-icon" class="reveal-char-icon">🏏</div>
                <h2 id="reveal-name">BASEBALL BAT</h2>
                <div id="reveal-dupe-banner" class="hidden" style="margin:0.35rem 0;padding:0.5rem 0.75rem;border-radius:8px;font-weight:800;font-size:0.8rem;line-height:1.4;width:100%;"></div>
                <p id="reveal-desc">Charges up a heavy swing!</p>
              </div>
              <div id="reveal-bulk-view" class="hidden" style="width:100%;display:flex;flex-direction:column;gap:0.75rem;">
                <h2 id="bulk-reveal-title" style="font-size:0.95rem;color:#fde047;margin:0;">🎉 BULK PACK RESULTS</h2>
                <div id="bulk-reveal-summary" style="display:flex;justify-content:center;gap:0.6rem;flex-wrap:wrap;font-size:0.75rem;font-weight:800;"></div>
                <div id="bulk-reveal-scroll" class="bulk-reveal-scroll"></div>
              </div>
              <button id="btn-claim-pack" class="btn-retro success" style="margin-top:0.5rem;width:100%;">AWESOME!</button>
            </div>
          </div>
        </div>

        <!-- Victory / Defeat Modal -->
        <div id="result-modal" class="modal-overlay hidden">
          <div class="modal-box result-box">
            <h1 id="result-title">VICTORY!</h1>
            <p id="result-subtitle">You defeated the CPU!</p>
            <div id="result-coins" class="reward-pill">+100 COINS!</div>
            <button id="btn-continue-result" class="btn-retro primary">CONTINUE</button>
          </div>
        </div>

        <!-- Entity Raid Relay Fighter Selection Modal -->
        <div id="entity-relay-modal" class="modal-overlay hidden">
          <div class="modal-box result-box" style="max-width:680px;width:92%;">
            <h2 id="relay-title" style="color:#f43f5e;font-family:var(--font-retro);font-size:1rem;margin-bottom:0.4rem;">⚡ YOUR FIGHTER FELL! CHOOSE NEXT CHALLENGER ⚡</h2>
            <p id="relay-subtitle" style="color:#fde047;font-weight:800;margin-bottom:0.8rem;">👁️ THE ENTITY REMAINING HP: 10,000 / 10,000 HP</p>
            <div id="relay-fighter-grid" class="fighter-select-grid" style="max-height:300px;overflow-y:auto;padding:0.6rem;background:rgba(15,23,42,0.75);border-radius:10px;border:1px solid #334155;margin-bottom:0.9rem;"></div>
            <button id="btn-give-up-relay" class="btn-retro danger" style="width:100%;">END RUN & CLAIM DAMAGE COINS</button>
          </div>
        </div>

        <!-- Bottom-Right Secret Code Redemption Box -->
        <div class="secret-code-widget">
          <div class="code-box-header">🎁 SECRET CODE</div>
          <div class="code-box-body">
            <input type="text" id="secret-code-input" placeholder="Enter Code..." maxlength="12" />
            <button id="btn-redeem-code" class="btn-retro success">REDEEM</button>
          </div>
          <div id="code-feedback" class="code-feedback hidden"></div>
        </div>
      </div>
    `;

    this.bindEvents();
    this.switchTab('BATTLE');
  }

  bindEvents() {
    const redeemBtn = this.app.querySelector('#btn-redeem-code');
    const inputEl = this.app.querySelector('#secret-code-input');
    const feedbackEl = this.app.querySelector('#code-feedback');

    const syncBgmButtons = () => {
      const label = AudioService.isBgmMuted() ? '🔇 BGM OFF' : '🔊 BGM ON';
      const navBgm = this.app.querySelector('#btn-toggle-bgm');
      const hudBgm = this.app.querySelector('#btn-hud-bgm');
      if (navBgm) navBgm.textContent = label;
      if (hudBgm) hudBgm.textContent = label;
    };

    const handleToggleBgm = () => {
      const trackId = (this.engine && this.engine.isRunning && this.engine.getMatchBgmTrack)
        ? this.engine.getMatchBgmTrack()
        : 'MENU';
      AudioService.toggleBgm(trackId);
      syncBgmButtons();
    };

    // Global tactical UI hover & click audio feedback
    const uiInteractiveSelector = 'button, .fighter-card, .world-tab, .level-node, .pack-shop-card, .mutator-pill, .title-select-pill';
    this.app.addEventListener('mouseover', (e) => {
      const el = e.target && e.target.closest && e.target.closest(uiInteractiveSelector);
      if (el && !el.disabled && !el.classList.contains('locked')) {
        AudioService.playUiHover();
      }
    });
    this.app.addEventListener('click', (e) => {
      const el = e.target && e.target.closest && e.target.closest(uiInteractiveSelector);
      if (el && !el.disabled && !el.classList.contains('locked') && el.id !== 'btn-toggle-bgm' && el.id !== 'btn-hud-bgm') {
        AudioService.playUiClick();
      }
    });

    const navBgmBtn = this.app.querySelector('#btn-toggle-bgm');
    const hudBgmBtn = this.app.querySelector('#btn-hud-bgm');
    if (navBgmBtn) navBgmBtn.addEventListener('click', handleToggleBgm);
    if (hudBgmBtn) hudBgmBtn.addEventListener('click', handleToggleBgm);

    // Virtual Touch Controls toggle & bindings
    const hudTouchBtn = this.app.querySelector('#btn-hud-touch');
    const touchOverlay = this.app.querySelector('#touch-controls-overlay');
    if (hudTouchBtn && touchOverlay) {
      hudTouchBtn.addEventListener('click', () => {
        this.touchEnabled = !this.touchEnabled;
        touchOverlay.classList.toggle('hidden', !this.touchEnabled);
        hudTouchBtn.textContent = `📱 TOUCH ${this.touchEnabled ? 'ON' : 'OFF'}`;
      });
    }

    const joyZone = this.app.querySelector('#touch-joystick-zone');
    const joyBase = this.app.querySelector('#touch-joystick-base');
    const joyStick = this.app.querySelector('#touch-joystick-stick');
    if (joyZone && joyBase && joyStick) {
      let joyActive = false;
      const maxRadius = 38;
      const updateJoystick = (clientX, clientY) => {
        const rect = joyBase.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const clamped = Math.min(dist, maxRadius);
        const nx = dx / dist;
        const ny = dy / dist;
        joyStick.style.transform = `translate(${nx * clamped}px, ${ny * clamped}px)`;
        if (this.engine) {
          if (dist > 6) {
            this.engine.setTouchMove(nx, ny, true);
          } else {
            this.engine.setTouchMove(0, 0, false);
          }
        }
      };
      const resetJoystick = () => {
        joyActive = false;
        joyStick.style.transform = 'translate(0px, 0px)';
        if (this.engine) this.engine.setTouchMove(0, 0, false);
      };

      joyZone.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        joyActive = true;
        if (joyZone.setPointerCapture) joyZone.setPointerCapture(e.pointerId);
        updateJoystick(e.clientX, e.clientY);
      });
      joyZone.addEventListener('pointermove', (e) => {
        if (!joyActive) return;
        e.preventDefault();
        updateJoystick(e.clientX, e.clientY);
      });
      joyZone.addEventListener('pointerup', resetJoystick);
      joyZone.addEventListener('pointercancel', resetJoystick);
    }

    const atkBtn = this.app.querySelector('#touch-btn-attack');
    if (atkBtn) {
      atkBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        atkBtn.classList.add('pressed');
        if (this.engine) this.engine.setTouchAction(true);
      });
      const releaseAtk = () => {
        atkBtn.classList.remove('pressed');
        if (this.engine) this.engine.setTouchAction(false);
      };
      atkBtn.addEventListener('pointerup', releaseAtk);
      atkBtn.addEventListener('pointercancel', releaseAtk);
      atkBtn.addEventListener('pointerleave', releaseAtk);
    }

    const secBtn = this.app.querySelector('#touch-btn-secondary');
    if (secBtn) {
      secBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        secBtn.classList.add('pressed');
        if (this.engine) this.engine.triggerTouchSecondary();
      });
      const releaseSec = () => secBtn.classList.remove('pressed');
      secBtn.addEventListener('pointerup', releaseSec);
      secBtn.addEventListener('pointercancel', releaseSec);
      secBtn.addEventListener('pointerleave', releaseSec);
    }

    const ultBtn = this.app.querySelector('#touch-btn-ult');
    if (ultBtn) {
      ultBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        ultBtn.classList.add('pressed');
        if (this.engine && this.engine.triggerTouchUltimate) this.engine.triggerTouchUltimate();
      });
      const releaseUlt = () => ultBtn.classList.remove('pressed');
      ultBtn.addEventListener('pointerup', releaseUlt);
      ultBtn.addEventListener('pointercancel', releaseUlt);
      ultBtn.addEventListener('pointerleave', releaseUlt);
    }

    const handleRedeem = () => {
      const val = (inputEl.value || '').trim().toUpperCase();
      if (val === 'ADMIN') {
        StorageService.unlockEverything();
        this.updateCoinsDisplay();
        this.switchTab(this.currentTab);
        AudioService.playPackOpen();
        inputEl.value = '';
        feedbackEl.textContent = '🔓 ADMIN UNLOCKED ALL LEVELS, CHARACTERS, ELEMENTS & COINS!';
        feedbackEl.style.color = '#22c55e';
        feedbackEl.classList.remove('hidden');
      } else if (val === 'HC125') {
        StorageService.addCoins(48000, { noBoost: true });
        this.updateCoinsDisplay();
        AudioService.playCoin();
        inputEl.value = '';
        feedbackEl.textContent = '🎉 +48,000 COINS ADDED!';
        feedbackEl.style.color = '#22c55e';
        feedbackEl.classList.remove('hidden');
      } else if (val === 'ENTITY') {
        if (!StorageService.isCharacterUnlocked('the_entity')) {
          StorageService.unlockCharacter('the_entity');
        }
        this.selectedP1Char = 'the_entity';
        this.switchTab(this.currentTab);
        AudioService.playPackOpen();
        inputEl.value = '';
        feedbackEl.textContent = '👁️ THE ENTITY UNLOCKED! (10,000 HP OMNIVERSE FIGHTER)';
        feedbackEl.style.color = '#f43f5e';
        feedbackEl.classList.remove('hidden');
      } else if (val === 'STICKY' || val === 'HENRY') {
        if (!StorageService.isCharacterUnlocked('sticky')) StorageService.unlockCharacter('sticky');
        if (!StorageService.isCharacterUnlocked('sticky_jr')) StorageService.unlockCharacter('sticky_jr');
        this.selectedP1Char = 'sticky';
        this.switchTab(this.currentTab);
        AudioService.playPackOpen();
        inputEl.value = '';
        feedbackEl.textContent = '🥋 STICKY & STICKY JR. UNLOCKED! (HENRY FALLON FIGHTERS)';
        feedbackEl.style.color = '#00f0ff';
        feedbackEl.classList.remove('hidden');
      } else if (val === 'OVERLEVEL') {
        const curChar = this.selectedP1Char || 'brawler';
        for (let i = 0; i < 5; i++) StorageService.unlockCharacter(curChar);
        this.updateCoinsDisplay();
        this.switchTab(this.currentTab);
        AudioService.playVictory();
        inputEl.value = '';
        feedbackEl.textContent = '🔺 OVERLEVELED! +5 DUPES → AWAKENED MASTERY UNLOCKED!';
        feedbackEl.style.color = '#fde047';
        feedbackEl.classList.remove('hidden');
      } else if (val === 'RESET') {
        StorageService.resetProgress();
        this.selectedP1Char = 'brawler';
        this.selectedP2Char = 'brawler';
        this.selectedWorldId = 'BASIC';
        this.selectedLevel = 1;
        this.updateCoinsDisplay();
        this.switchTab(this.currentTab);
        AudioService.playStun();
        inputEl.value = '';
        feedbackEl.textContent = '🔄 GAME RESET! 300 COINS, LVL 1, ALL UNLOCKS CLEARED!';
        feedbackEl.style.color = '#f59e0b';
        feedbackEl.classList.remove('hidden');
      } else {
        feedbackEl.textContent = '❌ INVALID CODE';
        feedbackEl.style.color = '#ef4444';
        feedbackEl.classList.remove('hidden');
      }
      setTimeout(() => feedbackEl.classList.add('hidden'), 3500);
    };

    if (redeemBtn) redeemBtn.addEventListener('click', handleRedeem);
    if (inputEl) {
      inputEl.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') handleRedeem();
      });
    }

    this.app.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.dataset.tab;
        this.switchTab(tab);
      });
    });

    this.app.querySelector('#btn-quit-match').addEventListener('click', () => {
      if (this.engine) {
        const wasEntity = this.engine.isEntityMatch && this.engine.entityDamageDealt > 0;
        const wasEndlessOrRush = (this.selectedMode === 'ENDLESS' && this.engine.endlessWave > 1) ||
                                 (this.selectedMode === 'BOSS_RUSH' && (this.engine.bossRushCoinsEarned > 0 || this.engine.entityDamageDealt > 0));
        this.engine.stop();
        if (wasEntity || wasEndlessOrRush) {
          const levels = generateCampaignLevels();
          const curLevel = levels.find(l => l.level === this.selectedLevel) || levels[levels.length - 1];
          this.handleMatchGameOver('P2/CPU', curLevel);
          return;
        }
      }
      this.app.querySelector('#game-view').classList.add('hidden');
      this.app.querySelector('#screen-container').classList.remove('hidden');
      const codeWidget = this.app.querySelector('.secret-code-widget');
      if (codeWidget) codeWidget.classList.remove('hidden');
      if (!AudioService.isBgmMuted()) {
        AudioService.startBGM('MENU');
      }
    });

    this.app.querySelector('#btn-claim-pack').addEventListener('click', () => {
      this.app.querySelector('#pack-modal').classList.add('hidden');
      this.switchTab('ROSTER');
    });

    this.app.querySelector('#btn-continue-result').addEventListener('click', () => {
      this.app.querySelector('#result-modal').classList.add('hidden');
      this.app.querySelector('#game-view').classList.add('hidden');
      this.app.querySelector('#screen-container').classList.remove('hidden');
      this.switchTab('BATTLE');
    });
  }

  updateCoinsDisplay() {
    const coins = StorageService.getCoins();
    const el = this.app.querySelector('#coin-count');
    if (el) el.textContent = coins;
    const shards = StorageService.getShards ? StorageService.getShards() : 0;
    const shardEl = this.app.querySelector('#shard-count');
    if (shardEl) shardEl.textContent = shards;
  }

  switchTab(tab) {
    this.currentTab = tab;
    this.app.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });

    const container = this.app.querySelector('#screen-container');
    container.classList.remove('hidden');
    this.app.querySelector('#game-view').classList.add('hidden');
    const codeWidget = this.app.querySelector('.secret-code-widget');
    if (codeWidget) codeWidget.classList.remove('hidden');
    if (this.engine) this.engine.stop(); // never leave a hidden match running

    if (!AudioService.isBgmMuted()) {
      AudioService.startBGM('MENU');
    }

    this.updateCoinsDisplay();
    const titleEl = this.app.querySelector('#navbar-player-title');
    if (titleEl) titleEl.textContent = `👑 ${StorageService.getEquippedTitle().toUpperCase()}`;

    switch (tab) {
      case 'BATTLE':
        this.renderBattleScreen(container);
        break;
      case 'PACKS':
        this.renderPacksScreen(container);
        break;
      case 'ELEMENTS':
        this.renderElementsScreen(container);
        break;
      case 'ROSTER':
        this.renderRosterScreen(container);
        break;
      case 'TROPHIES':
        this.renderTrophiesScreen(container);
        break;
      case 'SETTINGS':
        this.renderSettingsScreen(container);
        break;
      case 'INFO':
        this.renderInfoScreen(container);
        break;
    }
  }

  // --- 1. BATTLE SELECT SCREEN ---
  renderBattleScreen(container) {
    try {
      const levels = generateCampaignLevels();
      const currentLvl = StorageService.getCampaignLevel();
      const unlockedChars = CHARACTERS.filter(c => StorageService.isCharacterUnlocked(c.id));

      // Ensure selected fighter is valid
      if (!unlockedChars.some(c => c && c.id === this.selectedP1Char)) {
        this.selectedP1Char = (unlockedChars[0] && unlockedChars[0].id) ? unlockedChars[0].id : 'brawler';
      }

      if (this.selectedMode === 'TOURNAMENT' && (!this.tournament || this.tournament.p1Id !== this.selectedP1Char)) {
        this.initTournamentBracket();
      }

      // Ensure selected world and level are valid
      const maxUnlockedLvl = currentLvl + 1;
      if (!this.selectedWorldId) {
        const curLvlObj = levels.find(l => l.level === maxUnlockedLvl) || levels[0];
        this.selectedWorldId = curLvlObj ? curLvlObj.worldId : 'BASIC';
      }
      if (this.selectedMode === 'CPU') {
        const selWorldLevels = levels.filter(l => l.worldId === this.selectedWorldId);
        const selWorldMinLvl = selWorldLevels[0] ? selWorldLevels[0].level : 1;
        if (selWorldMinLvl > maxUnlockedLvl) {
          const curLvlObj = levels.find(l => l.level === maxUnlockedLvl) || levels[0];
          this.selectedWorldId = curLvlObj ? curLvlObj.worldId : 'BASIC';
        }
      }
      const currentWorld = WORLDS.find(w => w.id === this.selectedWorldId) || WORLDS[0];
      if (!AudioService.isBgmMuted()) {
        AudioService.startBGM('MENU');
      }
      const worldLevels = levels.filter(l => l.worldId === currentWorld.id);

      if (!worldLevels.some(l => l.level === this.selectedLevel) || (this.selectedMode === 'CPU' && this.selectedLevel > maxUnlockedLvl)) {
        const activeLvlInWorld = worldLevels.find(l => l.level === maxUnlockedLvl) ||
                                 worldLevels.filter(l => l.level <= currentLvl).pop() ||
                                 worldLevels[0];
        this.selectedLevel = activeLvlInWorld ? activeLvlInWorld.level : (worldLevels[0] ? worldLevels[0].level : 1);
      }

      const selectedLvl = levels.find(l => l.level === this.selectedLevel) || worldLevels[0] || levels[0] || {
        title: 'STAGE 1',
        description: 'Battle Stage',
        rewardCoins: 100,
        isBoss: false,
        isPortal: false
      };

      const renderElemBadge = (charId) => {
        const eqElem = StorageService.getEquippedElement(charId);
        const elem = eqElem ? ELEMENTS[eqElem] : null;
        if (!elem) return '';
        const lvl = StorageService.getElementLevel(eqElem);
        const roman = lvl >= 3 ? ' III' : (lvl >= 2 ? ' II' : '');
        return `<div class="elem-badge" style="background:${elem.color};${lvl >= 2 ? 'border:1px solid #fde047;box-shadow:0 0 8px rgba(250,204,21,0.6);' : ''}">${elem.icon} ${elem.name}${roman}</div>`;
      };

      const bounties = StorageService.getBounties ? StorageService.getBounties() : [];
      const totalStars = StorageService.getTotalCampaignStars ? StorageService.getTotalCampaignStars() : 0;
      const isTwoPlayerSetup = (this.selectedMode === 'P2' || this.selectedMode === 'COOP');
      const isCampaignMode = (this.selectedMode === 'CPU' || this.selectedMode === 'COOP');

      container.innerHTML = `
        <div class="screen-wrapper">
          <div class="section-title">
            <h2>SELECT BATTLE MODE</h2>
            <p>Play Campaign, 2P Co-op Campaign, 8-Fighter Tournament, 7-Boss Rush, Endless Survival, Local 2P, or Sandbox Dojo!</p>
          </div>

          <div class="mode-toggle-group" style="flex-wrap:wrap;">
            <button class="mode-btn ${this.selectedMode === 'CPU' ? 'active' : ''}" id="mode-cpu">🏆 CPU CAMPAIGN</button>
            <button class="mode-btn ${this.selectedMode === 'COOP' ? 'active' : ''}" id="mode-coop">🤝 2P CO-OP</button>
            <button class="mode-btn ${this.selectedMode === 'TOURNAMENT' ? 'active' : ''}" id="mode-tournament">👑 8-P TOURNAMENT</button>
            <button class="mode-btn ${this.selectedMode === 'BOSS_RUSH' ? 'active' : ''}" id="mode-boss-rush">💀 BOSS RUSH (7)</button>
            <button class="mode-btn ${this.selectedMode === 'ENDLESS' ? 'active' : ''}" id="mode-endless">🔥 ENDLESS SURVIVAL</button>
            <button class="mode-btn ${this.selectedMode === 'P2' ? 'active' : ''}" id="mode-p2">⚔️ LOCAL 2P VS</button>
            <button class="mode-btn ${this.selectedMode === 'SANDBOX' ? 'active' : ''}" id="mode-sandbox">🎯 SANDBOX DOJO</button>
          </div>

          <!-- Active Bounties / Quests Bar -->
          ${bounties.length > 0 ? `
            <div class="card-panel" style="padding:0.7rem 1rem;margin-bottom:0.85rem;border-color:#c084fc;background:linear-gradient(90deg,rgba(15,23,42,0.9),rgba(59,7,100,0.35));">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.5rem;">
                <span style="font-family:var(--font-retro);font-size:0.72rem;color:#e9d5ff;">📜 ACTIVE BOUNTY CONTRACTS (COMPLETE FOR COINS & 💎 SHARDS)</span>
                <span style="font-size:0.72rem;color:#fde047;font-weight:800;">⭐ Campaign Stars: ${totalStars} &nbsp;|&nbsp; 💎 Shards: ${StorageService.getShards()}</span>
              </div>
              ${this._lastBountyClaimMsg ? `
                <div style="margin-bottom:0.5rem;padding:0.35rem 0.65rem;border-radius:6px;background:rgba(34,197,94,0.2);border:1px solid #4ade80;color:#bbf7d0;font-size:0.74rem;font-weight:800;text-align:center;">
                  ${this._lastBountyClaimMsg}
                </div>
              ` : ''}
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.6rem;">
                ${bounties.map((b, idx) => {
                  const prog = Math.max(0, Math.round(b.progress || 0));
                  const target = Math.max(1, b.target || 1);
                  const done = prog >= target;
                  const pct = Math.min(100, Math.round((prog / target) * 100));
                  const coins = b.rewardCoins || b.coins || 200;
                  const shards = b.rewardShards ?? b.shards ?? 1;
                  return `
                    <div style="background:rgba(2,6,23,0.78);border:1px solid ${done ? '#4ade80' : '#475569'};border-radius:8px;padding:0.5rem 0.65rem;display:flex;flex-direction:column;gap:0.3rem;">
                      <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.76rem;font-weight:800;color:#fff;">
                        <span>${b.icon} ${b.title}</span>
                        <span style="color:#fde047;font-size:0.7rem;">+${coins}🪙 ${shards ? `+${shards}💎` : ''}</span>
                      </div>
                      <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.68rem;color:#94a3b8;">
                        <span>${b.desc} (<strong style="color:${done ? '#4ade80' : '#e2e8f0'};">${Math.min(prog, target)}/${target}</strong>)</span>
                        ${!done ? `<button type="button" class="btn-reroll-bounty" data-slot="${idx}" title="Swap for a different bounty contract" style="background:rgba(51,65,85,0.65);border:1px solid #64748b;color:#cbd5e1;border-radius:4px;padding:1px 5px;font-size:0.62rem;cursor:pointer;">🔄</button>` : ''}
                      </div>
                      <div style="height:6px;background:#1e293b;border-radius:999px;overflow:hidden;">
                        <div style="height:100%;width:${pct}%;background:${done ? '#22c55e' : '#a855f7'};transition:width 0.25s ease;"></div>
                      </div>
                      ${done ? `<button type="button" class="btn-retro success btn-claim-bounty" data-slot="${idx}" style="padding:0.3rem 0.55rem;font-size:0.68rem;margin-top:2px;">🎁 CLAIM +${coins}🪙 ${shards ? `+${shards}💎` : ''}!</button>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Match Mutators & Supply Crate Bar -->
          <div class="mutators-bar">
            <span class="mutators-label">⚙️ MATCH MUTATORS:</span>
            <button type="button" class="mutator-pill ${this.mutators.powerups ? 'active' : ''}" data-mutator="powerups" title="Spawns Medkit (15% Heal), Overdrive (2x Atk Spd, +35% Dmg, +10% Dmg Taken), Aegis Shield (10 HP), & Chrono Bomb (2s Freeze) crates!">
              📦 Supply Crates ${this.mutators.powerups ? 'ON' : 'OFF'}
            </button>
            <button type="button" class="mutator-pill ${this.mutators.turbo ? 'active' : ''}" data-mutator="turbo" title="2.5x faster attack & ability cooldowns!">
              ⚡ Turbo Cooldowns ${this.mutators.turbo ? 'ON' : 'OFF'}
            </button>
            <button type="button" class="mutator-pill ${this.mutators.pinball ? 'active' : ''}" data-mutator="pinball" title="1.45x movement speed & 1.5x knockback force!">
              🎈 Hyper Pinball ${this.mutators.pinball ? 'ON' : 'OFF'}
            </button>
            <button type="button" class="mutator-pill ${this.mutators.lava ? 'active' : ''}" data-mutator="lava" title="Spawns extra erupting lava vents across the arena!">
              🌋 Floor is Lava ${this.mutators.lava ? 'ON' : 'OFF'}
            </button>
          </div>

          <div class="setup-grid">
            ${!isTwoPlayerSetup ? `
              <!-- P1 Fighter Selection (Full Width in Solo Modes) -->
              <div class="card-panel" style="grid-column: 1 / -1;">
                <h3 style="color: #00ff66;">🟢 SELECT YOUR FIGHTER (P1 — WASD + SPACE + [Q] OVERDRIVE)</h3>
                <div class="fighter-select-grid">
                  ${unlockedChars.map(c => {
                    const rarityStr = c.rarity ? String(c.rarity) : 'Common';
                    const isAwakened = StorageService.getCharacterBoost(c.id).isAwakened;
                    return `
                      <div class="fighter-card p1-card ${isAwakened ? 'awakened-card' : ''} ${this.selectedP1Char === c.id ? 'p1-selected selected' : ''}" data-id="${c.id}">
                        <div class="char-icon">${iconHTML(c)}</div>
                        <div class="char-name">${c.name || c.id}</div>
                        <div class="char-badge ${rarityStr.toLowerCase()}">${rarityStr}</div>
                        ${renderElemBadge(c.id)}
                        ${boostBadgeHTML(c.id, true)}
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : `
              <!-- P1 Fighter Selection (Column 1 in 2P / Co-op Mode) -->
              <div class="card-panel" style="grid-column: span 1;">
                <h3 style="color: #00ff66;">🟢 PLAYER 1 FIGHTER (WASD + SPACE + [Q] ULT)</h3>
                <div class="fighter-select-grid">
                  ${unlockedChars.map(c => {
                    const rarityStr = c.rarity ? String(c.rarity) : 'Common';
                    const isAwakened = StorageService.getCharacterBoost(c.id).isAwakened;
                    return `
                      <div class="fighter-card p1-card ${isAwakened ? 'awakened-card' : ''} ${this.selectedP1Char === c.id ? 'p1-selected selected' : ''}" data-id="${c.id}">
                        <div class="char-icon">${iconHTML(c)}</div>
                        <div class="char-name">${c.name || c.id}</div>
                        <div class="char-badge ${rarityStr.toLowerCase()}">${rarityStr}</div>
                        ${renderElemBadge(c.id)}
                        ${boostBadgeHTML(c.id, true)}
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>

              <!-- P2 Fighter Selection (Column 2 in 2P / Co-op Mode) -->
              <div class="card-panel" style="grid-column: span 1;">
                <h3 style="color: #00ccff;">🔵 ${this.selectedMode === 'COOP' ? 'CO-OP ALLY P2 (ARROWS + SHIFT)' : 'PLAYER 2 FIGHTER (ARROWS + SHIFT)'}</h3>
                <div class="fighter-select-grid">
                  ${unlockedChars.map(c => {
                    const rarityStr = c.rarity ? String(c.rarity) : 'Common';
                    const isAwakened = StorageService.getCharacterBoost(c.id).isAwakened;
                    return `
                      <div class="fighter-card p2-card ${isAwakened ? 'awakened-card' : ''} ${this.selectedP2Char === c.id ? 'p2-selected selected' : ''}" data-id="${c.id}">
                        <div class="char-icon">${iconHTML(c)}</div>
                        <div class="char-name">${c.name || c.id}</div>
                        <div class="char-badge ${rarityStr.toLowerCase()}">${rarityStr}</div>
                        ${renderElemBadge(c.id)}
                        ${boostBadgeHTML(c.id, true)}
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `}

            <!-- Campaign Map / Mode Config Panel -->
            <div class="card-panel" style="grid-column: 1 / -1;">
              <h3>${
                isCampaignMode ? `🗺️ ${currentWorld.name} ${this.selectedMode === 'COOP' ? '2P CO-OP ' : ''}CAMPAIGN MAP` :
                this.selectedMode === 'TOURNAMENT' ? '👑 OOO 8-FIGHTER CHAMPIONSHIP BRACKET' :
                this.selectedMode === 'BOSS_RUSH' ? '💀 BOSS RUSH GAUNTLET (ALL 7 WORLD BOSSES)' :
                this.selectedMode === 'ENDLESS' ? `🔥 ENDLESS SURVIVAL HORDE ARENA (${currentWorld.name})` :
                this.selectedMode === 'SANDBOX' ? `🎯 SANDBOX DOJO TRAINING ARENA (${currentWorld.name})` :
                '⚔️ LOCAL 2-PLAYER MATCH CONFIG'
              }</h3>
              ${isCampaignMode ? (() => {
                // World Portal Selection Tabs
                const worldTabs = `
                  <div class="world-tab-bar">
                    ${WORLDS.map(w => {
                      const wLevels = levels.filter(l => l.worldId === w.id);
                      const minLvl = wLevels[0] ? wLevels[0].level : 1;
                      const isUnlocked = minLvl <= currentLvl + 1;
                      const isActive = w.id === currentWorld.id;
                      return `
                        <button class="world-tab-btn ${isActive ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}" data-world="${w.id}">
                          <span>${w.icon}</span> ${w.name} ${!isUnlocked ? '🔒' : ''}
                        </button>
                      `;
                    }).join('')}
                  </div>
                `;

                // SVG Path Lines connecting level nodes using 800x360 viewBox coordinates
                const svgLines = worldLevels.slice(0, -1).map((lvl, idx) => {
                  const nextLvl = worldLevels[idx + 1];
                  const isDone = lvl.level <= currentLvl && nextLvl.level <= currentLvl;
                  const isActive = nextLvl.level <= currentLvl + 1;
                  const strokeColor = isDone ? '#eab308' : (isActive ? '#00f0ff' : '#334155');
                  const strokeDash = isDone ? 'none' : '6,6';
                  return `
                    <line x1="${lvl.pos.px}" y1="${lvl.pos.py}" x2="${nextLvl.pos.px}" y2="${nextLvl.pos.py}"
                          stroke="${strokeColor}" stroke-width="${isDone ? 5 : 3}" stroke-dasharray="${strokeDash}" />
                  `;
                }).join('');

                // Map Node Buttons using percentage coordinates (left %, top %)
                const mapNodes = worldLevels.map(lvl => {
                  const isCompleted = lvl.level <= currentLvl;
                  const isCurrent = lvl.level === currentLvl + 1;
                  const isUnlocked = lvl.level <= currentLvl + 1;
                  const isSelected = lvl.level === this.selectedLevel;
                  const char = getCharacterById(lvl.enemies[0]);
                  const stars = isCompleted && !lvl.isPortal ? StorageService.getStageStars(lvl.level) : 0;

                  let nodeClass = 'map-node';
                  if (isCompleted) nodeClass += ' completed';
                  else if (isCurrent) nodeClass += ' current';
                  else nodeClass += ' locked';
                  if (isSelected) nodeClass += ' selected';
                  if (lvl.isBoss) nodeClass += ' boss';
                  if (lvl.isHorde) nodeClass += ' horde';
                  if (lvl.isPortal) nodeClass += ' portal';

                  const icon = lvl.isPortal ? '🌀' : (lvl.isEntityRaid ? '👁️' : (lvl.isBoss ? '👑' : (lvl.isHorde ? '👾' : iconHTML(char))));
                  const badge = !isUnlocked ? '🔒' : (isCompleted ? (stars > 0 ? '⭐'.repeat(stars) : '✅') : (lvl.isPortal ? '🌀' : (lvl.isEntityRaid ? '10K' : '⚡')));

                  return `
                    <div class="${nodeClass}" style="left: ${lvl.pos.x}%; top: ${lvl.pos.y}%;" data-lvl="${lvl.level}">
                      <div class="node-lvl-num">${lvl.isPortal ? 'WARP' : (lvl.isEntityRaid ? 'FINAL' : `LVL ${lvl.level}`)}</div>
                      <div class="node-icon">${icon}</div>
                      <div class="node-status-badge">${badge}</div>
                    </div>
                  `;
                }).join('');

                const selStars = StorageService.getStageStars(selectedLvl.level);
                const starStr = selStars > 0 ? ` &nbsp;|&nbsp; ⭐ Rating: <strong style="color:#fde047;">${'⭐'.repeat(selStars)}${'☆'.repeat(3 - selStars)}</strong>` : '';

                return `
                  ${worldTabs}
                  <div class="campaign-map-viewport" id="campaign-map-viewport">
                    <div class="map-canvas-area" style="background: ${currentWorld.bgGradient}; background-image: ${currentWorld.gridPattern}, ${currentWorld.bgGradient}; background-size: 35px 35px, 100% 100%;">
                      <svg class="map-svg-connections" viewBox="0 0 800 360" preserveAspectRatio="none">
                        ${svgLines}
                      </svg>
                      ${mapNodes}
                    </div>
                  </div>

                  <!-- Selected Stage Inspector -->
                  <div class="stage-inspector-panel">
                    <div class="stage-inspector-info">
                      <div class="stage-title">${selectedLvl.title || 'STAGE'} ${selectedLvl.isEntityRaid ? '👁️ 10,000 HP ROSTER GAUNTLET' : (selectedLvl.isBoss ? '🔥 BOSS STAGE' : '')} ${selectedLvl.isPortal ? '🌀 DIMENSIONAL PORTAL' : ''}</div>
                      <div class="stage-desc">${selectedLvl.description || ''}</div>
                      <div class="stage-reward">
                        ${selectedLvl.isEntityRaid
                          ? `🪙 Victory Reward: <strong style="color:#4ade80;">+15,000 Coins</strong> (or 1 Coin per 1 DMG) &nbsp;|&nbsp; 🏆 Best Damage: <strong style="color:#fde047;">${StorageService.getEntityBestDamage().toLocaleString()} / 10,000 DMG</strong>`
                          : `🪙 Victory Reward: +${selectedLvl.rewardCoins || 100} Coins${starStr}`}
                      </div>
                    </div>
                    <button id="btn-start-battle" class="btn-retro success huge">${selectedLvl.isPortal ? 'ENTER WARP PORTAL 🌀' : (selectedLvl.isEntityRaid ? 'CHALLENGE THE ENTITY 👁️' : (this.selectedMode === 'COOP' ? 'START 2P CO-OP ⚔️' : 'START BATTLE ⚔️'))}</button>
                  </div>
                `;
              })() : this.selectedMode === 'TOURNAMENT' ? (() => {
                if (!this.tournament) this.initTournamentBracket();
                const t = this.tournament;
                const renderSlot = (charId, isP1 = false, isWinner = false) => {
                  if (!charId) return `<div class="bracket-slot tbd">❓ TBD</div>`;
                  const ch = getCharacterById(charId) || CHARACTERS[0];
                  return `
                    <div class="bracket-slot ${isP1 ? 'p1-slot' : ''} ${isWinner ? 'winner-slot' : ''}">
                      <span class="slot-icon">${iconHTML(ch)}</span>
                      <span class="slot-name">${ch.name}${isP1 ? ' (YOU)' : ''}</span>
                    </div>
                  `;
                };

                const roundLabel = t.eliminated
                  ? '💀 ELIMINATED — START A NEW BRACKET!'
                  : (t.round === 0 ? '⚔️ QUARTERFINALS (+150 🪙)' : (t.round === 1 ? '🔥 SEMIFINALS (+300 🪙)' : (t.round === 2 ? '👑 GRAND FINALS (+750 🪙)' : '🏆 TOURNAMENT CHAMPION!')));

                const btnLabel = (t.eliminated || t.round >= 3)
                  ? '🔄 NEW TOURNAMENT BRACKET'
                  : (t.round === 0 ? 'FIGHT QUARTERFINAL ⚔️' : (t.round === 1 ? 'FIGHT SEMIFINAL 🔥' : 'FIGHT GRAND FINALS 👑'));

                return `
                  <div class="tournament-bracket-wrapper">
                    <div class="tournament-header-row">
                      <div>
                        <div class="stage-title" style="color:#fde047;">${roundLabel}</div>
                        <div class="stage-desc">Win 3 consecutive bracket matches (Quarterfinals &rarr; Semifinals &rarr; Grand Finals) for up to <strong style="color:#4ade80;">+1,200 Coins</strong>!</div>
                      </div>
                      <button type="button" id="btn-reroll-bracket" class="btn-retro" style="padding:0.45rem 0.85rem;font-size:0.7rem;">🎲 REROLL BRACKET</button>
                    </div>

                    <div class="bracket-columns">
                      <!-- Quarterfinals -->
                      <div class="bracket-col">
                        <div class="bracket-col-title">QUARTERFINALS</div>
                        <div class="bracket-matchup ${t.round === 0 && !t.eliminated ? 'active-matchup' : ''}">
                          ${renderSlot(t.fighters[0], true, t.qfWinners[0] === t.fighters[0])}
                          <div class="bracket-vs">VS</div>
                          ${renderSlot(t.fighters[1], false, t.qfWinners[0] === t.fighters[1])}
                        </div>
                        <div class="bracket-matchup">
                          ${renderSlot(t.fighters[2], false, t.qfWinners[1] === t.fighters[2])}
                          <div class="bracket-vs">VS</div>
                          ${renderSlot(t.fighters[3], false, t.qfWinners[1] === t.fighters[3])}
                        </div>
                        <div class="bracket-matchup">
                          ${renderSlot(t.fighters[4], false, t.qfWinners[2] === t.fighters[4])}
                          <div class="bracket-vs">VS</div>
                          ${renderSlot(t.fighters[5], false, t.qfWinners[2] === t.fighters[5])}
                        </div>
                        <div class="bracket-matchup">
                          ${renderSlot(t.fighters[6], false, t.qfWinners[3] === t.fighters[6])}
                          <div class="bracket-vs">VS</div>
                          ${renderSlot(t.fighters[7], false, t.qfWinners[3] === t.fighters[7])}
                        </div>
                      </div>

                      <!-- Semifinals -->
                      <div class="bracket-col">
                        <div class="bracket-col-title">SEMIFINALS</div>
                        <div class="bracket-matchup ${t.round === 1 && !t.eliminated ? 'active-matchup' : ''}">
                          ${renderSlot(t.qfWinners[0], t.qfWinners[0] === t.p1Id, t.sfWinners[0] && t.sfWinners[0] === t.qfWinners[0])}
                          <div class="bracket-vs">VS</div>
                          ${renderSlot(t.qfWinners[1], false, t.sfWinners[0] && t.sfWinners[0] === t.qfWinners[1])}
                        </div>
                        <div class="bracket-matchup">
                          ${renderSlot(t.qfWinners[2], false, t.sfWinners[1] && t.sfWinners[1] === t.qfWinners[2])}
                          <div class="bracket-vs">VS</div>
                          ${renderSlot(t.qfWinners[3], false, t.sfWinners[1] && t.sfWinners[1] === t.qfWinners[3])}
                        </div>
                      </div>

                      <!-- Grand Finals -->
                      <div class="bracket-col">
                        <div class="bracket-col-title">GRAND FINALS</div>
                        <div class="bracket-matchup ${t.round === 2 && !t.eliminated ? 'active-matchup' : ''}">
                          ${renderSlot(t.sfWinners[0], t.sfWinners[0] === t.p1Id, t.champion && t.champion === t.sfWinners[0])}
                          <div class="bracket-vs">VS</div>
                          ${renderSlot(t.sfWinners[1], false, t.champion && t.champion === t.sfWinners[1])}
                        </div>
                        <div class="bracket-champion-box ${t.champion ? 'crowned' : ''}">
                          <div style="font-size:0.65rem;color:#fde047;font-family:var(--font-retro);margin-bottom:4px;">👑 CHAMPION</div>
                          ${t.champion ? renderSlot(t.champion, t.champion === t.p1Id, true) : '<div class="bracket-slot tbd">🏆 AWAITING CHAMPION</div>'}
                        </div>
                      </div>
                    </div>

                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-top:0.8rem;">
                      <div class="stage-reward">🏆 Tournaments Won: <strong style="color:#fde047;">${StorageService.load().tournamentWins || 0}</strong> &nbsp;|&nbsp; 🪙 Total Bracket Prize Pool: <strong style="color:#4ade80;">1,200 Coins</strong></div>
                      <button id="btn-start-battle" class="btn-retro ${(t.eliminated || t.round >= 3) ? 'primary' : 'success'} huge">${btnLabel}</button>
                    </div>
                  </div>
                `;
              })() : this.selectedMode === 'BOSS_RUSH' ? `
                <div class="stage-inspector-panel" style="flex-direction:column;align-items:stretch;gap:1rem;border-color:#f43f5e;">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
                    <div>
                      <div class="stage-title" style="color:#f43f5e;font-size:0.95rem;">💀 BACK-TO-BACK OMNIVERSE BOSS GAUNTLET (7 BOSSES)</div>
                      <div class="stage-desc" style="margin-top:0.25rem;">Battle all 7 World Bosses in a row! Recover <strong style="color:#4ade80;">+25% Max HP</strong> after each victory. Stage 7 activates Roster Relay against The Entity!</div>
                    </div>
                    <div style="background:rgba(244,63,94,0.16);border:2px solid #f43f5e;padding:0.5rem 0.9rem;border-radius:10px;font-family:var(--font-retro);font-size:0.7rem;color:#fde047;">
                      ${StorageService.isBossRushCleared() ? '👑 GAUNTLET CONQUERED!' : '🔥 GAUNTLET UNCLEARED'}
                    </div>
                  </div>
                  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:0.55rem;">
                    ${[
                      { num: 1, id: 'ghast', label: 'GHAST', hp: '220 HP', reward: '+300🪙' },
                      { num: 2, id: 'warden', label: 'WARDEN', hp: '280 HP', reward: '+450🪙' },
                      { num: 3, id: 'asgore', label: 'ASGORE', hp: '320 HP', reward: '+600🪙' },
                      { num: 4, id: 'bowser', label: 'BOWSER', hp: '360 HP', reward: '+750🪙' },
                      { num: 5, id: 'rayquaza', label: 'RAYQUAZA', hp: '420 HP', reward: '+900🪙' },
                      { num: 6, id: 'spamton_neo', label: 'SPAMTON NEO', hp: '460 HP', reward: '+1,100🪙' },
                      { num: 7, id: 'the_entity', label: 'THE ENTITY', hp: '10,000 HP', reward: '+15,000🪙' }
                    ].map(b => {
                      const ch = getCharacterById(b.id);
                      return `
                        <div style="background:rgba(2,6,23,0.8);border:1px solid #475569;border-radius:10px;padding:0.6rem;text-align:center;">
                          <div style="font-family:var(--font-retro);font-size:0.55rem;color:#94a3b8;">STAGE ${b.num}</div>
                          <div style="font-size:1.8rem;margin:0.25rem 0;">${iconHTML(ch)}</div>
                          <div style="font-weight:800;font-size:0.78rem;color:#fff;">${b.label}</div>
                          <div style="font-size:0.7rem;color:#f43f5e;font-weight:700;">${b.hp}</div>
                          <div style="font-size:0.68rem;color:#fde047;margin-top:2px;">${b.reward}</div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;padding-top:0.4rem;">
                    <div class="stage-reward">🪙 Total Full-Clear Payout: <strong style="color:#4ade80;">+19,100 COINS!</strong> (Plus keep all boss coins earned even if defeated!)</div>
                    <button id="btn-start-battle" class="btn-retro danger huge">START BOSS RUSH 💀</button>
                  </div>
                </div>
              ` : this.selectedMode === 'ENDLESS' ? `
                <div class="world-tab-bar">
                  ${WORLDS.map(w => {
                    const isActive = w.id === currentWorld.id;
                    return `
                      <button class="world-tab-btn endless-world-btn ${isActive ? 'active' : ''}" data-world="${w.id}">
                        <span>${w.icon}</span> ${w.name} ARENA
                      </button>
                    `;
                  }).join('')}
                </div>
                <div class="stage-inspector-panel" style="border-color:#f97316;">
                  <div class="stage-inspector-info">
                    <div class="stage-title" style="color:#fb923c;font-size:0.95rem;">🔥 ENDLESS SURVIVAL HORDE ARENA — ${currentWorld.name}</div>
                    <div class="stage-desc">Survive infinite escalating waves with dynamic Arena Hazards! Every wave cleared heals <strong style="color:#4ade80;">+15 HP</strong> and awards <strong style="color:#fde047;">+50 Coins</strong>. Every 5th Wave is a <strong style="color:#f43f5e;">Boss Wave</strong>!</div>
                    <div class="stage-reward">
                      🏆 Personal Best Record: <strong style="color:#fde047;">WAVE ${StorageService.getBestEndlessWave()}</strong> &nbsp;|&nbsp; 🪙 +50 Coins / Wave Cleared
                    </div>
                  </div>
                  <button id="btn-start-battle" class="btn-retro warning huge">ENTER ENDLESS ARENA 🔥</button>
                </div>
              ` : this.selectedMode === 'SANDBOX' ? `
                <div class="world-tab-bar">
                  ${WORLDS.map(w => {
                    const isActive = w.id === currentWorld.id;
                    return `
                      <button class="world-tab-btn endless-world-btn ${isActive ? 'active' : ''}" data-world="${w.id}">
                        <span>${w.icon}</span> ${w.name} DOJO
                      </button>
                    `;
                  }).join('')}
                </div>
                <div class="stage-inspector-panel" style="border-color:#4ade80;">
                  <div class="stage-inspector-info">
                    <div class="stage-title" style="color:#4ade80;font-size:0.95rem;">🎯 SANDBOX DOJO — ${currentWorld.name} ARENA</div>
                    <div class="stage-desc">Practice combos, test World Stage Hazards & Pinball Bumpers, interact with Neutral NPCs, and unleash your <strong style="color:#fde047;">[Q] Overdrive Burst</strong> against an auto-regenerating 500 HP Training Dummy!</div>
                  </div>
                  <button id="btn-start-battle" class="btn-retro success huge">ENTER SANDBOX DOJO 🎯</button>
                </div>
              ` : `
                <div class="p2-match-preview" style="margin-bottom: 1.5rem; display: flex; justify-content: space-around; align-items: center; background: rgba(15,23,42,0.6); padding: 1rem; border-radius: 12px; border: 1px solid var(--panel-border);">
                  <div style="text-align: center; border: 2px solid #00ff66; padding: 1rem; border-radius: 10px; background: rgba(0,255,102,0.08); flex: 1; margin-right: 1rem;">
                    <h4 style="color: #00ff66; margin-bottom: 0.5rem; font-family: var(--font-retro); font-size: 0.8rem;">PLAYER 1 (WASD + SPACE)</h4>
                    <div style="font-size: 2.8rem; margin-bottom: 0.3rem;">${iconHTML(getCharacterById(this.selectedP1Char) || CHARACTERS[0])}</div>
                    <div style="font-family: var(--font-heading); font-weight: bold; font-size: 1.1rem; color: #ffffff;">${(getCharacterById(this.selectedP1Char) || {}).name}</div>
                  </div>
                  <div style="font-family: var(--font-heading); font-size: 2rem; font-weight: 900; color: #eab308; text-shadow: 0 0 10px rgba(234,179,8,0.5);">VS</div>
                  <div style="text-align: center; border: 2px solid #00ccff; padding: 1rem; border-radius: 10px; background: rgba(0,204,255,0.08); flex: 1; margin-left: 1rem;">
                    <h4 style="color: #00ccff; margin-bottom: 0.5rem; font-family: var(--font-retro); font-size: 0.8rem;">PLAYER 2 (ARROWS + SHIFT)</h4>
                    <div style="font-size: 2.8rem; margin-bottom: 0.3rem;">${iconHTML(getCharacterById(this.selectedP2Char) || CHARACTERS[0])}</div>
                    <div style="font-family: var(--font-heading); font-weight: bold; font-size: 1.1rem; color: #ffffff;">${(getCharacterById(this.selectedP2Char) || {}).name}</div>
                  </div>
                </div>
                <button id="btn-start-battle" class="btn-retro success huge">START 2P MATCH ⚔️</button>
              `}
            </div>
          </div>
        </div>
      `;

      // Bind Bounty Claim & Reroll Buttons
      container.querySelectorAll('.btn-claim-bounty').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.slot);
          const res = StorageService.claimBounty(idx);
          if (res && res.success) {
            this._lastBountyClaimMsg = `🎉 BOUNTY CLAIMED ("${res.title}"): +${res.coins}🪙 ${res.shards ? `+${res.shards}💎 SHARDS` : ''}!`;
            AudioService.playVictory();
            this.updateCoinsDisplay();
            this.renderBattleScreen(container);
          }
        });
      });

      container.querySelectorAll('.btn-reroll-bounty').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.slot);
          const res = StorageService.rerollBounty(idx);
          if (res && res.success) {
            this._lastBountyClaimMsg = null;
            AudioService.playCoin();
            this.renderBattleScreen(container);
          }
        });
      });

      // Bind Mutator Toggle Pills
      container.querySelectorAll('.mutator-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          const key = pill.dataset.mutator;
          if (key && key in this.mutators) {
            this.mutators[key] = !this.mutators[key];
            AudioService.playCoin();
            this.renderBattleScreen(container);
          }
        });
      });

      const rerollBtn = container.querySelector('#btn-reroll-bracket');
      if (rerollBtn) {
        rerollBtn.addEventListener('click', () => {
          this.initTournamentBracket();
          AudioService.playPackOpen();
          this.renderBattleScreen(container);
        });
      }

      // Bind P1 fighter selection
      container.querySelectorAll('.p1-card').forEach(card => {
        card.addEventListener('click', () => {
          this.selectedP1Char = card.dataset.id;
          if (this.selectedMode === 'TOURNAMENT') {
            this.initTournamentBracket();
          }
          this.renderBattleScreen(container);
        });
      });

      // Bind P2 fighter selection
      container.querySelectorAll('.p2-card').forEach(card => {
        card.addEventListener('click', () => {
          this.selectedP2Char = card.dataset.id;
          this.renderBattleScreen(container);
        });
      });

      container.querySelectorAll('.world-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const wId = btn.dataset.world;
          if (btn.classList.contains('endless-world-btn')) {
            this.selectedWorldId = wId;
            AudioService.playPackOpen();
            this.renderBattleScreen(container);
            return;
          }
          const wLevels = levels.filter(l => l.worldId === wId);
          const minLvl = wLevels[0] ? wLevels[0].level : 1;
          if (minLvl <= currentLvl + 1) {
            this.selectedWorldId = wId;
            this.selectedLevel = minLvl;
            AudioService.playPackOpen();
            this.renderBattleScreen(container);
          } else {
            AudioService.playStun();
          }
        });
      });

      container.querySelectorAll('.map-node').forEach(node => {
        node.addEventListener('click', () => {
          const lvlNum = parseInt(node.dataset.lvl);
          if (lvlNum <= currentLvl + 1) {
            this.selectedLevel = lvlNum;
            this.renderBattleScreen(container);
          } else {
            AudioService.playStun();
          }
        });
      });

      const modeCpu = container.querySelector('#mode-cpu');
      if (modeCpu) {
        modeCpu.addEventListener('click', () => {
          this.selectedMode = 'CPU';
          this.renderBattleScreen(container);
        });
      }

      const modeCoop = container.querySelector('#mode-coop');
      if (modeCoop) {
        modeCoop.addEventListener('click', () => {
          this.selectedMode = 'COOP';
          this.renderBattleScreen(container);
        });
      }

      const modeTournament = container.querySelector('#mode-tournament');
      if (modeTournament) {
        modeTournament.addEventListener('click', () => {
          this.selectedMode = 'TOURNAMENT';
          if (!this.tournament) this.initTournamentBracket();
          this.renderBattleScreen(container);
        });
      }

      const modeBossRush = container.querySelector('#mode-boss-rush');
      if (modeBossRush) {
        modeBossRush.addEventListener('click', () => {
          this.selectedMode = 'BOSS_RUSH';
          this.renderBattleScreen(container);
        });
      }

      const modeEndless = container.querySelector('#mode-endless');
      if (modeEndless) {
        modeEndless.addEventListener('click', () => {
          this.selectedMode = 'ENDLESS';
          this.renderBattleScreen(container);
        });
      }

      const modeP2 = container.querySelector('#mode-p2');
      if (modeP2) {
        modeP2.addEventListener('click', () => {
          this.selectedMode = 'P2';
          this.renderBattleScreen(container);
        });
      }

      const modeSandbox = container.querySelector('#mode-sandbox');
      if (modeSandbox) {
        modeSandbox.addEventListener('click', () => {
          this.selectedMode = 'SANDBOX';
          this.renderBattleScreen(container);
        });
      }

      const startBtn = container.querySelector('#btn-start-battle');
      if (startBtn) {
        startBtn.addEventListener('click', () => {
          if (this.selectedMode === 'TOURNAMENT' && this.tournament && (this.tournament.eliminated || this.tournament.round >= 3)) {
            this.initTournamentBracket();
            AudioService.playPackOpen();
            this.renderBattleScreen(container);
            return;
          }
          if (this.selectedMode === 'CPU' || this.selectedMode === 'COOP') {
            const curLvl = levels.find(l => l.level === this.selectedLevel);
            if (curLvl && curLvl.level <= currentLvl + 1 && curLvl.isPortal && curLvl.nextWorldId) {
              AudioService.playPackOpen();
              const nextWLevels = levels.filter(l => l.worldId === curLvl.nextWorldId);
              const nextLvlNum = nextWLevels[0] ? nextWLevels[0].level : curLvl.level + 1;
              StorageService.completeCampaignStage(curLvl.level);
              this.selectedWorldId = curLvl.nextWorldId;
              this.selectedLevel = nextLvlNum;
              this.renderBattleScreen(container);
              return;
            }
          }
          this.launchMatch();
        });
      }
    } catch (e) {
      console.error('Error rendering battle screen:', e);
      container.innerHTML = `
        <div style="padding: 2rem; text-align: center; color: #ef4444;">
          <h3>⚠️ CAMPAIGN MAP ERROR</h3>
          <p>${e.message}</p>
          <button class="btn-retro primary" onclick="localStorage.clear(); location.reload();">RESET SAVE PROGRESS</button>
        </div>
      `;
    }
  }

  // --- 2. PACK SHOP SCREEN ---
  renderPacksScreen(container) {
    container.innerHTML = `
      <div class="screen-wrapper">
        <div class="section-title">
          <h2>CARD PACK SHOP</h2>
          <p>Type how many packs to open at once! Rolling duplicates boosts that character (+5% stats, or +25% for Legendaries)!</p>
        </div>

        <div class="packs-grid">
          ${PACKS.map(pack => `
            <div class="pack-card ${pack.isComingSoon ? 'coming-soon' : ''}" style="background: ${pack.bgGradient}">
              ${pack.isComingSoon ? `<div class="coming-soon-badge">COMING SOON!</div>` : ''}
              <div class="pack-icon">${pack.icon}</div>
              <h3>${pack.name}</h3>
              <p>${pack.description}</p>
              <div class="pack-price" id="pack-price-${pack.id}">🪙 ${pack.cost} COINS</div>
              ${!pack.isComingSoon ? `
                <div class="pack-qty-row">
                  <span class="pack-qty-label">QTY:</span>
                  <input
                    type="number"
                    class="pack-qty-input"
                    id="pack-qty-${pack.id}"
                    data-pack="${pack.id}"
                    data-cost="${pack.cost}"
                    value="1"
                    min="1"
                    max="999"
                  />
                  <button type="button" class="btn-max-qty" data-pack="${pack.id}" data-cost="${pack.cost}" title="Set to max affordable packs">MAX</button>
                </div>
              ` : ''}
              <button class="btn-retro primary open-pack-btn" id="open-btn-${pack.id}" data-pack="${pack.id}" ${pack.isComingSoon ? 'disabled' : ''}>
                ${pack.isComingSoon ? 'LOCKED' : 'OPEN PACK 📦'}
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const syncPackCardUI = (packId, cost) => {
      const input = container.querySelector(`#pack-qty-${packId}`);
      const priceEl = container.querySelector(`#pack-price-${packId}`);
      const openBtn = container.querySelector(`#open-btn-${packId}`);
      if (!input) return 1;
      const qty = Math.max(1, Math.min(999, Math.floor(Number(input.value) || 1)));
      if (priceEl) priceEl.textContent = `🪙 ${(cost * qty).toLocaleString()} COINS`;
      if (openBtn) openBtn.textContent = qty > 1 ? `OPEN ${qty}x PACKS 📦` : 'OPEN PACK 📦';
      return qty;
    };

    container.querySelectorAll('.pack-qty-input').forEach(input => {
      const packId = input.dataset.pack;
      const cost = Number(input.dataset.cost) || 100;
      input.addEventListener('input', () => syncPackCardUI(packId, cost));
      input.addEventListener('change', () => {
        const qty = syncPackCardUI(packId, cost);
        input.value = String(qty);
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const qty = syncPackCardUI(packId, cost);
          this.handleOpenPack(packId, qty);
        }
      });
    });

    container.querySelectorAll('.btn-max-qty').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const packId = e.currentTarget.dataset.pack;
        const cost = Number(e.currentTarget.dataset.cost) || 100;
        const coins = StorageService.getCoins();
        const maxAffordable = Math.max(1, Math.min(999, Math.floor(coins / cost)));
        const input = container.querySelector(`#pack-qty-${packId}`);
        if (input) {
          input.value = String(maxAffordable);
          syncPackCardUI(packId, cost);
        }
      });
    });

    container.querySelectorAll('.open-pack-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const packId = e.currentTarget.dataset.pack;
        const input = container.querySelector(`#pack-qty-${packId}`);
        const qty = input ? Math.max(1, Math.min(999, Math.floor(Number(input.value) || 1))) : 1;
        this.handleOpenPack(packId, qty);
      });
    });
  }

  handleOpenPack(packId, count = 1) {
    const pack = PACKS.find(p => p.id === packId);
    if (!pack || pack.isComingSoon) return;

    const qty = Math.max(1, Math.min(999, Math.floor(Number(count) || 1)));
    const totalCost = pack.cost * qty;

    if (!StorageService.spendCoins(totalCost)) {
      const maxCanBuy = Math.floor(StorageService.getCoins() / pack.cost);
      alert(
        maxCanBuy > 0
          ? `Not enough coins for ${qty} packs (${totalCost.toLocaleString()} coins)! You can afford up to ${maxCanBuy} right now.`
          : 'Not enough coins! Win CPU battles to earn more.'
      );
      return;
    }

    this.updateCoinsDisplay();

    // Blooket Pack Drop Pool
    const pool = getCharactersByPack(packId);
    if (pool.length === 0) return;

    const totalWeight = pool.reduce((sum, c) => sum + ((RARITIES[c.rarity] && RARITIES[c.rarity].weight) || 50), 0);
    const rollOne = () => {
      let roll = Math.random() * totalWeight;
      for (const c of pool) {
        const w = (RARITIES[c.rarity] && RARITIES[c.rarity].weight) || 50;
        if (roll < w) return c;
        roll -= w;
      }
      return pool[0];
    };

    const results = [];
    for (let i = 0; i < qty; i++) {
      const rolledChar = rollOne();
      const unlockRes = StorageService.unlockCharacter(rolledChar.id);
      results.push({
        index: i + 1,
        char: rolledChar,
        isDuplicate: unlockRes.isDuplicate,
        duplicateCount: unlockRes.duplicateCount,
        boost: unlockRes.boost
      });
    }

    // Determine highest rarity pulled for burst FX & sound
    const rarityRank = { Common: 1, Rare: 2, Epic: 3, Legendary: 4 };
    let bestRarity = 'Common';
    for (const r of results) {
      const cr = (r.char && r.char.rarity) || 'Common';
      if ((rarityRank[cr] || 1) > (rarityRank[bestRarity] || 1)) {
        bestRarity = cr;
      }
    }

    // Show Blooket Wobble Animation
    const modal = this.app.querySelector('#pack-modal');
    const modalBox = this.app.querySelector('#pack-modal-box');
    const packBox = this.app.querySelector('#pack-stage-wobble');
    const packGraphic = this.app.querySelector('#pack-graphic');
    const reveal = this.app.querySelector('#pack-reveal');
    const singleView = this.app.querySelector('#reveal-single-view');
    const bulkView = this.app.querySelector('#reveal-bulk-view');

    if (modalBox) {
      modalBox.style.maxWidth = qty > 1 ? '600px' : '450px';
      modalBox.classList.remove('rarity-burst-Common', 'rarity-burst-Rare', 'rarity-burst-Epic', 'rarity-burst-Legendary');
    }

    packGraphic.style.background = pack.bgGradient;
    this.app.querySelector('#pack-modal-icon').textContent = pack.icon;
    this.app.querySelector('#pack-modal-title').textContent = qty > 1 ? `${qty}x ${pack.name}` : pack.name;

    packBox.classList.remove('hidden');
    packBox.classList.add('wobble');
    reveal.classList.add('hidden');
    reveal.classList.remove('card-flip-in');
    modal.classList.remove('hidden');

    AudioService.playPackOpen();

    setTimeout(() => {
      packBox.classList.remove('wobble');
      packBox.classList.add('hidden');

      if (modalBox) {
        modalBox.classList.add(`rarity-burst-${bestRarity}`);
      }
      AudioService.playRarityReveal(bestRarity);

      if (qty === 1) {
        singleView.classList.remove('hidden');
        singleView.style.display = 'flex';
        bulkView.classList.add('hidden');

        const { char: rolledChar, isDuplicate, duplicateCount, boost: b } = results[0];
        const rarityInfo = RARITIES[rolledChar.rarity] || RARITIES.Common;
        const rBadge = this.app.querySelector('#reveal-rarity');
        rBadge.textContent = rolledChar.rarity.toUpperCase();
        rBadge.style.background = rarityInfo.color;

        this.app.querySelector('#reveal-icon').innerHTML = iconHTML(rolledChar);
        this.app.querySelector('#reveal-name').textContent = rolledChar.name;
        this.app.querySelector('#reveal-desc').textContent = rolledChar.description;

        const dupeBanner = this.app.querySelector('#reveal-dupe-banner');
        if (dupeBanner) {
          if (isDuplicate) {
            const stepPct = rolledChar.rarity === 'Legendary' ? 25 : 5;
            dupeBanner.style.background = 'rgba(245, 158, 11, 0.2)';
            dupeBanner.style.border = '2px solid #f59e0b';
            dupeBanner.style.color = '#fde047';
            dupeBanner.innerHTML = `
              ⚡ DUPLICATE x${duplicateCount}! (+${stepPct}% POWER BOOST)<br/>
              <span style="font-size:0.74rem;color:#ffffff;">
                ${rolledChar.name} Total: +${b.damageBoost}% DMG | +${b.speedBoost}% SPD${b.speedBoost >= 15 ? ' (MAX)' : ''} | -${b.cooldownBoost}% CD${b.cooldownBoost >= 10 ? ' (MAX)' : ''}
              </span>
            `;
          } else {
            dupeBanner.style.background = 'rgba(34, 197, 94, 0.2)';
            dupeBanner.style.border = '2px solid #22c55e';
            dupeBanner.style.color = '#4ade80';
            dupeBanner.innerHTML = `✨ NEW CHARACTER UNLOCKED!`;
          }
          dupeBanner.classList.remove('hidden');
        }
      } else {
        singleView.classList.add('hidden');
        singleView.style.display = 'none';
        bulkView.classList.remove('hidden');

        const newCount = results.filter(r => !r.isDuplicate).length;
        const dupeCount = results.length - newCount;

        const titleEl = this.app.querySelector('#bulk-reveal-title');
        if (titleEl) titleEl.textContent = `🎉 OPENED ${qty}x ${pack.name.toUpperCase()}!`;

        const summaryEl = this.app.querySelector('#bulk-reveal-summary');
        if (summaryEl) {
          summaryEl.innerHTML = `
            <span style="background:rgba(34,197,94,0.2);border:1px solid #22c55e;color:#4ade80;padding:4px 10px;border-radius:999px;">✨ ${newCount} NEW UNLOCK${newCount === 1 ? '' : 'S'}</span>
            <span style="background:rgba(245,158,11,0.2);border:1px solid #f59e0b;color:#fde047;padding:4px 10px;border-radius:999px;">⚡ ${dupeCount} DUPLICATE BOOST${dupeCount === 1 ? '' : 'S'}</span>
          `;
        }

        const scrollEl = this.app.querySelector('#bulk-reveal-scroll');
        if (scrollEl) {
          scrollEl.innerHTML = results.map((item, idx) => {
            const c = item.char;
            const b = item.boost;
            const rarityInfo = RARITIES[c.rarity] || RARITIES.Common;
            const stepPct = c.rarity === 'Legendary' ? 25 : 5;
            const statusHTML = item.isDuplicate
              ? `<div class="bulk-item-status dupe">⚡ DUPE x${item.duplicateCount} (+${stepPct}% PWR) &rarr; +${b.damageBoost}% DMG | +${b.speedBoost}% SPD${b.speedBoost >= 15 ? ' (MAX)' : ''} | -${b.cooldownBoost}% CD${b.cooldownBoost >= 10 ? ' (MAX)' : ''}</div>`
              : `<div class="bulk-item-status new">✨ NEW CHARACTER UNLOCKED!</div>`;

            return `
              <div class="bulk-reveal-item" style="border-left: 4px solid ${rarityInfo.color}; animation-delay: ${Math.min(idx * 0.05, 0.75)}s;">
                <div class="bulk-item-num">#${item.index}</div>
                <div class="bulk-item-icon" style="background:${c.color}22;border:1px solid ${c.color};">${iconHTML(c)}</div>
                <div class="bulk-item-info">
                  <div class="bulk-item-header">
                    <span class="bulk-item-name">${c.name}</span>
                    <span class="rarity-badge" style="background:${rarityInfo.color};font-size:0.55rem;padding:2px 7px;">${c.rarity.toUpperCase()}</span>
                  </div>
                  ${statusHTML}
                </div>
              </div>
            `;
          }).join('');
          scrollEl.scrollTop = 0;
        }
      }

      reveal.classList.remove('hidden');
      reveal.classList.add('card-flip-in');
      this.checkAchievementsAndNotify();
    }, qty > 1 ? 900 : 1500);
  }

  // --- 3. ELEMENT SHOP & FORGE SCREEN ---
  renderElementsScreen(container) {
    container.innerHTML = `
      <div class="screen-wrapper">
        <div class="section-title">
          <h2>ELEMENT SHOP, FORGE & ASCENSION ⚒️</h2>
          <p>Equip elements to your fighters, Forge to <strong>LEVEL II (FORGED II)</strong> with Coins, and Ascend to <strong>LEVEL III (ASCENDED III)</strong> with Coins + 💎 Shards!</p>
        </div>

        <div class="elements-grid">
          ${Object.values(ELEMENTS).filter(e => !e.isHidden).map(el => {
            const isUnlocked = StorageService.isElementUnlocked(el.id);
            const lvl = StorageService.getElementLevel(el.id);
            const isForged = lvl >= 2;
            const isAscended = lvl >= 3;
            const forgeCost = el.forgeCost || 600;
            const ascendCost = el.ascendCost || 1200;
            const ascendShardCost = el.ascendShardCost || 3;
            const roman = isAscended ? 'III' : (isForged ? 'II' : '');
            const activeDesc = isAscended && el.ascendedDescription
              ? el.ascendedDescription
              : (isForged && el.forgedDescription ? el.forgedDescription : el.description);
            return `
              <div class="element-card ${isForged ? 'forged-card' : ''}" style="border-color: ${isAscended ? '#c084fc' : (isForged ? '#fde047' : el.color)}">
                <div class="elem-header" style="background: ${el.color}; position:relative;">
                  <span class="elem-icon">${el.icon}</span>
                  <span class="elem-title">${el.name} ${roman}</span>
                  ${isAscended ? `<span class="forged-badge" style="background:linear-gradient(90deg,#c084fc,#fde047);color:#0f172a;">🌟 ASCENDED III</span>` : (isForged ? `<span class="forged-badge">⚒️ FORGED II</span>` : '')}
                </div>
                <p class="elem-desc">${activeDesc}</p>
                ${!isForged && el.forgedDescription ? `
                  <div class="forge-preview-box">
                    <div style="color:#fde047;font-weight:800;font-size:0.72rem;margin-bottom:2px;">⚒️ LEVEL II FORGE UPGRADE:</div>
                    <div style="color:#cbd5e1;font-size:0.72rem;">${el.forgedDescription}</div>
                  </div>
                ` : (!isAscended && el.ascendedDescription ? `
                  <div class="forge-preview-box" style="border-color:#c084fc;">
                    <div style="color:#e9d5ff;font-weight:800;font-size:0.72rem;margin-bottom:2px;">🌟 LEVEL III ASCENSION UPGRADE:</div>
                    <div style="color:#cbd5e1;font-size:0.72rem;">${el.ascendedDescription}</div>
                  </div>
                ` : '')}
                <div class="elem-cost">${
                  !isUnlocked
                    ? `🪙 ${el.cost} Coins`
                    : (isAscended
                      ? `👑 MAX ASCENSION (LEVEL III)`
                      : (!isForged
                        ? `⚒️ Forge Cost: 🪙 ${forgeCost} Coins`
                        : `🌟 Ascend Cost: 🪙 ${ascendCost} + 💎 ${ascendShardCost} Shards`))
                }</div>
                ${isUnlocked ? `
                  <div style="display:flex;flex-direction:column;gap:0.45rem;width:100%;">
                    <button class="btn-retro success btn-equip-elem" data-elem="${el.id}">EQUIP TO FIGHTER ⚔️</button>
                    ${!isForged ? `
                      <button class="btn-retro warning btn-forge-elem" data-elem="${el.id}" data-cost="${forgeCost}" data-shards="0">⚒️ FORGE LVL II (🪙 ${forgeCost})</button>
                    ` : (!isAscended ? `
                      <button class="btn-retro primary btn-forge-elem" data-elem="${el.id}" data-cost="${ascendCost}" data-shards="${ascendShardCost}" style="background:linear-gradient(90deg,#9333ea,#ec4899);">🌟 ASCEND LVL III (🪙 ${ascendCost} + 💎 ${ascendShardCost})</button>
                    ` : '')}
                  </div>
                ` : `
                  <button class="btn-retro primary btn-buy-elem" data-elem="${el.id}">BUY ELEMENT 🛒</button>
                `}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('.btn-buy-elem').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const elId = e.currentTarget.dataset.elem;
        const elObj = ELEMENTS[elId];
        if (StorageService.spendCoins(elObj.cost)) {
          StorageService.unlockElement(elId);
          AudioService.playCoin();
          this.updateCoinsDisplay();
          this.checkAchievementsAndNotify();
          this.renderElementsScreen(container);
        } else {
          alert('Not enough coins to buy this element!');
        }
      });
    });

    container.querySelectorAll('.btn-forge-elem').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const elId = e.currentTarget.dataset.elem;
        const cost = Number(e.currentTarget.dataset.cost) || 600;
        const shardCost = Number(e.currentTarget.dataset.shards) || 0;
        const res = StorageService.upgradeElement(elId, cost, shardCost, e.shiftKey);
        if (res.success) {
          AudioService.playForge();
          this.updateCoinsDisplay();
          this.checkAchievementsAndNotify();
          this.renderElementsScreen(container);
        } else if (res.reason === 'SHARDS') {
          alert(`Not enough Duplicate Shards (💎) to Ascend to Level III! Need ${shardCost} 💎 Shards (earn from Duplicate pulls & Bounties).`);
        } else if (res.reason === 'COINS') {
          alert(`Not enough coins! Need ${cost} Coins.`);
        }
      });
    });

    container.querySelectorAll('.btn-equip-elem').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const elId = e.currentTarget.dataset.elem;
        this.promptEquipElement(elId);
      });
    });
  }

  promptEquipElement(elementId) {
    const unlockedChars = CHARACTERS.filter(c => StorageService.isCharacterUnlocked(c.id) && c.canEquipElements);
    const elemObj = ELEMENTS[elementId];

    const charListStr = unlockedChars.map(c => `[${c.id}] ${c.name}`).join('\n');
    const input = prompt(`Equip ${elemObj.name} to which character?\nEligible Characters:\n${charListStr}\n\nEnter Character ID (e.g. brawler, baseball_bat):`);

    if (input) {
      const match = unlockedChars.find(c => c.id === input.trim().toLowerCase());
      if (match) {
        StorageService.setEquippedElement(match.id, elementId);
        alert(`Successfully equipped ${elemObj.name} to ${match.name}!`);
        this.switchTab('BATTLE');
      } else {
        alert('Invalid character ID or character cannot equip elements (e.g. Legendaries).');
      }
    }
  }

  // --- 4. ROSTER SCREEN ---
  renderRosterScreen(container) {
    const shardCosts = { Common: 3, Rare: 5, Epic: 8, Legendary: 15 };
    container.innerHTML = `
      <div class="screen-wrapper">
        <div class="section-title">
          <h2>CHARACTER COLLECTION & SHARD CRAFTING 💎</h2>
          <p>Inspect your unlocked fighters, 🌟 Awakened Masteries (5x Dupes), or spend <strong>💎 Duplicate Shards (${StorageService.getShards()} owned)</strong> to craft missing fighters & duplicate boosts! <em>(Tip: Hold <strong>SHIFT + Click</strong> to upgrade the max amount possible at once!)</em></p>
        </div>

        <div class="roster-grid">
          ${CHARACTERS.map(c => {
            const unlocked = StorageService.isCharacterUnlocked(c.id);
            const eqElem = StorageService.getEquippedElement(c.id);
            const elem = eqElem ? ELEMENTS[eqElem] : null;
            const elemLvl = eqElem ? StorageService.getElementLevel(eqElem) : 1;
            const boost = StorageService.getCharacterBoost(c.id);
            const baseAtk = c.attackDmg || 0;
            const boostedAtk = boost.dupes > 0 && baseAtk ? Math.round(baseAtk * boost.damageMult * 10) / 10 : baseAtk;
            const craftCost = unlocked ? 4 : (shardCosts[c.rarity] || 5);
            const elemRoman = elemLvl >= 3 ? ' III (ASCENDED)' : (elemLvl >= 2 ? ' II (FORGED)' : '');

            return `
              <div class="roster-card ${unlocked ? 'unlocked' : 'locked'} ${boost.isAwakened ? 'awakened-card' : ''}">
                <div class="char-portrait" style="background: ${c.color}">
                  <span>${iconHTML(c)}</span>
                </div>
                <h3>${c.name} ${boost.isAwakened ? '🌟' : ''}</h3>
                <div class="rarity-tag ${c.rarity.toLowerCase()}">${c.rarity} (${c.pack} Pack)</div>
                <p class="char-desc">${c.description}</p>
                <div class="stats-row">
                  <span>HP: <strong>${c.baseHp}</strong></span>
                  <span>Attack: <strong>${boostedAtk || 'N/A'}${boost.dupes > 0 && baseAtk ? ` <small style="color:#fde047;">(+${boost.damageBoost}%)</small>` : ''}</strong></span>
                </div>
                ${boostBadgeHTML(c.id, false)}
                ${elem ? `<div class="equipped-elem-badge" style="background:${elem.color};${elemLvl >= 2 ? 'border:1px solid #fde047;' : ''}">${elem.icon} ${elem.name}${elemRoman} Equipped</div>` : ''}
                ${c.id !== 'the_entity' ? `
                  <button type="button" class="btn-retro ${unlocked ? 'warning' : 'primary'} btn-craft-shard" data-id="${c.id}" data-cost="${craftCost}" title="Hold SHIFT + Click to forge max possible dupes!" style="margin-top:0.5rem;width:100%;font-size:0.68rem;padding:0.35rem 0.5rem;position:relative;z-index:5;">
                    ${unlocked ? `⚡ FORGE +1 DUPE (💎 ${craftCost})` : `🔓 CRAFT FIGHTER (💎 ${craftCost})`}
                  </button>
                ` : ''}
                ${!unlocked ? `<div class="lock-overlay" style="pointer-events:none;">🔒 LOCKED</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('.btn-craft-shard').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const charId = btn.dataset.id;
        const cost = Number(btn.dataset.cost) || 5;
        const res = StorageService.craftFighterWithShards(charId, cost, e.shiftKey);
        if (res.success) {
          AudioService.playForge();
          this.updateCoinsDisplay();
          this.checkAchievementsAndNotify();
          this.renderRosterScreen(container);
        } else {
          alert(`Not enough Duplicate Shards! Need ${cost} 💎 Shards (you have ${StorageService.getShards()} 💎). Earn Shards from Duplicate pack pulls and Active Bounties!`);
        }
      });
    });
  }

  // --- 4B. TROPHIES & PLAYER TITLES SCREEN ---
  renderTrophiesScreen(container) {
    this.checkAchievementsAndNotify();
    const save = StorageService.load();
    const unlockedIds = save.unlockedAchievements || [];
    const equippedTitle = StorageService.getEquippedTitle();
    const perks = StorageService.getPerks();
    const ownedTrails = StorageService.getOwnedTrails();
    const equippedTrail = StorageService.getEquippedTrailId();

    const availableTitles = ['Rookie Bouncer'];
    ACHIEVEMENTS.forEach(ach => {
      if (unlockedIds.includes(ach.id) && ach.rewardTitle && !availableTitles.includes(ach.rewardTitle)) {
        availableTitles.push(ach.rewardTitle);
      }
    });

    const filter = this.trophyCategoryFilter || 'ALL';
    const categories = [
      { id: 'ALL', label: '🌟 ALL' },
      { id: 'COMBAT', label: '⚔️ COMBAT' },
      { id: 'MODES', label: '🗺️ MODES' },
      { id: 'COLLECTION', label: '📦 COLLECTION' },
      { id: 'ELEMENTS', label: '🧪 ELEMENTS' }
    ];
    const chainStatuses = EVOLVING_ACHIEVEMENTS
      .map(ch => getChainStatus(ch, save))
      .filter(ch => !ch.isSecret || ch.completedCount > 0);
    const visibleAchievementsCount = ACHIEVEMENTS.filter(a => !a.isSecret || unlockedIds.includes(a.id)).length;
    const visibleChains = chainStatuses.filter(c => filter === 'ALL' || c.category === filter);
    const maxedChains = chainStatuses.filter(c => c.isMaxed).length;
    const totalCoinsClaimed = chainStatuses.reduce((s, c) => s + c.totalCoinsEarned, 0);

    container.innerHTML = `
      <div class="screen-wrapper">
        <div class="section-title">
          <h2>TROPHY ROOM & EVOLVING ACHIEVEMENTS 🏅</h2>
          <p>Every achievement evolves through up to 6 tiers — Bronze to Mythic. Finish a tier and it evolves into a tougher one with bigger rewards and a new title!</p>
        </div>

        <!-- Equippable Player Title Selector -->
        <div class="card-panel" style="margin-bottom:1.25rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.75rem;">
            <h3 style="margin:0;color:#fde047;">👑 EQUIPPED PLAYER TITLE: <span style="color:#00f0ff;">${equippedTitle.toUpperCase()}</span></h3>
            <span style="font-size:0.78rem;color:#94a3b8;font-weight:700;">
              Tiers Cleared: <strong style="color:#4ade80;">${unlockedIds.length} / ${visibleAchievementsCount}</strong>
              &nbsp;•&nbsp; Chains Maxed: <strong style="color:#f43f5e;">${maxedChains} / ${chainStatuses.length}</strong>
              &nbsp;•&nbsp; Rewards: <strong style="color:#fde047;">🪙 ${totalCoinsClaimed.toLocaleString()}</strong>
            </span>
          </div>
          <div class="titles-pill-grid">
            ${availableTitles.map(t => `
              <button type="button" class="title-select-pill ${t === equippedTitle ? 'active' : ''}" data-title="${t}">
                👑 ${t} ${t === equippedTitle ? '✓' : ''}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Rewards Locker: perks + cosmetic trails earned from achievements -->
        <div class="card-panel" style="margin-bottom:1.25rem;">
          <h3 style="margin:0 0 0.6rem 0;color:#c084fc;">🎁 REWARDS LOCKER</h3>
          <div class="perk-row">
            ${Object.values(PERK_DEFS).map(p => {
              const cur = p.id === 'coinBoost' ? perks.coinBoost : perks.vitality;
              return `<span class="perk-chip ${cur > 0 ? 'active' : ''}" title="${p.name}: +${p.amount}${p.unit} per perk reward (max +${p.cap}%)">${p.icon} ${p.name}: <strong>+${cur}${p.unit}</strong> <em>(max ${p.cap}%)</em></span>`;
            }).join('')}
          </div>
          <div style="font-size:0.78rem;color:#94a3b8;font-weight:700;margin:0.7rem 0 0.4rem;">
            BALL TRAILS (${ownedTrails.length} / ${REWARD_TRAILS.length}) — shown behind your fighter in battle
          </div>
          <div class="titles-pill-grid">
            <button type="button" class="title-select-pill trail-select-pill ${!equippedTrail ? 'active' : ''}" data-trail="">🚫 Default ${!equippedTrail ? '✓' : ''}</button>
            ${REWARD_TRAILS.map(tr => {
              const owned = ownedTrails.includes(tr.id);
              return owned
                ? `<button type="button" class="title-select-pill trail-select-pill ${tr.id === equippedTrail ? 'active' : ''}" data-trail="${tr.id}">${tr.icon} ${tr.name} ${tr.id === equippedTrail ? '✓' : ''}</button>`
                : `<button type="button" class="title-select-pill trail-locked" disabled title="Earned by completing a Max Evolution achievement. Hover the final tier pips in the chains below to see which ones award trails."
>🔒 ${tr.name}</button>`;
            }).join('')}
          </div>
        </div>

        <!-- Category Filter -->
        <div class="info-filter-bar">
          ${categories.map(c => `
            <button type="button" class="info-topic-pill trophy-cat-pill ${filter === c.id ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>
          `).join('')}
        </div>

        <!-- Evolving Achievement Chains -->
        <div class="trophies-grid">
          ${visibleChains.map(ch => {
            const t = ch.activeTier;
            const doneCount = ch.completedCount;
            const isStandalone = !!ch.noLevelUp;
            return `
              <div class="trophy-card evolving ${ch.isMaxed ? 'unlocked maxed' : (doneCount > 0 ? 'in-progress' : 'locked')}"
                   style="--tier-color:${t.tierColor};--tier-border:${t.tierBorder};--tier-glow:${t.tierGlow};">
                <div class="trophy-icon">${t.icon}</div>
                <div class="trophy-info">
                  <div class="trophy-header-row">
                    <h4>${ch.chainName}</h4>
                    <span class="trophy-tier-badge">${isStandalone ? '🕵️ SECRET' : (ch.isMaxed ? '👑 MAXED' : t.tierBadge)}</span>
                  </div>
                  <div class="trophy-chain-name">${isStandalone ? 'SECRET ACHIEVEMENT (DOES NOT LEVEL UP)' : `${ch.isMaxed ? 'FINAL FORM: ' : 'NEXT: '}${t.shortName}`}</div>
                  <p class="trophy-desc">${t.description}</p>
                  <div class="trophy-progress-bar">
                    <div class="trophy-progress-fill" style="width:${ch.isMaxed ? 100 : ch.pct}%;"></div>
                  </div>
                  <div class="trophy-footer-row">
                    <span>${isStandalone ? 'Status: <strong>UNLOCKED</strong>' : `Progress: <strong>${ch.isMaxed ? t.target.toLocaleString() : ch.prog.current.toLocaleString()} / ${t.target.toLocaleString()}</strong> (${ch.isMaxed ? 100 : ch.pct}%)`}</span>
                    <span class="trophy-reward-badge">${ch.isMaxed ? '✅ CLAIMED' : `🪙 +${t.rewardCoins.toLocaleString()}`}</span>
                  </div>
                  ${!isStandalone ? `
                    <div class="tier-pips" title="${doneCount} / ${ch.totalTiers} tiers complete">
                      ${ch.tiers.map((tr, i) => `
                        <span class="tier-pip ${i < doneCount ? 'done' : (i === doneCount ? 'current' : '')}"
                              style="--pip-color:${tr.tierColor};"
                              title="${tr.tierLabel}: ${tr.shortName} (${tr.target.toLocaleString()}) → ${tr.rewards.map(describeReward).join(' + ')}">${i < doneCount ? '✔' : tr.tierRoman}</span>
                      `).join('')}
                    </div>
                  ` : ''}
                  <div class="trophy-reward-list">
                    <span class="trophy-reward-label">${isStandalone ? 'REWARDS' : (ch.isMaxed ? 'FINAL REWARDS' : 'NEXT REWARDS')}:</span>
                    ${t.bonusRewardLabels.map(l => `<span class="reward-chip">${l}</span>`).join('') || '<span class="reward-chip">🪙 Coins</span>'}
                  </div>
                  ${!isStandalone ? `
                    <div class="trophy-footer-row" style="margin-top:0.35rem;">
                      <span style="color:#94a3b8;">${doneCount}/${ch.totalTiers} tiers</span>
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('.trophy-cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        this.trophyCategoryFilter = btn.dataset.cat || 'ALL';
        this.renderTrophiesScreen(container);
      });
    });

    container.querySelectorAll('.trail-select-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        StorageService.setEquippedTrail(btn.dataset.trail || null);
        AudioService.playCoin();
        this.renderTrophiesScreen(container);
      });
    });

    container.querySelectorAll('.title-select-pill[data-title]').forEach(btn => {
      btn.addEventListener('click', () => {
        const newTitle = btn.dataset.title;
        if (newTitle) {
          StorageService.setEquippedTitle(newTitle);
          AudioService.playCoin();
          const navTitle = this.app.querySelector('#navbar-player-title');
          if (navTitle) navTitle.textContent = `👑 ${newTitle.toUpperCase()}`;
          this.renderTrophiesScreen(container);
        }
      });
    });
  }

  // --- LAUNCH MATCH ---
  launchMatch() {
    const container = this.app.querySelector('#screen-container');
    const gameView = this.app.querySelector('#game-view');
    const codeWidget = this.app.querySelector('.secret-code-widget');

    container.classList.add('hidden');
    if (codeWidget) codeWidget.classList.add('hidden');
    gameView.classList.remove('hidden');

    const p1Char = getCharacterById(this.selectedP1Char) || getCharacterById('brawler') || CHARACTERS[0];
    const p1Elem = p1Char ? StorageService.getEquippedElement(p1Char.id) : null;
    const p1Boost = StorageService.getCharacterBoost(p1Char.id);

    const levels = generateCampaignLevels();
    const maxUnlockedLvl = StorageService.getCampaignLevel() + 1;
    if ((this.selectedMode === 'CPU' || this.selectedMode === 'COOP') && (!this.selectedLevel || this.selectedLevel > maxUnlockedLvl)) {
      this.selectedLevel = maxUnlockedLvl;
    }
    const curLevel = levels.find(l => l.level === this.selectedLevel) || levels[0];

    // P1 Config (includes only P1's character-specific duplicate boost)
    const p1Config = { id: p1Char.id, element: p1Elem, boost: p1Boost };
    if (this.selectedMode === 'COOP') {
      const coopChar = getCharacterById(this.selectedP2Char) || getCharacterById('spear') || CHARACTERS[0];
      p1Config.coopPartner = {
        id: coopChar.id,
        element: StorageService.getEquippedElement(coopChar.id),
        boost: StorageService.getCharacterBoost(coopChar.id)
      };
    }
    this.usedEntityFighters = new Set([p1Char.id]);

    // P2 / CPU Configs
    let p2Configs = [];
    if (this.selectedMode === 'CPU' || this.selectedMode === 'COOP') {
      const enemiesList = (curLevel && curLevel.enemies && curLevel.enemies.length > 0) ? curLevel.enemies : ['brawler'];
      p2Configs = enemiesList.map(eId => ({
        id: eId,
        isCpu: true,
        isBoss: !!curLevel.isBoss,
        isEntityRaid: !!curLevel.isEntityRaid,
        bossTitle: curLevel.isBoss ? (curLevel.title || 'WORLD BOSS') : undefined,
        element: null,
        hpOverride: curLevel.isEntityRaid ? 10000 : (curLevel.isHorde ? 50 : (curLevel.isBoss ? 160 : null))
      }));
    } else if (this.selectedMode === 'TOURNAMENT') {
      if (!this.tournament || this.tournament.eliminated || this.tournament.round >= 3) {
        this.initTournamentBracket();
      }
      const t = this.tournament;
      const oppId = t.round === 0
        ? t.fighters[1]
        : (t.round === 1 ? t.qfWinners[1] : t.sfWinners[1]);
      const oppChar = getCharacterById(oppId) || CHARACTERS[0];
      const isGrandFinals = t.round === 2;
      p2Configs = [{
        id: oppChar.id,
        isCpu: true,
        isBoss: isGrandFinals,
        bossTitle: isGrandFinals ? `GRAND FINALIST: ${oppChar.name}` : undefined,
        hpOverride: isGrandFinals ? Math.round((oppChar.baseHp || 100) * 1.35) : null
      }];
    } else if (this.selectedMode === 'P2') {
      const p2Char = getCharacterById(this.selectedP2Char) || getCharacterById('spear') || CHARACTERS[0];
      const p2Elem = p2Char ? StorageService.getEquippedElement(p2Char.id) : null;
      const p2Boost = StorageService.getCharacterBoost(p2Char.id);
      p2Configs = [{ id: p2Char.id, isCpu: false, element: p2Elem, boost: p2Boost }];
    }

    // Set HUD Text
    const p1Title = StorageService.getEquippedTitle();
    if (this.selectedMode === 'COOP') {
      const coopChar = getCharacterById(this.selectedP2Char) || CHARACTERS[0];
      this.app.querySelector('#p1-name').textContent = `CO-OP: ${p1Char.name.toUpperCase()} + ${coopChar.name.toUpperCase()}`;
    } else {
      this.app.querySelector('#p1-name').textContent = `${p1Char.name.toUpperCase()} [${p1Title.toUpperCase()}]`;
    }
    this.app.querySelector('#p1-icon').innerHTML = iconHTML(p1Char);

    if (this.selectedMode === 'P2') {
      const p2Char = getCharacterById(this.selectedP2Char) || getCharacterById('spear') || CHARACTERS[0];
      this.app.querySelector('#p2-name').textContent = p2Char.name.toUpperCase();
      this.app.querySelector('#p2-icon').innerHTML = iconHTML(p2Char);
      const hudStatus = this.app.querySelector('#hud-status');
      if (hudStatus) hudStatus.textContent = 'P1: WASD + SPACE + [Q] ULT | P2: ARROWS + SHIFT + [/] ULT';
    } else if (this.selectedMode === 'TOURNAMENT') {
      const oppChar = getCharacterById(p2Configs[0]?.id) || CHARACTERS[0];
      const rName = this.tournament.round === 0 ? 'QUARTERFINALS' : (this.tournament.round === 1 ? 'SEMIFINALS' : 'GRAND FINALS');
      this.app.querySelector('#p2-name').textContent = `${rName}: ${oppChar.name.toUpperCase()}`;
      this.app.querySelector('#p2-icon').innerHTML = iconHTML(oppChar);
      const hudStatus = this.app.querySelector('#hud-status');
      if (hudStatus) hudStatus.textContent = `👑 OOO TOURNAMENT — ${rName} MATCH! | [Q] OVERDRIVE BURST`;
    } else if (this.selectedMode === 'BOSS_RUSH') {
      this.app.querySelector('#p2-name').textContent = 'STAGE 1/7: GHAST';
      this.app.querySelector('#p2-icon').innerHTML = '👑';
      const hudStatus = this.app.querySelector('#hud-status');
      if (hudStatus) hudStatus.textContent = '💀 7-BOSS RUSH GAUNTLET — HEAL +25% HP PER BOSS CLEARED!';
    } else if (this.selectedMode === 'ENDLESS') {
      this.app.querySelector('#p2-name').textContent = 'WAVE 1';
      this.app.querySelector('#p2-icon').innerHTML = '🔥';
      const hudStatus = this.app.querySelector('#hud-status');
      if (hudStatus) hudStatus.textContent = '🔥 ENDLESS SURVIVAL — +15 HP & +50 COINS PER WAVE!';
    } else if (this.selectedMode === 'SANDBOX') {
      this.app.querySelector('#p2-name').textContent = 'TRAINING DUMMY (500 HP)';
      this.app.querySelector('#p2-icon').innerHTML = '🎯';
      const hudStatus = this.app.querySelector('#hud-status');
      if (hudStatus) hudStatus.textContent = '🎯 SANDBOX DOJO — TEST HAZARDS, NEUTRALS & [Q] OVERDRIVE BURST!';
    } else {
      const firstEnemyId = (p2Configs[0] && p2Configs[0].id) ? p2Configs[0].id : 'brawler';
      const p2Char = getCharacterById(firstEnemyId) || CHARACTERS[0];
      this.app.querySelector('#p2-name').textContent = (curLevel.isEntityRaid ? 'THE ENTITY (10,000 HP)' : (curLevel.isHorde ? `HORDE (${p2Configs.length})` : p2Char.name)).toUpperCase();
      this.app.querySelector('#p2-icon').innerHTML = curLevel.isEntityRaid ? '👁️' : (curLevel.isHorde ? '👾' : iconHTML(p2Char));
      const hudStatus = this.app.querySelector('#hud-status');
      if (hudStatus) {
        hudStatus.textContent = curLevel.isEntityRaid
          ? '👁️ DEFEAT THE ENTITY (10,000 HP) USING YOUR ROSTER FOR 15,000 COINS! | WASD + SPACE + [Q] ULT'
          : (this.selectedMode === 'COOP' ? '🤝 2P CO-OP: P1 (WASD+SPACE+Q) & P2 (ARROWS+SHIFT+/)' : 'P1: WASD + SPACE + [Q] OVERDRIVE');
      }
    }

    const worldId = (this.selectedMode === 'CPU' || this.selectedMode === 'COOP')
      ? ((curLevel && curLevel.worldId) || this.selectedWorldId || 'BASIC')
      : (this.selectedMode === 'BOSS_RUSH' ? 'MINECRAFT' : (this.selectedWorldId || 'BASIC'));

    // Start Engine (creates a fresh GameEngine instance on this.engine)
    this.onStartMatch(this.selectedMode, p1Config, p2Configs, (winner) => {
      this.handleMatchGameOver(winner, curLevel);
    }, worldId, this.mutators);

    if (this.engine) {
      this.engine.onWaveUpdate = (info) => {
        const p2NameEl = this.app.querySelector('#p2-name');
        const p2IconEl = this.app.querySelector('#p2-icon');
        if (info.mode === 'BOSS_RUSH') {
          const bossLabel = info.title || (info.def && info.def.name ? info.def.name.toUpperCase() : 'BOSS');
          if (p2NameEl) p2NameEl.textContent = `STAGE ${info.stage}/${info.total}: ${bossLabel}`;
          if (p2IconEl) p2IconEl.innerHTML = info.stage === info.total ? '👁️' : '👑';
          if (info.stage === info.total) {
            this.engine.onPlayerFallenInRaid = (bossHp) => this.showEntityRelayModal(bossHp, curLevel);
          }
        } else if (info.mode === 'ENDLESS') {
          if (p2NameEl) p2NameEl.textContent = `WAVE ${info.wave}${info.isBossWave ? ' (BOSS)' : ''}`;
          if (p2IconEl) p2IconEl.innerHTML = info.isBossWave ? '👑' : '🔥';
        }
      };
    }

    if (this.engine && (this.selectedMode === 'CPU' || this.selectedMode === 'COOP') && curLevel && curLevel.isEntityRaid) {
      this.engine.onPlayerFallenInRaid = (bossHp) => this.showEntityRelayModal(bossHp, curLevel);
    }
  }

  showEntityRelayModal(bossHp, curLevel) {
    const remainingChars = CHARACTERS.filter(
      c => StorageService.isCharacterUnlocked(c.id) && !this.usedEntityFighters.has(c.id)
    );
    if (remainingChars.length === 0) {
      return false; // No unlocked fighters remaining -> end match
    }

    const modal = this.app.querySelector('#entity-relay-modal');
    const sub = this.app.querySelector('#relay-subtitle');
    const grid = this.app.querySelector('#relay-fighter-grid');
    const giveUpBtn = this.app.querySelector('#btn-give-up-relay');
    if (!modal || !grid) return false;

    AudioService.playKnockout();
    if (sub) {
      sub.textContent = `👁️ THE ENTITY REMAINING HP: ${bossHp.toLocaleString()} / 10,000 HP  •  ${remainingChars.length} FIGHTER${remainingChars.length === 1 ? '' : 'S'} LEFT!`;
    }

    grid.innerHTML = remainingChars.map(c => {
      const eqElem = StorageService.getEquippedElement(c.id);
      const elem = eqElem ? ELEMENTS[eqElem] : null;
      const rarityStr = c.rarity ? String(c.rarity) : 'Common';
      return `
        <div class="fighter-card relay-card" data-id="${c.id}" style="cursor:pointer;">
          <div class="char-icon">${iconHTML(c)}</div>
          <div class="char-name">${c.name || c.id}</div>
          <div class="char-badge ${rarityStr.toLowerCase()}">${rarityStr}</div>
          ${elem ? `<div class="elem-badge" style="background:${elem.color}">${elem.icon} ${elem.name}</div>` : ''}
          ${boostBadgeHTML(c.id, true)}
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.relay-card').forEach(card => {
      card.addEventListener('click', () => {
        const nextId = card.dataset.id;
        const nextChar = getCharacterById(nextId);
        if (!nextChar) return;
        this.usedEntityFighters.add(nextId);
        this.selectedP1Char = nextId;
        modal.classList.add('hidden');

        const p1NameEl = this.app.querySelector('#p1-name');
        const p1IconEl = this.app.querySelector('#p1-icon');
        if (p1NameEl) p1NameEl.textContent = nextChar.name.toUpperCase();
        if (p1IconEl) p1IconEl.innerHTML = iconHTML(nextChar);

        if (this.engine) {
          this.engine.spawnReplacementPlayer({
            id: nextChar.id,
            element: StorageService.getEquippedElement(nextChar.id),
            boost: StorageService.getCharacterBoost(nextChar.id)
          });
        }
      });
    });

    if (giveUpBtn) {
      giveUpBtn.onclick = () => {
        modal.classList.add('hidden');
        if (this.engine) this.engine.stop();
        this.handleMatchGameOver('P2/CPU', curLevel);
      };
    }

    modal.classList.remove('hidden');
    return true;
  }

  handleMatchGameOver(winner, curLevel) {
    StorageService.resetBonusCoins();
    const relayModal = this.app.querySelector('#entity-relay-modal');
    if (relayModal) relayModal.classList.add('hidden');

    const resultModal = this.app.querySelector('#result-modal');
    const resultTitle = this.app.querySelector('#result-title');
    const resultSub = this.app.querySelector('#result-subtitle');
    const resultCoins = this.app.querySelector('#result-coins');

    const p1Char = getCharacterById(this.selectedP1Char) || CHARACTERS[0];
    const p2Char = getCharacterById(this.selectedP2Char) || CHARACTERS[0];

    if (winner === 'P1') {
      StorageService.recordWin();
    }

    if (this.selectedMode === 'P2') {
      const reward = 50;
      StorageService.addCoins(reward);
      if (winner === 'P1') {
        resultTitle.textContent = 'PLAYER 1 VICTORY! 🏆';
        resultTitle.style.color = '#22c55e';
        resultSub.textContent = `${p1Char.name} (P1) defeated ${p2Char.name} (P2)!`;
      } else {
        resultTitle.textContent = 'PLAYER 2 VICTORY! 🏆';
        resultTitle.style.color = '#00ccff';
        resultSub.textContent = `${p2Char.name} (P2) defeated ${p1Char.name} (P1)!`;
      }
      resultCoins.textContent = `+${reward} COINS REWARD!`;
      AudioService.playVictory();
    } else if (this.selectedMode === 'TOURNAMENT') {
      const t = this.tournament;
      if (t) {
        if (t.round === 0) {
          t.qfWinners[0] = winner === 'P1' ? t.fighters[0] : t.fighters[1];
          t.qfWinners[1] = Math.random() < 0.5 ? t.fighters[2] : t.fighters[3];
          t.qfWinners[2] = Math.random() < 0.5 ? t.fighters[4] : t.fighters[5];
          t.qfWinners[3] = Math.random() < 0.5 ? t.fighters[6] : t.fighters[7];
        } else if (t.round === 1) {
          t.sfWinners[0] = winner === 'P1' ? t.qfWinners[0] : t.qfWinners[1];
          t.sfWinners[1] = Math.random() < 0.5 ? t.qfWinners[2] : t.qfWinners[3];
        } else if (t.round === 2) {
          t.champion = winner === 'P1' ? t.sfWinners[0] : t.sfWinners[1];
        }

        if (winner === 'P1') {
          const roundPayouts = [150, 300, 750];
          const reward = roundPayouts[t.round] || 200;
          StorageService.addCoins(reward);
          if (t.round === 2) {
            t.round = 3;
            StorageService.recordTournamentWin();
            resultTitle.textContent = '👑 OOO TOURNAMENT CHAMPION! 🏆';
            resultTitle.style.color = '#fde047';
            resultSub.textContent = `${p1Char.name} swept the 8-Fighter Championship Bracket!`;
            resultCoins.textContent = `+${reward} COINS GRAND FINALS JACKPOT!`;
          } else {
            const nextRoundName = t.round === 0 ? 'SEMIFINALS' : 'GRAND FINALS';
            t.round++;
            resultTitle.textContent = `⚔️ ADVANCED TO ${nextRoundName}!`;
            resultTitle.style.color = '#22c55e';
            resultSub.textContent = `${p1Char.name} won the bracket match and advances!`;
            resultCoins.textContent = `+${reward} COINS ROUND REWARD!`;
          }
          AudioService.playVictory();
        } else {
          t.eliminated = true;
          const consolation = 40;
          StorageService.addCoins(consolation);
          resultTitle.textContent = '💀 ELIMINATED FROM BRACKET!';
          resultTitle.style.color = '#ef4444';
          resultSub.textContent = `You were knocked out of the tournament! Start a new bracket to try again.`;
          resultCoins.textContent = `+${consolation} COINS CONSOLATION`;
          AudioService.playDefeat();
        }
      }
    } else if (this.selectedMode === 'BOSS_RUSH') {
      const totalBosses = (this.engine && this.engine.bossRushQueue) ? this.engine.bossRushQueue.length : 7;
      const stageReached = this.engine ? (this.engine.bossRushStage + 1) : 1;
      const bossCoins = this.engine ? (this.engine.bossRushCoinsEarned || 0) : 0;
      const entityDmgCoins = (this.engine && this.engine.isEntityMatch && winner !== 'P1')
        ? Math.floor(this.engine.entityDamageDealt || 0)
        : 0;
      const totalReward = bossCoins + entityDmgCoins;
      if (totalReward > 0) StorageService.addCoins(totalReward);

      if (winner === 'P1') {
        StorageService.setBossRushCleared();
        StorageService.recordEntityDamage(10000);
        resultTitle.textContent = '👑 BOSS RUSH CONQUERED! 🏆';
        resultTitle.style.color = '#fde047';
        resultSub.textContent = `You defeated all ${totalBosses} World Bosses including Spamton NEO & The Entity!`;
        resultCoins.textContent = `+${totalReward.toLocaleString()} COINS GRAND REWARD!`;
        AudioService.playVictory();
      } else {
        resultTitle.textContent = `💀 FELL AT BOSS ${stageReached} / ${totalBosses}`;
        resultTitle.style.color = '#f43f5e';
        resultSub.textContent = `You cleared ${Math.max(0, stageReached - 1)} Boss(es) in the Boss Rush Gauntlet!`;
        resultCoins.textContent = `+${totalReward.toLocaleString()} COINS EARNED!`;
        AudioService.playDefeat();
      }
    } else if (this.selectedMode === 'ENDLESS') {
      const currentWave = this.engine ? (this.engine.endlessWave || 1) : 1;
      const wavesCleared = Math.max(0, currentWave - 1);
      const rec = StorageService.recordEndlessWave(wavesCleared);
      const coinsEarned = this.engine ? (this.engine.endlessCoinsEarned || wavesCleared * 50) : 0;
      if (coinsEarned > 0) StorageService.addCoins(coinsEarned);

      resultTitle.textContent = `🔥 REACHED WAVE ${currentWave}!`;
      resultTitle.style.color = wavesCleared >= 5 ? '#fde047' : '#fb923c';
      resultSub.textContent = `Waves Cleared: ${wavesCleared}  •  Personal Best: Wave ${rec.bestWave}${rec.isNewRecord && wavesCleared > 0 ? ' (NEW RECORD! 🎉)' : ''}`;
      resultCoins.textContent = `+${coinsEarned.toLocaleString()} COINS EARNED!`;
      if (wavesCleared > 0) AudioService.playVictory();
      else AudioService.playDefeat();
    } else if (curLevel && curLevel.isEntityRaid) {
      if (winner === 'P1') {
        const reward = 15000;
        StorageService.addCoins(reward);
        StorageService.recordEntityDamage(10000);
        StorageService.completeCampaignStage(curLevel.level);
        StorageService.recordStageStars(curLevel.level, 3);

        resultTitle.textContent = '💥 THE ENTITY OBLITERATED! 🏆';
        resultTitle.style.color = '#fde047';
        resultSub.textContent = `You conquered all 10,000 HP of The Entity using ${this.usedEntityFighters ? this.usedEntityFighters.size : 1} fighter(s)! ⭐⭐⭐`;
        resultCoins.textContent = `+15,000 COINS GRAND REWARD!`;
        AudioService.playVictory();
      } else {
        const dmgDealt = Math.floor(this.engine ? (this.engine.entityDamageDealt || 0) : 0);
        const rec = StorageService.recordEntityDamage(dmgDealt);
        const reward = dmgDealt;
        StorageService.addCoins(reward);

        resultTitle.textContent = '👁️ ALL FIGHTERS DEFEATED! 👁️';
        resultTitle.style.color = '#f43f5e';
        resultSub.textContent = `You dealt ${dmgDealt.toLocaleString()} / 10,000 DAMAGE to The Entity! (Best: ${rec.bestDamage.toLocaleString()} DMG)`;
        resultCoins.textContent = `+${reward.toLocaleString()} COINS EARNED (1 Coin / DMG)!`;
        AudioService.playDefeat();
      }
    } else {
      if (winner === 'P1') {
        // Compute 1-3 Star Rating based on P1 surviving HP ratio
        const p1Alive = this.engine && this.engine.players
          ? this.engine.players.find(p => p.isPlayer1 && p.isAlive)
          : null;
        const hpPct = p1Alive ? (p1Alive.hp / Math.max(1, p1Alive.maxHp || 100)) : 0.5;
        const earnedStars = hpPct >= 0.7 ? 3 : (hpPct >= 0.35 ? 2 : 1);
        const starRes = StorageService.recordStageStars(curLevel.level, earnedStars);
        const starBonus = earnedStars === 3 ? 25 : (earnedStars === 2 ? 10 : 0);
        const reward = (curLevel.rewardCoins || 100) + starBonus;
        StorageService.addCoins(reward);
        const prevCampaignLvl = StorageService.getCampaignLevel();
        const newCampaignLvl = StorageService.completeCampaignStage(curLevel.level);
        const levels = generateCampaignLevels();
        if (curLevel.level === prevCampaignLvl + 1) {
          const nextLevelNum = Math.min(levels.length, newCampaignLvl + 1);
          this.selectedLevel = nextLevelNum;
          const nextLvl = levels.find(l => l.level === nextLevelNum);
          if (nextLvl) {
            this.selectedWorldId = nextLvl.worldId;
          }
        }
        resultTitle.textContent = `VICTORY! ${'⭐'.repeat(earnedStars)}${'☆'.repeat(3 - earnedStars)}`;
        resultTitle.style.color = '#22c55e';
        resultSub.textContent = `Stage Cleared (${Math.round(hpPct * 100)}% HP Remaining)!${starRes.isImproved ? ' 🌟 NEW STAR RECORD!' : ''}`;
        resultCoins.textContent = `+${reward} COINS REWARD!${starBonus > 0 ? ` (incl. +${starBonus}⭐ Bonus)` : ''}`;
        AudioService.playVictory();
      } else {
        resultTitle.textContent = 'DEFEAT!';
        resultTitle.style.color = '#ef4444';
        resultSub.textContent = `You were knocked out!`;
        resultCoins.textContent = `+0 Coins (Try Again)`;
        AudioService.playDefeat();
      }
    }

    if (this.engine && this.engine.activeMatchupEasterEgg) {
      const ee = this.engine.activeMatchupEasterEgg;
      const p1Id = this.selectedP1Char;
      const p2Ent = (this.engine.players || []).find(p => !p.isPlayer1);
      const p2Id = p2Ent ? p2Ent.id : this.selectedP2Char;
      const winnerId = (winner === 'P1') ? p1Id : p2Id;
      const victoryQuote = ee.victory ? (ee.victory[winnerId] || (winner === 'P1' ? ee.victory.p1 : ee.victory.p2)) : null;
      if (victoryQuote && resultSub) {
        const effLine = ee.combatEffect ? `<br><span style="font-size:0.75rem;color:${ee.color || '#38bdf8'};font-family:var(--font-retro);margin-top:2px;display:inline-block;">⚔️ COMBAT DUEL: ${ee.combatEffect.name}</span>` : '';
        resultSub.innerHTML = `<span style="color:#fde047;font-weight:700;">"${victoryQuote}"</span><br><span style="font-size:0.75rem;color:#94a3b8;font-family:var(--font-retro);margin-top:4px;display:inline-block;">★ ${ee.title} ★</span>${effLine}`;
      }
    }

    if (StorageService.bonusCoinsThisMatch > 0 && resultCoins) {
      resultCoins.textContent += `  (+${StorageService.bonusCoinsThisMatch.toLocaleString()} 💰 Coin Magnet perk)`;
    }

    this.updateCoinsDisplay();
    this.checkAchievementsAndNotify();
    resultModal.classList.remove('hidden');
  }

  // --- 5. KEYBOARD CONTROLS & AUDIO SETTINGS SCREEN ---
  renderSettingsScreen(container) {
    const keybinds = StorageService.getKeybinds();
    const bgmVolPct = Math.round(AudioService.getBgmVolume() * 100);
    const sfxVolPct = Math.round(AudioService.getSfxVolume() * 100);

    const formatKey = (code) => {
      if (!code) return 'NONE';
      if (code.startsWith('Key')) return code.substring(3);
      if (code.startsWith('Digit')) return code.substring(5);
      if (code.startsWith('Numpad')) return 'NUM ' + code.substring(6);
      if (code === 'Space') return 'SPACE';
      if (code === 'ShiftLeft') return 'L-SHIFT';
      if (code === 'ShiftRight') return 'R-SHIFT';
      if (code === 'ControlLeft') return 'L-CTRL';
      if (code === 'ControlRight') return 'R-CTRL';
      if (code === 'AltLeft') return 'L-ALT';
      if (code === 'AltRight') return 'R-ALT';
      if (code === 'ArrowUp') return '↑ UP';
      if (code === 'ArrowDown') return '↓ DOWN';
      if (code === 'ArrowLeft') return '← LEFT';
      if (code === 'ArrowRight') return '→ RIGHT';
      if (code === 'Enter') return 'ENTER';
      return code.toUpperCase();
    };

    const rows = [
      { id: 'up', label: 'Move Up' },
      { id: 'down', label: 'Move Down' },
      { id: 'left', label: 'Move Left' },
      { id: 'right', label: 'Move Right' },
      { id: 'action', label: 'Primary Attack' },
      { id: 'secondary', label: 'Secondary Ability' }
    ];

    container.innerHTML = `
      <div class="screen-wrapper">
        <div class="section-title">
          <h2>AUDIO MIXER & KEYBOARD CONTROLS</h2>
          <p>Fine-tune Music & Sound Effect levels or customize keybinds for Player 1 and Player 2.</p>
        </div>

        <!-- Studio Audio Mixer Panel -->
        <div class="card-panel audio-mixer-panel" style="margin-bottom:1.25rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.85rem;">
            <h3 style="margin:0;color:#00f0ff;font-family:var(--font-retro);font-size:0.82rem;">🎛️ STUDIO AUDIO MIXER</h3>
            <button type="button" id="btn-test-sfx" class="btn-retro primary" style="padding:0.35rem 0.75rem;font-size:0.65rem;">🔊 TEST SOUND</button>
          </div>
          <div class="audio-sliders-grid">
            <div class="audio-slider-row">
              <div class="audio-slider-label">
                <span>🎵 Music (BGM) Volume</span>
                <strong id="bgm-vol-val" style="color:#00f0ff;">${bgmVolPct}%</strong>
              </div>
              <input type="range" id="slider-bgm-vol" class="retro-slider" min="0" max="100" value="${bgmVolPct}" />
            </div>
            <div class="audio-slider-row">
              <div class="audio-slider-label">
                <span>💥 Sound Effects (SFX) Volume</span>
                <strong id="sfx-vol-val" style="color:#4ade80;">${sfxVolPct}%</strong>
              </div>
              <input type="range" id="slider-sfx-vol" class="retro-slider" min="0" max="100" value="${sfxVolPct}" />
            </div>
          </div>
        </div>

        <div class="controls-grid">
          <!-- Player 1 Card -->
          <div class="controls-card p1">
            <div class="controls-card-header">
              <span>🟢</span>
              <h3>PLAYER 1 CONTROLS</h3>
            </div>
            <div class="keybind-list">
              ${rows.map(r => `
                <div class="keybind-row">
                  <span class="keybind-label">${r.label}</span>
                  <button class="keybind-btn" data-player="p1" data-action="${r.id}">
                    ${formatKey(keybinds.p1[r.id])}
                  </button>
                </div>
              `).join('')}
            </div>
            <p style="margin-top: 1rem; font-size: 0.75rem; color: #94a3b8;">
              💡 Solo mode: Human P1 aims at the mouse cursor.
            </p>
          </div>

          <!-- Player 2 Card -->
          <div class="controls-card p2">
            <div class="controls-card-header">
              <span>🔵</span>
              <h3>PLAYER 2 CONTROLS</h3>
            </div>
            <div class="keybind-list">
              ${rows.map(r => `
                <div class="keybind-row">
                  <span class="keybind-label">${r.label}</span>
                  <button class="keybind-btn" data-player="p2" data-action="${r.id}">
                    ${formatKey(keybinds.p2[r.id])}
                  </button>
                </div>
              `).join('')}
            </div>
            <p style="margin-top: 1rem; font-size: 0.75rem; color: #94a3b8;">
              💡 2-Player mode: Player 2 aims toward their opponent.
            </p>
          </div>
        </div>

        <div class="controls-actions">
          <button id="btn-reset-keybinds" class="btn-retro warning">RESET TO DEFAULTS 🔄</button>
        </div>
      </div>
    `;

    // Audio Mixer Sliders
    const bgmSlider = container.querySelector('#slider-bgm-vol');
    const bgmValEl = container.querySelector('#bgm-vol-val');
    if (bgmSlider) {
      bgmSlider.addEventListener('input', (e) => {
        const pct = Number(e.target.value) || 0;
        if (bgmValEl) bgmValEl.textContent = `${pct}%`;
        AudioService.setBgmVolume(pct / 100);
      });
    }

    const sfxSlider = container.querySelector('#slider-sfx-vol');
    const sfxValEl = container.querySelector('#sfx-vol-val');
    if (sfxSlider) {
      sfxSlider.addEventListener('input', (e) => {
        const pct = Number(e.target.value) || 0;
        if (sfxValEl) sfxValEl.textContent = `${pct}%`;
        AudioService.setSfxVolume(pct / 100);
      });
      sfxSlider.addEventListener('change', () => {
        AudioService.playPowerup();
      });
    }

    const testSfxBtn = container.querySelector('#btn-test-sfx');
    if (testSfxBtn) {
      testSfxBtn.addEventListener('click', () => {
        AudioService.playAwakenedSurge();
      });
    }

    // Key rebinding listener
    let activeBtn = null;
    let keyHandler = null;

    container.querySelectorAll('.keybind-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (activeBtn) {
          activeBtn.classList.remove('listening');
          activeBtn.textContent = formatKey(keybinds[activeBtn.dataset.player][activeBtn.dataset.action]);
          if (keyHandler) window.removeEventListener('keydown', keyHandler);
        }

        activeBtn = btn;
        btn.classList.add('listening');
        btn.textContent = 'PRESS KEY...';

        keyHandler = (e) => {
          e.preventDefault();
          e.stopPropagation();

          if (e.code !== 'Escape') {
            const player = btn.dataset.player;
            const action = btn.dataset.action;
            keybinds[player][action] = e.code;
            StorageService.saveKeybinds(keybinds);
            AudioService.playCoin();
          }

          btn.classList.remove('listening');
          btn.textContent = formatKey(keybinds[btn.dataset.player][btn.dataset.action]);
          window.removeEventListener('keydown', keyHandler);
          activeBtn = null;
          keyHandler = null;
        };

        window.addEventListener('keydown', keyHandler, { once: true });
      });
    });

    const resetBtn = container.querySelector('#btn-reset-keybinds');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        StorageService.resetKeybinds();
        AudioService.setBgmVolume(0.65);
        AudioService.setSfxVolume(0.85);
        AudioService.playCoin();
        this.renderSettingsScreen(container);
      });
    }
  }

  // --- 6. PLAYER'S HANDBOOK & GAME GUIDE SCREEN ---
  renderInfoScreen(container) {
    const activeFilter = this.infoTopicFilter || 'ALL';
    const topics = [
      { id: 'ALL', label: '🌟 ALL TOPICS' },
      { id: 'BASICS', label: '🕹️ BASICS & CONTROLS' },
      { id: 'MODES', label: '🗺️ GAME MODES' },
      { id: 'MUTATORS', label: '⚡ MUTATORS & ORBS' },
      { id: 'PACKS', label: '📦 PACKS & AWAKENING' },
      { id: 'ELEMENTS', label: '🧪 ELEMENTS & COMBOS' },
      { id: 'TROPHIES', label: '🏅 TROPHIES & REWARDS' }
    ];

    const showSection = (id) => activeFilter === 'ALL' || activeFilter === id;

    container.innerHTML = `
      <div class="screen-wrapper info-guide-wrapper">
        <div class="section-title">
          <h2>📖 PLAYER'S HANDBOOK & GAME GUIDE</h2>
          <p>Everything you need to know about combat physics, modes, power-ups, elemental synergies, and Awakening!</p>
        </div>

        <!-- Topic Filter Bar -->
        <div class="info-filter-bar">
          ${topics.map(t => `
            <button type="button" class="info-topic-pill ${activeFilter === t.id ? 'active' : ''}" data-topic="${t.id}">
              ${t.label}
            </button>
          `).join('')}
        </div>

        <div class="info-sections-stack">
          ${showSection('BASICS') ? `
            <!-- 1. Quick Start & Combat Basics -->
            <div class="card-panel info-section-card">
              <div class="info-section-header">
                <span class="info-sec-icon">🕹️</span>
                <div>
                  <h3>HOW TO PLAY & COMBAT BASICS</h3>
                  <p>Master momentum, aiming, and tactical parries inside the arena.</p>
                </div>
              </div>

              <div class="info-grid-2">
                <div class="info-subcard">
                  <h4>🎯 Arena Physics & Aiming</h4>
                  <ul class="info-bullet-list">
                    <li><strong>Momentum Bouncing:</strong> Fighters glide and ricochet off arena walls and opponents. High-speed collisions deal bonus impact knockback!</li>
                    <li><strong>Cursor Aiming (Solo):</strong> In 1P modes (Campaign, Tournament, Boss Rush, Endless), your fighter automatically aims weapons and projectiles toward your <strong>mouse cursor</strong>.</li>
                    <li><strong>⚔️ Clash & Parry System:</strong> Striking an enemy melee weapon or projectile right as it hits you triggers a <strong>CLASH PARRY</strong>—negating damage, sparking a shockwave, and deflecting projectiles!</li>
                    <li><strong>⚡ Secondary Abilities:</strong> Many fighters (like <em>Sans, Asriel, Flame Princess, Ice King, Marceline, Sticky</em>) have a powerful Secondary Ability on the <strong>E</strong> key (or <strong>ENTER</strong> for P2).</li>
                  </ul>
                </div>

                <div class="info-subcard">
                  <h4>⌨️ Default Controls (Customizable in ⚙️ Controls)</h4>
                  <div class="info-control-table">
                    <div class="info-ctrl-row header">
                      <span>Action</span>
                      <span>🟢 Player 1</span>
                      <span>🔵 Player 2</span>
                    </div>
                    <div class="info-ctrl-row">
                      <span>Move / Thrust</span>
                      <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>
                      <span><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd></span>
                    </div>
                    <div class="info-ctrl-row">
                      <span>Primary Attack</span>
                      <span><kbd>SPACE</kbd></span>
                      <span><kbd>R-SHIFT</kbd></span>
                    </div>
                    <div class="info-ctrl-row">
                      <span>Secondary Ability</span>
                      <span><kbd>E</kbd></span>
                      <span><kbd>ENTER</kbd></span>
                    </div>
                    <div class="info-ctrl-row">
                      <span>Mobile / Touch</span>
                      <span style="grid-column: span 2; color:#00f0ff;font-weight:700;">Toggle 📱 TOUCH in match HUD for Virtual Joystick + Attack/Ability buttons!</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="info-callout-banner cyan">
                <strong>🚀 NEW PLAYER QUICK-START:</strong> You begin with <strong>🤛 Brawler</strong> and <strong>300 🪙 Coins</strong>! Head to <strong>📦 PACK SHOP</strong> to pull your first new fighters, or jump straight into <strong>⚔️ BATTLE → Stage 1</strong> to earn coins!
              </div>
            </div>
          ` : ''}

          ${showSection('MODES') ? `
            <!-- 2. Game Modes -->
            <div class="card-panel info-section-card">
              <div class="info-section-header">
                <span class="info-sec-icon">🗺️</span>
                <div>
                  <h3>5 GAME MODES TO CONQUER</h3>
                  <p>Switch modes anytime at the top of the ⚔️ BATTLE screen.</p>
                </div>
              </div>

              <div class="info-grid-3">
                <div class="info-mode-card">
                  <div class="info-mode-title" style="color:#4ade80;">🗺️ 1. Campaign (50 Stages)</div>
                  <p>Battle across <strong>5 themed Worlds</strong>: <em>Basic Arena, Sports Stadium, Elemental Realm, Minecraft World,</em> and <em>Undertale Underground</em>.</p>
                  <ul class="info-mini-list">
                    <li><strong>👾 Horde Stages:</strong> Survive 1v3 ambushes!</li>
                    <li><strong>👑 World Bosses:</strong> Every 10th level features an oversized Boss with custom hazards.</li>
                    <li><strong>👁️ Level 50 — THE ENTITY:</strong> A <strong>10,000 HP</strong> omniverse boss! When your fighter falls, your next unlocked fighter tags in Relay-style. Earn <strong>1 🪙 per 1 DMG dealt</strong> + <strong>15,000 🪙</strong> for victory!</li>
                  </ul>
                </div>

                <div class="info-mode-card">
                  <div class="info-mode-title" style="color:#fde047;">👑 2. OOO Tournament</div>
                  <p>Enter an <strong>8-Fighter Single-Elimination Championship Bracket</strong> against randomized CPU challengers!</p>
                  <ul class="info-mini-list">
                    <li><strong>Quarterfinals:</strong> Win <strong>+150 🪙</strong></li>
                    <li><strong>Semifinals:</strong> Win <strong>+300 🪙</strong></li>
                    <li><strong>Grand Finals:</strong> Defeat the boosted Boss Finalist (+35% HP) for the <strong>+750 🪙 Jackpot</strong> & Championship Trophy!</li>
                  </ul>
                </div>

                <div class="info-mode-card">
                  <div class="info-mode-title" style="color:#f43f5e;">💀 3. Boss Rush Gauntlet</div>
                  <p>Face all <strong>6 World Bosses</strong> back-to-back in a single health bar endurance gauntlet!</p>
                  <ul class="info-mini-list">
                    <li><strong>Order:</strong> Ghast → Blaze → Wither Skeleton → Enderman → Warden → The Entity.</li>
                    <li><strong>Boss Clear Bonus:</strong> Restores <strong>+25% Max HP</strong> and banks escalating coins after every boss defeated!</li>
                  </ul>
                </div>

                <div class="info-mode-card">
                  <div class="info-mode-title" style="color:#fb923c;">🔥 4. Endless Survival</div>
                  <p>Test how many waves you can survive against endlessly scaling enemies!</p>
                  <ul class="info-mini-list">
                    <li><strong>Wave Clear:</strong> Heal <strong>+15 HP</strong> and bank <strong>+50 🪙</strong> per wave.</li>
                    <li><strong>Every 5th Wave:</strong> A giant Boss Wave spawns (+150 🪙 bonus)!</li>
                  </ul>
                </div>

                <div class="info-mode-card">
                  <div class="info-mode-title" style="color:#38bdf8;">⚔️ 5. 2P Local Versus</div>
                  <p>Challenge a friend on the same keyboard in head-to-head couch PvP!</p>
                  <ul class="info-mini-list">
                    <li>Both players can pick any unlocked fighter from your Roster.</li>
                    <li>Awards <strong>+50 🪙</strong> after every match!</li>
                  </ul>
                </div>
              </div>
            </div>
          ` : ''}

          ${showSection('MUTATORS') ? `
            <!-- 3. Match Mutators & Arena Power-Up Orbs -->
            <div class="card-panel info-section-card">
              <div class="info-section-header">
                <span class="info-sec-icon">⚡</span>
                <div>
                  <h3>ARENA MUTATORS & POWER-UP ORBS</h3>
                  <p>Mix and match 4 arena mutators on the Battle screen to customize the chaos!</p>
                </div>
              </div>

              <h4 style="color:#fde047;font-family:var(--font-retro);font-size:0.75rem;margin-bottom:0.65rem;">🎁 POWER-UP ORBS (SPAWN EVERY 9 SECONDS WHEN ENABLED)</h4>
              <div class="info-grid-4" style="margin-bottom:1.1rem;">
                <div class="info-orb-card" style="border-color:#22c55e;">
                  <div class="orb-title" style="color:#4ade80;">💚 Medkit Orb</div>
                  <p>Instantly restores <strong>+15% of your Max HP</strong> on pickup.</p>
                </div>
                <div class="info-orb-card" style="border-color:#f97316;">
                  <div class="orb-title" style="color:#fb923c;">⚡ Overdrive Core</div>
                  <p>Grants <strong>+35% Damage & +25% Speed</strong> for 7s, but <strong>increases damage taken by +10%</strong>!</p>
                </div>
                <div class="info-orb-card" style="border-color:#38bdf8;">
                  <div class="orb-title" style="color:#38bdf8;">🛡️ Aegis Shield</div>
                  <p>Wraps your fighter in a barrier that <strong>absorbs up to 10 incoming damage</strong>.</p>
                </div>
                <div class="info-orb-card" style="border-color:#c084fc;">
                  <div class="orb-title" style="color:#c084fc;">🧲 Chaos Magnet</div>
                  <p>Yanks all enemies toward the center of the arena and deals <strong>8 shockwave DMG</strong>.</p>
                </div>
                <div class="info-orb-card" style="border-color:#ef4444;">
                  <div class="orb-title" style="color:#f87171;">🔺 Overleveler Orb</div>
                  <p>Instantly grants <strong>+1 Temporary Awakening rank for 8s</strong>, triggering starbursts and +2 HP heals!</p>
                </div>
              </div>

              <h4 style="color:#00f0ff;font-family:var(--font-retro);font-size:0.75rem;margin-bottom:0.65rem;">⚙️ OPTIONAL ARENA MUTATORS</h4>
              <div class="info-grid-3">
                <div class="info-subcard">
                  <h4 style="color:#fde047;">⚡ Turbo Mode</h4>
                  <p>Boosts movement speed by <strong>1.5x</strong> and cuts all attack & ability cooldowns in half (<strong>2x faster</strong>)!</p>
                </div>
                <div class="info-subcard">
                  <h4 style="color:#f472b6;">🎱 Pinball Mayhem</h4>
                  <p>Places <strong>3 Neon Pinball Bumpers</strong> in the arena that violently ricochet fighters at <strong>1.8x velocity</strong> on contact!</p>
                </div>
                <div class="info-subcard">
                  <h4 style="color:#ef4444;">🌋 Rising Lava</h4>
                  <p>Superheated magma slowly closes in from the arena walls, burning fighters in the border zone for <strong>4 DMG/sec</strong>!</p>
                </div>
              </div>
            </div>
          ` : ''}

          ${showSection('PACKS') ? `
            <!-- 4. Pack Shop, Rarities & Awakening -->
            <div class="card-panel info-section-card">
              <div class="info-section-header">
                <span class="info-sec-icon">📦</span>
                <div>
                  <h3>PACK SHOP, DUPLICATE BOOSTS & 🌟 AWAKENING</h3>
                  <p>Collect over 80 unique fighters across 11 themed packs and upgrade them to Awakened Mastery!</p>
                </div>
              </div>

              <div class="info-grid-2">
                <div class="info-subcard">
                  <h4>📦 11 Themed Packs & Bulk Opening</h4>
                  <p style="margin-bottom:0.5rem;">Unlock fighters from <strong>Basic, Sports, Elemental, Minecraft, Undertale, Adventure Time, Pokémon, Plants vs. Zombies, Mario, Sonic,</strong> and the new <strong>Deltarune</strong> pack!</p>
                  <ul class="info-bullet-list">
                    <li><strong>Bulk Open:</strong> Open <strong>1x</strong>, <strong>5x</strong>, or <strong>MAX</strong> packs at once!</li>
                    <li><strong>Rarity Tiers:</strong>
                      <span class="rarity-pill" style="background:#64748b;">Common</span>
                      <span class="rarity-pill" style="background:#22c55e;">Uncommon</span>
                      <span class="rarity-pill" style="background:#3b82f6;">Rare</span>
                      <span class="rarity-pill" style="background:#a855f7;">Epic</span>
                      <span class="rarity-pill" style="background:#eab308;color:#000;">Legendary</span>
                      <span class="rarity-pill" style="background:#ef4444;">Mythic</span>
                    </li>
                  </ul>
                </div>

                <div class="info-subcard awakened-highlight">
                  <h4>🌟 Duplicate Mastery & Awakening (5x Dupes)</h4>
                  <ul class="info-bullet-list">
                    <li><strong>Duplicate Stat Boosts:</strong> Every duplicate copy you pull of a fighter permanently grants that fighter <strong>+5% Damage</strong>, <strong>+2% Speed</strong> (up to +15%), and <strong>-2% Cooldown</strong> (up to -10%), plus a <strong>20% Coin Rebate</strong>!</li>
                    <li><strong>🌟 AWAKENED AT 5x DUPES:</strong> Once a fighter reaches <strong>5 Duplicates</strong>, they achieve <strong>AWAKENED MASTERY</strong>:
                      <ul>
                        <li>Radiates a <strong>Golden & Prismatic Aura</strong> in the arena.</li>
                        <li><strong>Every 2nd Primary Attack</strong> automatically unleashes a <strong>6-Bolt Prismatic Starburst</strong> AND heals <strong>+2 HP</strong>!</li>
                      </ul>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          ` : ''}

          ${showSection('ELEMENTS') ? `
            <!-- 5. Elemental Lab & Synergy Combos -->
            <div class="card-panel info-section-card">
              <div class="info-section-header">
                <span class="info-sec-icon">🧪</span>
                <div>
                  <h3>ELEMENTAL LAB & SYNERGY REACTIONS</h3>
                  <p>Buy Elements in 🧪 ELEMENTS and equip them onto any fighter in 📘 ROSTER!</p>
                </div>
              </div>

              <div class="info-grid-2">
                <div class="info-subcard">
                  <h4>🧪 How Elements Work</h4>
                  <ul class="info-bullet-list">
                    <li>Purchase elemental vials in the <strong>🧪 ELEMENTS</strong> tab using Coins.</li>
                    <li>Open <strong>📘 ROSTER</strong> and select an Element from the dropdown on any unlocked fighter to imbue all of their attacks!</li>
                    <li>Includes <strong>🔥 Fire</strong> (Burn DoT), <strong>🧊 Ice</strong> (Slow), <strong>⚡ Lightning</strong> (Shock burst), <strong>☠️ Poison</strong> (Toxic DoT), <strong>💨 Wind</strong> (Gale knockback), <strong>🪨 Earth</strong>, <strong>💧 Water</strong>, <strong>✨ Light</strong>, <strong>🌑 Shadow</strong>, and <strong>🌌 Cosmic</strong>!</li>
                  </ul>
                </div>

                <div class="info-subcard">
                  <h4>💥 Elemental Synergy Combos</h4>
                  <p style="margin-bottom:0.45rem;">Applying a second elemental status onto an already-afflicted enemy triggers an explosive <strong>Elemental Reaction</strong>:</p>
                  <ul class="info-bullet-list">
                    <li><strong>🔥 Fire + 🧊 Ice → 💥 THERMAL SHOCK:</strong> Instant shatter burst damage!</li>
                    <li><strong>🧊 Ice + ⚡ Lightning → ⚡ SUPERCONDUCT:</strong> High-voltage arc explosion & stun!</li>
                    <li><strong>🔥 Fire + ⚡ Lightning → 🌋 OVERLOAD:</strong> Detonates a high-knockback blast wave!</li>
                    <li><strong>🔥 Fire + ☠️ Poison → ☣️ VENOM INFERNO:</strong> Ignites toxic fumes for amplified corrosion!</li>
                  </ul>
                </div>
              </div>
            </div>
          ` : ''}

          ${showSection('TROPHIES') ? `
            <!-- 6. Evolving Achievements & Rewards Locker -->
            <div class="card-panel info-section-card">
              <div class="info-section-header">
                <span class="info-sec-icon">🏅</span>
                <div>
                  <h3>EVOLVING ACHIEVEMENTS & REWARDS LOCKER</h3>
                  <p>Complete 20 evolving chains across 106 tiers — each tier awards Coins and unique perks, fighters, elements, or cosmetics!</p>
                </div>
              </div>

              <div class="info-grid-2">
                <div class="info-subcard">
                  <h4>🎖️ Evolving Tiers (Bronze to Mythic)</h4>
                  <ul class="info-bullet-list">
                    <li>Achievements are organized into <strong>20 Evolutionary Chains</strong> across Combat, Modes, Collection, and Elements.</li>
                    <li>Completing a tier immediately evolves it into the next rank: <strong>🥉 Bronze → 🥈 Silver → 🥇 Gold → 💎 Diamond → 🌟 Prismatic → 👑 Mythic</strong>!</li>
                    <li>Live notifications appear in the top-right corner whenever a tier evolves.</li>
                  </ul>
                </div>

                <div class="info-subcard">
                  <h4>🎁 Varied Reward Types</h4>
                  <ul class="info-bullet-list">
                    <li><strong>👑 Equippable Titles:</strong> Awarded on milestone tiers. Equip them in the Trophy Room to display in your navbar!</li>
                    <li><strong>🎁 Free Fighters & 🧪 Free Elements:</strong> Instantly adds new fighters or elemental vials to your inventory.</li>
                    <li><strong>🧬 Awakening Duplicates:</strong> Awards duplicate copies for random owned fighters, speeding up your path to 5x Awakening!</li>
                    <li><strong>⭐ Permanent Account Perks:</strong>
                      <ul>
                        <li><strong>💰 Coin Magnet:</strong> Permanently boosts all battle coin payouts (up to +30%).</li>
                        <li><strong>❤️ Iron Constitution:</strong> Permanently increases P1 starting HP in battle (up to +15%).</li>
                      </ul>
                    </li>
                    <li><strong>✨ Cosmetic Ball Trails:</strong> Maxing out chains unlocks animated trails (Ember, Frostbite, Void, Toxic, Royal Gold, Rainbow, and more) equippable in the <strong>🎁 Rewards Locker</strong>!</li>
                  </ul>
                </div>
              </div>
            </div>
          ` : ''}
        </div>


        <!-- Quick Navigation Footer -->
        <div class="info-quick-links">
          <button type="button" class="btn-retro primary info-jump-btn" data-jump="BATTLE">⚔️ JUMP TO BATTLE</button>
          <button type="button" class="btn-retro warning info-jump-btn" data-jump="PACKS">📦 VISIT PACK SHOP</button>
          <button type="button" class="btn-retro success info-jump-btn" data-jump="ROSTER">📘 INSPECT ROSTER</button>
          <button type="button" class="btn-retro info-jump-btn" data-jump="TROPHIES">🏅 VIEW TROPHIES</button>
        </div>
      </div>
    `;

    container.querySelectorAll('.info-topic-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        this.infoTopicFilter = btn.dataset.topic || 'ALL';
        this.renderInfoScreen(container);
      });
    });

    container.querySelectorAll('.info-jump-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.jump;
        if (target) this.switchTab(target);
      });
    });
  }
}
