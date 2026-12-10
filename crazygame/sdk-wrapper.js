/**
 * CrazyGames HTML5 SDK v3 wrapper + persistent Star Bank, Medal & Skin progression.
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "grid_dodger_star_quest_save_v1";

  const DEFAULT_SAVE = {
    unlockedLevel: 1,
    clearedLevels: [],
    levelMedals: {},      // { "1": 3, "2": 2, ... }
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
    hasCrazySDK: false,
    isPlaying: false,
    locale: "en",

    async init() {
      if (!global.CrazyGames || !global.CrazyGames.SDK) {
        const tag = global.document && global.document.getElementById("cg-sdk-script");
        if (tag && navigator.onLine !== false) {
          await new Promise((resolve) => {
            const done = () => {
              clearTimeout(timer);
              resolve();
            };
            const timer = setTimeout(done, 1200);
            tag.addEventListener("load", done, { once: true });
            tag.addEventListener("error", done, { once: true });
          });
        }
      }
      if (global.CrazyGames && global.CrazyGames.SDK) {
        try {
          await global.CrazyGames.SDK.init();
          this.hasCrazySDK = true;
          this.sdkReady = true;
          try {
            const sys = global.CrazyGames.SDK.user?.systemInfo || (await global.CrazyGames.SDK.user?.getSystemInfo?.());
            if (sys && sys.locale) this.locale = String(sys.locale);
          } catch (_) {}
          console.log("[CrazyGames] SDK v3 initialized.");
        } catch (err) {
          console.warn("[CrazyGames] SDK init failed (running in local fallback):", err);
          this.sdkReady = true;
        }
      } else {
        this.sdkReady = true;
      }
      if (!this.locale && global.navigator?.language) this.locale = global.navigator.language;
      if (global.document?.documentElement) global.document.documentElement.lang = (this.locale || "en").slice(0, 2);
    },

    loadingStart() {
      if (this.hasCrazySDK) {
        try { global.CrazyGames.SDK.game.loadingStart(); } catch (_) {}
      }
    },

    loadingStop() {
      if (this.hasCrazySDK) {
        try { global.CrazyGames.SDK.game.loadingStop(); } catch (_) {}
      }
    },

    bindSettingsListener(onMuteChanged) {
      if (!this.hasCrazySDK) return;
      try {
        const s = global.CrazyGames.SDK.game.settings;
        if (s && typeof s.muteAudio === "boolean" && onMuteChanged) {
          onMuteChanged(s.muteAudio);
        }
        global.CrazyGames.SDK.game.addSettingsChangeListener((newSettings) => {
          if (newSettings && typeof newSettings.muteAudio === "boolean" && onMuteChanged) {
            onMuteChanged(newSettings.muteAudio);
          }
        });
      } catch (_) {}
    },

    gameplayStart() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      if (this.hasCrazySDK) {
        try {
          global.CrazyGames.SDK.game.gameplayStart();
        } catch (_) {}
      }
    },

    gameplayStop() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      if (this.hasCrazySDK) {
        try {
          global.CrazyGames.SDK.game.gameplayStop();
        } catch (_) {}
      }
    },

    async happytime() {
      if (this.hasCrazySDK) {
        try {
          await global.CrazyGames.SDK.game.happytime();
        } catch (_) {}
      }
    },

    requestMidgameAd(onPauseAudio, onResume) {
      if (!this.hasCrazySDK) {
        onResume();
        return;
      }
      this.gameplayStop();
      try {
        global.CrazyGames.SDK.ad.requestAd("midgame", {
          adStarted: () => {
            if (onPauseAudio) onPauseAudio(true);
          },
          adFinished: () => {
            if (onPauseAudio) onPauseAudio(false);
            onResume();
          },
          adError: () => {
            if (onPauseAudio) onPauseAudio(false);
            onResume();
          },
        });
      } catch (_) {
        if (onPauseAudio) onPauseAudio(false);
        onResume();
      }
    },

    requestRewardedAd(onPauseAudio, onReward, onFail) {
      if (!this.hasCrazySDK) {
        onReward();
        return;
      }
      this.gameplayStop();
      try {
        global.CrazyGames.SDK.ad.requestAd("rewarded", {
          adStarted: () => {
            if (onPauseAudio) onPauseAudio(true);
          },
          adFinished: () => {
            if (onPauseAudio) onPauseAudio(false);
            onReward();
          },
          adError: () => {
            if (onPauseAudio) onPauseAudio(false);
            if (onFail) onFail();
          },
        });
      } catch (_) {
        if (onPauseAudio) onPauseAudio(false);
        if (onFail) onFail();
      }
    },

    loadProgress() {
      let data = null;
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          data = Object.assign({}, DEFAULT_SAVE, JSON.parse(raw));
        }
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

      // Backfill legacy clears saved before the 1-3 medal system existed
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
