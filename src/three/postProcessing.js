import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const CinematicFinishShader = {
  name: 'CinematicFinishShader',
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.24 },
    uChromatic: { value: 0.0011 },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uChromatic;
    uniform float uTime;
    varying vec2 vUv;

    void main() {
      vec2 centered = vUv - 0.5;
      float distSq = dot(centered, centered);
      vec2 offset = centered * distSq * uChromatic;

      float r = texture2D(tDiffuse, clamp(vUv + offset, 0.0, 1.0)).r;
      vec4 base = texture2D(tDiffuse, vUv);
      float b = texture2D(tDiffuse, clamp(vUv - offset, 0.0, 1.0)).b;
      vec3 col = vec3(r, base.g, b);

      // Filmic S-curve micro-contrast & gentle vibrance lift
      vec3 contrasted = col * col * (3.0 - 2.0 * col);
      col = mix(col, contrasted, 0.14);

      float maxC = max(col.r, max(col.g, col.b));
      float minC = min(col.r, min(col.g, col.b));
      float sat = maxC - minC;
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, 1.0 + 0.07 * (1.0 - sat));

      // Subtle cool-shadow / warm-highlight cosmic split tone
      vec3 splitTint = mix(vec3(0.97, 0.99, 1.03), vec3(1.02, 1.01, 0.98), clamp(luma, 0.0, 1.0));
      col *= splitTint;

      // Soft outer lens vignette (reticle center stays untouched)
      col *= mix(1.0, 1.0 - uVignette, smoothstep(0.18, 0.68, distSq));

      // Anti-banding dither for silky cosmic dark gradients (fast sin-free hash)
      vec2 p = fract(gl_FragCoord.xy * vec2(0.1031, 0.1030) + fract(uTime));
      p += dot(p, p.yx + 33.33);
      float dither = (fract((p.x + p.y) * p.x) - 0.5) / 255.0;
      col = clamp(col + dither, 0.0, 1.0);

      gl_FragColor = vec4(col, base.a);
    }
  `,
};

/**
 * 建立 HDR MSAA 後製管線（MSAA HalfFloat -> 半解析度 HDR Bloom -> ACES Output -> 電影級色彩微調與消帶）
 */
export function createPostProcessingPipeline(renderer, scene, camera, { getTargetDPR, isMobile = false }) {
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  const dpr = getTargetDPR();

  let composer = null;
  let bloomPass = null;
  let finishPass = null;

  try {
    let renderTarget;
    const msaaSamples = renderer.capabilities.isWebGL2 ? (isMobile ? 0 : 2) : 0;
    try {
      renderTarget = new THREE.WebGLRenderTarget(Math.floor(w * dpr), Math.floor(h * dpr), {
        type: THREE.HalfFloatType,
        samples: msaaSamples,
      });
    } catch {
      renderTarget = new THREE.WebGLRenderTarget(Math.floor(w * dpr), Math.floor(h * dpr), {
        type: THREE.HalfFloatType,
      });
    }

    composer = new EffectComposer(renderer, renderTarget);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);

    const renderPass = new RenderPass(scene, camera);
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(w * 0.35)), Math.max(1, Math.floor(h * 0.35))),
      0.16,
      0.34,
      1.32
    );
    const outputPass = new OutputPass();
    finishPass = new ShaderPass(CinematicFinishShader);

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);
    composer.addPass(finishPass);
  } catch {
    composer = null;
  }

  const baseBloomStrength = 0.16;
  let bloomPulse = 0;

  return {
    triggerBloomPulse(amount = 0.35) {
      bloomPulse = Math.max(bloomPulse, amount);
    },
    resize(newW, newH, newDpr) {
      if (!composer) return;
      composer.setPixelRatio(newDpr);
      composer.setSize(newW, newH);
      if (bloomPass) {
        bloomPass.resolution.set(Math.max(1, Math.floor(newW * 0.35)), Math.max(1, Math.floor(newH * 0.35)));
      }
    },
    render(ultraQuality, dt, elapsed) {
      bloomPulse = Math.max(0, bloomPulse - dt * 0.9);
      if (bloomPass) {
        bloomPass.strength = baseBloomStrength + bloomPulse;
      }
      if (finishPass) {
        finishPass.uniforms.uTime.value = elapsed;
      }

      if (ultraQuality && composer) {
        try {
          composer.render();
          return;
        } catch {
          composer = null;
        }
      }
      renderer.render(scene, camera);
    },
  };
}
