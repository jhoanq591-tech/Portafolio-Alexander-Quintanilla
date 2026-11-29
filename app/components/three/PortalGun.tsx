"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BackSide, DoubleSide, Group, Mesh, Quaternion, ShaderMaterial, Vector3 } from "three";
import { sceneTime } from "./sceneTime";
import { between, GUN, trip, tripAge } from "./trip";

// Lanzaportales de diseño propio, y el portal que abre en la pared.
type Vec = [number, number, number];

export const GUN_AT: Vec = [-3.84, 1.24, 4.42];
export const WALL_PORTAL: Vec = [-4.36, 2.05, 5.45];

// Piezas de color plano con borde negro, como el resto del garaje.
function Part({ at, color, rotate, children }: { at: Vec; color: string; rotate?: Vec; children: React.ReactNode }) {
  return (
    <group position={at} rotation={rotate}>
      <mesh>
        {children}
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh scale={1.09}>
        {children}
        <meshBasicMaterial color="#000000" side={BackSide} />
      </mesh>
    </group>
  );
}

const FRONT = new Vector3(1, 0, 0);

export function PortalGun({ lit, lightOn, onHover, onUse }: {
  lit: boolean;
  lightOn: boolean;
  onHover: (id: string | null) => void;
  onUse: (id: string) => void;
}) {
  const gun = useRef<Group>(null);
  const bolt = useRef<Mesh>(null);
  const lift = useRef(0);
  const { rest, aim, distance, direction } = useMemo(() => {
    const target = new Vector3(...WALL_PORTAL).sub(new Vector3(...GUN_AT));
    const way = target.clone().normalize();
    return {
      rest: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 2.35),
      aim: new Quaternion().setFromUnitVectors(FRONT, way),
      distance: target.length(),
      direction: way,
    };
  }, []);

  useFrame((_, delta) => {
    const node = gun.current;
    const shot = bolt.current;
    if (!node || !shot) return;
    const age = trip.to === "tv" ? tripAge() : 0;
    const firing = trip.to === "tv";
    lift.current += ((lit ? 1 : 0) - lift.current) * (1 - Math.exp(-Math.min(delta, 0.05) * 7));
    const raise = Math.max(lift.current, firing ? between(age, 0, GUN.aim) : 0);
    const kick = firing && age > GUN.aim && age < GUN.shot ? Math.sin(((age - GUN.aim) / (GUN.shot - GUN.aim)) * Math.PI) : 0;

    node.position.set(...GUN_AT);
    node.position.y += raise * 0.2 + (firing ? 0 : Math.sin(sceneTime() * 2) * 0.012);
    node.position.addScaledVector(direction, -kick * 0.12);
    node.quaternion.copy(rest).slerp(aim, firing ? between(age, 0, GUN.aim) : 0);

    // El disparo: una gota de energía que viaja hasta la pared.
    const flight = (age - GUN.aim) / (GUN.open - GUN.aim);
    shot.visible = firing && flight > 0 && flight < 1;
    if (shot.visible) {
      shot.position.copy(node.position).addScaledVector(direction, 0.32 + flight * (distance - 0.32));
      shot.quaternion.copy(aim);
    }
  });

  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onHover("projects"); };

  return (
    <>
      <group ref={gun} position={GUN_AT} scale={1.35}>
        {/* cuerpo, boca y empuñadura */}
        <Part at={[0, 0, 0]} color="#d9d4c3"><boxGeometry args={[0.34, 0.15, 0.17]} /></Part>
        <Part at={[0.22, 0, 0]} rotate={[0, 0, -Math.PI / 2]} color="#c98b2e"><cylinderGeometry args={[0.045, 0.075, 0.12, 14]} /></Part>
        <Part at={[0.3, 0, 0]} rotate={[0, Math.PI / 2, 0]} color="#e7b13c"><torusGeometry args={[0.055, 0.017, 8, 20]} /></Part>
        <Part at={[-0.07, -0.15, 0]} rotate={[0, 0, -0.28]} color="#2f6f6a"><boxGeometry args={[0.09, 0.2, 0.11]} /></Part>
        <Part at={[0.04, -0.1, 0]} color="#2b2f36"><boxGeometry args={[0.03, 0.07, 0.04]} /></Part>
        {/* cápsula de energía */}
        <mesh position={[-0.02, 0.13, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.062, 0.14, 6, 16]} />
          <meshBasicMaterial color={lit ? "#c8ff7a" : "#7dff4f"} toneMapped={false} />
        </mesh>
        {[-0.11, 0.07].map((x) => (
          <Part key={x} at={[x, 0.11, 0]} rotate={[0, Math.PI / 2, 0]} color="#2f6f6a"><torusGeometry args={[0.068, 0.018, 8, 20]} /></Part>
        ))}
        <Part at={[-0.19, 0.01, 0]} rotate={[0, 0, Math.PI / 2]} color="#d8483c"><cylinderGeometry args={[0.04, 0.04, 0.05, 12]} /></Part>
        {/* resplandor: se nota aunque la luz esté apagada */}
        <mesh position={[-0.02, 0.13, 0]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <meshBasicMaterial color="#6dff3a" transparent opacity={lit ? 0.22 : lightOn ? 0.09 : 0.16} depthWrite={false} />
        </mesh>
        {/* zona de clic */}
        <mesh onPointerOver={over} onPointerOut={() => onHover(null)} onClick={(e) => { e.stopPropagation(); onUse("projects"); }}>
          <boxGeometry args={[0.72, 0.55, 0.4]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      </group>

      <mesh ref={bolt} visible={false}>
        <capsuleGeometry args={[0.035, 0.001, 4, 10]} />
        <meshBasicMaterial color="#b6ff63" />
        <mesh scale={[3.4, 1.6, 1.6]}>
          <sphereGeometry args={[0.05, 12, 10]} />
          <meshBasicMaterial color="#6dff3a" transparent opacity={0.6} depthWrite={false} />
        </mesh>
      </mesh>

      <WallPortal />
    </>
  );
}

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const fragment = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return noise(p) * .65 + noise(p * 2.2) * .35; }
  void main() {
    float a = atan(vUv.y, vUv.x);
    float d = length(vUv) * 1.18 + (fbm(vec2(cos(a), sin(a)) * 3.2 + uTime * .8) - .5) * .17;
    if (d > 1.14) discard;
    float swirl = a + log(d + .08) * 3.4 - uTime * 2.2;
    vec2 s = vec2(cos(swirl), sin(swirl));
    float bands = fbm(s * 2.3 + vec2(d * 6.5, d * 3.0));
    vec3 color = vec3(.07, .52, .24);
    color = mix(color, vec3(.19, .68, .27), step(.43, bands));
    color = mix(color, vec3(.54, .80, .27), step(.55, bands));
    color = mix(color, vec3(.85, .93, .34), step(.64, fbm(s * 3.6 + vec2(d * 9.0, 4.0))) * smoothstep(.18, .55, d));
    color = mix(color, vec3(.22, .98, .14), smoothstep(.90, .95, d));
    gl_FragColor = vec4(color, 1.0 - smoothstep(1.0, 1.14, d) * .8);
  }
`;

function WallPortal() {
  const mesh = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame(() => {
    const node = mesh.current;
    if (!node) return;
    const grow = trip.to === "tv" ? between(tripAge(), GUN.open, GUN.openEnd) : 0;
    node.visible = grow > 0.001;
    // Se abre con un pequeño rebote.
    node.scale.setScalar(grow * (1 + 0.14 * Math.sin(grow * Math.PI)));
    if (material.current) material.current.uniforms.uTime.value = sceneTime() % 1000;
  });

  return (
    <mesh ref={mesh} position={WALL_PORTAL} rotation={[0, Math.PI / 2, 0]} visible={false} renderOrder={2}>
      <circleGeometry args={[1.15, 48]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent side={DoubleSide} />
    </mesh>
  );
}
