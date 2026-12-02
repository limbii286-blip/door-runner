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

  var CHAPTERS = [
    { id: 0, name: "Kırık Parkeler", icon: "🕳️" },
    { id: 1, name: "Kaktüs Bahçesi", icon: "🌵" },
    { id: 2, name: "Daralan Duvarlar", icon: "🧱" },
    { id: 3, name: "Minder Zıplaması", icon: "🛋️" },
    { id: 4, name: "Robot Süpürgeler", icon: "🤖" },
    { id: 5, name: "Utangaç Kutu", icon: "📦" },
    { id: 6, name: "Baş Dönmesi", icon: "🌀" },
    { id: 7, name: "Kedi Portalları", icon: "✨" },
    { id: 8, name: "Karanlık Oda", icon: "🌙" },
    { id: 9, name: "Kaygan Süt", icon: "🥛" },
    { id: 10, name: "Kütüphane Tuzağı", icon: "📚" },
    { id: 11, name: "Büyük Sentez", icon: "🔥" },
    { id: 12, name: "Krallık Kutusu", icon: "👑", secret: true }
  ];

  // 12 Chapters x 5 Stages (60 Main) + 1 Secret Crown Finale (Stage 61)
  // Beat rhythm per chapter: X-1 Intro -> X-2 Variant -> X-3 Twist -> X-4 Escalation (+ Hidden Fish) -> X-5 Synthesis
  var BLUEPRINTS = [
    // =========================================================================
    // ODA 1: KIRIK PARKELER (Pits & Sliding Gaps)
    // =========================================================================
    {
      chapter: 0, stage: 1, title: "İlk Adım",
      invert: false, gravityDir: 1, spawn: { x: 64, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 320, h: 60, type: "solid" },
        { x: 320, y: 340, w: 100, h: 60, type: "fall", delay: 3 },
        { x: 420, y: 340, w: 380, h: 60, type: "solid" }
      ],
      door: { x: 690, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 0, stage: 2, title: "İkinci Şüphe",
      invert: false, gravityDir: 1, spawn: { x: 56, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 220, h: 60, type: "solid" },
        { x: 220, y: 340, w: 95, h: 60, type: "fall", delay: 2 },
        { x: 315, y: 340, w: 155, h: 60, type: "solid" },
        { x: 470, y: 340, w: 95, h: 60, type: "fall", delay: 1 },
        { x: 565, y: 340, w: 235, h: 60, type: "solid" }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 0, stage: 3, title: "Kayan Çukur",
      invert: false, gravityDir: 1, spawn: { x: 56, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 300, h: 60, type: "solid" },
        { x: 300, y: 340, w: 95, h: 60, type: "fall", delay: 2 },
        {
          x: 395, y: 340, w: 145, h: 60, type: "slide",
          triggerRect: { x: 260, y: 200, w: 160, h: 150 },
          triggerOnJump: true, targetX: 465, targetY: 340, speed: 6.5
        },
        { x: 540, y: 340, w: 260, h: 60, type: "solid" }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 0, stage: 4, title: "Çürük Tahtalar",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 170, h: 60, type: "solid" },
        { x: 220, y: 310, w: 80, h: 18, type: "fall", delay: 6 },
        { x: 350, y: 270, w: 80, h: 18, type: "solid" },
        { x: 480, y: 310, w: 80, h: 18, type: "fall", delay: 4 },
        { x: 615, y: 340, w: 185, h: 60, type: "solid" }
      ],
      door: { x: 710, y: 280, w: 36, h: 60 },
      key: { x: 380, y: 188 }
    },
    {
      chapter: 0, stage: 5, title: "Son Adım Tuzağı",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 180, h: 60, type: "solid" },
        { x: 180, y: 340, w: 95, h: 60, type: "fall", delay: 2 },
        { x: 275, y: 340, w: 125, h: 60, type: "solid" },
        { x: 400, y: 340, w: 95, h: 60, type: "fall", delay: 1 },
        {
          x: 495, y: 340, w: 145, h: 60, type: "slide",
          triggerX: 545, targetX: 600, targetY: 340, speed: 6
        },
        { x: 640, y: 340, w: 160, h: 60, type: "solid" }
      ],
      door: { x: 715, y: 280, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 2: KAKTÜS BAHÇESİ (Hidden, Jump-Triggered & Sliding Spikes)
    // =========================================================================
    {
      chapter: 1, stage: 1, title: "Gizli Diken",
      invert: false, gravityDir: 1, spawn: { x: 60, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" }
      ],
      spikes: [
        {
          x: 375, y: 314, w: 42, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 330, y: 260, w: 70, h: 80 }
        }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 1, stage: 2, title: "Zıplama Tuzağı",
      invert: false, gravityDir: 1, spawn: { x: 60, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" }
      ],
      spikes: [
        { x: 290, y: 314, w: 36, h: 26, dir: "up" },
        {
          x: 430, y: 314, w: 46, h: 26, dir: "up", hidden: true,
          triggerOnJump: true,
          triggerRect: { x: 230, y: 240, w: 160, h: 110 }
        }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 1, stage: 3, title: "Alçak Tavan",
      invert: false, gravityDir: 1, spawn: { x: 60, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        { x: 220, y: 215, w: 340, h: 35, type: "solid" }
      ],
      spikes: [
        { x: 290, y: 314, w: 36, h: 26, dir: "up" },
        {
          x: 340, y: 250, w: 110, h: 26, dir: "down", hidden: true,
          triggerRect: { x: 250, y: 245, w: 180, h: 100 }
        },
        { x: 465, y: 314, w: 36, h: 26, dir: "up" }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 1, stage: 4, title: "Yürüyen Kaktüs",
      invert: false, gravityDir: 1, spawn: { x: 56, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        { x: 345, y: 265, w: 85, h: 16, type: "solid" }
      ],
      spikes: [
        {
          x: 560, y: 314, w: 38, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 210, y: 240, w: 120, h: 105 },
          slideTo: { x: 230, y: 314, speed: 3.4 },
          slideDelay: 8
        }
      ],
      door: { x: 705, y: 280, w: 36, h: 60 },
      key: { x: 377, y: 185 }
    },
    {
      chapter: 1, stage: 5, title: "Çukur ve Diken",
      invert: false, gravityDir: 1, spawn: { x: 54, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 250, h: 60, type: "solid" },
        { x: 250, y: 340, w: 95, h: 60, type: "fall", delay: 2 },
        { x: 345, y: 340, w: 180, h: 60, type: "solid" },
        { x: 525, y: 340, w: 90, h: 60, type: "fall", delay: 2 },
        { x: 615, y: 340, w: 185, h: 60, type: "solid" }
      ],
      spikes: [
        {
          x: 410, y: 314, w: 38, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 350, y: 260, w: 60, h: 85 }
        },
        {
          x: 635, y: 314, w: 36, h: 26, dir: "up", hidden: true,
          triggerOnJump: true,
          triggerRect: { x: 480, y: 230, w: 130, h: 115 }
        }
      ],
      door: { x: 720, y: 280, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 3: DARALAN DUVARLAR (Sliding Walls, Dropping Ceilings & Fake Stairs)
    // =========================================================================
    {
      chapter: 2, stage: 1, title: "İnatçı Duvar",
      invert: false, gravityDir: 1, spawn: { x: 60, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        {
          x: 450, y: 274, w: 44, h: 66, type: "slide",
          triggerX: 350, targetX: 290, targetY: 274, speed: 6
        }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 2, stage: 2, title: "Tavan İniyor",
      invert: false, gravityDir: 1, spawn: { x: 58, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        {
          x: 240, y: 40, w: 280, h: 75, type: "slide", crushes: true,
          triggerRect: { x: 245, y: 200, w: 270, h: 145 },
          targetX: 240, targetY: 265, speed: 5.5
        }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 2, stage: 3, title: "Sahte Merdiven",
      invert: false, gravityDir: 1, spawn: { x: 54, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 220, h: 60, type: "solid" },
        { x: 220, y: 285, w: 90, h: 55, type: "solid" },
        { x: 335, y: 235, w: 68, h: 18, type: "fake" },
        { x: 425, y: 285, w: 100, h: 55, type: "solid" },
        { x: 525, y: 340, w: 275, h: 60, type: "solid" }
      ],
      spikes: [
        { x: 310, y: 382, w: 115, h: 18, dir: "up" }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 2, stage: 4, title: "Daralan Koridor",
      invert: false, gravityDir: 1, spawn: { x: 56, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        {
          x: 180, y: 270, w: 40, h: 70, type: "slide",
          triggerX: 270, targetX: 270, targetY: 270, speed: 3.5
        },
        {
          x: 590, y: 270, w: 40, h: 70, type: "slide",
          triggerX: 270, targetX: 500, targetY: 270, speed: 3.5
        },
        {
          x: 345, y: 255, w: 110, h: 18, type: "shrink",
          triggerX: 335, shrinkSide: "right", minW: 48, shrinkSpeed: 1.5
        }
      ],
      door: { x: 710, y: 280, w: 36, h: 60 },
      key: { x: 390, y: 186 }
    },
    {
      chapter: 2, stage: 5, title: "Tavanın Üstü",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 210, h: 60, type: "solid" },
        { x: 210, y: 340, w: 100, h: 60, type: "fall", delay: 2 },
        { x: 310, y: 340, w: 240, h: 60, type: "solid" },
        { x: 550, y: 340, w: 250, h: 60, type: "solid" },
        {
          x: 320, y: 60, w: 220, h: 65, type: "slide", crushes: true,
          triggerRect: { x: 325, y: 200, w: 210, h: 145 },
          targetX: 320, targetY: 275, speed: 5.5
        }
      ],
      spikes: [
        {
          x: 415, y: 249, w: 36, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 380, y: 210, w: 45, h: 65 }
        }
      ],
      door: { x: 705, y: 280, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 4: MİNDER ZIPLAMASI (Springs, Ceiling Dodges, Troll Weak & Jump-Swap)
    // =========================================================================
    {
      chapter: 3, stage: 1, title: "Yumuşak İniş",
      invert: false, gravityDir: 1, spawn: { x: 60, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 440, h: 60, type: "solid" },
        { x: 440, y: 205, w: 360, h: 195, type: "solid" }
      ],
      springs: [
        { x: 330, y: 326, w: 44, h: 14, power: -14.2 }
      ],
      door: { x: 690, y: 145, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 3, stage: 2, title: "Tavana Dikkat",
      invert: false, gravityDir: 1, spawn: { x: 56, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 400, h: 60, type: "solid" },
        { x: 400, y: 225, w: 400, h: 175, type: "solid" },
        { x: 245, y: 85, w: 145, h: 28, type: "solid" }
      ],
      springs: [
        { x: 315, y: 326, w: 42, h: 14, power: -14.8 }
      ],
      spikes: [
        {
          x: 270, y: 113, w: 100, h: 26, dir: "down", hidden: true,
          triggerRect: { x: 280, y: 160, w: 110, h: 180 }
        }
      ],
      door: { x: 690, y: 165, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 3, stage: 3, title: "Sönük Minder",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 220, h: 60, type: "solid" },
        { x: 340, y: 340, w: 120, h: 60, type: "solid" },
        { x: 550, y: 285, w: 250, h: 115, type: "solid" }
      ],
      springs: [
        { x: 165, y: 326, w: 42, h: 14, power: -12.5 },
        { x: 380, y: 326, w: 42, h: 14, power: -4.2, trollWeak: true }
      ],
      spikes: [
        { x: 220, y: 382, w: 120, h: 18, dir: "up" },
        { x: 460, y: 382, w: 90, h: 18, dir: "up" }
      ],
      door: { x: 700, y: 225, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 3, stage: 4, title: "Renkli Adımlar",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 170, h: 60, type: "solid" },
        { x: 215, y: 295, w: 85, h: 18, type: "jumpSwap", swapGroup: 0 },
        { x: 350, y: 250, w: 85, h: 18, type: "jumpSwap", swapGroup: 1 },
        { x: 485, y: 205, w: 85, h: 18, type: "jumpSwap", swapGroup: 0 },
        { x: 190, y: 175, w: 80, h: 18, type: "solid" },
        { x: 635, y: 205, w: 165, h: 195, type: "solid" }
      ],
      springs: [
        { x: 115, y: 326, w: 40, h: 14, power: -13.2 }
      ],
      spikes: [
        { x: 170, y: 382, w: 465, h: 18, dir: "up" }
      ],
      door: { x: 710, y: 145, w: 36, h: 60 },
      key: { x: 220, y: 135 }
    },
    {
      chapter: 3, stage: 5, title: "Minder Sınavı",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 190, h: 60, type: "solid" },
        { x: 190, y: 340, w: 90, h: 60, type: "fall", delay: 2 },
        { x: 280, y: 340, w: 160, h: 60, type: "solid" },
        { x: 440, y: 220, w: 120, h: 180, type: "solid" },
        { x: 625, y: 220, w: 175, h: 180, type: "solid" },
        {
          x: 420, y: 40, w: 160, h: 55, type: "slide", crushes: true,
          triggerRect: { x: 445, y: 120, w: 115, h: 105 },
          targetX: 420, targetY: 165, speed: 5
        }
      ],
      springs: [
        { x: 350, y: 326, w: 42, h: 14, power: -14 }
      ],
      spikes: [
        {
          x: 645, y: 194, w: 34, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 540, y: 140, w: 100, h: 90 }
        }
      ],
      door: { x: 720, y: 160, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 5: ROBOT SÜPÜRGELER (Patrol, Ambush, Tracking & Rolling Cucumbers)
    // =========================================================================
    {
      chapter: 4, stage: 1, title: "Temizlik Saati",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" }
      ],
      saws: [
        { x: 250, y: 324, r: 18, x2: 430, y2: 324, speed: 3.0 },
        { x: 470, y: 324, r: 18, x2: 630, y2: 324, speed: 3.4 }
      ],
      door: { x: 710, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 4, stage: 2, title: "Köşe Pususu",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        { x: 440, y: 262, w: 90, h: 18, type: "solid" }
      ],
      saws: [
        { x: 220, y: 324, r: 18, x2: 400, y2: 324, speed: 2.8 },
        {
          x: 840, y: 324, r: 20, x2: -40, y2: 324, speed: 6.5,
          ambush: true, oneWay: true, triggerX: 520
        }
      ],
      door: { x: 710, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 4, stage: 3, title: "Takipçi Süpürge",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        { x: 220, y: 270, w: 95, h: 16, type: "solid" },
        { x: 420, y: 270, w: 95, h: 16, type: "solid" }
      ],
      saws: [
        { x: 380, y: 324, r: 18, speed: 2.5, followX: true, minX: 160, maxX: 650 }
      ],
      door: { x: 710, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 4, stage: 4, title: "Salatalık Baskını",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        { x: 260, y: 265, w: 95, h: 18, type: "solid" },
        { x: 480, y: 205, w: 85, h: 18, type: "solid" }
      ],
      rollers: [
        { x: 820, y: 315, r: 15, vx: -5.2, bounce: true, triggerX: 250 },
        { x: 820, y: 180, r: 14, vx: -4.4, bounce: false, triggerX: 430 }
      ],
      door: { x: 715, y: 280, w: 36, h: 60 },
      key: { x: 512, y: 145 }
    },
    {
      chapter: 4, stage: 5, title: "Çifte Tehlike",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 230, h: 60, type: "solid" },
        { x: 230, y: 340, w: 95, h: 60, type: "fall", delay: 2 },
        { x: 325, y: 340, w: 475, h: 60, type: "solid" },
        { x: 435, y: 255, w: 95, h: 16, type: "solid" }
      ],
      saws: [
        { x: 390, y: 324, r: 18, x2: 615, y2: 324, speed: 3.6 }
      ],
      rollers: [
        { x: 825, y: 315, r: 15, vx: -5.4, bounce: true, triggerX: 460 }
      ],
      spikes: [
        {
          x: 650, y: 314, w: 34, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 580, y: 250, w: 70, h: 90 }
        }
      ],
      door: { x: 725, y: 280, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 6: UTANGAÇ KUTU (Runaway Box, Level Devil 1-10 Gag & Fake Boxes)
    // =========================================================================
    {
      chapter: 5, stage: 1, title: "Kaçan Kutu",
      invert: false, gravityDir: 1, spawn: { x: 56, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" }
      ],
      door: {
        x: 640, y: 280, w: 36, h: 60,
        runAway: {
          triggerDist: 105,
          targetX: 170,
          targetY: 280,
          speed: 9.5
        }
      },
      key: null
    },
    {
      chapter: 5, stage: 2, title: "İki Kere Zıpla",
      invert: false, gravityDir: 1, spawn: { x: 54, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" }
      ],
      spikes: [
        {
          x: 340, y: 314, w: 38, h: 26, dir: "up", hidden: true,
          onlyAfterDoorWaypoint: 1,
          slideTo: { x: 180, y: 314, speed: 1.5 },
          slideDelay: 50
        },
        {
          x: 520, y: 314, w: 38, h: 26, dir: "up", hidden: true,
          onlyAfterDoorWaypoint: 2
        }
      ],
      door: {
        x: 340, y: 280, w: 36, h: 60,
        runAway: {
          waypoints: [
            { triggerDist: 95, targetX: 520, targetY: 280, speed: 9.2 },
            { triggerDist: 95, targetX: 690, targetY: 280, speed: 9.6 },
            { triggerDist: 95, targetX: 85, targetY: 280, speed: 10.5 }
          ]
        }
      },
      key: null
    },
    {
      chapter: 5, stage: 3, title: "Hangisi Gerçek?",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        { x: 260, y: 265, w: 100, h: 18, type: "solid" },
        { x: 460, y: 205, w: 110, h: 18, type: "solid" }
      ],
      fakeDoors: [
        { x: 350, y: 280, w: 36, h: 60 },
        { x: 695, y: 280, w: 36, h: 60 }
      ],
      door: { x: 495, y: 145, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 5, stage: 4, title: "Kutunun Arkası",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 300, h: 60, type: "solid" },
        { x: 300, y: 340, w: 95, h: 60, type: "fall", delay: 2 },
        { x: 395, y: 340, w: 405, h: 60, type: "solid" },
        { x: 660, y: 255, w: 95, h: 18, type: "invisible", oneWayTop: true }
      ],
      door: {
        x: 685, y: 280, w: 36, h: 60,
        runAway: {
          triggerDist: 95,
          targetX: 115,
          targetY: 280,
          speed: 9.8
        }
      },
      key: { x: 700, y: 190 }
    },
    {
      chapter: 5, stage: 5, title: "Kovalamaca",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        { x: 250, y: 265, w: 95, h: 18, type: "solid" }
      ],
      saws: [
        { x: 220, y: 324, r: 17, x2: 430, y2: 324, speed: 3.3 }
      ],
      fakeDoors: [
        { x: 280, y: 205, w: 36, h: 60 }
      ],
      spikes: [
        {
          x: 630, y: 314, w: 36, h: 26, dir: "up", hidden: true,
          onlyAfterDoorWaypoint: 1
        }
      ],
      door: {
        x: 630, y: 280, w: 36, h: 60,
        runAway: {
          waypoints: [
            { triggerDist: 100, targetX: 90, targetY: 280, speed: 10.2 }
          ]
        }
      },
      key: null
    },

    // =========================================================================
    // ODA 7: BAŞ DÖNMESİ (Inverted Controls & Invisible Gravity Flips)
    // =========================================================================
    {
      chapter: 6, stage: 1, title: "Ters Pati",
      invert: true, gravityDir: 1, spawn: { x: 60, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 320, h: 60, type: "solid" },
        { x: 420, y: 340, w: 380, h: 60, type: "solid" }
      ],
      spikes: [
        { x: 320, y: 382, w: 100, h: 18, dir: "up" }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 6, stage: 2, title: "Sürpriz Dönüş",
      invert: false, gravityDir: 1, spawn: { x: 56, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 320, h: 60, type: "solid" },
        { x: 425, y: 340, w: 375, h: 60, type: "solid" }
      ],
      invertTriggers: [
        { x: 230, y: 220, w: 35, h: 120, invert: true }
      ],
      spikes: [
        { x: 320, y: 382, w: 105, h: 18, dir: "up" }
      ],
      door: { x: 700, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 6, stage: 3, title: "Tavan Yürüyüşü",
      invert: false, gravityDir: -1, spawn: { x: 60, y: 40 },
      platforms: [
        { x: 0, y: 0, w: 330, h: 40, type: "solid" },
        { x: 430, y: 0, w: 370, h: 40, type: "solid" }
      ],
      spikes: [
        { x: 330, y: 0, w: 100, h: 18, dir: "down" }
      ],
      door: { x: 700, y: 40, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 6, stage: 4, title: "Yerçekimi Dalgası",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 280, h: 60, type: "solid" },
        { x: 220, y: 0, w: 360, h: 40, type: "solid" },
        { x: 540, y: 340, w: 260, h: 60, type: "solid" }
      ],
      gravityTriggers: [
        { x: 230, y: 240, w: 35, h: 100, gravityDir: -1 },
        { x: 540, y: 40, w: 35, h: 110, gravityDir: 1 }
      ],
      saws: [
        { x: 320, y: 56, r: 16, x2: 470, y2: 56, speed: 3.1 }
      ],
      spikes: [
        { x: 280, y: 382, w: 260, h: 18, dir: "up" }
      ],
      door: { x: 710, y: 280, w: 36, h: 60 },
      key: { x: 400, y: 78 }
    },
    {
      chapter: 6, stage: 5, title: "Ters Yüz",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 260, h: 60, type: "solid" },
        { x: 200, y: 0, w: 360, h: 40, type: "solid" },
        { x: 520, y: 340, w: 280, h: 60, type: "solid" }
      ],
      gravityTriggers: [
        { x: 210, y: 240, w: 35, h: 100, gravityDir: -1 },
        { x: 520, y: 40, w: 35, h: 110, gravityDir: 1 }
      ],
      invertTriggers: [
        { x: 360, y: 40, w: 35, h: 110, invert: true }
      ],
      spikes: [
        { x: 260, y: 382, w: 260, h: 18, dir: "up" },
        {
          x: 620, y: 314, w: 34, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 560, y: 250, w: 70, h: 90 }
        }
      ],
      door: { x: 720, y: 280, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 8: KEDİ PORTALLARI (Portals, Fake Returns & Maze)
    // =========================================================================
    {
      chapter: 7, stage: 1, title: "İlk Işınlanma",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 290, h: 60, type: "solid" },
        { x: 460, y: 240, w: 340, h: 160, type: "solid" }
      ],
      portals: [
        { x: 225, y: 290, w: 28, h: 50, targetX: 500, targetY: 205, color: "#4cc9f0" }
      ],
      spikes: [
        { x: 290, y: 382, w: 170, h: 18, dir: "up" }
      ],
      door: { x: 715, y: 180, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 7, stage: 2, title: "Geri Dönüş Şakası",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 290, h: 60, type: "solid" },
        { x: 460, y: 240, w: 340, h: 160, type: "solid" }
      ],
      portals: [
        { x: 225, y: 290, w: 28, h: 50, targetX: 500, targetY: 205, color: "#4cc9f0" },
        { x: 585, y: 190, w: 28, h: 50, targetX: 60, targetY: 300, color: "#4cc9f0" }
      ],
      spikes: [
        { x: 290, y: 382, w: 170, h: 18, dir: "up" }
      ],
      door: { x: 715, y: 180, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 7, stage: 3, title: "Çifte Geçiş",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 210, h: 60, type: "solid" },
        { x: 290, y: 220, w: 180, h: 18, type: "solid" },
        { x: 540, y: 340, w: 260, h: 60, type: "solid" }
      ],
      portals: [
        { x: 155, y: 290, w: 28, h: 50, targetX: 310, targetY: 180, color: "#f72585" },
        { x: 425, y: 170, w: 28, h: 50, targetX: 575, targetY: 300, color: "#4cc9f0" }
      ],
      spikes: [
        { x: 210, y: 382, w: 330, h: 18, dir: "up" }
      ],
      door: { x: 715, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 7, stage: 4, title: "Yumak Labirenti",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 260, h: 60, type: "solid" },
        { x: 300, y: 250, w: 180, h: 18, type: "solid" },
        { x: 130, y: 140, w: 140, h: 18, type: "solid" },
        { x: 550, y: 340, w: 250, h: 60, type: "solid" }
      ],
      portals: [
        { x: 215, y: 290, w: 26, h: 48, targetX: 330, targetY: 210, color: "#4cc9f0" },
        { x: 440, y: 202, w: 26, h: 48, targetX: 600, targetY: 300, color: "#f72585" },
        { x: 380, y: 202, w: 26, h: 48, targetX: 165, targetY: 100, color: "#4cc9f0" }
      ],
      spikes: [
        { x: 260, y: 382, w: 290, h: 18, dir: "up" }
      ],
      door: { x: 715, y: 280, w: 36, h: 60 },
      key: { x: 220, y: 98 }
    },
    {
      chapter: 7, stage: 5, title: "Portal Pususu",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 240, h: 60, type: "solid" },
        { x: 420, y: 260, w: 380, h: 140, type: "solid" }
      ],
      portals: [
        { x: 180, y: 290, w: 28, h: 50, targetX: 460, targetY: 220, color: "#4cc9f0" }
      ],
      saws: [
        { x: 500, y: 244, r: 16, x2: 655, y2: 244, speed: 3.1 }
      ],
      spikes: [
        { x: 240, y: 382, w: 180, h: 18, dir: "up" },
        {
          x: 685, y: 234, w: 34, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 630, y: 180, w: 60, h: 80 }
        }
      ],
      door: { x: 735, y: 200, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 9: KARANLIK ODA (Lights-Out, Glowing Eyes & Flickering Switches)
    // =========================================================================
    {
      chapter: 8, stage: 1, title: "Elektrik Kesildi",
      invert: false, gravityDir: 1, spawn: { x: 54, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 290, h: 60, type: "solid" },
        { x: 290, y: 340, w: 95, h: 60, type: "fall", delay: 3 },
        { x: 385, y: 340, w: 415, h: 60, type: "solid" }
      ],
      darkTriggers: [
        { x: 140, y: 220, w: 35, h: 120, darkness: true }
      ],
      door: { x: 705, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 8, stage: 2, title: "Kırmızı Gözler",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" }
      ],
      darkTriggers: [
        { x: 135, y: 220, w: 35, h: 120, darkness: true }
      ],
      saws: [
        { x: 290, y: 324, r: 18, x2: 460, y2: 324, speed: 3.1 },
        { x: 495, y: 324, r: 18, x2: 650, y2: 324, speed: 3.5 }
      ],
      door: { x: 720, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 8, stage: 3, title: "Yanıp Sönen Işık",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" }
      ],
      darkTriggers: [
        { x: 140, y: 220, w: 35, h: 120, darkness: true },
        { x: 350, y: 220, w: 35, h: 120, darkness: false },
        { x: 510, y: 220, w: 35, h: 120, darkness: true }
      ],
      spikes: [
        { x: 265, y: 314, w: 36, h: 26, dir: "up" },
        {
          x: 590, y: 314, w: 38, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 530, y: 250, w: 70, h: 90 }
        }
      ],
      door: { x: 720, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 8, stage: 4, title: "Gölgede Parıltı",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        { x: 390, y: 235, w: 95, h: 18, type: "solid" },
        {
          x: 245, y: 40, w: 120, h: 60, type: "slide", crushes: true,
          triggerRect: { x: 255, y: 200, w: 100, h: 140 },
          targetX: 245, targetY: 280, speed: 5
        }
      ],
      darkTriggers: [
        { x: 130, y: 220, w: 35, h: 120, darkness: true }
      ],
      door: { x: 720, y: 280, w: 36, h: 60 },
      key: { x: 428, y: 175 }
    },
    {
      chapter: 8, stage: 5, title: "Karanlık Sınavı",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 220, h: 60, type: "solid" },
        { x: 220, y: 340, w: 95, h: 60, type: "fall", delay: 2 },
        { x: 315, y: 340, w: 150, h: 60, type: "solid" },
        { x: 465, y: 220, w: 335, h: 180, type: "solid" }
      ],
      darkTriggers: [
        { x: 120, y: 220, w: 35, h: 120, darkness: true }
      ],
      springs: [
        { x: 395, y: 326, w: 42, h: 14, power: -14 }
      ],
      saws: [
        { x: 530, y: 204, r: 16, x2: 675, y2: 204, speed: 3.3 }
      ],
      door: { x: 730, y: 160, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 10: KAYGAN SÜT (Milk Ice, Wind Tunnels & 3 AM Zoomies)
    // =========================================================================
    {
      chapter: 9, stage: 1, title: "Dökülen Süt",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 180, h: 60, type: "solid" },
        { x: 180, y: 340, w: 340, h: 60, type: "ice" },
        { x: 520, y: 340, w: 90, h: 60, type: "fall", delay: 2 },
        { x: 610, y: 340, w: 190, h: 60, type: "solid" }
      ],
      door: { x: 715, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 9, stage: 2, title: "Karşı Rüzgar",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 180, h: 60, type: "solid" },
        { x: 180, y: 340, w: 390, h: 60, type: "ice" },
        { x: 570, y: 340, w: 230, h: 60, type: "solid" }
      ],
      windZones: [
        { x: 240, y: 200, w: 200, h: 140, fx: -1.15, fy: 0 }
      ],
      spikes: [
        { x: 475, y: 314, w: 36, h: 26, dir: "up" }
      ],
      door: { x: 710, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 9, stage: 3, title: "Gece 3 Koşusu",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 220, h: 60, type: "solid" },
        { x: 220, y: 340, w: 380, h: 60, type: "ice" },
        { x: 600, y: 340, w: 200, h: 60, type: "solid" }
      ],
      speedTriggers: [
        { x: 170, y: 240, w: 35, h: 100, speedMult: 1.4 }
      ],
      spikes: [
        { x: 380, y: 314, w: 36, h: 26, dir: "up" },
        {
          x: 615, y: 314, w: 36, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 550, y: 240, w: 70, h: 100 }
        }
      ],
      door: { x: 720, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 9, stage: 4, title: "Olta ve Süt",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 160, h: 60, type: "solid" },
        { x: 160, y: 340, w: 420, h: 60, type: "ice" },
        { x: 340, y: 255, w: 95, h: 18, type: "solid" },
        { x: 580, y: 340, w: 220, h: 60, type: "solid" }
      ],
      windZones: [
        { x: 220, y: 260, w: 180, h: 80, fx: 1.25, fy: 0 }
      ],
      fakeCheckpoints: [
        { x: 490, y: 296, w: 24, h: 44, effect: "explode" }
      ],
      door: { x: 715, y: 280, w: 36, h: 60 },
      key: { x: 378, y: 195 }
    },
    {
      chapter: 9, stage: 5, title: "Kaygan Baskın",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 170, h: 60, type: "solid" },
        { x: 170, y: 340, w: 300, h: 60, type: "ice" },
        { x: 470, y: 340, w: 90, h: 60, type: "fall", delay: 2 },
        { x: 560, y: 340, w: 240, h: 60, type: "solid" }
      ],
      windZones: [
        { x: 200, y: 220, w: 150, h: 120, fx: -1.0, fy: 0 }
      ],
      rollers: [
        { x: 820, y: 315, r: 15, vx: -5.2, bounce: true, triggerX: 350 }
      ],
      door: { x: 720, y: 280, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 11: KÜTÜPHANE TUZAĞI (Stealth Book Crushers, Invisible & JumpSwap)
    // =========================================================================
    {
      chapter: 10, stage: 1, title: "Düşen Kitaplar",
      invert: false, gravityDir: 1, spawn: { x: 54, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" }
      ],
      crushers: [
        {
          x: 330, y: 0, w: 58, h: 58, maxY: 282, delay: 8, hidden: true,
          triggerRect: { x: 310, y: 220, w: 90, h: 120 }
        }
      ],
      door: { x: 710, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 10, stage: 2, title: "Sahte Olta",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" }
      ],
      crushers: [
        {
          x: 240, y: 0, w: 56, h: 56, maxY: 284, delay: 7, hidden: true,
          triggerRect: { x: 225, y: 220, w: 85, h: 120 }
        },
        {
          x: 520, y: 0, w: 56, h: 56, maxY: 284, delay: 7, hidden: true,
          triggerRect: { x: 505, y: 220, w: 85, h: 120 }
        }
      ],
      fakeCheckpoints: [
        { x: 390, y: 296, w: 24, h: 44, effect: "explode" }
      ],
      door: { x: 715, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 10, stage: 3, title: "Görünmez Köprü",
      invert: false, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 220, h: 60, type: "solid" },
        { x: 290, y: 340, w: 140, h: 20, type: "invisible", oneWayTop: true },
        { x: 270, y: 255, w: 50, h: 22, type: "invisible" },
        { x: 510, y: 340, w: 290, h: 60, type: "solid" }
      ],
      spikes: [
        { x: 220, y: 382, w: 290, h: 18, dir: "up" }
      ],
      door: { x: 710, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 10, stage: 4, title: "Gizli Raf",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 800, h: 60, type: "solid" },
        {
          x: 375, y: 258, w: 110, h: 18, type: "shrink",
          triggerX: 390, shrinkSide: "right", minW: 44, shrinkSpeed: 1.5
        }
      ],
      crushers: [
        {
          x: 240, y: 0, w: 56, h: 56, maxY: 284, delay: 7, hidden: true,
          triggerRect: { x: 225, y: 220, w: 85, h: 120 }
        },
        {
          x: 565, y: 0, w: 56, h: 56, maxY: 284, delay: 7, hidden: true,
          triggerRect: { x: 550, y: 220, w: 85, h: 120 }
        }
      ],
      door: { x: 720, y: 280, w: 36, h: 60 },
      key: { x: 420, y: 192 }
    },
    {
      chapter: 10, stage: 5, title: "Kütüphane Kaosu",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 180, h: 60, type: "solid" },
        { x: 230, y: 290, w: 90, h: 18, type: "jumpSwap", swapGroup: 0 },
        { x: 370, y: 245, w: 90, h: 18, type: "jumpSwap", swapGroup: 1 },
        { x: 510, y: 340, w: 290, h: 60, type: "solid" }
      ],
      crushers: [
        {
          x: 590, y: 0, w: 56, h: 56, maxY: 284, delay: 7, hidden: true,
          triggerRect: { x: 575, y: 220, w: 85, h: 120 }
        }
      ],
      saws: [
        { x: 300, y: 324, r: 17, speed: 2.4, followX: true, minX: 200, maxX: 480 }
      ],
      spikes: [
        { x: 180, y: 382, w: 330, h: 18, dir: "up" }
      ],
      door: { x: 725, y: 280, w: 36, h: 60 },
      key: null
    },

    // =========================================================================
    // ODA 12: BÜYÜK SENTEZ (Multi-Mechanic Gauntlet & Grand Finale)
    // =========================================================================
    {
      chapter: 11, stage: 1, title: "Ters ve Kırık",
      invert: true, gravityDir: 1, spawn: { x: 52, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 250, h: 60, type: "solid" },
        { x: 250, y: 340, w: 95, h: 60, type: "fall", delay: 2 },
        {
          x: 345, y: 340, w: 165, h: 60, type: "slide",
          triggerRect: { x: 210, y: 210, w: 160, h: 140 },
          triggerOnJump: true, targetX: 425, targetY: 340, speed: 5.5
        },
        { x: 510, y: 340, w: 290, h: 60, type: "solid" }
      ],
      spikes: [
        {
          x: 615, y: 314, w: 36, h: 26, dir: "up", hidden: true,
          triggerOnJump: true,
          triggerRect: { x: 470, y: 230, w: 130, h: 115 }
        }
      ],
      door: { x: 720, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 11, stage: 2, title: "Tavan ve Süpürge",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 250, h: 60, type: "solid" },
        { x: 200, y: 0, w: 380, h: 40, type: "solid" },
        { x: 540, y: 340, w: 260, h: 60, type: "solid" }
      ],
      gravityTriggers: [
        { x: 210, y: 240, w: 35, h: 100, gravityDir: -1 },
        { x: 540, y: 40, w: 35, h: 110, gravityDir: 1 }
      ],
      saws: [
        { x: 300, y: 56, r: 16, x2: 470, y2: 56, speed: 3.3 }
      ],
      spikes: [
        { x: 250, y: 382, w: 290, h: 18, dir: "up" },
        {
          x: 640, y: 314, w: 34, h: 26, dir: "up", hidden: true,
          triggerRect: { x: 590, y: 250, w: 60, h: 90 }
        }
      ],
      door: { x: 725, y: 280, w: 36, h: 60 },
      key: null
    },
    {
      chapter: 11, stage: 3, title: "Portalda Kutu",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 310, h: 60, type: "solid" },
        { x: 440, y: 340, w: 360, h: 60, type: "solid" }
      ],
      portals: [
        { x: 240, y: 290, w: 28, h: 50, targetX: 470, targetY: 300, color: "#4cc9f0" }
      ],
      spikes: [
        { x: 310, y: 382, w: 130, h: 18, dir: "up" },
        {
          x: 685, y: 314, w: 36, h: 26, dir: "up", hidden: true,
          onlyAfterDoorWaypoint: 1
        }
      ],
      door: {
        x: 685, y: 280, w: 36, h: 60,
        runAway: {
          waypoints: [
            { triggerDist: 95, targetX: 95, targetY: 280, speed: 10.2 }
          ]
        }
      },
      key: null
    },
    {
      chapter: 11, stage: 4, title: "Karanlık Süt",
      invert: false, gravityDir: 1, spawn: { x: 50, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 165, h: 60, type: "solid" },
        { x: 165, y: 340, w: 280, h: 60, type: "ice" },
        { x: 445, y: 215, w: 355, h: 185, type: "solid" },
        { x: 240, y: 175, w: 90, h: 18, type: "solid" }
      ],
      darkTriggers: [
        { x: 120, y: 220, w: 35, h: 120, darkness: true }
      ],
      springs: [
        { x: 390, y: 326, w: 42, h: 14, power: -14.2 }
      ],
      saws: [
        { x: 510, y: 199, r: 16, x2: 655, y2: 199, speed: 3.3 }
      ],
      door: { x: 725, y: 155, w: 36, h: 60 },
      key: { x: 275, y: 115 }
    },
    {
      chapter: 11, stage: 5, title: "Büyük Final",
      invert: false, gravityDir: 1, spawn: { x: 48, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 170, h: 60, type: "solid" },
        { x: 170, y: 340, w: 85, h: 60, type: "fall", delay: 2 },
        { x: 255, y: 340, w: 175, h: 60, type: "solid" },
        { x: 430, y: 220, w: 120, h: 180, type: "solid" },
        { x: 550, y: 340, w: 250, h: 60, type: "solid" },
        {
          x: 430, y: 40, w: 120, h: 55, type: "slide", crushes: true,
          triggerRect: { x: 440, y: 120, w: 100, h: 105 },
          targetX: 430, targetY: 165, speed: 5
        }
      ],
      springs: [
        { x: 350, y: 326, w: 40, h: 14, power: -14 },
        { x: 565, y: 326, w: 40, h: 14, power: -14 }
      ],
      saws: [
        { x: 615, y: 324, r: 16, x2: 715, y2: 324, speed: 3.1 }
      ],
      spikes: [
        {
          x: 715, y: 314, w: 34, h: 26, dir: "up", hidden: true,
          onlyAfterDoorWaypoint: 1
        }
      ],
      door: {
        x: 725, y: 280, w: 36, h: 60,
        runAway: {
          waypoints: [
            { triggerDist: 90, targetX: 60, targetY: 280, speed: 10.5 }
          ]
        }
      },
      key: null
    },

    // =========================================================================
    // GİZLİ ODA 13: KRALLIK KUTUSU (12/12 Altın Balık ile açılır)
    // =========================================================================
    {
      chapter: 12, stage: 1, title: "Krallık Kutusu",
      secret: true, invert: false, gravityDir: 1, spawn: { x: 46, y: 314 },
      platforms: [
        { x: 0, y: 340, w: 160, h: 60, type: "solid" },
        { x: 205, y: 295, w: 85, h: 18, type: "jumpSwap", swapGroup: 0 },
        { x: 335, y: 245, w: 85, h: 18, type: "jumpSwap", swapGroup: 1 },
        { x: 465, y: 340, w: 135, h: 60, type: "solid" },
        { x: 640, y: 215, w: 160, h: 185, type: "solid" }
      ],
      springs: [
        { x: 540, y: 326, w: 40, h: 14, power: -14.2 }
      ],
      fakeDoors: [
        { x: 490, y: 280, w: 36, h: 60 }
      ],
      spikes: [
        { x: 160, y: 382, w: 305, h: 18, dir: "up" },
        { x: 600, y: 382, w: 40, h: 18, dir: "up" }
      ],
      door: { x: 705, y: 155, w: 36, h: 60, golden: true },
      key: null
    }
  ];

  root.DoorRunner.CHAPTERS = CHAPTERS;
  root.DoorRunner.CHAPTER_COUNT = 12;
  root.DoorRunner.STAGES_PER_CHAPTER = 5;
  root.DoorRunner.LEVEL_BLUEPRINTS = BLUEPRINTS;
  root.DoorRunner.MAIN_LEVEL_COUNT = 60;
  root.DoorRunner.SECRET_STAGE_INDEX = 60;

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
      var wps = Array.isArray(p.waypoints) ? p.waypoints : null;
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
        triggerRect: p.triggerRect || null,
        triggerOnJump: !!p.triggerOnJump,
        crushes: !!p.crushes,
        targetX: p.targetX,
        targetY: p.targetY,
        waypoints: wps,
        waypointIndex: 0,
        waitTimer: 0
      };
    });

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
        onlyAfterDoorWaypoint: s.onlyAfterDoorWaypoint || 0,
        triggerOnJump: !!s.triggerOnJump,
        triggerRect: s.triggerRect || null,
        triggered: false,
        curX: startX,
        curY: startY,
        prevX: startX,
        prevY: startY,
        targetX: s.x,
        targetY: s.y,
        speed: s.speed || 5,
        slideTo: s.slideTo || null,
        slideDelay: s.slideDelay || 0,
        slideActive: false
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
        oneWay: !!saw.oneWay,
        done: false,
        followX: !!saw.followX,
        minX: saw.minX !== undefined ? saw.minX : 0,
        maxX: saw.maxX !== undefined ? saw.maxX : 800,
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
