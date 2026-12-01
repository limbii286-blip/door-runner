(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  var SAVE_KEY = "pati_firarda_save_v2";
  var STEP = 1 / 60;

  function loadProgress() {
    var fallback = {
      unlockedLevel: 0,
      completedLevels: [],
      bankedKeys: [],
      secretCompleted: false
    };
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return {
        unlockedLevel: typeof parsed.unlockedLevel === "number" ? parsed.unlockedLevel : 0,
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        bankedKeys: Array.isArray(parsed.bankedKeys) ? parsed.bankedKeys : [],
        secretCompleted: !!parsed.secretCompleted
      };
    } catch (e) {
      return fallback;
    }
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch (e) {}
  }

  function formatTime(seconds) {
    var mins = Math.floor(seconds / 60);
    var secs = Math.floor(seconds % 60);
    return (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var DR = root.DoorRunner;
    var canvas = document.getElementById("gameCanvas");
    var ctx = canvas.getContext("2d", { alpha: false });

    // HUD Elements
    var lvlLabel = document.getElementById("lvl-label");
    var lvlTitle = document.getElementById("lvl-title");
    var deathLabel = document.getElementById("death-count");
    var keyLabel = document.getElementById("key-count");
    var timerDisplay = document.getElementById("timer-display");

    var btnLevels = document.getElementById("btn-levels");
    var btnRestart = document.getElementById("btn-restart");
    var btnMute = document.getElementById("btn-mute");
    var btnFullscreen = document.getElementById("btn-fullscreen");
    var btnRotateHint = document.getElementById("btn-rotate-hint");

    var canFullscreen = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
    if (!canFullscreen) {
      if (btnFullscreen) btnFullscreen.classList.add("hidden");
      if (btnRotateHint) {
        btnRotateHint.classList.add("passive-hint");
        btnRotateHint.textContent = "📱 Daha büyük ekran için telefonu yan çevir";
      }
    } else if (btnRotateHint) {
      btnRotateHint.addEventListener("click", toggleFullscreen);
    }

    // Overlays
    var overlayVictory = document.getElementById("overlay-victory");
    var victoryEmoji = document.getElementById("victory-emoji");
    var victoryTitle = document.getElementById("victory-title");
    var victorySubtitle = document.getElementById("victory-subtitle");
    var vicDeaths = document.getElementById("vic-deaths");
    var vicTime = document.getElementById("vic-time");
    var vicKeys = document.getElementById("vic-keys");
    var vicSecretHint = document.getElementById("vic-secret-hint");
    var btnPlaySecret = document.getElementById("btn-play-secret");
    var btnPlayAgain = document.getElementById("btn-play-again");
    var btnVicLevels = document.getElementById("btn-vic-levels");

    var overlayLevels = document.getElementById("overlay-levels");
    var levelsGrid = document.getElementById("levels-grid");
    var btnCloseLevels = document.getElementById("btn-close-levels");
    var btnCloseLevelsFooter = document.getElementById("btn-close-levels-footer");
    var btnResetProgress = document.getElementById("btn-reset-progress");

    var progress = loadProgress();
    var state = {
      currentLevelIndex: 0,
      level: null,
      player: null,
      deaths: 0,
      elapsedSeconds: 0,
      paused: false,
      tick: 0,
      bannerTimer: 0,
      isCurrentKeyBanked: false,
      dpr: 1,
      scaleX: 1,
      scaleY: 1
    };

    var input = {
      left: false,
      right: false,
      jumpHeld: false,
      jumpJustPressed: false
    };

    function resizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var targetW = Math.min(1600, Math.max(DR.CONFIG.WIDTH, Math.round(rect.width * dpr)));
      var targetH = Math.min(800, Math.max(DR.CONFIG.HEIGHT, Math.round(rect.height * dpr)));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      state.dpr = dpr;
      state.scaleX = canvas.width / DR.CONFIG.WIDTH;
      state.scaleY = canvas.height / DR.CONFIG.HEIGHT;
    }

    function updateFullscreenBtn() {
      var isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      btnFullscreen.textContent = isFs ? "🗗" : "⛶";
      btnFullscreen.title = isFs ? "Tam Ekrandan Çık (F)" : "Tam Ekran (F)";
    }

    function tryLockLandscape() {
      var isTouchOrNarrow = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) || window.innerWidth <= 900;
      if (isTouchOrNarrow && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock("landscape").catch(function () {});
      }
    }

    function toggleFullscreen() {
      var docEl = document.documentElement;
      var isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      if (!isFs) {
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen().then(tryLockLandscape).catch(function () {});
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen();
          tryLockLandscape();
        }
      } else {
        if (screen.orientation && screen.orientation.unlock) {
          try {
            screen.orientation.unlock();
          } catch (e) {}
        }
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    }

    function updateHud() {
      var lvl = state.level;
      var bankedCount = progress.bankedKeys.length;
      var holdingNewKey = lvl && lvl.key && lvl.key.collected && progress.bankedKeys.indexOf(state.currentLevelIndex) === -1;

      if (lvl.secret) {
        lvlLabel.textContent = "GİZLİ BÖLÜM";
      } else {
        lvlLabel.textContent = "Bölüm " + (state.currentLevelIndex + 1) + "/" + DR.MAIN_LEVEL_COUNT;
      }
      lvlTitle.textContent = lvl.title;
      deathLabel.textContent = state.deaths;
      keyLabel.textContent = bankedCount + "/" + DR.MAIN_LEVEL_COUNT + (holdingNewKey ? " (+1)" : "");
      timerDisplay.textContent = formatTime(state.elapsedSeconds);
      btnMute.textContent = DR.Audio.isMuted() ? "🔇" : "🔊";
    }

    function loadLevel(index) {
      state.currentLevelIndex = index;
      state.level = DR.createLevelState(index);
      state.player = DR.Physics.createPlayer(state.level.spawn);
      state.paused = false;
      state.bannerTimer = 100;
      state.isCurrentKeyBanked = progress.bankedKeys.indexOf(index) !== -1;

      if (DR.Particles) {
        DR.Particles.clear();
        if (state.level.invert) {
          state.player.dizzyAnimTimer = 40;
          DR.Particles.emitConfusionWave(state.level.spawn.x + 13, state.level.spawn.y + 13);
        }
      }
      overlayVictory.classList.add("hidden");
      overlayLevels.classList.add("hidden");

      updateHud();
    }

    function openVictoryModal(isSecretClear) {
      state.paused = true;
      if (DR.Audio) DR.Audio.playVictory();

      var totalKeys = progress.bankedKeys.length;
      var hasAllKeys = totalKeys >= DR.MAIN_LEVEL_COUNT;
      var secretNum = DR.MAIN_LEVEL_COUNT + 1;

      if (isSecretClear) {
        victoryEmoji.textContent = "👑";
        victoryTitle.textContent = "KRAL KEDİ: GERÇEK SON!";
        victorySubtitle.textContent = DR.MAIN_LEVEL_COUNT + " altın balığı toplayıp Krallık Kutusu'nu da fethettin!";
        vicSecretHint.textContent = "";
        btnPlaySecret.classList.add("hidden");
      } else {
        victoryEmoji.textContent = "🐱";
        victoryTitle.textContent = "KUTUYA SAĞ SALİM ULAŞTIN!";
        victorySubtitle.textContent = "Tüm tuzakları atlatıp sıcak karton kutuna kavuştun!";
        if (hasAllKeys) {
          vicSecretHint.textContent = "✨ " + DR.MAIN_LEVEL_COUNT + "/" + DR.MAIN_LEVEL_COUNT + " Altın Balık tamam! Gizli Bölüm " + secretNum + " açıldı!";
          btnPlaySecret.classList.remove("hidden");
        } else {
          vicSecretHint.textContent = "Gizli Bölüm " + secretNum + " (Krallık Kutusu) için " + (DR.MAIN_LEVEL_COUNT - totalKeys) + " altın balık daha toplamalısın.";
          btnPlaySecret.classList.add("hidden");
        }
      }

      vicDeaths.textContent = state.deaths;
      vicTime.textContent = formatTime(state.elapsedSeconds);
      vicKeys.textContent = totalKeys + "/" + DR.MAIN_LEVEL_COUNT;
      overlayVictory.classList.remove("hidden");
    }

    function renderLevelsGrid() {
      levelsGrid.innerHTML = "";
      var totalKeys = progress.bankedKeys.length;
      var secretNum = DR.MAIN_LEVEL_COUNT + 1;

      for (var i = 0; i < DR.LEVEL_BLUEPRINTS.length; i++) {
        (function (idx) {
          var bp = DR.LEVEL_BLUEPRINTS[idx];
          var isSecret = !!bp.secret;
          var unlocked = isSecret ? totalKeys >= DR.MAIN_LEVEL_COUNT : idx <= progress.unlockedLevel;
          var completed = isSecret ? progress.secretCompleted : progress.completedLevels.indexOf(idx) !== -1;
          var hasKey = !isSecret && progress.bankedKeys.indexOf(idx) !== -1;

          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "level-tile" + (idx === state.currentLevelIndex ? " active" : "") + (isSecret ? " secret-tile" : "");
          btn.disabled = !unlocked;

          var top = document.createElement("div");
          top.className = "tile-top";
          var lbl = document.createElement("span");
          lbl.textContent = isSecret ? "👑 Gizli Bölüm " + secretNum : "Bölüm " + (idx + 1);
          var icons = document.createElement("span");
          icons.textContent = (completed ? "✅ " : "") + (isSecret ? (unlocked ? "🔓" : "🔒 " + DR.MAIN_LEVEL_COUNT + "/" + DR.MAIN_LEVEL_COUNT + " 🐟") : (hasKey ? "🐟" : ""));
          top.appendChild(lbl);
          top.appendChild(icons);

          var title = document.createElement("div");
          title.className = "tile-title";
          title.textContent = unlocked ? bp.title : "Kilitli";

          btn.appendChild(top);
          btn.appendChild(title);
          btn.addEventListener("click", function () {
            loadLevel(idx);
          });

          levelsGrid.appendChild(btn);
        })(i);
      }
    }

    function openLevelsModal() {
      state.paused = true;
      renderLevelsGrid();
      overlayLevels.classList.remove("hidden");
    }

    function closeLevelsModal() {
      overlayLevels.classList.add("hidden");
      if (overlayVictory.classList.contains("hidden")) {
        state.paused = false;
      }
    }

    var callbacks = {
      onDeath: function () {
        state.deaths++;
        updateHud();
      },
      onRespawn: function () {
        loadLevel(state.currentLevelIndex);
      },
      onKeyCollected: function () {
        updateHud();
      },
      onLevelClear: function () {
        var idx = state.currentLevelIndex;
        var lvl = state.level;

        if (lvl.key && lvl.key.collected && progress.bankedKeys.indexOf(idx) === -1) {
          progress.bankedKeys.push(idx);
        }

        if (lvl.secret) {
          progress.secretCompleted = true;
          saveProgress(progress);
          updateHud();
          openVictoryModal(true);
          return;
        }

        if (progress.completedLevels.indexOf(idx) === -1) {
          progress.completedLevels.push(idx);
        }
        if (idx + 1 > progress.unlockedLevel && idx + 1 < DR.MAIN_LEVEL_COUNT) {
          progress.unlockedLevel = idx + 1;
        }
        saveProgress(progress);

        if (DR.Audio) DR.Audio.playLevelClear();

        if (idx + 1 >= DR.MAIN_LEVEL_COUNT) {
          updateHud();
          openVictoryModal(false);
        } else {
          loadLevel(idx + 1);
        }
      }
    };

    // Keyboard Controls
    window.addEventListener("keydown", function (e) {
      if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        input.left = true;
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        input.right = true;
      } else if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
        e.preventDefault();
        if (!input.jumpHeld) input.jumpJustPressed = true;
        input.jumpHeld = true;
      } else if (e.code === "KeyR") {
        loadLevel(state.currentLevelIndex);
      } else if (e.code === "KeyM") {
        DR.Audio.toggleMute();
        updateHud();
      } else if (e.code === "KeyF") {
        toggleFullscreen();
      } else if (e.code === "Escape") {
        if (!overlayLevels.classList.contains("hidden")) {
          closeLevelsModal();
        }
      }
    });

    window.addEventListener("keyup", function (e) {
      if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
      if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") input.jumpHeld = false;
    });

    function scheduleResize() {
      resizeCanvas();
      setTimeout(resizeCanvas, 150);
    }

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("orientationchange", scheduleResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", resizeCanvas);
    }
    document.addEventListener("fullscreenchange", function () {
      updateFullscreenBtn();
      scheduleResize();
    });
    document.addEventListener("webkitfullscreenchange", function () {
      updateFullscreenBtn();
      scheduleResize();
    });

    function unlockAudioOnce() {
      if (DR.Audio && DR.Audio.unlock) DR.Audio.unlock();
    }
    window.addEventListener("touchstart", unlockAudioOnce, { once: true, passive: true });
    window.addEventListener("pointerdown", unlockAudioOnce, { once: true, passive: true });

    // Multi-Touch Thumb-Slide D-Pad + Independent Jump Controller
    var touchDpad = document.getElementById("touch-dpad");
    var btnLeft = document.getElementById("btn-left");
    var btnRight = document.getElementById("btn-right");
    var btnJump = document.getElementById("btn-jump");

    var dpadTouchId = null;
    var dpadMouseDown = false;
    var jumpTouchId = null;

    function setDpadDir(dir) {
      input.left = dir === -1;
      input.right = dir === 1;
      if (btnLeft) btnLeft.classList.toggle("pressed", dir === -1);
      if (btnRight) btnRight.classList.toggle("pressed", dir === 1);
      if (touchDpad) touchDpad.classList.toggle("active", dir !== 0);
    }

    function updateDpadFromX(clientX) {
      if (!touchDpad) return;
      var rect = touchDpad.getBoundingClientRect();
      setDpadDir(clientX < rect.left + rect.width / 2 ? -1 : 1);
    }

    function findTouchById(touchList, id) {
      if (id === null || !touchList) return null;
      for (var i = 0; i < touchList.length; i++) {
        if (touchList[i].identifier === id) return touchList[i];
      }
      return null;
    }

    if (touchDpad) {
      touchDpad.addEventListener("touchstart", function (e) {
        e.preventDefault();
        if (dpadTouchId === null && e.changedTouches.length > 0) {
          var t = e.changedTouches[0];
          dpadTouchId = t.identifier;
          updateDpadFromX(t.clientX);
        }
      }, { passive: false });

      touchDpad.addEventListener("touchmove", function (e) {
        e.preventDefault();
        var t = findTouchById(e.touches, dpadTouchId);
        if (t) updateDpadFromX(t.clientX);
      }, { passive: false });

      var handleDpadTouchEnd = function (e) {
        e.preventDefault();
        if (findTouchById(e.changedTouches, dpadTouchId)) {
          if (e.targetTouches && e.targetTouches.length > 0) {
            var nextT = e.targetTouches[0];
            dpadTouchId = nextT.identifier;
            updateDpadFromX(nextT.clientX);
          } else {
            dpadTouchId = null;
            setDpadDir(0);
          }
        }
      };

      touchDpad.addEventListener("touchend", handleDpadTouchEnd, { passive: false });
      touchDpad.addEventListener("touchcancel", handleDpadTouchEnd, { passive: false });

      touchDpad.addEventListener("mousedown", function (e) {
        e.preventDefault();
        dpadMouseDown = true;
        updateDpadFromX(e.clientX);
      });

      window.addEventListener("mousemove", function (e) {
        if (dpadMouseDown) updateDpadFromX(e.clientX);
      });

      window.addEventListener("mouseup", function () {
        if (dpadMouseDown) {
          dpadMouseDown = false;
          setDpadDir(0);
        }
      });
    }

    if (btnJump) {
      var pressJump = function () {
        if (!input.jumpHeld) input.jumpJustPressed = true;
        input.jumpHeld = true;
        btnJump.classList.add("pressed");
      };

      var releaseJump = function () {
        input.jumpHeld = false;
        btnJump.classList.remove("pressed");
      };

      btnJump.addEventListener("touchstart", function (e) {
        e.preventDefault();
        if (jumpTouchId === null && e.changedTouches.length > 0) {
          jumpTouchId = e.changedTouches[0].identifier;
          pressJump();
        }
      }, { passive: false });

      var handleJumpTouchEnd = function (e) {
        e.preventDefault();
        if (!e.targetTouches || e.targetTouches.length === 0) {
          jumpTouchId = null;
          releaseJump();
        }
      };

      btnJump.addEventListener("touchend", handleJumpTouchEnd, { passive: false });
      btnJump.addEventListener("touchcancel", handleJumpTouchEnd, { passive: false });

      btnJump.addEventListener("mousedown", function (e) {
        e.preventDefault();
        pressJump();
      });
      btnJump.addEventListener("mouseup", function (e) {
        e.preventDefault();
        releaseJump();
      });
      btnJump.addEventListener("mouseleave", function () {
        if (jumpTouchId === null) releaseJump();
      });
    }

    function resetAllInputs() {
      dpadTouchId = null;
      dpadMouseDown = false;
      jumpTouchId = null;
      setDpadDir(0);
      input.jumpHeld = false;
      input.jumpJustPressed = false;
      if (btnJump) btnJump.classList.remove("pressed");
    }

    window.addEventListener("blur", resetAllInputs);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) resetAllInputs();
    });

    // HUD & Modal Buttons
    btnLevels.addEventListener("click", openLevelsModal);
    btnRestart.addEventListener("click", function () {
      loadLevel(state.currentLevelIndex);
    });
    btnMute.addEventListener("click", function () {
      DR.Audio.toggleMute();
      updateHud();
    });
    btnFullscreen.addEventListener("click", toggleFullscreen);

    btnCloseLevels.addEventListener("click", closeLevelsModal);
    btnCloseLevelsFooter.addEventListener("click", closeLevelsModal);

    btnResetProgress.addEventListener("click", function () {
      progress = {
        unlockedLevel: 0,
        completedLevels: [],
        bankedKeys: [],
        secretCompleted: false
      };
      saveProgress(progress);
      state.deaths = 0;
      state.elapsedSeconds = 0;
      loadLevel(0);
    });

    btnPlayAgain.addEventListener("click", function () {
      state.deaths = 0;
      state.elapsedSeconds = 0;
      loadLevel(0);
    });

    btnVicLevels.addEventListener("click", function () {
      overlayVictory.classList.add("hidden");
      openLevelsModal();
    });

    btnPlaySecret.addEventListener("click", function () {
      loadLevel(DR.MAIN_LEVEL_COUNT);
    });

    // Fixed-timestep 60Hz Loop with sub-frame interpolation
    var lastTime = null;
    var accumulator = 0;
    var lastShownSec = -1;

    function loop(now) {
      if (lastTime === null) lastTime = now;
      var dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;

      // Snap minor ~60Hz rAF timer jitter to prevent 0-step / 2-step micro-stutter
      if (Math.abs(dt - STEP) < 0.0015) {
        dt = STEP;
      }

      if (!state.paused) {
        accumulator += dt;
        state.elapsedSeconds += dt;

        var secFloor = Math.floor(state.elapsedSeconds);
        if (secFloor !== lastShownSec) {
          lastShownSec = secFloor;
          timerDisplay.textContent = formatTime(state.elapsedSeconds);
        }

        var steps = 0;
        while (accumulator >= STEP && steps < 4) {
          DR.Physics.updateStep(state, input, callbacks);
          input.jumpJustPressed = false;
          if (state.bannerTimer > 0) state.bannerTimer--;
          accumulator -= STEP;
          steps++;
        }
        if (steps === 4 && accumulator >= STEP) {
          accumulator = 0;
        }
      }

      var alpha = state.paused ? 1 : (accumulator / STEP);
      DR.Renderer.draw(ctx, state, alpha);
      requestAnimationFrame(loop);
    }

    resizeCanvas();
    updateFullscreenBtn();
    loadLevel(0);
    requestAnimationFrame(loop);
  });
})(window);
