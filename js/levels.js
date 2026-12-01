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

  var BLUEPRINTS = [
    // Bölüm 1
    {
      title: "İlk Adım",
      invert: false,
      gravityDir: 1,
      spawn: { x: 48, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 230, h: 50, type: "solid" },
        { x: 230, y: 350, w: 120, h: 50, type: "fall", delay: 4 },
        { x: 350, y: 350, w: 160, h: 50, type: "solid" },
        { x: 510, y: 350, w: 90, h: 50, type: "fall", delay: 2 },
        { x: 600, y: 350, w: 200, h: 50, type: "solid" }
      ],
      spikes: [
        { x: 232, y: 384, w: 116, h: 16, dir: "up" },
        { x: 512, y: 384, w: 86, h: 16, dir: "up" }
      ],
      door: { x: 720, y: 290, w: 36, h: 60 },
      key: { x: 280, y: 268 }
    },
    // Bölüm 2
    {
      title: "Utangaç Kutu",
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
          triggerRect: { x: 430, y: 250, w: 50, h: 100 }
        },
        {
          x: 240, y: 326, w: 34, h: 24, dir: "up", hidden: true, onlyAfterDoorRuns: true,
          triggerRect: { x: 280, y: 250, w: 50, h: 100 }
        }
      ],
      door: {
        x: 670, y: 290, w: 36, h: 60,
        runAway: {
          triggerDist: 120,
          targetX: 110,
          targetY: 290,
          speed: 9.5
        }
      },
      key: { x: 395, y: 215 }
    },
    // Bölüm 3
    {
      title: "Kafa Karışık",
      invert: true,
      gravityDir: 1,
      spawn: { x: 48, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 170, h: 50, type: "solid" },
        { x: 240, y: 300, w: 120, h: 20, type: "solid" },
        { x: 430, y: 250, w: 120, h: 20, type: "solid" },
        { x: 550, y: 290, w: 70, h: 18, type: "fake" },
        { x: 620, y: 330, w: 180, h: 70, type: "solid" }
      ],
      spikes: [
        { x: 170, y: 380, w: 450, h: 20, dir: "up" }
      ],
      door: { x: 724, y: 270, w: 36, h: 60 },
      key: { x: 480, y: 192 }
    },
    // Bölüm 4
    {
      title: "Göz Yanılması",
      invert: false,
      gravityDir: 1,
      spawn: { x: 44, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 150, h: 50, type: "solid" },
        { x: 220, y: 310, w: 90, h: 20, type: "fake" },
        { x: 210, y: 350, w: 110, h: 50, type: "solid" },
        { x: 345, y: 280, w: 50, h: 16, type: "solid" },
        { x: 420, y: 220, w: 90, h: 18, type: "solid" },
        {
          x: 390, y: 350, w: 130, h: 50, type: "slide",
          triggerX: 355, targetX: 440, targetY: 350, speed: 6
        },
        { x: 630, y: 350, w: 170, h: 50, type: "solid" }
      ],
      spikes: [
        { x: 150, y: 384, w: 480, h: 16, dir: "up" }
      ],
      door: { x: 720, y: 290, w: 36, h: 60 },
      key: { x: 455, y: 176 }
    },
    // Bölüm 5
    {
      title: "Temizlik Günü",
      invert: false,
      gravityDir: 1,
      spawn: { x: 44, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 800, h: 50, type: "solid" },
        { x: 210, y: 278, w: 90, h: 18, type: "solid" },
        { x: 470, y: 278, w: 90, h: 18, type: "solid" },
        { x: 340, y: 210, w: 80, h: 16, type: "solid" }
      ],
      saws: [
        { x: 160, y: 334, r: 18, x2: 360, y2: 334, speed: 3.2 },
        { x: 410, y: 334, r: 18, x2: 610, y2: 334, speed: 3.6 },
        {
          x: 830, y: 334, r: 18, x2: 610, y2: 334, speed: 5.5,
          ambush: true, triggerX: 590
        }
      ],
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
      fakeDoors: [
        { x: 310, y: 290, w: 36, h: 60 },
        { x: 735, y: 290, w: 36, h: 60 }
      ],
      door: { x: 740, y: 145, w: 36, h: 60 },
      key: { x: 300, y: 164 }
    },
    // Bölüm 7
    {
      title: "Tüy Gibi",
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
          triggerRect: { x: 600, y: 260, w: 45, h: 90 }
        }
      ],
      gravityTriggers: [
        { x: 185, y: 50, w: 35, h: 300, gravityDir: -1 },
        { x: 550, y: 46, w: 35, h: 300, gravityDir: 1 }
      ],
      door: { x: 730, y: 290, w: 36, h: 60 },
      key: { x: 470, y: 125 }
    },
    // Bölüm 8
    {
      title: "Zıp Zıp",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 180, h: 50, type: "solid" },
        { x: 220, y: 210, w: 160, h: 18, type: "solid" },
        { x: 450, y: 210, w: 130, h: 18, type: "solid" },
        { x: 390, y: 350, w: 190, h: 50, type: "solid" },
        { x: 630, y: 210, w: 170, h: 18, type: "solid" }
      ],
      springs: [
        { x: 128, y: 336, w: 34, h: 14, power: -14.2 },
        { x: 340, y: 196, w: 34, h: 14, power: -4.8, trollWeak: true },
        { x: 528, y: 336, w: 34, h: 14, power: -13.8 }
      ],
      spikes: [
        { x: 112, y: 0, w: 66, h: 22, dir: "down" },
        { x: 180, y: 384, w: 210, h: 16, dir: "up" },
        { x: 580, y: 384, w: 220, h: 16, dir: "up" }
      ],
      door: { x: 722, y: 150, w: 36, h: 60 },
      key: { x: 502, y: 134 }
    },
    // Bölüm 9
    {
      title: "Güvenli Bölge",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 220, h: 50, type: "solid" },
        { x: 290, y: 350, w: 210, h: 50, type: "solid" },
        { x: 370, y: 274, w: 65, h: 16, type: "solid" },
        { x: 490, y: 170, w: 26, h: 115, type: "solid" },
        { x: 550, y: 350, w: 50, h: 50, type: "solid" },
        { x: 600, y: 350, w: 80, h: 50, type: "fall", delay: 3 },
        { x: 680, y: 350, w: 120, h: 50, type: "solid" }
      ],
      fakeCheckpoints: [
        { x: 325, y: 306, w: 24, h: 44, effect: "explode" },
        { x: 632, y: 306, w: 24, h: 44, effect: "dropFloor" }
      ],
      spikes: [
        {
          x: 466, y: 212, w: 24, h: 36, dir: "left", hidden: true,
          triggerRect: { x: 395, y: 185, w: 68, h: 85 }
        },
        { x: 220, y: 384, w: 70, h: 16, dir: "up" },
        { x: 500, y: 384, w: 50, h: 16, dir: "up" },
        { x: 600, y: 384, w: 80, h: 16, dir: "up" }
      ],
      door: { x: 730, y: 290, w: 36, h: 60 },
      key: { x: 392, y: 224 }
    },
    // Bölüm 10
    {
      title: "Ağır Mesai",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 800, h: 50, type: "solid" },
        { x: 282, y: 276, w: 66, h: 16, type: "solid" },
        { x: 472, y: 276, w: 94, h: 16, type: "solid" }
      ],
      crushers: [
        { x: 185, y: 0, w: 72, h: 64, maxY: 286, delay: 11, hidden: true, triggerRect: { x: 162, y: 210, w: 115, h: 140 } },
        { x: 372, y: 0, w: 78, h: 64, maxY: 286, delay: 7, hidden: true, triggerRect: { x: 350, y: 210, w: 118, h: 140 } },
        { x: 605, y: 0, w: 76, h: 64, maxY: 286, delay: 6, hidden: true, triggerRect: { x: 585, y: 210, w: 110, h: 140 } }
      ],
      door: { x: 730, y: 290, w: 36, h: 60 },
      key: { x: 510, y: 222 }
    },
    // Bölüm 11
    {
      title: "Kısa Yol",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 220, h: 50, type: "solid" },
        { x: 310, y: 310, w: 140, h: 18, type: "solid" },
        { x: 40, y: 165, w: 210, h: 18, type: "solid" },
        { x: 320, y: 165, w: 150, h: 18, type: "solid" },
        { x: 540, y: 165, w: 260, h: 18, type: "solid" }
      ],
      portals: [
        { x: 168, y: 298, w: 28, h: 48, targetX: 60, targetY: 120, color: "#4cc9f0" },
        { x: 422, y: 121, w: 26, h: 44, targetX: 48, targetY: 314, color: "#4cc9f0" },
        { x: 412, y: 258, w: 28, h: 48, targetX: 560, targetY: 120, color: "#4cc9f0" }
      ],
      spikes: [
        {
          x: 356, y: 141, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 322, y: 90, w: 36, h: 75 }
        },
        { x: 220, y: 384, w: 580, h: 16, dir: "up" }
      ],
      door: { x: 726, y: 105, w: 36, h: 60 },
      key: { x: 354, y: 264 }
    },
    // Bölüm 12
    {
      title: "Çifte Sürpriz",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 200, h: 50, type: "solid" },
        { x: 230, y: 320, w: 90, h: 18, type: "moving", x2: 390, y2: 320, speed: 2.1 },
        { x: 510, y: 350, w: 290, h: 50, type: "solid" }
      ],
      crushers: [
        { x: 595, y: 0, w: 72, h: 62, maxY: 288, delay: 8, hidden: true, triggerRect: { x: 575, y: 210, w: 110, h: 140 } }
      ],
      spikes: [
        { x: 200, y: 384, w: 310, h: 16, dir: "up" }
      ],
      door: {
        x: 725, y: 290, w: 36, h: 60,
        runAway: {
          waypoints: [
            { triggerDist: 100, targetX: 530, targetY: 290, speed: 9.5 },
            { triggerDist: 75, targetX: 85, targetY: 290, speed: 10.5 }
          ]
        }
      },
      key: { x: 345, y: 228 }
    },
    // Bölüm 13
    {
      title: "Ters Köşe",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 190, h: 50, type: "solid" },
        { x: 160, y: 0, w: 440, h: 44, type: "solid" },
        { x: 560, y: 350, w: 240, h: 50, type: "solid" }
      ],
      gravityTriggers: [
        { x: 160, y: 50, w: 34, h: 300, gravityDir: -1 },
        { x: 562, y: 44, w: 34, h: 306, gravityDir: 1 }
      ],
      invertTriggers: [
        { x: 310, y: 44, w: 30, h: 140, invert: true }
      ],
      spikes: [
        { x: 410, y: 44, w: 34, h: 24, dir: "down" },
        { x: 190, y: 384, w: 370, h: 16, dir: "up" },
        {
          x: 650, y: 326, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 605, y: 260, w: 42, h: 90 }
        }
      ],
      door: { x: 730, y: 290, w: 36, h: 60 },
      key: { x: 490, y: 118 }
    },
    // Bölüm 14
    {
      title: "Kapan",
      invert: false,
      gravityDir: 1,
      spawn: { x: 40, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 150, h: 50, type: "solid" },
        { x: 150, y: 350, w: 100, h: 50, type: "fall", delay: 3 },
        { x: 250, y: 350, w: 160, h: 50, type: "solid" },
        { x: 330, y: 200, w: 150, h: 18, type: "solid" },
        { x: 550, y: 200, w: 105, h: 18, type: "solid" },
        { x: 580, y: 350, w: 220, h: 50, type: "solid" }
      ],
      springs: [
        { x: 268, y: 336, w: 34, h: 14, power: -14.0 }
      ],
      fakeDoors: [
        { x: 350, y: 290, w: 36, h: 60 }
      ],
      fakeCheckpoints: [
        { x: 616, y: 156, w: 24, h: 44, effect: "explode" }
      ],
      saws: [
        {
          x: 830, y: 334, r: 18, x2: 600, y2: 334, speed: 5.8,
          ambush: true, triggerX: 600
        }
      ],
      spikes: [
        { x: 150, y: 384, w: 100, h: 16, dir: "up" },
        { x: 410, y: 384, w: 170, h: 16, dir: "up" }
      ],
      door: { x: 730, y: 290, w: 36, h: 60 },
      key: { x: 575, y: 148 }
    },
    // Bölüm 15
    {
      title: "Büyük Kaçış",
      invert: false,
      gravityDir: 1,
      spawn: { x: 40, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 130, h: 50, type: "solid" },
        { x: 130, y: 350, w: 90, h: 50, type: "fall", delay: 3 },
        { x: 220, y: 350, w: 165, h: 50, type: "solid" },
        { x: 445, y: 305, w: 115, h: 20, type: "solid" },
        { x: 465, y: 232, w: 75, h: 16, type: "solid" },
        { x: 625, y: 350, w: 175, h: 50, type: "solid" }
      ],
      saws: [
        { x: 240, y: 334, r: 16, x2: 368, y2: 334, speed: 3.0 }
      ],
      invertTriggers: [
        { x: 448, y: 150, w: 30, h: 175, invert: true }
      ],
      crushers: [
        { x: 655, y: 0, w: 68, h: 56, maxY: 294, delay: 8, hidden: true, triggerRect: { x: 635, y: 210, w: 105, h: 140 } }
      ],
      spikes: [
        { x: 130, y: 384, w: 90, h: 16, dir: "up" },
        { x: 385, y: 384, w: 240, h: 16, dir: "up" }
      ],
      door: {
        x: 730, y: 290, w: 36, h: 60,
        runAway: {
          triggerDist: 95,
          targetX: 270,
          targetY: 290,
          speed: 10
        }
      },
      key: { x: 492, y: 184 }
    },
    // Bölüm 16
    {
      title: "Asansör Bozuk",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 140, h: 50, type: "solid" },
        { x: 185, y: 330, w: 85, h: 18, type: "moving", x2: 185, y2: 180, speed: 2.0 },
        { x: 305, y: 190, w: 120, h: 18, type: "solid" },
        { x: 425, y: 190, w: 75, h: 18, type: "fake" },
        { x: 500, y: 230, w: 130, h: 18, type: "solid" },
        { x: 675, y: 230, w: 125, h: 18, type: "solid" }
      ],
      spikes: [
        {
          x: 365, y: 166, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 325, y: 115, w: 38, h: 75 }
        },
        { x: 140, y: 384, w: 660, h: 16, dir: "up" }
      ],
      crushers: [
        { x: 530, y: 0, w: 68, h: 58, maxY: 172, delay: 9, hidden: true, triggerRect: { x: 505, y: 130, w: 115, h: 100 } }
      ],
      door: { x: 730, y: 170, w: 36, h: 60 },
      key: { x: 355, y: 122 }
    },
    // Bölüm 17
    {
      title: "Pusu Hattı",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 490, h: 50, type: "solid" },
        {
          x: 490, y: 350, w: 110, h: 50, type: "slide",
          triggerX: 465, targetX: 540, targetY: 350, speed: 6.2
        },
        { x: 690, y: 350, w: 110, h: 50, type: "solid" },
        { x: 255, y: 274, w: 80, h: 16, type: "solid" }
      ],
      spikes: [
        {
          x: 200, y: 326, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 155, y: 270, w: 42, h: 80 }
        },
        {
          x: 355, y: 326, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 310, y: 270, w: 42, h: 80 }
        },
        { x: 490, y: 384, w: 200, h: 16, dir: "up" }
      ],
      saws: [
        {
          x: 830, y: 334, r: 18, x2: 520, y2: 334, speed: 5.8,
          ambush: true, triggerX: 515
        }
      ],
      door: { x: 732, y: 290, w: 36, h: 60 },
      key: { x: 285, y: 224 }
    },
    // Bölüm 18
    {
      title: "Döngü",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 180, h: 50, type: "solid" },
        { x: 30, y: 145, w: 170, h: 18, type: "solid" },
        { x: 265, y: 145, w: 150, h: 18, type: "solid" },
        { x: 435, y: 310, w: 140, h: 18, type: "solid" },
        { x: 590, y: 145, w: 210, h: 18, type: "solid" }
      ],
      portals: [
        { x: 125, y: 298, w: 28, h: 48, targetX: 50, targetY: 100, color: "#4cc9f0" },
        { x: 370, y: 93, w: 28, h: 48, targetX: 44, targetY: 314, color: "#4cc9f0" },
        { x: 535, y: 258, w: 28, h: 48, targetX: 605, targetY: 100, color: "#4cc9f0" }
      ],
      spikes: [
        {
          x: 665, y: 121, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 625, y: 70, w: 38, h: 75 }
        },
        { x: 180, y: 384, w: 620, h: 16, dir: "up" }
      ],
      door: { x: 735, y: 85, w: 36, h: 60 },
      key: { x: 485, y: 260 }
    },
    // Bölüm 19
    {
      title: "Tavan Arası",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 150, h: 50, type: "solid" },
        { x: 120, y: 0, w: 480, h: 44, type: "solid" },
        { x: 565, y: 350, w: 65, h: 50, type: "solid" },
        { x: 630, y: 350, w: 75, h: 50, type: "fall", delay: 3 },
        { x: 705, y: 350, w: 95, h: 50, type: "solid" }
      ],
      gravityTriggers: [
        { x: 125, y: 50, w: 30, h: 300, gravityDir: -1 },
        { x: 570, y: 44, w: 30, h: 306, gravityDir: 1 }
      ],
      saws: [
        { x: 300, y: 62, r: 16, x2: 430, y2: 62, speed: 3.3 }
      ],
      spikes: [
        { x: 235, y: 44, w: 34, h: 24, dir: "down" },
        { x: 470, y: 44, w: 34, h: 24, dir: "down" },
        { x: 150, y: 384, w: 415, h: 16, dir: "up" },
        { x: 630, y: 384, w: 75, h: 16, dir: "up" }
      ],
      door: { x: 740, y: 290, w: 36, h: 60 },
      key: { x: 365, y: 128 }
    },
    // Bölüm 20
    {
      title: "Zıplama Sınavı",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 140, h: 50, type: "solid" },
        { x: 190, y: 200, w: 110, h: 18, type: "solid" },
        { x: 370, y: 200, w: 120, h: 18, type: "solid" },
        { x: 320, y: 350, w: 160, h: 50, type: "solid" },
        { x: 540, y: 200, w: 100, h: 18, type: "solid" },
        { x: 695, y: 200, w: 105, h: 18, type: "solid" }
      ],
      springs: [
        { x: 92, y: 336, w: 34, h: 14, power: -14.2 },
        { x: 260, y: 186, w: 34, h: 14, power: -4.5, trollWeak: true },
        { x: 432, y: 336, w: 34, h: 14, power: -14.2 }
      ],
      spikes: [
        { x: 80, y: 0, w: 55, h: 22, dir: "down" },
        {
          x: 590, y: 176, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 552, y: 125, w: 36, h: 75 }
        },
        { x: 140, y: 384, w: 180, h: 16, dir: "up" },
        { x: 480, y: 384, w: 320, h: 16, dir: "up" }
      ],
      door: { x: 735, y: 140, w: 36, h: 60 },
      key: { x: 420, y: 136 }
    },
    // Bölüm 21
    {
      title: "Üçlü Şaka",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 240, h: 50, type: "solid" },
        { x: 300, y: 350, w: 220, h: 50, type: "solid" },
        { x: 370, y: 274, w: 65, h: 16, type: "solid" },
        { x: 580, y: 350, w: 220, h: 50, type: "solid" }
      ],
      fakeDoors: [
        { x: 175, y: 290, w: 36, h: 60 },
        { x: 440, y: 290, w: 36, h: 60 }
      ],
      fakeCheckpoints: [
        { x: 325, y: 306, w: 24, h: 44, effect: "explode" }
      ],
      spikes: [
        { x: 240, y: 384, w: 60, h: 16, dir: "up" },
        { x: 520, y: 384, w: 60, h: 16, dir: "up" }
      ],
      door: {
        x: 725, y: 290, w: 36, h: 60,
        runAway: {
          triggerDist: 95,
          targetX: 75,
          targetY: 290,
          speed: 10.5
        }
      },
      key: { x: 392, y: 224 }
    },
    // Bölüm 22
    {
      title: "Kitap Yağmuru",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 800, h: 50, type: "solid" },
        { x: 240, y: 274, w: 58, h: 16, type: "solid" },
        { x: 505, y: 274, w: 64, h: 16, type: "solid" }
      ],
      crushers: [
        { x: 145, y: 0, w: 68, h: 64, maxY: 286, delay: 9, hidden: true, triggerRect: { x: 125, y: 210, w: 105, h: 140 } },
        { x: 325, y: 0, w: 68, h: 64, maxY: 286, delay: 8, hidden: true, triggerRect: { x: 305, y: 210, w: 105, h: 140 } },
        { x: 425, y: 0, w: 68, h: 64, maxY: 286, delay: 7, hidden: true, triggerRect: { x: 405, y: 210, w: 105, h: 140 } },
        { x: 610, y: 0, w: 72, h: 64, maxY: 286, delay: 6, hidden: true, triggerRect: { x: 590, y: 210, w: 110, h: 140 } }
      ],
      invertTriggers: [
        { x: 398, y: 220, w: 24, h: 130, invert: true }
      ],
      door: { x: 732, y: 290, w: 36, h: 60 },
      key: { x: 527, y: 222 }
    },
    // Bölüm 23
    {
      title: "Süpürge Ordusu",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 800, h: 50, type: "solid" },
        { x: 165, y: 274, w: 80, h: 18, type: "solid" },
        { x: 295, y: 245, w: 85, h: 18, type: "moving", x2: 455, y2: 245, speed: 2.1 },
        { x: 575, y: 274, w: 80, h: 18, type: "solid" }
      ],
      saws: [
        { x: 120, y: 334, r: 17, x2: 280, y2: 334, speed: 3.1 },
        { x: 320, y: 334, r: 17, x2: 490, y2: 334, speed: 3.4 },
        { x: 520, y: 334, r: 17, x2: 670, y2: 334, speed: 3.6 },
        {
          x: 830, y: 334, r: 18, x2: 640, y2: 334, speed: 5.8,
          ambush: true, triggerX: 625
        }
      ],
      door: { x: 732, y: 290, w: 36, h: 60 },
      key: { x: 395, y: 178 }
    },
    // Bölüm 24
    {
      title: "Labirent",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 150, h: 50, type: "solid" },
        { x: 150, y: 350, w: 85, h: 50, type: "fall", delay: 3 },
        { x: 235, y: 350, w: 140, h: 50, type: "solid" },
        { x: 35, y: 160, w: 165, h: 18, type: "solid" },
        { x: 265, y: 160, w: 150, h: 18, type: "solid" },
        { x: 445, y: 75, w: 24, h: 105, type: "solid" },
        { x: 460, y: 350, w: 130, h: 50, type: "solid" },
        { x: 625, y: 210, w: 175, h: 18, type: "solid" }
      ],
      portals: [
        { x: 325, y: 298, w: 28, h: 48, targetX: 55, targetY: 115, color: "#4cc9f0" }
      ],
      springs: [
        { x: 535, y: 336, w: 34, h: 14, power: -13.8 }
      ],
      spikes: [
        {
          x: 421, y: 115, w: 24, h: 36, dir: "left", hidden: true,
          triggerRect: { x: 355, y: 95, w: 62, h: 75 }
        },
        { x: 150, y: 384, w: 85, h: 16, dir: "up" },
        { x: 375, y: 384, w: 85, h: 16, dir: "up" },
        { x: 590, y: 384, w: 210, h: 16, dir: "up" }
      ],
      door: { x: 730, y: 150, w: 36, h: 60 },
      key: { x: 330, y: 112 }
    },
    // Bölüm 25
    {
      title: "Son Sınav",
      invert: false,
      gravityDir: 1,
      spawn: { x: 40, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 125, h: 50, type: "solid" },
        { x: 125, y: 350, w: 80, h: 50, type: "fall", delay: 3 },
        { x: 205, y: 350, w: 160, h: 50, type: "solid" },
        { x: 405, y: 315, w: 80, h: 18, type: "moving", x2: 505, y2: 315, speed: 1.9 },
        { x: 615, y: 350, w: 185, h: 50, type: "solid" }
      ],
      saws: [
        { x: 225, y: 334, r: 16, x2: 348, y2: 334, speed: 3.1 }
      ],
      invertTriggers: [
        { x: 445, y: 180, w: 26, h: 150, invert: true }
      ],
      crushers: [
        { x: 650, y: 0, w: 68, h: 56, maxY: 294, delay: 8, hidden: true, triggerRect: { x: 632, y: 210, w: 105, h: 140 } }
      ],
      spikes: [
        { x: 125, y: 384, w: 80, h: 16, dir: "up" },
        { x: 365, y: 384, w: 250, h: 16, dir: "up" }
      ],
      door: {
        x: 732, y: 290, w: 36, h: 60,
        runAway: {
          waypoints: [
            { triggerDist: 95, targetX: 255, targetY: 290, speed: 10 },
            { triggerDist: 70, targetX: 60, targetY: 290, speed: 10.5 }
          ]
        }
      },
      key: { x: 475, y: 232 }
    },
    // Bölüm 26
    {
      title: "Gece Yarısı",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 230, h: 50, type: "solid" },
        { x: 230, y: 350, w: 100, h: 50, type: "fall", delay: 3 },
        { x: 330, y: 350, w: 470, h: 50, type: "solid" },
        { x: 395, y: 274, w: 80, h: 16, type: "solid" }
      ],
      darkTriggers: [
        { x: 115, y: 200, w: 30, h: 150, darkness: true }
      ],
      saws: [
        { x: 370, y: 334, r: 17, x2: 520, y2: 334, speed: 3.1 }
      ],
      spikes: [
        { x: 230, y: 384, w: 100, h: 16, dir: "up" },
        {
          x: 620, y: 326, w: 32, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 575, y: 265, w: 42, h: 85 }
        }
      ],
      door: { x: 730, y: 290, w: 36, h: 60 },
      key: { x: 425, y: 224 }
    },
    // Bölüm 27
    {
      title: "Süt Döküldü",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 210, h: 50, type: "ice" },
        { x: 275, y: 350, w: 190, h: 50, type: "ice" },
        { x: 320, y: 260, w: 70, h: 16, type: "solid" },
        { x: 535, y: 350, w: 265, h: 50, type: "ice" },
        { x: 615, y: 274, w: 65, h: 16, type: "solid" },
        { x: 700, y: 210, w: 100, h: 18, type: "solid" }
      ],
      spikes: [
        {
          x: 390, y: 326, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 345, y: 275, w: 40, h: 75 }
        },
        { x: 210, y: 384, w: 65, h: 16, dir: "up" },
        { x: 465, y: 384, w: 70, h: 16, dir: "up" }
      ],
      fakeDoors: [
        { x: 620, y: 290, w: 36, h: 60 }
      ],
      door: { x: 735, y: 150, w: 36, h: 60 },
      key: { x: 345, y: 210 }
    },
    // Bölüm 28
    {
      title: "Salatalık Paniği",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 800, h: 50, type: "solid" },
        { x: 220, y: 274, w: 85, h: 16, type: "solid" },
        { x: 450, y: 274, w: 85, h: 16, type: "solid" },
        { x: 335, y: 206, w: 75, h: 16, type: "solid" }
      ],
      rollers: [
        { x: 830, y: 336, r: 14, vx: -5.2, triggerX: 110, bounce: false },
        { x: 830, y: 336, r: 14, vx: -6.0, triggerX: 330, bounce: true },
        { x: 560, y: -24, r: 14, vx: -3.2, triggerX: 460, bounce: true }
      ],
      door: { x: 730, y: 290, w: 36, h: 60 },
      key: { x: 362, y: 160 }
    },
    // Bölüm 29
    {
      title: "Görünmez Engel",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 150, h: 50, type: "solid" },
        { x: 188, y: 250, w: 34, h: 24, type: "invisible" },
        { x: 235, y: 350, w: 105, h: 50, type: "solid" },
        { x: 390, y: 320, w: 58, h: 16, type: "invisible", oneWayTop: true },
        { x: 470, y: 285, w: 58, h: 16, type: "invisible", oneWayTop: true },
        { x: 545, y: 320, w: 52, h: 16, type: "invisible", oneWayTop: true },
        { x: 600, y: 350, w: 200, h: 50, type: "solid" }
      ],
      spikes: [
        { x: 150, y: 384, w: 85, h: 16, dir: "up" },
        { x: 340, y: 384, w: 260, h: 16, dir: "up" }
      ],
      door: { x: 730, y: 290, w: 36, h: 60 },
      key: { x: 488, y: 232 }
    },
    // Bölüm 30
    {
      title: "Saat 03:00",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 240, h: 50, type: "solid" },
        {
          x: 240, y: 350, w: 120, h: 50, type: "shrink",
          shrinkSide: "right", minW: 40, shrinkSpeed: 5.5, triggerX: 205
        },
        { x: 360, y: 350, w: 180, h: 50, type: "solid" },
        { x: 410, y: 265, w: 70, h: 16, type: "solid" },
        { x: 635, y: 350, w: 165, h: 50, type: "solid" }
      ],
      speedTriggers: [
        { x: 100, y: 200, w: 30, h: 150, speedMult: 1.55 }
      ],
      spikes: [
        {
          x: 450, y: 326, w: 30, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 405, y: 275, w: 40, h: 75 }
        },
        { x: 240, y: 384, w: 120, h: 16, dir: "up" },
        { x: 540, y: 384, w: 95, h: 16, dir: "up" }
      ],
      door: {
        x: 730, y: 290, w: 36, h: 60,
        runAway: {
          triggerDist: 95,
          targetX: 405,
          targetY: 290,
          speed: 10.5
        }
      },
      key: { x: 435, y: 215 }
    },
    // Bölüm 31
    {
      title: "Rüzgar Tüneli",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 190, h: 50, type: "solid" },
        { x: 280, y: 350, w: 160, h: 50, type: "solid" },
        { x: 320, y: 265, w: 65, h: 16, type: "solid" },
        { x: 530, y: 350, w: 270, h: 50, type: "solid" }
      ],
      windZones: [
        { x: 180, y: 120, w: 170, h: 230, fx: -1.65, fy: 0 },
        { x: 430, y: 120, w: 170, h: 230, fx: 1.75, fy: 0 }
      ],
      spikes: [
        {
          x: 640, y: 326, w: 32, h: 24, dir: "up", hidden: true,
          triggerRect: { x: 590, y: 265, w: 44, h: 85 }
        },
        { x: 190, y: 384, w: 90, h: 16, dir: "up" },
        { x: 440, y: 384, w: 90, h: 16, dir: "up" }
      ],
      door: { x: 732, y: 290, w: 36, h: 60 },
      key: { x: 342, y: 214 }
    },
    // Bölüm 32
    {
      title: "Sıra Sende",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 130, h: 50, type: "solid" },
        { x: 185, y: 310, w: 95, h: 18, type: "jumpSwap", swapGroup: 0 },
        { x: 330, y: 265, w: 95, h: 18, type: "jumpSwap", swapGroup: 1 },
        { x: 475, y: 220, w: 95, h: 18, type: "jumpSwap", swapGroup: 0 },
        { x: 615, y: 265, w: 80, h: 18, type: "jumpSwap", swapGroup: 1 },
        { x: 705, y: 310, w: 95, h: 90, type: "solid" }
      ],
      spikes: [
        { x: 130, y: 384, w: 575, h: 16, dir: "up" }
      ],
      door: { x: 742, y: 250, w: 36, h: 60 },
      key: { x: 512, y: 168 }
    },
    // Bölüm 33
    {
      title: "Genişleyen Boşluk",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 210, h: 50, type: "solid" },
        {
          x: 210, y: 350, w: 100, h: 50, type: "shrink",
          shrinkSide: "left", minW: 20, shrinkSpeed: 5.5, triggerX: 175
        },
        { x: 310, y: 350, w: 170, h: 50, type: "solid" },
        { x: 360, y: 265, w: 65, h: 16, type: "solid" },
        {
          x: 480, y: 350, w: 100, h: 50, type: "shrink",
          shrinkSide: "right", minW: 20, shrinkSpeed: 5.5, triggerX: 445
        },
        { x: 580, y: 350, w: 220, h: 50, type: "solid" }
      ],
      crushers: [
        { x: 360, y: 0, w: 70, h: 64, maxY: 286, delay: 8, hidden: true, triggerRect: { x: 340, y: 210, w: 105, h: 140 } },
        { x: 645, y: 0, w: 70, h: 64, maxY: 286, delay: 7, hidden: true, triggerRect: { x: 625, y: 210, w: 105, h: 140 } }
      ],
      spikes: [
        { x: 210, y: 384, w: 100, h: 16, dir: "up" },
        { x: 480, y: 384, w: 100, h: 16, dir: "up" }
      ],
      door: { x: 735, y: 290, w: 36, h: 60 },
      key: { x: 382, y: 210 }
    },
    // Bölüm 34
    {
      title: "Kör Uçuş",
      invert: false,
      gravityDir: 1,
      spawn: { x: 42, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 160, h: 50, type: "solid" },
        { x: 130, y: 0, w: 440, h: 44, type: "solid" },
        { x: 540, y: 350, w: 260, h: 50, type: "solid" }
      ],
      darkTriggers: [
        { x: 85, y: 200, w: 30, h: 150, darkness: true }
      ],
      gravityTriggers: [
        { x: 135, y: 50, w: 30, h: 300, gravityDir: -1 },
        { x: 540, y: 44, w: 30, h: 306, gravityDir: 1 }
      ],
      rollers: [
        { x: 830, y: 336, r: 14, vx: -5.4, triggerX: 565, bounce: false }
      ],
      spikes: [
        { x: 270, y: 44, w: 34, h: 24, dir: "down" },
        { x: 160, y: 384, w: 380, h: 16, dir: "up" }
      ],
      door: { x: 732, y: 290, w: 36, h: 60 },
      key: { x: 415, y: 118 }
    },
    // Bölüm 35
    {
      title: "Kedi Kıyameti",
      invert: false,
      gravityDir: 1,
      spawn: { x: 40, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 145, h: 50, type: "solid" },
        {
          x: 145, y: 350, w: 85, h: 50, type: "shrink",
          shrinkSide: "right", minW: 15, shrinkSpeed: 5.5, triggerX: 115
        },
        { x: 230, y: 350, w: 130, h: 50, type: "solid" },
        { x: 405, y: 305, w: 85, h: 18, type: "jumpSwap", swapGroup: 0 },
        { x: 525, y: 265, w: 85, h: 18, type: "jumpSwap", swapGroup: 1 },
        { x: 640, y: 350, w: 160, h: 50, type: "solid" }
      ],
      speedTriggers: [
        { x: 240, y: 200, w: 30, h: 150, speedMult: 1.4 }
      ],
      crushers: [
        { x: 665, y: 0, w: 66, h: 60, maxY: 290, delay: 8, hidden: true, triggerRect: { x: 645, y: 210, w: 100, h: 140 } }
      ],
      rollers: [
        { x: 830, y: 336, r: 14, vx: -5.6, triggerX: 650, bounce: false }
      ],
      spikes: [
        { x: 145, y: 384, w: 85, h: 16, dir: "up" },
        { x: 360, y: 384, w: 280, h: 16, dir: "up" }
      ],
      door: { x: 735, y: 290, w: 36, h: 60 },
      key: { x: 555, y: 214 }
    },
    // Gizli Bölüm 36 (Gerçek Final)
    {
      title: "Krallık Kutusu",
      secret: true,
      invert: false,
      gravityDir: 1,
      spawn: { x: 44, y: 318 },
      platforms: [
        { x: 0, y: 350, w: 150, h: 50, type: "solid" },
        { x: 130, y: 0, w: 250, h: 44, type: "solid" },
        { x: 370, y: 350, w: 110, h: 50, type: "solid" },
        { x: 480, y: 350, w: 85, h: 50, type: "fall", delay: 3 },
        { x: 565, y: 350, w: 235, h: 50, type: "solid" },
        { x: 655, y: 215, w: 125, h: 18, type: "solid" }
      ],
      gravityTriggers: [
        { x: 130, y: 50, w: 30, h: 300, gravityDir: -1 },
        { x: 365, y: 44, w: 30, h: 306, gravityDir: 1 }
      ],
      saws: [
        { x: 185, y: 62, r: 16, x2: 345, y2: 62, speed: 3.4 }
      ],
      springs: [
        { x: 598, y: 336, w: 34, h: 14, power: -13.6 }
      ],
      fakeDoors: [
        { x: 725, y: 290, w: 36, h: 60 }
      ],
      spikes: [
        { x: 150, y: 384, w: 220, h: 16, dir: "up" },
        { x: 480, y: 384, w: 85, h: 16, dir: "up" }
      ],
      door: { x: 705, y: 155, w: 36, h: 60, golden: true },
      key: null
    }
  ];

  root.DoorRunner.LEVEL_BLUEPRINTS = BLUEPRINTS;
  root.DoorRunner.MAIN_LEVEL_COUNT = 35;

  root.DoorRunner.createLevelState = function (index) {
    var bp = BLUEPRINTS[index] || BLUEPRINTS[0];
    var clone = JSON.parse(JSON.stringify(bp));

    clone.jumpPhase = 0;
    clone.hasJumpSwap = false;
    clone.darkness = !!clone.darkness;
    clone.darkAlpha = clone.darkness ? 1 : 0;
    clone.invertAlpha = clone.invert ? 1 : 0;
    clone.speedMult = clone.speedMult || 1;

    clone.platforms = (clone.platforms || []).map(function (p) {
      if (p.type === "jumpSwap") clone.hasJumpSwap = true;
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
        alpha: p.type === "invisible" ? 0 : 1,
        revealed: false,
        oneWayTop: !!p.oneWayTop,
        swapGroup: p.swapGroup !== undefined ? p.swapGroup : 0,
        shrinkSide: p.shrinkSide || "right",
        minW: p.minW !== undefined ? p.minW : 20,
        shrinkSpeed: p.shrinkSpeed || 5,
        x2: p.x2 !== undefined ? p.x2 : p.x,
        y2: p.y2 !== undefined ? p.y2 : p.y,
        speed: p.speed || 2,
        dir: 1,
        triggerX: p.triggerX,
        targetX: p.targetX,
        targetY: p.targetY,
        hasLeftNeighbor: false,
        hasRightNeighbor: false
      };
    });

    for (var i = 0; i < clone.platforms.length; i++) {
      var a = clone.platforms[i];
      if (a.type === "moving" || a.type === "invisible" || a.type === "jumpSwap") continue;
      for (var j = 0; j < clone.platforms.length; j++) {
        if (i === j) continue;
        var b = clone.platforms[j];
        if (b.type === "moving" || b.type === "invisible" || b.type === "jumpSwap") continue;
        if (a.y === b.y && a.h === b.h) {
          if (b.x + b.w === a.x) a.hasLeftNeighbor = true;
          if (a.x + a.w === b.x) a.hasRightNeighbor = true;
        }
      }
    }

    clone.spikes = (clone.spikes || []).map(function (s) {
      var dir = s.dir || "up";
      var startX = s.x;
      var startY = s.y;
      if (s.hidden) {
        if (dir === "up") startY = s.y + s.h + 4;
        else if (dir === "down") startY = s.y - s.h - 4;
        else if (dir === "left") startX = s.x + s.w + 4;
        else if (dir === "right") startX = s.x - s.w - 4;
      }
      return {
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h,
        dir: dir,
        hidden: !!s.hidden,
        onlyAfterDoorRuns: !!s.onlyAfterDoorRuns,
        triggerRect: s.triggerRect || null,
        triggered: false,
        curX: startX,
        curY: startY,
        prevX: startX,
        prevY: startY,
        targetX: s.x,
        targetY: s.y
      };
    });

    clone.saws = (clone.saws || []).map(function (saw) {
      return {
        x: saw.x,
        y: saw.y,
        curX: saw.x,
        curY: saw.y,
        prevX: saw.x,
        prevY: saw.y,
        r: saw.r || 16,
        x2: saw.x2 !== undefined ? saw.x2 : saw.x,
        y2: saw.y2 !== undefined ? saw.y2 : saw.y,
        speed: saw.speed || 3,
        dir: 1,
        angle: 0,
        prevAngle: 0,
        ambush: !!saw.ambush,
        triggered: !saw.ambush,
        triggerX: saw.triggerX
      };
    });

    clone.springs = (clone.springs || []).map(function (sp) {
      return {
        x: sp.x,
        y: sp.y,
        w: sp.w || 34,
        h: sp.h || 14,
        power: sp.power || -14,
        trollWeak: !!sp.trollWeak,
        deflated: false,
        animTimer: 0
      };
    });

    clone.fakeCheckpoints = (clone.fakeCheckpoints || []).map(function (cp) {
      return {
        x: cp.x,
        y: cp.y,
        w: cp.w || 24,
        h: cp.h || 44,
        effect: cp.effect || "explode",
        triggered: false
      };
    });

    clone.crushers = (clone.crushers || []).map(function (cr) {
      var startY = cr.hidden ? -cr.h : cr.y;
      return {
        x: cr.x,
        y: cr.y,
        startY: startY,
        curY: startY,
        prevY: startY,
        w: cr.w,
        h: cr.h,
        maxY: cr.maxY,
        delay: cr.delay || 8,
        delayTimer: cr.delay || 8,
        hidden: !!cr.hidden,
        vy: 0,
        state: "idle",
        waitTimer: 0,
        triggerRect: cr.triggerRect
      };
    });

    clone.darkTriggers = (clone.darkTriggers || []).map(function (dt) {
      return {
        x: dt.x,
        y: dt.y,
        w: dt.w,
        h: dt.h,
        darkness: !!dt.darkness,
        triggered: false
      };
    });

    clone.speedTriggers = (clone.speedTriggers || []).map(function (st) {
      return {
        x: st.x,
        y: st.y,
        w: st.w,
        h: st.h,
        speedMult: st.speedMult || 1.4,
        triggered: false
      };
    });

    clone.windZones = (clone.windZones || []).map(function (wz) {
      return {
        x: wz.x,
        y: wz.y,
        w: wz.w,
        h: wz.h,
        fx: wz.fx || 0,
        fy: wz.fy || 0
      };
    });

    clone.rollers = (clone.rollers || []).map(function (rl) {
      return {
        x: rl.x,
        y: rl.y,
        curX: rl.x,
        curY: rl.y,
        prevX: rl.x,
        prevY: rl.y,
        r: rl.r || 14,
        vx: rl.vx || -5,
        vy: 0,
        angle: 0,
        prevAngle: 0,
        bounce: !!rl.bounce,
        triggerX: rl.triggerX,
        triggered: false
      };
    });

    clone.portals = (clone.portals || []).map(function (pt) {
      return {
        x: pt.x,
        y: pt.y,
        w: pt.w || 28,
        h: pt.h || 48,
        targetX: pt.targetX,
        targetY: pt.targetY,
        color: pt.color || "#4cc9f0"
      };
    });

    clone.fakeDoors = (clone.fakeDoors || []).map(function (fd) {
      return {
        x: fd.x,
        y: fd.y,
        w: fd.w || 36,
        h: fd.h || 60,
        triggered: false
      };
    });

    clone.gravityTriggers = (clone.gravityTriggers || []).map(function (gt) {
      return {
        x: gt.x,
        y: gt.y,
        w: gt.w,
        h: gt.h,
        gravityDir: gt.gravityDir,
        triggered: false
      };
    });

    clone.invertTriggers = (clone.invertTriggers || []).map(function (it) {
      return {
        x: it.x,
        y: it.y,
        w: it.w,
        h: it.h,
        invert: !!it.invert,
        triggered: false
      };
    });

    var runWaypoints = null;
    if (clone.door.runAway) {
      if (Array.isArray(clone.door.runAway.waypoints)) {
        runWaypoints = clone.door.runAway.waypoints;
      } else {
        runWaypoints = [clone.door.runAway];
      }
    }

    clone.door = {
      x: clone.door.x,
      y: clone.door.y,
      w: clone.door.w || 36,
      h: clone.door.h || 60,
      curX: clone.door.x,
      curY: clone.door.y,
      prevX: clone.door.x,
      prevY: clone.door.y,
      startX: clone.door.x,
      startY: clone.door.y,
      hopOffsetY: 0,
      prevHopOffsetY: 0,
      golden: !!clone.door.golden,
      waypoints: runWaypoints,
      waypointIndex: 0,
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
