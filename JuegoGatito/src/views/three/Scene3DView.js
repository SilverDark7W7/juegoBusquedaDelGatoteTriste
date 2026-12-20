import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { TILE_SIZE, TILE_TYPES } from '../../data/mapData.js';
import { BIOME_KEYS } from '../../data/levelsData.js';
import { EQUIPMENT_CATALOG } from '../../data/equipmentData.js';
import {
  createBiomeTextures,
  createGlowTexture,
} from './TextureFactory.js';
import {
  buildAk47PickupMesh,
  buildAddictCatMesh,
  buildBackpackMesh,
  buildBiomeDecorMesh,
  buildChestMesh,
  buildCookingStationMesh,
  buildSpecialOvenMesh,
  buildCrazyCatMesh,
  buildEnemyMesh,
  buildEquipmentPickupMesh,
  buildFirstPersonPaws,
  buildFountainMesh,
  buildLanternPostMesh,
  buildLetterMesh,
  buildLevelPortalMesh,
  buildLitterboxMesh,
  buildMagicBrazierMesh,
  buildMagicCrystalMesh,
  buildMerchantCatMesh,
  buildMonkeyMesh,
  buildPoopBallMesh,
  buildReunionHearts3D,
  buildRuneSwitchMesh,
  buildSadCatSanctuary,
  buildScammerCatMesh,
  buildSecretChestMesh,
  buildSpicePickupMesh,
  buildSusanaModel,
  getAlertTex,
  syncSusanaEquipmentVisuals,
} from './ModelFactory.js';
import {
  attachCelRimLight,
  createStorybookSkyDome,
  createToonMaterial,
  getSoftParticleTexture,
  getToonGradientMap,
  StorybookGradeShader,
  stylizeGroupToon,
} from './ToonMaterials.js';
import { BattleScene3D } from './BattleScene3D.js';
import { CookingScene3D } from './CookingScene3D.js';
import { GAME_PHASES } from '../../models/GameStateModel.js';

export class Scene3DView {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.composer = null;
    this.renderPass = null;
    this.bloomPass = null;
    this.gradePass = null;
    this.godRays = [];
    this.mistSprites = [];
    this.battleScene3D = null;
    this.cookingScene3D = null;
    this.bloomEnabled = true;
    this.qualityMode = 'high';
    this.autoQualityEnabled = true;
    this.onAutoQualityChange = null;
    this._fpsFrames = 0;
    this._fpsAccum = 0;
    this._currentFps = 60;
    this._lowFpsStreak = 0;
    this.weatherParticles = null;
    this.weatherMat = null;
    this.weatherMode = 'garden';
    this.decorGroup = null;
    this.worldGroup = null;
    this.fxGroup = null;
    this.activeBursts = [];
    this.activeRings = [];
    this.hoverRing = null;
    this.playerLight = null;
    this.hemiLight = null;
    this.moonDirLight = null;
    this.skyDome = null;
    this.moonMesh = null;
    this.moonHalo = null;
    this.stars = null;
    this.portalMesh = null;
    this.biomeTextures = null;
    this.biomeMats = null;
    this.fogTargetColor = new THREE.Color();
    this.currentGoalCoords = { gx: 12, gz: 12 };

    this.susana = null;
    this.susanaGroup = null;
    this.susanaTail = null;
    this.fpPaws = null;
    this.fpPawsGroup = null;
    this.walkBlend = 0;
    this.camSmoothPos = new THREE.Vector3();
    this.camHasInit = false;

    this.fireflies = null;
    this.petals = null;
    this.doorMesh = null;
    this.sadCat = null;
    this.heart3DGroup = null;

    this.lanternLights = [];
    this.lanternEntries = [];
    this.pointLightPool = [];
    this.virtualPointLights = [];
    this._lightPoolTimer = 0;
    this._cullTimer = 0;
    this._activeProjIds = new Set();
    this._tmpVec = new THREE.Vector3();
    this.cookingFires = [];
    this.cookingSteams = [];
    this.godRays = [];
    this.mistSprites = [];
    this.fountainParticles = null;
    this.objectMeshes = new Map();
    this.projectileMeshes = new Map();

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x100a20);
    this.scene.fog = new THREE.FogExp2(0x1b1130, 0.05);

    this.camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.1,
      160
    );
    this.scene.add(this.camera);

    this.fpPaws = buildFirstPersonPaws();
    this.fpPawsGroup = this.fpPaws.group;
    this.camera.add(this.fpPawsGroup);

    this.isMobileDevice = Boolean(
      typeof window !== 'undefined' &&
        (window.matchMedia?.('(pointer: coarse)')?.matches ||
          Math.min(window.innerWidth || 9999, window.innerHeight || 9999) <= 540)
    );
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.isMobileDevice,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(
      this.isMobileDevice ? Math.min(window.devicePixelRatio || 1, 1.15) : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.shadowMap.enabled = !this.isMobileDevice;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Post-procesado mágico (Bloom de ensueño + Color Grading de cuento ilustrado)
    try {
      this.composer = new EffectComposer(this.renderer);
      this.renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(this.renderPass);
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.4,
        0.58,
        0.72
      );
      this.composer.addPass(this.bloomPass);
      this.gradePass = new ShaderPass(StorybookGradeShader);
      this.composer.addPass(this.gradePass);
      this.composer.addPass(new OutputPass());
    } catch {
      this.composer = null;
      this.renderPass = null;
    }

    // Escenas 3D dedicadas para Combate estilo Pokémon y Cocina 3D
    this.battleScene3D = new BattleScene3D();
    this.cookingScene3D = new CookingScene3D();

    this.hemiLight = new THREE.HemisphereLight(0xe6d6ff, 0x3f295c, 1.02);
    this.scene.add(this.hemiLight);
    this.moonDirLight = new THREE.DirectionalLight(0xfff2dc, 1.15);
    this.moonDirLight.position.set(16, 26, 14);
    this.moonDirLight.castShadow = !this.isMobileDevice;
    this.moonDirLight.shadow.mapSize.set(this.isMobileDevice ? 1024 : 2048, this.isMobileDevice ? 1024 : 2048);
    this.moonDirLight.shadow.camera.near = 2;
    this.moonDirLight.shadow.camera.far = 72;
    const d = 22;
    this.moonDirLight.shadow.camera.left = -d;
    this.moonDirLight.shadow.camera.right = d;
    this.moonDirLight.shadow.camera.top = d;
    this.moonDirLight.shadow.camera.bottom = -d;
    this.moonDirLight.shadow.bias = -0.0006;
    this.moonDirLight.shadow.normalBias = 0.025;
    this.scene.add(this.moonDirLight);
    this.scene.add(this.moonDirLight.target);

    this.playerLight = new THREE.PointLight(0xffe0a6, 1.55, 20);
    this.scene.add(this.playerLight);

    // Pool fijo de PointLights dinámicas (en lugar de 25+ luces simultáneas en el shader WebGL)
    const poolSize = this.isMobileDevice ? 2 : 4;
    this.pointLightPool = [];
    for (let i = 0; i < poolSize; i++) {
      const pl = new THREE.PointLight(0xffd278, 0, 16);
      pl.position.set(0, -100, 0);
      this.scene.add(pl);
      this.pointLightPool.push(pl);
    }

    this.buildSkyAndAmbient();

    this.susana = buildSusanaModel();
    this.susanaGroup = this.susana.group;
    this.susanaTail = this.susana.tail;
    this.scene.add(this.susanaGroup);

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    this.fxGroup = new THREE.Group();
    this.scene.add(this.fxGroup);

    // Anillo mágico de selección 3D al apuntar con Raycaster
    this.hoverRing = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.82, 24),
      new THREE.MeshBasicMaterial({
        color: 0xffe494,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    this.hoverRing.rotation.x = -Math.PI / 2;
    this.hoverRing.visible = false;
    this.scene.add(this.hoverRing);

    window.addEventListener('resize', () => this.onResize());
  }

  toggleBloom() {
    this.bloomEnabled = !this.bloomEnabled;
    return this.bloomEnabled;
  }

  cycleQuality() {
    const order = ['high', 'medium', 'low'];
    const next = order[(order.indexOf(this.qualityMode) + 1) % order.length];
    this.setQuality(next);
    return next;
  }

  setAutoQuality(enabled, onChange = null) {
    this.autoQualityEnabled = Boolean(enabled);
    if (onChange) this.onAutoQualityChange = onChange;
    this._lowFpsStreak = 0;
  }

  getFps() {
    return this._currentFps;
  }

  setQuality(mode = 'high') {
    this.qualityMode = mode;
    this._lowFpsStreak = 0;
    if (mode === 'high') {
      this.renderer.shadowMap.enabled = true;
      if (this.moonDirLight) {
        this.moonDirLight.castShadow = true;
        this.moonDirLight.shadow.mapSize.set(2048, 2048);
        this.moonDirLight.shadow.map?.dispose?.();
        this.moonDirLight.shadow.map = null;
      }
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      if (this.weatherParticles) this.weatherParticles.visible = true;
      if (this.decorGroup) this.decorGroup.visible = true;
      if (this.petals) this.petals.visible = true;
    } else if (mode === 'medium') {
      // En móvil, modo Medio omite sombras dinámicas y usa DPR 1.0 para 60 FPS fluidos
      const allowShadows = !this.isMobileDevice;
      this.renderer.shadowMap.enabled = allowShadows;
      if (this.moonDirLight) {
        this.moonDirLight.castShadow = allowShadows;
        if (allowShadows) {
          this.moonDirLight.shadow.mapSize.set(1024, 1024);
          this.moonDirLight.shadow.map?.dispose?.();
          this.moonDirLight.shadow.map = null;
        }
      }
      this.renderer.setPixelRatio(this.isMobileDevice ? 1 : Math.min(window.devicePixelRatio || 1, 1.25));
      if (this.weatherParticles) this.weatherParticles.visible = !this.isMobileDevice;
      if (this.decorGroup) this.decorGroup.visible = true;
      if (this.petals) this.petals.visible = !this.isMobileDevice;
    } else {
      this.bloomEnabled = false;
      this.renderer.shadowMap.enabled = false;
      if (this.moonDirLight) this.moonDirLight.castShadow = false;
      this.renderer.setPixelRatio(1);
      if (this.weatherParticles) this.weatherParticles.visible = false;
      if (this.decorGroup) this.decorGroup.visible = false;
      if (this.petals) this.petals.visible = false;
      for (const pl of this.pointLightPool) {
        pl.intensity = 0;
      }
    }
    this._cullTimer = 999;
    this._lightPoolTimer = 999;
    this.onResize();
  }

  unlockSecretChestVisual(id) {
    const mesh = this.objectMeshes.get(id);
    if (!mesh || !mesh.userData) return;
    mesh.userData.sealed = false;
    if (mesh.userData.sealDome) mesh.userData.sealDome.visible = false;
    this.spawnMagicBurst3D(mesh.position.x, 1.1, mesh.position.z, 0xffe47a, 28);
    this.spawnShockwaveRing3D(mesh.position.x, 0.1, mesh.position.z, 0xffe47a);
  }

  setHoveredObject(hit) {
    if (!this.hoverRing) return;
    if (!hit || !hit.mesh) {
      this.hoverRing.visible = false;
      return;
    }
    this.hoverRing.position.set(hit.mesh.position.x, 0.06, hit.mesh.position.z);
    this.hoverRing.visible = true;
  }

  getInteractableMeshes() {
    const entries = [];
    for (const [id, mesh] of this.objectMeshes.entries()) {
      if (mesh && mesh.userData?.interactId) {
        entries.push({ id, mesh });
      }
    }
    if (this.doorMesh && this.doorMesh.userData?.interactId) {
      entries.push({ id: 'sanctuary-door', mesh: this.doorMesh });
    }
    if (this.sadCat?.group && this.sadCat.group.userData?.interactId) {
      entries.push({ id: 'sadcat-main', mesh: this.sadCat.group });
    }
    return entries;
  }

  spawnMagicBurst3D(x, y, z, colorHex = 0xffd27a, count = 18) {
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 });
    const particles = [];
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.08 + Math.random() * 0.06, 0), mat);
      mesh.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.4;
      particles.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: 1.5 + Math.random() * 2.8,
        vz: Math.sin(ang) * spd,
      });
      group.add(mesh);
    }
    this.fxGroup.add(group);
    this.activeBursts.push({ group, mat, particles, age: 0, maxAge: 0.85 });
  }

  spawnShockwaveRing3D(x, y, z, colorHex = 0x9ef0ff) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 28), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y, z);
    this.fxGroup.add(ring);
    this.activeRings.push({ ring, mat, age: 0, maxAge: 0.95 });
  }

  /**
   * Lanza un rastro de estrellas guía hacia un objetivo al maullar (Eco Lunar).
   */
  spawnGuideTrail3D(fromX, fromZ, toX, toZ, colorHex = 0xffa8db) {
    const dx = toX - fromX;
    const dz = toZ - fromZ;
    const dist = Math.max(0.01, Math.hypot(dx, dz));
    const nx = dx / dist;
    const nz = dz / dist;

    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 });
    const particles = [];
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat);
      const step = 0.7 + i * 0.65;
      mesh.position.set(
        fromX + nx * step + (Math.random() - 0.5) * 0.35,
        0.55 + Math.sin(i * 0.7) * 0.25,
        fromZ + nz * step + (Math.random() - 0.5) * 0.35
      );
      particles.push({
        mesh,
        vx: nx * (3.2 + i * 0.25),
        vy: 0.75 + Math.random() * 0.6,
        vz: nz * (3.2 + i * 0.25),
      });
      group.add(mesh);
    }
    this.fxGroup.add(group);
    this.activeBursts.push({ group, mat, particles, age: 0, maxAge: 1.05 });
  }

  applyMagicPropState(mesh, obj, withFx = false) {
    if (!mesh || !obj) return;
    const u = mesh.userData;
    if (obj.type === 'crystal' && obj.activated) {
      u.activated = true;
      u.spinBoost = withFx ? 1.0 : 0;
      u.crystalMat.color.setHex(0x88fbff);
      u.crystalMat.emissive.setHex(0x28c7d9);
      u.crystalMat.emissiveIntensity = 1.0;
      u.light.color.setHex(0x7ef9ff);
      u.light.intensity = 2.0;
      if (withFx) {
        this.spawnMagicBurst3D(obj.wx, 1.35, obj.wz, 0x88fbff, 22);
        this.spawnShockwaveRing3D(obj.wx, 0.08, obj.wz, 0x88fbff);
      }
    } else if (obj.type === 'brazier' && obj.lit) {
      u.lit = true;
      u.flameGroup.visible = true;
      u.light.intensity = 2.1;
      u.glow.material.opacity = 0.92;
      u.embers.material.color.setHex(0xff8c3a);
      if (withFx) {
        this.spawnMagicBurst3D(obj.wx, 1.35, obj.wz, 0xffb35c, 20);
        this.spawnShockwaveRing3D(obj.wx, 0.08, obj.wz, 0xffa6e0);
      }
    } else if (obj.type === 'rune_switch' && obj.pressed) {
      u.pressed = true;
      if (!withFx) {
        u.pressProgress = 1;
        u.slab.position.y = 0.82;
      }
      u.slabMat.color.setHex(0x7cf5c4);
      u.slabMat.emissive.setHex(0x1f9970);
      u.light.color.setHex(0x7cf5c4);
      u.light.intensity = 1.9;
      if (withFx) {
        this.spawnMagicBurst3D(obj.wx, 1.1, obj.wz, 0xffe494, 24);
        this.spawnShockwaveRing3D(obj.wx, 0.08, obj.wz, 0xffe494);
      }
    }
  }

  triggerMagicPropVisual(id, obj) {
    const mesh = this.objectMeshes.get(id);
    this.applyMagicPropState(mesh, obj, true);
  }

  buildSkyAndAmbient(worldSize = 27) {
    const span = worldSize * TILE_SIZE;
    const starTex = getSoftParticleTexture('star');
    const circleTex = getSoftParticleTexture('circle');
    const petalTex = getSoftParticleTexture('petal');

    // Domo de cielo ilustrado con degradado + auroras suaves
    this.skyDome = createStorybookSkyDome({
      topColor: 0x160e38,
      midColor: 0x2e1a5e,
      horizonColor: 0x613075,
      auroraColor: 0x8ef5dc,
      radius: 145,
    });
    this.scene.add(this.skyDome);

    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(6.8, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })
    );
    this.moonMesh.position.set(span + 14, 32, span + 14);
    this.scene.add(this.moonMesh);

    this.moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(255,228,255,0.88)'),
        transparent: true,
        fog: false,
      })
    );
    this.moonHalo.scale.set(44, 44, 1);
    this.moonHalo.position.copy(this.moonMesh.position);
    this.scene.add(this.moonHalo);

    const stGeo = new THREE.BufferGeometry();
    const stPos = new Float32Array(340 * 3);
    for (let i = 0; i < 340; i++) {
      stPos[i * 3] = (Math.random() - 0.5) * 180 + span / 2;
      stPos[i * 3 + 1] = 15 + Math.random() * 34;
      stPos[i * 3 + 2] = (Math.random() - 0.5) * 180 + span / 2;
    }
    stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
    this.stars = new THREE.Points(
      stGeo,
      new THREE.PointsMaterial({
        color: 0xfff0c4,
        size: 0.72,
        map: starTex,
        transparent: true,
        depthWrite: false,
        fog: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.scene.add(this.stars);

    const ffGeo = new THREE.BufferGeometry();
    const ffPos = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) {
      ffPos[i * 3] = Math.random() * span;
      ffPos[i * 3 + 1] = 0.6 + Math.random() * 2.8;
      ffPos[i * 3 + 2] = Math.random() * span;
    }
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    this.fireflies = new THREE.Points(
      ffGeo,
      new THREE.PointsMaterial({
        color: 0xffe882,
        size: 0.34,
        map: circleTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.scene.add(this.fireflies);

    const ptGeo = new THREE.BufferGeometry();
    const ptPos = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) {
      ptPos[i * 3] = Math.random() * span;
      ptPos[i * 3 + 1] = 0.8 + Math.random() * 4.5;
      ptPos[i * 3 + 2] = Math.random() * span;
    }
    ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3));
    this.petals = new THREE.Points(
      ptGeo,
      new THREE.PointsMaterial({
        color: 0xffb2df,
        size: 0.3,
        map: petalTex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      })
    );
    this.scene.add(this.petals);

    // Partículas climáticas locales con sprite suave (sin cuadrados WebGL)
    const wCount = 96;
    const wGeo = new THREE.BufferGeometry();
    const wPos = new Float32Array(wCount * 3);
    for (let i = 0; i < wCount; i++) {
      wPos[i * 3] = (Math.random() - 0.5) * 18;
      wPos[i * 3 + 1] = 0.2 + Math.random() * 5.2;
      wPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    wGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
    this.weatherMat = new THREE.PointsMaterial({
      color: 0xffc4e4,
      size: 0.32,
      map: petalTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    this.weatherParticles = new THREE.Points(wGeo, this.weatherMat);
    this.scene.add(this.weatherParticles);
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.battleScene3D?.onResize();
    this.cookingScene3D?.onResize();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    if (this.composer) {
      this.composer.setSize(window.innerWidth, window.innerHeight);
    }
  }

  // --- API de Combate 3D estilo Pokémon ---
  syncSusanaEquipment(equipped) {
    syncSusanaEquipmentVisuals(this.susana, equipped);
    this.battleScene3D?.syncSusanaEquipment?.(equipped);
  }

  startBattle(enemy, theme) {
    this.battleScene3D?.startBattle(enemy, theme);
  }

  syncBattleStatuses(combatModel) {
    this.battleScene3D?.syncStatuses(combatModel);
  }

  playBattlePlayerAction(opts) {
    this.battleScene3D?.playPlayerAction(opts);
  }

  playBattleEnemyAction(opts) {
    this.battleScene3D?.playEnemyAction(opts);
  }

  playBattleVictory() {
    this.battleScene3D?.playVictory();
  }

  playBattleParry(isPerfect = true) {
    this.battleScene3D?.playParryFlash(isPerfect);
  }

  playBattleBossEntrance() {
    this.battleScene3D?.playBossEntrance();
  }

  getBattleScreenAnchor(target = 'enemy') {
    return this.battleScene3D?.getScreenAnchor(target) || { xPct: 50, yPct: 40 };
  }

  // --- API de Cocina 3D ---
  startCooking3D(snapshot) {
    this.cookingScene3D?.startRecipe(snapshot);
  }

  syncCooking3D(snapshot, actionKind = null) {
    this.cookingScene3D?.syncFromSnapshot(snapshot, actionKind);
  }

  _disposeWorldGroup() {
    const sharedMats = new Set();
    if (this.biomeMats) {
      for (const bm of Object.values(this.biomeMats)) {
        if (bm.stone) sharedMats.add(bm.stone);
        if (bm.hedge) sharedMats.add(bm.hedge);
        if (bm.floor) sharedMats.add(bm.floor);
      }
    }
    const disposedGeos = new Set();
    const disposedMats = new Set();
    this.worldGroup.traverse((node) => {
      if (node.geometry && !node.geometry.userData?.shared && !disposedGeos.has(node.geometry)) {
        disposedGeos.add(node.geometry);
        node.geometry.dispose();
      }
      const mats = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
      for (const m of mats) {
        if (m && !m.userData?.shared && !sharedMats.has(m) && !disposedMats.has(m)) {
          disposedMats.add(m);
          m.dispose();
        }
      }
    });
    while (this.worldGroup.children.length > 0) {
      this.worldGroup.remove(this.worldGroup.children[0]);
    }
  }

  _extractWorldPointLights() {
    this.virtualPointLights = [];
    this.worldGroup.updateMatrixWorld(true);
    const toDetach = [];
    this.worldGroup.traverse((node) => {
      if (node.isPointLight) {
        toDetach.push(node);
      }
    });
    for (let i = 0; i < toDetach.length; i++) {
      const light = toDetach[i];
      const parent = light.parent;
      const isDirectWorld = !parent || parent === this.worldGroup;
      const worldPos = new THREE.Vector3();
      light.getWorldPosition(worldPos);
      const localPos = light.position.clone();
      const isLantern = this.lanternLights.includes(light);
      if (parent) parent.remove(light);
      this.virtualPointLights.push({
        light,
        owner: isDirectWorld ? null : parent,
        localPos,
        worldPos,
        isLantern,
        phase: i * 1.7,
      });
    }
    for (const pl of this.pointLightPool) {
      pl.intensity = 0;
    }
    this._lightPoolTimer = 999;
  }

  _getCullDistSq() {
    if (this.qualityMode === 'low') return 28 * 28;
    if (this.isMobileDevice) return this.qualityMode === 'medium' ? 34 * 34 : 42 * 42;
    return this.qualityMode === 'medium' ? 46 * 46 : 64 * 64;
  }

  _updatePooledPointLights(player, now) {
    const pool = this.pointLightPool;
    if (!pool || pool.length === 0) return;
    if (this.qualityMode === 'low' || this.virtualPointLights.length === 0) {
      for (let i = 0; i < pool.length; i++) pool[i].intensity = 0;
      return;
    }

    const maxRangeSq = 26 * 26;
    const picked = [];
    for (let i = 0; i < this.virtualPointLights.length; i++) {
      const entry = this.virtualPointLights[i];
      if (entry.owner && !entry.owner.parent) continue;
      if (entry.light.intensity <= 0.04) continue;
      let wx = entry.worldPos.x;
      let wy = entry.worldPos.y;
      let wz = entry.worldPos.z;
      if (entry.owner) {
        wx = entry.owner.position.x + entry.localPos.x;
        wy = entry.owner.position.y + entry.localPos.y;
        wz = entry.owner.position.z + entry.localPos.z;
      }
      const dx = wx - player.x;
      const dz = wz - player.z;
      const dSq = dx * dx + dz * dz;
      if (dSq > maxRangeSq) continue;

      if (picked.length < pool.length) {
        picked.push({ entry, wx, wy, wz, dSq });
      } else {
        let worstIdx = 0;
        for (let j = 1; j < picked.length; j++) {
          if (picked[j].dSq > picked[worstIdx].dSq) worstIdx = j;
        }
        if (dSq < picked[worstIdx].dSq) {
          picked[worstIdx] = { entry, wx, wy, wz, dSq };
        }
      }
    }

    for (let i = 0; i < pool.length; i++) {
      const pl = pool[i];
      const item = picked[i];
      if (!item) {
        pl.intensity = 0;
        continue;
      }
      const src = item.entry.light;
      pl.position.set(item.wx, item.wy, item.wz);
      pl.color.copy(src.color);
      pl.distance = src.distance || 15;
      pl.intensity = item.entry.isLantern
        ? 0.85 + Math.sin(now * 0.006 + item.entry.phase) * 0.12
        : src.intensity;
    }
  }

  _updateDistanceCulling(player) {
    const cullSq = this._getCullDistSq();
    const px = player.x;
    const pz = player.z;

    if (this.decorGroup && this.decorGroup.visible) {
      const children = this.decorGroup.children;
      for (let i = 0; i < children.length; i++) {
        const c = children[i];
        const dx = c.position.x - px;
        const dz = c.position.z - pz;
        c.visible = dx * dx + dz * dz <= cullSq;
      }
    }

    for (let i = 0; i < this.lanternEntries.length; i++) {
      const le = this.lanternEntries[i];
      const dx = le.wx - px;
      const dz = le.wz - pz;
      const vis = dx * dx + dz * dz <= cullSq;
      le.post.visible = vis;
      le.halo.visible = vis;
    }

    for (let i = 0; i < this.godRays.length; i++) {
      const ray = this.godRays[i];
      const dx = ray.position.x - px;
      const dz = ray.position.z - pz;
      ray.visible = dx * dx + dz * dz <= cullSq;
    }

    for (let i = 0; i < this.mistSprites.length; i++) {
      const sp = this.mistSprites[i];
      const dx = sp.userData.originX - px;
      const dz = sp.position.z - pz;
      sp.visible = dx * dx + dz * dz <= cullSq;
    }
  }

  rebuildWorld(worldModel) {
    this._disposeWorldGroup();
    this.setHoveredObject(null);
    this.lanternLights = [];
    this.lanternEntries = [];
    this.virtualPointLights = [];
    this.cookingFires = [];
    this.cookingSteams = [];
    this.godRays = [];
    this.mistSprites = [];
    this.fountainParticles = null;
    this.doorMesh = null;
    this.sadCat = null;
    this.portalMesh = null;
    this.heart3DGroup = null;
    this.objectMeshes.clear();
    this.projectileMeshes.clear();
    this._cullTimer = 999;
    this._lightPoolTimer = 999;
    this.currentGoalCoords = { ...worldModel.goalCoords };

    // Aplicar atmósfera visual propia del nivel (Cel-Shaded con cielo ilustrado)
    const theme = worldModel.theme || {};
    this.scene.background = new THREE.Color(theme.bg ?? 0x160e34);
    this.scene.fog = new THREE.FogExp2(theme.fog ?? 0x241645, (theme.fogDensity ?? 0.045) * 0.72);
    if (this.skyDome?.userData?.uniforms) {
      const u = this.skyDome.userData.uniforms;
      u.uTopColor.value.setHex(theme.bg ?? 0x160e38);
      u.uMidColor.value.setHex(theme.fog ?? 0x2f1b5e);
      u.uHorizonColor.value.setHex(theme.hemiSky ?? 0x73428f).multiplyScalar(0.65);
    }
    if (this.hemiLight) {
      this.hemiLight.color.setHex(theme.hemiSky ?? 0xe2ceff);
      this.hemiLight.groundColor.setHex(theme.hemiGround ?? 0x3b2552);
    }
    if (this.moonMesh) {
      const span = worldModel.size * TILE_SIZE;
      this.moonMesh.position.set(span + 14, 32, span + 14);
      this.moonMesh.material.color.setHex(theme.moonColor ?? 0xfff5d6);
      this.moonHalo?.position.copy(this.moonMesh.position);
    }

    if (!this.biomeMats) {
      this.biomeMats = {};
      this.biomeTextures = {};
      const gradientMap = getToonGradientMap();
      for (const bKey of BIOME_KEYS) {
        const bt = createBiomeTextures(bKey);
        this.biomeTextures[bKey] = bt;
        const stoneMat = new THREE.MeshToonMaterial({
          map: bt.stoneMap,
          bumpMap: bt.stoneBump,
          bumpScale: bKey === 'forest' ? 0.16 : 0.12,
          gradientMap,
        });
        attachCelRimLight(stoneMat, { rimColor: 0xffe4f5, rimStrength: 0.22, rimPower: 3.1 });

        const hedgeMat = new THREE.MeshToonMaterial({
          map: bt.hedgeMap,
          bumpMap: bt.hedgeBump,
          bumpScale: 0.15,
          gradientMap,
        });
        attachCelRimLight(hedgeMat, { rimColor: 0xc2ffe8, rimStrength: 0.2, rimPower: 3.0 });

        this.biomeMats[bKey] = {
          stone: stoneMat,
          hedge: hedgeMat,
          floor: new THREE.MeshToonMaterial({
            map: bt.floorMap,
            bumpMap: bt.floorBump,
            bumpScale: 0.08,
            gradientMap,
          }),
        };
      }
    }

    // Suelo por secciones de bioma usando InstancedMesh con sombras reales
    const floorBuckets = {};
    for (let z = 0; z < worldModel.size; z++) {
      for (let x = 0; x < worldModel.size; x++) {
        const bKey = worldModel.getBiomeAtTile(x, z);
        if (!floorBuckets[bKey]) floorBuckets[bKey] = [];
        floorBuckets[bKey].push([x, z]);
      }
    }

    const tileFloorGeo = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE);
    tileFloorGeo.rotateX(-Math.PI / 2);
    const dummy = new THREE.Object3D();

    for (const [bKey, coords] of Object.entries(floorBuckets)) {
      const mat = (this.biomeMats[bKey] || this.biomeMats.garden).floor;
      const inst = new THREE.InstancedMesh(tileFloorGeo, mat, coords.length);
      inst.receiveShadow = true;
      coords.forEach(([x, z], idx) => {
        dummy.position.set(x * TILE_SIZE, 0, z * TILE_SIZE);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(inst);
    }

    // Paredes arquitectónicas instanciadas (muro + zócalo inferior + cornisa superior + pilares en esquinas)
    const wallBuckets = {};
    const trimCoords = [];
    const pillarCoords = [];

    for (let z = 0; z < worldModel.size; z++) {
      for (let x = 0; x < worldModel.size; x++) {
        const tile = worldModel.map[z][x];
        if (tile === TILE_TYPES.STONE_WALL || tile === TILE_TYPES.HEDGE_WALL) {
          const bKey = worldModel.getBiomeAtTile(x, z);
          const kind = tile === TILE_TYPES.STONE_WALL ? 'stone' : 'hedge';
          const bucketKey = `${bKey}:${kind}`;
          if (!wallBuckets[bucketKey]) wallBuckets[bucketKey] = { bKey, kind, coords: [] };
          wallBuckets[bucketKey].coords.push([x, z]);
          trimCoords.push([x, z, kind]);

          // Columna decorativa en muros de piedra adyacentes a pasillos abiertos
          if (kind === 'stone' && x > 0 && z > 0 && x < worldModel.size - 1 && z < worldModel.size - 1) {
            const openN = worldModel.map[z - 1][x] === TILE_TYPES.FLOOR;
            const openS = worldModel.map[z + 1][x] === TILE_TYPES.FLOOR;
            const openE = worldModel.map[z][x + 1] === TILE_TYPES.FLOOR;
            const openW = worldModel.map[z][x - 1] === TILE_TYPES.FLOOR;
            if ((openN || openS) && (openE || openW)) {
              pillarCoords.push([x, z]);
            }
          }
        } else if (tile === TILE_TYPES.SANCTUARY_DOOR) {
          const doorGroup = new THREE.Group();
          const doorPanel = new THREE.Mesh(
            new THREE.BoxGeometry(TILE_SIZE * 0.45, 3.4, TILE_SIZE),
            createToonMaterial({
              color: theme.doorColor ?? 0x9b3a7f,
              emissive: theme.doorEmissive ?? 0x6b1e5a,
              emissiveIntensity: 0.72,
            })
          );
          doorPanel.position.y = 1.7;
          doorPanel.castShadow = true;
          doorGroup.add(doorPanel);

          // Marco dorado cel-shaded del portal de puerta
          const frameMat = createToonMaterial({ color: 0xf5ce7d, emissive: 0x5c3c0c, emissiveIntensity: 0.35 });
          [-TILE_SIZE * 0.48, TILE_SIZE * 0.48].forEach((oz) => {
            const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.7, 0.36), frameMat);
            col.position.set(0, 1.85, oz);
            doorGroup.add(col);
          });
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.44, TILE_SIZE + 0.4), frameMat);
          lintel.position.set(0, 3.65, 0);
          doorGroup.add(lintel);

          stylizeGroupToon(doorGroup, { outlineColor: 0x1e0b2e, outlineThickness: 0.035, maxOutlineMeshes: 6 });
          doorGroup.position.set(x * TILE_SIZE, 0, z * TILE_SIZE);
          doorGroup.userData.interactId = 'sanctuary-door';
          doorGroup.userData.interactType = 'door';
          this.doorMesh = doorGroup;
          this.worldGroup.add(doorGroup);
        }
      }
    }

    const wallGeo = new THREE.BoxGeometry(TILE_SIZE, 3.4, TILE_SIZE);
    for (const { bKey, kind, coords } of Object.values(wallBuckets)) {
      const mats = this.biomeMats[bKey] || this.biomeMats.garden;
      const inst = new THREE.InstancedMesh(wallGeo, kind === 'stone' ? mats.stone : mats.hedge, coords.length);
      inst.castShadow = true;
      inst.receiveShadow = true;
      coords.forEach(([x, z], idx) => {
        const hScale = kind === 'hedge' ? 0.92 + ((x * 7 + z * 13) % 4) * 0.04 : 1.0;
        dummy.position.set(x * TILE_SIZE, 1.7 * hScale, z * TILE_SIZE);
        dummy.scale.set(1, hScale, 1);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      dummy.scale.set(1, 1, 1);
      inst.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(inst);
    }

    // Cornisas superiores y zócalos estilizados en los muros de piedra (quita el look de cubo plano)
    const stoneTrimCoords = trimCoords.filter(([, , k]) => k === 'stone');
    if (stoneTrimCoords.length > 0) {
      const trimMat = createToonMaterial({ color: 0x3b2c5c });
      const capGeo = new THREE.BoxGeometry(TILE_SIZE + 0.16, 0.24, TILE_SIZE + 0.16);
      const baseGeo = new THREE.BoxGeometry(TILE_SIZE + 0.14, 0.22, TILE_SIZE + 0.14);
      const capInst = new THREE.InstancedMesh(capGeo, trimMat, stoneTrimCoords.length);
      const baseInst = new THREE.InstancedMesh(baseGeo, trimMat, stoneTrimCoords.length);
      capInst.receiveShadow = true;
      baseInst.receiveShadow = true;
      stoneTrimCoords.forEach(([x, z], idx) => {
        dummy.position.set(x * TILE_SIZE, 3.46, z * TILE_SIZE);
        dummy.updateMatrix();
        capInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x * TILE_SIZE, 0.11, z * TILE_SIZE);
        dummy.updateMatrix();
        baseInst.setMatrixAt(idx, dummy.matrix);
      });
      capInst.instanceMatrix.needsUpdate = true;
      baseInst.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(capInst);
      this.worldGroup.add(baseInst);
    }

    // Pilares de esquina con remates dorados para silueta arquitectónica de cuento
    if (pillarCoords.length > 0) {
      const pillarMat = createToonMaterial({ color: 0x5c4782 });
      const capGoldMat = createToonMaterial({ color: 0xf4cc7a, emissive: 0x4d340a, emissiveIntensity: 0.25 });
      const pGeo = new THREE.CylinderGeometry(0.42, 0.5, 3.9, 8);
      const pCapGeo = new THREE.OctahedronGeometry(0.32, 0);
      const pInst = new THREE.InstancedMesh(pGeo, pillarMat, pillarCoords.length);
      const cInst = new THREE.InstancedMesh(pCapGeo, capGoldMat, pillarCoords.length);
      pInst.castShadow = true;
      pillarCoords.forEach(([x, z], idx) => {
        dummy.position.set(x * TILE_SIZE, 1.95, z * TILE_SIZE);
        dummy.updateMatrix();
        pInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x * TILE_SIZE, 4.18, z * TILE_SIZE);
        dummy.updateMatrix();
        cInst.setMatrixAt(idx, dummy.matrix);
      });
      pInst.instanceMatrix.needsUpdate = true;
      cInst.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(pInst);
      this.worldGroup.add(cInst);
    }

    // Arcos arquitectónicos elevados sobre pasillos clave + matitas/cristales de borde (InstancedMesh)
    const archCoords = [];
    const tuftCoords = [];
    for (let z = 2; z < worldModel.size - 2; z++) {
      for (let x = 2; x < worldModel.size - 2; x++) {
        if (worldModel.map[z][x] !== TILE_TYPES.FLOOR) continue;
        const solidN = worldModel.map[z - 1][x] === TILE_TYPES.STONE_WALL || worldModel.map[z - 1][x] === TILE_TYPES.HEDGE_WALL;
        const solidS = worldModel.map[z + 1][x] === TILE_TYPES.STONE_WALL || worldModel.map[z + 1][x] === TILE_TYPES.HEDGE_WALL;
        const solidE = worldModel.map[z][x + 1] === TILE_TYPES.STONE_WALL || worldModel.map[z][x + 1] === TILE_TYPES.HEDGE_WALL;
        const solidW = worldModel.map[z][x - 1] === TILE_TYPES.STONE_WALL || worldModel.map[z][x - 1] === TILE_TYPES.HEDGE_WALL;

        // Colocar arcos elegantes en pasillos estrechos bien espaciados
        if ((x + z) % 5 === 0) {
          if (solidE && solidW && !solidN && !solidS) {
            archCoords.push({ x, z, rotY: 0 });
          } else if (solidN && solidS && !solidE && !solidW) {
            archCoords.push({ x, z, rotY: Math.PI / 2 });
          }
        }

        // Pequeños brotes/cristales junto a muros para dar vida orgánica al suelo
        if ((x * 11 + z * 17) % 3 === 0) {
          if (solidW) tuftCoords.push({ wx: x * TILE_SIZE - 1.65, wz: z * TILE_SIZE + (((x * 7) % 5) - 2) * 0.45 });
          else if (solidE) tuftCoords.push({ wx: x * TILE_SIZE + 1.65, wz: z * TILE_SIZE + (((z * 7) % 5) - 2) * 0.45 });
          else if (solidN) tuftCoords.push({ wx: x * TILE_SIZE + (((x * 9) % 5) - 2) * 0.45, wz: z * TILE_SIZE - 1.65 });
          else if (solidS) tuftCoords.push({ wx: x * TILE_SIZE + (((z * 9) % 5) - 2) * 0.45, wz: z * TILE_SIZE + 1.65 });
        }
      }
    }

    if (archCoords.length > 0) {
      const archStoneMat = createToonMaterial({ color: 0x624d8c, rimColor: 0xffe8c2, rimStrength: 0.3 });
      const archGemMat = createToonMaterial({
        color: 0xffdc7a,
        emissive: 0xa86b14,
        emissiveIntensity: 0.65,
      });
      const beamGeo = new THREE.BoxGeometry(TILE_SIZE + 0.35, 0.42, 0.56);
      const gemGeo = new THREE.OctahedronGeometry(0.22, 0);
      const beamInst = new THREE.InstancedMesh(beamGeo, archStoneMat, archCoords.length);
      const gemInst = new THREE.InstancedMesh(gemGeo, archGemMat, archCoords.length);
      beamInst.castShadow = true;
      archCoords.forEach((a, idx) => {
        dummy.position.set(a.x * TILE_SIZE, 3.22, a.z * TILE_SIZE);
        dummy.rotation.set(0, a.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        beamInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(a.x * TILE_SIZE, 2.92, a.z * TILE_SIZE);
        dummy.updateMatrix();
        gemInst.setMatrixAt(idx, dummy.matrix);
      });
      dummy.rotation.set(0, 0, 0);
      beamInst.instanceMatrix.needsUpdate = true;
      gemInst.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(beamInst);
      this.worldGroup.add(gemInst);
    }

    if (tuftCoords.length > 0) {
      const tuftMat = createToonMaterial({
        color: 0x52c492,
        emissive: 0x164a35,
        emissiveIntensity: 0.25,
      });
      const tuftGeo = new THREE.ConeGeometry(0.16, 0.44, 5);
      const tuftInst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCoords.length);
      tuftCoords.forEach((t, idx) => {
        const sc = 0.72 + ((idx * 13) % 6) * 0.1;
        dummy.position.set(t.wx, 0.2 * sc, t.wz);
        dummy.rotation.set(((idx % 3) - 1) * 0.14, idx * 0.9, ((idx % 5) - 2) * 0.08);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        tuftInst.setMatrixAt(idx, dummy.matrix);
      });
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      tuftInst.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(tuftInst);
    }

    // Haces suaves de luz de luna (God Rays estilizados) + jirones de neblina mágica rasante
    const rayAnchors = [
      [worldModel.spawn.gx, worldModel.spawn.gz, 0xffe8b8],
      [worldModel.goalCoords.gx, worldModel.goalCoords.gz, 0xffb8e6],
      ...(worldModel.lanterns || []).slice(0, 5).map(([lx, lz]) => [lx, lz, 0xc7e8ff]),
    ];
    const rayGeo = new THREE.ConeGeometry(2.1, 8.5, 14, 1, true);
    rayAnchors.forEach(([gx, gz, hex], idx) => {
      const rayMat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.085,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const ray = new THREE.Mesh(rayGeo, rayMat);
      ray.position.set(gx * TILE_SIZE, 4.1, gz * TILE_SIZE);
      ray.rotation.z = 0.22;
      ray.rotation.x = -0.14;
      ray.userData.baseOpacity = 0.085;
      ray.userData.phase = idx * 1.3;
      ray.raycast = () => {};
      this.worldGroup.add(ray);
      this.godRays.push(ray);
    });

    const mistTex = getSoftParticleTexture('mist');
    const mistStep = Math.max(1, Math.floor((worldModel.lanterns?.length || 1) / 6));
    for (let i = 0; i < (worldModel.lanterns?.length || 0); i += mistStep) {
      const [lx, lz] = worldModel.lanterns[i];
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: mistTex,
          color: 0xdcc8ff,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
        })
      );
      sp.scale.set(6.5, 2.6, 1);
      sp.position.set(lx * TILE_SIZE, 0.85, lz * TILE_SIZE);
      sp.userData.originX = lx * TILE_SIZE;
      sp.userData.phase = i * 1.7;
      this.worldGroup.add(sp);
      this.mistSprites.push(sp);
    }

    const pawHints = worldModel.pawHints || [];
    if (pawHints.length > 0) {
      const pawGeo = new THREE.CircleGeometry(0.28, 10);
      pawGeo.rotateX(-Math.PI / 2);
      const pawMat = new THREE.MeshBasicMaterial({ color: 0xffb8dc, transparent: true, opacity: 0.52 });
      const pawInst = new THREE.InstancedMesh(pawGeo, pawMat, pawHints.length);
      pawHints.forEach(([px, pz], idx) => {
        dummy.position.set(px * TILE_SIZE, 0.03, pz * TILE_SIZE);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pawInst.setMatrixAt(idx, dummy.matrix);
      });
      pawInst.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(pawInst);
    }

    const haloTex = createGlowTexture('rgba(255,212,124,0.85)');
    const haloMat = new THREE.SpriteMaterial({ map: haloTex, transparent: true });
    (worldModel.lanterns || []).forEach(([lx, lz]) => {
      const wx = lx * TILE_SIZE - 1.3;
      const wz = lz * TILE_SIZE - 1.3;
      const post = buildLanternPostMesh(wx, wz, 0xffd278);
      this.worldGroup.add(post);

      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(2.1, 2.1, 1);
      halo.position.set(wx + 0.4, 2.04, wz);
      this.worldGroup.add(halo);
      this.lanternEntries.push({ post, halo, wx, wz });

      // Luz virtual gestionada por el pool dinámico (mantiene solo 2-4 PointLights reales en WebGL)
      const light = new THREE.PointLight(0xffc26b, 0.95, 15);
      light.position.set(wx + 0.4, 2.08, wz);
      this.worldGroup.add(light);
      this.lanternLights.push(light);
    });

    worldModel.objects.forEach((obj) => {
      if (obj.opened || obj.collected || obj.defeated) return;
      if (obj.type === 'cook') {
        const station = buildCookingStationMesh(obj.gx, obj.gz);
        stylizeGroupToon(station.group, { outlineColor: 0x22101a, outlineThickness: 0.04, maxOutlineMeshes: 12 });
        station.group.userData.interactId = obj.id;
        station.group.userData.interactType = 'cook';
        this.worldGroup.add(station.group);
        this.cookingFires.push(station.fire);
        this.cookingSteams.push(station.steam);
        this.objectMeshes.set(obj.id, station.group);
      } else if (obj.type === 'special_oven') {
        const oven = buildSpecialOvenMesh(obj.gx, obj.gz);
        stylizeGroupToon(oven.group, { outlineColor: 0x2a1038, outlineThickness: 0.04, maxOutlineMeshes: 12 });
        oven.group.userData.interactId = obj.id;
        oven.group.userData.interactType = 'special_oven';
        this.worldGroup.add(oven.group);
        this.cookingFires.push(oven.fire);
        this.cookingSteams.push(oven.steam);
        this.objectMeshes.set(obj.id, oven.group);
      } else if (obj.type === 'letter') {
        const mesh = buildLetterMesh(obj.gx, obj.gz);
        stylizeGroupToon(mesh, { outlineColor: 0x260d24, outlineThickness: 0.045, maxOutlineMeshes: 6 });
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'letter';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'spice') {
        const mesh = buildSpicePickupMesh(obj.gx, obj.gz, obj.colorHex || 0xffd166);
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'spice';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'ak47') {
        const mesh = buildAk47PickupMesh(obj.gx, obj.gz);
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'ak47';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'equipment') {
        const item = EQUIPMENT_CATALOG[obj.itemId];
        const mesh = buildEquipmentPickupMesh(obj.gx, obj.gz, item);
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'equipment';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'merchant_cat') {
        const mesh = buildMerchantCatMesh(obj.gx, obj.gz);
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'merchant_cat';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'crazy_cat') {
        const mesh = buildCrazyCatMesh(obj.gx, obj.gz);
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'monkey') {
        const mesh = buildMonkeyMesh(obj.gx, obj.gz);
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'litterbox') {
        const mesh = buildLitterboxMesh(obj.gx, obj.gz);
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'litterbox';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'scammer_cat') {
        const mesh = buildScammerCatMesh(obj.gx, obj.gz);
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'scammer_cat';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'addict_cat') {
        const mesh = buildAddictCatMesh(obj.gx, obj.gz);
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'addict_cat';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'chest') {
        const mesh = buildChestMesh(obj.gx, obj.gz);
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'chest';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'secret_chest') {
        const mesh = buildSecretChestMesh(obj.gx, obj.gz);
        stylizeGroupToon(mesh, { outlineColor: 0x220c2c, outlineThickness: 0.045, maxOutlineMeshes: 8 });
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'secret_chest';
        mesh.userData.sealed = Boolean(obj.sealed);
        if (!obj.sealed && mesh.userData.sealDome) {
          mesh.userData.sealDome.visible = false;
        }
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'backpack') {
        const mesh = buildBackpackMesh(obj.gx, obj.gz);
        stylizeGroupToon(mesh, { outlineColor: 0x2a0f22, outlineThickness: 0.045, maxOutlineMeshes: 10 });
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'backpack';
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'crystal') {
        const mesh = buildMagicCrystalMesh(obj.gx, obj.gz);
        stylizeGroupToon(mesh, { outlineColor: 0x160a2c, outlineThickness: 0.04, maxOutlineMeshes: 8 });
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'crystal';
        this.applyMagicPropState(mesh, obj, false);
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'brazier') {
        const mesh = buildMagicBrazierMesh(obj.gx, obj.gz);
        stylizeGroupToon(mesh, { outlineColor: 0x1b0e28, outlineThickness: 0.04, maxOutlineMeshes: 8 });
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'brazier';
        this.applyMagicPropState(mesh, obj, false);
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'rune_switch') {
        const mesh = buildRuneSwitchMesh(obj.gx, obj.gz);
        stylizeGroupToon(mesh, { outlineColor: 0x190e2b, outlineThickness: 0.04, maxOutlineMeshes: 8 });
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'rune_switch';
        this.applyMagicPropState(mesh, obj, false);
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'fountain') {
        const f = buildFountainMesh(obj.gx, obj.gz);
        f.group.userData.interactId = obj.id;
        f.group.userData.interactType = 'fountain';
        this.worldGroup.add(f.group);
        this.fountainParticles = f.particles;
        this.objectMeshes.set(obj.id, f.group);
      } else if (obj.type === 'enemy') {
        const mesh = buildEnemyMesh(obj.gx, obj.gz, obj.key, obj.isBoss);
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'portal') {
        const mesh = buildLevelPortalMesh(obj.gx, obj.gz, theme.portalGlow);
        mesh.userData.interactId = obj.id;
        mesh.userData.interactType = 'portal';
        this.worldGroup.add(mesh);
        this.portalMesh = mesh;
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'sadcat') {
        this.sadCat = buildSadCatSanctuary(obj.gx, obj.gz);
        this.sadCat.group.userData.interactId = 'sadcat-main';
        this.sadCat.group.userData.interactType = 'sadcat';
        this.worldGroup.add(this.sadCat.light);
        this.worldGroup.add(this.sadCat.group);
      }
    });

    // Decoraciones 3D por bioma con estilo cel-shading
    this.decorGroup = new THREE.Group();
    (worldModel.decorations || []).forEach((d) => {
      const dec = buildBiomeDecorMesh(d.gx, d.gz, d.biome, d.offsetX, d.offsetZ);
      stylizeGroupToon(dec, { outlineColor: 0x160a28, outlineThickness: 0.04, addOutlines: false, castShadow: true });
      this.decorGroup.add(dec);
    });
    this.decorGroup.visible = this.qualityMode !== 'low';
    this.worldGroup.add(this.decorGroup);

    // Convertir todas las PointLights estáticas del mapa a luces virtuales alimentadas por el pool fijo
    this._extractWorldPointLights();
  }

  addDynamicObjectMesh(obj) {
    if (!obj || !this.worldGroup || this.objectMeshes.has(obj.id)) return;
    if (obj.type === 'equipment') {
      const item = EQUIPMENT_CATALOG[obj.itemId];
      const mesh = buildEquipmentPickupMesh(obj.gx, obj.gz, item);
      mesh.userData.interactId = obj.id;
      mesh.userData.interactType = 'equipment';
      this.worldGroup.add(mesh);
      this.objectMeshes.set(obj.id, mesh);
      this.spawnMagicBurst3D(obj.wx, 1.0, obj.wz, item?.accentHex || 0xfde047, 18);
    }
  }

  removeObjectMesh(id) {
    const mesh = this.objectMeshes.get(id);
    if (mesh) {
      this.spawnMagicBurst3D(mesh.position.x, 1.1, mesh.position.z, 0xffd782, 16);
      this.worldGroup.remove(mesh);
      this.objectMeshes.delete(id);
    }
  }

  removeDoor() {
    if (this.doorMesh) {
      this.spawnMagicBurst3D(this.doorMesh.position.x, 1.6, this.doorMesh.position.z, 0xffa6e0, 22);
      this.spawnShockwaveRing3D(this.doorMesh.position.x, 0.1, this.doorMesh.position.z, 0xffa6e0);
      this.worldGroup.remove(this.doorMesh);
      this.doorMesh = null;
    }
  }

  showReunionCelebration() {
    if (this.sadCat) {
      this.sadCat.tear.visible = false;
      this.sadCat.ears.forEach((ear, i) => {
        ear.rotation.z = (i === 0 ? 1 : -1) * 0.2;
      });
      this.sadCat.aura.material.map = createGlowTexture('rgba(255,195,215,0.95)');
      this.sadCat.aura.material.needsUpdate = true;
    }

    if (!this.heart3DGroup) {
      this.heart3DGroup = buildReunionHearts3D(
        this.currentGoalCoords.gx,
        this.currentGoalCoords.gz
      );
      this.worldGroup.add(this.heart3DGroup);
    }
  }

  animateSusana({ now, dt, player, moving }) {
    const targetBlend = moving ? 1 : 0;
    const smooth = Math.min(1, dt * 10);
    this.walkBlend += (targetBlend - this.walkBlend) * smooth;
    const wb = this.walkBlend;

    const cycle = player.bobPhase * 1.12;
    const breath = Math.sin(now * 0.0032);
    const s = this.susana;

    // Posición base sobre el suelo + postura de sigilo (agachada) o impulso de Dash
    const crouching = Boolean(player.isCrouching);
    const dashing = (player.dashActiveTimer || 0) > 0;
    this.susanaGroup.position.set(player.x, dashing ? 0.14 : 0, player.z);
    this.susanaGroup.rotation.y = player.yaw;
    this.susanaGroup.scale.set(
      dashing ? 0.88 : crouching ? 1.08 : 1,
      dashing ? 0.92 : crouching ? 0.72 : 1,
      dashing ? 1.24 : crouching ? 1.06 : 1
    );

    // Balanceo natural del cuerpo (trote felino suave + respiración en reposo)
    const stepLift = Math.abs(Math.sin(cycle)) * (crouching ? 0.025 : 0.065) * wb;
    const idleBreath = breath * 0.015 * (1 - wb);
    s.bodyGroup.position.y = (crouching ? 0.44 : 0.58) + stepLift + idleBreath;
    s.bodyGroup.rotation.z = Math.sin(cycle) * 0.075 * wb;
    s.bodyGroup.rotation.x = -0.055 * wb + Math.cos(cycle * 2) * 0.035 * wb;

    // Marcha cuadrúpeda diagonal (FL + BR juntas, FR + BL juntas) con flexión de rodilla
    const animateLeg = (leg, phaseOffset, isBack) => {
      const p = cycle + phaseOffset;
      const swing = Math.sin(p) * (isBack ? 0.62 : 0.68) * wb;
      const lift = Math.max(0, Math.cos(p)) * (isBack ? 0.42 : 0.52) * wb;
      leg.hip.rotation.x = swing;
      leg.knee.rotation.x = isBack ? lift * 0.72 : -lift * 0.9;
    };

    animateLeg(s.legs.fl, 0, false);
    animateLeg(s.legs.br, 0.25, true);
    animateLeg(s.legs.fr, Math.PI, false);
    animateLeg(s.legs.bl, Math.PI + 0.25, true);

    // Cabeza con estabilización, rebote sutil y orejas vivas
    s.headGroup.rotation.x = 0.04 * wb - Math.cos(cycle * 2) * 0.04 * wb + breath * 0.025 * (1 - wb);
    s.headGroup.rotation.z = -Math.sin(cycle) * 0.055 * wb;
    s.headGroup.rotation.y = Math.sin(now * 0.0014) * 0.08 * (1 - wb);

    const earBounce = Math.sin(cycle * 2 - 0.5) * 0.07 * wb;
    const earTwitch = Math.pow(Math.max(0, Math.sin(now * 0.0018)), 14) * 0.16 * (1 - wb);
    s.ears[0].rotation.z = 0.24 + earBounce + earTwitch;
    s.ears[1].rotation.z = -0.24 - earBounce;

    // Listones del moño rosa ondeando atrás al caminar
    s.bowGroup.rotation.z = Math.sin(cycle) * 0.06 * wb;
    s.ribbons[0].rotation.x = 0.35 + 0.45 * wb + Math.sin(cycle * 2) * 0.18 * wb + Math.sin(now * 0.004) * 0.06;
    s.ribbons[1].rotation.x = 0.35 + 0.45 * wb + Math.cos(cycle * 2) * 0.18 * wb + Math.cos(now * 0.004) * 0.06;

    // Cola felina articulada con onda orgánica
    const tailFreq = 0.0075;
    const tailAmp = 0.2 + 0.32 * wb;
    s.tail.rotation.z = Math.sin(now * tailFreq) * tailAmp;
    s.tail.rotation.x = 0.55 - 0.15 * wb + Math.sin(cycle * 2) * 0.06 * wb;
    s.tailMid.rotation.z = Math.sin(now * tailFreq - 0.7) * (tailAmp * 0.85);
    s.tailTip.rotation.z = Math.sin(now * tailFreq - 1.4) * (tailAmp * 0.9);
  }

  animateEnemyMesh(mesh, obj, now, dt, index) {
    const u = mesh.userData;
    // Sincronizar posición 3D en vivo mientras camina aleatoriamente por el laberinto
    mesh.position.x = obj.wx;
    mesh.position.z = obj.wz;

    // Giro suavizado hacia la dirección en la que camina
    const targetYaw = obj.yaw ?? 0;
    let diff = targetYaw - mesh.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    mesh.rotation.y += diff * Math.min(1, dt * 8);

    if (!u || !u.figure) {
      mesh.position.y = Math.sin(now * 0.003 + index) * 0.16;
      return;
    }

    const t = now * 0.003 + index * 1.3;
    const moving = Boolean(obj.isMoving);
    const wp = obj.walkPhase || 0;

    // Rebote de caminata + leve inclinación hacia adelante al merodear
    const strideBob = moving ? Math.abs(Math.sin(wp)) * 0.11 : Math.sin(t) * 0.12;
    u.figure.position.y = strideBob;
    u.figure.rotation.x = moving ? 0.1 : 0;
    u.figure.rotation.z = moving ? Math.sin(wp) * 0.08 : Math.sin(t * 0.7) * 0.04;

    // Zancada de piernas / estelas al caminar
    if (u.leftLeg && u.rightLeg) {
      const legAmp = moving ? 0.58 : 0.08;
      const legPhase = moving ? wp : t * 0.8;
      u.leftLeg.rotation.x = Math.sin(legPhase) * legAmp;
      u.rightLeg.rotation.x = Math.sin(legPhase + Math.PI) * legAmp;
    }

    if (u.leftArm) {
      if (u.key === 'desvelo') {
        u.leftArm.rotation.z = Math.sin(t * (moving ? 3.2 : 2.1)) * 0.42;
      } else {
        const armPhase = moving ? wp + Math.PI : t * 1.4;
        u.leftArm.rotation.x = Math.sin(armPhase) * (moving ? 0.42 : 0.22);
        u.leftArm.rotation.z = Math.cos(t * 1.1) * 0.12;
      }
    }
    if (u.rightArm) {
      if (u.key === 'desvelo') {
        u.rightArm.rotation.z = -Math.sin(t * (moving ? 3.2 : 2.1)) * 0.42;
      } else {
        const armPhase = moving ? wp : t * 1.4 + Math.PI;
        u.rightArm.rotation.x = Math.sin(armPhase) * (moving ? 0.42 : 0.22);
        u.rightArm.rotation.z = -Math.cos(t * 1.1) * 0.12;
      }
    }
    if (u.head) {
      u.head.rotation.y = Math.sin(t * 0.9) * (moving ? 0.1 : 0.18);
      u.head.rotation.z = (u.key === 'duda' ? 0.12 : 0) + Math.cos(t * 0.8) * 0.06;
    }
    if (u.core) {
      if (u.key === 'rutina') {
        u.core.rotation.z = Math.sin(now * 0.0042) * 0.55;
      } else if (u.key === 'distancia') {
        u.core.scale.setScalar(0.92 + Math.sin(t * 2) * 0.1);
        u.core.rotation.z = now * 0.0016;
      } else {
        u.core.rotation.y = now * 0.0022;
        u.core.rotation.x = now * 0.0014;
      }
    }
    if (u.crest) {
      if (u.key === 'duda') {
        u.crest.position.y = 2.55 + Math.sin(t * 1.8) * 0.1;
        u.crest.rotation.y = Math.sin(t) * 0.45;
      } else {
        u.crest.position.y = 0.42 + Math.sin(t * 1.4) * 0.035;
      }
    }
    if (u.orbitGroup) {
      if (u.key === 'soledad' || u.key === 'nostalgia') {
        u.orbitGroup.rotation.z = now * 0.001;
      } else {
        u.orbitGroup.rotation.y = now * 0.0018;
      }
    }
    if (u.threatRing) {
      u.threatRing.rotation.z = now * (moving ? 0.0025 : 0.0012);
      const pulse = 1 + Math.sin(t * 2) * 0.06;
      u.threatRing.scale.setScalar(pulse);
    }
    if (u.innerThreatRing) {
      u.innerThreatRing.rotation.z = -now * (moving ? 0.003 : 0.0016);
    }
    if (u.auraWisps) {
      u.auraWisps.rotation.y = now * (moving ? 0.0032 : 0.0018);
      u.auraWisps.position.y = (u.isBoss ? 1.55 : 1.18) + Math.sin(t * 1.6) * 0.12;
    }

    // Cono de visión 3D y globo de alerta (! / ?) según el estado IA del enemigo
    if (u.visionCone && u.visionConeMat) {
      const state = obj.aiState || 'patrol';
      if (state === 'chase') {
        u.visionConeMat.color.setHex(0xff3b6b);
        u.visionConeMat.opacity = 0.28 + Math.sin(now * 0.015) * 0.06;
      } else if (state === 'alert') {
        u.visionConeMat.color.setHex(0xff9f1c);
        u.visionConeMat.opacity = 0.26;
      } else if (state === 'distracted') {
        u.visionConeMat.color.setHex(0x67e8f9);
        u.visionConeMat.opacity = 0.22;
      } else {
        u.visionConeMat.color.setHex(0xffe066);
        u.visionConeMat.opacity = 0.14;
      }
    }

    if (u.alertSprite) {
      const state = obj.aiState || 'patrol';
      if (state === 'alert' || state === 'chase') {
        u.alertSprite.visible = true;
        u.alertSprite.material.map = getAlertTex('alert');
        u.alertSprite.position.y = 2.75 + Math.sin(now * 0.016) * 0.12;
      } else if (state === 'distracted') {
        u.alertSprite.visible = true;
        u.alertSprite.material.map = getAlertTex('distracted');
        u.alertSprite.position.y = 2.65 + Math.sin(now * 0.008) * 0.08;
      } else {
        u.alertSprite.visible = false;
      }
    }
  }

  render({ now, dt, player, world, gameState, moving }) {
    // Monitorización ligera de FPS + Auto-calidad WebGL
    if (dt > 0 && dt < 0.25) {
      this._fpsFrames += 1;
      this._fpsAccum += dt;
      if (this._fpsAccum >= 0.5) {
        this._currentFps = Math.round(this._fpsFrames / this._fpsAccum);
        this._fpsFrames = 0;
        this._fpsAccum = 0;
        if (this.autoQualityEnabled && gameState?.isStarted) {
          if (this._currentFps < 26) {
            this._lowFpsStreak += 1;
            if (this._lowFpsStreak >= 8) {
              this._lowFpsStreak = 0;
              const down = this.qualityMode === 'high' ? 'medium' : this.qualityMode === 'medium' ? 'low' : null;
              if (down) {
                this.setQuality(down);
                this.onAutoQualityChange?.(down);
              }
            }
          } else {
            this._lowFpsStreak = 0;
          }
        }
      }
    }

    if (gameState?.phase === GAME_PHASES.COMBAT && this.battleScene3D) {
      this.battleScene3D.update(now, dt);
      if (this.composer && this.renderPass && this.bloomEnabled) {
        this.renderPass.scene = this.battleScene3D.scene;
        this.renderPass.camera = this.battleScene3D.camera;
        this.composer.render();
      } else {
        this.renderer.render(this.battleScene3D.scene, this.battleScene3D.camera);
      }
      return;
    }

    if (gameState?.phase === GAME_PHASES.COOKING && this.cookingScene3D) {
      this.cookingScene3D.update(now, dt);
      if (this.composer && this.renderPass && this.bloomEnabled) {
        this.renderPass.scene = this.cookingScene3D.scene;
        this.renderPass.camera = this.cookingScene3D.camera;
        this.composer.render();
      } else {
        this.renderer.render(this.cookingScene3D.scene, this.cookingScene3D.camera);
      }
      return;
    }

    this.animateSusana({ now, dt, player, moving });

    const wb = this.walkBlend;
    const cycle = player.bobPhase * 1.12;
    const bob = Math.sin(cycle) * 0.048 * wb;

    if (gameState.thirdPerson) {
      this.susanaGroup.visible = true;
      this.fpPawsGroup.visible = false;

      let dist = 2.65;
      const backX = Math.sin(player.yaw);
      const backZ = Math.cos(player.yaw);
      while (dist > 0.6 && world.collidesAt(player.x + backX * dist, player.z + backZ * dist, 0.3)) {
        dist -= 0.25;
      }
      const targetCamX = player.x + backX * dist;
      const targetCamY = 2.05 - player.pitch * 0.8;
      const targetCamZ = player.z + backZ * dist;
      if (!this.camHasInit) {
        this.camSmoothPos.set(targetCamX, targetCamY, targetCamZ);
        this.camHasInit = true;
      } else {
        const follow = Math.min(1, dt * 14);
        this.camSmoothPos.x += (targetCamX - this.camSmoothPos.x) * follow;
        this.camSmoothPos.y += (targetCamY - this.camSmoothPos.y) * follow;
        this.camSmoothPos.z += (targetCamZ - this.camSmoothPos.z) * follow;
      }
      this.camera.position.copy(this.camSmoothPos);
      this.camera.lookAt(
        player.x - backX * 2.5,
        1.05 + player.pitch * 2.5,
        player.z - backZ * 2.5
      );
    } else {
      this.camHasInit = false;
      this.susanaGroup.visible = false;
      this.fpPawsGroup.visible = true;

      // Patitas alternadas en 1ª persona al caminar
      const leftStep = Math.sin(cycle) * wb;
      const rightStep = Math.sin(cycle + Math.PI) * wb;
      const idle = Math.sin(now * 0.003) * 0.008 * (1 - wb);

      this.fpPaws.leftPaw.position.set(
        -0.27,
        -0.35 + Math.max(0, leftStep) * 0.065 + idle,
        -0.58 - leftStep * 0.065
      );
      this.fpPaws.leftPaw.rotation.x = Math.max(0, leftStep) * 0.24;

      this.fpPaws.rightPaw.position.set(
        0.27,
        -0.35 + Math.max(0, rightStep) * 0.065 + idle,
        -0.58 - rightStep * 0.065
      );
      this.fpPaws.rightPaw.rotation.x = Math.max(0, rightStep) * 0.24;

      const fpEyeY = player.isCrouching ? 1.05 : 1.48;
      this.camera.position.set(player.x, fpEyeY + Math.abs(bob) * 0.9, player.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = player.yaw;
      this.camera.rotation.x = player.pitch;
    }

    this.playerLight.position.set(player.x, 2.1, player.z);
    if (this.skyDome) {
      this.skyDome.position.set(player.x, 0, player.z);
      if (this.skyDome.userData?.uniforms) {
        this.skyDome.userData.uniforms.uTime.value = now * 0.001;
      }
    }
    if (this.moonMesh) {
      this.moonMesh.position.set(player.x + 62, 34, player.z + 62);
      this.moonHalo?.position.copy(this.moonMesh.position);
    }
    if (this.moonDirLight && this.moonDirLight.castShadow) {
      this.moonDirLight.position.set(player.x + 14, 24, player.z + 12);
      this.moonDirLight.target.position.set(player.x, 0, player.z);
      this.moonDirLight.target.updateMatrixWorld();
    }

    // Pool dinámico de PointLights + Culling por distancia para 60 FPS en mapas grandes (hasta 47x47)
    this._lightPoolTimer += dt;
    if (this._lightPoolTimer >= 0.08) {
      this._lightPoolTimer = 0;
      this._updatePooledPointLights(player, now);
    }
    this._cullTimer += dt;
    if (this._cullTimer >= 0.12) {
      this._cullTimer = 0;
      this._updateDistanceCulling(player);
    }

    // Transición suave del color de niebla + clima 3D propio de cada bioma
    if (this.scene.fog && world?.getBiomeAt) {
      const curBiome = world.getBiomeAt(player.x, player.z);
      if (curBiome?.fog) {
        this.fogTargetColor.setHex(curBiome.fog);
        this.scene.fog.color.lerp(this.fogTargetColor, Math.min(1, dt * 2.2));
      }
      if (curBiome && this.weatherParticles && this.weatherParticles.visible) {
        this.weatherMode = curBiome.key;
        const weatherColors = {
          garden: 0xffa6d8,
          mist: 0x99ecff,
          forest: 0x7effb2,
          ice_ruins: 0xe6f8ff,
          eclipse: 0xff73a8,
          ember_crypt: 0xff9238,
          star_library: 0xffe694,
          crystal_cavern: 0xe8a6ff,
        };
        this.weatherMat.color.setHex(weatherColors[curBiome.key] || 0xffa6d8);
        this.weatherParticles.position.set(player.x, 0, player.z);

        const posAttr = this.weatherParticles.geometry.attributes.position;
        const vy =
          curBiome.key === 'ice_ruins'
            ? -1.45
            : curBiome.key === 'forest' ||
                curBiome.key === 'eclipse' ||
                curBiome.key === 'ember_crypt'
              ? 1.05
              : curBiome.key === 'star_library' || curBiome.key === 'crystal_cavern'
                ? 0.45
                : curBiome.key === 'mist'
                  ? -0.35
                  : -0.65;
        for (let i = 0; i < posAttr.count; i++) {
          let y = posAttr.getY(i) + vy * dt;
          let x = posAttr.getX(i) + Math.sin(now * 0.0012 + i) * 0.35 * dt;
          if (y < 0.2) y = 5.4;
          if (y > 5.5) y = 0.25;
          if (x > 9) x = -9;
          if (x < -9) x = 9;
          posAttr.setXYZ(i, x, y, posAttr.getZ(i));
        }
        posAttr.needsUpdate = true;
      }
    }

    const objCullSq = this._getCullDistSq();
    world.objects.forEach((obj, i) => {
      const mesh = this.objectMeshes.get(obj.id);
      if (!mesh) return;
      const ox = obj.wx - player.x;
      const oz = obj.wz - player.z;
      if (ox * ox + oz * oz > objCullSq) {
        if (mesh.visible) mesh.visible = false;
        return;
      }
      if (!mesh.visible) mesh.visible = true;
      if ((obj.type === 'chest' || obj.type === 'secret_chest') && !obj.opened) {
        mesh.rotation.y = Math.sin(now * 0.002 + i) * 0.25;
        if (mesh.userData?.sealDome && mesh.userData.sealed) {
          mesh.userData.sealDome.rotation.y += dt * 1.1;
          mesh.userData.sealDome.rotation.x += dt * 0.55;
        }
      } else if (obj.type === 'letter' && !obj.collected) {
        mesh.rotation.y += dt * 1.4;
        mesh.position.y = Math.sin(now * 0.003 + i) * 0.16;
      } else if (obj.type === 'spice' && !obj.collected) {
        if (mesh.userData?.holder) {
          mesh.userData.holder.rotation.y += dt * 2.1;
          mesh.userData.holder.position.y = 0.92 + Math.sin(now * 0.004 + i) * 0.16;
          mesh.userData.ring.rotation.z += dt * 2.5;
        }
      } else if (obj.type === 'ak47' && !obj.collected) {
        if (mesh.userData?.holder) {
          mesh.userData.holder.rotation.y += dt * 1.9;
          mesh.userData.holder.position.y = 1.05 + Math.sin(now * 0.0045 + i) * 0.16;
        }
      } else if (obj.type === 'equipment' && !obj.collected) {
        if (mesh.userData?.holder) {
          mesh.userData.holder.rotation.y += dt * 2.0;
          mesh.userData.holder.position.y = 1.02 + Math.sin(now * 0.0042 + i) * 0.15;
        }
      } else if (obj.type === 'merchant_cat') {
        const u = mesh.userData;
        mesh.position.x = obj.wx;
        mesh.position.z = obj.wz;
        mesh.rotation.y = obj.yaw || 0;
        if (u.root) {
          u.root.position.y = Math.abs(Math.sin(now * 0.0045 + i)) * 0.06;
        }
        if (u.giantPack) {
          u.giantPack.rotation.z = Math.sin(now * 0.0045 + i) * 0.05;
        }
        if (u.lantern) {
          u.lantern.position.y = 1.48 + Math.sin(now * 0.008) * 0.05;
        }
      } else if (obj.type === 'crazy_cat') {
        const u = mesh.userData;
        mesh.position.x = obj.wx;
        mesh.position.z = obj.wz;
        mesh.rotation.y = obj.yaw || 0;
        if (u.root) {
          u.root.position.y = Math.abs(Math.sin(now * 0.026 + i)) * 0.28;
          u.root.rotation.z = Math.sin(now * 0.026 + i) * 0.16;
        }
        if (u.propeller) {
          u.propeller.rotation.y = now * 0.032;
        }
      } else if (obj.type === 'backpack' && !obj.collected) {
        if (mesh.userData?.holder) {
          mesh.userData.holder.rotation.y += dt * 1.6;
          mesh.userData.holder.position.y = 1.05 + Math.sin(now * 0.004) * 0.16;
        }
      } else if (obj.type === 'crystal') {
        const u = mesh.userData;
        if (u.spinBoost > 0) u.spinBoost = Math.max(0, u.spinBoost - dt * 1.1);
        const speed = (u.activated ? 2.4 : 0.9) + u.spinBoost * 7.5;
        u.crystal.rotation.y += dt * speed;
        u.crystal.position.y = (u.activated ? 1.42 : 1.25) + Math.sin(now * 0.004 + i) * 0.12;
        u.orbitRing.rotation.z += dt * (u.activated ? 2.8 : 1.1);
        u.orbitRing.position.y = u.crystal.position.y;
      } else if (obj.type === 'brazier') {
        const u = mesh.userData;
        if (u.lit) {
          u.outerFlame.scale.y = 0.88 + Math.sin(now * 0.016 + i) * 0.2;
          u.innerFlame.scale.y = 0.85 + Math.cos(now * 0.02 + i) * 0.24;
          u.light.intensity = 1.95 + Math.sin(now * 0.014 + i) * 0.25;
        }
      } else if (obj.type === 'rune_switch') {
        const u = mesh.userData;
        if (u.pressed && u.pressProgress < 1) {
          u.pressProgress = Math.min(1, u.pressProgress + dt * 3.8);
          u.slab.position.y = 0.94 - u.pressProgress * 0.12;
        }
      } else if (obj.type === 'enemy' && !obj.defeated) {
        this.animateEnemyMesh(mesh, obj, now, dt, i);
      } else if (obj.type === 'monkey' && !obj.collected) {
        const u = mesh.userData;
        mesh.position.x = obj.wx;
        mesh.position.z = obj.wz;
        mesh.rotation.y = obj.yaw || 0;
        if (u.bodyRoot) {
          u.bodyRoot.position.y = Math.abs(Math.sin(now * (obj.fleeing ? 0.028 : 0.009) + i)) * (obj.fleeing ? 0.28 : 0.16);
        }
        if (u.tail) {
          u.tail.rotation.z = Math.sin(now * 0.008 + i) * 0.25;
        }
        if (u.rightArm) {
          if ((obj.throwAnim || 0) > 0) {
            const p = 1 - obj.throwAnim / 0.48;
            u.rightArm.rotation.x = -0.9 + p * 2.4;
          } else {
            u.rightArm.rotation.x = -0.35 + Math.sin(now * 0.005 + i) * 0.22;
          }
        }
        if (u.stinkRing) {
          u.stinkRing.rotation.z = now * 0.004;
        }
      } else if (obj.type === 'scammer_cat' && !obj.collected) {
        const u = mesh.userData;
        mesh.position.x = obj.wx;
        mesh.position.z = obj.wz;
        mesh.rotation.y = obj.yaw || 0;
        if (u.root) {
          u.root.position.y = obj.fleeing
            ? Math.abs(Math.sin(now * 0.025)) * 0.26
            : Math.sin(now * 0.004 + i) * 0.05;
          u.root.rotation.z = obj.fleeing ? Math.sin(now * 0.025) * 0.14 : 0;
        }
        if (u.coin) {
          u.coin.rotation.y = now * 0.006;
          u.coin.position.y = 1.08 + Math.sin(now * 0.007) * 0.08;
        }
      } else if (obj.type === 'addict_cat' && !obj.collected) {
        const u = mesh.userData;
        mesh.rotation.y = obj.yaw || 0;
        if (u.root) {
          // Temblor nervioso constante del Gato Mareado
          u.root.position.x = Math.sin(now * 0.032 + i) * 0.045;
          u.root.position.y = Math.abs(Math.sin(now * 0.012 + i)) * 0.09;
        }
        if (u.headGroup) {
          u.headGroup.rotation.z = Math.sin(now * 0.014) * 0.22;
        }
        if (u.dizzyGroup) {
          u.dizzyGroup.rotation.y = now * 0.007;
        }
      }
    });

    // Sincronizar proyectiles 3D activos sin asignar memoria cuando no hay proyectiles
    const projs = world.projectiles;
    if ((projs && projs.length > 0) || this.projectileMeshes.size > 0) {
      this._activeProjIds.clear();
      if (projs) {
        for (let i = 0; i < projs.length; i++) {
          const p = projs[i];
          this._activeProjIds.add(p.id);
          let pMesh = this.projectileMeshes.get(p.id);
          if (!pMesh) {
            pMesh = buildPoopBallMesh();
            this.worldGroup.add(pMesh);
            this.projectileMeshes.set(p.id, pMesh);
          }
          pMesh.position.set(p.x, p.y, p.z);
          pMesh.rotation.x = p.spin || 0;
          pMesh.rotation.z = (p.spin || 0) * 0.7;
        }
      }
      for (const [id, pMesh] of this.projectileMeshes.entries()) {
        if (!this._activeProjIds.has(id)) {
          this.worldGroup.remove(pMesh);
          this.projectileMeshes.delete(id);
        }
      }
    }

    this.cookingFires.forEach((f, i) => {
      if (f.parent?.visible === false) return;
      f.scale.y = 0.85 + Math.sin(now * 0.015 + i) * 0.22;
    });
    this.cookingSteams.forEach((s) => {
      if (s.parent?.visible === false) return;
      s.position.y = (now * 0.0005) % 0.45;
    });

    if (this.portalMesh) {
      const { outerRing, innerRing, vortex } = this.portalMesh.userData;
      outerRing.rotation.z = now * 0.0012;
      innerRing.rotation.z = -now * 0.0022;
      innerRing.rotation.y = Math.sin(now * 0.002) * 0.45;
      vortex.scale.setScalar(0.95 + Math.sin(now * 0.005) * 0.06);
    }

    if (this.sadCat) {
      this.sadCat.group.position.y = Math.sin(now * 0.0025) * 0.05;
      if (!gameState.rescued) {
        this.sadCat.tear.position.y = 1.72 - ((now * 0.00045) % 0.34);
      }
    }

    if (this.heart3DGroup) {
      this.heart3DGroup.children.forEach((h) => {
        h.position.y += dt * 0.85;
        h.rotation.y += dt * 2;
        if (h.position.y > 5.5) h.position.y = 1.0;
      });
    }

    if (this.fountainParticles && this.fountainParticles.parent?.visible !== false) {
      this.fountainParticles.rotation.y += dt * 0.5;
    }
    if (this.fireflies && this.fireflies.visible) this.fireflies.position.y = Math.sin(now * 0.0012) * 0.25;
    if (this.petals && this.petals.visible) this.petals.position.y = Math.cos(now * 0.001) * 0.32;
    for (let i = 0; i < this.godRays.length; i++) {
      const ray = this.godRays[i];
      if (!ray.visible) continue;
      ray.material.opacity = ray.userData.baseOpacity + Math.sin(now * 0.0014 + ray.userData.phase) * 0.025;
    }
    for (let i = 0; i < this.mistSprites.length; i++) {
      const sp = this.mistSprites[i];
      if (!sp.visible) continue;
      sp.position.x = sp.userData.originX + Math.sin(now * 0.00055 + sp.userData.phase) * 1.4;
    }
    if (this.hoverRing?.visible) {
      this.hoverRing.rotation.z += dt * 1.8;
      const pulse = 1 + Math.sin(now * 0.008) * 0.08;
      this.hoverRing.scale.setScalar(pulse);
    }

    // Actualizar estallidos mágicos y ondas 3D
    for (let i = this.activeBursts.length - 1; i >= 0; i--) {
      const b = this.activeBursts[i];
      b.age += dt;
      const ratio = b.age / b.maxAge;
      if (ratio >= 1) {
        this.fxGroup.remove(b.group);
        b.mat.dispose();
        this.activeBursts.splice(i, 1);
      } else {
        b.mat.opacity = 1 - ratio;
        for (const p of b.particles) {
          p.vy -= 4.8 * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.rotation.y += dt * 5;
        }
      }
    }

    for (let i = this.activeRings.length - 1; i >= 0; i--) {
      const r = this.activeRings[i];
      r.age += dt;
      const ratio = r.age / r.maxAge;
      if (ratio >= 1) {
        this.fxGroup.remove(r.ring);
        r.mat.dispose();
        this.activeRings.splice(i, 1);
      } else {
        const sc = 1 + ratio * 7.5;
        r.ring.scale.setScalar(sc);
        r.mat.opacity = (1 - ratio) * 0.85;
      }
    }

    if (this.composer && this.renderPass && this.bloomEnabled) {
      this.renderPass.scene = this.scene;
      this.renderPass.camera = this.camera;
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
