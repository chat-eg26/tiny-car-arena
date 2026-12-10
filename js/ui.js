class UIManager {
    constructor(game) {
        this.game = game;
        this.activeTab = 'buildings';
        this.bindUIEvents();
        this.applyLanguage();
        this.updateStats();
    }

    getFactionData() {
        return GAME_CONFIG.factions[GAME_CONFIG.playerFaction] || GAME_CONFIG.factions.modern;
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

    checkLock(item, isBuilding) {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        if (item.reqBuilding) {
            const hasReq = this.game.buildings.some(b => b.team === 'blue' && b.id === item.reqBuilding);
            if (!hasReq) {
                return { locked: true, reason: t.reqBuilding };
            }
        }
        if (isBuilding && item.power < 0 && (this.game.power + item.power < 0)) {
            return { locked: true, reason: t.noPower };
        }
        if (this.game.credits < item.cost) {
            return { locked: true, reason: t.noCredits };
        }
        return { locked: false, reason: '' };
    }

    renderSidebarGrid() {
        const grid = document.getElementById('sidebar-grid');
        if (!grid) return;
        grid.innerHTML = '';

        const faction = this.getFactionData();
        const isAr = GAME_CONFIG.lang === 'ar';
        let items = [];
        let isBuildingTab = false;

        if (this.activeTab === 'buildings') {
            items = faction.buildings.filter(b => b.category === 'buildings');
            isBuildingTab = true;
        } else if (this.activeTab === 'defense') {
            items = faction.buildings.filter(b => b.category === 'defense');
            isBuildingTab = true;
        } else if (this.activeTab === 'infantry') {
            items = faction.infantry;
        } else if (this.activeTab === 'vehicles') {
            items = faction.vehicles;
        }

        items.forEach(item => {
            const status = this.checkLock(item, isBuildingTab);
            const card = document.createElement('div');
            card.className = `build-card ${status.locked ? 'locked' : ''}`;
            const label = isAr ? item.nameAr : item.name;
            card.title = `${label} ($${item.cost})`;

            const visualHtml = item.img
                ? `<img src="${item.img}" alt="${label}" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"><span class="card-fallback-icon" style="display:none;">${item.icon || '📦'}</span>`
                : `<span class="card-fallback-icon">${item.icon || '📦'}</span>`;

            card.innerHTML = `${status.locked ? '<span class="card-lock-icon">🔒</span>' : ''} <div class="card-visual">${visualHtml}</div> <div class="card-price">${item.cost}$</div>`;

            card.onclick = () => {
                if (status.locked) {
                    this.showToast(status.reason, 'error');
                    return;
                }
                if (isBuildingTab) {
                    this.game.startPlacement(item);
                } else {
                    this.game.trainUnit(item);
                }
            };

            grid.appendChild(card);
        });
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
        document.querySelectorAll('.side-tab').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.side-tab').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.activeTab = btn.dataset.tab;
                this.renderSidebarGrid();
            };
        });

        document.getElementById('btn-settings').onclick = () => {
            document.getElementById('settings-modal').classList.remove('hidden');
        };
        document.getElementById('btn-close-settings').onclick = () => {
            document.getElementById('settings-modal').classList.add('hidden');
        };
        document.getElementById('settings-modal').onclick = (e) => {
            if (e.target.id === 'settings-modal') {
                document.getElementById('settings-modal').classList.add('hidden');
            }
        };

        document.getElementById('select-faction').onchange = (e) => {
            GAME_CONFIG.playerFaction = e.target.value;
            this.renderSidebarGrid();
        };

        document.getElementById('btn-lang').onclick = () => {
            GAME_CONFIG.lang = GAME_CONFIG.lang === 'en' ? 'ar' : 'en';
            this.applyLanguage();
        };

        document.getElementById('btn-fullscreen').onclick = () => this.toggleFullscreen();
        document.getElementById('btn-hq-focus').onclick = () => this.game.focusOnHQ();
        document.getElementById('btn-sell').onclick = () => this.game.toggleSellMode();
        document.getElementById('btn-repair').onclick = () => this.game.toggleRepairMode();
        document.getElementById('btn-cancel-mode').onclick = () => this.game.cancelActiveModes();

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
        document.getElementById('txt-sell').innerText = t.sell;
        document.getElementById('txt-repair').innerText = t.repair;
        document.getElementById('txt-box-select').innerText = t.boxSelect;
        document.getElementById('txt-select-all').innerText = t.selectAll;
        document.getElementById('txt-attack').innerText = t.attack;
        document.getElementById('txt-hold').innerText = t.hold;
        document.getElementById('rotate-text').innerText = t.rotateMsg;
        document.getElementById('settings-title').innerText = t.settingsTitle;
        document.getElementById('lbl-faction').innerText = t.lblFaction;
        document.getElementById('lbl-language').innerText = t.lblLanguage;
        document.getElementById('lbl-fullscreen').innerText = t.lblFullscreen;

        this.updateSelectionUI();
        this.renderSidebarGrid();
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
        const label = document.getElementById('txt-ceasefire');
        if (btn && label) {
            const anyCeasefire = this.game.units.some(u => u.team === 'blue' && u.selected && u.ceasefire);
            btn.classList.toggle('active-mode', anyCeasefire);
            label.innerText = anyCeasefire ? t.fireFree : t.holdFire;
        }
    }

    updateStats() {
        document.getElementById('credits-val').innerText = this.game.credits;
        document.getElementById('crystals-val').innerText = this.game.crystals;
        document.getElementById('power-val').innerText = this.game.power;

        const powerPct = Math.max(0, Math.min(100, (this.game.power / 180) * 100));
        const fillEl = document.getElementById('power-fill');
        if (fillEl) {
            fillEl.style.width = powerPct + '%';
            fillEl.classList.toggle('low-power', this.game.power <= 15);
        }
        this.renderSidebarGrid();
    }
}
