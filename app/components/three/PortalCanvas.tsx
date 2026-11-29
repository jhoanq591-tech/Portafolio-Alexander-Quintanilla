"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { between, timeline, trip, tripAge, type Scene } from "./trip";
import { DataTexture, LinearFilter, RepeatWrapping, ShaderMaterial, Vector2 } from "three";

// Portal plano de estilo animado, dibujado por completo con este shader.
const vertex = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform vec2 uSize;
  uniform float uTime;
  uniform float uRise;
  uniform float uHole;
  uniform vec2 uOrigin;

  uniform sampler2D uNoise;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return texture2D(uNoise, (i + f + .5) / 256.0).r;
  }
  float fbm(vec2 p) { return noise(p) * .62 + noise(p * 2.1) * .26 + noise(p * 4.3) * .12; }

  void main() {
    vec2 frag = gl_FragCoord.xy;
    float diag = length(uSize);

    // Nace en un punto de la pantalla y crece hasta cubrirla.
    float rise = uRise;
    vec2 center = mix(uOrigin * uSize, .5 * uSize, rise);
    vec2 radius = vec2(max(diag * .82 * rise, 1.0));

    vec2 q = (frag - center) / radius;
    float d = length(q);
    if (d > 1.4) discard;
    float a = atan(q.y, q.x);
    vec2 ring = vec2(cos(a), sin(a));

    // Borde irregular que se mueve
    d += (fbm(ring * 3.2 + uTime * .45) - .5) * .17;

    // Remolino
    float swirl = a + log(d + .08) * 3.4 - uTime * .85;
    vec2 s = vec2(cos(swirl), sin(swirl));
    float bands = fbm(s * 2.3 + vec2(d * 6.5, d * 3.0));
    float streaks = fbm(s * 3.6 + vec2(d * 9.0 - uTime * .3, 4.0));

    vec3 color = vec3(.07, .52, .24);
    color = mix(color, vec3(.19, .68, .27), step(.43, bands));
    color = mix(color, vec3(.54, .80, .27), step(.55, bands));
    color = mix(color, vec3(.85, .93, .34), step(.64, streaks) * smoothstep(.18, .55, d));
    color = mix(color, vec3(.45, .78, .27), smoothstep(.65, 1.0, d) * .45);

    // Burbujas blancas cerca del borde
    float turn = (a / 6.2831853 + .5) + uTime * .035;
    for (float i = 0.0; i < 2.0; i++) {
      vec2 grid = vec2(34.0 - i * 11.0, 11.0);
      vec2 g = vec2(fract(turn + i * .37) * grid.x, d * grid.y);
      vec2 cell = floor(g);
      vec2 local = fract(g) - .5;
      float size = .16 + .26 * hash(cell + 7.0);
      float dotShape = 1.0 - smoothstep(size - .05, size, length(local * vec2(.85, 1.15)));
      float band = smoothstep(.6, .74, d) * (1.0 - smoothstep(.9, .98, d));
      color = mix(color, vec3(.96, 1.0, .88), dotShape * band * step(.72, hash(cell + i * 19.0)));
    }

    // Borde brillante y halo
    color = mix(color, vec3(.22, .98, .14), smoothstep(.90, .945, d));
    float body = 1.0 - smoothstep(.995, 1.008, d);
    float halo = exp(-max(d - 1.0, 0.0) * 9.0) * .6;
    color = mix(vec3(.09, .72, .07), color, body);
    float alpha = max(body, halo);

    // Abre un hueco desde el centro para revelar la siguiente dimensión
    if (uHole > 0.0) {
      vec2 p = frag - .5 * uSize;
      float pa = atan(p.y, p.x);
      float wobble = (fbm(vec2(cos(pa), sin(pa)) * 3.0 - uTime * .6) - .5) * diag * .09;
      float edge = uHole * diag * .66 + wobble - diag * .05;
      float dist = length(p);
      float lip = 1.0 - smoothstep(0.0, diag * .02, abs(dist - edge));
      color = mix(color, vec3(.22, .98, .14), lip);
      alpha *= smoothstep(edge - 2.0, edge + 2.0, dist);
    }

    gl_FragColor = vec4(color, alpha);
  }
`;

function createNoise() {
  const data = new Uint8Array(256 * 256 * 4);
  let seed = 7;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  const texture = new DataTexture(data, 256, 256);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

type Props = { onSwap: (to: Scene) => void; onArrive: () => void };

function Portal({ onSwap, onArrive }: Props) {
  const material = useRef<ShaderMaterial>(null);
  const swapped = useRef(0);
  const { gl } = useThree();
  const uniforms = useMemo(
    () => ({ uNoise: { value: createNoise() }, uSize: { value: new Vector2(1, 1) }, uTime: { value: 0 }, uRise: { value: 0 }, uHole: { value: 0 }, uOrigin: { value: new Vector2(0.5, 0.52) } }),
    [],
  );

  useFrame((_, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;
    gl.getDrawingBufferSize(u.uSize.value);
    u.uTime.value += Math.min(delta, 0.05);
    const to = trip.to;
    if (!to) {
      u.uRise.value = 0;
      u.uHole.value = 0;
      return;
    }
    const moments = timeline(to);
    const age = tripAge();
    u.uRise.value = between(age, moments.cover, moments.swap);
    u.uHole.value = between(age, moments.reveal, moments.end);
    // Cambia de escena una sola vez, cuando el portal ya cubre todo.
    if (age >= moments.swap && swapped.current !== trip.start) {
      swapped.current = trip.start;
      onSwap(to);
    }
    if (age >= moments.end) onArrive();
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} />
    </mesh>
  );
}

export default function PortalCanvas({ travelling, onSwap, onArrive }: Props & { travelling: boolean }) {
  // Fuera de un viaje no dibuja nada: una capa 3D menos trabajando.
  return (
    <Canvas className={travelling ? "portal-canvas" : "portal-canvas idle"} frameloop={travelling ? "always" : "never"} dpr={1} gl={{ alpha: true, premultipliedAlpha: false, antialias: false, depth: false }} aria-hidden="true">
      <Portal onSwap={onSwap} onArrive={onArrive} />
    </Canvas>
  );
}
