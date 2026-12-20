import * as THREE from 'three';

let sharedToonGradient = null;
const particleTexCache = new Map();

/**
 * Rampa de sombreado Cel-Shading (4 bandas suaves estilo Wind Waker / cuento ilustrado).
 */
export function getToonGradientMap() {
  if (sharedToonGradient) return sharedToonGradient;
  const data = new Uint8Array([
    82, 82, 108, 255,   // sombra estilizada con tinte frío
    148, 146, 168, 255, // tono medio
    218, 216, 226, 255, // luz principal
    255, 255, 255, 255, // brillo cel limpio
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedToonGradient = tex;
  return tex;
}

/**
 * Crea un MeshToonMaterial estilizado compatible con los parámetros habituales.
 */
export function createToonMaterial({
  color = 0xffffff,
  map = null,
  bumpMap = null,
  bumpScale = 0.08,
  emissive = 0x000000,
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  side = THREE.FrontSide,
} = {}) {
  const mat = new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonGradientMap(),
    emissive,
    emissiveIntensity,
    transparent,
    opacity,
    side,
  });
  if (map) mat.map = map;
  if (bumpMap) {
    mat.bumpMap = bumpMap;
    mat.bumpScale = bumpScale;
  }
  return mat;
}

/**
 * Convierte materiales estándar de un árbol 3D a estilo Cel-Shading (Opción A)
 * y añade opcionalmente contornos de tinta (inverted hull) + sombras.
 */
export function stylizeGroupToon(
  root,
  {
    outlineColor = 0x190d2c,
    outlineThickness = 0.045,
    addOutlines = true,
    castShadow = true,
    receiveShadow = true,
    maxOutlineMeshes = 28,
    remapObjects = [],
  } = {}
) {
  if (!root) return root;
  const gradientMap = getToonGradientMap();
  const outlineMat = new THREE.MeshBasicMaterial({
    color: outlineColor,
    side: THREE.BackSide,
  });

  const materialMap = new Map();
  const meshesToOutline = [];
  root.traverse((child) => {
    if (!child.isMesh || child.userData?.isOutline || child.userData?.skipToon) return;
    if (castShadow) child.castShadow = true;
    if (receiveShadow) child.receiveShadow = true;

    const src = child.material;
    if (src && src.isMeshStandardMaterial) {
      let toon = materialMap.get(src);
      if (!toon) {
        toon = new THREE.MeshToonMaterial({
          color: src.color ? src.color.clone() : new THREE.Color(0xffffff),
          map: src.map || null,
          bumpMap: src.bumpMap || null,
          bumpScale: src.bumpScale ?? 0.08,
          emissive: src.emissive ? src.emissive.clone() : new THREE.Color(0x000000),
          emissiveIntensity: src.emissiveIntensity ?? 0,
          transparent: Boolean(src.transparent),
          opacity: src.opacity ?? 1,
          side: src.side ?? THREE.FrontSide,
          gradientMap,
        });
        materialMap.set(src, toon);
      }
      child.material = toon;
    }

    if (
      addOutlines &&
      !child.material?.transparent &&
      child.geometry &&
      !child.userData?.noOutline
    ) {
      meshesToOutline.push(child);
    }
  });

  // Actualizar referencias a materiales guardadas en userData o en props externos
  const containers = [root.userData, ...remapObjects].filter(Boolean);
  for (const obj of containers) {
    for (const [k, val] of Object.entries(obj)) {
      if (val && materialMap.has(val)) {
        obj[k] = materialMap.get(val);
      }
    }
  }

  if (addOutlines) {
    const limit = Math.min(maxOutlineMeshes, meshesToOutline.length);
    for (let i = 0; i < limit; i++) {
      const mesh = meshesToOutline[i];
      // Evitar contornos en planos 2D o anillos delgados
      const geoType = mesh.geometry.type || '';
      if (geoType.includes('Plane') || geoType.includes('Ring') || geoType.includes('Circle')) {
        continue;
      }
      const outline = new THREE.Mesh(mesh.geometry, outlineMat);
      outline.scale.setScalar(1 + outlineThickness);
      outline.userData.isOutline = true;
      outline.raycast = () => {};
      mesh.add(outline);
    }
  }

  return root;
}

/**
 * Sombra de contacto estilizada (evita la sensación de objetos flotando incluso en calidad baja).
 */
export function createContactShadow(radius = 0.72, opacity = 0.42) {
  const tex = getSoftParticleTexture('shadow');
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  mesh.userData.skipToon = true;
  mesh.userData.noOutline = true;
  mesh.raycast = () => {};
  return mesh;
}

/**
 * Texturas suaves para partículas (círculo brillante, estrella, pétalo, sombra de contacto)
 * para eliminar los cuadrados feos de PointsMaterial por defecto.
 */
export function getSoftParticleTexture(kind = 'circle') {
  if (particleTexCache.has(kind)) return particleTexCache.get(kind);

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');

  if (kind === 'shadow') {
    const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0, 'rgba(14, 7, 28, 0.9)');
    g.addColorStop(0.55, 'rgba(18, 9, 36, 0.48)');
    g.addColorStop(1, 'rgba(18, 9, 36, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  } else if (kind === 'star') {
    ctx.translate(32, 32);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,244,210,0.85)');
    g.addColorStop(1, 'rgba(255,230,170,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 28 : 9;
      const a = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'petal') {
    ctx.translate(32, 32);
    ctx.rotate(-0.35);
    const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, 24);
    g.addColorStop(0, 'rgba(255,255,255,0.98)');
    g.addColorStop(0.75, 'rgba(255,215,238,0.88)');
    g.addColorStop(1, 'rgba(255,160,215,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.75, 'rgba(255,255,255,0.25)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  particleTexCache.set(kind, tex);
  return tex;
}

/**
 * Domo de cielo ilustrado con degradado crepuscular, bandas de aurora estilizadas y brillo en el horizonte.
 */
export function createStorybookSkyDome({
  topColor = 0x160f38,
  midColor = 0x301b5c,
  horizonColor = 0x6b3578,
  auroraColor = 0x8ef5dc,
  radius = 135,
} = {}) {
  const uniforms = {
    uTopColor: { value: new THREE.Color(topColor) },
    uMidColor: { value: new THREE.Color(midColor) },
    uHorizonColor: { value: new THREE.Color(horizonColor) },
    uAuroraColor: { value: new THREE.Color(auroraColor) },
    uTime: { value: 0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uAuroraColor;
      uniform float uTime;
      varying vec3 vWorldDir;

      void main() {
        float h = clamp(vWorldDir.y, 0.0, 1.0);
        // Bandas estilizadas suaves tipo acuarela / cel
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.34, h));
        col = mix(col, uTopColor, smoothstep(0.28, 0.85, h));

        // Cintas suaves de aurora mágica en el cielo nocturno
        float wave1 = sin(vWorldDir.x * 5.0 + uTime * 0.25 + sin(vWorldDir.z * 3.0)) * 0.5 + 0.5;
        float wave2 = cos(vWorldDir.z * 6.0 - uTime * 0.18 + vWorldDir.x * 2.5) * 0.5 + 0.5;
        float band = smoothstep(0.18, 0.42, h) * (1.0 - smoothstep(0.55, 0.88, h));
        float aurora = smoothstep(0.62, 0.92, wave1 * wave2) * band;
        col = mix(col, uAuroraColor, aurora * 0.32);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 18), mat);
  dome.userData.uniforms = uniforms;
  dome.userData.skipToon = true;
  dome.raycast = () => {};
  return dome;
}
