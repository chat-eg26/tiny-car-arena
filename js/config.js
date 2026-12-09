const GAME_CONFIG = {
    mapWidth: 1600,
    mapHeight: 1600,
    startingCredits: 5000,
    startingPower: 50,
    lang: 'en',

    translations: {
        en: {
            langBtn: 'عربي',
            sell: '💲 Sell',
            hqBtn: '🏠 HQ',
            boxSelect: '⛶ BOX SELECT',
            selectAll: 'SELECT ALL',
            attack: 'ATTACK',
            holdFire: '🚫 HOLD FIRE',
            fireFree: '🔥 FIRE FREE',
            hold: 'HOLD',
            selectedCount: 'Selected: ',
            rotateMsg: 'Please rotate your phone to Landscape mode to play',
            placeHint: 'Tap on map to place: ',
            sellHint: 'Tap one of your buildings to sell (50% refund)',
            hqTitle: 'Command HQ - Build Structures',
            barracksTitle: 'Barracks - Train Infantry',
            factoryTitle: 'War Factory - Build Vehicles',
            noCredits: 'Not enough credits!',
            noPower: 'Not enough power! Build a Power Plant first.',
            reqPowerPlant: 'Requires a Power Plant first!',
            reqBarracks: 'Requires Barracks first!',
            reqFactory: 'Requires War Factory first!',
            invalidSpot: 'Cannot build here! Too close to another building or water.',
            cantSellHQ: 'Cannot sell Command HQ!',
            soldMsg: 'Building sold! Refunded $',
            ceasefireOn: 'Hold Fire ON: Units will not shoot',
            ceasefireOff: 'Fire Free: Units will engage enemies',
            targetLocked: 'Target locked!'
        },
        ar: {
            langBtn: 'English',
            sell: '💲 بيع',
            hqBtn: '🏠 المقر',
            boxSelect: '⛶ تحديد مربع',
            selectAll: 'تحديد الكل',
            attack: 'هجوم',
            holdFire: '🚫 وقف النار',
            fireFree: '🔥 السماح بالضرب',
            hold: 'توقف',
            selectedCount: 'المحدد: ',
            rotateMsg: 'يرجى تدوير الهاتف للوضع الأفقي للعب',
            placeHint: 'اضغط على الأرض لوضع: ',
            sellHint: 'اضغط على أي مبنى تابع لك لبيعه (استرداد 50%)',
            hqTitle: 'المقر الرئيسي - تشييد المباني',
            barracksTitle: 'ثكنة المشاة - تدريب الجنود',
            factoryTitle: 'مصنع الدبابات - تصنيع المركبات',
            noCredits: 'الرصيد غير كافٍ!',
            noPower: 'الطاقة غير كافية! ابنِ محطة طاقة أولاً.',
            reqPowerPlant: 'يجب بناء محطة طاقة أولاً!',
            reqBarracks: 'يجب بناء ثكنة المشاة أولاً!',
            reqFactory: 'يجب بناء مصنع الدبابات أولاً!',
            invalidSpot: 'مكان غير صالح للبناء! قريب من مبنى آخر أو ماء.',
            cantSellHQ: 'لا يمكن بيع المقر الرئيسي!',
            soldMsg: 'تم بيع المبنى واسترداد $',
            ceasefireOn: 'وقف إطلاق النار: الوحدات لن تضرب نهائياً',
            ceasefireOff: 'السماح بالضرب: الوحدات ستشتبك مع العدو',
            targetLocked: 'تم تحديد الهدف للهجوم!'
        }
    },

    catalog: {
        buildings: [
            { id: 'power_plant', name: 'Power Plant', nameAr: 'محطة طاقة', cost: 400, power: 100, hp: 600, size: 60, reqBuilding: null },
            { id: 'barracks', name: 'Barracks', nameAr: 'ثكنة مشاة', cost: 500, power: -25, hp: 800, size: 68, reqBuilding: 'power_plant' },
            { id: 'war_factory', name: 'War Factory', nameAr: 'مصنع دبابات', cost: 1000, power: -50, hp: 1200, size: 80, reqBuilding: 'barracks' },
            { id: 'turret', name: 'Defense Turret', nameAr: 'برج دفاع', cost: 600, power: -30, hp: 500, size: 42, range: 230, damage: 22, fireRate: 45, reqBuilding: 'barracks' }
        ],
        infantry: [
            { id: 'rifleman', name: 'Rifleman', nameAr: 'جندي مشاة', type: 'infantry', cost: 100, hp: 80, speed: 1.7, range: 140, damage: 8, fireRate: 30, size: 12 },
            { id: 'rocketeer', name: 'Rocketeer', nameAr: 'قاذف صواريخ', type: 'infantry', cost: 250, hp: 110, speed: 1.4, range: 190, damage: 25, fireRate: 65, size: 14 }
        ],
        armor: [
            { id: 'scout', name: 'Scout Buggy', nameAr: 'عربة استطلاع', type: 'vehicle', cost: 300, hp: 180, speed: 3.1, range: 160, damage: 14, fireRate: 28, size: 22 },
            { id: 'light_tank', name: 'Light Tank', nameAr: 'دبابة خفيفة', type: 'vehicle', cost: 600, hp: 380, speed: 2.1, range: 195, damage: 32, fireRate: 50, size: 28 },
            { id: 'heavy_tank', name: 'Heavy Tank', nameAr: 'دبابة ثقيلة', type: 'vehicle', cost: 1100, hp: 700, speed: 1.4, range: 220, damage: 60, fireRate: 75, size: 34 }
        ]
    }
};

