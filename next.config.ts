import type { NextConfig } from "next";

// Course photos live in Supabase storage. next/image resizes them so a 4 MB
// original never lands on someone's phone.
const storageHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: storageHost?.protocol === "https:"
      ? [{ protocol: "https", hostname: storageHost.hostname, pathname: "/storage/v1/object/public/tour-it-photos/**" }]
      : [],
    minimumCacheTTL: 2678400,
  },
  // Strip noisy console.* from the production bundle at build time, but keep
  // console.error so real failures still surface (and feed reportError()).
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  // ffmpeg/wasm runs only in the browser — don't try to bundle it server-side
  // sharp ships a native binary — let Vercel's Linux runtime require it at runtime
  serverExternalPackages: ["@ffmpeg/ffmpeg", "@ffmpeg/util", "sharp", "@napi-rs/canvas"],
  // Beauty-shot route reads fonts + logo from /public at module load. Vercel
  // serves /public from CDN by default and does NOT include it in the Node
  // function bundle — trace these specific files in so readFileSync works.
  outputFileTracingIncludes: {
    "/api/round/[id]/beauty": [
      "./public/fonts/*.ttf",
      "./public/tour-it-logo-full.png",
    ],
  },
};

export default nextConfig;
