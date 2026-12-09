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
        this.camera = { x: 0, y: 0, zoom: 1.0 };

        this.pointers = new Map();
        this.initialPinchDist = null;
        this.initialZoom = 1.0;

        this.isPanning = false;
        this.panStart = { x: 0, y: 0 };

        this.boxSelectMode = false;
        this.isBoxDragging = false;
        this.boxStart = { x: 0, y: 0 };
        this.boxEnd = { x: 0, y: 0 };

        this.lastTapTime = 0;
        this.lastTapPos = { x: 0, y: 0 };
        this.moveTimer = null;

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
        this.buildings.push(new Building(180, 260, { id: 'hq', name: 'Command HQ', hp: 1500, size: 90 }, 'blue'));
        this.units.push(new Unit(260, 340, GAME_CONFIG.catalog.armor[2], 'blue'));
        this.units.push(new Unit(220, 360, GAME_CONFIG.catalog.armor[2], 'blue'));

        this.buildings.push(new Building(750, 720, { id: 'hq', name: 'Enemy HQ', hp: 1500, size: 90 }, 'red'));
        this.units.push(new Unit(640, 640, GAME_CONFIG.catalog.armor[1], 'red'));
        this.units.push(new Unit(680, 780, GAME_CONFIG.catalog.armor[2], 'red'));

        setInterval(() => {
            this.credits += 35;
            this.crystals += 5;
            this.ui.updateStats();
        }, 2000);
    }

    screenToWorld(clientX, clientY) {
        return {
            x: clientX / this.camera.zoom + this.camera.x,
            y: clientY / this.camera.zoom + this.camera.y
        };
    }

    clampCamera() {
        const viewW = this.canvas.width / this.camera.zoom;
        const viewH = this.canvas.height / this.camera.zoom;
        this.camera.x = Math.max(0, Math.min(Math.max(0, GAME_CONFIG.mapWidth - viewW), this.camera.x));
        this.camera.y = Math.max(0, Math.min(Math.max(0, GAME_CONFIG.mapHeight - viewH), this.camera.y));
    }

    setZoom(newZoom, centerX, centerY) {
        const clamped = Math.max(0.5, Math.min(2.2, newZoom));
        const worldBefore = this.screenToWorld(centerX, centerY);
        this.camera.zoom = clamped;
        this.camera.x = worldBefore.x - centerX / this.camera.zoom;
        this.camera.y = worldBefore.y - centerY / this.camera.zoom;
        this.clampCamera();
    }

    toggleBoxSelectMode(forceState) {
        this.boxSelectMode = typeof forceState === 'boolean' ? forceState : !this.boxSelectMode;
        const btn = document.getElementById('btn-box-select');
        if (btn) {
            btn.classList.toggle('active-mode', this.boxSelectMode);
        }
    }

        bindInputs() {
        window.addEventListener('resize', () => this.resize());
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const factor = e.deltaY < 0 ? 1.12 : 0.88;
            this.setZoom(this.camera.zoom * factor, e.clientX, e.clientY);
        }, { passive: false });

        this.canvas.addEventListener('pointerdown', (e) => {
            if (e.cancelable) e.preventDefault();
            this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (this.pointers.size === 2) {
                this.isPanning = false;
                this.isBoxDragging = false;
                clearTimeout(this.moveTimer);
                const pts = Array.from(this.pointers.values());
                this.initialPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                this.initialZoom = this.camera.zoom;
                return;
            }

            const world = this.screenToWorld(e.clientX, e.clientY);

            if (this.placingItem) {
                this.confirmPlacement(world.x, world.y);
                return;
            }

            // البحث عن أقرب وحدة زرقاء ضمن نطاق يتكيف مع الزوم وحجم الإصبع
            const hitRadius = Math.max(32, 40 / this.camera.zoom);
            let hitUnit = null;
            let minHitDist = hitRadius;

            for (let i = 0; i < this.units.length; i++) {
                const u = this.units[i];
                if (u.team === 'blue') {
                    const d = Math.hypot(u.x - world.x, u.y - world.y);
                    if (d < minHitDist) {
                        minHitDist = d;
                        hitUnit = u;
                    }
                }
            }

            const now = Date.now();
            const isDoubleTap = (now - this.lastTapTime < 240) &&
                (Math.hypot(e.clientX - this.lastTapPos.x, e.clientY - this.lastTapPos.y) < 30);
            this.lastTapTime = now;
            this.lastTapPos = { x: e.clientX, y: e.clientY };

            if (isDoubleTap) {
                clearTimeout(this.moveTimer);
                if (hitUnit) {
                    // تحديد كل الوحدات من نفس النوع الظاهرة في الشاشة
                    const viewLeft = this.camera.x;
                    const viewTop = this.camera.y;
                    const viewRight = this.camera.x + this.canvas.width / this.camera.zoom;
                    const viewBottom = this.camera.y + this.canvas.height / this.camera.zoom;

                    this.units.forEach(u => {
                        if (u.team === 'blue') {
                            const inView = u.x >= viewLeft && u.x <= viewRight && u.y >= viewTop && u.y <= viewBottom;
                            u.selected = (u.id === hitUnit.id && inView);
                        }
                    });
                } else {
                    // إلغاء التحديد فقط عند النقر المزدوج في الفراغ
                    this.units.forEach(u => u.selected = false);
                }
                return;
            }

            if (this.boxSelectMode) {
                this.isBoxDragging = true;
                this.boxStart = { x: world.x, y: world.y };
                this.boxEnd = { x: world.x, y: world.y };
                return;
            }

            if (hitUnit) {
                clearTimeout(this.moveTimer);
                hitUnit.selected = !hitUnit.selected;
            } else {
                const selectedUnits = this.units.filter(u => u.team === 'blue' && u.selected);
                if (selectedUnits.length > 0 && (e.pointerType !== 'mouse' || e.button === 0 || e.button === 2)) {
                    clearTimeout(this.moveTimer);
                    this.moveTimer = setTimeout(() => {
                        selectedUnits.forEach((u, idx) => {
                            if (u.selected) {
                                u.targetX = world.x + (idx % 3) * 35;
                                u.targetY = world.y + Math.floor(idx / 3) * 35;
                            }
                        });
                    }, 250);
                } else {
                    this.isPanning = true;
                    this.panStart = {
                        x: e.clientX / this.camera.zoom + this.camera.x,
                        y: e.clientY / this.camera.zoom + this.camera.y
                    };
                }
            }
        }, { passive: false });

        this.canvas.addEventListener('pointermove', (e) => {
            if (!this.pointers.has(e.pointerId)) return;
            this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (this.pointers.size === 2 && this.initialPinchDist) {
                const pts = Array.from(this.pointers.values());
                const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                const midX = (pts[0].x + pts[1].x) / 2;
                const midY = (pts[0].y + pts[1].y) / 2;
                const scale = dist / this.initialPinchDist;
                this.setZoom(this.initialZoom * scale, midX, midY);
                return;
            }

            if (this.isBoxDragging) {
                const world = this.screenToWorld(e.clientX, e.clientY);
                this.boxEnd = { x: world.x, y: world.y };
                return;
            }

            if (this.isPanning) {
                this.camera.x = this.panStart.x - e.clientX / this.camera.zoom;
                this.camera.y = this.panStart.y - e.clientY / this.camera.zoom;
                this.clampCamera();
            }
        });

        const endPointer = (e) => {
            this.pointers.delete(e.pointerId);
            if (this.pointers.size < 2) {
                this.initialPinchDist = null;
            }

            if (this.isBoxDragging) {
                const minX = Math.min(this.boxStart.x, this.boxEnd.x);
                const maxX = Math.max(this.boxStart.x, this.boxEnd.x);
                const minY = Math.min(this.boxStart.y, this.boxEnd.y);
                const maxY = Math.max(this.boxStart.y, this.boxEnd.y);

                if (maxX - minX > 10 || maxY - minY > 10) {
                    this.units.forEach(u => {
                        if (u.team === 'blue') {
                            u.selected = (u.x >= minX && u.x <= maxX && u.y >= minY && u.y <= maxY);
                        }
                    });
                }
                this.isBoxDragging = false;
                if (this.boxSelectMode) this.toggleBoxSelectMode(false);
            }

            this.isPanning = false;
        };

        this.canvas.addEventListener('pointerup', endPointer);
        this.canvas.addEventListener('pointercancel', endPointer);
    }


             this.canvas.addEventListener('pointermove', (e) => {
            if (!this.pointers.has(e.pointerId)) return;
            this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (this.pointers.size === 2 && this.initialPinchDist) {
                const pts = Array.from(this.pointers.values());
                const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                const midX = (pts[0].x + pts[1].x) / 2;
                const midY = (pts[0].y + pts[1].y) / 2;
                const scale = dist / this.initialPinchDist;
                this.setZoom(this.initialZoom * scale, midX, midY);
                return;
            }

            if (this.isBoxDragging) {
                const world = this.screenToWorld(e.clientX, e.clientY);
                this.boxEnd = { x: world.x, y: world.y };
                return;
            }

            if (this.isPanning) {
                this.camera.x = this.panStart.x - e.clientX / this.camera.zoom;
                this.camera.y = this.panStart.y - e.clientY / this.camera.zoom;
                this.clampCamera();
            }
        });

        const endPointer = (e) => {
            this.pointers.delete(e.pointerId);
            if (2 > this.pointers.size) {
                this.initialPinchDist = null;
            }

            if (this.isBoxDragging) {
                const minX = Math.min(this.boxStart.x, this.boxEnd.x);
                const maxX = Math.max(this.boxStart.x, this.boxEnd.x);
                const minY = Math.min(this.boxStart.y, this.boxEnd.y);
                const maxY = Math.max(this.boxStart.y, this.boxEnd.y);

                if (maxX - minX > 10 || maxY - minY > 10) {
                    this.units.forEach(u => {
                        if (u.team === 'blue') {
                            u.selected = (u.x >= minX && maxX >= u.x && u.y >= minY && maxY >= u.y);
                        }
                    });
                }
                this.isBoxDragging = false;
                if (this.boxSelectMode) this.toggleBoxSelectMode(false);
            }

            this.isPanning = false;
        };

        this.canvas.addEventListener('pointerup', endPointer);
        this.canvas.addEventListener('pointercancel', endPointer);
    }

    startPlacement(item) {
        if (item.cost > this.credits) return;
        this.placingItem = item;
    }

    confirmPlacement(x, y) {
        if (!this.placingItem || this.placingItem.cost > this.credits) return;
        this.credits -= this.placingItem.cost;
        this.power += this.placingItem.power || 0;
        this.buildings.push(new Building(x, y, this.placingItem, 'blue'));
        this.placingItem = null;
        this.ui.updateStats();
    }

    trainUnit(item) {
        const isInfantry = item.type === 'infantry';
        const reqBuildingId = isInfantry ? 'barracks' : 'war_factory';
        const facility = this.buildings.find(b => b.team === 'blue' && b.id === reqBuildingId);

        if (!facility) {
            const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
            alert(isInfantry ? t.needBarracks : t.needFactory);
            return;
        }
        if (item.cost > this.credits) return;

        this.credits -= item.cost;
        const unit = new Unit(facility.x + 55, facility.y + 55, item, 'blue');
        unit.targetX = facility.x + 95;
        unit.targetY = facility.y + 95;
        this.units.push(unit);
        this.ui.updateStats();
    }

    selectAllUnits() {
        this.units.forEach(u => {
            if (u.team === 'blue') u.selected = true;
        });
    }

    commandAttackNearest() {
        const enemy = this.units.find(u => u.team === 'red') || this.buildings.find(b => b.team === 'red');
        if (!enemy) return;
        this.units.forEach(u => {
            if (u.team === 'blue' && u.selected) {
                u.targetX = enemy.x - 70;
                u.targetY = enemy.y - 70;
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
        if (100 > this.credits) return;
        this.credits -= 100;
        this.buildings.forEach(b => {
            if (b.team === 'blue') b.hp = b.maxHp;
        });
        this.ui.updateStats();
    }

    findNearestEnemy(x, y, range, myTeam) {
        let nearest = null;
        let minDist = range;
        const allEntities = this.units.concat(this.buildings);
        for (let i = 0; allEntities.length > i; i++) {
            const entity = allEntities[i];
            if (entity.team !== myTeam && entity.hp > 0) {
                const d = Math.hypot(entity.x - x, entity.y - y);
                if (minDist > d) {
                    minDist = d;
                    nearest = entity;
                }
            }
        }
        return nearest;
    }

    update() {
        for (let i = 0; this.buildings.length > i; i++) {
            if (this.buildings[i].update) this.buildings[i].update(this);
        }
        for (let i = 0; this.units.length > i; i++) {
            if (this.units[i].update) this.units[i].update(this);
        }
        for (let i = 0; this.projectiles.length > i; i++) {
            if (this.projectiles[i].update) this.projectiles[i].update(this);
        }

        this.buildings = this.buildings.filter(b => b.hp > 0);
        this.units = this.units.filter(u => u.hp > 0);
        this.projectiles = this.projectiles.filter(p => p.active);

        for (let i = 0; this.explosions.length > i; i++) {
            this.explosions[i].radius += 1.8;
            this.explosions[i].alpha -= 0.05;
        }
        this.explosions = this.explosions.filter(ex => ex.alpha > 0);
    }

    drawTerrain() {
        this.ctx.fillStyle = '#c8a165';
        this.ctx.fillRect(0, 0, GAME_CONFIG.mapWidth, GAME_CONFIG.mapHeight);

        this.ctx.strokeStyle = 'rgba(130, 95, 50, 0.22)';
        this.ctx.lineWidth = 1;
        for (let x = 0; GAME_CONFIG.mapWidth > x; x += 80) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, GAME_CONFIG.mapHeight);
            this.ctx.stroke();
        }
        for (let y = 0; GAME_CONFIG.mapHeight > y; y += 80) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(GAME_CONFIG.mapWidth, y);
            this.ctx.stroke();
        }

        this.ctx.fillStyle = '#06b6d4';
        this.ctx.beginPath();
        this.ctx.arc(320, 440, 26, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawMinimap() {
        const scale = 90 / GAME_CONFIG.mapWidth;
        this.miniCtx.fillStyle = '#1e293b';
        this.miniCtx.fillRect(0, 0, 90, 90);

        const all = this.buildings.concat(this.units);
        for (let i = 0; all.length > i; i++) {
            const e = all[i];
            this.miniCtx.fillStyle = e.team === 'blue' ? '#38bdf8' : '#ef4444';
            this.miniCtx.fillRect(e.x * scale - 2, e.y * scale - 2, 4, 4);
        }

        this.miniCtx.strokeStyle = '#ffffff';
        this.miniCtx.lineWidth = 1;
        this.miniCtx.strokeRect(
            this.camera.x * scale,
            this.camera.y * scale,
            (this.canvas.width / this.camera.zoom) * scale,
            (this.canvas.height / this.camera.zoom) * scale
        );
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();
        this.ctx.scale(this.camera.zoom, this.camera.zoom);
        this.ctx.translate(-this.camera.x, -this.camera.y);

        this.drawTerrain();
        for (let i = 0; this.buildings.length > i; i++) this.buildings[i].draw(this.ctx);
        for (let i = 0; this.units.length > i; i++) this.units[i].draw(this.ctx);
        for (let i = 0; this.projectiles.length > i; i++) this.projectiles[i].draw(this.ctx);

        for (let i = 0; this.explosions.length > i; i++) {
            const ex = this.explosions[i];
            this.ctx.fillStyle = 'rgba(249, 115, 22, ' + ex.alpha + ')';
            this.ctx.beginPath();
            this.ctx.arc(ex.x, ex.y, ex.radius, 0, Math.PI * 2);
            this.ctx.fill();
        }

        if (this.isBoxDragging) {
            const rx = Math.min(this.boxStart.x, this.boxEnd.x);
            const ry = Math.min(this.boxStart.y, this.boxEnd.y);
            const rw = Math.abs(this.boxEnd.x - this.boxStart.x);
            const rh = Math.abs(this.boxEnd.y - this.boxStart.y);

            this.ctx.fillStyle = 'rgba(74, 222, 128, 0.2)';
            this.ctx.fillRect(rx, ry, rw, rh);
            this.ctx.strokeStyle = '#4ade80';
            this.ctx.lineWidth = 2 / this.camera.zoom;
            this.ctx.strokeRect(rx, ry, rw, rh);
        }

        this.ctx.restore();
        this.drawMinimap();
    }

    loop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.loop());
    }

    createExplosion(x, y) {
        this.explosions.push({
            x: x,
            y: y,
            radius: 6,
            alpha: 1
        });
    }
}

new DesertCommandGame();
