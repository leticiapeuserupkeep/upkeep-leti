import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The design system (design-system/) is styled-components: stable class names and server-rendered styles.
  compiler: { styledComponents: true },
  // Hides the Next.js dev-tools "N" badge in the bottom-left corner (dev only).
  devIndicators: false,
  // Ranger's static pages (public/ultranova) are shown in an iframe and change often: always revalidate, so a stale copy never
  // lingers (a stale page doesn't tell UpKeep to pull the frame over the top bar, which cut the drawer at the header).
  async headers() {
    return [{ source: '/ultranova/:path*', headers: [{ key: 'Cache-Control', value: 'no-cache' }] }]
  },
};

export default nextConfig;
