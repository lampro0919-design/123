import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use webpack for builds (Turbopack has a missing module issue in this env)
  // Remove this when deploying to Vercel (Turbopack works there)
};

export default nextConfig;
