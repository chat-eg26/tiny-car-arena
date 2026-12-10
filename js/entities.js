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
    }

    update(game) {
        if (this.id === 'turret') {
            if (this.cooldown > 0) this.cooldown--;
            const target = game.findNearestEnemy(this.x, this.y, this.range, this.team);
            if (target) {
                this.turretAngle = Math.atan2(target.y - this.y, target.x - this.x);
                if (this.cooldown <= 0) {
                    game.projectiles.push(new Projectile(this.x, this.y, target, this.damage, this.team, 0));
                    this.cooldown = this.fireRate;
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

        if (sprite) {
            ctx.drawImage(sprite, -half - 6, -half - 8, this.size + 12, this.size + 12);
        } else {
            ctx.fillStyle = '#334155';
            ctx.fillRect(-half, -half, this.size, this.size);
            ctx.strokeStyle = primary;
            ctx.lineWidth = 3;
            ctx.strokeRect(-half, -half, this.size, this.size);

            if (this.id === 'turret') {
                ctx.rotate(this.turretAngle);
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(0, -4, half + 10, 8);
                ctx.fillStyle = primary;
                ctx.beginPath();
                ctx.arc(0, 0, half * 0.6, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = primary;
                ctx.fillRect(-half + 10, -half + 10, this.size - 20, this.size - 20);
            }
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
        const minSpace = this.size * 1.1;
        for (let i = 0; i < game.units.length; i++) {
            const other = game.units[i];
            if (other !== this && other.hp > 0 && (other.type === 'aircraft') === (this.type === 'aircraft')) {
                const dx = this.x - other.x;
                const dy = this.y - other.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 0 && dist < minSpace) {
                    const push = (minSpace - dist) / minSpace;
                    sepX += (dx / dist) * push * 1.3;
                    sepY += (dy / dist) * push * 1.3;
                }
            }
        }

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 4) {
            this.angle = Math.atan2(dy, dx);
            this.x += (dx / dist) * this.speed + sepX;
            this.y += (dy / dist) * this.speed + sepY;
        } else if (Math.hypot(sepX, sepY) > 0.1) {
            this.x += sepX;
            this.y += sepY;
        }

        this.x = Math.max(25, Math.min(GAME_CONFIG.mapWidth - 25, this.x));
        this.y = Math.max(25, Math.min(GAME_CONFIG.mapHeight - 25, this.y));

        if (!this.ceasefire && this.damage > 0) {
            let enemy = null;
            if (this.forcedTarget && Math.hypot(this.forcedTarget.x - this.x, this.forcedTarget.y - this.y) <= this.range) {
                enemy = this.forcedTarget;
            } else {
                enemy = game.findNearestEnemy(this.x, this.y, this.range, this.team);
            }

            if (enemy) {
                this.angle = Math.atan2(enemy.y - this.y, enemy.x - this.x);
                if (this.cooldown <= 0) {
                    let finalDmg = this.damage;
                    if (enemy.type === 'vehicle' && this.vsArmorMult > 1) {
                        finalDmg = Math.round(finalDmg * this.vsArmorMult);
                    }
                    game.projectiles.push(new Projectile(this.x, this.y, enemy, finalDmg, this.team, this.splash));
                    this.cooldown = this.fireRate;
                }
            }
        }
    }
    draw(ctx) {
        const primary = this.team === 'blue' ? '#3b82f6' : '#ef4444';
        const sprite = getSprite(this.img);

        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.selected) {
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 6, this.size * 0.85, this.size * 0.55, 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        const shadowOffset = this.type === 'aircraft' ? 18 : 5;
        ctx.ellipse(0, shadowOffset, this.size * 0.55, this.size * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();

              if (sprite) {
            const movingLeft = Math.cos(this.angle) < -0.1;
            if (movingLeft) {
                ctx.scale(-1, 1);
            }
            const tilt = Math.sin(this.angle) * 0.28;
            ctx.rotate(tilt);

            const drawSz = this.size * 1.75;
            ctx.drawImage(sprite, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
        }

        else {
            ctx.rotate(this.angle);
            if (this.type === 'infantry') {
                ctx.fillStyle = primary;
                ctx.beginPath();
                ctx.arc(0, 0, this.size * 0.45, 0, Math.PI * 2);
                ctx.fill();
            } else {
                const w = this.size;
                const h = this.size * 0.72;
                ctx.fillStyle = primary;
                ctx.fillRect(-w / 2, -h / 2, w, h);
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(0, -2, w * 0.65, 4);
            }
        }

        ctx.restore();

        if (this.isHarvester && this.cargo > 0) {
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(this.x - 12, this.y - this.size - 8, 24 * (this.cargo / this.maxCargo), 3);
        }

        if (this.ceasefire && this.team === 'blue') {
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(this.x, this.y - this.size - 8, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        if (this.hp < this.maxHp) {
            ctx.fillStyle = '#000';
            ctx.fillRect(this.x - 14, this.y - this.size - 4, 28, 3.5);
            ctx.fillStyle = this.team === 'blue' ? '#22c55e' : '#ef4444';
            ctx.fillRect(this.x - 14, this.y - this.size - 4, 28 * (this.hp / this.maxHp), 3.5);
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
