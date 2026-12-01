/* SimBounce Physics Engine & Battle Simulator */

class SimulationEngine {
    constructor(canvas, onUpdateHUD, onGameOver) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.onUpdateHUD = onUpdateHUD;
        this.onGameOver = onGameOver;

        this.width = canvas.width;
        this.height = canvas.height;

        this.entities = [];
        this.projectiles = [];
        this.particles = [];
        this.baseballs = [];

        this.waterLevel = 0; // 0 to 100%
        this.waterFillingActive = false;

        this.tickTimer = 0;
        this.tickInterval = 1 / 3; // 3 ticks per second (333.3ms)

        this.paused = false;
        this.speed = 1;
        this.isGameOver = false;

        this.lastTime = 0;
        this.animFrameId = null;

        // Space starfield background particles
        this.stars = Array.from({ length: 40 }, () => ({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            size: Math.random() * 2 + 0.5,
            alpha: Math.random() * 0.7 + 0.3
        }));
    }

    start(p1Config, p2Config) {
        this.stop();
        this.isGameOver = false;
        this.paused = false;
        this.waterLevel = 0;
        this.waterFillingActive = false;
        this.projectiles = [];
        this.particles = [];
        this.baseballs = [];

        this.entities = [];

        // P1 Team (Player Green)
        const p1Configs = Array.isArray(p1Config) ? p1Config : [p1Config];
        p1Configs.forEach((cfg, idx) => {
            const f = this.createFighter(1, cfg, 100 + (idx % 2) * 50, 180 + Math.floor(idx / 2) * 70, '#00E676', 'GREEN');
            f.vx = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 60);
            f.vy = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 60);
            this.entities.push(f);
        });

        // P2 Team (CPU Blue)
        const p2Configs = Array.isArray(p2Config) ? p2Config : [p2Config];
        const blueColors = ['#29B6F6', '#0288D1', '#0097A7', '#0277BD'];
        p2Configs.forEach((cfg, idx) => {
            const color = blueColors[idx % blueColors.length];
            const f = this.createFighter(2, cfg, 340 - (idx % 2) * 60, 200 + Math.floor(idx / 2) * 80, color, 'BLUE');
            f.vx = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 60);
            f.vy = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 60);
            this.entities.push(f);
        });

        this.lastTime = performance.now();
        this.loop(this.lastTime);
    }

    createFighter(teamId, config, x, y, color, teamName) {
        return {
            id: Math.random().toString(36).substr(2, 9),
            teamId,
            name: config.name || 'Fighter',
            teamName,
            color,
            x,
            y,
            vx: 0,
            vy: 0,
            radius: 26,
            hp: 100,
            maxHp: 100,
            totalDmgDealt: 0,
            totalDmgTaken: 0,
            dmgSinceMagicClone: 0,
            characterType: config.id || 'spear', // 'baseball_bat', 'spear', 'sniper', 'tank'
            baseDamage: config.baseDamage || 3,
            element: config.element || 'none', // 'fire', 'wind', 'water', 'thunder', 'magic', 'oozing', 'piercing', 'poison'
            isClone: config.isClone || false,

            // Cooldowns & Animation States
            attackCooldown: 0,
            attackInterval: config.attackInterval || (config.id === 'sniper' ? 3.5 : 2.0),
            batCharge: 0,
            isBatCharging: false,

            // Status Effects (Tick-based)
            fireTicks: 0,
            poisonTicks: 0,
            thunderStunTicks: 0,
            pinnedDuration: 0,

            // Visual weapon angle
            weaponAngle: 0
        };
    }

    stop() {
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }
    }

    setSpeed(spd) {
        this.speed = spd;
    }

    togglePause() {
        this.paused = !this.paused;
        return this.paused;
    }

    loop(now) {
        let dt = (now - this.lastTime) / 1000;
        this.lastTime = now;

        // Cap dt to prevent frame spikes
        if (dt > 0.1) dt = 0.1;

        if (!this.paused && !this.isGameOver) {
            const effectiveDt = dt * this.speed;
            this.update(effectiveDt);
        }

        this.render();

        if (!this.isGameOver) {
            this.animFrameId = requestAnimationFrame((t) => this.loop(t));
        }
    }

    update(dt) {
        // Handle Game Logic Clock Ticks (3 ticks per second)
        this.tickTimer += dt;
        while (this.tickTimer >= this.tickInterval) {
            this.tickTimer -= this.tickInterval;
            this.onGameTick();
        }

        // Update Entities (Balls)
        this.entities.forEach(ent => {
            if (ent.hp <= 0) return;

            // Handle Stun / Pinning
            if (ent.thunderStunTicks > 0 || ent.pinnedDuration > 0) {
                if (ent.pinnedDuration > 0) ent.pinnedDuration -= dt;
                ent.vx *= 0.8;
                ent.vy *= 0.8;
            } else {
                // Movement
                ent.x += ent.vx * dt;
                ent.y += ent.vy * dt;

                // Bounce off Arena Boundaries
                if (ent.x - ent.radius < 0) {
                    ent.x = ent.radius;
                    ent.vx = -ent.vx * 0.98;
                    sounds.playBounce();
                    this.createBounceParticles(ent.x, ent.y, ent.color);
                } else if (ent.x + ent.radius > this.width) {
                    ent.x = this.width - ent.radius;
                    ent.vx = -ent.vx * 0.98;
                    sounds.playBounce();
                    this.createBounceParticles(ent.x, ent.y, ent.color);
                }

                if (ent.y - ent.radius < 0) {
                    ent.y = ent.radius;
                    ent.vy = -ent.vy * 0.98;
                    sounds.playBounce();
                    this.createBounceParticles(ent.x, ent.y, ent.color);
                } else if (ent.y + ent.radius > this.height) {
                    ent.y = this.height - ent.radius;
                    ent.vy = -ent.vy * 0.98;
                    sounds.playBounce();
                    this.createBounceParticles(ent.x, ent.y, ent.color);
                }
            }

            // Update Attack Cooldowns
            ent.attackCooldown -= dt;
            if (ent.attackCooldown <= 0 && ent.thunderStunTicks <= 0 && ent.pinnedDuration <= 0) {
                this.executeFighterAttack(ent);
                ent.attackCooldown = ent.attackInterval;
            }

            // Weapon Angle follows movement direction or target
            const speedMag = Math.hypot(ent.vx, ent.vy);
            if (speedMag > 10) {
                ent.weaponAngle = Math.atan2(ent.vy, ent.vx);
            }
        });

        // Entity vs Entity Soft Collisions
        for (let i = 0; i < this.entities.length; i++) {
            for (let j = i + 1; j < this.entities.length; j++) {
                const a = this.entities[i];
                const b = this.entities[j];
                if (a.hp <= 0 || b.hp <= 0) continue;

                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.hypot(dx, dy);
                const minDist = a.radius + b.radius;

                if (dist < minDist && dist > 0) {
                    const overlap = minDist - dist;
                    const nx = dx / dist;
                    const ny = dy / dist;

                    a.x -= nx * overlap * 0.5;
                    a.y -= ny * overlap * 0.5;
                    b.x += nx * overlap * 0.5;
                    b.y += ny * overlap * 0.5;

                    // Swap velocity impulse
                    const kx = a.vx - b.vx;
                    const ky = a.vy - b.vy;
                    const p = 2 * (nx * kx + ny * ky) / 2;

                    a.vx -= p * nx;
                    a.vy -= p * ny;
                    b.vx += p * nx;
                    b.vy += p * ny;

                    sounds.playBounce();
                }
            }
        }

        // Update Projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;

            // Check collision with enemy entities
            this.entities.forEach(enemy => {
                if (enemy.hp <= 0 || enemy.teamId === p.teamId) return;

                const dist = Math.hypot(enemy.x - p.x, enemy.y - p.y);
                if (dist < enemy.radius + (p.radius || 6)) {
                    this.onProjectileHit(p, enemy);
                    p.life = 0; // Destroy projectile
                }
            });

            if (p.life <= 0 || p.x < -20 || p.x > this.width + 20 || p.y < -20 || p.y > this.height + 20) {
                this.projectiles.splice(i, 1);
            }
        }

        // Update Baseballs (Special ability for Baseball Bat character)
        for (let i = this.baseballs.length - 1; i >= 0; i--) {
            const b = this.baseballs[i];
            b.x += b.vx * dt;
            b.y += b.vy * dt;

            // Damping momentum over time
            b.vx *= 0.99;
            b.vy *= 0.99;

            // Bounce off walls
            if (b.x - b.radius < 0 || b.x + b.radius > this.width) {
                b.vx = -b.vx;
                b.x = Math.max(b.radius, Math.min(this.width - b.radius, b.x));
            }
            if (b.y - b.radius < 0 || b.y + b.radius > this.height) {
                b.vy = -b.vy;
                b.y = Math.max(b.radius, Math.min(this.height - b.radius, b.y));
            }

            // Check hit against enemy
            this.entities.forEach(enemy => {
                if (enemy.hp <= 0 || enemy.teamId === b.teamId) return;
                const dist = Math.hypot(enemy.x - b.x, enemy.y - b.y);
                const currentSpeed = Math.hypot(b.vx, b.vy);
                if (dist < enemy.radius + b.radius && currentSpeed > 100) {
                    const owner = this.entities.find(e => e.id === b.ownerId) || { teamId: b.teamId, totalDmgDealt: 0 };
                    this.applyDamage(enemy, owner, 5, 'Baseball Hit!');
                    b.vx *= 0.5;
                    b.vy *= 0.5;
                    sounds.playBounce();
                }
            });

            b.life -= dt;
            if (b.life <= 0) {
                this.baseballs.splice(i, 1);
            }
        }

        // Update Visual Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.alpha -= dt * 1.5;
            if (pt.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // Update HUD
        if (this.onUpdateHUD) {
            const p1Entities = this.entities.filter(e => e.teamId === 1);
            const p2Entities = this.entities.filter(e => e.teamId === 2);

            const p1TotalHp = p1Entities.reduce((sum, e) => sum + Math.max(0, Math.ceil(e.hp)), 0);
            const p2TotalHp = p2Entities.reduce((sum, e) => sum + Math.max(0, Math.ceil(e.hp)), 0);

            const p1Dmg = p1Entities.reduce((sum, e) => sum + e.totalDmgDealt, 0);
            const p2Dmg = p2Entities.reduce((sum, e) => sum + e.totalDmgDealt, 0);

            const p1ElemStr = p1Entities.map(e => e.element !== 'none' ? e.element : 'normal').join('/');
            const p2ElemStr = p2Entities.map(e => e.element !== 'none' ? e.element : 'normal').join('/');

            this.onUpdateHUD({
                p1Hp: p1TotalHp,
                p2Hp: p2TotalHp,
                p1Dmg: p1Dmg,
                p2Dmg: p2Dmg,
                p1Count: p1Entities.filter(e => e.hp > 0).length,
                p2Count: p2Entities.filter(e => e.hp > 0).length,
                p1ElemStr,
                p2ElemStr,
                waterLevel: this.waterLevel
            });
        }

        // Check Victory / Defeat Conditions
        const p1Alive = this.entities.some(e => e.teamId === 1 && e.hp > 0);
        const p2Alive = this.entities.some(e => e.teamId === 2 && e.hp > 0);

        if (!p1Alive || !p2Alive) {
            this.isGameOver = true;
            const winnerId = p1Alive ? 1 : 2;
            if (this.onGameOver) {
                this.onGameOver(winnerId);
            }
        }
    }

    onGameTick() {
        // Ticks occur 3 times per second
        this.entities.forEach(ent => {
            if (ent.hp <= 0) return;

            // Fire DOT
            if (ent.fireTicks > 0) {
                ent.fireTicks--;
                this.applyDirectDamage(ent, 1, '#FF5252');
                this.createParticleRing(ent.x, ent.y, '#FF5252');
            }

            // Poison DOT
            if (ent.poisonTicks > 0) {
                ent.poisonTicks--;
                this.applyDirectDamage(ent, 1, '#69F0AE');
                this.createParticleRing(ent.x, ent.y, '#69F0AE');
            }

            // Thunder Stun DOT
            if (ent.thunderStunTicks > 0) {
                ent.thunderStunTicks--;
                this.applyDirectDamage(ent, 1, '#FFEE58');
                this.createParticleRing(ent.x, ent.y, '#FFEE58');
            }
        });

        // Water Drowning Damage at 100% Water level
        if (this.waterLevel >= 100) {
            this.entities.forEach(ent => {
                if (ent.hp <= 0) return;
                // Enemy of water element user takes drowning damage
                const waterUser = this.entities.find(e => e.element === 'water' && e.hp > 0);
                if (waterUser && ent.id !== waterUser.id) {
                    this.applyDirectDamage(ent, 3, '#00E5FF');
                    this.createParticleRing(ent.x, ent.y, '#00E5FF');
                }
            });
        }
    }

    executeFighterAttack(attacker) {
        let target = null;
        let minDist = Infinity;
        this.entities.forEach(e => {
            if (e.hp > 0 && e.teamId !== attacker.teamId) {
                const dist = Math.hypot(e.x - attacker.x, e.y - attacker.y);
                if (dist < minDist) {
                    minDist = dist;
                    target = e;
                }
            }
        });
        if (!target) return;

        let dmg = attacker.baseDamage;

        // Element: Piercing (+10% damage)
        if (attacker.element === 'piercing') {
            dmg = Math.round(dmg * 1.1);
        }

        // Element: Water (+5% battlefield fill per main attack)
        if (attacker.element === 'water') {
            this.waterLevel = Math.min(100, this.waterLevel + 5);
            sounds.playElementTrigger();
        }

        // Element: Fire / Poison DOT triggers on main attack
        if (attacker.element === 'fire') {
            target.fireTicks = 7;
            sounds.playElementTrigger();
        } else if (attacker.element === 'poison') {
            target.poisonTicks = 7;
            sounds.playElementTrigger();
        }

        // Element: Wind (Extra knockback impulse)
        if (attacker.element === 'wind') {
            const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
            target.vx += Math.cos(angle) * 350;
            target.vy += Math.sin(angle) * 350;
            sounds.playElementTrigger();
        }

        // Character Specific Attacks
        switch (attacker.characterType) {
            case 'baseball_bat':
                sounds.playSwing();
                const batAngle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
                // Swing arc impulse
                const distToTarget = Math.hypot(target.x - attacker.x, target.y - attacker.y);
                if (distToTarget < 120) {
                    this.applyDamage(target, attacker, dmg, 'Bat Swing!');
                    target.vx += Math.cos(batAngle) * 300;
                    target.vy += Math.sin(batAngle) * 300;
                }

                // Spawn Baseball on battlefield
                this.baseballs.push({
                    x: attacker.x + Math.cos(batAngle) * 40,
                    y: attacker.y + Math.sin(batAngle) * 40,
                    vx: Math.cos(batAngle) * 450,
                    vy: Math.sin(batAngle) * 450,
                    radius: 8,
                    teamId: attacker.teamId,
                    ownerId: attacker.id,
                    life: 6.0
                });

                // Hit existing baseballs to launch rapidly
                this.baseballs.forEach(b => {
                    const bDist = Math.hypot(b.x - attacker.x, b.y - attacker.y);
                    if (bDist < 70) {
                        b.vx = Math.cos(batAngle) * 800;
                        b.vy = Math.sin(batAngle) * 800;
                        b.teamId = attacker.teamId;
                        b.ownerId = attacker.id;
                        this.createParticleRing(b.x, b.y, '#FFFFFF');
                    }
                });
                break;

            case 'spear':
                sounds.playSpearThrow();
                const spearAngle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
                this.projectiles.push({
                    type: 'spear',
                    x: attacker.x,
                    y: attacker.y,
                    vx: Math.cos(spearAngle) * 550,
                    vy: Math.sin(spearAngle) * 550,
                    radius: 8,
                    damage: dmg,
                    teamId: attacker.teamId,
                    ownerId: attacker.id,
                    life: 2.0
                });
                break;

            case 'sniper':
                sounds.playSniperShot();
                const sniperAngle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
                this.projectiles.push({
                    type: 'bullet',
                    x: attacker.x,
                    y: attacker.y,
                    vx: Math.cos(sniperAngle) * 900,
                    vy: Math.sin(sniperAngle) * 900,
                    radius: 4,
                    damage: dmg,
                    teamId: attacker.teamId,
                    ownerId: attacker.id,
                    life: 1.5
                });
                break;

            case 'tank':
                sounds.playExplosion();
                const tankAngle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
                this.projectiles.push({
                    type: 'shell',
                    x: attacker.x,
                    y: attacker.y,
                    vx: Math.cos(tankAngle) * 400,
                    vy: Math.sin(tankAngle) * 400,
                    radius: 10,
                    damage: dmg,
                    teamId: attacker.teamId,
                    ownerId: attacker.id,
                    life: 2.5
                });
                break;
        }
    }

    onProjectileHit(proj, target) {
        const owner = this.entities.find(e => e.id === proj.ownerId);

        if (proj.type === 'spear') {
            this.applyDamage(target, owner, proj.damage, 'Spear Hit!');
            // Pin enemy to wall impulse
            const angle = Math.atan2(proj.vy, proj.vx);
            target.vx = Math.cos(angle) * 600;
            target.vy = Math.sin(angle) * 600;
            target.pinnedDuration = 0.8;
            this.createParticleRing(target.x, target.y, '#FFF');
        } else if (proj.type === 'bullet') {
            this.applyDamage(target, owner, proj.damage, 'Sniper Shot!');
            this.createParticleRing(target.x, target.y, '#FFD600');
        } else if (proj.type === 'shell') {
            // Explosive shell blast radius
            this.applyDamage(target, owner, proj.damage, 'Tank Shell!');
            this.createExplosionParticles(proj.x, proj.y);
            sounds.playExplosion();
            target.vx += (target.x - proj.x) * 5;
            target.vy += (target.y - proj.y) * 5;
        }

        // Element: Thunder (5 tick stun + 1 dmg/tick)
        if (owner && owner.element === 'thunder') {
            target.thunderStunTicks = 5;
            sounds.playElementTrigger();
        }
    }

    applyDamage(target, attacker, amount, reason) {
        target.hp -= amount;
        target.totalDmgTaken += amount;
        this.createFloatingText(target.x, target.y - 20, `-${amount}`, '#FF5252');

        if (attacker) {
            attacker.totalDmgDealt += amount;
            attacker.dmgSinceMagicClone += amount;

            // Element: Magic (Summon 10 HP clone for every 20 damage dealt/taken)
            if (attacker.element === 'magic' && attacker.dmgSinceMagicClone >= 20 && !attacker.isClone) {
                attacker.dmgSinceMagicClone -= 20;
                this.spawnMagicClone(attacker);
            }
        }

        // Target magic element damage accumulator
        if (target.element === 'magic' && !target.isClone) {
            target.dmgSinceMagicClone += amount;
            if (target.dmgSinceMagicClone >= 20) {
                target.dmgSinceMagicClone -= 20;
                this.spawnMagicClone(target);
            }
        }

        // Handle Death & Element: Oozing (Split into 4 clones with 15 HP each)
        if (target.hp <= 0) {
            target.hp = 0;
            if (target.element === 'oozing' && !target.isClone) {
                this.spawnOozingClones(target);
            }
        }
    }

    applyDirectDamage(target, amount, color) {
        target.hp -= amount;
        target.totalDmgTaken += amount;
        this.createFloatingText(target.x, target.y - 20, `-${amount}`, color);
        if (target.hp <= 0) target.hp = 0;
    }

    spawnMagicClone(parent) {
        const clone = this.createFighter(
            parent.id,
            {
                name: `${parent.name} Clone`,
                baseDamage: parent.baseDamage,
                id: parent.characterType,
                element: 'none',
                isClone: true
            },
            parent.x + (Math.random() - 0.5) * 40,
            parent.y + (Math.random() - 0.5) * 40,
            parent.color,
            parent.teamName
        );
        clone.hp = 10;
        clone.maxHp = 10;
        clone.vx = (Math.random() - 0.5) * 200;
        clone.vy = (Math.random() - 0.5) * 200;
        this.entities.push(clone);
        this.createParticleRing(parent.x, parent.y, '#E040FB');
        sounds.playElementTrigger();
    }

    spawnOozingClones(parent) {
        for (let i = 0; i < 4; i++) {
            const clone = this.createFighter(
                parent.id,
                {
                    name: `${parent.name} Slime`,
                    baseDamage: Math.max(2, parent.baseDamage - 1),
                    id: parent.characterType,
                    element: 'none',
                    isClone: true
                },
                parent.x + (Math.cos(i * Math.PI / 2) * 30),
                parent.y + (Math.sin(i * Math.PI / 2) * 30),
                '#76FF03',
                parent.teamName
            );
            clone.hp = 15;
            clone.maxHp = 15;
            clone.vx = Math.cos(i * Math.PI / 2) * 180;
            clone.vy = Math.sin(i * Math.PI / 2) * 180;
            this.entities.push(clone);
        }
        this.createParticleRing(parent.x, parent.y, '#76FF03');
        sounds.playElementTrigger();
    }

    createBounceParticles(x, y, color) {
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x,
                y,
                vx: (Math.random() - 0.5) * 100,
                vy: (Math.random() - 0.5) * 100,
                color,
                alpha: 1
            });
        }
    }

    createParticleRing(x, y, color) {
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * 120,
                vy: Math.sin(angle) * 120,
                color,
                alpha: 1
            });
        }
    }

    createExplosionParticles(x, y) {
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = Math.random() * 200 + 50;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd,
                color: Math.random() > 0.5 ? '#FF5252' : '#FFD600',
                alpha: 1
            });
        }
    }

    createFloatingText(x, y, text, color) {
        this.particles.push({
            x,
            y,
            vx: 0,
            vy: -40,
            text,
            color,
            alpha: 1,
            isText: true
        });
    }

    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Render Starfield Background
        this.stars.forEach(st => {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${st.alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(st.x, st.y, st.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Render Water Fill Visual Level
        if (this.waterLevel > 0) {
            const waterHeight = (this.waterLevel / 100) * this.height;
            this.ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
            this.ctx.fillRect(0, this.height - waterHeight, this.width, waterHeight);

            this.ctx.strokeStyle = 'rgba(0, 229, 255, 0.6)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(0, this.height - waterHeight);
            this.ctx.lineTo(this.width, this.height - waterHeight);
            this.ctx.stroke();
        }

        // Render Baseballs
        this.baseballs.forEach(b => {
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.beginPath();
            this.ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.strokeStyle = '#FF5252';
            this.ctx.lineWidth = 1.5;
            this.ctx.stroke();
        });

        // Render Projectiles
        this.projectiles.forEach(p => {
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            const angle = Math.atan2(p.vy, p.vx);
            this.ctx.rotate(angle);

            if (p.type === 'spear') {
                this.ctx.fillStyle = '#D7CCC8';
                this.ctx.fillRect(-12, -2, 24, 4);
                this.ctx.fillStyle = '#FFFFFF';
                this.ctx.beginPath();
                this.ctx.moveTo(12, -4);
                this.ctx.lineTo(18, 0);
                this.ctx.lineTo(12, 4);
                this.ctx.fill();
            } else if (p.type === 'bullet') {
                this.ctx.fillStyle = '#FFD600';
                this.ctx.fillRect(-8, -2, 16, 4);
            } else if (p.type === 'shell') {
                this.ctx.fillStyle = '#FF5252';
                this.ctx.beginPath();
                this.ctx.arc(0, 0, 6, 0, Math.PI * 2);
                this.ctx.fill();
            }

            this.ctx.restore();
        });

        // Render Entities (Balls & HP floaters inside)
        this.entities.forEach(ent => {
            if (ent.hp <= 0) return;

            // Outer Glow Aura
            this.ctx.save();
            this.ctx.shadowColor = ent.color;
            this.ctx.shadowBlur = 15;

            // Ball Body
            this.ctx.fillStyle = ent.color;
            this.ctx.beginPath();
            this.ctx.arc(ent.x, ent.y, ent.radius, 0, Math.PI * 2);
            this.ctx.fill();

            // Inner Ring Accent
            this.ctx.strokeStyle = '#FFFFFF';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            this.ctx.restore();

            // Weapon Graphic Attachment
            this.ctx.save();
            this.ctx.translate(ent.x, ent.y);
            this.ctx.rotate(ent.weaponAngle);
            this.drawWeaponIcon(ent.characterType);
            this.ctx.restore();

            // Floating HP text inside the ball (Matching Screenshots exact style!)
            this.ctx.font = "bold 16px 'Orbitron', 'Inter', sans-serif";
            this.ctx.fillStyle = "#FFFFFF";
            this.ctx.textAlign = "center";
            this.ctx.textBaseline = "middle";
            this.ctx.fillText(Math.ceil(ent.hp).toString(), ent.x, ent.y);

            // Stun Status Indicator
            if (ent.thunderStunTicks > 0) {
                this.ctx.font = "14px sans-serif";
                this.ctx.fillText("⚡", ent.x, ent.y - ent.radius - 10);
            }
        });

        // Render Particles & Floating Text
        this.particles.forEach(pt => {
            this.ctx.save();
            this.ctx.globalAlpha = Math.max(0, pt.alpha);
            if (pt.isText) {
                this.ctx.font = "bold 14px 'Orbitron', sans-serif";
                this.ctx.fillStyle = pt.color;
                this.ctx.fillText(pt.text, pt.x, pt.y);
            } else {
                this.ctx.fillStyle = pt.color;
                this.ctx.beginPath();
                this.ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
                this.ctx.fill();
            }
            this.ctx.restore();
        });
    }

    drawWeaponIcon(charType) {
        this.ctx.fillStyle = '#FFFFFF';
        switch (charType) {
            case 'baseball_bat':
                // Bat Shape
                this.ctx.fillRect(15, -3, 20, 6);
                break;
            case 'spear':
                // Spear Shape
                this.ctx.fillRect(15, -2, 22, 4);
                break;
            case 'sniper':
                // Sniper Barrel Shape
                this.ctx.fillRect(12, -4, 25, 8);
                break;
            case 'tank':
                // Heavy Cannon Barrel
                this.ctx.fillRect(10, -6, 22, 12);
                break;
        }
    }
}
