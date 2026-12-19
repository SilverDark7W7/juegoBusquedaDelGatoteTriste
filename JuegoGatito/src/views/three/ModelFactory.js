import * as THREE from 'three';
import { ENEMY_VISUALS } from '../../data/enemiesData.js';
import { TILE_SIZE } from '../../data/mapData.js';
import { createGlowTexture } from './TextureFactory.js';

export function buildSusanaModel() {
  const group = new THREE.Group();
  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xfdfaff, roughness: 0.75 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff8cb8, roughness: 0.6 });
  const bowMat = new THREE.MeshStandardMaterial({
    color: 0xf03e78,
    roughness: 0.45,
    emissive: 0x4a0b22,
    emissiveIntensity: 0.35,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), whiteFur);
  body.scale.set(0.95, 0.85, 1.25);
  body.position.set(0, 0.48, 0);
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), whiteFur);
  head.position.set(0, 0.94, -0.22);
  group.add(head);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 4), whiteFur);
    ear.position.set(side * 0.22, 1.28, -0.22);
    ear.rotation.z = side * -0.22;
    group.add(ear);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), pinkMat);
    inner.position.set(side * 0.22, 1.26, -0.26);
    inner.rotation.z = side * -0.22;
    group.add(inner);
  });

  const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 4), bowMat);
  bowL.position.set(-0.12, 1.32, -0.24);
  bowL.rotation.z = Math.PI / 2;
  group.add(bowL);

  const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 4), bowMat);
  bowR.position.set(0.12, 1.32, -0.24);
  bowR.rotation.z = -Math.PI / 2;
  group.add(bowR);

  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), pinkMat);
  bowCenter.position.set(0, 1.32, -0.24);
  group.add(bowCenter);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.65, 8), whiteFur);
  tail.position.set(0, 0.62, 0.56);
  tail.rotation.x = 0.65;
  group.add(tail);

  group.visible = false;
  return { group, tail };
}

export function buildFirstPersonPaws() {
  const group = new THREE.Group();
  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
  const pinkPad = new THREE.MeshBasicMaterial({ color: 0xffa6c9 });

  [-0.28, 0.28].forEach((x) => {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), whiteFur);
    paw.scale.set(1.0, 0.75, 1.4);
    paw.position.set(x, -0.34, -0.58);
    group.add(paw);

    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), pinkPad);
    pad.position.set(x, -0.33, -0.68);
    group.add(pad);
  });

  return group;
}

export function buildCookingStationMesh(gx, gz) {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4125, roughness: 0.8 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.1), woodMat);
  top.position.y = 0.82;
  group.add(top);

  [
    [-0.6, -0.4],
    [0.6, -0.4],
    [-0.6, 0.4],
    [0.6, 0.4],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.82, 0.12), woodMat);
    leg.position.set(lx, 0.41, lz);
    group.add(leg);
  });

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.28, 0.26, 12),
    new THREE.MeshStandardMaterial({ color: 0x2b2936, metalness: 0.5, roughness: 0.4 })
  );
  pot.position.set(0, 1.05, 0);
  group.add(pot);

  const fire = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.34, 6),
    new THREE.MeshBasicMaterial({ color: 0xff8c2b })
  );
  fire.position.set(0, 0.96, 0);
  group.add(fire);

  const warmLight = new THREE.PointLight(0xff9c42, 1.25, 11);
  warmLight.position.set(0, 1.5, 0);
  group.add(warmLight);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,180,95,0.85)'), transparent: true })
  );
  glow.scale.set(2.4, 2.4, 1);
  glow.position.y = 1.3;
  group.add(glow);

  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(14 * 3);
  for (let i = 0; i < 14; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 0.45;
    sPos[i * 3 + 1] = 1.25 + Math.random() * 1.1;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 0.45;
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const steam = new THREE.Points(
    sGeo,
    new THREE.PointsMaterial({ color: 0xfff3e0, size: 0.16, transparent: true, opacity: 0.72 })
  );
  group.add(steam);

  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return { group, fire, steam };
}

export function buildEnemyMesh(gx, gz, key, isBoss) {
  const group = new THREE.Group();
  const sc = isBoss ? 1.45 : 0.9;
  const colors = ENEMY_VISUALS[key];

  const mat = new THREE.MeshStandardMaterial({ color: colors.main, roughness: 0.55, metalness: 0.25 });
  const body = new THREE.Mesh(
    key === 'silencio'
      ? new THREE.OctahedronGeometry(0.7 * sc, 0)
      : new THREE.SphereGeometry(0.66 * sc, 16, 14),
    mat
  );
  body.position.y = 1.2 * sc;
  group.add(body);

  const eyeMat = new THREE.MeshBasicMaterial({ color: colors.eye });
  [-0.22, 0.22].forEach((ox) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11 * sc, 8, 8), eyeMat);
    eye.position.set(ox * sc, 1.3 * sc, 0.56 * sc);
    group.add(eye);
  });

  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture(colors.glow), transparent: true })
  );
  aura.scale.set(isBoss ? 3.8 : 2.3, isBoss ? 3.8 : 2.3, 1);
  aura.position.y = 1.2 * sc;
  group.add(aura);

  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

export function buildLetterMesh(gx, gz) {
  const group = new THREE.Group();
  const env = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.48, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xffeef7, emissive: 0x7a2b58, emissiveIntensity: 0.45 })
  );
  env.position.y = 1.15;
  group.add(env);

  const seal = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff5c9e })
  );
  seal.position.set(0, 1.15, 0.05);
  group.add(seal);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,165,215,0.85)'), transparent: true })
  );
  glow.scale.set(2.0, 2.0, 1);
  glow.position.y = 1.15;
  group.add(glow);

  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

export function buildChestMesh(gx, gz) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.65, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x5c3420, roughness: 0.65 })
  );
  base.position.y = 0.34;
  group.add(base);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.14, 0.86),
    new THREE.MeshStandardMaterial({ color: 0xf0c97a, metalness: 0.6, roughness: 0.3 })
  );
  trim.position.y = 0.68;
  group.add(trim);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,220,120,0.85)'), transparent: true })
  );
  glow.scale.set(2.3, 2.3, 1);
  glow.position.y = 0.9;
  group.add(glow);

  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

export function buildFountainMesh(gx, gz) {
  const group = new THREE.Group();
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.0, 0.58, 14),
    new THREE.MeshStandardMaterial({ color: 0x4b3f63, roughness: 0.65 })
  );
  basin.position.y = 0.29;
  group.add(basin);

  const water = new THREE.Mesh(
    new THREE.CircleGeometry(1.0, 18),
    new THREE.MeshBasicMaterial({ color: 0xffd6ec })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.6;
  group.add(water);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,195,220,0.9)'), transparent: true })
  );
  glow.scale.set(3.4, 3.4, 1);
  glow.position.y = 1.2;
  group.add(glow);

  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(24 * 3);
  for (let i = 0; i < 24; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 1.4;
    pPos[i * 3 + 1] = 0.7 + Math.random() * 1.8;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xffe49e, size: 0.14 }));
  group.add(particles);

  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return { group, particles };
}

export function buildSadCatSanctuary(gx, gz) {
  const sanctuaryLight = new THREE.PointLight(0xffc2e2, 1.5, 18);
  sanctuaryLight.position.set(gx * TILE_SIZE, 3.2, gz * TILE_SIZE);

  const group = new THREE.Group();
  const blackFur = new THREE.MeshStandardMaterial({
    color: 0x17141f,
    roughness: 0.68,
    metalness: 0.12,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(1.08, 18, 16), blackFur);
  body.scale.set(1.12, 0.96, 1.2);
  body.position.set(0, 1.0, 0);
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.76, 18, 16), blackFur);
  head.position.set(0, 1.88, 0.36);
  group.add(head);

  const ears = [];
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.56, 4), blackFur);
    ear.position.set(side * 0.54, 2.34, 0.34);
    ear.rotation.z = side * -0.95;
    group.add(ear);
    ears.push(ear);
  });

  [-0.26, 0.26].forEach((ox) => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffc847 })
    );
    eye.position.set(ox, 1.94, 1.0);
    group.add(eye);
  });

  const tear = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x7fd8ff })
  );
  tear.position.set(-0.27, 1.72, 1.06);
  group.add(tear);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8cb8 })
  );
  nose.position.set(0, 1.78, 1.09);
  group.add(nose);

  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(130,175,255,0.85)'), transparent: true })
  );
  aura.scale.set(4.8, 4.8, 1);
  aura.position.set(0, 1.65, 0);
  group.add(aura);

  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  group.lookAt((gx - 2) * TILE_SIZE, 0, gz * TILE_SIZE);

  return { group, light: sanctuaryLight, ears, tear, aura };
}

export function buildReunionHearts3D(gx, gz) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xff6ea8 });
  for (let i = 0; i < 16; i++) {
    const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mat);
    heart.position.set(
      gx * TILE_SIZE + (Math.random() - 0.5) * 4,
      1 + Math.random() * 3,
      gz * TILE_SIZE + (Math.random() - 0.5) * 4
    );
    group.add(heart);
  }
  return group;
}
