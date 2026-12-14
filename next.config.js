import { withContentlayer } from "next-contentlayer2";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      { source: "/projects/:slug.md", destination: "/projects/:slug/markdown" },
    ];
  },
};

export default withContentlayer(nextConfig);
