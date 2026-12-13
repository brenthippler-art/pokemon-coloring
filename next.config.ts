import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/PokeAPI/sprites/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/sprites/:path*",
        destination:
          "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/:path*",
      },
    ];
  },
};

export default nextConfig;