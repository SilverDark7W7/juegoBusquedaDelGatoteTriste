import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Pipeline oficial basado en THREE.GLTFLoader para cargar modelos .glb / .gltf
 * con caché, normalización automática de escala/suelo y soporte de animaciones.
 *
 * Para reemplazar cualquier modelo procedural por un .glb propio, coloca el archivo
 * en `public/models/<nombre>.glb` y regístralo en `CUSTOM_GLB_MODELS` (por ejemplo:
 * `susana: './models/susana.glb'`). Si el archivo no existe, usa el modelo procedural.
 */
export const CUSTOM_GLB_MODELS = {
  // Ejemplo listo para activar cuando añadas modelos .glb en public/models/:
  // susana: './models/susana.glb',
  // sadcat: './models/sadcat.glb',
  // crystal: './models/crystal.glb',
  // brazier: './models/brazier.glb',
};

export class ModelLoader {
  constructor() {
    this.loader = new GLTFLoader();
    this.cache = new Map();
    this.mixers = [];
  }

  /**
   * Carga un archivo .glb/.gltf (con caché) y retorna una instancia clonada
   * normalizada a `targetHeight` y apoyada sobre y = 0.
   */
  async loadModel(url, { targetHeight = 1.6, enableAnimations = true } = {}) {
    if (!url) return null;
    try {
      if (!this.cache.has(url)) {
        this.cache.set(
          url,
          new Promise((resolve, reject) => {
            this.loader.load(url, resolve, undefined, reject);
          })
        );
      }

      const gltf = await this.cache.get(url);
      const root = gltf.scene.clone(true);

      // Normalizar tamaño y apoyar la base en y = 0
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      box.getSize(size);
      if (size.y > 0.0001) {
        const scale = targetHeight / size.y;
        root.scale.setScalar(scale);
        box.setFromObject(root);
      }
      const center = new THREE.Vector3();
      box.getCenter(center);
      root.position.set(-center.x, -box.min.y, -center.z);

      let mixer = null;
      if (enableAnimations && gltf.animations && gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(root);
        const action = mixer.clipAction(gltf.animations[0]);
        action.play();
        this.mixers.push(mixer);
      }

      return { scene: root, mixer, animations: gltf.animations || [] };
    } catch {
      return null;
    }
  }

  /**
   * Intenta reemplazar el contenido visual de un contenedor 3D si existe un .glb
   * configurado para `key` en `CUSTOM_GLB_MODELS`.
   */
  async tryAttachCustomModel(key, hostGroup, options = {}) {
    const url = CUSTOM_GLB_MODELS[key];
    if (!url || !hostGroup) return false;
    const loaded = await this.loadModel(url, options);
    if (!loaded) return false;
    while (hostGroup.children.length > 0) {
      hostGroup.remove(hostGroup.children[0]);
    }
    hostGroup.add(loaded.scene);
    hostGroup.userData.gltfMixer = loaded.mixer;
    return true;
  }

  update(dt) {
    for (const mixer of this.mixers) {
      mixer.update(dt);
    }
  }

  clearMixers() {
    this.mixers = [];
  }
}
