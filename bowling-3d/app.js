(() => {
  'use strict';

  const errorModal = document.getElementById('errorModal');
  if (typeof THREE === 'undefined') {
    errorModal.hidden = false;
    return;
  }

  // DOM refs
  const container = document.getElementById('sceneContainer');
  const opponentSelect = document.getElementById('opponentSelect');
  const settingsBtn = document.getElementById('settingsBtn');
  const topControls = document.getElementById('topControls');
  const bumpersBtn = document.getElementById('bumpersBtn');
  const bumpersLabel = document.getElementById('bumpersLabel');
  const cameraBtn = document.getElementById('cameraBtn');
  const cameraLabel = document.getElementById('cameraLabel');
  const soundBtn = document.getElementById('soundBtn');
  const newGameBtn = document.getElementById('newGameBtn');
  const scoreboardWrap = document.getElementById('scoreboardWrap');
  const hudBottom = document.getElementById('hudBottom');
  const calloutBanner = document.getElementById('calloutBanner');
  const hintPill = document.getElementById('hintPill');
  const posSlider = document.getElementById('posSlider');
  const aimSlider = document.getElementById('aimSlider');
  const spinSlider = document.getElementById('spinSlider');
  const posVal = document.getElementById('posVal');
  const aimVal = document.getElementById('aimVal');
  const spinVal = document.getElementById('spinVal');
  const powerFill = document.getElementById('powerFill');
  const throwBtn = document.getElementById('throwBtn');
  const winModal = document.getElementById('winModal');
  const winTitle = document.getElementById('winTitle');
  const winSubtitle = document.getElementById('winSubtitle');
  const winStats = document.getElementById('winStats');
  const rematchBtn = document.getElementById('rematchBtn');

  // Lane constants (1 unit = ~1 meter, scaled nicely for crisp gameplay)
  const LANE = {
    width: 1.8,          // playable oiled wood width
    gutterWidth: 0.34,
    length: 20.0,        // from foul line (z=0) to back wall (z=-20)
    foulZ: 0,
    headPinZ: -17.0,
    backWallZ: -20.0,
    ballStartZ: 1.35,
    ballRadius: 0.21,
    pinRadius: 0.115,
    pinHeight: 0.72,
    pinSpacingX: 0.48,
    pinSpacingZ: 0.43,
  };

  // Standard 10-pin triangle positions
  const PIN_SPOTS = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col <= row; col++) {
      const x = (col - row / 2) * LANE.pinSpacingX;
      const z = LANE.headPinZ - row * LANE.pinSpacingZ;
      PIN_SPOTS.push({ id: PIN_SPOTS.length, x, z });
    }
  }

  // Web Audio SoundFX
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.rollGain = null;
      this.rollSrc = null;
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

    startRoll() {
      const ac = this.ensure();
      if (!ac) return;
      this.stopRoll();
      const bufSize = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1);
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 145;

      const gain = ac.createGain();
      gain.gain.value = 0.08;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start();
      this.rollSrc = src;
      this.rollGain = gain;
    }

    updateRoll(speed, onWood) {
      if (!this.rollGain || !this.ctx) return;
      const target = onWood ? Math.min(0.11, speed * 0.008) : 0.03;
      this.rollGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
    }

    stopRoll() {
      if (this.rollSrc) {
        try { this.rollSrc.stop(); } catch (_) {}
        this.rollSrc = null;
        this.rollGain = null;
      }
    }

    pinHit(strength = 1) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const vol = Math.min(0.26, 0.08 + strength * 0.14);

      // Woody clack
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      const baseFreq = 260 + Math.random() * 190;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.1);

      // Crisp crack transient
      const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.045), ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      }
      const n = ac.createBufferSource();
      n.buffer = buf;
      const hp = ac.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1400 + Math.random() * 600;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(vol * 0.7, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      n.connect(hp);
      hp.connect(ng);
      ng.connect(ac.destination);
      n.start(now);
    }

    gutter() {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    bumper() {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    chime(freqs) {
      freqs.forEach((f, idx) => {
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
          osc.stop(now + 0.37);
        }, idx * 95);
      });
    }
  }

  const sfx = new SoundFX();

  // Three.js scene setup
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0c14);
  scene.fog = new THREE.Fog(0x0b0c14, 18, 42);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 80);
  const camHomePos = new THREE.Vector3(0, 2.05, 5.1);
  const camHomeLook = new THREE.Vector3(0, 0.35, -14.5);
  camera.position.copy(camHomePos);
  camera.lookAt(camHomeLook);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  // Lighting
  const hemi = new THREE.HemisphereLight(0xdce8ff, 0x262030, 0.65);
  scene.add(hemi);

  const mainSpot = new THREE.SpotLight(0xfff1d6, 1.45, 45, Math.PI / 3.4, 0.55, 1);
  mainSpot.position.set(0, 7.5, -3);
  mainSpot.target.position.set(0, 0, -11);
  mainSpot.castShadow = true;
  mainSpot.shadow.mapSize.set(1024, 1024);
  mainSpot.shadow.bias = -0.0005;
  scene.add(mainSpot, mainSpot.target);

  const pinDeckLight = new THREE.SpotLight(0xffffff, 1.85, 22, Math.PI / 3.8, 0.45, 1);
  pinDeckLight.position.set(0, 5.5, -15.5);
  pinDeckLight.target.position.set(0, 0.3, -17.5);
  pinDeckLight.castShadow = true;
  pinDeckLight.shadow.mapSize.set(1024, 1024);
  scene.add(pinDeckLight, pinDeckLight.target);

  const neonLeft = new THREE.PointLight(0x38d6f5, 0.9, 18);
  neonLeft.position.set(-2.4, 1.4, -10);
  scene.add(neonLeft);

  const neonRight = new THREE.PointLight(0xf44f8c, 0.9, 18);
  neonRight.position.set(2.4, 1.4, -10);
  scene.add(neonRight);

  // Procedural wood texture for the bowling lane
  function createLaneTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const g = c.getContext('2d');

    const planks = 24;
    const pw = c.width / planks;
    for (let i = 0; i < planks; i++) {
      const shade = 195 + Math.floor(Math.random() * 28 - 14);
      const r = shade + 24;
      const gr = shade - 10;
      const b = Math.floor(shade * 0.56);
      g.fillStyle = `rgb(${r},${gr},${b})`;
      g.fillRect(i * pw, 0, pw + 1, c.height);

      // Fine wood grain streaks
      g.fillStyle = 'rgba(110, 62, 18, 0.08)';
      for (let s = 0; s < 14; s++) {
        const sx = i * pw + Math.random() * pw;
        const sy = Math.random() * c.height;
        g.fillRect(sx, sy, 1.2, 40 + Math.random() * 140);
      }
      g.fillStyle = 'rgba(80, 42, 12, 0.16)';
      g.fillRect(i * pw, 0, 1, c.height);
    }

    // Subtle oil sheen down the center
    const sheen = g.createLinearGradient(0, 0, c.width, 0);
    sheen.addColorStop(0, 'rgba(0,0,0,0.08)');
    sheen.addColorStop(0.5, 'rgba(255,248,220,0.16)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.08)');
    g.fillStyle = sheen;
    g.fillRect(0, 0, c.width, c.height);

    // Foul line near bottom (z=0 corresponds to ~0.82 down canvas)
    const foulY = c.height * 0.855;
    g.fillStyle = '#181818';
    g.fillRect(0, foulY, c.width, 9);

    // Approach dots behind foul line
    g.fillStyle = '#2a1a0d';
    for (let i = -3; i <= 3; i++) {
      g.beginPath();
      g.arc(c.width / 2 + i * 52, foulY + 42, 5, 0, Math.PI * 2);
      g.fill();
    }

    // Aiming arrows down lane
    const arrowY = c.height * 0.64;
    g.fillStyle = '#332010';
    for (let i = -3; i <= 3; i++) {
      const ax = c.width / 2 + i * 52;
      const ay = arrowY + Math.abs(i) * 14;
      g.beginPath();
      g.moveTo(ax, ay - 22);
      g.lineTo(ax - 7, ay + 12);
      g.lineTo(ax + 7, ay + 12);
      g.closePath();
      g.fill();
    }

    // Pin deck subtle lighter triangle marker
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.fillRect(0, 0, c.width, c.height * 0.14);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  // Procedural ball texture
  function createBallTexture(hexMain, hexSwirl) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = hexMain;
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = hexSwirl;
    g.lineWidth = 10;
    g.globalAlpha = 0.45;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(0, i * 24 + 5);
      g.bezierCurveTo(85, i * 24 - 18, 170, i * 24 + 32, 256, i * 24 + 8);
      g.stroke();
    }
    g.globalAlpha = 1;
    // 3 classic finger holes
    g.fillStyle = '#09090d';
    [[128, 30, 6.5], [116, 46, 5.5], [140, 46, 5.5]].forEach(([x, y, r]) => {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    });
    return new THREE.CanvasTexture(c);
  }

  // Procedural pin texture with crisp red neck stripes
  function createPinTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f8f6f0';
    g.fillRect(0, 0, 64, 256);
    g.fillStyle = '#d92828';
    g.fillRect(0, 68, 64, 15);
    g.fillRect(0, 92, 64, 15);
    return new THREE.CanvasTexture(c);
  }

  // Build alley environment
  const laneTotalLen = 23.5; // includes approach behind foul line
  const laneGeo = new THREE.BoxGeometry(LANE.width, 0.2, laneTotalLen);
  const laneMat = new THREE.MeshStandardMaterial({
    map: createLaneTexture(),
    roughness: 0.16,
    metalness: 0.08,
  });
  const laneMesh = new THREE.Mesh(laneGeo, laneMat);
  laneMesh.position.set(0, -0.1, -8.35);
  laneMesh.receiveShadow = true;
  scene.add(laneMesh);

  // Gutters
  const gutterMat = new THREE.MeshStandardMaterial({ color: 0x181a24, roughness: 0.45, metalness: 0.2 });
  [-1, 1].forEach((side) => {
    const gMesh = new THREE.Mesh(new THREE.BoxGeometry(LANE.gutterWidth, 0.14, laneTotalLen), gutterMat);
    gMesh.position.set(side * (LANE.width / 2 + LANE.gutterWidth / 2), -0.15, -8.35);
    gMesh.receiveShadow = true;
    scene.add(gMesh);

    // Side deck rail
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.36, laneTotalLen),
      new THREE.MeshStandardMaterial({ color: 0x1a1e2e, roughness: 0.35, metalness: 0.4 })
    );
    rail.position.set(side * (LANE.width / 2 + LANE.gutterWidth + 0.225), -0.02, -8.35);
    rail.receiveShadow = true;
    scene.add(rail);

    // Glowing neon trim strip
    const neonColor = side < 0 ? 0x38d6f5 : 0xf44f8c;
    const neon = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.06, laneTotalLen),
      new THREE.MeshBasicMaterial({ color: neonColor })
    );
    neon.position.set(side * (LANE.width / 2 + LANE.gutterWidth + 0.02), 0.17, -8.35);
    scene.add(neon);
  });

  // Optional Pop-up Bumpers
  const bumperMeshes = [];
  const bumperMat = new THREE.MeshStandardMaterial({
    color: 0xf0b94b,
    emissive: 0x6b4b08,
    roughness: 0.3,
    metalness: 0.45,
  });
  [-1, 1].forEach((side) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, LANE.length - 1.5, 16), bumperMat);
    b.rotation.x = Math.PI / 2;
    b.position.set(side * (LANE.width / 2 + 0.02), 0.09, -9.2);
    b.visible = false;
    scene.add(b);
    bumperMeshes.push(b);
  });

  // Backstop / pinsetter hood
  const hoodMat = new THREE.MeshStandardMaterial({ color: 0x11131e, roughness: 0.5, metalness: 0.55 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(LANE.width + LANE.gutterWidth * 2 + 1.2, 3.2, 0.3), hoodMat);
  backWall.position.set(0, 1.3, LANE.backWallZ);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const hoodTop = new THREE.Mesh(new THREE.BoxGeometry(LANE.width + LANE.gutterWidth * 2 + 1.2, 0.9, 2.2), hoodMat);
  hoodTop.position.set(0, 2.55, -18.7);
  scene.add(hoodTop);

  // Decorative glowing alley sign bar
  const signBar = new THREE.Mesh(
    new THREE.BoxGeometry(LANE.width + 0.6, 0.09, 0.09),
    new THREE.MeshBasicMaterial({ color: 0xf0b94b })
  );
  signBar.position.set(0, 2.15, -17.6);
  scene.add(signBar);

  // Aiming guide line (dotted curve predicting trajectory)
  const guidePoints = [];
  for (let i = 0; i < 36; i++) guidePoints.push(new THREE.Vector3(0, 0.02, 0));
  const guideGeo = new THREE.BufferGeometry().setFromPoints(guidePoints);
  const guideMat = new THREE.LineDashedMaterial({
    color: 0x38d6f5,
    dashSize: 0.32,
    gapSize: 0.22,
    transparent: true,
    opacity: 0.85,
  });
  const guideLine = new THREE.Line(guideGeo, guideMat);
  scene.add(guideLine);

  // Bowling Pin Geometry (Lathe profile)
  function createPinGeometry() {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.072, 0.0),
      new THREE.Vector2(0.095, 0.08),
      new THREE.Vector2(0.115, 0.21),
      new THREE.Vector2(0.106, 0.32),
      new THREE.Vector2(0.068, 0.44),
      new THREE.Vector2(0.048, 0.51),
      new THREE.Vector2(0.056, 0.58),
      new THREE.Vector2(0.066, 0.65),
      new THREE.Vector2(0.052, 0.70),
      new THREE.Vector2(0.0, 0.72),
    ];
    return new THREE.LatheGeometry(pts, 20);
  }

  const pinGeo = createPinGeometry();
  const pinMat = new THREE.MeshStandardMaterial({
    map: createPinTexture(),
    roughness: 0.18,
    metalness: 0.08,
  });

  // Bowling ball mesh
  const ballGeo = new THREE.SphereGeometry(LANE.ballRadius, 32, 24);
  const ballMat = new THREE.MeshStandardMaterial({
    map: createBallTexture('#1d4ed8', '#60a5fa'),
    roughness: 0.12,
    metalness: 0.28,
  });
  const ballMesh = new THREE.Mesh(ballGeo, ballMat);
  ballMesh.castShadow = true;
  ballMesh.receiveShadow = true;
  scene.add(ballMesh);

  // Create 10 pins with physics state
  const pins = PIN_SPOTS.map((spot) => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(pinGeo, pinMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    scene.add(group);
    return {
      id: spot.id,
      homeX: spot.x,
      homeZ: spot.z,
      group,
      x: spot.x,
      y: 0,
      z: spot.z,
      vx: 0,
      vy: 0,
      vz: 0,
      tiltX: 0,
      tiltZ: 0,
      vtX: 0,
      vtZ: 0,
      standing: true,
      removed: false,
      hitOnce: false,
    };
  });

  // Ball physics state
  const ball = {
    x: 0,
    y: LANE.ballRadius,
    z: LANE.ballStartZ,
    vx: 0,
    vz: 0,
    spin: 0,
    inGutter: false,
    active: false,
  };

  // Game state (standard 10-frame bowling)
  const state = {
    opponent: 'solo',
    bumpers: false,
    dynamicCam: true,
    players: [],
    currentPlayerIdx: 0,
    frameIdx: 0, // 0..9
    phase: 'aim', // 'aim' | 'rolling' | 'settling' | 'bot' | 'gameover'
    settleTimer: 0,
    maxRollTimer: 0,
    aimPos: 0,   // -1..1
    aimAngle: 0, // -12..12 deg
    spin: 0,     // -1..1
    charging: false,
    power: 0.75,
    powerDir: 1,
    chargeStart: 0,
    calloutTimer: null,
    botTimer: null,
    camShake: 0,
    hasThrownOnce: false,
    pinsStandingAtRollStart: 10,
  };

  const PLAYER_PALETTES = [
    { name: 'Jucător 1', dot: '#38d6f5', ballA: '#1d4ed8', ballB: '#60a5fa' },
    { name: 'Jucător 2', dot: '#f44f8c', ballA: '#be185d', ballB: '#f472b6' },
  ];

  function createPlayer(name, isBot, palette) {
    return {
      name,
      isBot,
      palette,
      rolls: [], // flat array of pins knocked down per roll
      frames: Array.from({ length: 10 }, () => []),
      strikes: 0,
      spares: 0,
      gutters: 0,
      bestFrame: 0,
    };
  }

  function currentPlayer() {
    return state.players[state.currentPlayerIdx];
  }

  function applyBallPalette(palette) {
    ballMat.map = createBallTexture(palette.ballA, palette.ballB);
    ballMat.needsUpdate = true;
  }

  // Official bowling score calculator for a player
  function computeScoreSheet(player) {
    const rolls = player.rolls;
    const frameTotals = Array(10).fill(null);
    const frameSymbols = Array.from({ length: 10 }, () => []);
    let r = 0;
    let running = 0;

    for (let f = 0; f < 10; f++) {
      if (f < 9) {
        if (rolls[r] === undefined) break;
        if (rolls[r] === 10) {
          frameSymbols[f] = ['X'];
          if (rolls[r + 1] !== undefined && rolls[r + 2] !== undefined) {
            running += 10 + rolls[r + 1] + rolls[r + 2];
            frameTotals[f] = running;
          }
          r += 1;
        } else {
          const a = rolls[r];
          frameSymbols[f].push(a === 0 ? '-' : String(a));
          if (rolls[r + 1] !== undefined) {
            const b = rolls[r + 1];
            if (a + b === 10) {
              frameSymbols[f].push('/');
              if (rolls[r + 2] !== undefined) {
                running += 10 + rolls[r + 2];
                frameTotals[f] = running;
              }
            } else {
              frameSymbols[f].push(b === 0 ? '-' : String(b));
              running += a + b;
              frameTotals[f] = running;
            }
            r += 2;
          } else {
            break;
          }
        }
      } else {
        // 10th frame
        const a = rolls[r];
        const b = rolls[r + 1];
        const c = rolls[r + 2];
        if (a === undefined) break;
        frameSymbols[9].push(a === 10 ? 'X' : a === 0 ? '-' : String(a));
        if (b !== undefined) {
          if (a === 10) {
            frameSymbols[9].push(b === 10 ? 'X' : b === 0 ? '-' : String(b));
          } else if (a + b === 10) {
            frameSymbols[9].push('/');
          } else {
            frameSymbols[9].push(b === 0 ? '-' : String(b));
          }
        }
        if (c !== undefined) {
          const freshRack = (a === 10 && b === 10) || (a !== 10 && a + b === 10);
          if (freshRack) {
            frameSymbols[9].push(c === 10 ? 'X' : c === 0 ? '-' : String(c));
          } else if (b + c === 10) {
            frameSymbols[9].push('/');
          } else {
            frameSymbols[9].push(c === 0 ? '-' : String(c));
          }
        }
        const needThree = a === 10 || (b !== undefined && a + b === 10);
        if ((needThree && c !== undefined) || (!needThree && b !== undefined)) {
          running += (a || 0) + (b || 0) + (c || 0);
          frameTotals[9] = running;
        }
      }
    }

    const total = frameTotals.reduce((acc, v) => (v !== null ? v : acc), 0);
    return { frameTotals, frameSymbols, total };
  }

  function renderScoreboard() {
    scoreboardWrap.innerHTML = state.players.map((p, pIdx) => {
      const sheet = computeScoreSheet(p);
      const isAct = pIdx === state.currentPlayerIdx && state.phase !== 'gameover';
      const cells = Array.from({ length: 10 }, (_, f) => {
        const syms = sheet.frameSymbols[f] || [];
        const rollHtml = syms.map((s) => {
          const cls = s === 'X' ? 'strike' : s === '/' ? 'spare' : '';
          return `<span class="${cls}">${s}</span>`;
        }).join('');
        const tot = sheet.frameTotals[f] !== null ? sheet.frameTotals[f] : '';
        const curCls = isAct && f === state.frameIdx ? 'current' : '';
        return `<div class="sc-frame ${curCls}"><div class="sc-rolls">${rollHtml}</div><div class="sc-cum">${tot}</div></div>`;
      }).join('');
      return `
        <div class="score-row ${isAct ? 'active' : ''}">
          <div class="sc-name"><span class="sc-dot" style="background:${p.palette.dot}"></span>${p.name}</div>
          ${cells}
          <div class="sc-total">${sheet.total}</div>
        </div>
      `;
    }).join('');
  }

  function showCallout(text, cls = '', ms = 1400) {
    if (state.calloutTimer) clearTimeout(state.calloutTimer);
    calloutBanner.textContent = text;
    calloutBanner.className = `callout-banner ${cls}`;
    calloutBanner.hidden = false;
    state.calloutTimer = setTimeout(() => {
      calloutBanner.hidden = true;
    }, ms);
  }

  function resetPins(fullRack = true) {
    pins.forEach((p) => {
      if (fullRack || (!p.removed && p.standing)) {
        p.x = p.homeX;
        p.y = 0;
        p.z = p.homeZ;
        p.vx = 0;
        p.vy = 0;
        p.vz = 0;
        p.tiltX = 0;
        p.tiltZ = 0;
        p.vtX = 0;
        p.vtZ = 0;
        p.standing = true;
        p.removed = false;
        p.hitOnce = false;
        p.group.visible = true;
        p.group.position.set(p.x, 0, p.z);
        p.group.rotation.set(0, 0, 0);
      } else {
        p.removed = true;
        p.standing = false;
        p.group.visible = false;
      }
    });
  }

  function resetBallToStart() {
    ball.active = false;
    ball.inGutter = false;
    ball.x = state.aimPos * 0.62;
    ball.y = LANE.ballRadius;
    ball.z = LANE.ballStartZ;
    ball.vx = 0;
    ball.vz = 0;
    ball.spin = 0;
    ballMesh.position.set(ball.x, ball.y, ball.z);
    ballMesh.rotation.set(0, 0, 0);
    updateGuideLine();
  }

  function updateGuideLine() {
    const show = state.phase === 'aim' && !currentPlayer()?.isBot;
    guideLine.visible = show;
    if (!show) return;

    const startX = state.aimPos * 0.62;
    const rad = (state.aimAngle * Math.PI) / 180;
    const speed = 13.5;
    let vx = Math.sin(rad) * speed;
    const vz = -Math.cos(rad) * speed;
    let x = startX;
    let z = LANE.ballStartZ;
    const posAttr = guideLine.geometry.attributes.position;
    const stepDt = 0.04;

    for (let i = 0; i < 36; i++) {
      posAttr.setXYZ(i, x, 0.025, z);
      // Preview hook acceleration
      const hookForce = state.spin * 2.15 * (z < -6 ? 1.35 : 0.4);
      vx += hookForce * stepDt;
      x += vx * stepDt;
      z += vz * stepDt;
      if (z < LANE.headPinZ) {
        x = Math.max(-LANE.width / 2, Math.min(LANE.width / 2, x));
        z = LANE.headPinZ;
      }
    }
    posAttr.needsUpdate = true;
    guideLine.computeLineDistances();
  }

  function updateControlLabels() {
    posVal.textContent = state.aimPos.toFixed(1);
    aimVal.textContent = `${state.aimAngle > 0 ? '+' : ''}${state.aimAngle.toFixed(0)}°`;
    spinVal.textContent = state.spin === 0 ? '0' : (state.spin > 0 ? `→ ${state.spin.toFixed(1)}` : `← ${Math.abs(state.spin).toFixed(1)}`);
  }

  function syncHudState() {
    const disabled = state.phase !== 'aim' || currentPlayer()?.isBot;
    hudBottom.classList.toggle('disabled', disabled);
  }

  function newGame() {
    if (state.botTimer) {
      clearTimeout(state.botTimer);
      state.botTimer = null;
    }
    sfx.stopRoll();
    winModal.hidden = true;

    const players = [createPlayer('Jucător 1', false, PLAYER_PALETTES[0])];
    if (state.opponent === 'pvp') {
      players.push(createPlayer('Jucător 2', false, PLAYER_PALETTES[1]));
    } else if (state.opponent.startsWith('bot-')) {
      const botName = state.opponent === 'bot-easy'
        ? 'Bot (Ușor)'
        : state.opponent === 'bot-hard'
          ? 'Bot (Greu)'
          : 'Bot (Mediu)';
      players.push(createPlayer(botName, true, PLAYER_PALETTES[1]));
    }

    state.players = players;
    state.currentPlayerIdx = 0;
    state.frameIdx = 0;
    state.phase = 'aim';
    state.camShake = 0;
    applyBallPalette(currentPlayer().palette);
    resetPins(true);
    resetBallToStart();
    updateControlLabels();
    renderScoreboard();
    syncHudState();
  }

  // Launch the ball
  function launchBall(posNorm, angleDeg, spinValNum, powerNorm) {
    sfx.ensure();
    state.hasThrownOnce = true;
    hintPill.style.opacity = '0';

    const clampedPower = Math.max(0.32, Math.min(1.0, powerNorm));
    const speed = 10.0 + clampedPower * 7.5; // m/s scaled to lane
    const rad = (angleDeg * Math.PI) / 180;

    ball.x = posNorm * 0.62;
    ball.y = LANE.ballRadius;
    ball.z = LANE.ballStartZ;
    ball.vx = Math.sin(rad) * speed;
    ball.vz = -Math.cos(rad) * speed;
    ball.spin = spinValNum;
    ball.inGutter = false;
    ball.active = true;

    state.pinsStandingAtRollStart = pins.filter((p) => p.standing && !p.removed).length;
    state.phase = 'rolling';
    state.settleTimer = 0;
    state.maxRollTimer = 0;
    guideLine.visible = false;
    syncHudState();
    sfx.startRoll();
  }

  function finishRoll() {
    sfx.stopRoll();
    const player = currentPlayer();
    const f = state.frameIdx;
    const frameRolls = player.frames[f];

    // Count newly knocked-down pins
    let newlyDown = 0;
    pins.forEach((p) => {
      if (!p.removed) {
        const tilted = Math.hypot(p.tiltX, p.tiltZ) > 0.56;
        const offDeck = Math.abs(p.x) > LANE.width / 2 + 0.1 || p.z < LANE.backWallZ + 0.35;
        if (tilted || offDeck || !p.standing) {
          p.standing = false;
          newlyDown += 1;
        }
      }
    });

    frameRolls.push(newlyDown);
    player.rolls.push(newlyDown);

    // Callouts & stats
    const isStrike = (f < 9 && frameRolls.length === 1 && newlyDown === 10)
      || (f === 9 && newlyDown === 10 && (
        frameRolls.length === 1
        || (frameRolls.length === 2 && frameRolls[0] === 10)
        || (frameRolls.length === 3 && ((frameRolls[0] === 10 && frameRolls[1] === 10) || (frameRolls[0] !== 10 && frameRolls[0] + frameRolls[1] === 10)))
      ));
    const isSpare = (f < 9 && frameRolls.length === 2 && frameRolls[0] + frameRolls[1] === 10)
      || (f === 9 && frameRolls.length === 2 && frameRolls[0] < 10 && frameRolls[0] + frameRolls[1] === 10)
      || (f === 9 && frameRolls.length === 3 && frameRolls[0] === 10 && frameRolls[1] < 10 && frameRolls[1] + frameRolls[2] === 10);

    if (isStrike) {
      player.strikes += 1;
      showCallout('STRIKE! ⚡', 'strike', 1450);
      sfx.chime([523.25, 659.25, 783.99, 1046.5]);
    } else if (isSpare) {
      player.spares += 1;
      showCallout('SPARE! ✨', 'spare', 1350);
      sfx.chime([493.88, 659.25, 783.99]);
    } else if (ball.inGutter && newlyDown === 0) {
      player.gutters += 1;
      showCallout('RIGOLĂ...', 'gutter', 1100);
    } else if (newlyDown > 0) {
      showCallout(`${newlyDown} ${newlyDown === 1 ? 'popic' : 'popice'}`, '', 950);
    }

    renderScoreboard();

    // Determine whether frame continues, switches player, or ends game
    let frameDone = false;
    let shouldFullReset = true;

    if (f < 9) {
      if (frameRolls[0] === 10 || frameRolls.length === 2) {
        frameDone = true;
        shouldFullReset = true;
      } else {
        frameDone = false;
        shouldFullReset = false;
      }
    } else {
      // 10th frame rules
      const r0 = frameRolls[0];
      const r1 = frameRolls[1];
      if (frameRolls.length === 1) {
        frameDone = false;
        shouldFullReset = r0 === 10;
      } else if (frameRolls.length === 2) {
        if (r0 === 10 || r0 + r1 === 10) {
          frameDone = false;
          shouldFullReset = (r0 === 10 && r1 === 10) || (r0 !== 10 && r0 + r1 === 10);
        } else {
          frameDone = true;
        }
      } else {
        frameDone = true;
      }
    }

    if (!frameDone) {
      resetPins(shouldFullReset);
      resetBallToStart();
      if (player.isBot) {
        state.phase = 'bot';
        syncHudState();
        state.botTimer = setTimeout(doBotThrow, 850);
      } else {
        state.phase = 'aim';
        syncHudState();
      }
      return;
    }

    // Move to next player / next frame
    state.currentPlayerIdx += 1;
    if (state.currentPlayerIdx >= state.players.length) {
      state.currentPlayerIdx = 0;
      state.frameIdx += 1;
    }

    if (state.frameIdx >= 10) {
      state.phase = 'gameover';
      syncHudState();
      renderScoreboard();
      setTimeout(showWinModal, 700);
      return;
    }

    applyBallPalette(currentPlayer().palette);
    resetPins(true);
    resetBallToStart();
    renderScoreboard();

    if (currentPlayer().isBot) {
      state.phase = 'bot';
      syncHudState();
      state.botTimer = setTimeout(doBotThrow, 900);
    } else {
      state.phase = 'aim';
      syncHudState();
    }
  }

  function doBotThrow() {
    if (state.phase === 'gameover' || !currentPlayer().isBot) return;
    const standingPins = pins.filter((p) => p.standing && !p.removed);
    // Aim toward head pin if available, else center of remaining pins
    let targetX = 0.08;
    if (standingPins.length > 0 && !standingPins.some((p) => p.id === 0)) {
      targetX = standingPins.reduce((s, p) => s + p.x, 0) / standingPins.length;
    }
    const err = state.opponent === 'bot-easy' ? 0.34 : state.opponent === 'bot-hard' ? 0.06 : 0.16;
    const pos = Math.max(-0.85, Math.min(0.85, targetX * 0.4 + (Math.random() * 2 - 1) * err));
    const angle = Math.max(-9, Math.min(9, (targetX - pos * 0.62) * 2.6 + (Math.random() * 2 - 1) * (err * 10)));
    const spin = state.opponent === 'bot-hard' ? -0.35 : (Math.random() * 2 - 1) * 0.25;
    const power = 0.72 + Math.random() * 0.18;
    launchBall(pos, angle, spin, power);
  }

  function showWinModal() {
    const ranked = state.players
      .map((p) => ({ p, sheet: computeScoreSheet(p) }))
      .sort((a, b) => b.sheet.total - a.sheet.total);

    const winner = ranked[0];
    if (state.players.length === 1) {
      winTitle.textContent = `Scor final: ${winner.sheet.total}`;
      winSubtitle.textContent = winner.sheet.total >= 200
        ? 'Partidă legendară!'
        : winner.sheet.total >= 130
          ? 'Excelent joc!'
          : 'Bravo! Încearcă din nou pentru un record nou.';
    } else if (ranked[0].sheet.total === ranked[1].sheet.total) {
      winTitle.textContent = 'Egalitate!';
      winSubtitle.textContent = `Ambii jucători au terminat cu ${winner.sheet.total} puncte.`;
    } else {
      winTitle.textContent = `${winner.p.name} a câștigat!`;
      winSubtitle.textContent = `${ranked.map((r) => `${r.p.name}: ${r.sheet.total}`).join(' · ')}`;
    }

    winStats.innerHTML = `
      <div class="modal-stat"><span>Punctaj câștigător</span><strong>${winner.sheet.total}</strong></div>
      <div class="modal-stat"><span>Strikes (X)</span><strong>${winner.p.strikes}</strong></div>
      <div class="modal-stat"><span>Spares (/)</span><strong>${winner.p.spares}</strong></div>
      <div class="modal-stat"><span>Rigole</span><strong>${winner.p.gutters}</strong></div>
    `;
    winModal.hidden = false;
  }

  // Physics sub-step
  function stepPhysics(dt) {
    if (!ball.active) return;

    const halfLane = LANE.width / 2;

    // Hook curve while on oiled wood
    if (!ball.inGutter && ball.z > LANE.headPinZ - 1.5 && ball.z < LANE.foulZ) {
      const hookZone = ball.z < -6 ? 1.35 : 0.4;
      ball.vx += ball.spin * 2.15 * hookZone * dt;
    }

    ball.x += ball.vx * dt;
    ball.z += ball.vz * dt;

    // Ball rolling visual spin
    ballMesh.rotation.x += (ball.vz * dt) / LANE.ballRadius;
    ballMesh.rotation.z -= (ball.vx * dt) / LANE.ballRadius + ball.spin * dt * 5;

    // Gutter / bumper collision
    if (!ball.inGutter && Math.abs(ball.x) > halfLane - LANE.ballRadius * 0.42) {
      if (state.bumpers && ball.z < LANE.foulZ) {
        ball.x = Math.sign(ball.x) * (halfLane - LANE.ballRadius * 0.42);
        ball.vx *= -0.72;
        sfx.bumper();
      } else if (Math.abs(ball.x) > halfLane + 0.04) {
        ball.inGutter = true;
        ball.x = Math.sign(ball.x) * (halfLane + LANE.gutterWidth / 2);
        ball.vx = 0;
        ball.y = LANE.ballRadius - 0.07;
        sfx.gutter();
      }
    }

    if (ball.inGutter) {
      ball.x = Math.sign(ball.x) * (halfLane + LANE.gutterWidth / 2);
      ball.vx = 0;
    }

    // Back wall stop
    if (ball.z < LANE.backWallZ + LANE.ballRadius + 0.2) {
      ball.z = LANE.backWallZ + LANE.ballRadius + 0.2;
      ball.vz *= -0.18;
      ball.vx *= 0.4;
    }

    ballMesh.position.set(ball.x, ball.y, ball.z);
    sfx.updateRoll(Math.hypot(ball.vx, ball.vz), !ball.inGutter);

    // Ball -> Pin collisions
    if (!ball.inGutter) {
      for (const p of pins) {
        if (p.removed) continue;
        const dx = p.x - ball.x;
        const dz = p.z - ball.z;
        const dist = Math.hypot(dx, dz);
        const minDist = LANE.ballRadius + LANE.pinRadius;
        if (dist < minDist && dist > 0.0001) {
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = minDist - dist;
          p.x += nx * overlap * 0.85;
          p.z += nz * overlap * 0.85;

          const relSpeed = Math.hypot(ball.vx - p.vx, ball.vz - p.vz);
          const impulse = Math.max(4.5, relSpeed * 0.88);
          p.vx += nx * impulse + (Math.random() - 0.5) * 1.4;
          p.vz += nz * impulse + ball.vz * 0.16;
          p.vy = Math.max(p.vy, 1.3 + Math.random() * 1.2);
          p.vtX += nz * impulse * 1.9;
          p.vtZ -= nx * impulse * 1.9;
          p.standing = false;

          // Slight realistic deflection of heavy ball
          ball.vx -= nx * impulse * 0.075;
          ball.vz -= nz * impulse * 0.045;

          if (!p.hitOnce) {
            p.hitOnce = true;
            sfx.pinHit(Math.min(1.5, relSpeed / 10));
            state.camShake = Math.min(0.12, state.camShake + 0.045);
          }
        }
      }
    }

    // Pin -> Pin cascading collisions
    for (let i = 0; i < pins.length; i++) {
      const a = pins[i];
      if (a.removed) continue;
      for (let j = i + 1; j < pins.length; j++) {
        const b = pins[j];
        if (b.removed) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        const minDist = LANE.pinRadius * 2.05;
        if (dist < minDist && dist > 0.0001) {
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = (minDist - dist) * 0.5;
          a.x -= nx * overlap;
          a.z -= nz * overlap;
          b.x += nx * overlap;
          b.z += nz * overlap;

          const rvx = b.vx - a.vx;
          const rvz = b.vz - a.vz;
          const vn = rvx * nx + rvz * nz;
          if (vn < 0) {
            const imp = -vn * 0.86;
            a.vx -= nx * imp;
            a.vz -= nz * imp;
            b.vx += nx * imp;
            b.vz += nz * imp;

            const knock = Math.abs(imp);
            if (knock > 0.85) {
              if (a.standing) {
                a.vtX -= nz * knock * 2.1;
                a.vtZ += nx * knock * 2.1;
                a.standing = false;
              }
              if (b.standing) {
                b.vtX += nz * knock * 2.1;
                b.vtZ -= nx * knock * 2.1;
                b.standing = false;
              }
              sfx.pinHit(Math.min(1, knock / 5));
            }
          }
        }
      }
    }

    // Integrate pins
    for (const p of pins) {
      if (p.removed) continue;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.y += p.vy * dt;
      if (p.y > 0) {
        p.vy -= 14 * dt;
      } else {
        p.y = 0;
        if (Math.abs(p.vy) > 0.8) p.vy = -p.vy * 0.3;
        else p.vy = 0;
      }

      p.vx *= 0.965;
      p.vz *= 0.965;

      // Tilt dynamics
      p.tiltX += p.vtX * dt;
      p.tiltZ += p.vtZ * dt;
      p.vtX *= 0.94;
      p.vtZ *= 0.94;

      const tiltMag = Math.hypot(p.tiltX, p.tiltZ);
      if (!p.standing && tiltMag < Math.PI / 2 - 0.14) {
        // Gravity pulls knocked pin down onto its side
        const pull = 7.5 * dt;
        if (tiltMag > 0.01) {
          p.vtX += (p.tiltX / tiltMag) * pull;
          p.vtZ += (p.tiltZ / tiltMag) * pull;
        } else {
          p.vtX += pull;
        }
      } else if (tiltMag > Math.PI / 2 - 0.12) {
        const s = (Math.PI / 2 - 0.12) / tiltMag;
        p.tiltX *= s;
        p.tiltZ *= s;
        p.vtX *= 0.4;
        p.vtZ *= 0.4;
      }

      // Back wall bounce for flying pins
      if (p.z < LANE.backWallZ + 0.25) {
        p.z = LANE.backWallZ + 0.25;
        p.vz *= -0.35;
        p.vx *= 0.6;
      }

      // Slightly sink if fell into gutter
      let yDraw = p.y;
      if (Math.abs(p.x) > halfLane + 0.05) {
        yDraw -= 0.08;
      }

      // Raise slightly when lying flat so pin rests on floor
      const lieLift = Math.sin(Math.min(tiltMag, Math.PI / 2)) * 0.09;
      p.group.position.set(p.x, yDraw + lieLift, p.z);
      p.group.rotation.set(p.tiltX, 0, p.tiltZ);
    }
  }

  // Controls
  posSlider.addEventListener('input', () => {
    state.aimPos = Number(posSlider.value);
    updateControlLabels();
    if (state.phase === 'aim') resetBallToStart();
  });

  aimSlider.addEventListener('input', () => {
    state.aimAngle = Number(aimSlider.value);
    updateControlLabels();
    if (state.phase === 'aim') updateGuideLine();
  });

  spinSlider.addEventListener('input', () => {
    state.spin = Number(spinSlider.value);
    updateControlLabels();
    if (state.phase === 'aim') updateGuideLine();
  });

  function beginCharge() {
    if (state.phase !== 'aim' || currentPlayer()?.isBot) return;
    if (state.charging) return;
    sfx.ensure();
    state.charging = true;
    state.chargeStart = performance.now();
    state.power = 0.2;
    state.powerDir = 1;
    throwBtn.classList.add('charging');
  }

  function releaseCharge() {
    if (!state.charging) return;
    state.charging = false;
    throwBtn.classList.remove('charging');
    const heldMs = performance.now() - state.chargeStart;
    const pwr = heldMs < 150 ? 0.78 : state.power;
    powerFill.style.height = `${Math.round(pwr * 100)}%`;
    launchBall(state.aimPos, state.aimAngle, state.spin, pwr);
  }

  throwBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    beginCharge();
  });
  window.addEventListener('pointerup', () => releaseCharge());

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (state.phase !== 'aim' || currentPlayer()?.isBot) return;
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      beginCharge();
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      state.aimPos = Math.max(-1, state.aimPos - 0.08);
      posSlider.value = state.aimPos;
      updateControlLabels();
      resetBallToStart();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      state.aimPos = Math.min(1, state.aimPos + 0.08);
      posSlider.value = state.aimPos;
      updateControlLabels();
      resetBallToStart();
    } else if (e.code === 'KeyQ') {
      state.aimAngle = Math.max(-12, state.aimAngle - 0.8);
      aimSlider.value = state.aimAngle;
      updateControlLabels();
      updateGuideLine();
    } else if (e.code === 'KeyE') {
      state.aimAngle = Math.min(12, state.aimAngle + 0.8);
      aimSlider.value = state.aimAngle;
      updateControlLabels();
      updateGuideLine();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') releaseCharge();
  });

  // Top bar buttons
  function setSettingsOpen(open) {
    topControls.classList.toggle('collapsed', !open);
    settingsBtn.classList.toggle('open', open);
    settingsBtn.setAttribute('aria-expanded', String(open));
  }

  settingsBtn.addEventListener('click', () => {
    const isCollapsed = topControls.classList.contains('collapsed');
    setSettingsOpen(isCollapsed);
  });

  // Start collapsed on narrow/mobile screens so menus never overlap scoreboard
  setSettingsOpen(window.innerWidth > 780);

  opponentSelect.addEventListener('change', () => {
    state.opponent = opponentSelect.value;
    newGame();
  });

  bumpersBtn.addEventListener('click', () => {
    state.bumpers = !state.bumpers;
    bumpersBtn.classList.toggle('active', state.bumpers);
    bumpersLabel.textContent = state.bumpers ? 'DA' : 'NU';
    bumperMeshes.forEach((m) => { m.visible = state.bumpers; });
  });

  cameraBtn.addEventListener('click', () => {
    state.dynamicCam = !state.dynamicCam;
    cameraLabel.textContent = state.dynamicCam ? 'Dinamică' : 'Fixă';
  });

  soundBtn.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    soundBtn.textContent = sfx.enabled ? '🔊' : '🔇';
    if (!sfx.enabled) sfx.stopRoll();
  });

  newGameBtn.addEventListener('click', newGame);
  rematchBtn.addEventListener('click', newGame);

  // Resize handling
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Main render loop
  let lastTime = performance.now();
  const targetCamPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;

    // Power meter oscillation while charging
    if (state.charging) {
      state.power += state.powerDir * 1.45 * dt;
      if (state.power >= 1) {
        state.power = 1;
        state.powerDir = -1;
      } else if (state.power <= 0.15) {
        state.power = 0.15;
        state.powerDir = 1;
      }
      powerFill.style.height = `${Math.round(state.power * 100)}%`;
    }

    // Physics update with sub-steps for crisp collisions
    if (state.phase === 'rolling') {
      const subSteps = 6;
      const subDt = dt / subSteps;
      for (let i = 0; i < subSteps; i++) {
        stepPhysics(subDt);
      }

      state.maxRollTimer += dt;
      const ballPastPins = ball.z < LANE.headPinZ - 0.6 || (ball.inGutter && ball.z < LANE.headPinZ + 1.0);
      if (ballPastPins || state.maxRollTimer > 4.2) {
        state.settleTimer += dt;
        if (state.settleTimer > 1.35 || state.maxRollTimer > 4.8) {
          finishRoll();
        }
      }
    }

    // Camera follow / smooth return
    if (state.dynamicCam && state.phase === 'rolling') {
      const followZ = Math.max(-10.5, ball.z + 5.2);
      targetCamPos.set(ball.x * 0.42, 1.85, followZ);
      targetLook.set(ball.x * 0.25, 0.35, Math.min(ball.z - 5, -16.8));
    } else {
      targetCamPos.copy(camHomePos);
      targetLook.copy(camHomeLook);
    }

    camera.position.lerp(targetCamPos, 1 - Math.exp(-dt * 4.5));
    if (state.camShake > 0.002) {
      camera.position.x += (Math.random() - 0.5) * state.camShake;
      camera.position.y += (Math.random() - 0.5) * state.camShake;
      state.camShake = Math.max(0, state.camShake - dt * 0.55);
    }
    camera.lookAt(targetLook);

    renderer.render(scene, camera);
  }

  newGame();
  requestAnimationFrame(animate);
})();
