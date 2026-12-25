// Street Ground, Stalls, Wooden Hay Sled, Vegetable Cart & 26 Low-Poly 19th-Century Figures
(function (global) {
  'use strict';

  function enableShadow(m, cast, recv) {
    m.castShadow = cast !== false;
    m.receiveShadow = recv !== false;
    return m;
  }

  function buildStreetGround(scene, tex, mats) {
    const geo = new THREE.PlaneGeometry(68, 104, 56, 72);
    geo.rotateX(-Math.PI * 0.5);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Gentle snow drift undulations + shallow wheel/sled ruts along street center
      let y = Math.sin(x * 0.35 + z * 0.12) * 0.045 + Math.cos(z * 0.28 - x * 0.2) * 0.035;
      // Depress slightly along central track
      const trackCenter = 1.4 - (z - 10) * 0.12;
      const dist = Math.abs(x - trackCenter);
      if (dist < 2.2) {
        y -= 0.055 * (1 - dist / 2.2);
      }
      // Slight rise against flanking wall bases
      if (x < -3.6 || x > 6.5) y += 0.08;
      pos.setY(i, Math.max(-0.08, y));
    }
    geo.computeVertexNormals();
    const groundMat = new THREE.MeshStandardMaterial({
      map: tex.snowStreet,
      bumpMap: tex.streetBump,
      bumpScale: 0.09,
      roughness: 0.92,
      metalness: 0.02
    });
    const ground = new THREE.Mesh(geo, groundMat);
    ground.position.set(2.0, 0, -10.0);
    ground.receiveShadow = true;
    scene.add(ground);

    // Foreground scattered 3D snowdrifts, muddy stones, cobbles, barrels & crates
    const props = new THREE.Group();
    props.name = 'StreetProps';
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6f655c, roughness: 0.94 });
    const slushMat = new THREE.MeshStandardMaterial({ color: 0x7c6854, roughness: 0.90 });
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xc29e5e, roughness: 0.95 });

    // Very subtle low muddy slush / rut strips curving along foreground street toward vanishing point
    const rutSlushMat = new THREE.MeshStandardMaterial({ color: 0x6f5a46, roughness: 0.94, transparent: true, opacity: 0.42 });
    const rutSpecs = [
      { pts: [[0.95, 16], [1.45, 9], [2.45, 1], [4.2, -9], [7.2, -22]], w: 0.26 },
      { pts: [[2.05, 16], [2.55, 9], [3.55, 1], [5.4, -9], [8.3, -22]], w: 0.22 }
    ];
    rutSpecs.forEach((rs) => {
      const curve = new THREE.CatmullRomCurve3(rs.pts.map(([px, pz]) => new THREE.Vector3(px, 0.02, pz)));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, rs.w * 0.42, 6, false), rutSlushMat);
      tube.scale.y = 0.05;
      tube.receiveShadow = true;
      props.add(tube);
    });

    // Partially buried stones / debris clumps in foreground (like painting bottom edge!)
    const stoneSpots = [
      [-1.8, 13.8, 0.34], [-1.1, 14.4, 0.22], [-2.6, 12.6, 0.28], [0.2, 13.1, 0.19],
      [3.9, 13.4, 0.27], [4.4, 14.2, 0.20], [5.2, 12.6, 0.24], [0.8, 11.4, 0.16],
      [2.8, 12.0, 0.18], [-3.2, 10.6, 0.22], [5.9, 11.4, 0.26], [3.5, 14.9, 0.22],
      [-0.4, 14.7, 0.24], [-4.2, 11.8, 0.28], [1.4, 14.6, 0.18], [4.8, 13.9, 0.20]
    ];
    stoneSpots.forEach(([sx, sz, sr], idx) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 0), idx % 3 === 0 ? slushMat : stoneMat);
      rock.scale.set(1.3, 0.42, 1.0);
      rock.position.set(sx, sr * 0.18, sz);
      rock.rotation.y = idx * 1.1;
      enableShadow(rock, true, true);
      props.add(rock);
    });

    // Dropped straw tufts near sled foreground
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.05), strawMat);
      s.position.set(1.1 + (i % 4) * 0.45 - 0.5, 0.035, 10.2 + Math.floor(i / 4) * 0.65);
      s.rotation.y = i * 0.85;
      props.add(s);
    }

    // Wooden barrels & snow-dusted crates against walls
    const barrelPositions = [
      [-5.9, 7.6], [-5.8, 8.5], [6.4, 9.8], [3.6, -2.5], [5.2, -10.5]
    ];
    barrelPositions.forEach(([bx, bz]) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.72, 10), mats.wood);
      b.position.set(bx, 0.36, bz);
      enableShadow(b, true, true);
      props.add(b);
      const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.05, 10), mats.iron);
      hoop.position.set(bx, 0.52, bz);
      props.add(hoop);
    });

    scene.add(props);
    return ground;
  }

  function createHaySled(mats) {
    const sled = new THREE.Group();
    sled.name = 'WoodenHaySled';

    // Twin upturned curved timber runners via ExtrudeGeometry
    const runnerShape = new THREE.Shape();
    runnerShape.moveTo(-1.05, 0.0);
    runnerShape.lineTo(0.88, 0.0);
    runnerShape.quadraticCurveTo(1.22, 0.02, 1.32, 0.36);
    runnerShape.lineTo(1.22, 0.42);
    runnerShape.quadraticCurveTo(1.12, 0.14, 0.85, 0.12);
    runnerShape.lineTo(-1.05, 0.12);
    runnerShape.closePath();

    const rGeo = new THREE.ExtrudeGeometry(runnerShape, { depth: 0.08, bevelEnabled: false });
    rGeo.rotateY(-Math.PI * 0.5); // align runner length along +Z (forward!)

    const leftRunner = new THREE.Mesh(rGeo, mats.wood);
    leftRunner.position.set(-0.48, 0, -0.05);
    enableShadow(leftRunner, true, true);
    sled.add(leftRunner);

    const rightRunner = new THREE.Mesh(rGeo, mats.wood);
    rightRunner.position.set(0.56, 0, -0.05);
    enableShadow(rightRunner, true, true);
    sled.add(rightRunner);

    // Crossbeams and plank bed
    for (let z = -0.75; z <= 0.65; z += 0.35) {
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.08), mats.wood);
      postL.position.set(-0.52, 0.28, z);
      enableShadow(postL, true, true);
      sled.add(postL);
      const postR = postL.clone();
      postR.position.x = 0.52;
      sled.add(postR);
    }

    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.09, 1.88), mats.lightWood);
    bed.position.set(0, 0.42, -0.04);
    enableShadow(bed, true, true);
    sled.add(bed);

    // Slatted wooden sideboards
    [-0.56, 0.56].forEach((sx) => {
      [0.60, 0.78].forEach((sy) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 1.82), mats.lightWood);
        rail.position.set(sx, sy, -0.04);
        enableShadow(rail, true, true);
        sled.add(rail);
      });
    });

    // Front wooden board & rear push handles
    const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.38, 0.07), mats.lightWood);
    frontBoard.position.set(0, 0.64, 0.86);
    enableShadow(frontBoard, true, true);
    sled.add(frontBoard);

    [-0.48, 0.48].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.08), mats.wood);
      p.position.set(px, 0.84, -0.96);
      p.rotation.x = -0.35;
      enableShadow(p, true, true);
      sled.add(p);
    });
    const pushBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.06, 8), mats.wood);
    pushBar.rotation.z = Math.PI * 0.5;
    pushBar.position.set(0, 1.18, -1.16);
    enableShadow(pushBar, true, true);
    sled.add(pushBar);

    // Organic piled mound of golden-ochre hay/produce + rustic cloth drape (rich contrast on snow)
    const hayMat1 = new THREE.MeshStandardMaterial({ color: 0x8a5d1c, roughness: 0.96 });
    const hayMat2 = new THREE.MeshStandardMaterial({ color: 0x6f4814, roughness: 0.96 });
    const clothMat = new THREE.MeshStandardMaterial({ color: 0x5c4635, roughness: 0.94 });

    const moundSpecs = [
      [0, 0.72, 0.15, 0.58, 0.38, 0.65, hayMat1],
      [-0.22, 0.68, -0.25, 0.42, 0.34, 0.52, hayMat2],
      [0.24, 0.74, -0.18, 0.40, 0.36, 0.48, hayMat1],
      [0.05, 0.86, 0.02, 0.44, 0.30, 0.46, hayMat2],
      [-0.08, 0.66, 0.46, 0.46, 0.28, 0.34, hayMat1]
    ];
    moundSpecs.forEach(([mx, my, mz, sx, sy, sz, mat]) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), mat);
      m.scale.set(sx, sy, sz);
      m.position.set(mx, my, mz);
      enableShadow(m, true, true);
      sled.add(m);
    });

    // Angled straw stalks across hay mound for crisp silhouette texture
    const stalkSpecs = [
      [-0.36, 0.86, 0.32, 0.25, 0.42, 0.2], [0.38, 0.88, 0.24, -0.22, -0.52, -0.18],
      [-0.18, 0.98, 0.12, 0.18, 0.75, 0.12], [0.22, 1.00, 0.04, -0.15, -0.68, 0.10],
      [-0.32, 0.84, -0.22, -0.28, 0.35, -0.25], [0.34, 0.86, -0.26, 0.24, -0.45, 0.20],
      [0.02, 0.96, 0.38, 0.32, 0.12, 0.16], [-0.14, 0.90, -0.34, -0.30, -0.18, -0.15],
      [0.44, 0.82, 0.05, 0.12, 1.15, 0.22], [-0.44, 0.82, -0.02, -0.12, -1.10, -0.22]
    ];
    stalkSpecs.forEach(([tx, ty, tz, rx, ry, rz], idx) => {
      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.55), idx % 2 === 0 ? hayMat1 : hayMat2);
      stalk.position.set(tx, ty, tz);
      stalk.rotation.set(rx, ry, rz);
      enableShadow(stalk, true, true);
      sled.add(stalk);
    });

    // Folded cloth strap across middle of load
    const drape = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.36), clothMat);
    drape.position.set(0, 0.96, -0.08);
    drape.rotation.z = 0.06;
    enableShadow(drape, true, true);
    sled.add(drape);

    return sled;
  }

  function buildMarketStalls(scene, mats) {
    const g = new THREE.Group();
    g.name = 'MarketStalls';

    // 1. Bottom-Left Stall under House L1 snow awning
    const leftStall = new THREE.Group();
    leftStall.position.set(-4.2, 0, 7.6);
    leftStall.rotation.y = 0.14;
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.82, 1.05), mats.wood);
    table.position.y = 0.41;
    enableShadow(table, true, true);
    leftStall.add(table);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.14, 1.12), mats.clothCream);
    cloth.position.y = 0.84;
    enableShadow(cloth, true, true);
    leftStall.add(cloth);
    // Woven baskets with bread/roots
    const basketMat = new THREE.MeshStandardMaterial({ color: 0xa67c44, roughness: 0.94 });
    const rootMat = new THREE.MeshStandardMaterial({ color: 0x9c5e38, roughness: 0.92 });
    const breadMat = new THREE.MeshStandardMaterial({ color: 0xbf8c4c, roughness: 0.9 });
    [-0.9, -0.1, 0.72].forEach((bx, idx) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.21, 0.28, 9), basketMat);
      b.position.set(bx, 1.04, 0.06);
      enableShadow(b, true, true);
      leftStall.add(b);
      for (let k = 0; k < 4; k++) {
        const item = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 5), idx === 1 ? rootMat : breadMat);
        item.position.set(bx + (k - 1.5) * 0.08, 1.18, (k % 2 - 0.5) * 0.10);
        leftStall.add(item);
      }
    });
    g.add(leftStall);

    // 2. Bottom-Right Vegetable Handcart & Stall (selling cabbages & greens!)
    const cart = new THREE.Group();
    cart.name = 'VegetableHandcart';
    cart.position.set(4.85, 0, 8.2);
    cart.rotation.y = -0.35;

    // Two spoked wooden wheels
    [-0.58, 0.58].forEach((wx) => {
      const wheel = new THREE.Group();
      wheel.position.set(wx, 0.48, 0);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 8, 18), mats.wood);
      rim.rotation.y = Math.PI * 0.5;
      enableShadow(rim, true, true);
      wheel.add(rim);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8), mats.iron);
      hub.rotation.z = Math.PI * 0.5;
      wheel.add(hub);
      for (let s = 0; s < 8; s++) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.88, 0.04), mats.wood);
        sp.rotation.x = (s / 8) * Math.PI;
        wheel.add(sp);
      }
      cart.add(wheel);
    });

    // Cart body & handles
    const cBed = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.10, 1.65), mats.lightWood);
    cBed.position.y = 0.52;
    enableShadow(cBed, true, true);
    cart.add(cBed);
    [-0.50, 0.50].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 1.62), mats.wood);
      side.position.set(sx, 0.72, 0);
      enableShadow(side, true, true);
      cart.add(side);
      // Long pull handles
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.05), mats.wood);
      handle.position.set(sx, 0.54, 1.25);
      cart.add(handle);
    });
    // Support front legs
    [-0.44, 0.44].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.06), mats.wood);
      leg.position.set(lx, 0.26, 0.68);
      cart.add(leg);
    });

    // Heaped 3D green cabbages & leafy greens
    const greenMats = [
      new THREE.MeshStandardMaterial({ color: 0x4b6c3c, roughness: 0.86 }),
      new THREE.MeshStandardMaterial({ color: 0x62854b, roughness: 0.86 }),
      new THREE.MeshStandardMaterial({ color: 0x3b562e, roughness: 0.90 })
    ];
    for (let i = 0; i < 20; i++) {
      const cab = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 + (i % 3) * 0.03, 0), greenMats[i % 3]);
      cab.position.set(
        ((i % 5) - 2) * 0.18 + ((i % 2) - 0.5) * 0.04,
        0.72 + Math.floor(i / 10) * 0.15 + (i % 2) * 0.04,
        (Math.floor((i % 10) / 5) - 0.5) * 0.78 + (i % 3 - 1) * 0.12
      );
      enableShadow(cab, true, true);
      cart.add(cab);
    }

    // Small vegetable crate beside cart
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.55), mats.lightWood);
    crate.position.set(0.95, 0.21, -0.55);
    enableShadow(crate, true, true);
    cart.add(crate);
    for (let i = 0; i < 5; i++) {
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.10, 0), greenMats[i % 3]);
      c2.position.set(0.75 + i * 0.10, 0.48, -0.55 + (i % 2 - 0.5) * 0.15);
      cart.add(c2);
    }
    g.add(cart);

    // Small basket beside archway left vendor
    const archBasketMat = new THREE.MeshStandardMaterial({ color: 0xa67c44, roughness: 0.94 });
    const archBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.20, 0.28, 9), archBasketMat);
    archBasket.position.set(-2.95, 0.14, 1.55);
    enableShadow(archBasket, true, true);
    g.add(archBasket);

    scene.add(g);
  }

  function createWinterFigure(spec) {
    // Low-poly articulated 3D 19th-century figure (NO silhouettes or capsules)
    const fig = new THREE.Group();
    const s = spec.scale || 1.0;
    fig.scale.setScalar(s);

    const coatMat = new THREE.MeshStandardMaterial({ color: spec.coat || 0x3b2c23, roughness: 0.90 });
    const skirtMat = new THREE.MeshStandardMaterial({ color: spec.skirt || spec.coat || 0x342923, roughness: 0.92 });
    const accentMat = new THREE.MeshStandardMaterial({ color: spec.scarf || 0x9c8266, roughness: 0.90 });
    const skinMat = new THREE.MeshStandardMaterial({ color: spec.skin || 0xc4926e, roughness: 0.78 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x221b17, roughness: 0.85 });
    const hatMat = new THREE.MeshStandardMaterial({ color: spec.hatColor || 0x2c2623, roughness: 0.90 });

    const bodyPivot = new THREE.Group();
    if (spec.lean) bodyPivot.rotation.x = spec.lean;
    fig.add(bodyPivot);

    // Legs & boots (visible especially for men and walking stride!)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.10, 0.72, 0);
    const lShin = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.64, 6), coatMat);
    lShin.position.y = -0.32;
    enableShadow(lShin, true, true);
    leftLeg.add(lShin);
    const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.21), bootMat);
    lBoot.position.set(0, -0.67, 0.05);
    leftLeg.add(lBoot);
    fig.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.10, 0.72, 0);
    const rShin = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.64, 6), coatMat);
    rShin.position.y = -0.32;
    enableShadow(rShin, true, true);
    rightLeg.add(rShin);
    const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.21), bootMat);
    rBoot.position.set(0, -0.67, 0.05);
    rightLeg.add(rBoot);
    fig.add(rightLeg);

    // Long skirt OR long overcoat tail
    if (spec.gender === 'f') {
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.34, 0.84, 8), skirtMat);
      skirt.position.y = 0.50;
      enableShadow(skirt, true, true);
      bodyPivot.add(skirt);
      if (spec.apron) {
        const apron = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.54, 0.08), new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.9 }));
        apron.position.set(0, 0.56, 0.21);
        apron.rotation.x = -0.14;
        bodyPivot.add(apron);
      }
    } else {
      const coatTail = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.27, 0.50, 7), coatMat);
      coatTail.position.y = 0.68;
      enableShadow(coatTail, true, true);
      bodyPivot.add(coatTail);
    }

    // Upper torso / jacket / shawl
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.56, 7), coatMat);
    torso.scale.set(1.12, 1.0, 0.78);
    torso.position.y = 1.12;
    enableShadow(torso, true, true);
    bodyPivot.add(torso);

    // Winter scarf / shoulder shawl
    const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.20, 7), accentMat);
    shawl.scale.set(1.08, 1.0, 0.82);
    shawl.position.y = 1.36;
    enableShadow(shawl, true, true);
    bodyPivot.add(shawl);

    // Articulated arms (upper + forearm)
    function makeArm(sideX, fwdRot) {
      const armPivot = new THREE.Group();
      armPivot.position.set(sideX * 0.24, 1.32, 0);
      armPivot.rotation.x = fwdRot || 0;
      armPivot.rotation.z = sideX * -0.10;
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.055, 0.30, 6), coatMat);
      upper.position.y = -0.15;
      enableShadow(upper, true, true);
      armPivot.add(upper);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.28, 6), coatMat);
      fore.position.set(0, -0.38, 0.06);
      fore.rotation.x = -0.35;
      enableShadow(fore, true, true);
      armPivot.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 5, 5), skinMat);
      hand.position.set(0, -0.52, 0.11);
      armPivot.add(hand);
      bodyPivot.add(armPivot);
      return armPivot;
    }

    const leftArm = makeArm(-1, spec.leftArmX != null ? spec.leftArmX : (spec.pushing ? -1.05 : -0.12));
    const rightArm = makeArm(1, spec.rightArmX != null ? spec.rightArmX : (spec.pushing ? -1.05 : 0.12));

    // Neck & head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 7), skinMat);
    head.scale.set(0.95, 1.08, 0.98);
    head.position.set(0, 1.56, 0.03);
    enableShadow(head, true, true);
    bodyPivot.add(head);

    // Period headwear
    if (spec.hat === 'headscarf') {
      const scarf = new THREE.Mesh(new THREE.SphereGeometry(0.155, 8, 7), hatMat);
      scarf.position.set(0, 1.59, -0.055);
      scarf.scale.set(1.06, 1.04, 0.88);
      bodyPivot.add(scarf);
      const hairBrow = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.05, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.92 })
      );
      hairBrow.position.set(0, 1.64, 0.09);
      bodyPivot.add(hairBrow);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 6), hatMat);
      tail.position.set(0, 1.44, -0.12);
      tail.rotation.x = -0.4;
      bodyPivot.add(tail);
    } else if (spec.hat === 'cap') {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.11, 8), hatMat);
      cap.position.set(0, 1.66, 0.0);
      bodyPivot.add(cap);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.14), hatMat);
      brim.position.set(0, 1.62, 0.14);
      bodyPivot.add(brim);
    } else if (spec.hat === 'brimmed') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.035, 10), hatMat);
      brim.position.set(0, 1.65, 0.0);
      bodyPivot.add(brim);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.135, 0.16, 8), hatMat);
      crown.position.set(0, 1.74, 0.0);
      bodyPivot.add(crown);
    } else {
      // Hood
      const hood = new THREE.Mesh(new THREE.DodecahedronGeometry(0.165, 0), coatMat);
      hood.position.set(0, 1.58, -0.03);
      bodyPivot.add(hood);
    }

    // Special carried props
    if (spec.headBasket) {
      const hb = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.21, 0.26, 10),
        new THREE.MeshStandardMaterial({ color: 0xc29248, roughness: 0.92 })
      );
      hb.position.set(0, 1.84, 0);
      enableShadow(hb, true, true);
      bodyPivot.add(hb);
      leftArm.rotation.x = -2.2;
      rightArm.rotation.x = -0.3;
    }
    if (spec.cane) {
      const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.96, 5), new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.85 }));
      cane.position.set(0.31, 0.48, 0.18);
      cane.rotation.x = 0.12;
      fig.add(cane);
    }
    if (spec.armBasket) {
      const ab = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.18, 8), new THREE.MeshStandardMaterial({ color: 0xab7d3e, roughness: 0.94 }));
      ab.position.set(-0.29, 0.86, 0.14);
      bodyPivot.add(ab);
    }

    fig.position.set(spec.x, spec.y || 0, spec.z);
    fig.rotation.y = spec.rotY || 0;

    return {
      group: fig,
      bodyPivot,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      baseX: spec.x,
      baseY: spec.y || 0,
      baseZ: spec.z,
      baseRotY: spec.rotY || 0,
      behavior: spec.behavior || 'chat',
      phase: spec.phase || Math.random() * Math.PI * 2,
      speed: spec.speed || (0.8 + Math.random() * 0.6),
      walkDist: spec.walkDist || 0.9
    };
  }

  function buildFiguresAndSled(scene, mats) {
    const figures = [];
    const figGroup = new THREE.Group();
    figGroup.name = 'Figures';

    // 1. CENTER FOREGROUND SLED PAIR (moves together slowly forward!)
    const sledEnsemble = new THREE.Group();
    sledEnsemble.name = 'SledEnsemble';
    sledEnsemble.position.set(1.65, 0, 7.65);
    sledEnsemble.rotation.y = 0.16;

    const sled = createHaySled(mats);
    sled.position.set(0, 0, 0.55);
    sledEnsemble.add(sled);

    const pusher = createWinterFigure({
      x: 0.0, z: -0.92, rotY: 0, gender: 'm', scale: 1.02,
      coat: 0x181f29, scarf: 0x6e2b20, hat: 'cap', hatColor: 0x2a3532,
      lean: 0.42, pushing: true, behavior: 'sled', phase: 0
    });
    sledEnsemble.add(pusher.group);
    figures.push(pusher);

    const companion = createWinterFigure({
      x: 0.92, z: -0.18, rotY: 0.06, gender: 'f', scale: 0.97,
      coat: 0x3b261b, skirt: 0x271d18, scarf: 0x8f7152, hat: 'headscarf', hatColor: 0xe3dac8,
      apron: true, lean: 0.14, behavior: 'sled', phase: 1.6
    });
    sledEnsemble.add(companion.group);
    figures.push(companion);
    scene.add(sledEnsemble);

    // Dynamic twin runner track ribbons lengthening behind the sled as it advances
    const trackMat = new THREE.MeshStandardMaterial({ color: 0x6b5846, roughness: 0.95, transparent: true, opacity: 0.55 });
    const trackL = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.0), trackMat);
    trackL.rotation.x = -Math.PI * 0.5;
    trackL.position.set(-0.48, 0.028, -0.5);
    const trackR = trackL.clone();
    trackR.position.x = 0.52;
    const trackGroup = new THREE.Group();
    trackGroup.position.set(1.65, 0, 7.65);
    trackGroup.rotation.y = 0.16;
    trackGroup.add(trackL, trackR);
    scene.add(trackGroup);

    // 2. ARCHWAY GROUP (6 figures: red-coated figure, basket-on-head woman, left vendor, 3 inside warm arch!)
    const specs = [
      // Red-coated focal person right-front of arch
      { x: -1.15, z: 2.05, rotY: -0.45, gender: 'f', scale: 0.98, coat: 0x8f221b, skirt: 0x5c1a16, scarf: 0xcbb694, hat: 'headscarf', hatColor: 0xe2d8c5, behavior: 'chat' },
      // Woman balancing woven basket on her head
      { x: -0.15, z: 2.75, rotY: -0.18, gender: 'f', scale: 0.96, coat: 0x453e2c, skirt: 0x362f23, scarf: 0xa8906e, hat: 'headscarf', hatColor: 0xdad0bc, headBasket: true, behavior: 'walk', walkDist: 0.7 },
      // Left jamb vendor
      { x: -2.65, z: 1.55, rotY: 0.85, gender: 'f', scale: 0.95, coat: 0x5e412b, skirt: 0x3d2c20, hat: 'headscarf', hatColor: 0xe0d6c4, apron: true, behavior: 'chat' },
      // 3 backlit figures standing inside warm glowing archway tunnel (world x ≈ -1.9)
      { x: -1.75, z: -1.7, rotY: 0.35, gender: 'm', scale: 0.98, coat: 0x2c2119, hat: 'brimmed', hatColor: 0x1e1712, behavior: 'chat' },
      { x: -2.25, z: -3.2, rotY: -0.25, gender: 'f', scale: 0.95, coat: 0x563520, skirt: 0x382418, hat: 'headscarf', hatColor: 0xe0d4be, behavior: 'chat' },
      { x: -1.60, z: -5.4, rotY: 3.0, gender: 'm', scale: 0.96, coat: 0x382e26, hat: 'cap', hatColor: 0x261f1a, behavior: 'walk', walkDist: 0.5 },

      // 3. BOTTOM-LEFT MARKET STALL GROUP (6 figures tucked cleanly under awning & in front)
      { x: -4.45, z: 6.9, rotY: 0.15, gender: 'f', scale: 0.96, coat: 0x313e35, skirt: 0x262c26, hat: 'headscarf', hatColor: 0xe4dbcb, apron: true, behavior: 'chat' },
      { x: -4.95, z: 8.5, rotY: 2.8, gender: 'f', scale: 0.95, coat: 0x57261c, skirt: 0x2c201a, hat: 'headscarf', hatColor: 0xdccfb9, behavior: 'chat' },
      { x: -4.15, z: 8.65, rotY: -2.9, gender: 'f', scale: 0.94, coat: 0x2c3745, skirt: 0x222830, hat: 'headscarf', hatColor: 0xe6dfd0, armBasket: true, behavior: 'chat' },
      { x: -3.35, z: 8.25, rotY: -2.2, gender: 'f', scale: 0.97, coat: 0x613524, skirt: 0x3a281d, hat: 'headscarf', hatColor: 0xe2d8c6, behavior: 'chat' },
      { x: -2.75, z: 7.75, rotY: -1.7, gender: 'm', scale: 1.0, coat: 0x23201c, hat: 'brimmed', hatColor: 0x171513, behavior: 'chat' },
      { x: -3.65, z: 9.25, rotY: 2.6, gender: 'f', scale: 0.86, coat: 0x82281f, skirt: 0x47201a, hat: 'hood', behavior: 'chat' },

      // 4. BOTTOM-RIGHT VEGETABLE CART & STONE STEPS GROUP (4 figures)
      // Elderly man standing on House R1 stone steps!
      { x: 6.55, y: 0.72, z: 8.35, rotY: -0.95, gender: 'm', scale: 0.96, coat: 0x33271d, scarf: 0x735c44, hat: 'brimmed', hatColor: 0x211a15, cane: true, behavior: 'chat' },
      // Vendor woman beside vegetable cart
      { x: 4.05, z: 8.15, rotY: 0.85, gender: 'f', scale: 0.97, coat: 0x273b2d, skirt: 0x222c24, hat: 'headscarf', hatColor: 0xe5ddce, apron: true, behavior: 'chat' },
      // Customer woman with basket
      { x: 3.45, z: 8.85, rotY: 1.35, gender: 'f', scale: 0.95, coat: 0x4a2e22, skirt: 0x2b1e18, hat: 'headscarf', hatColor: 0xdad0bc, armBasket: true, behavior: 'chat' },
      // Man inspecting cabbages
      { x: 5.25, z: 7.35, rotY: -2.4, gender: 'm', scale: 1.0, coat: 0x2b3640, scarf: 0x692f23, hat: 'cap', hatColor: 0x1f2328, behavior: 'chat' },

      // 5. MIDGROUND STREET PEDESTRIANS (8 figures receding naturally)
      { x: 1.45, z: 1.2, rotY: -0.5, gender: 'm', scale: 0.99, coat: 0x221f1d, hat: 'brimmed', hatColor: 0x181614, behavior: 'walk', walkDist: 1.0 },
      { x: 2.15, z: 0.4, rotY: 2.2, gender: 'f', scale: 0.95, coat: 0x6c231c, skirt: 0x381915, hat: 'headscarf', hatColor: 0xe2d8c5, behavior: 'chat' },
      { x: 3.05, z: -3.6, rotY: 0.25, gender: 'f', scale: 0.96, coat: 0x334038, skirt: 0x252d28, hat: 'headscarf', hatColor: 0xdfd6c4, behavior: 'walk', walkDist: 1.2 },
      { x: 4.55, z: -4.4, rotY: -0.9, gender: 'f', scale: 0.94, coat: 0x82281f, skirt: 0x421f1a, hat: 'headscarf', hatColor: 0xe6dccb, apron: true, behavior: 'chat' },
      { x: 5.35, z: -5.2, rotY: 0.6, gender: 'm', scale: 1.0, coat: 0x2e251f, hat: 'cap', hatColor: 0x1e1915, behavior: 'chat' },
      { x: 6.15, z: -9.8, rotY: 0.1, gender: 'f', scale: 0.95, coat: 0x3a4755, skirt: 0x293038, hat: 'headscarf', hatColor: 0xdad0bc, behavior: 'walk', walkDist: 1.4 },
      { x: 7.45, z: -13.6, rotY: -0.35, gender: 'm', scale: 0.98, coat: 0x2f251e, hat: 'brimmed', hatColor: 0x1f1814, behavior: 'walk', walkDist: 1.1 },
      { x: 8.2, z: -18.5, rotY: 3.0, gender: 'f', scale: 0.95, coat: 0x563c29, skirt: 0x36261c, hat: 'headscarf', hatColor: 0xe2d8c5, behavior: 'chat' }
    ];

    specs.forEach((sp, i) => {
      sp.phase = sp.phase != null ? sp.phase : i * 1.13;
      const fig = createWinterFigure(sp);
      figGroup.add(fig.group);
      figures.push(fig);
    });

    scene.add(figGroup);

    return {
      sledEnsemble,
      sledPusher: pusher,
      sledCompanion: companion,
      trackL,
      trackR,
      trackGroup,
      figures
    };
  }

  global.LeickertProps = {
    buildStreetGround: buildStreetGround,
    buildMarketStalls: buildMarketStalls,
    buildFiguresAndSled: buildFiguresAndSled
  };
})(window);
