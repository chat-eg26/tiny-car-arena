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
function getTheme2027(team) {
    const isBlue = team === 'blue';
    return {
        accent: isBlue ? '#38bdf8' : '#fb923c',
        accentSoft: isBlue ? 'rgba(56, 189, 248, 0.35)' : 'rgba(251, 146, 60, 0.35)',
        accentGlow: isBlue ? 'rgba(56, 189, 248, 0.85)' : 'rgba(251, 146, 60, 0.85)',
        accentLight: isBlue ? '#7dd3fc' : '#fdba74',
        gold: '#fbbf24',
        goldDark: '#d97706',
        goldGlow: 'rgba(251, 191, 36, 0.55)',
        headlight: '#e0f2fe',
        taillight: isBlue ? '#f97316' : '#fde047',
        padTop: '#1e293b',
        padBottom: '#0f172a',
        rampTop: '#334155',
        rampMid: '#1e293b',
        rampBottom: '#0f172a',
        rampBorder: '#475569',
        archStops: ['#475569', '#cbd5e1', '#64748b', '#1e293b', '#0f172a'],
        rib: '#334155',
        skylightFill: isBlue ? 'rgba(14, 165, 233, 0.28)' : 'rgba(249, 115, 22, 0.28)',
        trackBg: '#0f172a',
        trackLink: '#334155',
        hullStops: ['#334155', '#475569', '#1e293b'],
        barrel: '#1e293b',
        turretStops: ['#64748b', '#334155', '#0f172a'],
        outline: '#0f172a',
        outlineDark: '#020617',
        shadow: 'rgba(0, 0, 0, 0.46)'
    };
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

        ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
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

            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(s.x - 2, s.y - 2, s.r * 0.3, 0, Math.PI * 2);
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
        const now = performance.now() * 0.001;
        const pulse = 0.65 + 0.35 * Math.sin(now * 4.2);
        const th = getTheme2027(this.team);

        ctx.save();
        ctx.translate(this.x, this.y);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, half * 0.35, half * 0.95, half * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();

        if (this.id === 'power_plant') {
            ctx.save();
            ctx.scale(this.size / 150, this.size / 150);

            ctx.fillStyle = th.padBottom;
            ctx.strokeStyle = th.accentSoft;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(-58, -68);
            ctx.lineTo(58, -68);
            ctx.lineTo(74, -46);
            ctx.lineTo(74, 46);
            ctx.lineTo(58, 68);
            ctx.lineTo(-58, 68);
            ctx.lineTo(-74, 46);
            ctx.lineTo(-74, -46);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#eab308';
            ctx.fillRect(-48, 56, 96, 7);
            ctx.fillStyle = '#111827';
            for (let sx = -44; sx < 44; sx += 12) ctx.fillRect(sx, 56, 5, 7);

            [[-46, -42], [6, -50]].forEach(([cx, cy], idx) => {
                ctx.fillStyle = '#334155';
                ctx.strokeStyle = th.outlineDark;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(cx, cy, 16, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(cx, cy, 10, 0, Math.PI * 2);
                ctx.fill();

                const drift = (now * 14 + idx * 9) % 18;
                ctx.globalAlpha = Math.max(0, 0.35 - drift * 0.018);
                ctx.fillStyle = '#cbd5e1';
                ctx.beginPath();
                ctx.arc(cx - drift * 0.3, cy - drift, 7 + drift * 0.35, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            });

            [[-22, 6, 25], [30, -14, 28]].forEach(([rx, ry, rr]) => {
                const shell = ctx.createRadialGradient(rx - 6, ry - 6, 3, rx, ry, rr);
                shell.addColorStop(0, '#94a3b8');
                shell.addColorStop(0.65, '#334155');
                shell.addColorStop(1, '#0f172a');
                ctx.fillStyle = shell;
                ctx.strokeStyle = th.outlineDark;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.arc(rx, ry, rr, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.globalAlpha = pulse;
                const core = ctx.createRadialGradient(rx, ry, 2, rx, ry, rr * 0.58);
                core.addColorStop(0, '#e0f2fe');
                core.addColorStop(0.55, th.accent);
                core.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = core;
                ctx.beginPath();
                ctx.arc(rx, ry, rr * 0.58, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;

                ctx.strokeStyle = th.accentLight;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(rx, ry, rr * 0.62, 0, Math.PI * 2);
                ctx.stroke();
            });

            [16, 36, 54].forEach((tx) => {
                ctx.fillStyle = '#1e293b';
                ctx.strokeStyle = th.outlineDark;
                ctx.lineWidth = 1.4;
                ctx.fillRect(tx - 6, 22, 12, 24);
                ctx.strokeRect(tx - 6, 22, 12, 24);
                ctx.globalAlpha = pulse;
                ctx.fillStyle = th.accent;
                ctx.fillRect(tx - 3, 26, 6, 16);
                ctx.globalAlpha = 1;
            });

            ctx.restore();
        } else if (this.id === 'war_factory') {
            ctx.save();
            ctx.rotate(Math.atan2(0.56, 1));
            ctx.scale(this.size / 235, this.size / 235);

            ctx.fillStyle = th.shadow;
            ctx.beginPath();
            ctx.roundRect(-146, -68, 290, 146, 22);
            ctx.fill();

            const padGrad = ctx.createLinearGradient(-135, -62, 130, 62);
            padGrad.addColorStop(0, th.padTop);
            padGrad.addColorStop(1, th.padBottom);
            ctx.fillStyle = padGrad;
            ctx.strokeStyle = th.accentSoft;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(-138, -62, 232, 124, 16);
            ctx.fill();
            ctx.stroke();

            const rampGrad = ctx.createLinearGradient(58, -42, 168, 42);
            rampGrad.addColorStop(0, th.rampTop);
            rampGrad.addColorStop(0.5, th.rampMid);
            rampGrad.addColorStop(1, th.rampBottom);
            ctx.fillStyle = rampGrad;
            ctx.strokeStyle = th.rampBorder;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(58, -44);
            ctx.lineTo(166, -34);
            ctx.lineTo(166, 34);
            ctx.lineTo(58, 44);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            for (let i = 0; i < 4; i++) {
                const cx = 82 + i * 21;
                ctx.globalAlpha = pulse;
                ctx.strokeStyle = th.accent;
                ctx.lineWidth = 3.5;
                ctx.beginPath();
                ctx.moveTo(cx - 6, -13);
                ctx.lineTo(cx + 5, 0);
                ctx.lineTo(cx - 6, 13);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;

            const archGrad = ctx.createLinearGradient(-115, -56, 66, 56);
            archGrad.addColorStop(0, th.archStops[0]);
            archGrad.addColorStop(0.32, th.archStops[1]);
            archGrad.addColorStop(0.55, th.archStops[2]);
            archGrad.addColorStop(0.85, th.archStops[3]);
            archGrad.addColorStop(1, th.archStops[4]);
            ctx.fillStyle = archGrad;
            ctx.strokeStyle = th.outline;
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.roundRect(-118, -56, 188, 112, 34);
            ctx.fill();
            ctx.stroke();

            for (let rx = -92; rx <= 44; rx += 22) {
                ctx.fillStyle = th.rib;
                ctx.fillRect(rx - 4, -55, 8, 110);
                ctx.fillStyle = th.accent;
                ctx.fillRect(rx - 1.5, -50, 3, 100);
            }

            ctx.fillStyle = th.skylightFill;
            ctx.strokeStyle = th.accentLight;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-84, -18, 114, 36, 10);
            ctx.fill();
            ctx.stroke();

            [-104, -74].forEach((fx) => {
                ctx.save();
                ctx.translate(fx, -36);
                ctx.fillStyle = th.outline;
                ctx.beginPath();
                ctx.arc(0, 0, 11, 0, Math.PI * 2);
                ctx.fill();
                ctx.rotate(now * 4.2);
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 2.5;
                for (let b = 0; b < 3; b++) {
                    ctx.rotate((Math.PI * 2) / 3);
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(8, 0);
                    ctx.stroke();
                }
                ctx.restore();
            });

            ctx.fillStyle = th.outlineDark;
            ctx.fillRect(54, -36, 16, 72);
            ctx.fillStyle = th.rib;
            ctx.strokeStyle = th.accent;
            ctx.lineWidth = 1.8;
            ctx.fillRect(58, -36, 12, 18);
            ctx.strokeRect(58, -36, 12, 18);
            ctx.fillRect(58, 18, 12, 18);
            ctx.strokeRect(58, 18, 12, 18);

            ctx.restore();
        } else if (this.id === 'refinery') {
            ctx.save();
            ctx.scale(this.size / 155, this.size / 155);

            ctx.fillStyle = th.padBottom;
            ctx.strokeStyle = th.accentSoft;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(-68, -56, 136, 112, 14);
            ctx.fill();
            ctx.stroke();

            // بوابة تفريغ الذهب ومنحدر التحذير
            ctx.fillStyle = '#334155';
            ctx.strokeStyle = th.outlineDark;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-58, -36, 68, 74, 9);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#020617';
            ctx.fillRect(-44, 14, 42, 26);
            ctx.fillStyle = '#eab308';
            ctx.fillRect(-46, 40, 46, 10);
            ctx.fillStyle = '#111827';
            for (let sx = -42; sx < -2; sx += 10) ctx.fillRect(sx, 40, 4, 10);

            // خزان الصهر الذهبي المضيء
            const tankGrad = ctx.createLinearGradient(18, -42, 56, 26);
            tankGrad.addColorStop(0, '#fef08a');
            tankGrad.addColorStop(0.5, th.gold);
            tankGrad.addColorStop(1, th.goldDark);
            ctx.fillStyle = tankGrad;
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(22, -40, 32, 64, 10);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(22, -18);
            ctx.lineTo(54, -18);
            ctx.moveTo(22, 4);
            ctx.lineTo(54, 4);
            ctx.stroke();

            ctx.fillStyle = th.accent;
            ctx.fillRect(-52, -26, 20, 4);
            ctx.fillRect(-16, -26, 18, 4);

            ctx.restore();
        } else if (this.id === 'airfield') {
            ctx.save();
            ctx.scale(this.size / 165, this.size / 165);

            // مهبط سداسي H مضيء
            ctx.save();
            ctx.translate(-34, 14);
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = th.accent;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = (Math.PI / 3) * i;
                const px = Math.cos(a) * 38;
                const py = Math.sin(a) * 34;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#e2e8f0';
            ctx.font = '900 28px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('H', 0, 1);
            ctx.restore();

            // هنجر صيانة المروحيات مع رافعة صفراء
            ctx.fillStyle = '#334155';
            ctx.strokeStyle = th.outlineDark;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(6, -54, 70, 96, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(14, -12, 54, 46);
            ctx.strokeStyle = '#eab308';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(14, 0);
            ctx.lineTo(68, 0);
            ctx.stroke();

            ctx.fillStyle = th.accent;
            ctx.fillRect(16, -46, 50, 4);
            ctx.restore();
        } else if (this.id === 'barracks') {
            ctx.save();
            ctx.scale(this.size / 155, this.size / 155);

            ctx.fillStyle = th.padBottom;
            ctx.strokeStyle = th.accentSoft;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(-68, -54, 136, 108, 12);
            ctx.fill();
            ctx.stroke();

            // برج مراقبة واتصالات جانبي
            ctx.fillStyle = '#475569';
            ctx.strokeStyle = th.outlineDark;
            ctx.lineWidth = 2;
            ctx.fillRect(-56, -44, 24, 52);
            ctx.strokeRect(-56, -44, 24, 52);
            ctx.fillStyle = th.accentLight;
            ctx.fillRect(-52, -38, 16, 8);

            // مبنى الثكنة المدرع وبوابة خروج الجنود
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.roundRect(-24, -44, 84, 84, 11);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-8, 16, 52, 22);
            ctx.fillStyle = '#eab308';
            ctx.fillRect(-10, 38, 56, 8);
            ctx.fillStyle = '#111827';
            for (let sx = -6; sx < 44; sx += 10) ctx.fillRect(sx, 38, 4, 8);

            ctx.fillStyle = th.accent;
            ctx.fillRect(-14, -34, 64, 4);
            ctx.restore();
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
        const th = getTheme2027(this.team);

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
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.ellipse(0, 0, this.size * 0.58, this.size * 0.25, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(-this.size * 0.88, -3, this.size * 0.52, 6);
            ctx.restore();

            ctx.save();
            ctx.translate(0, -altitude);
            ctx.scale(1.16 - this.pitch * 0.2, 1.16);
            ctx.rotate(this.hullAngle);

            if (sprite) {
                const airSz = this.size * 1.65;
                ctx.drawImage(sprite, -airSz / 2, -airSz / 2, airSz, airSz);
            } else {
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(-this.size * 0.78, -3, this.size * 0.58, 6);
                ctx.fillRect(-this.size * 0.78, -11, 5, 22);
                ctx.fillStyle = '#334155';
                ctx.fillRect(-5, -this.size * 0.44, 10, this.size * 0.88);
                ctx.fillStyle = th.accent;
                ctx.fillRect(-3, -this.size * 0.4, 3, this.size * 0.8);

                ctx.fillStyle = '#475569';
                ctx.beginPath();
                ctx.ellipse(3, 0, this.size * 0.45, this.size * 0.22, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = th.accentLight;
                ctx.beginPath();
                ctx.ellipse(this.size * 0.22, 0, this.size * 0.16, this.size * 0.13, 0, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.rotate(this.rotorAngle);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 0.82, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-this.size * 0.82, 0);
            ctx.lineTo(this.size * 0.82, 0);
            ctx.moveTo(0, -this.size * 0.82);
            ctx.lineTo(0, this.size * 0.82);
            ctx.stroke();
            ctx.restore();
        } else if (this.type === 'vehicle' && this.id === 'tank') {
            ctx.save();
            ctx.scale((this.size * 1.24) / 70, (this.size * 1.24) / 70);

            ctx.save();
            ctx.translate(6, 9);
            ctx.rotate(this.hullAngle);
            ctx.fillStyle = th.shadow;
            ctx.beginPath();
            ctx.roundRect(-36, -27, 72, 54, 9);
            ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.rotate(this.hullAngle);
            [-21, 21].forEach((ty) => {
                ctx.fillStyle = th.trackBg;
                ctx.beginPath();
                ctx.roundRect(-35, ty - 7, 70, 14, 4);
                ctx.fill();

                ctx.save();
                ctx.beginPath();
                ctx.rect(-33, ty - 6, 66, 12);
                ctx.clip();
                const shift = ((this.trackPhase % 10) + 10) % 10;
                ctx.fillStyle = th.trackLink;
                for (let tx = -40 + shift; tx < 42; tx += 10) {
                    ctx.fillRect(tx, ty - 6, 4.5, 12);
                }
                ctx.restore();
            });

            const hullGrad = ctx.createLinearGradient(-32, -18, 32, 18);
            hullGrad.addColorStop(0, th.hullStops[0]);
            hullGrad.addColorStop(0.55, th.hullStops[1]);
            hullGrad.addColorStop(1, th.hullStops[2]);
            ctx.fillStyle = hullGrad;
            ctx.strokeStyle = th.outline;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-32, -16);
            ctx.lineTo(24, -16);
            ctx.lineTo(35, -9);
            ctx.lineTo(35, 9);
            ctx.lineTo(24, 16);
            ctx.lineTo(-32, 16);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = th.accent;
            ctx.fillRect(-18, -19.5, 38, 3);
            ctx.fillRect(-18, 16.5, 38, 3);
            ctx.fillStyle = th.headlight;
            ctx.fillRect(31, -11, 3, 4);
            ctx.fillRect(31, 7, 3, 4);
            ctx.fillStyle = th.taillight;
            ctx.fillRect(-32.5, -11, 2.2, 4);
            ctx.fillRect(-32.5, 7, 2.2, 4);
            ctx.restore();

            ctx.save();
            ctx.rotate(this.turretAngle);
            ctx.fillStyle = th.barrel;
            ctx.strokeStyle = th.outlineDark;
            ctx.lineWidth = 1.6;
            ctx.fillRect(10 - this.recoil, -4.2, 42, 8.4);
            ctx.strokeRect(10 - this.recoil, -4.2, 42, 8.4);
            ctx.fillStyle = th.accent;
            ctx.fillRect(24 - this.recoil, -1.5, 22, 3);

            if (this.muzzleFlash > 0) {
                const fg = ctx.createRadialGradient(56 - this.recoil, 0, 2, 60 - this.recoil, 0, 24);
                fg.addColorStop(0, 'rgba(224, 242, 254, 0.98)');
                fg.addColorStop(0.5, th.accentGlow);
                fg.addColorStop(1, 'rgba(56, 189, 248, 0)');
                ctx.fillStyle = fg;
                ctx.beginPath();
                ctx.arc(59 - this.recoil, 0, 24, 0, Math.PI * 2);
                ctx.fill();
            }

            const turretGrad = ctx.createLinearGradient(-18, -14, 18, 14);
            turretGrad.addColorStop(0, th.turretStops[0]);
            turretGrad.addColorStop(0.55, th.turretStops[1]);
            turretGrad.addColorStop(1, th.turretStops[2]);
            ctx.fillStyle = turretGrad;
            ctx.strokeStyle = th.outlineDark;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-21 - this.recoil * 0.2, -10);
            ctx.lineTo(-10 - this.recoil * 0.2, -14);
            ctx.lineTo(14 - this.recoil * 0.2, -11);
            ctx.lineTo(21 - this.recoil * 0.2, -5);
            ctx.lineTo(21 - this.recoil * 0.2, 5);
            ctx.lineTo(14 - this.recoil * 0.2, 11);
            ctx.lineTo(-10 - this.recoil * 0.2, 14);
            ctx.lineTo(-21 - this.recoil * 0.2, 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = th.accent;
            ctx.fillRect(5 - this.recoil * 0.2, -7.5, 5, 3);
            ctx.restore();
            ctx.restore();
        } else if (this.type === 'vehicle' && this.id === 'harvester') {
            ctx.save();
            ctx.rotate(this.hullAngle);
            ctx.scale((this.size * 1.24) / 70, (this.size * 1.24) / 70);

            ctx.fillStyle = th.shadow;
            ctx.beginPath();
            ctx.roundRect(-30, -21, 66, 48, 8);
            ctx.fill();

            [-19, 19].forEach((ty) => {
                ctx.fillStyle = th.trackBg;
                ctx.fillRect(-30, ty - 6, 54, 12);
                const shift = ((this.trackPhase % 9) + 9) % 9;
                ctx.fillStyle = th.trackLink;
                for (let tx = -28 + shift; tx < 22; tx += 9) ctx.fillRect(tx, ty - 5, 4, 10);
            });

            ctx.fillStyle = '#475569';
            ctx.strokeStyle = th.outlineDark;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-28, -15, 52, 30, 6);
            ctx.fill();
            ctx.stroke();

            // لمسات ذهبية وخزان الحمولة
            ctx.fillStyle = th.gold;
            ctx.fillRect(-18, -14, 10, 28);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-6, -11, 22, 22);
            if (this.cargo > 0) {
                ctx.fillStyle = th.gold;
                ctx.fillRect(-4, -9, 18 * (this.cargo / this.maxCargo), 18);
            }

            // جرافة التعدين الأمامية
            ctx.fillStyle = '#64748b';
            ctx.strokeStyle = th.outlineDark;
            ctx.fillRect(24, -18, 10, 36);
            ctx.strokeRect(24, -18, 10, 36);
            ctx.fillStyle = th.accentLight;
            ctx.fillRect(18, -7, 4, 14);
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
            const linkShift = ((this.trackPhase % 6) + 6) % 6;
            for (let tx = -len * 0.48 + linkShift; tx < len * 0.46; tx += 6) {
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
            ctx.restore();

            if (!this.isHarvester && this.faction === 'modern') {
                ctx.save();
                ctx.rotate(this.turretAngle);
                const rShift = -this.recoil;
                const barrelLen = len * 0.58;
                const barrelW = this.id === 'buggy' ? 3.5 : 12;

                ctx.fillStyle = '#1f2937';
                ctx.fillRect(len * 0.1 + rShift, -barrelW / 2, barrelLen, barrelW);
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
                ctx.roundRect(-tR, -tR * 0.85, tR * 2, tR * 1.7, 6);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = teamBright;
                ctx.fillRect(-tR * 0.5, -tR * 0.45, tR, 3.5);
                ctx.restore();
            }
        } else {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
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
                // درع الكتف وخوذة 2027
                ctx.fillStyle = '#334155';
                ctx.beginPath();
                ctx.ellipse(0, 0, this.size * 0.34, this.size * 0.42, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = this.isEngineer ? '#eab308' : darkAccent;
                ctx.beginPath();
                ctx.arc(0, 0, this.size * 0.27, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = th.accentLight;
                ctx.fillRect(this.size * 0.1, -this.size * 0.14, 3.5, this.size * 0.28);

                if (this.isEngineer) {
                    // جهاز اختراق المباني
                    ctx.fillStyle = '#1e293b';
                    ctx.fillRect(3, -5, this.size * 0.38, 10);
                    ctx.fillStyle = th.accent;
                    ctx.fillRect(5, -3, this.size * 0.28, 6);
                } else if (this.id === 'rocketeer') {
                    // قاذف مضاد للدبابات على الكتف
                    ctx.fillStyle = '#1f2937';
                    ctx.fillRect(-4 - this.recoil, -this.size * 0.34, this.size * 0.92, 6.5);
                    ctx.fillStyle = '#f97316';
                    ctx.fillRect(this.size * 0.44 - this.recoil, -this.size * 0.34, 4, 6.5);
                } else {
                    // بندقية رشاشة حديثة
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(2 - this.recoil, -2, this.size * 0.62, 4);
                }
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
