// Clean URLs: App Router serves /men/hoodies, never .html/.php/.json pages.
/** @type {import('next').NextConfig} */
const nextConfig = { trailingSlash: false, poweredByHeader: false };
export default nextConfig;
