import type { NextConfig } from "next";

const staticExport = process.env.STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(staticExport ? {
    output: "export" as const,
    images: { unoptimized: true },
  } : {}),
};

export default nextConfig;
