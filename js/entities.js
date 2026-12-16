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

        if (sprite) {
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
class FieldActor {
    constructor(px, py, spec, side, clan) {
        this.px = px; this.py = py; this.spec = spec; this.side = side; this.clan = clan;
        this.stride = 0; this.aimRad = 0; this.bodyRad = 0; this.haul = 0;
    }
}
function tickHarvester(unit, world) {
    const depot = world.buildings.find(b => b.team === unit.side && b.id === 'refinery' && b.hp > 0);
    if (!depot) return;
    if (unit.haul >= 250) { world.credits += unit.haul; unit.haul = 0; }
}
function tickMotion(unit, goalX, goalY, pace) {
    const span = Math.hypot(goalX - unit.px, goalY - unit.py);
    if (span <= 4) return;
    unit.bodyRad = Math.atan2(goalY - unit.py, goalX - unit.px);
    unit.stride += pace * 0.24;
}
function renderActor(pen, unit, art, radius) {
    const shift = Math.sin(unit.stride) * (radius * 0.28);
    pen.save(); pen.translate(unit.px, unit.py); pen.rotate(unit.bodyRad);
    pen.fillRect(shift - 3, -radius * 0.22, 6, 4); pen.fillRect(-shift - 3, radius * 0.18, 6, 4);
    pen.rotate(unit.aimRad - unit.bodyRad);
    if (art) pen.drawImage(art, -radius * 0.85, -radius * 0.85, radius * 1.7, radius * 1.7);
    pen.restore();
}
