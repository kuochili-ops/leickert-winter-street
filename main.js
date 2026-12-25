// Main Scene Controller for Charles Leickert Winter Street (Three.js r147)
(function () {
  'use strict';

  const capturedErrors = [];
  window.addEventListener('error', (e) => {
    capturedErrors.push(String(e.message || e.error || 'Unknown error'));
  });
  window.addEventListener('unhandledrejection', (e) => {
    capturedErrors.push('PromiseRejection: ' + String(e.reason));
  });

  const canvas = document.getElementById('scene-canvas');
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc8c0b5);
  scene.fog = new THREE.Fog(0xc8c0b5, 28, 108);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.3, 260);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = true;
  controls.screenSpacePanning = true;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.minDistance = 4.0;
  controls.maxDistance = 85.0;
  controls.autoRotateSpeed = 0.65;

  // Textures & Geometry
  const tex = window.LeickertTextures.createTextures(renderer);

  // Painterly Sky Dome (BackSide, unaffected by fog & tone mapping so clouds & blue break pop!)
  const skyGeo = new THREE.SphereGeometry(175, 40, 24);
  const skyMat = new THREE.MeshBasicMaterial({ map: tex.skyDomeTex, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  // Straight ahead (-Z) is u=0.75 at rotation.y=0; pale blue patch is painted at u=0.695 (upper-right!)
  skyDome.rotation.y = 0;
  scene.add(skyDome);

  // Build architecture, ground, stalls, sled, figures & ornate museum gallery frame portal
  const bldg = window.LeickertBuildings.buildTownBuildings(scene, tex);
  window.LeickertProps.buildStreetGround(scene, tex, bldg.mats);
  window.LeickertProps.buildMarketStalls(scene, bldg.mats);
  const dynamic = window.LeickertProps.buildFiguresAndSled(scene, bldg.mats);
  const galleryFrame = window.LeickertGalleryFrame.buildGalleryFrame(scene, tex);

  // Winter Morning Warm-Grey Lighting (rich oil-painting warmth on left, cool shadow right)
  const sun = new THREE.DirectionalLight(0xffdaa8, 1.88);
  sun.position.set(-24, 18, 28);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 6;
  sun.shadow.camera.far = 92;
  sun.shadow.camera.left = -24;
  sun.shadow.camera.right = 24;
  sun.shadow.camera.top = 24;
  sun.shadow.camera.bottom = -14;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const hemi = new THREE.HemisphereLight(0xd4dce6, 0x7c6e5f, 0.68);
  scene.add(hemi);

  const coolFill = new THREE.DirectionalLight(0x94aec6, 0.34);
  coolFill.position.set(24, 16, -12);
  scene.add(coolFill);

  // Warm Glowing Archway Lights (brightest warm focal point, unclipped amber-cream)
  const archLightInner = new THREE.PointLight(0xffd78c, 2.3, 15, 1.55);
  archLightInner.position.set(-1.9, 3.0, -4.0);
  scene.add(archLightInner);

  const archLightMouth = new THREE.PointLight(0xffc972, 1.6, 12, 1.65);
  archLightMouth.position.set(-1.9, 3.6, -8.8);
  scene.add(archLightMouth);

  const lanternLight = new THREE.PointLight(0xffbf66, 1.25, 8.0, 1.75);
  lanternLight.position.copy(bldg.lanternWorldPos);
  scene.add(lanternLight);
  bldg.lanternState.light = lanternLight;

  // Chimney Smoke Particles (slowly rising & drifting gently rightward)
  const smokeGroup = new THREE.Group();
  const smokeParticles = [];
  bldg.smokeEmitters.forEach((em, eIdx) => {
    const worldOrigin = em.offset.clone();
    em.localObj.localToWorld(worldOrigin);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex.smokeTex,
        color: 0xc5c1bc,
        transparent: true,
        opacity: 0.24,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      smokeGroup.add(sp);
      smokeParticles.push({
        sprite: sp,
        origin: worldOrigin.clone(),
        age: (i / 6) + eIdx * 0.17,
        speed: 0.11 + (eIdx % 3) * 0.02,
        drift: 0.9 + (i % 3) * 0.25
      });
    }
  });
  scene.add(smokeGroup);

  // Toggleable Fine Snowfall (default OFF)
  const snowCount = 1200;
  const snowPos = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 48 + 2;
    snowPos[i * 3 + 1] = Math.random() * 28;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 58 - 6;
    snowSpeeds[i] = 1.1 + Math.random() * 1.4;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = new THREE.PointsMaterial({
    map: tex.snowTex,
    size: 0.28,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    color: 0xf4efe6
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.visible = false;
  scene.add(snowPoints);

  // Camera Presets
  const VIEWS = {
    painting: { pos: [1.85, 7.8, 36.8], target: [1.85, 7.1, -10.0], fov: 44 },
    panorama: { pos: [-9.5, 13.5, 35.0], target: [2.8, 6.8, -14.0], fov: 46 },
    arch:     { pos: [-1.4, 3.0, 11.2], target: [-1.9, 3.4, -4.5], fov: 40 },
    sled:     { pos: [5.2, 2.5, 15.8], target: [1.65, 1.25, 7.6], fov: 38 },
    church:   { pos: [3.8, 5.2, 5.5], target: [13.2, 13.5, -45.0], fov: 38 },
    // Extra diagnostic viewpoints for automated verification
    angle45:  { pos: [24.0, 16.5, 27.0], target: [1.5, 6.2, -9.0], fov: 45 },
    back:     { pos: [3.0, 15.5, -54.0], target: [1.5, 6.2, -4.0], fov: 46 },
    top:      { pos: [2.0, 56.0, 5.0], target: [2.0, 2.0, -10.0], fov: 48 }
  };

  let activeView = 'painting';
  let transition = null;
  const state = {
    autoRotate: false,
    snow: false,
    anim: true
  };

  function applyViewImmediate(name) {
    const v = VIEWS[name] || VIEWS.painting;
    camera.position.set(v.pos[0], v.pos[1], v.pos[2]);
    camera.fov = v.fov;
    camera.updateProjectionMatrix();
    controls.target.set(v.target[0], v.target[1], v.target[2]);
    controls.update();
    transition = null;
    activeView = name;
    syncViewButtons();
  }

  function setView(name, instant) {
    const v = VIEWS[name] || VIEWS.painting;
    activeView = name;
    syncViewButtons();
    if (instant) {
      applyViewImmediate(name);
      return;
    }
    transition = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(v.pos[0], v.pos[1], v.pos[2]),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(v.target[0], v.target[1], v.target[2]),
      startFov: camera.fov,
      endFov: v.fov,
      t: 0,
      dur: 0.78
    };
  }

  function setToggle(key, val) {
    if (!(key in state)) return;
    state[key] = Boolean(val);
    if (key === 'autoRotate') controls.autoRotate = state.autoRotate;
    if (key === 'snow') snowPoints.visible = state.snow;
    syncToggleButtons();
  }

  function syncViewButtons() {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === activeView);
    });
  }

  function syncToggleButtons() {
    document.querySelectorAll('[data-toggle]').forEach((btn) => {
      const k = btn.dataset.toggle;
      btn.setAttribute('aria-pressed', state[k] ? 'true' : 'false');
    });
  }

  // Bind UI controls
  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view, false));
  });
  document.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => setToggle(btn.dataset.toggle, !state[btn.dataset.toggle]));
  });

  const collapseBtn = document.getElementById('ui-collapse-btn');
  const titleCard = document.getElementById('title-card');
  const dock = document.getElementById('dock');
  if (collapseBtn) {
    collapseBtn.addEventListener('click', () => {
      const collapsed = titleCard.classList.toggle('collapsed');
      dock.classList.toggle('collapsed', collapsed);
      collapseBtn.setAttribute('aria-expanded', String(!collapsed));
      collapseBtn.textContent = collapsed ? '展開' : '收合';
    });
  }

  // Cancel smooth camera lerp if user starts interacting manually
  controls.addEventListener('start', () => { transition = null; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    if (introState.active || introState.frozen) {
      introState.startPose = computeGalleryStartPose();
      const zp = introState.frozen ? (initialShot === 'introMid' ? 0.56 : 0) : Math.max(0, Math.min(1, (introState.elapsed - introState.holdDur) / introState.zoomDur));
      applyIntroAtProgress(introState.elapsed, zp);
    }
  });

  // Read initial URL query (?shot=painting|frame|introMid|angle45|back|top|...)
  const params = new URLSearchParams(window.location.search);
  const initialShot = params.get('shot');
  const skipIntroParam = params.get('skipIntro') === '1';

  const introPromptEl = document.getElementById('intro-prompt');
  const hintEl = document.getElementById('hint');
  const replayBtn = document.getElementById('replay-intro-btn');

  // Dynamic gallery start distance so the entire ornate frame + brass plaque fit cleanly on ANY screen aspect
  function computeGalleryStartPose() {
    const fovRad = THREE.MathUtils.degToRad(44);
    const tanHalfV = Math.tan(fovRad * 0.5);
    const aspect = Math.max(0.35, window.innerWidth / Math.max(1, window.innerHeight));
    const reqH = galleryFrame.outerH * 1.24;
    const reqW = galleryFrame.outerW * 1.22;
    const dV = (reqH * 0.5) / tanHalfV;
    const dH = (reqW * 0.5) / (tanHalfV * aspect);
    const dist = Math.max(dV, dH, 10.6);
    return {
      pos: new THREE.Vector3(galleryFrame.centerX, galleryFrame.visualCenterY + 0.08, galleryFrame.frameZ + dist),
      target: new THREE.Vector3(galleryFrame.centerX, galleryFrame.visualCenterY, -10.0),
      fov: 44
    };
  }

  const introState = {
    active: false,
    frozen: false,
    elapsed: 0,
    holdDur: 2.3,
    zoomDur: 3.3,
    startPose: null
  };

  function setMainUIVisible(visible) {
    if (titleCard) titleCard.classList.toggle('intro-ui-hidden', !visible);
    if (dock) dock.classList.toggle('intro-ui-hidden', !visible);
    if (hintEl) hintEl.classList.toggle('intro-ui-hidden', !visible);
    if (introPromptEl) introPromptEl.classList.toggle('hidden', visible);
  }

  function applyIntroAtProgress(holdElapsed, zoomP) {
    const sp = introState.startPose || computeGalleryStartPose();
    const endP = new THREE.Vector3(VIEWS.painting.pos[0], VIEWS.painting.pos[1], VIEWS.painting.pos[2]);
    const endT = new THREE.Vector3(VIEWS.painting.target[0], VIEWS.painting.target[1], VIEWS.painting.target[2]);

    const e = zoomP < 0.5 ? 4 * zoomP * zoomP * zoomP : 1 - Math.pow(-2 * zoomP + 2, 3) / 2;

    const swayAmt = (1 - Math.min(1, zoomP * 3)) * 0.04;
    const swayX = Math.sin(holdElapsed * 0.9) * swayAmt;
    const swayY = Math.cos(holdElapsed * 0.7) * swayAmt * 0.5;

    camera.position.lerpVectors(sp.pos, endP, e);
    camera.position.x += swayX;
    camera.position.y += swayY;
    controls.target.lerpVectors(sp.target, endT, e);
    camera.fov = sp.fov + (VIEWS.painting.fov - sp.fov) * e;
    camera.updateProjectionMatrix();
    camera.lookAt(controls.target);

    // Keep outdoor fog consistent while camera stands further back in museum gallery
    const extraZ = Math.max(0, camera.position.z - VIEWS.painting.pos[2]);
    scene.fog.near = 28 + extraZ;
    scene.fog.far = 108 + extraZ;

    // Oil-varnish glaze dissolves early; gilded frame + museum wall dissolve right as lens crosses portal!
    const glazeAlpha = 1.0 - Math.min(1, zoomP / 0.48);
    const frameAlpha = zoomP < 0.62 ? 1.0 : Math.max(0, 1.0 - (zoomP - 0.62) / 0.30);
    galleryFrame.setOpacity(frameAlpha, glazeAlpha);

    if (zoomP > 0.78) setMainUIVisible(true);
    else setMainUIVisible(false);
  }

  function finishIntro() {
    introState.active = false;
    introState.frozen = false;
    scene.fog.near = 28;
    scene.fog.far = 108;
    galleryFrame.setOpacity(0, 0);
    controls.enabled = true;
    setMainUIVisible(true);
    applyViewImmediate('painting');
  }

  function startIntro(frozenMode, fixedZoomP) {
    transition = null;
    introState.startPose = computeGalleryStartPose();
    introState.elapsed = 0;
    introState.active = !frozenMode;
    introState.frozen = Boolean(frozenMode);
    controls.enabled = false;
    activeView = 'painting';
    syncViewButtons();
    applyIntroAtProgress(0, fixedZoomP != null ? fixedZoomP : 0);
    if (frozenMode && introPromptEl) introPromptEl.classList.add('hidden');
  }

  if (introPromptEl) {
    introPromptEl.addEventListener('click', () => {
      if (introState.active && introState.elapsed < introState.holdDur) {
        introState.elapsed = introState.holdDur;
      } else if (introState.active) {
        finishIntro();
      }
    });
  }
  if (replayBtn) {
    replayBtn.addEventListener('click', () => startIntro(false, 0));
  }

  canvas.addEventListener('pointerdown', () => {
    if (introState.active && introState.elapsed < introState.holdDur) {
      introState.elapsed = introState.holdDur;
    }
  });

  if (initialShot === 'frame') {
    startIntro(true, 0);
  } else if (initialShot === 'introMid') {
    startIntro(true, 0.56);
  } else if ((initialShot && VIEWS[initialShot]) || skipIntroParam) {
    galleryFrame.setOpacity(0, 0);
    setMainUIVisible(true);
    applyViewImmediate(initialShot && VIEWS[initialShot] ? initialShot : 'painting');
  } else {
    startIntro(false, 0);
  }

  // Animation loop
  let simTime = 0;
  let lastNow = performance.now();
  const sledBaseX = dynamic.sledEnsemble.position.x;
  const sledBaseZ = dynamic.sledEnsemble.position.z;
  const sledDirX = Math.sin(dynamic.sledEnsemble.rotation.y);
  const sledDirZ = Math.cos(dynamic.sledEnsemble.rotation.y);

  function updateSmoke(dt) {
    smokeParticles.forEach((p) => {
      p.age = (p.age + dt * p.speed) % 1.0;
      const a = p.age;
      const rise = a * 5.2;
      const driftX = a * a * 2.2 * p.drift;
      const driftZ = -a * 0.55;
      p.sprite.position.set(p.origin.x + driftX, p.origin.y + rise, p.origin.z + driftZ);
      const scale = 0.85 + a * 3.1;
      p.sprite.scale.set(scale, scale, 1);
      p.sprite.material.opacity = Math.sin(a * Math.PI) * 0.25;
    });
  }

  function updateSceneAnimations(dt) {
    simTime += dt;

    // 1. Sled + pushing man + companion advance slowly toward viewer & gently loop
    const cycleDist = 2.6;
    const travel = (simTime * 0.19) % cycleDist;
    dynamic.sledEnsemble.position.x = sledBaseX + sledDirX * travel;
    dynamic.sledEnsemble.position.z = sledBaseZ + sledDirZ * travel;

    // Extend twin runner track behind sled
    const trackLen = 1.6 + travel;
    dynamic.trackL.scale.y = trackLen;
    dynamic.trackR.scale.y = trackLen;
    dynamic.trackL.position.z = travel * 0.5 - 1.1;
    dynamic.trackR.position.z = travel * 0.5 - 1.1;

    // Body bob & leg stride on pusher & companion
    const stepA = simTime * 2.9;
    dynamic.sledPusher.bodyPivot.position.y = Math.abs(Math.sin(stepA)) * 0.032;
    dynamic.sledPusher.leftLeg.rotation.x = Math.sin(stepA) * 0.28;
    dynamic.sledPusher.rightLeg.rotation.x = -Math.sin(stepA) * 0.28;
    dynamic.sledCompanion.bodyPivot.position.y = Math.abs(Math.sin(stepA + 1.2)) * 0.025;
    dynamic.sledCompanion.leftLeg.rotation.x = Math.sin(stepA + 1.2) * 0.20;
    dynamic.sledCompanion.rightLeg.rotation.x = -Math.sin(stepA + 1.2) * 0.20;

    // 2. Pedestrians small-range walking, turning, chatting sway
    dynamic.figures.forEach((f) => {
      if (f.behavior === 'sled') return;
      const t = simTime * f.speed + f.phase;
      if (f.behavior === 'walk') {
        const w = Math.sin(t * 0.45);
        const dir = Math.cos(t * 0.45) >= 0 ? 0 : Math.PI;
        f.group.position.x = f.baseX + Math.sin(f.baseRotY) * w * f.walkDist;
        f.group.position.z = f.baseZ + Math.cos(f.baseRotY) * w * f.walkDist;
        f.group.rotation.y = f.baseRotY + (dir > 0 ? Math.PI : 0) * 0.25 + Math.sin(t * 0.25) * 0.14;
        f.leftLeg.rotation.x = Math.sin(t * 3.0) * 0.22;
        f.rightLeg.rotation.x = -Math.sin(t * 3.0) * 0.22;
        f.bodyPivot.position.y = Math.abs(Math.sin(t * 3.0)) * 0.022;
      } else {
        // Gentle chatting sway & occasional torso turn
        f.bodyPivot.rotation.z = Math.sin(t * 0.9) * 0.028;
        f.bodyPivot.rotation.y = Math.sin(t * 0.65) * 0.09;
        f.rightArm.rotation.x = -0.10 + Math.sin(t * 1.1) * 0.08;
      }
    });

    // 3. Hanging signs & laundry gentle breeze sway
    bldg.swayList.forEach((sw) => {
      sw.obj.rotation[sw.axis] = Math.sin(simTime * sw.speed + sw.phase) * sw.amp;
    });

    // 4. Wall lantern subtle warm breathing glow
    const breath = 1.0 + Math.sin(simTime * 2.1) * 0.08 + Math.sin(simTime * 5.3) * 0.025;
    if (bldg.lanternState.light) bldg.lanternState.light.intensity = 1.25 * breath;
    if (bldg.lanternState.sprite) bldg.lanternState.sprite.material.opacity = 0.70 * breath;
    archLightInner.intensity = 2.3 * (0.97 + Math.sin(simTime * 1.3) * 0.03);

    updateSmoke(dt);
  }

  function updateSnow(dt) {
    if (!snowPoints.visible) return;
    const arr = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      const i3 = i * 3;
      arr[i3 + 1] -= snowSpeeds[i] * dt;
      arr[i3] += Math.sin(simTime * 0.8 + i) * 0.22 * dt + 0.16 * dt;
      if (arr[i3 + 1] < 0) {
        arr[i3 + 1] = 27.5;
        arr[i3] = (Math.random() - 0.5) * 48 + 2;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastNow) * 0.001, 0.05);
    lastNow = now;

    if (introState.active) {
      introState.elapsed += dt;
      if (introState.elapsed <= introState.holdDur) {
        applyIntroAtProgress(introState.elapsed, 0);
      } else {
        const zp = Math.min(1, (introState.elapsed - introState.holdDur) / introState.zoomDur);
        applyIntroAtProgress(introState.elapsed, zp);
        if (zp >= 1) finishIntro();
      }
    } else if (!introState.frozen) {
      if (transition) {
        transition.t = Math.min(transition.t + dt / transition.dur, 1);
        const e = 1 - Math.pow(1 - transition.t, 3);
        camera.position.lerpVectors(transition.startPos, transition.endPos, e);
        controls.target.lerpVectors(transition.startTarget, transition.endTarget, e);
        camera.fov = transition.startFov + (transition.endFov - transition.startFov) * e;
        camera.updateProjectionMatrix();
        if (transition.t >= 1) transition = null;
      }
      controls.update();
      if (camera.position.y < 0.8) camera.position.y = 0.8;
    }

    if (state.anim) updateSceneAnimations(dt);
    else updateSmoke(dt);

    updateSnow(dt);
    renderer.render(scene, camera);
  }

  // Initial smoke placement so frame 0 has wispy smoke immediately
  updateSmoke(0.01);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);

  // Verification helper API
  function countTriangles() {
    let total = 0;
    let meshes = 0;
    scene.traverse((obj) => {
      if (obj.isMesh && obj.geometry) {
        meshes++;
        const idx = obj.geometry.index;
        if (idx) total += idx.count / 3;
        else if (obj.geometry.attributes.position) total += obj.geometry.attributes.position.count / 3;
      }
    });
    return { totalTriangles: Math.round(total), renderTriangles: renderer.info.render.triangles, meshCount: meshes };
  }

  window.__LEICKERT__ = {
    setView: function (name, instant) { if (introState.active || introState.frozen) finishIntro(); setView(name, instant); },
    setToggle: setToggle,
    replayIntro: function () { startIntro(false, 0); },
    finishIntro: finishIntro,
    getState: function () {
      return Object.assign({
        activeView: activeView,
        introActive: introState.active,
        frameVisible: galleryFrame.root.visible,
        cameraPos: camera.position.toArray(),
        target: controls.target.toArray()
      }, state);
    },
    getStats: function () {
      const tri = countTriangles();
      return {
        totalTriangles: tri.totalTriangles,
        renderTriangles: tri.renderTriangles,
        meshCount: tri.meshCount,
        figureCount: dynamic.figures.length,
        activeView: activeView,
        toggles: Object.assign({}, state),
        errors: capturedErrors.slice()
      };
    }
  };
})();
