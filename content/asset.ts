// Antepone la subruta de GitHub Pages a los archivos de la carpeta public.
export const asset = (ruta: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${ruta}`;
