// =====================================================================
//  CHARACTER MATCHUP EASTER EGGS & RIVALRY COMBAT MODIFIERS
// =====================================================================
//  Triggered when specific rival characters face off against each other
//  in 1v1 combat across any mode (Versus 2P, Campaign, Tournament,
//  Boss Rush, Endless).
//
//  Every matchup actively modifies combat mechanics, stats, abilities,
//  collision physics, and clash reactions!
// =====================================================================

export const EASTER_EGG_MATCHUPS = [
  // 1. Kris vs Ralsei (Deltarune)
  {
    id: 'kris_vs_ralsei',
    pair: ['kris', 'ralsei'],
    title: '⚔️ DARK WORLD DUEL: KRIS VS. RALSEI ⚔️',
    color: '#c084fc',
    bgGrad: 'linear-gradient(135deg, rgba(76, 29, 149, 0.95), rgba(15, 23, 42, 0.98))',
    quotes: {
      kris: '* (Your blade gleams with dark intent. You will not falter.)',
      ralsei: 'I must test your resolve, Kris! Prepare to face my spells!'
    },
    clashBark: '⚔️ BLADE VS. SCARF! ⚔️',
    vfx: 'dark_wave',
    victory: {
      kris: '* (Kris lowers their sword. Victory claimed with unwavering resolve.)',
      ralsei: 'You fought bravely, Kris... but my healing and scarf were superior!'
    },
    combatEffect: {
      name: 'RESOLVE OF THE FOUNTAIN',
      desc: 'Kris gains Dark Wave slashes & +25% speed. Ralsei gains Pacify Aura & Healing Scarf (+30 Shield). Clashes blast SOUL pulses!',
      init(engine, p1, p2) {
        const kris = (p1.id === 'kris') ? p1 : p2;
        const ralsei = (p1.id === 'ralsei') ? p1 : p2;
        if (kris) {
          kris.moveSpeed = (kris.moveSpeed || 80) * 1.25;
          kris.maxSpeed = (kris.maxSpeed || 200) * 1.25;
          kris.cooldown *= 0.8;
          kris._matchupSlashTimer = 1.5;
        }
        if (ralsei) {
          ralsei.shieldHp = (ralsei.shieldHp || 0) + 30;
          ralsei._matchupHealTimer = 3.0;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playSlash?.();
        a.vx *= 1.35; a.vy *= 1.35;
        b.vx *= 1.35; b.vy *= 1.35;
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 12, max: 80, life: 0.35, maxLife: 0.35, color: '#c084fc' });
        for (let i = 0; i < 6; i++) engine.renderer.addParticle(midX, midY, '#c084fc', 4);
        engine.damage(a, 4, b, { main: false, color: '#c084fc' });
        engine.damage(b, 4, a, { main: false, color: '#c084fc' });
      },
      onTick(engine, dt, p1, p2) {
        const kris = (p1.id === 'kris') ? p1 : p2;
        const ralsei = (p1.id === 'ralsei') ? p1 : p2;
        if (!kris || !ralsei || !kris.isAlive || !ralsei.isAlive) return;

        // Kris Dark Blade Shockwave every 3.2s
        kris._matchupSlashTimer = (kris._matchupSlashTimer || 0) - dt;
        if (kris._matchupSlashTimer <= 0) {
          kris._matchupSlashTimer = 3.2;
          const angle = Math.atan2(ralsei.y - kris.y, ralsei.x - kris.x);
          engine.spawnProjectile(kris, {
            name: 'Dark Wave',
            speed: 520,
            radius: 9,
            color: '#c084fc',
            lifetime: 1.8,
            knockback: 140
          }, angle, 7, false);
          engine.audio?.playSlash?.();
          engine.renderer.addFloatingText('DARK WAVE! 🗡️', kris.x, kris.y - 24, '#c084fc');
        }

        // Ralsei Healing Scarf every 3.0s
        ralsei._matchupHealTimer = (ralsei._matchupHealTimer || 0) - dt;
        if (ralsei._matchupHealTimer <= 0) {
          ralsei._matchupHealTimer = 3.0;
          if (ralsei.hp < ralsei.maxHp) {
            ralsei.hp = Math.min(ralsei.maxHp, ralsei.hp + 3);
            engine.renderer.addFloatingText('+3 HP 💚', ralsei.x, ralsei.y - 24, '#4ade80');
            for (let i = 0; i < 4; i++) engine.renderer.addParticle(ralsei.x, ralsei.y, '#4ade80', 3);
          }
        }

        // Pacify Chill Aura within 95px
        const dist = Math.hypot(kris.x - ralsei.x, kris.y - ralsei.y);
        kris.chillSlow = dist < 95 ? 0.22 : 0;
      }
    }
  },

  // 2. Mario vs Luigi (Super Mario Bros)
  {
    id: 'mario_vs_luigi',
    pair: ['mario', 'luigi'],
    title: '🍄 SIBLING SHOWDOWN: MARIO VS. LUIGI! 🍄',
    color: '#22c55e',
    bgGrad: 'linear-gradient(135deg, rgba(220, 38, 38, 0.95), rgba(22, 101, 52, 0.95))',
    quotes: {
      mario: "Let's-a see who's the true champion of the Mushroom Kingdom, bro!",
      luigi: "I'm tired of being Player 2! Today, Luigi takes first place!"
    },
    clashBark: '⭐ SUPER STAR SIBLING CLASH! ⭐',
    vfx: 'stars',
    victory: {
      mario: "Yahoo! Big brother still takes the trophy, Luigi!",
      luigi: "Luigi number one! The era of Luigi has finally begun!"
    },
    combatEffect: {
      name: 'BROTHERLY BRAWL',
      desc: 'Hyper-bouncy sibling duel! +25% bounce speed & -30% cooldowns. Clashes detonate Super Star Shockwaves and high knockback!',
      init(engine, p1, p2) {
        [p1, p2].forEach(p => {
          p.moveSpeed = (p.moveSpeed || 80) * 1.25;
          p.maxSpeed = (p.maxSpeed || 200) * 1.3;
          p.cooldown *= 0.7;
          p.secondaryCd = 0;
        });
      },
      onClash(engine, a, b) {
        engine.audio?.playBatHit?.();
        a.vx *= 1.45; a.vy *= 1.45;
        b.vx *= 1.45; b.vy *= 1.45;
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 12, max: 90, life: 0.35, maxLife: 0.35, color: '#facc15' });
        for (let i = 0; i < 8; i++) {
          engine.renderer.addParticle(midX, midY, i % 2 === 0 ? '#ef4444' : '#22c55e', 4);
        }
        engine.damage(a, 5, b, { main: false, color: '#facc15' });
        engine.damage(b, 5, a, { main: false, color: '#facc15' });
        engine.renderer.shake(7, 0.2);
      },
      onTick(engine, dt, p1, p2) {
        // Sibling sparkle trails
        if (p1.isAlive && Math.random() < 0.25) {
          engine.renderer.addParticle(p1.x, p1.y, '#ef4444', 1);
        }
        if (p2.isAlive && Math.random() < 0.25) {
          engine.renderer.addParticle(p2.x, p2.y, '#22c55e', 1);
        }
      }
    }
  },

  // 3. Kris vs Susie (Deltarune)
  {
    id: 'kris_vs_susie',
    pair: ['kris', 'susie'],
    title: '🪓 DELTA CLASH: BLADE OF LIGHT VS. DEVILSKNIFE AXE! 🪓',
    color: '#e879f9',
    bgGrad: 'linear-gradient(135deg, rgba(134, 25, 143, 0.95), rgba(2, 6, 23, 0.98))',
    quotes: {
      kris: "* (You grip your sword tightly. Susie's eyes glow with ferocious hunger.)",
      susie: "Don't you dare hold back, Kris! Let's see who's the strongest in this arena!"
    },
    clashBark: '🪓 AXE & SWORD SPARK! 🪓',
    vfx: 'sparks',
    victory: {
      kris: "* (Kris parries Susie's final strike and stands victorious.)",
      susie: "HAHAHA! That was brutal! Now that's what I call a real fight, Kris!"
    },
    combatEffect: {
      name: 'DELTA BRAWL: BLADE VS. RUDE AXE',
      desc: 'Susie enters Rude Buster rage (+30% attack damage). Kris gains Tactical Parry (+35 Shield & damage reflection). Violent metal clashes!',
      init(engine, p1, p2) {
        const susie = (p1.id === 'susie') ? p1 : p2;
        const kris = (p1.id === 'kris') ? p1 : p2;
        if (susie) {
          susie.powerBoost = { ...susie.powerBoost, damageMult: (susie.powerBoost?.damageMult || 1) * 1.3 };
          susie.mass = (susie.mass || 1) * 1.2;
        }
        if (kris) {
          kris.shieldHp = (kris.shieldHp || 0) + 35;
          kris.cooldown *= 0.75;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playCrit?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 12, max: 85, life: 0.35, maxLife: 0.35, color: '#e879f9' });
        engine.renderer.shake(8, 0.22);
        for (let i = 0; i < 8; i++) engine.renderer.addParticle(midX, midY, '#e879f9', 4);
        engine.damage(a, 6, b, { main: false, color: '#e879f9' });
        engine.damage(b, 6, a, { main: false, color: '#38bdf8' });
      }
    }
  },

  // 4. Mario vs Bowser (Mario Archenemies)
  {
    id: 'mario_vs_bowser',
    pair: ['mario', 'bowser'],
    title: '🔥 CLASH OF DESTINIES: MARIO VS. KING BOWSER! 🔥',
    color: '#f97316',
    bgGrad: 'linear-gradient(135deg, rgba(185, 28, 28, 0.95), rgba(69, 10, 10, 0.98))',
    quotes: {
      mario: "Your reign of terror ends here, Bowser! Let's-a go!",
      bowser: "GWAHAHA! There's no bridge or axe to save you this time, plumber!"
    },
    clashBark: '🔥 INFERNO IMPACT! 🔥',
    vfx: 'fire',
    victory: {
      mario: "So long, King Bowser! The kingdom is safe once more!",
      bowser: "GWAHAHAHA! The arena burns, and the crown belongs to Bowser!"
    },
    combatEffect: {
      name: 'CASTLE INFERNO SHOWDOWN',
      desc: 'Bowser gains Giant Form (+25% size, +65 Shield, lava stomps). Mario gains Fire Flower Speed (+30% speed, -40% fireball cooldown)!',
      init(engine, p1, p2) {
        const bowser = (p1.id === 'bowser') ? p1 : p2;
        const mario = (p1.id === 'mario') ? p1 : p2;
        if (bowser) {
          bowser.radius = Math.round(bowser.radius * 1.25);
          bowser.shieldHp = (bowser.shieldHp || 0) + 65;
          bowser.mass = (bowser.mass || 1) * 1.4;
          bowser._stompTimer = 4.0;
        }
        if (mario) {
          mario.moveSpeed = (mario.moveSpeed || 80) * 1.3;
          mario.maxSpeed = (mario.maxSpeed || 200) * 1.25;
          mario.cooldown *= 0.6;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playExplosion?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 16, max: 95, life: 0.4, maxLife: 0.4, color: '#f97316' });
        engine.renderer.shake(10, 0.25);
        for (let i = 0; i < 10; i++) engine.renderer.addParticle(midX, midY, '#f97316', 5);
        if (engine.fireTiles) {
          engine.fireTiles.push({
            x: midX - 25, y: midY - 25, w: 50, h: 50,
            life: 3.5, maxLife: 3.5, damage: 3,
            owner: (a.id === 'bowser' ? a : b)
          });
        }
      },
      onTick(engine, dt, p1, p2) {
        const bowser = (p1.id === 'bowser') ? p1 : p2;
        const mario = (p1.id === 'mario') ? p1 : p2;
        if (!bowser || !mario || !bowser.isAlive || !mario.isAlive) return;

        // Bowser Lava Stomp every 4.5s
        bowser._stompTimer = (bowser._stompTimer || 0) - dt;
        if (bowser._stompTimer <= 0) {
          bowser._stompTimer = 4.5;
          engine.audio?.playRoar?.();
          engine.rings.push({ x: bowser.x, y: bowser.y, r: 14, max: 120, life: 0.5, maxLife: 0.5, color: '#ef4444' });
          engine.renderer.addFloatingText('LAVA STOMP! 🌋', bowser.x, bowser.y - 30, '#f97316');
          const dist = Math.hypot(mario.x - bowser.x, mario.y - bowser.y);
          if (dist < 120) {
            engine.damage(mario, 6, bowser, { main: false, color: '#f97316' });
          }
        }
      }
    }
  },

  // 5. Sans vs Papyrus (Undertale Skeleton Brothers)
  {
    id: 'sans_vs_papyrus',
    pair: ['sans', 'papyrus'],
    title: '🦴 SKELETON TRIAL: SANS VS. THE GREAT PAPYRUS! 🦴',
    color: '#38bdf8',
    bgGrad: 'linear-gradient(135deg, rgba(3, 105, 161, 0.95), rgba(15, 23, 42, 0.98))',
    quotes: {
      sans: "guess you're not pulling any punches today, bro. don't say i didn't warn ya.",
      papyrus: "I WILL CAPTURE YOU, SANS, AND EARN MY PLACE IN THE ROYAL GUARD!"
    },
    clashBark: '🦴 BLUE SOUL IMPACT! 🦴',
    vfx: 'bones',
    victory: {
      sans: "welp. good hustle, bro. but you still got a ways to go.",
      papyrus: "WOWIE!! I DEFEATED SANS! UNDYNE, PREPARE MY ROYAL PROMOTION!"
    },
    combatEffect: {
      name: 'ROYAL GUARD COMBAT EXAM',
      desc: 'Papyrus gains Bone Orbit Shield (+40 Shield, +20% speed). Sans gains Bad Time agility (-25% cooldowns). Clashes invert vertical gravity!',
      init(engine, p1, p2) {
        const papyrus = (p1.id === 'papyrus') ? p1 : p2;
        const sans = (p1.id === 'sans') ? p1 : p2;
        if (papyrus) {
          papyrus.shieldHp = (papyrus.shieldHp || 0) + 40;
          papyrus.moveSpeed = (papyrus.moveSpeed || 80) * 1.2;
        }
        if (sans) {
          sans.cooldown *= 0.75;
          sans.moveSpeed = (sans.moveSpeed || 80) * 1.2;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playStun?.();
        a.vy = -a.vy * 1.3;
        b.vy = -b.vy * 1.3;
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 12, max: 80, life: 0.35, maxLife: 0.35, color: '#38bdf8' });
        for (let i = 0; i < 6; i++) engine.renderer.addParticle(midX, midY, '#38bdf8', 4);
      }
    }
  },

  // 6. Jevil vs Spamton NEO (Deltarune Secret Bosses)
  {
    id: 'jevil_vs_spamton',
    pair: ['jevil', 'spamton_neo'],
    title: '🃏 BATTLE FOR FREEDOM: JEVIL VS. SPAMTON NEO! 🃏',
    color: '#fde047',
    bgGrad: 'linear-gradient(135deg, rgba(161, 98, 7, 0.95), rgba(88, 28, 135, 0.98))',
    quotes: {
      jevil: "CHAOS, CHAOS! YOUR STRINGS SHALL BE SNAPPED INTO SHREDS, PUPPET!",
      spamton_neo: "I'LL CRUSH YOU LIKE A [Low Price Specil], YOU OBSOLETE CLOWN!!"
    },
    clashBark: '🌀 [[CHAOS OVERLOAD]]! 🌀',
    vfx: 'chaos',
    victory: {
      jevil: "THE WORLD REVOLVES, BUT YOU HAVE CEASED TO ROTATE! UEE HEE HEE!",
      spamton_neo: "BIGGER SHOT HAS PREVAILED! YOUR [Free Will] IS NOW 99% OFF!!"
    },
    combatEffect: {
      name: 'CHAOS REVOLVING VS. [[BIG SHOT]]',
      desc: 'Arena pinball pandemonium! -35% ability cooldowns. Clashes scatter spade shockwaves, Pipis explosives, and glitch the screen!',
      init(engine, p1, p2) {
        [p1, p2].forEach(p => {
          p.cooldown *= 0.65;
          p.moveSpeed = (p.moveSpeed || 80) * 1.25;
        });
        p1._matchupChaosTimer = 3.0;
      },
      onClash(engine, a, b) {
        engine.audio?.playLaser?.();
        engine.audio?.playExplosion?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 15, max: 90, life: 0.4, maxLife: 0.4, color: '#fde047' });
        engine.renderer.shake(10, 0.25);
        for (let i = 0; i < 8; i++) engine.renderer.addParticle(midX, midY, i % 2 === 0 ? '#fde047' : '#c084fc', 4);
        engine.damage(a, 6, b, { main: false, color: '#fde047' });
        engine.damage(b, 6, a, { main: false, color: '#c084fc' });
      },
      onTick(engine, dt, p1, p2) {
        p1._matchupChaosTimer = (p1._matchupChaosTimer || 0) - dt;
        if (p1._matchupChaosTimer <= 0) {
          p1._matchupChaosTimer = 3.5;
          engine.audio?.playLaser?.();
          const target = Math.random() < 0.5 ? p1 : p2;
          const angle = Math.random() * Math.PI * 2;
          engine.spawnProjectile(target, {
            name: 'Chaos Pipis',
            speed: 460,
            radius: 8,
            color: '#38bdf8',
            lifetime: 2.0,
            knockback: 160
          }, angle, 5, false);
          engine.renderer.addFloatingText('[[CHAOS BURST!]] 💣', target.x, target.y - 24, '#fde047');
        }
      }
    }
  },

  // 7. Rouxls Kaard vs Lancer (Deltarune)
  {
    id: 'rouxls_vs_lancer',
    pair: ['rouxls_kaard', 'lancer'],
    title: '🃏 CARD CASTLE MUTINY: ROUXLS KAARD VS. LANCER! 🃏',
    color: '#60a5fa',
    bgGrad: 'linear-gradient(135deg, rgba(30, 64, 175, 0.95), rgba(15, 23, 42, 0.98))',
    quotes: {
      rouxls_kaard: "Harketh! Prepare forth to taste mine Ultimate Puzzle Joust of Doometh!",
      lancer: "Out of the way, Lesser Dad! My dig-sweet splat is going to run you over!"
    },
    clashBark: '🃏 SPLAT JOUST! 🃏',
    vfx: 'stars',
    victory: {
      rouxls_kaard: "Aha! Beholdeth the tactical genius of the Duke of Puzzles!",
      lancer: "Ho ho ho! Splat attack victorious! Lesser Dad is flat as a card!"
    },
    combatEffect: {
      name: 'PUZZLE MASTER VS. MOTORCYCLE ACE',
      desc: 'Lancer gets Motorcycle Turbo (+40% speed & heavy collision knockback). Rouxls gets Duke Armor (+35 Shield & -25% cooldowns)!',
      init(engine, p1, p2) {
        const lancer = (p1.id === 'lancer') ? p1 : p2;
        const rouxls = (p1.id === 'rouxls_kaard') ? p1 : p2;
        if (lancer) {
          lancer.moveSpeed = (lancer.moveSpeed || 80) * 1.4;
          lancer.maxSpeed = (lancer.maxSpeed || 200) * 1.4;
          lancer.mass = (lancer.mass || 1) * 1.4;
        }
        if (rouxls) {
          rouxls.shieldHp = (rouxls.shieldHp || 0) + 35;
          rouxls.cooldown *= 0.75;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playBatHit?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 12, max: 80, life: 0.35, maxLife: 0.35, color: '#60a5fa' });
        engine.damage(a, 4, b, { main: false, color: '#60a5fa' });
        engine.damage(b, 4, a, { main: false, color: '#38bdf8' });
      }
    }
  },

  // 8. Kris vs Noelle (Deltarune)
  {
    id: 'kris_vs_noelle',
    pair: ['kris', 'noelle'],
    title: '❄️ FROZEN RESOLVE: DETERMINATION VS. SNOWGRAVE! ❄️',
    color: '#38bdf8',
    bgGrad: 'linear-gradient(135deg, rgba(12, 74, 110, 0.95), rgba(2, 6, 23, 0.98))',
    quotes: {
      kris: "* (Your blade radiates fierce heat against Noelle's encroaching chill.)",
      noelle: "Kris... I won't let you push me around anymore! IceShock!"
    },
    clashBark: '❄️ ICE SHATTER CLASH! ❄️',
    vfx: 'ice',
    victory: {
      kris: "* (Kris's fiery resolve breaks the ice and claims the arena.)",
      noelle: "The cold was too much... forgive me, Kris, but I won this duel."
    },
    combatEffect: {
      name: 'FROZEN RESOLVE: BLADE VS. BLIZZARD',
      desc: 'Noelle gains +30 Shield & frost shockwaves. Kris gains Determination Warmth (cold immunity & critical flame slashes)!',
      init(engine, p1, p2) {
        const noelle = (p1.id === 'noelle') ? p1 : p2;
        const kris = (p1.id === 'kris') ? p1 : p2;
        if (noelle) {
          noelle.shieldHp = (noelle.shieldHp || 0) + 30;
          noelle.cooldown *= 0.8;
        }
        if (kris) {
          kris.speedMult = 1.25;
          kris.chillSlow = 0;
          kris.isFrozen = false;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playFreeze?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 12, max: 85, life: 0.35, maxLife: 0.35, color: '#38bdf8' });
        for (let i = 0; i < 8; i++) engine.renderer.addParticle(midX, midY, '#38bdf8', 4);
        engine.damage(a, 4, b, { main: false, color: '#38bdf8' });
        engine.damage(b, 4, a, { main: false, color: '#ef4444' });
      }
    }
  },

  // 9. Steve vs Creeper (Minecraft)
  {
    id: 'steve_vs_creeper',
    pair: ['steve', 'creeper'],
    title: '💣 SURVIVAL SHOWDOWN: DIAMOND BLADE VS. PRIMED FUSE! 💣',
    color: '#22c55e',
    bgGrad: 'linear-gradient(135deg, rgba(20, 83, 45, 0.95), rgba(2, 6, 23, 0.98))',
    quotes: {
      steve: "Shield's up, sword's sharp. You're not turning my arena into a crater!",
      creeper: "* TSSSSSSSSSSSSSSS... PRIMING INSTANT VOLATILE CHARGE! *"
    },
    clashBark: '💥 SSSSS... CLANG! 💥',
    vfx: 'sparks',
    victory: {
      steve: "Gunpowder collected. Another clean survival victory.",
      creeper: "* KABOOOOOOM! Steve was pulverized by Creeper. *"
    },
    combatEffect: {
      name: 'HARDCORE DUEL: DIAMOND VS. TNT',
      desc: 'Creeper fuse is hyper-volatile (explodes 40% faster with +40% blast). Steve gains Diamond Armor (+45 Shield & +25% knockback resist)!',
      init(engine, p1, p2) {
        const steve = (p1.id === 'steve') ? p1 : p2;
        const creeper = (p1.id === 'creeper') ? p1 : p2;
        if (steve) {
          steve.shieldHp = (steve.shieldHp || 0) + 45;
          steve.knockbackResist = (steve.knockbackResist || 1) * 0.75;
        }
        if (creeper) {
          creeper.moveSpeed = (creeper.moveSpeed || 80) * 1.3;
          creeper.maxSpeed = (creeper.maxSpeed || 200) * 1.3;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playExplosion?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 16, max: 95, life: 0.35, maxLife: 0.35, color: '#22c55e' });
        engine.renderer.shake(9, 0.22);
        engine.damage(a, 6, b, { main: false, color: '#f59e0b' });
        engine.damage(b, 6, a, { main: false, color: '#22c55e' });
      }
    }
  },

  // 10. Peashooter vs Zombie (Plants vs. Zombies)
  {
    id: 'peashooter_vs_zombie',
    pair: ['peashooter', 'zombie_basic'],
    title: '🌻 THE LAWN SHOWDOWN: GATLING PEA VS. BUCKETHEAD! 🌻',
    color: '#84cc16',
    bgGrad: 'linear-gradient(135deg, rgba(54, 83, 20, 0.95), rgba(2, 6, 23, 0.98))',
    quotes: {
      peashooter: "* Rapid pea clattering! Ready to defend the lawn to the bitter end! *",
      zombie_basic: "BRAAAAIINNNZZZZZ... WE WILL CONSUME YOUR BALL AND CONQUER!"
    },
    clashBark: '🌱 LAWN DEFENSE IMPACT! 🌱',
    vfx: 'leaves',
    victory: {
      peashooter: "The zombie was turned into mulch! Lawn secured!",
      zombie_basic: "THE ZOMBIE ATE YOUR BRAINS! VICTORY FOR THE UNDEAD!"
    },
    combatEffect: {
      name: 'TURF WAR: GATLING PEA VS. BUCKETHEAD',
      desc: 'Peashooter enters Rapid Gatling Mode (-50% cooldown, rapid pea stream). Zombie gains Buckethead Armor (+55 Shield & +20% speed)!',
      init(engine, p1, p2) {
        const pea = (p1.id === 'peashooter') ? p1 : p2;
        const zombie = (p1.id === 'zombie_basic') ? p1 : p2;
        if (pea) {
          pea.cooldown *= 0.5;
        }
        if (zombie) {
          zombie.shieldHp = (zombie.shieldHp || 0) + 55;
          zombie.moveSpeed = (zombie.moveSpeed || 80) * 1.2;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playHit?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 10, max: 75, life: 0.35, maxLife: 0.35, color: '#84cc16' });
        engine.damage(a, 4, b, { main: false, color: '#84cc16' });
        engine.damage(b, 4, a, { main: false, color: '#a3e635' });
      }
    }
  },

  // 11. Pikachu vs Charizard (Pokémon)
  {
    id: 'pikachu_vs_charizard',
    pair: ['pikachu', 'charizard'],
    title: '⚡ ARENA CLASH: 100,000 VOLTS VS. DRAGON INFERNO! ⚡',
    color: '#facc15',
    bgGrad: 'linear-gradient(135deg, rgba(161, 98, 7, 0.95), rgba(153, 27, 27, 0.98))',
    quotes: {
      pikachu: "PIKA-PIKACHU! Crackling thunder sparks ready to strike!",
      charizard: "* ROAAAARRRR! Scorching dragon fire ignites the battlefield! *"
    },
    clashBark: '⚡ THUNDER-FLAME DETONATION! 🔥',
    vfx: 'lightning',
    victory: {
      pikachu: "Super effective Volt Tackle! Charizard was knocked out!",
      charizard: "Fire Blast vaporized the arena! Charizard dominates!"
    },
    combatEffect: {
      name: '100,000 VOLTS VS. DRAGON INFERNO',
      desc: 'Pikachu enters Volt Tackle (+30% speed & lightning shock). Charizard enters Mega Flare (+30% fire damage & burning breath)!',
      init(engine, p1, p2) {
        const pika = (p1.id === 'pikachu') ? p1 : p2;
        const chari = (p1.id === 'charizard') ? p1 : p2;
        if (pika) {
          pika.moveSpeed = (pika.moveSpeed || 80) * 1.3;
          pika.maxSpeed = (pika.maxSpeed || 200) * 1.3;
        }
        if (chari) {
          chari.shieldHp = (chari.shieldHp || 0) + 30;
          chari.mass = (chari.mass || 1) * 1.3;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playIgnite?.();
        engine.audio?.playLaser?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 15, max: 90, life: 0.35, maxLife: 0.35, color: '#facc15' });
        engine.damage(a, 5, b, { main: false, color: '#facc15' });
        engine.damage(b, 5, a, { main: false, color: '#ef4444' });
      }
    }
  },

  // 12. Sans vs The Entity (Judgment Day)
  {
    id: 'sans_vs_entity',
    pair: ['sans', 'the_entity'],
    title: '🌌 COSMIC EXTINCTION: JUDGMENT DAY VS. THE VOID ENTITY! 🌌',
    color: '#f43f5e',
    bgGrad: 'linear-gradient(135deg, rgba(136, 19, 55, 0.95), rgba(15, 23, 42, 0.98))',
    quotes: {
      sans: "time to step up. i can't let a void aberration erase everyone's timelines.",
      the_entity: "👁️ YOUR REALITY IS AN ANOMALY. EXTINCTION IS INEVITABLE."
    },
    clashBark: '💀 TIMELINE SINGULARITY! 👁️',
    vfx: 'gaster',
    victory: {
      sans: "guess you had a bad time, void freak.",
      the_entity: "👁️ TIMELINE SCRUBBED. THE VOID REIGNS ABSOLUTE."
    },
    combatEffect: {
      name: 'THE END OF TIMELINES',
      desc: 'Sans unleashes Bad Time Overdrive (-40% cooldowns, +35% dodge). The Entity pulses gravitational singularities!',
      init(engine, p1, p2) {
        const sans = (p1.id === 'sans') ? p1 : p2;
        if (sans) {
          sans.cooldown *= 0.6;
          sans.moveSpeed = (sans.moveSpeed || 80) * 1.25;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playCrit?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 20, max: 110, life: 0.45, maxLife: 0.45, color: '#f43f5e' });
        engine.renderer.shake(12, 0.35);
        engine.damage(a, 8, b, { main: false, color: '#f43f5e' });
        engine.damage(b, 8, a, { main: false, color: '#38bdf8' });
      }
    }
  },

  // 13. Sticky vs Sticky Jr (Henry Fallon / Secret)
  {
    id: 'sticky_vs_stickyjr',
    pair: ['sticky', 'sticky_jr'],
    title: '🥋 DOJO RIVALRY: MASTER STICKY VS. PRODIGY STICKY JR! 🥋',
    color: '#00f0ff',
    bgGrad: 'linear-gradient(135deg, rgba(14, 116, 144, 0.95), rgba(30, 27, 75, 0.98))',
    quotes: {
      sticky: "Show me what you've learned, son! Don't hold back a single dropkick!",
      sticky_jr: "Today is the day I surpass the master! Watch this flip, Dad!"
    },
    clashBark: '🥋 MARTIAL FLURRY CLASH! 🥋',
    vfx: 'punch',
    victory: {
      sticky: "Magnificent effort, son, but experience still rules this dojo!",
      sticky_jr: "YESSS!! The student has finally defeated the master!"
    },
    combatEffect: {
      name: 'MARTIAL ARTS SPARRING TOURNAMENT',
      desc: 'High-speed martial arts duel! -50% cooldown on Dropkicks & Flips. +25% bounce velocity. Clashes trigger 5-hit strike flurries!',
      init(engine, p1, p2) {
        [p1, p2].forEach(p => {
          p.moveSpeed = (p.moveSpeed || 80) * 1.25;
          p.maxSpeed = (p.maxSpeed || 200) * 1.25;
          p.cooldown *= 0.7;
          p.secondaryCd = 0;
        });
      },
      onClash(engine, a, b) {
        engine.audio?.playBatHit?.();
        engine.audio?.playSlash?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 12, max: 80, life: 0.35, maxLife: 0.35, color: '#00f0ff' });
        engine.damage(a, 4, b, { main: false, color: '#00f0ff' });
        engine.damage(b, 4, a, { main: false, color: '#ffffff' });
        a.secondaryCd = 0;
        b.secondaryCd = 0;
      }
    }
  },

  // 14. Frisk vs Sans (Undertale)
  {
    id: 'frisk_vs_sans',
    pair: ['frisk', 'sans'],
    title: '🦴 GENOCIDE JUDGMENT: DETERMINATION VS. THE JUDGE 🦴',
    color: '#ef4444',
    bgGrad: 'linear-gradient(135deg, rgba(185, 28, 28, 0.95), rgba(15, 23, 42, 0.98))',
    quotes: {
      frisk: "* (Your LV pulses with sinister power. You step forward with your knife.)",
      sans: "it's a beautiful day outside... on days like these, kids like you... SHOULD BE BURNING IN HELL."
    },
    clashBark: '💀 BAD TIME IMPACT! 💀',
    vfx: 'bones',
    victory: {
      frisk: "* (9999999. The judge has fallen. The timeline collapses.)",
      sans: "that's what happens when you mess with a skeleton who's had enough."
    },
    combatEffect: {
      name: 'BAD TIME JUDGMENT',
      desc: 'Sans enters Final Corridor mode (-45% cooldowns, continuous bone waves). Frisk gains LV Determination (+45 Shield & +25% attack damage)!',
      init(engine, p1, p2) {
        const sans = (p1.id === 'sans') ? p1 : p2;
        const frisk = (p1.id === 'frisk') ? p1 : p2;
        if (sans) {
          sans.cooldown *= 0.55;
          sans.moveSpeed = (sans.moveSpeed || 80) * 1.25;
        }
        if (frisk) {
          frisk.shieldHp = (frisk.shieldHp || 0) + 45;
          frisk.moveSpeed = (frisk.moveSpeed || 80) * 1.2;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playCrit?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 15, max: 95, life: 0.35, maxLife: 0.35, color: '#ef4444' });
        engine.damage(a, 6, b, { main: false, color: '#ef4444' });
        engine.damage(b, 6, a, { main: false, color: '#38bdf8' });
      }
    }
  },

  // 15. Blastoise vs Charizard (Pokémon Kanto Starter Duel)
  {
    id: 'blastoise_vs_charizard',
    pair: ['blastoise', 'charizard'],
    title: '🌊 KANTO RIVALRY: HYDRO PUMP VS. SEARING FLAME 🌊',
    color: '#38bdf8',
    bgGrad: 'linear-gradient(135deg, rgba(3, 105, 161, 0.95), rgba(185, 28, 28, 0.98))',
    quotes: {
      blastoise: "* Hydro cannons lock onto target! Blastoise roars fiercely! *",
      charizard: "* Charizard unleashes an apocalyptic Flamethrower roar! *"
    },
    clashBark: '💨 STEAM EXPLOSION! 💨',
    vfx: 'steam',
    victory: {
      blastoise: "Hydro Pump extinguished the flame! Blastoise claims victory!",
      charizard: "Fire Blast evaporated the torrents! Charizard reigns supreme!"
    },
    combatEffect: {
      name: 'HYDRO CANNON VS. DRAGON FLAME',
      desc: 'Type advantage duel! Blastoise gains Hydro Shield (+50 Shield, water knockback). Charizard gains Inferno Blast (+30% flame damage)!',
      init(engine, p1, p2) {
        const blastoise = (p1.id === 'blastoise') ? p1 : p2;
        const charizard = (p1.id === 'charizard') ? p1 : p2;
        if (blastoise) {
          blastoise.shieldHp = (blastoise.shieldHp || 0) + 50;
          blastoise.mass = (blastoise.mass || 1) * 1.3;
        }
        if (charizard) {
          charizard.moveSpeed = (charizard.moveSpeed || 80) * 1.2;
          charizard.cooldown *= 0.8;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playExplosion?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 15, max: 90, life: 0.35, maxLife: 0.35, color: '#38bdf8' });
        engine.damage(a, 5, b, { main: false, color: '#38bdf8' });
        engine.damage(b, 5, a, { main: false, color: '#f97316' });
      }
    }
  },

  // 16. Mewtwo vs Lucario (Pokémon Aura vs Psychic)
  {
    id: 'mewtwo_vs_lucario',
    pair: ['mewtwo', 'lucario'],
    title: '🔮 AURA VS. PSYCHIC: TELEKINESIS VS. AURA SPHERE 🔮',
    color: '#c084fc',
    bgGrad: 'linear-gradient(135deg, rgba(88, 28, 135, 0.95), rgba(14, 116, 144, 0.98))',
    quotes: {
      mewtwo: "Your aura is nothing against supreme genetically engineered psychic power!",
      lucario: "The aura never falters! My spirit will overcome your telekinesis!"
    },
    clashBark: '🔮 PSYCHIC AURA DETONATION! 🔮',
    vfx: 'aura',
    victory: {
      mewtwo: "Superior intellect and psychokinesis prevail once again.",
      lucario: "Aura Sphere shattered through your psychic barriers!"
    },
    combatEffect: {
      name: 'PSYCHIC POWER VS. AURA SPHERE',
      desc: 'Both combatants gain +25% projectile speed & -30% cooldowns. Clashes trigger telekinetic repulsion waves!',
      init(engine, p1, p2) {
        [p1, p2].forEach(p => {
          p.cooldown *= 0.7;
          p.moveSpeed = (p.moveSpeed || 80) * 1.2;
        });
      },
      onClash(engine, a, b) {
        engine.audio?.playLaser?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 15, max: 90, life: 0.35, maxLife: 0.35, color: '#c084fc' });
        engine.damage(a, 5, b, { main: false, color: '#c084fc' });
        engine.damage(b, 5, a, { main: false, color: '#38bdf8' });
      }
    }
  },

  // 17. Papyrus vs Frisk (Undertale)
  {
    id: 'papyrus_vs_frisk',
    pair: ['papyrus', 'frisk'],
    title: '🦴 CAPTURE TRIAL: THE GREAT PAPYRUS VS. HUMAN FRISK! 🦴',
    color: '#38bdf8',
    bgGrad: 'linear-gradient(135deg, rgba(3, 105, 161, 0.95), rgba(185, 28, 28, 0.95))',
    quotes: {
      papyrus: "HALT, HUMAN! PREPARE TO BE CAPTURED BY MY SPECIAL ATTACK!",
      frisk: "* (You grip your stick and hold your breath. Papyrus looks determined.)"
    },
    clashBark: '🦴 BONETROUSLE IMPACT! 🦴',
    vfx: 'bones',
    victory: {
      papyrus: "NYEH HEH HEH! THE HUMAN HAS BEEN CAPTURED! UNDYNE, WITNESS MY GLORY!",
      frisk: "* (You spare Papyrus and share a plate of cold spaghetti. Papyrus is thrilled.)"
    },
    combatEffect: {
      name: 'ROYAL GUARD CAPTURE TRIAL',
      desc: 'Papyrus gains Blue Bone Orbit (+35 Shield, Blue Soul gravity shifts). Frisk gains Determination Dash (+25% speed, -30% cooldowns)!',
      init(engine, p1, p2) {
        const papyrus = (p1.id === 'papyrus') ? p1 : p2;
        const frisk = (p1.id === 'frisk') ? p1 : p2;
        if (papyrus) {
          papyrus.shieldHp = (papyrus.shieldHp || 0) + 35;
          papyrus.moveSpeed = (papyrus.moveSpeed || 80) * 1.2;
          papyrus._boneTrapTimer = 2.5;
        }
        if (frisk) {
          frisk.moveSpeed = (frisk.moveSpeed || 80) * 1.25;
          frisk.maxSpeed = (frisk.maxSpeed || 200) * 1.25;
          frisk.cooldown *= 0.7;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playBatHit?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 12, max: 80, life: 0.35, maxLife: 0.35, color: '#38bdf8' });
        for (let i = 0; i < 6; i++) engine.renderer.addParticle(midX, midY, '#38bdf8', 4);
        a.vy = -a.vy * 1.35;
        b.vy = -b.vy * 1.35;
        engine.damage(a, 4, b, { main: false, color: '#38bdf8' });
        engine.damage(b, 4, a, { main: false, color: '#ef4444' });
      },
      onTick(engine, dt, p1, p2) {
        const papyrus = (p1.id === 'papyrus') ? p1 : p2;
        const frisk = (p1.id === 'frisk') ? p1 : p2;
        if (!papyrus || !frisk || !papyrus.isAlive || !frisk.isAlive) return;

        papyrus._boneTrapTimer = (papyrus._boneTrapTimer || 0) - dt;
        if (papyrus._boneTrapTimer <= 0) {
          papyrus._boneTrapTimer = 3.6;
          const angle = Math.atan2(frisk.y - papyrus.y, frisk.x - papyrus.x);
          engine.spawnProjectile(papyrus, {
            name: 'Blue Bone',
            speed: 480,
            radius: 8,
            color: '#38bdf8',
            lifetime: 2.0,
            knockback: 150
          }, angle, 6, false);
          engine.renderer.addFloatingText('BLUE BONE! 🦴', papyrus.x, papyrus.y - 24, '#38bdf8');
        }

        if (frisk.hp / frisk.maxHp <= 0.4 && Math.random() < 0.25) {
          engine.renderer.addParticle(frisk.x, frisk.y, '#ef4444', 1);
        }
      }
    }
  },

  // 18. Ralsei vs Susie (Deltarune)
  {
    id: 'ralsei_vs_susie',
    pair: ['ralsei', 'susie'],
    title: '🪓 CLASH OF PROPHECY: RALSEI VS. SUSIE! 🪓',
    color: '#e879f9',
    bgGrad: 'linear-gradient(135deg, rgba(76, 29, 149, 0.95), rgba(134, 25, 143, 0.95))',
    quotes: {
      ralsei: "Susie! Please, violence isn't the answer... but I won't back down!",
      susie: "Get out of the way, tooth-paste boy! Let's see if that scarf can block this axe!"
    },
    clashBark: '🪓 RUDE BUSTER VS. SCARF! 🪓',
    vfx: 'sparks',
    victory: {
      ralsei: "Oh goodness... I won?! Susie, let me cast Heal Prayer on you right now!",
      susie: "HAHAHA! That's what you get, fluffy boy! Now where did you hide the chalk?!"
    },
    combatEffect: {
      name: 'PACIFISM VS. RUDE BUSTER',
      desc: 'Susie gains Rude Rage (+30% attack damage, +25% mass). Ralsei gains Pacify Scarf (+40 Shield, heals 3 HP every 3s). Violent clash sparks!',
      init(engine, p1, p2) {
        const ralsei = (p1.id === 'ralsei') ? p1 : p2;
        const susie = (p1.id === 'susie') ? p1 : p2;
        if (susie) {
          susie.powerBoost = { ...susie.powerBoost, damageMult: (susie.powerBoost?.damageMult || 1) * 1.3 };
          susie.mass = (susie.mass || 1) * 1.25;
          susie._rudeBusterTimer = 3.8;
        }
        if (ralsei) {
          ralsei.shieldHp = (ralsei.shieldHp || 0) + 40;
          ralsei.moveSpeed = (ralsei.moveSpeed || 80) * 1.2;
          ralsei._healTimer = 3.0;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playCrit?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 14, max: 90, life: 0.35, maxLife: 0.35, color: '#e879f9' });
        engine.renderer.shake(8, 0.22);
        for (let i = 0; i < 8; i++) engine.renderer.addParticle(midX, midY, i % 2 === 0 ? '#e879f9' : '#4ade80', 4);
        a.vx *= 1.4; a.vy *= 1.4;
        b.vx *= 1.4; b.vy *= 1.4;
        engine.damage(a, 5, b, { main: false, color: '#e879f9' });
        engine.damage(b, 5, a, { main: false, color: '#4ade80' });
      },
      onTick(engine, dt, p1, p2) {
        const ralsei = (p1.id === 'ralsei') ? p1 : p2;
        const susie = (p1.id === 'susie') ? p1 : p2;
        if (!ralsei || !susie || !ralsei.isAlive || !susie.isAlive) return;

        susie._rudeBusterTimer = (susie._rudeBusterTimer || 0) - dt;
        if (susie._rudeBusterTimer <= 0) {
          susie._rudeBusterTimer = 3.8;
          const angle = Math.atan2(ralsei.y - susie.y, ralsei.x - susie.x);
          engine.spawnProjectile(susie, {
            name: 'Rude Buster',
            speed: 520,
            radius: 10,
            color: '#e879f9',
            lifetime: 1.8,
            knockback: 180
          }, angle, 8, false);
          engine.audio?.playSlash?.();
          engine.renderer.addFloatingText('RUDE BUSTER! 🪓', susie.x, susie.y - 24, '#e879f9');
        }

        ralsei._healTimer = (ralsei._healTimer || 0) - dt;
        if (ralsei._healTimer <= 0) {
          ralsei._healTimer = 3.0;
          if (ralsei.hp < ralsei.maxHp) {
            ralsei.hp = Math.min(ralsei.maxHp, ralsei.hp + 3);
            engine.renderer.addFloatingText('+3 HP 💚', ralsei.x, ralsei.y - 24, '#4ade80');
            for (let i = 0; i < 4; i++) engine.renderer.addParticle(ralsei.x, ralsei.y, '#4ade80', 3);
          }
        }
      }
    }
  },

  // 19. Luigi vs Bowser (Super Mario)
  {
    id: 'luigi_vs_bowser',
    pair: ['luigi', 'bowser'],
    title: '🔥 GHOST BUSTER VS. KOOPA KING: LUIGI VS. BOWSER! 🔥',
    color: '#22c55e',
    bgGrad: 'linear-gradient(135deg, rgba(22, 101, 52, 0.95), rgba(185, 28, 28, 0.95))',
    quotes: {
      luigi: "I-I'm not scared of you, Bowser! This time, Luigi saves the day!",
      bowser: "BWAHAHA! The green coward thinks he can challenge the Koopa King?!"
    },
    clashBark: '⚡ POLTERGUST VS. INFERNO! 🔥',
    vfx: 'fire',
    victory: {
      luigi: "Luigi number one! Haha, take that, Bowser! I actually did it!",
      bowser: "GWAHAHAHA! Back to your haunted mansion, green hat!"
    },
    combatEffect: {
      name: 'POLTERGUST COURAGE VS. KOOPA INFERNO',
      desc: 'Bowser gains Colossal Shell (+20% size, +60 Shield, fiery stomps). Luigi gains Poltergust Agility (+35% speed, -35% cooldowns)!',
      init(engine, p1, p2) {
        const luigi = (p1.id === 'luigi') ? p1 : p2;
        const bowser = (p1.id === 'bowser') ? p1 : p2;
        if (bowser) {
          bowser.radius = Math.round(bowser.radius * 1.20);
          bowser.shieldHp = (bowser.shieldHp || 0) + 60;
          bowser.mass = (bowser.mass || 1) * 1.35;
          bowser._stompTimer = 4.2;
        }
        if (luigi) {
          luigi.moveSpeed = (luigi.moveSpeed || 80) * 1.35;
          luigi.maxSpeed = (luigi.maxSpeed || 200) * 1.35;
          luigi.cooldown *= 0.65;
          luigi.secondaryCd = 0;
        }
      },
      onClash(engine, a, b) {
        engine.audio?.playExplosion?.();
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 15, max: 95, life: 0.4, maxLife: 0.4, color: '#22c55e' });
        engine.renderer.shake(9, 0.22);
        for (let i = 0; i < 10; i++) engine.renderer.addParticle(midX, midY, i % 2 === 0 ? '#22c55e' : '#f97316', 5);
        a.vx *= 1.45; a.vy *= 1.45;
        b.vx *= 1.45; b.vy *= 1.45;
        engine.damage(a, 5, b, { main: false, color: '#22c55e' });
        engine.damage(b, 5, a, { main: false, color: '#f97316' });
      },
      onTick(engine, dt, p1, p2) {
        const bowser = (p1.id === 'bowser') ? p1 : p2;
        const luigi = (p1.id === 'luigi') ? p1 : p2;
        if (!bowser || !luigi || !bowser.isAlive || !luigi.isAlive) return;

        bowser._stompTimer = (bowser._stompTimer || 0) - dt;
        if (bowser._stompTimer <= 0) {
          bowser._stompTimer = 4.5;
          engine.audio?.playRoar?.();
          engine.rings.push({ x: bowser.x, y: bowser.y, r: 12, max: 110, life: 0.45, maxLife: 0.45, color: '#ef4444' });
          engine.renderer.addFloatingText('KOOPA ROAR! 🔥', bowser.x, bowser.y - 30, '#f97316');
          const dist = Math.hypot(luigi.x - bowser.x, luigi.y - bowser.y);
          if (dist < 110) {
            engine.damage(luigi, 5, bowser, { main: false, color: '#f97316' });
          }
        }
      }
    }
  },

  // 20. Mirror Match (Any character fighting themselves!)
  {
    id: 'mirror_match',
    isMirror: true,
    title: '🪞 DOPPELGÄNGER DUEL: CLONE AGAINST CLONE! 🪞',
    color: '#38bdf8',
    bgGrad: 'linear-gradient(135deg, rgba(3, 105, 161, 0.95), rgba(2, 6, 23, 0.98))',
    quotes: {
      p1: "There's only room for ONE true original in this arena!",
      p2: "I'm the perfected version! Prepare to be replaced!"
    },
    clashBark: '🪞 MIRROR SHATTER IMPACT! 🪞',
    vfx: 'mirror',
    victory: {
      p1: "The original remains undefeated! Return to the mirror!",
      p2: "The clone has surpassed the original! I take the crown!"
    },
    combatEffect: {
      name: 'DOPPELGÄNGER DUEL: ECHO OVERDRIVE',
      desc: 'Both clones deal +30% damage to each other! Clashes invert horizontal momentum and shatter mirror glass fragments!',
      init(engine, p1, p2) {
        [p1, p2].forEach(p => {
          p.moveSpeed = (p.moveSpeed || 80) * 1.2;
          p.maxSpeed = (p.maxSpeed || 200) * 1.2;
        });
      },
      onClash(engine, a, b) {
        engine.audio?.playCrit?.();
        a.vx = -a.vx * 1.35;
        b.vx = -b.vx * 1.35;
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        engine.rings.push({ x: midX, y: midY, r: 14, max: 85, life: 0.35, maxLife: 0.35, color: '#38bdf8' });
        for (let i = 0; i < 10; i++) engine.renderer.addParticle(midX, midY, '#38bdf8', 4);
        engine.damage(a, 5, b, { main: false, color: '#38bdf8' });
        engine.damage(b, 5, a, { main: false, color: '#38bdf8' });
      }
    }
  }
];

// Helper to look up an Easter Egg matchup between two character IDs
export function getMatchupEasterEgg(p1Id, p2Id) {
  if (!p1Id || !p2Id) return null;

  // Check specific paired rivalries
  for (const m of EASTER_EGG_MATCHUPS) {
    if (m.pair) {
      const [a, b] = m.pair;
      if ((p1Id === a && p2Id === b) || (p1Id === b && p2Id === a)) {
        const p1Quote = m.quotes[p1Id] || m.quotes.p1 || '...';
        const p2Quote = m.quotes[p2Id] || m.quotes.p2 || '...';
        return {
          ...m,
          p1Id,
          p2Id,
          p1Quote,
          p2Quote
        };
      }
    }
  }

  // Check mirror match (identical character IDs)
  if (p1Id === p2Id) {
    const m = EASTER_EGG_MATCHUPS.find(e => e.isMirror);
    if (m) {
      return {
        ...m,
        p1Id,
        p2Id,
        p1Quote: m.quotes.p1,
        p2Quote: m.quotes.p2
      };
    }
  }

  return null;
}
