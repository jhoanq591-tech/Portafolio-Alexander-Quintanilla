import { Box3, Group, Object3D, Vector3 } from "three";
import type { Effect } from "./sounds";

// Objetos del garaje que se mueven. Las piezas se separaron en Blender como fx_<nombre>_p<n>.
type Motion = "paper" | "flask" | "radio" | "swing" | "spin" | "wobble" | "tap" | "hop" | "switch";

export type PropDef = {
  id: string;
  match: RegExp;
  motion: Motion;
  sound?: Effect;
  oneZone?: boolean; // una sola zona para todo el grupo
};

export const PROPS: PropDef[] = [
  { id: "light", match: /^switch$/, motion: "switch", sound: "switch" },
  { id: "about", match: /^board/, motion: "paper", oneZone: true },
  { id: "skills", match: /^flask/, motion: "flask", sound: "clink" },
  { id: "contact", match: /^radio$/, motion: "radio" },
  { id: "hammer", match: /^hammer$/, motion: "tap", sound: "thud" },
  { id: "cup", match: /^cup$/, motion: "hop", sound: "rattle" },
  { id: "gears", match: /^gear/, motion: "spin", sound: "ratchet" },
  { id: "tools", match: /^wall/, motion: "swing", sound: "rattle" },
  { id: "pliers", match: /^pliers/, motion: "swing", sound: "rattle" },
  { id: "extinguisher", match: /^extinguisher$/, motion: "hop", sound: "hiss" },
  { id: "tank1", match: /^tank1$/, motion: "wobble", sound: "clang" },
  { id: "tank2", match: /^tank2$/, motion: "wobble", sound: "clang" },
];

export type Item = {
  prop: PropDef;
  index: number;
  node: Group; // punto de giro del objeto
  home: Vector3;
  box: Box3;
  lift: number; // 0 en reposo, 1 en el aire
  since: number; // cuándo empezó a señalarse
  hit: number; // cuándo recibió el último clic
  angle: number; // giro acumulado de un engranaje
  velocity: number;
};

// Agrupa las piezas de cada objeto bajo su propio punto de giro. Solo se hace una vez.
export function buildItems(scene: Object3D): Item[] {
  if (scene.userData.items) return scene.userData.items as Item[];

  const pieces = new Map<string, Object3D[]>();
  for (const child of [...scene.children]) {
    const name = /^fx_(.+)_p\d+$/.exec(child.name)?.[1];
    if (name) pieces.set(name, [...(pieces.get(name) ?? []), child]);
  }

  scene.updateMatrixWorld(true);
  const counts = new Map<string, number>();
  const items: Item[] = [];
  for (const [name, nodes] of [...pieces].sort(([a], [b]) => a.localeCompare(b))) {
    const prop = PROPS.find((p) => p.match.test(name));
    if (!prop) continue;
    const box = new Box3();
    nodes.forEach((n) => box.expandByObject(n));
    const pivot = box.getCenter(new Vector3());
    if (prop.motion === "swing") pivot.y = box.max.y; // cuelga desde arriba
    if (prop.motion === "wobble") pivot.y = box.min.y; // se balancea sobre su base
    // El martillo gira desde el extremo del mango, que está apoyado en la mesa.
    if (prop.motion === "tap") pivot.set(box.max.x - 0.04, box.min.y + 0.02, box.min.z + 0.04);
    const node = new Group();
    node.position.copy(pivot);
    scene.add(node);
    node.updateMatrixWorld(true);
    nodes.forEach((n) => node.attach(n));
    const index = counts.get(prop.id) ?? 0;
    counts.set(prop.id, index + 1);
    items.push({ prop, index, node, home: pivot.clone(), box, lift: 0, since: -1, hit: -Infinity, angle: 0, velocity: 0 });
  }
  scene.userData.items = items;
  return items;
}

const FLASK_DELAY = [0, 0.45, 0.2, 0.7, 0.32, 0.56];
const FLASK_HEIGHT = [0.26, 0.34, 0.22, 0.3, 0.38, 0.24];
const HIT_SECONDS = 1.5;

// Golpes del martillo: cuándo cae cada uno y cuánto se levanta antes (en radianes).
export const STRIKES = [
  { start: 0, end: 0.34, height: 0.95 },
  { start: 0.34, end: 0.68, height: 0.75 },
  { start: 0.68, end: 1.02, height: 0.55 },
];

// Sube despacio y cae de golpe, como un martillazo.
function hammerAngle(age: number) {
  const strike = STRIKES.find((s) => age >= s.start && age < s.end);
  if (!strike) return 0;
  const k = (age - strike.start) / (strike.end - strike.start);
  return strike.height * (k < 0.72 ? Math.sin((k / 0.72) * (Math.PI / 2)) : 1 - Math.pow((k - 0.72) / 0.28, 2));
}

const hammerAxis = new Vector3();

export function animate(item: Item, hovered: boolean, time: number, delta: number, lightOn: boolean) {
  const { node, home, index, prop } = item;
  if (!hovered) item.since = -1;
  else if (item.since < 0) item.since = time;

  // Cada frasco espera un tiempo distinto y sube a su propio ritmo.
  const delay = prop.motion === "flask" ? FLASK_DELAY[index % 6] : 0;
  const goal = hovered && time - item.since >= delay ? 1 : 0;
  const speed = prop.motion === "paper" ? 1.6 : prop.motion === "flask" ? 1.5 + (index % 3) * 0.45 : 3.5;
  item.lift += (goal - item.lift) * (1 - Math.exp(-delta * speed));
  const h = item.lift;

  const age = Math.max(0, time - item.hit);
  const k = Math.min(1, age / HIT_SECONDS);
  const fade = (1 - k) * (1 - k);

  node.position.copy(home);
  node.rotation.set(0, 0, 0);

  switch (prop.motion) {
    case "paper": {
      // La onda depende de la posición, así los hilos y las hojas vecinas flotan juntos.
      const wave = time * 1.25 + home.z * 2.1 + home.y * 1.6;
      node.position.x += h * (0.17 + 0.05 * Math.sin(wave));
      node.position.y += h * (0.06 + 0.025 * Math.sin(wave * 0.8 + 1));
      node.rotation.x = h * 0.025 * Math.sin(wave * 0.7);
      break;
    }
    case "flask":
      node.position.y += h * (FLASK_HEIGHT[index % 6] + 0.03 * Math.sin(time * (1.3 + index * 0.17) + index * 1.9));
      node.rotation.z = h * 0.09 * Math.sin(time * 0.9 + index * 2.3);
      node.rotation.x = h * 0.05 * Math.sin(time * 1.1 + index);
      break;
    case "radio":
      node.position.y += h * (0.2 + 0.015 * Math.sin(time * 2));
      node.rotation.x = h * 0.014 * Math.sin(time * 34) * Math.max(0, Math.sin(time * 5.3));
      node.rotation.z = h * 0.05;
      break;
    case "swing":
      node.rotation.z = h * 0.07 * Math.sin(time * 4 + index) + fade * 0.5 * Math.sin(age * 10 + index * 0.6);
      node.position.z -= h * 0.04;
      break;
    case "spin": {
    // Giran como un mecanismo: sentidos alternos y los pequeños más rápido.
      const radius = Math.max(0.08, (item.box.max.x - item.box.min.x) / 2);
      const boost = age < 2.5 ? 7 * Math.pow(1 - age / 2.5, 2) : 0;
      const target = ((hovered ? 1.1 : 0) + boost) * (0.2 / radius) * (index % 2 ? -1 : 1);
      item.velocity += (target - item.velocity) * (1 - Math.exp(-delta * 4));
      item.angle += item.velocity * delta;
      node.rotation.z = item.angle;
      break;
    }
    case "wobble":
      node.position.y += h * 0.03;
      node.rotation.z = fade * 0.12 * Math.sin(age * 13);
      node.rotation.x = fade * 0.06 * Math.cos(age * 11);
      break;
    case "tap": {
      // Eje horizontal y perpendicular al mango.
      const dx = (item.box.min.x + item.box.max.x) / 2 - home.x;
      const dz = (item.box.min.z + item.box.max.z) / 2 - home.z;
      hammerAxis.set(-dz, 0, dx).normalize();
      node.quaternion.setFromAxisAngle(hammerAxis, Math.max(hammerAngle(age), h * 0.2));
      break;
    }
    case "switch":
      // La palanca queda arriba con la luz encendida y abajo con ella apagada.
      item.velocity += ((lightOn ? 1 : -1) - item.velocity) * (1 - Math.exp(-delta * 22));
      node.rotation.x = -item.velocity * 0.6;
      node.position.y += item.velocity * 0.025;
      break;
    case "hop": {
      const bounce = k < 1 ? Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) : 0;
      node.position.y += h * 0.06 + bounce * 0.22;
      node.rotation.z = fade * 0.15 * Math.sin(age * 16);
      break;
    }
  }
}
