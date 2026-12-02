import type { NextConfig } from "next";

// Locally, Next.js proxies /api/* to the FastAPI dev server. On Vercel, vercel.json routes /api/* to the backend service
// before requests reach Next.js, so this rewrite is only used in development.
const apiOrigin = process.env.API_ORIGIN;

const nextConfig: NextConfig = {
  cacheComponents: true,
  // One root layout per language (SEO-001), so the 404 for unknown addresses lives in app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  partialPrefetching: true,
  poweredByHeader: false,
  async rewrites() {
    return apiOrigin ? [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }] : [];
  },
  async redirects() {
    return [
      // old booking links now open the contact page (the studio works by chat only)
      { source: "/bisede", destination: "/kontakt", permanent: false },
      { source: "/rezervo", destination: "/kontakt", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
      { source: "/portal", headers: [{ key: "X-Frame-Options", value: "DENY" }, { key: "X-Robots-Tag", value: "noindex" }, { key: "Cache-Control", value: "no-store" }] },
      { source: "/(admin|portal)/:path*", headers: [{ key: "X-Frame-Options", value: "DENY" }, { key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
