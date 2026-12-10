/**
 * Poki SDK v2 wrapper + persistent Star Bank, Medal & Skin progression.
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "grid_dodger_star_quest_save_v1";

  const DEFAULT_SAVE = {
    unlockedLevel: 1,
    clearedLevels: [],
    levelMedals: {},
    starBank: 0,
    unlockedSkins: ["cyan"],
    equippedSkin: "cyan",
    unlockedPets: [],
    equippedPet: "none",
    vsWins: 0,
    bestScore: 0,
    bestEndlessStars: 0,
    bestEndlessScore: 0,
    musicVolume: 0.7,
    sfxVolume: 0.85,
    muted: false,
  };

  const CGWrapper = {
    sdkReady: false,
    hasPokiSDK: false,
    isPlaying: false,
    _loadingStopped: false,
    locale: "en",

    async init() {
      if (!global.PokiSDK) {
        const tag = global.document && global.document.getElementById("poki-sdk-script");
        if (tag && navigator.onLine !== false) {
          await new Promise((resolve) => {
            const done = () => { clearTimeout(timer); resolve(); };
            const timer = setTimeout(done, 1200);
            tag.addEventListener("load", done, { once: true });
            tag.addEventListener("error", done, { once: true });
          });
        }
      }
      if (global.PokiSDK && typeof global.PokiSDK.init === "function") {
        try {
          await global.PokiSDK.init();
          this.hasPokiSDK = true;
          this.sdkReady = true;
        } catch (err) {
          this.sdkReady = true;
        }
      } else {
        this.sdkReady = true;
      }
      if (global.navigator?.language) this.locale = global.navigator.language;
      if (global.document?.documentElement) global.document.documentElement.lang = (this.locale || "en").slice(0, 2);
    },

    loadingStart() {},

    loadingStop() {
      if (this._loadingStopped) return;
      this._loadingStopped = true;
      if (this.hasPokiSDK && typeof global.PokiSDK.gameLoadingFinished === "function") {
        try { global.PokiSDK.gameLoadingFinished(); } catch (_) {}
      }
    },

    bindSettingsListener(_onMuteChanged) {},

    gameplayStart() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      if (this.hasPokiSDK && typeof global.PokiSDK.gameplayStart === "function") {
        try { global.PokiSDK.gameplayStart(); } catch (_) {}
      }
    },

    gameplayStop() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      if (this.hasPokiSDK && typeof global.PokiSDK.gameplayStop === "function") {
        try { global.PokiSDK.gameplayStop(); } catch (_) {}
      }
    },

    async happytime() {
      if (this.hasPokiSDK && typeof global.PokiSDK.happyTime === "function") {
        try { global.PokiSDK.happyTime(0.75); } catch (_) {}
      }
    },

    requestMidgameAd(onPauseAudio, onResume) {
      if (!this.hasPokiSDK || typeof global.PokiSDK.commercialBreak !== "function") {
        onResume();
        return;
      }
      this.gameplayStop();
      global.PokiSDK.commercialBreak(() => {
        if (onPauseAudio) onPauseAudio(true);
      }).then(() => {
        if (onPauseAudio) onPauseAudio(false);
        onResume();
      }).catch(() => {
        if (onPauseAudio) onPauseAudio(false);
        onResume();
      });
    },

    requestRewardedAd(onPauseAudio, onReward, onFail) {
      if (!this.hasPokiSDK || typeof global.PokiSDK.rewardedBreak !== "function") {
        onReward();
        return;
      }
      this.gameplayStop();
      global.PokiSDK.rewardedBreak(() => {
        if (onPauseAudio) onPauseAudio(true);
      }).then((success) => {
        if (onPauseAudio) onPauseAudio(false);
        if (success) onReward();
        else if (onFail) onFail();
      }).catch(() => {
        if (onPauseAudio) onPauseAudio(false);
        if (onFail) onFail();
      });
    },

    loadProgress() {
      let data = null;
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (raw) data = Object.assign({}, DEFAULT_SAVE, JSON.parse(raw));
      } catch (_) {}
      if (!data) {
        data = Object.assign({}, DEFAULT_SAVE, {
          clearedLevels: [],
          levelMedals: {},
          unlockedSkins: ["cyan"],
        });
      }
      data.clearedLevels = Array.isArray(data.clearedLevels) ? data.clearedLevels : [];
      data.unlockedSkins = Array.isArray(data.unlockedSkins) ? data.unlockedSkins : ["cyan"];
      data.unlockedPets = Array.isArray(data.unlockedPets) ? data.unlockedPets : [];
      data.levelMedals = data.levelMedals && typeof data.levelMedals === "object" ? data.levelMedals : {};

      let backfilledCount = 0;
      for (const lv of data.clearedLevels) {
        const key = String(lv);
        if (!data.levelMedals[key] || data.levelMedals[key] < 1) {
          data.levelMedals[key] = 2;
          backfilledCount += 1;
        }
      }
      if (backfilledCount > 0) {
        data.starBank = (data.starBank || 0) + backfilledCount * 2;
        this.saveProgress(data);
      }
      return data;
    },

    saveProgress(progress) {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch (_) {}
    },
  };

  global.CGWrapper = CGWrapper;
})(window);
