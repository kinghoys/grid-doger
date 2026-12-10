/**
 * Balanced level progression:
 * - Calm onboarding in Lv 1-2 with slow, clearly telegraphed obstacles
 * - Gradual escalation of clusters, fire traps, crumbling floor, wall cannons, and weather
 * - High-altitude wispy mist clouds only appear in Lv 6+ so early levels stay 100% clear
 */
(function (global) {
  "use strict";

  const WEATHER_INFO = {
    clear: { label: "Clear Sky", icon: "🌤️", effect: "Normal Speed & Stamina" },
    sunny: { label: "Sunny Heat", icon: "☀️", effect: "Stamina Drains Quick!" },
    rain: { label: "Heavy Rain", icon: "🌧️", effect: "Rain Slows Movement!" },
    storm: { label: "Thunderstorm", icon: "⛈️", effect: "Slow + Lightning Strikes!" },
  };

  const HANDCRAFTED_LEVELS = [
    {
      level: 1,
      name: "Sky Citadel",
      subtitle: "Collect 2 Golden Stars! Grab the Shield for protection.",
      weather: "clear",
      gridSize: 7,
      starsRequired: 2,
      hasShield: true,
      dropInterval: 2.95,
      dropCluster: 1,
      dropWarnTime: 3.15,
      fireCount: 0,
      fireMeteors: false,
      fallingTilesInterval: 0,
      cannonInterval: 0,
      cannonWalls: 0,
      cannonSpeed: 3.8,
      lightningInterval: 0,
      mistCount: 0,
      mistOpacity: 0.0,
    },
    {
      level: 2,
      name: "Solar Scorch",
      subtitle: "Sunny Heat drains Stamina! Avoid Fire — it ignores Shield!",
      weather: "sunny",
      gridSize: 7,
      starsRequired: 2,
      hasShield: true,
      dropInterval: 2.75,
      dropCluster: 1,
      dropWarnTime: 2.95,
      fireCount: 2,
      fireMeteors: false,
      fallingTilesInterval: 0,
      cannonInterval: 0,
      cannonWalls: 0,
      cannonSpeed: 4.0,
      lightningInterval: 0,
      mistCount: 0,
      mistOpacity: 0.0,
    },
    {
      level: 3,
      name: "Monsoon Ruins",
      subtitle: "Rain slows movement & light mist drifts over crumbling tiles!",
      weather: "rain",
      gridSize: 8,
      starsRequired: 2,
      hasShield: true,
      dropInterval: 2.60,
      dropCluster: 1,
      dropWarnTime: 2.80,
      fireCount: 2,
      fireMeteors: true,
      fallingTilesInterval: 4.5,
      cannonInterval: 0,
      cannonWalls: 0,
      cannonSpeed: 4.1,
      lightningInterval: 0,
      mistCount: 1,
      mistOpacity: 0.28,
    },
    {
      level: 4,
      name: "Turret Bastion",
      subtitle: "Watch the outer wall turrets & red laser sights!",
      weather: "clear",
      gridSize: 8,
      starsRequired: 3,
      hasShield: true,
      dropInterval: 2.45,
      dropCluster: 2,
      dropWarnTime: 2.70,
      fireCount: 2,
      fireMeteors: false,
      fallingTilesInterval: 0,
      cannonInterval: 4.8,
      cannonWalls: 2,
      cannonSpeed: 4.0,
      lightningInterval: 0,
      mistCount: 2,
      mistOpacity: 0.34,
    },
    {
      level: 5,
      name: "Thunder Crossfire",
      subtitle: "4 wall cannons + light storm clouds + Lightning!",
      weather: "storm",
      gridSize: 8,
      starsRequired: 3,
      hasShield: true,
      dropInterval: 2.35,
      dropCluster: 2,
      dropWarnTime: 2.60,
      fireCount: 3,
      fireMeteors: true,
      fallingTilesInterval: 4.2,
      cannonInterval: 4.3,
      cannonWalls: 4,
      cannonSpeed: 4.3,
      lightningInterval: 5.2,
      mistCount: 2,
      mistOpacity: 0.42,
    },
    {
      level: 6,
      name: "Cloud Mist Maze",
      subtitle: "Drifting sky mist + sunny stamina drain!",
      weather: "sunny",
      gridSize: 9,
      starsRequired: 3,
      hasShield: true,
      dropInterval: 2.20,
      dropCluster: 2,
      dropWarnTime: 2.50,
      fireCount: 4,
      fireMeteors: true,
      fallingTilesInterval: 3.8,
      cannonInterval: 4.0,
      cannonWalls: 4,
      cannonSpeed: 4.5,
      lightningInterval: 0,
      mistCount: 3,
      mistOpacity: 0.46,
    },
    {
      level: 7,
      name: "Cloudburst Siege",
      subtitle: "Rainclouds drift across — dodge 3-block clusters!",
      weather: "rain",
      gridSize: 9,
      starsRequired: 3,
      hasShield: true,
      dropInterval: 2.05,
      dropCluster: 3,
      dropWarnTime: 2.40,
      fireCount: 4,
      fireMeteors: true,
      fallingTilesInterval: 3.5,
      cannonInterval: 3.7,
      cannonWalls: 4,
      cannonSpeed: 4.7,
      lightningInterval: 0,
      mistCount: 3,
      mistOpacity: 0.50,
    },
    {
      level: 8,
      name: "Tempest Shatter",
      subtitle: "Storm mist + lightning strikes + crumbling tiles!",
      weather: "storm",
      gridSize: 9,
      starsRequired: 4,
      hasShield: true,
      dropInterval: 1.95,
      dropCluster: 3,
      dropWarnTime: 2.30,
      fireCount: 5,
      fireMeteors: true,
      fallingTilesInterval: 3.1,
      cannonInterval: 3.4,
      cannonWalls: 4,
      cannonSpeed: 4.9,
      lightningInterval: 4.4,
      mistCount: 4,
      mistOpacity: 0.52,
    },
    {
      level: 9,
      name: "Blazing Zenith",
      subtitle: "Heat haze clouds + 4-wall firestorm!",
      weather: "sunny",
      gridSize: 10,
      starsRequired: 4,
      hasShield: true,
      dropInterval: 1.82,
      dropCluster: 4,
      dropWarnTime: 2.20,
      fireCount: 6,
      fireMeteors: true,
      fallingTilesInterval: 2.85,
      cannonInterval: 3.1,
      cannonWalls: 4,
      cannonSpeed: 5.1,
      lightningInterval: 0,
      mistCount: 4,
      mistOpacity: 0.55,
    },
    {
      level: 10,
      name: "Eye of the Storm",
      subtitle: "Final Overdrive — storm clouds & every sky hazard!",
      weather: "storm",
      gridSize: 10,
      starsRequired: 5,
      hasShield: true,
      dropInterval: 1.70,
      dropCluster: 4,
      dropWarnTime: 2.10,
      fireCount: 7,
      fireMeteors: true,
      fallingTilesInterval: 2.6,
      cannonInterval: 2.85,
      cannonWalls: 4,
      cannonSpeed: 5.3,
      lightningInterval: 3.8,
      mistCount: 4,
      mistOpacity: 0.55,
    },
  ];

  const TOTAL_CAMPAIGN_LEVELS = 100;

  const WORLDS = [
    { id: 1, name: "Sky Archipelago", start: 1, end: 20, icon: "🌤️" },
    { id: 2, name: "Solar & Monsoon", start: 21, end: 40, icon: "🌧️" },
    { id: 3, name: "Turret Bastion", start: 41, end: 60, icon: "💣" },
    { id: 4, name: "Scorching Tempest", start: 61, end: 80, icon: "⛈️" },
    { id: 5, name: "Omega Gauntlet", start: 81, end: 100, icon: "🔥" },
  ];

  const ISLAND_PREFIXES = [
    "Zephyr", "Azure", "Solar", "Nimbus", "Cobalt", "Aether", "Tempest",
    "Iron", "Crimson", "Volt", "Pyro", "Obsidian", "Prism", "Gale", "Zenith", "Omega",
  ];
  const ISLAND_SUFFIXES = [
    "Citadel", "Spire", "Bastion", "Atoll", "Sanctum", "Plateau",
    "Forge", "Vault", "Crossing", "Overlook", "Monolith", "Core",
  ];

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getWorldForLevel(lv) {
    for (const w of WORLDS) {
      if (lv >= w.start && lv <= w.end) return w;
    }
    return WORLDS[WORLDS.length - 1];
  }

  function getLevelConfig(levelNum) {
    const lv = Math.max(1, Math.floor(levelNum));
    if (lv <= HANDCRAFTED_LEVELS.length) {
      return Object.assign({ seed: lv * 9973, world: 1 }, HANDCRAFTED_LEVELS[lv - 1]);
    }

    // Deterministic per-level PRNG so every level 11..100+ is unique yet reproducible
    const rng = mulberry32(lv * 2654435761);
    const world = getWorldForLevel(lv);
    const t = Math.min(1, (lv - 10) / 90); // 0.0 -> 1.0 progression across Lv 11..100
    const extra = Math.max(0, lv - TOTAL_CAMPAIGN_LEVELS);

    const weathers = lv <= 20 ? ["clear", "sunny", "rain"] : ["clear", "sunny", "rain", "storm"];
    const w = weathers[(lv + Math.floor(rng() * 2)) % weathers.length];

    // Special challenge themes so consecutive levels feel distinct
    const themes = ["balanced", "cannons", "crumble", "inferno", "storm_surge"];
    const theme = lv === 100 ? "finale" : themes[(lv + Math.floor(rng() * 3)) % themes.length];

    const pIdx = Math.floor(rng() * ISLAND_PREFIXES.length);
    const sIdx = Math.floor(rng() * ISLAND_SUFFIXES.length);
    const name = lv === 100
      ? "Omega Citadel Finale"
      : (lv > TOTAL_CAMPAIGN_LEVELS ? `Sky Overdrive ${extra}` : `${ISLAND_PREFIXES[pIdx]} ${ISLAND_SUFFIXES[sIdx]}`);

    let gridSize = lv < 25 ? 8 : lv < 65 ? 9 : 10;
    let starsRequired = Math.min(8, 3 + Math.floor(t * 4) + (lv >= 95 ? 1 : 0) + Math.floor(extra / 6));
    let dropInterval = Math.max(1.15, 2.15 - t * 0.80 - extra * 0.015);
    let dropCluster = Math.min(7, 2 + Math.floor(t * 3.5) + (rng() > 0.6 ? 1 : 0));
    let dropWarnTime = Math.max(1.55, 2.40 - t * 0.70 - extra * 0.01);
    let fireCount = Math.min(10, Math.round(2 + t * 6.5) + (theme === "inferno" ? 2 : 0));
    let fallingTilesInterval = Math.max(1.85, 3.8 - t * 1.65 - (theme === "crumble" ? 0.30 : 0));
    let cannonWalls = lv < 22 ? 2 : 4;
    let cannonInterval = Math.max(2.15, 3.6 - t * 1.20 - (theme === "cannons" ? 0.30 : 0));
    let cannonSpeed = Math.min(6.2, 4.0 + t * 1.9 + extra * 0.04);
    let lightningInterval = w === "storm" || theme === "storm_surge"
      ? Math.max(2.8, 4.6 - t * 1.5)
      : 0;

    if (theme === "finale") {
      gridSize = 10;
      starsRequired = 7;
      cannonWalls = 4;
      fireCount = 8;
      lightningInterval = 3.0;
    }

    const mistCount = Math.min(4, 2 + Math.floor(t * 2.5));
    const mistOpacity = Math.min(0.55, 0.34 + t * 0.21);

    const themeHints = {
      balanced: `${WEATHER_INFO[w].label} — ${WEATHER_INFO[w].effect}`,
      cannons: "Heavy Crossfire — Watch the 4-Wall Turrets!",
      crumble: "Unstable Island — Keep Moving Off Cracked Tiles!",
      inferno: "Scorched Arena — Dodging Fire Beats Everything!",
      storm_surge: "Lightning Surge — Avoid Blue Arc Warnings!",
      finale: "Level 100 Finale — Conquer Every Sky Hazard!",
    };

    return {
      level: lv,
      world: world.id,
      seed: lv * 2654435761,
      name,
      subtitle: themeHints[theme],
      weather: w,
      gridSize,
      starsRequired,
      hasShield: true,
      dropInterval,
      dropCluster,
      dropWarnTime,
      fireCount,
      fireMeteors: true,
      fallingTilesInterval,
      cannonInterval,
      cannonWalls,
      cannonSpeed,
      lightningInterval,
      mistCount,
      mistOpacity,
    };
  }

  global.GameLevels = {
    TOTAL_CAMPAIGN_LEVELS,
    WORLDS,
    WEATHER_INFO,
    HANDCRAFTED_LEVELS,
    getWorldForLevel,
    getLevelConfig,
  };
})(window);
