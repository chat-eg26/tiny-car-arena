const SPRITES = {
    hq: new Image()
};
SPRITES.hq.src = 'hq.png';

class Building {
    constructor(x, y, config, team) {
        this.x = x;
        this.y = y;
        this.id = config.id;
        this.name = config.name;
        this.size = config.size;
        this.maxHp = config.hp;
        this.hp = config.hp;
        this.team = team;
        this.cooldown = 0;
    }

    update(game) {
        if (this.id === 'turret' && this.cooldown <= 0) {
            const target = game.findNearestEnemy(this.x, this.y, 260, this.team);
            if (target) {
                game.projectiles.push(new Projectile(this.x, this.y, target, 30, this.team));
                this.cooldown = 60;
            }
        }
        if (this.cooldown > 0) this.cooldown--;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        const s = this.size;
        const half = s / 2;
        const teamColor = this.team === 'blue' ? '#2563eb' : '#dc2626';
        const teamLight = this.team === 'blue' ? '#60a5fa' : '#f87171';

        if (this.id === 'hq') {
            if (SPRITES.hq.complete && SPRITES.hq.naturalWidth > 0) {
                const drawSize = s * 1.45;
                ctx.drawImage(SPRITES.hq, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            } else {
                ctx.fillStyle = '#475569';
                ctx.fillRect(-half, -half, s, s);
            }
            this.drawBadge(ctx, 0, half - 8, teamColor, 'dozer');
        } else if (this.id === 'war_factory') {
            ctx.fillStyle = '#334155';
            ctx.fillRect(-half, -half, s, s);
            ctx.strokeStyle = teamColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(-half, -half, s, s);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-half * 0.6, 0, s * 0.6, half);
            this.drawBadge(ctx, 0, -half * 0.35, teamColor, 'tank');
        } else if (this.id === 'barracks') {
            ctx.fillStyle = '#3f6212';
            ctx.fillRect(-half, -half, s, s);
            ctx.strokeStyle = teamColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(-half, -half, s, s);
            ctx.fillStyle = '#1a2e05';
            ctx.fillRect(-half + 6, -half + 6, s - 12, s * 0.45);
            this.drawBadge(ctx, 0, half * 0.35, teamColor, 'soldier');
        } else if (this.id === 'power_plant') {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-half, -half, s, s);
            ctx.strokeStyle = teamColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(-half, -half, s, s);
            ctx.fillStyle = '#0284c7';
            ctx.beginPath();
            ctx.arc(-14, 0, 12, 0, Math.PI * 2);
            ctx.arc(14, 0, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#38bdf8';
            ctx.stroke();
        } else if (this.id === 'turret') {
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.arc(0, 0, half, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = teamColor;
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.fillStyle = teamLight;
            ctx.beginPath();
            ctx.arc(0, 0, half * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }

        const flagBaseY = -half - 2;
        const poleHeight = 24;
        const wave = Math.sin(Date.now() * 0.008 + this.x) * 2.5;

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, flagBaseY);
        ctx.lineTo(0, flagBaseY - poleHeight);
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(0, flagBaseY - poleHeight, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = teamColor;
        ctx.beginPath();
        ctx.moveTo(1, flagBaseY - poleHeight + 1);
        ctx.quadraticCurveTo(9, flagBaseY - poleHeight + 1 + wave, 18, flagBaseY - poleHeight + 4 + wave);
        ctx.lineTo(15, flagBaseY - poleHeight + 8 + wave);
        ctx.lineTo(18, flagBaseY - poleHeight + 12 + wave);
        ctx.quadraticCurveTo(9, flagBaseY - poleHeight + 11 + wave, 1, flagBaseY - poleHeight + 12);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        if (this.hp < this.maxHp) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-half, -half - 34, s, 6);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(-half, -half - 34, s * (this.hp / this.maxHp), 6);
        }
        ctx.restore();
    }

    drawBadge(ctx, bx, by, color, iconType) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(-14, -10, 28, 20, 4);
        } else {
            ctx.rect(-14, -10, 28, 20);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffffff';
        if (iconType === 'dozer') {
            ctx.fillRect(-7, -3, 10, 7);
            ctx.fillRect(-4, -7, 5, 4);
            ctx.beginPath();
            ctx.moveTo(4, -5);
            ctx.lineTo(8, -2);
            ctx.lineTo(8, 5);
            ctx.lineTo(4, 5);
            ctx.fill();
        } else if (iconType === 'tank') {
            ctx.fillRect(-8, -2, 16, 6);
            ctx.fillRect(-4, -6, 8, 4);
            ctx.fillRect(4, -5, 6, 2);
        } else if (iconType === 'soldier') {
            ctx.beginPath();
            ctx.arc(0, -4, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(-3, 0, 6, 7);
        }
        ctx.restore();
    }
}

class Unit {
    constructor(x, y, config, team) {
        this.x = x;
        this.y = y;
        this.id = config.id;
        this.unitType = config.type || 'vehicle';
        this.speed = config.speed;
        this.maxHp = config.hp;
        this.hp = config.hp;
        this.damage = config.damage;
        this.range = config.range;
        this.team = team;
        this.angle = 0;
        this.targetX = x;
        this.targetY = y;
        this.selected = false;
        this.cooldown = 0;
    }

    update(game) {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 5) {
            this.angle = Math.atan2(dy, dx);
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;
        }

        const enemy = game.findNearestEnemy(this.x, this.y, this.range, this.team);
        if (enemy) {
            this.angle = Math.atan2(enemy.y - this.y, enemy.x - this.x);
            if (this.cooldown <= 0) {
                game.projectiles.push(new Projectile(this.x, this.y, enemy, this.damage, this.team));
                this.cooldown = 45;
            }
        }
        if (this.cooldown > 0) this.cooldown--;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.selected) {
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2;
            const boxR = this.unitType === 'infantry' ? 12 : 20;
            ctx.strokeRect(-boxR, -boxR, boxR * 2, boxR * 2);
        }

        ctx.rotate(this.angle);
        const mainColor = this.team === 'blue' ? '#2563eb' : '#dc2626';
        const lightColor = this.team === 'blue' ? '#93c5fd' : '#fca5a5';

        if (this.unitType === 'infantry') {
            ctx.fillStyle = mainColor;
            ctx.beginPath();
            ctx.arc(0, 0, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(1, 0, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(3, 2, 8, 2);
        } else if (this.unitType === 'air') {
            ctx.fillStyle = mainColor;
            ctx.beginPath();
            ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(-24, -2, 12, 4);
            ctx.strokeStyle = 'rgba(255,255,255,0.7)';
            ctx.lineWidth = 2;
            const rotorAngle = (Date.now() * 0.03) % (Math.PI * 2);
            ctx.beginPath();
            ctx.moveTo(Math.cos(rotorAngle) * 20, Math.sin(rotorAngle) * 20);
            ctx.lineTo(-Math.cos(rotorAngle) * 20, -Math.sin(rotorAngle) * 20);
            ctx.stroke();
        } else {
            ctx.fillStyle = mainColor;
            ctx.fillRect(-16, -12, 32, 24);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-16, -15, 32, 4);
            ctx.fillRect(-16, 11, 32, 4);
            ctx.fillStyle = lightColor;
            ctx.fillRect(-6, -6, 14, 12);
            ctx.fillStyle = '#334155';
            ctx.fillRect(6, -2, 16, 4);
        }

        ctx.restore();

        if (this.hp < this.maxHp) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(this.x - 15, this.y - 24, 30, 4);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(this.x - 15, this.y - 24, 30 * (this.hp / this.maxHp), 4);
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

        if (dist < 12) {
            this.target.hp -= this.damage;
            game.createExplosion(this.x, this.y);
            this.active = false;
        } else {
            const angle = Math.atan2(dy, dx);
            this.x += Math.cos(angle) * this.speed;
            this.y += Math.sin(angle) * this.speed;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

