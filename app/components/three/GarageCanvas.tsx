"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Box3, Color, FrontSide, DoubleSide, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createGlide, glide } from "./glide";
import { animate, buildItems, PROPS } from "./props";
import { play, startRadio, toggleAudible, useAudible } from "./sounds";

// Modelo: "Rick and Morty Garage (Fan Art)" de Mumladze28, CC BY. Ver CREDITS.md.
export type Hotspot = "projects" | "skills" | "contact";

type Vec = [number, number, number];

// La cámara está junto a la mesa y, en reposo, mira a la esquina de la habitación.
const CAMERA: Vec = [-0.1, 2.4, 2.95];
const CORNER: Vec = [-3.7, 1.55, 6.55];
const MAX_TURN = Math.PI / 2; // 90° como máximo hacia cada lado
const MAX_TILT = 0.3;

const BASE_YAW = Math.atan2(CORNER[0] - CAMERA[0], CORNER[2] - CAMERA[2]);
const BASE_PITCH = Math.atan2(CORNER[1] - CAMERA[1], Math.hypot(CORNER[0] - CAMERA[0], CORNER[2] - CAMERA[2]));

// Etiquetas colocadas sobre los objetos que abren una sección.
const SPOTS: { id: Hotspot | "light"; pin: Vec }[] = [
  { id: "projects", pin: [-4.45, 3.05, 5.35] }, // tablero con hilos
  { id: "skills", pin: [-2.85, 2.75, 6.5] }, // frascos
  { id: "contact", pin: [-4.0, 1.75, 5.15] }, // equipo de radio
  { id: "light", pin: [-1.04, 1.42, -0.6] }, // interruptor
];

const isHotspot = (id: string): id is Hotspot => id === "projects" || id === "skills" || id === "contact";

// Color de la habitación con la luz apagada.
const DARK = new Color(0.13, 0.17, 0.25);
const WHITE = new Color(1, 1, 1);

// Caja invisible: no se mueve con el objeto, así la señal del ratón es estable.
function Zone({ box, onOver, onOut, onClick }: { box: Box3; onOver: () => void; onOut: () => void; onClick: () => void }) {
  const { center, size } = useMemo(() => {
    const dimensions = box.getSize(new Vector3()).toArray().map((v) => Math.max(0.16, v + 0.04)) as Vec;
    return { center: box.getCenter(new Vector3()).toArray() as Vec, size: dimensions };
  }, [box]);
  return (
    <mesh
      position={center}
      onPointerOver={(e) => { e.stopPropagation(); onOver(); }}
      onPointerOut={onOut}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      <boxGeometry args={size} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
    </mesh>
  );
}

function Model({ onReady, lightOn, hovered, hits, onHover, onUse }: {
  onReady: () => void;
  lightOn: boolean;
  hovered: string | null;
  hits: RefObject<Set<string>>;
  onHover: (id: string | null) => void;
  onUse: (id: string) => void;
}) {
  const { scene } = useLoader(GLTFLoader, "/models/garage.glb");

  // El estilo de dibujo animado usa texturas planas: no necesita luces ni sombras.
  useMemo(() => {
    scene.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const source = node.material as MeshStandardMaterial;
      if (!(source instanceof MeshStandardMaterial)) return;
      const outline = source.name === "Outline";
      if (source.map) source.map.anisotropy = 8;
      node.material = new MeshBasicMaterial({
        name: source.name,
        map: source.map,
        color: outline ? "#000000" : source.map ? "#ffffff" : source.color,
        side: outline ? FrontSide : DoubleSide,
        transparent: source.transparent,
        opacity: source.opacity,
        alphaTest: source.alphaTest,
      });
    });
  }, [scene]);

  const items = useMemo(() => buildItems(scene), [scene]);
  const zones = useMemo(() => {
    const result: { key: string; id: string; box: Box3 }[] = [];
    for (const item of items) {
      const shared = item.prop.oneZone ? result.find((z) => z.id === item.prop.id) : undefined;
      if (shared) shared.box.union(item.box);
      else result.push({ key: `${item.prop.id}-${item.index}`, id: item.prop.id, box: item.box.clone() });
    }
    return result;
  }, [items]);

  // Cada material guarda su color original para poder oscurecerlo y recuperarlo.
  const surfaces = useMemo(() => {
    const list: { material: MeshBasicMaterial; base: Color }[] = [];
    scene.traverse((node) => {
      if (!(node instanceof Mesh) || !(node.material instanceof MeshBasicMaterial)) return;
      const material = node.material;
      material.userData.base ??= material.color.clone();
      list.push({ material, base: material.userData.base as Color });
    });
    return list;
  }, [scene]);
  const light = useRef({ level: 1, since: -10, on: true });
  const shade = useRef(new Color());

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    const lamp = light.current;
    if (lamp.on !== lightOn) {
      lamp.on = lightOn;
      lamp.since = time;
    }
    // Al apagar es casi inmediato; al encender parpadea como un tubo fluorescente.
    const age = time - lamp.since;
    const flicker = lightOn && ((age > 0.07 && age < 0.13) || (age > 0.2 && age < 0.24));
    const goal = lightOn && !flicker ? 1 : 0;
    const next = lamp.level + (goal - lamp.level) * (1 - Math.exp(-Math.min(delta, 0.05) * 30));
    if (Math.abs(next - lamp.level) > 0.0005) {
      lamp.level = next;
      for (const { material, base } of surfaces) {
        material.color.copy(base).multiply(shade.current.copy(DARK).lerp(WHITE, next));
      }
    }
    for (const item of items) {
      if (hits.current.has(item.prop.id)) item.hit = time;
      animate(item, hovered === item.prop.id, time, Math.min(delta, 0.05), lightOn);
    }
    hits.current.clear();
  });

  useEffect(onReady, [onReady]);

  return (
    <>
      <primitive object={scene} />
      {zones.map((zone) => (
        <Zone key={zone.key} box={zone.box} onOver={() => onHover(zone.id)} onOut={() => onHover(null)} onClick={() => onUse(zone.id)} />
      ))}
    </>
  );
}

function Rig({ pointer, hold, pins }: {
  pointer: RefObject<{ x: number; y: number }>;
  hold: RefObject<{ object: boolean; control: boolean }>;
  pins: RefObject<(HTMLButtonElement | null)[]>;
}) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const canvas = useThree((state) => state.gl.domElement);
  const look = useRef(createGlide());
  const goal = useRef(new Vector3());
  const point = useRef(new Vector3());

  // Encuadre según la forma de la pantalla. fov: apertura del lente (menos = más cerca).
  // right y down: cuánto se desplaza la vista, como fracción de la pantalla.
  useEffect(() => {
    const lens = camera as PerspectiveCamera;
    const aspect = size.width / size.height;
    const frame =
      aspect >= 1.5 ? { fov: 56, right: 0.12, down: -0.04 } // monitor ancho
      : aspect >= 1 ? { fov: 68, right: 0.08, down: -0.02 } // ventana casi cuadrada
      : { fov: 82, right: 0, down: 0.15 }; // móvil: la mesa queda bajo los botones
    lens.fov = frame.fov;
    lens.setViewOffset(size.width, size.height, -size.width * frame.right, -size.height * frame.down, size.width, size.height);
    lens.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((_, delta) => {
    // Al señalar un objeto o un botón la cámara se queda quieta, para poder hacer clic.
    glide(look.current, pointer.current, hold.current.object || hold.current.control, delta);
    const { x, y } = look.current;
    // Mientras se explora, el texto de la portada se atenúa para no tapar la escena.
    const hero = canvas.closest<HTMLElement>(".hero");
    const looking = String(Math.abs(x) > 0.38);
    if (hero && hero.dataset.looking !== looking) hero.dataset.looking = looking;
    // Curva suave: cerca del centro gira poco y en los bordes llega al máximo.
    const yaw = BASE_YAW - Math.sign(x) * Math.pow(Math.abs(x), 1.35) * MAX_TURN;
    const pitch = BASE_PITCH - y * MAX_TILT;
    camera.position.set(...CAMERA);
    goal.current.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).add(camera.position);
    camera.lookAt(goal.current);
    camera.updateMatrixWorld();

    SPOTS.forEach(({ pin }, i) => {
      const node = pins.current[i];
      if (!node) return;
      const inFront = point.current.set(...pin).applyMatrix4(camera.matrixWorldInverse).z < 0;
      point.current.set(...pin).project(camera);
      // La etiqueta desaparece cuando su objeto queda fuera de la vista.
      const visible = inFront && Math.abs(point.current.x) < 0.92 && Math.abs(point.current.y) < 0.85;
      node.style.visibility = visible ? "" : "hidden";
      const left = ((point.current.x + 1) / 2) * size.width;
      const top = ((1 - point.current.y) / 2) * size.height;
      node.style.transform = `translate(${left}px, ${top}px) translate(-50%, -50%)`;
    });
  });
  return null;
}

export default function GarageCanvas({ active, labels, sound, onPick, onReady }: {
  active: boolean;
  sound: { on: string; off: string };
  labels: Record<Hotspot | "light", string>;
  onPick: (id: Hotspot) => void;
  onReady: () => void;
}) {
  const pointer = useRef({ x: 0, y: 0 });
  const hold = useRef({ object: false, control: false });
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const audible = useAudible();
  const [lightOn, setLightOn] = useState(true);
  const hits = useRef(new Set<string>());

  const hover = (id: string | null) => {
    hold.current.object = id !== null;
    setHovered(id);
  };

  useEffect(() => {
    const clamp = (v: number) => Math.min(1, Math.max(-1, v));
    const move = (e: PointerEvent) => {
      hold.current.control = e.target instanceof Element && Boolean(e.target.closest("a, button, .menu-panel"));
      // El 8% de cada borde ya cuenta como giro completo.
      pointer.current = { x: clamp(((e.clientX / innerWidth) * 2 - 1) / 0.84), y: clamp((e.clientY / innerHeight) * 2 - 1) };
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => { document.body.style.cursor = ""; };
  }, [hovered]);

  // La radio suena sin señal mientras se la señala.
  useEffect(() => {
    if (audible && active && hovered === "contact") return startRadio();
  }, [audible, active, hovered]);

  // Clic en un objeto: se anima, suena y, si corresponde, abre su sección.
  const use = (id: string) => {
    hits.current.add(id);
    const effect = PROPS.find((p) => p.id === id)?.sound;
    if (audible && effect) play(effect);
    if (id === "light") setLightOn((on) => !on);
    if (isHotspot(id)) onPick(id);
  };

  // Si la escena se detiene, no debe quedar ningún objeto marcado.
  useEffect(() => {
    if (!active) hover(null);
  }, [active]);

  return (
    <>
      <div className="garage-3d">
        <Canvas flat frameloop={active ? "always" : "never"} dpr={1} camera={{ fov: 55, position: CAMERA }} aria-hidden="true">
          <color attach="background" args={["#1b1a22"]} />
          <Rig pointer={pointer} hold={hold} pins={pins} />
          <Suspense fallback={null}>
            <Model onReady={onReady} lightOn={lightOn} hovered={hovered} hits={hits} onHover={hover} onUse={use} />
          </Suspense>
        </Canvas>
      </div>
      <button type="button" className="sound-toggle" aria-pressed={audible} onClick={toggleAudible}>
        <span aria-hidden="true">{audible ? "🔊" : "🔇"}</span> {audible ? sound.off : sound.on}
      </button>
      <div className="pins">
        {SPOTS.map(({ id }, i) => (
          <button
            key={id}
            type="button"
            className={hovered === id ? "pin lit" : "pin"}
            ref={(node) => { pins.current[i] = node; }}
            onPointerEnter={() => setHovered(id)}
            onPointerLeave={() => setHovered(null)}
            aria-pressed={id === "light" ? lightOn : undefined}
            onClick={() => use(id)}
          >
            {labels[id]}
          </button>
        ))}
      </div>
    </>
  );
}
