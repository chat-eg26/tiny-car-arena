const GAME_CONFIG = {
    mapWidth: 2200,
    mapHeight: 1600,
    startingCredits: 5000,
    startingPower: 50,
    defaultZoom: 0.275,
    minZoom: 0.22,
    maxZoom: 1.8,
    lang: 'ar',
    playerFaction: 'modern',
    enemyFaction: 'saladin',
    gameMode: 'ai',
    aiDifficulty: 'medium',
    selectedMap: 'desert_classic',

    difficulties: {
        easy: { id: 'easy', name: 'Easy', nameAr: 'سهل', enemyIncome: 12, enemyStartCredits: 3000, damageMult: 0.8 },
        medium: { id: 'medium', name: 'Medium', nameAr: 'متوسط', enemyIncome: 25, enemyStartCredits: 5000, damageMult: 1.0 },
        hard: { id: 'hard', name: 'Hard', nameAr: 'صعب', enemyIncome: 45, enemyStartCredits: 8500, damageMult: 1.25 }
    },

    maps: [
        { id: 'desert_classic', name: 'Classic Desert', nameAr: 'الصحراء الكلاسيكية', width: 2200, height: 1600, ground: '#cfa96e', grid: 'rgba(120, 85, 42, 0.25)' }
    ],

    creditOptions: Array.of(2500, 5000, 10000, 20000),

    translations: {
        en: {
            langBtn: 'عربي',
            sell: 'Sell',
            repair: 'Repair',
            boxSelect: 'Box Select',
            selectAll: 'Select All',
            attack: 'Attack',
            holdFire: 'Hold Fire',
            fireFree: 'Fire Free',
            hold: 'Hold / Guard',
            selectedCount: 'Selected: ',
            rotateMsg: 'Please rotate your phone to Landscape mode to play',
            placeHint: 'Tap map to place: ',
            sellHint: 'Tap your building to sell (50% refund)',
            repairHint: 'Tap damaged building to repair',
            settingsTitle: 'Game Settings',
            lblFaction: 'Player Army:',
            lblLanguage: 'Language:',
            lblFullscreen: 'Display:',
            noCredits: 'Not enough credits!',
            noPower: 'Low power! Build a Power Plant first.',
            reqBuilding: 'Missing prerequisite building!',
            invalidSpot: 'Invalid spot! Too close to water, crystals, or buildings.',
            cantSellHQ: 'Cannot sell Command HQ!',
            soldMsg: 'Sold! Refunded $',
            repairedMsg: 'Building repaired!',
            noRepairNeeded: 'Building is already at full health.',
            capturedMsg: 'Engineer captured enemy building!',
            ceasefireOn: 'Hold Fire ON',
            ceasefireOff: 'Fire Free ON',
            targetLocked: 'Target locked!',
            gameTitle: 'Desert Command: Ages of War',
            btnVsAI: 'Play vs AI',
            btnOnline: '1v1 Online (Soon)',
            onlineSoonMsg: '1v1 Online mode is coming soon!',
            setupTitle: 'AI Match Setup',
            lblDifficulty: 'AI Difficulty:',
            lblMap: 'Map:',
            lblCredits: 'Starting Credits:',
            btnStartMatch: 'Start Battle',
            btnBack: 'Back'
        },
        ar: {
            langBtn: 'English',
            sell: 'بيع',
            repair: 'إصلاح',
            boxSelect: 'مربع اختيار',
            selectAll: 'تحديد الكل',
            attack: 'هجوم',
            holdFire: 'توقف النار',
            fireFree: 'إطلاق حر',
            hold: 'ثبات / مسك',
            selectedCount: 'المحدد: ',
            rotateMsg: 'يرجى تدوير الهاتف للوضع الأفقي للعب',
            placeHint: 'اضغط على الخريطة لوضع: ',
            sellHint: 'اضغط على مبنى تابع لك لبيعه (استرداد 50%)',
            repairHint: 'اضغط على مبنى متضرر لإصلاحه',
            settingsTitle: 'إعدادات اللعبة',
            lblFaction: 'جيش اللاعب:',
            lblLanguage: 'اللغة:',
            lblFullscreen: 'الشاشة:',
            noCredits: 'الرصيد غير كافٍ!',
            noPower: 'الطاقة غير كافية! ابنِ محطة طاقة أولاً.',
            reqBuilding: 'يتطلب بناء المبنى السابق أولاً!',
            invalidSpot: 'مكان غير صالح للبناء!',
            cantSellHQ: 'لا يمكن بيع المقر الرئيسي!',
            soldMsg: 'تم البيع واسترداد $',
            repairedMsg: 'تم إصلاح المبنى بنجاح!',
            noRepairNeeded: 'المبنى سليم بالكامل بالفعل.',
            capturedMsg: 'المهندس سيطر على مبنى العدو!',
            ceasefireOn: 'تم تفعيل وقف إطلاق النار',
            ceasefireOff: 'تم تفعيل الإطلاق الحر',
            targetLocked: 'تم تحديد الهدف للهجوم!',
            gameTitle: 'Desert Command: Ages of War',
            btnVsAI: 'لعب ضد الذكاء الاصطناعي',
            btnOnline: '1 ضد 1 أونلاين (قريباً)',
            onlineSoonMsg: 'طور 1 ضد 1 أونلاين قيد التطوير وقريباً!',
            setupTitle: 'إعدادات مواجهة الذكاء الاصطناعي',
            lblDifficulty: 'قوة الذكاء الاصطناعي:',
            lblMap: 'الخريطة:',
            lblCredits: 'فلوس البداية:',
            btnStartMatch: 'ابدأ المعركة',
            btnBack: 'رجوع'
        }
    },
    factions: {
        modern: {
            name: 'Modern Force',
            nameAr: 'الجيش الحديث',
            hq: { id: 'hq', name: 'Command HQ', nameAr: 'المقر الرئيسي', hp: 2000, size: 135, img: 'hq.png', icon: '🏛️' },
            buildings: [
                { id: 'power_plant', category: 'buildings', name: 'Power Plant', nameAr: 'محطة طاقة', cost: 400, power: 120, hp: 650, size: 88, img: 'power_plant.png', icon: '⚡', reqBuilding: null },
                { id: 'refinery', category: 'buildings', name: 'Ore Refinery', nameAr: 'مصفاة موارد', cost: 800, power: -30, hp: 900, size: 112, img: 'refinery.png', icon: '🏭', spawnsHarvester: true, reqBuilding: 'power_plant' },
                { id: 'barracks', category: 'buildings', name: 'Barracks', nameAr: 'ثكنة مشاة', cost: 500, power: -25, hp: 800, size: 96, img: 'barracks.png', icon: '⛺', reqBuilding: 'power_plant' },
                { id: 'war_factory', category: 'buildings', name: 'War Factory', nameAr: 'مصنع دبابات', cost: 1000, power: -50, hp: 1200, size: 120, img: 'war_factory.png', icon: '🏗️', reqBuilding: 'barracks' },
                { id: 'airfield', category: 'buildings', name: 'Air Support Pad', nameAr: 'مهبط طائرات', cost: 1200, power: -60, hp: 1000, size: 112, img: 'airfield.png', icon: '🚁', reqBuilding: 'war_factory' },
                { id: 'turret', category: 'defense', name: 'Laser Turret', nameAr: 'برج دفاع', cost: 600, power: -30, hp: 550, size: 64, range: 290, damage: 26, fireRate: 40, img: 'turret.png', icon: '🗼', reqBuilding: 'barracks' }
            ],
            infantry: [
                { id: 'rifleman', role: 'basic', name: 'Rifleman', nameAr: 'جندي مشاة', type: 'infantry', cost: 100, hp: 90, speed: 1.8, range: 170, damage: 10, fireRate: 28, size: 36, img: 'rifleman.png', icon: '🪖', reqBuilding: 'barracks' },
                { id: 'rocketeer', role: 'anti_tank', name: 'Rocketeer', nameAr: 'مضاد دبابات', type: 'infantry', cost: 250, hp: 120, speed: 1.5, range: 235, damage: 34, vsArmorMult: 1.8, fireRate: 60, size: 39, img: 'rocketeer.png', icon: '🚀', reqBuilding: 'barracks' },
                { id: 'engineer', role: 'engineer', name: 'Combat Engineer', nameAr: 'مهندس عسكري', type: 'infantry', cost: 350, hp: 85, speed: 1.7, range: 35, damage: 0, fireRate: 0, size: 37.5, img: 'engineer.png', icon: '🔧', isEngineer: true, reqBuilding: 'barracks' }
            ],
            vehicles: [
                { id: 'buggy', role: 'recon', name: 'Recon Buggy', nameAr: 'سيارة مدرعة', type: 'vehicle', cost: 300, hp: 200, speed: 3.3, range: 195, damage: 16, fireRate: 24, size: 54, img: 'buggy.png', icon: '🚙', reqBuilding: 'war_factory' },
                { id: 'tank', role: 'mbt', name: 'Battle Tank', nameAr: 'دبابة قتالية', type: 'vehicle', cost: 750, hp: 520, speed: 2.0, range: 240, damage: 45, fireRate: 52, size: 66, img: 'tank.png', icon: '🚜', reqBuilding: 'war_factory' },
                { id: 'mlrs', role: 'artillery', name: 'Vulcan MLRS', nameAr: 'راجمة صواريخ', type: 'vehicle', cost: 1100, hp: 340, speed: 1.5, range: 380, damage: 75, splash: 50, fireRate: 85, size: 69, img: 'mlrs.png', icon: '🚛', reqBuilding: 'war_factory' },
                { id: 'heli', role: 'air', name: 'Strike Helicopter', nameAr: 'مروحية هجومية', type: 'aircraft', cost: 1300, hp: 380, speed: 3.6, range: 250, damage: 38, fireRate: 32, size: 69, img: 'heli.png', icon: '🚁', reqBuilding: 'airfield' },
                { id: 'harvester', role: 'economy', name: 'Ore Harvester', nameAr: 'شاحنة حصاد', type: 'vehicle', cost: 600, hp: 450, speed: 2.1, range: 0, damage: 0, fireRate: 0, size: 63, img: 'harvester.png', icon: '🚚', isHarvester: true, reqBuilding: 'refinery' }
            ]
        },
        saladin: {
            name: 'Saladin Army',
            nameAr: 'جيش صلاح الدين',
            hq: { id: 'hq', name: 'Sultan Citadel', nameAr: 'قلعة السلطان', hp: 2200, size: 96, img: 'saladin_hq.png', icon: '🏰' },
            buildings: [
                { id: 'power_plant', category: 'buildings', name: 'Supply Camp', nameAr: 'معسكر إمداد', cost: 400, power: 120, hp: 650, size: 64, img: 'saladin_supply.png', icon: '⛺', reqBuilding: null },
                { id: 'refinery', category: 'buildings', name: 'Gold Treasury', nameAr: 'خزينة ذهب', cost: 800, power: -30, hp: 900, size: 78, img: 'saladin_treasury.png', icon: '🪙', spawnsHarvester: true, reqBuilding: 'power_plant' },
                { id: 'barracks', category: 'buildings', name: 'Infantry Tent', nameAr: 'ثكنة المقاتلين', cost: 500, power: -25, hp: 800, size: 68, img: 'saladin_barracks.png', icon: '⚔️', reqBuilding: 'power_plant' },
                { id: 'war_factory', category: 'buildings', name: 'Siege Workshop', nameAr: 'ورشة الحصار والإسطبل', cost: 1000, power: -50, hp: 1200, size: 84, img: 'saladin_workshop.png', icon: '🐎', reqBuilding: 'barracks' },
                { id: 'turret', category: 'defense', name: 'Watchtower', nameAr: 'برج رماة', cost: 600, power: -30, hp: 550, size: 46, range: 250, damage: 25, fireRate: 40, img: 'saladin_tower.png', icon: '🗼', reqBuilding: 'barracks' }
            ],
            infantry: [
                { id: 'swordsman', role: 'basic', name: 'Swordsman', nameAr: 'مقاتل مشاة', type: 'infantry', cost: 100, hp: 100, speed: 1.9, range: 45, damage: 16, fireRate: 25, size: 24, img: 'saladin_sword.png', icon: '🗡️', reqBuilding: 'barracks' },
                { id: 'naffatun', role: 'anti_tank', name: 'Greek Fire Archer', nameAr: 'رامي نفط وأسهم', type: 'infantry', cost: 250, hp: 115, speed: 1.6, range: 205, damage: 32, vsArmorMult: 1.8, fireRate: 55, size: 27, img: 'saladin_archer.png', icon: '🏹', reqBuilding: 'barracks' },
                { id: 'sapper', role: 'engineer', name: 'Siege Engineer', nameAr: 'مهندس حصار', type: 'infantry', cost: 350, hp: 90, speed: 1.7, range: 35, damage: 0, fireRate: 0, size: 25.5, img: 'saladin_engineer.png', icon: '🪜', isEngineer: true, reqBuilding: 'barracks' }
            ],
            vehicles: [
                { id: 'light_cavalry', role: 'recon', name: 'Light Cavalry', nameAr: 'فارس خفيف', type: 'vehicle', cost: 300, hp: 210, speed: 3.4, range: 160, damage: 18, fireRate: 26, size: 39, img: 'saladin_cavalry.png', icon: '🐎', reqBuilding: 'war_factory' },
                { id: 'heavy_knight', role: 'mbt', name: 'Mamluk Knight', nameAr: 'فارس ثقيل مدرع', type: 'vehicle', cost: 750, hp: 550, speed: 2.1, range: 90, damage: 55, fireRate: 45, size: 48, img: 'saladin_knight.png', icon: '🛡️', reqBuilding: 'war_factory' },
                { id: 'battering_ram', role: 'siege_tank', name: 'Armored Ram', nameAr: 'مدق حصار مدرع', type: 'vehicle', cost: 950, hp: 750, speed: 1.4, range: 60, damage: 90, fireRate: 65, size: 51, img: 'saladin_ram.png', icon: '🪵', reqBuilding: 'war_factory' },
                { id: 'trebuchet', role: 'artillery', name: 'Heavy Trebuchet', nameAr: 'منجنيق ثقيل', type: 'vehicle', cost: 1100, hp: 350, speed: 1.3, range: 350, damage: 80, splash: 50, fireRate: 90, size: 54, img: 'saladin_trebuchet.png', icon: '☄️', reqBuilding: 'war_factory' }
            ]
        }
    },

    extraAssets: []
};

(function registerExtraAssets() {
    const army = GAME_CONFIG.factions.modern;
    (GAME_CONFIG.extraAssets || []).forEach(entry => {
        if (!entry || !entry.file) return;
        const baseName = entry.file.replace(/\.png$/i, '');
        const kind = entry.kind || 'building';
        const list = kind === 'vehicle' ? army.vehicles : (kind === 'infantry' ? army.infantry : army.buildings);
        if (list.some(item => item.img === entry.file)) return;
        if (kind === 'building') {
            list.push({
                id: baseName,
                category: entry.category || 'buildings',
                name: entry.name || baseName,
                nameAr: entry.nameAr || baseName,
                cost: entry.cost || 600,
                power: entry.power || -20,
                hp: entry.hp || 750,
                size: entry.size || 96,
                img: entry.file,
                icon: entry.icon || '🏗️',
                reqBuilding: entry.reqBuilding !== undefined ? entry.reqBuilding : null
            });
        } else {
            list.push({
                id: baseName,
                role: entry.role || 'basic',
                name: entry.name || baseName,
                nameAr: entry.nameAr || baseName,
                type: kind,
                cost: entry.cost || (kind === 'vehicle' ? 500 : 150),
                hp: entry.hp || (kind === 'vehicle' ? 320 : 100),
                speed: entry.speed || (kind === 'vehicle' ? 2.2 : 1.7),
                range: entry.range || 200,
                damage: entry.damage || 22,
                fireRate: entry.fireRate || 42,
                size: entry.size || (kind === 'vehicle' ? 60 : 36),
                img: entry.file,
                icon: entry.icon || (kind === 'vehicle' ? '🚜' : '🪖'),
                reqBuilding: entry.reqBuilding !== undefined ? entry.reqBuilding : (kind === 'vehicle' ? 'war_factory' : 'barracks')
            });
        }
    });
})();
