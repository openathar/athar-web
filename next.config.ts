import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone build → schlankes Runtime-Image für k8s
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  // Der Dateiname enthaelt eine Kennung des Inhalts (app/fonts.css), der Browser darf ihn also behalten.
  async headers() {
    return [{ source: "/fonts/:file*.woff2", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  // Fruehere Varianten -> Startseite
  async redirects() {
    return ["1", "2", "3"].map((v) => ({ source: `/:locale(en|de|ar|pl|tr)/${v}`, destination: "/:locale", permanent: true }));
  },
};

export default nextConfig;
