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

  // Crisp architectural metallic seams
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

  // Soft pastel pearl veining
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

export function buildShowroomEnvironment(scene: THREE.Scene) {
  const disposables: { dispose: () => void }[] = [];
  const envGroup = new THREE.Group();
  envGroup.name = "showroomArchitecture";

  // 1. Bright Iridescent Pearl-Marble Floor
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

  // 2. Pop-Neon & Champagne Runway Guide Rings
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

  // 3. Sculptural Satin-Silver Atrium Arches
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

  // 4. Frosted Pastel-Glass Gallery Columns (InstancedMesh)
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

  // 5. Floating Neon-Halo Crown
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

  // 6. Floating Iridescent Sparkle Motes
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
    roughness: 0.18,
    metalness: 0.1,
    clearcoat: 0.9,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe6c17a,
    roughness: 0.2,
    metalness: 0.88,
  });
  const accentEmissive = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.0,
    roughness: 0.2,
    metalness: 0.4,
  });
  disposables.push(baseMat, trimMat, accentEmissive);

  const plinthGeo = new THREE.CylinderGeometry(1.18, 1.32, 0.22, 48);
  const stepGeo = new THREE.CylinderGeometry(0.95, 1.04, 0.14, 48);
  const ringGeo = new THREE.TorusGeometry(1.23, 0.032, 12, 64);
  disposables.push(plinthGeo, stepGeo, ringGeo);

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

  dais.add(plinth, step, ringMesh);
  return { dais, ringMesh, accentEmissive, disposables };
}

function createAnatomicalMannequinForm(): {
  body: THREE.Group;
  disposables: { dispose: () => void }[];
} {
  const disposables: { dispose: () => void }[] = [];
  const body = new THREE.Group();

  // Bright glossy pearl-ceramic mannequin silhouette so outfits pop dramatically
  const formMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f5fb,
    roughness: 0.15,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x00b4d8,
    emissive: 0x004e89,
    emissiveIntensity: 0.4,
    roughness: 0.06,
    metalness: 0.85,
    clearcoat: 1.0,
  });
  disposables.push(formMat, visorMat);

  const torsoPts = [
    new THREE.Vector2(0.01, 0.95),
    new THREE.Vector2(0.21, 0.98),
    new THREE.Vector2(0.19, 1.15),
    new THREE.Vector2(0.135, 1.32),
    new THREE.Vector2(0.20, 1.56),
    new THREE.Vector2(0.22, 1.66),
    new THREE.Vector2(0.065, 1.74),
    new THREE.Vector2(0.055, 1.88),
    new THREE.Vector2(0.01, 1.90),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 32);
  const headGeo = new THREE.SphereGeometry(0.115, 24, 24);
  const visorGeo = new THREE.CylinderGeometry(0.122, 0.122, 0.065, 24, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
  const legGeo = new THREE.CapsuleGeometry(0.068, 0.78, 8, 16);
  const armGeo = new THREE.CapsuleGeometry(0.042, 0.54, 8, 16);
  disposables.push(torsoGeo, headGeo, visorGeo, legGeo, armGeo);

  const torso = new THREE.Mesh(torsoGeo, formMat);
  torso.castShadow = true;

  const head = new THREE.Mesh(headGeo, formMat);
  head.scale.set(0.92, 1.18, 1.0);
  head.position.set(0, 2.02, 0);
  head.castShadow = true;

  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 2.03, 0.015);

  const leftLeg = new THREE.Mesh(legGeo, formMat);
  leftLeg.position.set(-0.1, 0.54, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, formMat);
  rightLeg.position.set(0.1, 0.54, 0);
  rightLeg.castShadow = true;

  const leftArm = new THREE.Mesh(armGeo, formMat);
  leftArm.position.set(-0.27, 1.38, 0);
  leftArm.rotation.z = 0.14;
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, formMat);
  rightArm.position.set(0.27, 1.38, 0);
  rightArm.rotation.z = -0.14;
  rightArm.castShadow = true;

  body.add(torso, head, visor, leftLeg, rightLeg, leftArm, rightArm);
  return { body, disposables };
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

  const fabricMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialHex),
    roughness: kind === "gown" ? 0.22 : kind === "trench" ? 0.28 : 0.4,
    metalness: kind === "gown" ? 0.3 : 0.1,
    clearcoat: kind === "suit" ? 0.2 : 0.65,
    clearcoatRoughness: 0.2,
    sheen: 0.85,
    sheenRoughness: 0.3,
    side: THREE.DoubleSide,
  });
  primaryMaterials.push(fabricMat);

  const hardwareMat = new THREE.MeshStandardMaterial({
    color: 0xe6c17a,
    roughness: 0.2,
    metalness: 0.92,
  });
  disposables.push(fabricMat, hardwareMat);

  if (kind === "trench" || kind === "gown" || kind === "suit") {
    const { body, disposables: bodyDisp } = createAnatomicalMannequinForm();
    disposables.push(...bodyDisp);
    outfitGroup.add(body);

    if (kind === "trench") {
      const skirtPts = [
        new THREE.Vector2(0.145, 1.32),
        new THREE.Vector2(0.22, 1.10),
        new THREE.Vector2(0.36, 0.75),
        new THREE.Vector2(0.47, 0.34),
      ];
      const coatSkirtGeo = new THREE.LatheGeometry(skirtPts, 36);
      const bodiceGeo = new THREE.CylinderGeometry(0.22, 0.145, 0.36, 32);
      const beltGeo = new THREE.TorusGeometry(0.155, 0.022, 10, 32);
      const buckleGeo = new THREE.BoxGeometry(0.06, 0.05, 0.03);
      const capePts = [
        new THREE.Vector2(0.23, 1.66),
        new THREE.Vector2(0.31, 1.50),
        new THREE.Vector2(0.25, 1.36),
      ];
      const capeGeo = new THREE.LatheGeometry(capePts, 32);
      disposables.push(coatSkirtGeo, bodiceGeo, beltGeo, buckleGeo, capeGeo);

      const coatSkirt = new THREE.Mesh(coatSkirtGeo, fabricMat);
      coatSkirt.castShadow = true;
      const bodice = new THREE.Mesh(bodiceGeo, fabricMat);
      bodice.position.y = 1.50;
      bodice.castShadow = true;

      const belt = new THREE.Mesh(beltGeo, hardwareMat);
      belt.rotation.x = Math.PI / 2;
      belt.position.y = 1.32;

      const buckle = new THREE.Mesh(buckleGeo, hardwareMat);
      buckle.position.set(0, 1.32, 0.16);

      const cape = new THREE.Mesh(capeGeo, fabricMat);
      cape.castShadow = true;

      outfitGroup.add(coatSkirt, bodice, belt, buckle, cape);
    } else if (kind === "gown") {
      const gownPts = [
        new THREE.Vector2(0.19, 1.60),
        new THREE.Vector2(0.145, 1.30),
        new THREE.Vector2(0.23, 0.98),
        new THREE.Vector2(0.38, 0.45),
        new THREE.Vector2(0.54, 0.04),
      ];
      const gownGeo = new THREE.LatheGeometry(gownPts, 42);
      const sashCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.22, 1.66, 0.02),
        new THREE.Vector3(0, 1.44, 0.21),
        new THREE.Vector3(0.22, 1.30, 0.05),
        new THREE.Vector3(0.14, 1.46, -0.18),
      ]);
      const sashGeo = new THREE.TubeGeometry(sashCurve, 28, 0.042, 10, false);
      const collarRingGeo = new THREE.TorusGeometry(0.11, 0.015, 10, 32);
      disposables.push(gownGeo, sashGeo, collarRingGeo);

      const gownMesh = new THREE.Mesh(gownGeo, fabricMat);
      gownMesh.castShadow = true;
      const sash = new THREE.Mesh(sashGeo, fabricMat);
      const collar = new THREE.Mesh(collarRingGeo, hardwareMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.76;

      outfitGroup.add(gownMesh, sash, collar);
    } else {
      const blazerGeo = new THREE.CylinderGeometry(0.235, 0.155, 0.42, 32);
      const shoulderGeo = new THREE.BoxGeometry(0.56, 0.09, 0.24);
      const pantLegGeo = new THREE.CylinderGeometry(0.105, 0.155, 1.05, 24);
      const lapelGeo = new THREE.BoxGeometry(0.08, 0.34, 0.04);
      disposables.push(blazerGeo, shoulderGeo, pantLegGeo, lapelGeo);

      const blazer = new THREE.Mesh(blazerGeo, fabricMat);
      blazer.position.y = 1.48;
      blazer.castShadow = true;

      const shoulders = new THREE.Mesh(shoulderGeo, fabricMat);
      shoulders.position.y = 1.65;
      shoulders.castShadow = true;

      const lapelL = new THREE.Mesh(lapelGeo, hardwareMat);
      lapelL.position.set(-0.07, 1.50, 0.19);
      lapelL.rotation.z = -0.18;
      const lapelR = new THREE.Mesh(lapelGeo, hardwareMat);
      lapelR.position.set(0.07, 1.50, 0.19);
      lapelR.rotation.z = 0.18;

      const leftPant = new THREE.Mesh(pantLegGeo, fabricMat);
      leftPant.position.set(-0.115, 0.72, 0);
      leftPant.castShadow = true;
      const rightPant = new THREE.Mesh(pantLegGeo, fabricMat);
      rightPant.position.set(0.115, 0.72, 0);
      rightPant.castShadow = true;

      outfitGroup.add(blazer, shoulders, lapelL, lapelR, leftPant, rightPant);
    }
  } else {
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.05,
      transmission: 0.78,
      thickness: 0.5,
      transparent: true,
      opacity: 0.65,
      clearcoat: 1.0,
    });
    disposables.push(glassMat);

    const coreGeo =
      kind === "complexion"
        ? new THREE.CylinderGeometry(0.28, 0.28, 0.78, 36)
        : new THREE.OctahedronGeometry(0.38, 1);
    const shellGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.96, 36);
    const capGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.24, 36);
    const gyroGeo = new THREE.TorusGeometry(0.58, 0.02, 10, 64);
    disposables.push(coreGeo, shellGeo, capGeo, gyroGeo);

    const core = new THREE.Mesh(coreGeo, fabricMat);
    core.position.y = 1.25;
    core.castShadow = true;

    const shell = new THREE.Mesh(shellGeo, glassMat);
    shell.position.y = 1.28;

    const cap = new THREE.Mesh(capGeo, hardwareMat);
    cap.position.y = 1.84;

    const gyro = new THREE.Mesh(gyroGeo, accentEmissive);
    gyro.position.y = 1.28;
    gyro.rotation.x = Math.PI / 3;

    outfitGroup.add(core, shell, cap, gyro);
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
