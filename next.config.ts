import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Arena previews load the app from an e2b.app origin. This only affects
  // development asset/HMR requests; production deployments are unchanged.
  allowedDevOrigins: ["*.e2b.app"],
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
      {
        protocol: "https",
        hostname: "lainagency.com",
        pathname: "/images/works/**",
      },
    ],
  },
};

export default nextConfig;
