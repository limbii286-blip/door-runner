(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  var STARS = [
    { x: 642, y: 42, r: 1.4, phase: 0.2 },
    { x: 676, y: 66, r: 1.1, phase: 1.5 },
    { x: 658, y: 92, r: 1.3, phase: 2.8 },
    { x: 118, y: 48, r: 1.2, phase: 0.9 },
    { x: 290, y: 34, r: 1.1, phase: 2.1 },
    { x: 488, y: 54, r: 1.3, phase: 3.6 }
  ];

  var MOTES = [
    { x: 140, y: 120, speed: 0.22, phase: 0.4 },
    { x: 310, y: 180, speed: 0.18, phase: 1.9 },
    { x: 470, y: 95, speed: 0.25, phase: 3.1 },
    { x: 600, y: 210, speed: 0.2, phase: 4.5 },
    { x: 710, y: 145, speed: 0.16, phase: 5.2 }
  ];

  var bgCache = {
    canvas: null,
    width: 0,
    height: 0,
    theme: ""
  };

  var invertGradCache = {
    grad: null,
    width: 0,
    height: 0
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  var ekoImg = new Image();
  var ekoLoaded = false;
  ekoImg.onload = function () {
    ekoLoaded = true;
  };
  ekoImg.src = "assets/sprites/eko.png";

  var EKO_FRAMES = [
    { x: 20,  y: 85,  w: 241, h: 158 }, // 0: Run 1
    { x: 268, y: 80,  w: 248, h: 150 }, // 1: Run 2
    { x: 521, y: 77,  w: 236, h: 166 }, // 2: Run 3
    { x: 777, y: 66,  w: 216, h: 177 }, // 3: Run 4
    { x: 28,  y: 381, w: 223, h: 140 }, // 4: Crouch / Land
    { x: 262, y: 315, w: 239, h: 204 }, // 5: Jump Up
    { x: 519, y: 291, w: 230, h: 163 }, // 6: Fall / Air Pounce
    { x: 786, y: 335, w: 193, h: 186 }  // 7: Idle Standing
  ];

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

  function ensureBackgroundCache(ctx, state, width, height) {
    var lvl = state.level;
    var theme = lvl.secret ? "secret" : (lvl.gravityDir === -1 ? "gravity" : "normal");
    var cw = ctx.canvas.width;
    var ch = ctx.canvas.height;
    if (bgCache.canvas && bgCache.width === cw && bgCache.height === ch && bgCache.theme === theme) {
      return;
    }

    if (!bgCache.canvas) {
      bgCache.canvas = document.createElement("canvas");
    }
    bgCache.canvas.width = cw;
    bgCache.canvas.height = ch;
    bgCache.width = cw;
    bgCache.height = ch;
    bgCache.theme = theme;

    var bctx = bgCache.canvas.getContext("2d", { alpha: false });
    var sx = state.scaleX || state.dpr || 1;
    var sy = state.scaleY || state.dpr || 1;
    bctx.setTransform(sx, 0, 0, sy, 0, 0);

    var bgGrad = bctx.createLinearGradient(0, 0, 0, height);
    if (theme === "secret") {
      bgGrad.addColorStop(0, "#1c132d");
      bgGrad.addColorStop(1, "#100a1c");
    } else if (theme === "gravity") {
      bgGrad.addColorStop(0, "#102036");
      bgGrad.addColorStop(1, "#0d1524");
    } else {
      bgGrad.addColorStop(0, "#151c32");
      bgGrad.addColorStop(1, "#0e1322");
    }
    bctx.fillStyle = bgGrad;
    bctx.fillRect(0, 0, width, height);

    // Subtle distant attic silhouettes (hanging yarn ball & framed paw picture)
    bctx.save();
    bctx.fillStyle = "rgba(255, 255, 255, 0.03)";
    bctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    bctx.lineWidth = 1.5;

    bctx.beginPath();
    bctx.moveTo(96, 0);
    bctx.lineTo(96, 56);
    bctx.stroke();
    bctx.beginPath();
    bctx.arc(96, 68, 13, 0, Math.PI * 2);
    bctx.fill();

    drawRoundedRect(bctx, 210, 56, 44, 54, 4);
    bctx.stroke();
    bctx.beginPath();
    bctx.arc(232, 87, 7, 0, Math.PI * 2);
    bctx.arc(224, 77, 2.5, 0, Math.PI * 2);
    bctx.arc(232, 74, 2.5, 0, Math.PI * 2);
    bctx.arc(240, 77, 2.5, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();

    // Cozy arched attic window on top-right
    bctx.save();
    var wx = 618;
    var wy = 24;
    var ww = 88;
    var wh = 104;
    bctx.fillStyle = theme === "secret" ? "rgba(65, 36, 102, 0.45)" : "rgba(30, 44, 78, 0.55)";
    drawRoundedRect(bctx, wx, wy, ww, wh, 38);
    bctx.fill();

    var rayGrad = bctx.createLinearGradient(wx + ww * 0.5, wy + 20, wx - 110, height);
    rayGrad.addColorStop(0, "rgba(255, 236, 179, 0.055)");
    rayGrad.addColorStop(1, "rgba(255, 236, 179, 0)");
    bctx.fillStyle = rayGrad;
    bctx.beginPath();
    bctx.moveTo(wx + 8, wy + 40);
    bctx.lineTo(wx + ww - 8, wy + 40);
    bctx.lineTo(wx + ww - 180, height);
    bctx.lineTo(wx - 210, height);
    bctx.closePath();
    bctx.fill();

    bctx.fillStyle = "rgba(255, 228, 132, 0.65)";
    bctx.beginPath();
    bctx.arc(wx + 28, wy + 34, 12, 0, Math.PI * 2);
    bctx.fill();
    bctx.fillStyle = theme === "secret" ? "rgba(65, 36, 102, 0.9)" : "rgba(30, 44, 78, 0.95)";
    bctx.beginPath();
    bctx.arc(wx + 33, wy + 31, 10, 0, Math.PI * 2);
    bctx.fill();

    bctx.strokeStyle = "rgba(18, 24, 43, 0.7)";
    bctx.lineWidth = 3;
    bctx.beginPath();
    bctx.moveTo(wx + ww * 0.5, wy);
    bctx.lineTo(wx + ww * 0.5, wy + wh);
    bctx.moveTo(wx, wy + wh * 0.55);
    bctx.lineTo(wx + ww, wy + wh * 0.55);
    bctx.stroke();
    bctx.restore();

    // Single-path batched faint attic grid
    bctx.strokeStyle = theme === "secret" ? "rgba(245, 158, 11, 0.06)" : "rgba(255, 255, 255, 0.025)";
    bctx.lineWidth = 1;
    bctx.beginPath();
    for (var x = 0; x <= width; x += 40) {
      bctx.moveTo(x, 0);
      bctx.lineTo(x, height);
    }
    for (var y = 0; y <= height; y += 40) {
      bctx.moveTo(0, y);
      bctx.lineTo(width, y);
    }
    bctx.stroke();
  }

  function drawBackground(ctx, state, width, height, alpha) {
    ensureBackgroundCache(ctx, state, width, height);
    ctx.drawImage(bgCache.canvas, 0, 0, width, height);

    var animTick = state.tick + alpha;
    // Twinkling stars
    for (var s = 0; s < STARS.length; s++) {
      var st = STARS[s];
      var tw = 0.25 + 0.35 * Math.sin(animTick * 0.05 + st.phase);
      ctx.fillStyle = "rgba(255, 244, 204, " + tw.toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gently drifting moonlight dust motes
    ctx.fillStyle = "rgba(255, 236, 179, 0.18)";
    ctx.beginPath();
    for (var m = 0; m < MOTES.length; m++) {
      var mt = MOTES[m];
      var mx = (mt.x + Math.sin(animTick * 0.015 + mt.phase) * 18) % width;
      var my = (mt.y + animTick * mt.speed) % (height - 60);
      ctx.moveTo(mx + 1.3, my);
      ctx.arc(mx, my, 1.3, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  function drawPortals(ctx, state) {
    var portals = state.level.portals;
    if (!portals) return;
    for (var i = 0; i < portals.length; i++) {
      var pt = portals[i];
      var cx = pt.x + pt.w * 0.5;
      var cy = pt.y + pt.h * 0.5;
      var pulse = 1 + Math.sin(state.tick * 0.12 + i) * 0.07;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);

      // Outer aura
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.w * 0.65, pt.h * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cat ears on top of portal!
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(-pt.w * 0.4, -pt.h * 0.34);
      ctx.lineTo(-pt.w * 0.44, -pt.h * 0.62);
      ctx.lineTo(-pt.w * 0.12, -pt.h * 0.44);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(pt.w * 0.12, -pt.h * 0.44);
      ctx.lineTo(pt.w * 0.44, -pt.h * 0.62);
      ctx.lineTo(pt.w * 0.4, -pt.h * 0.34);
      ctx.closePath();
      ctx.fill();

      // Main ring
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.w * 0.45, pt.h * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner swirling yarn arc
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.w * 0.24, pt.h * 0.22, state.tick * 0.1, 0, Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPlatforms(ctx, lvl, drawFallenOnly, alpha) {
    for (var i = 0; i < lvl.platforms.length; i++) {
      var p = lvl.platforms[i];
      if (drawFallenOnly && !p.fallen) continue;
      if (!drawFallenOnly && p.fallen) continue;
      if (p.type === "invisible" && !p.revealed) continue;
      if (p.alpha <= 0.02 || p.curY > 460 || p.w <= 0) continue;

      var drawX = lerp(p.prevX, p.curX, alpha);
      var drawY = lerp(p.prevY, p.curY, alpha);
      if (p.type === "fall" && p.triggered && !p.fallen) {
        drawX += (Math.random() - 0.5) * 4;
      }

      if (p.alpha < 1) ctx.globalAlpha = p.alpha;

      if (p.type === "moving") {
        ctx.fillStyle = "#475569";
        ctx.fillRect(drawX, drawY, p.w, p.h);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(drawX, drawY, p.w, 4);
        ctx.fillStyle = "#ff9f43";
        ctx.fillRect(drawX + 6, drawY + p.h * 0.5 - 2, 4, 4);
        ctx.fillRect(drawX + p.w - 10, drawY + p.h * 0.5 - 2, 4, 4);
      } else if (p.type === "jumpSwap") {
        var active = p.swapGroup === lvl.jumpPhase;
        var tileColor = p.swapGroup === 0 ? "#4cc9f0" : "#ff9f43";
        if (active) {
          ctx.fillStyle = p.swapGroup === 0 ? "#1d4e6b" : "#7c4716";
          ctx.fillRect(drawX, drawY, p.w, p.h);
          ctx.fillStyle = tileColor;
          ctx.fillRect(drawX, drawY, p.w, 4);
        } else {
          ctx.save();
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = tileColor;
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(drawX + 1, drawY + 1, p.w - 2, p.h - 2);
          ctx.restore();
        }
      } else if (p.type === "invisible") {
        ctx.fillStyle = "#4b5563";
        ctx.fillRect(drawX, drawY, p.w, p.h);
        ctx.fillStyle = "#9ca3af";
        ctx.fillRect(drawX, drawY, p.w, 3);
      } else {
        ctx.fillStyle = "#6c4832";
        ctx.fillRect(drawX, drawY, p.w, p.h);

        ctx.fillStyle = "#c29368";
        if (drawY === 0) {
          ctx.fillRect(drawX, drawY + p.h - 4, p.w, 4);
        } else {
          ctx.fillRect(drawX, drawY, p.w, 4);
        }

        // Exact arithmetic seam clamping (zero ctx.clip stencil overhead)
        ctx.fillStyle = "#543624";
        var startSeam = Math.floor(drawX / 48) * 48;
        var endX = drawX + p.w;
        for (var px = startSeam; px < endX; px += 48) {
          var sx0 = px < drawX ? drawX : px;
          var sx1 = px + 2 > endX ? endX : px + 2;
          if (sx1 > sx0) {
            ctx.fillRect(sx0, drawY + 5, sx1 - sx0, p.h - 7);
          }
        }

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

      if (p.alpha < 1) ctx.globalAlpha = 1;
    }
  }

  function drawSpikes(ctx, lvl, alpha) {
    for (var i = 0; i < lvl.spikes.length; i++) {
      var s = lvl.spikes[i];
      if (s.hidden && !s.triggered) continue;

      var sxBase = lerp(s.prevX, s.curX, alpha);
      var syBase = lerp(s.prevY, s.curY, alpha);

      if (s.dir === "left" || s.dir === "right") {
        var vCount = Math.max(1, Math.floor(s.h / 12));
        var vStep = s.h / vCount;

        ctx.fillStyle = "#2d6a4f";
        ctx.beginPath();
        for (var v = 0; v < vCount; v++) {
          var sy = syBase + v * vStep;
          if (s.dir === "left") {
            ctx.moveTo(sxBase + s.w, sy);
            ctx.lineTo(sxBase, sy + vStep * 0.5);
            ctx.lineTo(sxBase + s.w, sy + vStep);
          } else {
            ctx.moveTo(sxBase, sy);
            ctx.lineTo(sxBase + s.w, sy + vStep * 0.5);
            ctx.lineTo(sxBase, sy + vStep);
          }
          ctx.closePath();
        }
        ctx.fill();

        ctx.fillStyle = "#d8f3dc";
        ctx.beginPath();
        for (var vh = 0; vh < vCount; vh++) {
          var syh = syBase + vh * vStep;
          if (s.dir === "left") {
            ctx.moveTo(sxBase + s.w, syh + vStep * 0.22);
            ctx.lineTo(sxBase + s.w * 0.1, syh + vStep * 0.5);
            ctx.lineTo(sxBase + s.w, syh + vStep * 0.48);
          } else {
            ctx.moveTo(sxBase, syh + vStep * 0.22);
            ctx.lineTo(sxBase + s.w * 0.9, syh + vStep * 0.5);
            ctx.lineTo(sxBase, syh + vStep * 0.48);
          }
          ctx.closePath();
        }
        ctx.fill();
      } else {
        var count = Math.max(1, Math.floor(s.w / 14));
        var step = s.w / count;

        // Batched cactus bodies
        ctx.fillStyle = "#2d6a4f";
        ctx.beginPath();
        for (var idx = 0; idx < count; idx++) {
          var sx = sxBase + idx * step;
          if (s.dir === "down") {
            ctx.moveTo(sx, syBase);
            ctx.lineTo(sx + step * 0.5, syBase + s.h);
            ctx.lineTo(sx + step, syBase);
          } else {
            ctx.moveTo(sx, syBase + s.h);
            ctx.lineTo(sx + step * 0.5, syBase);
            ctx.lineTo(sx + step, syBase + s.h);
          }
          ctx.closePath();
        }
        ctx.fill();

        // Batched cream needle highlights
        ctx.fillStyle = "#d8f3dc";
        ctx.beginPath();
        for (var idxH = 0; idxH < count; idxH++) {
          var sxH = sxBase + idxH * step;
          if (s.dir === "down") {
            ctx.moveTo(sxH + step * 0.2, syBase);
            ctx.lineTo(sxH + step * 0.5, syBase + s.h * 0.9);
            ctx.lineTo(sxH + step * 0.48, syBase);
          } else {
            ctx.moveTo(sxH + step * 0.2, syBase + s.h);
            ctx.lineTo(sxH + step * 0.5, syBase + s.h * 0.1);
            ctx.lineTo(sxH + step * 0.48, syBase + s.h);
          }
          ctx.closePath();
        }
        ctx.fill();

        // Batched pink cactus blossom dots
        if (count >= 2) {
          var dotY = s.dir === "down" ? syBase + s.h * 0.72 : syBase + s.h * 0.28;
          ctx.fillStyle = "#ff8fab";
          ctx.beginPath();
          for (var idxD = 1; idxD < count; idxD += 3) {
            var dotX = sxBase + idxD * step + step * 0.5;
            ctx.moveTo(dotX + 1.8, dotY);
            ctx.arc(dotX, dotY, 1.8, 0, Math.PI * 2);
          }
          ctx.fill();
        }
      }
    }
  }

  function drawSaws(ctx, lvl, alpha) {
    for (var i = 0; i < lvl.saws.length; i++) {
      var saw = lvl.saws[i];
      if ((saw.ambush && !saw.triggered) || saw.done) continue;

      var sx = lerp(saw.prevX, saw.curX, alpha);
      var sy = lerp(saw.prevY, saw.curY, alpha);
      var sang = lerp(saw.prevAngle, saw.angle, alpha);

      ctx.save();
      ctx.translate(sx, sy);

      // 3 rotating sweeping side-brushes
      ctx.save();
      ctx.rotate(sang);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2.2;
      for (var b = 0; b < 3; b++) {
        var ba = (b * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ba) * saw.r * 0.5, Math.sin(ba) * saw.r * 0.5);
        ctx.lineTo(Math.cos(ba) * (saw.r + 3), Math.sin(ba) * (saw.r + 3));
        ctx.stroke();
      }
      ctx.restore();

      // Brushed metallic rim
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(0, 0, saw.r * 0.88, 0, Math.PI * 2);
      ctx.fill();

      // Dark Roomba chassis
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, 0, saw.r * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Angry red LED sensor eye facing travel direction
      var eyeOffsetX = (saw.dir || 1) * saw.r * 0.28;
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(eyeOffsetX, -2, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Angry brow line
      ctx.strokeStyle = "#fca5a5";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(eyeOffsetX - 3.5, -6);
      ctx.lineTo(eyeOffsetX + 3.5, -4);
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawCrushers(ctx, lvl, alpha) {
    var crushers = lvl.crushers;
    if (!crushers) return;
    for (var i = 0; i < crushers.length; i++) {
      var cr = crushers[i];
      var dx = cr.x + (cr.state === "shaking" ? (Math.random() - 0.5) * 4 : 0);
      var dy = lerp(cr.prevY, cr.curY, alpha);
      var bookH = Math.floor(cr.h / 3);
      var colors = ["#8c2d3c", "#2c4268", "#2f5d50"];

      ctx.save();
      for (var b = 0; b < 3; b++) {
        var by = dy + b * bookH;
        var bh = b === 2 ? cr.h - bookH * 2 : bookH;

        // Book cover
        ctx.fillStyle = colors[b];
        drawRoundedRect(ctx, dx, by, cr.w, bh, 2);
        ctx.fill();

        // Cream page block inset on right side
        ctx.fillStyle = "#f1e8d6";
        ctx.fillRect(dx + 10, by + 3, cr.w - 13, Math.max(4, bh - 6));

        // Spine bands
        ctx.fillStyle = "rgba(255, 209, 102, 0.55)";
        ctx.fillRect(dx + 2, by + 3, 5, 2);
        ctx.fillRect(dx + 2, by + bh - 5, 5, 2);
      }

      // Dangling crimson bookmark ribbon
      ctx.fillStyle = "#e63946";
      ctx.beginPath();
      ctx.moveTo(dx + cr.w * 0.72, dy + cr.h - 2);
      ctx.lineTo(dx + cr.w * 0.72 + 5, dy + cr.h - 2);
      ctx.lineTo(dx + cr.w * 0.72 + 5, dy + cr.h + 7);
      ctx.lineTo(dx + cr.w * 0.72 + 2.5, dy + cr.h + 4);
      ctx.lineTo(dx + cr.w * 0.72, dy + cr.h + 7);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  function drawSprings(ctx, lvl) {
    var springs = lvl.springs;
    if (!springs) return;
    for (var i = 0; i < springs.length; i++) {
      var spr = springs[i];
      var lift = spr.animTimer > 0 ? Math.sin((spr.animTimer / 14) * Math.PI) * 5 : 0;
      var cushionY = spr.deflated ? spr.y + spr.h - 5 : spr.y - lift;

      ctx.save();
      if (!spr.deflated) {
        // Coiled sofa spring underneath
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(spr.x + 6, spr.y + spr.h);
        ctx.lineTo(spr.x + spr.w * 0.5, cushionY + 5);
        ctx.lineTo(spr.x + spr.w - 6, spr.y + spr.h);
        ctx.stroke();
      }

      // Plush crimson-velvet cushion
      ctx.fillStyle = spr.deflated ? "#9e2a3b" : "#c9184a";
      drawRoundedRect(ctx, spr.x, cushionY, spr.w, spr.deflated ? 5 : 7, 3);
      ctx.fill();

      // Gold corner tassels
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(spr.x + 2, cushionY + 1, 3, 3);
      ctx.fillRect(spr.x + spr.w - 5, cushionY + 1, 3, 3);
      ctx.restore();
    }
  }

  function drawFakeCheckpoints(ctx, state) {
    var cps = state.level.fakeCheckpoints;
    if (!cps) return;
    for (var i = 0; i < cps.length; i++) {
      var cp = cps[i];
      var sway = cp.triggered ? 0 : Math.sin(state.tick * 0.08 + i) * 2.5;

      ctx.save();
      // Mini rope-wrapped scratching post
      ctx.fillStyle = "#c29368";
      ctx.fillRect(cp.x + 3, cp.y + 10, 5, cp.h - 10);
      ctx.fillStyle = "#8c5e3c";
      for (var ry = cp.y + 14; ry < cp.y + cp.h - 2; ry += 5) {
        ctx.fillRect(cp.x + 3, ry, 5, 1.5);
      }

      // Curved wand & swaying feather toy
      ctx.strokeStyle = cp.triggered ? "#ef4444" : "#e2e8f0";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cp.x + 5.5, cp.y + 10);
      if (cp.triggered) {
        ctx.lineTo(cp.x + 15, cp.y + 18);
      } else {
        ctx.quadraticCurveTo(cp.x + 14, cp.y + 1, cp.x + 19 + sway, cp.y + 9);
      }
      ctx.stroke();

      // Feather-bell tuft
      ctx.fillStyle = cp.triggered ? "#ef4444" : "#52b788";
      ctx.beginPath();
      var fx = cp.triggered ? cp.x + 16 : cp.x + 19 + sway;
      var fy = cp.triggered ? cp.y + 20 : cp.y + 12;
      ctx.ellipse(fx, fy, 4, 6, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(fx, fy - 4, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSingleDoor(ctx, x, y, w, h, options) {
    var drawY = y + (options && options.hopOffsetY ? options.hopOffsetY : 0);

    ctx.save();
    if (options && options.golden) {
      ctx.fillStyle = "rgba(255, 209, 102, 0.22)";
      drawRoundedRect(ctx, x - 5, drawY + 5, w + 10, h, 7);
      ctx.fill();
    }

    if (options && options.running) {
      var swing = Math.sin(options.legPhase) * 6;
      ctx.strokeStyle = "#d49b63";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 10, drawY + h);
      ctx.lineTo(x + 10 + swing, drawY + h + 9);
      ctx.moveTo(x + w - 10, drawY + h);
      ctx.lineTo(x + w - 10 - swing, drawY + h + 9);
      ctx.stroke();

      ctx.fillStyle = "#4cc9f0";
      ctx.beginPath();
      ctx.arc(x - 4, drawY + 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    var boxColor = options && options.golden ? "#ffd166" : "#d49b63";
    var flapColor = options && options.golden ? "#f59e0b" : "#b57c47";

    // Open top flaps (flap slightly when running)
    var flapLift = options && options.running ? Math.sin(options.legPhase * 1.4) * 3 : 0;
    ctx.fillStyle = flapColor;
    ctx.beginPath();
    ctx.moveTo(x, drawY + 12);
    ctx.lineTo(x - 5, drawY + 2 + flapLift);
    ctx.lineTo(x + w * 0.45, drawY + 6);
    ctx.lineTo(x + w * 0.45, drawY + 12);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + w, drawY + 12);
    ctx.lineTo(x + w + 5, drawY + 2 + flapLift);
    ctx.lineTo(x + w * 0.55, drawY + 6);
    ctx.lineTo(x + w * 0.55, drawY + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = boxColor;
    drawRoundedRect(ctx, x, drawY + 10, w, h - 10, 3);
    ctx.fill();

    // Warm cozy dark entrance
    ctx.fillStyle = "#161b2e";
    drawRoundedRect(ctx, x + 5, drawY + 18, w - 10, h - 18, 3);
    ctx.fill();

    // Subtle warm glow inside box
    ctx.fillStyle = "rgba(255, 209, 102, 0.12)";
    ctx.fillRect(x + 7, drawY + h - 8, w - 14, 6);

    // Packing tape stripe
    ctx.fillStyle = flapColor;
    ctx.fillRect(x + w * 0.5 - 3, drawY + 10, 6, 8);

    if (options && options.golden) {
      ctx.fillStyle = "#ffd166";
      ctx.font = "13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("👑", x + w * 0.5, drawY - 2);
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

    ctx.fillStyle = "rgba(255, 209, 102, 0.24)";
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-11, -5);
    ctx.lineTo(-11, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffd166";
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(1, 0, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#141926";
    ctx.beginPath();
    ctx.arc(5, -1.2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawPlayer(ctx, state, alpha) {
    var player = state.player;
    var lvl = state.level;
    if (player.dead) return;

    var px = lerp(player.prevX, player.x, alpha);
    var py = lerp(player.prevY, player.y, alpha);
    var cx = px + player.w * 0.5;
    var cy = py + player.h * 0.5;
    var faceDir = player.lookRight ? 1 : -1;

    ctx.save();
    ctx.translate(cx, cy);
    if (player.dizzyFreezeTimer > 0) {
      ctx.scale(1.12, 0.9 * lvl.gravityDir);
      ctx.rotate(Math.sin(state.tick * 0.9) * 0.3);
    } else {
      ctx.scale(player.scaleX, player.scaleY * lvl.gravityDir);
      ctx.rotate(player.tilt);
    }
    ctx.scale(faceDir, 1);

    if (state.skin === "eko" && (ekoLoaded || (ekoImg.complete && ekoImg.naturalWidth > 0))) {
      var frame;
      if (!player.grounded) {
        frame = (player.vy * lvl.gravityDir < -1.5) ? EKO_FRAMES[5] : EKO_FRAMES[6];
      } else if (Math.abs(player.vx) > 0.35) {
        frame = EKO_FRAMES[Math.floor(Math.abs(player.runCycle) * 0.65) % 4];
      } else if (player.scaleY < 0.88) {
        frame = EKO_FRAMES[4];
      } else {
        frame = EKO_FRAMES[7];
      }
      var sc = 0.215;
      var dw = frame.w * sc;
      var dh = frame.h * sc;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(ekoImg, frame.x, frame.y, frame.w, frame.h, -dw * 0.5, player.h * 0.5 + 1 - dh, dw, dh);
      ctx.restore();
    } else {
      // Tail
    var tailWag = Math.sin(state.tick * 0.16) * 3;
    ctx.strokeStyle = "#e67e22";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8, 5);
    ctx.quadraticCurveTo(-15, 2 + tailWag, -12, -6 + tailWag * 0.6);
    ctx.stroke();

    // Pattering paws
    var pawSwing = player.grounded ? Math.sin(player.runCycle) * 4 : Math.sin(player.runCycle * 1.4) * 2.5;
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath();
    ctx.ellipse(-4 + pawSwing, 11.5, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(4 - pawSwing, 11.5, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ears (flatten back on fast fall, twitch idly, or cock sideways when dizzy/inverted)
    var fastFall = player.vy * lvl.gravityDir > 5;
    var earOffset = fastFall ? -2 : (player.earTwitchTimer <= 0 ? 1.5 : 0);
    var dizzyEar = lvl.invert ? 3.5 : 0;

    ctx.fillStyle = "#ff9f43";
    ctx.beginPath();
    ctx.moveTo(-8, -7);
    ctx.lineTo(-9 - earOffset - dizzyEar, -14 + Math.abs(earOffset) + dizzyEar * 0.6);
    ctx.lineTo(-2, -10);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(2, -10);
    ctx.lineTo(8 - earOffset * 0.5, -14 + Math.abs(earOffset));
    ctx.lineTo(8, -7);
    ctx.closePath();
    ctx.fill();

    // Pink inner ears
    ctx.fillStyle = "#ffb5c2";
    ctx.beginPath();
    ctx.moveTo(-7, -8);
    ctx.lineTo(-7.5 - earOffset * 0.6, -12 + Math.abs(earOffset));
    ctx.lineTo(-4, -9.5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(4, -9.5);
    ctx.lineTo(7 - earOffset * 0.3, -12 + Math.abs(earOffset));
    ctx.lineTo(6.5, -8);
    ctx.closePath();
    ctx.fill();

    // Rounded orange tabby body
    ctx.fillStyle = "#ff9f43";
    drawRoundedRect(ctx, -10, -10, 20, 20, 8);
    ctx.fill();

    // Cream belly / muzzle patch
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath();
    ctx.ellipse(1, 5, 6.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Forehead tabby stripes
    ctx.fillStyle = "#d97706";
    ctx.fillRect(-1.5, -10, 2, 3.5);
    ctx.fillRect(2, -10, 2, 3);

    var isBlinking = player.blinkTimer <= 0 && player.expression === "normal";

    if (player.expression === "smug") {
      ctx.fillStyle = "#111118";
      ctx.fillRect(-4, -4, 6, 4);
      ctx.fillRect(3, -4, 6, 4);
      ctx.fillRect(-5, -3, 15, 1.5);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-2, -3, 2, 1);
      ctx.fillRect(5, -3, 2, 1);
      ctx.strokeStyle = "#3a2313";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(2, 2.5, 2.8, 0.2, 1.9);
      ctx.stroke();
    } else if (player.expression === "scared") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-2, -3, 3, 0, Math.PI * 2);
      ctx.arc(5, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111118";
      ctx.beginPath();
      ctx.arc(-1.5, -3, 1.3, 0, Math.PI * 2);
      ctx.arc(5.5, -3, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111118";
      ctx.beginPath();
      ctx.ellipse(2, 3.5, 2, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (player.expression === "dizzy") {
      // Rotating cartoon spiral eyes
      var spin = state.tick * 0.35;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-2, -3, 3.2, 0, Math.PI * 2);
      ctx.arc(5, -3, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#111118";
      ctx.lineWidth = 1.2;
      for (var se = 0; se < 2; se++) {
        var ex = se === 0 ? -2 : 5;
        ctx.beginPath();
        ctx.arc(ex, -3, 2.2, spin, spin + Math.PI * 1.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex, -3, 1.0, spin + Math.PI, spin + Math.PI * 2.3);
        ctx.stroke();
      }

      // Wavy confused mouth
      ctx.strokeStyle = "#3a2313";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-1, 3.5);
      ctx.quadraticCurveTo(0.8, 1.8, 2.2, 3.5);
      ctx.quadraticCurveTo(3.6, 5.0, 5.2, 3.2);
      ctx.stroke();
    } else if (isBlinking) {
      ctx.strokeStyle = "#111118";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -3);
      ctx.lineTo(0, -3);
      ctx.moveTo(3, -3);
      ctx.lineTo(7, -3);
      ctx.stroke();
    } else if (lvl.invert) {
      // Goofy cross-eyed pupils while controls remain inverted
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-2, -3, 2.8, 0, Math.PI * 2);
      ctx.arc(5, -3, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111118";
      ctx.beginPath();
      ctx.arc(-0.8, -3, 1.3, 0, Math.PI * 2);
      ctx.arc(3.8, -3, 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ff758f";
      ctx.fillRect(1, 0, 2, 1.5);
      ctx.strokeStyle = "#3a2313";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-0.5, 3);
      ctx.quadraticCurveTo(1.8, 1.6, 4.2, 3);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#111118";
      ctx.beginPath();
      ctx.arc(-2, -3, 2.1, 0, Math.PI * 2);
      ctx.arc(5, -3, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-1.3, -3.7, 0.8, 0, Math.PI * 2);
      ctx.arc(5.7, -3.7, 0.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ff758f";
      ctx.fillRect(1, 0, 2, 1.5);
      ctx.strokeStyle = "#3a2313";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 2.5, 1.6, 0, Math.PI);
      ctx.arc(3.2, 2.5, 1.6, 0, Math.PI);
      ctx.stroke();
    }

    ctx.restore();
    }

    // Crisp tilted orbit ring + 3 bright 4-point cartoon stars when controls are inverted!
    if (lvl.invert) {
      ctx.save();
      var dizzyY = lvl.gravityDir === 1 ? py - 9 : py + player.h + 9;
      ctx.strokeStyle = "rgba(208, 158, 255, 0.48)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, dizzyY, 12, 4, -0.15, 0, Math.PI * 2);
      ctx.stroke();

      var starColors = ["#ffd166", "#d09eff", "#ffffff"];
      for (var d = 0; d < 3; d++) {
        var da = state.tick * 0.14 + (d * Math.PI * 2) / 3;
        var sx = cx + Math.cos(da) * 12;
        var sy = dizzyY + Math.sin(da) * 4;
        var sr = 3.6;
        ctx.fillStyle = starColors[d];
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr);
        ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35);
        ctx.lineTo(sx + sr, sy);
        ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35);
        ctx.lineTo(sx, sy + sr);
        ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35);
        ctx.lineTo(sx - sr, sy);
        ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Zoomies speed lines
    if (lvl.speedMult > 1.1 && Math.abs(player.vx) > 0.5) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 225, 53, 0.55)";
      ctx.lineWidth = 1.6;
      var dir = player.lookRight ? -1 : 1;
      for (var sl = 0; sl < 3; sl++) {
        var ly = cy - 6 + sl * 6;
        ctx.beginPath();
        ctx.moveTo(cx + dir * 13, ly);
        ctx.lineTo(cx + dir * (22 + (state.tick % 4) * 2), ly);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawRollers(ctx, lvl, alpha) {
    var rollers = lvl.rollers;
    if (!rollers) return;
    for (var i = 0; i < rollers.length; i++) {
      var rl = rollers[i];
      if (!rl.triggered) continue;
      ctx.save();
      ctx.translate(lerp(rl.prevX, rl.curX, alpha), lerp(rl.prevY, rl.curY, alpha));
      ctx.rotate(lerp(rl.prevAngle, rl.angle, alpha));

      // Striped green cucumber
      ctx.fillStyle = "#2b9348";
      ctx.beginPath();
      ctx.arc(0, 0, rl.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#1b4332";
      ctx.lineWidth = 2;
      for (var st = 0; st < 4; st++) {
        var a = (st * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rl.r * 0.25, Math.sin(a) * rl.r * 0.25);
        ctx.lineTo(Math.cos(a) * rl.r * 0.9, Math.sin(a) * rl.r * 0.9);
        ctx.stroke();
      }

      ctx.fillStyle = "#80ed99";
      ctx.beginPath();
      ctx.arc(-rl.r * 0.3, -rl.r * 0.3, rl.r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawInvertVignette(ctx, state, width, height) {
    var lvl = state.level;
    if (!lvl.invertAlpha || lvl.invertAlpha <= 0.02) return;

    if (!invertGradCache.grad || invertGradCache.width !== width || invertGradCache.height !== height) {
      var grad = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.25, width * 0.5, height * 0.5, width * 0.65);
      grad.addColorStop(0, "rgba(147, 51, 234, 0)");
      grad.addColorStop(1, "rgba(147, 51, 234, 0.24)");
      invertGradCache.grad = grad;
      invertGradCache.width = width;
      invertGradCache.height = height;
    }

    ctx.globalAlpha = lvl.invertAlpha;
    ctx.fillStyle = invertGradCache.grad;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }

  function drawDarknessOverlay(ctx, state, width, height, alpha) {
    var lvl = state.level;
    if (lvl.darkAlpha <= 0.02) return;

    var player = state.player;
    var cx = lerp(player.prevX, player.x, alpha) + player.w * 0.5;
    var cy = lerp(player.prevY, player.y, alpha) + player.h * 0.5;

    ctx.save();
    var grad = ctx.createRadialGradient(cx, cy, 56, cx, cy, 165);
    grad.addColorStop(0, "rgba(5, 7, 15, 0)");
    grad.addColorStop(0.65, "rgba(5, 7, 15, " + (0.65 * lvl.darkAlpha).toFixed(2) + ")");
    grad.addColorStop(1, "rgba(5, 7, 15, " + (0.95 * lvl.darkAlpha).toFixed(2) + ")");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Faint glowing red eyes on active Robot Vacuums in the dark
    for (var i = 0; i < lvl.saws.length; i++) {
      var saw = lvl.saws[i];
      if ((saw.ambush && !saw.triggered) || saw.done) continue;
      var sx = lerp(saw.prevX, saw.curX, alpha);
      var sy = lerp(saw.prevY, saw.curY, alpha);
      var ex = sx + (saw.dir || 1) * saw.r * 0.28;
      ctx.fillStyle = "rgba(239, 68, 68, " + (0.8 * lvl.darkAlpha).toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(ex, sy - 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle warm shimmer on Golden Fish & Cardboard Box
    if (lvl.key && !lvl.key.collected) {
      ctx.fillStyle = "rgba(255, 209, 102, " + (0.22 * lvl.darkAlpha).toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(lvl.key.x + 10, lvl.key.y + 10, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    var doorX = lerp(lvl.door.prevX, lvl.door.curX, alpha);
    var doorY = lerp(lvl.door.prevY, lvl.door.curY, alpha);
    ctx.fillStyle = "rgba(255, 159, 67, " + (0.16 * lvl.darkAlpha).toFixed(2) + ")";
    ctx.beginPath();
    ctx.arc(doorX + lvl.door.w * 0.5, doorY + lvl.door.h * 0.5, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDeathPrompt(ctx, state, width, height) {
    if (!state.player || !state.player.dead || !state.player.canRestart || state.paused) return;
    var pulse = 0.78 + Math.sin(state.tick * 0.14) * 0.22;
    var msg = state.isTouchDevice
      ? "Tekrar başlamak için ekrana dokun"
      : "Tekrar başlamak için bir tuşa bas";

    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = "rgba(11, 14, 24, 0.84)";
    drawRoundedRect(ctx, width * 0.5 - 165, height - 50, 330, 32, 16);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 159, 67, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = "600 13px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#eef2fb";
    ctx.fillText(msg, width * 0.5, height - 29);
    ctx.restore();
  }

  root.DoorRunner.Renderer = {
    draw: function (ctx, state, alpha) {
      var CFG = root.DoorRunner.CONFIG;
      var lvl = state.level;
      var t = alpha !== undefined ? alpha : 1;
      var sx = state.scaleX || state.dpr || 1;
      var sy = state.scaleY || state.dpr || 1;
      var shake = root.DoorRunner.Particles ? root.DoorRunner.Particles.getShakeOffset() : { x: 0, y: 0 };

      ctx.save();
      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      if (shake.x !== 0 || shake.y !== 0) {
        ctx.fillStyle = "#0e1322";
        ctx.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
        ctx.translate(shake.x, shake.y);
      }

      drawBackground(ctx, state, CFG.WIDTH, CFG.HEIGHT, t);
      drawPortals(ctx, state);

      drawPlatforms(ctx, lvl, true, t);
      drawSpikes(ctx, lvl, t);
      drawSaws(ctx, lvl, t);
      drawPlatforms(ctx, lvl, false, t);

      drawRollers(ctx, lvl, t);
      drawCrushers(ctx, lvl, t);
      drawSprings(ctx, lvl);
      drawFakeCheckpoints(ctx, state);

      for (var i = 0; i < lvl.fakeDoors.length; i++) {
        var fd = lvl.fakeDoors[i];
        if (!fd.triggered) {
          drawSingleDoor(ctx, fd.x, fd.y, fd.w, fd.h, null);
        }
      }

      var doorX = lerp(lvl.door.prevX, lvl.door.curX, t);
      var doorY = lerp(lvl.door.prevY, lvl.door.curY, t);
      var doorHopY = lerp(lvl.door.prevHopOffsetY || 0, lvl.door.hopOffsetY || 0, t);
      drawSingleDoor(ctx, doorX, doorY, lvl.door.w, lvl.door.h, {
        golden: lvl.door.golden,
        running: lvl.door.running,
        legPhase: lvl.door.legPhase,
        hopOffsetY: doorHopY
      });

      drawKey(ctx, state);
      drawPlayer(ctx, state, t);

      if (root.DoorRunner.Particles) {
        root.DoorRunner.Particles.draw(ctx, t);
      }

      drawInvertVignette(ctx, state, CFG.WIDTH, CFG.HEIGHT);
      drawDarknessOverlay(ctx, state, CFG.WIDTH, CFG.HEIGHT, t);

      ctx.restore();

      if (state.player && state.player.dead && state.player.canRestart) {
        ctx.save();
        ctx.setTransform(sx, 0, 0, sy, 0, 0);
        drawDeathPrompt(ctx, state, CFG.WIDTH, CFG.HEIGHT);
        ctx.restore();
      }
    }
  };
})(window);
