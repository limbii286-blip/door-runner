(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  var ctx = null;
  var muted = false;

  try {
    var saved = localStorage.getItem("door_runner_muted");
    if (saved === "true") muted = true;
  } catch (e) {
    muted = false;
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

  function playTone(type, freqStart, freqEnd, duration, gainVal, delay) {
    var audio = ensureContext();
    if (!audio) return;

    var start = audio.currentTime + (delay || 0);
    var osc = audio.createOscillator();
    var gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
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
      playTone("square", 240, 520, 0.11, 0.08);
    },
    playLand: function () {
      playTone("triangle", 130, 65, 0.06, 0.07);
    },
    playTrap: function () {
      playTone("sawtooth", 340, 110, 0.16, 0.09);
    },
    playFake: function () {
      playTone("triangle", 420, 180, 0.14, 0.1);
      playTone("square", 290, 140, 0.14, 0.06, 0.05);
    },
    playDeath: function () {
      playTone("sawtooth", 220, 48, 0.28, 0.14);
      playTone("square", 150, 38, 0.24, 0.1, 0.04);
    },
    playKey: function () {
      playTone("sine", 660, 880, 0.1, 0.12, 0);
      playTone("sine", 990, 1320, 0.16, 0.12, 0.08);
    },
    playDoorRun: function () {
      playTone("square", 520, 640, 0.05, 0.06, 0);
      playTone("square", 580, 720, 0.05, 0.06, 0.07);
      playTone("square", 640, 820, 0.05, 0.06, 0.14);
    },
    playGravity: function () {
      playTone("sine", 220, 660, 0.22, 0.1);
    },
    playLevelClear: function () {
      playTone("triangle", 440, 440, 0.08, 0.1, 0);
      playTone("triangle", 554, 554, 0.08, 0.1, 0.07);
      playTone("triangle", 659, 659, 0.12, 0.12, 0.14);
      playTone("triangle", 880, 880, 0.2, 0.12, 0.22);
    },
    playVictory: function () {
      var notes = [523, 659, 784, 1046];
      for (var i = 0; i < notes.length; i++) {
        playTone("triangle", notes[i], notes[i], 0.18, 0.12, i * 0.1);
      }
    }
  };
})(window);
