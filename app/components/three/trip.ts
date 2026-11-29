import { sceneTime } from "./sceneTime";

// Un viaje entre escenas. Las tres capas 3D (garaje, portal de pantalla y sala) leen este reloj.
export type Scene = "garage" | "tv";

export const trip = { to: null as Scene | null, start: 0 };

// Segundos de cada momento. Con la pistola: disparo, portal en la pared, vuelo y llegada.
export const GUN = { aim: 0.28, shot: 0.46, open: 0.42, openEnd: 0.9, fly: 0.62, cover: 0.98, swap: 1.35, reveal: 1.45, end: 2.05 };
// La vuelta es más corta: el portal cubre la pantalla y se abre en el destino.
export const BACK = { cover: 0, swap: 0.45, reveal: 0.52, end: 1.1 };

export const timeline = (to: Scene) => (to === "tv" ? GUN : BACK);

export function startTrip(to: Scene) {
  trip.to = to;
  trip.start = sceneTime();
}

export const tripAge = () => (trip.to ? sceneTime() - trip.start : 0);

// Avance de 0 a 1 entre dos momentos, con arranque y frenado suaves.
export function between(age: number, from: number, to: number) {
  const k = Math.min(1, Math.max(0, (age - from) / (to - from)));
  return k * k * (3 - 2 * k);
}
