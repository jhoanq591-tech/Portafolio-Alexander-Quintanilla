// Reloj de las animaciones, en segundos. Nunca retrocede.
// No se usa el reloj de React Three Fiber porque vuelve a cero cada vez que una escena
// se pausa o se reactiva; los clics guardados quedarían "en el futuro".
export const sceneTime = () => performance.now() / 1000;
