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

  function isPlatformSolid(p, lvl) {
    if (p.intangible || p.fallen) return false;
    if (p.type === "jumpSwap" && p.swapGroup !== lvl.jumpPhase) return false;
    return true;
  }

  function killPlayer(state, callbacks, withSplashes) {
    var player = state.player;
    if (player.dead) return;

    player.dead = true;
    player.deadTimer = 0;
    player.expression = "dead";

    var cx = player.x + player.w * 0.5;
    var cy = player.y + player.h * 0.5;

    if (root.DoorRunner.Particles) {
      if (state.skin === "eko") {
        root.DoorRunner.Particles.emitBurst(cx, cy, "#7c5c3e", 12, 5.2, 5, 0.18);
        root.DoorRunner.Particles.emitBurst(cx, cy, "#f5efe6", 8, 4.2, 4, 0.16);
        root.DoorRunner.Particles.emitBurst(cx, cy, "#4a3525", 4, 3.6, 3.5, 0.2);
      } else {
        root.DoorRunner.Particles.emitBurst(cx, cy, "#ff9f43", 12, 5.2, 5, 0.18);
        root.DoorRunner.Particles.emitBurst(cx, cy, "#fff3d6", 8, 4.2, 4, 0.16);
        root.DoorRunner.Particles.emitBurst(cx, cy, "#ffffff", 4, 3.6, 3.5, 0.2);
      }
      if (withSplashes) {
        root.DoorRunner.Particles.emitSplashes(cx, cy, 14);
      }
      root.DoorRunner.Particles.emitCatGhost(cx, cy - 4);
      root.DoorRunner.Particles.shake(6, 14);
    }

    if (root.DoorRunner.Audio) {
      root.DoorRunner.Audio.playDeath(!!withSplashes);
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
          p.alpha = Math.max(0, p.alpha - 0.06);
        }
      } else if (p.type === "fake" && p.triggered) {
        p.alpha = Math.max(0, p.alpha - 0.08);
      } else if (p.type === "moving") {
        var dx = p.x2 - p.x;
        var dy = p.y2 - p.y;
        var dist = Math.hypot(dx, dy);
        if (dist > 0) {
          p.curX += (dx / dist) * p.speed * p.dir;
          p.curY += (dy / dist) * p.speed * p.dir;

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
        if (!p.triggered) {
          var canSlideTrigger = !p.triggerOnJump || player.justJumped;
          var hitTrigger = false;
          if (p.triggerRect) {
            hitTrigger = rectsOverlap(
              player.x, player.y, player.w, player.h,
              p.triggerRect.x, p.triggerRect.y, p.triggerRect.w, p.triggerRect.h
            );
          } else if (p.triggerX !== undefined) {
            hitTrigger = player.x + player.w >= p.triggerX;
          }
          if (canSlideTrigger && hitTrigger) {
            p.triggered = true;
            if (root.DoorRunner.Audio) root.DoorRunner.Audio.playTrap();
            if (root.DoorRunner.Particles) {
              root.DoorRunner.Particles.emitDust(p.curX + 10, p.curY + 4, 1);
              root.DoorRunner.Particles.emitDust(p.curX + p.w - 10, p.curY + 4, 1);
            }
          }
        }
        if (p.triggered) {
          if (p.delayTimer > 0) {
            p.delayTimer--;
          } else if (p.waypoints && p.waypointIndex < p.waypoints.length) {
            var wp = p.waypoints[p.waypointIndex];
            if (p.waitTimer > 0) {
              p.waitTimer--;
            } else {
              var wdx = wp.targetX - p.curX;
              var wdy = wp.targetY - p.curY;
              var wdist = Math.hypot(wdx, wdy);
              var wspd = wp.speed || p.speed;
              if (wdist <= wspd) {
                p.curX = wp.targetX;
                p.curY = wp.targetY;
                p.waitTimer = wp.wait || 0;
                p.waypointIndex++;
              } else if (wdist > 0) {
                p.curX += (wdx / wdist) * wspd;
                p.curY += (wdy / wdist) * wspd;
              }
            }
          } else if (p.targetX !== undefined && p.targetY !== undefined) {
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
      } else if (p.type === "shrink") {
        if (!p.triggered && player.x + player.w >= p.triggerX) {
          p.triggered = true;
          if (root.DoorRunner.Audio) root.DoorRunner.Audio.playTrap();
        }
        if (p.triggered && p.w > p.minW) {
          var delta = Math.min(p.shrinkSpeed, p.w - p.minW);
          p.w -= delta;
          if (p.shrinkSide === "left") {
            p.curX += delta;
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
    }
    if (root.DoorRunner.Audio) root.DoorRunner.Audio.playFake();
  }

  function revealInvisiblePlatform(p) {
    if (p.revealed) return;
    p.revealed = true;
    p.alpha = 1;
    if (root.DoorRunner.Audio) root.DoorRunner.Audio.playBonk();
    if (root.DoorRunner.Particles) {
      root.DoorRunner.Particles.emitDust(p.curX + p.w * 0.5, p.curY + p.h * 0.5, 1);
    }
  }

  function snapshotPrevPositions(state) {
    var lvl = state.level;
    var player = state.player;
    player.prevX = player.x;
    player.prevY = player.y;

    for (var i = 0; i < lvl.platforms.length; i++) {
      var pf = lvl.platforms[i];
      pf.prevX = pf.curX;
      pf.prevY = pf.curY;
    }
    for (var s = 0; s < lvl.spikes.length; s++) {
      var sp = lvl.spikes[s];
      sp.prevX = sp.curX;
      sp.prevY = sp.curY;
    }
    for (var k = 0; k < lvl.saws.length; k++) {
      var saw = lvl.saws[k];
      saw.prevX = saw.curX;
      saw.prevY = saw.curY;
      saw.prevAngle = saw.angle;
    }
    if (lvl.crushers) {
      for (var crIdx = 0; crIdx < lvl.crushers.length; crIdx++) {
        var cr = lvl.crushers[crIdx];
        cr.prevY = cr.curY;
      }
    }
    if (lvl.rollers) {
      for (var rIdx = 0; rIdx < lvl.rollers.length; rIdx++) {
        var rl = lvl.rollers[rIdx];
        rl.prevX = rl.curX;
        rl.prevY = rl.curY;
        rl.prevAngle = rl.angle;
      }
    }
    if (lvl.door) {
      lvl.door.prevX = lvl.door.curX;
      lvl.door.prevY = lvl.door.curY;
      lvl.door.prevHopOffsetY = lvl.door.hopOffsetY;
    }
  }

  root.DoorRunner.Physics = {
    createPlayer: function (spawn) {
      return {
        x: spawn.x,
        y: spawn.y,
        prevX: spawn.x,
        prevY: spawn.y,
        w: root.DoorRunner.CONFIG.PLAYER_W,
        h: root.DoorRunner.CONFIG.PLAYER_H,
        vx: 0,
        prevVx: 0,
        vy: 0,
        grounded: false,
        groundPlatform: null,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        portalCooldown: 0,
        windSoundCooldown: 0,
        dizzyFreezeTimer: 0,
        dizzyAnimTimer: 0,
        dead: false,
        deadTimer: 0,
        canRestart: false,
        justJumped: false,
        lookRight: true,
        expression: "normal",
        smugTimer: 0,
        blinkTimer: 120,
        earTwitchTimer: 85,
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
      snapshotPrevPositions(state);

      if (particles) particles.update();

      // Smooth darkness & invert vignette transitions
      var targetDark = lvl.darkness ? 1 : 0;
      lvl.darkAlpha += (targetDark - lvl.darkAlpha) * 0.12;
      var targetInvert = lvl.invert ? 1 : 0;
      lvl.invertAlpha = (lvl.invertAlpha || 0) + (targetInvert - (lvl.invertAlpha || 0)) * 0.14;

      if (player.dead) {
        player.deadTimer++;
        player.canRestart = player.deadTimer >= 12;
        if (player.deadTimer <= 24) {
          for (var dp = 0; dp < lvl.platforms.length; dp++) {
            var dpf = lvl.platforms[dp];
            if (dpf.triggered && (dpf.type === "fall" || dpf.type === "slide")) {
              if (dpf.type === "fall") {
                if (dpf.delayTimer > 0) dpf.delayTimer--;
                else {
                  dpf.fallen = true;
                  dpf.vy = Math.min(dpf.vy + 0.65, 14);
                  dpf.curY += dpf.vy;
                  dpf.alpha = Math.max(0, dpf.alpha - 0.06);
                }
              } else if (dpf.targetX !== undefined && dpf.targetY !== undefined) {
                var ddx = dpf.targetX - dpf.curX;
                var ddy = dpf.targetY - dpf.curY;
                var ddist = Math.hypot(ddx, ddy);
                if (ddist <= dpf.speed) {
                  dpf.curX = dpf.targetX;
                  dpf.curY = dpf.targetY;
                } else if (ddist > 0) {
                  dpf.curX += (ddx / ddist) * dpf.speed;
                  dpf.curY += (ddy / ddist) * dpf.speed;
                }
              }
            }
          }
          for (var ds = 0; ds < lvl.spikes.length; ds++) {
            var dsp = lvl.spikes[ds];
            if (dsp.triggered) {
              var sspd = dsp.speed || 5;
              if (dsp.curX !== dsp.targetX) {
                var sdx2 = dsp.targetX - dsp.curX;
                dsp.curX = Math.abs(sdx2) <= sspd ? dsp.targetX : dsp.curX + Math.sign(sdx2) * sspd;
              }
              if (dsp.curY !== dsp.targetY) {
                var sdy2 = dsp.targetY - dsp.curY;
                dsp.curY = Math.abs(sdy2) <= sspd ? dsp.targetY : dsp.curY + Math.sign(sdy2) * sspd;
              }
            }
          }
        }
        return;
      }

      if (player.dizzyFreezeTimer > 0) {
        player.dizzyFreezeTimer--;
        if (player.dizzyAnimTimer > 0) player.dizzyAnimTimer--;
        player.expression = "dizzy";
        return;
      }

      if (player.portalCooldown > 0) player.portalCooldown--;
      if (player.windSoundCooldown > 0) player.windSoundCooldown--;

      // 1. Update platforms and carry player if standing on a moving/sliding platform
      updatePlatforms(state);
      player.justJumped = false;
      if (player.grounded && player.groundPlatform) {
        player.x += player.groundPlatform.dx;
        player.y += player.groundPlatform.dy;
      }

      // 2. Input, Ice Inertia, Speed Triggers & Jump Buffering
      if (input.jumpJustPressed) {
        player.jumpBufferTimer = CFG.JUMP_BUFFER_FRAMES;
      } else if (player.jumpBufferTimer > 0) {
        player.jumpBufferTimer--;
      }

      player.prevVx = player.vx;
      var moveLeft = lvl.invert ? input.right : input.left;
      var moveRight = lvl.invert ? input.left : input.right;
      var moveSpeed = CFG.SPEED * (lvl.speedMult || 1);
      var targetVx = 0;

      if (moveLeft && !moveRight) {
        targetVx = -moveSpeed;
        player.lookRight = false;
      } else if (moveRight && !moveLeft) {
        targetVx = moveSpeed;
        player.lookRight = true;
      }

      var onIce = player.grounded && player.groundPlatform && player.groundPlatform.type === "ice";
      if (onIce) {
        if (targetVx !== 0) {
          player.vx += (targetVx - player.vx) * 0.085;
          if (Math.sign(targetVx) !== Math.sign(player.vx) && Math.abs(player.vx) > 1.5 && state.tick % 4 === 0 && particles) {
            particles.emitMilkDrops(player.x + player.w * 0.5, player.y + player.h);
          }
        } else {
          player.vx *= 0.96;
          if (Math.abs(player.vx) < 0.08) player.vx = 0;
          else if (state.tick % 6 === 0 && particles) {
            particles.emitMilkDrops(player.x + player.w * 0.5, player.y + player.h);
          }
        }
      } else {
        player.vx = targetVx;
        if (player.grounded && player.prevVx * player.vx < 0 && particles) {
          var skidY = lvl.gravityDir === 1 ? player.y + player.h : player.y;
          particles.emitDust(player.x + player.w * 0.5, skidY, lvl.gravityDir);
        }
      }

      // 3. Coyote time & Jump execution (+ Jump-Swap toggle!)
      if (player.grounded) {
        player.coyoteTimer = CFG.COYOTE_FRAMES;
      } else if (player.coyoteTimer > 0) {
        player.coyoteTimer--;
      }

      var didJumpThisStep = false;
      if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
        player.vy = CFG.JUMP_POWER * lvl.gravityDir;
        player.grounded = false;
        player.groundPlatform = null;
        player.coyoteTimer = 0;
        player.jumpBufferTimer = 0;
        player.justJumped = true;
        didJumpThisStep = true;
        player.scaleX = 0.78;
        player.scaleY = 1.24;

        // Toggle jumpSwap platforms if level has any
        if (lvl.hasJumpSwap) {
          lvl.jumpPhase = 1 - lvl.jumpPhase;
          if (audio) audio.playSwap();
        }

        if (particles) {
          var dustY = lvl.gravityDir === 1 ? player.y + player.h : player.y;
          particles.emitDust(player.x + player.w * 0.5, dustY, lvl.gravityDir);
        }
        if (audio) audio.playJump();
      }

      // Variable jump height for crisp short-hops
      if (!input.jumpHeld && player.vy * lvl.gravityDir < -3.8) {
        player.vy *= 0.62;
      }

      // 4. Hidden Wind Gusts
      var windFx = 0;
      var windFy = 0;
      if (lvl.windZones) {
        for (var wzIdx = 0; wzIdx < lvl.windZones.length; wzIdx++) {
          var wz = lvl.windZones[wzIdx];
          if (rectsOverlap(player.x, player.y, player.w, player.h, wz.x, wz.y, wz.w, wz.h)) {
            windFx += wz.fx || 0;
            windFy += wz.fy || 0;
            if (player.windSoundCooldown <= 0) {
              player.windSoundCooldown = 28;
              if (audio) audio.playWind();
            }
            if (state.tick % 3 === 0 && particles) {
              particles.emitWindStreaks(player.x + player.w * 0.5, player.y + player.h * 0.5, Math.sign(wz.fx || 1));
            }
          }
        }
      }

      // 5. Gravity
      player.vy = clamp(player.vy + CFG.GRAVITY * lvl.gravityDir + windFy, -CFG.MAX_FALL, CFG.MAX_FALL);

      // 6. Horizontal movement & 4-sided X collision
      var moveVx = player.vx + windFx;
      player.x += moveVx;
      player.x = clamp(player.x, 0, CFG.WIDTH - player.w);

      for (var i = 0; i < lvl.platforms.length; i++) {
        var p = lvl.platforms[i];
        if (!isPlatformSolid(p, lvl)) continue;
        if (p.type === "invisible" && p.oneWayTop) continue;
        if (rectsOverlap(player.x, player.y, player.w, player.h, p.curX, p.curY, p.w, p.h)) {
          if (p.type === "fake") {
            triggerFakePlatform(p);
            continue;
          }
          if (p.type === "invisible") revealInvisiblePlatform(p);
          if (moveVx > 0) {
            player.x = p.curX - player.w;
          } else if (moveVx < 0) {
            player.x = p.curX + p.w;
          } else if (p.dx > 0) {
            player.x = p.curX + p.w;
          } else if (p.dx < 0) {
            player.x = p.curX - player.w;
          }
        }
      }

      // 7. Vertical movement & 4-sided Y collision
      var wasGrounded = player.grounded;
      var prevVy = player.vy;
      var prevPlayerY = player.y;
      player.y += player.vy;
      player.grounded = false;
      player.groundPlatform = null;

      for (var j = 0; j < lvl.platforms.length; j++) {
        var pf = lvl.platforms[j];
        if (!isPlatformSolid(pf, lvl)) continue;

        if (pf.type === "invisible" && pf.oneWayTop) {
          if (lvl.gravityDir === 1 && player.vy >= 0 && prevPlayerY + player.h <= pf.curY + 6) {
            if (rectsOverlap(player.x, player.y, player.w, player.h, pf.curX, pf.curY, pf.w, pf.h)) {
              revealInvisiblePlatform(pf);
              player.y = pf.curY - player.h;
              player.vy = 0;
              player.grounded = true;
              player.groundPlatform = pf;
            }
          }
          continue;
        }

        if (rectsOverlap(player.x, player.y, player.w, player.h, pf.curX, pf.curY, pf.w, pf.h)) {
          if (pf.type === "fake") {
            triggerFakePlatform(pf);
            continue;
          }
          if (pf.type === "invisible") revealInvisiblePlatform(pf);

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
            if (particles) {
              particles.emitBurst(pf.curX + pf.w * 0.5, pf.curY + 4, "#a47148", 6, 2.4, 3.5, 0.14);
            }
          }
        }
      }

      // 7b. Crush check for sliding walls / dropping ceilings
      for (var cIdx = 0; cIdx < lvl.platforms.length; cIdx++) {
        var cp = lvl.platforms[cIdx];
        if (cp.crushes && cp.triggered && rectsOverlap(player.x + 4, player.y + 4, player.w - 8, player.h - 8, cp.curX, cp.curY, cp.w, cp.h)) {
          killPlayer(state, callbacks, false);
          return;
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

      // 8. Out-of-bounds death
      if ((lvl.gravityDir === 1 && player.y > CFG.HEIGHT + 40) ||
          (lvl.gravityDir === -1 && player.y + player.h < -40)) {
        killPlayer(state, callbacks, false);
        return;
      }

      // 9. Darkness & Speed (3 AM Zoomies) Triggers
      if (lvl.darkTriggers) {
        for (var dtIdx = 0; dtIdx < lvl.darkTriggers.length; dtIdx++) {
          var dt = lvl.darkTriggers[dtIdx];
          if (!dt.triggered && rectsOverlap(player.x, player.y, player.w, player.h, dt.x, dt.y, dt.w, dt.h)) {
            dt.triggered = true;
            if (lvl.darkness !== dt.darkness) {
              lvl.darkness = dt.darkness;
              if (audio) audio.playLightSwitch();
            }
          }
        }
      }

      if (lvl.speedTriggers) {
        for (var stIdx = 0; stIdx < lvl.speedTriggers.length; stIdx++) {
          var st = lvl.speedTriggers[stIdx];
          if (!st.triggered && rectsOverlap(player.x, player.y, player.w, player.h, st.x, st.y, st.w, st.h)) {
            st.triggered = true;
            if (lvl.speedMult !== st.speedMult) {
              lvl.speedMult = st.speedMult;
              if (audio) audio.playZoomies();
              if (particles) {
                particles.emitSparkleRing(player.x + player.w * 0.5, player.y + player.h * 0.5, "#ffe135", 10);
              }
            }
          }
        }
      }

      // 10. Springs (Plush Cat Cushions)
      for (var spIdx = 0; spIdx < lvl.springs.length; spIdx++) {
        var spr = lvl.springs[spIdx];
        if (spr.animTimer > 0) spr.animTimer--;
        if (rectsOverlap(player.x, player.y, player.w, player.h, spr.x, spr.y, spr.w, spr.h)) {
          if (player.vy * lvl.gravityDir >= 0) {
            player.vy = spr.power * lvl.gravityDir;
            player.grounded = false;
            player.groundPlatform = null;
            player.scaleX = 0.72;
            player.scaleY = 1.3;
            spr.animTimer = 14;
            if (spr.trollWeak) spr.deflated = true;
            if (audio) {
              if (spr.trollWeak) audio.playSpringWeak();
              else audio.playSpring();
            }
            if (particles) {
              particles.emitDust(spr.x + spr.w * 0.5, spr.y, lvl.gravityDir);
            }
          }
        }
      }

      // 11. Fake Checkpoints (Cat Feather-Wand Baits)
      for (var cpIdx = 0; cpIdx < lvl.fakeCheckpoints.length; cpIdx++) {
        var cp = lvl.fakeCheckpoints[cpIdx];
        if (!cp.triggered && rectsOverlap(player.x, player.y, player.w, player.h, cp.x, cp.y, cp.w, cp.h)) {
          cp.triggered = true;
          if (audio) audio.playCheckpointTroll();
          if (particles) {
            particles.emitSplashes(cp.x + cp.w * 0.5, cp.y + 14, 14);
          }
          if (cp.effect === "explode") {
            killPlayer(state, callbacks, true);
            return;
          } else if (cp.effect === "dropFloor") {
            for (var fIdx = 0; fIdx < lvl.platforms.length; fIdx++) {
              var fp = lvl.platforms[fIdx];
              if (fp.type === "fall" && cp.x + cp.w > fp.curX && cp.x < fp.curX + fp.w) {
                fp.triggered = true;
              }
            }
          }
        }
      }

      // 12. Falling Crushers (Heavy Book Stacks, including stealth hidden ones)
      for (var crIdx = 0; crIdx < lvl.crushers.length; crIdx++) {
        var cr = lvl.crushers[crIdx];
        if (cr.state === "idle") {
          if (cr.triggerRect && rectsOverlap(
            player.x, player.y, player.w, player.h,
            cr.triggerRect.x, cr.triggerRect.y, cr.triggerRect.w, cr.triggerRect.h
          )) {
            cr.state = "shaking";
            cr.delayTimer = cr.delay;
            if (audio) audio.playTrap();
          }
        } else if (cr.state === "shaking") {
          cr.delayTimer--;
          if (cr.hidden && particles && cr.delayTimer % 2 === 0) {
            particles.emitDust(cr.x + Math.random() * cr.w, 2, -1);
          }
          if (cr.delayTimer <= 0) {
            cr.state = "falling";
            cr.vy = 2;
          }
        } else if (cr.state === "falling") {
          cr.vy = Math.min(cr.vy + 0.9, 13);
          cr.curY += cr.vy;
          if (cr.curY >= cr.maxY) {
            cr.curY = cr.maxY;
            cr.vy = 0;
            cr.state = "waiting";
            cr.waitTimer = 35;
            if (audio) audio.playCrush();
            if (particles) {
              particles.shake(5, 10);
              particles.emitDust(cr.x + 8, cr.curY + cr.h, 1);
              particles.emitDust(cr.x + cr.w - 8, cr.curY + cr.h, 1);
            }
          }
        } else if (cr.state === "waiting") {
          cr.waitTimer--;
          if (cr.waitTimer <= 0) {
            cr.state = "returning";
          }
        } else if (cr.state === "returning") {
          cr.curY -= 2.2;
          if (cr.curY <= cr.startY) {
            cr.curY = cr.startY;
            cr.state = "idle";
          }
        }

        if (cr.curY + cr.h > 0 && rectsOverlap(player.x + 2, player.y + 2, player.w - 4, player.h - 4, cr.x, cr.curY, cr.w, cr.h)) {
          if (cr.state === "falling") {
            killPlayer(state, callbacks, false);
            return;
          }
          if (player.x + player.w * 0.5 < cr.x + cr.w * 0.5) {
            player.x = cr.x - player.w;
          } else {
            player.x = cr.x + cr.w;
          }
        }
      }

      // 13. Rolling Ambush Cucumbers
      if (lvl.rollers) {
        for (var rIdx = 0; rIdx < lvl.rollers.length; rIdx++) {
          var rl = lvl.rollers[rIdx];
          if (!rl.triggered && player.x >= rl.triggerX) {
            rl.triggered = true;
            if (audio) audio.playTrap();
          }
          if (rl.triggered) {
            rl.vy = Math.min(rl.vy + 0.45, 11);
            rl.curX += rl.vx;
            rl.curY += rl.vy;
            rl.angle += rl.vx * 0.08;

            // Land on solid platform tops
            for (var rpIdx = 0; rpIdx < lvl.platforms.length; rpIdx++) {
              var rp = lvl.platforms[rpIdx];
              if (!isPlatformSolid(rp, lvl) || rp.type === "invisible") continue;
              if (rl.curX + rl.r > rp.curX && rl.curX - rl.r < rp.curX + rp.w &&
                  rl.vy >= 0 && rl.curY + rl.r >= rp.curY && rl.curY - rl.r < rp.curY + 14) {
                rl.curY = rp.curY - rl.r;
                rl.vy = rl.bounce ? -4.2 : 0;
              }
            }

            if (circleRectOverlap(rl.curX, rl.curY, Math.max(4, rl.r - 2), player.x, player.y, player.w, player.h)) {
              killPlayer(state, callbacks, false);
              return;
            }
          }
        }
      }

      // 14. Portals (Cat-Ear Yarn Portals)
      for (var ptIdx = 0; ptIdx < lvl.portals.length; ptIdx++) {
        var pt = lvl.portals[ptIdx];
        if (player.portalCooldown <= 0 && rectsOverlap(player.x, player.y, player.w, player.h, pt.x, pt.y, pt.w, pt.h)) {
          if (particles) {
            particles.emitSparkleRing(pt.x + pt.w * 0.5, pt.y + pt.h * 0.5, pt.color, 10);
          }
          player.x = pt.targetX;
          player.y = pt.targetY;
          player.prevX = player.x;
          player.prevY = player.y;
          player.vx = 0;
          player.vy = 0;
          player.portalCooldown = 26;
          if (audio) audio.playPortal();
          if (particles) {
            particles.emitSparkleRing(player.x + player.w * 0.5, player.y + player.h * 0.5, pt.color, 12);
          }
          break;
        }
      }

      // 15. Gravity & Invert Triggers (Both 100% invisible!)
      for (var g = 0; g < lvl.gravityTriggers.length; g++) {
        var gt = lvl.gravityTriggers[g];
        if (!gt.triggered && rectsOverlap(player.x, player.y, player.w, player.h, gt.x, gt.y, gt.w, gt.h)) {
          gt.triggered = true;
          if (lvl.gravityDir !== gt.gravityDir) {
            lvl.gravityDir = gt.gravityDir;
            if (audio) audio.playGravity();
            if (particles) {
              particles.emitSparkleRing(player.x + player.w * 0.5, player.y + player.h * 0.5, "#4cc9f0", 10);
            }
          }
        }
      }

      for (var iv = 0; iv < lvl.invertTriggers.length; iv++) {
        var it = lvl.invertTriggers[iv];
        if (!it.triggered && rectsOverlap(player.x, player.y, player.w, player.h, it.x, it.y, it.w, it.h)) {
          it.triggered = true;
          if (lvl.invert !== it.invert) {
            lvl.invert = it.invert;
            player.dizzyFreezeTimer = 16;
            player.dizzyAnimTimer = 44;
            player.vx = 0;
            player.vy = 0;
            if (audio) audio.playConfuse();
            if (particles) {
              var pcx = player.x + player.w * 0.5;
              var pcy = player.y + player.h * 0.5;
              particles.emitConfusionWave(pcx, pcy);
              particles.emitSparkleRing(pcx, pcy, "#d09eff", 12);
            }
          }
        }
      }

      // 16. Spikes (4-directional Potted Cactus Thorns)
      for (var s = 0; s < lvl.spikes.length; s++) {
        var sp = lvl.spikes[s];
        if (sp.hidden && !sp.triggered) {
          var wpOk = !sp.onlyAfterDoorWaypoint || lvl.door.waypointIndex >= sp.onlyAfterDoorWaypoint;
          var runOk = !sp.onlyAfterDoorRuns || lvl.door.hasRun;
          var jumpOk = !sp.triggerOnJump || didJumpThisStep;

          if (sp.onlyAfterDoorWaypoint && wpOk) {
            sp.triggered = true;
          } else if (sp.triggerRect && wpOk && runOk && jumpOk && rectsOverlap(
            player.x, player.y, player.w, player.h,
            sp.triggerRect.x, sp.triggerRect.y, sp.triggerRect.w, sp.triggerRect.h
          )) {
            sp.triggered = true;
          }

          if (sp.triggered) {
            if (audio) audio.playTrap();
            if (particles) {
              particles.emitBurst(sp.targetX + sp.w * 0.5, sp.targetY + sp.h * 0.5, "#40916c", 7, 2.5, 3.5, 0.14);
            }
          }
        }

        if (sp.triggered) {
          if (sp.slideTo) {
            if (sp.slideDelay > 0) {
              sp.slideDelay--;
            } else if (!sp.slideActive) {
              sp.slideActive = true;
              sp.targetX = sp.slideTo.x;
              sp.targetY = sp.slideTo.y;
              sp.speed = sp.slideTo.speed || 2;
            }
          }
          var spSpd = sp.speed || 5;
          if (sp.curX !== sp.targetX) {
            var diffX = sp.targetX - sp.curX;
            sp.curX = Math.abs(diffX) <= spSpd ? sp.targetX : sp.curX + Math.sign(diffX) * spSpd;
          }
          if (sp.curY !== sp.targetY) {
            var diffY = sp.targetY - sp.curY;
            sp.curY = Math.abs(diffY) <= spSpd ? sp.targetY : sp.curY + Math.sign(diffY) * spSpd;
          }
        }

        if (!sp.hidden || sp.triggered) {
          if (rectsOverlap(
            player.x + 4, player.y + 4, player.w - 8, player.h - 8,
            sp.curX + 3, sp.curY + 3, Math.max(4, sp.w - 6), Math.max(4, sp.h - 6)
          )) {
            killPlayer(state, callbacks, false);
            return;
          }
        }
      }

      // 17. Rotating Saws (Angry Robot Vacuums)
      for (var k = 0; k < lvl.saws.length; k++) {
        var saw = lvl.saws[k];
        if (saw.done) continue;
        saw.angle += 0.22;

        if (saw.ambush && !saw.triggered && player.x >= saw.triggerX) {
          saw.triggered = true;
          if (audio) audio.playTrap();
        }

        if (saw.triggered) {
          if (saw.followX) {
            var targetSawX = clamp(player.x + player.w * 0.5, saw.minX, saw.maxX);
            var fdx = targetSawX - saw.curX;
            if (Math.abs(fdx) <= saw.speed) {
              saw.curX = targetSawX;
            } else {
              saw.curX += Math.sign(fdx) * saw.speed;
              saw.dir = Math.sign(fdx);
            }
          } else {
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
                if (saw.oneWay) {
                  saw.done = true;
                } else {
                  saw.dir = -1;
                }
              } else if (swT <= 0) {
                saw.curX = saw.x;
                saw.curY = saw.y;
                saw.dir = 1;
              }
            }
          }
        }

        if (saw.triggered && !saw.done && circleRectOverlap(saw.curX, saw.curY, Math.max(4, saw.r - 3), player.x, player.y, player.w, player.h)) {
          killPlayer(state, callbacks, false);
          return;
        }
      }

      // 18. Fake Boxes (Spray-Bottle Trap!)
      for (var fdIdx = 0; fdIdx < lvl.fakeDoors.length; fdIdx++) {
        var fd = lvl.fakeDoors[fdIdx];
        if (!fd.triggered && rectsOverlap(player.x, player.y, player.w, player.h, fd.x, fd.y, fd.w, fd.h)) {
          fd.triggered = true;
          if (particles) {
            particles.emitBurst(fd.x + fd.w * 0.5, fd.y + fd.h * 0.5, "#d49b63", 12, 4.5, 5, 0.14);
          }
          killPlayer(state, callbacks, true);
          return;
        }
      }

      // 19. Hopping Runaway Box & Exit Box
      var door = lvl.door;
      if (door.waypoints && door.waypointIndex < door.waypoints.length && !door.running) {
        var wp = door.waypoints[door.waypointIndex];
        var playerCenterX = player.x + player.w * 0.5;
        var doorCenterX = door.curX + door.w * 0.5;
        if (Math.abs(playerCenterX - doorCenterX) < wp.triggerDist &&
            Math.abs(player.y - door.curY) < 90) {
          door.running = true;
          door.hasRun = true;
          door.startX = door.curX;
          door.startY = door.curY;
          if (audio) audio.playDoorRun();
        }
      }

      if (door.running && door.waypoints && door.waypointIndex < door.waypoints.length) {
        var activeWp = door.waypoints[door.waypointIndex];
        var ddx = activeWp.targetX - door.curX;
        var ddy = activeWp.targetY - door.curY;
        var ddist = Math.hypot(ddx, ddy);
        var totalDist = Math.hypot(activeWp.targetX - door.startX, activeWp.targetY - door.startY);
        var traveled = Math.hypot(door.curX - door.startX, door.curY - door.startY);
        var progress = totalDist > 0 ? Math.min(1, traveled / totalDist) : 1;

        door.hopOffsetY = -Math.sin(progress * Math.PI) * 64;
        door.legPhase += 0.45;
        if (state.tick % 4 === 0 && particles && progress < 0.15) {
          particles.emitDust(door.curX + door.w * 0.5, door.curY + door.h, 1);
        }

        if (ddist <= activeWp.speed) {
          door.curX = activeWp.targetX;
          door.curY = activeWp.targetY;
          door.hopOffsetY = 0;
          door.running = false;
          door.waypointIndex++;
        } else {
          door.curX += (ddx / ddist) * activeWp.speed;
          door.curY += (ddy / ddist) * activeWp.speed;
        }
      }

      if (!door.running && rectsOverlap(player.x, player.y, player.w, player.h, door.curX + 4, door.curY + 4, door.w - 8, door.h - 4)) {
        if (callbacks && callbacks.onLevelClear) {
          callbacks.onLevelClear();
        }
        return;
      }

      // 20. Golden Fish (Key) Collection
      if (lvl.key && !lvl.key.collected) {
        if (rectsOverlap(player.x, player.y, player.w, player.h, lvl.key.x - 2, lvl.key.y - 2, lvl.key.w + 4, lvl.key.h + 4)) {
          lvl.key.collected = true;
          player.smugTimer = 55;
          if (audio) audio.playKey();
          if (particles) {
            particles.emitSparkleRing(lvl.key.x + 10, lvl.key.y + 10, "#ffd166", 12);
          }
          if (callbacks && callbacks.onKeyCollected) {
            callbacks.onKeyCollected();
          }
        }
      }

      // 21. Squash & Stretch, Tilt, Run Cycle, Ear Twitch & Expressions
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
      } else if (player.dizzyAnimTimer > 0) {
        player.dizzyAnimTimer--;
        player.expression = "dizzy";
      } else if (!player.grounded) {
        player.expression = "scared";
      } else {
        player.expression = "normal";
      }

      player.blinkTimer--;
      if (player.blinkTimer <= -5) {
        player.blinkTimer = 110 + Math.floor(Math.random() * 90);
      }

      player.earTwitchTimer--;
      if (player.earTwitchTimer <= -8) {
        player.earTwitchTimer = 70 + Math.floor(Math.random() * 110);
      }
    }
  };
})(window);
