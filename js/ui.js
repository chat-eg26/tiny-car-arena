class UIManager {
    constructor(game) {
        this.game = game;
        this.currentTab = 'structures';
        this.creditsEl = document.getElementById('credits-display');
        this.crystalsEl = document.getElementById('crystals-display');
        this.powerFillEl = document.getElementById('power-fill');
        this.buildListEl = document.getElementById('build-list');

        this.bindEvents();
        this.applyLanguage();
    }

    bindEvents() {
        const btnLang = document.getElementById('btn-lang');
        if (btnLang) {
            btnLang.onclick = () => {
                GAME_CONFIG.lang = GAME_CONFIG.lang === 'en' ? 'ar' : 'en';
                this.applyLanguage();
            };
        }

        const tabs = document.querySelectorAll('.tab-btn');
        tabs.forEach(btn => {
            btn.addEventListener('click', () => {
                tabs.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentTab = btn.getAttribute('data-tab');
                this.renderCatalog();
            });
        });

        const btnBox = document.getElementById('btn-box-select');
        if (btnBox) btnBox.onclick = () => this.game.toggleBoxSelectMode();

        const btnSelect = document.getElementById('btn-select-all');
        if (btnSelect) btnSelect.onclick = () => this.game.selectAllUnits();

        const btnAttack = document.getElementById('btn-attack');
        if (btnAttack) btnAttack.onclick = () => this.game.commandAttackNearest();

        const btnStop = document.getElementById('btn-stop');
        if (btnStop) btnStop.onclick = () => this.game.commandHold();

        const btnRepair = document.getElementById('btn-repair');
        if (btnRepair) btnRepair.onclick = () => this.game.repairBase();
    }

    applyLanguage() {
        const t = GAME_CONFIG.translations[GAME_CONFIG.lang];
        if (!t) return;

        const setTxt = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        setTxt('btn-lang', t.langBtn);
        setTxt('tab-structures', t.buildingsTab);
        setTxt('tab-armor', t.unitsTab);
        setTxt('btn-repair', t.repairBtn);
        setTxt('btn-box-select', t.boxSelectBtn);
        setTxt('btn-select-all', t.selectAllBtn);
        setTxt('btn-attack', t.attackBtn);
        setTxt('btn-stop', t.holdBtn);

        this.renderCatalog();
    }

    renderCatalog() {
        if (!this.buildListEl || typeof GAME_CONFIG === 'undefined') return;
        this.buildListEl.innerHTML = '';
        const items = GAME_CONFIG.catalog[this.currentTab] || [];
        const isAr = GAME_CONFIG.lang === 'ar';

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'build-card';
            const displayName = isAr ? item.nameAr : item.name;
            card.innerHTML = `<span class="title">${displayName}</span><span class="cost">$${item.cost}</span>`;
            card.onclick = () => {
                if (this.currentTab === 'structures') {
                    this.game.startPlacement(item);
                } else {
                    this.game.trainUnit(item);
                }
            };
            this.buildListEl.appendChild(card);
        });
    }

    updateStats() {
        if (this.creditsEl) this.creditsEl.textContent = Math.floor(this.game.credits);
        if (this.crystalsEl) this.crystalsEl.textContent = Math.floor(this.game.crystals);
        if (this.powerFillEl) {
            const pct = Math.max(0, Math.min(100, (this.game.power / 200) * 100));
            this.powerFillEl.style.width = pct + '%';
            this.powerFillEl.style.background = this.game.power < 30 ? '#ef4444' : '#38bdf8';
        }
    }
}
