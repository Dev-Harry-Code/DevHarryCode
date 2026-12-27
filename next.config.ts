import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "lain-agency-clone-nine.vercel.app",
        pathname: "/images/works/**",
      },
    ],
  },
};

export default nextConfig;
