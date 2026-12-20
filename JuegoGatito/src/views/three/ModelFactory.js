import * as THREE from 'three';
import { ENEMY_VISUALS } from '../../data/enemiesData.js';
import { EQUIPMENT_CATALOG, RARITY_META } from '../../data/equipmentData.js';
import { TILE_SIZE } from '../../data/mapData.js';
import { createGlowTexture } from './TextureFactory.js';
import {
  createContactShadow,
  createToonMaterial,
  getSoftParticleTexture,
  stylizeGroupToon,
} from './ToonMaterials.js';

function createAlertBadgeTexture(symbol = '!', bg = '#ff4d79') {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(32, 32, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff5d6';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 32, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ALERT_TEX = {
  alert: null,
  distracted: null,
};

function getAlertTex(kind) {
  if (!ALERT_TEX.alert) {
    ALERT_TEX.alert = createAlertBadgeTexture('!', '#ff3d6e');
    ALERT_TEX.distracted = createAlertBadgeTexture('?', '#fbbf24');
  }
  return kind === 'distracted' ? ALERT_TEX.distracted : ALERT_TEX.alert;
}

export function buildSusanaModel() {
  const group = new THREE.Group();

  const whiteFur = new THREE.MeshStandardMaterial({
    color: 0xfffaff,
    roughness: 0.72,
    metalness: 0.02,
  });
  const creamFur = new THREE.MeshStandardMaterial({
    color: 0xfff0f8,
    roughness: 0.76,
  });
  const pinkInner = new THREE.MeshStandardMaterial({
    color: 0xff9ec7,
    roughness: 0.55,
  });
  const noseMat = new THREE.MeshStandardMaterial({
    color: 0xff6fa6,
    roughness: 0.4,
  });
  const blushMat = new THREE.MeshBasicMaterial({
    color: 0xffa6ce,
    transparent: true,
    opacity: 0.65,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x221336,
    roughness: 0.15,
    metalness: 0.2,
  });
  const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const whiskerMat = new THREE.MeshBasicMaterial({ color: 0xdfd2eb });
  const bowMat = new THREE.MeshStandardMaterial({
    color: 0xff5ca0,
    roughness: 0.35,
    metalness: 0.08,
    emissive: 0x6b123b,
    emissiveIntensity: 0.38,
  });
  const bowLightMat = new THREE.MeshStandardMaterial({
    color: 0xff8ec0,
    roughness: 0.35,
    emissive: 0x5c1438,
    emissiveIntensity: 0.3,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xf763a4,
    roughness: 0.45,
    emissive: 0x450d26,
    emissiveIntensity: 0.25,
  });
  const bellMat = new THREE.MeshStandardMaterial({
    color: 0xffd766,
    roughness: 0.25,
    metalness: 0.75,
    emissive: 0x523900,
    emissiveIntensity: 0.25,
  });

  // Cuerpo principal (pivote para balanceo al caminar y respiración)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.58, 0);
  group.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), whiteFur);
  torso.scale.set(0.92, 0.82, 1.32);
  bodyGroup.add(torso);

  // Pechito esponjoso y grupa suave
  const chestFluff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), creamFur);
  chestFluff.scale.set(0.95, 0.9, 0.78);
  chestFluff.position.set(0, -0.02, -0.34);
  bodyGroup.add(chestFluff);

  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), whiteFur);
  rump.scale.set(0.98, 0.9, 0.95);
  rump.position.set(0, 0.02, 0.28);
  bodyGroup.add(rump);

  // Collar rosa con cascabel dorado
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.038, 10, 22), collarMat);
  collar.rotation.x = Math.PI / 2 + 0.32;
  collar.position.set(0, 0.18, -0.3);
  bodyGroup.add(collar);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), bellMat);
  bell.position.set(0, 0.08, -0.49);
  bodyGroup.add(bell);

  // Cabeza articulada
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.28, -0.34);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 16), whiteFur);
  head.scale.set(1.06, 0.95, 0.97);
  head.position.set(0, 0.14, -0.04);
  headGroup.add(head);

  // Mejillas esponjosas y hocico tierno
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), whiteFur);
    cheek.scale.set(1.15, 0.85, 0.9);
    cheek.position.set(side * 0.18, 0.05, -0.2);
    headGroup.add(cheek);

    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), blushMat);
    blush.scale.set(1.3, 0.72, 0.45);
    blush.position.set(side * 0.21, 0.05, -0.31);
    headGroup.add(blush);

    // Ojos expresivos con brillos
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), eyeMat);
    eye.scale.set(0.88, 1.12, 0.62);
    eye.position.set(side * 0.135, 0.15, -0.32);
    headGroup.add(eye);

    const sparkMain = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), sparkleMat);
    sparkMain.position.set(side * 0.12, 0.18, -0.362);
    headGroup.add(sparkMain);

    const sparkTiny = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), sparkleMat);
    sparkTiny.position.set(side * 0.155, 0.125, -0.36);
    headGroup.add(sparkTiny);

    // Bigotitos delicados (3 por lado)
    [-0.14, 0, 0.14].forEach((angle, idx) => {
      const whisker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.004, 0.2, 5),
        whiskerMat
      );
      whisker.rotation.z = Math.PI / 2 + side * angle;
      whisker.rotation.y = side * -0.18;
      whisker.position.set(side * 0.29, 0.05 + (idx - 1) * 0.032, -0.28);
      headGroup.add(whisker);
    });
  });

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), creamFur);
  muzzle.scale.set(1.18, 0.76, 0.78);
  muzzle.position.set(0, 0.04, -0.32);
  headGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.045, 3), noseMat);
  nose.rotation.x = Math.PI;
  nose.position.set(0, 0.072, -0.39);
  headGroup.add(nose);

  // Orejitas articuladas
  const ears = [];
  [-1, 1].forEach((side) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.22, 0.36, -0.02);
    earPivot.rotation.z = side * -0.24;

    const earOuter = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.3, 6), whiteFur);
    earOuter.scale.set(1.0, 1.0, 0.72);
    earOuter.position.y = 0.12;
    earPivot.add(earOuter);

    const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.2, 6), pinkInner);
    earIn.scale.set(1.0, 1.0, 0.5);
    earIn.position.set(0, 0.11, -0.042);
    earPivot.add(earIn);

    headGroup.add(earPivot);
    ears.push(earPivot);
  });

  // Moño rosa grande, esponjoso y visible tanto de frente como de espaldas
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.46, -0.02);
  bowGroup.rotation.x = -0.15;
  headGroup.add(bowGroup);

  [-1, 1].forEach((side) => {
    const loop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), bowMat);
    loop.scale.set(1.28, 0.88, 0.62);
    loop.position.set(side * 0.17, 0.02, 0);
    loop.rotation.z = side * -0.18;
    loop.rotation.y = side * -0.2;
    bowGroup.add(loop);

    const innerFold = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), bowLightMat);
    innerFold.scale.set(1.15, 0.72, 0.65);
    innerFold.position.set(side * 0.13, 0.02, 0.02);
    bowGroup.add(innerFold);
  });

  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), bowLightMat);
  bowKnot.scale.set(0.95, 1.05, 0.9);
  bowKnot.position.set(0, 0.01, 0.015);
  bowGroup.add(bowKnot);

  // Listones colgantes del moño rosa (ondean al caminar)
  const ribbons = [];
  [-1, 1].forEach((side) => {
    const ribbonPivot = new THREE.Group();
    ribbonPivot.position.set(side * 0.045, -0.02, 0.05);
    ribbonPivot.rotation.z = side * 0.26;
    ribbonPivot.rotation.x = 0.35;

    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.24, 0.024), bowMat);
    strip.position.y = -0.12;
    ribbonPivot.add(strip);

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.07, 4), bowLightMat);
    tip.rotation.x = Math.PI;
    tip.position.y = -0.25;
    ribbonPivot.add(tip);

    bowGroup.add(ribbonPivot);
    ribbons.push(ribbonPivot);
  });

  // 4 patitas articuladas con almohadillas rosas
  const buildLeg = (x, y, z, isBack) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, y, z);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(isBack ? 0.095 : 0.082, 0.068, 0.22, 10),
      whiteFur
    );
    upper.position.set(0, -0.11, 0);
    legPivot.add(upper);

    const lowerPivot = new THREE.Group();
    lowerPivot.position.set(0, -0.21, 0);
    legPivot.add(lowerPivot);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 0.19, 10), whiteFur);
    lower.position.set(0, -0.09, 0);
    lowerPivot.add(lower);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), creamFur);
    paw.scale.set(1.05, 0.68, 1.32);
    paw.position.set(0, -0.18, -0.032);
    lowerPivot.add(paw);

    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), pinkInner);
    pad.scale.set(1.1, 0.45, 1.1);
    pad.position.set(0, -0.22, -0.04);
    lowerPivot.add(pad);

    group.add(legPivot);
    return { hip: legPivot, knee: lowerPivot };
  };

  const legs = {
    fl: buildLeg(-0.175, 0.44, -0.25, false),
    fr: buildLeg(0.175, 0.44, -0.25, false),
    bl: buildLeg(-0.185, 0.44, 0.26, true),
    br: buildLeg(0.185, 0.44, 0.26, true),
  };

  // Colita curva articulada de 3 segmentos
  const tailBase = new THREE.Group();
  tailBase.position.set(0, 0.08, 0.45);
  tailBase.rotation.x = 0.55;
  bodyGroup.add(tailBase);

  const tailSeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.28, 10), whiteFur);
  tailSeg1.position.y = 0.13;
  tailBase.add(tailSeg1);

  const tailMid = new THREE.Group();
  tailMid.position.y = 0.26;
  tailMid.rotation.x = -0.35;
  tailBase.add(tailMid);

  const tailSeg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.26, 10), whiteFur);
  tailSeg2.position.y = 0.12;
  tailMid.add(tailSeg2);

  const tailTip = new THREE.Group();
  tailTip.position.y = 0.24;
  tailTip.rotation.x = -0.45;
  tailMid.add(tailTip);

  const tailPuff = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), creamFur);
  tailPuff.scale.set(0.95, 1.45, 0.95);
  tailPuff.position.y = 0.07;
  tailTip.add(tailPuff);

  group.add(createContactShadow(0.68, 0.45));

  // Ranuras 3D visibles de equipamiento sobre Susana (arma, armadura y accesorio)
  const weaponSlot = new THREE.Group();
  bodyGroup.add(weaponSlot);
  const armorSlot = new THREE.Group();
  bodyGroup.add(armorSlot);
  const accessorySlot = new THREE.Group();
  headGroup.add(accessorySlot);

  stylizeGroupToon(group, {
    outlineColor: 0x261238,
    outlineThickness: 0.048,
    addOutlines: true,
    maxOutlineMeshes: 34,
  });

  group.visible = false;
  return {
    group,
    bodyGroup,
    headGroup,
    ears,
    bowGroup,
    ribbons,
    legs,
    tail: tailBase,
    tailMid,
    tailTip,
    equipmentSlots: {
      weapon: weaponSlot,
      armor: armorSlot,
      accessory: accessorySlot,
    },
  };
}

/**
 * Actualiza el equipo 3D visible sobre el modelo de Susana (exploración 3ª persona y arena 3D).
 */
export function syncSusanaEquipmentVisuals(susana, equipped = {}) {
  if (!susana?.equipmentSlots) return;
  const { weapon, armor, accessory } = susana.equipmentSlots;
  const clearGroup = (g) => {
    while (g.children.length > 0) g.remove(g.children[0]);
  };
  clearGroup(weapon);
  clearGroup(armor);
  clearGroup(accessory);

  // 1. ARMA visible al costado de Susana (soporta sword, dagger, katana, rapier, greatsword, axe, staff)
  const wItem = equipped?.weapon ? EQUIPMENT_CATALOG[equipped.weapon] : null;
  if (wItem) {
    const isHighRarity = wItem.rarity === 'epic' || wItem.rarity === 'legendary';
    const bladeMat = new THREE.MeshStandardMaterial({
      color: wItem.colorHex,
      emissive: wItem.accentHex,
      emissiveIntensity: isHighRarity ? 0.55 : 0.25,
      metalness: 0.55,
      roughness: 0.24,
    });
    const guardMat = new THREE.MeshStandardMaterial({
      color: wItem.accentHex,
      emissive: isHighRarity ? wItem.accentHex : 0x000000,
      emissiveIntensity: isHighRarity ? 0.35 : 0,
      metalness: 0.65,
      roughness: 0.25,
    });
    const swordGroup = new THREE.Group();

    if (wItem.style === 'staff') {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.032, 0.92, 7),
        new THREE.MeshStandardMaterial({ color: 0x5c361a, roughness: 0.65 })
      );
      pole.position.y = 0.42;
      swordGroup.add(pole);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), bladeMat);
      orb.position.y = 0.92;
      swordGroup.add(orb);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 6, 14), guardMat);
      ring.position.y = 0.92;
      swordGroup.add(ring);
    } else if (wItem.style === 'axe') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.86, 6), guardMat);
      shaft.position.y = 0.4;
      swordGroup.add(shaft);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.045), bladeMat);
      head.position.set(0.1, 0.78, 0);
      swordGroup.add(head);
    } else {
      const bladeLen =
        wItem.style === 'dagger'
          ? 0.48
          : wItem.style === 'greatsword'
            ? 0.96
            : wItem.style === 'rapier'
              ? 0.86
              : wItem.style === 'katana'
                ? 0.8
                : 0.68;
      const bladeW =
        wItem.style === 'greatsword' ? 0.12 : wItem.style === 'rapier' ? 0.045 : 0.075;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(bladeW, bladeLen, 0.028), bladeMat);
      blade.position.y = bladeLen * 0.5 + 0.04;
      swordGroup.add(blade);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(bladeW * 0.72, 0.14, 4), bladeMat);
      tip.position.y = bladeLen + 0.11;
      swordGroup.add(tip);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.048, 0.07), guardMat);
      guard.position.y = 0.03;
      swordGroup.add(guard);
      const hilt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.028, 0.18, 6),
        new THREE.MeshStandardMaterial({ color: 0x3b1f14, roughness: 0.7 })
      );
      hilt.position.y = -0.07;
      swordGroup.add(hilt);
    }

    swordGroup.position.set(0.35, 0.14, -0.02);
    swordGroup.rotation.set(0.72, 0.18, -0.35);
    weapon.add(swordGroup);
  }

  // 2. ARMADURA / CAPA / ALAS visible en el torso y lomo de Susana
  const aItem = equipped?.armor ? EQUIPMENT_CATALOG[equipped.armor] : null;
  if (aItem) {
    const isHighRarity = aItem.rarity === 'epic' || aItem.rarity === 'legendary';
    const mainMat = new THREE.MeshStandardMaterial({
      color: aItem.colorHex,
      emissive: isHighRarity ? aItem.colorHex : 0x000000,
      emissiveIntensity: isHighRarity ? 0.18 : 0,
      metalness: aItem.style === 'plate' ? 0.62 : 0.25,
      roughness: aItem.style === 'plate' ? 0.28 : 0.55,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: aItem.accentHex,
      emissive: aItem.accentHex,
      emissiveIntensity: isHighRarity ? 0.42 : 0.2,
      metalness: 0.5,
      roughness: 0.3,
    });
    const saddle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.35, 0.42, 12, 1, true, -Math.PI * 0.48, Math.PI * 0.96),
      mainMat
    );
    saddle.rotation.x = Math.PI / 2;
    saddle.position.set(0, 0.06, 0.04);
    armor.add(saddle);

    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), trimMat);
    emblem.position.set(0, 0.34, -0.05);
    armor.add(emblem);

    if (aItem.style === 'wings') {
      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.26), mainMat);
        wing.position.set(side * 0.34, 0.34, 0.06);
        wing.rotation.set(-0.22, side * 0.3, side * 0.52);
        armor.add(wing);
        const feather = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 4), trimMat);
        feather.position.set(side * 0.52, 0.44, 0.12);
        feather.rotation.z = -side * 1.1;
        armor.add(feather);
      });
    } else if (aItem.style === 'cape') {
      const cape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.54), mainMat);
      cape.position.set(0, 0.31, 0.18);
      cape.rotation.x = -0.28;
      armor.add(cape);
      const border = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.07), trimMat);
      border.position.set(0, 0.24, 0.43);
      armor.add(border);
    } else if (aItem.style === 'plate') {
      [-1, 1].forEach((side) => {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), trimMat);
        pauldron.scale.set(0.85, 0.72, 1.15);
        pauldron.position.set(side * 0.28, 0.12, -0.18);
        armor.add(pauldron);
      });
    }
  }

  // 3. ACCESORIO visible en la cabeza / cuello de Susana (tiara, halo, scarf, bell, glasses, flower_crown, witch_hat, wings, orbit_orb)
  const acItem = equipped?.accessory ? EQUIPMENT_CATALOG[equipped.accessory] : null;
  if (acItem) {
    const mainMat = new THREE.MeshStandardMaterial({
      color: acItem.colorHex,
      emissive: acItem.accentHex,
      emissiveIntensity: acItem.rarity === 'legendary' ? 0.55 : 0.28,
      metalness: 0.45,
      roughness: 0.3,
    });
    const gemMat = new THREE.MeshBasicMaterial({ color: acItem.accentHex });

    if (acItem.style === 'tiara') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 6, 16, Math.PI), mainMat);
      band.position.set(0, 0.32, -0.16);
      band.rotation.x = -0.35;
      accessory.add(band);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.078, 0), gemMat);
      gem.position.set(0, 0.4, -0.32);
      accessory.add(gem);
    } else if (acItem.style === 'halo') {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 8, 22), mainMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 0.7, 0);
      accessory.add(halo);
    } else if (acItem.style === 'glasses') {
      [-1, 1].forEach((side) => {
        const lens = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 6, 14), mainMat);
        lens.position.set(side * 0.13, 0.06, -0.35);
        accessory.add(lens);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), mainMat);
      bridge.position.set(0, 0.06, -0.35);
      accessory.add(bridge);
    } else if (acItem.style === 'flower_crown') {
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 6, 18), mainMat);
      wreath.rotation.x = Math.PI / 2;
      wreath.position.set(0, 0.34, 0);
      accessory.add(wreath);
      for (let f = 0; f < 5; f++) {
        const a = (f / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), gemMat);
        petal.position.set(Math.cos(a) * 0.28, 0.36, Math.sin(a) * 0.28);
        accessory.add(petal);
      }
    } else if (acItem.style === 'witch_hat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 14), mainMat);
      brim.position.set(0, 0.38, 0);
      accessory.add(brim);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 10), mainMat);
      cone.position.set(0, 0.66, 0.03);
      cone.rotation.x = 0.16;
      accessory.add(cone);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), gemMat);
      star.position.set(0, 0.48, -0.2);
      accessory.add(star);
    } else if (acItem.style === 'wings') {
      [-1, 1].forEach((side) => {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.16), mainMat);
        w.position.set(side * 0.26, 0.22, 0.16);
        w.rotation.z = side * 0.55;
        accessory.add(w);
      });
    } else if (acItem.style === 'orbit_orb') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.02, 6, 20), gemMat);
      ring.rotation.x = Math.PI / 2 + 0.25;
      ring.position.set(0, 0.42, 0);
      accessory.add(ring);
      for (let o = 0; o < 3; o++) {
        const a = (o / 3) * Math.PI * 2;
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), mainMat);
        orb.position.set(Math.cos(a) * 0.42, 0.42, Math.sin(a) * 0.42);
        accessory.add(orb);
      }
    } else if (acItem.style === 'scarf') {
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 8, 18), mainMat);
      scarf.rotation.x = Math.PI / 2;
      scarf.position.set(0, -0.24, 0.02);
      accessory.add(scarf);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.05), gemMat);
      tail.position.set(0.16, -0.38, -0.2);
      tail.rotation.z = -0.22;
      accessory.add(tail);
    } else {
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.27, 0.04, 6, 16),
        new THREE.MeshStandardMaterial({ color: 0xe11d48 })
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, -0.24, 0.02);
      accessory.add(collar);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), mainMat);
      bell.position.set(0, -0.28, -0.28);
      accessory.add(bell);
    }
  }
}

export function buildFirstPersonPaws() {
  const group = new THREE.Group();
  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xfffaff, roughness: 0.68 });
  const pinkPad = new THREE.MeshBasicMaterial({ color: 0xff9ec7 });
  const cuffMat = new THREE.MeshStandardMaterial({
    color: 0xff6fae,
    roughness: 0.45,
    emissive: 0x521230,
    emissiveIntensity: 0.25,
  });

  const makePaw = (x) => {
    const pawGroup = new THREE.Group();
    pawGroup.position.set(x, -0.35, -0.58);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), whiteFur);
    paw.scale.set(1.02, 0.72, 1.38);
    pawGroup.add(paw);

    // Deditos esponjosos
    [-0.045, 0, 0.045].forEach((tx, idx) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), whiteFur);
      toe.position.set(tx, -0.005, -0.11 - (idx === 1 ? 0.015 : 0));
      pawGroup.add(toe);
    });

    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), pinkPad);
    pad.position.set(0, 0.01, -0.11);
    pawGroup.add(pad);

    // Pulserita rosa sutil combinando con el moño
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.016, 8, 16), cuffMat);
    cuff.position.set(0, 0.005, 0.09);
    pawGroup.add(cuff);

    group.add(pawGroup);
    return pawGroup;
  };

  const leftPaw = makePaw(-0.27);
  const rightPaw = makePaw(0.27);
  return { group, leftPaw, rightPaw };
}

export function buildCookingStationMesh(gx, gz) {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a4826, roughness: 0.78 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4c2b16, roughness: 0.85 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x6b3228, roughness: 0.86 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97d45, metalness: 0.68, roughness: 0.32 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x292833, metalness: 0.62, roughness: 0.42 });

  // Base de fogón de ladrillo + mesón de madera
  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.82, 1.18), brickMat);
  hearthBase.position.y = 0.41;
  group.add(hearthBase);

  const ovenArch = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.42, 0.16),
    new THREE.MeshBasicMaterial({ color: 0xff6b24 })
  );
  ovenArch.position.set(0, 0.34, 0.56);
  group.add(ovenArch);

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 1.3), woodMat);
  top.position.y = 0.86;
  group.add(top);

  // Respaldo con repisa de especias y sartén colgante 3D
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.05, 0.1), darkWoodMat);
  backPanel.position.set(0, 1.42, -0.58);
  group.add(backPanel);

  const spiceShelf = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 0.24), woodMat);
  spiceShelf.position.set(0, 1.72, -0.45);
  group.add(spiceShelf);

  const jarHex = [0xff6b8b, 0xffd166, 0x7ef2b8, 0x99d6ff];
  jarHex.forEach((hex, idx) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.065, 0.18, 10),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.3 })
    );
    jar.position.set(-0.56 + idx * 0.24, 1.85, -0.44);
    group.add(jar);
  });

  // Sartén de cobre colgando del respaldo
  const hangPan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.05, 14), copperMat);
  hangPan.rotation.x = Math.PI / 2;
  hangPan.position.set(0.55, 1.44, -0.49);
  group.add(hangPan);
  const hangHandle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.03), ironMat);
  hangHandle.position.set(0.55, 1.62, -0.49);
  group.add(hangHandle);

  // Hornilla + Olla de cobre con caldo y cucharón 3D
  const stoveRing = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.44, 0.06, 16), ironMat);
  stoveRing.position.set(-0.18, 0.96, 0.04);
  group.add(stoveRing);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.29, 0.34, 16), copperMat);
  pot.position.set(-0.18, 1.18, 0.04);
  group.add(pot);

  const stew = new THREE.Mesh(
    new THREE.CircleGeometry(0.3, 14),
    new THREE.MeshStandardMaterial({ color: 0xffb35c, emissive: 0x7a3200, emissiveIntensity: 0.4 })
  );
  stew.rotation.x = -Math.PI / 2;
  stew.position.set(-0.18, 1.355, 0.04);
  group.add(stew);

  const ladle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 8), woodMat);
  ladle.position.set(-0.04, 1.44, 0.02);
  ladle.rotation.z = -0.42;
  group.add(ladle);

  // Tabla de picar con tomatito y cuchillo 3D a la derecha
  const cutBoard = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.42), woodMat);
  cutBoard.position.set(0.52, 0.96, 0.14);
  group.add(cutBoard);

  const tomato = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.35 })
  );
  tomato.position.set(0.45, 1.06, 0.16);
  group.add(tomato);

  const knifeBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.015, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xdbe2ef, metalness: 0.8, roughness: 0.2 })
  );
  knifeBlade.position.set(0.62, 0.995, 0.1);
  knifeBlade.rotation.y = 0.4;
  group.add(knifeBlade);

  // Llama viva bajo la olla
  const fire = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.32, 7),
    new THREE.MeshBasicMaterial({ color: 0xff8c2b })
  );
  fire.position.set(-0.18, 1.02, 0.04);
  group.add(fire);

  const warmLight = new THREE.PointLight(0xff9c42, 1.4, 12);
  warmLight.position.set(0, 1.7, 0.3);
  group.add(warmLight);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,180,95,0.85)'), transparent: true })
  );
  glow.scale.set(2.6, 2.6, 1);
  glow.position.y = 1.45;
  group.add(glow);

  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(16 * 3);
  for (let i = 0; i < 16; i++) {
    sPos[i * 3] = -0.18 + (Math.random() - 0.5) * 0.45;
    sPos[i * 3 + 1] = 1.42 + Math.random() * 1.15;
    sPos[i * 3 + 2] = 0.04 + (Math.random() - 0.5) * 0.45;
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

/**
 * Horno Especial de Recetas (aparece a partir del Nivel 6).
 * Horno abovedado de piedra púrpura y oro con chimenea y llama mágica dorada-fucsia.
 */
export function buildSpecialOvenMesh(gx, gz) {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3a204d, roughness: 0.72, metalness: 0.2 });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x562b6b, roughness: 0.62, metalness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x7c4a00,
    emissiveIntensity: 0.35,
    metalness: 0.78,
    roughness: 0.28,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x221c2e, metalness: 0.7, roughness: 0.38 });

  // Pedestal de piedra tallada
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.86, 1.4), stoneMat);
  base.position.y = 0.43;
  group.add(base);

  const counterTrim = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 1.54), goldMat);
  counterTrim.position.y = 0.88;
  group.add(counterTrim);

  // Cúpula abovedada del horno especial
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.82, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    domeMat
  );
  dome.scale.set(1.08, 0.96, 0.88);
  dome.position.set(0, 0.9, -0.05);
  group.add(dome);

  // Marco dorado del arco del horno + brasas mágicas
  const archRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 18, Math.PI), goldMat);
  archRing.position.set(0, 0.95, 0.62);
  group.add(archRing);

  const firebox = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 14, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0xff9a3c })
  );
  firebox.position.set(0, 0.95, 0.63);
  group.add(firebox);

  // Chimenea de cobre y oro
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.95, 12), ironMat);
  chimney.position.set(0, 1.98, -0.18);
  group.add(chimney);

  const chimneyCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 12), goldMat);
  chimneyCap.position.set(0, 2.54, -0.18);
  group.add(chimneyCap);

  // Emblema dorado flotante de recetas especiales
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), goldMat);
  crest.position.set(0, 2.86, 0.05);
  group.add(crest);

  // Llama mágica dentro del arco
  const fire = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.36, 7),
    new THREE.MeshBasicMaterial({ color: 0xffd166 })
  );
  fire.position.set(0, 1.12, 0.54);
  group.add(fire);

  const warmLight = new THREE.PointLight(0xffb85c, 1.75, 14);
  warmLight.position.set(0, 1.85, 0.6);
  group.add(warmLight);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,150,235,0.88)'), transparent: true })
  );
  glow.scale.set(3.0, 3.0, 1);
  glow.position.y = 1.65;
  group.add(glow);

  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(18 * 3);
  for (let i = 0; i < 18; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 0.42;
    sPos[i * 3 + 1] = 2.4 + Math.random() * 1.1;
    sPos[i * 3 + 2] = -0.18 + (Math.random() - 0.5) * 0.42;
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const steam = new THREE.Points(
    sGeo,
    new THREE.PointsMaterial({ color: 0xffe8a3, size: 0.18, transparent: true, opacity: 0.78 })
  );
  group.add(steam);

  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return { group, fire, steam };
}

export function buildEnemyMesh(gx, gz, key, isBoss) {
  const group = new THREE.Group();
  const sc = isBoss ? 1.25 : 0.92;
  const colors = ENEMY_VISUALS[key] || ENEMY_VISUALS.celos;

  const figure = new THREE.Group();
  figure.scale.setScalar(sc);
  group.add(figure);

  const mainMat = new THREE.MeshStandardMaterial({
    color: colors.main,
    emissive: new THREE.Color(colors.main).multiplyScalar(0.42),
    emissiveIntensity: 0.65,
    roughness: 0.38,
    metalness: 0.34,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colors.main).multiplyScalar(0.45),
    emissive: new THREE.Color(colors.main).multiplyScalar(0.16),
    emissiveIntensity: 0.42,
    roughness: 0.58,
    metalness: 0.24,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: colors.eye,
    emissive: colors.eye,
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.32,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: colors.eye });

  const animParts = {
    key,
    isBoss,
    figure,
    head: null,
    leftArm: null,
    rightArm: null,
    leftLeg: null,
    rightLeg: null,
    orbitGroup: null,
    auraWisps: null,
    core: null,
    crest: null,
    threatRing: null,
    innerThreatRing: null,
  };

  if (key === 'celos') {
    // Imp / diablillo felino de los celos con capa, cuernos y garras
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.15, 7), darkMat);
    cloak.position.y = 0.85;
    figure.add(cloak);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), mainMat);
    torso.scale.set(1.05, 1.0, 0.9);
    torso.position.set(0, 1.18, 0.04);
    figure.add(torso);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.72, 0.1);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), mainMat);
    head.scale.set(1.08, 0.92, 0.96);
    headGroup.add(head);

    // Orejas-cuernos puntiagudos verdes
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 5), mainMat);
      horn.position.set(side * 0.28, 0.42, -0.02);
      horn.rotation.z = side * -0.42;
      horn.rotation.x = 0.15;
      headGroup.add(horn);

      const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 5), accentMat);
      hornTip.position.set(side * 0.39, 0.66, 0.02);
      hornTip.rotation.z = side * -0.45;
      headGroup.add(hornTip);

      // Ojos rasgados y ceño fruncido
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), eyeMat);
      eye.position.set(side * 0.16, 0.05, 0.38);
      eye.rotation.z = side * -0.28;
      headGroup.add(eye);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.08), darkMat);
      brow.position.set(side * 0.16, 0.13, 0.39);
      brow.rotation.z = side * -0.35;
      headGroup.add(brow);
    });

    // Sonrisa afilada brillante
    const grin = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 12, Math.PI), eyeMat);
    grin.rotation.z = Math.PI;
    grin.position.set(0, -0.07, 0.38);
    headGroup.add(grin);

    // Brazos con garras hacia adelante
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.46, 1.32, 0.08);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.52, 8), darkMat);
      upper.rotation.x = 0.78;
      upper.rotation.z = side * -0.25;
      upper.position.set(side * 0.1, -0.14, 0.2);
      armPivot.add(upper);

      [-0.06, 0, 0.06].forEach((cx) => {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.18, 4), accentMat);
        claw.rotation.x = Math.PI / 2 + 0.3;
        claw.position.set(side * 0.16 + cx, -0.26, 0.48);
        armPivot.add(claw);
      });
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });

    // Cola con púa atrás
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.65, 5), accentMat);
    tail.rotation.x = -0.9;
    tail.position.set(0, 0.9, -0.52);
    figure.add(tail);
  } else if (key === 'vacio') {
    // Espectro encapuchado con torso hueco y núcleo espiral flotante
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.66, 1.35, 9, 1, true), darkMat);
    robe.material.side = THREE.DoubleSide;
    robe.position.y = 0.88;
    figure.add(robe);

    // Flecos flotantes de la túnica
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const tatter = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 4), mainMat);
      tatter.rotation.x = Math.PI;
      tatter.position.set(Math.cos(ang) * 0.52, 0.26, Math.sin(ang) * 0.52);
      figure.add(tatter);
    }

    // Marco hueco del pecho + núcleo brillante giratorio
    const voidRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 10, 18), mainMat);
    voidRing.position.set(0, 1.38, 0.06);
    figure.add(voidRing);

    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 1.38, 0.06);
    const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
    coreGroup.add(coreGem);
    const coreHalo = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 6, 16), eyeMat);
    coreHalo.rotation.x = Math.PI / 3;
    coreGroup.add(coreHalo);
    figure.add(coreGroup);
    animParts.core = coreGroup;

    // Capucha fantasmal
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.98, 0.02);
    figure.add(headGroup);
    animParts.head = headGroup;

    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.72, 10), mainMat);
    hood.position.y = 0.14;
    headGroup.add(hood);

    const faceVoid = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0x07050d })
    );
    faceVoid.position.set(0, -0.02, 0.15);
    headGroup.add(faceVoid);

    [-0.1, 0.1].forEach((ox) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
      eye.position.set(ox, -0.01, 0.37);
      headGroup.add(eye);
    });

    // Mangas/brazos espectrales largos
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.44, 1.62, 0.05);
      const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.72, 7), mainMat);
      sleeve.rotation.z = side * 0.35;
      sleeve.rotation.x = 0.45;
      sleeve.position.set(side * 0.14, -0.26, 0.16);
      armPivot.add(sleeve);

      const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), accentMat);
      wisp.position.set(side * 0.24, -0.54, 0.34);
      armPivot.add(wisp);

      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'duda') {
    // Espectro enmascarado de la duda con signo '?' 3D flotando sobre su cabeza
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.32, 8), mainMat);
    cloak.position.y = 0.94;
    figure.add(cloak);

    // Cuello de bufón/sombra
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const frill = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 4), darkMat);
      frill.position.set(Math.cos(ang) * 0.34, 1.48, Math.sin(ang) * 0.34);
      frill.rotation.z = -Math.cos(ang) * 0.85;
      frill.rotation.x = Math.sin(ang) * 0.85;
      figure.add(frill);
    }

    // Cabeza con máscara inclinada
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.82, 0.05);
    headGroup.rotation.z = 0.12;
    figure.add(headGroup);
    animParts.head = headGroup;

    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), darkMat);
    headGroup.add(hood);

    const mask = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xcfe0ff, roughness: 0.35 })
    );
    mask.scale.set(0.95, 1.12, 0.55);
    mask.position.set(0, -0.02, 0.24);
    headGroup.add(mask);

    // Ojos asimétricos inquisitivos
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), eyeMat);
    leftEye.position.set(-0.11, 0.04, 0.4);
    headGroup.add(leftEye);

    const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.06), eyeMat);
    rightEye.position.set(0.12, 0.06, 0.4);
    rightEye.rotation.z = -0.18;
    headGroup.add(rightEye);

    // Signo de interrogación '?' esculpido flotando sobre la cabeza
    const qGroup = new THREE.Group();
    qGroup.position.set(0, 2.55, 0.05);
    const qCurve = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 8, 14, Math.PI * 1.45), accentMat);
    qCurve.rotation.z = -0.35;
    qCurve.position.y = 0.16;
    qGroup.add(qCurve);
    const qStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.22, 8), accentMat);
    qStem.position.set(0.02, -0.04, 0);
    qGroup.add(qStem);
    const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), eyeMat);
    qDot.position.set(0.02, -0.24, 0);
    qGroup.add(qDot);
    figure.add(qGroup);
    animParts.crest = qGroup;

    // Manos flotantes (una pensativa cerca del mentón, otra señalando)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.5, 1.44, 0.2);
    const handL = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
    handL.scale.set(0.9, 1.2, 0.7);
    leftArm.add(handL);
    figure.add(leftArm);
    animParts.leftArm = leftArm;

    const rightArm = new THREE.Group();
    rightArm.position.set(0.42, 1.56, 0.34);
    const handR = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
    handR.scale.set(0.9, 1.2, 0.7);
    rightArm.add(handR);
    figure.add(rightArm);
    animParts.rightArm = rightArm;

    // Orbes de duda orbitando
    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.4;
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), eyeMat);
      orb.position.set(Math.cos(ang) * 0.88, (i - 1) * 0.18, Math.sin(ang) * 0.88);
      orbitGroup.add(orb);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;
  } else if (key === 'silencio') {
    // Centinela acorazado de cristal helado con boca sellada
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0x265c87,
      emissive: 0x0b2a42,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.45,
      flatShading: true,
    });

    const lowerBody = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.95, 6), darkMat);
    lowerBody.rotation.x = Math.PI;
    lowerBody.position.y = 0.74;
    figure.add(lowerBody);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.3, 0.82, 6), iceMat);
    chest.position.y = 1.48;
    figure.add(chest);

    // Hombreras cristalinas afiladas
    [-1, 1].forEach((side) => {
      const pauldron = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), iceMat);
      pauldron.scale.set(1.25, 0.75, 0.9);
      pauldron.position.set(side * 0.56, 1.78, 0);
      pauldron.rotation.z = side * 0.35;
      figure.add(pauldron);
    });

    // Yelmo cristalino con visor y barra sellada sobre la boca
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.15, 0.04);
    figure.add(headGroup);
    animParts.head = headGroup;

    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.58, 6), iceMat);
    headGroup.add(helm);

    const crestSpike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 4), accentMat);
    crestSpike.position.set(0, 0.42, 0);
    headGroup.add(crestSpike);

    [-0.12, 0.12].forEach((ox) => {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.042, 0.06), eyeMat);
      slit.position.set(ox, 0.06, 0.28);
      headGroup.add(slit);
    });

    // Barra helada sellando la boca (símbolo del Silencio)
    const sealBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.055, 0.08), accentMat);
    sealBar.position.set(0, -0.1, 0.29);
    headGroup.add(sealBar);

    // Guanteletes flotantes de hielo
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.68, 1.45, 0.18);
      const gauntlet = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), iceMat);
      gauntlet.scale.set(0.75, 1.55, 0.75);
      armPivot.add(gauntlet);
      const crystalTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 4), accentMat);
      crystalTip.rotation.x = Math.PI;
      crystalTip.position.y = -0.34;
      armPivot.add(crystalTip);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });

    // Fragmentos de escarcha orbitando
    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.45;
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), accentMat);
      shard.scale.set(0.6, 1.8, 0.6);
      shard.position.set(Math.cos(ang) * 0.98, Math.sin(i * 1.5) * 0.22, Math.sin(ang) * 0.98);
      orbitGroup.add(shard);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;
  } else if (key === 'rabia') {
    // La Ira Ardiente: espectro volcánico con cuernos de fuego, pecho de magma y puños llameantes
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.34, 1.05, 7), mainMat);
    torso.position.y = 1.32;
    figure.add(torso);

    const flameSkirt = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.72, 7), darkMat);
    flameSkirt.rotation.x = Math.PI;
    flameSkirt.position.y = 0.56;
    figure.add(flameSkirt);

    const magmaCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), accentMat);
    magmaCore.position.set(0, 1.4, 0.44);
    figure.add(magmaCore);
    animParts.core = magmaCore;

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.02, 0.08);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), mainMat);
    headGroup.add(head);

    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.65, 5), accentMat);
      horn.position.set(side * 0.34, 0.36, 0);
      horn.rotation.z = side * -0.58;
      headGroup.add(horn);

      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.075, 0.06), eyeMat);
      eye.position.set(side * 0.14, 0.05, 0.34);
      eye.rotation.z = side * -0.32;
      headGroup.add(eye);
    });

    // Puños volcánicos pesados
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.64, 1.54, 0.12);
      const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), darkMat);
      armPivot.add(shoulder);
      const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), accentMat);
      fist.position.set(side * 0.14, -0.45, 0.25);
      armPivot.add(fist);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });

    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.5;
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const ember = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 4), accentMat);
      ember.position.set(Math.cos(ang) * 0.95, Math.sin(i * 2) * 0.25, Math.sin(ang) * 0.95);
      orbitGroup.add(ember);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;
  } else if (key === 'miedo') {
    // El Miedo Nocturno: criatura arácnida de múltiples ojos brillantes y zarcillos oscuros
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 14), mainMat);
    body.scale.set(0.95, 1.15, 0.92);
    body.position.set(0, 1.32, 0);
    figure.add(body);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.55, 0.22);
    figure.add(headGroup);
    animParts.head = headGroup;

    // 6 ojos amarillos brillantes en racimo
    [
      [-0.18, 0.14, 0.34, 0.085],
      [0.18, 0.14, 0.34, 0.085],
      [-0.28, -0.02, 0.28, 0.055],
      [0.28, -0.02, 0.28, 0.055],
      [-0.08, 0.28, 0.3, 0.048],
      [0.08, 0.28, 0.3, 0.048],
    ].forEach(([ex, ey, ez, r]) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), eyeMat);
      eye.position.set(ex, ey, ez);
      headGroup.add(eye);
    });

    // 4 patas-zarcillos sombríos arqueados desde la espalda
    [-1, 1].forEach((side) => {
      [0.2, -0.22].forEach((yOff, idx) => {
        const tendril = new THREE.Group();
        tendril.position.set(side * 0.38, 1.48 + yOff, -0.18);
        const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.65, 6), darkMat);
        seg1.rotation.z = side * -0.95;
        seg1.position.set(side * 0.28, 0.22, 0);
        tendril.add(seg1);
        const seg2 = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.72, 5), accentMat);
        seg2.rotation.z = side * 0.4;
        seg2.rotation.x = Math.PI;
        seg2.position.set(side * 0.64, -0.04, 0.12);
        tendril.add(seg2);
        figure.add(tendril);
        if (idx === 0) {
          if (side < 0) animParts.leftArm = tendril;
          else animParts.rightArm = tendril;
        }
      });
    });
  } else if (key === 'culpa') {
    // La Culpa Pesada: espectro encadenado cargando grilletes y un orbe pesado de bronce
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.64, 1.52, 8), darkMat);
    robe.position.y = 0.96;
    figure.add(robe);

    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), mainMat);
    shoulders.scale.set(1.22, 0.76, 0.92);
    shoulders.position.set(0, 1.62, 0.04);
    figure.add(shoulders);

    // Cadenas cruzadas brillantes alrededor del cuerpo
    const chain1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 18), accentMat);
    chain1.position.set(0, 1.38, 0.05);
    chain1.rotation.set(0.55, 0.2, 0.6);
    figure.add(chain1);

    const chain2 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.045, 8, 18), accentMat);
    chain2.position.set(0, 1.36, 0.05);
    chain2.rotation.set(-0.55, -0.2, -0.6);
    figure.add(chain2);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.98, 0.16);
    headGroup.rotation.x = 0.24;
    figure.add(headGroup);
    animParts.head = headGroup;

    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.68, 8), mainMat);
    hood.position.y = 0.12;
    headGroup.add(hood);

    [-0.12, 0.12].forEach((ox) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
      eye.position.set(ox, -0.02, 0.28);
      headGroup.add(eye);
    });

    // Brazos con grilletes + esfera pesada colgando
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.52, 1.56, 0.14);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.56, 8), darkMat);
      arm.position.set(0, -0.25, 0.12);
      arm.rotation.x = 0.4;
      armPivot.add(arm);

      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 6, 12), accentMat);
      shackle.position.set(0, -0.48, 0.22);
      armPivot.add(shackle);

      if (side > 0) {
        const heavyBall = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mainMat);
        heavyBall.position.set(0.12, -0.78, 0.24);
        armPivot.add(heavyBall);
      }

      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'nostalgia') {
    // La Nostalgia Rota: fantasma con reloj de arena dorado en el torso y halo de reloj atrás
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.12, 9), darkMat);
    skirt.position.y = 0.78;
    figure.add(skirt);

    // Reloj de arena en el torso
    const topCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 8), accentMat);
    topCone.rotation.x = Math.PI;
    topCone.position.set(0, 1.58, 0.04);
    figure.add(topCone);

    const botCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 8), accentMat);
    botCone.position.set(0, 1.2, 0.04);
    figure.add(botCone);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), eyeMat);
    core.position.set(0, 1.39, 0.06);
    figure.add(core);
    animParts.core = core;

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.02, 0.05);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), mainMat);
    headGroup.add(head);

    [-0.12, 0.12].forEach((ox) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
      eye.position.set(ox, 0.02, 0.31);
      headGroup.add(eye);
    });

    // Halo de reloj antiguo girando atrás
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, 1.9, -0.28);
    const dial = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 8, 24), accentMat);
    orbitGroup.add(dial);
    const hand1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.04), eyeMat);
    hand1.position.y = 0.24;
    orbitGroup.add(hand1);
    const hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.04), eyeMat);
    hand2.position.x = 0.16;
    orbitGroup.add(hand2);
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;

    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.48, 1.62, 0.08);
      const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65, 6), mainMat);
      sleeve.rotation.z = side * 0.32;
      sleeve.position.set(side * 0.12, -0.22, 0.14);
      armPivot.add(sleeve);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'orgullo') {
    // El Orgullo Helado: caballero espectral alto con máscara dorada altiva y lanza luminosa
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf7d674,
      emissive: 0x6b500c,
      emissiveIntensity: 0.4,
      metalness: 0.72,
      roughness: 0.25,
    });

    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.58, 1.48, 8), darkMat);
    robe.position.y = 1.02;
    figure.add(robe);

    const armor = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.34, 0.72, 6), mainMat);
    armor.position.y = 1.72;
    figure.add(armor);

    [-1, 1].forEach((side) => {
      const pauldron = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 5), goldMat);
      pauldron.position.set(side * 0.52, 1.98, 0);
      pauldron.rotation.z = side * -0.9;
      figure.add(pauldron);
    });

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.34, 0.04);
    figure.add(headGroup);
    animParts.head = headGroup;

    const tallHelm = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.82, 6), mainMat);
    tallHelm.position.y = 0.2;
    headGroup.add(tallHelm);

    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.14), goldMat);
    mask.position.set(0, -0.02, 0.24);
    headGroup.add(mask);

    [-0.09, 0.09].forEach((ox) => {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.05), darkMat);
      slit.position.set(ox, 0.04, 0.32);
      headGroup.add(slit);
    });

    // Brazo izquierdo con escudo y derecho con lanza alta
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.56, 1.75, 0.14);
    const shield = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldMat);
    shield.scale.set(0.35, 1.45, 0.9);
    leftArm.add(shield);
    figure.add(leftArm);
    animParts.leftArm = leftArm;

    const rightArm = new THREE.Group();
    rightArm.position.set(0.62, 1.65, 0.18);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 2.25, 8), goldMat);
    rightArm.add(shaft);
    const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 4), eyeMat);
    spearTip.position.y = 1.24;
    rightArm.add(spearTip);
    figure.add(rightArm);
    animParts.rightArm = rightArm;
  } else if (key === 'desvelo') {
    // El Desvelo: búho espectral nocturno con ojos hipnóticos gigantes y alas de niebla
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 14), mainMat);
    body.scale.set(0.92, 1.28, 0.88);
    body.position.set(0, 1.28, 0);
    figure.add(body);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.88, 0.06);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 14), mainMat);
    head.scale.set(1.08, 0.92, 0.94);
    headGroup.add(head);

    [-1, 1].forEach((side) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 4), darkMat);
      tuft.position.set(side * 0.28, 0.34, 0);
      tuft.rotation.z = side * -0.4;
      headGroup.add(tuft);

      // Ojos gigantes concéntricos hipnóticos
      const eyeRing = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), eyeMat);
      eyeRing.scale.set(1, 1, 0.55);
      eyeRing.position.set(side * 0.17, 0.04, 0.34);
      headGroup.add(eyeRing);

      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.062, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x091324 })
      );
      pupil.position.set(side * 0.17, 0.04, 0.41);
      headGroup.add(pupil);
    });

    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.18, 4),
      new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.35 })
    );
    beak.rotation.x = Math.PI / 2 + 0.3;
    beak.position.set(0, -0.08, 0.42);
    headGroup.add(beak);

    // Alas espectrales que aletean
    [-1, 1].forEach((side) => {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * 0.44, 1.48, -0.02);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.34, 0.08), darkMat);
      wing.position.set(side * 0.36, -0.04, 0);
      wing.rotation.z = side * -0.22;
      wingPivot.add(wing);
      const featherGlow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 4), accentMat);
      featherGlow.rotation.z = side * -Math.PI / 2;
      featherGlow.position.set(side * 0.78, -0.14, 0);
      wingPivot.add(featherGlow);
      figure.add(wingPivot);
      if (side < 0) animParts.leftArm = wingPivot;
      else animParts.rightArm = wingPivot;
    });
  } else if (key === 'desconfianza') {
    // La Desconfianza: fantasma de máscara partida (luz/sombra) rodeado de ojos vigilantes
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.45, 9), darkMat);
    cloak.position.y = 0.96;
    figure.add(cloak);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.9, 0.06);
    figure.add(headGroup);
    animParts.head = headGroup;

    const paleMat = new THREE.MeshStandardMaterial({ color: 0xe6deff, roughness: 0.35 });
    const leftMask = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 14, 12, Math.PI, Math.PI),
      paleMat
    );
    headGroup.add(leftMask);
    const rightMask = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 14, 12, 0, Math.PI),
      mainMat
    );
    headGroup.add(rightMask);

    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), darkMat);
    eyeL.position.set(-0.13, 0.04, 0.32);
    headGroup.add(eyeL);
    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.055, 0.06), eyeMat);
    eyeR.position.set(0.13, 0.04, 0.33);
    eyeR.rotation.z = -0.22;
    headGroup.add(eyeR);

    // Ojos flotantes vigilantes orbitando alrededor
    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.65;
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const orbEye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), darkMat);
      orbEye.position.set(Math.cos(ang) * 0.85, Math.sin(i * 1.6) * 0.16, Math.sin(ang) * 0.85);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
      pupil.position.z = 0.09;
      orbEye.add(pupil);
      orbitGroup.add(orbEye);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;

    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.48, 1.5, 0.12);
      const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 6), mainMat);
      sleeve.rotation.z = side * 0.35;
      sleeve.position.set(side * 0.12, -0.22, 0.14);
      armPivot.add(sleeve);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'distancia') {
    // La Distancia: silueta alta partida por una brecha luminosa con manos estiradas
    const lowerHalf = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.92, 8), darkMat);
    lowerHalf.position.y = 0.66;
    figure.add(lowerHalf);

    // Brecha luminosa flotante entre la mitad inferior y superior
    const riftRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 8, 20), accentMat);
    riftRing.rotation.x = Math.PI / 2;
    riftRing.position.y = 1.24;
    figure.add(riftRing);
    animParts.core = riftRing;

    const upperHalf = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.68, 8), mainMat);
    upperHalf.position.y = 1.68;
    figure.add(upperHalf);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.26, 0.04);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), mainMat);
    head.scale.set(0.92, 1.15, 0.92);
    headGroup.add(head);

    [-0.12, 0.12].forEach((ox) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
      eye.position.set(ox, 0.02, 0.3);
      headGroup.add(eye);
    });

    // Brazos alargados que se estiran sin tocarse
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.46, 1.72, 0.12);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.95, 7), mainMat);
      arm.rotation.x = 1.05;
      arm.rotation.z = side * -0.25;
      arm.position.set(side * 0.18, -0.14, 0.36);
      armPivot.add(arm);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), accentMat);
      hand.position.set(side * 0.3, -0.34, 0.72);
      armPivot.add(hand);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'inseguridad') {
    // La Inseguridad: espectro sosteniendo un espejo agrietado rodeado de esquirlas de espejo
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.32, 8), darkMat);
    cloak.position.y = 0.88;
    figure.add(cloak);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.78, 0.06);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), mainMat);
    headGroup.add(head);

    [-0.12, 0.12].forEach((ox) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), eyeMat);
      eye.scale.set(0.9, 1.2, 0.65);
      eye.position.set(ox, 0.02, 0.32);
      headGroup.add(eye);
    });

    // Espejo de mano brillante frente al torso
    const mirrorFrame = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 18), accentMat);
    mirrorFrame.position.set(0, 1.26, 0.44);
    figure.add(mirrorFrame);
    const mirrorGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.25, 16),
      new THREE.MeshStandardMaterial({ color: 0xd8e4ff, metalness: 0.85, roughness: 0.12 })
    );
    mirrorGlass.position.set(0, 1.26, 0.45);
    figure.add(mirrorGlass);

    // Esquirlas de espejo orbitando
    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.45;
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const shard = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.28, 3),
        new THREE.MeshStandardMaterial({ color: 0xffe4f5, metalness: 0.75, roughness: 0.15 })
      );
      shard.position.set(Math.cos(ang) * 0.88, Math.sin(i * 1.4) * 0.22, Math.sin(ang) * 0.88);
      orbitGroup.add(shard);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;

    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.42, 1.38, 0.18);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.45, 7), mainMat);
      arm.rotation.z = side * 0.65;
      arm.rotation.x = 0.65;
      armPivot.add(arm);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'rencor') {
    // El Rencor: sombra envuelta en enredaderas de espinas carmesí
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.45, 8), darkMat);
    robe.position.y = 0.94;
    figure.add(robe);

    // Enredaderas espinosas alrededor del cuerpo
    [0.9, 1.35].forEach((vy, idx) => {
      const vine = new THREE.Mesh(new THREE.TorusGeometry(0.48 - idx * 0.08, 0.045, 8, 18), accentMat);
      vine.position.y = vy;
      vine.rotation.x = Math.PI / 2 + (idx === 0 ? 0.22 : -0.22);
      figure.add(vine);
      for (let t = 0; t < 6; t++) {
        const ang = (t / 6) * Math.PI * 2;
        const thorn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 4), eyeMat);
        thorn.position.set(Math.cos(ang) * (0.52 - idx * 0.08), vy, Math.sin(ang) * (0.52 - idx * 0.08));
        thorn.rotation.z = -Math.cos(ang) * 1.1;
        thorn.rotation.x = Math.sin(ang) * 1.1;
        figure.add(thorn);
      }
    });

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.92, 0.06);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), mainMat);
    headGroup.add(head);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.065, 0.06), eyeMat);
      eye.position.set(side * 0.14, 0.04, 0.33);
      eye.rotation.z = side * -0.3;
      headGroup.add(eye);

      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.54, 1.54, 0.12);
      const gauntlet = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 5), mainMat);
      gauntlet.rotation.x = 0.85;
      gauntlet.position.set(side * 0.1, -0.15, 0.22);
      armPivot.add(gauntlet);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 4), eyeMat);
      spike.rotation.x = Math.PI / 2;
      spike.position.set(side * 0.12, -0.28, 0.52);
      armPivot.add(spike);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'rutina') {
    // La Rutina Gris: autómata espectral en forma de reloj/péndulo monótono
    const bodyBox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.12, 0.52), mainMat);
    bodyBox.position.y = 1.24;
    figure.add(bodyBox);

    // Péndulo que oscila de lado a lado frente al torso
    const pendulum = new THREE.Group();
    pendulum.position.set(0, 1.62, 0.3);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.68, 6), accentMat);
    rod.position.y = -0.34;
    pendulum.add(rod);
    const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), eyeMat);
    bob.rotation.x = Math.PI / 2;
    bob.position.y = -0.7;
    pendulum.add(bob);
    figure.add(pendulum);
    animParts.core = pendulum;

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.08, 0.02);
    figure.add(headGroup);
    animParts.head = headGroup;

    const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.5), darkMat);
    headGroup.add(headBox);

    [-0.16, 0.16].forEach((ox) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.05), eyeMat);
      eye.position.set(ox, 0.04, 0.26);
      headGroup.add(eye);
    });

    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.55, 1.56, 0.04);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.18), darkMat);
      arm.position.y = -0.3;
      armPivot.add(arm);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'soledad') {
    // JEFE FINAL: La Soledad — Soberana espectral coronada con lágrimas luminosas y manto real
    const royalMantle = new THREE.Mesh(new THREE.ConeGeometry(0.84, 1.75, 10), darkMat);
    royalMantle.position.y = 1.02;
    figure.add(royalMantle);

    // Puntas del manto flotante
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const hem = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.5, 4), mainMat);
      hem.rotation.x = Math.PI;
      hem.position.set(Math.cos(ang) * 0.68, 0.28, Math.sin(ang) * 0.68);
      figure.add(hem);
    }

    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.85, 10), mainMat);
    bodice.position.y = 1.65;
    figure.add(bodice);

    // Cuello real alto y hombreras oscuras
    const highCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.36, 0.5, 10, 1, true, Math.PI * 0.55, Math.PI * 0.9),
      darkMat
    );
    highCollar.material.side = THREE.DoubleSide;
    highCollar.position.set(0, 2.08, -0.08);
    figure.add(highCollar);

    [-1, 1].forEach((side) => {
      const shoulder = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 5), mainMat);
      shoulder.position.set(side * 0.54, 2.0, 0);
      shoulder.rotation.z = side * -0.82;
      figure.add(shoulder);
    });

    // Corazón sombrío en el pecho
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accentMat);
    core.position.set(0, 1.68, 0.44);
    figure.add(core);
    animParts.core = core;

    // Cabeza regia con corona de 5 puntas y lágrimas de luz
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.34, 0.06);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), mainMat);
    head.scale.set(0.96, 1.08, 0.95);
    headGroup.add(head);

    // Corona real brillante
    const crownGroup = new THREE.Group();
    crownGroup.position.y = 0.42;
    const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 18), accentMat);
    crownBand.rotation.x = Math.PI / 2;
    crownGroup.add(crownBand);

    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + Math.PI / 2;
      const isCenter = i === 0;
      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(0.065, isCenter ? 0.38 : 0.26, 4),
        accentMat
      );
      spire.position.set(Math.cos(ang) * 0.3, isCenter ? 0.18 : 0.12, Math.sin(ang) * 0.3);
      crownGroup.add(spire);
    }
    headGroup.add(crownGroup);
    animParts.crest = crownGroup;

    // Ojos magenta penetrantes + lágrimas violeta
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), eyeMat);
      eye.scale.set(1.15, 0.85, 0.6);
      eye.position.set(side * 0.15, 0.04, 0.37);
      headGroup.add(eye);

      const tear = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.04, 0.26, 6),
        new THREE.MeshBasicMaterial({ color: 0xb982ff })
      );
      tear.position.set(side * 0.15, -0.14, 0.37);
      headGroup.add(tear);
    });

    // Brazos espectrales extendidos con garras largas
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.58, 1.92, 0.08);

      const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.86, 7), darkMat);
      sleeve.rotation.z = side * 0.48;
      sleeve.rotation.x = 0.55;
      sleeve.position.set(side * 0.22, -0.26, 0.24);
      armPivot.add(sleeve);

      [-0.07, 0, 0.07].forEach((cx) => {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.26, 4), accentMat);
        claw.rotation.x = Math.PI / 2 + 0.35;
        claw.position.set(side * 0.42 + cx, -0.44, 0.56);
        armPivot.add(claw);
      });

      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });

    // Alas de sombras reales detrás de los hombros de La Soledad
    [-1, 1].forEach((side) => {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(side * 0.48, 1.98, -0.26);
      for (let w = 0; w < 3; w++) {
        const feather = new THREE.Mesh(
          new THREE.ConeGeometry(0.16 - w * 0.025, 0.92 - w * 0.14, 4),
          w === 0 ? mainMat : darkMat
        );
        feather.rotation.z = side * -(0.85 + w * 0.34);
        feather.rotation.x = -0.18;
        feather.position.set(side * (0.36 + w * 0.12), 0.16 - w * 0.22, -w * 0.05);
        wingGroup.add(feather);
      }
      const tipGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), accentMat);
      tipGem.position.set(side * 0.82, 0.32, -0.08);
      wingGroup.add(tipGem);
      figure.add(wingGroup);
    });

    // Halo rotatorio de fragmentos sombríos detrás de la espalda
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, 1.9, -0.35);
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.02, 0.038, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xc97aff, transparent: true, opacity: 0.86 })
    );
    orbitGroup.add(haloRing);
    const innerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.024, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xff73a8, transparent: true, opacity: 0.78 })
    );
    orbitGroup.add(innerHalo);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(i % 2 === 0 ? 0.14 : 0.09, 0), accentMat);
      gem.position.set(Math.cos(ang) * 1.02, Math.sin(ang) * 1.02, 0);
      orbitGroup.add(gem);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;
  } else if (key === 'robinson') {
    // Perro Callejero Robinson: perro rudo con pañuelo rojo, collar de púas, orejas caídas y colmillo
    const furBrown = new THREE.MeshStandardMaterial({ color: 0x9c5e2f, roughness: 0.72 });
    const furTan = new THREE.MeshStandardMaterial({ color: 0xd9a26a, roughness: 0.72 });
    const furDark = new THREE.MeshStandardMaterial({ color: 0x522e14, roughness: 0.78 });
    const bandanaMat = new THREE.MeshStandardMaterial({
      color: 0xd92638,
      emissive: 0x5c0a12,
      emissiveIntensity: 0.35,
      roughness: 0.45,
    });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0x22202b, roughness: 0.5 });
    const spikeMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf5, metalness: 0.7, roughness: 0.25 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.3 });

    // Torso ancho y musculoso + pechera canela
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.92, 12), furBrown);
    torso.position.set(0, 1.1, 0);
    figure.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), furTan);
    belly.scale.set(0.9, 1.15, 0.65);
    belly.position.set(0, 1.05, 0.22);
    figure.add(belly);

    // Pañuelo callejero rojo + collar con púas
    const bandana = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.48, 4), bandanaMat);
    bandana.rotation.x = Math.PI;
    bandana.position.set(0, 1.38, 0.34);
    figure.add(bandana);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.065, 8, 20), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.54, 0.04);
    figure.add(collar);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 4), spikeMat);
      spike.position.set(Math.cos(a) * 0.41, 1.54, Math.sin(a) * 0.41 + 0.04);
      spike.rotation.z = -Math.cos(a) * 1.4;
      spike.rotation.x = Math.sin(a) * 1.4;
      figure.add(spike);
    }

    // Cabeza de perro callejero con hocico fuerte, colmillo y ceño rudo
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.92, 0.12);
    figure.add(headGroup);
    animParts.head = headGroup;

    const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.54, 0.58), furBrown);
    headGroup.add(cranium);

    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), furDark);
    patch.scale.set(1.1, 0.9, 0.45);
    patch.position.set(-0.16, 0.06, 0.26);
    headGroup.add(patch);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.38), furTan);
    snout.position.set(0, -0.1, 0.36);
    headGroup.add(snout);

    const dogNose = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), noseMat);
    dogNose.scale.set(1.2, 0.85, 0.9);
    dogNose.position.set(0, -0.02, 0.56);
    headGroup.add(dogNose);

    // Colmillo callejero sobresaliendo
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.14, 4), spikeMat);
    fang.position.set(0.1, -0.16, 0.5);
    headGroup.add(fang);

    // Orejas caídas asimétricas
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.18, side < 0 ? 0.36 : 0.28, 0.12), furDark);
      ear.position.set(side * 0.35, 0.08, 0.02);
      ear.rotation.z = side * 0.32;
      headGroup.add(ear);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), eyeMat);
      eye.position.set(side * 0.16, 0.07, 0.29);
      headGroup.add(eye);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.08), furDark);
      brow.position.set(side * 0.16, 0.15, 0.31);
      brow.rotation.z = side * -0.25;
      headGroup.add(brow);
    });

    // Brazos fuertes callejeros con brazaletes con púas y chaleco de cuero
    const vestMat = new THREE.MeshStandardMaterial({ color: 0x221926, roughness: 0.48, metalness: 0.25 });
    const vestBack = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.42, 0.78, 10, 1, true, Math.PI * 0.2, Math.PI * 1.6), vestMat);
    vestBack.material.side = THREE.DoubleSide;
    vestBack.position.set(0, 1.12, -0.02);
    figure.add(vestBack);

    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.54, 1.4, 0.06);
      const shoulderPad = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), vestMat);
      armPivot.add(shoulderPad);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.62, 8), furBrown);
      arm.position.y = -0.28;
      armPivot.add(arm);
      const wristBand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 10), collarMat);
      wristBand.position.y = -0.46;
      armPivot.add(wristBand);
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), furTan);
      fist.position.set(0, -0.58, 0.06);
      armPivot.add(fist);
      const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.08), spikeMat);
      knuckle.position.set(0, -0.58, 0.17);
      armPivot.add(knuckle);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });

    // Cola gruesa levantada atrás
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.55, 7), furDark);
    tail.rotation.x = -0.8;
    tail.position.set(0, 0.96, -0.46);
    figure.add(tail);
  } else if (key === 'luz_mafiosa') {
    // Gata Mafiosa Luz: gata elegante con sombrero fedora, abrigo oscuro con solapas carmesí y cadena dorada
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x1d132e, roughness: 0.55 });
    const lapelMat = new THREE.MeshStandardMaterial({
      color: 0xb81d4e,
      emissive: 0x4a081e,
      emissiveIntensity: 0.35,
      roughness: 0.42,
    });
    const furMat = new THREE.MeshStandardMaterial({ color: 0xf7e6ff, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd766,
      emissive: 0x6b4708,
      emissiveIntensity: 0.35,
      metalness: 0.72,
      roughness: 0.25,
    });
    const shadesMat = new THREE.MeshBasicMaterial({ color: 0x0b0714 });

    // Gabardina mafiosa elegante con hombreras y solapas rojas
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.6, 1.15, 10), coatMat);
    coat.position.set(0, 1.02, 0);
    figure.add(coat);

    [-1, 1].forEach((side) => {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.08), lapelMat);
      lapel.position.set(side * 0.14, 1.28, 0.33);
      lapel.rotation.z = side * -0.26;
      figure.add(lapel);
    });

    // Cadena de oro en el pecho
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 8, 22, Math.PI), goldMat);
    chain.rotation.z = Math.PI;
    chain.position.set(0, 1.48, 0.31);
    figure.add(chain);

    const medallion = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldMat);
    medallion.position.set(0, 1.22, 0.35);
    figure.add(medallion);

    // Cabeza felina elegante con sombrero fedora y gafas oscuras
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.88, 0.06);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), furMat);
    head.scale.set(1.05, 0.94, 0.96);
    headGroup.add(head);

    // Orejitas felinas asomando por los lados del sombrero
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 5), furMat);
      ear.position.set(side * 0.25, 0.3, 0);
      ear.rotation.z = side * -0.35;
      headGroup.add(ear);

      // Gafas mafiosas con destello dorado
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.095, 0.06), shadesMat);
      lens.position.set(side * 0.14, 0.04, 0.34);
      headGroup.add(lens);

      const glint = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.07), eyeMat);
      glint.position.set(side * 0.14, 0.04, 0.35);
      headGroup.add(glint);
    });

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.05), goldMat);
    bridge.position.set(0, 0.05, 0.35);
    headGroup.add(bridge);

    // Sombrero Fedora mafioso inclinado con cinta dorada
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.29, 0.02);
    hatGroup.rotation.z = -0.14;
    hatGroup.rotation.x = 0.1;

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.05, 20), coatMat);
    hatGroup.add(brim);

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.32, 16), coatMat);
    crown.position.y = 0.17;
    hatGroup.add(crown);

    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.345, 0.07, 16), goldMat);
    ribbon.position.y = 0.06;
    hatGroup.add(ribbon);
    headGroup.add(hatGroup);

    // Abrigo-capa elegante sobre los hombros + rosa carmesí en la solapa + bigotes finos
    const capeBack = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 1.12, 10, 1, true, Math.PI * 0.55, Math.PI * 0.9),
      coatMat
    );
    capeBack.material.side = THREE.DoubleSide;
    capeBack.position.set(0, 1.06, -0.14);
    figure.add(capeBack);

    const rosePin = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), lapelMat);
    rosePin.position.set(-0.2, 1.36, 0.37);
    figure.add(rosePin);

    [-1, 1].forEach((side) => {
      [-0.03, 0.03].forEach((wy) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 5), goldMat);
        w.rotation.z = Math.PI / 2 + side * (wy > 0 ? -0.1 : 0.1);
        w.position.set(side * 0.25, -0.08 + wy, 0.29);
        headGroup.add(w);
      });
    });

    // Brazos con guantes blancos/dorados + bastón elegante con empuñadura dorada
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.44, 1.44, 0.04);
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), coatMat);
      armPivot.add(shoulder);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.54, 8), coatMat);
      sleeve.position.y = -0.25;
      armPivot.add(sleeve);
      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), furMat);
      glove.position.y = -0.54;
      armPivot.add(glove);
      if (side > 0) {
        const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 1.25, 8), coatMat);
        cane.position.set(0.06, -0.74, 0.14);
        cane.rotation.x = 0.18;
        armPivot.add(cane);
        const caneKnob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), goldMat);
        caneKnob.position.set(0.06, -0.14, 0.25);
        armPivot.add(caneKnob);
      }
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });

    // Cola estilizada con anillo dorado
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.65, 8), furMat);
    tail.rotation.x = -0.7;
    tail.position.set(0, 0.72, -0.45);
    figure.add(tail);
    const tailRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 6, 14), goldMat);
    tailRing.position.set(0, 0.9, -0.66);
    figure.add(tailRing);
  } else if (key === 'celos_retrospectivos') {
    // Celos Retrospectivos: espectro temporal con hombreras jade, reloj de arena invertido y hojas esmeralda
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.64, 1.4, 9), darkMat);
    cloak.position.y = 0.92;
    figure.add(cloak);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.78, 10), mainMat);
    torso.position.y = 1.44;
    figure.add(torso);

    const chestGlyph = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), accentMat);
    chestGlyph.position.set(0, 1.48, 0.36);
    figure.add(chestGlyph);
    animParts.core = chestGlyph;

    // Reloj de arena mágico giratorio detrás (símbolo del pasado)
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, 1.68, -0.46);
    const topGlass = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.4, 6), accentMat);
    topGlass.rotation.x = Math.PI;
    topGlass.position.y = 0.24;
    orbitGroup.add(topGlass);
    const botGlass = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.4, 6), accentMat);
    botGlass.position.y = -0.24;
    orbitGroup.add(botGlass);
    const timeRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.036, 8, 24), eyeMat);
    orbitGroup.add(timeRing);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), eyeMat);
      tick.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0);
      orbitGroup.add(tick);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.06, 0.04);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.39, 1), mainMat);
    headGroup.add(head);
    const crownCrescent = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 6, 16, Math.PI * 1.25), accentMat);
    crownCrescent.rotation.z = -Math.PI * 0.12;
    crownCrescent.position.y = 0.36;
    headGroup.add(crownCrescent);
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.075, 0.06), eyeMat);
      eye.position.set(side * 0.14, 0.04, 0.35);
      eye.rotation.z = side * -0.24;
      headGroup.add(eye);
      const backEye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
      backEye.position.set(side * 0.12, 0.04, -0.35);
      headGroup.add(backEye);

      // Brazos con hojas espectrales del pasado
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.5, 1.56, 0.08);
      const pauldron = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 5), mainMat);
      pauldron.rotation.z = side * -0.8;
      armPivot.add(pauldron);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.52, 7), darkMat);
      sleeve.position.y = -0.26;
      armPivot.add(sleeve);
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.48, 4), accentMat);
      blade.rotation.x = Math.PI / 2 + 0.2;
      blade.position.set(side * 0.04, -0.48, 0.22);
      armPivot.add(blade);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'apego_ansioso') {
    // El Apego Ansioso: figura encadenada con corazón latiendo, jaula de lazos y manos alargadas
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.58, 1.3, 10), darkMat);
    body.position.y = 0.98;
    figure.add(body);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), accentMat);
    core.position.set(0, 1.34, 0.36);
    figure.add(core);
    animParts.core = core;

    // Aro de contención en el torso
    const chestCage = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 6, 18), eyeMat);
    chestCage.position.set(0, 1.34, 0.04);
    chestCage.rotation.x = Math.PI / 2 + 0.25;
    figure.add(chestCage);

    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.28;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.036, 6, 12), accentMat);
      link.position.set(Math.cos(a) * 0.74, Math.sin(a * 2) * 0.18, Math.sin(a) * 0.74);
      link.rotation.y = -a;
      orbitGroup.add(link);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.92, 0.04);
    figure.add(headGroup);
    animParts.head = headGroup;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), mainMat);
    headGroup.add(head);
    const ribbonHalo = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 6, 18), accentMat);
    ribbonHalo.rotation.x = Math.PI / 2;
    ribbonHalo.position.y = 0.28;
    headGroup.add(ribbonHalo);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), eyeMat);
      eye.scale.set(0.95, 1.2, 0.65);
      eye.position.set(side * 0.13, 0.04, 0.32);
      headGroup.add(eye);
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.46, 1.42, 0.08);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.82, 8), mainMat);
      arm.rotation.x = 0.92;
      arm.position.set(0, -0.18, 0.28);
      armPivot.add(arm);
      const clasp = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 12), accentMat);
      clasp.position.set(0, -0.34, 0.62);
      armPivot.add(clasp);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'sobrepensar') {
    // El Sobrepensamiento: tormenta mental con relámpagos, engranajes, nube densa y brazos tensos
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.35, 9), darkMat);
    robe.position.y = 0.86;
    figure.add(robe);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.65, 8), mainMat);
    torso.position.y = 1.36;
    figure.add(torso);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.9, 0);
    figure.add(headGroup);
    animParts.head = headGroup;

    const cloud = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), mainMat);
    headGroup.add(cloud);
    const topPuff = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mainMat);
    topPuff.position.set(0, 0.28, -0.04);
    headGroup.add(topPuff);
    // Rayo eléctrico saliendo de la nube mental
    const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.38, 4), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    bolt.position.set(0.08, 0.56, 0.06);
    bolt.rotation.z = -0.25;
    headGroup.add(bolt);

    [-1, 1].forEach((side) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mainMat);
      puff.position.set(side * 0.34, 0.1, -0.04);
      headGroup.add(puff);
      const spiralEye = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.026, 6, 14), eyeMat);
      spiralEye.position.set(side * 0.15, 0.02, 0.39);
      headGroup.add(spiralEye);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      dot.position.set(side * 0.15, 0.02, 0.41);
      headGroup.add(dot);

      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.46, 1.48, 0.08);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.56, 7), darkMat);
      arm.rotation.z = side * 0.55;
      arm.rotation.x = 0.35;
      arm.position.set(side * 0.12, -0.14, 0.14);
      armPivot.add(arm);
      const sparkOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), accentMat);
      sparkOrb.position.set(side * 0.24, -0.34, 0.32);
      armPivot.add(sparkOrb);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });

    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, 1.98, 0);
    [0.72, 0.96].forEach((rad, idx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.03, 8, 26), accentMat);
      ring.rotation.x = Math.PI / 2 + (idx === 0 ? 0.45 : -0.45);
      orbitGroup.add(ring);
      for (let k = 0; k < 3; k++) {
        const ang = (k / 3) * Math.PI * 2 + idx;
        const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), eyeMat);
        node.position.set(Math.cos(ang) * rad, Math.sin(ang) * 0.18, Math.sin(ang) * rad);
        orbitGroup.add(node);
      }
    });
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;
  } else if (key === 'herida_pasado') {
    // La Herida del Pasado: caballero oscuro agrietado con cicatriz luminosa, yelmo astado, espada rota y escudo
    const armor = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.36, 1.08, 8), darkMat);
    armor.position.y = 1.18;
    figure.add(armor);

    const cape = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.25, 7), darkMat);
    cape.position.set(0, 0.88, -0.18);
    figure.add(cape);

    const crackCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), accentMat);
    crackCore.scale.set(0.75, 1.45, 0.6);
    crackCore.position.set(0, 1.26, 0.42);
    figure.add(crackCore);
    animParts.core = crackCore;

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.98, 0.02);
    figure.add(headGroup);
    animParts.head = headGroup;
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.35, 0.5, 7), mainMat);
    headGroup.add(helm);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.085, 0.09), eyeMat);
    visor.position.set(0, 0.02, 0.3);
    headGroup.add(visor);
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, side < 0 ? 0.46 : 0.28, 5), accentMat);
      horn.position.set(side * 0.28, 0.32, 0);
      horn.rotation.z = side * -0.45;
      headGroup.add(horn);
    });

    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.54, 1.48, 0.04);
      const pauldron = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), mainMat);
      armPivot.add(pauldron);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.58, 7), mainMat);
      arm.position.y = -0.26;
      armPivot.add(arm);
      if (side < 0) {
        const shield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.48), mainMat);
        shield.position.set(-0.12, -0.32, 0.16);
        armPivot.add(shield);
        const shieldCrack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.06), accentMat);
        shieldCrack.position.set(-0.12, -0.32, 0.18);
        shieldCrack.rotation.x = 0.35;
        armPivot.add(shieldCrack);
      } else {
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.08), darkMat);
        hilt.position.set(0.04, -0.5, 0.18);
        armPivot.add(hilt);
        const brokenBlade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.04), accentMat);
        brokenBlade.position.set(0.04, -0.42, 0.54);
        brokenBlade.rotation.x = Math.PI / 2 - 0.18;
        armPivot.add(brokenBlade);
      }
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  } else if (key === 'miedo_fallar') {
    // El Miedo a Fallar: fantasma teatral de capa rasgada, doble máscara trágica, estrellas quebradas y manos flotantes
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.48, 9), darkMat);
    cloak.position.y = 0.94;
    figure.add(cloak);

    // Cuello teatral plisado y hombreras picudas
    const ruff = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.09, 6, 12), mainMat);
    ruff.rotation.x = Math.PI / 2;
    ruff.position.y = 1.58;
    figure.add(ruff);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.98, 0.06);
    figure.add(headGroup);
    animParts.head = headGroup;

    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), mainMat);
    mask.scale.set(0.96, 1.18, 0.66);
    headGroup.add(mask);

    // Segunda máscara pequeña de burla asomando de lado
    const sideMask = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), accentMat);
    sideMask.scale.set(0.85, 1.1, 0.5);
    sideMask.position.set(0.32, 0.12, -0.06);
    sideMask.rotation.y = 0.5;
    headGroup.add(sideMask);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), eyeMat);
      eye.scale.set(0.9, 1.25, 0.6);
      eye.position.set(side * 0.13, 0.06, 0.24);
      headGroup.add(eye);

      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.52, 1.52, 0.12);
      const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.68, 6), mainMat);
      sleeve.rotation.z = side * 0.42;
      sleeve.rotation.x = 0.45;
      sleeve.position.set(side * 0.14, -0.22, 0.16);
      armPivot.add(sleeve);
      const hand = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), accentMat);
      hand.position.set(side * 0.24, -0.46, 0.34);
      armPivot.add(hand);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
    const frown = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 12, Math.PI), eyeMat);
    frown.position.set(0, -0.15, 0.25);
    headGroup.add(frown);

    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.85;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), accentMat);
      star.position.set(Math.cos(a) * 0.88, Math.sin(a * 2) * 0.24, Math.sin(a) * 0.88);
      orbitGroup.add(star);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;
  } else if (key === 'autosabotaje') {
    // El Autosabotaje: espectro espejo de cristal roto con dagas gemelas, hombreras prismáticas y corona torcida
    const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), darkMat);
    torso.scale.set(0.95, 1.5, 0.68);
    torso.position.y = 1.26;
    figure.add(torso);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accentMat);
    core.position.set(0, 1.32, 0.36);
    figure.add(core);
    animParts.core = core;

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.06, 0.04);
    figure.add(headGroup);
    animParts.head = headGroup;
    const mirrorHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.37, 0), mainMat);
    headGroup.add(mirrorHead);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 6, 16), accentMat);
    crown.rotation.x = Math.PI / 2;
    crown.rotation.z = 0.28;
    crown.position.y = 0.36;
    headGroup.add(crown);
    animParts.crest = crown;

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.07, 0.06), eyeMat);
      eye.position.set(side * 0.13, 0.04, 0.33);
      eye.rotation.z = side * -0.34;
      headGroup.add(eye);

      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.56, 1.54, 0.1);
      const pauldron = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 4), mainMat);
      pauldron.rotation.z = side * -0.9;
      armPivot.add(pauldron);
      const dagger = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.64, 4), accentMat);
      dagger.rotation.x = Math.PI / 2 + 0.15;
      dagger.position.set(side * 0.12, -0.32, 0.3);
      armPivot.add(dagger);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });

    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 1.45;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 4), accentMat);
      shard.position.set(Math.cos(a) * 0.88, Math.sin(a * 2) * 0.22, Math.sin(a) * 0.88);
      shard.rotation.z = a;
      orbitGroup.add(shard);
    }
    figure.add(orbitGroup);
    animParts.orbitGroup = orbitGroup;
  } else if (key === 'gata_salvaje') {
    // Gata Salvaje: felina atigrada ágil en postura de caza, rayas oscuras, garras blancas y cola erguida
    const gingerFur = new THREE.MeshStandardMaterial({ color: 0xc96224, roughness: 0.65 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x4a1d08, roughness: 0.72 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xffe4c4, roughness: 0.68 });
    const clawMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.3 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0xff8a8a, roughness: 0.4 });

    // Cuerpo felino alargado y musculoso en posición agazapada lista para correr
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), gingerFur);
    body.scale.set(0.84, 0.76, 1.52);
    body.position.set(0, 0.76, -0.05);
    figure.add(body);

    // Pecho esponjoso crema
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), creamMat);
    chest.scale.set(0.92, 0.96, 0.75);
    chest.position.set(0, 0.74, 0.44);
    figure.add(chest);

    // Rayas atigradas a lo largo del lomo
    [-0.36, -0.1, 0.16].forEach((rz) => {
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 6, 14, Math.PI), stripeMat);
      stripe.position.set(0, 0.84, rz);
      figure.add(stripe);
    });

    // Cabeza felina salvaje con orejas puntiagudas, marcas en la frente, ojos dorados y bigotes
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.12, 0.62);
    figure.add(headGroup);
    animParts.head = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), gingerFur);
    head.scale.set(1.06, 0.92, 0.96);
    headGroup.add(head);

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), creamMat);
    muzzle.scale.set(1.15, 0.75, 0.85);
    muzzle.position.set(0, -0.08, 0.28);
    headGroup.add(muzzle);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.07, 3), noseMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, -0.04, 0.41);
    headGroup.add(nose);

    // Rayas de tigre en la frente
    [-0.08, 0, 0.08].forEach((fx) => {
      const mark = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.04), stripeMat);
      mark.position.set(fx, 0.19, 0.25);
      headGroup.add(mark);
    });

    // Orejas afiladas con mechones salvajes y ojos de cazadora
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 4), gingerFur);
      ear.position.set(side * 0.22, 0.34, -0.02);
      ear.rotation.z = side * -0.22;
      headGroup.add(ear);

      const earTip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), stripeMat);
      earTip.position.set(side * 0.26, 0.5, -0.02);
      earTip.rotation.z = side * -0.22;
      headGroup.add(earTip);

      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.075, 0.05), eyeMat);
      eye.position.set(side * 0.14, 0.04, 0.31);
      eye.rotation.z = side * -0.26;
      headGroup.add(eye);

      // Pupila vertical felina feroz + colmillo afilado
      const pupil = new THREE.Mesh(
        new THREE.BoxGeometry(0.032, 0.07, 0.06),
        new THREE.MeshBasicMaterial({ color: 0x1a0b04 })
      );
      pupil.position.set(side * 0.14, 0.04, 0.325);
      headGroup.add(pupil);

      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.085, 4), clawMat);
      fang.rotation.x = Math.PI;
      fang.position.set(side * 0.075, -0.15, 0.36);
      headGroup.add(fang);

      // Bigotes feroces
      [-0.03, 0.04].forEach((wy) => {
        const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 5), creamMat);
        whisker.rotation.z = Math.PI / 2 + side * (wy > 0 ? -0.14 : 0.14);
        whisker.position.set(side * 0.26, -0.08 + wy, 0.29);
        headGroup.add(whisker);
      });
    });

    // 4 patas ágiles articuladas (delanteras = leftArm/rightArm, traseras = leftLeg/rightLeg)
    [-1, 1].forEach((side) => {
      const frontLeg = new THREE.Group();
      frontLeg.position.set(side * 0.24, 0.62, 0.38);
      const fShin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.52, 8), gingerFur);
      fShin.position.y = -0.26;
      frontLeg.add(fShin);
      const fPaw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), creamMat);
      fPaw.scale.set(1.0, 0.68, 1.35);
      fPaw.position.set(0, -0.52, 0.05);
      frontLeg.add(fPaw);
      const fClaw = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.11, 4), clawMat);
      fClaw.rotation.x = Math.PI / 2;
      fClaw.position.set(0, -0.54, 0.18);
      frontLeg.add(fClaw);
      figure.add(frontLeg);
      if (side < 0) animParts.leftArm = frontLeg;
      else animParts.rightArm = frontLeg;

      const backLeg = new THREE.Group();
      backLeg.position.set(side * 0.25, 0.64, -0.42);
      const bShin = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.54, 8), gingerFur);
      bShin.position.y = -0.27;
      backLeg.add(bShin);
      const bPaw = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), creamMat);
      bPaw.scale.set(1.0, 0.68, 1.35);
      bPaw.position.set(0, -0.54, 0.05);
      backLeg.add(bPaw);
      figure.add(backLeg);
      if (side < 0) animParts.leftLeg = backLeg;
      else animParts.rightLeg = backLeg;
    });

    // Cola larga atigrada erguida atrás
    const tailBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.58, 7), gingerFur);
    tailBase.rotation.x = -0.75;
    tailBase.position.set(0, 0.98, -0.78);
    figure.add(tailBase);

    const tailTip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.34, 7), stripeMat);
    tailTip.rotation.x = -0.22;
    tailTip.position.set(0, 1.32, -0.96);
    figure.add(tailTip);
  } else if (colors.catAccessory) {
    // Variantes 3D de Gatas (8 modelos felinos distintos con accesorios propios)
    const isGhost = colors.catAccessory === 'ghost_aura';
    const furMat = new THREE.MeshStandardMaterial({
      color: colors.main,
      roughness: 0.62,
      transparent: isGhost,
      opacity: isGhost ? 0.72 : 1,
    });
    const accMat = new THREE.MeshStandardMaterial({ color: colors.accent ?? 0x222233, roughness: 0.55 });
    const bellyMat = new THREE.MeshStandardMaterial({
      color: colors.belly ?? 0xfff5eb,
      roughness: 0.68,
      transparent: isGhost,
      opacity: isGhost ? 0.78 : 1,
    });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), furMat);
    body.scale.set(0.84, 0.76, 1.48);
    body.position.set(0, 0.76, -0.05);
    figure.add(body);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), bellyMat);
    chest.position.set(0, 0.8, 0.34);
    figure.add(chest);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.15, 0.44);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), furMat);
    skull.scale.set(1.06, 0.94, 0.96);
    headGroup.add(skull);

    // Orejas puntiagudas felinas
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.28, 4),
        colors.catAccessory === 'siamese_mask' ? accMat : furMat
      );
      ear.position.set(side * 0.2, 0.3, -0.02);
      ear.rotation.z = -side * 0.2;
      headGroup.add(ear);
    });

    // Hocico y ojos brillantes
    const muzzle = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      colors.catAccessory === 'siamese_mask' ? accMat : bellyMat
    );
    muzzle.position.set(0, -0.05, 0.27);
    headGroup.add(muzzle);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), eyeMat);
      eye.position.set(side * 0.13, 0.05, 0.27);
      headGroup.add(eye);
    });

    // Accesorio único por variante de gata
    if (colors.catAccessory === 'crown') {
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.13, 0.16, 6),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0x92400e, emissiveIntensity: 0.35 })
      );
      crown.position.set(0, 0.36, 0);
      headGroup.add(crown);
    } else if (colors.catAccessory === 'witch_hat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 12), accMat);
      brim.position.set(0, 0.31, 0);
      headGroup.add(brim);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 10), accMat);
      cone.position.set(0, 0.59, -0.02);
      cone.rotation.x = -0.14;
      headGroup.add(cone);
    } else if (colors.catAccessory === 'pirate') {
      const bandana = new THREE.Mesh(
        new THREE.SphereGeometry(0.33, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.46),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 })
      );
      bandana.position.y = 0.05;
      headGroup.add(bandana);
      const patch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.03, 10),
        new THREE.MeshStandardMaterial({ color: 0x111827 })
      );
      patch.rotation.x = Math.PI / 2;
      patch.position.set(-0.13, 0.05, 0.31);
      headGroup.add(patch);
    } else if (colors.catAccessory === 'mohawk') {
      const punkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0x9d174d, emissiveIntensity: 0.4 });
      for (let m = 0; m < 4; m++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 4), punkMat);
        spike.position.set(0, 0.34, 0.14 - m * 0.13);
        spike.rotation.x = -0.22;
        headGroup.add(spike);
      }
    } else if (colors.catAccessory === 'spike_collar') {
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.045, 6, 14),
        new THREE.MeshStandardMaterial({ color: 0xdc2626 })
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, -0.22, -0.02);
      headGroup.add(collar);
    } else if (colors.catAccessory === 'shadow_mane' || colors.catAccessory === 'ghost_aura') {
      const auraRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 6, 18), accentMat);
      auraRing.position.set(0, 0.02, -0.06);
      headGroup.add(auraRing);
      animParts.orbitGroup = auraRing;
    }

    figure.add(headGroup);
    animParts.head = headGroup;

    // 4 patas felinas articuladas
    [-1, 1].forEach((side) => {
      const frontLeg = new THREE.Group();
      frontLeg.position.set(side * 0.23, 0.62, 0.35);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.052, 0.56, 7), furMat);
      shin.position.y = -0.28;
      frontLeg.add(shin);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 7), bellyMat);
      paw.position.set(0, -0.56, 0.05);
      frontLeg.add(paw);
      figure.add(frontLeg);
      if (side < 0) animParts.leftArm = frontLeg;
      else animParts.rightArm = frontLeg;

      const backLeg = new THREE.Group();
      backLeg.position.set(side * 0.25, 0.6, -0.4);
      const bShin = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.055, 0.54, 7), furMat);
      bShin.position.y = -0.27;
      backLeg.add(bShin);
      const bPaw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 7), bellyMat);
      bPaw.position.set(0, -0.54, 0.05);
      backLeg.add(bPaw);
      figure.add(backLeg);
      if (side < 0) animParts.leftLeg = backLeg;
      else animParts.rightLeg = backLeg;
    });

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.068, 0.68, 7), accMat);
    tail.rotation.x = -0.7;
    tail.position.set(0, 1.02, -0.78);
    figure.add(tail);
  } else {
    // 17 nuevas variantes de Sombras Emocionales con siluetas y emblemas propios según colors.style
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.48, 8), darkMat);
    cloak.position.y = 1.0;
    figure.add(cloak);

    const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), mainMat);
    torso.scale.set(1.05, 1.22, 0.85);
    torso.position.y = 1.32;
    figure.add(torso);

    const headGroup = new THREE.Group();
    headGroup.position.y = 1.98;
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mainMat);
    headGroup.add(head);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), eyeMat);
      eye.position.set(side * 0.13, 0.03, 0.27);
      headGroup.add(eye);
    });

    const style = colors.style || 'crystal';
    if (style === 'horned' || style === 'flame') {
      [-1, 1].forEach((side) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 5), accentMat);
        horn.position.set(side * 0.24, 0.28, 0);
        horn.rotation.z = -side * 0.45;
        headGroup.add(horn);
      });
    } else if (style === 'frost' || style === 'crystal' || style === 'lightning') {
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accentMat);
      spire.scale.set(0.7, 1.8, 0.7);
      spire.position.set(0, 0.46, 0);
      headGroup.add(spire);
      animParts.crest = spire;
    } else if (style === 'eyes') {
      const thirdEye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeMat);
      thirdEye.position.set(0, 0.2, 0.28);
      headGroup.add(thirdEye);
    } else if (style === 'spiral' || style === 'abyss' || style === 'mirror') {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 6, 16), accentMat);
      halo.position.set(0, 0.1, -0.14);
      headGroup.add(halo);
      animParts.orbitGroup = halo;
    } else if (style === 'tears') {
      [-1, 1].forEach((side) => {
        const tear = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), eyeMat);
        tear.scale.set(0.75, 1.75, 0.75);
        tear.position.set(side * 0.14, -0.14, 0.29);
        headGroup.add(tear);
      });
    }

    figure.add(headGroup);
    animParts.head = headGroup;

    // Brazos flotantes articulados
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.56, 1.48, 0.04);
      const arm = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 5), mainMat);
      arm.rotation.x = Math.PI;
      arm.position.y = -0.28;
      armPivot.add(arm);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), accentMat);
      orb.position.set(0, -0.62, 0.06);
      armPivot.add(orb);
      figure.add(armPivot);
      if (side < 0) animParts.leftArm = armPivot;
      else animParts.rightArm = armPivot;
    });
  }

  // Piernas articuladas (para criaturas/caballeros) o estelas espectrales (para fantasmas)
  const bipedalKeys = new Set([
    'celos',
    'silencio',
    'rabia',
    'orgullo',
    'rencor',
    'rutina',
    'miedo',
    'robinson',
    'luz_mafiosa',
    'herida_pasado',
  ]);
  if (bipedalKeys.has(key)) {
    [-1, 1].forEach((side) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.24, 0.62, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.42, 8), darkMat);
      thigh.position.y = -0.21;
      legPivot.add(thigh);

      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.28), mainMat);
      boot.position.set(0, -0.44, 0.06);
      legPivot.add(boot);

      const toeGlow = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), accentMat);
      toeGlow.rotation.x = Math.PI / 2;
      toeGlow.position.set(0, -0.45, 0.22);
      legPivot.add(toeGlow);

      figure.add(legPivot);
      if (side < 0) animParts.leftLeg = legPivot;
      else animParts.rightLeg = legPivot;
    });
  } else if (key !== 'gata_salvaje' && !colors.catAccessory) {
    // Estelas espectrales articuladas + borde luminoso en la base de la túnica
    const hemGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.025, 6, 22),
      new THREE.MeshBasicMaterial({ color: colors.eye, transparent: true, opacity: 0.55 })
    );
    hemGlow.rotation.x = Math.PI / 2;
    hemGlow.position.y = 0.42;
    figure.add(hemGlow);

    [-1, 1].forEach((side) => {
      const wispPivot = new THREE.Group();
      wispPivot.position.set(side * 0.26, 0.55, -0.05);
      const wisp = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.52, 5), darkMat);
      wisp.rotation.x = Math.PI - 0.18;
      wisp.position.y = -0.22;
      wispPivot.add(wisp);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), accentMat);
      tip.position.set(0, -0.46, -0.08);
      wispPivot.add(tip);
      figure.add(wispPivot);
      if (side < 0) animParts.leftLeg = wispPivot;
      else animParts.rightLeg = wispPivot;
    });
  }

  // Sombra de contacto + anillo mágico de amenaza + cono de visión 3D (para sigilo/emboscada)
  group.add(createContactShadow(isBoss ? 1.15 : 0.78, 0.52));

  const threatRing = new THREE.Mesh(
    new THREE.RingGeometry(isBoss ? 0.94 : 0.64, isBoss ? 1.12 : 0.76, 28),
    new THREE.MeshBasicMaterial({
      color: colors.eye,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: isBoss ? 0.8 : 0.52,
    })
  );
  threatRing.rotation.x = -Math.PI / 2;
  threatRing.position.y = 0.04;
  threatRing.userData.skipToon = true;
  group.add(threatRing);
  animParts.threatRing = threatRing;

  // Segundo anillo rúnico interior + chispas espectrales orbitando a TODOS los enemigos
  const innerThreatRing = new THREE.Mesh(
    new THREE.RingGeometry(isBoss ? 0.68 : 0.44, isBoss ? 0.76 : 0.5, 6),
    new THREE.MeshBasicMaterial({
      color: colors.eye,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: isBoss ? 0.56 : 0.34,
    })
  );
  innerThreatRing.rotation.x = -Math.PI / 2;
  innerThreatRing.position.y = 0.045;
  innerThreatRing.userData.skipToon = true;
  group.add(innerThreatRing);
  animParts.innerThreatRing = innerThreatRing;

  const auraWisps = new THREE.Group();
  auraWisps.position.y = isBoss ? 1.55 : 1.18;
  const wispCount = isBoss ? 5 : 3;
  const wispRadius = isBoss ? 1.12 : 0.74;
  const wispMat = new THREE.MeshBasicMaterial({
    color: colors.eye,
    transparent: true,
    opacity: 0.82,
  });
  for (let w = 0; w < wispCount; w++) {
    const wa = (w / wispCount) * Math.PI * 2;
    const wisp = new THREE.Mesh(
      new THREE.OctahedronGeometry(isBoss ? 0.095 : 0.062, 0),
      wispMat
    );
    wisp.position.set(
      Math.cos(wa) * wispRadius,
      Math.sin(w * 2.1) * 0.32,
      Math.sin(wa) * wispRadius
    );
    wisp.userData.skipToon = true;
    auraWisps.add(wisp);
  }
  group.add(auraWisps);
  animParts.auraWisps = auraWisps;

  // Cono de visión en el suelo (hacia +Z local, la dirección en la que mira el enemigo)
  if (!isBoss || key === 'robinson' || key === 'luz_mafiosa') {
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const coneGeo = new THREE.CircleGeometry(4.2, 16, Math.PI * 0.22, Math.PI * 0.56);
    const visionCone = new THREE.Mesh(coneGeo, coneMat);
    visionCone.rotation.x = -Math.PI / 2;
    visionCone.position.y = 0.032;
    visionCone.userData.skipToon = true;
    group.add(visionCone);
    animParts.visionCone = visionCone;
    animParts.visionConeMat = coneMat;

    // Indicador flotante de alerta (!) o distracción (?)
    const alertSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: getAlertTex('alert'), transparent: true })
    );
    alertSprite.scale.set(0.68, 0.68, 1);
    alertSprite.position.set(0, 2.75, 0);
    alertSprite.visible = false;
    group.add(alertSprite);
    animParts.alertSprite = alertSprite;
  }

  // Aplicar cel-shading (Opción A) + contornos de tinta estilizados a la figura del enemigo
  stylizeGroupToon(figure, {
    outlineColor: 0x10061e,
    outlineThickness: isBoss ? 0.056 : 0.048,
    addOutlines: true,
    maxOutlineMeshes: 34,
  });

  // Luz propia sutil para que el diseño 3D resalte en pasillos oscuros
  if (isBoss) {
    const bossLight = new THREE.PointLight(colors.eye, 1.55, 15);
    bossLight.position.set(0, 2.2, 0.4);
    group.add(bossLight);
  }

  // Aura luminosa envolvente
  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture(colors.glow),
      transparent: true,
      opacity: isBoss ? 0.85 : 0.68,
    })
  );
  aura.scale.set(isBoss ? 4.6 : 2.8, isBoss ? 4.6 : 2.8, 1);
  aura.position.y = isBoss ? 1.95 : 1.45;
  group.add(aura);

  group.userData = animParts;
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

export function buildMagicCrystalMesh(gx, gz) {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x32264a, roughness: 0.65, metalness: 0.25 });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xb67eff,
    emissive: 0x6224b8,
    emissiveIntensity: 0.65,
    roughness: 0.18,
    metalness: 0.35,
    flatShading: true,
  });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x9ef0ff, transparent: true, opacity: 0.78 });

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 0.42, 6), baseMat);
  pedestal.position.y = 0.21;
  group.add(pedestal);

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMat);
  crystal.scale.set(0.72, 1.55, 0.72);
  crystal.position.y = 1.25;
  group.add(crystal);

  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.025, 8, 22), ringMat);
  orbitRing.position.y = 1.25;
  orbitRing.rotation.x = Math.PI / 3;
  group.add(orbitRing);

  const light = new THREE.PointLight(0xb882ff, 1.1, 11);
  light.position.set(0, 1.4, 0);
  group.add(light);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(185,130,255,0.85)'), transparent: true })
  );
  glow.scale.set(2.4, 2.4, 1);
  glow.position.y = 1.25;
  group.add(glow);

  group.userData = { crystal, crystalMat, orbitRing, light, glow, activated: false, spinBoost: 0 };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

export function buildMagicBrazierMesh(gx, gz) {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x2d243d, roughness: 0.72, metalness: 0.25 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd9a85b, roughness: 0.35, metalness: 0.65 });

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.85, 8), stoneMat);
  pillar.position.y = 0.425;
  group.add(pillar);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.26, 0.28, 8), stoneMat);
  bowl.position.y = 0.96;
  group.add(bowl);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 8, 18), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.1;
  group.add(rim);

  const embers = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 12),
    new THREE.MeshBasicMaterial({ color: 0x5c2340 })
  );
  embers.rotation.x = -Math.PI / 2;
  embers.position.y = 1.09;
  group.add(embers);

  // Llama mágica (oculta hasta encender el brasero con clic 3D / E)
  const flameGroup = new THREE.Group();
  flameGroup.position.y = 1.12;
  flameGroup.visible = false;

  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.68, 7),
    new THREE.MeshBasicMaterial({ color: 0xffa642 })
  );
  outerFlame.position.y = 0.32;
  flameGroup.add(outerFlame);

  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.46, 6),
    new THREE.MeshBasicMaterial({ color: 0xff8ce0 })
  );
  innerFlame.position.y = 0.24;
  flameGroup.add(innerFlame);
  group.add(flameGroup);

  const light = new THREE.PointLight(0xffb56b, 0.22, 16);
  light.position.set(0, 1.65, 0);
  group.add(light);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,180,115,0.92)'), transparent: true, opacity: 0.25 })
  );
  glow.scale.set(2.8, 2.8, 1);
  glow.position.y = 1.48;
  group.add(glow);

  group.userData = { flameGroup, outerFlame, innerFlame, light, glow, embers, lit: false };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

export function buildRuneSwitchMesh(gx, gz) {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x302747, roughness: 0.68, metalness: 0.25 });
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0xffd27a,
    emissive: 0x9c5a18,
    emissiveIntensity: 0.58,
    roughness: 0.3,
    metalness: 0.45,
  });

  const altar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 1.05), baseMat);
  altar.position.y = 0.36;
  group.add(altar);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.84), baseMat);
  frame.position.y = 0.78;
  group.add(frame);

  // Botón de piedra rúnica que se hunde físicamente al presionarlo
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.22, 6), slabMat);
  slab.position.y = 0.94;
  group.add(slab);

  const runeRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.024, 6, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
  );
  runeRing.rotation.x = Math.PI / 2;
  runeRing.position.y = 0.115;
  slab.add(runeRing);

  const light = new THREE.PointLight(0xffd27a, 1.15, 11);
  light.position.set(0, 1.45, 0);
  group.add(light);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,215,125,0.88)'), transparent: true })
  );
  glow.scale.set(2.4, 2.4, 1);
  glow.position.y = 1.15;
  group.add(glow);

  group.userData = { slab, slabMat, light, glow, pressed: false, pressProgress: 0 };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

export function buildSecretChestMesh(gx, gz) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.7, 0.86),
    new THREE.MeshStandardMaterial({ color: 0x3b1854, roughness: 0.45, metalness: 0.35 })
  );
  base.position.y = 0.35;
  group.add(base);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(1.24, 0.16, 0.92),
    new THREE.MeshStandardMaterial({
      color: 0xffe078,
      emissive: 0x7d4c0a,
      emissiveIntensity: 0.45,
      metalness: 0.72,
      roughness: 0.22,
    })
  );
  trim.position.y = 0.72;
  group.add(trim);

  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 0),
    new THREE.MeshBasicMaterial({ color: 0xff73b8 })
  );
  gem.position.set(0, 0.72, 0.48);
  group.add(gem);

  // Barrera mágica esférica que sella el cofre hasta presionar los Botones Rúnicos
  const sealDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshBasicMaterial({
      color: 0xffd27a,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    })
  );
  sealDome.position.y = 0.85;
  group.add(sealDome);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,210,115,0.92)'), transparent: true })
  );
  glow.scale.set(2.8, 2.8, 1);
  glow.position.y = 0.95;
  group.add(glow);

  group.userData = { sealDome, gem, glow, sealed: true };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

export function buildBiomeDecorMesh(gx, gz, biome, offsetX = 1.25, offsetZ = 1.25) {
  const group = new THREE.Group();

  if (biome === 'forest') {
    // Trío de hongos bioluminiscentes del bosque
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xd9e8d5, roughness: 0.7 });
    const capMat = new THREE.MeshStandardMaterial({
      color: 0x52f29c,
      emissive: 0x168049,
      emissiveIntensity: 0.7,
      roughness: 0.35,
    });
    [
      [0, 0, 0.24, 0.32],
      [0.24, 0.14, 0.16, 0.22],
      [-0.2, 0.18, 0.13, 0.18],
    ].forEach(([mx, mz, r, h]) => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.32, r * 0.42, h, 6), stemMat);
      stem.position.set(mx, h / 2, mz);
      group.add(stem);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.8, 8), capMat);
      cap.position.set(mx, h + r * 0.25, mz);
      group.add(cap);
    });
  } else if (biome === 'ice_ruins') {
    // Racimo de cristales de hielo facetados
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0x9be7ff,
      emissive: 0x1d6894,
      emissiveIntensity: 0.6,
      roughness: 0.18,
      metalness: 0.45,
      flatShading: true,
    });
    [
      [0, 0, 0.18, 0.95, 0.08],
      [0.2, 0.12, 0.13, 0.62, -0.25],
      [-0.18, 0.08, 0.12, 0.55, 0.28],
    ].forEach(([cx, cz, r, h, tilt]) => {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), iceMat);
      spire.position.set(cx, h / 2, cz);
      spire.rotation.z = tilt;
      group.add(spire);
    });
  } else if (biome === 'mist') {
    // Juncos y loto brillante de la bruma
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x1e5c6b, roughness: 0.7 });
    const budMat = new THREE.MeshBasicMaterial({ color: 0x8ef6ff });
    [-0.14, 0, 0.16].forEach((rx, idx) => {
      const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.65 + idx * 0.14, 5), reedMat);
      reed.position.set(rx, 0.34 + idx * 0.07, idx * 0.08);
      reed.rotation.z = (idx - 1) * 0.14;
      group.add(reed);
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), budMat);
      bud.position.set(rx + (idx - 1) * 0.08, 0.7 + idx * 0.14, idx * 0.08);
      group.add(bud);
    });
  } else if (biome === 'ember_crypt') {
    // Pequeña fisura volcánica con brasas ardientes
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x2b1612, roughness: 0.8 });
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xff8533 });
    const mound = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.34, 6), rockMat);
    mound.position.y = 0.17;
    group.add(mound);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), emberMat);
    core.position.y = 0.42;
    group.add(core);
  } else if (biome === 'star_library') {
    // Pila de libros encantados con brillo estelar
    const bookColors = [0x8c2d52, 0x2d528c, 0x5c3482];
    bookColors.forEach((col, i) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.34 - i * 0.03, 0.09, 0.24 - i * 0.02),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 })
      );
      book.position.y = 0.045 + i * 0.092;
      book.rotation.y = i * 0.45;
      group.add(book);
    });
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.08, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe485 })
    );
    star.position.y = 0.48;
    group.add(star);
  } else if (biome === 'crystal_cavern') {
    // Geoda brillante de amatista violeta-rosa
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0xe48cff,
      emissive: 0x7b22b8,
      emissiveIntensity: 0.72,
      roughness: 0.16,
      metalness: 0.4,
      flatShading: true,
    });
    [
      [0, 0, 0.18, 0.88, 0.1],
      [0.2, -0.1, 0.13, 0.56, -0.32],
      [-0.18, 0.14, 0.12, 0.5, 0.28],
    ].forEach(([cx, cz, r, h, tilt]) => {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), gemMat);
      spire.position.set(cx, h / 2, cz);
      spire.rotation.z = tilt;
      group.add(spire);
    });
  } else if (biome === 'eclipse') {
    // Candelabro gótico carmesí con llama lunar
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2a142e, metalness: 0.5, roughness: 0.45 });
    const waxMat = new THREE.MeshStandardMaterial({ color: 0xf7e6f0, roughness: 0.6 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff73a8 });
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.75, 6), ironMat);
    stand.position.y = 0.375;
    group.add(stand);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.28, 8), waxMat);
    candle.position.y = 0.88;
    group.add(candle);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 5), flameMat);
    flame.position.y = 1.1;
    group.add(flame);
  } else {
    // Jardín: arbustito con rosas lunares luminosas
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x1e4a44, roughness: 0.85 });
    const roseMat = new THREE.MeshBasicMaterial({ color: 0xff8cc8 });
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), bushMat);
    bush.position.y = 0.28;
    group.add(bush);
    [
      [0.14, 0.48, 0.12],
      [-0.14, 0.42, -0.08],
      [0.02, 0.56, -0.1],
    ].forEach(([fx, fy, fz]) => {
      const rose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), roseMat);
      rose.position.set(fx, fy, fz);
      group.add(rose);
    });
  }

  group.position.set(gx * TILE_SIZE + offsetX, 0, gz * TILE_SIZE + offsetZ);
  return group;
}

export function buildBackpackMesh(gx, gz) {
  const group = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({
    color: 0xff5fa2,
    roughness: 0.42,
    emissive: 0x5c1134,
    emissiveIntensity: 0.35,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    metalness: 0.65,
    roughness: 0.3,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x7c2d58,
    roughness: 0.6,
  });

  const holder = new THREE.Group();
  holder.position.y = 1.05;
  group.add(holder);

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.42), bagMat);
  holder.add(pack);

  const topRound = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.68, 12), bagMat);
  topRound.rotation.z = Math.PI / 2;
  topRound.position.y = 0.38;
  holder.add(topRound);

  // Orejitas de gatito en la mochila
  [-0.18, 0.18].forEach((ox) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), trimMat);
    ear.position.set(ox, 0.62, 0);
    holder.add(ear);
  });

  // Bolsillo frontal + broche dorado
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.14), strapMat);
  pocket.position.set(0, -0.12, 0.24);
  holder.add(pocket);

  const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), trimMat);
  clasp.position.set(0, 0.08, 0.28);
  holder.add(clasp);

  // Correas atrás
  [-0.2, 0.2].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.68, 0.08), strapMat);
    strap.position.set(sx, 0, -0.24);
    holder.add(strap);
  });

  const light = new THREE.PointLight(0xffb5da, 1.4, 12);
  light.position.set(0, 1.35, 0);
  group.add(light);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,170,220,0.92)'), transparent: true })
  );
  glow.scale.set(2.8, 2.8, 1);
  glow.position.y = 1.1;
  group.add(glow);

  group.userData = { holder };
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

  group.add(createContactShadow(0.75, 0.44));
  stylizeGroupToon(group, { outlineColor: 0x22101a, outlineThickness: 0.045, maxOutlineMeshes: 8 });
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
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: 0xffe49e,
      size: 0.24,
      map: getSoftParticleTexture('star'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  group.add(particles);

  stylizeGroupToon(group, { outlineColor: 0x1a1030, outlineThickness: 0.04, maxOutlineMeshes: 8 });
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

  group.add(createContactShadow(1.35, 0.52));
  stylizeGroupToon(group, { outlineColor: 0x0a0614, outlineThickness: 0.042, maxOutlineMeshes: 16 });
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  group.lookAt((gx - 2) * TILE_SIZE, 0, gz * TILE_SIZE);

  return { group, light: sanctuaryLight, ears, tear, aura };
}

export function buildLevelPortalMesh(gx, gz, glowColor = 'rgba(130,220,255,0.92)') {
  const group = new THREE.Group();

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.35, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: 0x3b2c59, roughness: 0.5, metalness: 0.4 })
  );
  pedestal.position.y = 0.14;
  group.add(pedestal);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.11, 12, 32),
    new THREE.MeshStandardMaterial({
      color: 0xffd782,
      emissive: 0x9c6514,
      emissiveIntensity: 0.55,
      metalness: 0.7,
      roughness: 0.25,
    })
  );
  outerRing.position.y = 1.55;
  group.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.055, 10, 26),
    new THREE.MeshBasicMaterial({ color: 0x9ef0ff })
  );
  innerRing.position.y = 1.55;
  group.add(innerRing);

  const vortex = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 24),
    new THREE.MeshBasicMaterial({
      color: 0x8be9fd,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    })
  );
  vortex.position.y = 1.55;
  group.add(vortex);

  const light = new THREE.PointLight(0x9be7ff, 1.7, 16);
  light.position.set(0, 1.8, 0);
  group.add(light);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture(glowColor), transparent: true })
  );
  glow.scale.set(4.2, 4.2, 1);
  glow.position.y = 1.55;
  group.add(glow);

  group.userData = { outerRing, innerRing, vortex };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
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

/**
 * Farol 3D estilizado de hierro forjado y cristal cálido para los pasillos del laberinto.
 */
let sharedLanternParts = null;

export function buildLanternPostMesh(wx, wz, colorHex = 0xffca6b) {
  if (!sharedLanternParts) {
    const ironMat = createToonMaterial({ color: 0x2c2240 });
    ironMat.userData.shared = true;
    const postGeo = new THREE.CylinderGeometry(0.055, 0.085, 2.35, 7);
    const armGeo = new THREE.BoxGeometry(0.45, 0.06, 0.06);
    const capGeo = new THREE.ConeGeometry(0.22, 0.2, 6);
    const bulbGeo = new THREE.OctahedronGeometry(0.16, 0);
    const bottomGeo = new THREE.CylinderGeometry(0.12, 0.07, 0.08, 6);
    [postGeo, armGeo, capGeo, bulbGeo, bottomGeo].forEach((g) => {
      g.userData.shared = true;
    });
    sharedLanternParts = {
      ironMat,
      postGeo,
      armGeo,
      capGeo,
      bulbGeo,
      bottomGeo,
      glassMats: new Map(),
    };
  }
  const { ironMat, postGeo, armGeo, capGeo, bulbGeo, bottomGeo, glassMats } = sharedLanternParts;
  let glassMat = glassMats.get(colorHex);
  if (!glassMat) {
    glassMat = new THREE.MeshBasicMaterial({ color: colorHex });
    glassMat.userData.shared = true;
    glassMats.set(colorHex, glassMat);
  }

  const group = new THREE.Group();

  const post = new THREE.Mesh(postGeo, ironMat);
  post.position.y = 1.18;
  post.castShadow = true;
  group.add(post);

  const arm = new THREE.Mesh(armGeo, ironMat);
  arm.position.set(0.2, 2.3, 0);
  group.add(arm);

  const cap = new THREE.Mesh(capGeo, ironMat);
  cap.position.set(0.4, 2.28, 0);
  group.add(cap);

  const bulb = new THREE.Mesh(bulbGeo, glassMat);
  bulb.position.set(0.4, 2.04, 0);
  group.add(bulb);

  const bottom = new THREE.Mesh(bottomGeo, ironMat);
  bottom.position.set(0.4, 1.86, 0);
  group.add(bottom);

  group.position.set(wx, 0, wz);
  return group;
}

/**
 * Especia Mágica coleccionable 3D (mejora el próximo platillo cocinado a Calidad Dorada).
 */
export function buildSpicePickupMesh(gx, gz, colorHex = 0xffd166) {
  const group = new THREE.Group();
  const holder = new THREE.Group();
  holder.position.y = 0.92;
  group.add(holder);

  const bottle = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 1),
    createToonMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.45,
    })
  );
  holder.add(bottle);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.035, 8, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
  );
  ring.rotation.x = Math.PI / 3;
  holder.add(ring);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,225,130,0.92)'), transparent: true })
  );
  glow.scale.set(2.0, 2.0, 1);
  glow.position.y = 0.92;
  group.add(glow);

  group.add(createContactShadow(0.46, 0.35));
  stylizeGroupToon(holder, { outlineColor: 0x3b1f0b, outlineThickness: 0.055, maxOutlineMeshes: 4 });
  group.userData = { holder, ring };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

/**
 * Modelo estilizado Cel-Shaded de la AK-47 (apuntando hacia -Z local).
 */
export function buildAk47Model() {
  const group = new THREE.Group();
  const metalDark = createToonMaterial({ color: 0x262933 });
  const metalMid = createToonMaterial({ color: 0x454b5c });
  const woodMat = createToonMaterial({ color: 0x9c5526 });
  const goldMat = createToonMaterial({ color: 0xffd766, emissive: 0x5c3c08, emissiveIntensity: 0.28 });

  // Culata de madera icónica (hacia +Z)
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.13, 0.36), woodMat);
  stock.position.set(0, -0.02, 0.34);
  stock.rotation.x = 0.12;
  group.add(stock);

  // Cuerpo metálico (receiver)
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.14, 0.42), metalDark);
  receiver.position.set(0, 0.02, 0.0);
  group.add(receiver);

  // Empuñadura de pistola
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.18, 0.08), woodMat);
  grip.position.set(0, -0.12, 0.1);
  grip.rotation.x = 0.32;
  group.add(grip);

  // Cargador curvo banana característico
  const mag1 = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.18, 0.1), metalMid);
  mag1.position.set(0, -0.14, -0.12);
  mag1.rotation.x = -0.22;
  group.add(mag1);
  const mag2 = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.17, 0.095), metalMid);
  mag2.position.set(0, -0.27, -0.19);
  mag2.rotation.x = -0.5;
  group.add(mag2);

  // Guardamanos de madera
  const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.28), woodMat);
  handguard.position.set(0, 0.02, -0.32);
  group.add(handguard);

  // Tubo de gases y cañón largo hacia -Z
  const gasTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.28, 8), metalMid);
  gasTube.rotation.x = Math.PI / 2;
  gasTube.position.set(0, 0.08, -0.34);
  group.add(gasTube);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.56, 8), metalDark);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.03, -0.62);
  group.add(barrel);

  // Mira delantera
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.09, 0.03), goldMat);
  sight.position.set(0, 0.085, -0.82);
  group.add(sight);

  // Fogonazo de disparo (oculto en reposo)
  const muzzleFlash = new THREE.Group();
  muzzleFlash.position.set(0, 0.03, -0.94);
  const flashMatOuter = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.95 });
  const flashMatInner = new THREE.MeshBasicMaterial({ color: 0xfff5a8, transparent: true, opacity: 0.98 });
  const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 5), flashMatOuter);
  cone1.rotation.x = -Math.PI / 2;
  cone1.position.z = -0.14;
  muzzleFlash.add(cone1);
  const cone2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), flashMatInner);
  muzzleFlash.add(cone2);
  muzzleFlash.visible = false;
  muzzleFlash.userData.skipToon = true;
  group.add(muzzleFlash);

  stylizeGroupToon(group, {
    outlineColor: 0x12091f,
    outlineThickness: 0.05,
    addOutlines: true,
    maxOutlineMeshes: 12,
  });

  group.userData.muzzleFlash = muzzleFlash;
  return group;
}

/**
 * Pickup ultra raro de la AK-47 flotando en los primeros 5 niveles.
 */
export function buildAk47PickupMesh(gx, gz) {
  const group = new THREE.Group();
  const holder = new THREE.Group();
  holder.position.y = 1.05;
  group.add(holder);

  const gun = buildAk47Model();
  gun.scale.setScalar(1.25);
  gun.rotation.z = 0.22;
  holder.add(gun);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.66, 0.04, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xffb703 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.35;
  holder.add(ring);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGlowTexture('rgba(255,195,75,0.95)'), transparent: true })
  );
  glow.scale.set(2.8, 2.8, 1);
  glow.position.y = 1.05;
  group.add(glow);

  group.add(createContactShadow(0.65, 0.44));
  group.userData = { holder, ring };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

/**
 * Mono Travieso 3D (cel-shaded) que aparece rara vez en los mapas y lanza bolitas de popó.
 */
export function buildMonkeyMesh(gx, gz) {
  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  const furBrown = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.72 });
  const furLight = new THREE.MeshStandardMaterial({ color: 0xe6be91, roughness: 0.68 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x261509, roughness: 0.4 });
  const poopMat = new THREE.MeshStandardMaterial({ color: 0x5c3614, roughness: 0.55 });
  const stinkMat = new THREE.MeshBasicMaterial({
    color: 0x84cc16,
    transparent: true,
    opacity: 0.7,
  });

  // Torso travieso y pancita clara
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 12), furBrown);
  torso.scale.set(0.92, 1.15, 0.85);
  torso.position.y = 0.85;
  bodyRoot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), furLight);
  belly.scale.set(0.88, 1.05, 0.55);
  belly.position.set(0, 0.82, 0.22);
  bodyRoot.add(belly);

  // Patitas cortas
  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.44, 8), furBrown);
    leg.position.set(side * 0.2, 0.26, 0.04);
    bodyRoot.add(leg);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), furLight);
    foot.scale.set(0.95, 0.55, 1.35);
    foot.position.set(side * 0.2, 0.08, 0.12);
    bodyRoot.add(foot);
  });

  // Cabeza de monito con orejas grandes, hocico claro y sonrisa pícara
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0.06);
  bodyRoot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), furBrown);
  headGroup.add(head);

  const faceMask = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), furLight);
  faceMask.scale.set(1.06, 0.82, 0.55);
  faceMask.position.set(0, -0.05, 0.22);
  headGroup.add(faceMask);

  // Orejas redondas bien visibles
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), furBrown);
    ear.scale.set(0.55, 1.0, 0.9);
    ear.position.set(side * 0.36, 0.04, 0);
    headGroup.add(ear);
    const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), furLight);
    innerEar.scale.set(0.4, 0.85, 0.7);
    innerEar.position.set(side * 0.37, 0.04, 0.06);
    headGroup.add(innerEar);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), darkMat);
    eye.position.set(side * 0.12, 0.08, 0.33);
    headGroup.add(eye);
  });

  // Sonrisa traviesa
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 12, Math.PI), darkMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.09, 0.35);
  headGroup.add(smile);

  // Brazo izquierdo apoyado
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.4, 1.12, 0.04);
  const lLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.54, 8), furBrown);
  lLimb.position.y = -0.24;
  lLimb.rotation.z = 0.25;
  leftArm.add(lLimb);
  bodyRoot.add(leftArm);

  // Brazo derecho lanzador con una bolita de popó lista en la mano
  const rightArm = new THREE.Group();
  rightArm.position.set(0.4, 1.16, 0.05);
  const rLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.56, 8), furBrown);
  rLimb.position.set(0.04, 0.22, 0.06);
  rLimb.rotation.z = -0.2;
  rightArm.add(rLimb);

  const heldPoop = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), poopMat);
  heldPoop.position.set(0.08, 0.54, 0.12);
  rightArm.add(heldPoop);

  const stinkRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 6, 14), stinkMat);
  stinkRing.position.copy(heldPoop.position);
  stinkRing.userData.skipToon = true;
  rightArm.add(stinkRing);
  bodyRoot.add(rightArm);

  // Cola larga enrollada atrás
  const tail = new THREE.Group();
  tail.position.set(0, 0.65, -0.35);
  const tailStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.65, 7), furBrown);
  tailStem.rotation.x = -0.8;
  tailStem.position.set(0, 0.18, -0.22);
  tail.add(tailStem);
  const tailCurl = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 7, 14, Math.PI * 1.4), furBrown);
  tailCurl.position.set(0, 0.48, -0.45);
  tailCurl.rotation.y = Math.PI / 2;
  tail.add(tailCurl);
  bodyRoot.add(tail);

  stylizeGroupToon(bodyRoot, {
    outlineColor: 0x221008,
    outlineThickness: 0.045,
    addOutlines: true,
    maxOutlineMeshes: 16,
  });

  group.add(createContactShadow(0.68, 0.45));
  group.userData = { bodyRoot, headGroup, rightArm, tail, heldPoop, stinkRing };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

/**
 * Proyectil 3D: bolita de popó voladora con halo apestoso verdoso.
 */
export function buildPoopBallMesh() {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.22, 0),
    createToonMaterial({ color: 0x5c3412, emissive: 0x2d4a0a, emissiveIntensity: 0.35 })
  );
  group.add(core);

  const bump = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 6),
    createToonMaterial({ color: 0x6f4118 })
  );
  bump.position.set(0.08, 0.14, 0.04);
  group.add(bump);

  const stinkGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(145,235,55,0.9)'),
      transparent: true,
      opacity: 0.85,
    })
  );
  stinkGlow.scale.set(1.25, 1.25, 1);
  group.add(stinkGlow);

  return group;
}

/**
 * Arenero 3D aleatorio (1 por mapa) para que Susana alivie el estreñimiento.
 */
export function buildLitterboxMesh(gx, gz) {
  const group = new THREE.Group();
  const tubMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.35 });
  const sandMat = new THREE.MeshStandardMaterial({
    color: 0xe6c88a,
    emissive: 0x4f3b16,
    emissiveIntensity: 0.25,
    roughness: 0.85,
  });
  const scoopMat = new THREE.MeshStandardMaterial({ color: 0xff77b7, roughness: 0.4 });

  // Bandeja exterior
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.36, 1.02), tubMat);
  base.position.y = 0.2;
  group.add(base);

  // Borde superior redondeado
  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.08, 1.1), rimMat);
  rim.position.y = 0.4;
  group.add(rim);

  // Arena limpia con montañitas
  const sand = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.16, 0.9), sandMat);
  sand.position.y = 0.34;
  group.add(sand);

  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), sandMat);
  mound.scale.set(1.3, 0.55, 1.1);
  mound.position.set(-0.22, 0.42, 0.04);
  group.add(mound);

  // Palita rosa apoyada en la esquina
  const scoopHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.46, 6), scoopMat);
  scoopHandle.position.set(0.54, 0.56, -0.32);
  scoopHandle.rotation.z = -0.35;
  group.add(scoopHandle);

  const scoopHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.24), scoopMat);
  scoopHead.position.set(0.42, 0.44, -0.32);
  group.add(scoopHead);

  stylizeGroupToon(group, {
    outlineColor: 0x162238,
    outlineThickness: 0.04,
    addOutlines: true,
    maxOutlineMeshes: 10,
  });

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(160,235,255,0.85)'),
      transparent: true,
      opacity: 0.72,
    })
  );
  glow.scale.set(2.3, 2.3, 1);
  glow.position.y = 0.85;
  group.add(glow);

  group.add(createContactShadow(0.92, 0.42));
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

/**
 * Gato Estafador 3D: gato pícaro con gabardina oscura, lentes dorados y saco de botín a la espalda.
 */
export function buildScammerCatMesh(gx, gz) {
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  const coatMat = new THREE.MeshStandardMaterial({ color: 0x2c2440, roughness: 0.58 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0xc2935b, roughness: 0.65 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x854d0e,
    emissiveIntensity: 0.55,
    metalness: 0.72,
    roughness: 0.25,
  });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x78552b, roughness: 0.78 });

  const coat = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.05, 9), coatMat);
  coat.position.y = 0.66;
  root.add(coat);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 8, 16), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.15;
  root.add(scarf);

  // Saco de botín en la espalda
  const lootBag = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), bagMat);
  lootBag.scale.set(0.95, 1.18, 0.85);
  lootBag.position.set(0, 0.96, -0.34);
  root.add(lootBag);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0.05);
  root.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), furMat);
  head.scale.set(1.06, 0.92, 0.96);
  headGroup.add(head);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 4), furMat);
    ear.position.set(side * 0.22, 0.28, 0);
    ear.rotation.z = side * -0.25;
    headGroup.add(ear);

    // Lentes oscuros con marco dorado sospechoso
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.085, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x110b1c })
    );
    glass.position.set(side * 0.13, 0.04, 0.3);
    headGroup.add(glass);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.03), goldMat);
    frame.position.set(side * 0.13, 0.04, 0.29);
    headGroup.add(frame);
  });

  // Sonrisa ladina
  const smirk = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 12, Math.PI), goldMat);
  smirk.rotation.z = Math.PI + 0.22;
  smirk.position.set(0.02, -0.1, 0.3);
  headGroup.add(smirk);

  // Moneda dorada flotando en su mano para tentar a Susana
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 14), goldMat);
  coin.rotation.x = Math.PI / 2;
  coin.position.set(0.42, 1.08, 0.36);
  root.add(coin);

  stylizeGroupToon(root, {
    outlineColor: 0x1a0d26,
    outlineThickness: 0.044,
    addOutlines: true,
    maxOutlineMeshes: 16,
  });

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(255,215,85,0.85)'),
      transparent: true,
      opacity: 0.65,
    })
  );
  glow.scale.set(2.4, 2.4, 1);
  glow.position.y = 1.15;
  group.add(glow);

  group.add(createContactShadow(0.7, 0.44));
  group.userData = { root, headGroup, coin };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

/**
 * Gato Mareado / Drogadicto 3D: gato despeinado de ojos espirales abiertos y aura temblorosa.
 */
export function buildAddictCatMesh(gx, gz) {
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  const furMat = new THREE.MeshStandardMaterial({ color: 0x6b5b7b, roughness: 0.82 });
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0x3f334d, roughness: 0.85 });
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xfff0f5 });
  const eyeRed = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const swirlMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), furMat);
  body.scale.set(0.95, 1.22, 0.88);
  body.position.y = 0.72;
  root.add(body);

  // Mechones despeinados en la espalda
  for (let i = 0; i < 4; i++) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 4), tuftMat);
    tuft.position.set((i - 1.5) * 0.14, 1.02 + (i % 2) * 0.08, -0.22);
    tuft.rotation.x = -0.6;
    root.add(tuft);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.38, 0.06);
  root.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 12), furMat);
  head.scale.set(1.04, 0.96, 0.94);
  headGroup.add(head);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 4), tuftMat);
    ear.position.set(side * 0.23, 0.3, 0);
    ear.rotation.z = side * (side < 0 ? 0.45 : -0.15); // Orejas chuecas
    headGroup.add(ear);

    // Ojos muy abiertos asimétricos y enrojecidos
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(side < 0 ? 0.1 : 0.075, 10, 8),
      eyeWhite
    );
    eye.position.set(side * 0.14, 0.05, 0.29);
    headGroup.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeRed);
    pupil.position.set(side * 0.14, 0.05, 0.36);
    headGroup.add(pupil);
  });

  // Boca abierta lista para maullar fuerte
  const mouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x3b0724 })
  );
  mouth.scale.set(1.1, 1.35, 0.5);
  mouth.position.set(0, -0.11, 0.31);
  headGroup.add(mouth);

  // Aro mareado giratorio sobre la cabeza
  const dizzyGroup = new THREE.Group();
  dizzyGroup.position.set(0, 1.94, 0.06);
  const dizzyRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 6, 18), swirlMat);
  dizzyRing.rotation.x = Math.PI / 2 + 0.2;
  dizzyGroup.add(dizzyRing);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const pip = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), eyeRed);
    pip.position.set(Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32);
    dizzyGroup.add(pip);
  }
  root.add(dizzyGroup);

  stylizeGroupToon(root, {
    outlineColor: 0x1a0826,
    outlineThickness: 0.045,
    addOutlines: true,
    maxOutlineMeshes: 16,
  });

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(192,132,252,0.88)'),
      transparent: true,
      opacity: 0.72,
    })
  );
  glow.scale.set(2.5, 2.5, 1);
  glow.position.y = 1.25;
  group.add(glow);

  group.add(createContactShadow(0.7, 0.46));
  group.userData = { root, headGroup, dizzyGroup };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

/**
 * Pedestal 3D brillante con equipo (espada, armadura o accesorio) repartido por el mapa.
 */
export function buildEquipmentPickupMesh(gx, gz, item) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.54, 0.26, 8),
    new THREE.MeshStandardMaterial({ color: 0x2c1b47, roughness: 0.5, metalness: 0.3 })
  );
  base.position.y = 0.13;
  group.add(base);

  const holder = new THREE.Group();
  holder.position.y = 1.02;
  const mainMat = new THREE.MeshStandardMaterial({
    color: item?.colorHex ?? 0xfde047,
    emissive: item?.accentHex ?? 0xf59e0b,
    emissiveIntensity: 0.35,
    metalness: 0.55,
    roughness: 0.25,
  });
  const accMat = new THREE.MeshStandardMaterial({
    color: item?.accentHex ?? 0xfef08a,
    metalness: 0.6,
    roughness: 0.25,
  });

  if (item?.slot === 'weapon') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.05), mainMat);
    blade.position.y = 0.16;
    holder.add(blade);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.1), accMat);
    guard.position.y = -0.3;
    holder.add(guard);
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 6), accMat);
    hilt.position.y = -0.45;
    holder.add(hilt);
    holder.rotation.z = 0.32;
  } else if (item?.slot === 'armor') {
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.32, 0.62, 6), mainMat);
    shield.scale.set(1, 1, 0.45);
    holder.add(shield);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accMat);
    gem.position.z = 0.22;
    holder.add(gem);
  } else {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.065, 8, 18), mainMat);
    ring.rotation.x = Math.PI / 3;
    holder.add(ring);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), accMat);
    holder.add(gem);
  }

  group.add(holder);

  const rarityMeta = RARITY_META[item?.rarity] || RARITY_META.common;
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture(rarityMeta.glowRgba),
      transparent: true,
      opacity: 0.9,
    })
  );
  glow.scale.set(item?.rarity === 'legendary' ? 3.1 : 2.4, item?.rarity === 'legendary' ? 3.1 : 2.4, 1);
  glow.position.y = 1.05;
  group.add(glow);

  group.add(createContactShadow(0.62, 0.42));
  group.userData = { holder, itemId: item?.id };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

/**
 * Gato Viejito Vendedor Forastero 3D: encorvado con barba blanca, bastón viajero,
 * sombrero de forastero y una MOCHILA ENORME repleta de espadas, alfombras y frascos.
 */
export function buildMerchantCatMesh(gx, gz) {
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  const cloakMat = new THREE.MeshStandardMaterial({ color: 0x3b4d3b, roughness: 0.72 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.65 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0x92400e, emissiveIntensity: 0.3 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.72 });
  const whiteBeardMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x6b3a1e, roughness: 0.75 });
  const rugMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.6 });
  const staffMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  // Cuerpo ligeramente encorvado de gato anciano forastero
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.08, 10), cloakMat);
  body.position.set(0, 0.56, 0.06);
  body.rotation.x = 0.14;
  root.add(body);

  const poncho = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 6, 16), scarfMat);
  poncho.rotation.x = Math.PI / 2 + 0.12;
  poncho.position.set(0, 0.98, 0.08);
  root.add(poncho);

  // MOCHILA ENORME de vendedor forastero (sobresale por encima de su cabeza)
  const giantPack = new THREE.Group();
  giantPack.position.set(0, 1.05, -0.5);
  const mainBag = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.02, 0.62), packMat);
  giantPack.add(mainBag);
  const topRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.96, 10), rugMat);
  topRoll.rotation.z = Math.PI / 2;
  topRoll.position.set(0, 0.56, 0);
  giantPack.add(topRoll);
  // Espada dorada y báculo asomando de la mochila gigante
  const swordPeek = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.74, 0.05), trimMat);
  swordPeek.position.set(0.32, 0.68, -0.05);
  swordPeek.rotation.z = -0.32;
  giantPack.add(swordPeek);
  const potionBottle = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  potionBottle.position.set(-0.46, 0.12, 0.1);
  giantPack.add(potionBottle);
  const potPan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 10), furMat);
  potPan.rotation.z = Math.PI / 2;
  potPan.position.set(0.47, -0.08, 0.08);
  giantPack.add(potPan);
  root.add(giantPack);

  // Cabeza de gato viejito con barba blanca larga, bigotes y cejas pobladas
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.24, 0.18);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), furMat);
  headGroup.add(head);

  // Barba blanca esponjosa
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 7), whiteBeardMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, -0.24, 0.22);
  headGroup.add(beard);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), furMat);
    ear.position.set(side * 0.2, 0.22, 0);
    ear.rotation.z = -side * 0.26;
    headGroup.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), eyeMat);
    eye.position.set(side * 0.12, 0.04, 0.26);
    headGroup.add(eye);
    // Cejas blancas ancianas
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.038, 0.05), whiteBeardMat);
    brow.position.set(side * 0.12, 0.12, 0.27);
    brow.rotation.z = -side * 0.15;
    headGroup.add(brow);
  });

  // Sombrero ancho de forastero
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.05, 12), packMat);
  brim.position.y = 0.25;
  headGroup.add(brim);
  const hatTop = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.38, 10), packMat);
  hatTop.position.set(0, 0.44, -0.02);
  hatTop.rotation.x = -0.14;
  headGroup.add(hatTop);
  const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.038, 6, 14), trimMat);
  hatBand.rotation.x = Math.PI / 2;
  hatBand.position.y = 0.29;
  headGroup.add(hatBand);
  root.add(headGroup);

  // Bastón viajero con farolillo dorado colgando
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 1.65, 7), staffMat);
  staff.position.set(0.48, 0.82, 0.28);
  staff.rotation.x = 0.12;
  root.add(staff);

  const lantern = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.13, 0),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  lantern.position.set(0.52, 1.48, 0.44);
  root.add(lantern);

  stylizeGroupToon(root, {
    outlineColor: 0x1a120b,
    outlineThickness: 0.045,
    addOutlines: true,
    maxOutlineMeshes: 22,
  });

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(253,224,71,0.88)'),
      transparent: true,
      opacity: 0.82,
    })
  );
  glow.scale.set(3.0, 3.0, 1);
  glow.position.y = 1.25;
  group.add(glow);

  group.add(createContactShadow(0.84, 0.52));
  group.userData = { root, headGroup, lantern, giantPack };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

/**
 * Gato Loquito 3D: corre frenéticamente por los pasillos con olla/hélice chueca y lengua fuera,
 * soltando a veces accesorios aleatorios al pasar.
 */
export function buildCrazyCatMesh(gx, gz) {
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 });
  const patchMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.65 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.28 });
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const tongueMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), furMat);
  body.scale.set(0.82, 0.78, 1.42);
  body.position.set(0, 0.64, 0);
  root.add(body);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.08, 0.36);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), furMat);
  headGroup.add(skull);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.25, 4), patchMat);
    ear.position.set(side * 0.19, 0.24, 0);
    ear.rotation.z = -side * 0.38;
    headGroup.add(ear);

    // Ojos locos asimétricos
    const eye = new THREE.Mesh(new THREE.SphereGeometry(side < 0 ? 0.1 : 0.07, 8, 8), eyeWhite);
    eye.position.set(side * 0.12, 0.05, 0.24);
    headGroup.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), pupilMat);
    pup.position.set(side * 0.12 + (side < 0 ? 0.02 : -0.02), 0.05 + (side < 0 ? 0.02 : -0.01), 0.31);
    headGroup.add(pup);
  });

  // Lengua afuera mientras corre
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.04), tongueMat);
  tongue.position.set(0.05, -0.13, 0.27);
  tongue.rotation.z = 0.25;
  headGroup.add(tongue);

  // Ollita chueca con hélice giratoria en la cabeza
  const potHat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.24, 10), potMat);
  potHat.position.set(0.04, 0.32, 0);
  potHat.rotation.z = -0.28;
  headGroup.add(potHat);

  const propeller = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.07), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
  propeller.position.set(0.08, 0.46, 0);
  headGroup.add(propeller);

  root.add(headGroup);

  // Cola en zig-zag eléctrica
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.62, 6), patchMat);
  tail.position.set(0, 0.96, -0.62);
  tail.rotation.x = -0.85;
  root.add(tail);

  stylizeGroupToon(root, {
    outlineColor: 0x26100a,
    outlineThickness: 0.042,
    addOutlines: true,
    maxOutlineMeshes: 14,
  });

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(251,146,60,0.88)'),
      transparent: true,
      opacity: 0.78,
    })
  );
  glow.scale.set(2.3, 2.3, 1);
  glow.position.y = 1.05;
  group.add(glow);

  group.add(createContactShadow(0.65, 0.44));
  group.userData = { root, headGroup, propeller };
  group.position.set(gx * TILE_SIZE, 0, gz * TILE_SIZE);
  return group;
}

export { getAlertTex };
