// Movimiento de cámara con inercia: la velocidad nunca cambia de golpe.
export type Glide = { x: number; y: number; vx: number; vy: number };

export const createGlide = (): Glide => ({ x: 0, y: 0, vx: 0, vy: 0 });

const STIFFNESS = 4.5; // mayor = responde más rápido

export function glide(state: Glide, target: { x: number; y: number }, held: boolean, delta: number) {
  // Pasos pequeños: así el resultado es igual a 60 o a 144 cuadros por segundo.
  let remaining = Math.min(delta, 0.05);
  while (remaining > 0) {
    const step = Math.min(remaining, 1 / 240);
    remaining -= step;
    for (const [axis, speed] of [["x", "vx"], ["y", "vy"]] as const) {
      // Al señalar algo no se detiene en seco: pierde velocidad poco a poco.
      const acceleration = held
        ? -STIFFNESS * 1.6 * state[speed]
        : (target[axis] - state[axis]) * STIFFNESS * STIFFNESS - 2 * STIFFNESS * state[speed];
      state[speed] += acceleration * step;
      state[axis] += state[speed] * step;
    }
  }
}
