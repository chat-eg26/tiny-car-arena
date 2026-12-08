class DesertCommandGame {
    constructor() {
        this.canvas = document.getElementById('battlefield');
        this.ctx = this.canvas.getContext('2d');
        this.minimap = document.getElementById('minimap');
        this.miniCtx = this.minimap.getContext('2d');

        this.credits = GAME_CONFIG.startingCredits;
        this.crystals = 150;
        this.power = GAME_CONFIG.startingPower;

        this.buildings = [];
        this.units = [];
        this.projectiles = [];
        this.explosions = [];

        this.placingItem = null;
        this.camera = { x: 0, y: 0 };
        this.isDragging = false;
        this.dragStart = { x: 0, y: 0 };

        this.ui = new UIManager(this);
        this.resize();
        this.initWorld();
        this.bindInputs();
        this.loop();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    initWorld() {
        // Player HQ & Initial Tank
        this.buildings.push(new Building(220, 260, { id: 'hq', name: 'Command HQ', hp: 1500, size: 100 }, 'blue'));
        this.units.push(new Unit(340, 320, GAME_CONFIG.catalog.armor[1], 'blue'));

        // Enemy Base & Patrols
        this.buildings.push(new Building(850, 750, { id: 'hq', name: 'Enemy HQ', hp: 1500, size: 100 }, 'red'));
        this.units.push(new Unit(720, 680, GAME_CONFIG.catalog.armor[0], 'red'));
        this.units.push(new Unit(760, 820, GAME_CONFIG.catalog.armor[1], 'red'));

        // Passive Income Loop (Simulating Ore Miner)
        setInterval(() => {
            this.credits += 35;
            this.crystals += 5;
            this.ui.updateStats();
        }, 2000);
    }

    bindInputs() {
        window.addEventListener('resize', () => this.resize());

        this.canvas.addEventListener('pointerdown', (e) => {
            const worldX = e.clientX + this.camera.x;
            const worldY = e.clientY + this.camera.y;

            if (this.placingItem) {
                this.confirmPlacement(worldX, worldY);
                return;
            }

            // Check if tapped on a blue unit
            let clickedUnit = false;
            this.units.forEach(u => {
                if (u.team === 'blue' && Math.hypot(u.x - worldX, u.y - worldY) < 28) {
                    u.selected = !u.selected;
                    clickedUnit = true;
                }
            });

            if (!clickedUnit) {
                const selectedUnits = this.units.filter(u => u.team === 'blue' && u.selected);
                if (selectedUnits.length > 0) {
                    selectedUnits.forEach((u, idx) => {
                        u.targetX = worldX + (idx % 3) * 35;
                        u.targetY = worldY + Math.floor(idx / 3) * 35;
                    });
                } else {
                    this.isDragging = true;
                    this.dragStart = { x: e.clientX + this.camera.x, y: e.clientY + this.camera.y };
                }
            }
        });

        this.canvas.addEventListener('pointermove', (e) => {
            if (!this.isDragging) return;
            this.camera.x = Math.max(0, Math.min(GAME_CONFIG.mapWidth - this.canvas.width, this.dragStart.x - e.clientX));
            this.camera.y = Math.max(0, Math.min(GAME_CONFIG.mapHeight - this.canvas.height, this.dragStart.y - e.clientY));
        });

        this.canvas.addEventListener('pointerup', () => {
            this.isDragging = false;
        });
    }

    startPlacement(item) {
        if (this.credits < item.cost) return;
        this.placingItem = item;
    }

    confirmPlacement(x, y) {
        if (!this.placingItem || this.credits < this.placingItem.cost) return;
        this.credits -= this.placingItem.cost;
        this.power += this.placingItem.power || 0;
        this.buildings.push(new Building(x, y, this.placingItem, 'blue'));
        this.placingItem = null;
        this.ui.updateStats();
    }

    trainUnit(item) {
        const factory = this.buildings.find(b => b.team === 'blue' && b.id === 'war_factory');
        if (!factory) {
            alert('Build a War Factory first!');
            return;
        }
        if (this.credits < item.cost) return;

        this.credits -= item.cost;
        const unit = new Unit(factory.x + 60, factory.y + 60, item, 'blue');
        unit.targetX = factory.x + 110;
        unit.targetY = factory.y + 110;
        this.units.push(unit);
        this.ui.updateStats();
    }

    selectAllUnits() {
        this.units.forEach(u => { if (u.team === 'blue') u.selected = true; });
    }

    commandAttackNearest() {
        const enemy = this.units.find(u => u.team === 'red') || this.buildings.find(b => b.team === 'red');
        if (!enemy) return;
        this.units.forEach(u => {
            if (u.team === 'blue' && u.selected) {
                u.targetX = enemy.x - 80;
                u.targetY = enemy.y - 80;
            }
        });
    }

    commandHold() {
        this.units.forEach(u => {
            if (u.team === 'blue' && u.selected) {
                u.targetX = u.x;
                u.targetY = u.y;
            }
        });
    }

    repairBase() {
        if (this.credits < 100) return;
        this.credits -= 100;
        this.buildings.forEach(b => { if (b.team === 'blue') b.hp = b.maxHp; });
        this.ui.updateStats();
    }

    findNearestEnemy(x, y, range, myTeam) {
        let nearest = null;
        let minDist = range;
        [...this.units, ...this.buildings].forEach(entity => {
            if (entity.team !== myTeam && entity.hp > 0) {
                const d = Math.hypot(entity.x - x, entity.y - y);
                if (d  b.update(this));
        this.units.forEach(u => u.update(this));
        this.projectiles.forEach(p => p.update(this));

        this.buildings = this.buildings.filter(b => b.hp > 0);
        this.units = this.units.filter(u => u.hp > 0);
        this.projectiles = this.projectiles.filter(p => p.active);

        this.explosions.forEach(ex => {
            ex.radius += 1.8;
            ex.alpha -= 0.05;
        });
        this.explosions = this.explosions.filter(ex => ex.alpha > 0);
    }

    drawTerrain() {
        this.ctx.fillStyle = '#c8a165';
        this.ctx.fillRect(0, 0, GAME_CONFIG.mapWidth, GAME_CONFIG.mapHeight);

        // Tactical Grid Lines
        this.ctx.strokeStyle = 'rgba(130, 95, 50, 0.22)';
        this.ctx.lineWidth = 1;
        for (let x = 0; x < GAME_CONFIG.mapWidth; x += 80) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, GAME_CONFIG.mapHeight);
            this.ctx.stroke();
        }
        for (let y = 0; y < GAME_CONFIG.mapHeight; y += 80) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(GAME_CONFIG.mapWidth, y);
            this.ctx.stroke();
        }

        // Crystal Resource Patch
        this.ctx.fillStyle = '#06b6d4';
        this.ctx.beginPath();
        this.ctx.arc(460, 480, 28, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawMinimap() {
        const scale = 110 / GAME_CONFIG.mapWidth;
        this.miniCtx.fillStyle = '#1e293b';
        this.miniCtx.fillRect(0, 0, 110, 110);

        [...this.buildings, ...this.units].forEach(e => {
            this.miniCtx.fillStyle = e.team === 'blue' ? '#38bdf8' : '#ef4444';
            this.miniCtx.fillRect(e.x * scale - 2, e.y * scale - 2, 4, 4);
        });
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();
        this.ctx.translate(-this.camera.x, -this.camera.y);

        this.drawTerrain();
        this.buildings.forEach(b => b.draw(this.ctx));
        this.units.forEach(u => u.draw(this.ctx));
        this.projectiles.forEach(p => p.draw(this.ctx));

        this.explosions.forEach(ex => {
            this.ctx.fillStyle = `rgba(249, 115, 22, ${ex.alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(ex.x, ex.y, ex.radius, 0, Math.PI * 2);
            this.ctx.fill();
        });

        this.ctx.restore();
        this.drawMinimap();
    }

    loop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.loop());
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new DesertCommandGame();
});
