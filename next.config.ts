import type { NextConfig } from "next";

import { collectAllowedDevOrigins } from "./lib/dev/allowed-dev-origins";

const nextConfig: NextConfig = {
  allowedDevOrigins: collectAllowedDevOrigins(),
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
