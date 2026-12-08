const GAME_CONFIG = {
    mapWidth: 1600,
    mapHeight: 1600,
    startingCredits: 5000,
    startingPower: 100,
    
    catalog: {
        structures: [
            { id: 'power_plant', name: 'Power Plant', cost: 400, power: 50, hp: 500, size: 70 },
            { id: 'war_factory', name: 'War Factory', cost: 1000, power: -30, hp: 900, size: 90 },
            { id: 'turret', name: 'Defense Turret', cost: 600, power: -20, hp: 400, size: 45 }
        ],
        armor: [
            { id: 'scout_buggy', name: 'Recon Buggy', cost: 300, speed: 3.2, hp: 180, damage: 15, range: 160 },
            { id: 'heavy_tank', name: 'Heavy Tank', cost: 750, speed: 1.8, hp: 450, damage: 45, range: 210 },
            { id: 'rocket_truck', name: 'Rocket Truck', cost: 900, speed: 1.5, hp: 250, damage: 70, range: 300 }
        ]
    }
};
