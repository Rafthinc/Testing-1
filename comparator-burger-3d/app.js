(() => {
  'use strict';

  const errorModal = document.getElementById('errorModal');
  if (typeof THREE === 'undefined') {
    errorModal.hidden = false;
    return;
  }

  // DOM refs
  const container = document.getElementById('sceneContainer');
  const viewButtons = Array.from(document.querySelectorAll('.seg-btn'));
  const explodeBtn = document.getElementById('explodeBtn');
  const explodeLabel = document.getElementById('explodeLabel');
  const rotateBtn = document.getElementById('rotateBtn');
  const rotateLabel = document.getElementById('rotateLabel');
  const burgerCard = document.getElementById('burgerCard');
  const healthyCard = document.getElementById('healthyCard');

  // Scene & Renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x141820);
  scene.fog = new THREE.Fog(0x141820, 12, 26);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 2.55, 6.9);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  // Studio Lighting
  scene.add(new THREE.HemisphereLight(0xf6f2ea, 0x262c38, 0.85));

  const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.35);
  keyLight.position.set(4.5, 7.5, 5.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -5.5;
  keyLight.shadow.camera.right = 5.5;
  keyLight.shadow.camera.top = 4.5;
  keyLight.shadow.camera.bottom = -4.5;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xc2dcff, 0.52);
  fillLight.position.set(-5.0, 4.0, 3.0);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xffdfb0, 0.65, 16);
  rimLight.position.set(0, 3.5, -4.5);
  scene.add(rimLight);

  // Studio floor
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(14, 64),
    new THREE.MeshStandardMaterial({ color: 0x181d26, roughness: 0.85, metalness: 0.08 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ========= Procedural Canvas Textures =========
  function makeBunTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, '#c87e2e');
    grd.addColorStop(0.55, '#dfa04c');
    grd.addColorStop(1, '#e8bc72');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = Math.random() > 0.5 ? 'rgba(255,235,190,0.09)' : 'rgba(130,70,20,0.09)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
    }
    return new THREE.CanvasTexture(c);
  }

  function makePattyTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#4e2918';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3200; i++) {
      const shade = 40 + Math.floor(Math.random() * 55);
      g.fillStyle = `rgba(${shade + 25}, ${shade}, ${Math.floor(shade * 0.55)}, 0.45)`;
      g.beginPath();
      g.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 3.5, 0, Math.PI * 2);
      g.fill();
    }
    // Charred grill marks
    g.strokeStyle = 'rgba(22, 10, 6, 0.55)';
    g.lineWidth = 8;
    for (let i = -1; i < 6; i++) {
      g.beginPath();
      g.moveTo(0, i * 48);
      g.lineTo(256, i * 48 + 38);
      g.stroke();
    }
    return new THREE.CanvasTexture(c);
  }

  function makeTomatoTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#d93829';
    g.fillRect(0, 0, 256, 256);
    // Outer ring
    g.strokeStyle = '#c4271a';
    g.lineWidth = 22;
    g.beginPath();
    g.arc(128, 128, 114, 0, Math.PI * 2);
    g.stroke();
    // Seed pockets
    g.fillStyle = '#a81e12';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.save();
      g.translate(128 + Math.cos(a) * 56, 128 + Math.sin(a) * 56);
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, 28, 16, 0, 0, Math.PI * 2);
      g.fill();
      // Seeds
      g.fillStyle = '#f2c96b';
      for (let s = -1; s <= 1; s++) {
        g.beginPath();
        g.ellipse(s * 10, (s % 2) * 3, 4, 2.5, 0.2, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#a81e12';
      g.restore();
    }
    // Core
    g.fillStyle = '#e86a58';
    g.beginPath();
    g.arc(128, 128, 22, 0, Math.PI * 2);
    g.fill();
    return new THREE.CanvasTexture(c);
  }

  function makeChickenTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 128);
    grd.addColorStop(0, '#d99e57');
    grd.addColorStop(0.5, '#e6b877');
    grd.addColorStop(1, '#c98a42');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 128);
    // Grill stripes
    g.strokeStyle = 'rgba(72, 34, 12, 0.7)';
    g.lineWidth = 10;
    for (let x = -20; x < 300; x += 48) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 36, 128);
      g.stroke();
    }
    // Herb specks
    for (let i = 0; i < 60; i++) {
      g.fillStyle = 'rgba(42, 92, 36, 0.65)';
      g.beginPath();
      g.arc(Math.random() * 256, Math.random() * 128, 1.8, 0, Math.PI * 2);
      g.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function makeQuinoaTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#d9c396';
    g.fillRect(0, 0, 256, 256);
    const cols = ['#efe1bd', '#c7a974', '#b88f58', '#f5ecd2', '#9e7d4f'];
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = cols[i % cols.length];
      g.beginPath();
      g.arc(Math.random() * 256, Math.random() * 256, 2.5 + Math.random() * 2.5, 0, Math.PI * 2);
      g.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function makePedestalWoodTexture(tint) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = tint;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(0,0,0,0.08)';
    for (let y = 0; y < 256; y += 6) {
      g.fillRect(0, y, 256, 2);
    }
    return new THREE.CanvasTexture(c);
  }

  // ========= Helper: Wooden Pedestal =========
  function createPedestal(accentHex, woodTint) {
    const group = new THREE.Group();
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.38, 1.48, 0.16, 48),
      new THREE.MeshStandardMaterial({ map: makePedestalWoodTexture(woodTint), roughness: 0.52, metalness: 0.08 })
    );
    plate.position.y = -0.08;
    plate.receiveShadow = true;
    plate.castShadow = true;
    group.add(plate);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.43, 0.022, 12, 64),
      new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.35, roughness: 0.3 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.02;
    group.add(ring);

    return group;
  }

  // ========= Build 3D Hamburger =========
  const burgerLayers = []; // [{obj, baseY, explodeY}]
  function registerLayer(parent, obj, baseY, explodeY, targetArr) {
    obj.position.y = baseY;
    parent.add(obj);
    targetArr.push({ obj, baseY, explodeY });
  }

  const burgerGroup = new THREE.Group();
  burgerGroup.add(createPedestal(0xf59e0b, '#3e2d20'));

  const bunMat = new THREE.MeshStandardMaterial({ map: makeBunTexture(), roughness: 0.62, metalness: 0.02 });
  const pattyMat = new THREE.MeshStandardMaterial({ map: makePattyTexture(), roughness: 0.78, metalness: 0.04 });
  const tomatoMat = new THREE.MeshStandardMaterial({ map: makeTomatoTexture(), roughness: 0.32, metalness: 0.04 });
  const lettuceMat = new THREE.MeshStandardMaterial({ color: 0x52b83b, roughness: 0.55, side: THREE.DoubleSide });
  const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xf7b519, roughness: 0.36, metalness: 0.05 });
  const onionMat = new THREE.MeshStandardMaterial({ color: 0xd9a8d8, roughness: 0.42 });
  const mayoMat = new THREE.MeshStandardMaterial({ color: 0xf9f1d4, roughness: 0.28 });

  // 1. Bottom bun
  const botBun = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.88, 0.28, 40), bunMat);
  botBun.castShadow = true;
  botBun.receiveShadow = true;
  registerLayer(burgerGroup, botBun, 0.14, 0.12, burgerLayers);

  // 2. Mayo layer
  const mayo = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.05, 32), mayoMat);
  registerLayer(burgerGroup, mayo, 0.30, 0.52, burgerLayers);

  // 3. Beef Patty (with slightly rounded torus edge)
  const pattyGroup = new THREE.Group();
  const pattyCore = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.24, 40), pattyMat);
  pattyCore.castShadow = true;
  pattyCore.receiveShadow = true;
  pattyGroup.add(pattyCore);
  const pattyEdge = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.09, 14, 40), pattyMat);
  pattyEdge.rotation.x = Math.PI / 2;
  pattyGroup.add(pattyEdge);
  registerLayer(burgerGroup, pattyGroup, 0.43, 0.92, burgerLayers);

  // 4. Melted Cheddar Cheese (square with drooping corners)
  const cheeseGeo = new THREE.BoxGeometry(1.64, 0.045, 1.64, 10, 1, 10);
  const cPos = cheeseGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const z = cPos.getZ(i);
    const distCorner = Math.hypot(x, z);
    if (distCorner > 0.88) {
      cPos.setY(i, cPos.getY(i) - (distCorner - 0.88) * 0.42);
    }
  }
  cheeseGeo.computeVertexNormals();
  const cheese = new THREE.Mesh(cheeseGeo, cheeseMat);
  cheese.rotation.y = Math.PI / 4.2;
  cheese.castShadow = true;
  registerLayer(burgerGroup, cheese, 0.58, 1.38, burgerLayers);

  // 5. Ruffled Lettuce Leaf
  const lettuceGeo = new THREE.CylinderGeometry(1.06, 1.0, 0.05, 48, 1, false);
  const lPos = lettuceGeo.attributes.position;
  for (let i = 0; i < lPos.count; i++) {
    const x = lPos.getX(i);
    const z = lPos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.55) {
      const a = Math.atan2(z, x);
      const wave = Math.sin(a * 9) * 0.065 + Math.cos(a * 5) * 0.03;
      lPos.setY(i, lPos.getY(i) + wave);
      lPos.setX(i, x * (1 + Math.sin(a * 7) * 0.07));
      lPos.setZ(i, z * (1 + Math.cos(a * 7) * 0.07));
    }
  }
  lettuceGeo.computeVertexNormals();
  const lettuce = new THREE.Mesh(lettuceGeo, lettuceMat);
  lettuce.castShadow = true;
  registerLayer(burgerGroup, lettuce, 0.66, 1.82, burgerLayers);

  // 6. Tomato Slices (2 overlapping juicy slices)
  const tomatoGroup = new THREE.Group();
  const tomatoGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.085, 32);
  const t1 = new THREE.Mesh(tomatoGeo, tomatoMat);
  t1.position.set(-0.34, 0, 0.14);
  t1.rotation.z = 0.04;
  t1.castShadow = true;
  const t2 = new THREE.Mesh(tomatoGeo, tomatoMat);
  t2.position.set(0.32, 0.02, -0.14);
  t2.rotation.z = -0.05;
  t2.castShadow = true;
  tomatoGroup.add(t1, t2);
  registerLayer(burgerGroup, tomatoGroup, 0.74, 2.24, burgerLayers);

  // 7. Red Onion Rings
  const onionGroup = new THREE.Group();
  const ringGeo1 = new THREE.TorusGeometry(0.5, 0.042, 10, 28);
  const ringGeo2 = new THREE.TorusGeometry(0.32, 0.036, 10, 24);
  const o1 = new THREE.Mesh(ringGeo1, onionMat);
  o1.rotation.x = Math.PI / 2;
  o1.position.set(0.14, 0, 0.16);
  const o2 = new THREE.Mesh(ringGeo2, onionMat);
  o2.rotation.x = Math.PI / 2;
  o2.position.set(-0.24, 0.015, -0.18);
  onionGroup.add(o1, o2);
  registerLayer(burgerGroup, onionGroup, 0.84, 2.62, burgerLayers);

  // 8. Top Dome Bun + 3D Sesame Seeds
  const topBunGroup = new THREE.Group();
  const domeGeo = new THREE.SphereGeometry(0.97, 40, 22, 0, Math.PI * 2, 0, Math.PI / 2);
  const dome = new THREE.Mesh(domeGeo, bunMat);
  dome.scale.set(1, 0.56, 1);
  dome.castShadow = true;
  dome.receiveShadow = true;
  topBunGroup.add(dome);

  // Bottom seal of top bun
  const domeBase = new THREE.Mesh(new THREE.CircleGeometry(0.97, 40), bunMat);
  domeBase.rotation.x = Math.PI / 2;
  topBunGroup.add(domeBase);

  // Sesame seeds (Fibonacci spiral distribution on dome surface)
  const seedGeo = new THREE.SphereGeometry(0.038, 8, 6);
  const seedMat = new THREE.MeshStandardMaterial({ color: 0xf7e4b0, roughness: 0.55 });
  const seedCount = 46;
  for (let i = 1; i <= seedCount; i++) {
    const phi = Math.acos(1 - (i / (seedCount + 4)) * 0.72);
    const theta = i * 2.3999632; // golden angle
    const r = 0.97;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi) * 0.56;
    const z = r * Math.sin(phi) * Math.sin(theta);
    const seed = new THREE.Mesh(seedGeo, seedMat);
    seed.scale.set(1.45, 0.55, 0.85);
    seed.position.set(x, y, z);
    seed.lookAt(x * 2, y * 2 + 0.5, z * 2);
    topBunGroup.add(seed);
  }
  registerLayer(burgerGroup, topBunGroup, 0.88, 3.05, burgerLayers);

  burgerGroup.position.set(-1.95, 0, 0);
  scene.add(burgerGroup);

  // ========= Build 3D Healthy Protein Bowl =========
  const healthyLayers = [];
  const healthyGroup = new THREE.Group();
  healthyGroup.add(createPedestal(0x34d399, '#2a332b'));

  // 1. Ceramic Bowl (LatheGeometry)
  const bowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.72, 0.0),
    new THREE.Vector2(0.95, 0.14),
    new THREE.Vector2(1.16, 0.42),
    new THREE.Vector2(1.24, 0.68),
    new THREE.Vector2(1.16, 0.68),
    new THREE.Vector2(1.07, 0.43),
    new THREE.Vector2(0.84, 0.18),
    new THREE.Vector2(0.0, 0.13),
  ];
  const bowlMesh = new THREE.Mesh(
    new THREE.LatheGeometry(bowlPts, 48),
    new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.24, metalness: 0.06 })
  );
  bowlMesh.castShadow = true;
  bowlMesh.receiveShadow = true;
  registerLayer(healthyGroup, bowlMesh, 0.0, 0.0, healthyLayers);

  // 2. Bed of fresh greens & spinach leaves
  const greensGroup = new THREE.Group();
  const leafGeo = new THREE.SphereGeometry(0.32, 12, 8);
  const leafCols = [0x2e8b3c, 0x3ea84b, 0x257331];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = i % 2 === 0 ? 0.68 : 0.42;
    const leaf = new THREE.Mesh(leafGeo, new THREE.MeshStandardMaterial({ color: leafCols[i % 3], roughness: 0.62 }));
    leaf.scale.set(1.25, 0.2, 0.78);
    leaf.position.set(Math.cos(a) * rad, 0.06 * (i % 2), Math.sin(a) * rad);
    leaf.rotation.set(0.28 * Math.sin(a), a + 0.4, 0.24 * Math.cos(a));
    leaf.castShadow = true;
    greensGroup.add(leaf);
  }
  registerLayer(healthyGroup, greensGroup, 0.44, 0.62, healthyLayers);

  // 3. Quinoa mound (left-back quadrant)
  const quinoa = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 28, 16),
    new THREE.MeshStandardMaterial({ map: makeQuinoaTexture(), roughness: 0.85 })
  );
  quinoa.scale.set(1.0, 0.48, 0.92);
  quinoa.position.set(-0.34, 0, -0.25);
  quinoa.castShadow = true;
  registerLayer(healthyGroup, quinoa, 0.56, 1.05, healthyLayers);

  // 4. Grilled Chicken Breast Slices
  const chickenGroup = new THREE.Group();
  const chickenMat = new THREE.MeshStandardMaterial({ map: makeChickenTexture(), roughness: 0.58 });
  for (let i = 0; i < 4; i++) {
    const slice = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.22), chickenMat);
    slice.position.set(0.26 + (i - 1.5) * 0.05, i * 0.03, -0.35 + i * 0.19);
    slice.rotation.set(0.08, 0.35, -0.14);
    slice.castShadow = true;
    chickenGroup.add(slice);
  }
  registerLayer(healthyGroup, chickenGroup, 0.64, 1.5, healthyLayers);

  // 5. Fresh Avocado Slices (fan)
  const avoGroup = new THREE.Group();
  const avoFleshMat = new THREE.MeshStandardMaterial({ color: 0xa6d854, roughness: 0.45 });
  const avoSkinMat = new THREE.MeshStandardMaterial({ color: 0x355c24, roughness: 0.72 });
  for (let i = 0; i < 5; i++) {
    const slice = new THREE.Group();
    const flesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.085, 0.14), avoFleshMat);
    const skin = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.088, 0.03), avoSkinMat);
    skin.position.z = 0.072;
    flesh.castShadow = true;
    slice.add(flesh, skin);
    slice.position.set(-0.34 + i * 0.09, i * 0.025, 0.25 + (i - 2) * 0.09);
    slice.rotation.set(0.22, -0.6 + i * 0.14, 0.1);
    avoGroup.add(slice);
  }
  registerLayer(healthyGroup, avoGroup, 0.68, 1.98, healthyLayers);

  // 6. Glossy Cherry Tomatoes & Cucumber Slices
  const veggieGroup = new THREE.Group();
  const cherryMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.16, metalness: 0.08 });
  [[0.44, 0.08, 0.38], [0.58, 0.04, 0.16], [0.22, 0.06, 0.56]].forEach(([x, y, z]) => {
    const tom = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16), cherryMat);
    tom.position.set(x, y, z);
    tom.castShadow = true;
    veggieGroup.add(tom);
  });
  const cucMat = new THREE.MeshStandardMaterial({ color: 0xb7e4a8, roughness: 0.42 });
  const cucEdgeMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.5 });
  for (let i = 0; i < 3; i++) {
    const cWrap = new THREE.Group();
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.055, 24), cucMat);
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 8, 24), cucEdgeMat);
    outer.rotation.x = Math.PI / 2;
    cWrap.add(inner, outer);
    cWrap.position.set(-0.08 + i * 0.22, 0.04 + i * 0.03, 0.62 - i * 0.08);
    cWrap.rotation.set(0.32, 0.4, -0.15);
    veggieGroup.add(cWrap);
  }
  registerLayer(healthyGroup, veggieGroup, 0.68, 2.42, healthyLayers);

  // 7. Soft-Boiled Egg Half
  const eggGroup = new THREE.Group();
  const eggWhite = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xfbfaf5, roughness: 0.28 })
  );
  eggWhite.scale.set(1.0, 0.9, 1.32);
  eggWhite.castShadow = true;
  const eggFlat = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 24),
    new THREE.MeshStandardMaterial({ color: 0xfbfaf5, roughness: 0.3 })
  );
  eggFlat.rotation.x = -Math.PI / 2;
  eggFlat.scale.set(1.0, 1.32, 1);
  const yolk = new THREE.Mesh(
    new THREE.SphereGeometry(0.135, 20, 14),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22 })
  );
  yolk.scale.set(1.0, 0.55, 1.0);
  yolk.position.y = 0.02;
  eggGroup.add(eggWhite, eggFlat, yolk);
  eggGroup.position.set(-0.06, 0, -0.02);
  eggGroup.rotation.set(0.18, 0.45, 0.12);
  registerLayer(healthyGroup, eggGroup, 0.84, 2.86, healthyLayers);

  healthyGroup.position.set(1.95, 0, 0);
  scene.add(healthyGroup);

  // ========= Interaction State =========
  const state = {
    view: 'both', // 'both' | 'burger' | 'healthy'
    exploded: false,
    autoRotate: true,
    explodeT: 0,
    manualRotY: 0,
    dragging: false,
    lastX: 0,
  };

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      viewButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.view = btn.dataset.view;
      burgerCard.classList.toggle('dim', state.view === 'healthy');
      healthyCard.classList.toggle('dim', state.view === 'burger');
    });
  });

  explodeBtn.addEventListener('click', () => {
    state.exploded = !state.exploded;
    explodeBtn.classList.toggle('active', state.exploded);
    explodeLabel.textContent = state.exploded ? 'Descompuse' : 'Strânse';
  });

  rotateBtn.addEventListener('click', () => {
    state.autoRotate = !state.autoRotate;
    rotateBtn.classList.toggle('active', state.autoRotate);
    rotateLabel.textContent = state.autoRotate ? 'DA' : 'NU';
  });

  renderer.domElement.addEventListener('pointerdown', (e) => {
    state.dragging = true;
    state.lastX = e.clientX;
  });

  window.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    state.lastX = e.clientX;
    state.manualRotY += dx * 0.012;
  });

  window.addEventListener('pointerup', () => {
    state.dragging = false;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ========= Animation Loop =========
  let lastTime = performance.now();
  const targetCamPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // Rotation
    if (state.autoRotate && !state.dragging) {
      burgerGroup.rotation.y += dt * 0.65;
      healthyGroup.rotation.y -= dt * 0.55;
    } else if (state.dragging) {
      burgerGroup.rotation.y += state.manualRotY * 0.25;
      healthyGroup.rotation.y += state.manualRotY * 0.25;
      state.manualRotY *= 0.6;
    }

    // Smooth explode transition
    const targetE = state.exploded ? 1 : 0;
    state.explodeT += (targetE - state.explodeT) * (1 - Math.exp(-dt * 6.5));

    burgerLayers.forEach((l) => {
      l.obj.position.y = l.baseY + (l.explodeY - l.baseY) * state.explodeT;
    });
    healthyLayers.forEach((l) => {
      l.obj.position.y = l.baseY + (l.explodeY - l.baseY) * state.explodeT;
    });

    // Smooth camera framing for selected view
    const yLift = state.explodeT * 0.95;
    if (state.view === 'burger') {
      targetCamPos.set(-1.95, 2.0 + yLift, 4.35 + state.explodeT * 1.1);
      targetLook.set(-1.95, 0.55 + yLift * 0.75, 0);
    } else if (state.view === 'healthy') {
      targetCamPos.set(1.95, 2.25 + yLift, 4.2 + state.explodeT * 1.0);
      targetLook.set(1.95, 0.55 + yLift * 0.75, 0);
    } else {
      const mobile = window.innerWidth < 720;
      targetCamPos.set(0, (mobile ? 3.2 : 2.55) + yLift, (mobile ? 9.2 : 6.9) + state.explodeT * 1.45);
      targetLook.set(0, 0.48 + yLift * 0.7, 0);
    }

    camera.position.lerp(targetCamPos, 1 - Math.exp(-dt * 4.5));
    camera.lookAt(targetLook);

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
