import * as THREE from 'three';

let sharedToonGradient = null;
const particleTexCache = new Map();

/**
 * Rampa de sombreado Cel-Shading (4 bandas suaves estilo Wind Waker / cuento ilustrado).
 */
export function getToonGradientMap() {
  if (sharedToonGradient) return sharedToonGradient;
  const data = new Uint8Array([
    86, 84, 118, 255,   // sombra estilizada con tinte índigo rico
    154, 150, 178, 255, // tono medio cálido-violeta
    222, 220, 232, 255, // luz principal limpia
    255, 255, 255, 255, // brillo cel vibrante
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
 * Inyecta luz de contorno (Fresnel Rim-Light) estilo Zelda BOTW / Wind Waker
 * sobre un MeshToonMaterial para dar volumen luminoso y lectura cinematográfica.
 */
export function attachCelRimLight(mat, { rimColor = 0xffdcf4, rimStrength = 0.34, rimPower = 2.6 } = {}) {
  if (!mat || !mat.isMeshToonMaterial || mat.userData?.hasRimLight) return mat;
  mat.userData.hasRimLight = true;
  const col = new THREE.Color(rimColor);

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: col };
    shader.uniforms.uRimStrength = { value: rimStrength };
    shader.uniforms.uRimPower = { value: rimPower };

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      uniform vec3 uRimColor;
      uniform float uRimStrength;
      uniform float uRimPower;`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      vec3 rimViewDir = normalize(vViewPosition);
      float rimNdV = clamp(dot(normalize(normal), rimViewDir), 0.0, 1.0);
      float rimFactor = pow(1.0 - rimNdV, uRimPower);
      float rimStep = smoothstep(0.32, 0.72, rimFactor);
      gl_FragColor.rgb += uRimColor * rimStep * uRimStrength;
      #include <dithering_fragment>
      `
    );
  };
  mat.customProgramCacheKey = () => `cel_rim_${rimColor}_${rimStrength}_${rimPower}`;
  return mat;
}

/**
 * Crea un MeshToonMaterial estilizado con opcional Rim-Light cel-shaded.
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
  rimColor = 0xffdcf4,
  rimStrength = 0.28,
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
  if (rimStrength > 0 && !transparent) {
    attachCelRimLight(mat, { rimColor, rimStrength });
  }
  return mat;
}

/**
 * Convierte materiales estándar de un árbol 3D a estilo Cel-Shading (Opción A)
 * con Rim-Light luminoso, contornos de tinta (inverted hull) y sombras reales.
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
    rimColor = 0xffdcf4,
    rimStrength = 0.34,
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
        if (rimStrength > 0 && !src.transparent) {
          attachCelRimLight(toon, { rimColor, rimStrength });
        }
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
 * Sombra de contacto estilizada (evita la sensación de objetos flotando).
 */
export function createContactShadow(radius = 0.72, opacity = 0.46) {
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
 * Texturas suaves para partículas (círculo brillante, estrella, pétalo, niebla, sombra).
 */
export function getSoftParticleTexture(kind = 'circle') {
  if (particleTexCache.has(kind)) return particleTexCache.get(kind);

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');

  if (kind === 'shadow') {
    const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0, 'rgba(12, 5, 24, 0.92)');
    g.addColorStop(0.55, 'rgba(16, 8, 34, 0.5)');
    g.addColorStop(1, 'rgba(16, 8, 34, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  } else if (kind === 'mist') {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(255, 240, 255, 0.34)');
    g.addColorStop(0.55, 'rgba(215, 195, 255, 0.16)');
    g.addColorStop(1, 'rgba(195, 175, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  } else if (kind === 'star') {
    ctx.translate(32, 32);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,244,210,0.88)');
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
 * Domo de cielo ilustrado con degradado crepuscular, nubes pintadas estilo cel-shading,
 * cintas de aurora mágica y destellos sutiles en el horizonte.
 */
export function createStorybookSkyDome({
  topColor = 0x160f38,
  midColor = 0x331d66,
  horizonColor = 0x763b86,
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

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        float h = clamp(vWorldDir.y, 0.0, 1.0);
        // Degradado nocturno ilustrado con banda luminosa en el horizonte
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.32, h));
        col = mix(col, uTopColor, smoothstep(0.26, 0.84, h));

        // Cintas de aurora mágica
        float wave1 = sin(vWorldDir.x * 5.2 + uTime * 0.24 + sin(vWorldDir.z * 3.1)) * 0.5 + 0.5;
        float wave2 = cos(vWorldDir.z * 6.0 - uTime * 0.16 + vWorldDir.x * 2.4) * 0.5 + 0.5;
        float band = smoothstep(0.16, 0.42, h) * (1.0 - smoothstep(0.56, 0.88, h));
        float aurora = smoothstep(0.56, 0.9, wave1 * wave2) * band;
        col = mix(col, uAuroraColor, aurora * 0.36);

        // Nubes estilizadas cel-shaded con borde lunar brillante
        vec2 cloudUv = vWorldDir.xz / (h + 0.32) * 1.45 + vec2(uTime * 0.015, -uTime * 0.009);
        float n = noise(cloudUv) * 0.65 + noise(cloudUv * 2.3 + 4.1) * 0.35;
        float cloudMask = smoothstep(0.57, 0.65, n) * smoothstep(0.06, 0.22, h) * (1.0 - smoothstep(0.52, 0.78, h));
        float cloudRim = smoothstep(0.55, 0.61, n) - smoothstep(0.62, 0.7, n);
        vec3 cloudBody = mix(uMidColor * 1.35, vec3(0.82, 0.72, 0.98), 0.38);
        vec3 cloudEdge = vec3(1.0, 0.92, 0.86);
        col = mix(col, cloudBody, cloudMask * 0.55);
        col += cloudEdge * max(0.0, cloudRim) * smoothstep(0.06, 0.25, h) * 0.22;

        // Halo tibio muy suave en el horizonte
        float horizonGlow = pow(1.0 - h, 6.0);
        col += vec3(0.26, 0.14, 0.28) * horizonGlow * 0.45;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 20), mat);
  dome.userData.uniforms = uniforms;
  dome.userData.skipToon = true;
  dome.raycast = () => {};
  return dome;
}

/**
 * Post-procesado cinematográfico ligero (Storybook Color Grading):
 * realza contraste, vibrancia cel-shaded, calidez sutil en altas luces y viñeta cinematográfica.
 */
export const StorybookGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uSaturation: { value: 1.18 },
    uContrast: { value: 1.06 },
    uVignette: { value: 0.26 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uSaturation;
    uniform float uContrast;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = texel.rgb;

      // Contraste limpio + vibrancia de cuento ilustrado
      col = (col - 0.5) * uContrast + 0.5;
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(luma), col, uSaturation);

      // Toque cálido sutil en las luces altas y tinte púrpura profundo en sombras
      col += vec3(0.018, 0.01, -0.004) * smoothstep(0.55, 1.0, luma);
      col += vec3(0.012, 0.004, 0.022) * (1.0 - smoothstep(0.0, 0.35, luma));

      // Viñeta suave cinematográfica
      vec2 centered = vUv - 0.5;
      float dist = length(centered);
      float vig = smoothstep(0.86, 0.34, dist);
      col *= mix(1.0 - uVignette, 1.0, vig);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), texel.a);
    }
  `,
};
