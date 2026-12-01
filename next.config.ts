import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  experimental: {
    prerenderEarlyExit: false,
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.hoclamonline.com",
          },
        ],
        destination: "https://hoclamonline.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

