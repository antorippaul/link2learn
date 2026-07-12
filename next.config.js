/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React Flow SSR safely; client-side rendering for interactive canvas
  reactStrictMode: true,
  // Vercel-friendly: ensure @xyflow/react ships as a proper ESM-friendly dependency
  transpilePackages: ["@xyflow/react"],
};

module.exports = nextConfig;
