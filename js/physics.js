(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax + aw > bx && ax < bx + bw && ay + ah > by && ay < by + bh;
  }

  function circleRectOverlap(cx, cy, r, rx, ry, rw, rh) {
    var nearestX = Math.max(rx, Math.min(cx, rx + rw));
    var nearestY = Math.max(ry, Math.min(cy, ry + rh));
    var dx = cx - nearestX;
    var dy = cy - nearestY;
    return dx * dx + dy * dy < r * r;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function emitPop(x, y, text, color) {
    if (!text || !root.DoorRunner.Particles) return;
    root.DoorRunner.Particles.emitFloatingText(x, y, text, color || "#ffe135");
  }

  function killPlayer(state, callbacks, customPop) {
    var player = state.player;
    if (player.dead) return;

    player.dead = true;
    player.deadTimer = 0;
    player.expression = "dead";

    var cx = player.x + player.w * 0.5;
    var cy = player.y + player.h * 0.5;

    if (root.DoorRunner.Particles) {
      // Funny banana puree / peel burst
      root.DoorRunner.Particles.emitBurst(cx, cy, "#ffe135", 12, 5.2, 5, 0.18);
      root.DoorRunner.Particles.emitBurst(cx, cy, "#fff3b0", 8, 4.2, 4, 0.16);
      root.DoorRunner.Particles.emitBurst(cx, cy, "#6f4518", 4, 3.6, 3.5, 0.2);

      var pops = root.DoorRunner.DEATH_POPS || ["PÜRE!", "SMOOTHIE!"];
      var popText = customPop || pops[Math.floor(Math.random() * pops.length)];
      emitPop(cx, player.y - 6, popText, "#ff758f");
      root.DoorRunner.Particles.shake(6, 14);
    }

    if (root.DoorRunner.Audio) {
      root.DoorRunner.Audio.playDeath();
    }
    if (callbacks && callbacks.onDeath) {
      callbacks.onDeath();
    }
  }

  function updatePlatforms(state) {
    var lvl = state.level;
    var player = state.player;

    for (var i = 0; i < lvl.platforms.length; i++) {
      var p = lvl.platforms[i];
      p.prevX = p.curX;
      p.prevY = p.curY;

      if (p.type === "fall" && p.triggered) {
        if (p.delayTimer > 0) {
          p.delayTimer--;
        } else {
          p.fallen = true;
          p.vy = Math.min(p.vy + 0.65, 14);
          p.curY += p.vy;
        }
      } else if (p.type === "fake" && p.triggered) {
        p.alpha = Math.max(0, p.alpha - 0.08);
      } else if (p.type === "moving") {
        var dx = p.x2 - p.x;
        var dy = p.y2 - p.y;
        var dist = Math.hypot(dx, dy);
        if (dist > 0) {
          var stepX = (dx / dist) * p.speed * p.dir;
          var stepY = (dy / dist) * p.speed * p.dir;
          p.curX += stepX;
          p.curY += stepY;

          var t = dx !== 0 ? (p.curX - p.x) / dx : (p.curY - p.y) / dy;
          if (t >= 1) {
            p.curX = p.x2;
            p.curY = p.y2;
            p.dir = -1;
          } else if (t <= 0) {
            p.curX = p.x;
            p.curY = p.y;
            p.dir = 1;
          }
        }
      } else if (p.type === "slide") {
        if (!p.triggered && player.x + player.w >= p.triggerX) {
          p.triggered = true;
          if (root.DoorRunner.Audio) root.DoorRunner.Audio.playTrap();
          emitPop(p.curX + p.w * 0.5, p.curY - 10, p.popText || "KAYDI!", "#fca311");
        }
        if (p.triggered) {
          var sdx = p.targetX - p.curX;
          var sdy = p.targetY - p.curY;
          var sdist = Math.hypot(sdx, sdy);
          if (sdist <= p.speed) {
            p.curX = p.targetX;
            p.curY = p.targetY;
          } else if (sdist > 0) {
            p.curX += (sdx / sdist) * p.speed;
            p.curY += (sdy / sdist) * p.speed;
          }
        }
      }

      p.dx = p.curX - p.prevX;
      p.dy = p.curY - p.prevY;
    }
  }

  function triggerFakePlatform(p) {
    if (p.triggered) return;
    p.triggered = true;
    p.intangible = true;
    if (root.DoorRunner.Particles) {
      root.DoorRunner.Particles.emitBurst(
        p.curX + p.w * 0.5,
        p.curY + p.h * 0.5,
        "#c89a6c",
        10,
        3.2,
        4,
        0.1
      );
      emitPop(p.curX + p.w * 0.5, p.curY - 6, p.popText || "SAHTE!", "#ff9f1c");
    }
    if (root.DoorRunner.Audio) root.DoorRunner.Audio.playFake();
  }

  root.DoorRunner.Physics = {
    createPlayer: function (spawn) {
      return {
        x: spawn.x,
        y: spawn.y,
        w: root.DoorRunner.CONFIG.PLAYER_W,
        h: root.DoorRunner.CONFIG.PLAYER_H,
        vx: 0,
        vy: 0,
        grounded: false,
        groundPlatform: null,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        dead: false,
        deadTimer: 0,
        lookRight: true,
        expression: "normal",
        smugTimer: 0,
        blinkTimer: 120,
        scaleX: 1,
        scaleY: 1,
        runCycle: 0,
        tilt: 0
      };
    },

    updateStep: function (state, input, callbacks) {
      var CFG = root.DoorRunner.CONFIG;
      var lvl = state.level;
      var player = state.player;
      var particles = root.DoorRunner.Particles;
      var audio = root.DoorRunner.Audio;

      state.tick++;

      if (particles) particles.update();

      if (player.dead) {
        player.deadTimer++;
        if (player.deadTimer >= 38 && callbacks && callbacks.onRespawn) {
          callbacks.onRespawn();
        }
        return;
      }

      // 1. Update platforms and carry player if standing on a moving/sliding platform
      updatePlatforms(state);
      if (player.grounded && player.groundPlatform) {
        player.x += player.groundPlatform.dx;
        player.y += player.groundPlatform.dy;
      }

      // 2. Input & Jump Buffering
      if (input.jumpJustPressed) {
        player.jumpBufferTimer = CFG.JUMP_BUFFER_FRAMES;
      } else if (player.jumpBufferTimer > 0) {
        player.jumpBufferTimer--;
      }

      var moveLeft = lvl.invert ? input.right : input.left;
      var moveRight = lvl.invert ? input.left : input.right;

      if (moveLeft && !moveRight) {
        player.vx = -CFG.SPEED;
        player.lookRight = false;
      } else if (moveRight && !moveLeft) {
        player.vx = CFG.SPEED;
        player.lookRight = true;
      } else {
        player.vx = 0;
      }

      // 3. Coyote time & Jump execution
      if (player.grounded) {
        player.coyoteTimer = CFG.COYOTE_FRAMES;
      } else if (player.coyoteTimer > 0) {
        player.coyoteTimer--;
      }

      if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
        player.vy = CFG.JUMP_POWER * lvl.gravityDir;
        player.grounded = false;
        player.groundPlatform = null;
        player.coyoteTimer = 0;
        player.jumpBufferTimer = 0;
        player.scaleX = 0.78;
        player.scaleY = 1.24;
        if (particles) {
          var dustY = lvl.gravityDir === 1 ? player.y + player.h : player.y;
          particles.emitDust(player.x + player.w * 0.5, dustY, lvl.gravityDir);
        }
        if (audio) audio.playJump();
      }

      // 4. Gravity
      player.vy = clamp(player.vy + CFG.GRAVITY * lvl.gravityDir, -CFG.MAX_FALL, CFG.MAX_FALL);

      // 5. Horizontal movement & 4-sided X collision
      player.x += player.vx;
      player.x = clamp(player.x, 0, CFG.WIDTH - player.w);

      for (var i = 0; i < lvl.platforms.length; i++) {
        var p = lvl.platforms[i];
        if (p.intangible || p.fallen) continue;
        if (rectsOverlap(player.x, player.y, player.w, player.h, p.curX, p.curY, p.w, p.h)) {
          if (p.type === "fake") {
            triggerFakePlatform(p);
            continue;
          }
          if (player.vx > 0) {
            player.x = p.curX - player.w;
          } else if (player.vx < 0) {
            player.x = p.curX + p.w;
          }
        }
      }

      // 6. Vertical movement & 4-sided Y collision
      var wasGrounded = player.grounded;
      var prevVy = player.vy;
      player.y += player.vy;
      player.grounded = false;
      player.groundPlatform = null;

      for (var j = 0; j < lvl.platforms.length; j++) {
        var pf = lvl.platforms[j];
        if (pf.intangible || pf.fallen) continue;
        if (rectsOverlap(player.x, player.y, player.w, player.h, pf.curX, pf.curY, pf.w, pf.h)) {
          if (pf.type === "fake") {
            triggerFakePlatform(pf);
            continue;
          }

          if (lvl.gravityDir === 1) {
            if (player.vy >= 0) {
              player.y = pf.curY - player.h;
              player.vy = 0;
              player.grounded = true;
              player.groundPlatform = pf;
            } else {
              player.y = pf.curY + pf.h;
              player.vy = 0;
            }
          } else {
            if (player.vy <= 0) {
              player.y = pf.curY + pf.h;
              player.vy = 0;
              player.grounded = true;
              player.groundPlatform = pf;
            } else {
              player.y = pf.curY - player.h;
              player.vy = 0;
            }
          }

          if (pf.type === "fall" && player.groundPlatform === pf && !pf.triggered) {
            pf.triggered = true;
            if (audio) audio.playTrap();
            emitPop(pf.curX + pf.w * 0.5, pf.curY - 10, pf.popText || "HOP!", "#ffe135");
          }
        }
      }

      if (!wasGrounded && player.grounded && Math.abs(prevVy) > 3.5) {
        player.scaleX = 1.22;
        player.scaleY = 0.78;
        if (particles) {
          var landY = lvl.gravityDir === 1 ? player.y + player.h : player.y;
          particles.emitDust(player.x + player.w * 0.5, landY, lvl.gravityDir);
        }
        if (audio) audio.playLand();
      }

      // 7. Out-of-bounds death
      if ((lvl.gravityDir === 1 && player.y > CFG.HEIGHT + 40) ||
          (lvl.gravityDir === -1 && player.y + player.h < -40)) {
        killPlayer(state, callbacks);
        return;
      }

      // 8. Gravity & Invert Triggers
      for (var g = 0; g < lvl.gravityTriggers.length; g++) {
        var gt = lvl.gravityTriggers[g];
        if (!gt.triggered && rectsOverlap(player.x, player.y, player.w, player.h, gt.x, gt.y, gt.w, gt.h)) {
          gt.triggered = true;
          if (lvl.gravityDir !== gt.gravityDir) {
            lvl.gravityDir = gt.gravityDir;
            if (audio) audio.playGravity();
            emitPop(player.x + player.w * 0.5, player.y, gt.popText || "UÇTUK!", "#4cc9f0");
          }
        }
      }

      for (var iv = 0; iv < lvl.invertTriggers.length; iv++) {
        var it = lvl.invertTriggers[iv];
        if (!it.triggered && rectsOverlap(player.x, player.y, player.w, player.h, it.x, it.y, it.w, it.h)) {
          it.triggered = true;
          if (lvl.invert !== it.invert) {
            lvl.invert = it.invert;
            if (audio) audio.playTrap();
            emitPop(player.x + player.w * 0.5, player.y - 8, it.popText || "KARIŞTI!", "#d09eff");
          }
        }
      }

      // 9. Spikes (including hidden pop-ups)
      for (var s = 0; s < lvl.spikes.length; s++) {
        var sp = lvl.spikes[s];
        if (sp.hidden && !sp.triggered && sp.triggerRect) {
          var canTrigger = !sp.onlyAfterDoorRuns || lvl.door.hasRun;
          if (canTrigger && rectsOverlap(
            player.x, player.y, player.w, player.h,
            sp.triggerRect.x, sp.triggerRect.y, sp.triggerRect.w, sp.triggerRect.h
          )) {
            sp.triggered = true;
            if (audio) audio.playTrap();
            emitPop(sp.x + sp.w * 0.5, sp.targetY - 12, sp.popText || "SÜRPRİZ!", "#ff6b6b");
          }
        }

        if (sp.triggered && sp.curY !== sp.targetY) {
          var diffY = sp.targetY - sp.curY;
          if (Math.abs(diffY) <= 5) {
            sp.curY = sp.targetY;
          } else {
            sp.curY += Math.sign(diffY) * 5;
          }
        }

        if (!sp.hidden || sp.triggered) {
          if (rectsOverlap(
            player.x + 4, player.y + 4, player.w - 8, player.h - 8,
            sp.x + 3, sp.curY + 4, Math.max(4, sp.w - 6), Math.max(4, sp.h - 4)
          )) {
            killPlayer(state, callbacks);
            return;
          }
        }
      }

      // 10. Rotating Saws
      for (var k = 0; k < lvl.saws.length; k++) {
        var saw = lvl.saws[k];
        saw.angle += 0.22;

        if (saw.ambush && !saw.triggered && player.x >= saw.triggerX) {
          saw.triggered = true;
          if (audio) audio.playTrap();
          emitPop(saw.curX, saw.curY - 24, saw.popText || "BIÇAK!", "#ff6b6b");
        }

        if (saw.triggered) {
          var swDx = saw.x2 - saw.x;
          var swDy = saw.y2 - saw.y;
          var swDist = Math.hypot(swDx, swDy);
          if (swDist > 0) {
            saw.curX += (swDx / swDist) * saw.speed * saw.dir;
            saw.curY += (swDy / swDist) * saw.speed * saw.dir;

            var swT = swDx !== 0 ? (saw.curX - saw.x) / swDx : (saw.curY - saw.y) / swDy;
            if (swT >= 1) {
              saw.curX = saw.x2;
              saw.curY = saw.y2;
              saw.dir = -1;
            } else if (swT <= 0) {
              saw.curX = saw.x;
              saw.curY = saw.y;
              saw.dir = 1;
            }
          }
        }

        if (circleRectOverlap(saw.curX, saw.curY, Math.max(4, saw.r - 3), player.x, player.y, player.w, player.h)) {
          killPlayer(state, callbacks);
          return;
        }
      }

      // 11. Fake Doors
      for (var fdIdx = 0; fdIdx < lvl.fakeDoors.length; fdIdx++) {
        var fd = lvl.fakeDoors[fdIdx];
        if (!fd.triggered && rectsOverlap(player.x, player.y, player.w, player.h, fd.x, fd.y, fd.w, fd.h)) {
          fd.triggered = true;
          if (particles) {
            particles.emitBurst(fd.x + fd.w * 0.5, fd.y + fd.h * 0.5, "#fca311", 16, 4.5, 5, 0.14);
          }
          killPlayer(state, callbacks, fd.popText || "YEDİN!");
          return;
        }
      }

      // 12. Runaway Door & Exit Door
      var door = lvl.door;
      if (door.runAway && !door.hasRun && !door.running) {
        var playerCenterX = player.x + player.w * 0.5;
        var doorCenterX = door.curX + door.w * 0.5;
        if (Math.abs(playerCenterX - doorCenterX) < door.runAway.triggerDist &&
            Math.abs(player.y - door.curY) < 90) {
          door.running = true;
          door.hasRun = true;
          if (audio) audio.playDoorRun();
          emitPop(door.curX + door.w * 0.5, door.curY - 12, door.runAway.popText || "KAÇTIM!", "#ffe135");
        }
      }

      if (door.running && door.runAway) {
        var ddx = door.runAway.targetX - door.curX;
        var ddy = door.runAway.targetY - door.curY;
        var ddist = Math.hypot(ddx, ddy);
        door.legPhase += 0.45;
        if (state.tick % 4 === 0 && particles) {
          particles.emitDust(door.curX + door.w * 0.5, door.curY + door.h, 1);
        }
        if (ddist <= door.runAway.speed) {
          door.curX = door.runAway.targetX;
          door.curY = door.runAway.targetY;
          door.running = false;
        } else {
          door.curX += (ddx / ddist) * door.runAway.speed;
          door.curY += (ddy / ddist) * door.runAway.speed;
        }
      }

      if (rectsOverlap(player.x, player.y, player.w, player.h, door.curX + 4, door.curY + 4, door.w - 8, door.h - 4)) {
        if (callbacks && callbacks.onLevelClear) {
          callbacks.onLevelClear();
        }
        return;
      }

      // 13. Purple Banana (Key) Collection
      if (lvl.key && !lvl.key.collected) {
        if (rectsOverlap(player.x, player.y, player.w, player.h, lvl.key.x - 2, lvl.key.y - 2, lvl.key.w + 4, lvl.key.h + 4)) {
          lvl.key.collected = true;
          player.smugTimer = 55;
          if (audio) audio.playKey();
          if (particles) {
            particles.emitBurst(lvl.key.x + 10, lvl.key.y + 10, "#d09eff", 16, 4, 4, 0.08);
            emitPop(lvl.key.x + 10, lvl.key.y - 8, "+🍌", "#e0aaff");
          }
          if (callbacks && callbacks.onKeyCollected) {
            callbacks.onKeyCollected();
          }
        }
      }

      // 14. Squash & Stretch, Tilt, Run Cycle & Expressions
      player.scaleX += (1 - player.scaleX) * 0.22;
      player.scaleY += (1 - player.scaleY) * 0.22;
      player.tilt += (player.vx * 0.035 - player.tilt) * 0.22;

      if (player.grounded && Math.abs(player.vx) > 0.1) {
        player.runCycle += 0.36;
      } else if (player.grounded) {
        player.runCycle *= 0.7;
      } else {
        player.runCycle += 0.22;
      }

      if (player.smugTimer > 0) {
        player.smugTimer--;
        player.expression = "smug";
      } else if (!player.grounded) {
        player.expression = "scared";
      } else {
        player.expression = "normal";
      }

      player.blinkTimer--;
      if (player.blinkTimer <= -5) {
        player.blinkTimer = 110 + Math.floor(Math.random() * 90);
      }
    }
  };
})(window);
