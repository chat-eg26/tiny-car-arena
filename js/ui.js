class UIManager {
    constructor(game) {
        this.game = game;
        this.activeModalType = null;
        this.bindUIEvents();
        this.applyLanguage();
        this.updateStats();
    }

    showToast(msg, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const el = document.createElement('div');
        el.className = `toast-msg ${type}`;
        el.innerText = msg;
        container.appendChild(el);
        setTimeout(() => {
            if (el.parentNode) el.parentNode.removeChild(el);
        }, 2200);
    }

    checkBuildingLock(item) {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        if (item.reqBuilding) {
            const hasReq = this.game.buildings.some(b => b.team === 'blue' && b.id === item.reqBuilding);
            if (!hasReq) {
                return {
                    locked: true,
                    reason: item.reqBuilding === 'power_plant' ? t.reqPowerPlant : t.reqBarracks
                };
            }
        }
        if (item.power < 0 && (this.game.power + item.power < 0)) {
            return { locked: true, reason: t.noPower };
        }
        if (this.game.credits < item.cost) {
            return { locked: true, reason: t.noCredits };
        }
        return { locked: false, reason: '' };
    }

    checkUnitLock(item) {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        const reqId = item.type === 'infantry' ? 'barracks' : 'war_factory';
        const hasBuilding = this.game.buildings.some(b => b.team === 'blue' && b.id === reqId);
        if (!hasBuilding) {
            return {
                locked: true,
                reason: item.type === 'infantry' ? t.reqBarracks : t.reqFactory
            };
        }
        if (this.game.credits < item.cost) {
            return { locked: true, reason: t.noCredits };
        }
        return { locked: false, reason: '' };
    }

    renderTopBuildings() {
        const bar = document.getElementById('top-buildings-bar');
        if (!bar) return;
        bar.innerHTML = '';

        const isAr = GAME_CONFIG.lang === 'ar';
        GAME_CONFIG.catalog.buildings.forEach(item => {
            const status = this.checkBuildingLock(item);
            const btn = document.createElement('button');
            btn.className = `top-build-btn ${status.locked ? 'locked' : ''}`;
            const label = isAr ? item.nameAr : item.name;
            const lockIcon = status.locked ? '🔒 ' : '';
            btn.innerHTML = `<span>${lockIcon}${label}</span><span class="cost-tag">$${item.cost}</span>`;

            btn.onclick = () => {
                if (status.locked) {
                    this.showToast(status.reason, 'error');
                    return;
                }
                this.closeModal();
                this.game.startPlacement(item);
            };
            bar.appendChild(btn);
        });
    }

    renderTopUnits() {
        const bar = document.getElementById('top-units-bar');
        if (!bar) return;
        bar.innerHTML = '';

        const isAr = GAME_CONFIG.lang === 'ar';
        const allUnits = GAME_CONFIG.catalog.infantry.concat(GAME_CONFIG.catalog.armor);

        allUnits.forEach(item => {
            const status = this.checkUnitLock(item);
            const btn = document.createElement('button');
            btn.className = `top-build-btn unit-btn ${status.locked ? 'locked' : ''}`;
            const label = isAr ? item.nameAr : item.name;
            const lockIcon = status.locked ? '🔒 ' : '';
            btn.innerHTML = `<span>${lockIcon}${label}</span><span class="cost-tag">$${item.cost}</span>`;

            btn.onclick = () => {
                if (status.locked) {
                    this.showToast(status.reason, 'error');
                    return;
                }
                this.game.trainUnit(item);
            };
            bar.appendChild(btn);
        });
    }

    openBuildingModal(building) {
        const modal = document.getElementById('building-modal');
        const titleEl = document.getElementById('modal-title');
        const gridEl = document.getElementById('modal-grid');
        if (!modal || !gridEl) return;

        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        const isAr = GAME_CONFIG.lang === 'ar';
        gridEl.innerHTML = '';

        if (building.id === 'hq') {
            this.activeModalType = 'hq';
            titleEl.innerText = t.hqTitle;
            GAME_CONFIG.catalog.buildings.forEach(item => {
                const status = this.checkBuildingLock(item);
                const card = document.createElement('div');
                card.className = `modal-item-card ${status.locked ? 'locked' : ''}`;
                const label = isAr ? item.nameAr : item.name;
                const pwrText = item.power > 0 ? `+${item.power}⚡` : `${item.power}⚡`;

                card.innerHTML = `
                    <div class="modal-item-title">${status.locked ? '🔒 ' : ''}${label}</div>
                    <div class="modal-item-meta">$${item.cost} | ${pwrText}</div>
                    ${status.locked ? `<div class="modal-item-req">${status.reason}</div>` : ''}
                `;

                card.onclick = () => {
                    if (status.locked) {
                        this.showToast(status.reason, 'error');
                        return;
                    }
                    this.closeModal();
                    this.game.startPlacement(item);
                };
                gridEl.appendChild(card);
            });
            modal.classList.remove('hidden');
        } else if (building.id === 'barracks' || building.id === 'war_factory') {
            this.activeModalType = building.id;
            titleEl.innerText = building.id === 'barracks' ? t.barracksTitle : t.factoryTitle;
            const list = building.id === 'barracks' ? GAME_CONFIG.catalog.infantry : GAME_CONFIG.catalog.armor;

            list.forEach(item => {
                const canAfford = this.game.credits >= item.cost;
                const card = document.createElement('div');
                card.className = `modal-item-card ${!canAfford ? 'locked' : ''}`;
                const label = isAr ? item.nameAr : item.name;

                card.innerHTML = `
                    <div class="modal-item-title">${label}</div>
                    <div class="modal-item-meta">$${item.cost}</div>
                `;

                card.onclick = () => {
                    if (this.game.credits < item.cost) {
                        this.showToast(t.noCredits, 'error');
                        return;
                    }
                    this.game.trainUnit(item, building);
                    this.openBuildingModal(building);
                };
                gridEl.appendChild(card);
            });
            modal.classList.remove('hidden');
        }
    }
    closeModal() {
        this.activeModalType = null;
        const modal = document.getElementById('building-modal');
        if (modal) modal.classList.add('hidden');
    }

    showModeBanner(text) {
        const banner = document.getElementById('mode-banner');
        const label = document.getElementById('mode-banner-text');
        if (banner && label) {
            label.innerText = text;
            banner.classList.remove('hidden');
        }
    }

    hideModeBanner() {
        const banner = document.getElementById('mode-banner');
        if (banner) banner.classList.add('hidden');
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().then(() => {
                if (screen.orientation && screen.orientation.lock) {
                    screen.orientation.lock('landscape').catch(() => {});
                }
            }).catch(() => {});
        } else {
            document.exitFullscreen().catch(() => {});
        }
    }

    bindUIEvents() {
        document.getElementById('btn-lang').onclick = () => {
            GAME_CONFIG.lang = GAME_CONFIG.lang === 'en' ? 'ar' : 'en';
            this.applyLanguage();
        };

        document.getElementById('btn-fullscreen').onclick = () => this.toggleFullscreen();
        document.getElementById('btn-hq-focus').onclick = () => this.game.focusOnHQ();
        document.getElementById('btn-sell').onclick = () => this.game.toggleSellMode();
        document.getElementById('btn-cancel-mode').onclick = () => this.game.cancelActiveModes();
        document.getElementById('btn-close-modal').onclick = () => this.closeModal();

        document.getElementById('building-modal').onclick = (e) => {
            if (e.target.id === 'building-modal') this.closeModal();
        };

        document.getElementById('btn-clear-selection').onclick = () => this.game.clearSelection();
        document.getElementById('btn-box-select').onclick = () => this.game.toggleBoxSelectMode();
        document.getElementById('btn-select-all').onclick = () => this.game.selectAllUnits();
        document.getElementById('btn-attack').onclick = () => this.game.commandAttackNearest();
        document.getElementById('btn-ceasefire').onclick = () => this.game.toggleCeasefire();
        document.getElementById('btn-hold').onclick = () => this.game.commandHold();
    }

    applyLanguage() {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        document.getElementById('btn-lang').innerText = t.langBtn;
        document.getElementById('btn-hq-focus').innerText = t.hqBtn;
        document.getElementById('btn-sell').innerText = t.sell;
        document.getElementById('btn-box-select').innerText = t.boxSelect;
        document.getElementById('btn-select-all').innerText = t.selectAll;
        document.getElementById('btn-attack').innerText = t.attack;
        document.getElementById('btn-hold').innerText = t.hold;
        document.getElementById('rotate-text').innerText = t.rotateMsg;
        this.updateSelectionUI();
        this.renderTopBuildings();
        this.renderTopUnits();
    }

    updateSelectionUI() {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        const selectedCount = this.game.units.filter(u => u.team === 'blue' && u.selected).length;

        const badge = document.getElementById('selection-badge');
        const countText = document.getElementById('selection-count-text');
        if (badge && countText) {
            if (selectedCount > 0) {
                countText.innerText = t.selectedCount + selectedCount;
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        }

        const btn = document.getElementById('btn-ceasefire');
        if (btn) {
            const anyCeasefire = this.game.units.some(u => u.team === 'blue' && u.selected && u.ceasefire);
            btn.classList.toggle('active-mode', anyCeasefire);
            btn.innerText = anyCeasefire ? t.fireFree : t.holdFire;
        }
    }

    updateStats() {
        document.getElementById('credits-val').innerText = this.game.credits;
        document.getElementById('crystals-val').innerText = this.game.crystals;
        document.getElementById('power-val').innerText = this.game.power;

        const powerPct = Math.max(0, Math.min(100, (this.game.power / 150) * 100));
        const fillEl = document.getElementById('power-fill');
        if (fillEl) {
            fillEl.style.width = powerPct + '%';
            fillEl.classList.toggle('low-power', this.game.power <= 15);
        }
        this.renderTopBuildings();
        this.renderTopUnits();
    }
}
