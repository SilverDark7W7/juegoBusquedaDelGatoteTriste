import * as THREE from 'three';
import { buildSusanaModel } from './ModelFactory.js';
import {
  createKitchenFloorTexture,
  createKitchenWallTexture,
} from './TextureFactory.js';
import { getSoftParticleTexture, stylizeGroupToon } from './ToonMaterials.js';

export class CookingScene3D {
  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1c1124);
    this.scene.fog = new THREE.FogExp2(0x22142b, 0.032);

    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      80
    );
    this.camera.position.set(0.25, 3.05, 4.95);
    this.camera.lookAt(0, 1.38, -0.35);

    this.susana = null;
    this.chefHat = null;
    this.recipeGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();
    this.scene.add(this.recipeGroup);
    this.scene.add(this.fxGroup);

    this.activeRecipe = null;
    this.snapshot = null;
    this.actionPulse = 0;
    this.actionKind = null;
    this.completed = false;

    this.activeBursts = [];
    this.steamParticles = null;
    this.burnerFlame = null;
    this.burnerFlameMats = null;
    this.burnerLight = null;
    this.props = {};

    this.buildKitchenRoom();
    this.buildSusanaChef();
    this.onResize();
  }

  onResize() {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    if (aspect < 0.95) {
      // Móvil vertical: abrir ángulo y centrar la cocina 3D en la zona superior-central despejada
      this.camera.fov = 58;
      this.camera.position.set(0.1, 3.45, 5.95);
      this.camera.lookAt(0, 0.95, -0.35);
    } else if (h <= 540 || w <= 820) {
      // Móvil horizontal: encuadrar a Susana Chef y la olla en la ventana central
      this.camera.fov = 50;
      this.camera.position.set(0.2, 3.15, 5.5);
      this.camera.lookAt(0, 1.12, -0.35);
    } else {
      this.camera.fov = 46;
      this.camera.position.set(0.25, 3.05, 4.95);
      this.camera.lookAt(0, 1.38, -0.35);
    }
    this.camera.updateProjectionMatrix();
  }

  buildKitchenRoom() {
    // Iluminación cálida de cocina hogareña
    const hemi = new THREE.HemisphereLight(0xffe8cc, 0x3b2238, 0.95);
    this.scene.add(hemi);

    const pendantLight = new THREE.PointLight(0xffcf88, 1.85, 16);
    pendantLight.position.set(0, 4.1, 1.1);
    this.scene.add(pendantLight);

    const rimLight = new THREE.DirectionalLight(0xc8b6ff, 0.5);
    rimLight.position.set(-4, 5, -5);
    this.scene.add(rimLight);

    this.burnerLight = new THREE.PointLight(0xff7e2b, 1.1, 8);
    this.burnerLight.position.set(0, 1.5, 0.1);
    this.scene.add(this.burnerLight);

    const woodDark = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.78 });
    const woodWarm = new THREE.MeshStandardMaterial({ color: 0x995d34, roughness: 0.65 });
    const floorTex = createKitchenFloorTexture();
    floorTex.repeat.set(4, 3);
    const tileMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.58 });
    const wallTex = createKitchenWallTexture();
    wallTex.repeat.set(3, 1);
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.8 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xe68c52, roughness: 0.3, metalness: 0.72 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2c2938, roughness: 0.48, metalness: 0.62 });

    // Piso y paredes azulejadas ilustradas de la cocinita
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), tileMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 0.3), wallMat);
    backWall.position.set(0, 4, -2.9);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    // Rayo cálido de luz de luna entrando por la ventana nocturna
    const windowBeam = new THREE.Mesh(
      new THREE.ConeGeometry(1.55, 5.2, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfff0c8,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    windowBeam.position.set(1.5, 2.2, -1.1);
    windowBeam.rotation.x = 0.75;
    windowBeam.rotation.z = 0.38;
    windowBeam.userData.skipToon = true;
    this.scene.add(windowBeam);

    // Ventana nocturna encantada con luna y estrellas
    const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.1, 0.16), woodDark);
    windowFrame.position.set(2.3, 3.05, -2.72);
    this.scene.add(windowFrame);

    const windowSky = new THREE.Mesh(
      new THREE.PlaneGeometry(2.45, 1.75),
      new THREE.MeshBasicMaterial({ color: 0x130b2e })
    );
    windowSky.position.set(2.3, 3.05, -2.63);
    this.scene.add(windowSky);

    const miniMoon = new THREE.Mesh(
      new THREE.CircleGeometry(0.32, 18),
      new THREE.MeshBasicMaterial({ color: 0xfff3cc })
    );
    miniMoon.position.set(2.95, 3.45, -2.62);
    this.scene.add(miniMoon);

    // Repisa de madera con frasquitos de especias 3D y sartenes de cobre colgantes
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.14, 0.55), woodWarm);
    shelf.position.set(-2.15, 2.95, -2.48);
    this.scene.add(shelf);

    const jarColors = [0xff6b8b, 0xffd166, 0x7ef2b8, 0x99d6ff, 0xf4a261];
    jarColors.forEach((hex, idx) => {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.12, 0.34, 12),
        new THREE.MeshStandardMaterial({ color: hex, roughness: 0.3, metalness: 0.1 })
      );
      jar.position.set(-3.25 + idx * 0.52, 3.19, -2.45);
      this.scene.add(jar);

      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 10), woodDark);
      cork.position.set(-3.25 + idx * 0.52, 3.4, -2.45);
      this.scene.add(cork);
    });

    // Barra metálica con sartenes de cobre 3D colgando
    const rack = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 8), ironMat);
    rack.rotation.z = Math.PI / 2;
    rack.position.set(-2.1, 2.38, -2.62);
    this.scene.add(rack);

    [-2.9, -2.15, -1.4].forEach((px, idx) => {
      const pan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24 + idx * 0.03, 0.22 + idx * 0.03, 0.07, 16),
        copperMat
      );
      pan.rotation.x = Math.PI / 2;
      pan.position.set(px, 1.95, -2.6);
      this.scene.add(pan);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.04), ironMat);
      handle.position.set(px, 2.22, -2.6);
      this.scene.add(handle);
    });

    // Lámpara cálida colgante
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 6), ironMat);
    cord.position.set(0, 4.9, 0.3);
    this.scene.add(cord);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 0.36, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xf0a85b, side: THREE.DoubleSide, roughness: 0.4 })
    );
    shade.position.set(0, 4.18, 0.3);
    this.scene.add(shade);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff2c6 })
    );
    bulb.position.set(0, 4.02, 0.3);
    this.scene.add(bulb);

    // Mesón principal de madera y fogón 3D
    const counterBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.12, 1.85), woodDark);
    counterBase.position.set(0, 0.56, 0.15);
    this.scene.add(counterBase);

    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 2.05), woodWarm);
    counterTop.position.set(0, 1.18, 0.15);
    this.scene.add(counterTop);

    // Hornilla central empotrada con llama 3D viva
    const stovePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.06, 24), ironMat);
    stovePlate.position.set(0, 1.29, 0.15);
    this.scene.add(stovePlate);

    const burnerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.04, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x3b3847, metalness: 0.7, roughness: 0.35 })
    );
    burnerRing.rotation.x = Math.PI / 2;
    burnerRing.position.set(0, 1.33, 0.15);
    this.scene.add(burnerRing);

    const flameGroup = new THREE.Group();
    flameGroup.position.set(0, 1.33, 0.15);
    const outerFlameMat = new THREE.MeshBasicMaterial({ color: 0xff7b24, transparent: true, opacity: 0.88 });
    const innerFlameMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.92 });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 6), outerFlameMat);
      f.position.set(Math.cos(ang) * 0.28, 0.12, Math.sin(ang) * 0.28);
      f.userData.skipToon = true;
      flameGroup.add(f);
    }
    const centerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 8), innerFlameMat);
    centerFlame.position.y = 0.16;
    centerFlame.userData.skipToon = true;
    flameGroup.add(centerFlame);
    this.burnerFlame = flameGroup;
    this.burnerFlameMats = { outer: outerFlameMat, inner: innerFlameMat };
    this.scene.add(flameGroup);

    // Partículas de vapor cálido sobre el mesón
    const sGeo = new THREE.BufferGeometry();
    const sPos = new Float32Array(26 * 3);
    for (let i = 0; i < 26; i++) {
      sPos[i * 3] = (Math.random() - 0.5) * 0.85;
      sPos[i * 3 + 1] = 1.85 + Math.random() * 1.4;
      sPos[i * 3 + 2] = 0.15 + (Math.random() - 0.5) * 0.65;
    }
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    this.steamParticles = new THREE.Points(
      sGeo,
      new THREE.PointsMaterial({
        color: 0xfff5e6,
        size: 0.36,
        map: getSoftParticleTexture('circle'),
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      })
    );
    this.scene.add(this.steamParticles);

    stylizeGroupToon(this.scene, {
      outlineColor: 0x261224,
      outlineThickness: 0.032,
      addOutlines: true,
      castShadow: true,
      receiveShadow: true,
      maxOutlineMeshes: 22,
    });
  }

  buildSusanaChef() {
    this.susana = buildSusanaModel();
    this.susana.group.visible = true;
    this.susana.group.scale.setScalar(1.32);
    // De pie detrás del mesón mirando hacia la mesa de cocina (+Z)
    this.susana.group.position.set(-1.55, 0.72, -1.15);
    this.susana.group.rotation.y = Math.PI - 0.35;
    this.scene.add(this.susana.group);

    // Gorrito blanco de chef 3D sobre su cabecita
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.54, -0.02);
    const whiteCloth = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.14, 14), whiteCloth);
    hatGroup.add(band);

    const puffs = [
      [0, 0.18, 0, 0.22],
      [-0.14, 0.16, 0.04, 0.15],
      [0.14, 0.16, 0.04, 0.15],
      [0, 0.16, -0.12, 0.15],
      [0, 0.16, 0.12, 0.15],
    ];
    puffs.forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), whiteCloth);
      puff.position.set(x, y, z);
      hatGroup.add(puff);
    });
    this.susana.headGroup.add(hatGroup);
    this.chefHat = hatGroup;
  }

  clearRecipeProps() {
    while (this.recipeGroup.children.length > 0) {
      this.recipeGroup.remove(this.recipeGroup.children[0]);
    }
    this.props = {};
  }

  startRecipe(snapshot) {
    this.activeRecipe = snapshot.template || snapshot.recipeKey;
    this.snapshot = snapshot;
    this.completed = false;
    this.clearRecipeProps();

    if (this.activeRecipe === 'chocolate') this.buildChocolateProps();
    else if (this.activeRecipe === 'huevos') this.buildHuevosProps();
    else if (this.activeRecipe === 'atun') this.buildAtunProps();
    else if (this.activeRecipe === 'lasana') this.buildLasanaProps();

    stylizeGroupToon(this.recipeGroup, {
      outlineColor: 0x24101c,
      outlineThickness: 0.04,
      addOutlines: true,
      maxOutlineMeshes: 18,
      remapObjects: [this.props],
    });
    this.syncFromSnapshot(snapshot);
  }

  // ==========================================================
  // MODELOS 3D POR RECETA
  // ==========================================================
  buildChocolateProps() {
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97b43, roughness: 0.28, metalness: 0.72 });
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x382018, roughness: 0.6 });
    const chocMat = new THREE.MeshStandardMaterial({ color: 0x4a2210, roughness: 0.45 });
    const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xffdf6b, roughness: 0.45 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xb57d47, roughness: 0.7 });

    // Olla chocolatera 3D en el centro
    const potGroup = new THREE.Group();
    potGroup.position.set(0, 1.38, 0.15);

    const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.46, 0.66, 22, 1, true), copperMat);
    potBody.material.side = THREE.DoubleSide;
    potBody.position.y = 0.33;
    potGroup.add(potBody);

    const potBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 22), copperMat);
    potBottom.position.y = 0.03;
    potGroup.add(potBottom);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.04, 10, 26), copperMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.66;
    potGroup.add(rim);

    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 14), handleMat);
      ear.position.set(side * 0.58, 0.48, 0);
      potGroup.add(ear);
    });

    const liquidMat = new THREE.MeshStandardMaterial({ color: 0xf6ebd4, roughness: 0.22, metalness: 0.05 });
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.43, 0.52, 20), liquidMat);
    liquid.position.y = 0.28;
    potGroup.add(liquid);

    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xfff3de,
      roughness: 0.7,
      transparent: true,
      opacity: 0,
    });
    const foam = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 10, 20), foamMat);
    foam.rotation.x = Math.PI / 2;
    foam.position.y = 0.58;
    potGroup.add(foam);

    // Molinillo de madera 3D giratorio
    const molinillo = new THREE.Group();
    molinillo.position.set(0, 0.55, 0);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.92, 10), woodMat);
    stick.position.y = 0.32;
    molinillo.add(stick);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.026, 8, 16), woodMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = -0.04;
    molinillo.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.024, 8, 16), woodMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = -0.14;
    molinillo.add(ring2);
    molinillo.visible = false;
    potGroup.add(molinillo);

    this.recipeGroup.add(potGroup);

    // 3 tabletas de chocolate 3D sobre un platito a la izquierda
    const plateL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.38, 0.05, 20),
      new THREE.MeshStandardMaterial({ color: 0xfff3e6, roughness: 0.35 })
    );
    plateL.position.set(-1.35, 1.29, 0.35);
    this.recipeGroup.add(plateL);

    const bars = [];
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.22), chocMat);
      bar.position.set(-1.42 + i * 0.08, 1.35 + i * 0.075, 0.35 + (i - 1) * 0.06);
      bar.rotation.y = (i - 1) * 0.25;
      this.recipeGroup.add(bar);
      bars.push(bar);
    }

    // Jarra de leche 3D a la derecha
    const pitcher = new THREE.Group();
    pitcher.position.set(1.38, 1.27, 0.25);
    const pMat = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, roughness: 0.25, metalness: 0.1 });
    const pBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.62, 16), pMat);
    pBody.position.y = 0.31;
    pitcher.add(pBody);
    const pHandle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 14, Math.PI), pMat);
    pHandle.rotation.z = -Math.PI / 2;
    pHandle.position.set(0.24, 0.34, 0);
    pitcher.add(pHandle);
    this.recipeGroup.add(pitcher);

    // 4 cubitos de queso 3D (visibles en fase 3)
    const cheeseGroup = new THREE.Group();
    cheeseGroup.position.set(1.3, 1.33, 0.38);
    const cheeseCubes = [];
    for (let i = 0; i < 4; i++) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), cheeseMat);
      cube.position.set((i % 2) * 0.24 - 0.12, 0.09, Math.floor(i / 2) * 0.24 - 0.12);
      cheeseGroup.add(cube);
      cheeseCubes.push(cube);
    }
    cheeseGroup.visible = false;
    this.recipeGroup.add(cheeseGroup);

    // Queso derritiéndose dentro de la olla
    const meltedCheese = [];
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.15), cheeseMat);
      const ang = (i / 4) * Math.PI * 2;
      c.position.set(Math.cos(ang) * 0.2, 0.56, Math.sin(ang) * 0.2);
      c.visible = false;
      potGroup.add(c);
      meltedCheese.push(c);
    }

    this.props = { potGroup, liquid, liquidMat, foam, foamMat, molinillo, bars, pitcher, cheeseGroup, cheeseCubes, meltedCheese };
  }

  buildHuevosProps() {
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xffd6e7, roughness: 0.3 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x24232c, roughness: 0.45, metalness: 0.65 });
    const eggShellMat = new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.45 });
    const yolkMat = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.25 });
    const butterMat = new THREE.MeshStandardMaterial({ color: 0xffe680, roughness: 0.4 });

    // Tazón 3D para Fases 1 y 2
    const bowlGroup = new THREE.Group();
    bowlGroup.position.set(0, 1.32, 0.2);
    const bowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 20, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
      ceramicMat
    );
    bowl.material.side = THREE.DoubleSide;
    bowl.position.y = 0.46;
    bowlGroup.add(bowl);

    const yolks = [];
    for (let i = 0; i < 3; i++) {
      const y = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), yolkMat);
      y.scale.set(1.15, 0.62, 1.15);
      const ang = (i / 3) * Math.PI * 2;
      y.position.set(Math.cos(ang) * 0.17, 0.2, Math.sin(ang) * 0.17);
      y.visible = false;
      bowlGroup.add(y);
      yolks.push(y);
    }

    const batterMat = new THREE.MeshStandardMaterial({ color: 0xffd24c, roughness: 0.25 });
    const batter = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.34, 0.14, 20), batterMat);
    batter.position.y = 0.22;
    batter.visible = false;
    bowlGroup.add(batter);

    const fork = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0xdbe2ef, metalness: 0.85, roughness: 0.2 })
    );
    fork.position.set(0.12, 0.56, 0);
    fork.rotation.z = -0.3;
    fork.visible = false;
    bowlGroup.add(fork);

    this.recipeGroup.add(bowlGroup);

    // 3 Huevos 3D en huevera a la izquierda
    const eggs = [];
    for (let i = 0; i < 3; i++) {
      const egg = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), eggShellMat);
      egg.scale.set(0.88, 1.25, 0.88);
      egg.position.set(-1.35 + i * 0.28, 1.41, 0.3);
      this.recipeGroup.add(egg);
      eggs.push(egg);
    }

    // Salero y mantequilla 3D a la derecha
    const saltShaker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 0.32, 12),
      new THREE.MeshStandardMaterial({ color: 0xe6f2ff, roughness: 0.2 })
    );
    saltShaker.position.set(1.25, 1.42, 0.18);
    this.recipeGroup.add(saltShaker);

    const butterBlock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.2), butterMat);
    butterBlock.position.set(1.48, 1.34, 0.52);
    this.recipeGroup.add(butterBlock);

    // Sartén 3D para Fase 3
    const skilletGroup = new THREE.Group();
    skilletGroup.position.set(0, 1.38, 0.15);
    const panBody = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.64, 0.16, 24), ironMat);
    panBody.position.y = 0.08;
    skilletGroup.add(panBody);
    const panHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 10), ironMat);
    panHandle.rotation.z = Math.PI / 2;
    panHandle.position.set(1.05, 0.16, 0);
    skilletGroup.add(panHandle);

    const eggPuffs = [];
    const puffOffsets = [
      [-0.28, -0.2],
      [0.26, -0.22],
      [0, 0.02],
      [-0.25, 0.22],
      [0.28, 0.2],
    ];
    puffOffsets.forEach(([px, pz]) => {
      const mat = new THREE.MeshStandardMaterial({ color: 0xfff3bf, roughness: 0.5 });
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), mat);
      puff.scale.set(1.15, 0.65, 1.15);
      puff.position.set(px, 0.2, pz);
      skilletGroup.add(puff);
      eggPuffs.push({ mesh: puff, mat });
    });
    skilletGroup.visible = false;
    this.recipeGroup.add(skilletGroup);

    this.props = { bowlGroup, yolks, batter, fork, eggs, saltShaker, butterBlock, skilletGroup, eggPuffs };
  }

  buildAtunProps() {
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x9e6334, roughness: 0.75 });
    const tomatoMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.32 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x38b000, roughness: 0.6 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.82, roughness: 0.22 });
    const tunaMat = new THREE.MeshStandardMaterial({ color: 0xffa69e, roughness: 0.55 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x262530, roughness: 0.45, metalness: 0.65 });

    // Tabla de picar 3D + 4 tomates + cuchillo 3D (Fase 1)
    const boardGroup = new THREE.Group();
    boardGroup.position.set(0, 1.31, 0.25);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.09, 1.1), boardMat);
    boardGroup.add(board);

    const tomatoes = [];
    for (let i = 0; i < 4; i++) {
      const tGroup = new THREE.Group();
      tGroup.position.set(-0.6 + i * 0.4, 0.2, 0.05);
      const whole = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), tomatoMat);
      whole.scale.set(1.08, 0.88, 1.08);
      tGroup.add(whole);
      const stem = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 5), stemMat);
      stem.position.y = 0.15;
      tGroup.add(stem);

      const diced = new THREE.Group();
      for (let d = 0; d < 6; d++) {
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), tomatoMat);
        cube.position.set((Math.random() - 0.5) * 0.22, -0.08 + (d % 2) * 0.06, (Math.random() - 0.5) * 0.22);
        diced.add(cube);
      }
      diced.visible = false;
      tGroup.add(diced);

      boardGroup.add(tGroup);
      tomatoes.push({ group: tGroup, whole, stem, diced });
    }

    const knife = new THREE.Group();
    knife.position.set(0.65, 0.46, -0.25);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.025), steelMat);
    knife.add(blade);
    const kHandle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.06), new THREE.MeshStandardMaterial({ color: 0x3b2314 }));
    kHandle.position.set(0.38, 0.02, 0);
    knife.add(kHandle);
    boardGroup.add(knife);
    this.recipeGroup.add(boardGroup);

    // Lata de atún 3D + 4 lomos (Fase 2)
    const canGroup = new THREE.Group();
    canGroup.position.set(0, 1.32, 0.2);
    const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 22), steelMat);
    canBody.position.y = 0.17;
    canGroup.add(canBody);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(-0.5, 0.35, 0);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 22), steelMat);
    lid.position.x = 0.5;
    lidPivot.add(lid);
    canGroup.add(lidPivot);

    const fillets = [];
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.18), tunaMat);
      f.position.set(Math.cos(ang) * 0.2, 0.26, Math.sin(ang) * 0.2);
      f.rotation.y = ang;
      canGroup.add(f);
      fillets.push(f);
    }
    canGroup.visible = false;
    this.recipeGroup.add(canGroup);

    // Sartén salteando atún con tomate (Fase 3)
    const panGroup = new THREE.Group();
    panGroup.position.set(0, 1.38, 0.15);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.62, 0.18, 22), ironMat);
    pan.position.y = 0.09;
    panGroup.add(pan);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.82, 10), ironMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(1.02, 0.16, 0);
    panGroup.add(handle);

    const mix = new THREE.Group();
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.09, 0.11),
        i % 2 === 0 ? tomatoMat : tunaMat
      );
      const ang = (i / 16) * Math.PI * 2;
      const rad = 0.12 + (i % 3) * 0.17;
      m.position.set(Math.cos(ang) * rad, 0.2, Math.sin(ang) * rad);
      mix.add(m);
    }
    panGroup.add(mix);
    panGroup.visible = false;
    this.recipeGroup.add(panGroup);

    this.props = { boardGroup, tomatoes, knife, canGroup, lidPivot, fillets, panGroup, mix };
  }

  buildLasanaProps() {
    const dishMat = new THREE.MeshStandardMaterial({ color: 0xf4ece6, roughness: 0.32 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcfd8e3, metalness: 0.85, roughness: 0.25 });
    const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xffe270, roughness: 0.45 });
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x7c382c, roughness: 0.8 });

    // Fuente refractaria 3D con capas apilables
    const dishGroup = new THREE.Group();
    dishGroup.position.set(0, 1.34, 0.22);

    const bottom = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.02), dishMat);
    dishGroup.add(bottom);
    [
      [0, 0.16, 0.5, 1.42, 0.28, 0.07],
      [0, 0.16, -0.5, 1.42, 0.28, 0.07],
      [0.7, 0.16, 0, 0.07, 0.28, 1.02],
      [-0.7, 0.16, 0, 0.07, 0.28, 1.02],
    ].forEach(([x, y, z, w, h, d]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), dishMat);
      wall.position.set(x, y, z);
      dishGroup.add(wall);
    });

    const layerColors = { pasta: 0xf5c85b, salsa: 0xc92a3e, bechamel: 0xfff5db };
    const layerOrder = ['pasta', 'salsa', 'bechamel', 'pasta', 'salsa', 'bechamel'];
    const layersMeshes = layerOrder.map((k, idx) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(1.26, 0.045, 0.86),
        new THREE.MeshStandardMaterial({ color: layerColors[k], roughness: 0.5 })
      );
      m.position.y = 0.07 + idx * 0.044;
      m.visible = false;
      dishGroup.add(m);
      return m;
    });

    const gratinTopMat = new THREE.MeshStandardMaterial({ color: 0xfff0b3, roughness: 0.45 });
    const gratinTop = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.065, 0.88), gratinTopMat);
    gratinTop.position.y = 0.35;
    gratinTop.visible = false;
    dishGroup.add(gratinTop);

    this.recipeGroup.add(dishGroup);

    // Rallador metálico 3D + bloque de queso (Fase 2)
    const graterGroup = new THREE.Group();
    graterGroup.position.set(0, 1.88, 0.22);
    const grater = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.62, 4), steelMat);
    grater.rotation.z = 0.28;
    graterGroup.add(grater);
    const cheeseBlock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.24), cheeseMat);
    cheeseBlock.position.set(-0.28, 0.14, 0.08);
    graterGroup.add(cheeseBlock);
    graterGroup.visible = false;
    this.recipeGroup.add(graterGroup);

    // Horno 3D cálido (Fase 3)
    const ovenGroup = new THREE.Group();
    ovenGroup.position.set(0, 1.98, -0.35);
    const ovenBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.38, 1.35), brickMat);
    ovenGroup.add(ovenBody);
    const ovenInterior = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.92, 0.98),
      new THREE.MeshStandardMaterial({
        color: 0x2e1208,
        emissive: 0xff6b1a,
        emissiveIntensity: 0.65,
      })
    );
    ovenInterior.position.set(0, -0.02, 0.22);
    ovenGroup.add(ovenInterior);
    const ovenWindow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 0.88),
      new THREE.MeshBasicMaterial({ color: 0xffb366, transparent: true, opacity: 0.22 })
    );
    ovenWindow.position.set(0, -0.02, 0.72);
    ovenGroup.add(ovenWindow);
    ovenGroup.visible = false;
    this.recipeGroup.add(ovenGroup);

    this.props = { dishGroup, layersMeshes, gratinTop, gratinTopMat, graterGroup, cheeseBlock, ovenGroup, ovenInterior };
  }

  // ==========================================================
  // SINCRONIZACIÓN EN VIVO CON EL ESTADO DEL MINIJUEGO
  // ==========================================================
  syncFromSnapshot(snapshot, actionKind = null) {
    if (!snapshot) return;
    this.snapshot = snapshot;
    this.completed = Boolean(snapshot.completed);
    if (actionKind) {
      this.actionKind = actionKind;
      this.actionPulse = 1.0;
      this.spawnActionFx(actionKind);
    }

    const { phase, state } = snapshot;
    const tpl = snapshot.template || snapshot.recipeKey;

    if (tpl === 'chocolate' && this.props.liquid) {
      const barsCount = state.barsAdded.filter(Boolean).length;
      this.props.bars.forEach((b, idx) => {
        b.visible = !state.barsAdded[idx];
      });
      const ratio = Math.max(0.14, state.milkLevel / 100);
      this.props.liquid.scale.y = ratio;
      this.props.liquid.position.y = 0.05 + ratio * 0.25;
      const colors = [0xf6ebd4, 0xc48b60, 0x824722, 0x4a2310];
      this.props.liquidMat.color.setHex(colors[barsCount] || 0x4a2310);

      this.props.pitcher.visible = phase === 1;
      this.props.molinillo.visible = phase === 2;
      this.props.foamMat.opacity = phase >= 2 ? Math.min(0.95, state.foam / 100) : 0;
      this.props.cheeseGroup.visible = phase === 3 && !this.completed;
      this.props.cheeseCubes.forEach((c, idx) => {
        c.visible = idx >= state.cheeseMelted;
      });
      this.props.meltedCheese.forEach((c, idx) => {
        c.visible = idx < state.cheeseMelted;
      });

      const flameBonus = state.flameLevel === 'high' ? 0.35 : state.flameLevel === 'low' ? -0.22 : 0;
      const heatScale = phase >= 2 ? Math.max(0.28, 0.4 + (state.heat / 100) * 1.05 + flameBonus) : 0.45;
      this.setBurnerIntensity(heatScale, phase >= 2 ? state.flameLevel : 'medium');
    } else if (tpl === 'huevos' && this.props.bowlGroup) {
      const inSkillet = phase === 3 || this.completed;
      this.props.bowlGroup.visible = !inSkillet;
      this.props.skilletGroup.visible = inSkillet;
      this.props.eggs.forEach((e, idx) => {
        e.visible = phase === 1 && idx >= state.cracked;
      });
      this.props.yolks.forEach((y, idx) => {
        y.visible = phase === 1 && idx < state.cracked;
      });
      this.props.batter.visible = phase === 2;
      this.props.fork.visible = phase === 2;
      this.props.saltShaker.visible = phase === 2 && !state.salted;
      this.props.butterBlock.visible = phase === 2 && !state.buttered;

      if (inSkillet) {
        state.panSpots.forEach((spot, idx) => {
          const item = this.props.eggPuffs[idx];
          if (!item) return;
          const hex = spot.folded
            ? 0xffd166
            : spot.cook > 100
              ? 0xd9480f
              : spot.cook >= 55
                ? 0xffdf5e
                : 0xfff3bf;
          item.mat.color.setHex(hex);
          item.mesh.scale.set(1.15, spot.folded ? 0.95 : 0.65, 1.15);
        });
        const panFlameMode = state.panMode === 'fast' ? 'high' : state.panMode === 'low' ? 'low' : 'medium';
        this.setBurnerIntensity(0.35 + (state.panHeat / 100) * 1.15, panFlameMode);
      } else {
        this.setBurnerIntensity(0.25);
      }
    } else if (tpl === 'atun' && this.props.boardGroup) {
      this.props.boardGroup.visible = phase === 1;
      this.props.canGroup.visible = phase === 2;
      this.props.panGroup.visible = phase === 3 || this.completed;

      if (phase === 1) {
        state.tomatoes.forEach((t, idx) => {
          const obj = this.props.tomatoes[idx];
          if (!obj) return;
          obj.whole.visible = t.cuts < 2;
          obj.stem.visible = t.cuts === 0;
          obj.diced.visible = t.cuts >= 2;
          if (t.cuts === 1) obj.whole.scale.set(1.15, 0.72, 0.82);
        });
        this.setBurnerIntensity(0.2);
      } else if (phase === 2) {
        this.props.lidPivot.rotation.z = (state.lidOpen / 100) * 1.9;
        this.props.fillets.forEach((f, idx) => {
          f.scale.setScalar(state.flaked[idx] ? 0.6 : 1.0);
        });
        this.setBurnerIntensity(0.2);
      } else {
        this.setBurnerIntensity(0.95);
      }
    } else if (tpl === 'lasana' && this.props.dishGroup) {
      this.props.layersMeshes.forEach((m, idx) => {
        m.visible = idx < state.layers.length;
      });
      this.props.graterGroup.visible = phase === 2;
      this.props.gratinTop.visible = phase >= 2 && (state.grated > 15 || phase === 3);
      if (phase === 2) {
        this.props.gratinTop.scale.set(1, Math.max(0.3, state.grated / 100), 1);
      }
      this.props.ovenGroup.visible = phase === 3 && !this.completed;
      if (phase === 3 && !this.completed) {
        this.props.dishGroup.position.set(0, 1.56, -0.1);
        const b = state.bake;
        const hex = b < 45 ? 0xfff3c4 : b < 64 ? 0xf6c86e : b <= 86 ? 0xe5922b : 0x6e2c14;
        this.props.gratinTopMat.color.setHex(hex);
        this.props.ovenInterior.material.emissiveIntensity = state.ovenHigh ? 0.95 : 0.45;
        this.setBurnerIntensity(0.15, 'low');
      } else {
        this.props.dishGroup.position.set(0, 1.34, 0.22);
        this.setBurnerIntensity(0.2);
      }
    }
  }

  setBurnerIntensity(scale, mode = 'medium') {
    if (this.burnerFlame) {
      this.burnerFlame.visible = scale > 0.2;
      this.burnerFlame.scale.set(1, Math.max(0.28, scale), 1);
    }
    if (this.burnerFlameMats) {
      if (mode === 'low') {
        this.burnerFlameMats.outer.color.setHex(0x4ea8ff);
        this.burnerFlameMats.inner.color.setHex(0xb8e6ff);
      } else if (mode === 'high') {
        this.burnerFlameMats.outer.color.setHex(0xff4d1a);
        this.burnerFlameMats.inner.color.setHex(0xfff07a);
      } else {
        this.burnerFlameMats.outer.color.setHex(0xff842b);
        this.burnerFlameMats.inner.color.setHex(0xffe066);
      }
    }
    if (this.burnerLight) {
      this.burnerLight.intensity = 0.55 + scale * 1.15;
      this.burnerLight.color.setHex(mode === 'low' ? 0x6ebaff : mode === 'high' ? 0xff5a22 : 0xff7e2b);
    }
  }

  spawnActionFx(kind) {
    const colorMap = {
      choc: 0x9c5221,
      milk: 0xfff8e6,
      whisk: 0xffe494,
      cheese: 0xffdf6b,
      fire: 0xff7b24,
      egg: 0xffcf40,
      slice: 0xff5964,
      saute: 0xffa652,
      done: 0xff9ad0,
    };
    const colorHex = colorMap[kind] || 0xffe494;
    const count = kind === 'done' ? 28 : 10;
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 });
    const particles = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), mat);
      m.position.set(0, 1.85, 0.2);
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 1.9;
      particles.push({
        m,
        vx: Math.cos(ang) * spd,
        vy: 1.4 + Math.random() * 2.1,
        vz: Math.sin(ang) * spd,
      });
      group.add(m);
    }
    this.fxGroup.add(group);
    this.activeBursts.push({ group, mat, particles, age: 0, duration: 0.72 });
  }

  update(now, dt) {
    const t = now * 0.001;

    // Cámara suave observando el mesón 3D y a Susana Chef
    this.camera.position.set(
      0.22 + Math.sin(t * 0.55) * 0.16,
      3.05 + Math.cos(t * 0.7) * 0.06,
      4.95
    );
    this.camera.lookAt(0, 1.42, -0.15);

    if (this.actionPulse > 0) {
      this.actionPulse = Math.max(0, this.actionPulse - dt * 2.8);
    }

    // Animar Susana Chef 3D (respira, mueve cola, rebota con cada paso de cocina)
    if (this.susana) {
      const s = this.susana;
      const happyHop = this.completed
        ? Math.abs(Math.sin(t * 5.2)) * 0.22
        : this.actionPulse * 0.16;
      s.group.position.y = 0.72 + happyHop;
      s.bodyGroup.position.y = 0.58 + Math.sin(now * 0.004) * 0.02;
      s.headGroup.rotation.y = Math.sin(now * 0.0022) * 0.14;
      s.headGroup.rotation.x = 0.12 - this.actionPulse * 0.14;
      s.tail.rotation.z = Math.sin(now * 0.008) * 0.34;
      s.tailMid.rotation.z = Math.sin(now * 0.008 - 0.7) * 0.25;
      // Patitas delanteras "cocinando" al actuar
      s.legs.fl.hip.rotation.x = -0.35 - Math.sin(t * 14) * this.actionPulse * 0.45;
      s.legs.fr.hip.rotation.x = -0.35 + Math.sin(t * 14) * this.actionPulse * 0.45;
    }

    // Animar utensilios 3D vivos según receta
    if (this.props.molinillo?.visible) {
      this.props.molinillo.rotation.y += dt * (4 + this.actionPulse * 18);
    }
    if (this.props.pitcher?.visible) {
      this.props.pitcher.rotation.z = this.actionKind === 'milk' ? this.actionPulse * 0.75 : 0;
    }
    if (this.props.fork?.visible) {
      this.props.fork.rotation.y += dt * (3 + this.actionPulse * 15);
    }
    if (this.props.knife && this.props.boardGroup?.visible) {
      this.props.knife.position.y = 0.46 - this.actionPulse * 0.24;
      this.props.knife.rotation.z = -this.actionPulse * 0.32;
    }
    if (this.props.panGroup?.visible) {
      this.props.panGroup.position.y = 1.38 + this.actionPulse * 0.22;
      this.props.panGroup.rotation.z = this.actionPulse * 0.14;
    }
    if (this.props.cheeseBlock && this.props.graterGroup?.visible) {
      this.props.cheeseBlock.position.y = 0.14 + Math.sin(t * 18) * this.actionPulse * 0.16;
    }

    // Llamas y vapor vivo
    if (this.burnerFlame?.visible) {
      this.burnerFlame.rotation.y = Math.sin(t * 10) * 0.12;
      this.burnerFlame.scale.x = 0.94 + Math.sin(t * 18) * 0.08;
      this.burnerFlame.scale.z = 0.94 + Math.cos(t * 16) * 0.08;
    }
    if (this.steamParticles) {
      const pos = this.steamParticles.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * 0.55;
        if (y > 3.35) y = 1.82;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }

    // Actualizar estallidos de partículas de cocina
    for (let i = this.activeBursts.length - 1; i >= 0; i--) {
      const b = this.activeBursts[i];
      b.age += dt;
      const u = b.age / b.duration;
      if (u >= 1) {
        this.fxGroup.remove(b.group);
        b.mat.dispose();
        this.activeBursts.splice(i, 1);
      } else {
        b.mat.opacity = 1 - u;
        for (const p of b.particles) {
          p.vy -= 4.2 * dt;
          p.m.position.x += p.vx * dt;
          p.m.position.y += p.vy * dt;
          p.m.position.z += p.vz * dt;
          p.m.rotation.y += dt * 5;
        }
      }
    }
  }
}
