/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Middleware resolves host, legacy section and slash changes together.
  // A framework slash redirect here would run before that resolution.
  skipTrailingSlashRedirect: true,
  images: {
    domains: ["cdn.sanity.io"],
  },

  experimental: {
    cssChunking: true, // default
  },
};

export default nextConfig;
