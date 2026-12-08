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

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.fillRect(-this.size / 2 + 6, -this.size / 2 + 8, this.size, this.size);

        // Main Structure Body (Isometric style block)
        ctx.fillStyle = this.team === 'blue' ? '#1e3a8a' : '#7f1d1d';
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);

        // Roof Highlight
        ctx.fillStyle = this.team === 'blue' ? '#3b82f6' : '#ef4444';
        ctx.fillRect(-this.size / 2 + 6, -this.size / 2 + 6, this.size - 12, this.size - 16);

        // Core Detail
        ctx.fillStyle = this.id === 'power_plant' ? '#38bdf8' : '#cbd5e1';
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 0.22, 0, Math.PI * 2);
        ctx.fill();

        // Health Bar
        if (this.hp < this.maxHp) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-this.size / 2, -this.size / 2 - 12, this.size, 6);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(-this.size / 2, -this.size / 2 - 12, this.size * (this.hp / this.maxHp), 6);
        }
        ctx.restore();
    }
}

class Unit {
    constructor(x, y, config, team) {
        this.x = x;
        this.y = y;
        this.id = config.id;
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
            ctx.strokeRect(-20, -20, 40, 40);
        }

        ctx.rotate(this.angle);

        // Tank Hull
        ctx.fillStyle = this.team === 'blue' ? '#2563eb' : '#dc2626';
        ctx.fillRect(-16, -12, 32, 24);

        // Tracks
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-16, -15, 32, 4);
        ctx.fillRect(-16, 11, 32, 4);

        // Turret & Barrel
        ctx.fillStyle = this.team === 'blue' ? '#93c5fd' : '#fca5a5';
        ctx.fillRect(-6, -6, 14, 12);
        ctx.fillStyle = '#334155';
        ctx.fillRect(6, -2, 16, 4);

        ctx.restore();

        // Health Bar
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
