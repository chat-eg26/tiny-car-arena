const GAME_CONFIG = {
    mapWidth: 1600,
    mapHeight: 1600,
    startingCredits: 5000,
    startingPower: 100,
    lang: 'en',
    translations: {
        en: {
            langBtn: 'عربي',
            buildingsTab: 'Buildings',
            unitsTab: 'Units',
            repairBtn: '🔧 Repair',
            boxSelectBtn: '⛶ BOX SELECT',
            selectAllBtn: 'SELECT ALL',
            attackBtn: 'ATTACK',
            holdBtn: 'HOLD',
            needBarracks: 'Build a Barracks first!',
            needFactory: 'Build a War Factory first!'
        },
        ar: {
            langBtn: 'English',
            buildingsTab: 'المباني',
            unitsTab: 'الوحدات',
            repairBtn: '🔧 إصلاح',
            boxSelectBtn: '⛶ تحديد مربع',
            selectAllBtn: 'تحديد الكل',
            attackBtn: 'هجوم',
            holdBtn: 'توقف',
            needBarracks: 'ابْنِ ثكنة جنود أولاً!',
            needFactory: 'ابْنِ مصنع دبابات أولاً!'
        }
    },
    catalog: {
        structures: [
            { id: 'power_plant', name: 'Power Plant', nameAr: 'محطة طاقة', cost: 400, power: 50, hp: 500, size: 70 },
            { id: 'barracks', name: 'Barracks', nameAr: 'ثكنة جنود', cost: 500, power: -15, hp: 600, size: 75 },
            { id: 'war_factory', name: 'War Factory', nameAr: 'مصنع دبابات', cost: 1000, power: -30, hp: 900, size: 90 },
            { id: 'turret', name: 'Defense Turret', nameAr: 'برج دفاعي', cost: 600, power: -20, hp: 400, size: 48 }
        ],
        armor: [
            { id: 'infantry', name: 'Rifle Soldier', nameAr: 'جندي مشاة', type: 'infantry', cost: 120, speed: 2.0, hp: 90, damage: 10, range: 130 },
            { id: 'scout_buggy', name: 'Recon Buggy', nameAr: 'عربة استطلاع', type: 'vehicle', cost: 300, speed: 3.2, hp: 180, damage: 15, range: 160 },
            { id: 'heavy_tank', name: 'Heavy Tank', nameAr: 'دبابة ثقيلة', type: 'vehicle', cost: 750, speed: 1.8, hp: 450, damage: 45, range: 210 },
            { id: 'rocket_truck', name: 'Rocket Truck', nameAr: 'راجمة صواريخ', type: 'vehicle', cost: 900, speed: 1.5, hp: 250, damage: 70, range: 300 },
            { id: 'heli', name: 'Attack Heli', nameAr: 'مروحية هجومية', type: 'air', cost: 1100, speed: 3.6, hp: 280, damage: 40, range: 240 }
        ]
    }
};
