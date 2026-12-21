import * as THREE from 'three';
import { RARITY_META } from '../../data/equipmentData.js';
import { buildSusanaModel, syncSusanaEquipmentVisuals } from './ModelFactory.js';
import { createGlowTexture } from './TextureFactory.js';
import { getSoftParticleTexture } from './ToonMaterials.js';

const SLOT_VIEW_YAW = Object.freeze({
  front: Math.PI - 0.28,
  accessory: Math.PI - 0.2,
  weapon: Math.PI - 0.78,
  armor: Math.PI + 0.85,
  back: 0.12,
});

function shortestAngleDiff(current, target) {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Visor 3D interactivo estilo RPG para el menú de Equipamiento de Susana.
 * Muestra a la gata en tiempo real con su arma, armadura y accesorio equipados (o en vista previa),
 * permite girarla 360° con ratón/táctil y reproduce una animación mágica al equipar reliquias.
 */
export class EquipmentPreview3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.susana = null;
    this.pedestalGroup = null;
    this.pedestalRing = null;
    this.pedestalGlow = null;
    this.pedestalLight = null;
    this.ambientStars = null;

    this.burstGroup = null;
    this.burstParticles = [];
    this.equipRing = null;
    this.equipRingAnim = 0;

    this.rafId = null;
    this.running = false;
    this.lastTime = 0;
    this.elapsed = 0;

    this.yaw = SLOT_VIEW_YAW.front;
    this.targetYaw = null;
    this.autoRotate = true;
    this.isDragging = false;
    this.lastPointerX = 0;

    this.hopAnim = 0;
    this.hopSpinBoost = 0;
    this.rarityFlash = 0;
    this.flashColor = new THREE.Color(0xffd766);
    this.baseRingColor = new THREE.Color(0xf6c96a);

    this.currentEquipped = {};
    this.supported = this._init();
    if (this.supported) {
      this._bindPointerControls();
    }
  }

  _init() {
    if (!this.canvas || typeof window === 'undefined') return false;
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;
    } catch {
      return false;
    }

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    this.camera.position.set(0, 1.48, 3.65);
    this.camera.lookAt(0, 0.86, 0);

    // Iluminación de estudio RPG (cálida frontal + borde mágico rosa/violeta + aura inferior)
    const hemi = new THREE.HemisphereLight(0xf3e8ff, 0x3b1e5a, 1.15);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.38);
    keyLight.position.set(2.8, 4.6, 3.8);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc084fc, 0.85);
    rimLight.position.set(-3.2, 2.8, -2.6);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffb5dc, 0.52);
    fillLight.position.set(-2.4, 1.4, 2.6);
    this.scene.add(fillLight);

    this.pedestalLight = new THREE.PointLight(0xffd766, 1.35, 6);
    this.pedestalLight.position.set(0, 0.45, 0.4);
    this.scene.add(this.pedestalLight);

    this._buildPedestal();
    this._buildSusana();
    this._buildAmbientStars();

    this.burstGroup = new THREE.Group();
    this.scene.add(this.burstGroup);

    this.equipRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.045, 10, 36),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.equipRing.rotation.x = Math.PI / 2;
    this.equipRing.position.y = 0.22;
    this.equipRing.visible = false;
    this.scene.add(this.equipRing);

    this.resize();
    return true;
  }

  _buildPedestal() {
    this.pedestalGroup = new THREE.Group();

    // Base de piedra mágica dorada-violeta
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x2a1848,
      emissive: 0x1b0e36,
      emissiveIntensity: 0.45,
      roughness: 0.42,
      metalness: 0.35,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.98, 0.16, 32), baseMat);
    base.position.y = 0.06;
    this.pedestalGroup.add(base);

    const innerDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.74, 0.78, 0.04, 32),
      new THREE.MeshStandardMaterial({
        color: 0x3b2268,
        emissive: 0x5c2d91,
        emissiveIntensity: 0.4,
        roughness: 0.3,
        metalness: 0.4,
      })
    );
    innerDisc.position.y = 0.145;
    this.pedestalGroup.add(innerDisc);

    // Anillo rúnico brillante giratorio
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf6c96a,
      transparent: true,
      opacity: 0.88,
    });
    this.pedestalRing = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.028, 8, 40), ringMat);
    this.pedestalRing.rotation.x = Math.PI / 2;
    this.pedestalRing.position.y = 0.155;
    this.pedestalGroup.add(this.pedestalRing);

    // 6 gemas rúnicas alrededor del pedestal (en plano XY local del toro rotado)
    const runeGemMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), runeGemMat);
      gem.position.set(Math.cos(a) * 0.86, Math.sin(a) * 0.86, -0.015);
      this.pedestalRing.add(gem);
    }

    // Halo de luz suave bajo Susana
    this.pedestalGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(246, 201, 106, 0.78)'),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.pedestalGlow.scale.set(2.2, 2.2, 1);
    this.pedestalGlow.position.y = 0.18;
    this.pedestalGroup.add(this.pedestalGlow);

    this.scene.add(this.pedestalGroup);
  }

  _buildSusana() {
    this.susana = buildSusanaModel();
    this.susana.group.visible = true;
    this.susana.group.scale.setScalar(1.06);
    this.susana.group.position.set(0, 0.16, 0);
    this.susana.group.rotation.y = this.yaw;
    this.scene.add(this.susana.group);
  }

  _buildAmbientStars() {
    const count = 28;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 0.55 + Math.random() * 0.85;
      positions[i * 3] = Math.cos(ang) * r;
      positions[i * 3 + 1] = 0.25 + Math.random() * 1.75;
      positions[i * 3 + 2] = Math.sin(ang) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffdfef,
      size: 0.14,
      map: getSoftParticleTexture('star'),
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.ambientStars = new THREE.Points(geo, mat);
    this.scene.add(this.ambientStars);
  }

  _bindPointerControls() {
    const onDown = (e) => {
      this.isDragging = true;
      this.autoRotate = false;
      this.targetYaw = null;
      this.lastPointerX = e.clientX;
      this.canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointerX;
      this.lastPointerX = e.clientX;
      this.yaw += dx * 0.013;
    };
    const onUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.releasePointerCapture?.(e.pointerId);
    };

    this.canvas.addEventListener('pointerdown', onDown);
    this.canvas.addEventListener('pointermove', onMove);
    this.canvas.addEventListener('pointerup', onUp);
    this.canvas.addEventListener('pointercancel', onUp);
  }

  setEquipped(equipped = {}) {
    this.currentEquipped = { ...equipped };
    if (!this.supported || !this.susana) return;
    syncSusanaEquipmentVisuals(this.susana, this.currentEquipped);
  }

  focusSlot(slot = 'front') {
    const target = SLOT_VIEW_YAW[slot] ?? SLOT_VIEW_YAW.front;
    this.targetYaw = target;
  }

  rotateBy(deltaRad) {
    this.autoRotate = false;
    this.targetYaw = null;
    this.yaw += deltaRad;
  }

  setAutoRotate(enabled) {
    this.autoRotate = Boolean(enabled);
    if (this.autoRotate) {
      this.targetYaw = null;
    }
  }

  toggleAutoRotate() {
    this.setAutoRotate(!this.autoRotate);
    return this.autoRotate;
  }

  triggerEquipEffect({ rarity = 'common', slot = 'weapon', unequip = false } = {}) {
    if (!this.supported) return;
    const rm = RARITY_META[rarity] || RARITY_META.common;
    const colorHex = unequip ? 0x94a3b8 : rm.glowHex || 0xfde047;

    this.flashColor.setHex(colorHex);
    this.rarityFlash = 1.0;
    this.hopAnim = unequip ? 0.55 : 1.0;
    this.hopSpinBoost = unequip ? 0 : 0.45;
    if (!unequip) {
      this.focusSlot(slot);
    }

    // Anillo expansivo mágico
    this.equipRingAnim = 1.0;
    this.equipRing.visible = true;
    this.equipRing.material.color.setHex(colorHex);
    this.equipRing.material.opacity = 0.95;
    this.equipRing.scale.setScalar(0.55);
    this.equipRing.position.y = 0.22;

    // Estallido de estrellitas de rareza al equipar
    const tex = getSoftParticleTexture('star');
    const count = unequip ? 10 : 22;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const r = 0.25 + Math.random() * 0.45;
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: colorHex,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      const scale = 0.14 + Math.random() * 0.16;
      sp.scale.set(scale, scale, 1);
      sp.position.set(Math.cos(ang) * r, 0.35 + Math.random() * 0.5, Math.sin(ang) * r);
      this.burstGroup.add(sp);
      this.burstParticles.push({
        sprite: sp,
        vx: Math.cos(ang) * (0.45 + Math.random() * 0.7),
        vy: 0.95 + Math.random() * 1.15,
        vz: Math.sin(ang) * (0.45 + Math.random() * 0.7),
        life: 0.65 + Math.random() * 0.35,
        maxLife: 0.9,
      });
    }
  }

  resize() {
    if (!this.supported || !this.canvas || !this.renderer || !this.camera) return;
    const width = Math.max(120, this.canvas.clientWidth || 240);
    const height = Math.max(120, this.canvas.clientHeight || 220);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // Ajustar distancia ligeramente si el contenedor es angosto o muy ancho
    this.camera.fov = width / height < 0.92 ? 40 : 34;
    this.camera.updateProjectionMatrix();
  }

  start() {
    if (!this.supported || this.running) return;
    this.running = true;
    this.resize();
    this.lastTime = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this._update(dt);
      this.renderer.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (this.rafId != null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Giro suave automático o hacia el ángulo objetivo de la ranura
    if (!this.isDragging) {
      if (this.targetYaw !== null) {
        const diff = shortestAngleDiff(this.yaw, this.targetYaw);
        this.yaw += diff * Math.min(1, dt * 6.5);
        if (Math.abs(diff) < 0.015) {
          this.yaw = this.targetYaw;
          this.targetYaw = null;
        }
      } else if (this.autoRotate) {
        this.yaw += dt * 0.42;
      }
    }

    // 2. Animación viva de Susana (respiración, orejas, cola, listones y saltito al equipar)
    let hopY = 0;
    let hopScale = 1.06;
    if (this.hopAnim > 0) {
      this.hopAnim = Math.max(0, this.hopAnim - dt * 2.1);
      const p = 1 - this.hopAnim;
      hopY = Math.sin(p * Math.PI) * 0.34;
      hopScale = 1.06 + Math.sin(p * Math.PI) * 0.08;
      if (this.hopSpinBoost > 0) {
        this.yaw += dt * this.hopSpinBoost * 5.2;
        this.hopSpinBoost = Math.max(0, this.hopSpinBoost - dt * 1.1);
      }
    }

    this.susana.group.position.y = 0.16 + hopY;
    this.susana.group.scale.setScalar(hopScale);
    this.susana.group.rotation.y = this.yaw;

    if (this.susana.bodyGroup) {
      this.susana.bodyGroup.position.y = 0.58 + Math.sin(t * 2.6) * 0.014;
    }
    if (this.susana.headGroup) {
      this.susana.headGroup.rotation.z = Math.sin(t * 1.7) * 0.045;
      this.susana.headGroup.rotation.x = Math.sin(t * 2.1) * 0.03 - (this.hopAnim > 0 ? 0.09 : 0);
    }
    if (this.susana.ears?.length === 2) {
      const perk = this.hopAnim > 0 ? 0.16 : 0;
      this.susana.ears[0].rotation.z = 0.24 - perk + Math.sin(t * 3.1) * 0.04;
      this.susana.ears[1].rotation.z = -0.24 + perk - Math.sin(t * 3.1 + 0.6) * 0.04;
    }
    if (this.susana.tail) {
      this.susana.tail.rotation.z = Math.sin(t * 3.0) * 0.22;
      if (this.susana.tailMid) this.susana.tailMid.rotation.z = Math.sin(t * 3.0 - 0.8) * 0.18;
      if (this.susana.tailTip) this.susana.tailTip.rotation.z = Math.sin(t * 3.0 - 1.5) * 0.16;
    }
    if (this.susana.ribbons?.length === 2) {
      this.susana.ribbons[0].rotation.x = 0.35 + Math.sin(t * 3.4) * 0.08;
      this.susana.ribbons[1].rotation.x = 0.35 + Math.cos(t * 3.4) * 0.08;
    }

    // 3. Pedestal y estrellas flotantes
    if (this.pedestalRing) {
      this.pedestalRing.rotation.z = t * 0.35;
    }
    if (this.ambientStars) {
      this.ambientStars.rotation.y = -t * 0.18;
      const pos = this.ambientStars.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * 0.16;
        if (y > 2.05) y = 0.22;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }

    // 4. Destello de rareza en el pedestal y anillo expansivo
    if (this.rarityFlash > 0) {
      this.rarityFlash = Math.max(0, this.rarityFlash - dt * 1.45);
      const mixed = this.baseRingColor.clone().lerp(this.flashColor, this.rarityFlash);
      this.pedestalRing?.material?.color?.copy(mixed);
      this.pedestalLight?.color?.copy(mixed);
      if (this.pedestalLight) this.pedestalLight.intensity = 1.35 + this.rarityFlash * 1.9;
    } else if (this.pedestalLight) {
      this.pedestalLight.intensity = 1.35 + Math.sin(t * 2.5) * 0.15;
    }

    if (this.equipRingAnim > 0) {
      this.equipRingAnim = Math.max(0, this.equipRingAnim - dt * 1.65);
      const p = 1 - this.equipRingAnim;
      this.equipRing.scale.setScalar(0.55 + p * 1.65);
      this.equipRing.position.y = 0.22 + p * 1.35;
      this.equipRing.material.opacity = this.equipRingAnim * 0.9;
      if (this.equipRingAnim <= 0) {
        this.equipRing.visible = false;
      }
    }

    // 5. Partículas del estallido al equipar
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const p = this.burstParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.burstGroup.remove(p.sprite);
        p.sprite.material.dispose();
        this.burstParticles.splice(i, 1);
        continue;
      }
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.y += p.vy * dt;
      p.sprite.position.z += p.vz * dt;
      p.vx *= 0.96;
      p.vz *= 0.96;
      p.vy *= 0.985;
      p.sprite.material.opacity = Math.max(0, p.life / p.maxLife);
    }
  }
}
