(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawBackground(ctx, state, width, height) {
    var lvl = state.level;
    var bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (lvl.secret) {
      bgGrad.addColorStop(0, "#1d1228");
      bgGrad.addColorStop(1, "#120c1a");
    } else if (lvl.gravityDir === -1) {
      bgGrad.addColorStop(0, "#121e2e");
      bgGrad.addColorStop(1, "#101620");
    } else {
      bgGrad.addColorStop(0, "#151c26");
      bgGrad.addColorStop(1, "#0f141c");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle faint grid
    ctx.strokeStyle = lvl.secret ? "rgba(181, 23, 158, 0.1)" : "rgba(255, 255, 255, 0.035)";
    ctx.lineWidth = 1;
    for (var x = 0; x <= width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (var y = 0; y <= height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Subtle tropical leaf silhouettes in corners
    ctx.save();
    ctx.fillStyle = "rgba(82, 183, 136, 0.055)";
    ctx.beginPath();
    ctx.ellipse(24, 16, 56, 16, 0.35, 0, Math.PI * 2);
    ctx.ellipse(16, 36, 46, 13, 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(width - 26, height - 18, 60, 16, -0.4, 0, Math.PI * 2);
    ctx.ellipse(width - 14, height - 38, 44, 12, -0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTriggers(ctx, state) {
    var lvl = state.level;
    var t = state.tick * 0.08;

    for (var i = 0; i < lvl.gravityTriggers.length; i++) {
      var gt = lvl.gravityTriggers[i];
      ctx.save();
      var grad = ctx.createLinearGradient(gt.x, 0, gt.x + gt.w, 0);
      grad.addColorStop(0, "rgba(76, 201, 240, 0.03)");
      grad.addColorStop(0.5, "rgba(76, 201, 240, 0.2)");
      grad.addColorStop(1, "rgba(76, 201, 240, 0.03)");
      ctx.fillStyle = grad;
      ctx.fillRect(gt.x, gt.y, gt.w, gt.h);

      ctx.fillStyle = "rgba(130, 225, 255, 0.55)";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      var arrow = gt.gravityDir === -1 ? "▲" : "▼";
      for (var y = gt.y + 24; y < gt.y + gt.h - 10; y += 46) {
        var offset = Math.sin(t + y * 0.05) * 4 * gt.gravityDir;
        ctx.fillText(arrow, gt.x + gt.w * 0.5, y + offset);
      }
      ctx.restore();
    }

    for (var j = 0; j < lvl.invertTriggers.length; j++) {
      var it = lvl.invertTriggers[j];
      ctx.save();
      ctx.fillStyle = "rgba(187, 134, 252, 0.13)";
      ctx.fillRect(it.x, it.y, it.w, it.h);
      ctx.strokeStyle = "rgba(187, 134, 252, 0.45)";
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(it.x + 1, it.y + 1, it.w - 2, it.h - 2);
      ctx.fillStyle = "rgba(224, 170, 255, 0.7)";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⇄", it.x + it.w * 0.5, it.y + it.h * 0.5);
      ctx.restore();
    }
  }

  function drawPlatforms(ctx, lvl) {
    for (var i = 0; i < lvl.platforms.length; i++) {
      var p = lvl.platforms[i];
      if (p.alpha <= 0.02 || p.curY > 460) continue;

      var drawX = p.curX;
      var drawY = p.curY;
      if (p.type === "fall" && p.triggered && !p.fallen) {
        drawX += (Math.random() - 0.5) * 4;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;

      if (p.type === "moving") {
        // Steel kitchen conveyor look
        ctx.fillStyle = "#4a5568";
        ctx.fillRect(drawX, drawY, p.w, p.h);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(drawX, drawY, p.w, 4);
        ctx.fillStyle = "#ffe135";
        ctx.fillRect(drawX + 6, drawY + p.h * 0.5 - 2, 4, 4);
        ctx.fillRect(drawX + p.w - 10, drawY + p.h * 0.5 - 2, 4, 4);
      } else {
        // Warm wooden plank / cutting-board look
        ctx.fillStyle = "#70492e";
        ctx.fillRect(drawX, drawY, p.w, p.h);

        ctx.fillStyle = "#c89a6c";
        if (drawY === 0) {
          ctx.fillRect(drawX, drawY + p.h - 4, p.w, 4);
        } else {
          ctx.fillRect(drawX, drawY, p.w, 4);
        }

        // Subtle plank divider lines
        ctx.fillStyle = "#563620";
        for (var px = drawX + 36; px < drawX + p.w - 8; px += 36) {
          ctx.fillRect(px, drawY + 5, 2, p.h - 7);
        }

        // Corner nail dots
        ctx.fillStyle = "#3a2313";
        ctx.fillRect(drawX + 5, drawY + 7, 3, 3);
        if (p.w > 30) {
          ctx.fillRect(drawX + p.w - 8, drawY + 7, 3, 3);
        }

        // Cracks on triggered collapsing platforms
        if (p.type === "fall" && p.triggered) {
          ctx.strokeStyle = "#261509";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(drawX + p.w * 0.3, drawY);
          ctx.lineTo(drawX + p.w * 0.36, drawY + 14);
          ctx.lineTo(drawX + p.w * 0.28, drawY + 28);
          ctx.moveTo(drawX + p.w * 0.7, drawY);
          ctx.lineTo(drawX + p.w * 0.64, drawY + 18);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  function drawSpikes(ctx, lvl) {
    for (var i = 0; i < lvl.spikes.length; i++) {
      var s = lvl.spikes[i];
      if (s.hidden && !s.triggered) continue;

      var count = Math.max(1, Math.floor(s.w / 14));
      var step = s.w / count;

      ctx.save();
      for (var idx = 0; idx < count; idx++) {
        var sx = s.x + idx * step;
        ctx.fillStyle = "#cbd5e1";
        ctx.beginPath();
        if (s.dir === "down") {
          ctx.moveTo(sx, s.curY);
          ctx.lineTo(sx + step * 0.5, s.curY + s.h);
          ctx.lineTo(sx + step, s.curY);
        } else {
          ctx.moveTo(sx, s.curY + s.h);
          ctx.lineTo(sx + step * 0.5, s.curY);
          ctx.lineTo(sx + step, s.curY + s.h);
        }
        ctx.closePath();
        ctx.fill();

        // Bright metallic edge highlight
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        if (s.dir === "down") {
          ctx.moveTo(sx + step * 0.15, s.curY);
          ctx.lineTo(sx + step * 0.5, s.curY + s.h * 0.9);
          ctx.lineTo(sx + step * 0.48, s.curY);
        } else {
          ctx.moveTo(sx + step * 0.15, s.curY + s.h);
          ctx.lineTo(sx + step * 0.5, s.curY + s.h * 0.1);
          ctx.lineTo(sx + step * 0.48, s.curY + s.h);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawSaws(ctx, lvl) {
    for (var i = 0; i < lvl.saws.length; i++) {
      var saw = lvl.saws[i];
      var teeth = 10;
      ctx.save();
      ctx.translate(saw.curX, saw.curY);
      ctx.rotate(saw.angle);

      // Metallic blender teeth
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      for (var t = 0; t < teeth * 2; t++) {
        var r = t % 2 === 0 ? saw.r : saw.r * 0.7;
        var a = (t * Math.PI) / teeth;
        var px = Math.cos(a) * r;
        var py = Math.sin(a) * r;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(0, 0, saw.r * 0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e63946";
      ctx.beginPath();
      ctx.arc(0, 0, saw.r * 0.24, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawSingleDoor(ctx, x, y, w, h, options) {
    ctx.save();
    if (options && options.golden) {
      ctx.shadowColor = "#ffd166";
      ctx.shadowBlur = 16;
    }

    if (options && options.running) {
      var swing = Math.sin(options.legPhase) * 6;
      ctx.strokeStyle = "#fca311";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 10, y + h);
      ctx.lineTo(x + 10 + swing, y + h + 9);
      ctx.moveTo(x + w - 10, y + h);
      ctx.lineTo(x + w - 10 - swing, y + h + 9);
      ctx.stroke();

      // Tiny sweat drop
      ctx.fillStyle = "#4cc9f0";
      ctx.beginPath();
      ctx.arc(x - 4, y + 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = options && options.golden ? "#ffd166" : "#fca311";
    drawRoundedRect(ctx, x, y, w, h, 4);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#16213e";
    ctx.fillRect(x + 4, y + 6, w - 8, h - 6);

    // Doorknob
    ctx.fillStyle = options && options.golden ? "#fff3b0" : "#fca311";
    ctx.beginPath();
    ctx.arc(x + 9, y + h * 0.54, 3, 0, Math.PI * 2);
    ctx.fill();

    // Tiny banana decal on door
    ctx.strokeStyle = "#ffe135";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x + w * 0.54, y + h * 0.34, 6, 0.4, 2.4);
    ctx.stroke();

    if (options && options.golden) {
      ctx.fillStyle = "#ffd166";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("👑", x + w * 0.5, y - 5);
    }
    ctx.restore();
  }

  function drawKey(ctx, state) {
    var lvl = state.level;
    if (!lvl.key || lvl.key.collected) return;

    var kx = lvl.key.x + 10;
    var ky = lvl.key.y + 10 + Math.sin(state.tick * 0.08) * 3.5;
    var alreadyBanked = state.isCurrentKeyBanked;

    ctx.save();
    ctx.globalAlpha = alreadyBanked ? 0.45 : 1;
    ctx.translate(kx, ky);

    // Purple glow halo
    ctx.fillStyle = "rgba(199, 125, 255, 0.24)";
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    // Curved purple banana
    ctx.fillStyle = "#c77dff";
    ctx.strokeStyle = "#9d4edd";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.quadraticCurveTo(9, -2, -5, 9);
    ctx.quadraticCurveTo(1, 0, -6, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Highlight
    ctx.strokeStyle = "#f3d9ff";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-3, -5);
    ctx.quadraticCurveTo(3, 0, -3, 6);
    ctx.stroke();

    // Stem tip
    ctx.fillStyle = "#4a154b";
    ctx.fillRect(-7, -10, 3, 3);

    ctx.restore();
  }

  function drawPlayer(ctx, state) {
    var player = state.player;
    var lvl = state.level;
    if (player.dead) return;

    var cx = player.x + player.w * 0.5;
    var cy = player.y + player.h * 0.5;
    var faceDir = player.lookRight ? 1 : -1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(player.scaleX, player.scaleY * lvl.gravityDir);
    ctx.rotate(player.tilt);
    ctx.scale(faceDir, 1);

    // Cute cartoon stick legs underneath
    var legSwing = player.grounded ? Math.sin(player.runCycle) * 4.5 : Math.sin(player.runCycle * 1.4) * 3;
    ctx.strokeStyle = "#1e1e24";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-2, 7);
    ctx.lineTo(-4 + legSwing, 13);
    ctx.moveTo(3, 7);
    ctx.lineTo(4 - legSwing, 13);
    ctx.stroke();

    // Curved banana body (crescent facing right)
    ctx.fillStyle = "#ffe135";
    ctx.strokeStyle = "#d9a404";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-5, -12);
    ctx.quadraticCurveTo(14, -3, 1, 11);
    ctx.quadraticCurveTo(-8, 10, -9, 2);
    ctx.quadraticCurveTo(-5, -4, -5, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy inner banana highlight
    ctx.strokeStyle = "#fff8a6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -8);
    ctx.quadraticCurveTo(7, -2, 0, 7);
    ctx.stroke();

    // Top brown stem & bottom tip
    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(-7, -14, 3.5, 3.5);
    ctx.fillRect(-1, 10, 3, 2);

    // Expressive Face
    var isBlinking = player.blinkTimer <= 0 && player.expression === "normal";

    if (player.expression === "smug") {
      // Cool sunglasses
      ctx.fillStyle = "#111116";
      ctx.fillRect(-3, -4, 6, 4);
      ctx.fillRect(4, -4, 5, 4);
      ctx.fillRect(-4, -3, 13, 1.5);
      // Glint
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-1, -3, 2, 1);
      ctx.fillRect(5, -3, 2, 1);
      // Confident smirk
      ctx.strokeStyle = "#111116";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(2, 3, 3, 0.2, 1.8);
      ctx.stroke();
    } else if (player.expression === "scared") {
      // Wide panicked eyes
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-1, -3, 3, 0, Math.PI * 2);
      ctx.arc(5, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111116";
      ctx.beginPath();
      ctx.arc(0, -3, 1.3, 0, Math.PI * 2);
      ctx.arc(6, -3, 1.3, 0, Math.PI * 2);
      ctx.fill();
      // Screaming O mouth
      ctx.fillStyle = "#111116";
      ctx.beginPath();
      ctx.ellipse(2, 4, 2.2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (isBlinking) {
      ctx.strokeStyle = "#111116";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-3, -3);
      ctx.lineTo(1, -3);
      ctx.moveTo(3, -3);
      ctx.lineTo(7, -3);
      ctx.stroke();
    } else {
      // Normal cartoon eyes + cheerful smile
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-1, -3, 2.4, 0, Math.PI * 2);
      ctx.arc(5, -3, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111116";
      ctx.beginPath();
      ctx.arc(0, -3, 1.2, 0, Math.PI * 2);
      ctx.arc(6, -3, 1.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#111116";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(2, 2, 2.8, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBanner(ctx, state, width) {
    if (state.bannerTimer <= 0) return;
    var alpha = Math.min(1, state.bannerTimer / 25);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(16, 22, 30, 0.78)";
    drawRoundedRect(ctx, width * 0.5 - 160, 14, 320, 34, 8);
    ctx.fill();

    ctx.font = "bold 14px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = state.level.secret ? "#e0aaff" : "#ffe135";
    var label = state.level.secret
      ? "GİZLİ BÖLÜM: " + state.level.title
      : "Bölüm " + (state.currentLevelIndex + 1) + ": " + state.level.title;
    ctx.fillText(label, width * 0.5, 36);
    ctx.restore();
  }

  root.DoorRunner.Renderer = {
    draw: function (ctx, state) {
      var CFG = root.DoorRunner.CONFIG;
      var lvl = state.level;
      var shake = root.DoorRunner.Particles ? root.DoorRunner.Particles.getShakeOffset() : { x: 0, y: 0 };

      ctx.save();
      ctx.clearRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
      ctx.translate(shake.x, shake.y);

      drawBackground(ctx, state, CFG.WIDTH, CFG.HEIGHT);
      drawTriggers(ctx, state);
      drawPlatforms(ctx, lvl);
      drawSpikes(ctx, lvl);
      drawSaws(ctx, lvl);

      for (var i = 0; i < lvl.fakeDoors.length; i++) {
        var fd = lvl.fakeDoors[i];
        if (!fd.triggered) {
          drawSingleDoor(ctx, fd.x, fd.y, fd.w, fd.h, null);
        }
      }

      drawSingleDoor(ctx, lvl.door.curX, lvl.door.curY, lvl.door.w, lvl.door.h, {
        golden: lvl.door.golden,
        running: lvl.door.running,
        legPhase: lvl.door.legPhase
      });

      drawKey(ctx, state);
      drawPlayer(ctx, state);

      if (root.DoorRunner.Particles) {
        root.DoorRunner.Particles.draw(ctx);
      }

      ctx.restore();
      drawBanner(ctx, state, CFG.WIDTH);
    }
  };
})(window);
