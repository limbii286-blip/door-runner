(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  var SAVE_KEY = "pati_firarda_save_v4";
  var STEP = 1 / 60;

  function loadProgress() {
    var fallback = {
      unlockedStage: 0,
      completedStages: [],
      bankedFish: [],
      secretCompleted: false,
      totalDeaths: 0,
      skin: "classic"
    };
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return {
        unlockedStage: typeof parsed.unlockedStage === "number" ? parsed.unlockedStage : 0,
        completedStages: Array.isArray(parsed.completedStages) ? parsed.completedStages : [],
        bankedFish: Array.isArray(parsed.bankedFish) ? parsed.bankedFish : [],
        secretCompleted: !!parsed.secretCompleted,
        totalDeaths: typeof parsed.totalDeaths === "number" ? parsed.totalDeaths : 0,
        skin: parsed.skin === "eko" ? "eko" : "classic"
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
    var gameContainer = document.getElementById("game-container");

    // HUD Elements
    var lvlLabel = document.getElementById("lvl-label");
    var stagePipsEl = document.getElementById("stage-pips");
    var deathLabel = document.getElementById("death-count");
    var keyLabel = document.getElementById("key-count");
    var timerDisplay = document.getElementById("timer-display");

    var btnMap = document.getElementById("btn-map");
    var btnRestart = document.getElementById("btn-restart");
    var btnMute = document.getElementById("btn-mute");
    var btnFullscreen = document.getElementById("btn-fullscreen");
    var btnRotateHint = document.getElementById("btn-rotate-hint");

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
    var btnVicMap = document.getElementById("btn-vic-map");

    var overlayChapterClear = document.getElementById("overlay-chapter-clear");
    var chapterClearTitle = document.getElementById("chapter-clear-title");
    var chapterClearSubtitle = document.getElementById("chapter-clear-subtitle");
    var chapterClearFish = document.getElementById("chapter-clear-fish");
    var btnNextChapter = document.getElementById("btn-next-chapter");
    var btnClearMap = document.getElementById("btn-clear-map");

    var overlayMap = document.getElementById("overlay-map");
    var mapChaptersEl = document.getElementById("map-chapters");
    var mapDeathsEl = document.getElementById("map-deaths");
    var mapKeysEl = document.getElementById("map-keys");
    var btnCloseMap = document.getElementById("btn-close-map");
    var btnResetProgress = document.getElementById("btn-reset-progress");

    var overlaySkins = document.getElementById("overlay-skins");
    var btnOpenSkins = document.getElementById("btn-open-skins");
    var btnCloseSkins = document.getElementById("btn-close-skins");
    var btnSkinsDone = document.getElementById("btn-skins-done");
    var btnSkinClassic = document.getElementById("skin-classic");
    var btnSkinEko = document.getElementById("skin-eko");
    var skinStatusClassic = document.getElementById("skin-status-classic");
    var skinStatusEko = document.getElementById("skin-status-eko");

    var progress = loadProgress();
    var selectedChapter = Math.min(DR.CHAPTER_COUNT - 1, Math.floor(progress.unlockedStage / DR.STAGES_PER_CHAPTER));
    var pendingNextChapterIdx = 0;

    var state = {
      currentLevelIndex: 0,
      level: null,
      player: null,
      deaths: progress.totalDeaths || 0,
      elapsedSeconds: 0,
      paused: true,
      hasStarted: false,
      tick: 0,
      skin: progress.skin || "classic",
      isCurrentKeyBanked: false,
      isTouchDevice: !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches),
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

    function renderStagePips(lvl) {
      if (!stagePipsEl) return;
      stagePipsEl.innerHTML = "";
      if (!lvl || lvl.secret) return;

      var ch = lvl.chapter || 0;
      var activeStage = lvl.stage || 1;
      for (var s = 1; s <= DR.STAGES_PER_CHAPTER; s++) {
        var idx = ch * DR.STAGES_PER_CHAPTER + (s - 1);
        var pip = document.createElement("span");
        pip.className = "stage-pip";
        if (s === activeStage) {
          pip.classList.add("current");
        } else if (progress.completedStages.indexOf(idx) !== -1) {
          pip.classList.add("cleared");
        }
        stagePipsEl.appendChild(pip);
      }
    }

    function updateHud() {
      var lvl = state.level;
      var bankedCount = progress.bankedFish.length;
      var chapterId = lvl ? (lvl.chapter || 0) : 0;
      var holdingNewFish = lvl && lvl.key && lvl.key.collected && progress.bankedFish.indexOf(chapterId) === -1;

      if (lvl && lvl.secret) {
        lvlLabel.textContent = "👑 GİZLİ ODA";
      } else if (lvl) {
        var chNum = chapterId + 1;
        var stNum = lvl.stage || 1;
        lvlLabel.textContent = "Oda " + chNum + " • " + chNum + "-" + stNum;
      }

      renderStagePips(lvl);
      deathLabel.textContent = state.deaths;
      keyLabel.textContent = bankedCount + "/" + DR.CHAPTER_COUNT + (holdingNewFish ? " (+1)" : "");
      timerDisplay.textContent = formatTime(state.elapsedSeconds);
      btnMute.textContent = DR.Audio.isMuted() ? "🔇" : "🔊";
    }

    function loadLevel(index, isRetry) {
      state.currentLevelIndex = index;
      state.level = DR.createLevelState(index);
      state.player = DR.Physics.createPlayer(state.level.spawn);
      state.paused = false;
      state.hasStarted = true;
      state.isCurrentKeyBanked = progress.bankedFish.indexOf(state.level.chapter || 0) !== -1;

      if (DR.Particles) {
        DR.Particles.clear();
        if (state.level.invert) {
          state.player.dizzyAnimTimer = 40;
          DR.Particles.emitConfusionWave(state.level.spawn.x + 13, state.level.spawn.y + 13);
        }
      }
      overlayVictory.classList.add("hidden");
      overlayChapterClear.classList.add("hidden");
      overlayMap.classList.add("hidden");
      if (btnCloseMap) btnCloseMap.classList.remove("hidden");

      updateHud();
    }

    function getChapterStartIndex(chIdx) {
      if (chIdx >= DR.CHAPTER_COUNT) return DR.SECRET_STAGE_INDEX;
      var base = chIdx * DR.STAGES_PER_CHAPTER;
      var maxUnlockedInChapter = Math.min(base + DR.STAGES_PER_CHAPTER - 1, progress.unlockedStage);
      for (var s = 0; s < DR.STAGES_PER_CHAPTER; s++) {
        var idx = base + s;
        if (idx <= progress.unlockedStage && progress.completedStages.indexOf(idx) === -1) {
          return idx;
        }
      }
      return maxUnlockedInChapter;
    }

    function isChapterUnlocked(chIdx) {
      if (chIdx >= DR.CHAPTER_COUNT) {
        return progress.bankedFish.length >= DR.CHAPTER_COUNT;
      }
      return chIdx * DR.STAGES_PER_CHAPTER <= progress.unlockedStage;
    }

    function renderMap() {
      if (!mapChaptersEl) return;
      mapChaptersEl.innerHTML = "";
      mapDeathsEl.textContent = state.deaths;
      mapKeysEl.textContent = progress.bankedFish.length + "/" + DR.CHAPTER_COUNT;

      for (var c = 0; c < DR.CHAPTERS.length; c++) {
        (function (ch) {
          var isSecret = !!ch.secret;
          var unlocked = isChapterUnlocked(ch.id);
          var hasFish = !isSecret && progress.bankedFish.indexOf(ch.id) !== -1;

          var completedInCh = 0;
          if (!isSecret) {
            for (var s = 0; s < DR.STAGES_PER_CHAPTER; s++) {
              if (progress.completedStages.indexOf(ch.id * DR.STAGES_PER_CHAPTER + s) !== -1) {
                completedInCh++;
              }
            }
          } else if (progress.secretCompleted) {
            completedInCh = 1;
          }

          var chCleared = isSecret ? progress.secretCompleted : completedInCh >= DR.STAGES_PER_CHAPTER;
          var card = document.createElement("div");
          card.className = "chapter-door" +
            (ch.id === selectedChapter ? " selected" : "") +
            (chCleared ? " cleared" : "") +
            (!unlocked ? " locked" : "") +
            (isSecret ? " secret-door" : "");
          card.setAttribute("role", "button");
          card.tabIndex = unlocked ? 0 : -1;

          var arch = document.createElement("div");
          arch.className = "door-arch";
          arch.textContent = unlocked ? (isSecret ? "👑" : String(ch.id + 1)) : "🔒";
          card.appendChild(arch);

          var meta = document.createElement("div");
          meta.className = "door-meta";
          var title = document.createElement("div");
          title.className = "door-title";
          title.textContent = unlocked ? ch.name : (isSecret ? "Krallık Kutusu" : "Kilitli Oda");
          meta.appendChild(title);

          var sub = document.createElement("div");
          sub.className = "door-sub";
          if (isSecret) {
            sub.textContent = unlocked
              ? (chCleared ? "✅ Tamamlandı" : DR.CHAPTER_COUNT + "/" + DR.CHAPTER_COUNT + " 🐟 ile açıldı!")
              : DR.CHAPTER_COUNT + "/" + DR.CHAPTER_COUNT + " Altın Balık gerekir";
          } else {
            sub.textContent = (hasFish ? "🐟 " : "") + completedInCh + "/" + DR.STAGES_PER_CHAPTER + " sahne";
          }
          meta.appendChild(sub);
          card.appendChild(meta);

          if (!isSecret) {
            var pips = document.createElement("div");
            pips.className = "door-pips";
            for (var p = 0; p < DR.STAGES_PER_CHAPTER; p++) {
              var stIdx = ch.id * DR.STAGES_PER_CHAPTER + p;
              var pip = document.createElement("span");
              pip.className = "door-pip" + (progress.completedStages.indexOf(stIdx) !== -1 ? " done" : "");
              pips.appendChild(pip);
            }
            card.appendChild(pips);

            if (unlocked) {
              var subRow = document.createElement("div");
              subRow.className = "door-substages";
              for (var k = 0; k < DR.STAGES_PER_CHAPTER; k++) {
                (function (stageIdx, stageNum) {
                  var pill = document.createElement("button");
                  pill.type = "button";
                  pill.className = "substage-pill" +
                    (progress.completedStages.indexOf(stageIdx) !== -1 ? " done" : "") +
                    (state.hasStarted && state.currentLevelIndex === stageIdx ? " active" : "");
                  pill.textContent = String(stageNum);
                  pill.disabled = stageIdx > progress.unlockedStage;
                  pill.addEventListener("click", function (e) {
                    e.stopPropagation();
                    selectedChapter = ch.id;
                    loadLevel(stageIdx, false);
                  });
                  subRow.appendChild(pill);
                })(ch.id * DR.STAGES_PER_CHAPTER + k, k + 1);
              }
              card.appendChild(subRow);
            }
          }

          if (unlocked) {
            card.addEventListener("click", function () {
              selectedChapter = ch.id;
              loadLevel(getChapterStartIndex(ch.id), false);
            });
          }

          mapChaptersEl.appendChild(card);
        })(DR.CHAPTERS[c]);
      }
    }

    function openMap() {
      state.paused = true;
      resetAllInputs();
      if (state.level && !state.level.secret) {
        selectedChapter = state.level.chapter || 0;
      }
      renderMap();
      if (btnCloseMap) {
        btnCloseMap.classList.toggle("hidden", !state.hasStarted);
      }
      overlayVictory.classList.add("hidden");
      overlayChapterClear.classList.add("hidden");
      overlayMap.classList.remove("hidden");
    }

    function closeMap() {
      if (!state.hasStarted) return;
      overlayMap.classList.add("hidden");
      if (overlayVictory.classList.contains("hidden") && overlayChapterClear.classList.contains("hidden")) {
        state.paused = false;
      }
    }

    function openChapterClearModal(clearedChapterIdx) {
      state.paused = true;
      resetAllInputs();
      var ch = DR.CHAPTERS[clearedChapterIdx];
      var hasFish = progress.bankedFish.indexOf(clearedChapterIdx) !== -1;
      pendingNextChapterIdx = clearedChapterIdx + 1;

      chapterClearTitle.textContent = "ODA " + (clearedChapterIdx + 1) + " TAMAMLANDI!";
      chapterClearSubtitle.textContent = ch.icon + " " + ch.name + " odasındaki tüm tuzakları aştın!";
      chapterClearFish.textContent = hasFish
        ? "🐟 Bu odadaki Altın Balığı kaptın! (" + progress.bankedFish.length + "/" + DR.CHAPTER_COUNT + ")"
        : "🐟 İpucu: Bu odanın 4. sahnesinde gizli bir Altın Balık var!";

      overlayChapterClear.classList.remove("hidden");
    }

    function openVictoryModal(isSecretClear) {
      state.paused = true;
      resetAllInputs();
      if (DR.Audio) DR.Audio.playVictory();

      var totalFish = progress.bankedFish.length;
      var hasAllFish = totalFish >= DR.CHAPTER_COUNT;

      if (isSecretClear) {
        victoryEmoji.textContent = "👑";
        victoryTitle.textContent = "KRAL KEDİ: GERÇEK SON!";
        victorySubtitle.textContent = DR.CHAPTER_COUNT + " altın balığı toplayıp Krallık Kutusu'nu da fethettin!";
        vicSecretHint.textContent = "";
        btnPlaySecret.classList.add("hidden");
      } else {
        victoryEmoji.textContent = "🐱";
        victoryTitle.textContent = "KUTUYA SAĞ SALİM ULAŞTIN!";
        victorySubtitle.textContent = DR.CHAPTER_COUNT + " odadaki " + DR.MAIN_LEVEL_COUNT + " trol sahnenin tamamını atlatıp sıcak kutuna kavuştun!";
        if (hasAllFish) {
          vicSecretHint.textContent = "✨ " + DR.CHAPTER_COUNT + "/" + DR.CHAPTER_COUNT + " Altın Balık tamam! Gizli Oda: Krallık Kutusu açıldı!";
          btnPlaySecret.classList.remove("hidden");
        } else {
          vicSecretHint.textContent = "Gizli Oda (Krallık Kutusu) için " + (DR.CHAPTER_COUNT - totalFish) + " altın balık daha bulmalısın.";
          btnPlaySecret.classList.add("hidden");
        }
      }

      vicDeaths.textContent = state.deaths;
      vicTime.textContent = formatTime(state.elapsedSeconds);
      vicKeys.textContent = totalFish + "/" + DR.CHAPTER_COUNT;
      overlayVictory.classList.remove("hidden");
    }

    function tryRestartOnDeath(consumeJump) {
      if (state.paused || !state.player || !state.player.dead || !state.player.canRestart) {
        return false;
      }
      if (consumeJump) {
        input.jumpJustPressed = false;
        input.jumpHeld = false;
      }
      loadLevel(state.currentLevelIndex, true);
      return true;
    }

    var callbacks = {
      onDeath: function () {
        state.deaths++;
        progress.totalDeaths = state.deaths;
        saveProgress(progress);
        updateHud();
      },
      onKeyCollected: function () {
        updateHud();
      },
      onLevelClear: function () {
        var idx = state.currentLevelIndex;
        var lvl = state.level;
        var chId = lvl.chapter || 0;

        if (lvl.key && lvl.key.collected && progress.bankedFish.indexOf(chId) === -1) {
          progress.bankedFish.push(chId);
        }

        if (lvl.secret) {
          progress.secretCompleted = true;
          saveProgress(progress);
          updateHud();
          openVictoryModal(true);
          return;
        }

        if (progress.completedStages.indexOf(idx) === -1) {
          progress.completedStages.push(idx);
        }
        if (idx + 1 > progress.unlockedStage && idx + 1 < DR.MAIN_LEVEL_COUNT) {
          progress.unlockedStage = idx + 1;
        }
        saveProgress(progress);

        if (DR.Audio) DR.Audio.playLevelClear();

        if (idx + 1 >= DR.MAIN_LEVEL_COUNT) {
          updateHud();
          openVictoryModal(false);
        } else if (lvl.stage === DR.STAGES_PER_CHAPTER) {
          updateHud();
          openChapterClearModal(chId);
        } else {
          loadLevel(idx + 1, false);
        }
      }
    };

    // Keyboard Controls + Any-Key Death Restart + Map Navigation
    window.addEventListener("keydown", function (e) {
      if (overlaySkins && !overlaySkins.classList.contains("hidden")) {
        if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          closeSkinsModal();
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          selectSkin("eko");
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          selectSkin("classic");
        }
        return;
      }

      if (!overlayMap.classList.contains("hidden")) {
        if (e.code === "Escape") {
          closeMap();
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          for (var nr = selectedChapter + 1; nr < DR.CHAPTERS.length; nr++) {
            if (isChapterUnlocked(nr)) {
              selectedChapter = nr;
              renderMap();
              break;
            }
          }
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          for (var nl = selectedChapter - 1; nl >= 0; nl--) {
            if (isChapterUnlocked(nl)) {
              selectedChapter = nl;
              renderMap();
              break;
            }
          }
        } else if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          if (isChapterUnlocked(selectedChapter)) {
            loadLevel(getChapterStartIndex(selectedChapter), false);
          }
        }
        return;
      }

      if (!overlayChapterClear.classList.contains("hidden")) {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          loadLevel(pendingNextChapterIdx * DR.STAGES_PER_CHAPTER, false);
        } else if (e.code === "Escape") {
          openMap();
        }
        return;
      }

      if (!overlayVictory.classList.contains("hidden")) {
        if (e.code === "Escape") openMap();
        return;
      }

      // Death prompt: any non-modifier key restarts immediately
      if (state.player && state.player.dead && state.player.canRestart && !e.repeat) {
        var ignored = { ShiftLeft: 1, ShiftRight: 1, ControlLeft: 1, ControlRight: 1, AltLeft: 1, AltRight: 1, MetaLeft: 1, MetaRight: 1, CapsLock: 1, Tab: 1 };
        if (!ignored[e.code]) {
          var isJumpOrAction = e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Enter" || e.code === "KeyR";
          if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = true;
          if (e.code === "ArrowRight" || e.code === "KeyD") input.right = true;
          e.preventDefault();
          tryRestartOnDeath(isJumpOrAction);
          return;
        }
      }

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
        loadLevel(state.currentLevelIndex, true);
      } else if (e.code === "KeyM") {
        DR.Audio.toggleMute();
        updateHud();
      } else if (e.code === "KeyF") {
        toggleFullscreen();
      } else if (e.code === "Escape") {
        openMap();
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
    window.addEventListener("touchstart", function () {
      state.isTouchDevice = true;
      unlockAudioOnce();
    }, { once: true, passive: true });
    window.addEventListener("pointerdown", unlockAudioOnce, { once: true, passive: true });

    // Tap/click on game area restarts immediately on death
    if (gameContainer) {
      gameContainer.addEventListener("touchstart", function (e) {
        if (state.player && state.player.dead && state.player.canRestart && !state.paused) {
          e.preventDefault();
          tryRestartOnDeath(true);
        }
      }, { passive: false });
      gameContainer.addEventListener("mousedown", function () {
        if (state.player && state.player.dead && state.player.canRestart && !state.paused) {
          tryRestartOnDeath(true);
        }
      });
    }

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
        if (tryRestartOnDeath(false)) return;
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
        if (tryRestartOnDeath(false)) return;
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
        if (tryRestartOnDeath(true)) return;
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
        if (tryRestartOnDeath(true)) return;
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
    btnMap.addEventListener("click", openMap);
    btnCloseMap.addEventListener("click", closeMap);
    btnRestart.addEventListener("click", function () {
      loadLevel(state.currentLevelIndex, true);
    });
    btnMute.addEventListener("click", function () {
      DR.Audio.toggleMute();
      updateHud();
    });
    btnFullscreen.addEventListener("click", toggleFullscreen);

    btnNextChapter.addEventListener("click", function () {
      loadLevel(pendingNextChapterIdx * DR.STAGES_PER_CHAPTER, false);
    });
    btnClearMap.addEventListener("click", openMap);

    function openSkinsModal() {
      if (overlaySkins) overlaySkins.classList.remove("hidden");
    }

    function closeSkinsModal() {
      if (overlaySkins) overlaySkins.classList.add("hidden");
    }

    function selectSkin(skinId) {
      var chosen = skinId === "eko" ? "eko" : "classic";
      progress.skin = chosen;
      state.skin = chosen;
      saveProgress(progress);
      if (btnSkinClassic) btnSkinClassic.classList.toggle("active", chosen === "classic");
      if (btnSkinEko) btnSkinEko.classList.toggle("active", chosen === "eko");
      if (skinStatusClassic) skinStatusClassic.textContent = chosen === "classic" ? "✓ Seçili" : "Seç";
      if (skinStatusEko) skinStatusEko.textContent = chosen === "eko" ? "✓ Seçili" : "Seç";
      if (btnOpenSkins) btnOpenSkins.textContent = chosen === "eko" ? "🎭 Kostüm: Eko" : "🎭 Kostüm: Tekir";
    }

    if (btnOpenSkins) btnOpenSkins.addEventListener("click", openSkinsModal);
    if (btnCloseSkins) btnCloseSkins.addEventListener("click", closeSkinsModal);
    if (btnSkinsDone) btnSkinsDone.addEventListener("click", closeSkinsModal);
    if (overlaySkins) {
      overlaySkins.addEventListener("click", function (e) {
        if (e.target === overlaySkins) closeSkinsModal();
      });
    }
    if (btnSkinClassic) {
      btnSkinClassic.addEventListener("click", function () {
        selectSkin("classic");
      });
    }
    if (btnSkinEko) {
      btnSkinEko.addEventListener("click", function () {
        selectSkin("eko");
      });
    }

    btnResetProgress.addEventListener("click", function () {
      progress = {
        unlockedStage: 0,
        completedStages: [],
        bankedFish: [],
        secretCompleted: false,
        totalDeaths: 0,
        skin: state.skin
      };
      saveProgress(progress);
      state.deaths = 0;
      state.elapsedSeconds = 0;
      state.hasStarted = false;
      selectedChapter = 0;
      state.level = DR.createLevelState(0);
      state.player = DR.Physics.createPlayer(state.level.spawn);
      updateHud();
      openMap();
    });

    btnPlayAgain.addEventListener("click", function () {
      state.elapsedSeconds = 0;
      loadLevel(0, false);
    });

    btnVicMap.addEventListener("click", openMap);

    btnPlaySecret.addEventListener("click", function () {
      loadLevel(DR.SECRET_STAGE_INDEX, false);
    });

    // Fixed-timestep 60Hz Loop with sub-frame interpolation
    var lastTime = null;
    var accumulator = 0;
    var lastShownSec = -1;

    function loop(now) {
      if (lastTime === null) lastTime = now;
      var dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;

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
    selectSkin(progress.skin);
    state.level = DR.createLevelState(0);
    state.player = DR.Physics.createPlayer(state.level.spawn);
    updateHud();
    openMap();
    requestAnimationFrame(loop);
  });
})(window);
