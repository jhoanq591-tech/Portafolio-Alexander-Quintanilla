# Portafolio de Alexander Quintanilla

Portafolio interactivo en 3D, en español e inglés, con un recorrido entre dos escenas:
un garaje-laboratorio, un portal y una sala con una televisión interdimensional.
La portada toma como referencia de diseño https://nareshkhatri.dev; el código es propio.

## Qué incluye

- Garaje 3D con cámara que sigue el ratón y objetos animados con sonido.
- Lanzaportales de diseño propio: dispara, abre un portal en la pared y lleva a la TV.
- Paneles holográficos para Sobre mí, Habilidades y Contacto, con enlace propio.
- Sala vista desde el sofá, con giro de 90° a cada lado; los canales de la TV muestran
  los proyectos.
- Interruptores de luz en las dos escenas.
- Pantalla de carga y versión simple para quien pide reducir el movimiento o no tiene WebGL 2.

## Tecnologías

Next.js, React, TypeScript, Three.js, React Three Fiber, Web Audio y CSS.
Los modelos se prepararon con Blender.

## Uso local

Requiere Node.js 20.9 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

## Editar el contenido

Los textos, enlaces, habilidades y proyectos están en `content/site.ts`.

## Créditos y derechos

El modelo del garaje es obra de Mumladze28 (CC BY 4.0). Detalles en [CREDITS.md](CREDITS.md).
Este es un proyecto personal de fan, no oficial ni afiliado con los titulares de Rick and Morty.

## Pendiente

- Enlaces de currículum, X y LinkedIn.
- Más detalle y capturas de los proyectos.
- Pruebas en teléfonos reales y revisión de accesibilidad.
- Recuperar los colores de los líquidos de los frascos.
- Despliegue.
