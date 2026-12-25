// 3D Ornate Museum Picture Frame Portal, Brass Nameplate & Gallery Backdrop (Three.js r147)
(function (global) {
  'use strict';

  function buildGalleryFrame(scene, tex) {
    const root = new THREE.Group();
    root.name = 'MuseumGalleryFrame';

    // Positioned directly along the painting camera's optical axis right in front of VIEWS.painting (z=36.8)
    // Inner aperture sized to preserve the vertical Charles Leickert portrait aspect (3.80 x 5.38 => 0.706)
    const innerW = 3.80;
    const innerH = 5.38;
    const frameZ = 37.8;
    const frameCenterX = 1.85;
    const frameCenterY = 7.78;
    root.position.set(frameCenterX, frameCenterY, frameZ);

    const fadeMaterials = [];
    function regMat(m, baseOpacity) {
      m.transparent = true;
      m.fog = false;
      m.userData.baseOpacity = baseOpacity != null ? baseOpacity : 1.0;
      m.opacity = m.userData.baseOpacity;
      fadeMaterials.push(m);
      return m;
    }

    // 1. Dark museum gallery wall surrounding the portrait portal (giant wall with exact rectangular cutout)
    const wallW = 54;
    const wallH = 38;
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-wallW / 2, -wallH / 2);
    wallShape.lineTo(wallW / 2, -wallH / 2);
    wallShape.lineTo(wallW / 2, wallH / 2);
    wallShape.lineTo(-wallW / 2, wallH / 2);
    wallShape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-innerW / 2, -innerH / 2);
    hole.lineTo(innerW / 2, -innerH / 2);
    hole.lineTo(innerW / 2, innerH / 2);
    hole.lineTo(-innerW / 2, innerH / 2);
    hole.closePath();
    wallShape.holes.push(hole);

    const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.14, bevelEnabled: false });
    const wallUV = wallGeo.attributes.uv;
    for (let i = 0; i < wallUV.count; i++) {
      wallUV.setXY(i, wallUV.getX(i) * 0.12, wallUV.getY(i) * 0.12);
    }
    const wallMat = regMat(new THREE.MeshBasicMaterial({
      map: tex.galleryWallTex,
      color: 0xffffff,
      side: THREE.DoubleSide
    }), 1.0);
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.z = -0.14;
    root.add(wallMesh);

    // Subtle warm gallery spotlight halo cast onto the wall behind the frame & plaque
    const wallGlowMat = regMat(new THREE.SpriteMaterial({
      map: tex.glowTex,
      color: 0xdcb478,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }), 0.18);
    const wallGlow = new THREE.Sprite(wallGlowMat);
    wallGlow.scale.set(11.5, 13.0, 1);
    wallGlow.position.set(0, -0.35, 0.02);
    root.add(wallGlow);

    // 2. Sculpted multi-tiered 3D Ornate Baroque Gold Picture Frame
    const linenMat = regMat(new THREE.MeshStandardMaterial({
      color: 0xd8ccb5,
      roughness: 0.92,
      metalness: 0.0,
      emissive: new THREE.Color(0x524838),
      emissiveIntensity: 0.45
    }), 1.0);
    const goldInnerMat = regMat(new THREE.MeshStandardMaterial({
      color: 0xdfb960,
      roughness: 0.34,
      metalness: 0.72,
      emissive: new THREE.Color(0x6e521b),
      emissiveIntensity: 0.42
    }), 1.0);
    const goldMainMat = regMat(new THREE.MeshStandardMaterial({
      map: tex.goldFrameMap,
      bumpMap: tex.goldFrameBump,
      bumpScale: 0.06,
      roughness: 0.36,
      metalness: 0.68,
      emissive: new THREE.Color(0x634818),
      emissiveIntensity: 0.38
    }), 1.0);
    const goldDarkMat = regMat(new THREE.MeshStandardMaterial({
      color: 0x745420,
      roughness: 0.48,
      metalness: 0.62,
      emissive: new THREE.Color(0x3a280b),
      emissiveIntensity: 0.35
    }), 1.0);
    const darkWalnutMat = regMat(new THREE.MeshStandardMaterial({
      color: 0x2a1d13,
      roughness: 0.78,
      metalness: 0.08,
      emissive: new THREE.Color(0x140d07),
      emissiveIntensity: 0.4
    }), 1.0);

    function addFrameRing(wIn, hIn, borderW, depth, zPos, mat) {
      const wOut = wIn + borderW * 2;
      const top = new THREE.Mesh(new THREE.BoxGeometry(wOut, borderW, depth), mat);
      top.position.set(0, hIn / 2 + borderW / 2, zPos);
      root.add(top);
      // Rotate bottom 180 deg so carved inner bead-and-reel faces the aperture!
      const bot = new THREE.Mesh(new THREE.BoxGeometry(wOut, borderW, depth), mat);
      bot.rotation.z = Math.PI;
      bot.position.set(0, -hIn / 2 - borderW / 2, zPos);
      root.add(bot);
      // Rotate left/right bars 90 deg so carved molding relief runs continuously on all 4 sides!
      const left = new THREE.Mesh(new THREE.BoxGeometry(hIn, borderW, depth), mat);
      left.rotation.z = Math.PI * 0.5;
      left.position.set(-wIn / 2 - borderW / 2, 0, zPos);
      root.add(left);
      const right = new THREE.Mesh(new THREE.BoxGeometry(hIn, borderW, depth), mat);
      right.rotation.z = -Math.PI * 0.5;
      right.position.set(wIn / 2 + borderW / 2, 0, zPos);
      root.add(right);
    }

    // Tier A: Deep shadow rebate lining the aperture
    addFrameRing(innerW - 0.02, innerH - 0.02, 0.04, 0.24, 0.02, darkWalnutMat);
    // Tier B: Cream linen museum slip / inner mat
    addFrameRing(innerW + 0.04, innerH + 0.04, 0.11, 0.16, 0.08, linenMat);
    // Tier C: Inner bright gilded fillet
    addFrameRing(innerW + 0.26, innerH + 0.26, 0.075, 0.22, 0.13, goldInnerMat);
    // Tier D: Main thick carved Baroque ogee gold molding
    addFrameRing(innerW + 0.41, innerH + 0.41, 0.26, 0.30, 0.18, goldMainMat);
    // Tier E: Outer stepped antique-bronze crown lip
    addFrameRing(innerW + 0.93, innerH + 0.93, 0.09, 0.22, 0.11, goldDarkMat);

    // Sculpted 3D Baroque corner ornaments (cartouches + bosses at all 4 corners)
    const cx = innerW / 2 + 0.36;
    const cy = innerH / 2 + 0.36;
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
      const corner = new THREE.Group();
      corner.position.set(sx * cx, sy * cy, 0.30);
      const med = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.12), goldInnerMat);
      med.rotation.z = Math.PI * 0.25;
      corner.add(med);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldInnerMat);
      boss.scale.set(1.0, 1.0, 0.55);
      boss.position.z = 0.07;
      corner.add(boss);
      root.add(corner);
    });

    // Subtle mid-rail decorative gold crest top & bottom
    [1, -1].forEach((sy) => {
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.10), goldInnerMat);
      crest.position.set(0, sy * (innerH / 2 + 0.36), 0.31);
      root.add(crest);
    });

    // 3. Overhead Brass Museum Picture Lamp mounted symmetrically above the frame
    const lampY = innerH / 2 + 0.78;
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 0.08), goldDarkMat);
    basePlate.position.set(0, lampY - 0.02, 0.04);
    root.add(basePlate);
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.62, 8), goldDarkMat);
    armL.rotation.x = Math.PI * 0.5;
    armL.position.set(-0.52, lampY - 0.02, 0.34);
    root.add(armL);
    const armR = armL.clone();
    armR.position.x = 0.52;
    root.add(armR);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 1.80, 14), goldDarkMat);
    shade.rotation.z = Math.PI * 0.5;
    shade.position.set(0, lampY + 0.02, 0.64);
    root.add(shade);
    const shadeCapL = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.05, 12), goldInnerMat);
    shadeCapL.rotation.z = Math.PI * 0.5;
    shadeCapL.position.set(-0.90, lampY + 0.02, 0.64);
    root.add(shadeCapL);
    const shadeCapR = shadeCapL.clone();
    shadeCapR.position.x = 0.90;
    root.add(shadeCapR);
    const bulbGlowMat = regMat(new THREE.SpriteMaterial({
      map: tex.glowTex,
      color: 0xffe09c,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }), 0.28);
    const bulbGlow = new THREE.Sprite(bulbGlowMat);
    bulbGlow.scale.set(2.8, 1.1, 1);
    bulbGlow.position.set(0, lampY - 0.20, 0.52);
    root.add(bulbGlow);

    // 4. Museum Engraved Brass Nameplate centered cleanly BELOW the frame (larger & crisp!)
    const plaqueY = -(innerH / 2 + 0.56 + 0.28 + 0.44);
    const plaqueBacking = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.94, 0.08), darkWalnutMat);
    plaqueBacking.position.set(0, plaqueY, 0.04);
    root.add(plaqueBacking);

    const plaqueMat = regMat(new THREE.MeshBasicMaterial({
      map: tex.brassPlaqueTex,
      toneMapped: false
    }), 1.0);
    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(3.22, 0.86), plaqueMat);
    plaqueFace.position.set(0, plaqueY, 0.09);
    root.add(plaqueFace);

    const pRimTop = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.04, 0.05), goldInnerMat);
    pRimTop.position.set(0, plaqueY + 0.44, 0.075);
    root.add(pRimTop);
    const pRimBot = pRimTop.clone();
    pRimBot.position.y = plaqueY - 0.44;
    root.add(pRimBot);

    // 5. Delicate translucent oil-painting varnish glaze across the aperture (dissolves early as we zoom in!)
    const glazeMat = regMat(new THREE.MeshBasicMaterial({
      map: tex.canvasGlazeTex,
      transparent: true,
      depthWrite: false
    }), 0.26);
    const glazeMesh = new THREE.Mesh(new THREE.PlaneGeometry(innerW + 0.04, innerH + 0.04), glazeMat);
    glazeMesh.position.set(0, 0, 0.02);
    root.add(glazeMesh);

    // Dedicated gallery point light positioned further forward so gold gleams evenly without blown-out crest
    const galleryLight = new THREE.PointLight(0xffdfb0, 0.98, 22, 1.3);
    galleryLight.position.set(frameCenterX, frameCenterY + 2.4, frameZ + 5.8);
    scene.add(galleryLight);

    scene.add(root);

    function setOpacity(frameAlpha, glazeAlpha) {
      const a = Math.max(0, Math.min(1, frameAlpha));
      const ga = glazeAlpha != null ? Math.max(0, Math.min(1, glazeAlpha)) : a;
      fadeMaterials.forEach((m) => {
        if (m === glazeMat) m.opacity = m.userData.baseOpacity * ga;
        else m.opacity = m.userData.baseOpacity * a;
      });
      galleryLight.intensity = 0.98 * a;
      root.visible = a > 0.004 || ga > 0.004;
      galleryLight.visible = a > 0.004;
    }

    return {
      root: root,
      galleryLight: galleryLight,
      frameZ: frameZ,
      centerX: frameCenterX,
      centerY: frameCenterY,
      visualCenterY: frameCenterY - 0.68,
      outerW: innerW + 1.18,
      outerH: innerH + 2.55,
      setOpacity: setOpacity
    };
  }

  global.LeickertGalleryFrame = { buildGalleryFrame: buildGalleryFrame };
})(window);
