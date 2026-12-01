(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  var particles = [];
  var ghosts = [];
  var waves = [];
  var shakeIntensity = 0;
  var shakeDuration = 0;

  root.DoorRunner.Particles = {
    clear: function () {
      particles = [];
      ghosts = [];
      waves = [];
      shakeIntensity = 0;
      shakeDuration = 0;
    },

    shake: function (intensity, duration) {
      shakeIntensity = Math.max(shakeIntensity, intensity || 5);
      shakeDuration = Math.max(shakeDuration, duration || 12);
    },

    getShakeOffset: function () {
      if (shakeDuration <= 0) return { x: 0, y: 0 };
      return {
        x: (Math.random() * 2 - 1) * shakeIntensity,
        y: (Math.random() * 2 - 1) * shakeIntensity
      };
    },

    emitBurst: function (x, y, color, count, speed, size, gravity) {
      var n = count || 14;
      var spd = speed || 4;
      var sz = size || 5;
      var grav = gravity !== undefined ? gravity : 0.18;

      for (var i = 0; i < n; i++) {
        var angle = Math.random() * Math.PI * 2;
        var mag = (0.35 + Math.random() * 0.85) * spd;
        var life = 24 + Math.floor(Math.random() * 18);
        particles.push({
          kind: "square",
          x: x,
          y: y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 0.8,
          size: sz * (0.6 + Math.random() * 0.7),
          color: color || "#ff9f43",
          gravity: grav,
          life: life,
          maxLife: life
        });
      }
    },

    emitSplashes: function (x, y, count) {
      var n = count || 14;
      for (var i = 0; i < n; i++) {
        var angle = -Math.PI + Math.random() * Math.PI * 1.4;
        var mag = 2.2 + Math.random() * 4.2;
        var life = 22 + Math.floor(Math.random() * 14);
        particles.push({
          kind: "drop",
          x: x,
          y: y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 1.2,
          size: 3 + Math.random() * 2.5,
          color: i % 2 === 0 ? "#4cc9f0" : "#a5f3fc",
          gravity: 0.22,
          life: life,
          maxLife: life
        });
      }
    },

    emitSparkleRing: function (x, y, color, count) {
      var n = count || 12;
      for (var i = 0; i < n; i++) {
        var angle = (i / n) * Math.PI * 2 + Math.random() * 0.2;
        var mag = 1.8 + Math.random() * 2.4;
        var life = 24 + Math.floor(Math.random() * 12);
        particles.push({
          kind: "star",
          x: x,
          y: y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag,
          size: 4 + Math.random() * 2.5,
          color: color || "#ffd166",
          gravity: 0.02,
          life: life,
          maxLife: life
        });
      }
    },

    emitDust: function (x, y, dirY) {
      var dy = dirY || 1;
      for (var i = 0; i < 5; i++) {
        var life = 14 + Math.floor(Math.random() * 8);
        var px = x + (Math.random() * 12 - 6);
        particles.push({
          kind: "square",
          x: px,
          y: y,
          prevX: px,
          prevY: y,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -dy * (0.4 + Math.random() * 1.1),
          size: 3 + Math.random() * 2,
          color: "#9a9ab5",
          gravity: 0.04 * dy,
          life: life,
          maxLife: life
        });
      }
    },

    emitMilkDrops: function (x, y) {
      for (var i = 0; i < 4; i++) {
        var life = 16 + Math.floor(Math.random() * 10);
        var mx = x + (Math.random() * 10 - 5);
        particles.push({
          kind: "drop",
          x: mx,
          y: y,
          prevX: mx,
          prevY: y,
          vx: (Math.random() - 0.5) * 2.6,
          vy: -0.8 - Math.random() * 1.4,
          size: 2.5 + Math.random() * 2,
          color: "#f8fafc",
          gravity: 0.16,
          life: life,
          maxLife: life
        });
      }
    },

    emitWindStreaks: function (x, y, dirX) {
      var life = 14 + Math.floor(Math.random() * 8);
      var wy = y + (Math.random() * 20 - 10);
      particles.push({
        kind: "square",
        x: x,
        y: wy,
        prevX: x,
        prevY: wy,
        vx: (dirX || 1) * (4.5 + Math.random() * 2.5),
        vy: (Math.random() - 0.5) * 0.4,
        size: 3,
        color: "rgba(226, 232, 240, 0.7)",
        gravity: 0,
        life: life,
        maxLife: life
      });
    },

    emitCatGhost: function (x, y) {
      var phase = Math.random() * Math.PI * 2;
      ghosts.push({
        x: x,
        y: y,
        prevY: y,
        phase: phase,
        prevPhase: phase,
        life: 36,
        maxLife: 36
      });
    },

    emitConfusionWave: function (x, y) {
      waves.push({ x: x, y: y, r: 10, maxR: 58, color: "#d09eff", life: 24, maxLife: 24 });
      waves.push({ x: x, y: y, r: 4, maxR: 44, color: "#ffd166", life: 20, maxLife: 20 });
    },

    update: function () {
      if (shakeDuration > 0) {
        shakeDuration--;
        shakeIntensity *= 0.88;
        if (shakeDuration <= 0) shakeIntensity = 0;
      }

      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.life--;
        if (p.life <= 0) {
          particles.splice(i, 1);
        }
      }

      for (var g = ghosts.length - 1; g >= 0; g--) {
        var gh = ghosts[g];
        gh.prevY = gh.y;
        gh.prevPhase = gh.phase;
        gh.y -= 1.25;
        gh.phase += 0.18;
        gh.life--;
        if (gh.life <= 0) {
          ghosts.splice(g, 1);
        }
      }

      for (var w = waves.length - 1; w >= 0; w--) {
        var wv = waves[w];
        wv.r += (wv.maxR - wv.r) * 0.18;
        wv.life--;
        if (wv.life <= 0) {
          waves.splice(w, 1);
        }
      }
    },

    draw: function (ctx, alpha) {
      var t = alpha !== undefined ? alpha : 1;
      for (var w = 0; w < waves.length; w++) {
        var wv = waves[w];
        var wAlpha = Math.max(0, wv.life / wv.maxLife) * 0.72;
        ctx.globalAlpha = wAlpha;
        ctx.strokeStyle = wv.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var pAlpha = Math.max(0, p.life / p.maxLife);
        var px = p.prevX + (p.x - p.prevX) * t;
        var py = p.prevY + (p.y - p.prevY) * t;
        ctx.globalAlpha = pAlpha;
        ctx.fillStyle = p.color;

        if (p.kind === "drop") {
          ctx.beginPath();
          ctx.arc(px, py, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "star") {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(p.life * 0.12);
          var r = p.size * 0.65;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.4, -r * 0.4);
          ctx.lineTo(r, 0);
          ctx.lineTo(r * 0.4, r * 0.4);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.4, r * 0.4);
          ctx.lineTo(-r, 0);
          ctx.lineTo(-r * 0.4, -r * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillRect(px - p.size * 0.5, py - p.size * 0.5, p.size, p.size);
        }
      }
      ctx.globalAlpha = 1;

      for (var g = 0; g < ghosts.length; g++) {
        var gh = ghosts[g];
        var gAlpha = Math.max(0, gh.life / gh.maxLife) * 0.78;
        var gPhase = gh.prevPhase + (gh.phase - gh.prevPhase) * t;
        var gx = gh.x + Math.sin(gPhase) * 4;
        var gy = gh.prevY + (gh.y - gh.prevY) * t;

        ctx.save();
        ctx.globalAlpha = gAlpha;
        ctx.translate(gx, gy);

        // Golden angel halo
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, -15, 7, 2.4, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Translucent white angel-cat silhouette
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(-7, -4);
        ctx.lineTo(-8, -11);
        ctx.lineTo(-2, -7);
        ctx.lineTo(2, -7);
        ctx.lineTo(8, -11);
        ctx.lineTo(7, -4);
        ctx.quadraticCurveTo(9, 4, 5, 9);
        ctx.lineTo(2, 6);
        ctx.lineTo(0, 9);
        ctx.lineTo(-2, 6);
        ctx.lineTo(-5, 9);
        ctx.quadraticCurveTo(-9, 4, -7, -4);
        ctx.closePath();
        ctx.fill();

        // Closed peaceful eyes
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.lineTo(-1, -2);
        ctx.moveTo(1, -2);
        ctx.lineTo(4, -2);
        ctx.stroke();

        ctx.restore();
      }
    }
  };
})(window);
