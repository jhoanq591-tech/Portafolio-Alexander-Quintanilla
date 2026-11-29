"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Box3, Color, MathUtils, PerspectiveCamera, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createGlide, glide } from "./glide";
import { sceneTime } from "./sceneTime";
import { mergeRoom } from "./mergeRoom";
import { animateRoom, buildRoom, ROOM_PROPS, type RoomState } from "./roomProps";
import { play, startCrickets, toggleAudible, useAudible } from "./sounds";
import { asset } from "../../../content/asset";

// Sala del televisor: se mira desde el sofá, con un giro de 90° hacia cada lado.
type Vec = [number, number, number];

const EYE: Vec = [0, 1.72, 1.3];
const PITCH = Math.atan2(1.28 - EYE[1], 4.3);
const SCREEN = { x: 0.15, y: 1.88, z: -2.982, width: 2.76, height: 1.553 };
const SWITCH_PIN: Vec = [4.05, 1.68, 0.3];
// En reposo la vista queda centrada en el televisor.
const FACING_TV = -Math.atan2(SCREEN.x - EYE[0], EYE[2] - SCREEN.z);
const DARK = new Color(0.085, 0.11, 0.25);
const WHITE = new Color(1, 1, 1);

type Shared = {
  pointer: RefObject<{ x: number; y: number }>;
  hold: RefObject<{ object: boolean; control: boolean }>;
  screen: RefObject<HTMLDivElement | null>;
  pin: RefObject<HTMLButtonElement | null>;
};

// Matriz CSS que lleva un rectángulo plano a las cuatro esquinas de la pantalla en perspectiva.
function perspective(p: { x: number; y: number }[], width: number, height: number) {
  const [p0, p1, p2, p3] = p;
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, dy3 = p0.y - p1.y + p2.y - p3.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;
  const a = p1.x - p0.x + g * p1.x, b = p3.x - p0.x + h * p3.x;
  const d = p1.y - p0.y + g * p1.y, e = p3.y - p0.y + h * p3.y;
  return `matrix3d(${a / width},${d / width},0,${g / width},${b / height},${e / height},0,${h / height},0,0,1,0,${p0.x},${p0.y},0,1)`;
}

const round = (c: { x: number; y: number }) => ({ x: Math.round(c.x * 10) / 10, y: Math.round(c.y * 10) / 10 });

const applied = new WeakMap<HTMLElement, Record<string, string>>();
function setStyle(node: HTMLElement, key: "visibility" | "width" | "height" | "transform", value: string) {
  const last = applied.get(node) ?? {};
  if (last[key] === value) return;
  last[key] = value;
  applied.set(node, last);
  node.style[key] = value;
}

function Rig({ pointer, hold, screen, pin }: Shared) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const look = useRef(createGlide());
  const base = useRef({ width: 0, height: 0 });
  const point = useRef(new Vector3());

  useEffect(() => {
    if (!size.width || !size.height) return;
    // En pantallas angostas se abre el lente para que el televisor quepa entero.
    const half = Math.tan(MathUtils.degToRad(25));
    const factor = Math.max(1, (0.71 * size.height) / (0.94 * size.width));
    camera.fov = MathUtils.radToDeg(2 * Math.atan(half * factor));
    camera.updateProjectionMatrix();
    // El contenido se diseña al tamaño que tendrá la pantalla vista de frente.
    const width = Math.round(Math.min(760, Math.max(330, (0.71 * size.height) / factor)));
    base.current = { width, height: Math.round(width * (SCREEN.height / SCREEN.width)) };
    invalidate();
  }, [camera, size, invalidate]);

  useFrame((_, delta) => {
    glide(look.current, pointer.current, hold.current.object || hold.current.control, delta);
    const { x } = look.current;
    const yaw = FACING_TV - Math.sign(x) * Math.pow(Math.abs(x), 1.35) * (Math.PI / 2);
    camera.position.set(...EYE);
    camera.rotation.set(PITCH, yaw, 0, "YXZ");
    camera.updateMatrixWorld();

    const project = (v: Vector3) => {
      const behind = v.clone().applyMatrix4(camera.matrixWorldInverse).z > -0.1;
      v.project(camera);
      return { x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height, behind };
    };

    const node = screen.current;
    if (node && base.current.width) {
      const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) =>
        project(point.current.set(SCREEN.x + (sx * SCREEN.width) / 2, SCREEN.y + (sy * SCREEN.height) / 2, SCREEN.z)),
      );
      const gone = corners.some((c) => c.behind) || corners.every((c) => c.x < 0) || corners.every((c) => c.x > size.width);
      // "" hereda del contenedor: así no se asoma cuando la sala está oculta.
      setStyle(node, "visibility", gone ? "hidden" : "");
      if (!gone) {
        // Cambiar el tamaño obliga a recalcular la página; solo se hace si de verdad cambió.
        setStyle(node, "width", `${base.current.width}px`);
        setStyle(node, "height", `${base.current.height}px`);
        setStyle(node, "transform", perspective(corners.map(round), base.current.width, base.current.height));
      }
    }

    const label = pin.current;
    if (label) {
      const at = project(point.current.set(...SWITCH_PIN));
      const visible = !at.behind && at.x > 40 && at.x < size.width - 40 && at.y > 70 && at.y < size.height - 40;
      setStyle(label, "visibility", visible ? "" : "hidden");
      setStyle(label, "transform", `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) translate(-50%, -50%)`);
    }
  });
  return null;
}

function Hitbox({ box, onOver, onOut, onClick }: { box: Box3; onOver: () => void; onOut: () => void; onClick: () => void }) {
  const { center, size } = useMemo(
    () => ({
      center: box.getCenter(new Vector3()).toArray() as Vec,
      size: box.getSize(new Vector3()).toArray().map((v) => Math.max(0.14, v + 0.04)) as Vec,
    }),
    [box],
  );
  return (
    <mesh position={center} onPointerOver={(e) => { e.stopPropagation(); onOver(); }} onPointerOut={onOut} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <boxGeometry args={size} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
    </mesh>
  );
}

function Room({ state, hits, onHover, onUse, onReady }: {
  state: RoomState;
  hits: RefObject<Set<string>>;
  onHover: (id: string | null) => void;
  onUse: (id: string) => void;
  onReady: () => void;
}) {
  const { scene } = useLoader(GLTFLoader, asset("/models/livingroom.glb"));

  // Las piezas se unen antes de preparar las animaciones y las zonas de clic.
  const materials = useMemo(() => mergeRoom(scene), [scene]);

  const { pieces, zones } = useMemo(() => buildRoom(scene), [scene]);
  const light = useRef({ level: 1, since: -Infinity, on: true });
  const shade = useRef(new Color());

  useFrame((_, delta) => {
    const time = sceneTime();
    const step = Math.min(delta, 0.05);
    for (const piece of pieces) {
      // La perilla y las luces reaccionan junto con la caja de cable.
      const group = piece.name === "knob" || piece.name.startsWith("led") ? "cablebox" : piece.def?.id;
      if (group && hits.current.has(group)) piece.hit = time;
      animateRoom(piece, state, time, step);
    }
    hits.current.clear();

    // La perilla y las luces viajan con la caja cuando esta se levanta.
    const box = pieces.find((p) => p.name === "cablebox");
    if (box) {
      const rise = box.node.position.y - box.home.y;
      for (const piece of pieces) {
        if (piece.name === "knob" || piece.name.startsWith("led")) piece.node.position.y += rise;
      }
    }

    const lamp = light.current;
    if (lamp.on !== state.light) {
      lamp.on = state.light;
      lamp.since = time;
    }
    const age = time - lamp.since;
    const flicker = state.light && ((age > 0.07 && age < 0.13) || (age > 0.2 && age < 0.24));
    const next = lamp.level + ((state.light && !flicker ? 1 : 0) - lamp.level) * (1 - Math.exp(-step * 30));
    if (Math.abs(next - lamp.level) > 0.0005) {
      lamp.level = next;
      materials.lit.color.copy(shade.current.copy(DARK).lerp(WHITE, next));
    }
  });

  useEffect(onReady, [onReady]);

  return (
    <>
      <primitive object={scene} />
      {zones.map((zone) => (
        <Hitbox key={zone.key} box={zone.box} onOver={() => onHover(zone.id)} onOut={() => onHover(null)} onClick={() => onUse(zone.id)} />
      ))}
    </>
  );
}

export default function TVRoom({ active, screen, labels, onNext, onRandom, onReady }: {
  active: boolean;
  screen: RefObject<HTMLDivElement | null>;
  labels: { light: string; soundOn: string; soundOff: string };
  onNext: () => void;
  onRandom: () => void;
  onReady: () => void;
}) {
  const pointer = useRef({ x: 0, y: 0 });
  const hold = useRef({ object: false, control: false });
  const pin = useRef<HTMLButtonElement>(null);
  const hits = useRef(new Set<string>());
  const [state, setState] = useState<RoomState>({ hovered: null, light: true, door: false, slider: false });
  const audible = useAudible();

  const hover = (id: string | null) => {
    hold.current.object = id !== null;
    setState((old) => ({ ...old, hovered: id }));
  };

  const use = (id: string) => {
    hits.current.add(id);
    const def = ROOM_PROPS.find((p) => p.id === id);
    if (audible && def?.sound) play(def.sound);
    if (def?.action === "next") onNext();
    else if (def?.action === "random") onRandom();
    else if (def?.action) {
      const key = def.action;
      setState((old) => ({ ...old, [key]: !old[key] }));
    }
  };

  useEffect(() => {
    if (!active) return;
    const clamp = (v: number) => Math.min(1, Math.max(-1, v));
    const move = (e: PointerEvent) => {
      // La cámara frena sobre los botones y enlaces.
      hold.current.control = e.target instanceof Element && Boolean(e.target.closest("a, button, .tv-controls"));
      pointer.current = { x: clamp(((e.clientX / innerWidth) * 2 - 1) / 0.84), y: clamp((e.clientY / innerHeight) * 2 - 1) };
    };
    addEventListener("pointermove", move, { passive: true });
    return () => {
      removeEventListener("pointermove", move);
      hold.current = { object: false, control: false };
      pointer.current = { x: 0, y: 0 };
      setState((old) => ({ ...old, hovered: null }));
    };
  }, [active]);

  useEffect(() => {
    document.body.style.cursor = state.hovered ? "pointer" : "";
    return () => { document.body.style.cursor = ""; };
  }, [state.hovered]);

  // Con la puerta del patio abierta se oyen los grillos.
  useEffect(() => {
    if (audible && active && state.slider) return startCrickets();
  }, [audible, active, state.slider]);

  return (
    <>
      <div className="room-3d">
        <Canvas flat frameloop={active ? "always" : "demand"} dpr={1} gl={{ powerPreference: "high-performance" }} resize={{ offsetSize: true }} camera={{ position: EYE, fov: 50 }} aria-hidden="true">
          <color attach="background" args={["#0a1030"]} />
          <Rig pointer={pointer} hold={hold} screen={screen} pin={pin} />
          <Suspense fallback={null}>
            <Room state={state} hits={hits} onHover={hover} onUse={use} onReady={onReady} />
          </Suspense>
        </Canvas>
      </div>
      <button type="button" className="sound-toggle" aria-pressed={audible} onClick={toggleAudible}>
        <span aria-hidden="true">{audible ? "🔊" : "🔇"}</span> {audible ? labels.soundOff : labels.soundOn}
      </button>
      <div className="pins">
        <button ref={pin} type="button" className="pin" aria-pressed={state.light} onClick={() => use("switch")}>
          {labels.light}
        </button>
      </div>
    </>
  );
}
