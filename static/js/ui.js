/* SimBounce UI Controller & Event Handlers */

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('battle-canvas');
    let currentCpuPresetKey = 'slugger_bat';
    let currentCpuReward = 30;

    // Simulation HUD Callbacks
    const updateHUD = (data) => {
        document.getElementById('p1-hud-status').textContent = `GREEN ${getP1Name().toUpperCase()}: ${data.p1Hp}`;
        document.getElementById('p2-hud-status').textContent = `BLUE ${getP2Name().toUpperCase()}: ${data.p2Hp}`;
        document.getElementById('p1-dmg-stat').textContent = `DMG: ${data.p1Dmg}`;
        document.getElementById('p2-dmg-stat').textContent = `DMG: ${data.p2Dmg}`;

        const p1ElemStr = data.p1Elem !== 'none' ? ELEMENT_REGISTRY[data.p1Elem]?.name.toUpperCase() : 'NORMAL';
        const p2ElemStr = data.p2Elem !== 'none' ? ELEMENT_REGISTRY[data.p2Elem]?.name.toUpperCase() : 'NORMAL';
        document.getElementById('element-status-text').textContent = `[${p1ElemStr}] | [${p2ElemStr}]`;

        // Water level overlay
        const waterOverlay = document.getElementById('water-overlay');
        if (waterOverlay) {
            waterOverlay.style.height = `${data.waterLevel}%`;
        }
    };

    const handleGameOver = (winnerId) => {
        const overlay = document.getElementById('battle-result-overlay');
        const title = document.getElementById('result-title');
        const subtitle = document.getElementById('result-subtitle');
        const rewardText = document.getElementById('result-reward');

        if (winnerId === 1) {
            sounds.playVictory();
            title.textContent = "VICTORY!";
            title.style.color = "var(--color-p1)";
            subtitle.textContent = "You defeated the CPU opponent!";
            rewardText.textContent = `+${currentCpuReward} Coins 🪙`;
            gameStore.addCoins(currentCpuReward);
            refreshUI();
        } else {
            title.textContent = "DEFEAT";
            title.style.color = "var(--color-fire)";
            subtitle.textContent = "The CPU won this battle. Try again!";
            rewardText.textContent = "+0 Coins";
        }

        overlay.classList.remove('hidden');
    };

    // Instantiate Physics Engine
    const simEngine = new SimulationEngine(canvas, updateHUD, handleGameOver);

    function getP1Name() {
        return CHARACTER_REGISTRY[gameStore.activeCharacter]?.name || 'Spear';
    }

    function getP2Name() {
        const preset = CPU_PRESETS[currentCpuPresetKey];
        return CHARACTER_REGISTRY[preset?.character]?.name || 'Baseball Bat';
    }

    // Refresh UI Components
    function refreshUI() {
        // Update Coin Counter
        document.getElementById('coin-balance').textContent = gameStore.coins;

        // Refresh Elements Market
        renderElementsMarket();

        // Refresh Loadout View
        renderLoadoutView();

        // Update Arena Side Cards
        updateArenaSideCards();
    }

    // Navigation Tab Switching
    const navButtons = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            navButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            document.getElementById(`tab-${targetTab}`).classList.add('active');

            if (targetTab === 'arena') {
                startCurrentBattle();
            }
        });
    });

    // Sound Toggle Button
    const soundBtn = document.getElementById('sound-toggle-btn');
    soundBtn.addEventListener('click', () => {
        const isMuted = sounds.toggleMute();
        soundBtn.textContent = isMuted ? '🔇' : '🔊';
    });

    // Arena Controls
    document.getElementById('btn-play-pause').addEventListener('click', (e) => {
        const isPaused = simEngine.togglePause();
        e.target.textContent = isPaused ? '▶️ Resume' : '⏸️ Pause';
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
        startCurrentBattle();
    });

    let currentSpeedIndex = 0;
    const speeds = [1, 2, 4];
    document.getElementById('btn-speed').addEventListener('click', (e) => {
        currentSpeedIndex = (currentSpeedIndex + 1) % speeds.length;
        const spd = speeds[currentSpeedIndex];
        simEngine.setSpeed(spd);
        e.target.textContent = `⚡ ${spd}x Speed`;
    });

    document.getElementById('btn-next-battle').addEventListener('click', () => {
        document.getElementById('battle-result-overlay').classList.add('hidden');
        document.querySelector('.nav-btn[data-tab="cpu"]').click();
    });

    document.getElementById('btn-rematch').addEventListener('click', () => {
        document.getElementById('battle-result-overlay').classList.add('hidden');
        startCurrentBattle();
    });

    // Start Battle Match Function
    function startCurrentBattle() {
        document.getElementById('battle-result-overlay').classList.add('hidden');

        const p1Char = CHARACTER_REGISTRY[gameStore.activeCharacter];
        const p1Config = {
            id: p1Char.id,
            name: p1Char.name,
            baseDamage: p1Char.baseDamage,
            attackInterval: p1Char.attackInterval,
            element: gameStore.activeElement
        };

        const cpuPreset = CPU_PRESETS[currentCpuPresetKey];
        let p2Config;

        if (cpuPreset.isSquad) {
            p2Config = cpuPreset.members.map(m => {
                const char = CHARACTER_REGISTRY[m.character];
                return {
                    id: char.id,
                    name: char.name,
                    baseDamage: char.baseDamage,
                    attackInterval: char.attackInterval,
                    element: m.element
                };
            });

            document.getElementById('p2-name').textContent = "CPU ALL-STARS";
            document.getElementById('p2-weapon-icon').textContent = "⚔️";
            document.getElementById('p2-elem-icon').textContent = "💥";
        } else {
            const p2Char = CHARACTER_REGISTRY[cpuPreset.character];
            p2Config = {
                id: p2Char.id,
                name: p2Char.name,
                baseDamage: p2Char.baseDamage,
                attackInterval: p2Char.attackInterval,
                element: cpuPreset.element
            };

            document.getElementById('p2-name').textContent = p2Char.name.toUpperCase();
            document.getElementById('p2-weapon-icon').textContent = p2Char.avatar;
            document.getElementById('p2-elem-icon').textContent = ELEMENT_REGISTRY[cpuPreset.element]?.icon || '⚪';
        }

        // Header P1
        document.getElementById('p1-name').textContent = p1Char.name.toUpperCase();
        document.getElementById('p1-weapon-icon').textContent = p1Char.avatar;
        document.getElementById('p1-elem-icon').textContent = ELEMENT_REGISTRY[gameStore.activeElement]?.icon || '⚪';

        updateArenaSideCards();
        simEngine.start(p1Config, p2Config);
    }

    function updateArenaSideCards() {
        const p1Char = CHARACTER_REGISTRY[gameStore.activeCharacter];
        document.getElementById('side-p1-name').textContent = p1Char.name;
        document.getElementById('side-p1-desc').textContent = p1Char.attackDesc;
        document.getElementById('side-p1-rarity').textContent = p1Char.rarity;
        document.getElementById('side-p1-element').textContent = ELEMENT_REGISTRY[gameStore.activeElement]?.name || 'No Element';

        const cpuPreset = CPU_PRESETS[currentCpuPresetKey];
        if (cpuPreset.isSquad) {
            document.getElementById('side-p2-name').textContent = "CPU All-Stars Legion";
            document.getElementById('side-p2-desc').textContent = "4 CPU Fighters: Spear + Baseball Bat + Sniper + Tank!";
            document.getElementById('side-p2-rarity').textContent = "Super Hard";
            document.getElementById('side-p2-element').textContent = "Multi-Elemental";
        } else {
            const p2Char = CHARACTER_REGISTRY[cpuPreset.character];
            document.getElementById('side-p2-name').textContent = p2Char.name;
            document.getElementById('side-p2-desc').textContent = p2Char.attackDesc;
            document.getElementById('side-p2-rarity').textContent = p2Char.rarity;
            document.getElementById('side-p2-element').textContent = ELEMENT_REGISTRY[cpuPreset.element]?.name || 'No Element';
        }
    }

    // PACK SHOP & BLOOKET UNBOXING ANIMATION
    const buyPackButtons = document.querySelectorAll('.btn-buy-pack[data-pack-id]');
    const modal = document.getElementById('pack-opening-modal');
    const mysteryBox = document.getElementById('mystery-box');
    const stageClosed = document.getElementById('pack-stage-closed');
    const stageRevealed = document.getElementById('pack-stage-revealed');
    const openingStatus = document.getElementById('opening-status');

    let currentUnboxedCharId = null;

    buyPackButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const cost = parseInt(btn.getAttribute('data-cost'), 10);
            const packId = btn.getAttribute('data-pack-id');

            if (gameStore.spendCoins(cost)) {
                refreshUI();
                currentUnboxedCharId = gameStore.rollPackDrop(packId);

                // Open Modal
                modal.classList.remove('hidden');
                stageClosed.classList.remove('hidden');
                stageRevealed.classList.add('hidden');
                mysteryBox.classList.remove('shake');
                openingStatus.textContent = "Tap Box to Open!";
            } else {
                alert("Not enough coins! Win CPU battles to earn coins.");
            }
        });
    });

    mysteryBox.addEventListener('click', () => {
        if (mysteryBox.classList.contains('shake')) return; // Already shaking

        mysteryBox.classList.add('shake');
        openingStatus.textContent = "Opening Pack...";
        sounds.playPackOpen();

        setTimeout(() => {
            mysteryBox.classList.remove('shake');
            stageClosed.classList.add('hidden');
            stageRevealed.classList.remove('hidden');

            const droppedChar = CHARACTER_REGISTRY[currentUnboxedCharId];
            document.getElementById('reveal-rarity').textContent = droppedChar.rarity.toUpperCase();
            document.getElementById('reveal-avatar').textContent = droppedChar.avatar;
            document.getElementById('reveal-name').textContent = droppedChar.name;
            document.getElementById('reveal-desc').textContent = droppedChar.attackDesc;
            document.getElementById('reveal-dmg').textContent = droppedChar.baseDamage;

            gameStore.unlockCharacter(droppedChar.id);
            refreshUI();
        }, 1200);
    });

    document.getElementById('btn-claim-pack').addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // RENDER ELEMENTS MARKET
    function renderElementsMarket() {
        const grid = document.getElementById('elements-grid');
        grid.innerHTML = '';

        Object.values(ELEMENT_REGISTRY).forEach(elem => {
            const isUnlocked = gameStore.unlockedElements.includes(elem.id);
            const isEquipped = gameStore.activeElement === elem.id;

            const card = document.createElement('div');
            card.className = 'element-card';
            card.style.borderColor = elem.color;

            let buttonHTML = '';
            if (isEquipped) {
                buttonHTML = `<button class="btn btn-secondary btn-elem-action" data-unequip="${elem.id}">Equipped ✓</button>`;
            } else if (isUnlocked) {
                buttonHTML = `<button class="btn btn-primary btn-elem-action" data-equip="${elem.id}">Equip Element</button>`;
            } else {
                buttonHTML = `<button class="btn btn-buy-pack btn-elem-action" data-buy-elem="${elem.id}" data-price="${elem.price}">Buy (${elem.price} 🪙)</button>`;
            }

            card.innerHTML = `
                <div class="elem-head">
                    <span class="elem-title" style="color: ${elem.color}">${elem.icon} ${elem.name}</span>
                    <span class="elem-price">${elem.price} 🪙</span>
                </div>
                <p class="elem-desc">${elem.desc}</p>
                ${buttonHTML}
            `;
            grid.appendChild(card);
        });

        // Bind Element Action Listeners
        grid.querySelectorAll('[data-buy-elem]').forEach(btn => {
            btn.addEventListener('click', () => {
                const elemId = btn.getAttribute('data-buy-elem');
                const price = parseInt(btn.getAttribute('data-price'), 10);
                if (gameStore.spendCoins(price)) {
                    gameStore.unlockElement(elemId);
                    gameStore.setActiveElement(elemId);
                    refreshUI();
                } else {
                    alert("Not enough coins to buy this element!");
                }
            });
        });

        grid.querySelectorAll('[data-equip]').forEach(btn => {
            btn.addEventListener('click', () => {
                const elemId = btn.getAttribute('data-equip');
                gameStore.setActiveElement(elemId);
                refreshUI();
            });
        });

        grid.querySelectorAll('[data-unequip]').forEach(btn => {
            btn.addEventListener('click', () => {
                gameStore.setActiveElement('none');
                refreshUI();
            });
        });
    }

    // RENDER LOADOUT VIEW
    function renderLoadoutView() {
        const grid = document.getElementById('unlocked-characters-grid');
        grid.innerHTML = '';

        Object.values(CHARACTER_REGISTRY).forEach(char => {
            const isUnlocked = gameStore.unlockedCharacters.includes(char.id);
            const isSelected = gameStore.activeCharacter === char.id;

            const card = document.createElement('div');
            card.className = `char-select-card ${isSelected ? 'selected' : ''} ${!isUnlocked ? 'locked' : ''}`;
            card.innerHTML = `
                <div class="char-select-icon">${isUnlocked ? char.avatar : '🔒'}</div>
                <div class="char-select-name">${char.name}</div>
                <div style="font-size: 10px; color: var(--color-accent);">${char.rarity}</div>
            `;

            if (isUnlocked) {
                card.addEventListener('click', () => {
                    gameStore.setActiveCharacter(char.id);
                    refreshUI();
                });
            }
            grid.appendChild(card);
        });

        // Update Active Loadout Preview Card
        const activeChar = CHARACTER_REGISTRY[gameStore.activeCharacter];
        document.getElementById('preview-avatar').textContent = activeChar.avatar;
        document.getElementById('preview-name').textContent = activeChar.name;
        document.getElementById('preview-rarity').textContent = activeChar.rarity;
        document.getElementById('preview-dmg').textContent = activeChar.baseDamage;
        document.getElementById('preview-pack').textContent = activeChar.pack;
        document.getElementById('preview-attack').textContent = activeChar.attackDesc;

        const activeElem = ELEMENT_REGISTRY[gameStore.activeElement];
        document.getElementById('preview-element').textContent = activeElem ? `${activeElem.icon} ${activeElem.name}` : 'None';
    }

    document.getElementById('btn-equip-element-trigger').addEventListener('click', () => {
        document.querySelector('.nav-btn[data-tab="elements"]').click();
    });

    // CPU BATTLE SELECT BUTTONS
    document.querySelectorAll('.btn-start-cpu').forEach(btn => {
        btn.addEventListener('click', () => {
            const presetKey = btn.getAttribute('data-cpu');
            const preset = CPU_PRESETS[presetKey];

            currentCpuPresetKey = presetKey;
            currentCpuReward = preset.reward;

            // Jump to arena tab and start match
            document.querySelector('.nav-btn[data-tab="arena"]').click();
        });
    });

    // Initial Load & Start First Battle
    refreshUI();
    startCurrentBattle();
});
