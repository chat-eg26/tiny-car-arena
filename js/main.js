class DesertCommandGame {
    constructor() {
        this.canvas = document.getElementById('battlefield');
        this.ctx = this.canvas.getContext('2d');
        this.minimap = document.getElementById('minimap');
        this.miniCtx = this.minimap.getContext('2d');

        this.credits = GAME_CONFIG.startingCredits;
        this.enemyCredits = 5000;
        this.crystals = 150;
        this.power = GAME_CONFIG.startingPower;

        this.buildings = [];
        this.units = [];
        this.projectiles = [];
        this.explosions = [];
        this.crystalFields = [];
        this.trackMarks = [];

        this.placingItem = null;
        this.previewPos = { x: 0, y: 0 };
        this.sellMode = false;
        this.repairMode = false;

        this.camera = { x: 0, y: 0, zoom: GAME_CONFIG.defaultZoom };

        this.pointers = new Map();
        this.initialPinchDist = null;
        this.initialZoom = this.camera.zoom;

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
        this.enemyIncome = 25;
        this.groundColor = '#cfa96e';
        this.gridColor = 'rgba(120, 85, 42, 0.25)';
        this.incomeTimer = null;
        this.matchStarted = false;

        this.resize();
        this.bindInputs();
        this.loop();

    }
    getSidebarWidth() {
        const sb = document.getElementById('right-sidebar');
        return sb ? sb.offsetWidth : 178;
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.clampCamera();
    }

        startMatch() {
        const pickedMap = GAME_CONFIG.maps.find(m => m.id === GAME_CONFIG.selectedMap) || GAME_CONFIG.maps[0];
        const pickedDiff = GAME_CONFIG.difficulties[GAME_CONFIG.aiDifficulty] || GAME_CONFIG.difficulties.medium;
        GAME_CONFIG.mapWidth = pickedMap.width;
        GAME_CONFIG.mapHeight = pickedMap.height;
        this.groundColor = pickedMap.ground;
        this.gridColor = pickedMap.grid;
        this.enemyIncome = pickedDiff.enemyIncome;
        this.credits = GAME_CONFIG.startingCredits;
        this.enemyCredits = pickedDiff.enemyStartCredits;
        this.camera.zoom = GAME_CONFIG.defaultZoom;
        this.matchStarted = true;
        this.buildings = [];
        this.units = [];
        this.projectiles = [];
        this.explosions = [];
        this.crystalFields = [];
        this.trackMarks = [];
        if (this.incomeTimer) clearInterval(this.incomeTimer);

        const playerF = GAME_CONFIG.factions[GAME_CONFIG.playerFaction];
        const enemyF = GAME_CONFIG.factions[GAME_CONFIG.enemyFaction];

        this.crystalFields.push(new CrystalField(520, 240, 5000));
        this.crystalFields.push(new CrystalField(460, 780, 5000));
        this.crystalFields.push(new CrystalField(1680, 1280, 5000));
        this.crystalFields.push(new CrystalField(1150, 800, 6000));

        this.buildings.push(new Building(260, 320, playerF.hq, 'blue', GAME_CONFIG.playerFaction));
        this.units.push(new Unit(360, 410, playerF.vehicles[1], 'blue', GAME_CONFIG.playerFaction));
        this.units.push(new Unit(310, 440, playerF.vehicles[1], 'blue', GAME_CONFIG.playerFaction));
        this.units.push(new Unit(410, 360, playerF.vehicles[0], 'blue', GAME_CONFIG.playerFaction));

        this.buildings.push(new Building(1880, 1280, enemyF.hq, 'red', GAME_CONFIG.enemyFaction));
        this.units.push(new Unit(1750, 1180, enemyF.vehicles[1], 'red', GAME_CONFIG.enemyFaction));
        this.units.push(new Unit(1790, 1240, enemyF.vehicles[0], 'red', GAME_CONFIG.enemyFaction));

        this.incomeTimer = setInterval(() => {
            this.credits += 20;
            this.enemyCredits += this.enemyIncome;
            this.ui.updateStats();
        }, 2500);

        this.focusOnHQ();
        this.recalculatePower();
        this.ui.updateStats();
    }


    recalculatePower() {
        let total = GAME_CONFIG.startingPower;
        this.buildings.forEach(b => {
            if (b.team === 'blue' && b.hp > 0) {
                total += (b.power || 0);
            }
        });
        this.power = total;
        this.ui.updateStats();
    }

    screenToWorld(clientX, clientY) {
        return {
            x: clientX / this.camera.zoom + this.camera.x,
            y: clientY / this.camera.zoom + this.camera.y
        };
    }

    clampCamera() {
        const usableW = Math.max(100, this.canvas.width - this.getSidebarWidth());
        const viewW = usableW / this.camera.zoom;
        const viewH = this.canvas.height / this.camera.zoom;
        this.camera.x = Math.max(0, Math.min(Math.max(0, GAME_CONFIG.mapWidth - viewW), this.camera.x));
        this.camera.y = Math.max(0, Math.min(Math.max(0, GAME_CONFIG.mapHeight - viewH), this.camera.y));
    }

    setZoom(newZoom, centerX, centerY) {
const clamped = Math.max(GAME_CONFIG.minZoom || 0.22, Math.min(GAME_CONFIG.maxZoom || 1.8, newZoom));
        const worldBefore = this.screenToWorld(centerX, centerY);
        this.camera.zoom = clamped;
        this.camera.x = worldBefore.x - centerX / this.camera.zoom;
        this.camera.y = worldBefore.y - centerY / this.camera.zoom;
        this.clampCamera();
    }

    toggleBoxSelectMode(forceState) {
        this.boxSelectMode = typeof forceState === 'boolean' ? forceState : !this.boxSelectMode;
        const btn = document.getElementById('btn-box-select');
        if (btn) btn.classList.toggle('active-mode', this.boxSelectMode);
    }

    findRedTargetAt(worldX, worldY) {
        const hitRadius = Math.max(32, 42 / this.camera.zoom);
        for (let i = 0; i < this.units.length; i++) {
            const u = this.units[i];
            if (u.team === 'red' && u.hp > 0 && Math.hypot(u.x - worldX, u.y - worldY) <= hitRadius) {
                return u;
            }
        }
        for (let i = 0; i < this.buildings.length; i++) {
            const b = this.buildings[i];
            if (b.team === 'red' && b.hp > 0) {
                const half = b.size / 2 + 10;
                if (Math.abs(b.x - worldX) <= half && Math.abs(b.y - worldY) <= half) {
                    return b;
                }
            }
        }
        return null;
    }
    bindInputs() {
        window.addEventListener('resize', () => this.resize());
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const factor = e.deltaY < 0 ? 1.12 : 0.88;
            this.setZoom(this.camera.zoom * factor, e.clientX, e.clientY);
        }, { passive: false });

        this.minimap.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            const rect = this.minimap.getBoundingClientRect();
            const rx = (e.clientX - rect.left) / rect.width;
            const ry = (e.clientY - rect.top) / rect.height;
            const usableW = this.canvas.width - this.getSidebarWidth();
            this.camera.x = rx * GAME_CONFIG.mapWidth - (usableW / this.camera.zoom) / 2;
            this.camera.y = ry * GAME_CONFIG.mapHeight - (this.canvas.height / this.camera.zoom) / 2;
            this.clampCamera();
        });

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
                this.previewPos = { x: world.x, y: world.y };
                this.confirmPlacement(world.x, world.y);
                return;
            }

            if (this.sellMode) {
                this.sellBuildingAt(world.x, world.y);
                return;
            }

            if (this.repairMode) {
                this.repairBuildingAt(world.x, world.y);
                return;
            }

            const hitRadius = Math.max(32, 42 / this.camera.zoom);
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
                    const viewLeft = this.camera.x;
                    const viewTop = this.camera.y;
                    const viewRight = this.camera.x + (this.canvas.width - this.getSidebarWidth()) / this.camera.zoom;
                    const viewBottom = this.camera.y + this.canvas.height / this.camera.zoom;

                    this.units.forEach(u => {
                        if (u.team === 'blue') {
                            const inView = u.x >= viewLeft && u.x <= viewRight && u.y >= viewTop && u.y <= viewBottom;
                            u.selected = (u.id === hitUnit.id && inView);
                        }
                    });
                } else {
                    this.units.forEach(u => u.selected = false);
                }
                this.ui.updateSelectionUI();
                return;
            }
            if (this.boxSelectMode) {
                this.isBoxDragging = true;
                this.boxStart = { x: world.x, y: world.y };
                this.boxEnd = { x: world.x, y: world.y };
                return;
            }

            const hitEnemy = this.findRedTargetAt(world.x, world.y);
            const selectedUnits = this.units.filter(u => u.team === 'blue' && u.selected);

            if (hitUnit) {
                clearTimeout(this.moveTimer);
                hitUnit.selected = !hitUnit.selected;
                this.ui.updateSelectionUI();
            } else if (hitEnemy && selectedUnits.length > 0) {
                clearTimeout(this.moveTimer);
                const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
                selectedUnits.forEach(u => {
                    u.ceasefire = false;
                    u.forcedTarget = hitEnemy;
                });
                this.ui.updateSelectionUI();
                this.ui.showToast(t.targetLocked, 'info');
            } else {
                if (selectedUnits.length > 0 && (e.pointerType !== 'mouse' || e.button === 0 || e.button === 2)) {
                    clearTimeout(this.moveTimer);
                    this.moveTimer = setTimeout(() => {
                        selectedUnits.forEach((u, idx) => {
                            if (u.selected) {
                                u.forcedTarget = null;
                                u.targetX = world.x + (idx % 3) * 38;
                                u.targetY = world.y + Math.floor(idx / 3) * 38;
                            }
                        });
                    }, 220);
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
            const hoverWorld = this.screenToWorld(e.clientX, e.clientY);
            this.previewPos = { x: hoverWorld.x, y: hoverWorld.y };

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
            if (this.pointers.size < 2) this.initialPinchDist = null;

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
                    this.ui.updateSelectionUI();
                }
                this.isBoxDragging = false;
                if (this.boxSelectMode) this.toggleBoxSelectMode(false);
            }

            this.isPanning = false;
        };

        this.canvas.addEventListener('pointerup', endPointer);
        this.canvas.addEventListener('pointercancel', endPointer);
    }
    findBlueBuildingAt(worldX, worldY) {
        for (let i = this.buildings.length - 1; i >= 0; i--) {
            const b = this.buildings[i];
            if (b.team === 'blue') {
                const half = b.size / 2 + 8;
                if (Math.abs(b.x - worldX) <= half && Math.abs(b.y - worldY) <= half) {
                    return b;
                }
            }
        }
        return null;
    }

    isValidPlacement(x, y, size) {
        const half = size / 2;
        if (x - half < 15 || x + half > GAME_CONFIG.mapWidth - 15 || y - half < 15 || y + half > GAME_CONFIG.mapHeight - 15) {
            return false;
        }
        for (let i = 0; i < this.crystalFields.length; i++) {
            const f = this.crystalFields[i];
            if (Math.hypot(x - f.x, y - f.y) < half + f.radius) return false;
        }
        for (let i = 0; i < this.buildings.length; i++) {
            const b = this.buildings[i];
            const minDist = (size + b.size) / 2 + 14;
            if (Math.abs(x - b.x) < minDist && Math.abs(y - b.y) < minDist) {
                return false;
            }
        }
        return true;
    }

    startPlacement(item) {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        if (item.cost > this.credits) {
            this.ui.showToast(t.noCredits, 'error');
            return;
        }
        this.cancelActiveModes();
        this.placingItem = item;
        const label = GAME_CONFIG.lang === 'ar' ? item.nameAr : item.name;
        this.ui.showModeBanner(t.placeHint + label);
    }

    confirmPlacement(x, y) {
        if (!this.placingItem) return;
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];

        if (!this.isValidPlacement(x, y, this.placingItem.size)) {
            this.ui.showToast(t.invalidSpot, 'error');
            return;
        }
        if (this.placingItem.cost > this.credits) {
            this.ui.showToast(t.noCredits, 'error');
            return;
        }

        this.credits -= this.placingItem.cost;
        this.power += this.placingItem.power || 0;
        const newB = new Building(x, y, this.placingItem, 'blue', GAME_CONFIG.playerFaction);
        this.buildings.push(newB);

        if (this.placingItem.spawnsHarvester) {
            const faction = GAME_CONFIG.factions[GAME_CONFIG.playerFaction];
            const harvData = faction.vehicles.find(v => v.isHarvester);
            if (harvData) {
                const harv = new Unit(x, y + 60, harvData, 'blue', GAME_CONFIG.playerFaction);
                harv.homeRefinery = newB;
                this.units.push(harv);
            }
        }

        this.placingItem = null;
        this.ui.hideModeBanner();
        this.ui.updateStats();
    }
    toggleSellMode() {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        if (this.sellMode) {
            this.cancelActiveModes();
            return;
        }
        this.cancelActiveModes();
        this.sellMode = true;
        const btn = document.getElementById('btn-sell');
        if (btn) btn.classList.add('active-mode');
        this.ui.showModeBanner(t.sellHint);
    }

    sellBuildingAt(x, y) {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        const b = this.findBlueBuildingAt(x, y);
        if (!b) return;
        if (b.id === 'hq') {
            this.ui.showToast(t.cantSellHQ, 'error');
            return;
        }
        const refund = Math.floor((b.cost || 0) * 0.5);
        this.credits += refund;
        b.hp = 0;
        this.recalculatePower();
        this.cancelActiveModes();
        this.ui.showToast(t.soldMsg + refund, 'success');
    }

    toggleRepairMode() {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        if (this.repairMode) {
            this.cancelActiveModes();
            return;
        }
        this.cancelActiveModes();
        this.repairMode = true;
        const btn = document.getElementById('btn-repair');
        if (btn) btn.classList.add('active-mode');
        this.ui.showModeBanner(t.repairHint);
    }

    repairBuildingAt(x, y) {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        const b = this.findBlueBuildingAt(x, y);
        if (!b) return;
        if (b.hp >= b.maxHp) {
            this.ui.showToast(t.noRepairNeeded, 'info');
            return;
        }
        const missingHp = b.maxHp - b.hp;
        const repairCost = Math.max(25, Math.floor((missingHp / b.maxHp) * (b.cost || 400) * 0.35));
        if (this.credits < repairCost) {
            this.ui.showToast(t.noCredits, 'error');
            return;
        }
        this.credits -= repairCost;
        b.hp = b.maxHp;
        this.cancelActiveModes();
        this.ui.updateStats();
        this.ui.showToast(t.repairedMsg, 'success');
    }

    cancelActiveModes() {
        this.placingItem = null;
        this.sellMode = false;
        this.repairMode = false;
        const sellBtn = document.getElementById('btn-sell');
        const repBtn = document.getElementById('btn-repair');
        if (sellBtn) sellBtn.classList.remove('active-mode');
        if (repBtn) repBtn.classList.remove('active-mode');
        this.ui.hideModeBanner();
    }

    focusOnHQ() {
        const hq = this.buildings.find(b => b.team === 'blue' && b.id === 'hq');
        if (!hq) return;
        const usableW = this.canvas.width - this.getSidebarWidth();
        this.camera.x = hq.x - (usableW / this.camera.zoom) / 2;
        this.camera.y = hq.y - (this.canvas.height / this.camera.zoom) / 2;
        this.clampCamera();
    }

    toggleCeasefire() {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        const selected = this.units.filter(u => u.team === 'blue' && u.selected);
        const targets = selected.length > 0 ? selected : this.units.filter(u => u.team === 'blue');
        if (targets.length === 0) return;

        const nextState = !targets.some(u => u.ceasefire);
        targets.forEach(u => {
            u.ceasefire = nextState;
            if (nextState) u.forcedTarget = null;
        });
        this.ui.updateSelectionUI();
        this.ui.showToast(nextState ? t.ceasefireOn : t.ceasefireOff, 'info');
    }
    trainUnit(item) {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        const spawnBuilding = this.buildings.find(b => b.team === 'blue' && b.id === item.reqBuilding);

        if (!spawnBuilding) {
            this.ui.showToast(t.reqBuilding, 'error');
            return;
        }
        if (item.cost > this.credits) {
            this.ui.showToast(t.noCredits, 'error');
            return;
        }

        this.credits -= item.cost;
        const unit = new Unit(spawnBuilding.x + 55, spawnBuilding.y + 55, item, 'blue', GAME_CONFIG.playerFaction);
        unit.targetX = spawnBuilding.x + 105;
        unit.targetY = spawnBuilding.y + 105;
        this.units.push(unit);
        this.ui.updateStats();
    }

    selectAllUnits() {
        this.units.forEach(u => {
            if (u.team === 'blue') u.selected = true;
        });
        this.ui.updateSelectionUI();
    }

    clearSelection() {
        this.units.forEach(u => {
            if (u.team === 'blue') u.selected = false;
        });
        this.ui.updateSelectionUI();
    }

    commandAttackNearest() {
        const enemy = this.units.find(u => u.team === 'red') || this.buildings.find(b => b.team === 'red');
        if (!enemy) return;
        this.units.forEach(u => {
            if (u.team === 'blue' && u.selected) {
                u.ceasefire = false;
                u.forcedTarget = enemy;
            }
        });
        this.ui.updateSelectionUI();
    }

    commandHold() {
        this.units.forEach(u => {
            if (u.team === 'blue' && u.selected) {
                u.forcedTarget = null;
                u.targetX = u.x;
                u.targetY = u.y;
            }
        });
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

    addTrackMark(x, y, angle, size, isWheeled) {
        const halfOffset = size * 0.32;
        const perpX = -Math.sin(angle) * halfOffset;
        const perpY = Math.cos(angle) * halfOffset;
        this.trackMarks.push(
            { x: x + perpX, y: y + perpY, angle, alpha: 0.34, w: isWheeled ? 4 : 6, h: isWheeled ? 2.5 : 4.5 },
            { x: x - perpX, y: y - perpY, angle, alpha: 0.34, w: isWheeled ? 4 : 6, h: isWheeled ? 2.5 : 4.5 }
        );
        if (this.trackMarks.length > 500) {
            this.trackMarks.splice(0, this.trackMarks.length - 500);
        }
    }

    update() {
        for (let i = 0; this.buildings.length > i; i++) this.buildings[i].update(this);
        for (let i = 0; this.units.length > i; i++) this.units[i].update(this);
        for (let i = 0; this.projectiles.length > i; i++) this.projectiles[i].update(this);

        this.buildings = this.buildings.filter(b => b.hp > 0);
        this.units = this.units.filter(u => u.hp > 0);
        this.projectiles = this.projectiles.filter(p => p.active);

        for (let i = 0; i < this.trackMarks.length; i++) {
            this.trackMarks[i].alpha -= 0.0018;
        }
        this.trackMarks = this.trackMarks.filter(t => t.alpha > 0.01);

        for (let i = 0; this.explosions.length > i; i++) {
            this.explosions[i].radius += 1.8;
            this.explosions[i].alpha -= 0.05;
        }
        this.explosions = this.explosions.filter(ex => ex.alpha > 0);
    }
    drawTerrain() {
        this.ctx.strokeStyle = this.gridColor || 'rgba(120, 85, 42, 0.25)';
        this.ctx.fillRect(0, 0, GAME_CONFIG.mapWidth, GAME_CONFIG.mapHeight);

        this.ctx.strokeStyle = 'rgba(120, 85, 42, 0.25)';
        this.ctx.lineWidth = 1;
        for (let x = 0; GAME_CONFIG.mapWidth >= x; x += 100) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, GAME_CONFIG.mapHeight);
            this.ctx.stroke();
        }
        for (let y = 0; GAME_CONFIG.mapHeight >= y; y += 100) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(GAME_CONFIG.mapWidth, y);
            this.ctx.stroke();
        }

        for (let i = 0; this.crystalFields.length > i; i++) {
            this.crystalFields[i].draw(this.ctx);
        }
    }

    drawMinimap() {
        const mw = this.minimap.width;
        const mh = this.minimap.height;
        const scaleX = mw / GAME_CONFIG.mapWidth;
        const scaleY = mh / GAME_CONFIG.mapHeight;

        this.miniCtx.fillStyle = '#0f172a';
        this.miniCtx.fillRect(0, 0, mw, mh);

        this.crystalFields.forEach(f => {
            if (f.amount > 0) {
                this.miniCtx.fillStyle = '#f59e0b';
                this.miniCtx.fillRect(f.x * scaleX - 2, f.y * scaleY - 2, 4, 4);
            }
        });

        const all = this.buildings.concat(this.units);
        for (let i = 0; all.length > i; i++) {
            const e = all[i];
            this.miniCtx.fillStyle = e.team === 'blue' ? '#38bdf8' : '#ef4444';
            const dotSize = e instanceof Building ? 5 : 3;
            this.miniCtx.fillRect(e.x * scaleX - dotSize / 2, e.y * scaleY - dotSize / 2, dotSize, dotSize);
        }

        const usableW = this.canvas.width - this.getSidebarWidth();
        this.miniCtx.strokeStyle = '#ffffff';
        this.miniCtx.lineWidth = 1.2;
        this.miniCtx.strokeRect(
            this.camera.x * scaleX,
            this.camera.y * scaleY,
            (usableW / this.camera.zoom) * scaleX,
            (this.canvas.height / this.camera.zoom) * scaleY
        );
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();
        this.ctx.scale(this.camera.zoom, this.camera.zoom);
        this.ctx.translate(-this.camera.x, -this.camera.y);

        this.drawTerrain();

        for (let i = 0; i < this.trackMarks.length; i++) {
            const tm = this.trackMarks[i];
            this.ctx.save();
            this.ctx.translate(tm.x, tm.y);
            this.ctx.rotate(tm.angle);
            this.ctx.fillStyle = 'rgba(92, 62, 28, ' + tm.alpha + ')';
            this.ctx.fillRect(-tm.w / 2, -tm.h / 2, tm.w, tm.h);
            this.ctx.restore();
        }

        for (let i = 0; this.buildings.length > i; i++) this.buildings[i].draw(this.ctx);

        for (let i = 0; this.units.length > i; i++) {
            if (this.units[i].type !== 'aircraft') this.units[i].draw(this.ctx);
        }
        for (let i = 0; this.units.length > i; i++) {
            if (this.units[i].type === 'aircraft') this.units[i].draw(this.ctx);
        }

        for (let i = 0; this.projectiles.length > i; i++) this.projectiles[i].draw(this.ctx);

        const activeTargets = new Set();
        this.units.forEach(u => {
            if (u.team === 'blue' && u.selected && u.forcedTarget && u.forcedTarget.hp > 0) {
                activeTargets.add(u.forcedTarget);
            }
        });
        activeTargets.forEach(t => {
            this.ctx.strokeStyle = '#ef4444';
            this.ctx.lineWidth = 2.5;
            this.ctx.beginPath();
            this.ctx.arc(t.x, t.y, (t.size || 24) * 0.75, 0, Math.PI * 2);
            this.ctx.stroke();
        });

        for (let i = 0; this.explosions.length > i; i++) {
            const ex = this.explosions[i];
            this.ctx.fillStyle = 'rgba(249, 115, 22, ' + ex.alpha + ')';
            this.ctx.beginPath();
            this.ctx.arc(ex.x, ex.y, ex.radius, 0, Math.PI * 2);
            this.ctx.fill();
        }

        if (this.placingItem) {
            const sz = this.placingItem.size;
            const valid = this.isValidPlacement(this.previewPos.x, this.previewPos.y, sz);
            this.ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.38)' : 'rgba(239, 68, 68, 0.45)';
            this.ctx.strokeStyle = valid ? '#22c55e' : '#ef4444';
            this.ctx.lineWidth = 2;
            this.ctx.fillRect(this.previewPos.x - sz / 2, this.previewPos.y - sz / 2, sz, sz);
            this.ctx.strokeRect(this.previewPos.x - sz / 2, this.previewPos.y - sz / 2, sz, sz);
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

    createExplosion(x, y, maxR = 8) {
        this.explosions.push({
            x: x,
            y: y,
            radius: maxR * 0.5,
            alpha: 1
        });
    }
}

new DesertCommandGame();
