import * as THREE from 'three';

/**
 * 1. 自訂 GLSL 太陽散射漸層天空穹頂 + 緩慢飄動手繪雲海
 */
export function createFairytaleSkyDome(sunDirection, cloudTex = null) {
  const skyUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: sunDirection.clone().normalize() },
    uCloudTex: { value: cloudTex },
    uZenithColor: { value: new THREE.Color('#2074df') },
    uMidSkyColor: { value: new THREE.Color('#6ec6ff') },
    uHorizonColor: { value: new THREE.Color('#fff1cf') },
    uSunColor: { value: new THREE.Color('#fff9dc') },
  };

  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform sampler2D uCloudTex;
      uniform vec3 uZenithColor;
      uniform vec3 uMidSkyColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      varying vec3 vWorldDir;

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, 0.0, 1.0);

        // Rich storybook atmospheric gradient
        vec3 sky = mix(uHorizonColor, uMidSkyColor, pow(elev, 0.42));
        sky = mix(sky, uZenithColor, pow(elev, 1.25));

        // Mie scattering halo + golden sun disc
        float sunCos = max(dot(dir, uSunDir), 0.0);
        float halo = pow(sunCos, 9.0) * 0.42 + pow(sunCos, 72.0) * 0.65;
        float disc = smoothstep(0.9968, 0.9992, sunCos);
        sky += uSunColor * halo;
        sky = mix(sky, vec3(1.0, 0.99, 0.92), disc);

        // Seamless planar-projected drifting clouds (zero atan wrap seam)
        if (dir.y > 0.02) {
          vec2 cloudUV = dir.xz / (dir.y + 0.32) * 0.34;
          vec2 uv1 = cloudUV + vec2(uTime * 0.012, uTime * 0.004);
          vec2 uv2 = cloudUV * 1.65 - vec2(uTime * 0.007, -uTime * 0.003) + vec2(0.37, 0.19);

          float d1 = texture2D(uCloudTex, uv1).r;
          float d2 = texture2D(uCloudTex, uv2).r;

          float density = clamp(d1 * 0.70 + d2 * 0.38, 0.0, 1.0);
          float cloudMask = smoothstep(0.22, 0.80, density);
          cloudMask *= smoothstep(0.02, 0.20, dir.y) * (1.0 - smoothstep(0.76, 0.99, dir.y) * 0.35);

          vec3 cloudShadow = mix(vec3(0.84, 0.92, 0.99), vec3(0.96, 0.94, 0.91), pow(sunCos, 2.0));
          vec3 cloudBright = mix(vec3(1.0, 0.99, 0.98), vec3(1.0, 0.95, 0.82), pow(sunCos, 3.0));
          vec3 cloudCol = mix(cloudShadow, cloudBright, clamp(d1 * 0.85 + sunCos * 0.25, 0.0, 1.0));
          sky = mix(sky, cloudCol, cloudMask * 0.86);
        }

        // Soft warm horizon mist
        float mist = exp(-abs(dir.y) * 10.0) * 0.30;
        sky = mix(sky, uHorizonColor, mist);

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(160, 48, 32), material);
  return { mesh, uniforms: skyUniforms };
}

/**
 * 1B. 預設外太空 360° 深空星穹著色器（銀河星雲帶＋極光＋3層無縫閃爍星海＋星體太陽＋流星）
 */
export function createSpaceSkyDome(sunDirection, cloudTex = null) {
  const skyUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: sunDirection.clone().normalize() },
    uCloudTex: { value: cloudTex },
    uZenithColor: { value: new THREE.Color('#02040a') },
    uMidSkyColor: { value: new THREE.Color('#070c22') },
    uHorizonColor: { value: new THREE.Color('#111b3d') },
    uSunColor: { value: new THREE.Color('#fff5d6') },
  };

  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform sampler2D uCloudTex;
      uniform vec3 uZenithColor;
      uniform vec3 uMidSkyColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      varying vec3 vWorldDir;

      vec3 hash33(vec3 p) {
        p = fract(p * vec3(0.1031, 0.1030, 0.0973));
        p += dot(p, p.yxz + 33.33);
        return fract((p.xxy + p.yxx) * p.zyx);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n000 = hash33(i + vec3(0.0, 0.0, 0.0)).x;
        float n100 = hash33(i + vec3(1.0, 0.0, 0.0)).x;
        float n010 = hash33(i + vec3(0.0, 1.0, 0.0)).x;
        float n110 = hash33(i + vec3(1.0, 1.0, 0.0)).x;
        float n001 = hash33(i + vec3(0.0, 0.0, 1.0)).x;
        float n101 = hash33(i + vec3(1.0, 0.0, 1.0)).x;
        float n011 = hash33(i + vec3(0.0, 1.0, 1.0)).x;
        float n111 = hash33(i + vec3(1.0, 1.0, 1.0)).x;
        return mix(
          mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
          mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
          f.z
        );
      }

      float fbm3(vec3 p) {
        float val = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 3; i++) {
          val += amp * noise3(p);
          p = p * 2.07 + vec3(13.1, 7.7, 5.3);
          amp *= 0.5;
        }
        return val;
      }

      vec3 starLayer(vec3 dir, float scale, float threshold, float timeVal, float glowPower, float spikeStrength) {
        vec3 grid = dir * scale;
        vec3 cell = floor(grid);
        vec3 f = fract(grid) - 0.5;
        vec3 rnd = hash33(cell);
        if (rnd.x < threshold) return vec3(0.0);
        vec3 offset = (rnd - 0.5) * 0.5;
        vec3 diff = f - offset;
        float d = length(diff);
        float radius = mix(0.12, 0.32, fract(rnd.y * 17.3));
        float core = smoothstep(radius, 0.0, d);
        float halo = exp(-d * glowPower) * step(d, 0.48);

        float spikes = 0.0;
        if (spikeStrength > 0.0) {
          vec3 refUp = abs(dir.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 tangent = normalize(cross(refUp, dir));
          vec3 bitangent = cross(dir, tangent);
          float sx = abs(dot(diff, tangent));
          float sy = abs(dot(diff, bitangent));
          spikes = max(exp(-sx * 44.0) * exp(-sy * 7.5), exp(-sy * 44.0) * exp(-sx * 7.5)) * step(d, 0.46) * spikeStrength;
        }

        float twinkle = 0.70 + 0.30 * sin(timeVal * (1.6 + rnd.z * 3.4) + rnd.y * 62.8318);
        vec3 tint = mix(vec3(0.72, 0.90, 1.0), vec3(1.0, 0.90, 0.72), rnd.y);
        if (rnd.z > 0.82) tint = mix(tint, vec3(0.92, 0.74, 1.0), 0.6);
        float coreGain = spikeStrength > 0.0 ? 1.85 : 1.4;
        return tint * (core * coreGain + halo * 0.52 + spikes) * twinkle;
      }

      float shootStreak(vec3 dir, vec3 mStart, vec3 mEnd, float cyc) {
        if (cyc >= 0.15 || dir.y <= 0.14) return 0.0;
        float mt = cyc / 0.15;
        vec3 mPos = normalize(mix(mStart, mEnd, mt));
        vec3 mTail = normalize(mix(mStart, mEnd, max(0.0, mt - 0.28)));
        vec3 seg = mPos - mTail;
        float segLenSq = max(dot(seg, seg), 0.00001);
        float proj = clamp(dot(dir - mTail, seg) / segLenSq, 0.0, 1.0);
        float distToSeg = length(dir - (mTail + seg * proj));
        return smoothstep(0.0072, 0.0004, distToSeg) * proj * sin(mt * 3.14159);
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, 0.0, 1.0);

        // Deep cosmic vertical gradient
        vec3 sky = mix(uHorizonColor, uMidSkyColor, pow(elev, 0.45));
        sky = mix(sky, uZenithColor, pow(elev, 1.15));
        if (dir.y < 0.0) {
          sky = mix(uHorizonColor, vec3(0.01, 0.02, 0.05), clamp(-dir.y * 2.5, 0.0, 1.0));
        }

        // Tilted Milky Way + procedural 3D FBM nebula filaments (peak < 0.85 for crisp selective bloom)
        float cTilt = 0.829;
        float sTilt = 0.559;
        vec3 galDir = vec3(
          dir.x * cTilt - dir.y * sTilt,
          dir.x * sTilt + dir.y * cTilt,
          dir.z
        );
        float galBand = exp(-abs(galDir.y + 0.12 * sin(galDir.z * 2.4)) * 3.0);

        vec2 nebUV = vec2(galDir.x * 0.42 + galDir.z * 0.28, galDir.y * 0.82) + vec2(uTime * 0.0022, uTime * 0.0010);
        vec2 nebUV2 = vec2(dir.x * 0.34 - dir.z * 0.36, dir.y * 0.58) - vec2(uTime * 0.0016, -uTime * 0.0009);
        float texN1 = texture2D(uCloudTex, nebUV).r;
        float texN2 = texture2D(uCloudTex, nebUV2 * 1.65 + vec2(0.37, 0.61)).r;
        float fbmHi = fbm3(galDir * 4.2 + vec3(uTime * 0.005));
        float fbmDust = fbm3(galDir * 6.8 + vec3(2.4));

        float n1 = mix(texN1, fbmHi, 0.42);
        float n2 = mix(texN2, fbmDust, 0.35);
        float nebMask = smoothstep(0.18, 0.82, n1 * 0.64 + n2 * 0.44);
        float dustLane = smoothstep(0.40, 0.78, fbmDust);
        float horizonFade = smoothstep(-0.08, 0.12, dir.y);

        vec3 colCyan = vec3(0.13, 0.83, 0.93);
        vec3 colViolet = vec3(0.66, 0.33, 0.97);
        vec3 colSapphire = vec3(0.15, 0.39, 0.92);
        vec3 colGold = vec3(0.96, 0.62, 0.04);

        vec3 nebulaCol = mix(colSapphire, colViolet, smoothstep(0.25, 0.75, n2));
        nebulaCol = mix(nebulaCol, colCyan, smoothstep(0.45, 0.88, n1) * 0.72);
        nebulaCol = mix(nebulaCol, colGold, pow(galBand, 2.2) * smoothstep(0.54, 0.90, n1) * 0.48);
        nebulaCol *= (1.0 - dustLane * 0.56);

        sky += nebulaCol * nebMask * (0.24 + galBand * 0.44) * horizonFade;

        // Animated Aurora Borealis curtains near horizon
        float auroraBand = smoothstep(0.02, 0.11, dir.y) * smoothstep(0.34, 0.12, dir.y);
        float curtain1 = sin(dir.x * 16.0 + dir.z * 11.0 + uTime * 0.7 + fbm3(dir * 5.0 + uTime * 0.08) * 3.0) * 0.5 + 0.5;
        float curtain2 = cos(dir.x * 8.5 - dir.z * 14.0 - uTime * 0.45) * 0.5 + 0.5;
        float verticalRays = 0.65 + 0.35 * sin(dir.x * 42.0 + dir.z * 38.0 + uTime * 1.4);
        vec3 auroraCol = mix(vec3(0.06, 0.94, 0.78), vec3(0.70, 0.30, 0.98), curtain2);
        sky += auroraCol * auroraBand * pow(curtain1, 1.7) * verticalRays * 0.32;

        // 3-layer seamless 3D starfield (hero layer triggers HDR bloom + 4-point diffraction spikes)
        if (dir.y > -0.1) {
          float starFade = smoothstep(-0.08, 0.08, dir.y);
          vec3 stars = vec3(0.0);
          stars += starLayer(dir, 190.0, 0.935, uTime, 9.5, 0.0) * 0.55;
          stars += starLayer(dir, 95.0, 0.955, uTime * 1.15, 7.5, 0.0) * 0.98;
          stars += starLayer(dir, 42.0, 0.972, uTime * 0.85, 5.2, 0.88) * 1.45;
          sky += stars * starFade;
        }

        // Dual staggered shooting stars
        float s1 = shootStreak(dir, normalize(vec3(-0.45, 0.72, -0.52)), normalize(vec3(0.28, 0.36, -0.88)), mod(uTime * 0.18, 1.0));
        float s2 = shootStreak(dir, normalize(vec3(0.55, 0.68, -0.48)), normalize(vec3(-0.18, 0.32, -0.92)), mod(uTime * 0.13 + 0.52, 1.0));
        sky += vec3(0.88, 0.98, 1.0) * (s1 + s2) * 2.4;

        // Celestial Star-Sun beacon aligned with directional key light (blooms softly)
        float sunCos = max(dot(dir, uSunDir), 0.0);
        float corona = pow(sunCos, 14.0) * 0.36 + pow(sunCos, 96.0) * 0.95;
        float disc = smoothstep(0.9975, 0.9994, sunCos);
        sky += uSunColor * corona;
        sky = mix(sky, vec3(1.25, 1.18, 1.06), disc);

        // Soft twilight mist right along horizon
        float mist = exp(-abs(dir.y) * 13.0) * 0.24;
        sky = mix(sky, uHorizonColor, mist);

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(340, 56, 36), material);
  return { mesh, uniforms: skyUniforms };
}

/**
 * 2. 雙開魔法大門內的旋轉發光傳送門 GLSL Shader
 */
export function createPortalVortexMaterial() {
  const uniforms = {
    uTime: { value: 0 },
    uActive: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uActive;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float a = atan(p.y, p.x);

        // High-energy futuristic space-station holographic vortex (always swirling in blue standby, supercharged when unlocked)
        float speed = mix(2.8, 5.6, uActive);
        float spiral1 = sin(a * 7.0 - r * 14.0 + uTime * speed) * 0.5 + 0.5;
        float spiral2 = cos(a * 5.0 + r * 10.0 - uTime * (speed * 0.72)) * 0.5 + 0.5;
        float spiral3 = sin(a * 12.0 - r * 22.0 + uTime * (speed * 1.35)) * 0.5 + 0.5;
        float core = exp(-r * 2.2);
        float innerRing = smoothstep(0.08, 0.0, abs(r - 0.68 + sin(a * 6.0 + uTime * 2.0) * 0.02));
        float outerRing = smoothstep(0.11, 0.0, abs(r - 0.88));
        float edgeMask = smoothstep(1.0, 0.84, r);

        vec3 colDeep = vec3(0.03, 0.24, 0.68);
        vec3 colElectric = vec3(0.14, 0.78, 1.0);
        vec3 colMint = vec3(0.20, 0.98, 0.80);
        vec3 colCore = vec3(0.90, 0.98, 1.0);

        vec3 baseCol = mix(colDeep, colElectric, spiral1 * 0.7 + spiral2 * 0.3);
        vec3 unlockedCol = mix(colElectric, colMint, spiral1 * 0.65 + spiral3 * 0.35);
        vec3 col = mix(baseCol, unlockedCol, uActive);

        col += colElectric * innerRing * 1.15;
        col += mix(colElectric, colMint, uActive) * outerRing * 1.35;
        col += colCore * core * mix(0.85, 1.45, uActive);

        float presence = mix(0.72, 1.0, uActive);
        float alpha = edgeMask * (0.52 + spiral1 * 0.38 + core * 0.45 + outerRing * 0.4) * presence;
        gl_FragColor = vec4(col * mix(1.25, 1.75, uActive), clamp(alpha, 0.0, 0.96));
      }
    `,
  });

  return { material, uniforms };
}

/**
 * 3. 大門斜射體積感陽光光束（Volumetric God Rays）
 */
export function createSunbeamMaterial() {
  const uniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#dbeafe') },
    uIntensity: { value: 0.26 },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      void main() {
        float fresnel = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 1.5);
        float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float shimmer = 0.82 + 0.18 * sin(vUv.x * 18.0 + uTime * 1.4) * cos(vUv.y * 6.0 - uTime * 0.8);
        float alpha = fresnel * verticalFade * shimmer * uIntensity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  return { material, uniforms };
}

/**
 * 4. 為 InstancedMesh 立體小草加上微風波浪擺動著色器
 */
export function createWindGrassMaterial() {
  const windUniforms = {
    uTime: { value: 0 },
  };

  const material = new THREE.MeshStandardMaterial({
    color: '#67c84e',
    roughness: 0.78,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uTime;
        `
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        float tipWeight = clamp(position.y / 0.58, 0.0, 1.0);
        vec3 instOrigin = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        float wave = sin(uTime * 1.9 + instOrigin.x * 0.28 + instOrigin.z * 0.22) * 0.12
                   + cos(uTime * 1.2 + instOrigin.x * 0.14 - instOrigin.z * 0.19) * 0.06;
        transformed.x += wave * tipWeight * tipWeight;
        transformed.z += wave * 0.55 * tipWeight * tipWeight;
        `
      );
  };

  return { material, uniforms: windUniforms };
}

/**
 * 5. 柔和圓形光點粒子貼圖（供漂浮陽光微粒與魔法吸取拖尾使用）
 */
export function createSoftGlowSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,250,210,0.85)');
  g.addColorStop(0.7, 'rgba(255,230,150,0.22)');
  g.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 4. 抗重複貼圖著色器（雙重旋轉 UV 混合 + 宏觀色調變化 + 山峰高度漸層，減少近看扭曲與重複格紋）
 */
export function applyAntiTilingShader(
  material,
  { tintStrength = 0.12, macroFreq = 0.22, heightBlend = false, peakColor = '#cfe7dc' } = {}
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMacroFreq = { value: macroFreq };
    shader.uniforms.uTintStrength = { value: tintStrength };
    shader.uniforms.uHeightBlend = { value: heightBlend ? 1.0 : 0.0 };
    shader.uniforms.uPeakColor = { value: new THREE.Color(peakColor) };

    shader.vertexShader =
      `
      varying vec3 vAntiTileWorldPos;
      ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vAntiTileWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `
      );

    shader.fragmentShader =
      `
      uniform float uMacroFreq;
      uniform float uTintStrength;
      uniform float uHeightBlend;
      uniform vec3 uPeakColor;
      varying vec3 vAntiTileWorldPos;
      ` +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #ifdef USE_MAP
          vec4 baseSample = texture2D(map, vMapUv);
          vec2 rotUv = vec2(
            vMapUv.x * 0.866 - vMapUv.y * 0.5,
            vMapUv.x * 0.5 + vMapUv.y * 0.866
          ) * 0.73 + vec2(0.37, 0.61);
          vec4 altSample = texture2D(map, rotUv);
          float blendMask = 0.5 + 0.5 * sin(vMapUv.x * 3.1 + cos(vMapUv.y * 2.7) * 1.4);
          vec4 sampledDiffuseColor = mix(baseSample, altSample, blendMask * 0.42);
          float macroWave = sin(vAntiTileWorldPos.x * uMacroFreq) * cos(vAntiTileWorldPos.z * uMacroFreq);
          sampledDiffuseColor.rgb *= (1.0 + macroWave * uTintStrength);
          if (uHeightBlend > 0.5) {
            float hMix = smoothstep(8.0, 22.0, vAntiTileWorldPos.y);
            sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, uPeakColor, hMix * 0.68);
          }
          diffuseColor *= sampledDiffuseColor;
        #endif
        `
      );
  };
  material.customProgramCacheKey = () => `anti-tile-${tintStrength}-${macroFreq}-${heightBlend}`;
  return material;
}

/**
 * 5. 行星與衛星大氣層 Fresnel 散射光暈著色器
 */
export function createPlanetAtmosphereMaterial(colorHex = '#38bdf8', rimPower = 3.0, intensity = 1.4) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    fog: false,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uRimPower: { value: rimPower },
      uIntensity: { value: intensity },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uRimPower;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = pow(clamp(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0), uRimPower);
        gl_FragColor = vec4(uColor * uIntensity * rim, rim * 0.85);
      }
    `,
  });
}

/**
 * 6. 星光鏡面反射水池著色器（雙向波紋、深空星雲 Fresnel 倒影、水底符文焦散與星光高光）
 */
export function createStarlightWaterMaterial() {
  const uniforms = {
    uTime: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying vec3 vViewDir;
      void main() {
        vec2 p = vWorldPos.xz;
        float w1 = sin(p.x * 2.6 + uTime * 1.45) * cos(p.y * 2.2 - uTime * 1.15);
        float w2 = sin((p.x + p.y) * 4.1 - uTime * 1.9) * 0.6;
        float w3 = cos((p.x - p.y) * 5.8 + uTime * 2.3) * 0.4;

        vec3 N = normalize(vec3((w1 + w2) * 0.14, 1.0, (w2 - w3) * 0.14));
        vec3 V = normalize(vViewDir);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

        vec3 deepWater = vec3(0.02, 0.07, 0.19);
        vec3 reflDir = reflect(-V, N);
        vec3 skyRefl = mix(vec3(0.11, 0.30, 0.82), vec3(0.14, 0.83, 0.93), clamp(reflDir.x * 0.5 + 0.5, 0.0, 1.0));
        skyRefl = mix(skyRefl, vec3(0.66, 0.33, 0.97), clamp(reflDir.z * 0.5 + 0.5, 0.0, 1.0) * 0.45);

        vec3 col = mix(deepWater, skyRefl, 0.25 + fresnel * 0.72);

        float caustic = pow(clamp(0.5 + 0.5 * sin(p.x * 3.8 + w2 * 2.2) * cos(p.y * 3.8 - w1 * 2.2), 0.0, 1.0), 3.0);
        col += vec3(0.18, 0.88, 0.95) * caustic * 0.28;

        float radial = length(vUv - 0.5) * 2.0;
        float runeAngle = atan(vUv.y - 0.5, vUv.x - 0.5 + 1e-5);
        float runeRing = smoothstep(0.05, 0.0, abs(radial - 0.58)) * (0.65 + 0.35 * sin(uTime * 2.4 + runeAngle * 6.0));
        col += vec3(0.35, 0.95, 1.0) * runeRing * 0.85;

        vec3 sunDir = normalize(vec3(0.65, 0.55, 0.48));
        vec3 reflLight = reflect(-sunDir, N);
        float spec = pow(max(dot(reflLight, V), 0.0), 48.0);
        col += vec3(1.15, 1.08, 0.88) * spec * 1.45;

        gl_FragColor = vec4(col, 0.88);
      }
    `,
  });
  return { material, uniforms };
}

/**
 * 7. 大道能量導流脈衝光帶著色器（流動星光脈衝導引前往魔法大門）
 */
export function createEnergyConduitMaterial(colorHex = '#38bdf8', accentHex = '#fde047') {
  const uniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(colorHex) },
    uAccent: { value: new THREE.Color(accentHex) },
  };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform vec3 uAccent;
      varying vec2 vUv;
      void main() {
        float across = smoothstep(0.5, 0.06, abs(vUv.x - 0.5));
        float pulse1 = pow(0.5 + 0.5 * sin(vUv.y * 44.0 - uTime * 3.8), 6.0);
        float pulse2 = pow(0.5 + 0.5 * cos(vUv.y * 18.0 - uTime * 2.2 + 1.5), 4.0);
        vec3 col = mix(uColor, uAccent, pulse1 * 0.72);
        float intensity = across * (0.45 + pulse1 * 1.35 + pulse2 * 0.55);
        gl_FragColor = vec4(col * intensity, across * 0.86);
      }
    `,
  });
  return { material, uniforms };
}

