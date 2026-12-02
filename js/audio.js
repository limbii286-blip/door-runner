(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  var muted = false;
  try {
    var saved = localStorage.getItem("door_runner_muted");
    if (saved === "true") muted = true;
  } catch (e) {
    muted = false;
  }

  var SAMPLE_PATHS = {
    odul: "assets/sfx/kedi_odul_balik.wav",
    yanma: "assets/sfx/kedi_yanma_miyav.wav",
    zafer: "assets/sfx/kedi_zafer_bolum.wav",
    angry: "assets/sfx/angry_cat_meow.wav",
    cute: "assets/sfx/cute_cat_meow.wav",
    high: "assets/sfx/high_cat_meow.wav"
  };

  var POOLS = {};
  var POOL_SIZE = 2;
  var MASTER_VOLUME = 0.75;
  var deathToggle = 0;
  var unlocked = false;

  function initSamplePools() {
    if (typeof Audio !== "function") return;
    for (var key in SAMPLE_PATHS) {
      if (!Object.prototype.hasOwnProperty.call(SAMPLE_PATHS, key)) continue;
      var items = [];
      for (var i = 0; i < POOL_SIZE; i++) {
        try {
          var a = new Audio(SAMPLE_PATHS[key]);
          a.preload = "auto";
          items.push(a);
        } catch (e) {}
      }
      if (items.length > 0) {
        POOLS[key] = { items: items, idx: 0 };
      }
    }
  }
  initSamplePools();

  function playSample(name, volume, playbackRate) {
    if (muted) return false;
    var pool = POOLS[name];
    if (!pool || pool.items.length === 0) return false;

    var audioEl = pool.items[pool.idx];
    pool.idx = (pool.idx + 1) % pool.items.length;
    try {
      audioEl.pause();
      audioEl.currentTime = 0;
      var baseVol = volume !== undefined ? volume : 0.75;
      audioEl.volume = Math.max(0, Math.min(1, baseVol * MASTER_VOLUME));
      audioEl.playbackRate = playbackRate || 1;
      if ("preservesPitch" in audioEl) audioEl.preservesPitch = false;
      if ("mozPreservesPitch" in audioEl) audioEl.mozPreservesPitch = false;
      if ("webkitPreservesPitch" in audioEl) audioEl.webkitPreservesPitch = false;
      var p = audioEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {});
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function noop() {}

  root.DoorRunner.Audio = {
    unlock: function () {
      if (unlocked) return;
      unlocked = true;
      for (var key in POOLS) {
        if (!Object.prototype.hasOwnProperty.call(POOLS, key)) continue;
        var items = POOLS[key].items;
        for (var i = 0; i < items.length; i++) {
          (function (a) {
            try {
              a.muted = true;
              var p = a.play();
              if (p && typeof p.then === "function") {
                p.then(function () {
                  a.pause();
                  a.currentTime = 0;
                  a.muted = false;
                }).catch(function () {
                  a.muted = false;
                });
              } else {
                a.pause();
                a.currentTime = 0;
                a.muted = false;
              }
            } catch (e) {
              a.muted = false;
            }
          })(items[i]);
        }
      }
    },
    isMuted: function () {
      return muted;
    },
    setMuted: function (val) {
      muted = !!val;
      try {
        localStorage.setItem("door_runner_muted", String(muted));
      } catch (e) {}
    },
    toggleMute: function () {
      this.setMuted(!muted);
      return muted;
    },
    playDeath: function (isSprayTrap) {
      if (isSprayTrap) {
        playSample("angry", 0.78, 1);
      } else {
        deathToggle = 1 - deathToggle;
        if (deathToggle === 1) {
          playSample("yanma", 0.8, 1);
        } else {
          playSample("angry", 0.75, 1);
        }
      }
    },
    playKey: function () {
      playSample("odul", 0.8, 1);
    },
    playLevelClear: function () {
      playSample("zafer", 0.8, 1);
    },
    playVictory: function () {
      playSample("zafer", 0.85, 1);
    },
    playFake: function () {
      playSample("angry", 0.72, 1);
    },
    playCheckpointTroll: function () {
      playSample("angry", 0.72, 1);
    },
    playSpring: function () {
      playSample("high", 0.62, 1);
    },
    playZoomies: function () {
      playSample("high", 0.62, 1);
    },
    playDoorRun: function () {
      playSample("high", 0.62, 1);
    },
    playConfuse: function () {
      playSample("cute", 0.62, 1);
    },
    playGravity: function () {
      playSample("cute", 0.62, 1);
    },
    playPortal: function () {
      playSample("cute", 0.62, 1);
    },
    playJump: noop,
    playLand: noop,
    playTrap: noop,
    playSpringWeak: noop,
    playCrush: noop,
    playBonk: noop,
    playLightSwitch: noop,
    playSwap: noop,
    playWind: noop
  };
})(window);
