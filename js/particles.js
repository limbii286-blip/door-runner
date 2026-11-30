(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  var particles = [];
  var floatingTexts = [];
  var shakeIntensity = 0;
  var shakeDuration = 0;

  root.DoorRunner.Particles = {
    clear: function () {
      particles = [];
      floatingTexts = [];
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
        particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 0.8,
          size: sz * (0.6 + Math.random() * 0.7),
          color: color || "#ff4d6d",
          gravity: grav,
          life: 24 + Math.floor(Math.random() * 18),
          maxLife: 42
        });
      }
    },

    emitDust: function (x, y, dirY) {
      var dy = dirY || 1;
      for (var i = 0; i < 5; i++) {
        particles.push({
          x: x + (Math.random() * 12 - 6),
          y: y,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -dy * (0.4 + Math.random() * 1.1),
          size: 3 + Math.random() * 2,
          color: "#9a9ab5",
          gravity: 0.04 * dy,
          life: 14 + Math.floor(Math.random() * 8),
          maxLife: 22
        });
      }
    },

    emitFloatingText: function (x, y, text, color) {
      floatingTexts.push({
        x: x,
        y: y,
        text: text,
        color: color || "#ffffff",
        vy: -0.9,
        life: 44,
        maxLife: 44
      });
    },

    update: function () {
      if (shakeDuration > 0) {
        shakeDuration--;
        shakeIntensity *= 0.88;
        if (shakeDuration <= 0) shakeIntensity = 0;
      }

      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.life--;
        if (p.life <= 0) {
          particles.splice(i, 1);
        }
      }

      for (var j = floatingTexts.length - 1; j >= 0; j--) {
        var ft = floatingTexts[j];
        ft.y += ft.vy;
        ft.life--;
        if (ft.life <= 0) {
          floatingTexts.splice(j, 1);
        }
      }
    },

    draw: function (ctx) {
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        ctx.restore();
      }

      for (var j = 0; j < floatingTexts.length; j++) {
        var ft = floatingTexts[j];
        var textAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.save();
        ctx.globalAlpha = textAlpha;
        ctx.font = "bold 14px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }
  };
})(window);
