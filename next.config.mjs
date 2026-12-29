import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/docs/authentication/jett-auth", destination: "/docs/authentication/optx-auth", permanent: true },
      { source: "/docs/token/tiers", destination: "/docs/token", permanent: true },
      { source: "/docs/token/subscriptions", destination: "/docs/token", permanent: true },
      { source: "/docs/architecture", destination: "/docs/reference/architecture", permanent: true },
      { source: "/docs/architecture/:path*", destination: "/docs/reference/architecture", permanent: true },
      { source: "/docs/getting-started/architecture", destination: "/docs/reference/architecture", permanent: true },
      { source: "/docs/protocol/architecture", destination: "/docs/reference/architecture", permanent: true },
      { source: "/docs/jettchat/xchat-native", destination: "/docs/jettchat", permanent: true },
      { source: "/docs/jettchat/phantom-mode", destination: "/docs/jettchat", permanent: true },
      { source: "/docs/jettchat/messaging", destination: "/docs/jettchat", permanent: true },
      { source: "/docs/astrojoe", destination: "/docs/joe", permanent: true },
      { source: "/docs/astrojoe/skills", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/astrojoe/memory", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/astrojoe/orchestration", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/astrojoe/hermes-features", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/astrojoe/api", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/astrojoe/:path*", destination: "/docs/joe/:path*", permanent: true },
      { source: "/docs/joe/skills", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/joe/memory", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/joe/orchestration", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/joe/hermes-features", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/joe/api", destination: "/docs/joe/hedgehog", permanent: true },
      { source: "/docs/rules", destination: "/docs/reference", permanent: true },
    ];
  },
};

export default withMDX(config);
