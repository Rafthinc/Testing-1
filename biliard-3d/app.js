(() => {
  'use strict';

  const errorModal = document.getElementById('errorModal');
  if (typeof THREE === 'undefined') {
    errorModal.hidden = false;
    return;
  }

  // DOM refs
  const container = document.getElementById('sceneContainer');
  const modeSelect = document.getElementById('modeSelect');
  const settingsBtn = document.getElementById('settingsBtn');
  const topControls = document.getElementById('topControls');
  const camBtn = document.getElementById('camBtn');
  const camLabel = document.getElementById('camLabel');
  const orbitModeBtn = document.getElementById('orbitModeBtn');
  const orbitModeLabel = document.getElementById('orbitModeLabel');
  const orbitBtns = document.getElementById('orbitBtns');
  const orbitLeftBtn = document.getElementById('orbitLeftBtn');
  const orbitRightBtn = document.getElementById('orbitRightBtn');
  const guideBtn = document.getElementById('guideBtn');
  const guideLabel = document.getElementById('guideLabel');
  const soundBtn = document.getElementById('soundBtn');
  const newGameBtn = document.getElementById('newGameBtn');
  const playersBar = document.getElementById('playersBar');
  const calloutBanner = document.getElementById('calloutBanner');
  const hudBottom = document.getElementById('hudBottom');
  const turnBadge = document.getElementById('turnBadge');
  const statusSub = document.getElementById('statusSub');
  const powerFill = document.getElementById('powerFill');
  const powerPct = document.getElementById('powerPct');
  const shootBtn = document.getElementById('shootBtn');
  const winModal = document.getElementById('winModal');
  const winTitle = document.getElementById('winTitle');
  const winSubtitle = document.getElementById('winSubtitle');
  const winStats = document.getElementById('winStats');
  const rematchBtn = document.getElementById('rematchBtn');

  // Table dimensions (2:1 tournament ratio, oriented along X)
  const TABLE = {
    length: 3.4,         // X: -1.7 .. +1.7
    width: 1.7,          // Z: -0.85 .. +0.85
    halfL: 1.7,
    halfW: 0.85,
    ballR: 0.055,
    pocketR: 0.115,      // corner pocket capture radius
    sidePocketR: 0.105,  // middle side pocket capture radius
    railHeight: 0.082,
    railThick: 0.16,
  };

  // 6 Pockets (4 corners + 2 side)
  const POCKETS = [
    { x: -TABLE.halfL, z: -TABLE.halfW, r: TABLE.pocketR, side: false },
    { x: 0, z: -TABLE.halfW - 0.02, r: TABLE.sidePocketR, side: true },
    { x: TABLE.halfL, z: -TABLE.halfW, r: TABLE.pocketR, side: false },
    { x: -TABLE.halfL, z: TABLE.halfW, r: TABLE.pocketR, side: false },
    { x: 0, z: TABLE.halfW + 0.02, r: TABLE.sidePocketR, side: true },
    { x: TABLE.halfL, z: TABLE.halfW, r: TABLE.pocketR, side: false },
  ];

  // Standard pool ball colors (1-7 solid, 8 black, 9-15 striped)
  const BALL_COLORS = {
    0: '#f4f0e4',
    1: '#f0b81b',
    2: '#1f5ec7',
    3: '#d63031',
    4: '#6f32b8',
    5: '#f0711f',
    6: '#1f8a4c',
    7: '#8a2121',
    8: '#151517',
    9: '#f0b81b',
    10: '#1f5ec7',
    11: '#d63031',
    12: '#6f32b8',
    13: '#f0711f',
    14: '#1f8a4c',
    15: '#8a2121',
  };

  // Web Audio Synthesizer
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    cueStrike(power = 0.7) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190 + power * 120, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.06);
      gain.gain.setValueAtTime(0.14 + power * 0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    ballClick(intensity = 0.5) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const v = Math.min(0.24, Math.max(0.025, intensity * 0.22));
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1650 + Math.random() * 550, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.032);
      gain.gain.setValueAtTime(v, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.042);
    }

    cushion(intensity = 0.4) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.08);
      gain.gain.setValueAtTime(Math.min(0.15, intensity * 0.14), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    }

    pocket() {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.18);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => {
          const ac = this.ensure();
          if (!ac) return;
          const now = ac.currentTime;
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start(now);
          osc.stop(now + 0.36);
        }, i * 95);
      });
    }
  }

  const sfx = new SoundFX();

  // Three.js Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x09110d);
  scene.fog = new THREE.Fog(0x09110d, 7, 18);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 40);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  // Lights (classic pool hall overhead warm light)
  scene.add(new THREE.HemisphereLight(0xd9f0e4, 0x1a120c, 0.58));

  const mainLight = new THREE.SpotLight(0xfff4dc, 1.85, 16, Math.PI / 2.6, 0.52, 1);
  mainLight.position.set(0, 4.4, 0.15);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.set(2048, 2048);
  mainLight.shadow.bias = -0.0004;
  scene.add(mainLight);

  const rimLeft = new THREE.PointLight(0x3bd48c, 0.45, 9);
  rimLeft.position.set(-2.5, 1.4, -1.6);
  scene.add(rimLeft);

  const rimRight = new THREE.PointLight(0xe6b44c, 0.42, 9);
  rimRight.position.set(2.5, 1.4, 1.6);
  scene.add(rimRight);

  // Procedural felt texture
  function createFeltTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const g = c.getContext('2d');

    const grad = g.createRadialGradient(512, 256, 60, 512, 256, 600);
    grad.addColorStop(0, '#17824d');
    grad.addColorStop(0.75, '#0f683c');
    grad.addColorStop(1, '#0b512e');
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 512);

    // Subtle woven cloth micro-noise
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.045)';
      g.fillRect(x, y, 2, 2);
    }

    // Break line (baulk line on left quarter)
    g.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(256, 12);
    g.lineTo(256, 500);
    g.stroke();

    // Spots
    g.fillStyle = 'rgba(255,255,255,0.42)';
    [[256, 256], [768, 256]].forEach(([x, y]) => {
      g.beginPath();
      g.arc(x, y, 4.5, 0, Math.PI * 2);
      g.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  // Procedural ball texture (solid, 8-ball, striped)
  function createBallTexture(num) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    const col = BALL_COLORS[num] || '#ffffff';

    if (num === 0) {
      g.fillStyle = '#f6f2e8';
      g.fillRect(0, 0, 256, 128);
      // subtle tiny red training dot
      g.fillStyle = 'rgba(210, 45, 45, 0.45)';
      g.beginPath();
      g.arc(64, 64, 5, 0, Math.PI * 2);
      g.fill();
    } else if (num >= 9) {
      // Striped
      g.fillStyle = '#f5f1e4';
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = col;
      g.fillRect(0, 28, 256, 72);
    } else {
      // Solid / 8-ball
      g.fillStyle = col;
      g.fillRect(0, 0, 256, 128);
    }

    if (num > 0) {
      // Two opposing white circles with crisp numbers
      [64, 192].forEach((cx) => {
        g.fillStyle = '#f7f4ec';
        g.beginPath();
        g.arc(cx, 64, 21, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#111111';
        g.font = 'bold 23px Arial, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(String(num), cx, 66);
      });
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  // Build table geometry
  const feltMat = new THREE.MeshStandardMaterial({
    map: createFeltTexture(),
    roughness: 0.88,
    metalness: 0.02,
  });
  const felt = new THREE.Mesh(new THREE.BoxGeometry(TABLE.length + 0.08, 0.14, TABLE.width + 0.08), feltMat);
  felt.position.set(0, -0.07, 0);
  felt.receiveShadow = true;
  scene.add(felt);

  // Dark base skirt under table
  const skirt = new THREE.Mesh(
    new THREE.BoxGeometry(TABLE.length + TABLE.railThick * 2 + 0.04, 0.28, TABLE.width + TABLE.railThick * 2 + 0.04),
    new THREE.MeshStandardMaterial({ color: 0x26150c, roughness: 0.55, metalness: 0.12 })
  );
  skirt.position.set(0, -0.22, 0);
  scene.add(skirt);

  // Mahogany rails around edges
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4f2a15, roughness: 0.32, metalness: 0.15 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x0d5c35, roughness: 0.65, metalness: 0.04 });

  // Outer wooden frame rails
  const topWood = new THREE.Mesh(new THREE.BoxGeometry(TABLE.length + TABLE.railThick * 2, TABLE.railHeight + 0.015, TABLE.railThick), woodMat);
  topWood.position.set(0, TABLE.railHeight / 2 - 0.01, -(TABLE.halfW + TABLE.railThick / 2));
  topWood.castShadow = true;
  topWood.receiveShadow = true;
  scene.add(topWood);

  const botWood = topWood.clone();
  botWood.position.z = TABLE.halfW + TABLE.railThick / 2;
  scene.add(botWood);

  const leftWood = new THREE.Mesh(new THREE.BoxGeometry(TABLE.railThick, TABLE.railHeight + 0.015, TABLE.width + TABLE.railThick * 2), woodMat);
  leftWood.position.set(-(TABLE.halfL + TABLE.railThick / 2), TABLE.railHeight / 2 - 0.01, 0);
  leftWood.castShadow = true;
  leftWood.receiveShadow = true;
  scene.add(leftWood);

  const rightWood = leftWood.clone();
  rightWood.position.x = TABLE.halfL + TABLE.railThick / 2;
  scene.add(rightWood);

  // Inner cushion strips
  const cushLenSide = TABLE.halfL - 0.15;
  [-1, 1].forEach((sz) => {
    [-1, 1].forEach((sx) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(cushLenSide, TABLE.railHeight * 0.72, 0.055), cushionMat);
      c.position.set(sx * (TABLE.halfL / 2 + 0.02), TABLE.railHeight * 0.36, sz * (TABLE.halfW + 0.02));
      c.receiveShadow = true;
      scene.add(c);
    });
  });
  [-1, 1].forEach((sx) => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.055, TABLE.railHeight * 0.72, TABLE.width - 0.24), cushionMat);
    c.position.set(sx * (TABLE.halfL + 0.02), TABLE.railHeight * 0.36, 0);
    c.receiveShadow = true;
    scene.add(c);
  });

  // Brass corner caps & pocket cups
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a442, roughness: 0.28, metalness: 0.8 });
  const pocketMat = new THREE.MeshBasicMaterial({ color: 0x050506 });

  POCKETS.forEach((pk) => {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(pk.r * 0.92, pk.r * 0.82, 0.06, 24), pocketMat);
    hole.position.set(pk.x, -0.025, pk.z);
    scene.add(hole);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(pk.r * 0.96, 0.018, 10, 24), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(pk.x, 0.01, pk.z);
    scene.add(rim);
  });

  // Cue stick mesh
  const cueGroup = new THREE.Group();
  const cueShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0085, 0.018, 1.38, 16),
    new THREE.MeshStandardMaterial({ color: 0xe3c08d, roughness: 0.35 })
  );
  cueShaft.rotation.z = Math.PI / 2;
  cueShaft.position.x = -0.69 - TABLE.ballR - 0.02;
  cueShaft.castShadow = true;
  cueGroup.add(cueShaft);

  const cueWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0155, 0.0185, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.65 })
  );
  cueWrap.rotation.z = Math.PI / 2;
  cueWrap.position.x = -1.16 - TABLE.ballR - 0.02;
  cueGroup.add(cueWrap);

  const cueTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0085, 0.0085, 0.025, 12),
    new THREE.MeshStandardMaterial({ color: 0x2b6cb0, roughness: 0.9 })
  );
  cueTip.rotation.z = Math.PI / 2;
  cueTip.position.x = -TABLE.ballR - 0.01;
  cueGroup.add(cueTip);
  scene.add(cueGroup);

  // Aiming guide visuals (line + ghost ball + object/deflection vectors)
  const aimLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const aimLineMat = new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.07, gapSize: 0.045, transparent: true, opacity: 0.85 });
  const aimLine = new THREE.Line(aimLineGeo, aimLineMat);
  scene.add(aimLine);

  const ghostBall = new THREE.Mesh(
    new THREE.RingGeometry(TABLE.ballR * 0.82, TABLE.ballR * 1.0, 28),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  ghostBall.rotation.x = -Math.PI / 2;
  ghostBall.position.y = 0.005;
  scene.add(ghostBall);

  const objLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const objLine = new THREE.Line(objLineGeo, new THREE.LineBasicMaterial({ color: 0xf3c862, transparent: true, opacity: 0.9 }));
  scene.add(objLine);

  const defLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const defLine = new THREE.Line(defLineGeo, new THREE.LineBasicMaterial({ color: 0x7eeeff, transparent: true, opacity: 0.7 }));
  scene.add(defLine);

  // Ball mesh creation
  const ballGeo = new THREE.SphereGeometry(TABLE.ballR, 28, 20);
  const balls = [];

  function initBalls() {
    balls.forEach((b) => scene.remove(b.mesh));
    balls.length = 0;

    // Create 0..15
    for (let num = 0; num <= 15; num++) {
      const mat = new THREE.MeshStandardMaterial({
        map: createBallTexture(num),
        roughness: 0.14,
        metalness: 0.12,
      });
      const mesh = new THREE.Mesh(ballGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      balls.push({
        num,
        mesh,
        x: 0,
        z: 0,
        y: TABLE.ballR,
        vx: 0,
        vz: 0,
        potted: false,
        sinking: false,
      });
    }

    rackBalls();
  }

  function rackBalls() {
    const cue = balls[0];
    cue.x = -TABLE.halfL * 0.5;
    cue.z = 0;
    cue.y = TABLE.ballR;
    cue.vx = 0;
    cue.vz = 0;
    cue.potted = false;
    cue.sinking = false;
    cue.mesh.visible = true;
    cue.mesh.scale.setScalar(1);
    cue.mesh.position.set(cue.x, cue.y, cue.z);

    // Classic 8-ball triangle rack order (8 in center, one solid & one stripe in back corners)
    const rackOrder = [
      1,
      9, 2,
      3, 8, 10,
      11, 4, 12, 5,
      6, 13, 14, 7, 15,
    ];
    const footX = TABLE.halfL * 0.48;
    const dx = TABLE.ballR * Math.sqrt(3) * 1.03;
    const dz = TABLE.ballR * 2.04;
    let idx = 0;

    for (let row = 0; row < 5; row++) {
      for (let col = 0; col <= row; col++) {
        const num = rackOrder[idx++];
        const b = balls[num];
        b.x = footX + row * dx;
        b.z = (col - row / 2) * dz;
        b.y = TABLE.ballR;
        b.vx = 0;
        b.vz = 0;
        b.potted = false;
        b.sinking = false;
        b.mesh.visible = true;
        b.mesh.scale.setScalar(1);
        b.mesh.position.set(b.x, b.y, b.z);
        b.mesh.rotation.set(0, -Math.PI / 2, 0);
      }
    }
  }

  // Game state
  const state = {
    mode: 'bot-medium', // 'bot-easy' | 'bot-medium' | 'bot-hard' | 'pvp' | 'practice'
    camMode: '3d',      // '3d' | 'top'
    showGuide: true,
    players: [],
    currentPlayerIdx: 0,
    phase: 'aim',       // 'aim' | 'rolling' | 'placeCue' | 'bot' | 'gameover'
    aimAngle: 0,        // radians, 0 = +X toward rack
    charging: false,
    power: 0,
    powerDir: 1,
    orbitYaw: 0,        // camera offset angle in 3D mode
    shotsTaken: 0,
    turnPotted: [],
    turnFirstHit: null,
    turnScratched: false,
    calloutTimer: null,
    botTimer: null,
    isOrbiting: false,
    lastOrbitX: 0,
    touchOrbitMode: false,
    orbitHoldDir: 0, // -1 left, +1 right, 0 none
    activeTouches: new Map(),
    lastTwoTouchX: null,
    raycaster: new THREE.Raycaster(),
    feltPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -TABLE.ballR),
    intersectPt: new THREE.Vector3(),
  };

  function currentPlayer() {
    return state.players[state.currentPlayerIdx];
  }

  function ballGroup(num) {
    if (num >= 1 && num <= 7) return 'solid';
    if (num >= 9 && num <= 15) return 'stripe';
    if (num === 8) return 'eight';
    return 'cue';
  }

  function showCallout(text, isFoul = false, ms = 1400) {
    if (state.calloutTimer) clearTimeout(state.calloutTimer);
    calloutBanner.textContent = text;
    calloutBanner.className = `callout-banner${isFoul ? ' foul' : ''}`;
    calloutBanner.hidden = false;
    state.calloutTimer = setTimeout(() => {
      calloutBanner.hidden = true;
    }, ms);
  }

  function newGame() {
    if (state.botTimer) {
      clearTimeout(state.botTimer);
      state.botTimer = null;
    }
    winModal.hidden = true;

    const p1 = { name: 'Jucător 1', isBot: false, group: null, shots: 0, potted: 0 };
    const players = [p1];
    if (state.mode === 'pvp') {
      players.push({ name: 'Jucător 2', isBot: false, group: null, shots: 0, potted: 0 });
    } else if (state.mode.startsWith('bot-')) {
      const label = state.mode === 'bot-easy' ? 'Bot (Ușor)' : state.mode === 'bot-hard' ? 'Bot (Greu)' : 'Bot (Mediu)';
      players.push({ name: label, isBot: true, group: null, shots: 0, potted: 0 });
    }

    state.players = players;
    state.currentPlayerIdx = 0;
    state.phase = 'aim';
    state.aimAngle = 0;
    state.charging = false;
    state.power = 0;
    state.orbitYaw = 0;
    state.shotsTaken = 0;
    state.turnPotted = [];
    state.turnFirstHit = null;
    state.turnScratched = false;

    initBalls();
    updatePowerUI(0);
    renderPlayersBar();
    updateHudStatus();
  }

  function remainingInGroup(group) {
    return balls.filter((b) => !b.potted && ballGroup(b.num) === group).length;
  }

  function renderPlayersBar() {
    playersBar.innerHTML = state.players.map((p, idx) => {
      const isAct = idx === state.currentPlayerIdx && state.phase !== 'gameover';
      const grpLabel = state.mode === 'practice'
        ? 'Antrenament'
        : p.group === 'solid'
          ? 'Pline (1–7)'
          : p.group === 'stripe'
            ? 'Dungate (9–15)'
            : 'Liber';

      let ballList = [];
      if (state.mode === 'practice') {
        ballList = balls.slice(1).map((b) => b.num);
      } else if (p.group === 'solid') {
        ballList = [1, 2, 3, 4, 5, 6, 7];
        if (remainingInGroup('solid') === 0) ballList.push(8);
      } else if (p.group === 'stripe') {
        ballList = [9, 10, 11, 12, 13, 14, 15];
        if (remainingInGroup('stripe') === 0) ballList.push(8);
      }

      const miniHtml = ballList.map((n) => {
        const b = balls[n];
        const col = BALL_COLORS[n];
        const striped = n >= 9;
        const eight = n === 8;
        const cls = `mini-ball${striped ? ' striped' : ''}${eight ? ' eight' : ''}${b.potted ? ' potted' : ''}`;
        const style = striped ? `--stripe-color:${col}` : `background:${col}`;
        return `<div class="${cls}" style="${style}"><span>${n}</span></div>`;
      }).join('');

      return `
        <div class="player-pill ${isAct ? 'active' : ''}">
          <div class="p-head">
            <span>${p.name}</span>
            <span class="p-group">${grpLabel}</span>
          </div>
          <div class="p-balls">${miniHtml}</div>
        </div>
      `;
    }).join('');
  }

  function updateHudStatus() {
    const p = currentPlayer();
    const isLocked = state.phase === 'rolling' || state.phase === 'bot' || state.phase === 'gameover' || (p && p.isBot);
    hudBottom.classList.toggle('disabled', isLocked);

    if (state.phase === 'gameover') {
      turnBadge.textContent = 'Final';
      statusSub.textContent = 'Apasă „Joc nou” pentru o nouă partidă';
    } else if (p.isBot) {
      turnBadge.textContent = `${p.name}`;
      statusSub.textContent = 'Botul pregătește lovitura...';
    } else if (state.phase === 'placeCue') {
      turnBadge.textContent = `Bilă în mână · ${p.name}`;
      statusSub.textContent = 'Dă click pe masă ca să plasezi bila albă';
    } else if (state.phase === 'rolling') {
      turnBadge.textContent = 'În mișcare...';
      statusSub.textContent = 'Așteaptă oprirea bilelor';
    } else {
      turnBadge.textContent = `Rândul: ${p.name}`;
      statusSub.textContent = state.touchOrbitMode
        ? 'Trage pe ecran pentru a roti masa · Apasă „Gest” pentru țintire'
        : 'Țintește pe masă · 2 degete / ⟲ ⟳ pentru rotire · Ține LOVEȘTE / Space';
    }
    orbitBtns.hidden = false;
    orbitModeBtn.hidden = false;
  }

  function updatePowerUI(pwr) {
    const pct = Math.round(pwr * 100);
    powerFill.style.width = `${pct}%`;
    powerPct.textContent = `${pct}%`;
  }

  // Exact raycast against balls & cushions for the aiming guide
  function computeAimPreview() {
    const cue = balls[0];
    const dirX = Math.cos(state.aimAngle);
    const dirZ = Math.sin(state.aimAngle);
    let bestT = Infinity;
    let hitBall = null;

    // Ball-ball sweep test (radius sum = 2 * ballR)
    const sumR = TABLE.ballR * 2;
    for (let i = 1; i < balls.length; i++) {
      const b = balls[i];
      if (b.potted || b.sinking) continue;
      const ocX = b.x - cue.x;
      const ocZ = b.z - cue.z;
      const proj = ocX * dirX + ocZ * dirZ;
      if (proj <= 0) continue;
      const perpSq = ocX * ocX + ocZ * ocZ - proj * proj;
      if (perpSq > sumR * sumR) continue;
      const thc = Math.sqrt(sumR * sumR - perpSq);
      const t = proj - thc;
      if (t > 0.001 && t < bestT) {
        bestT = t;
        hitBall = b;
      }
    }

    // Cushion bounds fallback
    const minX = -TABLE.halfL + TABLE.ballR;
    const maxX = TABLE.halfL - TABLE.ballR;
    const minZ = -TABLE.halfW + TABLE.ballR;
    const maxZ = TABLE.halfW - TABLE.ballR;
    let tWall = Infinity;
    if (dirX > 0.0001) tWall = Math.min(tWall, (maxX - cue.x) / dirX);
    if (dirX < -0.0001) tWall = Math.min(tWall, (minX - cue.x) / dirX);
    if (dirZ > 0.0001) tWall = Math.min(tWall, (maxZ - cue.z) / dirZ);
    if (dirZ < -0.0001) tWall = Math.min(tWall, (minZ - cue.z) / dirZ);

    const dist = Math.min(bestT, tWall);
    const gx = cue.x + dirX * dist;
    const gz = cue.z + dirZ * dist;
    return { gx, gz, hitBall: bestT < tWall ? hitBall : null, dirX, dirZ };
  }

  function updateCueAndGuides() {
    const cue = balls[0];
    const show = state.phase === 'aim' && !cue.potted && !currentPlayer()?.isBot;
    cueGroup.visible = show;

    if (show) {
      const pull = state.charging ? state.power * 0.42 : 0.04;
      cueGroup.position.set(
        cue.x - Math.cos(state.aimAngle) * pull,
        TABLE.ballR + 0.025,
        cue.z - Math.sin(state.aimAngle) * pull
      );
      cueGroup.rotation.set(0, -state.aimAngle, -0.075);
    }

    const showG = show && state.showGuide;
    aimLine.visible = showG;
    ghostBall.visible = showG;
    objLine.visible = false;
    defLine.visible = false;

    if (showG) {
      const p = computeAimPreview();
      const attr = aimLine.geometry.attributes.position;
      attr.setXYZ(0, cue.x, TABLE.ballR + 0.004, cue.z);
      attr.setXYZ(1, p.gx, TABLE.ballR + 0.004, p.gz);
      attr.needsUpdate = true;
      aimLine.computeLineDistances();

      ghostBall.position.set(p.gx, 0.006, p.gz);

      if (p.hitBall) {
        const nx = p.hitBall.x - p.gx;
        const nz = p.hitBall.z - p.gz;
        const nLen = Math.hypot(nx, nz) || 1;
        const unx = nx / nLen;
        const unz = nz / nLen;

        // Object ball path
        const oAttr = objLine.geometry.attributes.position;
        oAttr.setXYZ(0, p.hitBall.x, TABLE.ballR + 0.004, p.hitBall.z);
        oAttr.setXYZ(1, p.hitBall.x + unx * 0.48, TABLE.ballR + 0.004, p.hitBall.z + unz * 0.48);
        oAttr.needsUpdate = true;
        objLine.visible = true;

        // Cue ball deflection tangent
        const dot = p.dirX * unx + p.dirZ * unz;
        const tx = p.dirX - dot * unx;
        const tz = p.dirZ - dot * unz;
        const tLen = Math.hypot(tx, tz);
        if (tLen > 0.08) {
          const dAttr = defLine.geometry.attributes.position;
          dAttr.setXYZ(0, p.gx, TABLE.ballR + 0.004, p.gz);
          dAttr.setXYZ(1, p.gx + (tx / tLen) * 0.34, TABLE.ballR + 0.004, p.gz + (tz / tLen) * 0.34);
          dAttr.needsUpdate = true;
          defLine.visible = true;
        }
      }
    }
  }

  function strikeCueBall(angleRad, powerNorm) {
    sfx.ensure();
    const cue = balls[0];
    const pwr = Math.max(0.14, Math.min(1, powerNorm));
    const speed = 1.6 + pwr * 5.9;
    cue.vx = Math.cos(angleRad) * speed;
    cue.vz = Math.sin(angleRad) * speed;

    state.turnPotted = [];
    state.turnFirstHit = null;
    state.turnScratched = false;
    state.shotsTaken += 1;
    currentPlayer().shots += 1;
    state.phase = 'rolling';
    sfx.cueStrike(pwr);
    updatePowerUI(0);
    updateHudStatus();
  }

  // Physics simulation step
  function stepPhysics(dt) {
    const damping = Math.exp(-0.92 * dt); // smooth felt rolling resistance
    const minX = -TABLE.halfL + TABLE.ballR;
    const maxX = TABLE.halfL - TABLE.ballR;
    const minZ = -TABLE.halfW + TABLE.ballR;
    const maxZ = TABLE.halfW - TABLE.ballR;

    // Move balls & check pockets / cushions
    for (const b of balls) {
      if (b.potted) continue;

      if (b.sinking) {
        b.y -= 0.9 * dt;
        b.mesh.scale.multiplyScalar(Math.max(0.1, 1 - dt * 5));
        b.mesh.position.set(b.x, b.y, b.z);
        if (b.y < -0.18) {
          b.sinking = false;
          b.potted = true;
          b.mesh.visible = false;
          b.vx = 0;
          b.vz = 0;
        }
        continue;
      }

      b.x += b.vx * dt;
      b.z += b.vz * dt;

      // True 3D rolling rotation
      const spd = Math.hypot(b.vx, b.vz);
      if (spd > 0.002) {
        const axis = new THREE.Vector3(b.vz / spd, 0, -b.vx / spd);
        const angle = (spd * dt) / TABLE.ballR;
        b.mesh.rotateOnWorldAxis(axis, angle);
      }

      b.vx *= damping;
      b.vz *= damping;
      if (Math.hypot(b.vx, b.vz) < 0.018) {
        b.vx = 0;
        b.vz = 0;
      }

      // Check pocket capture
      let caught = false;
      for (const pk of POCKETS) {
        const dist = Math.hypot(b.x - pk.x, b.z - pk.z);
        if (dist < pk.r) {
          caught = true;
          b.sinking = true;
          b.x = pk.x;
          b.z = pk.z;
          b.vx = 0;
          b.vz = 0;
          sfx.pocket();
          if (b.num === 0) {
            state.turnScratched = true;
          } else {
            state.turnPotted.push(b.num);
          }
          break;
        }
      }
      if (caught) continue;

      // Cushion bounces (avoid blocking pocket mouths)
      const nearSideMouth = Math.abs(b.x) < 0.09;
      if (b.x < minX) {
        b.x = minX;
        b.vx = Math.abs(b.vx) * 0.82;
        sfx.cushion(Math.abs(b.vx) / 5);
      } else if (b.x > maxX) {
        b.x = maxX;
        b.vx = -Math.abs(b.vx) * 0.82;
        sfx.cushion(Math.abs(b.vx) / 5);
      }
      if (!nearSideMouth) {
        if (b.z < minZ) {
          b.z = minZ;
          b.vz = Math.abs(b.vz) * 0.82;
          sfx.cushion(Math.abs(b.vz) / 5);
        } else if (b.z > maxZ) {
          b.z = maxZ;
          b.vz = -Math.abs(b.vz) * 0.82;
          sfx.cushion(Math.abs(b.vz) / 5);
        }
      }

      b.mesh.position.set(b.x, b.y, b.z);
    }

    // Ball-Ball elastic collisions
    const sumR = TABLE.ballR * 2;
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      if (a.potted || a.sinking) continue;
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        if (b.potted || b.sinking) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        if (dist < sumR && dist > 0.0001) {
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = (sumR - dist) * 0.5;
          a.x -= nx * overlap;
          a.z -= nz * overlap;
          b.x += nx * overlap;
          b.z += nz * overlap;

          const rvx = b.vx - a.vx;
          const rvz = b.vz - a.vz;
          const velAlongNormal = rvx * nx + rvz * nz;
          if (velAlongNormal < 0) {
            const imp = -velAlongNormal * 0.96; // lively billiard elasticity
            a.vx -= nx * imp;
            a.vz -= nz * imp;
            b.vx += nx * imp;
            b.vz += nz * imp;

            if (a.num === 0 && state.turnFirstHit === null) state.turnFirstHit = b.num;
            if (b.num === 0 && state.turnFirstHit === null) state.turnFirstHit = a.num;

            sfx.ballClick(Math.abs(velAlongNormal) / 4.2);
          }
        }
      }
    }
  }

  function allBallsStopped() {
    for (const b of balls) {
      if (b.sinking) return false;
      if (!b.potted && Math.hypot(b.vx, b.vz) > 0.01) return false;
    }
    return true;
  }

  function respawnCueBall() {
    const cue = balls[0];
    cue.potted = false;
    cue.sinking = false;
    cue.vx = 0;
    cue.vz = 0;
    cue.x = -TABLE.halfL * 0.5;
    cue.z = 0;
    cue.y = TABLE.ballR;
    cue.mesh.visible = true;
    cue.mesh.scale.setScalar(1);
    cue.mesh.position.set(cue.x, cue.y, cue.z);
  }

  function endTurn() {
    const p = currentPlayer();
    const opp = state.players[(state.currentPlayerIdx + 1) % state.players.length];

    // Practice mode: just keep playing!
    if (state.mode === 'practice') {
      if (state.turnScratched) {
        respawnCueBall();
        showCallout('BILĂ ALBĂ!', true, 900);
      }
      if (state.turnPotted.length > 0) {
        p.potted += state.turnPotted.length;
      }
      const remaining = balls.slice(1).filter((b) => !b.potted).length;
      if (remaining === 0) {
        winTitle.textContent = 'Masă curățată!';
        winSubtitle.textContent = `Ai băgat toate bilele în ${p.shots} lovituri.`;
        winStats.innerHTML = `
          <div class="modal-stat"><span>Lovituri</span><strong>${p.shots}</strong></div>
          <div class="modal-stat"><span>Bile băgate</span><strong>${p.potted}</strong></div>
        `;
        sfx.fanfare();
        winModal.hidden = false;
        state.phase = 'gameover';
      } else {
        state.phase = 'aim';
      }
      renderPlayersBar();
      updateHudStatus();
      return;
    }

    // Standard 8-ball rules
    const pottedEight = state.turnPotted.includes(8);
    if (pottedEight) {
      const ownLeft = p.group ? remainingInGroup(p.group) : 7;
      if (ownLeft === 0 && !state.turnScratched) {
        showWin(p, `${p.name} a băgat corect bila 8!`);
      } else {
        showWin(opp, state.turnScratched ? 'Fault pe bila 8!' : 'Bila 8 a fost băgată prea devreme!');
      }
      return;
    }

    // Assign groups on first valid pot
    let foul = false;
    if (state.turnScratched) {
      foul = true;
      showCallout('FAULT! BILĂ ÎN MÂNĂ', true, 1450);
    } else if (state.turnFirstHit === null) {
      foul = true;
      showCallout('FAULT!', true, 1100);
    } else if (p.group) {
      const hitGrp = ballGroup(state.turnFirstHit);
      const ownLeft = remainingInGroup(p.group);
      const legalHit = ownLeft === 0 ? hitGrp === 'eight' : hitGrp === p.group;
      if (!legalHit) {
        foul = true;
        showCallout('FAULT! ALT GRUP', true, 1300);
      }
    }

    if (!foul && !p.group && state.turnPotted.length > 0) {
      const firstPot = state.turnPotted[0];
      const grp = ballGroup(firstPot);
      if (grp === 'solid' || grp === 'stripe') {
        p.group = grp;
        opp.group = grp === 'solid' ? 'stripe' : 'solid';
        showCallout(grp === 'solid' ? `${p.name}: PLINE` : `${p.name}: DUNGATE`, false, 1500);
      }
    }

    let keepTurn = false;
    if (!foul && state.turnPotted.length > 0) {
      p.potted += state.turnPotted.length;
      if (p.group) {
        keepTurn = state.turnPotted.some((n) => ballGroup(n) === p.group);
      } else {
        keepTurn = true;
      }
    }

    if (foul) {
      if (state.turnScratched) respawnCueBall();
      state.currentPlayerIdx = (state.currentPlayerIdx + 1) % state.players.length;
      renderPlayersBar();
      const nextP = currentPlayer();
      if (nextP.isBot) {
        state.phase = 'bot';
        updateHudStatus();
        state.botTimer = setTimeout(doBotShot, 950);
      } else {
        state.phase = state.turnScratched ? 'placeCue' : 'aim';
        updateHudStatus();
      }
      return;
    }

    if (!keepTurn) {
      state.currentPlayerIdx = (state.currentPlayerIdx + 1) % state.players.length;
    }

    renderPlayersBar();
    const nextP = currentPlayer();
    if (nextP.isBot) {
      state.phase = 'bot';
      updateHudStatus();
      state.botTimer = setTimeout(doBotShot, 850);
    } else {
      state.phase = 'aim';
      updateHudStatus();
    }
  }

  function showWin(winner, subtitle) {
    state.phase = 'gameover';
    renderPlayersBar();
    updateHudStatus();
    sfx.fanfare();
    winTitle.textContent = `${winner.name} a câștigat!`;
    winSubtitle.textContent = subtitle;
    winStats.innerHTML = `
      <div class="modal-stat"><span>Lovituri</span><strong>${winner.shots}</strong></div>
      <div class="modal-stat"><span>Bile băgate</span><strong>${winner.potted}</strong></div>
    `;
    winModal.hidden = false;
  }

  // Bot AI shot selector
  function doBotShot() {
    if (state.phase === 'gameover' || !currentPlayer().isBot) return;
    const bot = currentPlayer();
    const cue = balls[0];

    let candidates = [];
    if (!bot.group) {
      candidates = balls.filter((b) => b.num > 0 && b.num !== 8 && !b.potted);
    } else if (remainingInGroup(bot.group) > 0) {
      candidates = balls.filter((b) => !b.potted && ballGroup(b.num) === bot.group);
    } else {
      candidates = [balls[8]].filter((b) => !b.potted);
    }

    if (candidates.length === 0) {
      state.phase = 'aim';
      updateHudStatus();
      return;
    }

    let bestAngle = 0;
    let bestScore = -Infinity;
    let bestPower = 0.65;

    for (const target of candidates) {
      for (const pk of POCKETS) {
        const vx = pk.x - target.x;
        const vz = pk.z - target.z;
        const pDist = Math.hypot(vx, vz) || 1;
        const ux = vx / pDist;
        const uz = vz / pDist;

        // Ghost cue ball impact point behind target
        const gx = target.x - ux * (TABLE.ballR * 2);
        const gz = target.z - uz * (TABLE.ballR * 2);
        const cx = gx - cue.x;
        const cz = gz - cue.z;
        const cDist = Math.hypot(cx, cz) || 1;
        const cuX = cx / cDist;
        const cuZ = cz / cDist;

        const align = cuX * ux + cuZ * uz; // 1 = straight in
        if (align < 0.25) continue;

        const score = align * 2.2 - pDist * 0.35 - cDist * 0.25;
        if (score > bestScore) {
          bestScore = score;
          bestAngle = Math.atan2(cz, cx);
          bestPower = Math.min(0.88, Math.max(0.42, 0.38 + (cDist + pDist) * 0.16));
        }
      }
    }

    if (bestScore === -Infinity) {
      // Fallback: aim straight at first candidate
      const t = candidates[0];
      bestAngle = Math.atan2(t.z - cue.z, t.x - cue.x);
      bestPower = 0.72;
    }

    const jitter = state.mode === 'bot-easy' ? 0.11 : state.mode === 'bot-hard' ? 0.012 : 0.045;
    bestAngle += (Math.random() * 2 - 1) * jitter;
    state.aimAngle = bestAngle;
    strikeCueBall(bestAngle, bestPower);
  }

  // Input handlers
  function pointerToFelt(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    state.raycaster.setFromCamera(ndc, camera);
    const hit = state.raycaster.ray.intersectPlane(state.feltPlane, state.intersectPt);
    return hit ? { x: hit.x, z: hit.z } : null;
  }

  renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

  function cancelCharge() {
    if (!state.charging) return;
    state.charging = false;
    shootBtn.classList.remove('charging');
    state.power = 0;
    updatePowerUI(0);
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') {
      if (state.activeTouches.has(e.pointerId)) {
        state.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      // Two-finger drag always orbits the table smoothly in both 3D and 2D modes
      if (state.activeTouches.size >= 2) {
        const pts = Array.from(state.activeTouches.values());
        const midX = (pts[0].x + pts[1].x) / 2;
        if (state.lastTwoTouchX !== null) {
          state.orbitYaw -= (midX - state.lastTwoTouchX) * 0.01;
        }
        state.lastTwoTouchX = midX;
        return;
      }
      // Single-finger drag in "Rotește" mode orbits the table in both 3D and 2D modes
      if (state.touchOrbitMode) {
        const dx = e.clientX - state.lastOrbitX;
        state.lastOrbitX = e.clientX;
        state.orbitYaw -= dx * 0.01;
        return;
      }
    }

    if (state.isOrbiting) {
      const dx = e.clientX - state.lastOrbitX;
      state.lastOrbitX = e.clientX;
      state.orbitYaw -= dx * 0.008;
      return;
    }

    if (currentPlayer()?.isBot) return;
    const pt = pointerToFelt(e);
    if (!pt) return;

    if (state.phase === 'placeCue') {
      const cue = balls[0];
      cue.x = Math.max(-TABLE.halfL + TABLE.ballR + 0.05, Math.min(TABLE.halfL - TABLE.ballR - 0.05, pt.x));
      cue.z = Math.max(-TABLE.halfW + TABLE.ballR + 0.05, Math.min(TABLE.halfW - TABLE.ballR - 0.05, pt.z));
      cue.mesh.position.set(cue.x, TABLE.ballR, cue.z);
    } else if (state.phase === 'aim' && !state.charging) {
      const cue = balls[0];
      state.aimAngle = Math.atan2(pt.z - cue.z, pt.x - cue.x);
    }
  });

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      state.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (state.activeTouches.size >= 2) {
        cancelCharge();
        const pts = Array.from(state.activeTouches.values());
        state.lastTwoTouchX = (pts[0].x + pts[1].x) / 2;
        return;
      }
      state.lastOrbitX = e.clientX;
      if (state.touchOrbitMode) {
        return;
      }
      sfx.ensure();
      if (state.phase === 'placeCue' && !currentPlayer()?.isBot) {
        const pt = pointerToFelt(e);
        if (pt) {
          const cue = balls[0];
          cue.x = Math.max(-TABLE.halfL + TABLE.ballR + 0.05, Math.min(TABLE.halfL - TABLE.ballR - 0.05, pt.x));
          cue.z = Math.max(-TABLE.halfW + TABLE.ballR + 0.05, Math.min(TABLE.halfW - TABLE.ballR - 0.05, pt.z));
          cue.mesh.position.set(cue.x, TABLE.ballR, cue.z);
          const overlaps = balls.some((b) => b.num !== 0 && !b.potted && Math.hypot(b.x - cue.x, b.z - cue.z) < TABLE.ballR * 2.05);
          if (!overlaps) {
            state.phase = 'aim';
            updateHudStatus();
          }
        }
        return;
      }
      // On touch, single finger aims cleanly instead of firing accidentally
      if (state.phase === 'aim' && !currentPlayer()?.isBot) {
        const pt = pointerToFelt(e);
        if (pt) {
          const cue = balls[0];
          state.aimAngle = Math.atan2(pt.z - cue.z, pt.x - cue.x);
        }
      }
      return;
    }

    if (e.button === 2) {
      state.isOrbiting = true;
      state.lastOrbitX = e.clientX;
      return;
    }
    if (e.button !== 0 || currentPlayer()?.isBot) return;
    sfx.ensure();

    if (state.phase === 'placeCue') {
      const cue = balls[0];
      // Prevent overlapping another ball
      const overlaps = balls.some((b) => b.num !== 0 && !b.potted && Math.hypot(b.x - cue.x, b.z - cue.z) < TABLE.ballR * 2.05);
      if (!overlaps) {
        state.phase = 'aim';
        updateHudStatus();
      }
      return;
    }

    if (state.phase === 'aim') {
      beginCharge();
    }
  });

  function clearTouchPointer(e) {
    if (e.pointerType === 'touch') {
      state.activeTouches.delete(e.pointerId);
      if (state.activeTouches.size < 2) {
        state.lastTwoTouchX = null;
      }
    }
  }

  window.addEventListener('pointerup', (e) => {
    clearTouchPointer(e);
    if (e.button === 2) {
      state.isOrbiting = false;
      return;
    }
    releaseCharge();
  });

  window.addEventListener('pointercancel', clearTouchPointer);

  function beginCharge() {
    if (state.phase !== 'aim' || currentPlayer()?.isBot || state.charging) return;
    state.charging = true;
    state.power = 0.08;
    state.powerDir = 1;
    shootBtn.classList.add('charging');
  }

  function releaseCharge() {
    if (!state.charging) return;
    state.charging = false;
    shootBtn.classList.remove('charging');
    if (state.power >= 0.06) {
      strikeCueBall(state.aimAngle, state.power);
    } else {
      updatePowerUI(0);
    }
  }

  shootBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    sfx.ensure();
    beginCharge();
  });

  window.addEventListener('keydown', (e) => {
    if (currentPlayer()?.isBot || state.phase !== 'aim') return;
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      beginCharge();
    } else if (e.code === 'KeyQ') {
      state.orbitYaw += 0.12;
    } else if (e.code === 'KeyE') {
      state.orbitYaw -= 0.12;
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      state.aimAngle -= 0.025;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      state.aimAngle += 0.025;
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') releaseCharge();
  });

  // Top controls
  modeSelect.addEventListener('change', () => {
    state.mode = modeSelect.value;
    newGame();
  });

  function setSettingsOpen(open) {
    topControls.classList.toggle('collapsed', !open);
    settingsBtn.classList.toggle('open', open);
    settingsBtn.setAttribute('aria-expanded', String(open));
  }

  settingsBtn.addEventListener('click', () => {
    const isCollapsed = topControls.classList.contains('collapsed');
    setSettingsOpen(isCollapsed);
  });

  // Start collapsed on narrow/mobile screens so menus never overlap players bar
  setSettingsOpen(window.innerWidth > 780);

  camBtn.addEventListener('click', () => {
    state.camMode = state.camMode === '3d' ? 'top' : '3d';
    camLabel.textContent = state.camMode === '3d' ? '3D' : 'De sus';
    // On portrait phones, align the full table vertically when entering 2D view
    if (state.camMode === 'top' && window.innerWidth < window.innerHeight && Math.abs(state.orbitYaw) < 0.25) {
      state.orbitYaw = Math.PI / 2;
    }
    updateHudStatus();
  });

  orbitModeBtn.addEventListener('click', () => {
    state.touchOrbitMode = !state.touchOrbitMode;
    orbitModeBtn.classList.toggle('active', state.touchOrbitMode);
    orbitModeLabel.textContent = state.touchOrbitMode ? 'Rotește' : 'Țintește';
    updateHudStatus();
  });

  function bindOrbitHold(btn, dir) {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      state.orbitHoldDir = dir;
      btn.classList.add('held');
    });
    const stop = () => {
      if (state.orbitHoldDir === dir) state.orbitHoldDir = 0;
      btn.classList.remove('held');
    };
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointerleave', stop);
    btn.addEventListener('pointercancel', stop);
  }
  bindOrbitHold(orbitLeftBtn, 1);
  bindOrbitHold(orbitRightBtn, -1);

  guideBtn.addEventListener('click', () => {
    state.showGuide = !state.showGuide;
    guideBtn.classList.toggle('active', state.showGuide);
    guideLabel.textContent = state.showGuide ? 'DA' : 'NU';
  });

  soundBtn.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    soundBtn.textContent = sfx.enabled ? '🔊' : '🔇';
  });

  newGameBtn.addEventListener('click', newGame);
  rematchBtn.addEventListener('click', newGame);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Camera update
  const camTargetPos = new THREE.Vector3();
  const camTargetUp = new THREE.Vector3(0, 1, 0);
  const camLookAt = new THREE.Vector3(0, 0, 0);

  function updateCamera(dt) {
    const yaw = state.orbitYaw;
    if (state.camMode === 'top') {
      // Rotate overhead 2D view smoothly around vertical axis & fit whole table
      const c = Math.abs(Math.cos(yaw));
      const s = Math.abs(Math.sin(yaw));
      const fullL = TABLE.length + TABLE.railThick * 2 + 0.35;
      const fullW = TABLE.width + TABLE.railThick * 2 + 0.35;
      const spanX = c * fullL + s * fullW;
      const spanY = s * fullL + c * fullW;
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const distV = (spanY / 2) / Math.tan(fovRad / 2);
      const distH = (spanX / 2) / (Math.tan(fovRad / 2) * camera.aspect);
      const height = Math.max(4.1, distV * 1.16, distH * 1.08);

      camTargetPos.set(0, height, 0.001);
      camTargetUp.set(-Math.sin(yaw), 0, -Math.cos(yaw));
      camLookAt.set(0, 0, 0);
    } else {
      const dist = window.innerWidth < 780 ? 3.85 : 3.25;
      camTargetPos.set(Math.sin(yaw) * dist, 2.45, Math.cos(yaw) * dist);
      camTargetUp.set(0, 1, 0);
      camLookAt.set(0, 0.05, 0);
    }
    const alpha = 1 - Math.exp(-dt * 5.8);
    camera.position.lerp(camTargetPos, alpha);
    camera.up.lerp(camTargetUp, alpha).normalize();
    camera.lookAt(camLookAt);
  }

  // Main Loop
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;

    if (state.orbitHoldDir !== 0) {
      state.orbitYaw += state.orbitHoldDir * 1.6 * dt;
    }

    if (state.charging) {
      state.power += state.powerDir * 1.15 * dt;
      if (state.power >= 1) {
        state.power = 1;
        state.powerDir = -1;
      } else if (state.power <= 0.06) {
        state.power = 0.06;
        state.powerDir = 1;
      }
      updatePowerUI(state.power);
    }

    if (state.phase === 'rolling') {
      const subSteps = 8;
      const subDt = dt / subSteps;
      for (let i = 0; i < subSteps; i++) {
        stepPhysics(subDt);
      }
      if (allBallsStopped()) {
        endTurn();
      }
    }

    updateCueAndGuides();
    updateCamera(dt);
    renderer.render(scene, camera);
  }

  newGame();
  requestAnimationFrame(animate);
})();
