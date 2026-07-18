import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // A stray lockfile higher up the directory tree makes Next infer the wrong
  // workspace root — pin it to this project explicitly.
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
