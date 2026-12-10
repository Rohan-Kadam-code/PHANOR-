import * as THREE from "three";

export type StationKind = "trench" | "gown" | "suit" | "complexion" | "lip";

export interface ShowroomStation {
  slug: string;
  kind: StationKind;
  position: THREE.Vector3;
  lookAngle: number;
  group: THREE.Group;
  outfitGroup: THREE.Group;
  ringMesh: THREE.Mesh;
  primaryMaterials: THREE.MeshPhysicalMaterial[];
  accentEmissive: THREE.MeshStandardMaterial;
  hitbox: THREE.Mesh;
}

function createLuminousFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#FAF8FF");
  grad.addColorStop(0.5, "#F3F0FA");
  grad.addColorStop(1, "#FBF7F2");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(29, 78, 216, 0.13)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(255, 46, 126, 0.06)";
  ctx.lineWidth = 2;
  for (let v = 0; v < 14; v++) {
    ctx.beginPath();
    let x = (v * 57) % 512;
    let y = 0;
    ctx.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += Math.sin(v + s) * 32;
      y += 64;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFabricWeaveBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const alt = ((x + y) / 4) % 2 === 0;
      ctx.fillStyle = alt ? "#9c9c9c" : "#666666";
      ctx.fillRect(x, y, 3, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return tex;
}

/** Applies realistic sinusoidal vertical fabric pleats/folds to a LatheGeometry skirt. */
function addDrapedPleats(
  geo: THREE.BufferGeometry,
  foldCount: number,
  maxAmplitude: number,
  minY: number,
  maxY: number
) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.02) continue;
    const t = THREE.MathUtils.clamp((maxY - y) / Math.max(0.01, maxY - minY), 0, 1);
    const angle = Math.atan2(z, x);
    const wave =
      Math.sin(angle * foldCount) * maxAmplitude * t +
      Math.cos(angle * (foldCount * 2)) * (maxAmplitude * 0.25) * t;
    const scale = (r + wave) / r;
    pos.setX(i, x * scale);
    pos.setZ(i, z * scale);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

export function buildShowroomEnvironment(scene: THREE.Scene) {
  const disposables: { dispose: () => void }[] = [];
  const envGroup = new THREE.Group();
  envGroup.name = "showroomArchitecture";

  const floorTex = createLuminousFloorTexture();
  disposables.push(floorTex);
  const floorGeo = new THREE.CircleGeometry(28, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.25,
    metalness: 0.12,
  });
  disposables.push(floorGeo, floorMat);
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = "showroomFloor";
  envGroup.add(floor);

  const ringMatPink = new THREE.MeshStandardMaterial({
    color: 0xff2e7e,
    emissive: 0xff2e7e,
    emissiveIntensity: 0.8,
    roughness: 0.25,
    metalness: 0.5,
  });
  const ringMatCyan = new THREE.MeshStandardMaterial({
    color: 0x00b4d8,
    emissive: 0x00b4d8,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.5,
  });
  const ringMatGold = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    emissive: 0xd4af37,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.85,
  });
  disposables.push(ringMatPink, ringMatCyan, ringMatGold);

  [4.8, 9.2, 13.8].forEach((radius, idx) => {
    const rGeo = new THREE.RingGeometry(radius - 0.055, radius, 96);
    disposables.push(rGeo);
    const mat = idx === 0 ? ringMatPink : idx === 1 ? ringMatCyan : ringMatGold;
    const rMesh = new THREE.Mesh(rGeo, mat);
    rMesh.rotation.x = -Math.PI / 2;
    rMesh.position.y = 0.015;
    envGroup.add(rMesh);
  });

  const archMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce8,
    roughness: 0.22,
    metalness: 0.78,
  });
  disposables.push(archMat);

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI;
    const span = 15.5;
    const height = 8.6;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-Math.cos(angle) * span, 0, -Math.sin(angle) * span),
      new THREE.Vector3(-Math.cos(angle) * (span * 0.62), height * 0.78, -Math.sin(angle) * (span * 0.62)),
      new THREE.Vector3(0, height, 0),
      new THREE.Vector3(Math.cos(angle) * (span * 0.62), height * 0.78, Math.sin(angle) * (span * 0.62)),
      new THREE.Vector3(Math.cos(angle) * span, 0, Math.sin(angle) * span),
    ]);
    const archGeo = new THREE.TubeGeometry(curve, 44, 0.14, 10, false);
    disposables.push(archGeo);
    const archMesh = new THREE.Mesh(archGeo, archMat);
    envGroup.add(archMesh);
  }

  const finGeo = new THREE.BoxGeometry(0.36, 6.2, 1.3);
  const finMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6e4f4,
    roughness: 0.25,
    metalness: 0.2,
    clearcoat: 0.85,
  });
  disposables.push(finGeo, finMat);
  const finCount = 24;
  const finInst = new THREE.InstancedMesh(finGeo, finMat, finCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < finCount; i++) {
    const a = (i / finCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 16.5, 3.1, Math.sin(a) * 16.5);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    finInst.setMatrixAt(i, dummy.matrix);
  }
  finInst.instanceMatrix.needsUpdate = true;
  envGroup.add(finInst);

  const haloGroup = new THREE.Group();
  haloGroup.position.set(0, 6.5, 0);
  const haloOuterGeo = new THREE.TorusGeometry(3.8, 0.07, 14, 96);
  const haloInnerGeo = new THREE.TorusGeometry(2.6, 0.055, 14, 80);
  disposables.push(haloOuterGeo, haloInnerGeo);
  const haloOuter = new THREE.Mesh(haloOuterGeo, ringMatPink);
  haloOuter.rotation.x = Math.PI / 2;
  const haloInner = new THREE.Mesh(haloInnerGeo, ringMatCyan);
  haloInner.rotation.x = Math.PI / 2.2;
  haloGroup.add(haloOuter, haloInner);
  envGroup.add(haloGroup);

  const moteCount = 150;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const r = 3 + Math.random() * 12;
    const theta = Math.random() * Math.PI * 2;
    motePositions[i * 3] = Math.cos(theta) * r;
    motePositions[i * 3 + 1] = 0.6 + Math.random() * 5.6;
    motePositions[i * 3 + 2] = Math.sin(theta) * r;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xff2e7e,
    size: 0.065,
    transparent: true,
    opacity: 0.6,
  });
  disposables.push(moteGeo, moteMat);
  const motes = new THREE.Points(moteGeo, moteMat);
  envGroup.add(motes);

  scene.add(envGroup);

  return {
    floor,
    haloOuter,
    haloInner,
    motes,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

function createSteppedDais(accentHex: string): {
  dais: THREE.Group;
  ringMesh: THREE.Mesh;
  accentEmissive: THREE.MeshStandardMaterial;
  disposables: { dispose: () => void }[];
} {
  const disposables: { dispose: () => void }[] = [];
  const dais = new THREE.Group();

  const baseMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.95,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe6c17a,
    roughness: 0.2,
    metalness: 0.9,
  });
  const accentEmissive = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.4,
  });
  const lightConeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.055,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  disposables.push(baseMat, trimMat, accentEmissive, lightConeMat);

  const plinthGeo = new THREE.CylinderGeometry(1.18, 1.34, 0.22, 48);
  const stepGeo = new THREE.CylinderGeometry(0.95, 1.04, 0.14, 48);
  const ringGeo = new THREE.TorusGeometry(1.24, 0.035, 14, 64);
  const coneGeo = new THREE.CylinderGeometry(0.55, 1.25, 3.8, 32, 1, true);
  disposables.push(plinthGeo, stepGeo, ringGeo, coneGeo);

  const plinth = new THREE.Mesh(plinthGeo, baseMat);
  plinth.position.y = 0.11;
  plinth.receiveShadow = true;
  plinth.castShadow = true;

  const step = new THREE.Mesh(stepGeo, trimMat);
  step.position.y = 0.28;
  step.receiveShadow = true;

  const ringMesh = new THREE.Mesh(ringGeo, accentEmissive);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.22;

  const lightCone = new THREE.Mesh(coneGeo, lightConeMat);
  lightCone.position.y = 2.15;

  dais.add(plinth, step, ringMesh, lightCone);
  return { dais, ringMesh, accentEmissive, disposables };
}

function createArticulatedMannequin(
  pose: "runway" | "editorial" | "power"
): {
  body: THREE.Group;
  disposables: { dispose: () => void }[];
} {
  const disposables: { dispose: () => void }[] = [];
  const body = new THREE.Group();

  const formMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f5fb,
    roughness: 0.14,
    metalness: 0.1,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
  });
  const jointMat = new THREE.MeshStandardMaterial({
    color: 0xe6c17a,
    roughness: 0.22,
    metalness: 0.9,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x00b4d8,
    emissive: 0x003c75,
    emissiveIntensity: 0.45,
    roughness: 0.05,
    metalness: 0.88,
    clearcoat: 1.0,
  });
  const bootMat = new THREE.MeshPhysicalMaterial({
    color: 0x181a24,
    roughness: 0.18,
    metalness: 0.35,
    clearcoat: 0.85,
  });
  disposables.push(formMat, jointMat, visorMat, bootMat);

  // Anatomical sculpted torso with collarbone & hip curve
  const torsoPts = [
    new THREE.Vector2(0.01, 0.92),
    new THREE.Vector2(0.20, 0.96),
    new THREE.Vector2(0.18, 1.14),
    new THREE.Vector2(0.13, 1.32),
    new THREE.Vector2(0.195, 1.54),
    new THREE.Vector2(0.225, 1.66),
    new THREE.Vector2(0.14, 1.72),
    new THREE.Vector2(0.06, 1.76),
    new THREE.Vector2(0.052, 1.90),
    new THREE.Vector2(0.01, 1.92),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 36);
  const headGeo = new THREE.SphereGeometry(0.112, 28, 28);
  const visorGeo = new THREE.CylinderGeometry(
    0.118,
    0.118,
    0.055,
    28,
    1,
    false,
    -Math.PI * 0.44,
    Math.PI * 0.88
  );
  const haloCrownGeo = new THREE.TorusGeometry(0.13, 0.008, 8, 32);
  const thighGeo = new THREE.CapsuleGeometry(0.068, 0.40, 8, 16);
  const calfGeo = new THREE.CapsuleGeometry(0.052, 0.40, 8, 16);
  const bootGeo = new THREE.BoxGeometry(0.095, 0.09, 0.21);
  const upperArmGeo = new THREE.CapsuleGeometry(0.04, 0.25, 8, 14);
  const forearmGeo = new THREE.CapsuleGeometry(0.032, 0.24, 8, 14);
  const jointGeo = new THREE.SphereGeometry(0.045, 14, 14);
  disposables.push(
    torsoGeo,
    headGeo,
    visorGeo,
    haloCrownGeo,
    thighGeo,
    calfGeo,
    bootGeo,
    upperArmGeo,
    forearmGeo,
    jointGeo
  );

  const torso = new THREE.Mesh(torsoGeo, formMat);
  torso.castShadow = true;

  const head = new THREE.Mesh(headGeo, formMat);
  head.scale.set(0.92, 1.18, 1.0);
  head.position.set(0, 2.04, 0);
  head.castShadow = true;

  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 2.05, 0.015);

  const crown = new THREE.Mesh(haloCrownGeo, jointMat);
  crown.rotation.x = Math.PI / 2.4;
  crown.position.set(0, 2.16, -0.02);

  // Legs + Boots
  const lThigh = new THREE.Mesh(thighGeo, formMat);
  lThigh.position.set(-0.105, 0.72, 0.02);
  lThigh.castShadow = true;
  const rThigh = new THREE.Mesh(thighGeo, formMat);
  rThigh.position.set(0.105, 0.72, -0.02);
  rThigh.castShadow = true;

  const lCalf = new THREE.Mesh(calfGeo, formMat);
  lCalf.position.set(-0.105, 0.31, 0.03);
  const rCalf = new THREE.Mesh(calfGeo, formMat);
  rCalf.position.set(0.105, 0.31, -0.03);

  const lBoot = new THREE.Mesh(bootGeo, bootMat);
  lBoot.position.set(-0.105, 0.045, 0.07);
  const rBoot = new THREE.Mesh(bootGeo, bootMat);
  rBoot.position.set(0.105, 0.045, 0.01);

  // Articulated Arms (posed asymmetrically by outfit style)
  const lShoulder = new THREE.Mesh(jointGeo, jointMat);
  lShoulder.position.set(-0.24, 1.63, 0);
  const rShoulder = new THREE.Mesh(jointGeo, jointMat);
  rShoulder.position.set(0.24, 1.63, 0);

  const lUpper = new THREE.Mesh(upperArmGeo, formMat);
  const lFore = new THREE.Mesh(forearmGeo, formMat);
  const rUpper = new THREE.Mesh(upperArmGeo, formMat);
  const rFore = new THREE.Mesh(forearmGeo, formMat);

  if (pose === "editorial") {
    // Hand-on-hip runway pose
    lUpper.position.set(-0.28, 1.47, 0);
    lUpper.rotation.z = 0.25;
    lFore.position.set(-0.26, 1.24, 0.07);
    lFore.rotation.set(-0.35, 0, -0.35);

    rUpper.position.set(0.27, 1.46, 0.02);
    rUpper.rotation.z = -0.15;
    rFore.position.set(0.29, 1.20, 0.08);
    rFore.rotation.x = -0.25;
  } else if (pose === "power") {
    lUpper.position.set(-0.29, 1.46, 0);
    lUpper.rotation.z = 0.18;
    lFore.position.set(-0.32, 1.20, 0.05);
    lFore.rotation.x = -0.2;

    rUpper.position.set(0.29, 1.46, 0);
    rUpper.rotation.z = -0.18;
    rFore.position.set(0.32, 1.20, 0.05);
    rFore.rotation.x = -0.2;
  } else {
    lUpper.position.set(-0.27, 1.46, -0.02);
    lUpper.rotation.z = 0.14;
    lFore.position.set(-0.29, 1.20, 0.04);
    lFore.rotation.x = -0.18;

    rUpper.position.set(0.27, 1.47, 0.03);
    rUpper.rotation.z = -0.22;
    rFore.position.set(0.25, 1.24, 0.09);
    rFore.rotation.set(-0.3, 0, 0.32);
  }

  body.add(
    torso,
    head,
    visor,
    crown,
    lThigh,
    rThigh,
    lCalf,
    rCalf,
    lBoot,
    rBoot,
    lShoulder,
    rShoulder,
    lUpper,
    lFore,
    rUpper,
    rFore
  );
  return { body, disposables };
}

function createLapelShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0.085, 0.22);
  s.lineTo(0.035, 0.34);
  s.lineTo(-0.015, 0.28);
  s.closePath();
  return s;
}

export function createShowcaseStation(
  slug: string,
  kind: StationKind,
  position: THREE.Vector3,
  lookAngle: number,
  initialHex: string
): { station: ShowroomStation; dispose: () => void } {
  const disposables: { dispose: () => void }[] = [];
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = lookAngle;

  const { dais, ringMesh, accentEmissive, disposables: daisDisp } = createSteppedDais(initialHex);
  disposables.push(...daisDisp);
  group.add(dais);

  const outfitGroup = new THREE.Group();
  outfitGroup.position.y = 0.35;
  group.add(outfitGroup);

  const primaryMaterials: THREE.MeshPhysicalMaterial[] = [];
  const weaveTex = createFabricWeaveBumpTexture();
  disposables.push(weaveTex);

  const fabricMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialHex),
    bumpMap: kind === "complexion" || kind === "lip" ? null : weaveTex,
    bumpScale: 0.008,
    roughness: kind === "gown" ? 0.22 : kind === "trench" ? 0.28 : 0.36,
    metalness: kind === "gown" ? 0.28 : 0.1,
    clearcoat: kind === "suit" ? 0.22 : 0.65,
    clearcoatRoughness: 0.18,
    sheen: 0.9,
    sheenRoughness: 0.28,
    side: THREE.DoubleSide,
  });
  primaryMaterials.push(fabricMat);

  const hardwareMat = new THREE.MeshStandardMaterial({
    color: 0xe6c17a,
    roughness: 0.18,
    metalness: 0.94,
  });
  disposables.push(fabricMat, hardwareMat);

  if (kind === "trench" || kind === "gown" || kind === "suit") {
    const pose = kind === "gown" ? "editorial" : kind === "suit" ? "power" : "runway";
    const { body, disposables: bodyDisp } = createArticulatedMannequin(pose);
    disposables.push(...bodyDisp);
    outfitGroup.add(body);

    if (kind === "trench") {
      // Pleated A-Line Trench Skirt + Tailored Bodice + Extruded Lapels + Double-Breasted Gold Buttons
      const skirtPts = [
        new THREE.Vector2(0.145, 1.32),
        new THREE.Vector2(0.22, 1.08),
        new THREE.Vector2(0.35, 0.72),
        new THREE.Vector2(0.49, 0.32),
      ];
      const coatSkirtGeo = new THREE.LatheGeometry(skirtPts, 64);
      addDrapedPleats(coatSkirtGeo, 12, 0.045, 0.32, 1.32);

      const bodicePts = [
        new THREE.Vector2(0.142, 1.32),
        new THREE.Vector2(0.19, 1.48),
        new THREE.Vector2(0.225, 1.66),
        new THREE.Vector2(0.145, 1.72),
      ];
      const bodiceGeo = new THREE.LatheGeometry(bodicePts, 36);
      const collarGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.09, 24, 1, true);
      const lapelShape = createLapelShape();
      const lapelGeo = new THREE.ExtrudeGeometry(lapelShape, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.005,
      });
      const sleeveGeo = new THREE.CylinderGeometry(0.062, 0.055, 0.50, 20);
      const cuffGeo = new THREE.TorusGeometry(0.058, 0.012, 8, 24);
      const beltGeo = new THREE.TorusGeometry(0.155, 0.022, 10, 36);
      const buckleGeo = new THREE.BoxGeometry(0.065, 0.055, 0.032);
      const buttonGeo = new THREE.SphereGeometry(0.015, 12, 12);
      disposables.push(
        coatSkirtGeo,
        bodiceGeo,
        collarGeo,
        lapelGeo,
        sleeveGeo,
        cuffGeo,
        beltGeo,
        buckleGeo,
        buttonGeo
      );

      const coatSkirt = new THREE.Mesh(coatSkirtGeo, fabricMat);
      coatSkirt.castShadow = true;
      const bodice = new THREE.Mesh(bodiceGeo, fabricMat);
      bodice.castShadow = true;
      const collar = new THREE.Mesh(collarGeo, fabricMat);
      collar.position.y = 1.74;

      const lapelL = new THREE.Mesh(lapelGeo, fabricMat);
      lapelL.position.set(-0.02, 1.34, 0.18);
      lapelL.rotation.set(-0.1, 0.25, 0.12);
      const lapelR = new THREE.Mesh(lapelGeo, fabricMat);
      lapelR.scale.x = -1;
      lapelR.position.set(0.02, 1.34, 0.18);
      lapelR.rotation.set(-0.1, -0.25, -0.12);

      const sleeveL = new THREE.Mesh(sleeveGeo, fabricMat);
      sleeveL.position.set(-0.27, 1.40, 0.01);
      sleeveL.rotation.z = 0.16;
      const sleeveR = new THREE.Mesh(sleeveGeo, fabricMat);
      sleeveR.position.set(0.27, 1.42, 0.03);
      sleeveR.rotation.z = -0.20;

      const cuffL = new THREE.Mesh(cuffGeo, hardwareMat);
      cuffL.rotation.x = Math.PI / 2;
      cuffL.position.set(-0.30, 1.18, 0.02);

      const belt = new THREE.Mesh(beltGeo, hardwareMat);
      belt.rotation.x = Math.PI / 2;
      belt.position.y = 1.32;
      const buckle = new THREE.Mesh(buckleGeo, hardwareMat);
      buckle.position.set(0, 1.32, 0.16);

      outfitGroup.add(coatSkirt, bodice, collar, lapelL, lapelR, sleeveL, sleeveR, cuffL, belt, buckle);

      // 6 double-breasted gold buttons
      [-0.045, 0.045].forEach((bx) => {
        [1.42, 1.51, 1.60].forEach((by) => {
          const btn = new THREE.Mesh(buttonGeo, hardwareMat);
          btn.position.set(bx, by, 0.205);
          outfitGroup.add(btn);
        });
      });
    } else if (kind === "gown") {
      // Draped Bias Gown with Real Radial Folds + Bustier Piping + Dramatic Floating Organza Shoulder Wing
      const gownPts = [
        new THREE.Vector2(0.195, 1.59),
        new THREE.Vector2(0.145, 1.30),
        new THREE.Vector2(0.24, 0.96),
        new THREE.Vector2(0.38, 0.50),
        new THREE.Vector2(0.56, 0.04),
      ];
      const gownGeo = new THREE.LatheGeometry(gownPts, 72);
      addDrapedPleats(gownGeo, 14, 0.055, 0.04, 1.30);

      // Asymmetric Floating Organza Shoulder Wing / Cape
      const wingCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.22, 1.65, 0.05),
        new THREE.Vector3(-0.46, 1.56, -0.18),
        new THREE.Vector3(-0.55, 0.96, -0.34),
        new THREE.Vector3(-0.36, 0.34, -0.45),
      ]);
      const wingGeo = new THREE.TubeGeometry(wingCurve, 36, 0.085, 12, false);
      const sashCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.21, 1.64, 0.04),
        new THREE.Vector3(0, 1.45, 0.22),
        new THREE.Vector3(0.21, 1.30, 0.04),
        new THREE.Vector3(0.12, 1.48, -0.19),
      ]);
      const sashGeo = new THREE.TubeGeometry(sashCurve, 32, 0.038, 12, false);
      const chokerGeo = new THREE.TorusGeometry(0.088, 0.015, 10, 32);
      const bustierTrimGeo = new THREE.TorusGeometry(0.15, 0.011, 8, 32);
      disposables.push(gownGeo, wingGeo, sashGeo, chokerGeo, bustierTrimGeo);

      const gownMesh = new THREE.Mesh(gownGeo, fabricMat);
      gownMesh.castShadow = true;
      const wingMesh = new THREE.Mesh(wingGeo, fabricMat);
      wingMesh.scale.set(1.2, 1, 0.45);
      wingMesh.castShadow = true;
      const sashMesh = new THREE.Mesh(sashGeo, hardwareMat);
      const choker = new THREE.Mesh(chokerGeo, hardwareMat);
      choker.rotation.x = Math.PI / 2;
      choker.position.y = 1.78;
      const bustTrim = new THREE.Mesh(bustierTrimGeo, hardwareMat);
      bustTrim.rotation.x = Math.PI / 2;
      bustTrim.position.y = 1.30;

      outfitGroup.add(gownMesh, wingMesh, sashMesh, choker, bustTrim);
    } else {
      // Sculpted Cropped Couture Blazer (No blocky box shoulders!) + Wide Pleated Trousers
      const blazerPts = [
        new THREE.Vector2(0.15, 1.24),
        new THREE.Vector2(0.175, 1.38),
        new THREE.Vector2(0.24, 1.60),
        new THREE.Vector2(0.26, 1.67),
        new THREE.Vector2(0.15, 1.72),
      ];
      const blazerGeo = new THREE.LatheGeometry(blazerPts, 36);
      const lapelShape = createLapelShape();
      const lapelGeo = new THREE.ExtrudeGeometry(lapelShape, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.005,
      });
      const sleeveGeo = new THREE.CylinderGeometry(0.064, 0.052, 0.50, 20);
      const pantLegGeo = new THREE.CylinderGeometry(0.108, 0.165, 1.06, 28);
      const waistbandGeo = new THREE.CylinderGeometry(0.16, 0.165, 0.08, 32);
      const broochGeo = new THREE.OctahedronGeometry(0.025, 0);
      disposables.push(blazerGeo, lapelGeo, sleeveGeo, pantLegGeo, waistbandGeo, broochGeo);

      const blazer = new THREE.Mesh(blazerGeo, fabricMat);
      blazer.scale.set(1.12, 1, 0.88);
      blazer.castShadow = true;

      const lapelL = new THREE.Mesh(lapelGeo, hardwareMat);
      lapelL.position.set(-0.02, 1.32, 0.19);
      lapelL.rotation.set(-0.08, 0.25, 0.14);
      const lapelR = new THREE.Mesh(lapelGeo, hardwareMat);
      lapelR.scale.x = -1;
      lapelR.position.set(0.02, 1.32, 0.19);
      lapelR.rotation.set(-0.08, -0.25, -0.14);

      const brooch = new THREE.Mesh(broochGeo, hardwareMat);
      brooch.position.set(-0.10, 1.54, 0.21);

      const sleeveL = new THREE.Mesh(sleeveGeo, fabricMat);
      sleeveL.position.set(-0.28, 1.40, 0.01);
      sleeveL.rotation.z = 0.16;
      const sleeveR = new THREE.Mesh(sleeveGeo, fabricMat);
      sleeveR.position.set(0.28, 1.40, 0.01);
      sleeveR.rotation.z = -0.16;

      const waistband = new THREE.Mesh(waistbandGeo, hardwareMat);
      waistband.position.y = 1.21;

      const leftPant = new THREE.Mesh(pantLegGeo, fabricMat);
      leftPant.position.set(-0.11, 0.67, 0.01);
      leftPant.castShadow = true;
      const rightPant = new THREE.Mesh(pantLegGeo, fabricMat);
      rightPant.position.set(0.11, 0.67, -0.01);
      rightPant.castShadow = true;

      outfitGroup.add(blazer, lapelL, lapelR, brooch, sleeveL, sleeveR, waistband, leftPant, rightPant);
    }
  } else if (kind === "complexion") {
    // Luxury Sculpted Dropper Serum Bottle + Floating Pearls + Gyro Rings
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.05,
      transmission: 0.78,
      thickness: 0.45,
      transparent: true,
      opacity: 0.65,
      clearcoat: 1.0,
    });
    disposables.push(glassMat);

    // Faceted 10-sided luxury glass bottle + inner tapered serum vial
    const bottleShellGeo = new THREE.CylinderGeometry(0.38, 0.42, 0.92, 10);
    const bottleCoreGeo = new THREE.CylinderGeometry(0.27, 0.30, 0.74, 24);
    const collarGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.14, 24);
    const dropperBulbGeo = new THREE.CapsuleGeometry(0.11, 0.18, 8, 16);
    const pipetteGeo = new THREE.CylinderGeometry(0.025, 0.01, 0.56, 12);
    const gyro1Geo = new THREE.TorusGeometry(0.62, 0.018, 10, 64);
    const gyro2Geo = new THREE.TorusGeometry(0.74, 0.014, 10, 64);
    disposables.push(bottleShellGeo, bottleCoreGeo, collarGeo, dropperBulbGeo, pipetteGeo, gyro1Geo, gyro2Geo);

    const shell = new THREE.Mesh(bottleShellGeo, glassMat);
    shell.position.y = 1.05;
    const core = new THREE.Mesh(bottleCoreGeo, fabricMat);
    core.position.y = 1.02;
    core.castShadow = true;
    const collar = new THREE.Mesh(collarGeo, hardwareMat);
    collar.position.y = 1.56;
    const bulb = new THREE.Mesh(dropperBulbGeo, hardwareMat);
    bulb.position.y = 1.76;
    const pipette = new THREE.Mesh(pipetteGeo, glassMat);
    pipette.position.y = 1.24;

    const gyro1 = new THREE.Mesh(gyro1Geo, accentEmissive);
    gyro1.position.y = 1.15;
    gyro1.rotation.set(Math.PI / 3, 0.4, 0);
    const gyro2 = new THREE.Mesh(gyro2Geo, hardwareMat);
    gyro2.position.y = 1.15;
    gyro2.rotation.set(-Math.PI / 3.2, -0.5, 0);

    outfitGroup.add(shell, core, collar, bulb, pipette, gyro1, gyro2);
  } else {
    // Sculpted Magnetic Lip Capsule: Faceted Alloy Base + Open Lip Lacquer Bullet + Orbiting Gloss Droplets
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.1,
      transmission: 0.7,
      transparent: true,
      opacity: 0.6,
      clearcoat: 1.0,
    });
    const alloyMat = new THREE.MeshStandardMaterial({
      color: 0x1a1d28,
      roughness: 0.2,
      metalness: 0.88,
    });
    disposables.push(glassMat, alloyMat);

    const baseCaseGeo = new THREE.CylinderGeometry(0.26, 0.28, 0.62, 8);
    const midBandGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 24);
    // Slanted lipstick bullet cylinder
    const bulletGeo = new THREE.CylinderGeometry(0.16, 0.17, 0.56, 32);
    const tipSlicePos = bulletGeo.attributes.position;
    for (let i = 0; i < tipSlicePos.count; i++) {
      const y = tipSlicePos.getY(i);
      const z = tipSlicePos.getZ(i);
      if (y > 0.05) {
        tipSlicePos.setY(i, y + z * 0.65);
      }
    }
    tipSlicePos.needsUpdate = true;
    bulletGeo.computeVertexNormals();

    const dropGeo = new THREE.SphereGeometry(0.075, 18, 18);
    const orbitRingGeo = new THREE.TorusGeometry(0.56, 0.016, 10, 64);
    disposables.push(baseCaseGeo, midBandGeo, bulletGeo, dropGeo, orbitRingGeo);

    const baseCase = new THREE.Mesh(baseCaseGeo, hardwareMat);
    baseCase.position.y = 0.78;
    baseCase.castShadow = true;

    const midBand = new THREE.Mesh(midBandGeo, alloyMat);
    midBand.position.y = 1.15;

    const bullet = new THREE.Mesh(bulletGeo, fabricMat);
    bullet.position.y = 1.48;
    bullet.castShadow = true;

    const orbitRing = new THREE.Mesh(orbitRingGeo, accentEmissive);
    orbitRing.position.y = 1.32;
    orbitRing.rotation.set(Math.PI / 2.6, 0.3, 0);

    // 3 orbiting glossy pigment droplets
    [0, 2.1, 4.2].forEach((a, idx) => {
      const drop = new THREE.Mesh(dropGeo, fabricMat);
      drop.position.set(Math.cos(a) * 0.52, 1.2 + idx * 0.14, Math.sin(a) * 0.52);
      outfitGroup.add(drop);
    });

    outfitGroup.add(baseCase, midBand, bullet, orbitRing);
  }

  const hitboxGeo = new THREE.CylinderGeometry(1.05, 1.15, 2.5, 16);
  const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
  disposables.push(hitboxGeo, hitboxMat);
  const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
  hitbox.position.y = 1.25;
  hitbox.userData = { stationSlug: slug };
  group.add(hitbox);

  return {
    station: {
      slug,
      kind,
      position,
      lookAngle,
      group,
      outfitGroup,
      ringMesh,
      primaryMaterials,
      accentEmissive,
      hitbox,
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
