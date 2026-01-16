import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    // Support GLSL shader imports
    config.module.rules.push({
      test: /\.(glsl|vs|fs|vert|frag)$/,
      exclude: /node_modules/,
      use: ["raw-loader"],
    });
    return config;
  },
};

export default nextConfig;
