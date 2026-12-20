import type { NextConfig } from "next";

const isCloudflareStatic = process.env.CLOUDFLARE_STATIC === "1";

const nextConfig: NextConfig = {
  ...(isCloudflareStatic ? { output: "export", trailingSlash: true } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
