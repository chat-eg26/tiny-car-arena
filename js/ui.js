class UIManager {
    constructor(game) {
        this.game = game;
        this.activeTab = 'buildings';
        this.bindUIEvents();
        this.populateSetupOptions();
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
    populateSetupOptions() {
        const isAr = GAME_CONFIG.lang === 'ar';

        const diffSel = document.getElementById('select-difficulty');
        if (diffSel && GAME_CONFIG.difficulties) {
            diffSel.innerHTML = '';
            Object.values(GAME_CONFIG.difficulties).forEach(d => {
                const opt = document.createElement('option');
                opt.value = d.id;
                opt.innerText = isAr ? d.nameAr : d.name;
                if (d.id === GAME_CONFIG.aiDifficulty) opt.selected = true;
                diffSel.appendChild(opt);
            });
        }

        const mapSel = document.getElementById('select-map');
        if (mapSel && GAME_CONFIG.maps) {
            mapSel.innerHTML = '';
            GAME_CONFIG.maps.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.id;
                opt.innerText = isAr ? m.nameAr : m.name;
                if (m.id === GAME_CONFIG.selectedMap) opt.selected = true;
                mapSel.appendChild(opt);
            });
        }

        const credSel = document.getElementById('select-credits');
        if (credSel) {
              const amounts = Array.isArray(GAME_CONFIG.creditOptions) && GAME_CONFIG.creditOptions.length > 0
                ? GAME_CONFIG.creditOptions
                : Array.of(2500, 5000, 10000, 20000);

            credSel.innerHTML = '';
            amounts.forEach(val => {
                const opt = document.createElement('option');
                opt.value = String(val);
                opt.innerText = `$${val}`;
                if (val === GAME_CONFIG.startingCredits) opt.selected = true;
                credSel.appendChild(opt);
            });
        }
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

    enterLandscapeFullscreen() {
        const docEl = document.documentElement;
        if (!document.fullscreenElement && docEl.requestFullscreen) {
            docEl.requestFullscreen().then(() => {
                if (screen.orientation && screen.orientation.lock) {
                    screen.orientation.lock('landscape').catch(() => {});
                }
            }).catch(() => {});
        } else if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.enterLandscapeFullscreen();
        } else if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
        }
    }
        bindUIEvents() {
        const onFirstGesture = () => {
            this.enterLandscapeFullscreen();
            window.removeEventListener('pointerdown', onFirstGesture);
        };
        window.addEventListener('pointerdown', onFirstGesture, { once: true });

        const btnVsAI = document.getElementById('btn-mode-ai');
        if (btnVsAI) {
            btnVsAI.onclick = () => {
                this.enterLandscapeFullscreen();
                const startScreen = document.getElementById('start-screen');
                const aiScreen = document.getElementById('ai-setup-screen');
                if (startScreen) startScreen.classList.add('hidden');
                if (aiScreen) aiScreen.classList.remove('hidden');
                this.populateSetupOptions();
            };
        }

        const btnOnline = document.getElementById('btn-mode-online');
        if (btnOnline) {
            btnOnline.onclick = () => {
                const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
                this.showToast(t.onlineSoonMsg, 'info');
            };
        }

        const btnBack = document.getElementById('btn-setup-back');
        if (btnBack) {
            btnBack.onclick = () => {
                const startScreen = document.getElementById('start-screen');
                const aiScreen = document.getElementById('ai-setup-screen');
                if (aiScreen) aiScreen.classList.add('hidden');
                if (startScreen) startScreen.classList.remove('hidden');
            };
        }

        const btnStart = document.getElementById('btn-start-match');
        if (btnStart) {
            btnStart.onclick = () => {
                this.enterLandscapeFullscreen();
                const diffSel = document.getElementById('select-difficulty');
                const mapSel = document.getElementById('select-map');
                const credSel = document.getElementById('select-credits');
                if (diffSel) GAME_CONFIG.aiDifficulty = diffSel.value;
                if (mapSel) GAME_CONFIG.selectedMap = mapSel.value;
                if (credSel) GAME_CONFIG.startingCredits = parseInt(credSel.value, 10) || 5000;

                const aiScreen = document.getElementById('ai-setup-screen');
                if (aiScreen) aiScreen.classList.add('hidden');
                if (this.game.startMatch) this.game.startMatch();
            };
        }

        document.querySelectorAll('.side-tab').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.side-tab').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.activeTab = btn.dataset.tab;
                this.renderSidebarGrid();
            };
        });

        const btnSettings = document.getElementById('btn-settings');
        if (btnSettings) {
            btnSettings.onclick = () => {
                document.getElementById('settings-modal').classList.remove('hidden');
            };
        }
        const btnCloseSettings = document.getElementById('btn-close-settings');
        if (btnCloseSettings) {
            btnCloseSettings.onclick = () => {
                document.getElementById('settings-modal').classList.add('hidden');
            };
        }
        const settingsModal = document.getElementById('settings-modal');
        if (settingsModal) {
            settingsModal.onclick = (e) => {
                if (e.target.id === 'settings-modal') {
                    settingsModal.classList.add('hidden');
                }
            };
        }

        const selFaction = document.getElementById('select-faction');
        if (selFaction) {
            selFaction.onchange = (e) => {
                GAME_CONFIG.playerFaction = e.target.value;
                this.renderSidebarGrid();
            };
        }

        const btnLang = document.getElementById('btn-lang');
        if (btnLang) {
            btnLang.onclick = () => {
                GAME_CONFIG.lang = GAME_CONFIG.lang === 'en' ? 'ar' : 'en';
                this.applyLanguage();
            };
        }

        const bind = (id, fn) => {
            const el = document.getElementById(id);
            if (el) el.onclick = fn;
        };
        bind('btn-fullscreen', () => this.toggleFullscreen());
        bind('btn-hq-focus', () => this.game.focusOnHQ());
        bind('btn-sell', () => this.game.toggleSellMode());
        bind('btn-repair', () => this.game.toggleRepairMode());
        bind('btn-cancel-mode', () => this.game.cancelActiveModes());
        bind('btn-clear-selection', () => this.game.clearSelection());
        bind('btn-box-select', () => this.game.toggleBoxSelectMode());
        bind('btn-select-all', () => this.game.selectAllUnits());
        bind('btn-attack', () => this.game.commandAttackNearest());
        bind('btn-ceasefire', () => this.game.toggleCeasefire());
        bind('btn-hold', () => this.game.commandHold());
    }

    setText(id, val) {
        const el = document.getElementById(id);
        if (el && val !== undefined) el.innerText = val;
    }

    applyLanguage() {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        this.setText('btn-lang', t.langBtn);
        this.setText('txt-sell', t.sell);
        this.setText('txt-repair', t.repair);
        this.setText('txt-box-select', t.boxSelect);
        this.setText('txt-select-all', t.selectAll);
        this.setText('txt-attack', t.attack);
        this.setText('txt-hold', t.hold);
        this.setText('rotate-text', t.rotateMsg);
        this.setText('settings-title', t.settingsTitle);
        this.setText('lbl-faction', t.lblFaction);
        this.setText('lbl-language', t.lblLanguage);
        this.setText('lbl-fullscreen', t.lblFullscreen);
        this.setText('start-title', t.gameTitle);
        this.setText('btn-mode-ai', t.btnVsAI);
        this.setText('btn-mode-online', t.btnOnline);
        this.setText('setup-title', t.setupTitle);
        this.setText('lbl-difficulty', t.lblDifficulty);
        this.setText('lbl-map', t.lblMap);
        this.setText('lbl-credits', t.lblCredits);
        this.setText('btn-start-match', t.btnStartMatch);
        this.setText('btn-setup-back', t.btnBack);

        this.populateSetupOptions();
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
        this.setText('credits-val', this.game.credits);
        this.setText('crystals-val', this.game.crystals);
        this.setText('power-val', this.game.power);

        const powerPct = Math.max(0, Math.min(100, (this.game.power / 180) * 100));
        const fillEl = document.getElementById('power-fill');
        if (fillEl) {
            fillEl.style.width = powerPct + '%';
            fillEl.classList.toggle('low-power', this.game.power <= 15);
        }
        this.renderSidebarGrid();
    }
}
