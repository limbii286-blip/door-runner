(function (root) {
  "use strict";
  root.DoorRunner = root.DoorRunner || {};

  root.DoorRunner.CONFIG = {
    WIDTH: 800,
    HEIGHT: 400,
    PLAYER_W: 26,
    PLAYER_H: 26,
    SPEED: 4.2,
    GRAVITY: 0.48,
    JUMP_POWER: -9.6,
    MAX_FALL: 13,
    COYOTE_FRAMES: 6,
    JUMP_BUFFER_FRAMES: 6
  };

  root.DoorRunner.DEATH_POPS = [
    "PÜRE!",
    "SMOOTHIE!",
    "EZİLDİ!",
    "SOYULDU!",
    "KAYDI!"
  ];

  var BLUEPRINTS = [
    // Bölüm 1
    {
      title: "İlk Adım",
      invert: false,
      gravityDir: 1,
      spawn: { x: 48, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 230, h: 50, type: "solid" },
        { x: 230, y: 350, w: 120, h: 50, type: "fall", delay: 4, popText: "HOP!" },
        { x: 350, y: 350, w: 160, h: 50, type: "solid" },
        { x: 510, y: 350, w: 90, h: 50, type: "fall", delay: 2, popText: "YİNE Mİ?" },
        { x: 600, y: 350, w: 200, h: 50, type: "solid" }
      ],
      spikes: [
        { x: 232, y: 384, w: 116, h: 16, dir: "up" },
        { x: 512, y: 384, w: 86, h: 16, dir: "up" }
      ],
      saws: [],
      fakeDoors: [],
      gravityTriggers: [],
      invertTriggers: [],
      door: { x: 720, y: 290, w: 36, h: 60 },
      key: { x: 280, y: 268 }
    },
    // Bölüm 2
    {
      title: "Çekingenlik",
      invert: false,
      gravityDir: 1,
      spawn: { x: 48, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 800, h: 50, type: "solid" },
        { x: 350, y: 274, w: 110, h: 18, type: "solid" }
      ],
      spikes: [
        {
          x: 490, y: 326, w: 34, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 430, y: 250, w: 50, h: 100 },
          popText: "SÜRPRİZ!"
        },
        {
          x: 240, y: 326, w: 34, h: 24, dir: "up", hidden: true, onlyAfterDoorRuns: true,
          triggerRect: { x: 280, y: 250, w: 50, h: 100 },
          popText: "DİKKAT!"
        }
      ],
      saws: [],
      fakeDoors: [],
      gravityTriggers: [],
      invertTriggers: [],
      door: {
        x: 670, y: 290, w: 36, h: 60,
        runAway: {
          triggerDist: 120,
          targetX: 110,
          targetY: 290,
          speed: 9.5,
          popText: "KAÇTIM!"
        }
      },
      key: { x: 395, y: 215 }
    },
    // Bölüm 3
    {
      title: "Şaşkınlık",
      invert: true,
      gravityDir: 1,
      spawn: { x: 48, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 170, h: 50, type: "solid" },
        { x: 240, y: 300, w: 120, h: 20, type: "solid" },
        { x: 430, y: 250, w: 120, h: 20, type: "solid" },
        { x: 550, y: 290, w: 70, h: 18, type: "fake", popText: "HAYAL!" },
        { x: 620, y: 330, w: 180, h: 70, type: "solid" }
      ],
      spikes: [
        { x: 170, y: 380, w: 450, h: 20, dir: "up" }
      ],
      saws: [],
      fakeDoors: [],
      gravityTriggers: [],
      invertTriggers: [],
      door: { x: 724, y: 270, w: 36, h: 60 },
      key: { x: 480, y: 192 }
    },
    // Bölüm 4
    {
      title: "Hayalperest",
      invert: false,
      gravityDir: 1,
      spawn: { x: 44, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 150, h: 50, type: "solid" },
        { x: 220, y: 310, w: 90, h: 20, type: "fake", popText: "SAHTE!" },
        { x: 210, y: 350, w: 110, h: 50, type: "solid" },
        { x: 345, y: 280, w: 50, h: 16, type: "solid" },
        { x: 420, y: 220, w: 90, h: 18, type: "solid" },
        {
          x: 390, y: 350, w: 130, h: 50, type: "slide",
          triggerX: 355, targetX: 440, targetY: 350, speed: 6,
          popText: "KAYDI!"
        },
        { x: 630, y: 350, w: 170, h: 50, type: "solid" }
      ],
      spikes: [
        { x: 150, y: 384, w: 480, h: 16, dir: "up" }
      ],
      saws: [],
      fakeDoors: [],
      gravityTriggers: [],
      invertTriggers: [],
      door: { x: 720, y: 290, w: 36, h: 60 },
      key: { x: 455, y: 176 }
    },
    // Bölüm 5
    {
      title: "Mutfak Mesaisi",
      invert: false,
      gravityDir: 1,
      spawn: { x: 44, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 800, h: 50, type: "solid" },
        { x: 210, y: 278, w: 90, h: 18, type: "solid" },
        { x: 470, y: 278, w: 90, h: 18, type: "solid" },
        { x: 340, y: 210, w: 80, h: 16, type: "solid" }
      ],
      spikes: [],
      saws: [
        { x: 160, y: 334, r: 18, x2: 360, y2: 334, speed: 3.2 },
        { x: 410, y: 334, r: 18, x2: 610, y2: 334, speed: 3.6 },
        {
          x: 785, y: 334, r: 18, x2: 610, y2: 334, speed: 5.5,
          ambush: true, triggerX: 590,
          popText: "BIÇAK!"
        }
      ],
      fakeDoors: [],
      gravityTriggers: [],
      invertTriggers: [],
      door: { x: 725, y: 290, w: 36, h: 60 },
      key: { x: 370, y: 166 }
    },
    // Bölüm 6
    {
      title: "İkilem",
      invert: false,
      gravityDir: 1,
      spawn: { x: 45, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 160, h: 50, type: "solid" },
        { x: 230, y: 350, w: 160, h: 50, type: "solid" },
        { x: 420, y: 320, w: 90, h: 18, type: "moving", x2: 560, y2: 320, speed: 2.0 },
        { x: 670, y: 350, w: 130, h: 50, type: "solid" },
        { x: 620, y: 265, w: 70, h: 18, type: "solid" },
        { x: 700, y: 205, w: 100, h: 18, type: "solid" },
        { x: 160, y: 275, w: 60, h: 16, type: "solid" },
        { x: 270, y: 205, w: 80, h: 16, type: "solid" }
      ],
      spikes: [
        { x: 160, y: 384, w: 510, h: 16, dir: "up" }
      ],
      saws: [],
      fakeDoors: [
        { x: 310, y: 290, w: 36, h: 60, popText: "YEDİN!" },
        { x: 735, y: 290, w: 36, h: 60, popText: "BOŞ!" }
      ],
      gravityTriggers: [],
      invertTriggers: [],
      door: { x: 740, y: 145, w: 36, h: 60 },
      key: { x: 300, y: 164 }
    },
    // Bölüm 7
    {
      title: "Hafifleme",
      invert: false,
      gravityDir: 1,
      spawn: { x: 44, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 220, h: 50, type: "solid" },
        { x: 190, y: 0, w: 390, h: 46, type: "solid" },
        { x: 560, y: 350, w: 240, h: 50, type: "solid" }
      ],
      spikes: [
        { x: 350, y: 46, w: 36, h: 24, dir: "down" },
        { x: 220, y: 384, w: 340, h: 16, dir: "up" },
        {
          x: 645, y: 326, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 600, y: 260, w: 45, h: 90 },
          popText: "SÜRPRİZ!"
        }
      ],
      saws: [],
      fakeDoors: [],
      gravityTriggers: [
        { x: 185, y: 50, w: 35, h: 300, gravityDir: -1, popText: "UÇTUK!" },
        { x: 550, y: 46, w: 35, h: 300, gravityDir: 1, popText: "İNİŞ!" }
      ],
      invertTriggers: [],
      door: { x: 730, y: 290, w: 36, h: 60 },
      key: { x: 470, y: 125 }
    },
    // Bölüm 8
    {
      title: "Son Çırpınış",
      invert: false,
      gravityDir: 1,
      spawn: { x: 40, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 140, h: 50, type: "solid" },
        { x: 140, y: 350, w: 95, h: 50, type: "fall", delay: 3, popText: "ÇAT!" },
        { x: 235, y: 350, w: 170, h: 50, type: "solid" },
        { x: 470, y: 310, w: 120, h: 20, type: "solid" },
        { x: 490, y: 238, w: 80, h: 16, type: "solid" },
        { x: 650, y: 350, w: 150, h: 50, type: "solid" }
      ],
      spikes: [
        { x: 140, y: 384, w: 95, h: 16, dir: "up" },
        { x: 405, y: 384, w: 245, h: 16, dir: "up" }
      ],
      saws: [
        { x: 255, y: 334, r: 16, x2: 385, y2: 334, speed: 3.0 }
      ],
      fakeDoors: [],
      gravityTriggers: [],
      invertTriggers: [
        { x: 465, y: 150, w: 30, h: 190, invert: true, popText: "KARIŞTI!" }
      ],
      door: {
        x: 725, y: 290, w: 36, h: 60,
        runAway: {
          triggerDist: 95,
          targetX: 280,
          targetY: 290,
          speed: 10,
          popText: "YAKALA!"
        }
      },
      key: { x: 520, y: 192 }
    },
    // Gizli Bölüm 9 (Gerçek Final)
    {
      title: "Kraliyet Meyvesi",
      secret: true,
      invert: false,
      gravityDir: 1,
      spawn: { x: 44, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 160, h: 50, type: "solid" },
        { x: 150, y: 0, w: 260, h: 44, type: "solid" },
        { x: 400, y: 350, w: 130, h: 50, type: "solid" },
        { x: 530, y: 350, w: 90, h: 50, type: "fall", delay: 3, popText: "ÇAT!" },
        { x: 620, y: 350, w: 180, h: 50, type: "solid" },
        { x: 670, y: 275, w: 110, h: 18, type: "solid" }
      ],
      spikes: [
        { x: 160, y: 384, w: 240, h: 16, dir: "up" },
        { x: 530, y: 384, w: 90, h: 16, dir: "up" }
      ],
      saws: [
        { x: 200, y: 62, r: 16, x2: 360, y2: 62, speed: 3.4 }
      ],
      fakeDoors: [
        { x: 720, y: 290, w: 36, h: 60, popText: "YEDİN!" }
      ],
      gravityTriggers: [
        { x: 145, y: 50, w: 30, h: 300, gravityDir: -1, popText: "UÇTUK!" },
        { x: 395, y: 44, w: 30, h: 306, gravityDir: 1, popText: "İNİŞ!" }
      ],
      invertTriggers: [],
      door: { x: 707, y: 215, w: 36, h: 60, golden: true },
      key: null
    }
  ];

  root.DoorRunner.LEVEL_BLUEPRINTS = BLUEPRINTS;
  root.DoorRunner.MAIN_LEVEL_COUNT = 8;

  root.DoorRunner.createLevelState = function (index) {
    var bp = BLUEPRINTS[index] || BLUEPRINTS[0];
    var clone = JSON.parse(JSON.stringify(bp));

    clone.platforms = (clone.platforms || []).map(function (p) {
      return {
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
        type: p.type || "solid",
        curX: p.x,
        curY: p.y,
        prevX: p.x,
        prevY: p.y,
        dx: 0,
        dy: 0,
        delay: p.delay || 0,
        delayTimer: p.delay || 0,
        triggered: false,
        fallen: false,
        vy: 0,
        intangible: false,
        alpha: 1,
        x2: p.x2 !== undefined ? p.x2 : p.x,
        y2: p.y2 !== undefined ? p.y2 : p.y,
        speed: p.speed || 2,
        dir: 1,
        triggerX: p.triggerX,
        targetX: p.targetX,
        targetY: p.targetY,
        popText: p.popText || null
      };
    });

    clone.spikes = (clone.spikes || []).map(function (s) {
      var hiddenOffset = s.dir === "down" ? -(s.h + 4) : (s.h + 4);
      var startY = s.hidden ? s.y + hiddenOffset : s.y;
      return {
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h,
        dir: s.dir || "up",
        hidden: !!s.hidden,
        onlyAfterDoorRuns: !!s.onlyAfterDoorRuns,
        triggerRect: s.triggerRect || null,
        triggered: false,
        curY: startY,
        targetY: s.y,
        popText: s.popText || null
      };
    });

    clone.saws = (clone.saws || []).map(function (saw) {
      return {
        x: saw.x,
        y: saw.y,
        curX: saw.x,
        curY: saw.y,
        r: saw.r || 16,
        x2: saw.x2 !== undefined ? saw.x2 : saw.x,
        y2: saw.y2 !== undefined ? saw.y2 : saw.y,
        speed: saw.speed || 3,
        dir: 1,
        angle: 0,
        ambush: !!saw.ambush,
        triggered: !saw.ambush,
        triggerX: saw.triggerX,
        popText: saw.popText || null
      };
    });

    clone.fakeDoors = (clone.fakeDoors || []).map(function (fd) {
      return {
        x: fd.x,
        y: fd.y,
        w: fd.w || 36,
        h: fd.h || 60,
        triggered: false,
        popText: fd.popText || "YEDİN!"
      };
    });

    clone.gravityTriggers = (clone.gravityTriggers || []).map(function (gt) {
      return {
        x: gt.x,
        y: gt.y,
        w: gt.w,
        h: gt.h,
        gravityDir: gt.gravityDir,
        triggered: false,
        popText: gt.popText || null
      };
    });

    clone.invertTriggers = (clone.invertTriggers || []).map(function (it) {
      return {
        x: it.x,
        y: it.y,
        w: it.w,
        h: it.h,
        invert: !!it.invert,
        triggered: false,
        popText: it.popText || null
      };
    });

    clone.door = {
      x: clone.door.x,
      y: clone.door.y,
      w: clone.door.w || 36,
      h: clone.door.h || 60,
      curX: clone.door.x,
      curY: clone.door.y,
      golden: !!clone.door.golden,
      runAway: clone.door.runAway || null,
      running: false,
      hasRun: false,
      legPhase: 0
    };

    if (clone.key) {
      clone.key = {
        x: clone.key.x,
        y: clone.key.y,
        w: 20,
        h: 20,
        collected: false
      };
    }

    return clone;
  };
})(window);
