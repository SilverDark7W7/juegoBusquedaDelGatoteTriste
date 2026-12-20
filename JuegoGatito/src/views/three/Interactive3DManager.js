import * as THREE from 'three';

/**
 * Gestor de interacción directa en 3D con THREE.Raycaster.
 * Permite hacer clic/tocar directamente objetos mágicos y del mundo 3D
 * (cristales, braseros, botones rúnicos, cofres, cocinas, mochila, etc.)
 * sin interferir con el arrastre de cámara.
 */
export class Interactive3DManager {
  constructor({ canvas, camera, getInteractableMeshes, canInteract, onHoverChange, onObjectClick }) {
    this.canvas = canvas;
    this.camera = camera;
    this.getInteractableMeshes = getInteractableMeshes;
    this.canInteract = canInteract;
    this.onHoverChange = onHoverChange;
    this.onObjectClick = onObjectClick;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hoveredId = null;

    this.downX = 0;
    this.downY = 0;
    this.downTime = 0;
    this._lastHoverCheck = 0;

    this.bindEvents();
  }

  bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.downX = e.clientX;
      this.downY = e.clientY;
      this.downTime = performance.now();
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (!this.canInteract()) return;
      const moveDist = Math.hypot(e.clientX - this.downX, e.clientY - this.downY);
      const elapsed = performance.now() - this.downTime;
      // Solo cuenta como clic/toque limpio si no fue un arrastre de cámara
      if (moveDist > 9 || elapsed > 450) return;

      const hit =
        document.pointerLockElement === this.canvas
          ? this.pickAtNdc(0, 0)
          : this.pickAtClient(e.clientX, e.clientY);

      if (hit) {
        this.onObjectClick?.(hit.id, hit.distance, hit.point);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      // En táctil o mientras se arrastra la cámara no hacer raycast costoso en cada frame
      if (e.pointerType === 'touch' || e.buttons !== 0) {
        if (this.hoveredId) this.setHover(null);
        return;
      }
      if (!this.canInteract()) {
        this.setHover(null);
        return;
      }
      const now = performance.now();
      if (now - this._lastHoverCheck < 90) return;
      this._lastHoverCheck = now;
      const hit =
        document.pointerLockElement === this.canvas
          ? this.pickAtNdc(0, 0)
          : this.pickAtClient(e.clientX, e.clientY);
      this.setHover(hit);
    });
  }

  setHover(hit) {
    const nextId = hit ? hit.id : null;
    if (nextId !== this.hoveredId) {
      this.hoveredId = nextId;
      this.canvas.style.cursor = nextId ? 'pointer' : 'grab';
      this.onHoverChange?.(hit);
    }
  }

  pickAtClient(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    return this.pickAtNdc(ndcX, ndcY);
  }

  pickAtNdc(ndcX, ndcY) {
    const entries = this.getInteractableMeshes?.() || [];
    if (entries.length === 0) return null;

    this.pointer.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    this.raycaster.far = 16;

    const roots = entries.map((e) => e.mesh);
    const hits = this.raycaster.intersectObjects(roots, true);
    if (hits.length === 0) return null;

    for (const h of hits) {
      let cur = h.object;
      while (cur) {
        if (cur.userData && cur.userData.interactId) {
          return {
            id: cur.userData.interactId,
            type: cur.userData.interactType,
            distance: h.distance,
            point: h.point,
            mesh: cur,
          };
        }
        cur = cur.parent;
      }
    }
    return null;
  }
}
