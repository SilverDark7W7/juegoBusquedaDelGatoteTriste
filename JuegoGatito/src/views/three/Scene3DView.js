import * as THREE from 'three';
import {
  LANTERN_COORDS,
  MAP_SIZE,
  PAW_HINT_COORDS,
  SAD_CAT_COORDS,
  TILE_SIZE,
  TILE_TYPES,
} from '../../data/mapData.js';
import {
  createCobbleFloorTexture,
  createDarkHedgeTexture,
  createGlowTexture,
  createLunarStoneTexture,
} from './TextureFactory.js';
import {
  buildChestMesh,
  buildCookingStationMesh,
  buildEnemyMesh,
  buildFirstPersonPaws,
  buildFountainMesh,
  buildLetterMesh,
  buildReunionHearts3D,
  buildSadCatSanctuary,
  buildSusanaModel,
} from './ModelFactory.js';

export class Scene3DView {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.worldGroup = null;
    this.playerLight = null;

    this.susanaGroup = null;
    this.susanaTail = null;
    this.fpPawsGroup = null;

    this.fireflies = null;
    this.petals = null;
    this.doorMesh = null;
    this.sadCat = null;
    this.heart3DGroup = null;

    this.lanternLights = [];
    this.cookingFires = [];
    this.cookingSteams = [];
    this.fountainParticles = null;
    this.objectMeshes = new Map();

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

    this.fpPawsGroup = buildFirstPersonPaws();
    this.camera.add(this.fpPawsGroup);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene.add(new THREE.HemisphereLight(0xc2a8f5, 0x261a30, 0.75));
    const moonDir = new THREE.DirectionalLight(0xe6d6ff, 0.55);
    moonDir.position.set(50, 42, 50);
    this.scene.add(moonDir);

    this.playerLight = new THREE.PointLight(0xffd28a, 1.3, 16);
    this.scene.add(this.playerLight);

    this.buildSkyAndAmbient();

    const susana = buildSusanaModel();
    this.susanaGroup = susana.group;
    this.susanaTail = susana.tail;
    this.scene.add(this.susanaGroup);

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    window.addEventListener('resize', () => this.onResize());
  }

  buildSkyAndAmbient() {
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(6, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff5d6 })
    );
    moon.position.set(MAP_SIZE * TILE_SIZE + 12, 28, MAP_SIZE * TILE_SIZE + 12);
    this.scene.add(moon);

    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture('rgba(245,220,255,0.85)'), transparent: true })
    );
    moonHalo.scale.set(38, 38, 1);
    moonHalo.position.copy(moon.position);
    this.scene.add(moonHalo);

    const stGeo = new THREE.BufferGeometry();
    const stPos = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      stPos[i * 3] = (Math.random() - 0.5) * 130 + (MAP_SIZE * TILE_SIZE) / 2;
      stPos[i * 3 + 1] = 11 + Math.random() * 25;
      stPos[i * 3 + 2] = (Math.random() - 0.5) * 130 + (MAP_SIZE * TILE_SIZE) / 2;
    }
    stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
    this.scene.add(new THREE.Points(stGeo, new THREE.PointsMaterial({ color: 0xffe9b8, size: 0.28 })));

    const ffGeo = new THREE.BufferGeometry();
    const ffPos = new Float32Array(80 * 3);
    for (let i = 0; i < 80; i++) {
      ffPos[i * 3] = Math.random() * MAP_SIZE * TILE_SIZE;
      ffPos[i * 3 + 1] = 0.6 + Math.random() * 2.5;
      ffPos[i * 3 + 2] = Math.random() * MAP_SIZE * TILE_SIZE;
    }
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    this.fireflies = new THREE.Points(
      ffGeo,
      new THREE.PointsMaterial({ color: 0xffe275, size: 0.16, transparent: true, opacity: 0.9 })
    );
    this.scene.add(this.fireflies);

    const ptGeo = new THREE.BufferGeometry();
    const ptPos = new Float32Array(60 * 3);
    for (let i = 0; i < 60; i++) {
      ptPos[i * 3] = Math.random() * MAP_SIZE * TILE_SIZE;
      ptPos[i * 3 + 1] = 0.8 + Math.random() * 4.5;
      ptPos[i * 3 + 2] = Math.random() * MAP_SIZE * TILE_SIZE;
    }
    ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3));
    this.petals = new THREE.Points(
      ptGeo,
      new THREE.PointsMaterial({ color: 0xffa6d8, size: 0.15, transparent: true, opacity: 0.82 })
    );
    this.scene.add(this.petals);
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  rebuildWorld(worldModel) {
    while (this.worldGroup.children.length > 0) {
      this.worldGroup.remove(this.worldGroup.children[0]);
    }
    this.lanternLights = [];
    this.cookingFires = [];
    this.cookingSteams = [];
    this.fountainParticles = null;
    this.doorMesh = null;
    this.heart3DGroup = null;
    this.objectMeshes.clear();

    const stoneMat = new THREE.MeshStandardMaterial({
      map: createLunarStoneTexture(),
      roughness: 0.85,
    });
    const hedgeMat = new THREE.MeshStandardMaterial({
      map: createDarkHedgeTexture(),
      roughness: 0.92,
    });
    const floorTex = createCobbleFloorTexture();
    floorTex.repeat.set(worldModel.size, worldModel.size);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(worldModel.size * TILE_SIZE, worldModel.size * TILE_SIZE),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(
      ((worldModel.size - 1) * TILE_SIZE) / 2,
      0,
      ((worldModel.size - 1) * TILE_SIZE) / 2
    );
    this.worldGroup.add(floor);

    const wallGeo = new THREE.BoxGeometry(TILE_SIZE, 3.4, TILE_SIZE);
    for (let z = 0; z < worldModel.size; z++) {
      for (let x = 0; x < worldModel.size; x++) {
        const tile = worldModel.map[z][x];
        if (tile === TILE_TYPES.STONE_WALL || tile === TILE_TYPES.HEDGE_WALL) {
          const wall = new THREE.Mesh(
            wallGeo,
            tile === TILE_TYPES.STONE_WALL ? stoneMat : hedgeMat
          );
          wall.position.set(x * TILE_SIZE, 1.7, z * TILE_SIZE);
          this.worldGroup.add(wall);
        } else if (tile === TILE_TYPES.SANCTUARY_DOOR) {
          this.doorMesh = new THREE.Mesh(
            new THREE.BoxGeometry(TILE_SIZE * 0.45, 3.4, TILE_SIZE),
            new THREE.MeshStandardMaterial({
              color: 0x6e2a5c,
              emissive: 0x5c184e,
              emissiveIntensity: 0.75,
              metalness: 0.45,
            })
          );
          this.doorMesh.position.set(x * TILE_SIZE, 1.7, z * TILE_SIZE);
          this.worldGroup.add(this.doorMesh);
        }
      }
    }

    const pawMat = new THREE.MeshBasicMaterial({ color: 0xffb8dc, transparent: true, opacity: 0.5 });
    PAW_HINT_COORDS.forEach(([px, pz]) => {
      const paw = new THREE.Mesh(new THREE.CircleGeometry(0.28, 10), pawMat);
      paw.rotation.x = -Math.PI / 2;
      paw.position.set(px * TILE_SIZE, 0.03, pz * TILE_SIZE);
      this.worldGroup.add(paw);
    });

    const haloTex = createGlowTexture('rgba(255,208,115,0.85)');
    LANTERN_COORDS.forEach(([lx, lz]) => {
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true }));
      halo.scale.set(2.0, 2.0, 1);
      halo.position.set(lx * TILE_SIZE - 1.2, 2.4, lz * TILE_SIZE - 1.2);
      this.worldGroup.add(halo);

      const light = new THREE.PointLight(0xffbd63, 0.85, 12);
      light.position.set(lx * TILE_SIZE - 1.2, 2.4, lz * TILE_SIZE - 1.2);
      this.worldGroup.add(light);
      this.lanternLights.push(light);
    });

    worldModel.objects.forEach((obj) => {
      if (obj.opened || obj.collected || obj.defeated) return;
      if (obj.type === 'cook') {
        const station = buildCookingStationMesh(obj.gx, obj.gz);
        this.worldGroup.add(station.group);
        this.cookingFires.push(station.fire);
        this.cookingSteams.push(station.steam);
        this.objectMeshes.set(obj.id, station.group);
      } else if (obj.type === 'letter') {
        const mesh = buildLetterMesh(obj.gx, obj.gz);
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'chest') {
        const mesh = buildChestMesh(obj.gx, obj.gz);
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      } else if (obj.type === 'fountain') {
        const f = buildFountainMesh(obj.gx, obj.gz);
        this.worldGroup.add(f.group);
        this.fountainParticles = f.particles;
        this.objectMeshes.set(obj.id, f.group);
      } else if (obj.type === 'enemy') {
        const mesh = buildEnemyMesh(obj.gx, obj.gz, obj.key, obj.isBoss);
        this.worldGroup.add(mesh);
        this.objectMeshes.set(obj.id, mesh);
      }
    });

    this.sadCat = buildSadCatSanctuary(SAD_CAT_COORDS.gx, SAD_CAT_COORDS.gz);
    this.worldGroup.add(this.sadCat.light);
    this.worldGroup.add(this.sadCat.group);
  }

  removeObjectMesh(id) {
    const mesh = this.objectMeshes.get(id);
    if (mesh) {
      this.worldGroup.remove(mesh);
      this.objectMeshes.delete(id);
    }
  }

  removeDoor() {
    if (this.doorMesh) {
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
      this.heart3DGroup = buildReunionHearts3D(SAD_CAT_COORDS.gx, SAD_CAT_COORDS.gz);
      this.worldGroup.add(this.heart3DGroup);
    }
  }

  render({ now, dt, player, world, gameState, moving }) {
    const bob = Math.sin(player.bobPhase) * 0.05;

    if (gameState.thirdPerson) {
      this.susanaGroup.visible = true;
      this.fpPawsGroup.visible = false;
      this.susanaGroup.position.set(player.x, Math.abs(bob) * 1.4, player.z);
      this.susanaGroup.rotation.y = player.yaw;
      if (this.susanaTail) {
        this.susanaTail.rotation.z = Math.sin(now * 0.008) * (moving ? 0.45 : 0.18);
      }

      let dist = 2.6;
      const backX = Math.sin(player.yaw);
      const backZ = Math.cos(player.yaw);
      while (dist > 0.6 && world.collidesAt(player.x + backX * dist, player.z + backZ * dist, 0.3)) {
        dist -= 0.25;
      }
      this.camera.position.set(
        player.x + backX * dist,
        2.05 - player.pitch * 0.8,
        player.z + backZ * dist
      );
      this.camera.lookAt(
        player.x - backX * 2.5,
        1.1 + player.pitch * 2.5,
        player.z - backZ * 2.5
      );
    } else {
      this.susanaGroup.visible = false;
      this.fpPawsGroup.visible = true;
      this.fpPawsGroup.position.y = bob * 0.55;
      this.camera.position.set(player.x, 1.48 + bob, player.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = player.yaw;
      this.camera.rotation.x = player.pitch;
    }

    this.playerLight.position.set(player.x, 2.0, player.z);

    world.objects.forEach((obj, i) => {
      const mesh = this.objectMeshes.get(obj.id);
      if (!mesh) return;
      if (obj.type === 'chest' && !obj.opened) {
        mesh.rotation.y = Math.sin(now * 0.002 + i) * 0.25;
      } else if (obj.type === 'letter' && !obj.collected) {
        mesh.rotation.y += dt * 1.4;
        mesh.position.y = Math.sin(now * 0.003 + i) * 0.16;
      } else if (obj.type === 'enemy' && !obj.defeated) {
        mesh.position.y = Math.sin(now * 0.003 + i) * 0.16;
        mesh.lookAt(player.x, mesh.position.y, player.z);
      }
    });

    this.lanternLights.forEach((l, i) => {
      l.intensity = 0.82 + Math.sin(now * 0.006 + i * 2) * 0.12;
    });
    this.cookingFires.forEach((f, i) => {
      f.scale.y = 0.85 + Math.sin(now * 0.015 + i) * 0.22;
    });
    this.cookingSteams.forEach((s) => {
      s.position.y = (now * 0.0005) % 0.45;
    });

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

    if (this.fountainParticles) this.fountainParticles.rotation.y += dt * 0.5;
    if (this.fireflies) this.fireflies.position.y = Math.sin(now * 0.0012) * 0.25;
    if (this.petals) this.petals.position.y = Math.cos(now * 0.001) * 0.32;

    this.renderer.render(this.scene, this.camera);
  }
}
