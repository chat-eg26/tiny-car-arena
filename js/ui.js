class UIManager {
    constructor(game) {
        this.game = game;
        this.currentTab = 'structures';
        this.creditsEl = document.getElementById('credits-display');
        this.crystalsEl = document.getElementById('crystals-display');
        this.powerFillEl = document.getElementById('power-fill');
        this.buildListEl = document.getElementById('build-list');

        this.bindEvents();
        this.renderCatalog();
    }

    bindEvents() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentTab = btn.dataset.tab;
                this.renderCatalog();
            });
        });

        document.getElementById('btn-select-all').addEventListener('click', () => {
            this.game.selectAllUnits();
        });

        document.getElementById('btn-attack').addEventListener('click', () => {
            this.game.commandAttackNearest();
        });

        document.getElementById('btn-stop').addEventListener('click', () => {
            this.game.commandHold();
        });

        document.getElementById('btn-repair').addEventListener('click', () => {
            this.game.repairBase();
        });
    }

    renderCatalog() {
        this.buildListEl.innerHTML = '';
        const items = GAME_CONFIG.catalog[this.currentTab];

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'build-card';
            card.innerHTML = `
                <span class="title">${item.name}</span>
                <span class="cost">$${item.cost}</span>
            `;
            card.addEventListener('click', () => {
                if (this.currentTab === 'structures') {
                    this.game.startPlacement(item);
                } else {
                    this.game.trainUnit(item);
                }
            });
            this.buildListEl.appendChild(card);
        });
    }

    updateStats() {
        this.creditsEl.textContent = Math.floor(this.game.credits);
        this.crystalsEl.textContent = Math.floor(this.game.crystals);
        const powerPercent = Math.max(0, Math.min(100, (this.game.power / 200) * 100));
        this.powerFillEl.style.width = `${powerPercent}%`;
        this.powerFillEl.style.background = this.game.power < 30 ? '#ef4444' : '#38bdf8';
    }
}
