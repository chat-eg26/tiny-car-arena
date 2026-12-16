const SPRITE_CACHE = {};

function getSprite(filename) {
    if (!filename) return null;
    if (!SPRITE_CACHE[filename]) {
        const img = new Image();
        img.src = filename;
        SPRITE_CACHE[filename] = img;
    }
    const cached = SPRITE_CACHE[filename];
    return (cached.complete && cached.naturalWidth > 0) ? cached : null;
}

function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
}

function rotateTowards(current, target, maxStep) {
    const diff = normalizeAngle(target - current);
    if (Math.abs(diff) <= maxStep) return target;
    return current + Math.sign(diff) * maxStep;
}

class CrystalField {
    constructor(x, y, amount = 4000) {
        this.x = x;
        this.y = y;
        this.amount = amount;
        this.radius = 44;
    }

    draw(ctx) {
        if (this.amount <= 0) return;
        ctx.save();
        ctx.translate(this.x, this.y);

        ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        const shards = [
            { x: -14, y: -8, r: 9 },
            { x: 12, y: -10, r: 10 },
            { x: 0, y: 6, r: 12 },
            { x: -16, y: 12, r: 7 },
            { x: 16, y: 10, r: 8 }
        ];

        shards.forEach(s => {
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.moveTo(s.x, s.y - s.r);
            ctx.lineTo(s.x + s.r * 0.7, s.y);
            ctx.lineTo(s.x, s.y + s.r);
            ctx.lineTo(s.x - s.r * 0.7, s.y);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(s.x - 2, s.y - 2, s.r * 0.28, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }
}
class Building {
    constructor(x, y, data, team, faction = 'modern') {
        this.x = x;
        this.y = y;
        this.id = data.id;
        this.name = data.name;
        this.img = data.img || null;
        this.team = team;
        this.faction = faction;
        this.hp = data.hp;
        this.maxHp = data.hp;
        this.size = data.size || 68;
        this.cost = data.cost || 0;
        this.power = data.power || 0;
        this.range = data.range || 0;
        this.damage = data.damage || 0;
        this.fireRate = data.fireRate || 60;
        this.cooldown = 0;
        this.turretAngle = 0;
        this.recoil = 0;
    }

    update(game) {
        if (this.recoil > 0) this.recoil = Math.max(0, this.recoil - 0.6);
        if (this.id === 'turret') {
            if (this.cooldown > 0) this.cooldown--;
            const target = game.findNearestEnemy(this.x, this.y, this.range, this.team);
            if (target) {
                const desired = Math.atan2(target.y - this.y, target.x - this.x);
                this.turretAngle = rotateTowards(this.turretAngle, desired, 0.08);
                if (this.cooldown <= 0 && Math.abs(normalizeAngle(desired - this.turretAngle)) < 0.16) {
                    const muzzleX = this.x + Math.cos(this.turretAngle) * (this.size * 0.48);
                    const muzzleY = this.y + Math.sin(this.turretAngle) * (this.size * 0.48);
                    game.projectiles.push(new Projectile(muzzleX, muzzleY, target, this.damage, this.team, 0));
                    this.cooldown = this.fireRate;
                    this.recoil = 5;
                }
            }
        }
    }

    draw(ctx) {
        const half = this.size / 2;
        const primary = this.team === 'blue' ? '#2563eb' : '#dc2626';
        const sprite = getSprite(this.img);

        ctx.save();
        ctx.translate(this.x, this.y);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, half * 0.35, half * 0.95, half * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();

        if (this.id === 'power_plant') {
            const now = performance.now() * 0.001;
            const pulse = 0.65 + 0.35 * Math.sin(now * 4.2);
            const isBlue = this.team === 'blue';
            const teamTrim = isBlue ? '#2563eb' : '#dc2626';
            const glowColor = isBlue ? `rgba(56, 189, 248, ${pulse})` : `rgba(251, 146, 60, ${pulse})`;

            ctx.fillStyle = '#374151';
            ctx.strokeStyle = '#111827';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(-half, -half, this.size, this.size, 9);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#4b5563';
            ctx.fillRect(-half + 6, -half + 6, this.size - 12, this.size - 12);

            ctx.fillStyle = teamTrim;
            ctx.fillRect(-half + 6, -half + 6, this.size - 12, 5);
            ctx.fillRect(-half + 6, half - 11, this.size - 12, 5);

            const turbR = this.size * 0.19;
            const turbX = -this.size * 0.18;
            const turbOffsets = [-this.size * 0.17, this.size * 0.17];

            turbOffsets.forEach((ty, idx) => {
                ctx.save();
                ctx.translate(turbX, ty);

                ctx.fillStyle = '#18181b';
                ctx.strokeStyle = '#111827';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, turbR, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.rotate(now * (idx === 0 ? 3.2 : -3.2));
                ctx.strokeStyle = '#9ca3af';
                ctx.lineWidth = 3;
                for (let b = 0; b < 4; b++) {
                    ctx.rotate(Math.PI / 2);
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(turbR - 3, 0);
                    ctx.stroke();
                }

                ctx.fillStyle = teamTrim;
                ctx.beginPath();
                ctx.arc(0, 0, turbR * 0.28, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });

            const coilX = this.size * 0.11;
            const coilW = this.size * 0.25;
            const coilH = this.size * 0.13;
            [-this.size * 0.2, 0, this.size * 0.2].forEach(cy => {
                ctx.fillStyle = '#1f2937';
                ctx.fillRect(coilX, cy - coilH / 2, coilW, coilH);
                ctx.fillStyle = glowColor;
                ctx.fillRect(coilX + 2, cy - coilH / 2 + 2, coilW - 4, coilH - 4);
            });
        } else if (sprite) {
            if (this.id === 'turret') ctx.rotate(this.turretAngle);
            ctx.drawImage(sprite, -half - 6, -half - 8, this.size + 12, this.size + 12);
        } else if (this.id === 'turret' && this.faction === 'modern') {
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.arc(0, 0, half * 0.85, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.rotate(this.turretAngle);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(4 - this.recoil, -4, half * 0.9, 8);
            ctx.fillStyle = primary;
            ctx.beginPath();
            ctx.arc(0, 0, half * 0.48, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = '#334155';
            ctx.fillRect(-half, -half, this.size, this.size);
            ctx.strokeStyle = primary;
            ctx.lineWidth = 3;
            ctx.strokeRect(-half, -half, this.size, this.size);
            ctx.fillStyle = primary;
            ctx.fillRect(-half + 10, -half + 10, this.size - 20, this.size - 20);
        }

        if (this.hp < this.maxHp) {
            const barW = this.size;
            ctx.fillStyle = 'rgba(0,0,0,0.8)';
            ctx.fillRect(-barW / 2, -half - 16, barW, 5);
            ctx.fillStyle = this.team === 'blue' ? '#22c55e' : '#ef4444';
            ctx.fillRect(-barW / 2, -half - 16, barW * (this.hp / this.maxHp), 5);
        }

        ctx.restore();
    }
}
class Unit {
    constructor(x, y, data, team, faction = 'modern') {
        this.x = x;
        this.y = y;
        this.id = data.id;
        this.name = data.name;
        this.type = data.type;
        this.role = data.role || 'basic';
        this.img = data.img || null;
        this.team = team;
        this.faction = faction;
        this.hp = data.hp;
        this.maxHp = data.hp;
        this.speed = data.speed;
        this.range = data.range;
        this.damage = data.damage;
        this.vsArmorMult = data.vsArmorMult || 1.0;
        this.splash = data.splash || 0;
        this.fireRate = data.fireRate;
        this.size = data.size || 24;
        this.isEngineer = !!data.isEngineer;
        this.isHarvester = !!data.isHarvester;

        this.cooldown = 0;
        this.selected = false;
        this.ceasefire = false;
        this.forcedTarget = null;
        this.targetX = x;
        this.targetY = y;

        this.angle = 0;
        this.hullAngle = 0;
        this.turretAngle = 0;
        this.currentSpeed = 0;
        this.recoil = 0;
        this.muzzleFlash = 0;
        this.trackPhase = 0;
        this.trackDist = 0;
        this.walkCycle = 0;
        this.rotorAngle = Math.random() * Math.PI * 2;
        this.hoverPhase = Math.random() * Math.PI * 2;
        this.pitch = 0;

        this.cargo = 0;
        this.maxCargo = 250;
        this.harvestTimer = 0;
        this.homeRefinery = null;
    }

    updateHarvester(game) {
        if (!this.homeRefinery || this.homeRefinery.hp <= 0 || this.homeRefinery.team !== this.team) {
            this.homeRefinery = game.buildings.find(b => b.team === this.team && b.id === 'refinery' && b.hp > 0);
        }
        if (!this.homeRefinery) return;

        if (this.cargo < this.maxCargo) {
            let nearestField = null;
            let minD = Infinity;
            game.crystalFields.forEach(f => {
                if (f.amount > 0) {
                    const d = Math.hypot(f.x - this.x, f.y - this.y);
                    if (d < minD) { minD = d; nearestField = f; }
                }
            });

            if (nearestField) {
                this.targetX = nearestField.x;
                this.targetY = nearestField.y;
                if (minD < 45) {
                    this.harvestTimer++;
                    if (this.harvestTimer >= 15) {
                        this.harvestTimer = 0;
                        const mined = Math.min(25, nearestField.amount, this.maxCargo - this.cargo);
                        nearestField.amount -= mined;
                        this.cargo += mined;
                    }
                }
            }
        } else {
            this.targetX = this.homeRefinery.x;
            this.targetY = this.homeRefinery.y + 45;
            const distRef = Math.hypot(this.targetX - this.x, this.targetY - this.y);
            if (distRef < 45) {
                if (this.team === 'blue') {
                    game.credits += this.cargo;
                    game.crystals += Math.floor(this.cargo / 10);
                    game.ui.updateStats();
                } else {
                    game.enemyCredits += this.cargo;
                }
                this.cargo = 0;
            }
        }
    }
    update(game) {
        if (this.cooldown > 0) this.cooldown--;
        if (this.recoil > 0) this.recoil = Math.max(0, this.recoil - 0.55);
        if (this.muzzleFlash > 0) this.muzzleFlash--;
        if (this.type === 'aircraft') {
            this.rotorAngle += 0.55;
            this.hoverPhase += 0.08;
        }

        if (this.isHarvester && !this.forcedTarget) {
            this.updateHarvester(game);
        }

        if (this.forcedTarget && (this.forcedTarget.hp <= 0 || this.forcedTarget.team === this.team)) {
            this.forcedTarget = null;
        }

        if (this.isEngineer && this.forcedTarget && this.forcedTarget instanceof Building && this.forcedTarget.team !== this.team) {
            this.targetX = this.forcedTarget.x;
            this.targetY = this.forcedTarget.y;
            const distB = Math.hypot(this.forcedTarget.x - this.x, this.forcedTarget.y - this.y);
            if (distB <= this.forcedTarget.size * 0.65 + 15) {
                this.forcedTarget.team = this.team;
                this.forcedTarget.hp = Math.max(this.forcedTarget.hp, Math.floor(this.forcedTarget.maxHp * 0.6));
                this.hp = 0;
                if (this.team === 'blue') {
                    game.ui.showToast(GAME_CONFIG.translations[GAME_CONFIG.lang].capturedMsg, 'success');
                    game.recalculatePower();
                }
                return;
            }
        } else if (this.forcedTarget) {
            const distToTarget = Math.hypot(this.forcedTarget.x - this.x, this.forcedTarget.y - this.y);
            if (distToTarget > this.range * 0.85) {
                this.targetX = this.forcedTarget.x;
                this.targetY = this.forcedTarget.y;
            } else {
                this.targetX = this.x;
                this.targetY = this.y;
            }
        }

        let sepX = 0;
        let sepY = 0;
        const minSpace = this.size * 1.25;
        for (let i = 0; i < game.units.length; i++) {
            const other = game.units[i];
            if (other !== this && other.hp > 0 && (other.type === 'aircraft') === (this.type === 'aircraft')) {
                const dx = this.x - other.x;
                const dy = this.y - other.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 0 && dist < minSpace) {
                    const push = (minSpace - dist) / minSpace;
                    sepX += (dx / dist) * push * 0.9;
                    sepY += (dy / dist) * push * 0.9;
                }
            }
        }

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);

        if (this.type === 'vehicle') {
            const isWheeled = this.id === 'buggy';
            const hullTurnRate = isWheeled ? 0.085 : (this.id === 'harvester' ? 0.045 : 0.055);
            if (dist > 6) {
                const desiredHull = Math.atan2(dy, dx);
                const angleDiff = Math.abs(normalizeAngle(desiredHull - this.hullAngle));
                this.hullAngle = rotateTowards(this.hullAngle, desiredHull, hullTurnRate);
                const alignFactor = isWheeled
                    ? Math.max(0.32, Math.cos(angleDiff))
                    : (angleDiff > 0.75 ? 0.08 : Math.max(0.2, Math.cos(angleDiff)));
                const targetSpd = this.speed * alignFactor * Math.min(1, dist / 28);
                this.currentSpeed += (targetSpd - this.currentSpeed) * 0.16;
            } else {
                this.currentSpeed *= 0.8;
                if (this.currentSpeed < 0.03) this.currentSpeed = 0;
            }
            this.x += Math.cos(this.hullAngle) * this.currentSpeed + sepX * 0.5;
            this.y += Math.sin(this.hullAngle) * this.currentSpeed + sepY * 0.5;
            this.angle = this.hullAngle;

            if (this.currentSpeed > 0.25) {
                this.trackPhase += this.currentSpeed * 0.8;
                this.trackDist += this.currentSpeed;
                if (this.trackDist >= 7 && game.addTrackMark) {
                    this.trackDist = 0;
                    game.addTrackMark(this.x, this.y, this.hullAngle, this.size, isWheeled);
                }
            }
        } else if (this.type === 'aircraft') {
            if (dist > 6) {
                const desiredHeading = Math.atan2(dy, dx);
                this.hullAngle = rotateTowards(this.hullAngle, desiredHeading, 0.075);
                const targetSpd = this.speed * Math.min(1, dist / 45);
                this.currentSpeed += (targetSpd - this.currentSpeed) * 0.1;
            } else {
                this.currentSpeed *= 0.9;
            }
            this.pitch = (this.currentSpeed / this.speed) * 0.14;
            this.x += Math.cos(this.hullAngle) * this.currentSpeed + sepX * 0.6;
            this.y += Math.sin(this.hullAngle) * this.currentSpeed + sepY * 0.6;
            this.angle = this.hullAngle;
        } else {
            if (dist > 4) {
                this.hullAngle = Math.atan2(dy, dx);
                this.angle = this.hullAngle;
                this.x += (dx / dist) * this.speed + sepX;
                this.y += (dy / dist) * this.speed + sepY;
                this.walkCycle += this.speed * 0.24;
            } else if (Math.hypot(sepX, sepY) > 0.1) {
                this.x += sepX;
                this.y += sepY;
                this.walkCycle += this.speed * 0.12;
            }
        }

        this.x = Math.max(25, Math.min(GAME_CONFIG.mapWidth - 25, this.x));
        this.y = Math.max(25, Math.min(GAME_CONFIG.mapHeight - 25, this.y));

        let enemy = null;
        if (!this.ceasefire && this.damage > 0) {
            if (this.forcedTarget && Math.hypot(this.forcedTarget.x - this.x, this.forcedTarget.y - this.y) <= this.range) {
                enemy = this.forcedTarget;
            } else {
                enemy = game.findNearestEnemy(this.x, this.y, this.range, this.team);
            }
        }

        const turretTurnRate = this.id === 'buggy' ? 0.14 : 0.085;
        if (enemy) {
            const aimAngle = Math.atan2(enemy.y - this.y, enemy.x - this.x);
            this.turretAngle = rotateTowards(this.turretAngle, aimAngle, turretTurnRate);
            this.angle = this.turretAngle;

            if (this.cooldown <= 0 && Math.abs(normalizeAngle(aimAngle - this.turretAngle)) < 0.18) {
                let finalDmg = this.damage;
                if (enemy.type === 'vehicle' && this.vsArmorMult > 1) {
                    finalDmg = Math.round(finalDmg * this.vsArmorMult);
                }
                const muzzleDist = this.size * 0.68;
                const muzzleX = this.x + Math.cos(this.turretAngle) * muzzleDist;
                const muzzleY = this.y + Math.sin(this.turretAngle) * muzzleDist;
                game.projectiles.push(new Projectile(muzzleX, muzzleY, enemy, finalDmg, this.team, this.splash));
                this.cooldown = this.fireRate;
                this.recoil = this.id === 'tank' ? 7 : (this.id === 'mlrs' ? 5 : 3);
                this.muzzleFlash = 4;
            }
        } else {
            this.turretAngle = rotateTowards(this.turretAngle, this.hullAngle, turretTurnRate * 0.75);
        }
    }

    draw(ctx) {
        const primary = this.team === 'blue' ? '#3b82f6' : '#ef4444';
        const darkAccent = this.team === 'blue' ? '#1d4ed8' : '#991b1b';
        const sprite = getSprite(this.img);

        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.selected) {
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 4, this.size * 0.88, this.size * 0.62, 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        if (this.type === 'aircraft') {
            const altitude = 34 + Math.sin(this.hoverPhase) * 3.5;

            ctx.save();
            ctx.translate(26, 38);
            ctx.rotate(this.hullAngle);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
            ctx.beginPath();
            ctx.ellipse(0, 0, this.size * 0.55, this.size * 0.24, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(-this.size * 0.85, -3, this.size * 0.5, 6);
            ctx.restore();

            ctx.save();
            ctx.translate(0, -altitude);
            ctx.scale(1.16 - this.pitch * 0.2, 1.16);
            ctx.rotate(this.hullAngle);

            if (sprite) {
                const airSz = this.size * 1.65;
                ctx.drawImage(sprite, -airSz / 2, -airSz / 2, airSz, airSz);
            } else {
                ctx.fillStyle = darkAccent;
                ctx.fillRect(-this.size * 0.72, -3.5, this.size * 0.55, 7);
                ctx.fillRect(-this.size * 0.72, -11, 5, 22);
                ctx.fillStyle = primary;
                ctx.fillRect(-6, -this.size * 0.42, 11, this.size * 0.84);

                ctx.fillStyle = darkAccent;
                ctx.beginPath();
                ctx.ellipse(2, 0, this.size * 0.42, this.size * 0.22, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#38bdf8';
                ctx.beginPath();
                ctx.ellipse(this.size * 0.2, 0, this.size * 0.16, this.size * 0.14, 0, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.rotate(this.rotorAngle);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 0.78, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-this.size * 0.78, 0);
            ctx.lineTo(this.size * 0.78, 0);
            ctx.moveTo(0, -this.size * 0.78);
            ctx.lineTo(0, this.size * 0.78);
            ctx.stroke();
            ctx.restore();
        } else if (this.type === 'vehicle') {
            const len = this.size * 1.24;
            const wid = this.size * 0.86;
            const isBlue = this.team === 'blue';
            const teamTrim = isBlue ? '#2563eb' : '#dc2626';
            const teamBright = isBlue ? '#3b82f6' : '#ef4444';

            ctx.save();
            ctx.rotate(this.hullAngle);

            ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
            ctx.beginPath();
            ctx.roundRect(-len * 0.5 + 4, -wid * 0.5 + 5, len, wid, 8);
            ctx.fill();

            const trackH = wid * 0.22;
            ctx.fillStyle = '#18181b';
            ctx.fillRect(-len * 0.5, -wid * 0.5, len, trackH);
            ctx.fillRect(-len * 0.5, wid * 0.5 - trackH, len, trackH);

            ctx.fillStyle = '#52525b';
            const linkStep = 6;
            const linkShift = ((this.trackPhase % linkStep) + linkStep) % linkStep;
            for (let tx = -len * 0.48 + linkShift; tx < len * 0.46; tx += linkStep) {
                ctx.fillRect(tx, -wid * 0.48, 3, trackH - 2);
                ctx.fillRect(tx, wid * 0.5 - trackH + 1, 3, trackH - 2);
            }

            const hullW = len * 0.9;
            const hullH = wid * 0.62;
            ctx.fillStyle = '#4b5563';
            ctx.strokeStyle = '#111827';
            ctx.lineWidth = 2;
            ctx.fillRect(-hullW * 0.5, -hullH * 0.5, hullW, hullH);
            ctx.strokeRect(-hullW * 0.5, -hullH * 0.5, hullW, hullH);

            ctx.fillStyle = teamTrim;
            ctx.fillRect(-hullW * 0.36, -hullH * 0.5, hullW * 0.78, 4.5);
            ctx.fillRect(-hullW * 0.36, hullH * 0.5 - 4.5, hullW * 0.78, 4.5);
            ctx.fillRect(-hullW * 0.47, -hullH * 0.34, 3.5, hullH * 0.68);

            ctx.fillStyle = '#1f2937';
            ctx.fillRect(-hullW * 0.42, -hullH * 0.32, hullW * 0.2, hullH * 0.24);
            ctx.fillRect(-hullW * 0.42, hullH * 0.08, hullW * 0.2, hullH * 0.24);
            ctx.strokeStyle = '#6b7280';
            ctx.lineWidth = 1;
            for (let gy = -hullH * 0.28; gy <= -hullH * 0.12; gy += 3.5) {
                ctx.beginPath();
                ctx.moveTo(-hullW * 0.41, gy);
                ctx.lineTo(-hullW * 0.23, gy);
                ctx.moveTo(-hullW * 0.41, -gy);
                ctx.lineTo(-hullW * 0.23, -gy);
                ctx.stroke();
            }

            ctx.fillStyle = '#6b7280';
            ctx.fillRect(hullW * 0.24, -hullH * 0.34, hullW * 0.16, hullH * 0.26);
            ctx.fillRect(hullW * 0.24, hullH * 0.08, hullW * 0.16, hullH * 0.26);

            if (this.id === 'harvester' && this.cargo > 0) {
                const fillRatio = this.cargo / this.maxCargo;
                ctx.fillStyle = '#f59e0b';
                ctx.fillRect(-hullW * 0.34, -hullH * 0.26, hullW * 0.48 * fillRatio, hullH * 0.52);
            }
            ctx.restore();
            if (!this.isHarvester && this.faction === 'modern') {
                ctx.save();
                ctx.rotate(this.turretAngle);

                const rShift = -this.recoil;
                const barrelLen = len * 0.58;
                const barrelW = this.id === 'buggy' ? 3.5 : (this.id === 'mlrs' ? 12 : 5.5);

                ctx.fillStyle = '#1f2937';
                ctx.fillRect(len * 0.1 + rShift, -barrelW / 2, barrelLen, barrelW);
                ctx.fillStyle = '#6b7280';
                ctx.fillRect(len * 0.1 + rShift, -barrelW / 2 + 1, barrelLen * 0.85, Math.max(1.5, barrelW * 0.35));

                if (this.id === 'tank') {
                    ctx.fillStyle = '#4b5563';
                    ctx.fillRect(len * 0.34 + rShift, -barrelW * 0.72, len * 0.12, barrelW * 1.44);
                    ctx.fillStyle = '#374151';
                    ctx.strokeStyle = '#111827';
                    ctx.lineWidth = 1.2;
                    ctx.fillRect(len * 0.64 + rShift, -barrelW * 0.85, 8, barrelW * 1.7);
                    ctx.strokeRect(len * 0.64 + rShift, -barrelW * 0.85, 8, barrelW * 1.7);
                }

                if (this.muzzleFlash > 0) {
                    ctx.fillStyle = '#fde047';
                    ctx.beginPath();
                    ctx.arc(len * 0.74 + rShift, 0, 7, 0, Math.PI * 2);
                    ctx.fill();
                }

                const tR = wid * 0.31;
                ctx.fillStyle = '#525866';
                ctx.strokeStyle = '#111827';
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(tR * 1.05, -tR * 0.42);
                ctx.lineTo(tR * 1.05, tR * 0.42);
                ctx.lineTo(tR * 0.35, tR * 0.92);
                ctx.lineTo(-tR * 0.95, tR * 0.78);
                ctx.lineTo(-tR * 1.12, 0);
                ctx.lineTo(-tR * 0.95, -tR * 0.78);
                ctx.lineTo(tR * 0.35, -tR * 0.92);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                ctx.strokeStyle = teamBright;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(tR * 0.25, -tR * 0.38);
                ctx.lineTo(tR * 0.72, -tR * 0.18);
                ctx.moveTo(tR * 0.25, tR * 0.38);
                ctx.lineTo(tR * 0.72, tR * 0.18);
                ctx.stroke();

                ctx.fillStyle = '#6b7280';
                ctx.strokeStyle = '#1f2937';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.arc(-tR * 0.25, -tR * 0.34, tR * 0.26, 0, Math.PI * 2);
                ctx.arc(-tR * 0.25, tR * 0.34, tR * 0.24, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.strokeStyle = '#111827';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(-tR * 0.85, -tR * 0.5);
                ctx.lineTo(-tR * 1.35, -tR * 0.65);
                ctx.moveTo(-tR * 0.85, tR * 0.5);
                ctx.lineTo(-tR * 1.35, tR * 0.65);
                ctx.stroke();

                ctx.restore();
            }
        } else {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.ellipse(0, 5, this.size * 0.52, this.size * 0.34, 0, 0, Math.PI * 2);
            ctx.fill();

            const stride = Math.sin(this.walkCycle) * (this.size * 0.26);
            const footLen = Math.max(6, this.size * 0.26);
            const footWid = Math.max(4, this.size * 0.14);
            const legOffset = this.size * 0.2;

            ctx.save();
            ctx.rotate(this.hullAngle);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(stride - footLen / 2, -legOffset - footWid / 2, footLen, footWid);
            ctx.fillRect(-stride - footLen / 2, legOffset - footWid / 2, footLen, footWid);
            ctx.restore();

            ctx.save();
            ctx.rotate(this.turretAngle);
            if (sprite) {
                const drawSz = this.size * 1.65;
                ctx.drawImage(sprite, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
            } else {
                ctx.fillStyle = darkAccent;
                ctx.beginPath();
                ctx.arc(0, 0, this.size * 0.38, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = primary;
                ctx.beginPath();
                ctx.arc(0, 0, this.size * 0.26, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(2 - this.recoil, -2, this.size * 0.55, 4);
            }
            ctx.restore();
        }

        ctx.restore();

        const barY = this.type === 'aircraft' ? this.size + 36 : this.size + 4;

        if (this.isHarvester && this.cargo > 0) {
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(this.x - 12, this.y - barY - 4, 24 * (this.cargo / this.maxCargo), 3);
        }

        if (this.ceasefire && this.team === 'blue') {
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(this.x, this.y - barY - 4, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        if (this.hp < this.maxHp) {
            ctx.fillStyle = '#000';
            ctx.fillRect(this.x - 14, this.y - barY, 28, 3.5);
            ctx.fillStyle = this.team === 'blue' ? '#22c55e' : '#ef4444';
            ctx.fillRect(this.x - 14, this.y - barY, 28 * (this.hp / this.maxHp), 3.5);
        }
    }
}
class Projectile {
    constructor(x, y, target, damage, team, splash = 0) {
        this.x = x;
        this.y = y;
        this.target = target;
        this.damage = damage;
        this.team = team;
        this.splash = splash;
        this.speed = splash > 0 ? 7.5 : 10;
        this.active = true;
    }

    update(game) {
        if (!this.target || this.target.hp <= 0) {
            this.active = false;
            return;
        }
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 12) {
            if (this.splash > 0) {
                const allTargets = game.units.concat(game.buildings);
                allTargets.forEach(ent => {
                    if (ent.team !== this.team && ent.hp > 0 && Math.hypot(ent.x - this.x, ent.y - this.y) <= this.splash) {
                        ent.hp -= this.damage;
                    }
                });
                game.createExplosion(this.x, this.y, 18);
            } else {
                this.target.hp -= this.damage;
                game.createExplosion(this.x, this.y, 7);
            }
            this.active = false;
        } else {
            this.x += (dx / dist) * this.speed;
            this.y += (dy / dist) * this.speed;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.splash > 0 ? '#f97316' : (this.team === 'blue' ? '#38bdf8' : '#fbbf24');
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.splash > 0 ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
    }
}
