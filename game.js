/**
 * Grid Dodger 3D — Enhanced Edition
 * Features:
 *  - Adventure Mode (Lv 1-10+ with 1-3 Medal Ratings, Weather, Patterned Waves & Sweeping Cannons)
 *  - VS AI Battle Mode (10x10, First to 10 Stars OR Last Bot Standing, Mutual Shove + Spacebar Shockwave!)
 *  - Jagged 3D Lightning Bolts, Hit-Stop Micro-Freezes, 3D-to-2D Popups, Combo Multipliers & Bot Skins
 */
(function (global) {
  "use strict";

  const ACTIONS = {
    UP: [0, -1],
    DOWN: [0, 1],
    LEFT: [-1, 0],
    RIGHT: [1, 0],
  };

  const BOT_SKINS = [
    { id: "cyan", name: "Shadow Cyan", tier: "STARTER", perk: "Obsidian + Neon Cyan • Dual Ring", cost: 0, armorHex: 0x0f172a, trimHex: 0x22d3ee, ringHex: 0x38bdf8, accentHex: 0x0ea5e9, emissiveHex: 0x083344, trailHex: 0x22d3ee, metalness: 0.62, effect: "twin", swatch: "linear-gradient(135deg,#0f172a 22%,#0ea5e9 62%,#67e8f9 100%)" },
    { id: "cyber", name: "Cyber Neon", tier: "CYBER", perk: "Carbon + Hot Pink & Cyan Aura", cost: 80, armorHex: 0x111827, trimHex: 0xec4899, ringHex: 0xf43f5e, accentHex: 0x22d3ee, emissiveHex: 0x500724, trailHex: 0x22d3ee, metalness: 0.65, effect: "twin", swatch: "linear-gradient(135deg,#111827 20%,#ec4899 60%,#22d3ee 100%)" },
    { id: "gold", name: "Solar Eclipse", tier: "ECLIPSE", perk: "Jet Black + Gold Halo & Embers", cost: 150, armorHex: 0x09090b, trimHex: 0xfacc15, ringHex: 0xf59e0b, accentHex: 0xfef08a, emissiveHex: 0x451a03, trailHex: 0xfacc15, metalness: 0.72, effect: "halo", swatch: "linear-gradient(135deg,#09090b 22%,#d97706 60%,#fef08a 100%)" },
    { id: "emerald", name: "Toxic Viper", tier: "VENOM", perk: "Dark Moss + Acid Lime Vortex", cost: 240, armorHex: 0x07130d, trimHex: 0x84cc16, ringHex: 0x10b981, accentHex: 0xa3e635, emissiveHex: 0x064e3b, trailHex: 0x84cc16, metalness: 0.60, effect: "vortex", swatch: "linear-gradient(135deg,#07130d 22%,#10b981 60%,#bef264 100%)" },
    { id: "violet", name: "Phantom Void", tier: "SPECTRAL", perk: "Abyss Indigo + Violet-Cyan Rift", cost: 350, armorHex: 0x0b081d, trimHex: 0xa855f7, ringHex: 0xd946ef, accentHex: 0x38bdf8, emissiveHex: 0x3b0764, trailHex: 0xd946ef, metalness: 0.65, effect: "twin", swatch: "linear-gradient(135deg,#0b081d 22%,#a855f7 60%,#38bdf8 100%)" },
    { id: "inferno", name: "Ash & Ember", tier: "MAGMA", perk: "Charcoal + Magma Red & Gold", cost: 480, armorHex: 0x18100e, trimHex: 0xf97316, ringHex: 0xef4444, accentHex: 0xfacc15, emissiveHex: 0x450a0a, trailHex: 0xf97316, metalness: 0.64, effect: "vortex", swatch: "linear-gradient(135deg,#18100e 22%,#ef4444 60%,#facc15 100%)" },
    { id: "crimson", name: "Crimson Oni", tier: "RONIN", perk: "Matte Black + Crimson & Gold", cost: 620, armorHex: 0x09090b, trimHex: 0xe11d48, ringHex: 0xf43f5e, accentHex: 0xfbbf24, emissiveHex: 0x4c0519, trailHex: 0xe11d48, metalness: 0.68, effect: "halo", swatch: "linear-gradient(135deg,#09090b 22%,#e11d48 62%,#fbbf24 100%)" },
    { id: "storm", name: "Storm Surge", tier: "TEMPEST", perk: "Storm Navy + Electric Blue-Gold", cost: 780, armorHex: 0x0a1324, trimHex: 0x3b82f6, ringHex: 0x38bdf8, accentHex: 0xfef08a, emissiveHex: 0x172554, trailHex: 0x38bdf8, metalness: 0.66, effect: "twin", swatch: "linear-gradient(135deg,#0a1324 22%,#2563eb 60%,#fef08a 100%)" },
    { id: "amethyst", name: "Dark Amethyst", tier: "CRYSTAL", perk: "Plum Black + Teal & Lavender", cost: 920, armorHex: 0x120a21, trimHex: 0x2dd4bf, ringHex: 0xc084fc, accentHex: 0x5eead4, emissiveHex: 0x2e1065, trailHex: 0x2dd4bf, metalness: 0.64, effect: "vortex", swatch: "linear-gradient(135deg,#120a21 22%,#a855f7 60%,#5eead4 100%)" },
    { id: "obsidian", name: "Omega Prism", tier: "MYTHIC", perk: "Midnight Titanium + RGB Prism", cost: 1200, armorHex: 0x090d16, trimHex: 0x38bdf8, ringHex: 0xfde047, accentHex: 0xec4899, emissiveHex: 0x1e1b4b, trailHex: 0xfde047, metalness: 0.78, effect: "prism", swatch: "linear-gradient(135deg,#090d16 15%,#38bdf8 45%,#ec4899 75%,#facc15 100%)" },
  ];
  global.BOT_SKINS = BOT_SKINS;

  const BOT_PETS = [
    { id: "none", name: "Solo Mode", tier: "DEFAULT", perk: "No Companion", cost: 0, ringHex: 0x475569, accentHex: 0x64748b, flying: true, scoreMult: 1.0, stamBonus: 0, startShield: false, swatch: "linear-gradient(135deg,#1e293b,#475569)" },
    { id: "bit", name: "Sky Parrot", tier: "SCOUT", perk: "Animated 3D Parrot • +15% Stamina Regen", cost: 100, glb: "models/pet_parrot.glb", size: 0.98, tintHex: null, ringHex: 0x38bdf8, accentHex: 0x22d3ee, flying: true, scoreMult: 1.0, stamBonus: 8, startShield: false, swatch: "linear-gradient(135deg,#0f172a 15%,#22d3ee 60%,#facc15 100%)" },
    { id: "sparky", name: "Ember Fox", tier: "RARE", perk: "Animated 3D Fox • +25% Star Score", cost: 250, glb: "models/pet_fox.glb", size: 0.94, tintHex: null, ringHex: 0xf97316, accentHex: 0xfacc15, flying: false, scoreMult: 1.25, stamBonus: 0, startShield: false, swatch: "linear-gradient(135deg,#18100e 15%,#f97316 65%,#fde047 100%)" },
    { id: "starling", name: "Neon Flamingo", tier: "EPIC", perk: "Animated 3D Flamingo • +25% Stamina & Score", cost: 450, glb: "models/pet_flamingo.glb", size: 1.06, tintHex: null, ringHex: 0xec4899, accentHex: 0xf472b6, flying: true, scoreMult: 1.25, stamBonus: 12, startShield: false, swatch: "linear-gradient(135deg,#1e1024 15%,#ec4899 65%,#fbcfe8 100%)" },
    { id: "chrono", name: "Storm Stork", tier: "LEGENDARY", perk: "Animated 3D Stork • +40% Score & Shield Grace", cost: 750, glb: "models/pet_stork.glb", size: 1.08, tintHex: 0x1e293b, ringHex: 0xa855f7, accentHex: 0x38bdf8, flying: true, scoreMult: 1.40, stamBonus: 12, extraInvuln: 0.5, startShield: false, swatch: "linear-gradient(135deg,#0d0921 15%,#a855f7 60%,#38bdf8 100%)" },
    { id: "phoenix", name: "Shadow Steed", tier: "MYTHIC", perk: "Animated 3D Steed • Start with Shield +50% Score", cost: 1000, glb: "models/pet_horse.glb", size: 1.14, tintHex: 0x1e1b4b, emissiveHex: 0xf59e0b, ringHex: 0xfde047, accentHex: 0xf43f5e, flying: false, scoreMult: 1.50, stamBonus: 15, extraInvuln: 0.4, startShield: true, swatch: "linear-gradient(135deg,#09090b 15%,#e11d48 55%,#facc15 100%)" },
  ];
  global.BOT_PETS = BOT_PETS;

  const WEATHER_PALETTES = {
    clear: {
      top: 0x090f20, horizon: 0x162d4c, bottom: 0x070d1a,
      cloud: 0x64748b, sunColor: 0xf8fafc, sunIntensity: 1.12,
      fogColor: 0x102036, fogDensity: 0.0085, sunDisc: 0.35,
    },
    sunny: {
      top: 0x1e293b, horizon: 0xb45309, bottom: 0x1c140e,
      cloud: 0xd97706, sunColor: 0xfef08a, sunIntensity: 1.18,
      fogColor: 0x3b2618, fogDensity: 0.008, sunDisc: 0.65,
    },
    rain: {
      top: 0x0a111f, horizon: 0x243447, bottom: 0x060b14,
      cloud: 0x475569, sunColor: 0xe2e8f0, sunIntensity: 0.96,
      fogColor: 0x172334, fogDensity: 0.010, sunDisc: 0.05,
    },
    storm: {
      top: 0x040712, horizon: 0x1a1640, bottom: 0x040710,
      cloud: 0x334155, sunColor: 0xdbeafe, sunIntensity: 0.94,
      fogColor: 0x0c1324, fogDensity: 0.010, sunDisc: 0.0,
    },
  };

  function makeWarningTex(kind) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");

    const isFire = kind === "fire";
    const isBolt = kind === "lightning";
    const glow = isBolt
      ? "rgba(56, 189, 248, 0.72)"
      : isFire
      ? "rgba(255, 95, 0, 0.74)"
      : "rgba(239, 68, 68, 0.62)";

    const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    g.addColorStop(0, glow);
    g.addColorStop(0.75, isBolt ? "rgba(14,165,233,0.22)" : isFire ? "rgba(234,88,12,0.26)" : "rgba(220,38,38,0.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(4, 4, 248, 248);

    // Crisp outer perimeter outline + bright corner brackets for instant peripheral readability
    ctx.strokeStyle = isBolt ? "#7dd3fc" : isFire ? "#fb923c" : "#ff4d6d";
    ctx.lineWidth = 14;
    ctx.strokeRect(11, 11, 234, 234);

    ctx.strokeStyle = isBolt ? "#e0f2fe" : isFire ? "#fef08a" : "#ffe4e6";
    ctx.lineWidth = 6;
    const cLen = 42;
    for (const [cx, cy, sx, sy] of [[12, 12, 1, 1], [244, 12, -1, 1], [12, 244, 1, -1], [244, 244, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * cLen, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * cLen);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(128, 60);
    ctx.lineTo(192, 180);
    ctx.lineTo(64, 180);
    ctx.closePath();
    ctx.lineWidth = 10;
    ctx.strokeStyle = isBolt ? "#e0f2fe" : isFire ? "#fef08a" : "#fecaca";
    ctx.fillStyle = isBolt
      ? "rgba(14, 165, 233, 0.85)"
      : isFire
      ? "rgba(234, 88, 12, 0.88)"
      : "rgba(220, 38, 38, 0.80)";
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.font = "bold 54px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isBolt ? "⚡" : isFire ? "🔥" : "!", 128, 140);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function makeTileTopTex() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");

    // Deep obsidian metallic gradient plate
    const bg = ctx.createRadialGradient(128, 128, 14, 128, 128, 175);
    bg.addColorStop(0, "#1d314b");
    bg.addColorStop(0.7, "#111f33");
    bg.addColorStop(1, "#0a1424");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    // Outer neon bevel border
    ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
    ctx.lineWidth = 7;
    ctx.strokeRect(7, 7, 242, 242);

    // Recessed inner cyber panel groove
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(28, 28, 200, 200);

    // Subtle corner L-brackets & glowing corner nodes
    ctx.strokeStyle = "rgba(125, 211, 252, 0.75)";
    ctx.lineWidth = 3;
    const arm = 22;
    for (const [cx, cy, dx, dy] of [[18, 18, 1, 1], [238, 18, -1, 1], [18, 238, 1, -1], [238, 238, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * arm, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * arm);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(125, 211, 252, 0.85)";
    for (const [rx, ry] of [[24, 24], [232, 24], [24, 232], [232, 232]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 3.8, 0, Math.PI * 2); ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function normalizeModel(root, targetHeight) {
    const wrapper = new THREE.Group();
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetHeight / maxDim;
    root.scale.setScalar(scale);
    root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.isSkinnedMesh) obj.frustumCulled = false;
      }
    });
    wrapper.add(root);
    return wrapper;
  }

  function createSkyDome() {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color(0x0f172a) },
        uHorizonColor: { value: new THREE.Color(0x1e3a5f) },
        uBottomColor: { value: new THREE.Color(0x0b1628) },
        uSunDir: { value: new THREE.Vector3(0.35, 0.65, -0.55).normalize() },
        uSunDisc: { value: 0.35 },
        uFlash: { value: 0.0 },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uBottomColor;
        uniform vec3 uSunDir;
        uniform float uSunDisc;
        uniform float uFlash;
        varying vec3 vWorldDir;
        void main() {
          float h = vWorldDir.y;
          vec3 col = mix(uHorizonColor, uTopColor, smoothstep(0.0, 0.68, max(h, 0.0)));
          col = mix(col, uBottomColor, smoothstep(0.0, 0.45, max(-h, 0.0)));
          float sunAmt = max(dot(normalize(vWorldDir), uSunDir), 0.0);
          col += vec3(1.0, 0.92, 0.72) * pow(sunAmt, 24.0) * 0.45 * uSunDisc;
          col += vec3(1.0, 0.98, 0.88) * smoothstep(0.996, 0.9992, sunAmt) * 0.7 * uSunDisc;
          col += vec3(0.75, 0.88, 1.0) * uFlash;
          gl_FragColor = vec4(col, 1.0);
          #include <encodings_fragment>
        }
      `,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(115, 32, 24), mat);
    dome.frustumCulled = false;
    return { dome, mat };
  }

  function createJaggedBoltMesh(wx, wz) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });

    let px = 0, py = 14.0, pz = 0;
    const segs = 7;
    for (let i = 1; i <= segs; i++) {
      const ny = 14.0 - (i / segs) * 14.0;
      const nx = i === segs ? 0 : (Math.random() - 0.5) * 1.6;
      const nz = i === segs ? 0 : (Math.random() - 0.5) * 1.6;

      const p1 = new THREE.Vector3(px, py, pz);
      const p2 = new THREE.Vector3(nx, ny, nz);
      const len = p1.distanceTo(p2);
      const segMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, len, 6), mat);
      segMesh.position.copy(p1).add(p2).multiplyScalar(0.5);
      segMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      g.add(segMesh);

      if (i >= 2 && i <= 5 && Math.random() < 0.65) {
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.8, 5), coreMat);
        branch.position.set(nx + (Math.random() - 0.5) * 0.7, ny - 0.5, nz + (Math.random() - 0.5) * 0.7);
        branch.rotation.z = (Math.random() - 0.5) * 1.1;
        g.add(branch);
      }
      px = nx; py = ny; pz = nz;
    }

    const groundRing = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.85, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.05;
    g.add(groundRing);

    g.position.set(wx, 0, wz);
    return g;
  }

  function applySkinToGLB(glbRoot, skin) {
    if (!glbRoot || !skin) return;
    let meshIdx = 0;
    const darkCol = new THREE.Color(skin.armorHex);
    const trimCol = new THREE.Color(skin.trimHex);
    const accentCol = new THREE.Color(skin.accentHex);

    glbRoot.traverse((obj) => {
      if (obj.isMesh && obj.material && obj.userData.origColor) {
        const mod = meshIdx % 3;
        meshIdx++;
        obj.material.color.copy(obj.userData.origColor);
        if (mod === 1) {
          obj.material.color.lerp(trimCol, 0.78);
          obj.material.emissive = trimCol.clone();
          obj.material.emissiveIntensity = 0.45;
          obj.material.metalness = 0.35;
        } else if (mod === 2) {
          obj.material.color.lerp(darkCol, 0.70).lerp(accentCol, 0.25);
          obj.material.emissive = new THREE.Color(skin.emissiveHex);
          obj.material.emissiveIntensity = 0.35;
          obj.material.metalness = skin.metalness ?? 0.65;
        } else {
          obj.material.color.lerp(darkCol, 0.84);
          obj.material.emissive = new THREE.Color(skin.emissiveHex);
          obj.material.emissiveIntensity = 0.22;
          obj.material.metalness = skin.metalness ?? 0.65;
        }
        obj.material.needsUpdate = true;
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Main 3D Game Controller
  // ---------------------------------------------------------------------------
  class StarQuestGame {
    constructor(canvas, uiCallbacks) {
      this.canvas = canvas;
      this.ui = uiCallbacks;

      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.NoToneMapping;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x162944, 0.008);
      this.scene.environment = null;

      this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 220);
      this.defaultYaw = 0.0;
      this.defaultPitch = 0.74;
      this.camYaw = this.defaultYaw;
      this.camPitch = this.defaultPitch;
      this.camDist = 17;

      this._setupSkyAndLights();
      this._setupClouds();
      this._setupRainAndMotes();
      this._setupMaterials();

      this.boardGroup = new THREE.Group();
      this.wallsGroup = new THREE.Group();
      this.islandGroup = new THREE.Group();
      this.skyIsletsGroup = new THREE.Group();
      this.skyIslets = [];
      this.hazardsGroup = new THREE.Group();
      this.cannonsGroup = new THREE.Group();
      this.itemsGroup = new THREE.Group();
      this.fxGroup = new THREE.Group();
      this.scene.add(
        this.skyIsletsGroup,
        this.islandGroup,
        this.boardGroup,
        this.wallsGroup,
        this.cannonsGroup,
        this.itemsGroup,
        this.hazardsGroup,
        this.fxGroup
      );

      this.models = {};
      this.petGLBs = {};
      this.rivalGLTFs = {};
      this.petMixer = null;
      this.currentSkinId = "cyan";
      this.currentPetId = "none";
      this.playerBot = this._createBotActor(0x22d3ee, false);
      this.rivalBot = this._createBotActor(0xf43f5e, true);
      this.rivalBot.group.visible = false;
      this.petRig = this._createPetRig();
      this.petRig.group.visible = false;
      this.scene.add(this.playerBot.group, this.rivalBot.group, this.petRig.group);

      this.gameMode = "adventure";
      this.vsSubMode = "stars";
      this.endlessWave = 1;
      this.endlessWaveTimer = 0;
      this.state = "menu";
      this.showcaseMode = false;
      this.showcaseYawOffset = 0;
      this.showcaseEmoteUntil = 0;
      this.heldDir = null;
      this.levelCfg = global.GameLevels.getLevelConfig(1);
      this.rivalTimer = 0;
      this.vsTargetStars = 10;
      this.rivalStepCd = 0.28;
      this.rivalHopDur = 0.19;
      this.rivalAggroTimer = 0;
      this.rivalHuntCountdown = 1;
      this.rivalShockwaves = 1;
      this.rivalShockCooldown = 0;
      this.vsAiTier = "normal";

      this.tiles = [];
      this.player = this._makeActorState(1, 5);
      this.rival = this._makeActorState(8, 1);

      this.stars = [];
      this.collectingStars = [];
      this.starsCollected = 0;
      this.rivalStars = 0;
      this.shieldPos = null;
      this.shieldMesh = null;
      this.shieldBreaks = 0;

      this.comboCount = 0;
      this.comboTimer = 0;
      this.closeCallCooldown = 0;
      this.shockwaveCharges = 1;
      this.shockwaveRings = [];
      this._pendingEnd = null;
      this._endZoomTarget = null;

      this.drops = [];
      this.fires = [];
      this.cannons = [];
      this.cannonBalls = [];
      this.cannonQueue = []; // For choreographed sweeping volleys
      this.lightningStrikes = [];
      this.particles = [];

      this.dropTimer = 0;
      this.tileFallTimer = 0;
      this.cannonTimer = 0;
      this.lightningTimer = 0;
      this.patternCounter = 0;
      this.skyFlash = 0;
      this.elapsed = 0;
      this.score = 0;
      this.shakeTime = 0;
      this.hitStopTimer = 0;

      this._bindCameraControls();
      this._preloadGLBModels();
      this.loadLevel(1, false);

      this._lastFrame = performance.now();
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    _makeActorState(gx, gy) {
      return {
        gx, gy,
        fromX: 0, fromZ: 0,
        toX: 0, toZ: 0,
        moveT: 1,
        yaw: 0,
        hasShield: false,
        invuln: 0,
        stamina: 100,
        fatigued: false,
        fallingPit: false,
        pitY: 0,
        deathKnock: null,
        tileChecked: true,
        queuedMove: null,
        pushCooldown: 0,
        landSquash: 0,
        alive: true,
      };
    }

    _setupSkyAndLights() {
      const { dome, mat } = createSkyDome();
      this.skyDome = dome;
      this.skyMat = mat;
      this.scene.add(dome);

      this.ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
      this.scene.add(this.ambientLight);

      this.hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.65);
      this.scene.add(this.hemiLight);

      this.dirLight = new THREE.DirectionalLight(0xffffff, 1.05);
      this.dirLight.position.set(10, 24, 12);
      this.dirLight.castShadow = true;
      this.dirLight.shadow.mapSize.set(2048, 2048);
      const d = 14;
      this.dirLight.shadow.camera.left = -d;
      this.dirLight.shadow.camera.right = d;
      this.dirLight.shadow.camera.top = d;
      this.dirLight.shadow.camera.bottom = -d;
      this.scene.add(this.dirLight);

      this.cyanRim = new THREE.PointLight(0x38bdf8, 0.9, 34);
      this.cyanRim.position.set(0, 6, -10);
      this.scene.add(this.cyanRim);

      this.lightningLight = new THREE.PointLight(0xbae6fd, 0, 70);
      this.lightningLight.position.set(0, 18, 0);
      this.scene.add(this.lightningLight);

      // Subtle atmospheric twilight starfield high above arena
      const starPos = new Float32Array(180 * 3);
      for (let i = 0; i < 180; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = 0.25 + Math.random() * 1.1;
        const r = 88;
        starPos[i * 3] = r * Math.cos(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = r * Math.sin(phi);
        starPos[i * 3 + 2] = r * Math.cos(phi) * Math.sin(theta);
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
      this.skyStars = new THREE.Points(
        sGeo,
        new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.45, transparent: true, opacity: 0.65 })
      );
      this.scene.add(this.skyStars);
    }

    _setupClouds() {
      this.cloudsGroup = new THREE.Group();
      this.mistGroup = new THREE.Group();
      this.scene.add(this.cloudsGroup, this.mistGroup);
      this.clouds = [];
      this.mistClouds = [];
      this.cloudMat = new THREE.MeshLambertMaterial({
        color: 0x64748b,
        emissive: 0x1e293b,
        emissiveIntensity: 0.28,
        transparent: true,
        opacity: 0.88,
      });
      this.mistMat = new THREE.MeshLambertMaterial({
        color: 0x94a3b8,
        emissive: 0x475569,
        emissiveIntensity: 0.30,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });

      const puffGeo = new THREE.IcosahedronGeometry(1.0, 2);
      for (let i = 0; i < 28; i++) {
        const cg = new THREE.Group();
        const puffs = 3 + (i % 4);
        for (let p = 0; p < puffs; p++) {
          const m = new THREE.Mesh(puffGeo, this.cloudMat);
          const rx = (p - (puffs - 1) * 0.5) * 1.45;
          const ry = (p % 2 === 0 ? 0.30 : -0.1) + Math.random() * 0.20;
          const rz = (Math.random() - 0.5) * 1.1;
          const s = 1.2 + Math.random() * 1.2;
          m.position.set(rx, ry, rz);
          m.scale.set(s * 1.35, s * 0.68, s);
          cg.add(m);
        }

        const isBehind = i < 14;
        const x = (Math.random() - 0.5) * 68;
        const y = isBehind ? (-1.5 + Math.random() * 7) : (-7.8 - Math.random() * 7.5);
        const z = isBehind ? (-14 - Math.random() * 24) : ((Math.random() - 0.5) * 38);
        cg.position.set(x, y, z);
        cg.scale.setScalar(0.95 + Math.random() * 1.0);
        this.cloudsGroup.add(cg);

        this.clouds.push({
          group: cg,
          speed: 0.55 + Math.random() * 0.9,
          bobPhase: Math.random() * Math.PI * 2,
        });
      }

      for (let i = 0; i < 4; i++) {
        const mg = new THREE.Group();
        for (let p = 0; p < 3; p++) {
          const m = new THREE.Mesh(puffGeo, this.mistMat);
          m.position.set((p - 1) * 1.0, (p % 2) * 0.15, (p === 1 ? 0.35 : -0.25));
          const sc = 0.92 + (p % 2) * 0.22;
          m.scale.set(sc * 1.2, sc * 0.38, sc * 1.0);
          mg.add(m);
        }
        mg.position.set(-12 + i * 7.5, 1.85 + (i % 2) * 0.30, -2.5 + (i % 3) * 2.4);
        mg.visible = false;
        this.mistGroup.add(mg);
        this.mistClouds.push({ group: mg, speed: 1.25 + (i % 3) * 0.30 });
      }
      this.mistGroup.visible = true;
    }

    _setupRainAndMotes() {
      const rainCount = 380;
      const rainPos = new Float32Array(rainCount * 6);
      for (let i = 0; i < rainCount; i++) {
        const rx = (Math.random() - 0.5) * 26;
        const ry = Math.random() * 18;
        const rz = (Math.random() - 0.5) * 26;
        rainPos[i * 6] = rx; rainPos[i * 6 + 1] = ry; rainPos[i * 6 + 2] = rz;
        rainPos[i * 6 + 3] = rx - 0.14; rainPos[i * 6 + 4] = ry - 0.85; rainPos[i * 6 + 5] = rz + 0.08;
      }
      const rainGeo = new THREE.BufferGeometry();
      rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
      this.rainLines = new THREE.LineSegments(
        rainGeo,
        new THREE.LineBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55 })
      );
      this.rainLines.visible = false;
      this.scene.add(this.rainLines);

      const moteCount = 90;
      const motePos = new Float32Array(moteCount * 3);
      for (let i = 0; i < moteCount; i++) {
        motePos[i * 3] = (Math.random() - 0.5) * 20;
        motePos[i * 3 + 1] = Math.random() * 10 - 2;
        motePos[i * 3 + 2] = (Math.random() - 0.5) * 20;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
      this.sunMotes = new THREE.Points(
        moteGeo,
        new THREE.PointsMaterial({ color: 0xfde047, size: 0.18, transparent: true, opacity: 0.72 })
      );
      this.sunMotes.visible = false;
      this.scene.add(this.sunMotes);
    }

    _setupMaterials() {
      this.warnNormalTex = makeWarningTex("normal");
      this.warnFireTex = makeWarningTex("fire");
      this.warnBoltTex = makeWarningTex("lightning");
      this.warnPlaneGeo = new THREE.PlaneGeometry(0.92, 0.92);
      this.warnEdgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.92, 0.92, 0.014));
      this.warnRingGeo = new THREE.RingGeometry(0.35, 0.44, 24);
      this.tileTopTex = makeTileTopTex();
    }

    _createTileWarning(wx, wz, kind, yOffset = 0.022) {
      const tex = kind === "lightning"
        ? this.warnBoltTex
        : (kind === "fire" ? this.warnFireTex : this.warnNormalTex);
      const baseHex = kind === "lightning" ? 0x38bdf8 : (kind === "fire" ? 0xf97316 : 0xff3b5c);

      const warn = new THREE.Mesh(
        this.warnPlaneGeo,
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.95, depthWrite: false })
      );
      warn.rotation.x = -Math.PI / 2;
      warn.position.set(wx, yOffset, wz);

      const edgeMat = new THREE.LineBasicMaterial({ color: baseHex, transparent: true, opacity: 0.96 });
      const edgeOutline = new THREE.LineSegments(this.warnEdgeGeo, edgeMat);
      edgeOutline.position.z = 0.01;
      warn.add(edgeOutline);

      const ringMat = new THREE.MeshBasicMaterial({
        color: baseHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      });
      const innerRing = new THREE.Mesh(this.warnRingGeo, ringMat);
      innerRing.position.z = 0.015;
      warn.add(innerRing);

      warn.userData = { baseHex, edgeOutline, edgeMat, innerRing, ringMat };
      return warn;
    }

    _updateTileWarning(warn, frac, now) {
      const ud = warn && warn.userData;
      if (!ud || !ud.innerRing) return;
      const ringScale = 0.16 + frac * 0.88;
      ud.innerRing.scale.set(ringScale, ringScale, 1);

      const imminent = frac <= 0.24;
      const flash = imminent && Math.floor(now / 65) % 2 === 0;
      const outlineHex = flash ? 0xffffff : (frac <= 0.48 && ud.baseHex === 0xff3b5c ? 0xff1e42 : ud.baseHex);
      ud.edgeMat.color.setHex(outlineHex);
      ud.ringMat.color.setHex(flash ? 0xfef08a : outlineHex);
      ud.edgeMat.opacity = imminent ? 1.0 : (0.72 + (1 - frac) * 0.28);
      const edgeScale = imminent && flash ? 1.04 : 1.0;
      ud.edgeOutline.scale.set(edgeScale, edgeScale, 1);
      warn.material.opacity = imminent ? (flash ? 1.0 : 0.85) : 0.92;
    }

    _createBotActor(ringHex, isRival) {
      const group = new THREE.Group();
      const bodyPivot = new THREE.Group();
      group.add(bodyPivot);

      const fallback = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.20, 0.7, 16),
        new THREE.MeshStandardMaterial({ color: isRival ? 0xf43f5e : 0xf8fafc, roughness: 0.25 })
      );
      fallback.position.y = 0.4;
      bodyPivot.add(fallback);

      const shieldBubble = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 24, 18),
        new THREE.MeshPhongMaterial({
          color: ringHex,
          emissive: isRival ? 0xe11d48 : 0x0ea5e9,
          emissiveIntensity: 0.55,
          transparent: true,
          opacity: 0.25,
          shininess: 110,
          depthWrite: false,
        })
      );
      shieldBubble.position.y = 0.58;
      const hexCage = new THREE.LineSegments(
        new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.73, 1)),
        new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.44 })
      );
      shieldBubble.add(hexCage);
      shieldBubble.visible = false;
      group.add(shieldBubble);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.30, 0.46, 24),
        new THREE.MeshBasicMaterial({
          color: ringHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      group.add(ring);

      const auraGroup = new THREE.Group();
      auraGroup.position.y = 0.58;

      const auraRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.58, 0.022, 8, 32),
        new THREE.MeshBasicMaterial({ color: ringHex, transparent: true, opacity: 0.85 })
      );
      auraRing.rotation.x = Math.PI * 0.40;

      const auraRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.64, 0.018, 8, 32),
        new THREE.MeshBasicMaterial({ color: ringHex, transparent: true, opacity: 0.72 })
      );
      auraRing2.rotation.x = -Math.PI * 0.36;
      auraRing2.rotation.z = Math.PI * 0.20;

      const crownRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.022, 8, 24),
        new THREE.MeshBasicMaterial({ color: ringHex, transparent: true, opacity: 0.90 })
      );
      crownRing.rotation.x = Math.PI / 2;
      crownRing.position.y = 0.76;

      const satGeo = new THREE.OctahedronGeometry(0.085, 0);
      const satMat1 = new THREE.MeshBasicMaterial({ color: ringHex });
      const satMat2 = new THREE.MeshBasicMaterial({ color: ringHex });
      const satellites = [];
      for (let i = 0; i < 4; i++) {
        const sat = new THREE.Mesh(satGeo, i % 2 === 0 ? satMat1 : satMat2);
        const ang = (i / 4) * Math.PI * 2;
        const rad = i % 2 === 0 ? 0.58 : 0.66;
        sat.position.set(Math.cos(ang) * rad, (i % 2 === 0 ? 0.14 : -0.14), Math.sin(ang) * rad);
        auraGroup.add(sat);
        satellites.push({ mesh: sat, baseY: sat.position.y, phase: i * 1.5 });
      }
      auraGroup.add(auraRing, auraRing2, crownRing);
      auraGroup.visible = true;
      group.add(auraGroup);

      return {
        group, bodyPivot, shieldBubble, ring,
        auraGroup, auraRing, auraRing2, crownRing, satMat1, satMat2, satellites,
        mixer: null, actions: {}, activeAnim: "", isRival, glbRoot: null,
      };
    }

    _upgradeBotWithGLB(bot, gltf, customScale = 1.15) {
      gltf.scene.position.set(0, 0, 0);
      gltf.scene.scale.setScalar(1);
      gltf.scene.rotation.set(0, 0, 0);
      const model = normalizeModel(gltf.scene, customScale);
      bot.glbRoot = model;
      // Clone materials so skins apply cleanly without mutating shared buffers
      model.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          obj.material = obj.material.clone();
          obj.userData.origColor = obj.material.color.clone();
          obj.userData.origMetalness = obj.material.metalness ?? 0.1;
          if (obj.isSkinnedMesh) obj.frustumCulled = false;
        }
      });

      if (bot.isRival) {
        model.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            obj.material.color.lerp(new THREE.Color(0x881337), 0.68);
            obj.material.emissive = new THREE.Color(0xf43f5e);
            obj.material.emissiveIntensity = 0.34;
          }
        });
        if (bot.auraGroup) {
          bot.auraRing.material.color.setHex(0xf43f5e);
          bot.auraRing2.material.color.setHex(0xf97316);
          bot.crownRing.visible = false;
          bot.satMat1.color.setHex(0xf43f5e);
          bot.satMat2.color.setHex(0xf97316);
        }
      }

      this._clearGroup(bot.bodyPivot);
      bot.bodyPivot.add(model);

      bot.mixer = new THREE.AnimationMixer(gltf.scene);
      bot.actions = {};
      bot.activeAnim = "";
      for (const clip of gltf.animations || []) {
        const action = bot.mixer.clipAction(clip);
        const low = clip.name.toLowerCase();
        if (low.includes("death") || low.includes("dead") || low.includes("jump")) {
          action.setLoop(THREE.LoopOnce);
          action.clampWhenFinished = true;
        }
        bot.actions[clip.name] = action;
        const shortName = clip.name.includes("|") ? clip.name.split("|").pop() : clip.name;
        if (!bot.actions[shortName]) bot.actions[shortName] = action;
      }
      this._playBotAnim(bot, "Idle");

      if (!bot.isRival) {
        this.applyPlayerSkin(this.currentSkinId);
      }
    }

    _setRivalVariant(variantKey) {
      const targetKey = variantKey === "death" ? "mech" : "drone";
      const gltf = this.rivalGLTFs[targetKey] || this.rivalGLTFs.robot;
      if (!gltf || this.rivalBot.variantKey === targetKey) return;
      this.rivalBot.variantKey = targetKey;
      const sc = targetKey === "mech" ? 2.05 : 1.55;
      this._upgradeBotWithGLB(this.rivalBot, gltf, sc);
      if (targetKey === "drone" && this.rivalBot.glbRoot) {
        this.rivalBot.glbRoot.position.y += 0.26;
      }
    }

    applyPlayerSkin(skinId) {
      this.currentSkinId = skinId || "cyan";
      const skin = BOT_SKINS.find((s) => s.id === this.currentSkinId) || BOT_SKINS[0];
      this.playerBot.ring.material.color.setHex(skin.ringHex);
      this.playerBot.shieldBubble.material.color.setHex(skin.ringHex);

      if (this.playerBot.auraGroup) {
        this.playerBot.auraGroup.visible = true;
        this.playerBot.auraRing.material.color.setHex(skin.ringHex);
        this.playerBot.auraRing2.material.color.setHex(skin.accentHex);
        this.playerBot.auraRing2.visible = skin.effect === "twin" || skin.effect === "vortex" || skin.effect === "prism";
        this.playerBot.crownRing.material.color.setHex(skin.trimHex);
        this.playerBot.crownRing.visible = skin.effect === "halo" || skin.effect === "prism";
        this.playerBot.satMat1.color.setHex(skin.ringHex);
        this.playerBot.satMat2.color.setHex(skin.accentHex);
      }

      applySkinToGLB(this.playerBot.glbRoot, skin);
      if (this.showcaseMode) this.playShowcaseEmote("Jump", 950);
    }

    _resetPlayerPoseToCenter() {
      this._pendingEnd = null;
      this._endZoomTarget = null;
      this.collectingStars = [];
      this.player.alive = true;
      this.player.fallingPit = false;
      this.player.pitY = 0;
      this.player.deathKnock = null;
      this.player.tileChecked = true;
      this.player.invuln = 0;
      const centerCell = Math.floor(this.levelCfg.gridSize / 2);
      this.player.gx = centerCell;
      this.player.gy = centerCell;
      const wp = this.gridToWorld(centerCell, centerCell);
      this.player.fromX = this.player.toX = wp.x;
      this.player.fromZ = this.player.toZ = wp.z;
      this.player.moveT = 1;
      this.playerBot.group.position.set(wp.x, 0, wp.z);
      this.playerBot.group.rotation.set(0, 0, 0);
      this.playerBot.group.scale.set(1, 1, 1);
      this.playerBot.group.visible = true;
      this.playerBot.bodyPivot.rotation.set(0, 0, 0);
      this.playerBot.bodyPivot.scale.set(1, 1, 1);
      this.playerBot.shieldBubble.visible = false;
      this._playBotAnim(this.playerBot, "Idle");
      if (this.playerBot.mixer) this.playerBot.mixer.update(0.25);
    }

    resetHomeHero() {
      this.showcaseMode = false;
      this._pendingEnd = null;
      this._endZoomTarget = null;
      this.heldDir = null;
      this.state = "menu";
      this.itemsGroup.visible = true;
      this.hazardsGroup.visible = false;
      this.rivalBot.group.visible = false;
      this._resetPlayerPoseToCenter();
      this.resetCamera();
      this._applyWeatherVisuals("clear");
    }

    setShowcaseMode(enabled) {
      this.showcaseMode = !!enabled;
      this.itemsGroup.visible = !this.showcaseMode;
      this.hazardsGroup.visible = !this.showcaseMode;
      if (this.showcaseMode) {
        this.showcaseYawOffset = 0;
        this._resetPlayerPoseToCenter();
        this._applyWeatherVisuals("clear");
        this.playShowcaseEmote("Wave", 1700);
      } else {
        this.showcaseEmoteUntil = 0;
        this.playerBot.group.rotation.y = 0;
        this._applyWeatherVisuals(this.levelCfg.weather || "clear");
        this.resetCamera();
      }
    }

    /** Trigger a brief showcase celebration clip ("Wave", "Jump", "Dance") on the Hangar turntable. */
    playShowcaseEmote(clipName = "Wave", durationMs = 1500) {
      if (!this.showcaseMode) return;
      const choices = ["Wave", "Jump", "Dance", "ThumbsUp"];
      const picked = clipName || choices[Math.floor(Math.random() * choices.length)];
      this._playBotAnim(this.playerBot, picked);
      this.showcaseEmoteUntil = performance.now() + durationMs;
    }

    _createPetRig() {
      const group = new THREE.Group();
      const modelPivot = new THREE.Group();
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      });
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.46, 24), ringMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.02;

      const fallback = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.20, 0),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.5 })
      );
      fallback.position.y = 0.3;
      modelPivot.add(fallback);

      group.add(modelPivot, halo);
      return { group, modelPivot, halo, ringMat, isFlying: true };
    }

    applyPlayerPet(petId) {
      this.currentPetId = petId || "none";
      const pet = BOT_PETS.find((p) => p.id === this.currentPetId) || BOT_PETS[0];
      if (pet.id === "none") {
        this.petRig.group.visible = false;
        this.petMixer = null;
        return;
      }
      this.petRig.group.visible = true;
      this.petRig.isFlying = !!pet.flying;
      this.petRig.ringMat.color.setHex(pet.ringHex);
      this.petRig.halo.position.y = pet.flying ? -0.18 : 0.03;

      const gltf = this.petGLBs[pet.id];
      if (gltf && gltf.scene) {
        this._clearGroup(this.petRig.modelPivot);
        gltf.scene.position.set(0, 0, 0);
        gltf.scene.scale.setScalar(1);
        const model = normalizeModel(gltf.scene, pet.size || 0.72);
        model.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            obj.material = obj.material.clone();
            if (pet.tintHex) {
              obj.material.color.lerp(new THREE.Color(pet.tintHex), 0.55);
            }
            if (pet.emissiveHex) {
              obj.material.emissive = new THREE.Color(pet.emissiveHex);
              obj.material.emissiveIntensity = 0.22;
            }
          }
        });
        this.petRig.modelPivot.add(model);

        if (gltf.animations && gltf.animations.length > 0) {
          this.petMixer = new THREE.AnimationMixer(gltf.scene);
          const clipIdx = pet.id === "sparky" && gltf.animations.length > 1 ? 1 : 0;
          const action = this.petMixer.clipAction(gltf.animations[clipIdx]);
          action.play();
        } else {
          this.petMixer = null;
        }
      }
    }

    _playBotAnim(bot, name) {
      if (!bot.mixer) return;
      const aliasMap = {
        Running: ["Running", "Run", "Walk"],
        Jump: ["Jump", "Attack", "Run"],
        Death: ["Death", "Dead"],
        Wave: ["Wave", "Attack", "Idle"],
        Idle: ["Idle"],
      };
      const candidates = aliasMap[name] || [name];
      let resolved = name;
      let next = bot.actions[name];
      if (!next) {
        for (const c of candidates) {
          if (bot.actions[c]) {
            next = bot.actions[c];
            resolved = c;
            break;
          }
        }
      }
      if (!next || bot.activeAnim === resolved) return;
      const prev = bot.actions[bot.activeAnim];
      next.reset().fadeIn(0.10).play();
      if (prev) prev.fadeOut(0.10);
      bot.activeAnim = resolved;
    }

    _preloadGLBModels() {
      if (!THREE.GLTFLoader) return;
      const loader = new THREE.GLTFLoader();
      const loadOne = (key, path) =>
        new Promise((resolve) => {
          loader.load(
            path,
            (gltf) => resolve({ key, gltf }),
            undefined,
            () => resolve({ key, gltf: null })
          );
        });

      const petPromises = BOT_PETS.filter((p) => p.glb).map((p) => loadOne(`pet_${p.id}`, p.glb));

      Promise.all([
        loadOne("robot_p1", "models/robot.glb"),
        loadOne("rival_mech", "models/rival_mech.glb"),
        loadOne("rival_drone", "models/rival_drone.glb"),
        loadOne("star", "models/star.glb"),
        loadOne("crystal", "models/crystal.glb"),
        loadOne("crate", "models/crate.glb"),
        loadOne("bomb", "models/bomb.glb"),
        loadOne("spiky_ball", "models/spiky_ball.glb"),
        loadOne("hazard_saw", "models/hazard_saw.glb"),
        loadOne("hazard_spiketrap", "models/hazard_spiketrap.glb"),
        loadOne("rock", "models/rock.glb"),
        loadOne("rock_crystals", "models/rock_crystals.glb"),
        loadOne("turret", "models/turret.glb"),
        loadOne("turret_cyber", "models/turret_cyber.glb"),
        loadOne("cannonball", "models/cannonball.glb"),
        loadOne("island_rock", "models/island_rock.glb"),
        loadOne("sky_island", "models/sky_island.glb"),
        loadOne("sky_tree", "models/sky_tree.glb"),
        loadOne("sky_antenna", "models/sky_antenna.glb"),
        ...petPromises,
      ]).then((results) => {
        for (const { key, gltf } of results) {
          if (!gltf) continue;
          if (key === "robot_p1") {
            this.rivalGLTFs.robot = gltf;
            this._upgradeBotWithGLB(this.playerBot, gltf, 1.15);
          } else if (key === "rival_mech") {
            this.rivalGLTFs.mech = gltf;
          } else if (key === "rival_drone") {
            this.rivalGLTFs.drone = gltf;
          } else if (key.startsWith("pet_")) {
            this.petGLBs[key.slice(4)] = gltf;
          } else {
            this.models[key] = gltf.scene;
          }
        }
        this._setRivalVariant(this.vsSubMode === "death" ? "death" : "stars");
        this.applyPlayerPet(this.currentPetId);
        this._refreshVisualAssets();
        if (this.ui.onAssetsReady) this.ui.onAssetsReady();
      });
    }

    _buildSkyArchipelago() {
      this._clearGroup(this.skyIsletsGroup);
      this.skyIslets = [];
      const specs = [
        { x: -9.8, y: -1.4, z: -9.4, sc: 3.1, prop: "tree", rot: 0.45 },
        { x: 10.2, y: -1.1, z: -9.8, sc: 3.3, prop: "antenna", rot: -0.65 },
        { x: -11.4, y: -2.2, z: 3.2, sc: 2.7, prop: "crystal", rot: 1.1 },
        { x: 11.4, y: -2.0, z: 2.8, sc: 2.8, prop: "tree", rot: 2.1 },
      ];
      specs.forEach((sp, idx) => {
        const g = new THREE.Group();
        let base;
        if (this.models.sky_island) {
          base = normalizeModel(this.models.sky_island.clone(), sp.sc);
          base.traverse((o) => {
            if (o.isMesh && o.material) {
              o.material = o.material.clone();
              o.material.color.lerp(new THREE.Color(0x334155), 0.35);
            }
          });
        } else {
          base = new THREE.Mesh(
            new THREE.ConeGeometry(sp.sc * 0.45, sp.sc * 0.55, 6),
            new THREE.MeshStandardMaterial({ color: 0x334155, flatShading: true })
          );
          base.rotation.x = Math.PI;
        }
        g.add(base);

        const topY = sp.sc * 0.46;
        if (sp.prop === "tree" && this.models.sky_tree) {
          const t = normalizeModel(this.models.sky_tree.clone(), sp.sc * 0.48);
          t.position.y = topY;
          g.add(t);
        } else if (sp.prop === "antenna" && this.models.sky_antenna) {
          const a = normalizeModel(this.models.sky_antenna.clone(), sp.sc * 0.45);
          a.position.y = topY;
          g.add(a);
        } else if (sp.prop === "crystal" && this.models.crystal) {
          const c = normalizeModel(this.models.crystal.clone(), sp.sc * 0.36);
          c.position.y = topY;
          g.add(c);
        }

        g.position.set(sp.x, sp.y, sp.z);
        g.rotation.y = sp.rot;
        this.skyIsletsGroup.add(g);
        this.skyIslets.push({ group: g, baseY: sp.y, phase: idx * 1.4 });
      });
    }

    _refreshVisualAssets() {
      this._buildIslandBase(this.levelCfg.gridSize);
      this._buildSkyArchipelago();
      const oldStars = this.stars.map((s) => ({ x: s.x, y: s.y }));
      this._clearGroup(this.itemsGroup);
      this.stars = [];
      for (const pos of oldStars) this._spawnStar(pos);
      if (this.shieldPos) this._spawnShield(this.shieldPos);
      if (this.levelCfg.cannonInterval > 0 && this.levelCfg.cannonWalls > 0) {
        this._clearGroup(this.cannonsGroup);
        this.cannons = [];
        this._setupWallCannons();
      }
    }

    _bindCameraControls() {
      let dragging = false, lx = 0, ly = 0;
      this.canvas.addEventListener("pointerdown", (e) => {
        dragging = true; lx = e.clientX; ly = e.clientY;
      });
      window.addEventListener("pointerup", () => { dragging = false; });
      window.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        this.camYaw -= (e.clientX - lx) * 0.0055;
        this.camPitch = Math.max(0.28, Math.min(1.28, this.camPitch + (e.clientY - ly) * 0.0055));
        lx = e.clientX; ly = e.clientY;
        this._updateCamera();
      });
      this.canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.camDist = Math.max(11, Math.min(34, this.camDist + e.deltaY * 0.015));
        this._updateCamera();
      }, { passive: false });
      this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    }

    resetCamera() {
      const n = this.levelCfg.gridSize;
      const aspect = this.camera.aspect || (this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight)) || 1.6;
      const aspectFactor = aspect < 1.0 ? Math.min(2.15, 1.02 / Math.max(0.45, aspect)) : 1.0;
      this.camYaw = this.defaultYaw;
      this.camPitch = this.defaultPitch;
      this.camDist = Math.max(14.5, n * 1.82) * aspectFactor;
      this._updateCamera();
    }

    _updateCamera() {
      const sx = this.shakeTime > 0 ? (Math.random() - 0.5) * 0.30 : 0;
      const sy = this.shakeTime > 0 ? (Math.random() - 0.5) * 0.30 : 0;
      const x = this.camDist * Math.cos(this.camPitch) * Math.sin(this.camYaw);
      const y = this.camDist * Math.sin(this.camPitch);
      const z = this.camDist * Math.cos(this.camPitch) * Math.cos(this.camYaw);
      this.camera.position.set(x + sx, y + sy, z);
      this.camera.lookAt(0, 0.1, 0.1);
    }

    gridToWorld(gx, gy) {
      const half = (this.levelCfg.gridSize - 1) * 0.5;
      return { x: gx - half, z: gy - half };
    }

    _emitPopup(gx, gy, text, color = "#facc15") {
      if (!this.ui.onPopup) return;
      const wp = this.gridToWorld(gx, gy);
      const v = new THREE.Vector3(wp.x, 1.35, wp.z).project(this.camera);
      const sx = (v.x * 0.5 + 0.5) * this.canvas.clientWidth;
      const sy = (-v.y * 0.5 + 0.5) * this.canvas.clientHeight;
      this.ui.onPopup(sx, sy, text, color);
    }

    _clearGroup(g) {
      while (g.children.length > 0) g.remove(g.children[0]);
    }

    _applyWeatherVisuals(weather) {
      const pal = WEATHER_PALETTES[weather] || WEATHER_PALETTES.clear;
      this.skyMat.uniforms.uTopColor.value.setHex(pal.top);
      this.skyMat.uniforms.uHorizonColor.value.setHex(pal.horizon);
      this.skyMat.uniforms.uBottomColor.value.setHex(pal.bottom);
      this.skyMat.uniforms.uSunDisc.value = pal.sunDisc;
      this.cloudMat.color.setHex(pal.cloud);
      this.mistMat.color.setHex(pal.cloud);
      this.mistMat.emissive.setHex(pal.cloud);
      this.dirLight.color.setHex(pal.sunColor);
      this.dirLight.intensity = pal.sunIntensity;
      this.scene.fog.color.setHex(pal.fogColor);
      this.scene.fog.density = pal.fogDensity;

      this.rainLines.visible = weather === "rain" || weather === "storm";
      this.sunMotes.visible = weather === "sunny";
    }

    _buildIslandBase(n) {
      this._clearGroup(this.islandGroup);
      this._clearGroup(this.wallsGroup);

      const half = n * 0.5;
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x090f1a, roughness: 0.55, metalness: 0.25 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.25 });
      const neonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      const skirtThick = 0.56;
      const skirtSegments = [
        [0, -half - skirtThick * 0.5, n + skirtThick * 2, skirtThick],
        [0, half + skirtThick * 0.5, n + skirtThick * 2, skirtThick],
        [-half - skirtThick * 0.5, 0, skirtThick, n],
        [half + skirtThick * 0.5, 0, skirtThick, n],
      ];
      for (const [sx, sz, sw, sd] of skirtSegments) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.72, sd), baseMat);
        beam.position.set(sx, -0.40, sz);
        beam.receiveShadow = true;
        this.wallsGroup.add(beam);
      }

      const wallSpecs = [
        { x: 0, z: -half - 0.38, w: n + 1.15, h: 0.86, d: 0.36, y: 0.36 },
        { x: -half - 0.38, z: 0, w: 0.36, h: 0.75, d: n + 0.55, y: 0.31 },
        { x: half + 0.38, z: 0, w: 0.36, h: 0.75, d: n + 0.55, y: 0.31 },
        { x: 0, z: half + 0.38, w: n + 1.15, h: 0.26, d: 0.36, y: 0.08 },
      ];
      for (const ws of wallSpecs) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(ws.w, ws.h, ws.d), wallMat);
        wall.position.set(ws.x, ws.y, ws.z);
        wall.castShadow = true;
        wall.receiveShadow = true;
        this.wallsGroup.add(wall);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(ws.w * 0.96, 0.055, ws.d * 0.42), neonMat);
        rail.position.set(ws.x, ws.y + ws.h * 0.5 + 0.02, ws.z);
        this.wallsGroup.add(rail);
      }

      const corners = [
        [-half - 0.42, -half - 0.42, 1.15],
        [half + 0.42, -half - 0.42, 1.15],
        [-half - 0.42, half + 0.42, 0.72],
        [half + 0.42, half + 0.42, 0.72],
      ];
      this.thrusters = [];
      this.cornerCaps = [];
      for (const [cx, cz, ch] of corners) {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.64, ch, 0.64), baseMat);
        pylon.position.set(cx, ch * 0.5 - 0.25, cz);
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), neonMat);
        cap.position.set(cx, ch - 0.02, cz);
        this.wallsGroup.add(pylon, cap);
        this.cornerCaps.push(cap);

        const thruster = new THREE.Mesh(
          new THREE.TorusGeometry(0.45, 0.06, 8, 20),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
        );
        thruster.rotation.x = Math.PI / 2;
        thruster.position.set(cx, -0.82, cz);

        const plume = new THREE.Mesh(
          new THREE.ConeGeometry(0.32, 1.25, 12, 1, true),
          new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.34,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        plume.rotation.x = Math.PI;
        plume.position.set(cx, -1.45, cz);
        this.islandGroup.add(thruster, plume);
        this.thrusters.push({ thruster, plume });
      }

      const ribStep = Math.max(2, Math.floor(n / 3));
      for (let i = 1; i < n; i += ribStep) {
        const offset = i - (n - 1) * 0.5;
        const ribN = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.92, 0.46), baseMat);
        ribN.position.set(offset, 0.38, -half - 0.38);
        const ribW = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.82, 0.26), baseMat);
        ribW.position.set(-half - 0.38, 0.33, offset);
        const ribE = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.82, 0.26), baseMat);
        ribE.position.set(half + 0.38, 0.33, offset);
        this.wallsGroup.add(ribN, ribW, ribE);
      }

      const rockOffsets = [
        [-half * 0.65, -1.6, -half * 0.65, 2.8],
        [half * 0.65, -1.6, -half * 0.65, 2.8],
        [-half * 0.65, -1.6, half * 0.65, 2.6],
        [half * 0.65, -1.6, half * 0.65, 2.6],
        [0, -2.6, 0, 3.6],
      ];
      for (const [rx, ry, rz, sc] of rockOffsets) {
        let crag;
        if (this.models.island_rock) {
          crag = normalizeModel(this.models.island_rock.clone(), sc);
          crag.rotation.y = rx * 0.7 + rz;
          crag.rotation.x = Math.PI;
        } else {
          crag = new THREE.Mesh(
            new THREE.ConeGeometry(sc * 0.65, sc * 0.9, 6),
            new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, flatShading: true })
          );
          crag.rotation.x = Math.PI;
        }
        crag.position.set(rx, ry, rz);
        this.islandGroup.add(crag);
      }

      // Glowing cyber core disc below fallen tiles
      const abyssCore = new THREE.Mesh(
        new THREE.CircleGeometry(n * 0.45, 28),
        new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
      );
      abyssCore.rotation.x = -Math.PI / 2;
      abyssCore.position.y = -2.3;
      this.islandGroup.add(abyssCore);

      // Subtle active player-tile precision frame
      const tileFrameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.92, 0.02, 0.92));
      this.playerTileGuide = new THREE.LineSegments(
        tileFrameGeo,
        new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.75 })
      );
      this.playerTileGuide.position.y = 0.015;
      this.fxGroup.add(this.playerTileGuide);
    }

    _setupArenaCommon(cfg, startPlaying) {
      this.showcaseMode = false;
      this.itemsGroup.visible = true;
      this.hazardsGroup.visible = true;
      this.cannonsGroup.visible = true;
      this.levelCfg = cfg;
      const n = cfg.gridSize;
      const weather = cfg.weather || "clear";
      this._applyWeatherVisuals(weather);

      this._clearGroup(this.boardGroup);
      this._clearGroup(this.hazardsGroup);
      this._clearGroup(this.cannonsGroup);
      this._clearGroup(this.itemsGroup);
      this._clearGroup(this.fxGroup);

      this.stars = [];
      this.collectingStars = [];
      this.drops = [];
      this.fires = [];
      this.cannons = [];
      this.cannonBalls = [];
      this.cannonQueue = [];
      this.lightningStrikes = [];
      this.shockwaveRings = [];
      this.particles = [];
      this.tiles = [];
      this._pendingEnd = null;
      this._endZoomTarget = null;
      this.heldDir = null;

      this.dropTimer = this.gameMode === "adventure" ? 2.25 : 1.65;
      this.tileFallTimer = this.gameMode === "adventure" ? 3.5 : 2.8;
      this.cannonTimer = this.gameMode === "adventure" ? 3.4 : 2.6;
      this.lightningTimer = cfg.lightningInterval || 0;
      this.patternCounter = 0;
      this.skyFlash = 0;
      this.elapsed = 0;
      this.starsCollected = 0;
      this.rivalStars = 0;
      this.shieldBreaks = 0;
      this.comboCount = 0;
      this.comboTimer = 0;
      this.closeCallCooldown = 0;
      this.shockwaveCharges = this.gameMode === "vs_ai" ? 1 : 0;
      this.score = 0;
      this.shakeTime = 0;
      this.hitStopTimer = 0;

      const mCount = cfg.mistCount || 0;
      const mOpac = cfg.mistOpacity || 0;
      this.mistMat.opacity = mOpac;
      this.mistGroup.visible = mCount > 0 && mOpac > 0;
      this.mistClouds.forEach((mc, idx) => {
        mc.group.visible = idx < mCount;
      });

      this._buildIslandBase(n);

      const tileGeo = new THREE.BoxGeometry(0.92, 0.26, 0.92);
      const isWet = weather === "rain" || weather === "storm";
      for (let y = 0; y < n; y++) {
        const row = [];
        for (let x = 0; x < n; x++) {
          const isAlt = (x + y) % 2 === 0;
          const col = isAlt ? 0xffffff : 0xcbd5e1;
          const mat = new THREE.MeshStandardMaterial({
            map: this.tileTopTex,
            color: col,
            emissive: 0x081424,
            emissiveIntensity: 0.25,
            roughness: isWet ? 0.16 : 0.45,
            metalness: 0.12,
          });
          const mesh = new THREE.Mesh(tileGeo, mat);
          const pos = this.gridToWorld(x, y);
          mesh.position.set(pos.x, -0.13, pos.z);
          mesh.receiveShadow = true;
          this.boardGroup.add(mesh);

          row.push({
            x, y,
            mesh,
            state: "solid",
            timer: 0,
            respawnTimer: 0,
            baseColor: col,
          });
        }
        this.tiles.push(row);
      }

      const startX = 1;
      const startY = n - 2;
      const wp = this.gridToWorld(startX, startY);
      this.player = this._makeActorState(startX, startY);
      this.player.fromX = this.player.toX = wp.x;
      this.player.fromZ = this.player.toZ = wp.z;
      this.playerBot.group.position.set(wp.x, 0, wp.z);
      this.playerBot.group.rotation.set(0, 0, 0);
      this.playerBot.bodyPivot.rotation.set(0, 0, 0);
      this.playerBot.bodyPivot.scale.set(1, 1, 1);
      this.playerBot.group.visible = true;
      const curPet = BOT_PETS.find((p) => p.id === this.currentPetId);
      const startWithShield = !!(curPet && curPet.startShield);
      this.player.hasShield = startWithShield;
      this.playerBot.shieldBubble.visible = startWithShield;
      this._playBotAnim(this.playerBot, "Idle");

      if (this.gameMode === "vs_ai") {
        this._setRivalVariant(this.vsSubMode === "death" ? "death" : "stars");
        const rx = n - 2;
        const ry = 1;
        const rwp = this.gridToWorld(rx, ry);
        this.rival = this._makeActorState(rx, ry);
        this.rival.fromX = this.rival.toX = rwp.x;
        this.rival.fromZ = this.rival.toZ = rwp.z;
        this.rivalBot.group.position.set(rwp.x, 0, rwp.z);
        this.rivalBot.group.rotation.set(0, Math.PI, 0);
        this.rivalBot.bodyPivot.rotation.set(0, 0, 0);
        this.rivalBot.bodyPivot.scale.set(1, 1, 1);
        this.rivalBot.group.visible = true;
        this.rivalBot.shieldBubble.visible = false;
        this._playBotAnim(this.rivalBot, "Idle");
      } else {
        this.rival.alive = false;
        this.rivalBot.group.visible = false;
      }

      // Deterministic layout PRNG for campaign levels (dynamic for VS AI)
      let s = (cfg.seed || 0) >>> 0;
      this._layoutRng = s ? () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      } : Math.random;

      if (cfg.hasShield) {
        this._spawnShield();
      } else {
        this.shieldPos = null;
      }

      for (let i = 0; i < cfg.fireCount; i++) {
        this._spawnFireTile();
      }

      const starCount = this.gameMode === "vs_ai" ? 3 : 1;
      for (let i = 0; i < starCount; i++) {
        this._spawnStar();
      }

      this._layoutRng = Math.random;

      if (cfg.cannonInterval > 0 && cfg.cannonWalls > 0) {
        this._setupWallCannons();
      }

      this.resetCamera();
      this.state = startPlaying ? "playing" : "menu";
      if (startPlaying) {
        global.CGWrapper.gameplayStart();
      }
      this._syncUI();
    }

    loadLevel(levelNum, startPlaying = true) {
      this.gameMode = "adventure";
      const cfg = global.GameLevels.getLevelConfig(levelNum);
      this._setupArenaCommon(cfg, startPlaying);
    }

    startEndless(startPlaying = true) {
      this.gameMode = "endless";
      this.endlessWave = 1;
      this.endlessWaveTimer = 18.0;
      const cfg = {
        level: 0,
        name: "Endless Sky",
        subtitle: "Survive infinite waves & collect Stars!",
        weather: "clear",
        gridSize: 10,
        starsRequired: 9999,
        hasShield: true,
        dropInterval: 1.75,
        dropCluster: 2,
        dropWarnTime: 2.10,
        fireCount: 3,
        fireMeteors: true,
        fallingTilesInterval: 3.4,
        cannonInterval: 0,
        cannonWalls: 0,
        cannonSpeed: 5.5,
        lightningInterval: 0,
        mistCount: 1,
        mistOpacity: 0.25,
      };
      this._setupArenaCommon(cfg, startPlaying);
    }

    _advanceEndlessWave() {
      this.endlessWave += 1;
      this.endlessWaveTimer = 18.0;
      const w = this.endlessWave;
      const weathers = ["clear", "sunny", "rain", "storm"].filter((x) => x !== this.levelCfg.weather);
      const nextWeather = weathers[Math.floor(Math.random() * weathers.length)];
      this.levelCfg.weather = nextWeather;
      this._applyWeatherVisuals(nextWeather);

      const ramp = Math.min(1, (w - 1) / 14);
      this.levelCfg.dropInterval = Math.max(0.74, 1.75 - ramp * 0.92);
      this.levelCfg.dropCluster = Math.min(6, 2 + Math.floor((w - 1) / 2));
      this.levelCfg.dropWarnTime = Math.max(1.18, 2.10 - ramp * 0.85);
      this.levelCfg.fallingTilesInterval = Math.max(1.35, 3.4 - ramp * 1.9);
      this.levelCfg.cannonSpeed = Math.min(8.6, 5.5 + ramp * 2.8);
      this.levelCfg.lightningInterval = nextWeather === "storm" ? Math.max(2.0, 3.6 - ramp * 1.4) : 0;

      if (w >= 2 && this.cannons.length === 0) {
        this.levelCfg.cannonWalls = 4;
        this.levelCfg.cannonInterval = 3.6;
        this._setupWallCannons();
      } else if (w >= 2) {
        this.levelCfg.cannonInterval = Math.max(1.5, 3.6 - ramp * 1.9);
      }

      if (!this.shieldPos && !this.player.hasShield) {
        this._spawnShield();
      }
      if (this.fires.length < 8 && w % 2 === 0) {
        this._spawnFireTile();
      }

      this.score += 150;
      global.AudioFX.shieldPickup();
      this._emitPopup(this.player.gx, this.player.gy, `🌊 WAVE ${w}! +150`, "#38bdf8");
      if (this.ui.onEndlessWave) this.ui.onEndlessWave(w, nextWeather);
      this._syncUI();
    }

    startVsAI(startPlaying = true, opts = {}) {
      this.gameMode = "vs_ai";
      this.vsSubMode = opts.subMode === "death" ? "death" : "stars";
      this.vsTargetStars = this.vsSubMode === "death" ? 0 : (Number(opts.targetStars) || 10);
      const isPro = opts.aiTier === "pro";
      const isDeath = this.vsSubMode === "death";
      this.vsAiTier = isPro ? "pro" : "normal";
      this.rivalStepCd = isDeath ? (isPro ? 0.16 : 0.23) : (isPro ? 0.20 : 0.28);
      this.rivalHopDur = isDeath ? (isPro ? 0.13 : 0.16) : (isPro ? 0.15 : 0.19);
      this.rivalTimer = 0.45;
      this.rivalAggroTimer = isDeath ? 4.5 : 1.5;
      this.rivalHuntCountdown = 1;
      this.rivalShockwaves = isPro || isDeath ? 2 : 1;
      this.rivalShockCooldown = 2.0;
      const vsCfg = {
        level: 0,
        name: isDeath ? "VS Deathmatch" : "VS AI Arena",
        subtitle: isDeath
          ? "Last Bot Standing! Knock Out Rival AI! Space = Shockwave!"
          : `First to ${this.vsTargetStars} ★ OR Last Bot Standing! Space = Shockwave!`,
        weather: "clear",
        gridSize: 10,
        starsRequired: this.vsTargetStars,
        hasShield: true,
        dropInterval: isDeath ? (isPro ? 1.35 : 1.55) : (isPro ? 1.50 : 1.72),
        dropCluster: isPro || isDeath ? 3 : 2,
        dropWarnTime: isDeath ? 1.80 : (isPro ? 1.85 : 2.10),
        fireCount: isDeath ? 6 : (isPro ? 5 : 4),
        fireMeteors: true,
        fallingTilesInterval: isDeath ? 2.1 : (isPro ? 2.4 : 2.9),
        cannonInterval: isDeath ? 2.6 : (isPro ? 2.8 : 3.4),
        cannonWalls: 4,
        cannonSpeed: isPro || isDeath ? 6.0 : 5.4,
        lightningInterval: 0,
        mistCount: 2,
        mistOpacity: 0.30,
      };
      this._setupArenaCommon(vsCfg, startPlaying);
    }

    _randomFreeCell(minDistFromActors = 1) {
      const n = this.levelCfg.gridSize;
      const candidates = [];
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const t = this.tiles[y][x];
          if (t.state !== "solid") continue;
          const distP = Math.abs(x - this.player.gx) + Math.abs(y - this.player.gy);
          const distR = this.gameMode === "vs_ai" && this.rival.alive
            ? Math.abs(x - this.rival.gx) + Math.abs(y - this.rival.gy)
            : 99;
          if (Math.min(distP, distR) < minDistFromActors) continue;
          if (this.stars.some((s) => s.x === x && s.y === y)) continue;
          if (this.shieldPos && this.shieldPos.x === x && this.shieldPos.y === y) continue;
          if (this.fires.some((f) => f.x === x && f.y === y)) continue;
          candidates.push({ x, y });
        }
      }
      if (candidates.length === 0) return null;
      const rand = this._layoutRng || Math.random;
      return candidates[Math.floor(rand() * candidates.length)];
    }

    _spawnStar(fixedCell = null) {
      const n = this.levelCfg.gridSize;
      const cell = fixedCell || this._randomFreeCell(Math.max(2, Math.floor(n * 0.45))) || this._randomFreeCell(1);
      if (!cell) return;

      const g = new THREE.Group();
      if (this.models.star) {
        const starModel = normalizeModel(this.models.star.clone(), 0.82);
        starModel.traverse((o) => {
          if (o.isMesh && o.material) {
            o.material = o.material.clone();
            o.material.emissive = new THREE.Color(0xf59e0b);
            o.material.emissiveIntensity = 0.75;
          }
        });
        g.add(starModel);
      } else {
        const fallback = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.38, 0),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.8 })
        );
        fallback.position.y = 0.35;
        g.add(fallback);
      }

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.04, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = -0.05;

      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.42, 2.1, 16, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfacc15,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beacon.position.y = 1.0;
      g.add(halo, beacon);

      const wp = this.gridToWorld(cell.x, cell.y);
      g.position.set(wp.x, 0.16, wp.z);
      this.itemsGroup.add(g);
      this.stars.push({ x: cell.x, y: cell.y, mesh: g });
    }

    _spawnShield(fixedCell = null) {
      if (this.shieldMesh) {
        this.itemsGroup.remove(this.shieldMesh);
        this.shieldMesh = null;
      }
      const cell = fixedCell || this._randomFreeCell(2);
      if (!cell) return;
      this.shieldPos = { x: cell.x, y: cell.y };

      const g = new THREE.Group();
      if (this.models.crystal) {
        const crys = normalizeModel(this.models.crystal.clone(), 0.76);
        crys.traverse((o) => {
          if (o.isMesh && o.material) {
            o.material = o.material.clone();
            o.material.color.setHex(0x38bdf8);
            o.material.emissive = new THREE.Color(0x0ea5e9);
            o.material.emissiveIntensity = 0.85;
          }
        });
        g.add(crys);
      } else {
        const crys = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.30, 0),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.85 })
        );
        crys.position.y = 0.35;
        g.add(crys);
      }

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.04, 10, 24),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
      );
      ring.position.y = 0.42;
      g.add(ring);

      const wp = this.gridToWorld(cell.x, cell.y);
      g.position.set(wp.x, 0.14, wp.z);
      this.itemsGroup.add(g);
      this.shieldMesh = g;
    }

    _spawnFireTile() {
      const cell = this._randomFreeCell(2);
      if (!cell) return;

      const g = new THREE.Group();
      if (this.models.hazard_spiketrap) {
        const trap = normalizeModel(this.models.hazard_spiketrap.clone(), 0.84);
        trap.traverse((o) => {
          if (o.isMesh && o.material) {
            o.material = o.material.clone();
            o.material.emissive = new THREE.Color(0x9a3412);
            o.material.emissiveIntensity = 0.42;
          }
        });
        g.add(trap);
      } else {
        const grateRing = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.46, 0.10, 14),
          new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.45, metalness: 0.65 })
        );
        grateRing.position.y = 0.05;
        g.add(grateRing);
      }

      const magmaCore = new THREE.Mesh(
        new THREE.CircleGeometry(0.34, 16),
        new THREE.MeshBasicMaterial({ color: 0xff6b00 })
      );
      magmaCore.rotation.x = -Math.PI / 2;
      magmaCore.position.y = 0.12;
      g.add(magmaCore);

      const cones = [];
      const flameColors = [0xef4444, 0xf97316, 0xfacc15, 0xfef08a];
      const offsets = [[0, 0], [-0.12, 0.09], [0.12, 0.08], [0, -0.11]];
      for (let i = 0; i < 4; i++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.18 - i * 0.03, 0.72 - i * 0.09, 7),
          new THREE.MeshBasicMaterial({ color: flameColors[i], transparent: true, opacity: 0.92 })
        );
        cone.position.set(offsets[i][0], 0.42, offsets[i][1]);
        g.add(cone);
        cones.push(cone);
      }

      const wp = this.gridToWorld(cell.x, cell.y);
      g.position.set(wp.x, 0, wp.z);
      this.hazardsGroup.add(g);
      this.fires.push({ x: cell.x, y: cell.y, group: g, cones });
    }

    _setupWallCannons() {
      const n = this.levelCfg.gridSize;
      const activeWalls = this.levelCfg.cannonWalls >= 4 ? [0, 1, 2, 3] : [0, 2];
      const positionsPerWall = n >= 9 ? [2, 4, 6, 8] : [1, 3, 5, 6];
      const useCyberTurret = (this.gameMode !== "adventure" || (this.levelCfg.level || 1) >= 41) && this.models.turret_cyber;

      for (const wall of activeWalls) {
        for (const idx of positionsPerWall) {
          if (idx >= n) continue;
          const g = new THREE.Group();

          if (useCyberTurret) {
            g.add(normalizeModel(this.models.turret_cyber.clone(), 0.86));
          } else if (this.models.turret) {
            g.add(normalizeModel(this.models.turret.clone(), 0.78));
          } else {
            const box = new THREE.Mesh(
              new THREE.BoxGeometry(0.56, 0.42, 0.56),
              new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 })
            );
            box.position.y = 0.21;
            g.add(box);
          }

          const muzzleRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.14, 0.032, 8, 16),
            new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
          );
          muzzleRing.position.set(0, 0.36, 0.44);
          g.add(muzzleRing);

          const laser = new THREE.Mesh(
            new THREE.BoxGeometry(0.09, 0.05, n + 0.4),
            new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.72 })
          );
          laser.position.set(0, 0.24, n * 0.5 + 0.65);
          laser.visible = false;
          g.add(laser);

          let wx, wy, rotY, dirX, dirY, startCellX, startCellY;
          const offsetOut = 0.88;
          if (wall === 0) {
            const wp = this.gridToWorld(idx, -offsetOut);
            wx = wp.x; wy = wp.z; rotY = 0; dirX = 0; dirY = 1; startCellX = idx; startCellY = 0;
          } else if (wall === 1) {
            const wp = this.gridToWorld(idx, n - 1 + offsetOut);
            wx = wp.x; wy = wp.z; rotY = Math.PI; dirX = 0; dirY = -1; startCellX = idx; startCellY = n - 1;
          } else if (wall === 2) {
            const wp = this.gridToWorld(-offsetOut, idx);
            wx = wp.x; wy = wp.z; rotY = Math.PI / 2; dirX = 1; dirY = 0; startCellX = 0; startCellY = idx;
          } else {
            const wp = this.gridToWorld(n - 1 + offsetOut, idx);
            wx = wp.x; wy = wp.z; rotY = -Math.PI / 2; dirX = -1; dirY = 0; startCellX = n - 1; startCellY = idx;
          }

          g.position.set(wx, wall === 1 ? 0.20 : 0.46, wy);
          g.rotation.y = rotY;
          this.cannonsGroup.add(g);

          this.cannons.push({
            wall, idx, group: g, muzzleRing, laser,
            baseX: wx, baseY: wall === 1 ? 0.20 : 0.46, baseZ: wy, recoil: 0,
            dirX, dirY, startCellX, startCellY,
            charging: false, chargeTime: 0,
          });
        }
      }
    }

    // Choreographed Fair Drop Patterns: Cluster, Line Barrage, or Diamond Ring!
    _spawnDropWave() {
      const n = this.levelCfg.gridSize;
      const k = this.levelCfg.dropCluster;
      this.patternCounter += 1;

      const isCellOk = (x, y) =>
        x >= 0 && x < n && y >= 0 && y < n &&
        this.tiles[y][x].state === "solid" &&
        !this.drops.some((d) => d.x === x && d.y === y);

      let chosen = [];
      if (k >= 2 && this.patternCounter % 3 === 0) {
        // Line Barrage: straight horizontal or vertical wave across 3-4 tiles with clear escape sides
        const horiz = Math.random() < 0.5;
        const cx = this.player.gx, cy = this.player.gy;
        for (let d = -1; d <= k - 1; d++) {
          const tx = horiz ? cx + d : cx;
          const ty = horiz ? cy : cy + d;
          if (isCellOk(tx, ty)) chosen.push({ x: tx, y: ty });
        }
      } else if (k >= 3 && this.patternCounter % 3 === 1) {
        // Diamond Ring around player (leaves diagonal escapes open!)
        const dirs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [ox, oy] of dirs) {
          if (chosen.length >= k) break;
          if (isCellOk(this.player.gx + ox, this.player.gy + oy)) {
            chosen.push({ x: this.player.gx + ox, y: this.player.gy + oy });
          }
        }
      }

      if (chosen.length === 0) {
        const candidates = [];
        for (let y = 0; y < n; y++) {
          for (let x = 0; x < n; x++) {
            if (!isCellOk(x, y)) continue;
            const distP = Math.abs(x - this.player.gx) + Math.abs(y - this.player.gy);
            const distR = this.gameMode === "vs_ai" && this.rival.alive
              ? Math.abs(x - this.rival.gx) + Math.abs(y - this.rival.gy)
              : 99;
            candidates.push({ x, y, dist: Math.min(distP, distR), rand: Math.random() });
          }
        }
        if (candidates.length === 0) return;
        candidates.sort((a, b) => (a.dist + a.rand * 2.2) - (b.dist + b.rand * 2.2));
        chosen = candidates.slice(0, k);
      }

      for (const c of chosen) {
        const isFireMeteor = this.levelCfg.fireMeteors && Math.random() < 0.28;
        const pos = this.gridToWorld(c.x, c.y);

        const g = new THREE.Group();
        let body;
        if (isFireMeteor && (this.models.spiky_ball || this.models.bomb)) {
          const tpl = (this.models.spiky_ball && Math.random() < 0.55) ? this.models.spiky_ball : (this.models.bomb || this.models.spiky_ball);
          body = normalizeModel(tpl.clone(), 0.74);
          body.traverse((o) => {
            if (o.isMesh && o.material) {
              o.material = o.material.clone();
              o.material.emissive = new THREE.Color(0xea580c);
              o.material.emissiveIntensity = 0.85;
            }
          });
        } else if (!isFireMeteor && (this.gameMode !== "adventure" || (this.levelCfg.level || 1) >= 12) && this.models.hazard_saw && Math.random() < 0.36) {
          body = normalizeModel(this.models.hazard_saw.clone(), 0.78);
        } else if (!isFireMeteor && Math.random() < 0.48 && this.models.crate) {
          body = normalizeModel(this.models.crate.clone(), 0.72);
        } else if (!isFireMeteor && (this.models.spiky_ball || this.models.rock_crystals || this.models.rock)) {
          const tpl = (Math.random() < 0.35 && this.models.spiky_ball)
            ? this.models.spiky_ball
            : ((Math.random() < 0.45 && this.models.rock_crystals) ? this.models.rock_crystals : this.models.rock);
          body = normalizeModel(tpl.clone(), 0.78);
        } else {
          body = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.38, 0),
            new THREE.MeshStandardMaterial({
              color: isFireMeteor ? 0xff4500 : 0x94a3b8,
              emissive: isFireMeteor ? 0xdc2626 : 0x000000,
              emissiveIntensity: 0.9,
              flatShading: true,
            })
          );
        }
        g.add(body);

        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.28, 2.5, 10, 1, true),
          new THREE.MeshBasicMaterial({
            color: isFireMeteor ? 0xf97316 : 0xf43f5e,
            transparent: true,
            opacity: 0.28,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        beam.position.y = 1.65;
        g.add(beam);

        g.position.set(pos.x, 6.0, pos.z);
        this.hazardsGroup.add(g);

        const warn = this._createTileWarning(pos.x, pos.z, isFireMeteor ? "fire" : "normal", 0.022);
        this.hazardsGroup.add(warn);

        const shadowDisc = new THREE.Mesh(
          new THREE.CircleGeometry(0.38, 16),
          new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.25 })
        );
        shadowDisc.rotation.x = -Math.PI / 2;
        shadowDisc.position.set(pos.x, 0.015, pos.z);
        this.hazardsGroup.add(shadowDisc);

        this.drops.push({
          x: c.x, y: c.y,
          isFire: isFireMeteor,
          group: g, body, warn, shadowDisc,
          timer: this.levelCfg.dropWarnTime,
          maxTime: this.levelCfg.dropWarnTime,
        });
      }
    }

    // Choreographed Wall Cannon Patterns: Single, Crossfire Pair, or Sweeping Wave!
    _triggerCannonPattern() {
      const idle = this.cannons.filter((c) => !c.charging);
      if (idle.length === 0) return;
      const roll = Math.random();

      if (this.levelCfg.cannonWalls >= 4 && roll < 0.35) {
        // Sweeping wave along one wall (2-3 cannons staggered 0.28s apart)
        const wallId = Math.floor(Math.random() * 4);
        const wallCannons = idle.filter((c) => c.wall === wallId).sort((a, b) => a.idx - b.idx);
        wallCannons.slice(0, 3).forEach((c, i) => {
          this.cannonQueue.push({ cannon: c, delay: i * 0.28 });
        });
      } else if (this.levelCfg.cannonWalls >= 4 && roll < 0.65) {
        // Crossfire pair (1 North/South + 1 East/West)
        const ns = idle.filter((c) => c.wall === 0 || c.wall === 1);
        const ew = idle.filter((c) => c.wall === 2 || c.wall === 3);
        if (ns.length) this.cannonQueue.push({ cannon: ns[Math.floor(Math.random() * ns.length)], delay: 0 });
        if (ew.length) this.cannonQueue.push({ cannon: ew[Math.floor(Math.random() * ew.length)], delay: 0.15 });
      } else {
        const pick = idle[Math.floor(Math.random() * idle.length)];
        this.cannonQueue.push({ cannon: pick, delay: 0 });
      }
    }

    _spawnLightningStrike() {
      const n = this.levelCfg.gridSize;
      const candidates = [];
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          if (this.tiles[y][x].state !== "solid") continue;
          const dist = Math.abs(x - this.player.gx) + Math.abs(y - this.player.gy);
          candidates.push({ x, y, dist });
        }
      }
      if (candidates.length === 0) return;
      candidates.sort((a, b) => a.dist - b.dist);
      const pick = candidates[Math.floor(Math.random() * Math.min(5, candidates.length))];
      const pos = this.gridToWorld(pick.x, pick.y);

      const warn = this._createTileWarning(pos.x, pos.z, "lightning", 0.025);
      this.hazardsGroup.add(warn);

      this.lightningStrikes.push({
        x: pick.x, y: pick.y,
        wx: pos.x, wz: pos.z,
        warn,
        timer: 1.25,
        maxTime: 1.25,
        boltMesh: null,
        flashTimer: 0,
      });
    }

    _triggerFallingTile() {
      const n = this.levelCfg.gridSize;
      const candidates = [];
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const t = this.tiles[y][x];
          if (t.state !== "solid") continue;
          if (this.stars.some((s) => s.x === x && s.y === y)) continue;
          if (this.shieldPos && this.shieldPos.x === x && this.shieldPos.y === y) continue;
          if (this.fires.some((f) => f.x === x && f.y === y)) continue;
          candidates.push(t);
        }
      }
      if (candidates.length <= Math.max(4, n)) return;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      pick.state = "warning";
      pick.timer = 2.0;
    }

    _fireCannon(c) {
      c.charging = false;
      c.laser.visible = false;
      c.recoil = 0.26;
      global.AudioFX.cannonFire();

      const wp = this.gridToWorld(c.startCellX, c.startCellY);
      this._spawnBurst(wp.x - c.dirX * 0.45, wp.z - c.dirY * 0.45, 0xfbbf24, 5);
      let ball;
      if (this.models.cannonball) {
        ball = normalizeModel(this.models.cannonball.clone(), 0.56);
      } else {
        ball = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 14, 12),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xf97316, emissiveIntensity: 0.8 })
        );
      }
      ball.position.set(wp.x - c.dirX * 0.5, 0.20, wp.z - c.dirY * 0.5);
      this.hazardsGroup.add(ball);

      this.cannonBalls.push({
        mesh: ball,
        wx: ball.position.x,
        wz: ball.position.z,
        dirX: c.dirX,
        dirY: c.dirY,
        speed: this.levelCfg.cannonSpeed || 5.5,
      });
    }

    _spawnBurst(wx, wz, colorHex, count = 10) {
      const geo = new THREE.BoxGeometry(0.15, 0.15, 0.15);
      const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 });
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(wx, 0.35, wz);
        const ang = (i / count) * Math.PI * 2 + Math.random() * 0.3;
        const spd = 2.0 + Math.random() * 3.0;
        this.fxGroup.add(m);
        this.particles.push({
          mesh: m,
          vx: Math.cos(ang) * spd,
          vy: 2.5 + Math.random() * 2.5,
          vz: Math.sin(ang) * spd,
          age: 0,
          maxAge: 0.55,
        });
      }
    }

    _emitShockwaveBlast(srcActor, dstActor, dstBot, isTargetPlayer, colorHex, label) {
      global.AudioFX.shockwave();
      this.shakeTime = 0.28;
      this.hitStopTimer = 0.055;
      if (this.ui.onFlash) {
        this.ui.onFlash(isTargetPlayer ? "rgba(244, 63, 94, 0.28)" : "rgba(56, 189, 248, 0.25)");
      }
      const wp = this.gridToWorld(srcActor.gx, srcActor.gy);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.3, 0.65, 32),
        new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(wp.x, 0.12, wp.z);
      this.fxGroup.add(ring);
      this.shockwaveRings.push({ mesh: ring, age: 0, maxAge: 0.38 });
      this._emitPopup(srcActor.gx, srcActor.gy, label, isTargetPlayer ? "#fb7185" : "#38bdf8");

      if (dstActor.alive) {
        const dx = dstActor.gx - srcActor.gx;
        const dy = dstActor.gy - srcActor.gy;
        const dist = Math.abs(dx) + Math.abs(dy);
        if (dist <= 3) {
          const stepX = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
          const stepY = Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0;
          const n = this.levelCfg.gridSize;
          const tx = Math.max(0, Math.min(n - 1, dstActor.gx + stepX * 2));
          const ty = Math.max(0, Math.min(n - 1, dstActor.gy + stepY * 2));

          dstActor.fromX = dstBot.group.position.x;
          dstActor.fromZ = dstBot.group.position.z;
          const rwp = this.gridToWorld(tx, ty);
          dstActor.toX = rwp.x;
          dstActor.toZ = rwp.z;
          dstActor.gx = tx;
          dstActor.gy = ty;
          dstActor.moveT = 0;
          this._playBotAnim(dstBot, "Jump");
          this._spawnBurst(rwp.x, rwp.z, colorHex, 16);
          this._emitPopup(tx, ty, "💥 BLASTED!", "#fb7185");
          this._checkActorTileEvents(dstActor, dstBot, isTargetPlayer);
        }
      }
    }

    // Spacebar / Button Shockwave Ability in VS AI mode!
    triggerShockwave() {
      if (this.gameMode !== "vs_ai" || this.state !== "playing" || !this.player.alive) return false;
      if (this.shockwaveCharges <= 0) {
        this._emitPopup(this.player.gx, this.player.gy, "Need ★ for Shockwave!", "#94a3b8");
        return false;
      }
      this.shockwaveCharges -= 1;
      this._emitShockwaveBlast(this.player, this.rival, this.rivalBot, false, 0x38bdf8, "⚡ SHOCKWAVE!");
      this._syncUI();
      return true;
    }

    _triggerRivalShockwave() {
      if (this.gameMode !== "vs_ai" || this.state !== "playing" || !this.rival.alive) return false;
      if (this.rivalShockwaves <= 0 || this.rivalShockCooldown > 0) return false;
      this.rivalShockwaves -= 1;
      this.rivalShockCooldown = 3.2;
      this._emitShockwaveBlast(this.rival, this.player, this.playerBot, true, 0xf43f5e, "⚡ AI SHOCKWAVE!");
      this._syncUI();
      return true;
    }

    _moveActor(actor, bot, isPlayer, dirName) {
      if (this.state !== "playing" || !actor.alive || actor.fallingPit) return false;
      if (actor.moveT < 0.72) {
        if (isPlayer) actor.queuedMove = dirName;
        return true;
      }

      const [dx, dy] = ACTIONS[dirName];
      const n = this.levelCfg.gridSize;
      const nx = actor.gx + dx;
      const ny = actor.gy + dy;
      if (nx < 0 || nx >= n || ny < 0 || ny >= n) return false;

      if (this.gameMode === "vs_ai") {
        const other = isPlayer ? this.rival : this.player;
        const otherBot = isPlayer ? this.rivalBot : this.playerBot;
        if (other.alive && other.gx === nx && other.gy === ny) {
          if (actor.pushCooldown > 0) return false;
          const pushX = other.gx + dx;
          const pushY = other.gy + dy;
          actor.pushCooldown = 0.30;
          global.AudioFX.bump();
          this.shakeTime = 0.14;

          if (pushX >= 0 && pushX < n && pushY >= 0 && pushY < n) {
            other.fromX = otherBot.group.position.x;
            other.fromZ = otherBot.group.position.z;
            const pwp = this.gridToWorld(pushX, pushY);
            other.toX = pwp.x;
            other.toZ = pwp.z;
            other.gx = pushX;
            other.gy = pushY;
            other.moveT = 0;
            other.tileChecked = false;
            this._playBotAnim(otherBot, "Jump");
            this._spawnBurst(pwp.x, pwp.z, isPlayer ? 0x38bdf8 : 0xf43f5e, 10);
            this._emitPopup(pushX, pushY, isPlayer ? "💥 SHOVE!" : "💥 BUMPED!", isPlayer ? "#38bdf8" : "#fb7185");
          } else {
            const wp = this.gridToWorld(nx, ny);
            this._spawnBurst(wp.x, wp.z, 0xfbbf24, 8);
            return false;
          }
        }
      }

      if (isPlayer && this.levelCfg.weather === "sunny") {
        actor.stamina = Math.max(0, actor.stamina - 18);
        if (actor.stamina <= 10) {
          actor.fatigued = true;
          this._emitPopup(actor.gx, actor.gy, "☀️ FATIGUED!", "#f59e0b");
        }
      }

      if (isPlayer && this.closeCallCooldown <= 0) {
        const ox = actor.gx;
        const oy = actor.gy;
        const oldTile = this.tiles[oy]?.[ox];
        const nearDrop = this.drops.some((d) => d.x === ox && d.y === oy && d.timer < 0.48);
        const nearCrumble = oldTile && oldTile.state === "warning" && oldTile.timer < 0.58;
        const nearBall = this.cannonBalls.some((b) => Math.hypot(b.wx - bot.group.position.x, b.wz - bot.group.position.z) < 1.35);
        if (nearDrop || nearCrumble || nearBall) {
          this.closeCallCooldown = 0.9;
          this.score += 50;
          this._spawnBurst(bot.group.position.x, bot.group.position.z, 0x38bdf8, 8);
          this._emitPopup(ox, oy, "⚡ CLOSE CALL! +50", "#38bdf8");
          this._syncUI();
        }
      }

      actor.fromX = bot.group.position.x;
      actor.fromZ = bot.group.position.z;
      const wp = this.gridToWorld(nx, ny);
      actor.toX = wp.x;
      actor.toZ = wp.z;
      actor.gx = nx;
      actor.gy = ny;
      actor.moveT = 0;
      actor.tileChecked = false;
      actor.yaw = Math.atan2(actor.toX - actor.fromX, actor.toZ - actor.fromZ);

      this._playBotAnim(bot, "Jump");
      if (isPlayer) {
        global.AudioFX.hop();
        const skin = BOT_SKINS.find((s) => s.id === this.currentSkinId) || BOT_SKINS[0];
        this._spawnBurst(actor.fromX, actor.fromZ, skin.trailHex, 4);
      }
      return true;
    }

    movePlayer(dirName) {
      return this._moveActor(this.player, this.playerBot, true, dirName);
    }

    setHeldDir(dirName) {
      this.heldDir = dirName || null;
    }

    _checkActorTileEvents(actor, bot, isPlayer) {
      if (!actor.alive || this.state !== "playing") return;
      const { gx, gy } = actor;
      const tile = this.tiles[gy]?.[gx];
      if (!tile || tile.state === "fallen") {
        this._killActor(actor, bot, isPlayer, false, isPlayer ? "Fell into the clouds below!" : "Rival AI fell into the abyss!");
        return;
      }

      if (this.fires.some((f) => f.x === gx && f.y === gy)) {
        this._killActor(
          actor, bot, isPlayer, true,
          isPlayer ? "Burned by Fire! (Fire ignores Shield)" : "Rival AI burned in Fire!"
        );
        return;
      }

      if (this.shieldPos && this.shieldPos.x === gx && this.shieldPos.y === gy) {
        this.shieldPos = null;
        if (this.shieldMesh) {
          this.itemsGroup.remove(this.shieldMesh);
          this.shieldMesh = null;
        }
        actor.hasShield = true;
        actor.stamina = Math.min(100, actor.stamina + 45);
        bot.shieldBubble.visible = true;
        if (isPlayer) {
          this.score += 50;
          global.AudioFX.shieldPickup();
          this._emitPopup(gx, gy, "🛡 SHIELD +50", "#38bdf8");
        } else {
          this._emitPopup(gx, gy, "⚠️ RIVAL SHIELD", "#fb7185");
        }
        const wp = this.gridToWorld(gx, gy);
        this._spawnBurst(wp.x, wp.z, 0x38bdf8, 12);
      }

      const starIdx = this.stars.findIndex((s) => s.x === gx && s.y === gy);
      if (starIdx !== -1) {
        const starObj = this.stars[starIdx];
        this.stars.splice(starIdx, 1);
        this.collectingStars.push({
          mesh: starObj.mesh,
          age: 0,
          maxAge: 0.44,
          startY: starObj.mesh.position.y,
        });

        const wp = this.gridToWorld(gx, gy);
        this._spawnBurst(wp.x, wp.z, 0xfacc15, 16);

        if (isPlayer) {
          this.starsCollected += 1;
          this.player.stamina = Math.min(100, this.player.stamina + 50);

          if (this.comboTimer > 0) this.comboCount = Math.min(5, this.comboCount + 1);
          else this.comboCount = 1;
          this.comboTimer = 6.0;

          const curPet = BOT_PETS.find((p) => p.id === this.currentPetId);
          const mult = (curPet && curPet.scoreMult) || 1.0;
          const pts = Math.round(200 * this.comboCount * mult);
          this.score += pts;
          global.AudioFX.starCollect(this.comboCount);
          const comboTxt = this.comboCount > 1 ? `+${pts} ★ x${this.comboCount}!` : `+${pts} ★`;
          this._emitPopup(gx, gy, comboTxt, "#facc15");

          if (this.gameMode === "vs_ai") {
            if ((this.starsCollected % 2 === 1 || this.shockwaveCharges === 0) && this.shockwaveCharges < 3) {
              this.shockwaveCharges += 1;
              this._emitPopup(gx, gy, "⚡ +1 SHOCKWAVE!", "#38bdf8");
            }
            if (this.vsSubMode === "stars" && this.starsCollected >= this.vsTargetStars) {
              this._endVsMatch(true, `First to ${this.vsTargetStars} Stars!`);
              return;
            }
            this.rivalHuntCountdown -= 1;
            if (this.rival.alive && this.rivalHuntCountdown <= 0) {
              this.rivalAggroTimer = 4.2;
              this.rivalHuntCountdown = 1 + Math.floor(Math.random() * 2);
              this._emitPopup(this.rival.gx, this.rival.gy, "😈 AI RUSH!", "#fb7185");
            }
            this._spawnStar();
          } else if (this.gameMode === "endless") {
            this._spawnStar();
          } else {
            if (this.starsCollected >= this.levelCfg.starsRequired) {
              this._winLevel();
              return;
            }
            this._spawnStar();
          }
        } else {
          this.rivalStars += 1;
          global.AudioFX.starCollect(1);
          this._emitPopup(gx, gy, "AI ★ +1", "#fb7185");
          if (this.gameMode === "vs_ai") {
            if (this.rivalStars % 2 === 1 && this.rivalShockwaves < 2) {
              this.rivalShockwaves += 1;
            }
            if (this.vsSubMode === "stars" && this.rivalStars >= this.vsTargetStars) {
              this._endVsMatch(false, `Rival AI reached ${this.vsTargetStars} Stars first!`);
              return;
            }
            this.rivalHuntCountdown -= 1;
            if (this.rival.alive && this.rivalHuntCountdown <= 0) {
              this.rivalAggroTimer = 5.0;
              this.rivalHuntCountdown = 1 + Math.floor(Math.random() * 2);
              this._emitPopup(this.rival.gx, this.rival.gy, "😈 AI RUSH!", "#fb7185");
            }
          }
          this._spawnStar();
        }
      }
      this._syncUI();
    }

    _handleActorHazardHit(actor, bot, isPlayer, isFire, reason) {
      if (!actor.alive || this.state !== "playing") return;
      if (isFire) {
        this._killActor(actor, bot, isPlayer, true, reason);
        return;
      }
      if (actor.invuln > 0) return;

      if (actor.hasShield) {
        actor.hasShield = false;
        const curPet = isPlayer ? BOT_PETS.find((p) => p.id === this.currentPetId) : null;
        actor.invuln = 1.25 + ((curPet && curPet.extraInvuln) || 0);
        if (isPlayer) this.shieldBreaks += 1;
        bot.shieldBubble.visible = false;
        this.shakeTime = 0.25;
        this.hitStopTimer = 0.055;
        if (isPlayer && this.ui.onFlash) this.ui.onFlash("rgba(56, 189, 248, 0.28)");
        global.AudioFX.shieldBreak();
        const wp = this.gridToWorld(actor.gx, actor.gy);
        this._spawnBurst(wp.x, wp.z, isPlayer ? 0x38bdf8 : 0xf43f5e, 14);
        this._emitPopup(actor.gx, actor.gy, "🛡 SAVED!", "#38bdf8");
        this._syncUI();
      } else {
        this._killActor(actor, bot, isPlayer, false, reason);
      }
    }

    _endVsMatch(playerWon, reason) {
      if (this.state !== "playing") return;
      this.state = "ending";
      this.heldDir = null;
      this.player.queuedMove = null;
      this.rival.queuedMove = null;
      global.CGWrapper.gameplayStop();

      const winActor = playerWon ? this.player : this.rival;
      const winBot = playerWon ? this.playerBot : this.rivalBot;
      if (playerWon) {
        this.score += 350;
        global.AudioFX.levelWin();
        global.CGWrapper.happytime();
      }
      if (winActor.alive && winActor.moveT >= 1.0) {
        this._playBotAnim(winBot, "Dance");
      }
      this._endZoomTarget = Math.max(11.0, this.camDist - 2.0);
      this._pendingEnd = {
        type: "vs",
        playerWon,
        winActor: winActor.alive ? winActor : null,
        winBot: winActor.alive ? winBot : null,
        celebrated: winActor.alive && winActor.moveT >= 1.0,
        timer: 1.05,
        args: [playerWon, reason, this.starsCollected, this.rivalStars, this.score],
      };
      this._syncUI();
    }

    _killActor(actor, bot, isPlayer, isFire, reason) {
      if (!actor.alive || this.state !== "playing") return;
      actor.alive = false;
      actor.invuln = 0;
      actor.queuedMove = null;
      if (isPlayer) this.heldDir = null;
      bot.group.visible = true;
      this.shakeTime = 0.45;
      this.hitStopTimer = 0.045;
      if (this.ui.onFlash) this.ui.onFlash(isFire ? "rgba(249, 115, 22, 0.34)" : "rgba(244, 63, 94, 0.32)");
      bot.shieldBubble.visible = false;
      this._playBotAnim(bot, "Death");

      const wp = this.gridToWorld(actor.gx, actor.gy);
      const isPit = this.tiles[actor.gy]?.[actor.gx]?.state === "fallen";
      if (isPit) {
        actor.fallingPit = true;
      } else {
        actor.deathKnock = {
          age: 0,
          dur: 0.44,
          startX: bot.group.position.x,
          startZ: bot.group.position.z,
          startY: bot.group.position.y,
          vx: -Math.sin(actor.yaw || 0) * 1.15,
          vz: -Math.cos(actor.yaw || 0) * 1.15,
          spinSide: isPlayer ? 0.24 : -0.24,
        };
      }
      global.AudioFX.die(isFire);
      this._spawnBurst(wp.x, wp.z, isFire ? 0xf97316 : 0xef4444, 22);
      if (isPlayer) {
        this._emitPopup(actor.gx, actor.gy, isFire ? "🔥 BURNED!" : (isPit ? "🕳️ FELL!" : "💥 WIPED OUT!"), "#fb7185");
      } else {
        this._emitPopup(actor.gx, actor.gy, "💥 RIVAL KO!", "#34d399");
      }

      if (this.gameMode === "vs_ai") {
        this._endVsMatch(!isPlayer, reason);
        return;
      }

      this.state = "ending";
      global.CGWrapper.gameplayStop();
      this._endZoomTarget = Math.max(10.5, this.camDist - 2.0);
      this._pendingEnd = {
        type: "dead",
        timer: 0.95,
        args: [
          reason,
          this.levelCfg.level,
          this.score,
          {
            gameMode: this.gameMode,
            wave: this.endlessWave,
            starsCollected: this.starsCollected,
          },
        ],
      };
      this._syncUI();
    }

    _winLevel() {
      if (this.state !== "playing") return;
      this.state = "ending";
      this.heldDir = null;
      this.player.queuedMove = null;
      for (const s of this.stars) this.itemsGroup.remove(s.mesh);
      this.stars = [];
      global.AudioFX.levelWin();
      global.CGWrapper.gameplayStop();

      // Calculate 1-3 Medals based on clear speed & shield discipline
      const parTime = 16 + this.levelCfg.starsRequired * 7;
      let medals = 1;
      if (this.elapsed <= parTime * 1.45 && this.shieldBreaks <= 1) medals = 2;
      if (this.elapsed <= parTime && this.shieldBreaks === 0) medals = 3;

      if (this.levelCfg.level % 5 === 0) {
        global.CGWrapper.happytime();
      }
      if (this.player.moveT >= 1.0) {
        this._playBotAnim(this.playerBot, "Dance");
        const wp = this.gridToWorld(this.player.gx, this.player.gy);
        this._spawnBurst(wp.x, wp.z, 0xfacc15, 22);
        this._emitPopup(this.player.gx, this.player.gy, "★ LEVEL CLEAR!", "#34d399");
      }
      this._endZoomTarget = Math.max(10.5, this.camDist - 2.4);
      this._pendingEnd = {
        type: "win",
        winActor: this.player,
        winBot: this.playerBot,
        celebrated: this.player.moveT >= 1.0,
        timer: 1.05,
        args: [this.levelCfg.level, this.score, medals, this.starsCollected],
      };
      this._syncUI();
    }

    _finishPendingEnd() {
      const pend = this._pendingEnd;
      if (!pend) return;
      this._pendingEnd = null;
      if (pend.type === "win") {
        this.state = "won";
        this.ui.onLevelWin(...pend.args);
      } else if (pend.type === "vs") {
        this.state = pend.playerWon ? "won" : "dead";
        this.ui.onVsEnd(...pend.args);
      } else {
        this.state = "dead";
        this.ui.onGameOver(...pend.args);
      }
      this._syncUI();
    }

    reviveWithShield() {
      this._pendingEnd = null;
      this._endZoomTarget = null;
      this.resetCamera();
      let safe = this.tiles[this.player.gy]?.[this.player.gx];
      if (!safe || safe.state !== "solid" || this.fires.some((f) => f.x === safe.x && f.y === safe.y)) {
        safe = this._randomFreeCell(0);
      }
      if (safe) {
        this.player.gx = safe.x;
        this.player.gy = safe.y;
        const wp = this.gridToWorld(safe.x, safe.y);
        this.player.fromX = this.player.toX = wp.x;
        this.player.fromZ = this.player.toZ = wp.z;
        this.playerBot.group.position.set(wp.x, 0, wp.z);
      }
      this.player.alive = true;
      this.player.fallingPit = false;
      this.player.pitY = 0;
      this.player.deathKnock = null;
      this.player.tileChecked = true;
      this.player.moveT = 1;
      this.player.hasShield = true;
      this.player.stamina = 100;
      this.player.fatigued = false;
      this.player.invuln = 1.6;
      this.playerBot.group.rotation.set(0, 0, 0);
      this.playerBot.bodyPivot.rotation.set(0, 0, 0);
      this.playerBot.bodyPivot.scale.set(1, 1, 1);
      this.playerBot.group.visible = true;
      this.playerBot.shieldBubble.visible = true;
      this._playBotAnim(this.playerBot, "Idle");

      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i];
        if (d.x === this.player.gx && d.y === this.player.gy) {
          this.hazardsGroup.remove(d.group, d.warn, d.shadowDisc);
          this.drops.splice(i, 1);
        }
      }

      this.state = "playing";
      global.CGWrapper.gameplayStart();
      this._syncUI();
    }

    _computeRivalMove() {
      const n = this.levelCfg.gridSize;
      const isPro = this.vsAiTier === "pro";
      const isDeath = this.vsSubMode === "death";

      const isTileDangerous = (x, y) => {
        if (x < 0 || x >= n || y < 0 || y >= n) return 999;
        const t = this.tiles[y][x];
        if (t.state === "fallen") return 999;
        if (this.fires.some((f) => f.x === x && f.y === y)) return 999;
        let danger = 0;
        if (t.state === "warning") {
          danger += t.timer < 0.75 ? 520 : (t.timer < 1.45 ? 240 : 60);
        }
        for (const d of this.drops) {
          if (d.x === x && d.y === y) {
            danger += d.timer < 1.35 ? (d.isFire ? 680 : 280) : 55;
          }
        }
        // Look ahead along active & charging cannon corridors
        for (const b of this.cannonBalls) {
          const wp = this.gridToWorld(x, y);
          const along = (wp.x - b.wx) * b.dirX + (wp.z - b.wz) * b.dirY;
          const perp = Math.abs((wp.x - b.wx) * b.dirY - (wp.z - b.wz) * b.dirX);
          if (along > -0.6 && along < 6.2 && perp < 0.72) danger += 320;
        }
        for (const c of this.cannons) {
          if (c.charging && ((c.dirX !== 0 && y === c.startCellY) || (c.dirY !== 0 && x === c.startCellX))) {
            danger += 135;
          }
        }
        return danger;
      };

      const countSafeExits = (x, y) => {
        let safe = 0;
        for (const dir of ["UP", "DOWN", "LEFT", "RIGHT"]) {
          const [dx, dy] = ACTIONS[dir];
          if (isTileDangerous(x + dx, y + dy) < 200) safe++;
        }
        return safe;
      };

      // 1. Tactical Shockwave when player is within range <= 2 & push knocks player into danger or steals star
      if (this.player.alive && this.rivalShockwaves > 0 && this.rivalShockCooldown <= 0) {
        const pdx = this.player.gx - this.rival.gx;
        const pdy = this.player.gy - this.rival.gy;
        const pdist = Math.abs(pdx) + Math.abs(pdy);
        if (pdist <= 2) {
          const sx = Math.abs(pdx) >= Math.abs(pdy) ? Math.sign(pdx) : 0;
          const sy = Math.abs(pdy) > Math.abs(pdx) ? Math.sign(pdy) : 0;
          const landX = Math.max(0, Math.min(n - 1, this.player.gx + sx * 2));
          const landY = Math.max(0, Math.min(n - 1, this.player.gy + sy * 2));
          const blastDanger = isTileDangerous(landX, landY);
          const curDanger = isTileDangerous(this.rival.gx, this.rival.gy);
          if (blastDanger >= 90 || (isDeath && curDanger < 150) || (this.rivalAggroTimer > 0 && pdist <= 2)) {
            if (this._triggerRivalShockwave()) return;
          }
        }
      }

      // 2. Choose smart objective (fix .gx/.gy vs .x/.y coordinate lookup!)
      let targetX = null;
      let targetY = null;
      const shouldHunt = this.player.alive && (isDeath || this.rivalAggroTimer > 0);
      if (shouldHunt && (isDeath || this.rival.hasShield || this.stars.length === 0 || isPro)) {
        targetX = this.player.gx;
        targetY = this.player.gy;
      } else {
        let bestGoalDist = Infinity;
        for (const s of this.stars) {
          const sDanger = isTileDangerous(s.x, s.y);
          if (sDanger >= 500) continue;
          const pDist = this.player.alive ? (Math.abs(s.x - this.player.gx) + Math.abs(s.y - this.player.gy)) : 99;
          const rDist = Math.abs(s.x - this.rival.gx) + Math.abs(s.y - this.rival.gy);
          const score = rDist + (sDanger > 50 ? 2 : 0) - (isPro && rDist <= pDist ? 0.5 : 0);
          if (score < bestGoalDist) {
            bestGoalDist = score;
            targetX = s.x;
            targetY = s.y;
          }
        }
        if (!this.rival.hasShield && this.shieldPos && isTileDangerous(this.shieldPos.x, this.shieldPos.y) < 300) {
          const ds = Math.abs(this.shieldPos.x - this.rival.gx) + Math.abs(this.shieldPos.y - this.rival.gy);
          if (ds <= bestGoalDist + (isDeath ? 4 : 1)) {
            targetX = this.shieldPos.x;
            targetY = this.shieldPos.y;
          }
        }
      }
      if (targetX === null && this.player.alive) {
        targetX = this.player.gx;
        targetY = this.player.gy;
      }

      // 3. Aggressive Shove when adjacent to Player
      if (this.player.alive && this.rival.pushCooldown <= 0) {
        for (const dir of ["UP", "DOWN", "LEFT", "RIGHT"]) {
          const [dx, dy] = ACTIONS[dir];
          if (this.rival.gx + dx === this.player.gx && this.rival.gy + dy === this.player.gy) {
            const pPushDanger = isTileDangerous(this.player.gx + dx, this.player.gy + dy);
            const rushShove = (this.rivalAggroTimer > 0 || isDeath || isPro) && Math.random() < (isPro ? 0.90 : 0.72);
            if (pPushDanger >= 60 || rushShove) {
              this.rivalAggroTimer = Math.max(0, this.rivalAggroTimer - 1.5);
              this._moveActor(this.rival, this.rivalBot, false, dir);
              return;
            }
          }
        }
      }

      if (targetX === null) return;
      const curDanger = isTileDangerous(this.rival.gx, this.rival.gy);
      let bestDir = null;
      let bestScore = Infinity;
      for (const dir of ["UP", "DOWN", "LEFT", "RIGHT"]) {
        const [dx, dy] = ACTIONS[dir];
        const nx = this.rival.gx + dx;
        const ny = this.rival.gy + dy;
        const d = isTileDangerous(nx, ny);
        if (d >= 500) continue;
        const exits = countSafeExits(nx, ny);
        const trapPenalty = exits === 0 ? 360 : (exits === 1 ? 65 : 0);
        const distGoal = Math.abs(nx - targetX) + Math.abs(ny - targetY);
        const centerBias = (Math.abs(nx - (n - 1) * 0.5) + Math.abs(ny - (n - 1) * 0.5)) * 0.08;
        const sc = d * 2.2 + trapPenalty + distGoal + centerBias + Math.random() * 0.08;
        if (sc < bestScore) {
          bestScore = sc;
          bestDir = dir;
        }
      }

      const curScore = curDanger * 2.2 + Math.abs(this.rival.gx - targetX) + Math.abs(this.rival.gy - targetY);
      if (bestDir && (curDanger > 25 || bestScore < curScore)) {
        this._moveActor(this.rival, this.rivalBot, false, bestDir);
      }
    }

    _resize() {
      const parent = this.canvas.parentElement;
      const w = parent.clientWidth, h = parent.clientHeight;
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / Math.max(1, h);
        this.camera.updateProjectionMatrix();
        if (!this.showcaseMode) this.resetCamera();
      }
    }

    _updateEnvironmentEffects(dt, now) {
      for (const c of this.clouds) {
        c.group.position.x += c.speed * dt;
        c.group.position.y += Math.sin(now * 0.0012 + c.bobPhase) * 0.36 * dt;
        if (c.group.position.x > 46) c.group.position.x = -46;
      }

      if (this.mistGroup.visible) {
        for (const m of this.mistClouds) {
          if (!m.group.visible) continue;
          m.group.position.x += m.speed * dt;
          if (m.group.position.x > 14) m.group.position.x = -14;
        }
      }

      if (this.thrusters) {
        const pulse = 0.88 + Math.sin(now * 0.008) * 0.14;
        for (const t of this.thrusters) {
          t.plume.scale.set(pulse, 0.85 + Math.sin(now * 0.014) * 0.20, pulse);
        }
      }
      for (const cap of this.cornerCaps || []) {
        cap.rotation.y += dt * 1.5;
      }
      for (const isl of this.skyIslets || []) {
        isl.group.position.y = isl.baseY + Math.sin(now * 0.0007 + isl.phase) * 0.42;
      }
      if (this.playerTileGuide) {
        const twp = this.gridToWorld(this.player.gx, this.player.gy);
        this.playerTileGuide.visible = this.showcaseMode || (this.state === "playing" && this.player.alive);
        this.playerTileGuide.position.set(twp.x, 0.018, twp.z);
        const guideScale = this.showcaseMode ? 1.48 + Math.sin(now * 0.005) * 0.07 : 1.0;
        this.playerTileGuide.scale.set(guideScale, 1, guideScale);
        if (this.showcaseMode) {
          const curSkin = BOT_SKINS.find((sk) => sk.id === this.currentSkinId) || BOT_SKINS[0];
          this.playerTileGuide.material.color.setHex(curSkin.ringHex);
        } else {
          this.playerTileGuide.material.color.setHex(0x7dd3fc);
        }
      }
      if (this.playerBot.shieldBubble.visible) {
        this.playerBot.shieldBubble.rotation.y += dt * 0.95;
      }
      if (this.skyStars) {
        this.skyStars.visible = this.levelCfg.weather !== "rain";
        this.skyStars.rotation.y += dt * 0.008;
      }

      if (this.rainLines.visible) {
        const attr = this.rainLines.geometry.attributes.position;
        const arr = attr.array;
        for (let i = 0; i < arr.length; i += 6) {
          arr[i] -= 2.8 * dt;
          arr[i + 1] -= 19.0 * dt;
          arr[i + 3] = arr[i] - 0.14;
          arr[i + 4] = arr[i + 1] - 0.85;
          if (arr[i + 1] < -4) {
            const rx = (Math.random() - 0.5) * 26;
            const ry = 14 + Math.random() * 4;
            const rz = (Math.random() - 0.5) * 26;
            arr[i] = rx; arr[i + 1] = ry; arr[i + 2] = rz;
            arr[i + 3] = rx - 0.14; arr[i + 4] = ry - 0.85; arr[i + 5] = rz + 0.08;
          }
        }
        attr.needsUpdate = true;
      }

      if (this.sunMotes.visible) {
        const attr = this.sunMotes.geometry.attributes.position;
        const arr = attr.array;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 1] += 1.2 * dt;
          if (arr[i + 1] > 9) arr[i + 1] = -2;
        }
        attr.needsUpdate = true;
      }

      if (this.skyFlash > 0) {
        this.skyFlash = Math.max(0, this.skyFlash - dt * 3.2);
        this.skyMat.uniforms.uFlash.value = this.skyFlash;
        this.lightningLight.intensity = this.skyFlash * 6.0;
      }
    }

    _loop(now) {
      requestAnimationFrame(this._loop);
      this._resize();
      const dt = Math.min(0.05, (now - this._lastFrame) / 1000);
      this._lastFrame = now;

      if (this.hitStopTimer > 0) {
        this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
        this.renderer.render(this.scene, this.camera);
        return;
      }

      if (this.playerBot.mixer) this.playerBot.mixer.update(dt);
      if (this.rivalBot.mixer) this.rivalBot.mixer.update(dt);
      if (this.petMixer) this.petMixer.update(dt);
      this._updateEnvironmentEffects(dt, now);
      this.skyDome.position.copy(this.camera.position);

      if (this.playerBot.auraGroup && this.playerBot.auraGroup.visible) {
        this.playerBot.auraGroup.rotation.y += dt * 2.3;
        this.playerBot.auraRing2.rotation.y -= dt * 3.1;
        for (const sat of this.playerBot.satellites || []) {
          sat.mesh.position.y = sat.baseY + Math.sin(now * 0.005 + sat.phase) * 0.14;
          sat.mesh.rotation.y += dt * 3.0;
        }
        const curSkin = BOT_SKINS.find((s) => s.id === this.currentSkinId) || BOT_SKINS[0];
        if (curSkin.effect === "prism") {
          const h1 = (now * 0.00045) % 1;
          const h2 = (h1 + 0.33) % 1;
          this.playerBot.auraRing.material.color.setHSL(h1, 0.95, 0.62);
          this.playerBot.auraRing2.material.color.setHSL(h2, 0.95, 0.62);
          this.playerBot.satMat1.color.setHSL(h1, 0.95, 0.68);
          this.playerBot.satMat2.color.setHSL(h2, 0.95, 0.68);
        }
        // Ambient rising multi-color sparks around the bot
        const emitRate = this.showcaseMode ? 12.0 : 5.5;
        if ((this.showcaseMode || this.state === "playing") && Math.random() < dt * emitRate && this.particles.length < 150) {
          const bp = this.playerBot.group.position;
          const ang = Math.random() * Math.PI * 2;
          const rad = 0.36 + Math.random() * 0.32;
          const col = Math.random() < 0.5 ? curSkin.ringHex : curSkin.accentHex;
          const spark = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.055, 0),
            new THREE.MeshBasicMaterial({ color: col })
          );
          spark.position.set(bp.x + Math.cos(ang) * rad, bp.y + 0.15 + Math.random() * 0.45, bp.z + Math.sin(ang) * rad);
          this.fxGroup.add(spark);
          this.particles.push({
            mesh: spark,
            vx: Math.cos(ang) * 0.35,
            vy: 2.8 + Math.random() * 1.4,
            vz: Math.sin(ang) * 0.35,
            age: 0,
            maxAge: 0.45,
          });
        }
      }
      if (this.rivalBot.group.visible && this.rivalBot.auraGroup) {
        this.rivalBot.auraGroup.rotation.y -= dt * 2.1;
      }

      if (this.petRig && this.petRig.group.visible) {
        const bp = this.playerBot.group.position;
        const bob = this.petRig.isFlying ? Math.sin(now * 0.005) * 0.12 : 0;
        const offX = this.showcaseMode ? -0.82 : -Math.sin(this.playerBot.group.rotation.y) * 1.02 + 0.52;
        const offZ = this.showcaseMode ? 0.46 : -Math.cos(this.playerBot.group.rotation.y) * 1.02 + 0.32;
        const tx = bp.x + offX;
        const baseY = this.petRig.isFlying ? (this.showcaseMode ? 0.24 : 0.78) : 0.03;
        const ty = baseY + bob;
        const tz = bp.z + offZ;
        const k = Math.min(1, dt * 7.0);
        this.petRig.group.position.x += (tx - this.petRig.group.position.x) * k;
        this.petRig.group.position.y += (ty - this.petRig.group.position.y) * k;
        this.petRig.group.position.z += (tz - this.petRig.group.position.z) * k;
        this.petRig.group.rotation.y = this.showcaseMode ? now * 0.0012 : this.playerBot.group.rotation.y;
      }

      if (this.showcaseMode) {
        const bp = this.playerBot.group.position;
        if (this.showcaseEmoteUntil > 0 && now >= this.showcaseEmoteUntil) {
          this.showcaseEmoteUntil = 0;
          this._playBotAnim(this.playerBot, "Idle");
        }
        this.playerBot.group.rotation.y += dt * 0.85 + this.showcaseYawOffset;
        this.showcaseYawOffset *= Math.max(0, 1 - dt * 6.0);
        const w = this.canvas.clientWidth;
        const h = this.canvas.clientHeight;
        const aspect = this.camera.aspect || 1;
        if (w > 700) {
          const shiftRight = h < 500 ? 0.58 : 0.72;
          const distZ = h < 500 ? 3.25 : 3.15;
          const camY = h < 500 ? 1.65 : 1.78;
          this.camera.position.set(bp.x + 0.45 + Math.sin(this.showcaseYawOffset) * 0.35, camY, bp.z + distZ);
          this.camera.lookAt(bp.x + shiftRight, h < 500 ? 0.32 : 0.32, bp.z);
        } else {
          const pullBack = aspect < 0.7 ? 5.45 : 3.4;
          this.camera.position.set(bp.x, 1.45, bp.z + pullBack);
          this.camera.lookAt(bp.x, -0.30, bp.z);
        }
      } else if (this.state === "menu") {
        this.playerBot.group.rotation.y = Math.sin(now * 0.00085) * 0.35;
        this.camYaw = Math.sin(now * 0.0004) * 0.28;
        this._updateCamera();
      } else if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        this._updateCamera();
      }

      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        s.mesh.children[0].rotation.y += dt * 2.4;
        s.mesh.position.y = 0.18 + Math.sin(now * 0.004 + i) * 0.10;
      }
      if (this.shieldMesh) {
        this.shieldMesh.rotation.y -= dt * 2.0;
        this.shieldMesh.position.y = 0.16 + Math.cos(now * 0.0045) * 0.08;
      }
      for (const f of this.fires) {
        f.cones.forEach((cone, idx) => {
          const s = 0.84 + Math.sin(now * 0.017 + idx * 2.0 + f.x) * 0.25;
          cone.scale.set(1, s, 1);
        });
        if (Math.random() < dt * 4.5 && this.particles.length < 140) {
          const wp = this.gridToWorld(f.x, f.y);
          const spark = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.08, 0.08),
            new THREE.MeshBasicMaterial({ color: 0xfacc15 })
          );
          spark.position.set(wp.x + (Math.random() - 0.5) * 0.35, 0.45, wp.z + (Math.random() - 0.5) * 0.35);
          this.fxGroup.add(spark);
          this.particles.push({
            mesh: spark,
            vx: (Math.random() - 0.5) * 0.5,
            vy: 2.2 + Math.random() * 1.4,
            vz: (Math.random() - 0.5) * 0.5,
            age: 0,
            maxAge: 0.42,
          });
        }
      }

      for (let i = this.shockwaveRings.length - 1; i >= 0; i--) {
        const sr = this.shockwaveRings[i];
        sr.age += dt;
        const f = sr.age / sr.maxAge;
        if (f >= 1) {
          this.fxGroup.remove(sr.mesh);
          this.shockwaveRings.splice(i, 1);
          continue;
        }
        const sc = 1 + f * 5.2;
        sr.mesh.scale.set(sc, sc, 1);
        sr.mesh.material.opacity = 0.95 * (1 - f);
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          this.fxGroup.remove(p.mesh);
          this.particles.splice(i, 1);
          continue;
        }
        p.vy -= 11 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y = Math.max(0.04, p.mesh.position.y + p.vy * dt);
        p.mesh.position.z += p.vz * dt;
        const sc = 1 - p.age / p.maxAge;
        p.mesh.scale.set(sc, sc, sc);
      }

      for (let i = this.collectingStars.length - 1; i >= 0; i--) {
        const cs = this.collectingStars[i];
        cs.age += dt;
        const p = Math.min(1, cs.age / cs.maxAge);
        if (p >= 1) {
          this.itemsGroup.remove(cs.mesh);
          this.collectingStars.splice(i, 1);
          continue;
        }
        const easeOut = 1 - Math.pow(1 - p, 2);
        cs.mesh.position.y = cs.startY + easeOut * 1.55;
        if (cs.mesh.children[0]) cs.mesh.children[0].rotation.y += dt * 15;
        const sc = p < 0.32 ? 1 + p * 1.1 : Math.max(0.01, 1.35 * (1 - (p - 0.32) / 0.68));
        cs.mesh.scale.setScalar(sc);
      }

      for (const [actor, bot] of [[this.player, this.playerBot], [this.rival, this.rivalBot]]) {
        if (actor.fallingPit) {
          actor.pitY -= 9.5 * dt;
          bot.group.position.y = actor.pitY;
          bot.group.rotation.x += dt * 4;
        } else if (actor.deathKnock) {
          const dk = actor.deathKnock;
          dk.age = Math.min(dk.dur, dk.age + dt);
          const f = dk.age / dk.dur;
          const easeOut = 1 - Math.pow(1 - f, 2);
          bot.group.position.x = dk.startX + dk.vx * 0.45 * easeOut;
          bot.group.position.z = dk.startZ + dk.vz * 0.45 * easeOut;
          bot.group.position.y = dk.startY * (1 - easeOut) + Math.sin(f * Math.PI) * 0.34;
          bot.bodyPivot.rotation.x = -0.68 * easeOut;
          bot.bodyPivot.rotation.z = dk.spinSide * easeOut;
        }
      }

      if (this.state === "playing") {
        this._updatePlaying(dt, now);
      } else if (this.state === "ending") {
        this._updateEnding(dt, now);
      }

      this.renderer.render(this.scene, this.camera);
    }

    _applyActorHopPose(actor, bot, dt) {
      if (actor.landSquash > 0) {
        actor.landSquash = Math.max(0, actor.landSquash - dt * 7.5);
      }
      const sq = actor.landSquash || 0;
      bot.bodyPivot.scale.set(1 + sq * 0.14, 1 - sq * 0.16, 1 + sq * 0.14);

      const t = actor.moveT;
      const ease = t * t * (3 - 2 * t);
      const bx = actor.fromX + (actor.toX - actor.fromX) * ease;
      const bz = actor.fromZ + (actor.toZ - actor.fromZ) * ease;
      const arc = Math.sin(t * Math.PI);
      const hop = arc * 0.36;
      bot.group.position.set(bx, hop, bz);
      bot.bodyPivot.rotation.x = arc * 0.14;

      let diff = actor.yaw - bot.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      bot.group.rotation.y += diff * Math.min(1, dt * 14);
    }

    _updateEnding(dt, now) {
      const pend = this._pendingEnd;
      if (!pend) return;

      if (this._endZoomTarget !== null) {
        this.camDist += (this._endZoomTarget - this.camDist) * Math.min(1, dt * 3.4);
        this._updateCamera();
      }

      if (pend.winActor && pend.winBot) {
        const wa = pend.winActor;
        const wb = pend.winBot;
        if (wa.moveT < 1.0) {
          wa.moveT = Math.min(1.0, wa.moveT + dt / 0.15);
          this._applyActorHopPose(wa, wb, dt);
        } else {
          if (!pend.celebrated) {
            pend.celebrated = true;
            wa.landSquash = 1.0;
            this._applyActorHopPose(wa, wb, dt);
            this._playBotAnim(wb, "Dance");
            const wp = this.gridToWorld(wa.gx, wa.gy);
            this._spawnBurst(wp.x, wp.z, 0xfacc15, 22);
            this._emitPopup(
              wa.gx,
              wa.gy,
              pend.type === "vs" ? (pend.playerWon ? "🏆 VICTORY!" : "🤖 AI WINS!") : "★ LEVEL CLEAR!",
              pend.type === "vs" && !pend.playerWon ? "#fb7185" : "#34d399"
            );
          } else {
            if (wa.landSquash > 0) {
              wa.landSquash = Math.max(0, wa.landSquash - dt * 7.5);
              const sq = wa.landSquash;
              wb.bodyPivot.scale.set(1 + sq * 0.14, 1 - sq * 0.16, 1 + sq * 0.14);
            }
            wb.bodyPivot.rotation.x = 0;
            wb.group.position.y = Math.abs(Math.sin(now * 0.008)) * 0.16;
          }
        }
      }

      pend.timer -= dt;
      if (pend.timer <= 0) {
        this._finishPendingEnd();
      }
    }

    _updateActorAnim(actor, bot, isPlayer, dt, now, hopDur) {
      if (!actor.alive) return;
      if (actor.pushCooldown > 0) actor.pushCooldown = Math.max(0, actor.pushCooldown - dt);

      if (actor.moveT >= 1.0) {
        const curPet = isPlayer ? BOT_PETS.find((p) => p.id === this.currentPetId) : null;
        const regen = (this.levelCfg.weather === "sunny" ? 28 : 45) + ((curPet && curPet.stamBonus) || 0);
        actor.stamina = Math.min(100, actor.stamina + regen * dt);
        if (actor.stamina >= 35) actor.fatigued = false;
      }

      if (actor.invuln > 0) {
        actor.invuln = Math.max(0, actor.invuln - dt);
        bot.group.visible = Math.floor(now / 70) % 2 === 0;
      } else {
        bot.group.visible = true;
      }

      const prevT = actor.moveT;
      if (actor.moveT < 1.0) {
        actor.moveT = Math.min(1.0, actor.moveT + dt / hopDur);
        if (!actor.tileChecked && actor.moveT >= 0.85) {
          actor.tileChecked = true;
          this._checkActorTileEvents(actor, bot, isPlayer);
          if (this.state !== "playing" || !actor.alive) {
            if (actor.alive) this._applyActorHopPose(actor, bot, dt);
            return;
          }
        }
        if (prevT < 1.0 && actor.moveT >= 1.0) {
          const nextDir = actor.queuedMove || (isPlayer && this.state === "playing" ? this.heldDir : null);
          actor.queuedMove = null;
          if (nextDir && this._moveActor(actor, bot, isPlayer, nextDir)) {
            // Smooth continuous stride without stuttering to Idle
          } else {
            actor.landSquash = 1.0;
            this._playBotAnim(bot, "Idle");
          }
        }
      }
      this._applyActorHopPose(actor, bot, dt);
    }

    _updatePlaying(dt, now) {
      this.elapsed += dt;
      if (this.closeCallCooldown > 0) {
        this.closeCallCooldown = Math.max(0, this.closeCallCooldown - dt);
      }
      if (this.gameMode === "endless") {
        this.endlessWaveTimer -= dt;
        if (this.endlessWaveTimer <= 0) {
          this._advanceEndlessWave();
        }
      }
      if (this.comboTimer > 0) {
        this.comboTimer = Math.max(0, this.comboTimer - dt);
        if (this.comboTimer === 0) this.comboCount = 0;
      }

      const weather = this.levelCfg.weather || "clear";
      const isAdv = this.gameMode === "adventure";
      let hopDur = isAdv ? 0.195 : 0.165;
      if (weather === "rain" || weather === "storm") hopDur = isAdv ? 0.265 : 0.24;
      if (this.player.fatigued) hopDur = isAdv ? 0.32 : 0.29;

      this._updateActorAnim(this.player, this.playerBot, true, dt, now, hopDur);
      if (this.gameMode === "vs_ai") {
        this._updateActorAnim(this.rival, this.rivalBot, false, dt, now, this.rivalHopDur || 0.19);
        if (this.rivalAggroTimer > 0) this.rivalAggroTimer = Math.max(0, this.rivalAggroTimer - dt);
        if (this.rivalShockCooldown > 0) this.rivalShockCooldown = Math.max(0, this.rivalShockCooldown - dt);
        if (this.rival.alive) {
          this.rivalTimer -= dt;
          if (this.rivalTimer <= 0) {
            this.rivalTimer = this.rivalStepCd || 0.28;
            this._computeRivalMove();
          }
        }
      }

      // 1. Falling Drops
      this.dropTimer -= dt;
      if (this.dropTimer <= 0) {
        const speedFactor = this.gameMode === "vs_ai" ? Math.max(0.72, 1.0 - this.elapsed * 0.005) : 1.0;
        this.dropTimer = this.levelCfg.dropInterval * speedFactor;
        this._spawnDropWave();
      }

      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i];
        d.timer -= dt;
        const frac = Math.max(0, d.timer / d.maxTime);
        d.group.position.y = 0.15 + frac * 5.8;
        d.body.rotation.y += dt * 1.9;
        this._updateTileWarning(d.warn, frac, now);
        d.shadowDisc.scale.setScalar(0.5 + (1 - frac) * 0.65);
        d.shadowDisc.material.opacity = 0.15 + (1 - frac) * 0.45;

        if (d.timer <= 0) {
          const pos = this.gridToWorld(d.x, d.y);
          this.hazardsGroup.remove(d.group, d.warn, d.shadowDisc);
          this.drops.splice(i, 1);
          this._spawnBurst(pos.x, pos.z, d.isFire ? 0xf97316 : 0xfbbf24, 7);
          this.score += 10;

          if (this.player.gx === d.x && this.player.gy === d.y) {
            this._handleActorHazardHit(
              this.player, this.playerBot, true, d.isFire,
              d.isFire ? "Burned by Fire Meteor! (Fire ignores Shield)" : "Crushed by falling obstacle!"
            );
            if (this.state !== "playing") return;
          }
          if (this.gameMode === "vs_ai" && this.rival.alive && this.rival.gx === d.x && this.rival.gy === d.y) {
            this._handleActorHazardHit(
              this.rival, this.rivalBot, false, d.isFire,
              d.isFire ? "Rival AI burned by Fire Meteor!" : "Rival AI crushed by falling obstacle!"
            );
            if (this.state !== "playing") return;
          }
        }
      }

      // 2. Collapsing Grid Tiles
      if (this.levelCfg.fallingTilesInterval > 0) {
        this.tileFallTimer -= dt;
        if (this.tileFallTimer <= 0) {
          this.tileFallTimer = this.levelCfg.fallingTilesInterval;
          this._triggerFallingTile();
        }
      }

      const n = this.levelCfg.gridSize;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const t = this.tiles[y][x];
          if (t.state === "warning") {
            t.timer -= dt;
            const blink = Math.floor(now / 100) % 2 === 0;
            t.mesh.material.color.setHex(blink ? 0xef4444 : 0xf59e0b);
            t.mesh.material.emissive.setHex(0x7f1d1d);
            t.mesh.position.y = -0.13 + (Math.random() - 0.5) * 0.04;
            if (t.timer <= 0) {
              t.state = "fallen";
              t.respawnTimer = 8.5;
              global.AudioFX.tileFall();
              if (this.player.gx === x && this.player.gy === y) {
                this._killActor(this.player, this.playerBot, true, false, "The floor collapsed beneath you!");
                return;
              }
              if (this.gameMode === "vs_ai" && this.rival.alive && this.rival.gx === x && this.rival.gy === y) {
                this._killActor(this.rival, this.rivalBot, false, false, "Floor collapsed beneath Rival AI!");
                return;
              }
            }
          } else if (t.state === "fallen") {
            t.mesh.position.y -= 10 * dt;
            t.mesh.visible = t.mesh.position.y > -7;
            t.respawnTimer -= dt;
            if (t.respawnTimer <= 0) {
              t.state = "solid";
              t.mesh.visible = true;
              t.mesh.position.y = -0.13;
              t.mesh.material.color.setHex(t.baseColor);
              t.mesh.material.emissive.setHex(0x081424);
            }
          }
        }
      }

      // 3. Choreographed Outer Wall Cannons
      if (this.cannons.length > 0) {
        this.cannonTimer -= dt;
        if (this.cannonTimer <= 0) {
          this.cannonTimer = this.levelCfg.cannonInterval;
          this._triggerCannonPattern();
        }

        for (let i = this.cannonQueue.length - 1; i >= 0; i--) {
          const q = this.cannonQueue[i];
          q.delay -= dt;
          if (q.delay <= 0) {
            if (!q.cannon.charging) {
              q.cannon.charging = true;
              q.cannon.chargeTime = 1.25;
              q.cannon.laser.visible = true;
              global.AudioFX.cannonCharge();
            }
            this.cannonQueue.splice(i, 1);
          }
        }

        for (const c of this.cannons) {
          if (c.recoil > 0) {
            c.recoil = Math.max(0, c.recoil - dt * 1.45);
            c.group.position.set(c.baseX - c.dirX * c.recoil, c.baseY, c.baseZ - c.dirY * c.recoil);
          }
          if (c.charging) {
            c.chargeTime -= dt;
            c.laser.material.opacity = 0.35 + Math.abs(Math.sin(now * 0.02)) * 0.55;
            c.muzzleRing.material.color.setHex(Math.floor(now / 80) % 2 === 0 ? 0xef4444 : 0xfbbf24);
            if (c.chargeTime <= 0) {
              c.muzzleRing.material.color.setHex(0xfbbf24);
              this._fireCannon(c);
            }
          }
        }
      }

      const half = (n - 1) * 0.5 + 0.9;
      for (let i = this.cannonBalls.length - 1; i >= 0; i--) {
        const b = this.cannonBalls[i];
        b.wx += b.dirX * b.speed * dt;
        b.wz += b.dirY * b.speed * dt;
        b.mesh.position.set(b.wx, 0.20, b.wz);

        const pWorld = this.gridToWorld(this.player.gx, this.player.gy);
        const pdx = b.wx - pWorld.x, pdz = b.wz - pWorld.z;
        if (pdx * pdx + pdz * pdz < 0.30) {
          this.hazardsGroup.remove(b.mesh);
          this.cannonBalls.splice(i, 1);
          this._handleActorHazardHit(this.player, this.playerBot, true, false, "Blasted by an Outer Wall Cannon!");
          if (this.state !== "playing") return;
          continue;
        }

        if (this.gameMode === "vs_ai" && this.rival.alive) {
          const rWorld = this.gridToWorld(this.rival.gx, this.rival.gy);
          const rdx = b.wx - rWorld.x, rdz = b.wz - rWorld.z;
          if (rdx * rdx + rdz * rdz < 0.30) {
            this.hazardsGroup.remove(b.mesh);
            this.cannonBalls.splice(i, 1);
            this._handleActorHazardHit(this.rival, this.rivalBot, false, false, "Rival AI blasted by Wall Cannon!");
            if (this.state !== "playing") return;
            continue;
          }
        }

        if (Math.abs(b.wx) > half || Math.abs(b.wz) > half) {
          this.hazardsGroup.remove(b.mesh);
          this.cannonBalls.splice(i, 1);
          this.score += 15;
        }
      }

      // 4. Jagged Thunderstorm Lightning Strikes
      if (this.levelCfg.lightningInterval > 0) {
        this.lightningTimer -= dt;
        if (this.lightningTimer <= 0) {
          this.lightningTimer = this.levelCfg.lightningInterval;
          this._spawnLightningStrike();
        }
      }

      for (let i = this.lightningStrikes.length - 1; i >= 0; i--) {
        const l = this.lightningStrikes[i];
        if (!l.boltMesh) {
          l.timer -= dt;
          const frac = Math.max(0, l.timer / (l.maxTime || 1.25));
          this._updateTileWarning(l.warn, frac, now);
          if (l.timer <= 0) {
            this.hazardsGroup.remove(l.warn);
            const bolt = createJaggedBoltMesh(l.wx, l.wz);
            this.hazardsGroup.add(bolt);
            l.boltMesh = bolt;
            l.flashTimer = 0.28;
            this.skyFlash = 0.9;
            this.shakeTime = 0.24;
            global.AudioFX.lightning();
            this._spawnBurst(l.wx, l.wz, 0x7dd3fc, 12);

            if (this.player.gx === l.x && this.player.gy === l.y) {
              this._handleActorHazardHit(this.player, this.playerBot, true, false, "Struck by Thunderstorm Lightning!");
              if (this.state !== "playing") return;
            }
            if (this.gameMode === "vs_ai" && this.rival.alive && this.rival.gx === l.x && this.rival.gy === l.y) {
              this._handleActorHazardHit(this.rival, this.rivalBot, false, false, "Rival AI struck by Lightning!");
              if (this.state !== "playing") return;
            }
          }
        } else {
          l.flashTimer -= dt;
          if (l.flashTimer <= 0) {
            this.hazardsGroup.remove(l.boltMesh);
            this.lightningStrikes.splice(i, 1);
          }
        }
      }

      this._syncUI();
    }

    _syncUI() {
      this.ui.onSync({
        gameMode: this.gameMode,
        vsSubMode: this.vsSubMode,
        endlessWave: this.endlessWave,
        state: this.state,
        level: this.levelCfg,
        starsCollected: this.starsCollected,
        rivalStars: this.rivalStars,
        vsTargetStars: this.vsTargetStars,
        shockwaveCharges: this.shockwaveCharges,
        comboCount: this.comboCount,
        hasShield: this.player.hasShield,
        stamina: this.player.stamina,
        fatigued: this.player.fatigued,
        score: this.score,
      });
    }
  }

  /**
   * Playful animated 3D Mascot Stage running on top of the Home Card roof edge:
   * chases glowing 3D butterflies, performs mid-air 360 flips, waves/points toward
   * the player, and cycles through Bot Skins with sparkle bursts.
   */
  class HomeMascotStage {
    constructor(canvas) {
      this.canvas = canvas;
      this.active = true;
      this.skinIdx = 0;
      this.act = "chase";
      this.actTimer = 3.2;
      this.actDur = 3.2;
      this.botX = -1.2;
      this.botYaw = Math.PI * 0.45;
      this.flipSpin = 0;
      this.sparkles = [];
      this.butterflies = [];

      try {
        this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.setClearColor(0x000000, 0);
      } catch (_) {
        this.renderer = null;
        return;
      }

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(34, 3.8, 0.1, 40);
      this.camera.position.set(0, 0.56, 2.78);
      this.camera.lookAt(0, 0.52, 0);

      this.scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.55));
      const key = new THREE.DirectionalLight(0xffffff, 1.35);
      key.position.set(2.5, 4.5, 4.5);
      const rimCyan = new THREE.DirectionalLight(0x38bdf8, 0.95);
      rimCyan.position.set(-4, 2, -2);
      const rimGold = new THREE.DirectionalLight(0xfacc15, 0.55);
      rimGold.position.set(4, 1.5, -1);
      this.scene.add(key, rimCyan, rimGold);

      this.botRoot = new THREE.Group();
      this.botFlipPivot = new THREE.Group();
      this.botRoot.add(this.botFlipPivot);
      this.botRoot.position.set(this.botX, 0, 0);
      this.scene.add(this.botRoot);

      this.glbRoot = null;
      this.mixer = null;
      this.actions = {};
      this.activeAnim = "";

      this._buildButterflies();
      this._loadRobot();

      this.canvas.addEventListener("click", () => this.triggerFlipAndCostume());

      this._last = performance.now();
      this._tick = this._tick.bind(this);
      requestAnimationFrame(this._tick);
    }

    _buildButterflies() {
      const wingGeo = new THREE.BufferGeometry();
      wingGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
        0, 0, 0,
        0.22, 0.17, 0.05,
        0.24, -0.05, 0.0,
        0, 0, 0,
        0.24, -0.05, 0.0,
        0.12, -0.18, -0.04,
      ]), 3));
      wingGeo.computeVertexNormals();

      const palette = [0x38bdf8, 0xfacc15, 0xf472b6];
      for (let i = 0; i < 3; i++) {
        const g = new THREE.Group();
        const col = palette[i];
        const wMat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.94 });
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024, 0.024, 0.18, 6),
          new THREE.MeshBasicMaterial({ color: 0xf8fafc })
        );
        body.rotation.x = Math.PI * 0.42;

        const leftPivot = new THREE.Group();
        const leftWing = new THREE.Mesh(wingGeo, wMat);
        leftWing.scale.x = -1;
        leftPivot.add(leftWing);

        const rightPivot = new THREE.Group();
        const rightWing = new THREE.Mesh(wingGeo, wMat);
        rightPivot.add(rightWing);

        g.add(body, leftPivot, rightPivot);
        this.scene.add(g);
        this.butterflies.push({
          group: g,
          leftPivot,
          rightPivot,
          phase: i * 2.1,
          speed: 0.9 + i * 0.20,
          rx: 1.05 + i * 0.22,
          baseY: 0.62 + (i % 2) * 0.24,
        });
      }
    }

    _loadRobot() {
      if (!THREE.GLTFLoader) return;
      new THREE.GLTFLoader().load("models/robot.glb", (gltf) => {
        const model = normalizeModel(gltf.scene, 1.15);
        model.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            obj.material = obj.material.clone();
            obj.userData.origColor = obj.material.color.clone();
          }
        });
        this.glbRoot = model;
        this.botFlipPivot.add(model);

        this.mixer = new THREE.AnimationMixer(model);
        this.actions = {};
        for (const clip of gltf.animations || []) {
          const act = this.mixer.clipAction(clip);
          if (clip.name === "Death" || clip.name === "Jump") {
            act.setLoop(THREE.LoopOnce);
            act.clampWhenFinished = true;
          }
          this.actions[clip.name] = act;
        }
        this._playAnim("Running");
        this._applySkin(BOT_SKINS[this.skinIdx]);
      }, undefined, () => {});
    }

    _playAnim(name) {
      if (!this.mixer || !this.actions[name] || this.activeAnim === name) return;
      const next = this.actions[name];
      const prev = this.actions[this.activeAnim];
      next.reset().fadeIn(0.12).play();
      if (prev) prev.fadeOut(0.12);
      this.activeAnim = name;
    }

    _applySkin(skin) {
      if (this.glbRoot && skin) applySkinToGLB(this.glbRoot, skin);
    }

    _spawnSparkles(x, y, hex) {
      for (let i = 0; i < 16; i++) {
        const m = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.048, 0),
          new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 1 })
        );
        m.position.set(x, y + 0.35, 0.15);
        this.scene.add(m);
        const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
        const spd = 1.1 + Math.random() * 1.4;
        this.sparkles.push({ mesh: m, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd + 0.8, vz: (Math.random() - 0.5) * 0.8, age: 0, max: 0.55 });
      }
    }

    triggerFlipAndCostume() {
      this._enterAct("flip");
    }

    _enterAct(name) {
      this.act = name;
      if (name === "chase") {
        this.actDur = this.actTimer = 3.2;
        this._playAnim("Running");
      } else if (name === "flip") {
        this.actDur = this.actTimer = 1.15;
        this.flipSpin = 0;
        this._playAnim("Jump");
        this.skinIdx = (this.skinIdx + 1) % BOT_SKINS.length;
        const nextSkin = BOT_SKINS[this.skinIdx];
        this._applySkin(nextSkin);
        this._spawnSparkles(this.botX, 0.2, nextSkin.ringHex);
      } else if (name === "point") {
        this.actDur = this.actTimer = 2.7;
        this._playAnim("Wave");
      } else if (name === "dance") {
        this.actDur = this.actTimer = 2.0;
        this._playAnim("Dance");
      }
    }

    setActive(v) {
      this.active = !!v;
    }

    _tick(now) {
      requestAnimationFrame(this._tick);
      const dt = Math.min(0.05, (now - this._last) * 0.001);
      this._last = now;
      if (!this.active || !this.renderer) return;

      const w = this.canvas.clientWidth;
      const h = this.canvas.clientHeight;
      if (w < 4 || h < 4) return;
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
      }

      if (this.mixer) this.mixer.update(dt);

      // Update flapping butterflies along curved paths above the card edge
      for (let i = 0; i < this.butterflies.length; i++) {
        const b = this.butterflies[i];
        const t = now * 0.001 * b.speed + b.phase;
        const bx = Math.sin(t * 0.95) * b.rx;
        const by = b.baseY + Math.sin(t * 2.3) * 0.24;
        const bz = Math.cos(t * 1.4) * 0.25;
        const dx = Math.cos(t * 0.95) * b.rx * 0.95;
        b.group.position.set(bx, by, bz);
        b.group.rotation.y = dx >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        b.group.rotation.z = Math.sin(t * 3) * 0.16;
        const flap = Math.sin(now * 0.026 + b.phase) * 0.92;
        b.leftPivot.rotation.z = -flap;
        b.rightPivot.rotation.z = flap;
      }

      // Playful bot state machine
      this.actTimer -= dt;
      const lead = this.butterflies[0];
      if (this.act === "chase") {
        const targetX = lead ? lead.group.position.x : 0;
        const diff = targetX - this.botX;
        const move = Math.sign(diff) * Math.min(Math.abs(diff), dt * 1.85);
        this.botX = Math.max(-1.45, Math.min(1.45, this.botX + move));
        const targetYaw = diff > 0.06 ? Math.PI * 0.42 : diff < -0.06 ? -Math.PI * 0.42 : 0;
        this.botYaw += (targetYaw - this.botYaw) * Math.min(1, dt * 10);
        this.botRoot.position.y = Math.abs(Math.sin(now * 0.0065)) * 0.12;
        this.botFlipPivot.rotation.set(0, 0, 0);
        if (this.actTimer <= 0) this._enterAct("flip");
      } else if (this.act === "flip") {
        const p = 1 - Math.max(0, this.actTimer / this.actDur);
        this.botRoot.position.y = Math.sin(p * Math.PI) * 0.68;
        this.botYaw += (0 - this.botYaw) * Math.min(1, dt * 8);
        this.botFlipPivot.rotation.x = -p * Math.PI * 2;
        if (this.actTimer <= 0) {
          this.botFlipPivot.rotation.x = 0;
          this.botRoot.position.y = 0;
          this._enterAct("point");
        }
      } else if (this.act === "point") {
        this.botYaw += (0 - this.botYaw) * Math.min(1, dt * 10);
        this.botRoot.position.y = Math.abs(Math.sin(now * 0.004)) * 0.04;
        this.botFlipPivot.rotation.set(0, 0, 0);
        // Switch from Wave to ThumbsUp/Point halfway through
        if (this.actTimer < 1.55 && this.activeAnim !== "ThumbsUp") {
          this._playAnim("ThumbsUp");
        }
        if (this.actTimer <= 0) this._enterAct("dance");
      } else if (this.act === "dance") {
        this.botYaw += (Math.sin(now * 0.005) * 0.45 - this.botYaw) * Math.min(1, dt * 8);
        this.botRoot.position.y = 0;
        if (this.actTimer <= 0) this._enterAct("chase");
      }

      this.botRoot.position.x = this.botX;
      this.botRoot.rotation.y = this.botYaw;

      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.age += dt;
        if (s.age >= s.max) {
          this.scene.remove(s.mesh);
          this.sparkles.splice(i, 1);
          continue;
        }
        s.vy -= 4.5 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.mesh.material.opacity = 1 - s.age / s.max;
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  global.StarQuestGame = StarQuestGame;
  global.HomeMascotStage = HomeMascotStage;
})(window);
