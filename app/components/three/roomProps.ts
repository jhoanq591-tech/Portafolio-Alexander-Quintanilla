import { Box3, Object3D, Vector3 } from "three";
import type { Effect } from "./sounds";

// Piezas animables de la sala. En Blender cada una es un grupo "fx_<nombre>" con su punto de giro.
export type RoomAction = "next" | "random" | "light" | "door" | "slider";

type Def = { id: string; match: RegExp; sound?: Effect; action?: RoomAction };

export const ROOM_PROPS: Def[] = [
  { id: "remote", match: /^remote$/, sound: "beep", action: "next" },
  { id: "cablebox", match: /^cablebox$/, sound: "zap", action: "random" },
  { id: "switch", match: /^switch$/, sound: "switch", action: "light" },
  { id: "door", match: /^door$/, sound: "creak", action: "door" },
  { id: "slider", match: /^slider$/, sound: "slide", action: "slider" },
  { id: "frames", match: /^(frame\d|picture)$/, sound: "rattle" },
  { id: "vase", match: /^vase$/, sound: "clink" },
  { id: "plant", match: /^plant$/, sound: "rustle" },
  { id: "lamp", match: /^lamp$/, sound: "clink" },
  { id: "seats", match: /^(armchair|arm\d)$/, sound: "poof" },
];

export type Piece = {
  name: string;
  node: Object3D;
  home: Vector3;
  knob?: boolean;
  def?: Def;
  hit: number;
  lift: number;
  value: number; // apertura de puertas, giro acumulado o posición de la palanca
};

export type Zone = { key: string; id: string; box: Box3 };

export function buildRoom(scene: Object3D): { pieces: Piece[]; zones: Zone[] } {
  if (scene.userData.room) return scene.userData.room;
  const pieces: Piece[] = [];
  const zones: Zone[] = [];
  scene.updateMatrixWorld(true);
  for (const node of scene.children) {
    const name = /^fx_([a-z]+\d*)$/.exec(node.name)?.[1];
    if (!name) continue;
    const def = ROOM_PROPS.find((p) => p.match.test(name));
    pieces.push({ name, node, home: node.position.clone(), def, hit: -Infinity, lift: 0, value: name === "switch" ? 1 : 0 });
    if (def) zones.push({ key: name, id: def.id, box: new Box3().setFromObject(node) });
  }
  scene.userData.room = { pieces, zones };
  return scene.userData.room;
}

export type RoomState = { hovered: string | null; light: boolean; door: boolean; slider: boolean };

export function animateRoom(piece: Piece, state: RoomState, time: number, delta: number) {
  const { node, home, name, def } = piece;
  const hovered = def !== undefined && state.hovered === def.id;
  piece.lift += ((hovered ? 1 : 0) - piece.lift) * (1 - Math.exp(-delta * 5));
  const h = piece.lift;
  const age = Math.max(0, time - piece.hit);
  const fade = age < 1.5 ? Math.pow(1 - age / 1.5, 2) : 0;
  const toward = (goal: number, speed: number) => (piece.value += (goal - piece.value) * (1 - Math.exp(-delta * speed)));

  node.position.copy(home);
  node.rotation.set(0, 0, 0);
  node.scale.setScalar(1);

  if (name === "remote") {
    node.position.y += h * (0.16 + 0.015 * Math.sin(time * 2.4)) - (age < 0.18 ? 0.04 : 0);
    node.rotation.x = h * 0.28;
    node.rotation.y = h * 0.12 * Math.sin(time * 1.3);
  } else if (name === "cablebox") {
    node.position.y += h * 0.07 + fade * 0.04 * Math.abs(Math.sin(age * 26));
    node.rotation.z = fade * 0.06 * Math.sin(age * 34);
  } else if (name === "knob") {
    node.rotation.y = time * 0.25 + (age < 1.5 ? (1 - fade) * Math.PI * 6 : 0);
  } else if (name.startsWith("led")) {
    // Luces de la caja: corren de lado a lado y parpadean al cambiar de dimensión.
    const index = Number(name.slice(3));
    const wave = fade > 0 ? (Math.sin(time * 40 + index * 2) > 0 ? 1 : 0.2) : 0.35 + 0.65 * Math.max(0, Math.sin(time * 4 - index * 1.1));
    node.scale.set(1, Math.max(0.2, wave), 1);
  } else if (name.startsWith("frame") || name === "picture") {
    const swing = h * 0.05 * Math.sin(time * 3 + home.y * 4) + fade * 0.3 * Math.sin(age * 9 + home.y * 3);
    if (name === "picture") node.rotation.x = swing;
    else node.rotation.z = swing;
  } else if (name === "vase" || name === "lamp") {
    node.position.y += h * 0.03;
    node.rotation.z = fade * 0.14 * Math.sin(age * 15);
    node.rotation.x = fade * 0.07 * Math.cos(age * 12);
  } else if (name === "plant") {
    node.rotation.z = (0.02 + h * 0.07 + fade * 0.2) * Math.sin(time * (hovered ? 4 : 1.2));
  } else if (name === "armchair" || name.startsWith("arm")) {
    // Los asientos se hunden como un cojín.
    const squash = h * 0.025 + fade * 0.12 * Math.sin(age * 14);
    node.scale.set(1 + squash * 0.35, 1 - squash, 1 + squash * 0.35);
  } else if (name === "door") {
    node.rotation.y = -toward(state.door ? 1.2 : h * 0.07, 3.2);
  } else if (name === "slider") {
    node.position.z -= toward(state.slider ? 1.45 : h * 0.06, 3);
  } else if (name === "switch") {
    node.rotation.z = toward(state.light ? 1 : -1, 22) * 0.35;
    node.position.y += piece.value * 0.03;
  } else if (name === "curtain") {
    const wind = state.slider ? 0.045 : 0.008;
    node.rotation.x = wind * Math.sin(time * 1.7) + wind * 0.4 * Math.sin(time * 4.1);
  } else if (name.startsWith("star")) {
    const index = Number(name.slice(4));
    node.scale.setScalar(0.65 + 0.55 * Math.max(0, Math.sin(time * (0.8 + (index % 5) * 0.35) + index * 2.7)));
  } else if (name.startsWith("firefly")) {
    const index = Number(name.slice(7));
    node.position.x += Math.sin(time * 0.5 + index) * 0.3;
    node.position.y += Math.sin(time * 0.9 + index * 2) * 0.18;
    node.position.z += Math.cos(time * 0.4 + index * 3) * 0.35;
    node.scale.setScalar(Math.max(0.05, Math.sin(time * 2.2 + index * 1.7)) * 1.5);
  }
}
