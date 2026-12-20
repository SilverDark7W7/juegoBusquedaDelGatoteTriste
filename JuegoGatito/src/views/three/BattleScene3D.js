import * as THREE from 'three';
import { ENEMY_VISUALS } from '../../data/enemiesData.js';
import { buildAk47Model, buildEnemyMesh, buildSusanaModel, syncSusanaEquipmentVisuals } from './ModelFactory.js';
import { createArenaFloorTexture, createGlowTexture } from './TextureFactory.js';
import {
  createStorybookSkyDome,
  getSoftParticleTexture,
  stylizeGroupToon,
} from './ToonMaterials.js';

const SUSANA_BASE = new THREE.Vector3(-2.15, 0, 2.05);
const ENEMY_BASE = new THREE.Vector3(2.15, 0, -2.05);

const CAM_IDLE_POS = new THREE.Vector3(-3.65, 2.55, 6.15);
const CAM_IDLE_LOOK = new THREE.Vector3(0.25, 1.32, -0.35);

export class BattleScene3D {
  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x120a24);
    this.scene.fog = new THREE.FogExp2(0x1b1033, 0.032);

    this.camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    this.camera.position.copy(CAM_IDLE_POS);
    this.camera.lookAt(CAM_IDLE_LOOK);

    this.camPos = CAM_IDLE_POS.clone();
    this.camLook = CAM_IDLE_LOOK.clone();
    this.camTargetPos = CAM_IDLE_POS.clone();
    this.camTargetLook = CAM_IDLE_LOOK.clone();
    this.shakeIntensity = 0;

    this.susana = null;
    this.susanaAk47 = null;
    this.susanaShieldMesh = null;
    this.susanaAtkAura = null;
    this.enemyMesh = null;
    this.enemyKey = 'celos';
    this.enemyChargeAura = null;
    this.enemyStunGroup = null;
    this.enemyBaseScale = 1;

    this.fxGroup = new THREE.Group();
    this.scene.add(this.fxGroup);

    this.activeProjectiles = [];
    this.activeBursts = [];
    this.activeRings = [];
    this.activeBeams = [];

    this.susanaAnim = null;
    this.enemyAnim = null;
    this.defeatAnim = null;
    this.ambientParticles = null;
    this.arenaRings = [];
    this.enemySpotlight = null;
    this.hemiLight = null;
    this.moonMesh = null;
    this.skyDome = null;
    this.enemyWarmAura = null;
    this.enemyShieldDome = null;

    this.buildArena();
    this.buildSusanaFighter();
    this.onResize();
  }

  syncSusanaEquipment(equipped) {
    syncSusanaEquipmentVisuals(this.susana, equipped);
  }

  onResize() {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    // En móvil vertical u horizontal bajo, abrir el FOV para que ambos luchadores 3D se vean completos
    if (aspect < 0.95) {
      this.camera.fov = 64;
    } else if (h <= 540 || w <= 820) {
      this.camera.fov = 54;
    } else {
      this.camera.fov = 48;
    }
    this.camera.updateProjectionMatrix();
  }

  buildArena() {
    this.hemiLight = new THREE.HemisphereLight(0xe5d4ff, 0x3b2259, 1.08);
    this.scene.add(this.hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.24);
    keyLight.position.set(6, 14, 9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 40;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffa6d8, 0.72);
    rimLight.position.set(-8, 6, -8);
    this.scene.add(rimLight);

    // Domo de cielo ilustrado para la arena de combate
    this.skyDome = createStorybookSkyDome({
      topColor: 0x160e38,
      midColor: 0x311c63,
      horizonColor: 0x70347d,
      auroraColor: 0xffa6d8,
      radius: 75,
    });
    this.scene.add(this.skyDome);

    const susanaLight = new THREE.PointLight(0xffd6ec, 1.4, 12);
    susanaLight.position.set(SUSANA_BASE.x, 2.8, SUSANA_BASE.z + 1.2);
    this.scene.add(susanaLight);

    this.enemySpotlight = new THREE.PointLight(0x88f5c4, 1.6, 14);
    this.enemySpotlight.position.set(ENEMY_BASE.x, 3.6, ENEMY_BASE.z + 0.8);
    this.scene.add(this.enemySpotlight);

    // Suelo de arena circular mágica con sello rúnico ilustrado 512x512
    const arenaTex = createArenaFloorTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      map: arenaTex,
      roughness: 0.72,
      metalness: 0.15,
    });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.6, 0.44, 48), floorMat);
    floor.position.y = -0.22;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Anillos rúnicos concéntricos de batalla + haces suaves de luz lunar
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(4.9, 5.2, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffd97d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.52,
      })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.025;
    this.scene.add(outerRing);
    this.arenaRings.push(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(3.45, 3.62, 40),
      new THREE.MeshBasicMaterial({
        color: 0xffa6d8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.42,
      })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.028;
    this.scene.add(innerRing);
    this.arenaRings.push(innerRing);

    // Haz suave de luz de luna iluminando el centro de la arena
    const moonBeam = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 13, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xf4dcff,
        transparent: true,
        opacity: 0.075,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    moonBeam.position.set(1.2, 5.8, -1.2);
    moonBeam.rotation.z = 0.24;
    moonBeam.userData.skipToon = true;
    this.scene.add(moonBeam);

    // Plataformas estilo Pokémon para Susana y el Rival
    const makePad = (pos, colorHex, glowRgba, radius) => {
      const padGroup = new THREE.Group();
      padGroup.position.set(pos.x, 0.02, pos.z);

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius * 1.08, 0.14, 28),
        new THREE.MeshStandardMaterial({
          color: 0x2a1c47,
          emissive: colorHex,
          emissiveIntensity: 0.25,
          roughness: 0.5,
          metalness: 0.3,
        })
      );
      disc.position.y = 0.05;
      padGroup.add(disc);

      const border = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.045, 8, 32),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.82 })
      );
      border.rotation.x = Math.PI / 2;
      border.position.y = 0.12;
      padGroup.add(border);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: createGlowTexture(glowRgba), transparent: true, opacity: 0.45 })
      );
      halo.scale.set(radius * 2.8, radius * 2.8, 1);
      halo.position.y = 0.08;
      padGroup.add(halo);

      this.scene.add(padGroup);
      return { padGroup, border };
    };

    makePad(SUSANA_BASE, 0xff8ec6, 'rgba(255,155,210,0.75)', 1.38);
    this.enemyPad = makePad(ENEMY_BASE, 0x86f5c4, 'rgba(130,240,190,0.75)', 1.65);

    // Pilares mágicos alrededor de la arena para dar profundidad 3D
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x2a1d45,
      roughness: 0.78,
      metalness: 0.18,
    });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xd9a8ff,
      emissive: 0x7a3ec4,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    });

    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.35;
      const dist = 8.4;
      const px = Math.cos(ang) * dist;
      const pz = Math.sin(ang) * dist;
      if (pz > 4.2 && px < 0) continue; // Dejar libre el ángulo de cámara

      const h = 2.6 + (i % 3) * 0.85;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, h, 7), pillarMat);
      pillar.position.set(px, h / 2, pz);
      this.scene.add(pillar);

      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), crystalMat);
      cap.position.set(px, h + 0.42, pz);
      this.scene.add(cap);
    }

    // Luna llena dramática y estrellas en el cielo de batalla
    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 22, 22),
      new THREE.MeshBasicMaterial({ color: 0xfff3d4 })
    );
    this.moonMesh.position.set(8.5, 9.2, -16);
    this.scene.add(this.moonMesh);

    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,220,255,0.8)'), transparent: true })
    );
    moonHalo.scale.set(16, 16, 1);
    moonHalo.position.copy(this.moonMesh.position);
    this.scene.add(moonHalo);

    // Partículas ambientales flotantes con sprite suave de estrellas
    const count = 95;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = 0.4 + Math.random() * 6.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.ambientParticles = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: 0xffd1eb,
        size: 0.34,
        map: getSoftParticleTexture('star'),
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.scene.add(this.ambientParticles);

    // Estilizar toda la arena con Cel-Shading (Opción A)
    stylizeGroupToon(this.scene, {
      outlineColor: 0x170b2b,
      outlineThickness: 0.035,
      addOutlines: false,
      castShadow: true,
      receiveShadow: true,
    });
  }

  buildSusanaFighter() {
    this.susana = buildSusanaModel();
    this.susana.group.visible = true;
    this.susana.group.scale.setScalar(1.38);
    this.susana.group.position.set(SUSANA_BASE.x, 0.12, SUSANA_BASE.z);
    // Susana mira en su eje -Z local hacia ENEMY_BASE
    this.susanaBaseYaw = Math.atan2(SUSANA_BASE.x - ENEMY_BASE.x, SUSANA_BASE.z - ENEMY_BASE.z);
    this.susana.group.rotation.y = this.susanaBaseYaw;
    this.scene.add(this.susana.group);

    // Escudo mágico translúcido (visible cuando susanaDefBuffTurns > 0)
    this.susanaShieldMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 20, 16),
      new THREE.MeshBasicMaterial({
        color: 0x7effc8,
        transparent: true,
        opacity: 0.24,
        wireframe: false,
        side: THREE.DoubleSide,
      })
    );
    this.susanaShieldMesh.position.set(0, 0.65, 0);
    this.susanaShieldMesh.visible = false;
    this.susana.group.add(this.susanaShieldMesh);

    // Aura dorada de ataque (visible cuando susanaAtkBuffTurns > 0)
    this.susanaAtkAura = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.035, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd766, transparent: true, opacity: 0.8 })
    );
    this.susanaAtkAura.rotation.x = Math.PI / 2;
    this.susanaAtkAura.position.y = 0.08;
    this.susanaAtkAura.visible = false;
    this.susana.group.add(this.susanaAtkAura);

    // AK-47 oculta de Susana (aparece durante la animación épica de disparo)
    this.susanaAk47 = buildAk47Model();
    this.susanaAk47.scale.setScalar(0.95);
    this.susanaAk47.position.set(0.24, 0.08, -0.34);
    this.susanaAk47.visible = false;
    this.susana.bodyGroup.add(this.susanaAk47);
  }

  startBattle(enemy, theme = null) {
    this.clearFx();
    this.susanaAnim = null;
    this.enemyAnim = null;
    this.defeatAnim = null;
    this.shakeIntensity = 0;

    // Reset posición de Susana
    this.susana.group.position.set(SUSANA_BASE.x, 0.12, SUSANA_BASE.z);
    this.susana.group.rotation.set(0, this.susanaBaseYaw, 0);
    this.susana.group.scale.setScalar(1.38);
    this.susanaShieldMesh.visible = false;
    this.susanaAtkAura.visible = false;
    if (this.susanaAk47) {
      this.susanaAk47.visible = false;
      if (this.susanaAk47.userData?.muzzleFlash) {
        this.susanaAk47.userData.muzzleFlash.visible = false;
      }
    }

    // Reset cámara
    this.camPos.copy(CAM_IDLE_POS);
    this.camLook.copy(CAM_IDLE_LOOK);
    this.camTargetPos.copy(CAM_IDLE_POS);
    this.camTargetLook.copy(CAM_IDLE_LOOK);

    // Aplicar tema del bioma actual
    if (theme) {
      this.scene.background = new THREE.Color(theme.bg ?? 0x120a24);
      this.scene.fog = new THREE.FogExp2(theme.fog ?? 0x1b1033, 0.032);
      if (this.hemiLight) {
        this.hemiLight.color.setHex(theme.hemiSky ?? 0xd2b8ff);
        this.hemiLight.groundColor.setHex(theme.hemiGround ?? 0x26163b);
      }
      if (this.moonMesh) {
        this.moonMesh.material.color.setHex(theme.moonColor ?? 0xfff3d4);
      }
    }

    // Reemplazar modelo 3D del enemigo actual
    if (this.enemyMesh) {
      this.scene.remove(this.enemyMesh);
      this.enemyMesh = null;
    }

    this.enemyKey = enemy.key || 'celos';
    const colors = ENEMY_VISUALS[this.enemyKey] || ENEMY_VISUALS.celos;
    this.enemyMesh = buildEnemyMesh(0, 0, this.enemyKey, Boolean(enemy.isBoss));
    this.enemyBaseScale = enemy.isFinalBoss ? 1.38 : enemy.isGuardian ? 1.24 : 1.12;
    this.enemyMesh.scale.setScalar(this.enemyBaseScale);
    this.enemyMesh.position.set(ENEMY_BASE.x, 0.12, ENEMY_BASE.z);
    // El enemigo mira en su eje +Z local hacia SUSANA_BASE
    this.enemyBaseYaw = Math.atan2(SUSANA_BASE.x - ENEMY_BASE.x, SUSANA_BASE.z - ENEMY_BASE.z);
    this.enemyMesh.rotation.y = this.enemyBaseYaw;
    this.scene.add(this.enemyMesh);

    // Ocultar cono de visión del mapa dentro de la arena de combate
    if (this.enemyMesh.userData?.visionCone) this.enemyMesh.userData.visionCone.visible = false;
    if (this.enemyMesh.userData?.alertSprite) this.enemyMesh.userData.alertSprite.visible = false;

    // Aura cálida (Calidez / Vulnerable para combos emocionales)
    this.enemyWarmAura = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.055, 8, 26),
      new THREE.MeshBasicMaterial({ color: 0xffa94d, transparent: true, opacity: 0.85 })
    );
    this.enemyWarmAura.rotation.x = Math.PI / 2;
    this.enemyWarmAura.position.y = 0.32;
    this.enemyWarmAura.visible = false;
    this.enemyMesh.add(this.enemyWarmAura);

    // Escudo de Fase 2 del Jefe
    this.enemyShieldDome = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.45, 1),
      new THREE.MeshBasicMaterial({
        color: 0xe879f9,
        wireframe: true,
        transparent: true,
        opacity: 0.52,
      })
    );
    this.enemyShieldDome.position.y = 1.45;
    this.enemyShieldDome.visible = false;
    this.enemyMesh.add(this.enemyShieldDome);

    // Aura de carga del enemigo (visible cuando enemyCharging)
    this.enemyChargeAura = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.07, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xff6b35, transparent: true, opacity: 0.85 })
    );
    this.enemyChargeAura.rotation.x = Math.PI / 2;
    this.enemyChargeAura.position.y = 0.85;
    this.enemyChargeAura.visible = false;
    this.enemyMesh.add(this.enemyChargeAura);

    // Estrellas de aturdimiento
    this.enemyStunGroup = new THREE.Group();
    this.enemyStunGroup.position.y = 2.65;
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffe66d });
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), starMat);
      star.position.set(Math.cos(ang) * 0.55, 0, Math.sin(ang) * 0.55);
      this.enemyStunGroup.add(star);
    }
    this.enemyStunGroup.visible = false;
    this.enemyMesh.add(this.enemyStunGroup);

    // Colorear luz y plataforma del rival
    if (this.enemySpotlight) this.enemySpotlight.color.setHex(colors.eye);
    if (this.enemyPad?.border) this.enemyPad.border.material.color.setHex(colors.eye);
  }

  syncStatuses(combatModel) {
    if (!combatModel) return;
    if (this.susanaShieldMesh) {
      this.susanaShieldMesh.visible = combatModel.susanaDefBuffTurns > 0;
    }
    if (this.susanaAtkAura) {
      this.susanaAtkAura.visible = combatModel.susanaAtkBuffTurns > 0;
    }
    if (this.enemyChargeAura) {
      this.enemyChargeAura.visible = Boolean(combatModel.enemyCharging);
    }
    if (this.enemyStunGroup) {
      this.enemyStunGroup.visible = Boolean(combatModel.enemyStunned);
    }
    if (this.enemyWarmAura) {
      const hasMark = (combatModel.enemyWarmTurns || 0) > 0 || (combatModel.enemyVulnerableTurns || 0) > 0;
      this.enemyWarmAura.visible = hasMark;
      if (hasMark) {
        this.enemyWarmAura.material.color.setHex(
          (combatModel.enemyVulnerableTurns || 0) > 0 ? 0xf472b6 : 0xffa94d
        );
      }
    }
    if (this.enemyShieldDome) {
      this.enemyShieldDome.visible = (combatModel.bossShieldCharges || 0) > 0;
    }
  }

  clearFx() {
    while (this.fxGroup.children.length > 0) {
      this.fxGroup.remove(this.fxGroup.children[0]);
    }
    this.activeProjectiles = [];
    this.activeBursts = [];
    this.activeRings = [];
    this.activeBeams = [];
  }

  /**
   * Proyecta la posición de Susana o del Enemigo a coordenadas de pantalla (% left/top)
   * para posicionar los números de daño flotantes exactamente sobre los modelos 3D.
   */
  getScreenAnchor(target = 'enemy') {
    const worldPos =
      target === 'susana'
        ? new THREE.Vector3(SUSANA_BASE.x, 1.65, SUSANA_BASE.z)
        : new THREE.Vector3(ENEMY_BASE.x, 2.35, ENEMY_BASE.z);

    worldPos.project(this.camera);
    const xPct = Math.max(12, Math.min(88, (worldPos.x * 0.5 + 0.5) * 100));
    const yPct = Math.max(14, Math.min(72, (-worldPos.y * 0.5 + 0.5) * 100));
    return { xPct, yPct };
  }

  // ==========================================================
  // ANIMACIONES 3D DE ATAQUES (ESTILO POKÉMON)
  // ==========================================================
  playPlayerAction({ action, missed = false, isCrit = false, superEff = false }) {
    if (action === 'purr' || action === 'food') {
      const color = action === 'food' ? 0xffd166 : 0x7effb8;
      this.susanaAnim = { type: 'heal', age: 0, duration: 0.65 };
      this.spawnRing(SUSANA_BASE.x, 0.25, SUSANA_BASE.z, color, 2.4, 0.7);
      this.spawnRing(SUSANA_BASE.x, 0.75, SUSANA_BASE.z, 0xff9ad0, 2.0, 0.75);
      this.spawnBurst(SUSANA_BASE.x, 0.9, SUSANA_BASE.z, color, 20, true);
      this.focusCamera(
        new THREE.Vector3(-4.2, 2.35, 5.4),
        new THREE.Vector3(SUSANA_BASE.x + 0.4, 1.0, SUSANA_BASE.z - 0.5),
        0.75
      );
      return;
    }

    if (action === 'hug' || action === 'struggle') {
      this.susanaAnim = {
        type: 'lunge',
        age: 0,
        duration: 0.62,
        missed,
        hitTriggered: false,
        color: action === 'struggle' ? 0xe2e8f0 : 0xffdf78,
        isCrit,
      };
      this.focusCamera(
        new THREE.Vector3(-1.4, 2.25, 4.9),
        new THREE.Vector3(ENEMY_BASE.x - 0.4, 1.35, ENEMY_BASE.z + 0.4),
        0.7
      );
      return;
    }

    if (action === 'words') {
      this.susanaAnim = { type: 'cast', age: 0, duration: 0.55 };
      const start = new THREE.Vector3(SUSANA_BASE.x, 1.15, SUSANA_BASE.z);
      const end = new THREE.Vector3(
        ENEMY_BASE.x + (missed ? 1.35 : 0),
        1.55,
        ENEMY_BASE.z
      );
      for (let i = 0; i < 5; i++) {
        this.spawnProjectile({
          start,
          end,
          delay: i * 0.055,
          duration: 0.38,
          color: i % 2 === 0 ? 0xff77c2 : 0xffe599,
          arcHeight: 0.7 + (i % 3) * 0.35,
          size: 0.16,
          onArrive:
            i === 2
              ? () => {
                  if (missed) {
                    this.triggerEnemyDodge();
                  } else {
                    this.triggerEnemyHit(0xff77c2, isCrit || superEff ? 0.24 : 0.14);
                    this.spawnRing(ENEMY_BASE.x, 0.2, ENEMY_BASE.z, 0xff8ed4, 3.2, 0.65);
                    this.spawnBurst(ENEMY_BASE.x, 1.5, ENEMY_BASE.z, 0xff99d6, 26);
                  }
                }
              : null,
        });
      }
      this.focusCamera(
        new THREE.Vector3(-2.4, 2.45, 5.4),
        new THREE.Vector3(ENEMY_BASE.x, 1.5, ENEMY_BASE.z),
        0.8
      );
      return;
    }

    if (action === 'ak47') {
      this.susanaAnim = { type: 'ak47', age: 0, duration: 1.05 };
      if (this.susanaAk47) {
        this.susanaAk47.visible = true;
      }
      const start = new THREE.Vector3(SUSANA_BASE.x + 0.45, 0.92, SUSANA_BASE.z - 0.55);
      const end = new THREE.Vector3(ENEMY_BASE.x, 1.45, ENEMY_BASE.z);

      // Ráfaga de 8 proyectiles trazadores dorados + chispas + sacudida de cámara
      for (let i = 0; i < 8; i++) {
        const jitter = new THREE.Vector3(
          (Math.random() - 0.5) * 0.45,
          (Math.random() - 0.5) * 0.4,
          (Math.random() - 0.5) * 0.35
        );
        this.spawnProjectile({
          start: start.clone(),
          end: end.clone().add(jitter),
          delay: 0.08 + i * 0.075,
          duration: 0.16,
          color: i % 2 === 0 ? 0xffd166 : 0xff7b24,
          arcHeight: 0.08,
          size: 0.12,
          onArrive: () => {
            this.triggerEnemyHit(0xffae42, 0.22);
            this.spawnBurst(ENEMY_BASE.x + jitter.x, 1.4 + jitter.y, ENEMY_BASE.z, 0xffd166, 8);
            if (i === 7) {
              this.spawnRing(ENEMY_BASE.x, 0.25, ENEMY_BASE.z, 0xff8c24, 4.4, 0.72);
              this.spawnBurst(ENEMY_BASE.x, 1.5, ENEMY_BASE.z, 0xff6b24, 30);
            }
          },
        });
      }

      this.focusCamera(
        new THREE.Vector3(-4.1, 1.95, 4.65),
        new THREE.Vector3(ENEMY_BASE.x - 0.3, 1.35, ENEMY_BASE.z + 0.4),
        1.15
      );
      return;
    }

    if (action === 'ultimate') {
      this.susanaAnim = { type: 'cast', age: 0, duration: 0.85 };
      this.spawnRing(SUSANA_BASE.x, 0.25, SUSANA_BASE.z, 0xffe478, 3.8, 0.85);
      this.spawnRing(SUSANA_BASE.x, 0.9, SUSANA_BASE.z, 0xff8ed4, 3.2, 0.8);
      this.spawnBurst(SUSANA_BASE.x, 1.0, SUSANA_BASE.z, 0xffe680, 26, true);
      const start = new THREE.Vector3(SUSANA_BASE.x, 1.4, SUSANA_BASE.z);
      const end = new THREE.Vector3(ENEMY_BASE.x, 1.75, ENEMY_BASE.z);
      for (let i = 0; i < 6; i++) {
        this.spawnProjectile({
          start,
          end,
          delay: i * 0.055,
          duration: 0.34,
          color: i % 2 === 0 ? 0xffe885 : 0xff85cc,
          arcHeight: 0.9 + (i % 3) * 0.45,
          size: 0.24,
          onArrive:
            i === 4
              ? () => {
                  this.spawnBeam(ENEMY_BASE.x, ENEMY_BASE.z, 0xfff099, 0.85);
                  this.spawnRing(ENEMY_BASE.x, 0.25, ENEMY_BASE.z, 0xff85cc, 5.4, 0.9);
                  this.spawnRing(ENEMY_BASE.x, 1.4, ENEMY_BASE.z, 0xfff099, 4.2, 0.85);
                  this.spawnBurst(ENEMY_BASE.x, 1.8, ENEMY_BASE.z, 0xffe885, 44);
                  this.triggerEnemyHit(0xfff099, 0.42);
                }
              : null,
        });
      }
      this.focusCamera(
        new THREE.Vector3(-1.8, 3.2, 5.2),
        new THREE.Vector3(ENEMY_BASE.x, 1.8, ENEMY_BASE.z),
        1.1
      );
      return;
    }

    if (action === 'trust') {
      this.susanaAnim = { type: 'cast', age: 0, duration: 0.65 };
      this.spawnRing(SUSANA_BASE.x, 0.25, SUSANA_BASE.z, 0xffe478, 3.0, 0.65);
      const start = new THREE.Vector3(SUSANA_BASE.x, 1.25, SUSANA_BASE.z);
      const end = new THREE.Vector3(
        ENEMY_BASE.x + (missed ? 1.5 : 0),
        1.7,
        ENEMY_BASE.z
      );
      this.spawnProjectile({
        start,
        end,
        delay: 0.06,
        duration: 0.34,
        color: 0xfff099,
        arcHeight: 1.15,
        size: 0.26,
        onArrive: () => {
          if (missed) {
            this.triggerEnemyDodge();
            this.spawnBeam(end.x, end.z, 0xffe885, 0.55);
          } else {
            this.spawnBeam(ENEMY_BASE.x, ENEMY_BASE.z, 0xffe885, 0.68);
            this.spawnRing(ENEMY_BASE.x, 0.22, ENEMY_BASE.z, 0xfff099, 4.4, 0.78);
            this.spawnRing(ENEMY_BASE.x, 1.2, ENEMY_BASE.z, 0xc77dff, 3.4, 0.72);
            this.spawnBurst(ENEMY_BASE.x, 1.7, ENEMY_BASE.z, 0xffe885, 34);
            this.triggerEnemyHit(0xfff099, 0.32);
          }
        },
      });
      this.focusCamera(
        new THREE.Vector3(-2.1, 3.0, 5.5),
        new THREE.Vector3(ENEMY_BASE.x, 1.75, ENEMY_BASE.z),
        0.95
      );
    }
  }

  playEnemyAction({ actionType = 'normal', missed = false }) {
    const colors = ENEMY_VISUALS[this.enemyKey] || ENEMY_VISUALS.celos;
    const fxColor = colors.eye || 0xff77a8;

    if (actionType === 'stunned') {
      this.enemyAnim = { type: 'wobble', age: 0, duration: 0.5 };
      return;
    }

    if (actionType === 'charge_start') {
      this.enemyAnim = { type: 'charge', age: 0, duration: 0.65 };
      this.spawnRing(ENEMY_BASE.x, 0.3, ENEMY_BASE.z, 0xff6b35, 3.4, 0.7);
      this.spawnBurst(ENEMY_BASE.x, 1.4, ENEMY_BASE.z, 0xff9248, 22, true);
      this.focusCamera(
        new THREE.Vector3(-1.4, 2.35, 4.4),
        new THREE.Vector3(ENEMY_BASE.x, 1.65, ENEMY_BASE.z),
        0.75
      );
      return;
    }

    if (actionType === 'charged') {
      this.enemyAnim = { type: 'cast', age: 0, duration: 0.65 };
      const start = new THREE.Vector3(ENEMY_BASE.x, 1.7, ENEMY_BASE.z);
      const end = new THREE.Vector3(
        SUSANA_BASE.x + (missed ? -1.25 : 0),
        0.9,
        SUSANA_BASE.z
      );
      this.spawnProjectile({
        start,
        end,
        delay: 0.08,
        duration: 0.35,
        color: 0xff5526,
        arcHeight: 0.85,
        size: 0.32,
        onArrive: () => {
          if (missed) {
            this.triggerSusanaDodge();
          } else {
            this.spawnBeam(SUSANA_BASE.x, SUSANA_BASE.z, 0xff5526, 0.55);
            this.spawnRing(SUSANA_BASE.x, 0.2, SUSANA_BASE.z, 0xff5526, 3.5, 0.7);
            this.spawnBurst(SUSANA_BASE.x, 1.0, SUSANA_BASE.z, 0xff7744, 30);
            this.triggerSusanaHit(0.32);
          }
        },
      });
      this.focusCamera(
        new THREE.Vector3(-4.0, 2.55, 6.4),
        new THREE.Vector3(SUSANA_BASE.x + 0.6, 1.0, SUSANA_BASE.z - 0.6),
        0.8
      );
      return;
    }

    // Ataque normal, silencio o drenado: el enemigo embiste y dispara orbes oscuros
    this.enemyAnim = { type: 'lunge', age: 0, duration: 0.52 };
    const boltColor =
      actionType === 'silence' ? 0x8ce6ff : actionType === 'drain' ? 0xc084fc : fxColor;
    const start = new THREE.Vector3(ENEMY_BASE.x, 1.5, ENEMY_BASE.z);
    const end = new THREE.Vector3(
      SUSANA_BASE.x + (missed ? -1.15 : 0),
      0.85,
      SUSANA_BASE.z
    );
    for (let i = 0; i < 3; i++) {
      this.spawnProjectile({
        start,
        end,
        delay: 0.08 + i * 0.06,
        duration: 0.32,
        color: boltColor,
        arcHeight: 0.45 + i * 0.2,
        size: 0.16,
        onArrive:
          i === 1
            ? () => {
                if (missed) {
                  this.triggerSusanaDodge();
                } else {
                  this.spawnRing(SUSANA_BASE.x, 0.22, SUSANA_BASE.z, boltColor, 2.6, 0.6);
                  this.spawnBurst(SUSANA_BASE.x, 0.9, SUSANA_BASE.z, boltColor, 20);
                  this.triggerSusanaHit(0.18);
                }
              }
            : null,
      });
    }
    this.focusCamera(
      new THREE.Vector3(-4.1, 2.45, 6.45),
      new THREE.Vector3(SUSANA_BASE.x + 0.5, 1.05, SUSANA_BASE.z - 0.5),
      0.75
    );
  }

  playVictory() {
    this.defeatAnim = { age: 0, duration: 0.85 };
    this.susanaAnim = { type: 'victory', age: 0, duration: 0.9 };
    this.spawnRing(ENEMY_BASE.x, 0.25, ENEMY_BASE.z, 0xffe47a, 4.8, 0.9);
    this.spawnBurst(ENEMY_BASE.x, 1.5, ENEMY_BASE.z, 0xffe47a, 38, true);
    this.spawnBurst(ENEMY_BASE.x, 1.5, ENEMY_BASE.z, 0xff9ad0, 26, true);
    this.shakeIntensity = 0.22;
  }

  triggerEnemyHit(colorHex = 0xffe285, shake = 0.18) {
    this.enemyAnim = { type: 'hit', age: 0, duration: 0.42 };
    this.shakeIntensity = Math.max(this.shakeIntensity, shake);
    this.spawnBurst(ENEMY_BASE.x, 1.45, ENEMY_BASE.z, colorHex, 20);
  }

  triggerEnemyDodge() {
    this.enemyAnim = { type: 'dodge', age: 0, duration: 0.45 };
  }

  triggerSusanaHit(shake = 0.18) {
    this.susanaAnim = { type: 'hit', age: 0, duration: 0.42 };
    this.shakeIntensity = Math.max(this.shakeIntensity, shake);
  }

  triggerSusanaDodge() {
    this.susanaAnim = { type: 'dodge', age: 0, duration: 0.42 };
  }

  focusCamera(pos, look, holdSeconds = 0.65) {
    this.camTargetPos.copy(pos);
    this.camTargetLook.copy(look);
    this.camResetTimer = holdSeconds;
  }

  spawnProjectile({ start, end, delay = 0, duration = 0.38, color = 0xff9ad0, arcHeight = 0.7, size = 0.16, onArrive = null }) {
    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(size, 1),
      new THREE.MeshBasicMaterial({ color })
    );
    group.add(core);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(255,235,250,0.92)'),
        color,
        transparent: true,
      })
    );
    halo.scale.set(size * 5.2, size * 5.2, 1);
    group.add(halo);

    group.position.copy(start);
    group.visible = delay <= 0;
    this.fxGroup.add(group);

    this.activeProjectiles.push({
      group,
      start: start.clone(),
      end: end.clone(),
      delay,
      age: 0,
      duration,
      arcHeight,
      onArrive,
    });
  }

  spawnBeam(x, z, colorHex = 0xffe885, duration = 0.65) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 9.5, 16, 1, true), mat);
    beam.position.set(x, 4.75, z);
    this.fxGroup.add(beam);
    this.activeBeams.push({ beam, mat, age: 0, duration });
  }

  spawnRing(x, y, z, colorHex = 0xffe494, maxScale = 3.2, duration = 0.65) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.52, 28), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y, z);
    this.fxGroup.add(ring);
    this.activeRings.push({ ring, mat, age: 0, duration, maxScale });
  }

  spawnBurst(x, y, z, colorHex = 0xffd27a, count = 20, rise = false) {
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 });
    const particles = [];
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.075 + Math.random() * 0.07, 0), mat);
      mesh.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 3.2;
      particles.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: rise ? 2.2 + Math.random() * 3.0 : 0.9 + Math.random() * 2.8,
        vz: Math.sin(ang) * spd,
      });
      group.add(mesh);
    }
    this.fxGroup.add(group);
    this.activeBursts.push({ group, mat, particles, age: 0, duration: 0.78, gravity: rise ? 1.2 : 5.2 });
  }

  update(now, dt) {
    const t = now * 0.001;

    // Retorno suave de cámara a encuadre clásico Pokémon con ligero movimiento vivo
    if (this.camResetTimer > 0) {
      this.camResetTimer = Math.max(0, this.camResetTimer - dt);
      if (this.camResetTimer === 0) {
        this.camTargetPos.copy(CAM_IDLE_POS);
        this.camTargetLook.copy(CAM_IDLE_LOOK);
      }
    }

    const swayX = Math.sin(t * 0.65) * 0.28;
    const swayY = Math.cos(t * 0.85) * 0.12;
    const desiredPos = new THREE.Vector3(
      this.camTargetPos.x + swayX,
      this.camTargetPos.y + swayY,
      this.camTargetPos.z
    );

    const camLerp = Math.min(1, dt * 5.2);
    this.camPos.lerp(desiredPos, camLerp);
    this.camLook.lerp(this.camTargetLook, camLerp);

    if (this.shakeIntensity > 0.002) {
      this.camera.position.set(
        this.camPos.x + (Math.random() - 0.5) * this.shakeIntensity,
        this.camPos.y + (Math.random() - 0.5) * this.shakeIntensity,
        this.camPos.z
      );
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.15);
    } else {
      this.camera.position.copy(this.camPos);
    }
    this.camera.lookAt(this.camLook);

    // Animar Susana 3D (respiración, cola, moño, o acción de ataque/daño)
    this.updateSusana(now, dt);

    // Animar Enemigo 3D (idle flotante o daño/ataque/derrota)
    this.updateEnemy(now, dt);

    // Partículas y anillos de arena
    if (this.ambientParticles) {
      this.ambientParticles.rotation.y = t * 0.06;
    }
    this.arenaRings.forEach((r) => {
      r.rotation.z = t * 0.14;
    });

    // Actualizar proyectiles 3D
    for (let i = this.activeProjectiles.length - 1; i >= 0; i--) {
      const p = this.activeProjectiles[i];
      if (p.delay > 0) {
        p.delay -= dt;
        if (p.delay <= 0) p.group.visible = true;
        continue;
      }
      p.age += dt;
      const u = Math.min(1, p.age / p.duration);
      p.group.position.lerpVectors(p.start, p.end, u);
      p.group.position.y += Math.sin(u * Math.PI) * p.arcHeight;
      p.group.rotation.y += dt * 10;
      p.group.rotation.x += dt * 7;

      if (u >= 1) {
        p.onArrive?.();
        this.fxGroup.remove(p.group);
        this.activeProjectiles.splice(i, 1);
      }
    }

    // Actualizar haces de luz 3D
    for (let i = this.activeBeams.length - 1; i >= 0; i--) {
      const b = this.activeBeams[i];
      b.age += dt;
      const u = b.age / b.duration;
      if (u >= 1) {
        this.fxGroup.remove(b.beam);
        b.mat.dispose();
        this.activeBeams.splice(i, 1);
      } else {
        b.beam.rotation.y += dt * 4;
        const sc = 1 + u * 0.65;
        b.beam.scale.set(sc, 1, sc);
        b.mat.opacity = (1 - u) * 0.85;
      }
    }

    // Actualizar anillos expansivos
    for (let i = this.activeRings.length - 1; i >= 0; i--) {
      const r = this.activeRings[i];
      r.age += dt;
      const u = r.age / r.duration;
      if (u >= 1) {
        this.fxGroup.remove(r.ring);
        r.mat.dispose();
        this.activeRings.splice(i, 1);
      } else {
        r.ring.scale.setScalar(1 + u * r.maxScale);
        r.mat.opacity = (1 - u) * 0.9;
      }
    }

    // Actualizar estallidos de partículas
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
          p.vy -= b.gravity * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.rotation.y += dt * 6;
        }
      }
    }
  }

  updateSusana(now, dt) {
    const s = this.susana;
    if (!s) return;

    const breath = Math.sin(now * 0.0042);
    let posX = SUSANA_BASE.x;
    let posY = 0.12;
    let posZ = SUSANA_BASE.z;
    let rotX = 0;
    let rotZ = 0;
    let runBlend = 0;

    if (this.susanaAnim) {
      const a = this.susanaAnim;
      a.age += dt;
      const u = Math.min(1, a.age / a.duration);

      if (a.type === 'lunge') {
        // Embiste hacia el enemigo y vuelve con salto ágil
        const lunge = u < 0.48 ? u / 0.48 : 1 - (u - 0.48) / 0.52;
        const ease = Math.sin(lunge * Math.PI * 0.5);
        posX = THREE.MathUtils.lerp(SUSANA_BASE.x, ENEMY_BASE.x - 0.85, ease);
        posZ = THREE.MathUtils.lerp(SUSANA_BASE.z, ENEMY_BASE.z + 0.85, ease);
        posY = 0.12 + Math.sin(u * Math.PI) * 0.85;
        runBlend = 1;

        if (!a.hitTriggered && u >= 0.44) {
          a.hitTriggered = true;
          if (a.missed) {
            this.triggerEnemyDodge();
          } else {
            this.spawnRing(ENEMY_BASE.x, 0.25, ENEMY_BASE.z, a.color, 3.0, 0.6);
            this.triggerEnemyHit(a.color, a.isCrit ? 0.28 : 0.16);
          }
        }
      } else if (a.type === 'ak47') {
        // Susana se yergue un poco, apunta con la AK-47 y vibra con el retroceso de la ráfaga
        const firing = u > 0.06 && u < 0.84;
        const recoil = firing ? Math.abs(Math.sin(u * Math.PI * 16)) : 0;
        posX = SUSANA_BASE.x - recoil * 0.16;
        posZ = SUSANA_BASE.z + recoil * 0.16;
        posY = 0.16 + recoil * 0.08;
        rotX = 0.22 + recoil * 0.1;

        if (this.susanaAk47) {
          this.susanaAk47.visible = true;
          this.susanaAk47.position.set(0.24, 0.12 + recoil * 0.03, -0.34 + recoil * 0.12);
          this.susanaAk47.rotation.x = recoil * 0.14;
          const flash = this.susanaAk47.userData?.muzzleFlash;
          if (flash) {
            flash.visible = firing && Math.sin(u * Math.PI * 32) > -0.15;
            flash.rotation.z = u * 45;
            flash.scale.setScalar(0.85 + Math.random() * 0.55);
          }
        }
        if (firing) {
          this.shakeIntensity = Math.max(this.shakeIntensity, 0.11);
        }
      } else if (a.type === 'cast') {
        posY = 0.12 + Math.sin(u * Math.PI) * 0.35;
        rotX = -Math.sin(u * Math.PI) * 0.22;
      } else if (a.type === 'heal' || a.type === 'victory') {
        posY = 0.12 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.48;
      } else if (a.type === 'hit') {
        const knock = Math.sin(u * Math.PI);
        posX = SUSANA_BASE.x - knock * 0.45 + Math.sin(u * 35) * 0.08;
        posZ = SUSANA_BASE.z + knock * 0.45;
        rotZ = knock * 0.25;
      } else if (a.type === 'dodge') {
        const hop = Math.sin(u * Math.PI);
        posX = SUSANA_BASE.x - hop * 0.72;
        posY = 0.12 + hop * 0.42;
      }

      if (u >= 1) {
        if (this.susanaAk47) {
          this.susanaAk47.visible = false;
          if (this.susanaAk47.userData?.muzzleFlash) {
            this.susanaAk47.userData.muzzleFlash.visible = false;
          }
        }
        this.susanaAnim = null;
      }
    }

    s.group.position.set(posX, posY, posZ);
    s.group.rotation.set(rotX, this.susanaBaseYaw, rotZ);

    // Articulación viva de Susana (cuerpo, patitas, orejas, moño y cola)
    const cycle = now * 0.018;
    const holdingAk = this.susanaAnim?.type === 'ak47';
    s.bodyGroup.position.y = (holdingAk ? 0.66 : 0.58) + breath * 0.018;
    s.headGroup.rotation.y = holdingAk ? 0.08 : Math.sin(now * 0.002) * 0.09;
    s.headGroup.rotation.x = holdingAk ? -0.14 : breath * 0.03;
    s.ears[0].rotation.z = 0.24 + Math.sin(now * 0.005) * 0.05;
    s.ears[1].rotation.z = -0.24 - Math.sin(now * 0.005) * 0.05;
    s.ribbons[0].rotation.x = 0.4 + Math.sin(now * 0.006) * 0.12 + runBlend * 0.35;
    s.ribbons[1].rotation.x = 0.4 + Math.cos(now * 0.006) * 0.12 + runBlend * 0.35;

    const legSwing = runBlend * 0.65;
    s.legs.fl.hip.rotation.x = holdingAk ? -0.95 : Math.sin(cycle) * legSwing;
    s.legs.fr.hip.rotation.x = holdingAk ? -1.05 : Math.sin(cycle + Math.PI) * legSwing;
    s.legs.bl.hip.rotation.x = holdingAk ? 0.25 : Math.sin(cycle + Math.PI) * legSwing;
    s.legs.br.hip.rotation.x = holdingAk ? 0.25 : Math.sin(cycle) * legSwing;

    s.tail.rotation.z = Math.sin(now * 0.007) * 0.28;
    s.tailMid.rotation.z = Math.sin(now * 0.007 - 0.7) * 0.24;
    s.tailTip.rotation.z = Math.sin(now * 0.007 - 1.4) * 0.22;

    if (this.susanaShieldMesh?.visible) {
      this.susanaShieldMesh.rotation.y += dt * 1.4;
      this.susanaShieldMesh.scale.setScalar(1 + Math.sin(now * 0.006) * 0.04);
    }
    if (this.susanaAtkAura?.visible) {
      this.susanaAtkAura.rotation.z += dt * 2.5;
    }
  }

  updateEnemy(now, dt) {
    const m = this.enemyMesh;
    if (!m) return;

    const u = m.userData || {};
    const t = now * 0.0032;

    let posX = ENEMY_BASE.x;
    let posY = 0.12;
    let posZ = ENEMY_BASE.z;
    let rotY = this.enemyBaseYaw;
    let rotZ = 0;
    let sc = this.enemyBaseScale;

    if (this.defeatAnim) {
      this.defeatAnim.age += dt;
      const p = Math.min(1, this.defeatAnim.age / this.defeatAnim.duration);
      posY = 0.12 + p * 1.6;
      rotY += p * Math.PI * 3.5;
      sc = Math.max(0.01, this.enemyBaseScale * (1 - p));
    } else if (this.enemyAnim) {
      const a = this.enemyAnim;
      a.age += dt;
      const p = Math.min(1, a.age / a.duration);

      if (a.type === 'hit') {
        const knock = Math.sin(p * Math.PI);
        posX = ENEMY_BASE.x + knock * 0.55 + Math.sin(p * 42) * 0.12;
        posZ = ENEMY_BASE.z - knock * 0.55;
        rotZ = -knock * 0.24;
      } else if (a.type === 'dodge') {
        const hop = Math.sin(p * Math.PI);
        posX = ENEMY_BASE.x + hop * 0.95;
        posY = 0.12 + hop * 0.35;
      } else if (a.type === 'lunge' || a.type === 'cast') {
        const step = Math.sin(p * Math.PI);
        posX = ENEMY_BASE.x - step * 0.72;
        posZ = ENEMY_BASE.z + step * 0.72;
        posY = 0.12 + step * 0.3;
      } else if (a.type === 'charge') {
        const pulse = Math.sin(p * Math.PI * 3);
        sc = this.enemyBaseScale * (1 + Math.abs(pulse) * 0.14);
        posY = 0.12 + Math.sin(p * Math.PI) * 0.35;
      } else if (a.type === 'wobble') {
        rotZ = Math.sin(p * Math.PI * 4) * 0.16;
      }

      if (p >= 1) this.enemyAnim = null;
    }

    m.position.set(posX, posY, posZ);
    m.rotation.set(0, rotY, rotZ);
    m.scale.setScalar(sc);

    // Animaciones propias de partes del modelo enemigo (brazos, núcleo, anillos, cabeza)
    if (u.figure) {
      u.figure.position.y = Math.sin(t) * 0.12;
    }
    if (u.leftArm) {
      u.leftArm.rotation.x = Math.sin(t * 1.4) * 0.24;
      u.leftArm.rotation.z = Math.cos(t * 1.1) * 0.14;
    }
    if (u.rightArm) {
      u.rightArm.rotation.x = Math.sin(t * 1.4 + Math.PI) * 0.24;
      u.rightArm.rotation.z = -Math.cos(t * 1.1) * 0.14;
    }
    if (u.head) {
      u.head.rotation.y = Math.sin(t * 0.9) * 0.16;
    }
    if (u.core) {
      u.core.rotation.y = now * 0.0024;
      u.core.rotation.x = now * 0.0014;
    }
    if (u.orbitGroup) {
      u.orbitGroup.rotation.y = now * 0.002;
    }
    if (u.threatRing) {
      u.threatRing.rotation.z = now * 0.0018;
    }
    if (u.innerThreatRing) {
      u.innerThreatRing.rotation.z = -now * 0.0024;
    }
    if (u.auraWisps) {
      u.auraWisps.rotation.y = now * 0.0022;
      u.auraWisps.position.y = (u.isBoss ? 1.55 : 1.18) + Math.sin(t * 1.4) * 0.12;
    }
    if (this.enemyChargeAura?.visible) {
      this.enemyChargeAura.rotation.z += dt * 4.5;
      this.enemyChargeAura.scale.setScalar(1 + Math.sin(now * 0.012) * 0.12);
    }
    if (this.enemyStunGroup?.visible) {
      this.enemyStunGroup.rotation.y += dt * 3.8;
    }
    if (this.enemyWarmAura?.visible) {
      this.enemyWarmAura.rotation.z += dt * 3.0;
    }
    if (this.enemyShieldDome?.visible) {
      this.enemyShieldDome.rotation.y += dt * 1.3;
      this.enemyShieldDome.rotation.x += dt * 0.6;
    }
    if (this.skyDome?.userData?.uniforms) {
      this.skyDome.userData.uniforms.uTime.value = now * 0.001;
    }
  }

  playParryFlash(isPerfect = true) {
    this.spawnRing(SUSANA_BASE.x, 0.8, SUSANA_BASE.z, isPerfect ? 0x7effd4 : 0x93c5fd, isPerfect ? 3.2 : 2.3, 0.55);
    this.spawnBurst(SUSANA_BASE.x, 1.1, SUSANA_BASE.z, isPerfect ? 0xffe680 : 0x93c5fd, isPerfect ? 24 : 12, true);
  }

  /**
   * Entrada cinematográfica de Jefe: plano contrapicado dramático acercándose al jefe + ondas de poder.
   */
  playBossEntrance() {
    const colors = ENEMY_VISUALS[this.enemyKey] || ENEMY_VISUALS.soledad;
    const fxColor = colors.eye || 0xff73a8;
    this.enemyAnim = { type: 'charge', age: 0, duration: 1.25 };
    this.shakeIntensity = 0.26;
    this.spawnRing(ENEMY_BASE.x, 0.2, ENEMY_BASE.z, fxColor, 5.4, 0.95);
    this.spawnRing(ENEMY_BASE.x, 1.2, ENEMY_BASE.z, 0xffe478, 4.0, 0.85);
    this.spawnBurst(ENEMY_BASE.x, 1.6, ENEMY_BASE.z, fxColor, 36, true);
    this.spawnBeam(ENEMY_BASE.x, ENEMY_BASE.z, fxColor, 0.9);
    // Cámara arranca muy cerca y baja apuntando hacia el jefe, luego retrocede al encuadre normal
    this.camPos.set(ENEMY_BASE.x - 1.9, 1.15, ENEMY_BASE.z + 2.9);
    this.camLook.set(ENEMY_BASE.x, 1.95, ENEMY_BASE.z);
    this.focusCamera(
      new THREE.Vector3(ENEMY_BASE.x - 2.6, 1.65, ENEMY_BASE.z + 4.0),
      new THREE.Vector3(ENEMY_BASE.x, 1.7, ENEMY_BASE.z),
      1.65
    );
  }
}
