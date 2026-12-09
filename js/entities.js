const HQ_IMAGE = new Image();
HQ_IMAGE.src = 'hq.png';

class Building {
    constructor(x, y, data, team) {
        this.x = x;
        this.y = y;
        this.id = data.id;
        this.name = data.name;
        this.team = team;
        this.hp = data.hp;
        this.maxHp = data.hp;
        this.size = data.size || 64;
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
                    game.projectiles.push(new Projectile(this.x, this.y, target, this.damage, this.team));
                    this.cooldown = this.fireRate;
                }
            }
        }
    }

    draw(ctx) {
        const half = this.size / 2;
        const primary = this.team === 'blue' ? '#2563eb' : '#dc2626';
        const dark = this.team === 'blue' ? '#1e3a8a' : '#7f1d1d';
        const light = this.team === 'blue' ? '#60a5fa' : '#f87171';

        ctx.save();
        ctx.translate(this.x, this.y);

        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(-half + 5, -half + 5, this.size, this.size);

        if (this.id === 'hq') {
            if (HQ_IMAGE.complete && HQ_IMAGE.naturalWidth > 0) {
                ctx.drawImage(HQ_IMAGE, -half - 4, -half - 4, this.size + 8, this.size + 8);
            } else {
                ctx.fillStyle = '#334155';
                ctx.fillRect(-half, -half, this.size, this.size);
                ctx.fillStyle = primary;
                ctx.fillRect(-half + 8, -half + 8, this.size - 16, this.size - 16);
            }

            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(0, -half - 4);
            ctx.lineTo(0, -half - 20);
            ctx.stroke();

            ctx.fillStyle = primary;
            ctx.beginPath();
            ctx.moveTo(0, -half - 20);
            ctx.lineTo(14, -half - 15);
            ctx.lineTo(0, -half - 10);
            ctx.fill();
        } else if (this.id === 'power_plant') {
            ctx.fillStyle = '#334155';
            ctx.fillRect(-half, -half, this.size, this.size);
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.strokeRect(-half, -half, this.size, this.size);

            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(-10, 0, 12, 0, Math.PI * 2);
            ctx.arc(12, 0, 12, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(-10, 0, 7, 0, Math.PI * 2);
            ctx.arc(12, 0, 7, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.id === 'barracks') {
            ctx.fillStyle = '#3f6212';
            ctx.fillRect(-half, -half, this.size, this.size);
            ctx.fillStyle = dark;
            ctx.fillRect(-half + 6, -half + 6, this.size - 12, this.size - 12);
            ctx.strokeStyle = light;
            ctx.lineWidth = 2;
            ctx.strokeRect(-half + 6, -half + 6, this.size - 12, this.size - 12);

            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(10, 0);
            ctx.lineTo(0, 10);
            ctx.lineTo(-10, 0);
            ctx.closePath();
            ctx.fill();
        } else if (this.id === 'war_factory') {
            ctx.fillStyle = '#475569';
            ctx.fillRect(-half, -half, this.size, this.size);
            ctx.fillStyle = primary;
            ctx.fillRect(-half + 6, -half + 6, this.size - 12, 18);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-half + 10, 4, this.size - 20, half - 8);
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 2;
            ctx.strokeRect(-half + 10, 4, this.size - 20, half - 8);
        } else if (this.id === 'turret') {
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.arc(0, 0, half, 0, Math.PI * 2);
            ctx.fill();

            ctx.rotate(this.turretAngle);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, -4, half + 10, 8);
            ctx.fillStyle = primary;
            ctx.beginPath();
            ctx.arc(0, 0, half * 0.65, 0, Math.PI * 2);
            ctx.fill();
        }

        if (this.hp < this.maxHp) {
            ctx.rotate(0);
            const barW = this.size;
            ctx.fillStyle = '#000';
            ctx.fillRect(-barW / 2, -half - 26, barW, 5);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(-barW / 2, -half - 26, barW * (this.hp / this.maxHp), 5);
        }

        ctx.restore();
    }
}
class Unit {
    constructor(x, y, data, team) {
        this.x = x;
        this.y = y;
        this.id = data.id;
        this.name = data.name;
        this.type = data.type;
        this.team = team;
        this.hp = data.hp;
        this.maxHp = data.hp;
        this.speed = data.speed;
        this.range = data.range;
        this.damage = data.damage;
        this.fireRate = data.fireRate;
        this.size = data.size || 20;
        this.cooldown = 0;
        this.selected = false;
        this.ceasefire = false;
        this.forcedTarget = null;
        this.targetX = x;
        this.targetY = y;
        this.angle = 0;
    }

    update(game) {
        if (this.cooldown > 0) this.cooldown--;

        if (this.forcedTarget && this.forcedTarget.hp <= 0) {
            this.forcedTarget = null;
        }

        if (this.forcedTarget) {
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
        const minSpace = this.size * 1.15;
        for (let i = 0; i < game.units.length; i++) {
            const other = game.units[i];
            if (other !== this && other.hp > 0) {
                const dx = this.x - other.x;
                const dy = this.y - other.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 0 && dist < minSpace) {
                    const push = (minSpace - dist) / minSpace;
                    sepX += (dx / dist) * push * 1.4;
                    sepY += (dy / dist) * push * 1.4;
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

        this.x = Math.max(20, Math.min(GAME_CONFIG.mapWidth - 20, this.x));
        this.y = Math.max(20, Math.min(GAME_CONFIG.mapHeight - 20, this.y));

        if (!this.ceasefire) {
            let enemy = null;
            if (this.forcedTarget && Math.hypot(this.forcedTarget.x - this.x, this.forcedTarget.y - this.y) <= this.range) {
                enemy = this.forcedTarget;
            } else {
                enemy = game.findNearestEnemy(this.x, this.y, this.range, this.team);
            }

            if (enemy) {
                this.angle = Math.atan2(enemy.y - this.y, enemy.x - this.x);
                if (this.cooldown <= 0) {
                    game.projectiles.push(new Projectile(this.x, this.y, enemy, this.damage, this.team));
                    this.cooldown = this.fireRate;
                }
            }
        }
    }

    draw(ctx) {
        const primary = this.team === 'blue' ? '#3b82f6' : '#ef4444';
        const dark = this.team === 'blue' ? '#1d4ed8' : '#b91c1c';

        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.selected) {
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 0.85, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.rotate(this.angle);

        if (this.type === 'infantry') {
            ctx.fillStyle = primary;
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, -1.5, this.size * 0.7, 3);
        } else {
            const w = this.size;
            const h = this.size * 0.72;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-w / 2, -h / 2 - 2, w, 4);
            ctx.fillRect(-w / 2, h / 2 - 2, w, 4);

            ctx.fillStyle = primary;
            ctx.fillRect(-w / 2 + 2, -h / 2 + 1, w - 4, h - 2);

            ctx.fillStyle = dark;
            ctx.beginPath();
            ctx.arc(0, 0, h * 0.36, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, -2, w * 0.65, 4);
        }

        ctx.restore();

        if (this.ceasefire && this.team === 'blue') {
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(this.x, this.y - this.size * 0.75 - 6, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        if (this.hp < this.maxHp) {
            ctx.fillStyle = '#000';
            ctx.fillRect(this.x - 14, this.y - this.size * 0.75 - 4, 28, 3);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(this.x - 14, this.y - this.size * 0.75 - 4, 28 * (this.hp / this.maxHp), 3);
        }
    }
}

class Projectile {
    constructor(x, y, target, damage, team) {
        this.x = x;
        this.y = y;
        this.target = target;
        this.damage = damage;
        this.team = team;
        this.speed = 9;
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

        if (dist < 10) {
            this.target.hp -= this.damage;
            this.active = false;
            game.createExplosion(this.x, this.y);
        } else {
            this.x += (dx / dist) * this.speed;
            this.y += (dy / dist) * this.speed;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.team === 'blue' ? '#38bdf8' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
    }
}

