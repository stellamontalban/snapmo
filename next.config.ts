import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const nextConfig: NextConfig = {
};

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
  cacheOnNavigation: true,
  additionalPrecacheEntries: [
    { url: "/", revision: "home-v1" },
    { url: "/strip", revision: "strip-v1" },
    { url: "/strip/camera", revision: "strip-camera-v1" },
    { url: "/strip/collect", revision: "strip-collect-v1" },
    { url: "/offline", revision: "offline-v1" },
  ],
});

export default withSerwist(nextConfig);
