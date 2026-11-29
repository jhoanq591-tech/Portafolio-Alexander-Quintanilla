import type { NextConfig } from "next";

// PAGES_BASE_PATH solo se define al construir para GitHub Pages, por ejemplo "/nombre-del-repo".
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(basePath
    ? { output: "export", basePath, trailingSlash: true }
    : {
        async redirects() {
          return [{ source: "/", destination: "/es", permanent: false }];
        },
      }),
};

export default nextConfig;
