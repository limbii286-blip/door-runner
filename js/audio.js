(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  var ctx = null;
  var noiseBuffer = null;
  var muted = false;

  try {
    var saved = localStorage.getItem("door_runner_muted");
    if (saved === "true") muted = true;
  } catch (e) {
    muted = false;
  }

  // Real CC0 cat audio sample pools (3 overlapping instances per clip)
  var SAMPLE_PATHS = {
    yowl: "assets/sfx/cat_yowl.wav",
    hiss: "assets/sfx/cat_hiss.wav",
    meow: "assets/sfx/cat_meow.wav"
  };
  var POOLS = {};
  var POOL_SIZE = 3;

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

  function playSample(name, volume, playbackRate, delayMs) {
    if (muted) return false;
    var pool = POOLS[name];
    if (!pool || pool.items.length === 0) return false;

    var trigger = function () {
      if (muted) return;
      var audioEl = pool.items[pool.idx];
      pool.idx = (pool.idx + 1) % pool.items.length;
      try {
        audioEl.pause();
        audioEl.currentTime = 0;
        audioEl.volume = Math.max(0, Math.min(1, volume !== undefined ? volume : 0.7));
        audioEl.playbackRate = playbackRate || 1;
        if ("preservesPitch" in audioEl) audioEl.preservesPitch = false;
        if ("mozPreservesPitch" in audioEl) audioEl.mozPreservesPitch = false;
        if ("webkitPreservesPitch" in audioEl) audioEl.webkitPreservesPitch = false;
        var p = audioEl.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () {});
        }
      } catch (e) {}
    };

    if (delayMs && delayMs > 0) {
      setTimeout(trigger, delayMs);
    } else {
      trigger();
    }
    return true;
  }

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function getNoiseBuffer(audio) {
    if (noiseBuffer) return noiseBuffer;
    var length = Math.floor(audio.sampleRate * 0.4);
    var buffer = audio.createBuffer(1, length, audio.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return noiseBuffer;
  }

  function playTone(type, freqStart, freqEnd, duration, gainVal, delay) {
    var audio = ensureContext();
    if (!audio) return;

    var start = audio.currentTime + (delay || 0);
    var osc = audio.createOscillator();
    var gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
    }

    gain.gain.setValueAtTime(gainVal || 0.12, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  function playNoiseBurst(filterType, freqStart, freqEnd, duration, gainVal, delay) {
    var audio = ensureContext();
    if (!audio) return;

    var start = audio.currentTime + (delay || 0);
    var src = audio.createBufferSource();
    src.buffer = getNoiseBuffer(audio);

    var filter = audio.createBiquadFilter();
    filter.type = filterType || "highpass";
    filter.frequency.setValueAtTime(Math.max(40, freqStart), start);
    if (freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + duration);
    }

    var gain = audio.createGain();
    gain.gain.setValueAtTime(gainVal || 0.1, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);

    src.start(start);
    src.stop(start + duration + 0.02);
  }

  root.DoorRunner.Audio = {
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
    playJump: function () {
      playTone("triangle", 340, 640, 0.11, 0.09);
      playTone("sine", 520, 780, 0.08, 0.05, 0.02);
    },
    playLand: function () {
      playTone("triangle", 125, 60, 0.06, 0.07);
    },
    playTrap: function () {
      playNoiseBurst("bandpass", 1400, 600, 0.08, 0.09);
      playTone("sawtooth", 310, 110, 0.13, 0.07);
    },
    playFake: function () {
      playNoiseBurst("bandpass", 2800, 1400, 0.14, 0.12);
      playTone("triangle", 380, 160, 0.12, 0.07, 0.02);
      playSample("hiss", 0.48, 1.08 + Math.random() * 0.1, 25);
    },
    playSpring: function () {
      playTone("sine", 180, 700, 0.18, 0.11);
      playTone("triangle", 360, 880, 0.12, 0.05, 0.03);
    },
    playSpringWeak: function () {
      playNoiseBurst("lowpass", 900, 260, 0.16, 0.1);
      playTone("triangle", 220, 85, 0.15, 0.08);
    },
    playPortal: function () {
      playTone("sine", 330, 880, 0.18, 0.09, 0);
      playTone("triangle", 550, 260, 0.18, 0.07, 0.04);
    },
    playCrush: function () {
      playTone("sawtooth", 110, 35, 0.22, 0.14);
      playNoiseBurst("lowpass", 650, 180, 0.14, 0.14);
    },
    playCheckpointTroll: function () {
      playNoiseBurst("bandpass", 2600, 1200, 0.14, 0.11);
      playSample("hiss", 0.48, 1.08 + Math.random() * 0.1, 25);
    },
    playDeath: function (isSprayTrap) {
      // Instant 60ms retro impact thump + mastered angry arcade cat yowl
      playTone("triangle", 160, 55, 0.06, 0.11);
      var playedYowl = playSample("yowl", 0.65, 1.02 + Math.random() * 0.14, 0);
      if (isSprayTrap) {
        playSample("hiss", 0.48, 1.08 + Math.random() * 0.1, 25);
      }
      if (!playedYowl) {
        playTone("sawtooth", 480, 220, 0.24, 0.12);
      }
    },
    playKey: function () {
      playTone("sine", 784, 1046, 0.11, 0.11, 0);
      playTone("sine", 1046, 1318, 0.15, 0.11, 0.08);
      playSample("meow", 0.44, 1.12, 35);
    },
    playDoorRun: function () {
      playTone("square", 520, 640, 0.05, 0.05, 0);
      playTone("square", 580, 720, 0.05, 0.05, 0.06);
      playTone("square", 640, 820, 0.05, 0.05, 0.12);
    },
    playGravity: function () {
      playTone("sine", 220, 660, 0.22, 0.1);
    },
    playLevelClear: function () {
      playTone("triangle", 440, 440, 0.08, 0.1, 0);
      playTone("triangle", 554, 554, 0.08, 0.1, 0.07);
      playTone("triangle", 659, 659, 0.12, 0.12, 0.14);
      playTone("triangle", 880, 880, 0.2, 0.12, 0.22);
      playSample("meow", 0.34, 1.0, 110);
    },
    playVictory: function () {
      var notes = [523, 659, 784, 1046];
      for (var i = 0; i < notes.length; i++) {
        playTone("triangle", notes[i], notes[i], 0.18, 0.12, i * 0.1);
      }
      playSample("meow", 0.52, 1.08, 240);
    }
  };
})(window);
