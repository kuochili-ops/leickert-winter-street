// 3D Dutch Winter Street Architecture for Charles Leickert Scene (Three.js r147)
(function (global) {
  'use strict';

  function buildMaterials(tex) {
    return {
      brickWarm: new THREE.MeshStandardMaterial({
        map: tex.redBrickWarm, bumpMap: tex.brickBump, bumpScale: 0.08, roughness: 0.90, metalness: 0.02
      }),
      brickHero: new THREE.MeshStandardMaterial({
        map: tex.redBrickHero, bumpMap: tex.brickBump, bumpScale: 0.09, roughness: 0.88, metalness: 0.02
      }),
      brickDark: new THREE.MeshStandardMaterial({
        map: tex.redBrickDark, bumpMap: tex.brickBump, bumpScale: 0.09, roughness: 0.92, metalness: 0.02
      }),
      brickPale: new THREE.MeshStandardMaterial({
        map: tex.paleBeigeBrick, bumpMap: tex.brickBump, bumpScale: 0.05, roughness: 0.88, metalness: 0.02
      }),
      brickCool: new THREE.MeshStandardMaterial({
        map: tex.coolShadowBrick, bumpMap: tex.brickBump, bumpScale: 0.07, roughness: 0.92, metalness: 0.02
      }),
      courtyardWall: new THREE.MeshStandardMaterial({
        map: tex.warmCourtyard, roughness: 0.88, metalness: 0.0,
        emissive: new THREE.Color(0xf0c276), emissiveIntensity: 0.22
      }),
      roofHero: new THREE.MeshStandardMaterial({
        map: tex.roofTileSnowHero, bumpMap: tex.roofBump, bumpScale: 0.14, roughness: 0.78, metalness: 0.02, side: THREE.DoubleSide
      }),
      roofHeavy: new THREE.MeshStandardMaterial({
        map: tex.roofTileSnowHeavy, bumpMap: tex.roofBump, bumpScale: 0.08, roughness: 0.84, metalness: 0.0, side: THREE.DoubleSide
      }),
      snow: new THREE.MeshStandardMaterial({
        color: 0xe6ddd0, roughness: 0.90, metalness: 0.0
      }),
      snowWarm: new THREE.MeshStandardMaterial({
        color: 0xede5d7, roughness: 0.86, metalness: 0.0
      }),
      snowShadow: new THREE.MeshStandardMaterial({
        color: 0xc8c0b4, roughness: 0.92, metalness: 0.0
      }),
      stone: new THREE.MeshStandardMaterial({
        color: 0x9b8f7e, roughness: 0.92, metalness: 0.04
      }),
      stoneDark: new THREE.MeshStandardMaterial({
        color: 0x5c554e, roughness: 0.94, metalness: 0.05
      }),
      wood: new THREE.MeshStandardMaterial({
        map: tex.weatheredWood, roughness: 0.88, metalness: 0.04
      }),
      lightWood: new THREE.MeshStandardMaterial({
        map: tex.lightWood, roughness: 0.86, metalness: 0.02
      }),
      greenWood: new THREE.MeshStandardMaterial({
        map: tex.greenFrameWood, roughness: 0.80, metalness: 0.04
      }),
      iron: new THREE.MeshStandardMaterial({
        color: 0x2a2724, roughness: 0.55, metalness: 0.75
      }),
      glass: new THREE.MeshStandardMaterial({
        map: tex.windowGlass, roughness: 0.25, metalness: 0.35
      }),
      glassGreen: new THREE.MeshStandardMaterial({
        map: tex.windowGlassGreen, roughness: 0.25, metalness: 0.35
      }),
      glassWarm: new THREE.MeshStandardMaterial({
        map: tex.windowGlassWarm, roughness: 0.35, metalness: 0.15,
        emissive: new THREE.Color(0xffbe68), emissiveIntensity: 0.35
      }),
      icicle: new THREE.MeshStandardMaterial({
        color: 0xdce6ea, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.78
      }),
      churchStone: new THREE.MeshStandardMaterial({
        map: tex.churchStone, color: 0x80858c, roughness: 0.92, metalness: 0.06
      }),
      churchSlate: new THREE.MeshStandardMaterial({
        color: 0x2d3238, roughness: 0.78, metalness: 0.14
      }),
      vineStem: new THREE.MeshStandardMaterial({
        color: 0x3b2217, roughness: 0.95
      }),
      vineLeaf: new THREE.MeshStandardMaterial({
        color: 0x6e2715, roughness: 0.88, side: THREE.DoubleSide
      }),
      vineLeafBright: new THREE.MeshStandardMaterial({
        color: 0x8d3419, roughness: 0.86, side: THREE.DoubleSide
      }),
      lanternGlow: new THREE.MeshBasicMaterial({ color: 0xfff0bf }),
      clothCream: new THREE.MeshStandardMaterial({ color: 0xd9cbb6, roughness: 0.92, side: THREE.DoubleSide }),
      clothBeige: new THREE.MeshStandardMaterial({ color: 0xbda88f, roughness: 0.92, side: THREE.DoubleSide }),
      clothRust: new THREE.MeshStandardMaterial({ color: 0x8e523f, roughness: 0.92, side: THREE.DoubleSide }),
      plaque: new THREE.MeshStandardMaterial({ map: tex.plaqueTex, roughness: 0.82 })
    };
  }

  function enableShadow(mesh, cast, receive) {
    mesh.castShadow = cast !== false;
    mesh.receiveShadow = receive !== false;
    return mesh;
  }

  function addBox(parent, w, h, d, mat, x, y, z, cast, receive) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    enableShadow(m, cast, receive);
    parent.add(m);
    return m;
  }

  function addSnowPillow(parent, w, h, d, x, y, z, mat) {
    const g = new THREE.BoxGeometry(w, h, d, 2, 1, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) > 0) {
        pos.setX(i, pos.getX(i) * 0.92);
        pos.setZ(i, pos.getZ(i) * 0.9);
        pos.setY(i, pos.getY(i) + 0.04 * (1 - Math.abs(pos.getX(i)) / (w * 0.55)));
      }
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    enableShadow(m, false, true);
    parent.add(m);
    return m;
  }

  function addSteppedGable(parent, w, baseH, peakAddH, depth, steps, brickMat, stoneMat, snowMat, zOffset, facingZ) {
    // Classic Dutch trapgevel built from real stepped brick tiers + stone copings + snow pillows
    const tierH = peakAddH / steps;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1 || 1);
      const tw = w * (1 - t * 0.72);
      const ty = baseH + i * tierH + tierH * 0.5;
      addBox(parent, tw, tierH + 0.02, depth, brickMat, 0, ty, zOffset);
      // Coping stones & snow on outer shoulders
      if (i > 0) {
        const prevW = w * (1 - ((i - 1) / (steps - 1 || 1)) * 0.72);
        const shoulderW = (prevW - tw) * 0.5 + 0.08;
        const leftX = -tw * 0.5 - shoulderW * 0.5 + 0.04;
        const rightX = tw * 0.5 + shoulderW * 0.5 - 0.04;
        const sy = baseH + i * tierH;
        addBox(parent, shoulderW, 0.14, depth + 0.12, stoneMat, leftX, sy + 0.05, zOffset, true, true);
        addBox(parent, shoulderW, 0.14, depth + 0.12, stoneMat, rightX, sy + 0.05, zOffset, true, true);
        addSnowPillow(parent, shoulderW + 0.04, 0.18, depth + 0.16, leftX, sy + 0.17, zOffset, snowMat);
        addSnowPillow(parent, shoulderW + 0.04, 0.18, depth + 0.16, rightX, sy + 0.17, zOffset, snowMat);
      }
      if (i === steps - 1) {
        addBox(parent, tw + 0.14, 0.16, depth + 0.14, stoneMat, 0, baseH + peakAddH + 0.06, zOffset);
        addSnowPillow(parent, tw + 0.18, 0.22, depth + 0.18, 0, baseH + peakAddH + 0.22, zOffset, snowMat);
      }
    }
    // Recessed dark timber attic hoist hatch on stepped gable
    if (facingZ !== 0) {
      const fz = zOffset + (facingZ > 0 ? depth * 0.5 : -depth * 0.5);
      const dir = facingZ > 0 ? 1 : -1;
      const hw = w * 0.24;
      const hh = Math.min(peakAddH * 0.34, 1.15);
      const hy = baseH + peakAddH * 0.36;
      addBox(parent, hw + 0.14, hh + 0.14, 0.08, stoneMat, 0, hy, fz + dir * 0.02, false, true);
      const shutterMat = new THREE.MeshStandardMaterial({ color: 0x221912, roughness: 0.92, metalness: 0.05 });
      addBox(parent, hw, hh, 0.10, shutterMat, 0, hy, fz + dir * 0.06, false, true);
      // Iron cross straps
      const strapMat = new THREE.MeshStandardMaterial({ color: 0x181513, roughness: 0.6, metalness: 0.6 });
      addBox(parent, hw * 0.96, 0.06, 0.04, strapMat, 0, hy + hh * 0.24, fz + dir * 0.12, false, false);
      addBox(parent, hw * 0.96, 0.06, 0.04, strapMat, 0, hy - hh * 0.24, fz + dir * 0.12, false, false);
      addBox(parent, 0.05, hh * 0.98, 0.04, strapMat, 0, hy, fz + dir * 0.12, false, false);
      addBox(parent, hw + 0.18, 0.10, 0.18, snowMat, 0, hy - hh * 0.5 - 0.06, fz + dir * 0.06, false, true);
      // Small wooden hoist beam sticking out above hatch
      if (facingZ > 0) {
        addBox(parent, 0.12, 0.12, 0.62, shutterMat, 0, baseH + peakAddH - 0.25, fz + 0.32, true, false);
      }
    }
  }

  function addWindow(parent, x, y, z, w, h, rotY, mats, opts) {
    opts = opts || {};
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY || 0;

    const frameMat = opts.green ? mats.greenWood : mats.wood;
    const glassMat = opts.warm ? mats.glassWarm : (opts.green ? mats.glassGreen : mats.glass);

    // Outer recessed frame
    addBox(g, w + 0.16, h + 0.16, 0.14, frameMat, 0, 0, 0.02, true, true);
    // Glass pane slightly forward of inner frame back
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), glassMat);
    pane.position.z = 0.095;
    g.add(pane);

    // Sill + snow dusting
    addBox(g, w + 0.28, 0.14, 0.26, mats.stone, 0, -h * 0.5 - 0.08, 0.10, true, true);
    if (opts.snow !== false) {
      addSnowPillow(g, w + 0.26, 0.10, 0.22, 0, -h * 0.5 + 0.02, 0.12, mats.snowWarm);
    }
    // Brick/stone lintel header
    addBox(g, w + 0.24, 0.22, 0.18, mats.stoneDark, 0, h * 0.5 + 0.12, 0.04, true, true);

    // 3D hinged wooden shutters (can protrude outward prominently!)
    if (opts.shutters) {
      const shW = opts.shutterW || (w * 0.48);
      const shMat = opts.shutterGreen ? mats.greenWood : mats.wood;
      const leftAngle = opts.leftAngle != null ? opts.leftAngle : -0.45;
      const rightAngle = opts.rightAngle != null ? opts.rightAngle : 0.65;

      const lPivot = new THREE.Group();
      lPivot.position.set(-w * 0.5 - 0.06, 0, 0.10);
      lPivot.rotation.y = leftAngle;
      addBox(lPivot, shW, h + 0.04, 0.07, shMat, -shW * 0.5, 0, 0, true, true);
      // Cross brace
      addBox(lPivot, shW * 0.9, 0.08, 0.09, mats.iron, -shW * 0.5, h * 0.28, 0.01, false, false);
      addBox(lPivot, shW * 0.9, 0.08, 0.09, mats.iron, -shW * 0.5, -h * 0.28, 0.01, false, false);
      g.add(lPivot);

      const rPivot = new THREE.Group();
      rPivot.position.set(w * 0.5 + 0.06, 0, 0.10);
      rPivot.rotation.y = rightAngle;
      addBox(rPivot, shW, h + 0.04, 0.07, shMat, shW * 0.5, 0, 0, true, true);
      addBox(rPivot, shW * 0.9, 0.08, 0.09, mats.iron, shW * 0.5, h * 0.28, 0.01, false, false);
      addBox(rPivot, shW * 0.9, 0.08, 0.09, mats.iron, shW * 0.5, -h * 0.28, 0.01, false, false);
      g.add(rPivot);
    }

    // Optional projecting dark shutter box / hoist hatch sticking out from facade
    if (opts.projectBox) {
      const box = addBox(g, w * 0.92, h * 0.9, 0.55, mats.wood, 0, 0.05, 0.30, true, true);
      addSnowPillow(g, w * 0.98, 0.11, 0.60, 0, h * 0.50, 0.30, mats.snowWarm);
      box.castShadow = true;
    }

    parent.add(g);
    return g;
  }

  function addIcicles(parent, x1, z1, x2, z2, y, count, mats, seed) {
    let s = (seed || 42) >>> 0;
    const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < count; i++) {
      const t = count <= 1 ? 0.5 : i / (count - 1);
      const ix = x1 + (x2 - x1) * t + (rand() - 0.5) * 0.14;
      const iz = z1 + (z2 - z1) * t + (rand() - 0.5) * 0.10;
      const len = 0.26 + rand() * 0.56;
      const rad = 0.026 + rand() * 0.024;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 5), mats.icicle);
      cone.rotation.x = Math.PI;
      cone.position.set(ix, y - len * 0.5, iz);
      parent.add(cone);
    }
  }

  function addChimney(parent, x, y, z, w, h, d, brickMat, mats, emitters) {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);
    addBox(cg, w, h, d, brickMat, 0, h * 0.5, 0);
    // Corbeled brick cap
    addBox(cg, w + 0.18, 0.20, d + 0.18, brickMat, 0, h + 0.06, 0);
    addBox(cg, w + 0.24, 0.10, d + 0.24, mats.stone, 0, h + 0.18, 0);
    addSnowPillow(cg, w + 0.22, 0.14, d + 0.22, 0, h + 0.28, 0, mats.snowWarm);
    // Terracotta chimney pot
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.42, 7), brickMat);
    pot.position.set(0, h + 0.42, 0);
    enableShadow(pot, true, true);
    cg.add(pot);
    parent.add(cg);

    if (emitters) {
      const worldPos = new THREE.Vector3(0, h + 0.68, 0);
      cg.updateMatrixWorld(true);
      emitters.push({ localObj: cg, offset: worldPos });
    }
    return cg;
  }

  function addHangingSign(parent, x, y, z, rotY, tex, mats, label, motif, swayList) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY || 0;

    // Wrought-iron bracket arm extending along +Z in local frame
    addBox(g, 0.06, 0.06, 1.05, mats.iron, 0, 0.18, 0.52, true, false);
    const diag = addBox(g, 0.05, 0.05, 0.85, mats.iron, 0, 0.0, 0.34, true, false);
    diag.rotation.x = 0.55;
    addBox(g, 0.16, 0.36, 0.08, mats.iron, 0, 0.08, 0.04, true, false);

    // Swinging board pivot
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.16, 0.66);
    // Chains
    addBox(pivot, 0.03, 0.26, 0.03, mats.iron, 0, -0.13, -0.22, false, false);
    addBox(pivot, 0.03, 0.26, 0.03, mats.iron, 0, -0.13, 0.22, false, false);

    const signMat = new THREE.MeshStandardMaterial({
      map: tex.makeSignboardTexture(label, motif),
      roughness: 0.82,
      metalness: 0.08
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.90), [
      signMat, signMat, mats.wood, mats.wood, mats.wood, mats.wood
    ]);
    board.position.set(0, -0.56, 0);
    enableShadow(board, true, true);
    pivot.add(board);
    g.add(pivot);
    parent.add(g);

    if (swayList) {
      swayList.push({ obj: pivot, axis: 'z', amp: 0.045, speed: 0.9 + Math.random() * 0.4, phase: Math.random() * Math.PI * 2 });
    }
    return g;
  }

  function addClothesline(parent, p1, p2, mats, swayList) {
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    mid.y -= 0.32;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const ropeGeo = new THREE.TubeGeometry(curve, 12, 0.02, 5, false);
    parent.add(new THREE.Mesh(ropeGeo, mats.iron));

    const clothMats = [mats.clothCream, mats.clothBeige, mats.clothRust, mats.clothCream];
    const items = 3;
    for (let i = 0; i < items; i++) {
      const t = 0.22 + i * 0.28;
      const pt = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      const pivot = new THREE.Group();
      pivot.position.copy(pt);
      pivot.rotation.y = Math.atan2(tangent.z, tangent.x);

      const cw = 0.48 + (i % 2) * 0.14;
      const ch = 0.72 + (i === 1 ? 0.22 : 0);
      const geo = new THREE.PlaneGeometry(cw, ch, 3, 4);
      const pos = geo.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const py = pos.getY(v);
        const px = pos.getX(v);
        const drop = (ch * 0.5 - py) / ch;
        pos.setZ(v, Math.sin(px * 7 + i) * 0.04 * drop + drop * drop * 0.08);
      }
      geo.computeVertexNormals();
      const cloth = new THREE.Mesh(geo, clothMats[i % clothMats.length]);
      cloth.position.y = -ch * 0.5;
      enableShadow(cloth, true, true);
      pivot.add(cloth);
      parent.add(pivot);

      if (swayList) {
        swayList.push({ obj: pivot, axis: 'x', amp: 0.075, speed: 1.15 + i * 0.23, phase: i * 1.4 });
      }
    }
  }

  function addPitchedRoof(parent, w, d, ridgeH, eavesY, overhangX, overhangZ, roofMat, gableMat, mats, ridgeAlongX) {
    const g = new THREE.Group();
    if (ridgeAlongX) {
      // Ridge runs along X axis (front & back slopes face +Z and -Z — classic Hero House roof!)
      const spanZ = d * 0.5 + overhangZ;
      const slopeLen = Math.hypot(spanZ, ridgeH);
      const slopeAng = Math.atan2(ridgeH, spanZ);
      const roofW = w + overhangX * 2;

      const front = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.16, slopeLen), roofMat);
      front.position.set(0, eavesY + ridgeH * 0.5, spanZ * 0.5);
      front.rotation.x = slopeAng;
      enableShadow(front, true, true);
      g.add(front);

      const back = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.16, slopeLen), roofMat);
      back.position.set(0, eavesY + ridgeH * 0.5, -spanZ * 0.5);
      back.rotation.x = -slopeAng;
      enableShadow(back, true, true);
      g.add(back);

      // Triangular brick end gables
      const shape = new THREE.Shape();
      shape.moveTo(-d * 0.5, 0);
      shape.lineTo(d * 0.5, 0);
      shape.lineTo(0, ridgeH);
      shape.closePath();
      const eg = new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: false });
      const leftG = new THREE.Mesh(eg, gableMat);
      leftG.rotation.y = Math.PI * 0.5;
      leftG.position.set(-w * 0.5, eavesY, 0);
      enableShadow(leftG, true, true);
      g.add(leftG);
      const rightG = new THREE.Mesh(eg, gableMat);
      rightG.rotation.y = Math.PI * 0.5;
      rightG.position.set(w * 0.5 - 0.45, eavesY, 0);
      enableShadow(rightG, true, true);
      g.add(rightG);

      // Snow ridge cap
      addSnowPillow(g, roofW + 0.05, 0.24, 0.42, 0, eavesY + ridgeH + 0.10, 0, mats.snowWarm);
    } else {
      // Ridge runs along Z axis (gable faces +Z and -Z)
      const spanX = w * 0.5 + overhangX;
      const slopeLen = Math.hypot(spanX, ridgeH);
      const slopeAng = Math.atan2(ridgeH, spanX);
      const roofD = d + overhangZ * 2;

      const left = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, roofD), roofMat);
      left.position.set(-spanX * 0.5, eavesY + ridgeH * 0.5, 0);
      left.rotation.z = slopeAng;
      enableShadow(left, true, true);
      g.add(left);

      const right = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, roofD), roofMat);
      right.position.set(spanX * 0.5, eavesY + ridgeH * 0.5, 0);
      right.rotation.z = -slopeAng;
      enableShadow(right, true, true);
      g.add(right);

      // Snow ridge cap
      addSnowPillow(g, 0.42, 0.24, roofD + 0.05, 0, eavesY + ridgeH + 0.10, 0, mats.snowWarm);

      // Solid gable triangles front & back
      const shape = new THREE.Shape();
      shape.moveTo(-w * 0.5, 0);
      shape.lineTo(w * 0.5, 0);
      shape.lineTo(0, ridgeH);
      shape.closePath();
      const eg = new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: false });
      const fg = new THREE.Mesh(eg, gableMat);
      fg.position.set(0, eavesY, d * 0.5 - 0.4);
      enableShadow(fg, true, true);
      g.add(fg);
      const bg = new THREE.Mesh(eg, gableMat);
      bg.position.set(0, eavesY, -d * 0.5);
      enableShadow(bg, true, true);
      g.add(bg);
    }
    parent.add(g);
    return g;
  }

  function createArchFacadeWall(w, h, thickness, archCenterX, archW, springY, mat) {
    const hw = w * 0.5;
    const r = archW * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, h);
    shape.lineTo(-hw, h);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(archCenterX - r, 0);
    hole.lineTo(archCenterX + r, 0);
    hole.lineTo(archCenterX + r, springY);
    hole.absarc(archCenterX, springY, r, 0, Math.PI, false);
    hole.lineTo(archCenterX - r, 0);
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 24 });
    // Normalize UVs to world-like brick tiling
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * 0.22, uv.getY(i) * 0.22);
    }
    const mesh = new THREE.Mesh(geo, mat);
    enableShadow(mesh, true, true);
    return mesh;
  }

  function buildExteriorStairs(parent, x, yTop, zStart, dirZ, steps, mats) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, zStart);
    const stairW = 1.15;
    const runTotal = 4.2;
    const stepH = yTop / steps;
    const treadD = runTotal / steps;

    // Covered 2nd-floor timber landing at top
    addBox(sg, 1.55, 0.24, 1.85, mats.wood, 0, yTop - 0.12, -0.75 * dirZ);
    // Landing posts
    addBox(sg, 0.14, yTop, 0.14, mats.wood, 0.68, yTop * 0.5, -1.55 * dirZ);
    addBox(sg, 0.14, yTop, 0.14, mats.wood, 0.68, yTop * 0.5, 0.05 * dirZ);
    addBox(sg, 0.14, 2.55, 0.14, mats.wood, 0.68, yTop + 1.25, -1.55 * dirZ);
    addBox(sg, 0.14, 2.55, 0.14, mats.wood, 0.68, yTop + 1.25, 0.05 * dirZ);
    // Slanted canopy roof + snow
    const canopy = addBox(sg, 1.78, 0.12, 2.15, mats.wood, 0.04, yTop + 2.52, -0.75 * dirZ);
    canopy.rotation.z = -0.18;
    const csnow = addSnowPillow(sg, 1.82, 0.16, 2.20, 0.06, yTop + 2.64, -0.75 * dirZ, mats.snowWarm);
    csnow.rotation.z = -0.18;

    // Twin inclined stringers
    const stringerLen = Math.hypot(runTotal, yTop);
    const stringerAng = Math.atan2(yTop, runTotal) * dirZ;
    [-stairW * 0.48, stairW * 0.48].forEach((ox) => {
      const str = addBox(sg, 0.11, 0.26, stringerLen, mats.wood, ox, yTop * 0.5 - 0.08, runTotal * 0.5 * dirZ);
      str.rotation.x = stringerAng;
    });

    // Individual 3D treads with snow dusting
    for (let i = 0; i < steps; i++) {
      const ty = yTop - (i + 0.5) * stepH;
      const tz = (i + 0.5) * treadD * dirZ;
      addBox(sg, stairW, 0.08, treadD + 0.08, mats.wood, 0, ty, tz);
      addSnowPillow(sg, stairW - 0.08, 0.06, treadD * 0.72, 0, ty + 0.07, tz, mats.snowWarm);
      // Balusters on outer edge
      if (i % 2 === 0) {
        addBox(sg, 0.06, 0.92, 0.06, mats.wood, stairW * 0.48, ty + 0.46, tz);
      }
    }

    // Sloped outer handrail + landing rail
    const rail = addBox(sg, 0.09, 0.09, stringerLen + 0.2, mats.wood, stairW * 0.48, yTop * 0.5 + 0.92, runTotal * 0.5 * dirZ);
    rail.rotation.x = stringerAng;
    addSnowPillow(sg, 0.10, 0.06, stringerLen, stairW * 0.48, yTop * 0.5 + 0.98, runTotal * 0.5 * dirZ, mats.snowWarm).rotation.x = stringerAng;
    addBox(sg, 0.09, 0.09, 1.80, mats.wood, 0.68, yTop + 0.92, -0.75 * dirZ);

    parent.add(sg);
    return sg;
  }

  function buildRussetVine(parent, x, y, z, mats) {
    const vg = new THREE.Group();
    vg.position.set(x, y, z);

    // Twisting woody stems
    const paths = [
      [[0, 0, 0], [0.18, 0.8, 0.08], [-0.1, 1.6, 0.10], [0.35, 2.35, 0.12], [0.85, 2.75, 0.09]],
      [[0.15, 0.2, 0.02], [-0.35, 0.9, 0.10], [-0.55, 1.75, 0.14], [-0.25, 2.55, 0.12]],
      [[-0.08, 0.6, 0.04], [0.45, 1.25, 0.12], [0.78, 1.9, 0.14]]
    ];
    paths.forEach((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      vg.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.045, 5, false), mats.vineStem));
    });

    // Layered russet-red winter foliage tufts
    let s = 888;
    const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 42; i++) {
      const fx = (rand() - 0.42) * 1.65;
      const fy = 0.55 + rand() * 2.45;
      const fz = 0.08 + rand() * 0.26;
      const rad = 0.14 + rand() * 0.22;
      const m = new THREE.Mesh(
        new THREE.DodecahedronGeometry(rad, 0),
        rand() > 0.45 ? mats.vineLeaf : mats.vineLeafBright
      );
      m.scale.set(1.2, 0.85, 0.55);
      m.position.set(fx, fy, fz);
      m.rotation.set(rand() * 2, rand() * 2, rand() * 2);
      enableShadow(m, true, true);
      vg.add(m);
    }

    parent.add(vg);
    return vg;
  }

  function buildChurchTower(scene, mats) {
    const cg = new THREE.Group();
    cg.name = 'ChurchTower';
    cg.position.set(15.6, 0, -51.0);

    // Low church nave silhouette behind/left of tower (grouped so pitched roof aligns with nave!)
    const naveG = new THREE.Group();
    naveG.position.set(-4.5, 0, -2.5);
    addBox(naveG, 14.0, 9.2, 8.2, mats.churchStone, 0, 4.6, 0);
    addPitchedRoof(naveG, 14.0, 8.2, 5.2, 9.2, 0.2, 0.2, mats.churchSlate, mats.churchStone, mats, true);
    cg.add(naveG);

    // Square buttressed Gothic base & shaft (y = 0..17.6)
    const towerW = 5.4;
    addBox(cg, towerW, 17.6, towerW, mats.churchStone, 0, 8.8, 0);
    // Corner buttresses
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      addBox(cg, 1.05, 13.5, 1.05, mats.churchStone, sx * 2.65, 6.75, sz * 2.65);
      addBox(cg, 0.78, 4.0, 0.78, mats.churchStone, sx * 2.48, 15.0, sz * 2.48);
    });

    // Horizontal stone string courses
    [6.5, 11.8, 17.5].forEach((cy) => {
      addBox(cg, towerW + 0.55, 0.45, towerW + 0.55, mats.stoneDark, 0, cy, 0);
    });

    // Tall dark Gothic arched louver windows on all 4 sides
    const archMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.9 });
    [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5].forEach((ry) => {
      const wg = new THREE.Group();
      wg.rotation.y = ry;
      addBox(wg, 0.95, 3.6, 0.25, archMat, -0.95, 14.6, towerW * 0.5 + 0.04, false, false);
      addBox(wg, 0.95, 3.6, 0.25, archMat, 0.95, 14.6, towerW * 0.5 + 0.04, false, false);
      const topL = new THREE.Mesh(new THREE.ConeGeometry(0.49, 0.85, 4), archMat);
      topL.position.set(-0.95, 16.75, towerW * 0.5 + 0.04);
      topL.rotation.y = Math.PI * 0.25;
      wg.add(topL);
      const topR = topL.clone();
      topR.position.x = 0.95;
      wg.add(topR);
      cg.add(wg);
    });

    // 4 Corner pinnacles at gallery level (y = 17.6..21.2)
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const p = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.8, 6), mats.churchStone);
      p.position.set(sx * 2.35, 19.1, sz * 2.35);
      cg.add(p);
    });

    // Octagonal Gothic belfry lantern (y = 17.6..22.2)
    const octCore = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.98, 4.6, 8), mats.churchSlate);
    octCore.position.y = 19.9;
    cg.add(octCore);
    // Slender stone corner columns around belfry for authentic filigree silhouette
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.7, 6), mats.churchStone);
      col.position.set(Math.cos(ang) * 2.08, 19.95, Math.sin(ang) * 2.08);
      cg.add(col);
    }
    // Second recessed crown ring
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.68, 1.6, 8), mats.churchStone);
    crown.position.y = 22.9;
    cg.add(crown);
    const lanternCap = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.38, 2.0, 8), mats.churchSlate);
    lanternCap.position.y = 24.5;
    cg.add(lanternCap);

    // Slender tapering octagonal slate spire (y = 25.4..30.6)
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.16, 5.4, 8), mats.churchSlate);
    spire.position.y = 28.1;
    cg.add(spire);
    // Finial cross
    addBox(cg, 0.12, 1.6, 0.12, mats.iron, 0, 31.3, 0, false, false);
    addBox(cg, 0.82, 0.12, 0.12, mats.iron, 0, 31.55, 0, false, false);

    scene.add(cg);
    return cg;
  }

  function buildTownBuildings(scene, tex) {
    const mats = buildMaterials(tex);
    const root = new THREE.Group();
    root.name = 'Buildings';
    const smokeEmitters = [];
    const swayList = [];
    const lanternState = { sprite: null, light: null, mat: mats.lanternGlow };

    // =========================================================================
    // 1. Far-Left Landscape Extension Wing (House L0)
    // =========================================================================
    const hL0 = new THREE.Group();
    hL0.position.set(-11.4, 0, 5.4);
    addBox(hL0, 7.6, 10.6, 9.4, mats.brickDark, 0, 5.3, 0);
    addPitchedRoof(hL0, 7.6, 9.4, 4.2, 10.6, 0.35, 0.35, mats.roofHero, mats.brickDark, mats, true);
    addSteppedGable(hL0, 6.8, 10.4, 3.8, 0.5, 4, mats.brickDark, mats.stone, mats.snowWarm, 4.55, 1);
    addWindow(hL0, -1.6, 7.4, 4.72, 1.35, 2.0, 0, mats, { shutters: true, leftAngle: -0.6, rightAngle: 0.5 });
    addWindow(hL0, 1.6, 7.4, 4.72, 1.35, 2.0, 0, mats, { shutters: true, leftAngle: -0.35, rightAngle: 0.7 });
    addWindow(hL0, -1.6, 3.8, 4.72, 1.35, 2.0, 0, mats, { green: true });
    addChimney(hL0, -2.0, 13.5, 0.2, 0.9, 2.2, 0.9, mats.brickDark, mats, smokeEmitters);
    addIcicles(hL0, -3.7, 5.0, 3.7, 5.0, 10.55, 12, mats, 11);
    root.add(hL0);

    // =========================================================================
    // 2. Far-Left Painting House (House L1) + Snow-Covered Market Stall Awning
    // =========================================================================
    const hL1 = new THREE.Group();
    hL1.position.set(-6.9, 0, 3.8);
    addBox(hL1, 4.4, 10.4, 8.4, mats.brickWarm, 0, 5.2, 0);
    addPitchedRoof(hL1, 4.4, 8.4, 3.6, 10.4, 0.32, 0.35, mats.roofHero, mats.brickWarm, mats, false);
    addSteppedGable(hL1, 4.4, 10.2, 3.6, 0.48, 4, mats.brickWarm, mats.stone, mats.snowWarm, 3.9, 1);
    addSteppedGable(hL1, 4.4, 10.2, 3.6, 0.48, 4, mats.brickWarm, mats.stone, mats.snowWarm, -3.9, -1);
    addChimney(hL1, -1.2, 12.6, 1.4, 0.85, 2.2, 0.85, mats.brickDark, mats, smokeEmitters);
    addWindow(hL1, 0.0, 7.6, 4.12, 1.25, 1.85, 0, mats, { projectBox: true });
    addWindow(hL1, 1.92, 7.2, 2.1, 1.15, 1.75, Math.PI * 0.5, mats, { shutters: true, leftAngle: -0.7, rightAngle: 0.45 });
    addWindow(hL1, 0.2, 4.6, 4.12, 1.25, 1.7, 0, mats, { green: true });
    // Dark wall signboard on front left
    const plaqueL1 = addBox(hL1, 1.25, 0.82, 0.12, mats.wood, 0.75, 4.85, 4.16);
    addBox(hL1, 1.05, 0.64, 0.06, new THREE.MeshStandardMaterial({
      map: tex.makeSignboardTexture('GRAAN', 'wheat'), roughness: 0.85
    }), 0.75, 4.85, 4.21);
    plaqueL1.castShadow = true;
    addHangingSign(hL1, 1.92, 5.8, 2.8, Math.PI * 0.5, tex, mats, 'KOFFIE', 'cup', swayList);
    addClothesline(hL1, new THREE.Vector3(1.88, 6.2, 0.8), new THREE.Vector3(1.88, 6.0, 3.6), mats, swayList);

    // Ground-floor slanted snow-covered market stall awning (tucked neatly at bottom-left)
    const awningG = new THREE.Group();
    awningG.position.set(1.85, 0, 3.6);
    const awRoof = addBox(awningG, 4.4, 0.16, 2.85, mats.wood, 0, 3.18, 1.35);
    awRoof.rotation.x = 0.28;
    const awSnow = addSnowPillow(awningG, 4.5, 0.24, 2.95, 0, 3.34, 1.35, mats.snowWarm);
    awSnow.rotation.x = 0.28;
    // Support timber posts
    addBox(awningG, 0.14, 2.85, 0.14, mats.wood, -1.9, 1.42, 2.48);
    addBox(awningG, 0.14, 2.85, 0.14, mats.wood, 0.2, 1.42, 2.48);
    addBox(awningG, 0.14, 2.85, 0.14, mats.wood, 1.95, 1.42, 2.48);
    addIcicles(awningG, -2.0, 2.75, 2.1, 2.75, 2.78, 11, mats, 23);
    hL1.add(awningG);
    addIcicles(hL1, -1.9, 4.4, 1.9, 4.4, 10.35, 8, mats, 17);
    root.add(hL1);

    // =========================================================================
    // 3. HERO MAIN HOUSE (House L2) — Huge Orange-Red Roof + REAL Vaulted Archway
    // =========================================================================
    const hL2 = new THREE.Group();
    hL2.name = 'HeroMainHouse';
    const l2W = 6.2, l2H = 10.2, l2D = 8.4;
    const l2CenterX = -2.45;
    hL2.position.set(l2CenterX, 0, -4.2);

    // Arch local center: world x = -1.9 => local x = -1.9 - (-2.45) = +0.55
    const archLocalX = 0.55;
    const archW = 2.65;
    const archSpringY = 3.1;

    // Front & rear walls with true semicircular arch cutouts (ExtrudeGeometry)
    const frontWall = createArchFacadeWall(l2W, l2H, 0.65, archLocalX, archW, archSpringY, mats.brickHero);
    frontWall.position.set(0, 0, l2D * 0.5 - 0.65);
    hL2.add(frontWall);

    const rearWall = createArchFacadeWall(l2W, l2H, 0.65, archLocalX, archW, archSpringY, mats.brickHero);
    rearWall.position.set(0, 0, -l2D * 0.5);
    hL2.add(rearWall);

    // Left & right full side walls
    addBox(hL2, 0.65, l2H, l2D, mats.brickHero, -l2W * 0.5 + 0.325, l2H * 0.5, 0);
    addBox(hL2, 0.65, l2H, l2D, mats.brickHero, l2W * 0.5 - 0.325, l2H * 0.5, 0);

    // Solid left & right mass walls flanking the tunnel inside (strictly between front & rear walls to avoid z-fighting)
    const innerDepth = l2D - 1.30;
    const leftInnerW = (archLocalX - archW * 0.5) - (-l2W * 0.5) - 0.02;
    addBox(hL2, leftInnerW, l2H, innerDepth, mats.brickHero, -l2W * 0.5 + leftInnerW * 0.5, l2H * 0.5, 0);
    const rightInnerW = (l2W * 0.5) - (archLocalX + archW * 0.5) - 0.02;
    addBox(hL2, rightInnerW, l2H, innerDepth, mats.brickHero, l2W * 0.5 - rightInnerW * 0.5, l2H * 0.5, 0);

    // Solid mass above archway inside
    addBox(hL2, archW + 0.06, l2H - (archSpringY + archW * 0.5) - 0.02, innerDepth, mats.brickHero, archLocalX, (archSpringY + archW * 0.5 + l2H) * 0.5, 0);

    // Inner tunnel warm sunlit cream-plaster walls & vaulted ceiling (warm golden, not clipped white!)
    const tunnelMat = new THREE.MeshStandardMaterial({
      color: 0xf0d29c, roughness: 0.88,
      emissive: new THREE.Color(0xf4be6c), emissiveIntensity: 0.36, side: THREE.DoubleSide
    });
    const innerL = new THREE.Mesh(new THREE.PlaneGeometry(l2D - 0.02, archSpringY + 0.05), tunnelMat);
    innerL.rotation.y = Math.PI * 0.5;
    innerL.position.set(archLocalX - archW * 0.5 + 0.02, archSpringY * 0.5, 0);
    hL2.add(innerL);
    const innerR = innerL.clone();
    innerR.rotation.y = -Math.PI * 0.5;
    innerR.position.set(archLocalX + archW * 0.5 - 0.02, archSpringY * 0.5, 0);
    hL2.add(innerR);

    // Barrel vault ceiling: thetaStart=PI/2..3PI/2 with rotation.x=PI/2 places axis on Z and dome on +Y!
    const vaultGeo = new THREE.CylinderGeometry(archW * 0.5 - 0.01, archW * 0.5 - 0.01, l2D - 0.02, 24, 1, true, Math.PI * 0.5, Math.PI);
    const vault = new THREE.Mesh(vaultGeo, tunnelMat);
    vault.rotation.x = Math.PI * 0.5;
    vault.position.set(archLocalX, archSpringY, 0);
    hL2.add(vault);

    // Bright cobbled sunlit tunnel floor
    const tFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(archW + 0.06, l2D + 0.6),
      new THREE.MeshStandardMaterial({
        map: tex.snowStreet, color: 0xf2cfa0, roughness: 0.88,
        emissive: new THREE.Color(0xe6b46a), emissiveIntensity: 0.24
      })
    );
    tFloor.rotation.x = -Math.PI * 0.5;
    tFloor.position.set(archLocalX, 0.025, 0);
    tFloor.receiveShadow = true;
    hL2.add(tFloor);

    // Front arch surround: pilasters, moulded arch ring, semicircular pediment + inscription plaque
    const archFrontZ = l2D * 0.5 + 0.06;
    addBox(hL2, 0.46, archSpringY + 0.25, 0.34, mats.stone, archLocalX - archW * 0.5 - 0.23, (archSpringY + 0.25) * 0.5, archFrontZ + 0.08);
    addBox(hL2, 0.46, archSpringY + 0.25, 0.34, mats.stone, archLocalX + archW * 0.5 + 0.23, (archSpringY + 0.25) * 0.5, archFrontZ + 0.08);

    // Moulded stone arch ring (half torus)
    const archRing = new THREE.Mesh(new THREE.TorusGeometry(archW * 0.5 + 0.16, 0.18, 10, 28, Math.PI), mats.stone);
    archRing.position.set(archLocalX, archSpringY, archFrontZ + 0.08);
    enableShadow(archRing, true, true);
    hL2.add(archRing);

    // Semicircular pediment / tympanum above archway
    const pedBaseY = archSpringY + archW * 0.5 + 0.36;
    addBox(hL2, archW + 1.15, 0.24, 0.44, mats.stone, archLocalX, pedBaseY, archFrontZ + 0.10);
    addSnowPillow(hL2, archW + 1.18, 0.12, 0.44, archLocalX, pedBaseY + 0.16, archFrontZ + 0.12, mats.snowWarm);
    const pedArc = new THREE.Mesh(new THREE.TorusGeometry(archW * 0.5 + 0.28, 0.18, 10, 28, Math.PI), mats.stone);
    pedArc.position.set(archLocalX, pedBaseY + 0.04, archFrontZ + 0.14);
    hL2.add(pedArc);
    const pedFill = new THREE.Mesh(new THREE.CircleGeometry(archW * 0.5 + 0.18, 24, 0, Math.PI), mats.brickWarm);
    pedFill.position.set(archLocalX, pedBaseY + 0.04, archFrontZ + 0.10);
    hL2.add(pedFill);
    // Inscription plaque above arch
    addBox(hL2, 1.56, 0.58, 0.16, mats.plaque, archLocalX, pedBaseY + 0.58, archFrontZ + 0.18);

    // Wrought-iron wall lantern at upper-right of arch pediment
    const lx = archLocalX + archW * 0.5 + 0.52;
    const ly = pedBaseY + 0.85;
    const lz = archFrontZ + 0.42;
    addBox(hL2, 0.06, 0.06, 0.55, mats.iron, lx, ly + 0.28, archFrontZ + 0.26, false, false);
    addBox(hL2, 0.28, 0.38, 0.28, mats.iron, lx, ly, lz, false, false);
    addBox(hL2, 0.22, 0.26, 0.22, mats.lanternGlow, lx, ly, lz, false, false);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 4), mats.iron);
    lCap.position.set(lx, ly + 0.28, lz);
    lCap.rotation.y = Math.PI * 0.25;
    hL2.add(lCap);

    // Lantern glow sprite & light
    const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex.glowTex, color: 0xffd280, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.72
    }));
    glowSprite.scale.set(2.2, 2.2, 1);
    glowSprite.position.set(lx, ly, lz + 0.05);
    hL2.add(glowSprite);
    lanternState.sprite = glowSprite;

    // Warm radiant glow billboard far inside tunnel (warm amber-cream halo, unclipped)
    const archGlowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex.glowTex, color: 0xffd280, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.42
    }));
    archGlowSprite.scale.set(4.5, 4.8, 1);
    archGlowSprite.position.set(archLocalX, 2.3, -l2D * 0.5 + 0.6);
    hL2.add(archGlowSprite);

    // Russet-red withered climbing vine directly left of the archway, hugging brick wall
    buildRussetVine(hL2, archLocalX - archW * 0.5 - 1.05, 2.25, archFrontZ - 0.06, mats);

    // Large upper-center multi-pane window above the archway
    addWindow(hL2, archLocalX + 0.15, 7.65, l2D * 0.5 + 0.02, 1.85, 2.15, 0, mats, { green: false, snow: true });
    // Smaller shuttered left upper window
    addWindow(hL2, -1.95, 7.45, l2D * 0.5 + 0.02, 1.22, 1.68, 0, mats, { shutters: true, leftAngle: -0.5, rightAngle: 0.85 });
    // Subtle decorative wall tie-irons ("muurankers") typical of Dutch brick houses
    [[-1.6, 5.8], [2.2, 5.8], [2.2, 8.9], [-2.2, 8.9]].forEach(([ax, ay]) => {
      addBox(hL2, 0.10, 0.62, 0.08, mats.iron, ax, ay, l2D * 0.5 + 0.06, false, false);
    });

    // Huge steep orange-red tiled pitched roof facing viewer!
    addPitchedRoof(hL2, l2W, l2D, 3.85, l2H, 0.42, 0.45, mats.roofHero, mats.brickHero, mats, true);

    // 3D snow drift cushions along roof front eaves & left corner
    addSnowPillow(hL2, 2.4, 0.24, 1.35, -1.6, 10.65, 3.9, mats.snowWarm).rotation.x = 0.72;
    addSnowPillow(hL2, 2.1, 0.22, 1.15, 1.5, 10.60, 4.0, mats.snowWarm).rotation.x = 0.72;
    addSnowPillow(hL2, 1.8, 0.22, 1.55, -2.0, 12.6, 1.9, mats.snowWarm).rotation.x = 0.72;

    // Long hanging icicles along hero eaves
    addIcicles(hL2, -3.1, 4.65, 3.1, 4.65, 10.12, 16, mats, 31);

    // Wooden skylight / roof ladder frame on left-center slope (matching painting!)
    const ladG = new THREE.Group();
    const slopeAngHero = Math.atan2(3.85, l2D * 0.5 + 0.45);
    ladG.position.set(-1.35, l2H + 2.08, 2.25);
    ladG.rotation.x = slopeAngHero;
    // Frame outline (1.85m wide x 1.35m tall along slope)
    addBox(ladG, 1.85, 0.14, 0.14, mats.lightWood, 0, 0.18, -0.65);
    addBox(ladG, 1.85, 0.14, 0.14, mats.lightWood, 0, 0.18, 0.65);
    addBox(ladG, 0.14, 0.16, 1.44, mats.lightWood, -0.88, 0.18, 0);
    addBox(ladG, 0.14, 0.16, 1.44, mats.lightWood, 0.88, 0.18, 0);
    // Wooden rungs/bars inside frame
    for (let i = -2; i <= 2; i++) {
      addBox(ladG, 0.08, 0.12, 1.32, mats.lightWood, i * 0.34, 0.18, 0);
    }
    addBox(ladG, 1.76, 0.08, 0.09, mats.lightWood, 0, 0.18, -0.18);
    addBox(ladG, 1.76, 0.08, 0.09, mats.lightWood, 0, 0.18, 0.22);
    // Warm sunlit recessed tile interior behind frame
    addBox(ladG, 1.66, 0.06, 1.18, new THREE.MeshStandardMaterial({ color: 0xb9683d, roughness: 0.85 }), 0, 0.08, 0);
    hL2.add(ladG);

    // 3 Brick chimneys on hero house roof
    addChimney(hL2, 0.45, 11.4, 2.7, 0.92, 2.8, 0.85, mats.brickDark, mats, smokeEmitters);
    addChimney(hL2, 2.55, 13.4, 0.0, 0.85, 2.4, 0.85, mats.brickHero, mats, smokeEmitters);
    addChimney(hL2, -2.85, 13.0, -0.2, 0.88, 2.2, 0.88, mats.brickWarm, mats, smokeEmitters);

    // Subtle warm sunlit rear courtyard floor
    const courtFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(11.0, 12.0),
      new THREE.MeshStandardMaterial({ color: 0xdfc08c, roughness: 0.88, emissive: 0xe2ae62, emissiveIntensity: 0.16 })
    );
    courtFloor.rotation.x = -Math.PI * 0.5;
    courtFloor.position.set(-2.5, 0.015, -13.8);
    root.add(courtFloor);

    const cBack = new THREE.Group();
    cBack.position.set(-2.2, 0, -17.5);
    addBox(cBack, 9.6, 10.6, 4.2, mats.courtyardWall, 0, 5.3, 0);
    addPitchedRoof(cBack, 9.6, 4.2, 3.0, 10.6, 0.25, 0.25, mats.roofHeavy, mats.brickPale, mats, true);
    addWindow(cBack, 0.2, 3.2, 2.12, 1.3, 1.8, 0, mats, { warm: true, snow: false });
    addWindow(cBack, -2.2, 6.8, 2.12, 1.2, 1.6, 0, mats, { warm: true, snow: false });
    addWindow(cBack, 2.2, 6.8, 2.12, 1.2, 1.6, 0, mats, { warm: true, snow: false });
    root.add(cBack);

    root.add(hL2);

    // =========================================================================
    // 4. Receding Tall Stepped-Gable Houses Right of Arch (Houses L3, L4, L5)
    // =========================================================================
    // House L3 — tallest focal stepped gable directly right of Hero House
    const hL3 = new THREE.Group();
    hL3.position.set(1.65, 0, -5.2);
    hL3.rotation.y = -0.17;
    addBox(hL3, 2.95, 11.4, 8.2, mats.brickDark, 0, 5.7, 0);
    addPitchedRoof(hL3, 2.95, 8.2, 3.9, 11.4, 0.22, 0.22, mats.roofHero, mats.brickDark, mats, false);
    addSteppedGable(hL3, 2.95, 11.3, 4.5, 0.48, 5, mats.brickDark, mats.stone, mats.snowWarm, 3.92, 1);
    addSteppedGable(hL3, 2.95, 11.3, 4.5, 0.48, 5, mats.brickDark, mats.stone, mats.snowWarm, -3.92, -1);
    addChimney(hL3, -0.8, 13.8, -1.6, 0.72, 2.1, 0.72, mats.brickWarm, mats, smokeEmitters);
    // Front gable windows + projecting shutters
    addWindow(hL3, 0.0, 9.6, 4.12, 1.35, 1.65, 0, mats, { green: true, shutters: true, leftAngle: -0.95, rightAngle: 0.7 });
    addWindow(hL3, 0.0, 6.8, 4.12, 1.55, 2.05, 0, mats, { green: true });
    addWindow(hL3, 0.0, 3.6, 4.12, 1.85, 2.15, 0, mats, { green: true, shutters: true, leftAngle: -0.35, rightAngle: 0.55 });
    // Projecting dark shutter boxes on side street face (+X)
    addWindow(hL3, 1.49, 10.6, 2.3, 0.95, 1.25, Math.PI * 0.5, mats, { projectBox: true });
    addWindow(hL3, 1.49, 7.6, 1.8, 1.05, 1.45, Math.PI * 0.5, mats, { green: true, shutters: true, leftAngle: -0.8, rightAngle: 0.6 });
    addHangingSign(hL3, 1.49, 6.2, 3.3, Math.PI * 0.5, tex, mats, 'HERBERG', 'key', swayList);
    addHangingSign(hL3, 0.2, 4.95, 4.12, 0, tex, mats, 'BAKKER', 'wheat', swayList);
    // Wooden ladder leaning near lower corner of House L3
    const leanL = new THREE.Group();
    leanL.position.set(-1.35, 0, 4.85);
    leanL.rotation.x = -0.30;
    addBox(leanL, 0.08, 3.6, 0.08, mats.lightWood, -0.24, 1.8, 0);
    addBox(leanL, 0.08, 3.6, 0.08, mats.lightWood, 0.24, 1.8, 0);
    for (let r = 0; r < 9; r++) {
      addBox(leanL, 0.52, 0.06, 0.06, mats.lightWood, 0, 0.35 + r * 0.36, 0);
    }
    hL3.add(leanL);
    addClothesline(hL3, new THREE.Vector3(-0.9, 6.1, 4.35), new THREE.Vector3(1.1, 5.95, 4.35), mats, swayList);
    root.add(hL3);

    // House L4 — staggered deeper & right
    const hL4 = new THREE.Group();
    hL4.position.set(3.55, 0, -12.6);
    hL4.rotation.y = -0.17;
    addBox(hL4, 2.8, 10.6, 7.6, mats.brickWarm, 0, 5.3, 0);
    addPitchedRoof(hL4, 2.8, 7.6, 3.6, 10.6, 0.22, 0.22, mats.roofHero, mats.brickWarm, mats, false);
    addSteppedGable(hL4, 2.8, 10.5, 4.2, 0.45, 5, mats.brickWarm, mats.stone, mats.snowWarm, 3.62, 1);
    addSteppedGable(hL4, 2.8, 10.5, 4.2, 0.45, 5, mats.brickWarm, mats.stone, mats.snowWarm, -3.62, -1);
    addChimney(hL4, 0.7, 13.0, -1.1, 0.72, 2.0, 0.72, mats.brickDark, mats, smokeEmitters);
    addWindow(hL4, 0.0, 8.2, 3.82, 1.32, 1.65, 0, mats, { green: true, projectBox: true });
    addWindow(hL4, 0.0, 5.4, 3.82, 1.38, 1.85, 0, mats, { green: true, shutters: true, leftAngle: -0.6, rightAngle: 0.75 });
    addWindow(hL4, 1.42, 7.8, 1.9, 1.05, 1.4, Math.PI * 0.5, mats, { green: true, shutters: true, leftAngle: -0.8, rightAngle: 0.4 });
    addHangingSign(hL4, 1.42, 5.4, 2.7, Math.PI * 0.5, tex, mats, 'KOFFIE', 'cup', swayList);
    addClothesline(hL4, new THREE.Vector3(1.42, 5.7, -0.4), new THREE.Vector3(1.42, 5.5, 2.2), mats, swayList);
    root.add(hL4);

    // House L5 — staggered deeper with DETAILED EXTERIOR WOODEN STAIRCASE
    const hL5 = new THREE.Group();
    hL5.position.set(5.25, 0, -19.2);
    hL5.rotation.y = -0.14;
    addBox(hL5, 2.85, 10.1, 7.4, mats.brickDark, 0, 5.05, 0);
    addPitchedRoof(hL5, 2.85, 7.4, 3.4, 10.1, 0.22, 0.22, mats.roofHero, mats.brickDark, mats, false);
    addSteppedGable(hL5, 2.85, 10.0, 3.9, 0.44, 4, mats.brickDark, mats.stone, mats.snowWarm, 3.5, 1);
    addWindow(hL5, 0.0, 7.8, 3.72, 1.25, 1.55, 0, mats, { green: true, shutters: true, leftAngle: -0.5, rightAngle: 0.65 });
    addWindow(hL5, 1.44, 8.6, 1.9, 1.05, 1.35, Math.PI * 0.5, mats, { projectBox: true });
    addWindow(hL5, 1.44, 5.6, 1.6, 1.05, 1.4, Math.PI * 0.5, mats, { green: true });
    addHangingSign(hL5, 1.44, 4.9, 3.0, Math.PI * 0.5, tex, mats, 'HERBERG', 'sign', swayList);
    // Exterior staircase descending toward viewer (+Z) on right face (+X)
    buildExteriorStairs(hL5, 1.92, 4.15, 0.65, 1, 13, mats);
    root.add(hL5);

    // =========================================================================
    // 5. Right-Center Pale Beige-Tan Gable House (House R_mid, ~66-82% width)
    // =========================================================================
    const hRmid = new THREE.Group();
    hRmid.name = 'PaleGableHouse';
    hRmid.position.set(10.0, 0, -29.5);
    hRmid.rotation.y = -0.10;
    addBox(hRmid, 6.2, 9.8, 6.8, mats.brickPale, 0, 4.9, 0);
    // Triangular snow-covered pitched roof
    addPitchedRoof(hRmid, 6.2, 6.8, 4.0, 9.8, 0.35, 0.35, mats.roofHeavy, mats.brickPale, mats, false);
    addChimney(hRmid, -1.8, 11.4, -0.4, 0.78, 2.2, 0.78, mats.brickWarm, mats, smokeEmitters);
    // Arched ground doorway & arched upper windows
    const archWinMat = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.5, metalness: 0.25 });
    [[-1.35, 6.9], [1.35, 6.9], [-1.35, 4.2], [1.35, 4.2]].forEach(([wx, wy]) => {
      addBox(hRmid, 1.05, 1.45, 0.14, mats.stone, wx, wy, 3.42, false, true);
      addBox(hRmid, 0.84, 1.24, 0.18, mats.glass, wx, wy, 3.44, false, false);
      const top = new THREE.Mesh(new THREE.CircleGeometry(0.52, 14, 0, Math.PI), mats.stone);
      top.position.set(wx, wy + 0.72, 3.50);
      hRmid.add(top);
      const topGlass = new THREE.Mesh(new THREE.CircleGeometry(0.41, 14, 0, Math.PI), mats.glass);
      topGlass.position.set(wx, wy + 0.62, 3.54);
      hRmid.add(topGlass);
    });
    // Tall arched entrance doorway
    addBox(hRmid, 1.55, 2.35, 0.18, archWinMat, 0.0, 1.18, 3.44);
    const doorArc = new THREE.Mesh(new THREE.CircleGeometry(0.77, 16, 0, Math.PI), archWinMat);
    doorArc.position.set(0, 2.35, 3.54);
    hRmid.add(doorArc);
    addIcicles(hRmid, -3.1, 3.7, 3.1, 3.7, 9.75, 10, mats, 51);
    root.add(hRmid);

    // Misty background row buildings behind bend so no horizon gap appears
    const bgSpecs = [
      { x: 4.5, z: -36.5, w: 5.5, h: 11.2, d: 6.5, mat: mats.brickCool },
      { x: 10.6, z: -39.0, w: 6.4, h: 10.6, d: 6.0, mat: mats.brickPale },
      { x: 16.5, z: -34.0, w: 6.0, h: 11.6, d: 7.0, mat: mats.brickCool },
      { x: 1.0, z: -29.0, w: 5.4, h: 10.8, d: 6.2, mat: mats.brickWarm }
    ];
    bgSpecs.forEach((b) => {
      const bg = new THREE.Group();
      bg.position.set(b.x, 0, b.z);
      addBox(bg, b.w, b.h, b.d, b.mat, 0, b.h * 0.5, 0);
      addPitchedRoof(bg, b.w, b.d, 3.2, b.h, 0.2, 0.2, mats.roofHeavy, b.mat, mats, false);
      root.add(bg);
    });

    // =========================================================================
    // 6. Right Street Wall (Houses R3, R2) + Far-Right Foreground House (R1) + Wing (R0)
    // =========================================================================
    const hR3 = new THREE.Group();
    hR3.position.set(14.8, 0, -18.5);
    addBox(hR3, 6.2, 10.6, 8.6, mats.brickCool, 0, 5.3, 0);
    addPitchedRoof(hR3, 6.2, 8.6, 3.6, 10.6, 0.28, 0.28, mats.roofHeavy, mats.brickCool, mats, false);
    addSteppedGable(hR3, 6.2, 10.5, 3.4, 0.45, 4, mats.brickCool, mats.stone, mats.snowWarm, 4.1, 1);
    addWindow(hR3, -3.12, 7.6, 1.5, 1.15, 1.65, -Math.PI * 0.5, mats, { green: true });
    addWindow(hR3, -3.12, 4.6, 1.5, 1.15, 1.65, -Math.PI * 0.5, mats, { shutters: true });
    root.add(hR3);

    const hR2 = new THREE.Group();
    hR2.position.set(13.6, 0, -8.5);
    addBox(hR2, 6.8, 11.2, 9.6, mats.brickCool, 0, 5.6, 0);
    addPitchedRoof(hR2, 6.8, 9.6, 3.8, 11.2, 0.30, 0.30, mats.roofHeavy, mats.brickCool, mats, false);
    addWindow(hR2, -3.42, 7.8, 2.0, 1.25, 1.8, -Math.PI * 0.5, mats, { shutters: true, leftAngle: -0.6, rightAngle: 0.55 });
    addWindow(hR2, -3.42, 4.6, 2.0, 1.25, 1.8, -Math.PI * 0.5, mats, { green: true });
    root.add(hR2);

    // Far-Right Foreground Half-Cropped Red Brick House (House R1)
    const hR1 = new THREE.Group();
    hR1.name = 'RightForegroundHouse';
    hR1.position.set(10.6, 0, 6.1);
    addBox(hR1, 6.8, 11.6, 8.2, mats.brickWarm, 0, 5.8, 0);
    addPitchedRoof(hR1, 6.8, 8.2, 3.8, 11.6, 0.35, 0.35, mats.roofHeavy, mats.brickWarm, mats, true);
    addSteppedGable(hR1, 6.8, 11.4, 3.8, 0.48, 4, mats.brickWarm, mats.stone, mats.snowWarm, 3.9, 1);
    addChimney(hR1, -2.0, 13.8, 1.2, 0.9, 2.4, 0.9, mats.brickDark, mats, smokeEmitters);
    // Hoist beam protruding from upper facade
    addBox(hR1, 0.22, 0.22, 1.35, mats.wood, -2.4, 13.5, 4.5);
    addWindow(hR1, -2.1, 8.1, 4.12, 1.32, 1.95, 0, mats, { green: true, shutters: true, leftAngle: -0.65, rightAngle: 0.5 });
    addWindow(hR1, -3.42, 8.2, 2.1, 1.2, 1.85, -Math.PI * 0.5, mats, { projectBox: true });
    addWindow(hR1, -2.1, 4.8, 4.12, 1.35, 1.95, 0, mats, { green: true });
    addWindow(hR1, -3.42, 4.8, 2.2, 1.25, 1.9, -Math.PI * 0.5, mats, { green: true, shutters: true });
    // Doorway facing left-front corner atop stone steps
    addBox(hR1, 0.16, 2.35, 1.18, mats.wood, -3.42, 1.95, 2.3);
    addIcicles(hR1, -3.4, 4.45, 3.4, 4.45, 11.52, 12, mats, 73);
    // Weathered 3D Stone Steps jutting toward the street (elderly man stands here!)
    const stepG = new THREE.Group();
    stepG.position.set(-3.95, 0, 2.3);
    for (let i = 0; i < 4; i++) {
      const sw = 1.25 - i * 0.08;
      const sh = 0.19;
      addBox(stepG, sw, sh, 1.85 - i * 0.28, mats.stone, 0.35 - i * 0.05, sh * 0.5 + i * sh, 0, true, true);
      addSnowPillow(stepG, sw * 0.9, 0.05, 1.5 - i * 0.25, 0.35 - i * 0.05, sh + i * sh + 0.02, 0.1, mats.snowShadow);
    }
    // Iron handrail beside steps
    addBox(stepG, 0.06, 0.92, 0.06, mats.iron, -0.18, 0.46, 0.85);
    addBox(stepG, 0.06, 0.92, 0.06, mats.iron, 0.58, 1.10, 0.85);
    const railR = addBox(stepG, 0.98, 0.06, 0.06, mats.iron, 0.20, 1.12, 0.85);
    railR.rotation.z = 0.65;
    hR1.add(stepG);
    root.add(hR1);

    // Far-Right Landscape Extension Wing (House R0)
    const hR0 = new THREE.Group();
    hR0.position.set(17.6, 0, 6.8);
    addBox(hR0, 7.2, 10.8, 9.0, mats.brickDark, 0, 5.4, 0);
    addPitchedRoof(hR0, 7.2, 9.0, 3.8, 10.8, 0.3, 0.3, mats.roofHero, mats.brickDark, mats, true);
    addWindow(hR0, -1.6, 7.2, 4.52, 1.35, 1.9, 0, mats, { shutters: true });
    addWindow(hR0, 1.5, 7.2, 4.52, 1.35, 1.9, 0, mats, { green: true });
    root.add(hR0);

    // Add background Gothic Church Tower
    buildChurchTower(scene, mats);

    scene.add(root);

    return {
      root,
      mats,
      smokeEmitters,
      swayList,
      lanternState,
      lanternWorldPos: new THREE.Vector3(l2CenterX + lx, ly, -4.2 + lz),
      archCenterWorld: new THREE.Vector3(l2CenterX + archLocalX, 3.0, -4.2)
    };
  }

  global.LeickertBuildings = { buildTownBuildings: buildTownBuildings };
})(window);
